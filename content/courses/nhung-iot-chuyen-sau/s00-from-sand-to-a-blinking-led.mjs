/**
 * nhung-iot-chuyen-sau — Section 0 — From sand to a blinking LED / Mục 0 — Từ hạt cát tới đèn LED nhấp nháy
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T05:07. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — From sand to a blinking LED|||Mục 0 — Từ hạt cát tới đèn LED nhấp nháy",
  description: "Chip được làm thế nào, vì sao nó tính được, và học khoá này thế nào khi chưa có phần cứng.",
  lessons: [
    {
      title: "Start here (1/2) — What embedded systems and IoT are, and what this course makes you able to build|||Bắt đầu tại đây (1/2) — Hệ thống nhúng và IoT là gì, học xong khoá này bạn làm được gì",
      slug: "emb-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu hệ thống nhúng và IoT là gì, lịch sử từ Intel 4004 tới ESP32, khác gì IOT102, web, PLC và Linux nhúng, các sự cố thật, nghề nghiệp, bản đồ học kèm và thang dự án chín bậc để đăng ký đề tài cuối khoá.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — What embedded systems and IoT are, and what you will be able to build|||Bắt đầu tại đây (1/2) — Hệ thống nhúng và IoT là gì, học xong bạn làm được gì
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Embedded systems and IoT</span>
<h2>An embedded system is a small computer hidden inside an object — and this course takes you from an LED in Tinkercad to a whole fleet of self-updating IoT devices</h2>
<p class="lead">In <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102</a> you blinked lights, read temperatures and turned servos — and you may have loved it. This lesson answers three questions before Chapter 1: <strong>what embedded systems and IoT really are</strong> (and how they differ from web, PLCs and embedded Linux), <strong>where they live around you and which failures they have caused</strong>, and <strong>what you will be able to do after this course</strong> — even if you do not own a single board yet. At the end comes an invitation: choose your own final project topic.</p>

<p>You do not need to memorise anything here. Every English term has its meaning next to it the first time it appears, every calculated number comes from a program that really ran, and every exercise can be done in a browser. This lesson and the next one (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-9-bat-dau-khi-khong-co">0.9 — Learning without hardware</a>) are the front door of the course; after them, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">Lesson 0.1</a> shows how a chip is made from sand.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">What is it?</span><span class="lz-d">A dedicated computer inside a product that does one job, again and again.</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">How is it different from what I know?</span><span class="lz-d">Compared with IOT102, web programming, PLCs and embedded Linux — see the comparison tables below.</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Where does it live, and what if it fails?</span><span class="lz-d">Cars, spacecraft, pacemakers, cameras at home — with names, years and sources.</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">What can I do afterwards?</span><span class="lz-d">Four job families, nine project rungs and a topic of your own.</span></div>
</div>

<h3>1. What an embedded system is — a computer hidden in an object</h3>
<p>Count how many <em>computers</em> you touched this morning without calling them computers: the rice cooker you pressed, the fan remote, a wristwatch, the washing machine's spin setting, a bus card, the traffic light at the junction, a phone charger. Each has a small chip running one program. The user types no commands and installs no apps — they just see a rice cooker that switches itself off when the rice is done.</p>
<p>An <strong>embedded system</strong> ("embedded" means <em>built into</em> a larger product) is a dedicated computer system that lives inside a bigger device, performs one specific task, and usually has to be <strong>on time</strong> and <strong>reliable</strong> with very limited resources (small memory, little power, low cost). The program running inside it is called <strong>firmware</strong> — code that sits permanently in the chip, typically written once and run whenever power is applied.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">General-purpose computer (laptop)</span><span class="v">Like a Swiss-army knife: does many things, the user installs more software and switches it on and off at will.</span></div>
  <div class="kv"><span class="k">Embedded system</span><span class="v">Like a fruit-peeling knife: does one thing, but does it very steadily, very cheaply, very durably — and you forget there is a "computer" inside.</span></div>
  <div class="kv"><span class="k">Microcontroller (MCU)</span><span class="v">The chip usually at the heart of an embedded system: CPU, program memory, data memory and the ports that reach the real world, all on one chip.</span></div>
</div>
<p>The picture above (once available) shows a cross-section of a house where each object reveals a small chip inside. If there is no picture, the point stands anyway: <em>almost every modern electrical device hides a chip running firmware</em>.</p>
<p>Every embedded system, from a rice cooker to a robot vacuum, repeats three steps like a gatekeeper:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 — Sense</span><span class="lz-t">Sensor</span><span class="lz-d">Measures temperature, light, button presses, distance… as a voltage or digital signal the chip can read.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 — Think</span><span class="lz-t">Microcontroller running firmware</span><span class="lz-d">Compares with thresholds, decides with a state machine, computes very fast and very steadily.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 — Act</span><span class="lz-t">Actuator</span><span class="lz-d">Turns on a light, spins a motor, closes a relay, shows text on a display — then goes back to step 1, forever.</span></div>
</div>
<p>↪ <em>Already learned in IOT102:</em> you built exactly this loop in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-khai-niem">Lesson 1.1</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Lesson 4.1</a> (read a button, light an LED). This course does not re-teach how to call <code>digitalWrite</code>; it asks the next questions: <strong>why does that call light the LED, what happens inside the chip, and how do you make it work correctly for years</strong>.</p>

<h3>2. 🔬 Inside the chip: one <code>digitalWrite</code> call is really switching on one bit</h3>
<p>Inside a microcontroller there are special memory cells called <strong>registers</strong>. Picture <em>a panel of switches on a wall</em>: each switch is one bit, up is 1, down is 0, and the manufacturer has already wired each switch to a pin of the chip. On the Arduino UNO (the ATmega328P chip — 32 KB Flash, 2 KB SRAM, 1 KB EEPROM, 16 MHz according to the datasheet and Arduino documentation), pin 13 is bit 5 of a group of 8 pins called <strong>port B</strong> (<em>PORTB</em>). Two registers matter today:</p>
<ul>
  <li><code>DDRB</code> (<em>Data Direction Register B</em>): bit = 1 means the pin is an <strong>output</strong> (the chip may push voltage out), bit = 0 means input. This is what <code>pinMode(13, OUTPUT)</code> does.</li>
  <li><code>PORTB</code>: when the pin is an output, bit = 1 puts the pin at <strong>HIGH</strong> (high voltage, roughly the chip's supply voltage), bit = 0 puts it at <strong>LOW</strong> (close to 0 V). This is what <code>digitalWrite(13, HIGH/LOW)</code> does.</li>
</ul>
<p>To set, clear or toggle <em>one</em> bit without disturbing the other 7, firmware writers use <strong>bitwise operators</strong> with a <strong>mask</strong>. These three patterns are the backbone of all low-level code; Lesson 5.3 teaches them thoroughly, here you only need to see them once:</p>
<table>
  <thead><tr><th>Goal</th><th>Written in C</th><th>Why it works (bit 5 as example)</th></tr></thead>
  <tbody>
    <tr><td>Set bit 5 to 1</td><td><code>PORTB |= (1u &lt;&lt; 5);</code></td><td><code>1u &lt;&lt; 5</code> is a number with exactly one 1 at position 5 (0b00100000). <code>|=</code> (OR) leaves the other bits alone and forces bit 5 to 1.</td></tr>
    <tr><td>Clear bit 5 to 0</td><td><code>PORTB &amp;= ~(1u &lt;&lt; 5);</code></td><td><code>~</code> inverts the mask to 0b11011111. <code>&amp;=</code> (AND) leaves the other bits alone and forces bit 5 to 0.</td></tr>
    <tr><td>Toggle bit 5</td><td><code>PORTB ^= (1u &lt;&lt; 5);</code></td><td><code>^=</code> (XOR) flips a bit where the mask has 1 and keeps it where the mask has 0.</td></tr>
  </tbody>
</table>
<p>The program below uses a <strong>fake register</strong> — two <code>uint8_t</code> variables (unsigned integers of exactly 8 bits, matching an 8-bit register) — to run the very same operations on a laptop. On the real chip the only difference is that <code>DDRB</code> and <code>PORTB</code> are fixed addresses in the chip's memory, and writing there flips real switches. You will see the bits change exactly as in the table.</p>
<pre><code class="language-c"><span class="tok-comment">// Fake register: blink an LED with bit masks, just like real AVR code</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint8_t DDRB = 0x00;   <span class="tok-comment">// pin direction: bit = 1 means output</span>
static uint8_t PORTB = 0x00;  <span class="tok-comment">// output level: bit = 1 means HIGH</span>
#define PB5 5                 <span class="tok-comment">// pin 13 on the Arduino UNO is PB5</span>

static void print_bits(const char *name, uint8_t v) {
  char s[9];
  for (int i = 0; i &lt; 8; i++) s[i] = (v &amp; (1u &lt;&lt; (7 - i))) ? '1' : '0';
  s[8] = '&#92;0';
  printf("%-6s = 0b%s (0x%02X)&#92;n", name, s, v);
}

int main(void) {
  puts("== Thanh ghi giả: nháy LED ở PB5 (chân 13) ==");
  print_bits("DDRB", DDRB);
  DDRB |= (1u &lt;&lt; PB5);            <span class="tok-comment">// same as pinMode(13, OUTPUT)</span>
  print_bits("DDRB", DDRB);
  for (int n = 1; n &lt;= 4; n++) {
    PORTB ^= (1u &lt;&lt; PB5);         <span class="tok-comment">// toggle the bit: HIGH becomes LOW and vice versa</span>
    printf("lần %d: ", n);
    print_bits("PORTB", PORTB);
  }
  PORTB &amp;= (uint8_t)~(1u &lt;&lt; PB5); <span class="tok-comment">// same as digitalWrite(13, LOW)</span>
  print_bits("PORTB", PORTB);
  return 0;
}</code></pre>
<div class="out">== Thanh ghi giả: nháy LED ở PB5 (chân 13) ==
DDRB   = 0b00000000 (0x00)
DDRB   = 0b00100000 (0x20)
lần 1: PORTB  = 0b00100000 (0x20)
lần 2: PORTB  = 0b00000000 (0x00)
lần 3: PORTB  = 0b00100000 (0x20)
lần 4: PORTB  = 0b00000000 (0x00)
PORTB  = 0b00000000 (0x00)</div>
<p>Reading the output: after <code>DDRB |= (1u &lt;&lt; PB5)</code>, <code>DDRB</code> goes from <code>0x00</code> to <code>0x20</code> (exactly one 1 at position 5 — pin 13 is now an output). Four toggles make <code>PORTB</code> alternate between <code>0x20</code> and <code>0x00</code>: on a real chip, that is the LED on, off, on, off. Arduino's <code>digitalWrite</code> does this same job <em>plus</em> a few extra steps — looking up "which port and bit does pin number N belong to" and switching off PWM if the pin was using it — which is convenient but slower than writing the register directly (Lesson 6.2 measures it).</p>
<div class="callout ok"><strong>The switch-panel picture:</strong> <code>DDRB</code> is the label "this switch goes out to the world or reads from it", <code>PORTB</code> holds the light switches. If you forget to mark the pin as an output and just flip the switch, the output stays "silent" — a very common beginner mistake when starting register-level code. One precise detail on AVR: if <code>DDRB</code> bit = 0 (the pin is an input) and you write <code>PORTB</code> bit = 1, the pin is not silent — it switches on the internal <strong>pull-up resistor</strong>. This is exactly what <code>INPUT_PULLUP</code> does in section 12.</div>
<p>(The real <code>DDRB</code>/<code>PORTB</code> version runs on an Arduino UNO in Wokwi or on a real board — see 🔌; the logic is identical to the program above.)</p>

<h3>3. What IoT is — embedded plus a network</h3>
<p><strong>IoT</strong> (<em>Internet of Things</em>) is an embedded system connected to a network to send data to, or receive commands from, somewhere else. A greenhouse thermometer does not only show a number on a display; it also sends that number to a server, you open your phone and see a chart, press a button and switch on a fan remotely. The term "Internet of Things" is usually credited to Kevin Ashton, who used it in a 1999 presentation. (IOT102 already introduced this architecture in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-khai-niem">Lesson 1.1</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mang-iot">Lesson 7.2</a>.)</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 — Application</span><span class="lz-v">Web page, phone app, dashboard that draws charts — written in Node.js, Next.js… familiar to you.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Backend and database</span><span class="lz-v">A Node.js server receives data, validates it, stores it in PostgreSQL, sends commands back down to the device.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Network and protocol</span><span class="lz-v">Wi-Fi, Bluetooth Low Energy, MQTT (a "post office": a device drops a letter in a mailbox, anyone subscribed receives it).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — Embedded device</span><span class="lz-v">Microcontroller + sensors + actuators running firmware. <strong>This course digs deep into this layer and connects it to the layers above.</strong></span></div>
</div>
<p>Here is your advantage: you already run a Next.js + Express + PostgreSQL web app, so layers 3 and 4 are home turf. What is missing is layer 1 and the link between. To see how concrete that link is, look at a <strong>real MQTT packet</strong>. MQTT (<em>Message Queuing Telemetry Transport</em>) is IoT's lightweight messaging protocol, an open standard (version 3.1.1 is an OASIS standard). The Node.js program below builds, in a single file: a <strong>broker</strong> (a go-between — the "post office"), a <strong>server</strong> subscribed to the topic <code>nha/phong-khach/nhiet-do</code>, and a <strong>device</strong> that publishes the number <code>27.5</code>. It runs only on your machine (port 18731, address 127.0.0.1, closes itself when done) and never touches the Internet.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Minimal MQTT 3.1.1: broker, device and server in the SAME script (127.0.0.1, port 18731)</span>
<span class="tok-comment">// Just enough to see real packets: CONNECT, SUBSCRIBE, PUBLISH (QoS 0).</span>
import net from 'node:net';

const PORT = 18731;
const hex = (b) =&gt; [...b].map((x) =&gt; x.toString(16).padStart(2, '0')).join(' ');
const str = (s) =&gt; { const b = Buffer.from(s); return Buffer.concat([Buffer.from([b.length &gt;&gt; 8, b.length &amp; 255]), b]); };
function packet(byte1, body) {   <span class="tok-comment">// fixed header + remaining length (1 byte is enough for small packets)</span>
  if (body.length &gt; 127) throw new Error('packet too large for this example');
  return Buffer.concat([Buffer.from([byte1, body.length]), body]);
}
const connect = (id) =&gt; packet(0x10, Buffer.concat([str('MQTT'), Buffer.from([4, 0x02, 0, 60]), str(id)]));
const subscribe = (pid, topic) =&gt; packet(0x82, Buffer.concat([Buffer.from([pid &gt;&gt; 8, pid &amp; 255]), str(topic), Buffer.from([0])]));
const publish = (topic, payload) =&gt; packet(0x30, Buffer.concat([str(topic), Buffer.from(payload)]));

<span class="tok-comment">// cut whole packets out of the TCP byte stream (TCP has no message boundaries!)</span>
function splitPackets(state, chunk, onPacket) {
  state.buf = Buffer.concat([state.buf, chunk]);
  while (state.buf.length &gt;= 2) {
    const len = state.buf[1];
    if (state.buf.length &lt; 2 + len) break;
    onPacket(state.buf.subarray(0, 2 + len));
    state.buf = state.buf.subarray(2 + len);
  }
}

const subs = [];   <span class="tok-comment">// list of subscriptions {sock, topic}</span>
const broker = net.createServer((sock) =&gt; {
  const state = { buf: Buffer.alloc(0) };
  sock.on('data', (d) =&gt; splitPackets(state, d, (p) =&gt; {
    const type = p[0] &gt;&gt; 4;
    if (type === 1) { console.log(&#96;[broker] CONNECT   &lt;- &#36;{hex(p)}&#96;); sock.write(Buffer.from([0x20, 2, 0, 0])); }
    else if (type === 8) {
      const topicLen = (p[4] &lt;&lt; 8) | p[5], topic = p.subarray(6, 6 + topicLen).toString();
      subs.push({ sock, topic });
      console.log(&#96;[broker] SUBSCRIBE &lt;- &#36;{hex(p)}  (topic "&#36;{topic}")&#96;);
      sock.write(Buffer.from([0x90, 3, p[2], p[3], 0]));
    } else if (type === 3) {
      const topicLen = (p[2] &lt;&lt; 8) | p[3], topic = p.subarray(4, 4 + topicLen).toString();
      console.log(&#96;[broker] PUBLISH   &lt;- &#36;{hex(p)}  (topic "&#36;{topic}", tải trọng &#36;{p.length - 4 - topicLen} byte)&#96;);
      for (const s of subs) if (s.topic === topic) s.sock.write(p);
    }
  }));
});

function client(onPacket) {
  return new Promise((resolve) =&gt; {
    const sock = net.connect(PORT, '127.0.0.1');
    const state = { buf: Buffer.alloc(0) };
    sock.on('data', (d) =&gt; splitPackets(state, d, (p) =&gt; onPacket(sock, p)));
    sock.on('connect', () =&gt; resolve(sock));
  });
}
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

broker.listen(PORT, '127.0.0.1', async () =&gt; {
  console.log(&#96;== MQTT tối giản trên 127.0.0.1:&#36;{PORT} ==&#96;);
  const server = await client((s, p) =&gt; {
    if ((p[0] &gt;&gt; 4) === 3) {
      const topicLen = (p[2] &lt;&lt; 8) | p[3];
      console.log(&#96;[server]  nhận "&#36;{p.subarray(4, 4 + topicLen)}" = &#36;{p.subarray(4 + topicLen)} độ C&#96;);
    }
  });
  server.write(connect('server-node')); server.write(subscribe(1, 'nha/phong-khach/nhiet-do'));
  await sleep(100);
  const device = await client(() =&gt; {});
  device.write(connect('esp32-001'));
  await sleep(100);
  device.write(publish('nha/phong-khach/nhiet-do', '27.5'));
  await sleep(150);
  device.end(); server.end(); broker.close();
  console.log('== xong, đã đóng broker ==');
});</code></pre>
<div class="out">== MQTT tối giản trên 127.0.0.1:18731 ==
[broker] CONNECT   &lt;- 10 17 00 04 4d 51 54 54 04 02 00 3c 00 0b 73 65 72 76 65 72 2d 6e 6f 64 65
[broker] SUBSCRIBE &lt;- 82 1d 00 01 00 18 6e 68 61 2f 70 68 6f 6e 67 2d 6b 68 61 63 68 2f 6e 68 69 65 74 2d 64 6f 00  (topic "nha/phong-khach/nhiet-do")
[broker] CONNECT   &lt;- 10 15 00 04 4d 51 54 54 04 02 00 3c 00 09 65 73 70 33 32 2d 30 30 31
[broker] PUBLISH   &lt;- 30 1e 00 18 6e 68 61 2f 70 68 6f 6e 67 2d 6b 68 61 63 68 2f 6e 68 69 65 74 2d 64 6f 32 37 2e 35  (topic "nha/phong-khach/nhiet-do", tải trọng 4 byte)
[server]  nhận "nha/phong-khach/nhiet-do" = 27.5 độ C
== xong, đã đóng broker ==</div>
<p>Decode the <code>PUBLISH</code> line byte by byte: <code>30</code> — the first byte, whose high half <code>3</code> means packet type "PUBLISH"; <code>1e</code> = 30 is the number of remaining bytes; <code>00 18</code> = 24 is the topic length; then 24 bytes of the text <code>nha/phong-khach/nhiet-do</code>; finally <code>32 37 2e 35</code> are the characters <code>2</code>, <code>7</code>, <code>.</code>, <code>5</code> in ASCII — the payload "27.5". The whole message is a few dozen bytes. That is why MQTT suits small chips: a battery-powered sensor can send one such packet and go back to sleep.</p>
<p>(The real firmware that sends this packet from an ESP32 belongs to Chapter 13; the packet-building logic matches the program above. Chapter 13 builds the broker and a Node.js backend storing into PostgreSQL in full.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "IoT means putting everything on the network".</strong> It does not. A device that is networked but has no updates, a default password and an open debug port is a slow-burning bomb — section 6 below tells the Mirai story from 2016. The right question is not "can it be networked" but "<em>what does it need the network for, and what happens if an attacker controls it</em>". Chapter 14 is dedicated to this.</p></div>

<h3>4. History — from the Intel 4004 to the ESP32</h3>
<p>Embedded systems existed before microprocessors: the Apollo programme's guidance computer (1960s) is often cited as one of the earliest embedded computers — inside a spacecraft, doing one job, navigation. What made embedded systems <em>affordable for everyone</em> was shrinking a whole computer onto one cheap chip.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1971</span><span class="lz-t">Intel 4004</span><span class="lz-d">The first commercial single-chip microprocessor: a 4-bit CPU with about 2,300 transistors, 10 µm process. Designed to order for the calculator maker Busicom (Japan).</span></div>
  <div class="lz-step"><span class="lz-k">Mid-1970s → 1980</span><span class="lz-t">Single-chip microcontrollers</span><span class="lz-d">CPU + memory + I/O ports on one chip. Intel's 8051 family (1980) still lives on today as a core inside many chips.</span></div>
  <div class="lz-step"><span class="lz-k">2005</span><span class="lz-t">Arduino</span><span class="lz-d">Born in Ivrea (Italy) at the Interaction Design Institute Ivrea: a cheap board plus an easy programming environment, opening the door to students, artists and self-learners.</span></div>
  <div class="lz-step"><span class="lz-k">2014 → 2016</span><span class="lz-t">ESP8266, then ESP32</span><span class="lz-d">Espressif put Wi-Fi into a cheap chip (ESP8266 became popular from 2014); the ESP32 launched in 2016 adding Bluetooth, two Xtensa LX6 cores up to 240 MHz and 520 KB SRAM.</span></div>
</div>
<p>The picture above (once available) is a close-up of an Arduino UNO board: the black rectangular chip in the middle is the <strong>ATmega328P</strong>, beside it the USB socket and two rows of pin sockets. If there is no picture: remember that the <em>board</em> is the whole circuit card (chip + power circuit + USB port + sockets) while the <em>chip</em> is just the black piece in the middle.</p>
<p>Three things to remember from this timeline:</p>
<ul>
  <li><strong>Chips get wider.</strong> The 4004 handled 4 bits at a time; the UNO's ATmega328P is 8-bit; the ESP32 is 32-bit. "Wider" does not automatically mean "better" — it is about choosing the tool for the job (Lesson 0.3 compares them).</li>
  <li><strong>Arduino is not a chip.</strong> It is a <em>platform</em>: a board with a ready-made power circuit and USB port, a pre-installed loader (bootloader) and libraries such as <code>digitalWrite</code> and <code>millis</code>. Its programming environment was influenced by the Processing and Wiring projects. The chip inside the UNO is the ATmega328P, whose datasheet is now published by Microchip (Microchip acquired Atmel in 2016).</li>
  <li><strong>Networking entered cheap chips.</strong> Before the ESP8266/ESP32, adding Wi-Fi to an Arduino board needed a separate module; afterwards a low-cost chip had Wi-Fi built in — and IoT for learners took off. That is also why IOT102's advanced lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">(Lesson A.1)</a> points you onward to the ESP32.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Arduino = ATmega328P" or "ESP32 = a board".</strong> When reading job ads, documentation or forums, separate three layers: the <em>chip</em> (ATmega328P, ESP32), the <em>board</em> (Arduino UNO, ESP32 DevKit — chip plus support circuitry) and the <em>programming environment</em> (Arduino IDE, ESP-IDF, PlatformIO). Mixing layers makes you read the wrong document (a datasheet belongs to the chip, a schematic to the board) and pick the wrong library.</p></div>

<h3>5. How it differs: IOT102, web programming, CEA201, PLCs, embedded Linux</h3>
<p>Newcomers often ask "how is this different from what I already know, and why learn it?". Here is the comparison map:</p>
<table>
  <thead><tr><th>What you know</th><th>Relation to this course</th></tr></thead>
  <tbody>
    <tr><td><strong>IOT102</strong> (Arduino UNO + Tinkercad)</td><td>This course is the <em>deep dive</em>. IOT102 teaches you to <em>use</em> things (<code>digitalWrite</code>, <code>analogRead</code>); this course teaches <em>why they work</em> (where chips come from, transistors, registers, interrupts, buses) and <em>how to make them right</em> (professional C, testing, FreeRTOS, OTA, security). You do not repeat anything — each lesson says "↪ Already learned in IOT102" and then goes deeper.</td></tr>
    <tr><td><strong>Web programming</strong> (Node.js, Next.js)</td><td>The same kind of logic but different rules: tiny resources, no garbage collector in C, no <code>try/catch</code>, nobody restarts you if you hang. Table just below. The link: your IoT backend <em>is</em> Node.js (Chapter 13).</td></tr>
    <tr><td><strong>CEA201</strong> Computer Architecture</td><td>CEA201 teaches the CPU, memory and binary <em>on paper</em>. This course shows them <em>on a real chip</em> (Chapter 5) — one you can buy, program and measure.</td></tr>
    <tr><td><strong>PLC</strong> (<em>Programmable Logic Controller</em>)</td><td>A PLC is a rugged industrial computer sold as a ready-made cabinet unit, born in the late 1960s to replace relay cabinets in car factories, programmed in languages defined by the IEC 61131-3 standard (often ladder diagrams). A microcontroller is a <em>component</em>; a PLC is a packaged <em>product</em> — pricier, with more industrial standards, and often with a microcontroller inside. This course goes the "design it yourself" way, not the "configure a cabinet" way.</td></tr>
    <tr><td><strong>Embedded Linux</strong> (Raspberry Pi…)</td><td>Runs a full Linux operating system on a stronger chip with more RAM, slower boot and more power draw; programming feels close to server programming. Lesson 0.3 separates MCU, MPU and SoC; Lesson 17.2 covers embedded Linux.</td></tr>
  </tbody>
</table>
<p>To picture "where the code runs", stack them by strength:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Server / cloud</span><span class="lz-v">GBs of RAM, a full operating system, people operating it. Node.js, PostgreSQL — where you are already strong.</span></div>
  <div class="lz-layer"><span class="lz-k">Embedded Linux (Raspberry Pi…)</span><span class="lz-v">An application processor plus Linux, a camera or light AI, slower to boot.</span></div>
  <div class="lz-layer"><span class="lz-k">MCU with an RTOS (ESP32 + FreeRTOS)</span><span class="lz-v">A few hundred KB of RAM, several tasks sharing cores, Wi-Fi/BLE. Chapter 11.</span></div>
  <div class="lz-layer"><span class="lz-k">"Bare" MCU (Arduino UNO)</span><span class="lz-v">2 KB of RAM, one loop, you control every byte and every clock cycle. Chapters 5–7.</span></div>
</div>
<p>To feel the gap, run this small program: it prints the sizes of number types on your machine (the <code>int</code> of an 8-bit AVR chip is only 2 bytes but on a laptop it is 4 — which is why firmware uses fixed-width types <code>uint8_t</code> and <code>uint16_t</code>, Lesson 6.1) and compares RAM budgets.</p>
<pre><code class="language-c"><span class="tok-comment">// Memory budget: microcontroller versus server (assuming 1 KB = 1024 bytes)</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

int main(void) {
  printf("== Kích thước kiểu dữ liệu trên MÁY NÀY (trên AVR 8 bit: int = 2 byte) ==&#92;n");
  printf("uint8_t  = %zu byte&#92;n", sizeof(uint8_t));
  printf("uint16_t = %zu byte&#92;n", sizeof(uint16_t));
  printf("int      = %zu byte&#92;n", sizeof(int));
  printf("long     = %zu byte&#92;n", sizeof(long));
  printf("float    = %zu byte&#92;n", sizeof(float));
  const double uno_sram = 2.0 * 1024, esp32_sram = 520.0 * 1024, server_ram = 2.0 * 1024 * 1024 * 1024;
  printf("== Ngân sách RAM (datasheet: UNO 2 KB SRAM, ESP32 520 KB SRAM) ==&#92;n");
  printf("UNO chứa được %.0f số float (4 byte), nếu không dùng gì khác&#92;n", uno_sram / 4);
  printf("ESP32 chứa được %.0f số float&#92;n", esp32_sram / 4);
  printf("VÍ DỤ với giả định máy chủ 2 GiB RAM: gấp UNO %.0f lần, gấp ESP32 %.0f lần&#92;n", server_ram / uno_sram, server_ram / esp32_sram);
  return 0;
}</code></pre>
<div class="out">== Kích thước kiểu dữ liệu trên MÁY NÀY (trên AVR 8 bit: int = 2 byte) ==
uint8_t  = 1 byte
uint16_t = 2 byte
int      = 4 byte
long     = 8 byte
float    = 4 byte
== Ngân sách RAM (datasheet: UNO 2 KB SRAM, ESP32 520 KB SRAM) ==
UNO chứa được 512 số float (4 byte), nếu không dùng gì khác
ESP32 chứa được 133120 số float
VÍ DỤ với giả định máy chủ 2 GiB RAM: gấp UNO 1048576 lần, gấp ESP32 4033 lần</div>
<p>The two figures for the UNO (2 KB SRAM) and ESP32 (520 KB SRAM) come from the datasheets; the "how many times larger" figure is an <strong>example with the assumption of a server with 2 GiB of RAM</strong> (1 GiB = 1024 × 1024 × 1024 bytes), not your VPS's configuration. The meaning: the UNO can hold only 512 <code>float</code> numbers. Someone used to web development — <code>JSON.parse</code> a big array, concatenate strings freely — will use up the RAM after a single line. This is where Lesson 6.3 "Living in 2 KB of RAM" picks up.</p>
<table>
  <thead><tr><th></th><th>Web backend (Node.js)</th><th>Embedded firmware</th></tr></thead>
  <tbody>
    <tr><td>Memory</td><td>GBs; when exhausted, swap or OOM-kill</td><td>A few KB to a few hundred KB; when exhausted, it breaks immediately</td></tr>
    <tr><td>On error</td><td>Returns HTTP 500, logs, container restarts</td><td>The device may hang inside a wall, with nobody seeing a log — you need a <em>watchdog</em> (Lesson 7.4)</td></tr>
    <tr><td>Updates</td><td>Deploy in minutes</td><td>Re-flash by cable, or signed OTA (Chapters 11, 14)</td></tr>
    <tr><td>Timing</td><td>"As fast as possible"</td><td>Must be <em>on time</em> (<em>real-time</em>): being 10 ms late can be a failure</td></tr>
    <tr><td>Testing</td><td>CI, staging</td><td>Run on a laptop, simulate, then real hardware; field bugs are expensive</td></tr>
    <tr><td>Power</td><td>Plugged in</td><td>May run for months on a battery — every mA counts (Lesson 7.5)</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing firmware like web code.</strong> Habits from the web: create new strings constantly, wait with <code>delay</code> the way you <code>await sleep</code> for a whole second (the whole chip stands still), think "on error, log and carry on". On a small chip: constant string concatenation fragments the heap and the device hangs after a few hours (Lesson 6.3), <code>delay</code> makes the device blind to button presses (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Lesson 8.1</a>), and silent errors can become real incidents (section 6). Prevention: measure the RAM budget first, write state machines instead of <code>delay</code>, add a watchdog.</p></div>

<h3>6. Real systems that run embedded software — and incidents with names</h3>
<p>Embedded is not a toy. Below are systems and incidents with public documentation; every row has a source so you can check it yourself. The goal is not to tell fun stories but to see <em>why the rest of the course stresses testing, interrupts, watchdogs and security</em>.</p>
<table>
  <thead><tr><th>System / incident</th><th>What happened</th><th>Lesson and where to learn it</th><th>Source</th></tr></thead>
  <tbody>
    <tr><td><strong>Ariane 5, flight 501</strong> — 4 June 1996</td><td>The rocket self-destructed less than a minute after leaving the pad: the inertial-navigation software converted a 64-bit floating-point number to a 16-bit integer, overflowed, and the system received wrong results.</td><td>Data types and number limits are life-or-death. → Lessons 5.3, 6.1</td><td>Report of the inquiry board (chair J. L. Lions), 1996</td></tr>
    <tr><td><strong>Mars Pathfinder</strong> — 1997</td><td>The Mars lander kept resetting itself because of <em>priority inversion</em> in the VxWorks real-time operating system; ground controllers fixed it by enabling <em>priority inheritance</em> remotely.</td><td>Two tasks fighting over a resource can hang the whole system. And: because the device could be updated remotely, it was saved. → Lessons 11.4, 11.5</td><td>NASA/JPL records on the Pathfinder flight software, 1997</td></tr>
    <tr><td><strong>Jeep Cherokee</strong> — 2015</td><td>Charlie Miller and Chris Valasek controlled a car remotely through its Uconnect infotainment system; Fiat Chrysler recalled about 1.4 million vehicles.</td><td>A car network once considered "closed" becomes an attack surface once it touches the outside. → Chapter 14 (and CAN in Lesson 10.5)</td><td>Wired, 21 July 2015; Fiat Chrysler's recall notice</td></tr>
    <tr><td><strong>Mirai</strong> — 2016</td><td>Malware scanned IoT devices (cameras, recorders) that still used default passwords over Telnet, turned them into a botnet and launched a DDoS attack on the DNS provider Dyn on 21 October 2016, making many large sites hard to reach.</td><td>Default passwords, no updates, open ports: three cheap mistakes with an expensive price. → Lesson 14.1 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-de-doa">IOT102 Lesson 10.1</a>)</td><td>Public analyses of the Dyn incident and the published Mirai source code, 2016</td></tr>
    <tr><td><strong>Cardiac pacemakers</strong> — August 2017</td><td>The US Food and Drug Administration (FDA) announced a firmware update for certain Abbott (formerly St. Jude Medical) pacemakers to fix cybersecurity vulnerabilities.</td><td>Medical devices are embedded systems too; they need a safe update path. → Lessons 11.5, 14.3</td><td>FDA safety communication, 2017</td></tr>
    <tr><td><strong>Chip shortage</strong> — 2020–2023</td><td>Many car makers cut production because control chips were short — one missing small component can stop a whole production line.</td><td>The supply chain is part of the design: choose chips that have alternative sources. → Lessons 0.1, 0.3</td><td>Car makers' statements and business press, 2021–2022</td></tr>
  </tbody>
</table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Logic and arithmetic errors (Ariane 5)</div><div class="lz-nsub">Caught by boundary testing: the largest number, the smallest, overflow. → Chapters 5–6</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Concurrency errors (Pathfinder)</div><div class="lz-nsub">Appear only when two things overlap in time — hard to reproduce. → Chapters 7, 11</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Security errors (Jeep, Mirai, pacemakers)</div><div class="lz-nsub">Connecting to a network opens extra paths for outsiders. → Chapter 14</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Supply errors (chip shortage)</div><div class="lz-nsub">Not a code bug — a design-decision bug. → Chapter 0</div></div></div>
</div>
<p>One more worth remembering: the Therac-25 radiation-therapy machine (1985–1987) overdosed patients because of a race condition in its control software, according to the analysis by Nancy Leveson and Clark Turner (IEEE Computer, 1993). That is why aviation, automotive and medical industries have their own <strong>coding standards</strong>: cars use the MISRA C rule set (first published in 1998 by the UK motor-industry association) and the AUTOSAR software-architecture standard (a partnership of car makers and suppliers formed in 2003). You do not need those yet, but this course teaches the right habits from the start (Lesson 17.1 introduces them).</p>
<div class="callout danger"><strong>What if a shipped device cannot be updated?</strong> For Jeep, Fiat Chrysler had to recall about 1.4 million vehicles. For you, the most practical lesson of the course is: <em>when designing a product, think about the update path first</em> — because finding a bug after shipping is certain to happen; only the date is unknown.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "small chip, small bug".</strong> A bug in a small chip can break something large: a rocket, a car, a heartbeat. Do not turn that into fear either — you will not be writing pacemaker firmware tomorrow. But the habits you practise with the tiny traffic light — testing, checking type sizes, separating logic from hardware — are the same habits teams use on big products.</p></div>

<h3>7. Prerequisites — a ten-minute self-check</h3>
<p>This course does <em>not</em> require you to know electronics (Chapter 1 starts from voltage and current). But there are two foundations you should have and one that is "nice to have":</p>
<table>
  <thead><tr><th>Foundation</th><th>How much you need</th><th>Where to learn</th></tr></thead>
  <tbody>
    <tr><td><strong>IOT102</strong></td><td>Know setup()/loop(), wiring an LED and a button, reading analog, using Serial — the level you reached at school. Not enough yet? No problem: Chapters 1–4 revisit each idea in different words.</td><td><a href="/courses/internet-of-things">IOT102 course</a>; especially <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Lesson 3.1 Ohm's law</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Lesson 4.1 digital I/O</a></td></tr>
    <tr><td><strong>PRF192</strong> — basic C</td><td>Variables, integer types, loops, functions, arrays, <code>struct</code> at reading level. Advanced pointers, <code>volatile</code>, bit masks: this course explains them on the spot.</td><td><a href="/courses/programming-fundamentals">PRF192 course</a></td></tr>
    <tr><td><strong>CEA201</strong> (optional, "nice to have")</td><td>CPU, binary and memory at concept level; Lesson 0.2 and Chapter 5 will reconnect them.</td><td><a href="/courses/computer-organization-and-architecture">CEA201 course</a></td></tr>
  </tbody>
</table>
<p>Quick check with a calculation you will do dozens of times: <em>choosing a resistor in series with an LED</em>. The picture: voltage is a difference in water level; a resistor is a narrow section of pipe; without the narrow pipe, water rushes straight into the little wheel (the LED) and breaks it. Ohm's law: <code>R = (Vcc − Vf) / I</code>, where <code>Vf</code> (<em>forward voltage</em>) is the voltage the LED "consumes" when lit. The program below calculates with the <strong>assumption of a 5 V supply and a red LED with Vf = 2.0 V</strong> (a typical figure; real LEDs vary and you will read the datasheet in Lesson 2.5), then looks at what happens with different resistors.</p>
<pre><code class="language-c"><span class="tok-comment">// Current-limiting resistor for an LED (example with assumptions: 5 V supply, red LED Vf = 2.0 V)</span>
#include &lt;stdio.h&gt;

int main(void) {
  const double vcc = 5.0, vf = 2.0, target_a = 0.010;
  double r = (vcc - vf) / target_a;
  printf("== Điện trở hạn dòng LED (giả định: Vcc=%.1f V, Vf=%.1f V) ==&#92;n", vcc, vf);
  printf("Muốn %.0f mA -&gt; R = (%.1f - %.1f) / %.3f = %.0f ohm&#92;n", target_a * 1000, vcc, vf, target_a, r);
  const double resistors[] = {1000, 470, 330, 220, 100, 47};
  puts("R (ohm) | dòng qua LED (mA) | nhận xét");
  for (int k = 0; k &lt; 6; k++) {
    double i_ma = (vcc - vf) / resistors[k] * 1000.0;
    <span class="tok-comment">// thresholds: 20 mA is the recommended level, 40 mA is the absolute maximum of one pin</span>
    const char *verdict = i_ma &lt;= 20.0 ? "an toàn" : (i_ma &lt;= 40.0 ? "vượt mức khuyên dùng 20 mA" : "vượt cực đại 40 mA của chân");
    printf("%7.0f | %17.2f | %s&#92;n", resistors[k], i_ma, verdict);
  }
  return 0;
}</code></pre>
<div class="out">== Điện trở hạn dòng LED (giả định: Vcc=5.0 V, Vf=2.0 V) ==
Muốn 10 mA -&gt; R = (5.0 - 2.0) / 0.010 = 300 ohm
R (ohm) | dòng qua LED (mA) | nhận xét
   1000 |              3.00 | an toàn
    470 |              6.38 | an toàn
    330 |              9.09 | an toàn
    220 |             13.64 | an toàn
    100 |             30.00 | vượt mức khuyên dùng 20 mA
     47 |             63.83 | vượt cực đại 40 mA của chân</div>
<p>The ideal resistor is 300 Ω, but your kit does not have that value; the standard resistor series has 330 Ω or 220 Ω, giving 9.09 mA or 13.64 mA — both bright enough and safe. If you use 47 Ω instead, the computed current reaches 63.83 mA — above the 40 mA absolute maximum per pin in the ATmega328P datasheet (Arduino recommends no more than 20 mA per pin). <strong>If you remove the resistor entirely</strong>, the current is limited only by the tiny resistance of the chip pin and the LED themselves — far beyond any allowed level; the LED or the chip pin may be damaged. Lessons 1.2 and 2.4 teach this thoroughly.</p>
<div class="callout ok"><strong>You have enough background if</strong> (1) you can type and run a C <code>printf</code> program like the ones above (or are willing to follow the "Run it step by step" section); (2) you have built an LED + button circuit in Tinkercad or in an IOT102 lab (borrowing a library KIT or simulating both count); (3) you are comfortable opening a web page in a browser. Not sure about (1)? Do Lesson 0.9 and come back.</div>

<h3>8. What you can do afterwards — and what jobs it leads to</h3>
<p>Each chapter ends with something you can <em>do</em>, not just <em>know</em>. By the end you can:</p>
<ul>
  <li><strong>Explain</strong> how a chip is made (sand → wafer → photolithography → packaging) and why transistors combine into a computer (Chapters 0, 3).</li>
  <li><strong>Calculate and build circuits safely</strong>: Ohm's law, voltage dividers, current-limiting resistors, transistors/MOSFETs as switches, 3.3 V / 5 V logic levels, reading datasheets (Chapters 1–4).</li>
  <li><strong>Program microcontrollers</strong> in C/C++ at both library and register level: timers, interrupts, ADC, PWM, UART/I2C/SPI (Chapters 5–10).</li>
  <li><strong>Make an ESP32 connect over Wi-Fi/BLE with FreeRTOS</strong> and an STM32 with HAL, DMA and SWD debugging (Chapters 11–12).</li>
  <li><strong>Send device data to the cloud</strong> through MQTT + Node.js + PostgreSQL and draw a dashboard (Chapter 13).</li>
  <li><strong>Secure and harden devices</strong>: TLS, signed OTA, secure boot, watchdogs (Chapter 14).</li>
  <li><strong>Build a ladder of projects yourself</strong>, from a traffic light to a mini self-driving car and an IoT fleet with OTA (Chapters 15–16).</li>
</ul>
<p>On careers, the four job families below really exist; titles differ from company to company, so read the <em>job description</em>, not only the title. The course promises no salaries or job counts — those change by year and place; read real job postings (Lesson 17.1 has an exercise for exactly that).</p>
<table>
  <thead><tr><th>Role</th><th>Daily work</th><th>What this course provides</th></tr></thead>
  <tbody>
    <tr><td><strong>Firmware engineer</strong></td><td>Write, test and debug code that runs on chips; read datasheets; work with hardware engineers.</td><td>Chapters 5–7, 10, 12 (registers, interrupts, buses, DMA, SWD)</td></tr>
    <tr><td><strong>IoT developer</strong> (connected-device engineer)</td><td>ESP32/Wi-Fi/BLE, protocols, OTA updates, connecting devices to the cloud.</td><td>Chapters 11, 13, 14</td></tr>
    <tr><td><strong>Automotive embedded engineer</strong></td><td>Write software for controllers inside cars under strict safety standards (MISRA C, AUTOSAR), talking over CAN.</td><td>Chapters 6, 10.5, 17.1 (introduction)</td></tr>
    <tr><td><strong>IoT backend/platform developer</strong></td><td>Receive device data over MQTT/HTTP, store time series, draw dashboards, manage a fleet of devices.</td><td>Chapter 13 — close to the Node.js skills you already have</td></tr>
  </tbody>
</table>
<p>If you are about to start an internship or interview for one, ask your mentor about the company's "embedded/automotive/IoT" unit — many large software companies have one. Whether you go the web way or the embedded way, understanding <em>both sides</em> of an IoT product is a clear advantage: most device teams badly need someone who speaks both the "language of servers" and the "language of chips".</p>

<h3>9. Study map: before, alongside and after</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Learn BEFORE (or alongside)</div><div class="lz-nsub"><a href="/courses/internet-of-things">IOT102</a> (Arduino) · <a href="/courses/programming-fundamentals">PRF192</a> (C) · <a href="/courses/computer-organization-and-architecture">CEA201</a> (CPU, binary)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Learn ALONGSIDE — device side</div><div class="lz-nsub"><a href="/courses/linux-bash">Linux and Bash</a> (command line, used for embedded Linux and flashing) · <a href="/courses/operating-systems">OSG202 Operating Systems</a> and <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> (tasks, scheduling, synchronisation — the base of FreeRTOS) · <a href="/courses/mathematics-for-engineering">MAE101</a> (Maths for engineering)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Learn ALONGSIDE — network and cloud side (from Chapter 11)</div><div class="lz-nsub"><a href="/courses/nwc204-computer-networking">NWC204 Networking</a> · <a href="/courses/networking-for-developers">Networking for Developers</a> · <a href="/courses/nodejs">Node.js</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/docker">Docker</a> (packaging the backend) · <a href="/courses/observability-monitoring">Observability</a> (dashboards, alerts) · <a href="/courses/socket-io">Socket.IO</a> (real time)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Learn AFTER — security and extensions</div><div class="lz-nsub"><a href="/courses/applied-cryptography">Applied Cryptography</a> · <a href="/courses/web-security">Web Security</a> · <a href="/courses/network-security">Network Security</a> · <a href="/courses/reverse-engineering">Reverse Engineering</a> (reading firmware) · <a href="/courses/machine-learning">Machine Learning</a> and <a href="/courses/deep-learning">Deep Learning</a> (towards TinyML) · <a href="/courses/debug-co-phuong-phap">Systematic Debugging</a> · <a href="/courses/python">Python</a> (supporting tools)</div></div></div>
</div>
<p>These links are only "further reading": each lesson in the course is enough to learn from zero, and teaches on the spot what that lesson uses.</p>

<h3>10. Where the course goes</h3>
<p>The eighteen chapters (0–17) group into four stages; each chapter ends with a 🧪 Lab plus a 🛠 Project milestone, and an 8-question quiz:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Chapter 0 — From a grain of sand to a blinking LED</div><div class="lz-nsub">How a chip is made (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1</a>), why it can compute (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">0.2</a>), the chip landscape (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">0.3</a>)</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 1–4 — Electricity, components, semiconductors, reading and building circuits</div><div class="lz-nsub">Ohm, dividers, power sources, measuring · resistors, capacitors, inductors, diodes, datasheets · BJT/MOSFET/CMOS · schematics, breadboards, simulation, logic levels, PCB</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 5–10 — Inside the microcontroller and connecting to the world</div><div class="lz-nsub">Registers, bits, build/flash, start-up · embedded C · timers, interrupts, sleep · ADC, digital filters · sensors, motors · UART, I2C, SPI, CAN</div></div></div>
  <div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 11–17 — Wireless, STM32, cloud, security, projects, careers</div><div class="lz-nsub">ESP32, FreeRTOS, OTA · STM32, DMA, SWD · MQTT, Node.js, PostgreSQL · device security · two project ladders · careers, embedded Linux, TinyML, interviews</div></div></div>
</div>
<p>Each lesson follows a rhythm: <strong>see it</strong> (diagrams, simulation), <strong>do it</strong> (run programs, build virtual circuits), <strong>inside the chip</strong> (where it happens), <strong>real incidents</strong>, <strong>how companies do it</strong>, <strong>interview</strong>. No hardware yet? You use <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi</a> for firmware, <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> for analog circuits and <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad</a> when following the school labs — the next lesson (0.9) shows how to use them and what kit to buy when you want one.</p>

<h3>11. The course-long project: a nine-rung project ladder</h3>
<p>Learning embedded without building projects is like learning to swim on the shore. This course has <strong>one course-long project</strong>: you choose a topic today, and at the <strong>end of each chapter</strong> a "🛠 Project milestone" lesson applies that chapter's knowledge to your topic. At the end of the course you finish and <strong>defend</strong> the project (questions like a committee would ask, graded by a rubric). In parallel the course has a <strong>project ladder</strong> — nine sample problems from easy to hard that we build together, step by step, in Chapters 15–16, each rung resting on the previous one:</p>
<table>
  <thead><tr><th>Rung</th><th>Project</th><th>New skills</th><th>Runs on</th><th>Lesson</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Traffic light with a pedestrian button</td><td>State machine, <code>millis</code> without <code>delay</code>, testing</td><td>Wokwi UNO</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-1-den-giao-thong">15.1</a></td></tr>
    <tr><td>2</td><td>Mini elevator</td><td>Request queue, stepper motor, limit switches, door safety</td><td>Wokwi</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-2-thang-may-mini">15.2</a></td></tr>
    <tr><td>3</td><td>Smart door lock</td><td>Keypad, RFID, EEPROM, brute-force protection</td><td>Wokwi</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-3-khoa-cua">15.3</a></td></tr>
    <tr><td>4</td><td>Weather station</td><td>BME280, OLED, MQTT, web chart</td><td>Wokwi ESP32 + your own Node.js</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-4-tram-thoi-tiet">15.4</a></td></tr>
    <tr><td>5</td><td>Smart home</td><td>Relays, timers, phone control, security</td><td>Wokwi ESP32 + dashboard</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-5-nha-thong-minh">15.5</a></td></tr>
    <tr><td>6</td><td>Line-following and obstacle-avoiding cars</td><td>PID, H-bridge, ultrasonic on a sweeping servo</td><td>Simulation + (if you have a kit) a real car</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-2-xe-do-line">16.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-3-xe-tranh-vat-can">16.3</a></td></tr>
    <tr><td>7</td><td>Two-wheel self-balancing robot</td><td>IMU, complementary filter, tilt-angle PID</td><td>Numeric simulation, then hardware if available</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-4-robot-can-bang">16.4</a></td></tr>
    <tr><td>8</td><td>Mini self-driving car with a camera</td><td>Image → lane, intro to OpenCV, TinyML, safety limits</td><td>Simulation + ESP32-CAM/Raspberry Pi if available</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">16.5</a></td></tr>
    <tr><td>9</td><td>IoT fleet with OTA, cloud and security</td><td>Device provisioning, signed OTA, dashboard, report</td><td>Wokwi + a Node.js/PostgreSQL backend</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">16.6</a></td></tr>
  </tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Today</span><span class="lz-t">Choose a topic</span><span class="lz-d">Fill in the "topic card" below; choose a topic of rung 1–5 size if you are new, or invent your own.</span></div>
  <div class="lz-step"><span class="lz-k">Every chapter</span><span class="lz-t">Project milestone</span><span class="lz-d">Apply the chapter's knowledge to your topic; hand in a verifiable result (with a "Done when").</span></div>
  <div class="lz-step"><span class="lz-k">End of course</span><span class="lz-t">Finish and defend</span><span class="lz-d">Report, demo, answer committee-style questions; graded by a rubric.</span></div>
</div>
<h3>Suggested topics for your final project</h3>
<p>Here are <strong>nine suggested topics</strong>; pick one, or use the last box to invent your own. Each can start small (a simulated version) and grow.</p>
<ol>
  <li><strong>Smart traffic light</strong> — pedestrian button, night mode with blinking yellow, log button presses and send them to a server.</li>
  <li><strong>Mini elevator</strong> — 3 floors, a floor-call queue, limit switches, an error when the door is not closed.</li>
  <li><strong>Code + card door lock</strong> — enter a code or scan an RFID card, lock out after 3 wrong tries, send the open-door log to a server.</li>
  <li><strong>Weather / air-quality station</strong> — read a BME280, send over MQTT to Node.js, store in PostgreSQL, draw a chart on your own website.</li>
  <li><strong>Smart home</strong> — control a light/fan (through an isolated relay module, or simulation only), timers, an open-door alert. <strong>Warning: 220 V mains power can kill. Beginners should only simulate or use low-voltage loads (e.g. 5–12 V); never wire anything into a wall socket yourself. Details come in lesson 0.9.</strong></li>
  <li><strong>Line-following car</strong> — an infrared sensor array + PID, race to finish the track fastest.</li>
  <li><strong>Obstacle-avoiding car</strong> — ultrasonic sensor on a sweeping servo, a state machine that steers around.</li>
  <li><strong>Two-wheel self-balancing robot</strong> — IMU + tilt-angle PID (a hard topic; best done after the rungs below it).</li>
  <li><strong>IoT fleet with OTA</strong> — several virtual devices send data, signed firmware updates, a dashboard tracking versions.</li>
</ol>
<p><strong>Your own topic:</strong> you may propose a topic of your own if it has (a) at least one input sensor, (b) at least one output actuator, (c) a clear state machine or control loop, (d) a networking part or a closed-loop control part, and (e) <em>can be verified in simulation</em>. A topic that cannot be verified cannot be graded.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — choosing the biggest topic and skipping rungs.</strong> The balancing robot and the self-driving car sound impressive, but they need PID, IMUs, buses and real-time behaviour — things you only learn mid-course. If you pick a hard topic, cut it yourself into 3 small milestones that run (one running on Wokwi in the first week). A small project that runs smoothly beats a big one that stalls halfway.</p></div>
<p>A sample topic card to fill in (copy it into your notes; when handing in on the web, use the "Register your topic" box below this lesson):</p>
<pre><code class="language-text">Topic name:
Goal in one sentence (what can the user do):
Sensors / inputs:
Actuators / outputs:
State machine (list the states):
Networking part (yes / no, protocol):
Where I verify it (Wokwi / Tinkercad / Falstad / real device):
Milestone for week one:</code></pre>
<p><strong>Please register your final project topic below.</strong> Once chosen, you have done what an engineer does first at a company: <em>write down what you will build and how you will know it is finished</em>.</p>

<h3>12. A taste of rung 1: a traffic light as a pure function</h3>
<p>Before Chapter 1, do one complete round of "idea → code → test" at the smallest scale. A traffic light has three states (GREEN, YELLOW, RED) and one event (a pedestrian presses the button). The professional-firmware way: write the <strong>rule</strong> as a function <code>tl_step</code> that <em>touches no hardware</em> (no <code>digitalWrite</code>), then use that function in two places — in a program on your laptop for testing, and in an Arduino sketch to drive real lights. Same code, different place to run. Syntax explained: <code>typedef struct {…} TrafficLight;</code> bundles three variables into one "record"; <code>TrafficLight *t</code> is a <strong>pointer</strong> — the address of the record, so the function edits the original record directly (<code>t-&gt;light</code> means "the <code>light</code> field of the record <code>t</code> points to"); <code>enum</code> gives names to the numbers 0, 1, 2.</p>
<pre><code class="language-c"><span class="tok-comment">// Traffic-light state machine written as a PURE FUNCTION (no hardware access)</span>
<span class="tok-comment">// The same code runs on an Arduino and on a laptop for testing.</span>
#include &lt;stdbool.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { GREEN, YELLOW, RED } Light;
typedef struct { Light light; uint8_t secs_in_state; bool ped_waiting; } TrafficLight;

static const char *NAMES[] = {"XANH", "VÀNG", "ĐỎ  "};
#define GREEN_MIN 3   <span class="tok-comment">// minimum 3 s of green before yielding to a pedestrian</span>
#define GREEN_MAX 6
#define YELLOW_SECS 2
#define RED_SECS 4

<span class="tok-comment">// Call once per second; button = true if someone just pressed the button</span>
void tl_step(TrafficLight *t, bool button) {
  if (button) t-&gt;ped_waiting = true;   <span class="tok-comment">// latch the request; extra presses do no harm</span>
  t-&gt;secs_in_state++;
  switch (t-&gt;light) {
    case GREEN:
      if (t-&gt;secs_in_state &gt;= GREEN_MAX ||
          (t-&gt;ped_waiting &amp;&amp; t-&gt;secs_in_state &gt;= GREEN_MIN)) {
        t-&gt;light = YELLOW; t-&gt;secs_in_state = 0;
      }
      break;
    case YELLOW:
      if (t-&gt;secs_in_state &gt;= YELLOW_SECS) { t-&gt;light = RED; t-&gt;secs_in_state = 0; t-&gt;ped_waiting = false; }
      break;
    case RED:
      if (t-&gt;secs_in_state &gt;= RED_SECS) { t-&gt;light = GREEN; t-&gt;secs_in_state = 0; }
      break;
  }
}

int main(void) {
  TrafficLight t = {GREEN, 0, false};
  puts("== Đèn giao thông: mỗi dòng là 1 giây ==");
  puts("giây | đèn  | nút");
  for (int s = 1; s &lt;= 16; s++) {
    bool button = (s == 4);       <span class="tok-comment">// a pedestrian presses the button at second 4</span>
    tl_step(&amp;t, button);
    printf("%4d | %s | %s&#92;n", s, NAMES[t.light], button ? "BẤM" : "-");
  }
  <span class="tok-comment">// automatic test: GREEN must never jump straight to RED</span>
  TrafficLight u = {GREEN, 0, false};
  Light prev = u.light; int errors = 0;
  for (int s = 0; s &lt; 1000; s++) {
    tl_step(&amp;u, (s % 7) == 0);
    if (prev == GREEN &amp;&amp; u.light == RED) errors++;
    prev = u.light;
  }
  printf("Kiểm thử 1000 giây: số lần XANH nhảy thẳng sang ĐỎ = %d&#92;n", errors);
  return errors == 0 ? 0 : 1;
}</code></pre>
<div class="out">== Đèn giao thông: mỗi dòng là 1 giây ==
giây | đèn  | nút
   1 | XANH | -
   2 | XANH | -
   3 | XANH | -
   4 | VÀNG | BẤM
   5 | VÀNG | -
   6 | ĐỎ   | -
   7 | ĐỎ   | -
   8 | ĐỎ   | -
   9 | ĐỎ   | -
  10 | XANH | -
  11 | XANH | -
  12 | XANH | -
  13 | XANH | -
  14 | XANH | -
  15 | XANH | -
  16 | VÀNG | -
Kiểm thử 1000 giây: số lần XANH nhảy thẳng sang ĐỎ = 0</div>
<p>Reading the output: the pedestrian presses the button at second 4; by then green has lasted the minimum 3 seconds, so the light switches to YELLOW immediately (printed as VÀNG), YELLOW lasts 2 seconds, RED 4 seconds, then GREEN again. The last line is an <strong>automatic test</strong>: run 1000 seconds with regular button presses, then check "never jump straight from GREEN to RED" — result 0 times. This is as useful as in web work: when you change a rule (say <code>GREEN_MIN</code>), re-running tells you at once whether you broke an old rule, before you plug in a single wire.</p>
<p>The code below is an Arduino sketch that uses exactly the same <code>tl_step</code> function: <code>millis()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Lesson 8.1</a>) returns the milliseconds since power-on, so the sketch calls <code>tl_step</code> once per second without <code>delay</code>. The button uses <code>INPUT_PULLUP</code>: a pull-up resistor inside the chip holds the pin HIGH when the button is not pressed, and pressing connects it to GND, making it LOW. Because <code>tl_step</code> only <em>latches</em> the <code>ped_waiting</code> flag, a bouncing button (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 Lesson 4.4</a>) does no harm at this rung.</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

enum Light { GREEN, YELLOW, RED };
struct TrafficLight { Light light; uint8_t secs_in_state; bool ped_waiting; };

const uint8_t PIN_GREEN = 2, PIN_YELLOW = 3, PIN_RED = 4, PIN_BUTTON = 7;
const uint8_t GREEN_MIN = 3, GREEN_MAX = 6, YELLOW_SECS = 2, RED_SECS = 4;

// same logic as the C program above
void tl_step(TrafficLight *t, bool button) {
  if (button) t-&gt;ped_waiting = true;
  t-&gt;secs_in_state++;
  switch (t-&gt;light) {
    case GREEN:
      if (t-&gt;secs_in_state &gt;= GREEN_MAX || (t-&gt;ped_waiting &amp;&amp; t-&gt;secs_in_state &gt;= GREEN_MIN)) {
        t-&gt;light = YELLOW; t-&gt;secs_in_state = 0;
      }
      break;
    case YELLOW:
      if (t-&gt;secs_in_state &gt;= YELLOW_SECS) { t-&gt;light = RED; t-&gt;secs_in_state = 0; t-&gt;ped_waiting = false; }
      break;
    case RED:
      if (t-&gt;secs_in_state &gt;= RED_SECS) { t-&gt;light = GREEN; t-&gt;secs_in_state = 0; }
      break;
  }
}

TrafficLight tl = {GREEN, 0, false};
unsigned long lastTick = 0;
bool pressed = false;

void setup() {
  pinMode(PIN_GREEN, OUTPUT);
  pinMode(PIN_YELLOW, OUTPUT);
  pinMode(PIN_RED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(PIN_BUTTON) == LOW) pressed = true;   // latch the press
  if (millis() - lastTick &gt;= 1000) {                    // once per second
    lastTick += 1000;
    tl_step(&amp;tl, pressed);
    pressed = false;
  }
  digitalWrite(PIN_GREEN, tl.light == GREEN);
  digitalWrite(PIN_YELLOW, tl.light == YELLOW);
  digitalWrite(PIN_RED, tl.light == RED);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌 below; the logic is identical to the C program above because both use the same <code>tl_step</code> function.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the rule inside <code>loop()</code> mixed with <code>digitalWrite</code>.</strong> Code that mixes "rules" with "pins" cannot be tested without a board; every change means plugging wires, pressing buttons, sitting and watching. Split the rule into a pure function and you run 1000 seconds in a thousandth of a second. This is the core technique of Lesson 6.4 (state machines) and 6.6 (testing firmware on your laptop).</p></div>

<h3>🔌 Try it in a simulator</h3>
<p><strong>Try A — the traffic light on an Arduino UNO.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a> (a new project runs without signing in; only saving/sharing needs an account). Add parts with the "+" button in the circuit area: 3 LEDs (red, yellow, green), 3 resistors of 220 Ω and 1 push button. Wire them as in the table:</p>
<table>
  <thead><tr><th>Part · pin</th><th>⇒</th><th>Pin / point</th></tr></thead>
  <tbody>
    <tr><td>Green LED · pin A (anode, positive) → 220 Ω resistor</td><td>⇒</td><td>The resistor goes to D2 of the UNO</td></tr>
    <tr><td>Yellow LED · pin A → 220 Ω resistor</td><td>⇒</td><td>The resistor goes to D3</td></tr>
    <tr><td>Red LED · pin A → 220 Ω resistor</td><td>⇒</td><td>The resistor goes to D4</td></tr>
    <tr><td>All three LEDs · pin C (cathode, negative)</td><td>⇒</td><td>GND of the UNO</td></tr>
    <tr><td>Push button · one pin on the top side</td><td>⇒</td><td>D7</td></tr>
    <tr><td>Push button · one pin on the bottom side (opposite)</td><td>⇒</td><td>GND</td></tr>
  </tbody>
</table>
<p>Paste the sketch from section 12 into <code>sketch.ino</code> (delete the old content) and press the Start button (the green triangle). <strong>You will see:</strong> the green LED stays on for about 6 seconds, then yellow for 2 seconds, red for 4 seconds, then back to green. If you press the button once green has been on for at least 3 seconds, the light moves to yellow on the next one-second tick instead of waiting the full 6 seconds; if you press earlier, the light waits until second 3 before changing. This rhythm matches the output lines in section 12.</p>
<div class="callout warn"><strong>Two wiring mistakes that happen often:</strong> (1) connecting two pins on the same side of the push button — they are already joined internally, so pressing or not makes no difference and the button "does nothing"; connect opposite pins. (2) Forgetting the resistor or connecting an LED backwards — in simulation the LED simply does not light or "burns" virtually, but on a real circuit a missing resistor can damage the LED or the chip pin (see the table in section 7).</div>
<div class="callout warn"><strong>Mains safety:</strong> everything in 🔌 is low voltage or simulated. <strong>220 V mains power can kill</strong>; if a later project (e.g. Smart home) switches a lamp or fan, simulate it or use a low-voltage load, and do not wire into a wall socket yourself. Details in lesson 0.9.</div>
<p><strong>Try B — the ESP32's "profile".</strong> Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a>, replace the content of <code>sketch.ino</code> with the code below, press Start and open the Serial Monitor in Wokwi:</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(115200);
  Serial.println("=== Chip profile ===");   // the chip's profile
  Serial.print("Model: ");      Serial.println(ESP.getChipModel());
  Serial.print("Cores: ");      Serial.println(ESP.getChipCores());
  Serial.print("CPU MHz: ");    Serial.println(ESP.getCpuFreqMHz());
  Serial.print("Flash size: "); Serial.println(ESP.getFlashChipSize());
  Serial.print("Free heap: ");  Serial.println(ESP.getFreeHeap());
}

void loop() {}</code></pre>
<p>(This part runs on Wokwi/a real board.) <strong>You will see:</strong> one line per property of the chip Wokwi simulates — the model name, the number of cores, the CPU frequency in MHz, the Flash size and the free heap memory in bytes. Compare these figures with the UNO (2 KB SRAM, 32 KB Flash, 16 MHz) and with the "RAM budget" in section 5 — the exact numbers depend on the simulator version, so this lesson does not pre-record them; you write down your own numbers in the 🧪 exercise.</p>
<p><strong>Try C (optional) — Tinkercad or Falstad.</strong> If you already know <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> from the IOT102 lab, rebuild the LED + 330 Ω resistor circuit. For purely analog circuits (source, resistor, LED, capacitor), <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> shows current flowing as an animation — Lessons 1.2 and 4.3 use it a lot.</p>

<h3>▶ Run it step by step</h3>
<p>The four C programs and the one Node.js program above run on Mac/Linux, or on Windows with a C compiler (for example MSYS2, or WSL) and Node.js 22 or later. Open an empty folder, save each listing as a file with the exact name, then:</p>
<pre><code class="language-bash"># 1) Fake register (section 2)
cc -std=c11 -Wall -O2 -o 01-thanh-ghi-gia 01-thanh-ghi-gia.c
./01-thanh-ghi-gia

# 2) LED resistor (section 7)
cc -std=c11 -Wall -O2 -o 02-led-dien-tro 02-led-dien-tro.c
./02-led-dien-tro

# 3) Traffic light (section 12)
cc -std=c11 -Wall -O2 -o 03-den-giao-thong 03-den-giao-thong.c
./03-den-giao-thong

# 4) RAM budget (section 5)
cc -std=c11 -Wall -O2 -o 05-ngan-sach-ram 05-ngan-sach-ram.c
./05-ngan-sach-ram

# 5) Minimal MQTT (section 3) — needs Node.js 22 or later
node 04-mqtt-mini.mjs</code></pre>
<p>Done when: each program prints the same lines as its output block (only the sizes of <code>int</code> and <code>long</code> in program 4 may differ on another machine — that is exactly the lesson). If <code>cc</code> says "command not found": on a Mac run <code>xcode-select --install</code>; on Windows use WSL or MSYS2.</p>

<h3>How it works at a company</h3>
<p>An embedded/IoT device at a company goes through a much longer process than "write it, flash it, run it":</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Requirements and chip choice</span><span class="lz-d">Price, power, memory, required interfaces; read the datasheet; think about supply and second-source chips (the chip-shortage lesson).</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Design and schematic review</span><span class="lz-d">At least two people review the schematic and the PCB before it is ordered — fixing a board after manufacturing is very expensive.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bring-up</span><span class="lz-d">The first boards arrive: power them with a current limit, measure the voltage levels, and only then flash the first "blink an LED" firmware.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Write firmware, review, test</span><span class="lz-d">Mandatory code review; static analysis tools; the automotive industry follows MISRA C; logic is run on a computer like <code>tl_step</code> above; then verified on hardware.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Long soak tests and release</span><span class="lz-d">Run for many days in many conditions; release with signing, an OTA path and minimal remote logs.</span></div>
</div>
<p>An example close to you: a group project in the IOT102 lab should also follow these 5 steps in miniature — write a one-page requirement, have one person review the other's schematic before plugging in, test block by block before joining them, and keep a log of runs. That habit makes the "project defence" go much more smoothly.</p>

<h3>What the interviewer will ask</h3>
<ul>
  <li><strong>"How does a microcontroller differ from a microprocessor / an ordinary computer?"</strong> A microcontroller puts the CPU, program memory (Flash), data memory (SRAM) and peripherals (I/O ports, timers, ADC, UART…) on one chip, runs one dedicated program, is cheap and uses little power, and usually needs no operating system. A microprocessor needs external RAM and storage and usually runs an operating system such as Linux.</li>
  <li><strong>"Why separate the control logic from the code that reads and writes pins?"</strong> So the logic can be tested on a laptop without hardware, thousands of scenarios can run in an instant, and the same code can be reused on many boards. A short example: the traffic-light function <code>tl_step</code>, tested with "GREEN never jumps straight to RED".</li>
  <li><strong>"You shipped 10,000 devices and found a bug — what do you do?"</strong> Have an OTA path (updates over the network) with signed firmware, release in small waves, roll back on failure, and only then widen the release. Without OTA, the only options are a recall or visiting every device — like the 2015 Jeep case, which needed a recall of about 1.4 million vehicles.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Create an empty folder, save the four C programs and the Node.js program from sections 2, 3, 5, 7 and 12; compile and run them as in "Run it step by step".</li>
    <li>In <code>03-den-giao-thong.c</code>, change <code>#define GREEN_MIN 3</code> to <code>5</code>; recompile and run. Second 4 should still be GREEN and second 5 should be YELLOW (the button is still pressed at second 4).</li>
    <li>In <code>02-led-dien-tro.c</code>, extend the array <code>resistors</code> to 7 elements by adding <code>150</code> at the end (remember to change <code>k &lt; 6</code> to <code>k &lt; 7</code>); write down the line for 150 Ω.</li>
    <li>Open the Wokwi ESP32, run the "chip profile" sketch from 🔌 Try B, copy the CPU MHz and Free heap values, and compare them with the UNO (16 MHz, 2 KB SRAM).</li>
    <li>Fill in the "topic card" from section 11 (pick one of the nine suggestions or invent your own) and register your final project topic below.</li>
  </ol>
  <p><strong>Done when:</strong> (a) step 2 shows that second 5 is YELLOW; (b) step 3 shows a 150 Ω row with a current of 20.00 mA; (c) you have a line of notes comparing the MHz and RAM of the simulated ESP32 with the UNO; (d) the topic card has all 8 lines filled in.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Embedded system</span><span class="v">A dedicated computer inside a product, doing one specific task, usually on time and with few resources.</span></div>
  <div class="kv"><span class="k">Microcontroller / MCU</span><span class="v">One chip combining a CPU, memory and peripherals to control the real world.</span></div>
  <div class="kv"><span class="k">Firmware</span><span class="v">The program that sits in the chip's Flash memory and runs when power is applied.</span></div>
  <div class="kv"><span class="k">IoT — Internet of Things</span><span class="v">An embedded device connected to a network to send data or receive commands.</span></div>
  <div class="kv"><span class="k">Register</span><span class="v">A special memory cell inside the chip; each bit controls or reads a pin or feature.</span></div>
  <div class="kv"><span class="k">Bit mask</span><span class="v">A binary number used with &amp;, |, ^ to set/clear/toggle exactly the bits you need.</span></div>
  <div class="kv"><span class="k">MQTT</span><span class="v">A lightweight publish/subscribe messaging protocol; devices publish to a "topic" through a broker.</span></div>
  <div class="kv"><span class="k">Real-time</span><span class="v">The requirement to react on time, not just to produce the right result.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An embedded system is a dedicated computer hidden in a product; IoT is an embedded system with a network; the microcontroller is the chip at its centre.</li>
  <li>Inside the chip, "turning on an LED" means setting a bit in a register — <code>pinMode</code> adjusts <code>DDRB</code>, <code>digitalWrite</code> adjusts <code>PORTB</code>.</li>
  <li>From the Intel 4004 (1971) through Arduino (2005) to the ESP32 (2016), chips have become wider, cheaper and networked — yet the memory budget stays tiny next to a server.</li>
  <li>Faulty embedded software can have large consequences (Ariane 5 in 1996, Pathfinder in 1997, Jeep in 2015, Mirai in 2016), so the course stresses testing, interrupts, watchdogs, security and update paths.</li>
  <li>After the course you can do firmware, IoT, the foundations of automotive embedded, and device backends; every exercise can be done on Wokwi, Tinkercad and Falstad.</li>
  <li>The nine-rung project ladder and your own final-project topic run through the whole course: register your topic today.</li>
</ul>

<h3>📚 Full references</h3>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino Docs</span><span class="lc-sub">Official documentation of the language, libraries and boards; where to look up Arduino functions.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3</span><span class="lc-sub">Specifications and pinout of the board you use in IOT102.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">The original document for the chip on the UNO: register tables, current limits, pinout.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide (Espressif)</span><span class="lc-sub">The official guide to programming the ESP32 at a professional level; used from Chapter 11.</span></span>
</a>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 (STMicroelectronics, GitHub)</span><span class="lc-sub">The official HAL library source for the STM32F4 family — read real code before Chapter 12.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">How to use the simulator, plus the list of supported parts and boards.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Analog and semiconductor circuit simulation right in the browser, no account needed.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn</span><span class="lc-sub">Readable step-by-step tutorials with many pictures on electronics and microcontrollers.</span></span>
</a>
<a class="link-card" href="https://mqtt.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">MQTT.org</span><span class="lc-sub">The main site of the MQTT protocol: specification, explanations, brokers and libraries.</span></span>
</a>
<a class="link-card" href="https://www.freertos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">FreeRTOS</span><span class="lc-sub">A popular real-time operating system for small chips; used from Chapter 11.</span></span>
</a>
<p>Books to read next (no free download link): <em>Making Embedded Systems</em> (Elecia White) for professional firmware thinking, and <em>The Art of Electronics</em> (Paul Horowitz, Winfield Hill) as an electronics reference once you are comfortable; the free "All About Circuits Textbook" (on allaboutcircuits.com) is also well worth reading.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Hệ thống nhúng và IoT</span>
<h2>Nhúng là máy tính nhỏ giấu trong đồ vật — và khoá này đưa bạn từ đèn LED trên Tinkercad tới cả một đội thiết bị IoT tự cập nhật</h2>
<p class="lead">Ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102</a> bạn đã làm đèn nháy, đọc nhiệt độ, quay servo — và có thể bạn đã thấy mê. Bài này trả lời ba câu hỏi trước khi bạn bước vào chương 1: <strong>hệ thống nhúng và IoT thật ra là gì</strong> (và khác gì web, PLC, Linux nhúng), <strong>chúng nằm ở đâu quanh bạn và đã gây ra những sự cố nào</strong>, và <strong>học xong khoá này bạn làm được gì</strong> — kể cả khi bạn chưa có bo mạch nào trong tay. Cuối bài là một lời mời: chọn đề tài dự án cuối khoá của riêng bạn.</p>

<p>Bạn không cần thuộc gì trong bài này. Mọi thuật ngữ tiếng Anh đều có nghĩa Việt ngay cạnh lần đầu xuất hiện, mọi con số tính toán đều đến từ chương trình chạy thật trong bài, và mọi thực hành đều làm được trên trình duyệt. Bài này và bài kế tiếp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-9-bat-dau-khi-khong-co">0.9 — Học khi chưa có phần cứng</a>) là cửa trước của khoá; sau đó <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">Bài 0.1</a> kể chip được làm từ cát thế nào.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Nó là gì?</span><span class="lz-d">Máy tính chuyên dụng nằm trong sản phẩm, làm đúng một việc và làm mãi.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Nó khác gì thứ tôi biết?</span><span class="lz-d">So với IOT102, lập trình web, PLC và Linux nhúng — bảng so sánh bên dưới.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Nó nằm ở đâu, sai thì sao?</span><span class="lz-d">Xe hơi, tàu vũ trụ, máy tạo nhịp tim, camera trong nhà — có tên, có năm, có nguồn.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Học xong làm được gì?</span><span class="lz-d">Bốn vị trí việc làm, chín bậc dự án và một đề tài của riêng bạn.</span></div>
</div>

<h3>1. Hệ thống nhúng là gì — máy tính ẩn trong đồ vật</h3>
<p>Hãy đếm xem sáng nay bạn đã chạm vào bao nhiêu <em>máy tính</em> mà không gọi nó là máy tính: nồi cơm điện bấm nút nấu, điều khiển từ xa của quạt, đồng hồ đeo tay, máy giặt chọn chế độ vắt, thẻ xe buýt, đèn giao thông ngoài ngã tư, bộ sạc điện thoại. Mỗi thứ đó đều có một con chip nhỏ chạy một chương trình duy nhất. Người dùng không gõ lệnh, không cài ứng dụng — họ chỉ thấy cái nồi cơm biết tự ngắt khi cơm chín.</p>
<p><strong>Hệ thống nhúng</strong> (<em>embedded system</em> — "nhúng" nghĩa là <em>được gắn chìm</em> vào bên trong một sản phẩm) là một hệ thống máy tính chuyên dụng, nằm trong một thiết bị lớn hơn, làm một nhiệm vụ cụ thể và thường phải làm <strong>đúng giờ</strong>, <strong>đủ tin cậy</strong> với tài nguyên rất hạn chế (bộ nhớ nhỏ, điện ít, giá rẻ). Phần chương trình chạy trong đó gọi là <strong>firmware</strong> (<em>phần sổ cứng/phần mềm nhúng</em> — mã nằm cố định trong chip, thường được nạp một lần rồi chạy khi cấp điện).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Máy tính đa dụng (laptop)</span><span class="v">Giống con dao đa năng: làm được nhiều việc, người dùng tự cài thêm phần mềm, tắt mở tuỳ ý.</span></div>
  <div class="kv"><span class="k">Hệ thống nhúng</span><span class="v">Giống con dao gọt trái cây chuyên dụng: chỉ làm một việc, nhưng làm rất đều, rất rẻ, rất bền, và bạn quên mất là nó có "máy tính" bên trong.</span></div>
  <div class="kv"><span class="k">Vi điều khiển (<em>microcontroller</em>, MCU)</span><span class="v">Con chip thường nằm ở trung tâm hệ thống nhúng: CPU, bộ nhớ chương trình, bộ nhớ biến và các cổng nối ra thế giới thật, gộp trên một chip.</span></div>
</div>
<p>Ảnh trên (nếu đã có) vẽ một căn nhà cắt ngang với từng đồ vật hé lộ con chip nhỏ nằm bên trong. Nếu chưa có ảnh cũng không sao: ý chính là <em>gần như mọi thiết bị điện hiện đại đều giấu một con chip chạy firmware</em>.</p>
<p>Mọi hệ thống nhúng, từ cái nồi cơm đến robot hút bụi, đều lặp đi lặp lại ba bước, giống một người gác cổng:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 — Cảm nhận</span><span class="lz-t">Cảm biến (<em>sensor</em>)</span><span class="lz-d">Đo nhiệt độ, ánh sáng, nút bấm, khoảng cách... thành điện áp hoặc tín hiệu số mà chip đọc được.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 — Suy nghĩ</span><span class="lz-t">Vi điều khiển chạy firmware</span><span class="lz-d">So sánh với ngưỡng, quyết định theo một máy trạng thái, tính toán rất nhanh và rất đều.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 — Tác động</span><span class="lz-t">Cơ cấu chấp hành (<em>actuator</em>)</span><span class="lz-d">Bật đèn, quay động cơ, đóng relay, hiện chữ lên màn hình — rồi quay lại bước 1, mãi mãi.</span></div>
</div>
<p>↪ <em>Đã học ở IOT102:</em> bạn đã làm đúng vòng lặp này ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-khai-niem">Bài 1.1</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Bài 4.1</a> (đọc nút, bật LED). Khoá này không dạy lại cách gọi <code>digitalWrite</code>; nó hỏi tiếp: <strong>vì sao lệnh đó làm LED sáng, bên trong chip đang xảy ra điều gì, và làm sao để nó đúng suốt nhiều năm</strong>.</p>

<h3>2. 🔬 Bên trong chip: một lệnh <code>digitalWrite</code> thật ra là bật một bit</h3>
<p>Bên trong vi điều khiển có những ô nhớ đặc biệt gọi là <strong>thanh ghi</strong> (<em>register</em>). Hãy hình dung <em>một bảng công tắc treo trên tường</em>: mỗi công tắc là một bit, gạt lên là 1, gạt xuống là 0; công tắc nào nối với chân nào của chip thì đã được nhà sản xuất đi dây sẵn. Trên Arduino UNO (chip ATmega328P — 32 KB Flash, 2 KB SRAM, 1 KB EEPROM, chạy 16 MHz theo datasheet và tài liệu Arduino), chân số 13 chính là bit số 5 của một nhóm 8 chân gọi là <strong>cổng B</strong> (<em>PORTB</em>). Có hai thanh ghi bạn cần biết ngay hôm nay:</p>
<ul>
  <li><code>DDRB</code> (<em>Data Direction Register B</em> — thanh ghi hướng dữ liệu): bit = 1 nghĩa là chân đó là <strong>ngõ ra</strong> (chip được phép đẩy điện ra), bit = 0 là ngõ vào. Đây chính là điều <code>pinMode(13, OUTPUT)</code> làm.</li>
  <li><code>PORTB</code>: khi chân là ngõ ra, bit = 1 nghĩa là chân ở mức <strong>HIGH</strong> (điện áp cao, khoảng bằng điện áp nguồn của chip), bit = 0 là <strong>LOW</strong> (gần 0 V). Đây chính là điều <code>digitalWrite(13, HIGH/LOW)</code> làm.</li>
</ul>
<p>Để bật, tắt, đảo <em>một</em> bit mà không làm hỏng 7 bit còn lại, người viết firmware dùng <strong>toán tử bit</strong> với một <strong>mặt nạ</strong> (<em>mask</em>). Ba mẫu sau là xương sống của mọi mã mức thấp; chương 5.3 sẽ dạy kỹ, ở đây chỉ cần nhìn một lần:</p>
<table>
  <thead><tr><th>Việc cần làm</th><th>Viết trong C</th><th>Vì sao đúng (ví dụ bit 5)</th></tr></thead>
  <tbody>
    <tr><td>Bật bit 5 lên 1</td><td><code>PORTB |= (1u &lt;&lt; 5);</code></td><td><code>1u &lt;&lt; 5</code> là số có đúng một bit 1 ở vị trí 5 (0b00100000). <code>|=</code> (OR) giữ nguyên các bit khác, ép bit 5 thành 1.</td></tr>
    <tr><td>Tắt bit 5 về 0</td><td><code>PORTB &amp;= ~(1u &lt;&lt; 5);</code></td><td><code>~</code> đảo mặt nạ thành 0b11011111. <code>&amp;=</code> (AND) giữ nguyên các bit khác, ép bit 5 thành 0.</td></tr>
    <tr><td>Đảo bit 5</td><td><code>PORTB ^= (1u &lt;&lt; 5);</code></td><td><code>^=</code> (XOR) với bit 1 thì đảo, với bit 0 thì giữ nguyên.</td></tr>
  </tbody>
</table>
<p>Chương trình dưới đây dùng một <strong>thanh ghi giả</strong> — hai biến <code>uint8_t</code> (số nguyên không dấu đúng 8 bit, nên khớp một thanh ghi 8 bit) — để chạy cùng đúng các phép toán đó trên laptop. Mã trên chip thật chỉ khác ở chỗ <code>DDRB</code> và <code>PORTB</code> là địa chỉ cố định trong bộ nhớ chip, ghi vào đó là gạt công tắc thật. Bạn sẽ thấy các bit đổi đúng như bảng trên.</p>
<pre><code class="language-c"><span class="tok-comment">// Thanh ghi giả: nháy LED bằng mặt nạ bit, giống mã AVR thật</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint8_t DDRB = 0x00;   <span class="tok-comment">// hướng chân: bit = 1 là ngõ ra</span>
static uint8_t PORTB = 0x00;  <span class="tok-comment">// mức ra: bit = 1 là HIGH</span>
#define PB5 5                 <span class="tok-comment">// chân số 13 trên Arduino UNO là PB5</span>

static void print_bits(const char *name, uint8_t v) {
  char s[9];
  for (int i = 0; i &lt; 8; i++) s[i] = (v &amp; (1u &lt;&lt; (7 - i))) ? '1' : '0';
  s[8] = '&#92;0';
  printf("%-6s = 0b%s (0x%02X)&#92;n", name, s, v);
}

int main(void) {
  puts("== Thanh ghi giả: nháy LED ở PB5 (chân 13) ==");
  print_bits("DDRB", DDRB);
  DDRB |= (1u &lt;&lt; PB5);            <span class="tok-comment">// giống pinMode(13, OUTPUT)</span>
  print_bits("DDRB", DDRB);
  for (int n = 1; n &lt;= 4; n++) {
    PORTB ^= (1u &lt;&lt; PB5);         <span class="tok-comment">// đảo bit: HIGH thành LOW và ngược lại</span>
    printf("lần %d: ", n);
    print_bits("PORTB", PORTB);
  }
  PORTB &amp;= (uint8_t)~(1u &lt;&lt; PB5); <span class="tok-comment">// giống digitalWrite(13, LOW)</span>
  print_bits("PORTB", PORTB);
  return 0;
}</code></pre>
<div class="out">== Thanh ghi giả: nháy LED ở PB5 (chân 13) ==
DDRB   = 0b00000000 (0x00)
DDRB   = 0b00100000 (0x20)
lần 1: PORTB  = 0b00100000 (0x20)
lần 2: PORTB  = 0b00000000 (0x00)
lần 3: PORTB  = 0b00100000 (0x20)
lần 4: PORTB  = 0b00000000 (0x00)
PORTB  = 0b00000000 (0x00)</div>
<p>Đọc output: sau <code>DDRB |= (1u &lt;&lt; PB5)</code>, <code>DDRB</code> từ <code>0x00</code> thành <code>0x20</code> (đúng một bit 1 ở vị trí 5 — chân 13 đã là ngõ ra). Bốn lần đảo cho <code>PORTB</code> luân phiên <code>0x20</code>, <code>0x00</code>: trên chip thật, đó là LED sáng, tắt, sáng, tắt. Còn <code>digitalWrite</code> của Arduino thì làm đúng việc này <em>cộng thêm</em> vài bước tra bảng "chân số mấy thuộc cổng nào, bit nào" và tắt PWM nếu chân đang dùng PWM — thuận tiện nhưng chậm hơn viết thẳng thanh ghi (Bài 6.2 sẽ đo).</p>
<div class="callout ok"><strong>Liên tưởng bảng công tắc:</strong> <code>DDRB</code> là tấm nhãn "công tắc này nối ra ngoài hay lấy vào", <code>PORTB</code> là các công tắc đèn. Nếu bạn quên bật nhãn ngõ ra mà cứ gạt công tắc, ngõ ra vẫn "im" — một lỗi người mới rất hay mắc khi bắt đầu viết mức thanh ghi. Một chi tiết chính xác trên AVR: nếu bit <code>DDRB</code> = 0 (chân là ngõ vào) mà bạn ghi bit <code>PORTB</code> = 1 thì chân không "im" — nó bật <strong>điện trở kéo lên nội</strong> (<em>pull-up</em>). Đây chính là điều <code>INPUT_PULLUP</code> làm ở mục 12.</div>
<p>(Đoạn <code>DDRB</code>/<code>PORTB</code> thật chạy trên Arduino UNO ở Wokwi hoặc board thật — xem mục 🔌; logic giống hệt chương trình trên.)</p>

<h3>3. IoT là gì — nhúng cộng thêm mạng</h3>
<p><strong>IoT</strong> (<em>Internet of Things</em> — Internet vạn vật) là hệ thống nhúng được nối mạng để gửi dữ liệu lên, hoặc nhận lệnh từ, một nơi khác. Cái cân nhiệt độ của nhà kính không chỉ hiện số trên màn hình mà còn gửi số đó lên máy chủ; bạn mở điện thoại là thấy biểu đồ, bấm một nút là bật quạt từ xa. Thuật ngữ "Internet of Things" thường được ghi công cho Kevin Ashton, người dùng nó trong một bài thuyết trình năm 1999. (IOT102 đã giới thiệu kiến trúc này ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-khai-niem">Bài 1.1</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mang-iot">Bài 7.2</a>.)</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Ứng dụng</span><span class="lz-v">Trang web, app điện thoại, dashboard (bảng điều khiển) vẽ biểu đồ — viết bằng Node.js, Next.js... quen thuộc với bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Backend và cơ sở dữ liệu</span><span class="lz-v">Server Node.js nhận dữ liệu, kiểm tra, lưu vào PostgreSQL, gửi lệnh ngược xuống thiết bị.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Mạng và giao thức</span><span class="lz-v">Wi-Fi, Bluetooth Low Energy, MQTT (kiểu "bưu điện": thiết bị gửi thư vào hộp thư, ai đăng ký thì nhận).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Thiết bị nhúng</span><span class="lz-v">Vi điều khiển + cảm biến + cơ cấu chấp hành chạy firmware. <strong>Khoá này đào sâu tầng này và nối nó lên các tầng trên.</strong></span></div>
</div>
<p>Điểm hay của bạn: bạn đã tự vận hành web Next.js + Express + PostgreSQL, nên tầng 3 và 4 là sân nhà. Thứ còn thiếu là tầng 1 và đường nối. Để thấy "đường nối" nó cụ thể thế nào, hãy xem một <strong>gói MQTT thật</strong>. MQTT (<em>Message Queuing Telemetry Transport</em>) là giao thức nhắn tin gọn nhẹ của IoT, một chuẩn mở (phiên bản 3.1.1 là chuẩn OASIS). Chương trình Node.js dưới đây dựng, trong cùng một tệp: một <strong>broker</strong> (<em>người trung chuyển</em> — "bưu điện"), một <strong>server</strong> đăng ký nhận chủ đề <code>nha/phong-khach/nhiet-do</code>, và một <strong>thiết bị</strong> gửi số <code>27.5</code>. Nó chỉ chạy trên máy bạn (cổng 18731, địa chỉ 127.0.0.1, xong thì tự đóng), không chạm Internet.</p>
<pre><code class="language-javascript"><span class="tok-comment">// MQTT 3.1.1 tối giản: broker, thiết bị và server trong CÙNG một script (127.0.0.1, cổng 18731)</span>
<span class="tok-comment">// Chỉ làm đủ để thấy gói tin thật: CONNECT, SUBSCRIBE, PUBLISH (QoS 0).</span>
import net from 'node:net';

const PORT = 18731;
const hex = (b) =&gt; [...b].map((x) =&gt; x.toString(16).padStart(2, '0')).join(' ');
const str = (s) =&gt; { const b = Buffer.from(s); return Buffer.concat([Buffer.from([b.length &gt;&gt; 8, b.length &amp; 255]), b]); };
function packet(byte1, body) {   <span class="tok-comment">// header cố định + độ dài còn lại (1 byte là đủ cho gói nhỏ)</span>
  if (body.length &gt; 127) throw new Error('packet too large for this example');
  return Buffer.concat([Buffer.from([byte1, body.length]), body]);
}
const connect = (id) =&gt; packet(0x10, Buffer.concat([str('MQTT'), Buffer.from([4, 0x02, 0, 60]), str(id)]));
const subscribe = (pid, topic) =&gt; packet(0x82, Buffer.concat([Buffer.from([pid &gt;&gt; 8, pid &amp; 255]), str(topic), Buffer.from([0])]));
const publish = (topic, payload) =&gt; packet(0x30, Buffer.concat([str(topic), Buffer.from(payload)]));

<span class="tok-comment">// tách các gói nguyên vẹn từ dòng byte TCP (TCP không có ranh giới tin nhắn!)</span>
function splitPackets(state, chunk, onPacket) {
  state.buf = Buffer.concat([state.buf, chunk]);
  while (state.buf.length &gt;= 2) {
    const len = state.buf[1];
    if (state.buf.length &lt; 2 + len) break;
    onPacket(state.buf.subarray(0, 2 + len));
    state.buf = state.buf.subarray(2 + len);
  }
}

const subs = [];   <span class="tok-comment">// danh sách {sock, topic} đã đăng ký</span>
const broker = net.createServer((sock) =&gt; {
  const state = { buf: Buffer.alloc(0) };
  sock.on('data', (d) =&gt; splitPackets(state, d, (p) =&gt; {
    const type = p[0] &gt;&gt; 4;
    if (type === 1) { console.log(&#96;[broker] CONNECT   &lt;- &#36;{hex(p)}&#96;); sock.write(Buffer.from([0x20, 2, 0, 0])); }
    else if (type === 8) {
      const topicLen = (p[4] &lt;&lt; 8) | p[5], topic = p.subarray(6, 6 + topicLen).toString();
      subs.push({ sock, topic });
      console.log(&#96;[broker] SUBSCRIBE &lt;- &#36;{hex(p)}  (topic "&#36;{topic}")&#96;);
      sock.write(Buffer.from([0x90, 3, p[2], p[3], 0]));
    } else if (type === 3) {
      const topicLen = (p[2] &lt;&lt; 8) | p[3], topic = p.subarray(4, 4 + topicLen).toString();
      console.log(&#96;[broker] PUBLISH   &lt;- &#36;{hex(p)}  (topic "&#36;{topic}", tải trọng &#36;{p.length - 4 - topicLen} byte)&#96;);
      for (const s of subs) if (s.topic === topic) s.sock.write(p);
    }
  }));
});

function client(onPacket) {
  return new Promise((resolve) =&gt; {
    const sock = net.connect(PORT, '127.0.0.1');
    const state = { buf: Buffer.alloc(0) };
    sock.on('data', (d) =&gt; splitPackets(state, d, (p) =&gt; onPacket(sock, p)));
    sock.on('connect', () =&gt; resolve(sock));
  });
}
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

broker.listen(PORT, '127.0.0.1', async () =&gt; {
  console.log(&#96;== MQTT tối giản trên 127.0.0.1:&#36;{PORT} ==&#96;);
  const server = await client((s, p) =&gt; {
    if ((p[0] &gt;&gt; 4) === 3) {
      const topicLen = (p[2] &lt;&lt; 8) | p[3];
      console.log(&#96;[server]  nhận "&#36;{p.subarray(4, 4 + topicLen)}" = &#36;{p.subarray(4 + topicLen)} độ C&#96;);
    }
  });
  server.write(connect('server-node')); server.write(subscribe(1, 'nha/phong-khach/nhiet-do'));
  await sleep(100);
  const device = await client(() =&gt; {});
  device.write(connect('esp32-001'));
  await sleep(100);
  device.write(publish('nha/phong-khach/nhiet-do', '27.5'));
  await sleep(150);
  device.end(); server.end(); broker.close();
  console.log('== xong, đã đóng broker ==');
});</code></pre>
<div class="out">== MQTT tối giản trên 127.0.0.1:18731 ==
[broker] CONNECT   &lt;- 10 17 00 04 4d 51 54 54 04 02 00 3c 00 0b 73 65 72 76 65 72 2d 6e 6f 64 65
[broker] SUBSCRIBE &lt;- 82 1d 00 01 00 18 6e 68 61 2f 70 68 6f 6e 67 2d 6b 68 61 63 68 2f 6e 68 69 65 74 2d 64 6f 00  (topic "nha/phong-khach/nhiet-do")
[broker] CONNECT   &lt;- 10 15 00 04 4d 51 54 54 04 02 00 3c 00 09 65 73 70 33 32 2d 30 30 31
[broker] PUBLISH   &lt;- 30 1e 00 18 6e 68 61 2f 70 68 6f 6e 67 2d 6b 68 61 63 68 2f 6e 68 69 65 74 2d 64 6f 32 37 2e 35  (topic "nha/phong-khach/nhiet-do", tải trọng 4 byte)
[server]  nhận "nha/phong-khach/nhiet-do" = 27.5 độ C
== xong, đã đóng broker ==</div>
<p>Giải mã từng byte của dòng <code>PUBLISH</code>: <code>30</code> — byte đầu, nửa cao <code>3</code> nghĩa là loại gói "PUBLISH" (gửi tin); <code>1e</code> = 30 là số byte còn lại; <code>00 18</code> = 24 là độ dài tên chủ đề; rồi 24 byte chữ <code>nha/phong-khach/nhiet-do</code>; cuối cùng <code>32 37 2e 35</code> chính là các chữ <code>2</code>, <code>7</code>, <code>.</code>, <code>5</code> theo mã ASCII — tải trọng "27.5". Cả tin nhắn chỉ vài chục byte. Đó là lý do MQTT hợp với chip nhỏ: một cảm biến chạy pin có thể gửi một gói như vậy rồi đi ngủ.</p>
<p>(Đoạn firmware thật gửi gói này từ ESP32 là chuyện của Chương 13; logic đóng gói giống chương trình trên. Chương 13 dựng broker và backend Node.js lưu vào PostgreSQL ở mức đầy đủ.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "IoT là nối cái gì cũng lên mạng".</strong> Không phải. Một thiết bị nối mạng nhưng không có cập nhật, mật khẩu mặc định, cổng gỡ lỗi bỏ ngỏ là một quả bom nổ chậm — mục 6 bên dưới kể vụ Mirai năm 2016. Câu hỏi đúng không phải "có nối mạng được không" mà là "<em>nó cần mạng để làm việc gì, và nếu kẻ xấu điều khiển nó thì sao</em>". Chương 14 dành riêng cho điều này.</p></div>

<h3>4. Lịch sử — từ Intel 4004 tới ESP32</h3>
<p>Hệ thống nhúng có trước cả vi xử lý: máy tính dẫn đường của chương trình Apollo (thập niên 1960) thường được kể là một trong những máy tính nhúng sớm nhất — nằm trong tàu vũ trụ, làm đúng một việc là dẫn đường. Nhưng thứ làm cho hệ thống nhúng <em>bình dân</em> là việc thu cả máy tính vào một con chip rẻ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1971</span><span class="lz-t">Intel 4004</span><span class="lz-d">Bộ vi xử lý thương mại một chip đầu tiên: CPU 4 bit, khoảng 2.300 transistor, quy trình 10 µm. Được thiết kế theo đơn đặt hàng của hãng máy tính Busicom (Nhật).</span></div>
  <div class="lz-step"><span class="lz-k">Giữa thập niên 1970 → 1980</span><span class="lz-t">Vi điều khiển một chip</span><span class="lz-d">CPU + bộ nhớ + cổng vào/ra gộp trên một chip. Dòng Intel 8051 (1980) còn sống tới nay dưới dạng lõi trong nhiều chip.</span></div>
  <div class="lz-step"><span class="lz-k">2005</span><span class="lz-t">Arduino</span><span class="lz-d">Ra đời ở Ivrea (Ý), Interaction Design Institute Ivrea: board rẻ + môi trường lập trình dễ dùng, mở cánh cửa cho sinh viên, nghệ sĩ, người tự học.</span></div>
  <div class="lz-step"><span class="lz-k">2014 → 2016</span><span class="lz-t">ESP8266, rồi ESP32</span><span class="lz-d">Espressif đưa Wi-Fi vào chip rẻ (ESP8266 phổ biến từ 2014); ESP32 ra mắt 2016 có thêm Bluetooth, hai lõi Xtensa LX6 tới 240 MHz, 520 KB SRAM.</span></div>
</div>
<p>Ảnh trên (nếu đã có) chụp gần một board Arduino UNO: con chip đen chữ nhật ở giữa là <strong>ATmega328P</strong>, bên cạnh là đầu cắm USB và hai hàng chân cắm. Nếu chưa có ảnh: nhớ rằng <em>board</em> là cả tấm mạch (chip + nguồn + cổng USB + chân cắm), còn <em>chip</em> chỉ là miếng đen ở giữa.</p>
<p>Có ba điểm đáng nhớ trong dòng thời gian này:</p>
<ul>
  <li><strong>Chip rộng dần.</strong> 4004 xử lý 4 bit mỗi lần; ATmega328P của UNO là 8 bit; ESP32 là 32 bit. "Rộng hơn" không tự động là "tốt hơn" — đó là chọn công cụ theo việc (Bài 0.3 so sánh).</li>
  <li><strong>Arduino không phải một con chip.</strong> Nó là <em>nền tảng</em>: board có sẵn mạch nguồn và cổng USB, kèm bộ nạp chương trình sẵn (bootloader) và thư viện <code>digitalWrite</code>, <code>millis</code>... Môi trường lập trình của nó chịu ảnh hưởng của hai dự án Processing và Wiring. Chip bên trong UNO là ATmega328P, hiện do Microchip phát hành datasheet (Microchip mua Atmel năm 2016).</li>
  <li><strong>Mạng vào chip rẻ.</strong> Trước ESP8266/ESP32, thêm Wi-Fi cho board Arduino cần thêm module riêng; sau đó, chip có sẵn Wi-Fi giá thấp — IoT cho người học bùng nổ. Đó cũng là lý do IOT102 nâng cao <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">(Bài A.1)</a> chỉ bạn hướng đi tiếp tới ESP32.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Arduino = ATmega328P" hoặc "ESP32 = một board".</strong> Khi đọc tuyển dụng, tài liệu, diễn đàn, hãy tách ba lớp: <em>chip</em> (ATmega328P, ESP32), <em>board</em> (Arduino UNO, ESP32 DevKit — chip + mạch phụ) và <em>môi trường lập trình</em> (Arduino IDE, ESP-IDF, PlatformIO). Nhầm lớp sẽ khiến bạn đọc sai datasheet (datasheet là của chip, sơ đồ nguyên lý là của board) và chọn sai thư viện.</p></div>

<h3>5. Khác gì: IOT102, lập trình web, CEA201, PLC, Linux nhúng</h3>
<p>Người mới hay hỏi "cái này khác cái tôi đã biết ở chỗ nào, và tôi học để làm gì?". Đây là bản đồ so sánh:</p>
<table>
  <thead><tr><th>Bạn đã biết</th><th>Quan hệ với khoá này</th></tr></thead>
  <tbody>
    <tr><td><strong>IOT102</strong> (Arduino UNO + Tinkercad)</td><td>Khoá này là <em>phần đào sâu</em>. IOT102 dạy bạn <em>dùng</em> (<code>digitalWrite</code>, <code>analogRead</code>); khoá này dạy <em>vì sao nó chạy</em> (chip làm từ đâu, transistor, thanh ghi, ngắt, bus) và <em>làm cho đúng</em> (C chuyên nghiệp, kiểm thử, FreeRTOS, OTA, bảo mật). Bạn không cần học lại — mỗi bài nhắc "↪ Đã học ở IOT102" rồi đi sâu hơn.</td></tr>
    <tr><td><strong>Lập trình web</strong> (Node.js, Next.js)</td><td>Cùng ngôn ngữ logic nhưng khác "luật chơi": tài nguyên rất nhỏ, không có bộ thu gom rác trong C, không có <code>try/catch</code>, không có ai restart nếu treo. Bảng ngay dưới. Điểm nối: backend IoT của bạn <em>chính là</em> Node.js (Chương 13).</td></tr>
    <tr><td><strong>CEA201</strong> Kiến trúc máy tính</td><td>CEA201 dạy CPU, bộ nhớ, nhị phân <em>trên giấy</em>. Khoá này cho bạn thấy chúng <em>trên chip thật</em> (Chương 5) và trên con chip mà bạn có thể mua, lập trình, đo.</td></tr>
    <tr><td><strong>PLC</strong> (<em>Programmable Logic Controller</em>, bộ điều khiển logic khả trình)</td><td>PLC là máy tính công nghiệp bền, đóng sẵn thành tủ, ra đời cuối thập niên 1960 để thay các tủ relay trong nhà máy ô tô, lập trình bằng ngôn ngữ chuẩn IEC 61131-3 (thường là sơ đồ bậc thang). Vi điều khiển là <em>linh kiện</em>; PLC là <em>sản phẩm</em> đóng gói đắt hơn, nhiều chuẩn công nghiệp hơn và thường có vi điều khiển bên trong. Khoá này đi hướng "tự thiết kế", không phải "cấu hình tủ".</td></tr>
    <tr><td><strong>Linux nhúng</strong> (Raspberry Pi...)</td><td>Chạy cả hệ điều hành Linux đầy đủ trên chip mạnh hơn, nhiều RAM hơn, khởi động chậm hơn, tốn điện hơn; lập trình gần giống lập trình máy chủ. Bài 0.3 phân biệt MCU/MPU/SoC; Bài 17.2 nói về Linux nhúng.</td></tr>
  </tbody>
</table>
<p>Để hình dung "nơi chạy mã", hãy xếp chúng theo độ mạnh:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Máy chủ / đám mây</span><span class="lz-v">Hàng GB RAM, hệ điều hành đầy đủ, có người vận hành. Node.js, PostgreSQL — nơi bạn đang mạnh.</span></div>
  <div class="lz-layer"><span class="lz-k">Linux nhúng (Raspberry Pi...)</span><span class="lz-v">Bộ xử lý ứng dụng + Linux, camera/AI nhẹ, khởi động mất thời gian.</span></div>
  <div class="lz-layer"><span class="lz-k">MCU có RTOS (ESP32 + FreeRTOS)</span><span class="lz-v">Vài trăm KB RAM, nhiều tác vụ chia lõi, Wi-Fi/BLE. Chương 11.</span></div>
  <div class="lz-layer"><span class="lz-k">MCU "trần" (Arduino UNO)</span><span class="lz-v">2 KB RAM, một vòng lặp, bạn nắm từng byte và từng chu kỳ xung nhịp. Chương 5–7.</span></div>
</div>
<p>Để cảm nhận độ chênh lệch, chạy chương trình nhỏ sau: nó in kích thước các kiểu số trên máy bạn (kiểu <code>int</code> của chip AVR 8 bit chỉ 2 byte, nhưng trên laptop là 4 byte — vì thế firmware dùng kiểu có độ rộng cố định <code>uint8_t</code>, <code>uint16_t</code>, Bài 6.1) và so ngân sách RAM.</p>
<pre><code class="language-c"><span class="tok-comment">// Ngân sách bộ nhớ: vi điều khiển so với máy chủ (giả định 1 KB = 1024 byte)</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

int main(void) {
  printf("== Kích thước kiểu dữ liệu trên MÁY NÀY (trên AVR 8 bit: int = 2 byte) ==&#92;n");
  printf("uint8_t  = %zu byte&#92;n", sizeof(uint8_t));
  printf("uint16_t = %zu byte&#92;n", sizeof(uint16_t));
  printf("int      = %zu byte&#92;n", sizeof(int));
  printf("long     = %zu byte&#92;n", sizeof(long));
  printf("float    = %zu byte&#92;n", sizeof(float));
  const double uno_sram = 2.0 * 1024, esp32_sram = 520.0 * 1024, server_ram = 2.0 * 1024 * 1024 * 1024;
  printf("== Ngân sách RAM (datasheet: UNO 2 KB SRAM, ESP32 520 KB SRAM) ==&#92;n");
  printf("UNO chứa được %.0f số float (4 byte), nếu không dùng gì khác&#92;n", uno_sram / 4);
  printf("ESP32 chứa được %.0f số float&#92;n", esp32_sram / 4);
  printf("VÍ DỤ với giả định máy chủ 2 GiB RAM: gấp UNO %.0f lần, gấp ESP32 %.0f lần&#92;n", server_ram / uno_sram, server_ram / esp32_sram);
  return 0;
}</code></pre>
<div class="out">== Kích thước kiểu dữ liệu trên MÁY NÀY (trên AVR 8 bit: int = 2 byte) ==
uint8_t  = 1 byte
uint16_t = 2 byte
int      = 4 byte
long     = 8 byte
float    = 4 byte
== Ngân sách RAM (datasheet: UNO 2 KB SRAM, ESP32 520 KB SRAM) ==
UNO chứa được 512 số float (4 byte), nếu không dùng gì khác
ESP32 chứa được 133120 số float
VÍ DỤ với giả định máy chủ 2 GiB RAM: gấp UNO 1048576 lần, gấp ESP32 4033 lần</div>
<p>Hai con số trên UNO (2 KB SRAM) và ESP32 (520 KB SRAM) lấy từ datasheet; con số "gấp bao nhiêu lần" là <strong>ví dụ với giả định máy chủ có 2 GiB RAM</strong> (1 GiB = 1024 × 1024 × 1024 byte), không phải cấu hình VPS của bạn. Ý nghĩa: UNO chỉ chứa nổi 512 số <code>float</code>. Ai quen viết web — cứ <code>JSON.parse</code> cả một mảng lớn, nối chuỗi thả ga — sẽ làm hết RAM chỉ sau một dòng. Đây là chỗ bài 6.3 "Sống trong 2 KB RAM" nhắc lại.</p>
<table>
  <thead><tr><th></th><th>Backend web (Node.js)</th><th>Firmware nhúng</th></tr></thead>
  <tbody>
    <tr><td>Bộ nhớ</td><td>Hàng GB; hết thì swap hoặc OOM-kill</td><td>Vài KB tới vài trăm KB; hết là hỏng ngay</td></tr>
    <tr><td>Khi có lỗi</td><td>Trả HTTP 500, log, container restart</td><td>Thiết bị có thể treo trong tường, không ai thấy log — cần <em>watchdog</em> (Bài 7.4)</td></tr>
    <tr><td>Cập nhật</td><td>Deploy trong vài phút</td><td>Nạp cáp, hoặc OTA có ký số (Chương 11, 14)</td></tr>
    <tr><td>Thời gian</td><td>"Càng nhanh càng tốt"</td><td>Phải <em>đúng hạn</em> (thời gian thực — <em>real-time</em>): trễ 10 ms có thể là hỏng</td></tr>
    <tr><td>Kiểm thử</td><td>CI, staging</td><td>Chạy trên laptop, mô phỏng, rồi thiết bị thật; lỗi ngoài hiện trường đắt</td></tr>
    <tr><td>Điện</td><td>Cắm điện</td><td>Có thể chạy pin hàng tháng — mỗi mA đều đáng đếm (Bài 7.5)</td></tr>
  </tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết firmware như viết web.</strong> Thói quen từ web: tạo chuỗi mới liên tục, chờ bằng <code>delay</code> như <code>await sleep</code> cả giây (cả chip đứng im), nghĩ "lỗi thì log rồi chạy tiếp". Trên chip nhỏ: chuỗi nối liên tục làm bộ nhớ động bị phân mảnh rồi treo sau vài giờ (Bài 6.3), <code>delay</code> làm thiết bị mù khi nút bấm (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Bài 8.1</a>), và lỗi âm thầm có thể thành sự cố thật (mục 6). Phòng: đo ngân sách RAM trước, viết máy trạng thái thay vì <code>delay</code>, thêm watchdog.</p></div>

<h3>6. Hệ thống thật dùng phần mềm nhúng — và những sự cố có tên</h3>
<p>Nhúng không phải đồ chơi. Dưới đây là các hệ thống/sự cố có tài liệu công khai; mỗi dòng có nguồn để bạn tự kiểm. Mục đích không phải kể chuyện vui, mà để thấy <em>vì sao phần còn lại của khoá nhấn mạnh kiểm thử, ngắt, watchdog và bảo mật</em>.</p>
<table>
  <thead><tr><th>Hệ thống / sự cố</th><th>Chuyện gì xảy ra</th><th>Bài học và nơi học trong khoá</th><th>Nguồn</th></tr></thead>
  <tbody>
    <tr><td><strong>Ariane 5, chuyến bay 501</strong> — 4/6/1996</td><td>Tên lửa tự huỷ chưa đầy một phút sau khi rời bệ: phần mềm dẫn đường quán tính đổi một số thực 64 bit sang số nguyên 16 bit, bị tràn, và hệ thống nhận kết quả sai.</td><td>Kiểu dữ liệu và giới hạn số quyết định sống còn. → Bài 5.3, 6.1</td><td>Báo cáo của hội đồng điều tra (chủ tịch J. L. Lions), 1996</td></tr>
    <tr><td><strong>Mars Pathfinder</strong> — 1997</td><td>Tàu đổ bộ sao Hoả tự khởi động lại nhiều lần do <em>đảo ngược ưu tiên</em> (<em>priority inversion</em>) trong hệ điều hành thời gian thực VxWorks; đội mặt đất sửa bằng cách bật <em>priority inheritance</em> từ xa.</td><td>Hai tác vụ tranh nhau tài nguyên có thể treo cả hệ. Và: vì thiết bị cập nhật được từ xa nên cứu được. → Bài 11.4, 11.5</td><td>Hồ sơ NASA/JPL về phần mềm bay Pathfinder, 1997</td></tr>
    <tr><td><strong>Jeep Cherokee</strong> — 2015</td><td>Charlie Miller và Chris Valasek điều khiển từ xa một chiếc xe qua hệ thống giải trí Uconnect; Fiat Chrysler thu hồi khoảng 1,4 triệu xe.</td><td>Mạng ô tô từng bị coi là "kín" — nối ra ngoài thì thành bề mặt tấn công. → Chương 14 (và CAN ở Bài 10.5)</td><td>Báo Wired 21/7/2015; thông cáo thu hồi của Fiat Chrysler</td></tr>
    <tr><td><strong>Mirai</strong> — 2016</td><td>Mã độc quét các thiết bị IoT (camera, đầu ghi) còn mật khẩu mặc định qua Telnet, biến chúng thành mạng máy tính ma và tấn công DDoS nhà cung cấp DNS Dyn ngày 21/10/2016, khiến nhiều trang lớn khó truy cập.</td><td>Mật khẩu mặc định, không cập nhật, cổng mở: ba lỗi rẻ mà đắt. → Bài 14.1 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-de-doa">IOT102 Bài 10.1</a>)</td><td>Phân tích sự cố Dyn và mã nguồn Mirai công khai, 2016</td></tr>
    <tr><td><strong>Máy tạo nhịp tim</strong> — 8/2017</td><td>Cơ quan quản lý dược và thực phẩm Mỹ (FDA) thông báo cập nhật firmware cho một số máy tạo nhịp tim của Abbott (trước đó là St. Jude Medical) để vá lỗ hổng an ninh mạng.</td><td>Thiết bị y tế cũng là hệ thống nhúng; phải có đường cập nhật an toàn. → Bài 11.5, 14.3</td><td>Thông báo an toàn của FDA, 2017</td></tr>
    <tr><td><strong>Thiếu chip</strong> — 2020–2023</td><td>Nhiều hãng ô tô phải giảm sản lượng vì thiếu chip điều khiển — một linh kiện nhỏ thiếu hàng cũng có thể dừng cả dây chuyền.</td><td>Chuỗi cung ứng là một phần thiết kế: chọn chip có nguồn thay thế. → Bài 0.1, 0.3</td><td>Thông cáo các hãng xe và báo kinh tế 2021–2022</td></tr>
  </tbody>
</table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi logic và số học (Ariane 5)</div><div class="lz-nsub">Nhìn thấy được nhờ kiểm thử biên: số lớn nhất, nhỏ nhất, tràn. → Chương 5–6</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi đồng thời (Pathfinder)</div><div class="lz-nsub">Chỉ xảy ra khi hai việc chồng thời gian — khó tái hiện. → Chương 7, 11</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi bảo mật (Jeep, Mirai, máy tạo nhịp)</div><div class="lz-nsub">Nối mạng mở thêm đường cho người ngoài. → Chương 14</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi nguồn cung (thiếu chip)</div><div class="lz-nsub">Không phải lỗi mã — lỗi quyết định thiết kế. → Chương 0</div></div></div>
</div>
<p>Một điều khác đáng nhớ: máy xạ trị Therac-25 (1985–1987) gây quá liều cho bệnh nhân vì lỗi đua dữ liệu trong phần mềm điều khiển, theo phân tích của Nancy Leveson và Clark Turner (IEEE Computer, 1993). Đó là lý do ngành hàng không, ô tô, y tế có <strong>chuẩn viết mã</strong> riêng: ô tô dùng bộ quy tắc MISRA C (xuất bản lần đầu năm 1998 bởi hiệp hội ngành ô tô Anh) và chuẩn kiến trúc phần mềm AUTOSAR (do các hãng xe và nhà cung cấp lập liên minh từ năm 2003). Bạn chưa cần học hai thứ đó, nhưng khoá sẽ dạy thói quen đúng từ đầu (Bài 17.1 giới thiệu).</p>
<div class="callout danger"><strong>Nếu thiết bị đã bán ra mà không cập nhật được thì sao?</strong> Với Jeep, Fiat Chrysler phải thu hồi khoảng 1,4 triệu xe. Với bạn, bài học thực tế nhất của khoá là: <em>khi thiết kế sản phẩm, hãy nghĩ trước đường cập nhật</em> — bởi vì phát hiện lỗi sau khi bán là chuyện sẽ chắc chắn xảy ra, chỉ là sớm hay muộn.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Chip nhỏ nên lỗi nhỏ".</strong> Lỗi trong chip nhỏ có thể làm hỏng thứ lớn: một tên lửa, một chiếc xe, một nhịp tim. Cũng đừng đảo ngược thành nỗi sợ — bạn sẽ không viết máy tạo nhịp tim ngay. Nhưng thói quen kiểm thử, kiểm tra kích thước kiểu, tách logic khỏi phần cứng bạn học từ bài đèn giao thông nhỏ cũng chính là thói quen của các đội làm sản phẩm lớn.</p></div>

<h3>7. Nền cần trước — kiểm nhanh trong 10 phút</h3>
<p>Khoá này <em>không</em> bắt bạn biết điện tử (Chương 1 bắt đầu từ điện áp và dòng điện). Nhưng có hai nền nên có, và một nền "có thì tốt":</p>
<table>
  <thead><tr><th>Nền</th><th>Cần tới mức nào</th><th>Học ở đâu</th></tr></thead>
  <tbody>
    <tr><td><strong>IOT102</strong></td><td>Biết setup()/loop(), nối LED và nút, đọc analog, dùng Serial — mức bạn đã làm ở trường. Chưa đủ cũng không sao: Chương 1–4 nhắc lại từng khái niệm bằng lời khác.</td><td><a href="/courses/internet-of-things">Khoá IOT102</a>; đặc biệt <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Bài 3.1 Định luật Ohm</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Bài 4.1 vào/ra số</a></td></tr>
    <tr><td><strong>PRF192</strong> — C cơ bản</td><td>Biến, kiểu số nguyên, vòng lặp, hàm, mảng, <code>struct</code> ở mức đọc hiểu. Con trỏ nâng cao, <code>volatile</code>, mặt nạ bit: khoá này giải thích ngay tại chỗ.</td><td><a href="/courses/programming-fundamentals">Khoá PRF192</a></td></tr>
    <tr><td><strong>CEA201</strong> (tuỳ chọn, "có thì tốt")</td><td>CPU, nhị phân, bộ nhớ ở mức khái niệm; Bài 0.2 và Chương 5 sẽ nối lại.</td><td><a href="/courses/computer-organization-and-architecture">Khoá CEA201</a></td></tr>
  </tbody>
</table>
<p>Kiểm nhanh bằng một phép tính bạn sẽ làm hàng chục lần: <em>chọn điện trở nối tiếp với LED</em>. Liên tưởng: điện áp là chênh lệch độ cao mực nước; điện trở là đoạn ống hẹp; nếu không có đoạn ống hẹp, nước dồn thẳng vào cái bánh xe nhỏ (LED) và làm nó hỏng. Định luật Ohm: <code>R = (Vcc − Vf) / I</code>, trong đó <code>Vf</code> (<em>forward voltage</em>, điện áp thuận) là điện áp LED "ăn" khi sáng. Chương trình dưới đây tính với <strong>giả định nguồn 5 V, LED đỏ Vf = 2,0 V</strong> (con số điển hình; LED thật khác nhau, bạn sẽ đọc datasheet ở Bài 2.5), rồi xem điều gì xảy ra với các điện trở khác nhau.</p>
<pre><code class="language-c"><span class="tok-comment">// Tính điện trở hạn dòng cho LED (ví dụ với giả định: nguồn 5 V, LED đỏ Vf = 2,0 V)</span>
#include &lt;stdio.h&gt;

int main(void) {
  const double vcc = 5.0, vf = 2.0, target_a = 0.010;
  double r = (vcc - vf) / target_a;
  printf("== Điện trở hạn dòng LED (giả định: Vcc=%.1f V, Vf=%.1f V) ==&#92;n", vcc, vf);
  printf("Muốn %.0f mA -&gt; R = (%.1f - %.1f) / %.3f = %.0f ohm&#92;n", target_a * 1000, vcc, vf, target_a, r);
  const double resistors[] = {1000, 470, 330, 220, 100, 47};
  puts("R (ohm) | dòng qua LED (mA) | nhận xét");
  for (int k = 0; k &lt; 6; k++) {
    double i_ma = (vcc - vf) / resistors[k] * 1000.0;
    <span class="tok-comment">// ngưỡng: 20 mA là mức khuyên dùng, 40 mA là cực đại tuyệt đối của một chân</span>
    const char *verdict = i_ma &lt;= 20.0 ? "an toàn" : (i_ma &lt;= 40.0 ? "vượt mức khuyên dùng 20 mA" : "vượt cực đại 40 mA của chân");
    printf("%7.0f | %17.2f | %s&#92;n", resistors[k], i_ma, verdict);
  }
  return 0;
}</code></pre>
<div class="out">== Điện trở hạn dòng LED (giả định: Vcc=5.0 V, Vf=2.0 V) ==
Muốn 10 mA -&gt; R = (5.0 - 2.0) / 0.010 = 300 ohm
R (ohm) | dòng qua LED (mA) | nhận xét
   1000 |              3.00 | an toàn
    470 |              6.38 | an toàn
    330 |              9.09 | an toàn
    220 |             13.64 | an toàn
    100 |             30.00 | vượt mức khuyên dùng 20 mA
     47 |             63.83 | vượt cực đại 40 mA của chân</div>
<p>Điện trở lý tưởng là 300 Ω, nhưng bạn không có giá trị đó trong kit; dãy điện trở tiêu chuẩn có 330 Ω hoặc 220 Ω, cho 9,09 mA hoặc 13,64 mA — cả hai đều sáng tốt và an toàn. Còn nếu bạn dùng 47 Ω, dòng tính ra tới 63,83 mA — lớn hơn mức cực đại tuyệt đối 40 mA mỗi chân ghi trong datasheet ATmega328P (Arduino khuyên dùng không quá 20 mA mỗi chân). <strong>Nếu bỏ hẳn điện trở</strong> thì dòng chỉ còn bị giới hạn bởi điện trở rất nhỏ của chính chân chip và LED — vượt xa mọi mức cho phép; LED hoặc chân chip có thể hỏng. Bài 1.2 và 2.4 sẽ dạy phần này kỹ.</p>
<div class="callout ok"><strong>Bạn đủ nền nếu</strong> (1) gõ được và chạy một chương trình C <code>printf</code> như ở trên (hoặc chịu khó làm theo từng bước ở mục "Chạy thử từng bước"); (2) đã từng dựng mạch LED + nút ở Tinkercad hoặc ở lab IOT102 (mượn KIT thư viện hay mô phỏng đều được); (3) tự tin mở một trang web trong trình duyệt. Chưa chắc ý (1)? Làm Bài 0.9 rồi quay lại.</div>

<h3>8. Học xong làm được gì — và làm nghề gì</h3>
<p>Mỗi chương kết thúc bằng một thứ <em>làm được</em> chứ không chỉ <em>biết</em>. Hết khoá, bạn có thể:</p>
<ul>
  <li><strong>Giải thích</strong> chip được làm thế nào (cát → wafer → quang khắc → đóng gói) và vì sao transistor ghép lại thành máy tính (Chương 0, 3).</li>
  <li><strong>Tính và lắp mạch an toàn</strong>: định luật Ohm, chia áp, điện trở hạn dòng, transistor/MOSFET làm công tắc, mức logic 3,3 V / 5 V, đọc datasheet (Chương 1–4).</li>
  <li><strong>Lập trình vi điều khiển</strong> bằng C/C++ cả mức thư viện lẫn mức thanh ghi: timer, ngắt, ADC, PWM, UART/I2C/SPI (Chương 5–10).</li>
  <li><strong>Làm ESP32 kết nối Wi-Fi/BLE với FreeRTOS</strong> và STM32 với HAL, DMA, gỡ lỗi bằng SWD (Chương 11–12).</li>
  <li><strong>Đưa dữ liệu thiết bị lên cloud</strong> qua MQTT + Node.js + PostgreSQL và vẽ dashboard (Chương 13).</li>
  <li><strong>Bảo mật và làm thiết bị bền</strong>: TLS, OTA ký số, secure boot, watchdog (Chương 14).</li>
  <li><strong>Tự làm một chuỗi dự án</strong> từ đèn giao thông tới ô tô tự lái mini và đội thiết bị IoT có OTA (Chương 15–16).</li>
</ul>
<p>Về nghề, bốn nhóm vị trí dưới đây có thật; tên gọi mỗi công ty một khác nên hãy đọc <em>mô tả công việc</em>, không chỉ chức danh. Khoá không hứa lương hay số việc làm — đó là thứ thay đổi theo năm và nơi; hãy đọc tin tuyển dụng thật (có bài làm việc này ở Bài 17.1).</p>
<table>
  <thead><tr><th>Vị trí</th><th>Việc hằng ngày</th><th>Khoá này cung cấp</th></tr></thead>
  <tbody>
    <tr><td><strong>Firmware engineer</strong> (kỹ sư phần mềm nhúng)</td><td>Viết, kiểm thử, gỡ lỗi mã chạy trên chip; đọc datasheet; làm việc cùng kỹ sư phần cứng.</td><td>Chương 5–7, 10, 12 (thanh ghi, ngắt, bus, DMA, SWD)</td></tr>
    <tr><td><strong>IoT developer</strong> (kỹ sư thiết bị kết nối)</td><td>ESP32/Wi-Fi/BLE, giao thức, cập nhật OTA, kết nối thiết bị với cloud.</td><td>Chương 11, 13, 14</td></tr>
    <tr><td><strong>Automotive embedded engineer</strong> (nhúng ô tô)</td><td>Viết phần mềm cho bộ điều khiển trên xe, theo chuẩn an toàn chặt (MISRA C, AUTOSAR), giao tiếp CAN.</td><td>Chương 6, 10.5, 17.1 (nhập môn)</td></tr>
    <tr><td><strong>IoT backend/platform developer</strong></td><td>Nhận dữ liệu thiết bị bằng MQTT/HTTP, lưu chuỗi thời gian, vẽ dashboard, quản lý đội thiết bị.</td><td>Chương 13 — gần kỹ năng Node.js bạn có</td></tr>
  </tbody>
</table>
<p>Nếu bạn sắp OJT hoặc phỏng vấn thực tập, hãy hỏi mentor về "mảng embedded/automotive/IoT" của công ty — nhiều công ty phần mềm lớn có mảng này riêng. Dù bạn đi hướng web hay nhúng, hiểu <em>cả hai phía</em> của một sản phẩm IoT là điểm cộng rõ rệt: phần lớn đội thiết bị rất cần người nói được "ngôn ngữ của server" và "ngôn ngữ của chip".</p>

<h3>9. Bản đồ học kèm: trước, song song, sau</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Học TRƯỚC (hoặc song song)</div><div class="lz-nsub"><a href="/courses/internet-of-things">IOT102</a> (Arduino) · <a href="/courses/programming-fundamentals">PRF192</a> (C) · <a href="/courses/computer-organization-and-architecture">CEA201</a> (CPU, nhị phân)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Học SONG SONG — phía thiết bị</div><div class="lz-nsub"><a href="/courses/linux-bash">Linux và Bash</a> (dòng lệnh, dùng cho Linux nhúng và nạp chương trình) · <a href="/courses/operating-systems">OSG202 Hệ điều hành</a> và <a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a> (tác vụ, lịch, đồng bộ — nền của FreeRTOS) · <a href="/courses/mathematics-for-engineering">MAE101</a> (Toán cho kỹ thuật)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Học SONG SONG — phía mạng và cloud (từ Chương 11)</div><div class="lz-nsub"><a href="/courses/nwc204-computer-networking">NWC204 Mạng</a> · <a href="/courses/networking-for-developers">Mạng cho lập trình viên</a> · <a href="/courses/nodejs">Node.js</a> · <a href="/courses/postgresql">PostgreSQL</a> · <a href="/courses/docker">Docker</a> (đóng gói backend) · <a href="/courses/observability-monitoring">Giám sát</a> (dashboard, cảnh báo) · <a href="/courses/socket-io">Socket.IO</a> (thời gian thực)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Học SAU — bảo mật và mở rộng</div><div class="lz-nsub"><a href="/courses/applied-cryptography">Mật mã ứng dụng</a> · <a href="/courses/web-security">Bảo mật web</a> · <a href="/courses/network-security">An ninh mạng</a> · <a href="/courses/reverse-engineering">Dịch ngược</a> (đọc firmware) · <a href="/courses/machine-learning">Machine Learning</a> và <a href="/courses/deep-learning">Deep Learning</a> (hướng TinyML) · <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> · <a href="/courses/python">Python</a> (công cụ phụ trợ)</div></div></div>
</div>
<p>Các liên kết này chỉ là "đọc thêm": mỗi bài trong khoá đủ để tự học từ số 0, và dạy ngay tại chỗ những gì bài đó dùng.</p>

<h3>10. Khoá đi qua những đâu</h3>
<p>Mười tám chương (0–17) nhóm lại thành bốn chặng, mỗi chương cuối có một bài 🧪 Lab kèm 🛠 Mốc dự án, và một bài kiểm tra 8 câu:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Chương 0 — Từ hạt cát tới đèn LED nhấp nháy</div><div class="lz-nsub">Chip được làm thế nào (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1</a>), vì sao tính được (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">0.2</a>), bản đồ chip (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">0.3</a>)</div></div></div>
  <div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chương 1–4 — Điện, linh kiện, bán dẫn, đọc và lắp mạch</div><div class="lz-nsub">Ohm, chia áp, nguồn, đo đạc · điện trở, tụ, cuộn, diode, datasheet · BJT/MOSFET/CMOS · sơ đồ, breadboard, mô phỏng, mức logic, PCB</div></div></div>
  <div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Chương 5–10 — Bên trong vi điều khiển và nối với thế giới</div><div class="lz-nsub">Thanh ghi, bit, build/nạp, khởi động · C nhúng · timer, ngắt, ngủ · ADC, lọc số · cảm biến, động cơ · UART, I2C, SPI, CAN</div></div></div>
  <div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Chương 11–17 — Không dây, STM32, cloud, bảo mật, dự án, nghề nghiệp</div><div class="lz-nsub">ESP32, FreeRTOS, OTA · STM32, DMA, SWD · MQTT, Node.js, PostgreSQL · bảo mật thiết bị · hai thang dự án · nghề, embedded Linux, TinyML, phỏng vấn</div></div></div>
</div>
<p>Mỗi bài dạy theo nhịp: <strong>thấy</strong> (sơ đồ, mô phỏng), <strong>tự làm</strong> (chạy chương trình, dựng mạch ảo), <strong>bên trong chip</strong> (nó xảy ra ở đâu), <strong>sự cố thật</strong>, <strong>cách công ty làm</strong>, <strong>phỏng vấn</strong>. Chưa có phần cứng? Bạn dùng <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi</a> cho firmware, <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> cho mạch tương tự, <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad</a> khi bám lab trường — bài sau (0.9) dạy cách dùng và nên mua kit gì khi bạn muốn.</p>

<h3>11. Dự án xuyên suốt: thang dự án chín bậc</h3>
<p>Học nhúng mà không làm dự án giống học bơi trên bờ. Khoá này có <strong>một dự án xuyên suốt</strong>: bạn chọn một đề tài ngay hôm nay, và <strong>cuối mỗi chương</strong> có bài "🛠 Mốc dự án" áp kiến thức chương đó vào đề tài của bạn. Cuối khoá, bạn hoàn thiện và <strong>bảo vệ</strong> dự án (có người hỏi như hội đồng, có rubric chấm điểm). Song song, khoá còn có <strong>thang dự án</strong> — chín bài toán mẫu từ dễ tới khó mà chúng ta làm chung từng bước ở Chương 15–16, mỗi bậc dựa trên bậc trước:</p>
<table>
  <thead><tr><th>Bậc</th><th>Dự án</th><th>Học thêm gì</th><th>Chạy ở đâu</th><th>Bài</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Đèn giao thông + nút người đi bộ</td><td>Máy trạng thái, <code>millis</code> không <code>delay</code>, kiểm thử</td><td>Wokwi UNO</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-1-den-giao-thong">15.1</a></td></tr>
    <tr><td>2</td><td>Thang máy mini</td><td>Hàng đợi yêu cầu, động cơ bước, công tắc hành trình, an toàn cửa</td><td>Wokwi</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-2-thang-may-mini">15.2</a></td></tr>
    <tr><td>3</td><td>Khoá cửa thông minh</td><td>Keypad, RFID, EEPROM, chống dò mã</td><td>Wokwi</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-3-khoa-cua">15.3</a></td></tr>
    <tr><td>4</td><td>Trạm thời tiết</td><td>BME280, OLED, MQTT, biểu đồ web</td><td>Wokwi ESP32 + Node.js của bạn</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-4-tram-thoi-tiet">15.4</a></td></tr>
    <tr><td>5</td><td>Nhà thông minh</td><td>Relay, lịch hẹn giờ, điều khiển từ điện thoại, bảo mật</td><td>Wokwi ESP32 + dashboard</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-5-nha-thong-minh">15.5</a></td></tr>
    <tr><td>6</td><td>Xe dò line và xe tránh vật cản</td><td>PID, cầu H, siêu âm trên servo quét</td><td>Mô phỏng + (nếu có kit) xe thật</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-2-xe-do-line">16.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-3-xe-tranh-vat-can">16.3</a></td></tr>
    <tr><td>7</td><td>Robot hai bánh tự cân bằng</td><td>IMU, bộ lọc bù, PID góc nghiêng</td><td>Mô phỏng số, rồi phần cứng nếu có</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-4-robot-can-bang">16.4</a></td></tr>
    <tr><td>8</td><td>Ô tô tự lái mini có camera</td><td>Ảnh → làn đường, OpenCV nhập môn, TinyML, giới hạn an toàn</td><td>Mô phỏng + ESP32-CAM/Raspberry Pi nếu có</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-5-xe-tu-lai-camera">16.5</a></td></tr>
    <tr><td>9</td><td>Đội thiết bị IoT có OTA, cloud, bảo mật</td><td>Cấp phát thiết bị, OTA ký số, dashboard, báo cáo</td><td>Wokwi + backend Node.js/PostgreSQL</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-6-he-iot-day-du">16.6</a></td></tr>
  </tbody>
</table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hôm nay</span><span class="lz-t">Chọn đề tài</span><span class="lz-d">Điền "thẻ đề tài" bên dưới; chọn đề tài vừa sức bậc 1–5 nếu mới học, hoặc tự đặt.</span></div>
  <div class="lz-step"><span class="lz-k">Mỗi chương</span><span class="lz-t">Mốc dự án</span><span class="lz-d">Áp kiến thức chương vào đề tài; nộp một sản phẩm kiểm được (có "Đạt khi").</span></div>
  <div class="lz-step"><span class="lz-k">Cuối khoá</span><span class="lz-t">Hoàn thiện và bảo vệ</span><span class="lz-d">Báo cáo, demo, trả lời câu hỏi như hội đồng; có rubric.</span></div>
</div>
<h3>Đề tài gợi ý cho dự án cuối khoá</h3>
<p>Dưới đây là <strong>chín đề tài gợi ý</strong>; chọn một, hoặc dùng ô cuối để tự đặt. Mỗi đề tài có thể bắt đầu nhỏ (bản chạy trên mô phỏng) rồi nâng dần.</p>
<ol>
  <li><strong>Đèn giao thông thông minh</strong> — nút người đi bộ, chế độ đêm nháy vàng, ghi lại số lần bấm gửi lên server.</li>
  <li><strong>Thang máy mini</strong> — 3 tầng, hàng đợi gọi tầng, công tắc hành trình, báo lỗi khi cửa chưa đóng.</li>
  <li><strong>Khoá cửa mã + thẻ</strong> — nhập mã hoặc quét thẻ RFID, khoá sau 3 lần sai, gửi nhật ký mở cửa lên server.</li>
  <li><strong>Trạm thời tiết / chất lượng không khí</strong> — đọc BME280, gửi MQTT lên Node.js, lưu PostgreSQL, vẽ biểu đồ trên web của bạn.</li>
  <li><strong>Nhà thông minh</strong> — điều khiển đèn/quạt (qua relay module cách ly, hoặc chỉ mô phỏng), lịch hẹn giờ, cảnh báo cửa mở. <strong>Cảnh báo: điện lưới 220 V có thể gây chết người. Người mới chỉ nên mô phỏng hoặc dùng tải điện áp thấp (ví dụ 5–12 V); tuyệt đối không tự đấu dây vào ổ cắm. Chi tiết ở bài 0.9.</strong></li>
  <li><strong>Xe dò line</strong> — mảng cảm biến hồng ngoại + PID, thi chạy hết đường nhanh nhất.</li>
  <li><strong>Xe tránh vật cản</strong> — siêu âm quét bằng servo, máy trạng thái né.</li>
  <li><strong>Robot hai bánh tự cân bằng</strong> — IMU + PID góc nghiêng (đề tài khó; nên làm sau các bậc dưới).</li>
  <li><strong>Đội thiết bị IoT có OTA</strong> — vài thiết bị ảo gửi dữ liệu, cập nhật firmware có ký số, dashboard theo dõi phiên bản.</li>
</ol>
<p><strong>Ô tự chọn:</strong> bạn có thể đề xuất đề tài riêng nếu nó có (a) ít nhất một cảm biến đầu vào, (b) ít nhất một cơ cấu đầu ra, (c) một máy trạng thái hoặc vòng điều khiển rõ ràng, (d) một phần kết nối mạng hoặc điều khiển vòng kín, và (e) <em>chạy kiểm được trên mô phỏng</em>. Đề tài mà không kiểm được thì không chấm được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đề tài to nhất và nhảy cóc bậc thang.</strong> Robot cân bằng và ô tô tự lái nghe oách, nhưng chúng cần PID, IMU, bus, thời gian thực — những thứ bạn mới học ở giữa khoá. Nếu chọn đề tài khó, hãy tự cắt nó thành 3 mốc nhỏ chạy được (một mốc chạy trên Wokwi trong tuần đầu). Dự án nhỏ chạy mượt đáng hơn dự án to treo giữa chừng.</p></div>
<p>Thẻ đề tài mẫu để bạn điền (chép vào ghi chú của bạn; khi nộp trên web, dùng ô "Đăng ký đề tài" bên dưới bài):</p>
<pre><code class="language-text">Tên đề tài:
Mục tiêu một câu (người dùng làm được gì):
Cảm biến / đầu vào:
Cơ cấu chấp hành / đầu ra:
Máy trạng thái (liệt kê các trạng thái):
Phần kết nối mạng (có / không, giao thức):
Chạy kiểm ở đâu (Wokwi / Tinkercad / Falstad / thiết bị thật):
Mốc 1 tuần đầu:</code></pre>
<p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</strong> Chọn xong, bạn đã làm một việc mà kỹ sư làm đầu tiên ở công ty: <em>viết rõ mình sẽ làm gì và làm thế nào để biết nó xong</em>.</p>

<h3>12. Nếm thử bậc 1: đèn giao thông bằng hàm thuần</h3>
<p>Trước khi vào chương 1, hãy làm trọn một vòng "ý tưởng → mã → kiểm thử" nhỏ nhất. Đèn giao thông có ba trạng thái (XANH, VÀNG, ĐỎ) và một sự kiện (người đi bộ bấm nút). Cách làm của firmware chuyên nghiệp: viết <strong>quy tắc</strong> thành một hàm <code>tl_step</code> <em>không đụng phần cứng</em> (không gọi <code>digitalWrite</code>), rồi dùng hàm đó ở hai nơi — trong chương trình chạy trên laptop để kiểm thử, và trong sketch Arduino để điều khiển đèn thật. Cùng mã, khác chỗ chạy. Giải thích cú pháp: <code>typedef struct {…} TrafficLight;</code> gom ba biến thành một "hồ sơ"; <code>TrafficLight *t</code> là <strong>con trỏ</strong> — địa chỉ của hồ sơ, để hàm sửa trực tiếp hồ sơ gốc (<code>t-&gt;light</code> là "trường <code>light</code> của hồ sơ mà <code>t</code> trỏ tới"); <code>enum</code> đặt tên cho các số 0, 1, 2.</p>
<pre><code class="language-c"><span class="tok-comment">// Máy trạng thái đèn giao thông viết thành HÀM THUẦN (không đụng phần cứng)</span>
<span class="tok-comment">// Cùng mã này chạy được trên Arduino và chạy được trên laptop để kiểm thử.</span>
#include &lt;stdbool.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { GREEN, YELLOW, RED } Light;
typedef struct { Light light; uint8_t secs_in_state; bool ped_waiting; } TrafficLight;

static const char *NAMES[] = {"XANH", "VÀNG", "ĐỎ  "};
#define GREEN_MIN 3   <span class="tok-comment">// xanh tối thiểu 3 giây trước khi nhường người đi bộ</span>
#define GREEN_MAX 6
#define YELLOW_SECS 2
#define RED_SECS 4

<span class="tok-comment">// Gọi mỗi giây một lần; button = true nếu có người vừa bấm nút</span>
void tl_step(TrafficLight *t, bool button) {
  if (button) t-&gt;ped_waiting = true;   <span class="tok-comment">// chốt yêu cầu, bấm thêm cũng không sao</span>
  t-&gt;secs_in_state++;
  switch (t-&gt;light) {
    case GREEN:
      if (t-&gt;secs_in_state &gt;= GREEN_MAX ||
          (t-&gt;ped_waiting &amp;&amp; t-&gt;secs_in_state &gt;= GREEN_MIN)) {
        t-&gt;light = YELLOW; t-&gt;secs_in_state = 0;
      }
      break;
    case YELLOW:
      if (t-&gt;secs_in_state &gt;= YELLOW_SECS) { t-&gt;light = RED; t-&gt;secs_in_state = 0; t-&gt;ped_waiting = false; }
      break;
    case RED:
      if (t-&gt;secs_in_state &gt;= RED_SECS) { t-&gt;light = GREEN; t-&gt;secs_in_state = 0; }
      break;
  }
}

int main(void) {
  TrafficLight t = {GREEN, 0, false};
  puts("== Đèn giao thông: mỗi dòng là 1 giây ==");
  puts("giây | đèn  | nút");
  for (int s = 1; s &lt;= 16; s++) {
    bool button = (s == 4);       <span class="tok-comment">// người đi bộ bấm nút ở giây thứ 4</span>
    tl_step(&amp;t, button);
    printf("%4d | %s | %s&#92;n", s, NAMES[t.light], button ? "BẤM" : "-");
  }
  <span class="tok-comment">// kiểm thử tự động: không bao giờ được nhảy thẳng từ XANH sang ĐỎ</span>
  TrafficLight u = {GREEN, 0, false};
  Light prev = u.light; int errors = 0;
  for (int s = 0; s &lt; 1000; s++) {
    tl_step(&amp;u, (s % 7) == 0);
    if (prev == GREEN &amp;&amp; u.light == RED) errors++;
    prev = u.light;
  }
  printf("Kiểm thử 1000 giây: số lần XANH nhảy thẳng sang ĐỎ = %d&#92;n", errors);
  return errors == 0 ? 0 : 1;
}</code></pre>
<div class="out">== Đèn giao thông: mỗi dòng là 1 giây ==
giây | đèn  | nút
   1 | XANH | -
   2 | XANH | -
   3 | XANH | -
   4 | VÀNG | BẤM
   5 | VÀNG | -
   6 | ĐỎ   | -
   7 | ĐỎ   | -
   8 | ĐỎ   | -
   9 | ĐỎ   | -
  10 | XANH | -
  11 | XANH | -
  12 | XANH | -
  13 | XANH | -
  14 | XANH | -
  15 | XANH | -
  16 | VÀNG | -
Kiểm thử 1000 giây: số lần XANH nhảy thẳng sang ĐỎ = 0</div>
<p>Đọc output: người đi bộ bấm nút ở giây 4, lúc đó xanh đã đủ tối thiểu 3 giây nên đèn chuyển VÀNG ngay, VÀNG 2 giây, ĐỎ 4 giây, rồi lại XANH. Dòng cuối là <strong>kiểm thử tự động</strong>: chạy 1000 giây với nút bấm đều đặn, rồi kiểm "không bao giờ nhảy thẳng từ XANH sang ĐỎ" — kết quả 0 lần. Điều này hữu ích đúng như web: khi bạn sửa luật (ví dụ đổi <code>GREEN_MIN</code>), chạy lại là biết ngay có làm hỏng luật cũ không, mà chưa cần cắm dây nào.</p>
<p>Đoạn bên dưới là sketch Arduino dùng đúng hàm <code>tl_step</code>: <code>millis()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Bài 8.1</a>) báo số mili giây từ lúc bật nguồn, nên mỗi giây sketch gọi <code>tl_step</code> một lần mà không dùng <code>delay</code>. Nút bấm dùng <code>INPUT_PULLUP</code>: điện trở kéo lên bên trong chip giữ chân ở HIGH khi không bấm, bấm thì nối xuống GND thành LOW. Vì <code>tl_step</code> chỉ <em>chốt</em> cờ <code>ped_waiting</code>, nút bấm bị dội (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 Bài 4.4</a>) cũng không gây hại ở bậc này.</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

enum Light { GREEN, YELLOW, RED };
struct TrafficLight { Light light; uint8_t secs_in_state; bool ped_waiting; };

const uint8_t PIN_GREEN = 2, PIN_YELLOW = 3, PIN_RED = 4, PIN_BUTTON = 7;
const uint8_t GREEN_MIN = 3, GREEN_MAX = 6, YELLOW_SECS = 2, RED_SECS = 4;

// cùng logic với chương trình C ở trên
void tl_step(TrafficLight *t, bool button) {
  if (button) t-&gt;ped_waiting = true;
  t-&gt;secs_in_state++;
  switch (t-&gt;light) {
    case GREEN:
      if (t-&gt;secs_in_state &gt;= GREEN_MAX || (t-&gt;ped_waiting &amp;&amp; t-&gt;secs_in_state &gt;= GREEN_MIN)) {
        t-&gt;light = YELLOW; t-&gt;secs_in_state = 0;
      }
      break;
    case YELLOW:
      if (t-&gt;secs_in_state &gt;= YELLOW_SECS) { t-&gt;light = RED; t-&gt;secs_in_state = 0; t-&gt;ped_waiting = false; }
      break;
    case RED:
      if (t-&gt;secs_in_state &gt;= RED_SECS) { t-&gt;light = GREEN; t-&gt;secs_in_state = 0; }
      break;
  }
}

TrafficLight tl = {GREEN, 0, false};
unsigned long lastTick = 0;
bool pressed = false;

void setup() {
  pinMode(PIN_GREEN, OUTPUT);
  pinMode(PIN_YELLOW, OUTPUT);
  pinMode(PIN_RED, OUTPUT);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(PIN_BUTTON) == LOW) pressed = true;   // chốt lần bấm
  if (millis() - lastTick &gt;= 1000) {                    // mỗi giây một lần
    lastTick += 1000;
    tl_step(&amp;tl, pressed);
    pressed = false;
  }
  digitalWrite(PIN_GREEN, tl.light == GREEN);
  digitalWrite(PIN_YELLOW, tl.light == YELLOW);
  digitalWrite(PIN_RED, tl.light == RED);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌 bên dưới; logic giống hệt chương trình C ở trên, vì dùng chung hàm <code>tl_step</code>.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết luật ngay trong <code>loop()</code> cùng với <code>digitalWrite</code>.</strong> Mã trộn lẫn "luật" và "chân" không kiểm thử được nếu thiếu board; mỗi lần sửa phải cắm dây, bấm nút, ngồi nhìn. Tách luật thành hàm thuần, bạn chạy 1000 giây trong một phần nghìn giây. Đây là kỹ thuật cốt lõi của Bài 6.4 (máy trạng thái) và 6.6 (kiểm thử firmware trên laptop).</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p><strong>Thử A — đèn giao thông trên Arduino UNO.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a> (dự án mới chạy được không cần đăng nhập; chỉ lưu/chia sẻ mới cần tài khoản). Thêm linh kiện bằng nút "+" (dấu cộng) ở khung mạch: 3 LED (đỏ, vàng, xanh lá), 3 điện trở 220 Ω và 1 nút nhấn. Nối dây theo bảng:</p>
<table>
  <thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân/điểm nối</th></tr></thead>
  <tbody>
    <tr><td>LED xanh lá · chân A (anode, cực dương) → điện trở 220 Ω</td><td>⇒</td><td>Điện trở nối với D2 của UNO</td></tr>
    <tr><td>LED vàng · chân A → điện trở 220 Ω</td><td>⇒</td><td>Điện trở nối với D3</td></tr>
    <tr><td>LED đỏ · chân A → điện trở 220 Ω</td><td>⇒</td><td>Điện trở nối với D4</td></tr>
    <tr><td>Cả ba LED · chân C (cathode, cực âm)</td><td>⇒</td><td>GND của UNO</td></tr>
    <tr><td>Nút nhấn · một chân phía trên</td><td>⇒</td><td>D7</td></tr>
    <tr><td>Nút nhấn · một chân phía dưới (đối diện)</td><td>⇒</td><td>GND</td></tr>
  </tbody>
</table>
<p>Dán sketch ở mục 12 vào <code>sketch.ino</code> (xoá nội dung cũ) rồi bấm nút Start (hình tam giác xanh). <strong>Bạn sẽ thấy:</strong> đèn xanh sáng khoảng 6 giây rồi chuyển vàng 2 giây, đỏ 4 giây, rồi quay lại xanh. Nếu bạn nhấn nút khi xanh đã sáng được ít nhất 3 giây, đèn chuyển sang vàng ở nhịp giây kế tiếp thay vì đợi đủ 6 giây; nếu nhấn sớm hơn, đèn đợi tới giây thứ 3 mới chuyển. Nhịp này khớp với các dòng output ở mục 12.</p>
<div class="callout warn"><strong>Hai lỗi nối dây hay gặp:</strong> (1) nối hai chân cùng phía của nút nhấn — chúng đã nối sẵn với nhau nên bấm hay không cũng như nhau, nút "không có tác dụng"; hãy nối hai chân đối diện. (2) Quên điện trở hoặc đấu LED ngược chiều — ở mô phỏng thì chỉ là LED không sáng hoặc cháy ảo, nhưng trên mạch thật, thiếu điện trở có thể làm hỏng LED hoặc chân chip (xem bảng ở mục 7).</div>
<div class="callout warn"><strong>An toàn điện lưới:</strong> mọi thứ trong mục 🔌 đều là điện áp thấp hoặc mô phỏng. <strong>Điện lưới 220 V có thể gây chết người</strong>; nếu dự án sau này (như Nhà thông minh) đóng cắt đèn/quạt, hãy mô phỏng hoặc dùng tải điện áp thấp, không tự đấu dây vào ổ cắm. Chi tiết ở bài 0.9.</div>
<p><strong>Thử B — "hồ sơ" của ESP32.</strong> Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a>, thay nội dung <code>sketch.ino</code> bằng đoạn sau, bấm Start và mở cửa sổ Serial Monitor trong Wokwi:</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(115200);
  Serial.println("=== Chip profile ===");   // hồ sơ con chip
  Serial.print("Model: ");      Serial.println(ESP.getChipModel());
  Serial.print("Cores: ");      Serial.println(ESP.getChipCores());
  Serial.print("CPU MHz: ");    Serial.println(ESP.getCpuFreqMHz());
  Serial.print("Flash size: "); Serial.println(ESP.getFlashChipSize());
  Serial.print("Free heap: ");  Serial.println(ESP.getFreeHeap());
}

void loop() {}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật.) <strong>Bạn sẽ thấy:</strong> mỗi dòng một thuộc tính của chip mà Wokwi mô phỏng — tên model, số lõi, tần số CPU theo MHz, kích thước Flash và bộ nhớ heap còn trống tính theo byte. Hãy so các con số này với UNO (2 KB SRAM, 32 KB Flash, 16 MHz) và với phần "ngân sách RAM" ở mục 5 — con số chính xác phụ thuộc phiên bản mô phỏng nên bài này không ghi sẵn; bạn tự ghi lại số của mình ở bài tập 🧪.</p>
<p><strong>Thử C (tuỳ chọn) — Tinkercad hoặc Falstad.</strong> Nếu bạn đã quen <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> từ lab IOT102, hãy dựng lại mạch LED + điện trở 330 Ω. Với mạch tương tự thuần (nguồn, điện trở, LED, tụ), <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> cho thấy dòng điện chạy dạng hoạt hình — bài 1.2 và 4.3 dùng nó nhiều.</p>

<h3>▶ Chạy thử từng bước</h3>
<p>Bốn chương trình C và một chương trình Node.js ở trên chạy được trên Mac/Linux, hoặc Windows có trình biên dịch C (ví dụ cài MSYS2 hoặc dùng WSL) và Node.js 22 trở lên. Mở thư mục rỗng, lưu từng đoạn mã thành tệp đúng tên, rồi:</p>
<pre><code class="language-bash"># 1) Thanh ghi giả (mục 2)
cc -std=c11 -Wall -O2 -o 01-thanh-ghi-gia 01-thanh-ghi-gia.c
./01-thanh-ghi-gia

# 2) Điện trở LED (mục 7)
cc -std=c11 -Wall -O2 -o 02-led-dien-tro 02-led-dien-tro.c
./02-led-dien-tro

# 3) Đèn giao thông (mục 12)
cc -std=c11 -Wall -O2 -o 03-den-giao-thong 03-den-giao-thong.c
./03-den-giao-thong

# 4) Ngân sách RAM (mục 5)
cc -std=c11 -Wall -O2 -o 05-ngan-sach-ram 05-ngan-sach-ram.c
./05-ngan-sach-ram

# 5) MQTT tối giản (mục 3) — cần Node.js 22 trở lên
node 04-mqtt-mini.mjs</code></pre>
<p>Đạt khi: mỗi chương trình in đúng các dòng như phần output tương ứng (riêng kích thước <code>int</code>, <code>long</code> ở chương trình số 4 có thể khác trên máy khác — chính đó là bài học). Nếu <code>cc</code> báo "command not found": trên Mac chạy <code>xcode-select --install</code>; trên Windows dùng WSL hoặc MSYS2.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Một thiết bị nhúng/IoT ở công ty đi qua một quy trình dài hơn nhiều so với "viết xong, nạp, chạy":</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Yêu cầu và chọn chip</span><span class="lz-d">Giá, điện năng, bộ nhớ, giao tiếp cần có; đọc datasheet; nghĩ tới nguồn cung và chip thay thế (bài học thiếu chip).</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thiết kế và review sơ đồ</span><span class="lz-d">Ít nhất hai người soát sơ đồ nguyên lý và mạch in trước khi đặt làm — sửa mạch sau khi đã sản xuất rất đắt.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bring-up</span><span class="lz-d">Bo mạch đầu tiên về: cấp nguồn có giới hạn dòng, đo các mức điện áp, rồi mới nạp firmware "nháy LED" đầu tiên.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Viết firmware, review, kiểm thử</span><span class="lz-d">Code review bắt buộc; công cụ phân tích mã tĩnh; ngành ô tô tuân thủ MISRA C; logic chạy thử trên máy tính như <code>tl_step</code> ở trên; sau đó kiểm trên phần cứng.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Thử trường kỳ và phát hành</span><span class="lz-d">Chạy nhiều ngày ở nhiều điều kiện; phát hành có ký số, kèm đường OTA và log tối thiểu từ xa.</span></div>
</div>
<p>Ví dụ gần bạn: một đồ án nhóm ở lab IOT102 cũng nên đi đủ 5 bước này, thu gọn — viết yêu cầu một trang, một người soát sơ đồ của người kia trước khi cắm, thử từng khối rồi mới ghép, ghi lại các lần chạy. Thói quen này làm phần "bảo vệ đồ án" trơn tru hơn hẳn.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Vi điều khiển khác vi xử lý/máy tính thường ở chỗ nào?"</strong> Vi điều khiển gộp CPU, bộ nhớ chương trình (Flash), bộ nhớ biến (SRAM) và các ngoại vi (cổng vào/ra, timer, ADC, UART...) trong một chip, chạy một chương trình chuyên dụng, rẻ và tốn ít điện, thường không cần hệ điều hành. Vi xử lý cần RAM và bộ nhớ lưu trữ bên ngoài và thường chạy hệ điều hành như Linux.</li>
  <li><strong>"Vì sao tách logic điều khiển khỏi mã đọc/ghi chân?"</strong> Để kiểm thử logic trên laptop mà không cần phần cứng, chạy hàng nghìn tình huống trong tích tắc, và dùng lại cùng mã trên nhiều board. Ví dụ ngắn: hàm <code>tl_step</code> của đèn giao thông, kiểm thử "XANH không nhảy thẳng sang ĐỎ".</li>
  <li><strong>"Thiết bị đã bán 10.000 chiếc, phát hiện lỗi — làm gì?"</strong> Có đường OTA (cập nhật qua mạng) với firmware ký số, phát hành từng đợt nhỏ, có quay lại bản cũ khi lỗi, rồi mới mở rộng. Nếu không có OTA, chỉ còn thu hồi hoặc đến tận nơi nạp lại — như vụ Jeep 2015 phải thu hồi khoảng 1,4 triệu xe.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Tạo thư mục rỗng, lưu bốn chương trình C và chương trình Node.js ở các mục 2, 3, 5, 7, 12; biên dịch và chạy như ở "Chạy thử từng bước".</li>
    <li>Trong <code>03-den-giao-thong.c</code>, đổi <code>#define GREEN_MIN 3</code> thành <code>5</code>; biên dịch lại và chạy. Giây 4 vẫn là XANH và giây 5 mới là VÀNG (nút vẫn bấm ở giây 4).</li>
    <li>Trong <code>02-led-dien-tro.c</code>, đổi mảng <code>resistors</code> thành 7 phần tử bằng cách thêm <code>150</code> vào cuối (nhớ đổi <code>k &lt; 6</code> thành <code>k &lt; 7</code>); ghi lại dòng của 150 Ω.</li>
    <li>Mở Wokwi ESP32, chạy sketch "hồ sơ chip" ở mục 🔌 Thử B, chép lại giá trị CPU MHz và Free heap, so với UNO (16 MHz, 2 KB SRAM).</li>
    <li>Điền "thẻ đề tài" ở mục 11 (chọn một trong chín gợi ý hoặc tự đặt) và đăng ký đề tài dự án cuối khoá ở bên dưới.</li>
  </ol>
  <p><strong>Đạt khi:</strong> (a) bước 2 cho thấy dòng "giây 5" là VÀNG; (b) bước 3 cho thấy hàng 150 Ω với dòng 20,00 mA; (c) bạn có một dòng ghi chép so sánh số MHz và RAM của ESP32 mô phỏng với UNO; (d) thẻ đề tài đã điền đủ 8 dòng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Embedded system (hệ thống nhúng)</span><span class="v">Máy tính chuyên dụng nằm trong sản phẩm, làm một nhiệm vụ cụ thể, thường đúng hạn và ít tài nguyên.</span></div>
  <div class="kv"><span class="k">Microcontroller / MCU (vi điều khiển)</span><span class="v">Một chip gộp CPU, bộ nhớ và ngoại vi để điều khiển thế giới thật.</span></div>
  <div class="kv"><span class="k">Firmware (phần mềm nhúng)</span><span class="v">Chương trình nằm trong bộ nhớ Flash của chip và chạy khi cấp điện.</span></div>
  <div class="kv"><span class="k">IoT — Internet of Things (Internet vạn vật)</span><span class="v">Thiết bị nhúng có nối mạng để gửi dữ liệu hoặc nhận lệnh.</span></div>
  <div class="kv"><span class="k">Register (thanh ghi)</span><span class="v">Ô nhớ đặc biệt trong chip; mỗi bit điều khiển hoặc đọc một chân/tính năng.</span></div>
  <div class="kv"><span class="k">Bit mask (mặt nạ bit)</span><span class="v">Số nhị phân dùng với &amp;, |, ^ để bật/tắt/đảo đúng bit cần.</span></div>
  <div class="kv"><span class="k">MQTT</span><span class="v">Giao thức nhắn tin gọn nhẹ kiểu publish/subscribe; thiết bị gửi vào "chủ đề" qua broker.</span></div>
  <div class="kv"><span class="k">Real-time (thời gian thực)</span><span class="v">Yêu cầu phải phản ứng đúng hạn, không chỉ đúng kết quả.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hệ thống nhúng là máy tính chuyên dụng giấu trong sản phẩm; IoT là hệ thống nhúng có nối mạng; vi điều khiển là con chip ở trung tâm.</li>
  <li>Bên trong chip, "bật LED" là đặt một bit trong thanh ghi — <code>pinMode</code> chỉnh <code>DDRB</code>, <code>digitalWrite</code> chỉnh <code>PORTB</code>.</li>
  <li>Từ Intel 4004 (1971) qua Arduino (2005) tới ESP32 (2016), chip ngày càng rộng, rẻ và có mạng — nhưng ngân sách bộ nhớ vẫn rất nhỏ so với máy chủ.</li>
  <li>Phần mềm nhúng sai có thể gây hậu quả lớn (Ariane 5 1996, Pathfinder 1997, Jeep 2015, Mirai 2016), nên khoá nhấn mạnh kiểm thử, ngắt, watchdog, bảo mật và đường cập nhật.</li>
  <li>Học xong, bạn làm được firmware, IoT, nền móng nhúng ô tô và backend thiết bị; mọi thực hành làm được trên Wokwi, Tinkercad, Falstad.</li>
  <li>Thang dự án chín bậc và đề tài cuối khoá của bạn xuyên suốt khoá: hãy đăng ký đề tài ngay hôm nay.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino Docs</span><span class="lc-sub">Tài liệu chính thức về ngôn ngữ, thư viện, board; nơi tra hàm Arduino khi cần.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3</span><span class="lc-sub">Thông số và sơ đồ chân của board bạn dùng ở IOT102.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Tài liệu gốc của con chip trên UNO: bảng thanh ghi, giới hạn dòng, sơ đồ chân.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide (Espressif)</span><span class="lc-sub">Hướng dẫn chính thức lập trình ESP32 ở mức chuyên nghiệp; dùng từ Chương 11.</span></span>
</a>
<a class="link-card" href="https://github.com/STMicroelectronics/STM32CubeF4" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">STM32CubeF4 (STMicroelectronics, GitHub)</span><span class="lc-sub">Mã nguồn thư viện HAL chính thức cho họ STM32F4 — để xem mã thật trước khi học Chương 12.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Cách dùng trình mô phỏng, danh sách linh kiện và board được hỗ trợ.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch tương tự và bán dẫn chạy ngay trong trình duyệt, không cần tài khoản.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn</span><span class="lc-sub">Hướng dẫn từng bước, dễ đọc, nhiều hình ảnh về điện tử và vi điều khiển.</span></span>
</a>
<a class="link-card" href="https://mqtt.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">MQTT.org</span><span class="lc-sub">Trang chính của giao thức MQTT: đặc tả, giải thích, danh sách broker và thư viện.</span></span>
</a>
<a class="link-card" href="https://www.freertos.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">FreeRTOS</span><span class="lc-sub">Hệ điều hành thời gian thực phổ biến trên chip nhỏ; sẽ dùng từ Chương 11.</span></span>
</a>
<p>Sách nên đọc thêm (không có liên kết tải miễn phí): <em>Making Embedded Systems</em> (Elecia White) cho tư duy firmware chuyên nghiệp, và <em>The Art of Electronics</em> (Paul Horowitz, Winfield Hill) làm sách tra cứu điện tử khi bạn đã quen; giáo trình miễn phí "All About Circuits Textbook" (trang allaboutcircuits.com) cũng rất đáng đọc.</p>
</div>
`,
    },
    {
      title: "Start here (2/2) — Learning without hardware: Wokwi, Tinkercad, Falstad, and what kit to buy later|||Bắt đầu tại đây (2/2) — Học khi chưa có phần cứng: Wokwi, Tinkercad, Falstad, và mua kit gì sau này",
      slug: "emb-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Học khoá này khi chưa có phần cứng: mở Wokwi chạy Arduino UNO và ESP32 trên trình duyệt, dùng Tinkercad và Falstad đúng việc, biết mô phỏng sai chỗ nào, mua kit theo bậc, an toàn điện 220 V, pin LiPo, tĩnh điện và lộ trình học.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (2/2) — Learning without hardware: Wokwi, Tinkercad, Falstad, what kit to buy|||Bắt đầu tại đây (2/2) — Học khi chưa có phần cứng: Wokwi, Tinkercad, Falstad, mua kit gì
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.9 · Start here (2/2)</span>
<h2>You can learn almost the whole course without hardware — your browser is your lab bench</h2>
<p class="lead">The previous lesson (0.8) gave you the big picture of the course. This one answers a very practical question: "I have no board and no parts yet — how do I learn?". You will open Wokwi (a simulator that runs Arduino UNO and ESP32 right in the browser), know when to use Tinkercad (the circuits of your IOT102 labs) and Falstad (to see voltage and current), know where a simulation is right and where it lies, know what kit to buy if you want to (step by step, not all at once), and know the safety rules for 220 V mains, LiPo batteries and static electricity — and then have a study map telling you which chapter uses which tool.</p>

<p>You do <strong>not</strong> need to pay or sign up for anything to begin: Wokwi runs a new project straight away without login (only saving and sharing need an account), Falstad needs no account, and Tinkercad Circuits needs the free Autodesk account you already used for the IOT102 labs. This lesson does not explain how to create accounts; if you have none, register on the official site yourself.</p>

<h3>1. Three virtual benches and one computer: each does one job</h3>
<p>Beginners often ask "which one should I use?". The answer: <strong>each tool answers a different kind of question</strong>, like knife, pot and oven in a kitchen — you do not chop with a pot. Picture a lab with four benches:</p>
<table>
  <thead><tr><th>Bench</th><th>The question it answers</th><th>Used most in</th></tr></thead>
  <tbody>
    <tr><td><strong>Wokwi</strong></td><td>"Does my program (firmware — the software that runs inside the chip) run correctly on the chip? Does the LED blink, does the button count, does Serial print?"</td><td>Chapters 5–12, 15–16: Arduino UNO, ESP32, Raspberry Pi Pico, some STM32 boards</td></tr>
    <tr><td><strong>Tinkercad Circuits</strong></td><td>"Does the circuit + code I made for the IOT102 lab work?" — exactly the school's textbook parts</td><td>When following IOT102 labs and projects</td></tr>
    <tr><td><strong>Falstad</strong></td><td>"How are voltage and current really flowing in this circuit?" — visible in every branch, at every moment</td><td>Chapters 1–4: Ohm, dividers, capacitors, diodes, transistors</td></tr>
    <tr><td><strong>Your computer</strong> (C or Node.js)</td><td>"Are my formulas and rules (logic) correct?" — run thousands of cases in a blink</td><td>Every chapter: the demos in each lesson, and firmware testing (lesson 6.6)</td></tr>
  </tbody>
</table>
<p>Recall ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Lesson 2.3</a>: there you learned that Arduino IDE (write and upload), Tinkercad (simulate) and Fritzing (draw) are three tools for three jobs. This course adds two new benches (Wokwi, Falstad) and goes one level deeper: <em>why</em> a simulation is right, <em>when</em> it is wrong, and how you can tell.</p>

<p>The picture above illustrates the main idea: your desk now needs only a laptop; the circuit, the chip and the LED live inside the browser. Even if the image does not show, the point stands: your lab is a browser window plus a terminal.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Predict</span><span class="lz-d">Before running, write one line: "I expect to see…". With a prediction you know whether you understand or are just watching.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Calculate on paper or on the computer</span><span class="lz-d">Use a formula or a C/Node.js demo to get the expected numbers (resistance, time, number of blinks).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Build in a simulator</span><span class="lz-d">Wokwi, Tinkercad or Falstad, depending on the question in the table above. Change one parameter at a time.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compare and record</span><span class="lz-d">Prediction differs from the result? That gap is where you learn the most. Write it in your lab notebook.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Real hardware (if you have it)</span><span class="lz-d">Borrow the library kit or use your own: repeat the exact experiment, then see where the simulation was wrong.</span></div>
</div>

<h3>2. Wokwi: run Arduino UNO and ESP32 right in the browser</h3>
<p>Wokwi simulates the whole board: the chip, pins, LEDs, buttons, displays… You paste a program, press one button, and the virtual chip runs it. Three addresses to remember (all open without login):</p>
<ul>
  <li>Arduino UNO: <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a></li>
  <li>ESP32: <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a></li>
  <li>Raspberry Pi Pico: <code>wokwi.com/projects/new/pi-pico</code> (used in later lessons if needed)</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open a new project</div><div class="lz-nsub">Follow the UNO link above. Wokwi opens a sample project with the board and a <code>sketch.ino</code> file (a sketch is an Arduino program). You can replace all of its content.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Add parts</div><div class="lz-nsub">Press the "+" (plus) button in the circuit area, find LED, resistor, push button… and drag them in. Wire by dragging from one pin to another.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Paste the code, press Start</div><div class="lz-nsub">Paste the sketch into <code>sketch.ino</code> and press the green triangle (Start). A syntax error is reported immediately in the lower panel.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Observe</div><div class="lz-nsub">The LED blinks; the Serial Monitor (the text window fed by <code>Serial.println</code>) appears in the lower panel. Stop with the Stop button.</div></div></div>
</div>
<p><strong>Inside the chip — what does Wokwi really do?</strong> When you press Start, your sketch is compiled to <em>machine code</em> (for the UNO a <code>.hex</code> file — exactly what ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Lesson 2.3</a> describes at the "avr-gcc compiles" step). Then a program that simulates the <em>chip</em> reads and carries out each machine instruction, including writes to the registers (the bank of switches that controls the pins) you will study in Chapter 5. So this simulation is not a cartoon: it runs the same kind of machine code the real chip will run. What is missing is the real upload path (USB cable, bootloader, <code>avrdude</code>). Errors such as <code>not in sync</code> or a greyed-out port from IOT102 appear only with a real board.</p>
<div class="callout ok"><strong>Tip:</strong> every Wokwi sketch in this course is written so that the <em>rules</em> live in a pure function (one that touches no pins). Then the same function runs in three places: your computer, Wokwi, and a real board. You will see it right away in section 2b.</div>

<h3>2b. Blinking without delay: the same function, run on the computer first</h3>
<p>↪ You learned the <code>millis()</code> pattern in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Lesson 8.1</a>. Here we go deeper: <em>how you update the time marker</em> decides whether the LED stays on beat in the long run. Syntax used in the code: <code>struct Blink {…}</code> groups two variables into one "record"; <code>Blink *b</code> is a <strong>pointer</strong> — the address of the record, so the function can change the original record directly; <code>b-&gt;last</code> means "the <code>last</code> field of the record that <code>b</code> points to"; <code>uint32_t</code> is an unsigned integer of exactly 32 bits (never negative, from 0 to 4,294,967,295), the same type <code>millis()</code> returns.</p>
<pre><code class="language-c"><span class="tok-comment">// Pure function: no digitalWrite, so it runs anywhere</span>
typedef struct { bool led; uint32_t last; } Blink;
#define INTERVAL_MS 500

<span class="tok-comment">// WRONG style: marker = now, so each small delay accumulates</span>
bool blink_update_drift(Blink *b, uint32_t now) {
  if ((uint32_t)(now - b-&gt;last) &gt;= INTERVAL_MS) { b-&gt;led = !b-&gt;led; b-&gt;last = now; return true; }
  return false;
}
<span class="tok-comment">// RIGHT style: add exactly one period, so no delay accumulates</span>
bool blink_update(Blink *b, uint32_t now) {
  if ((uint32_t)(now - b-&gt;last) &gt;= INTERVAL_MS) { b-&gt;led = !b-&gt;led; b-&gt;last += INTERVAL_MS; return true; }
  return false;
}</code></pre>
<p>Imagine you promise yourself "toggle the LED every 500 ms", but the <code>loop()</code> only turns every 7 ms, so it cannot hit exactly 500 — it hits 504. If the next 500 ms is counted <em>from 504</em> (the WRONG style), each round slips a little more. If it is counted from the ideal marker 500 (the RIGHT style), the error does not accumulate. Run <code>04-blink-millis.c</code> (it simulates a <code>loop()</code> turning every 7 ms for 60 seconds):</p>
<div class="out">== Moc doi trang thai LED (loop() chay moi 7 ms, INTERVAL = 500 ms) ==
drift: lan 1 luc 504 ms
dung : lan 1 luc 504 ms
dung : lan 2 luc 1001 ms
drift: lan 2 luc 1008 ms
dung : lan 3 luc 1505 ms
drift: lan 3 luc 1512 ms
dung : lan 4 luc 2002 ms
drift: lan 4 luc 2016 ms
Sau 60 giay: kieu drift doi 119 lan (lan cuoi luc 59976 ms), kieu dung doi 120 lan (lan cuoi luc 60004 ms)
Ly tuong: 120 lan (moi 500 ms), kieu drift tre dan nen thieu lan cuoi
…</div>
<p>Reading it: the WRONG style slips a further 4 ms every time — after 60 seconds it is one toggle short. The RIGHT style toggles exactly 120 times. This example runs for 60 seconds; a real device runs for months, which is why accumulated error becomes a real problem.</p>
<p>One more caveat about the RIGHT style (<code>b-&gt;last += INTERVAL_MS</code>): it assumes <code>loop()</code> comes back at least once per interval. If something blocks <code>loop()</code> for longer than one interval (a <code>delay(2000)</code>, or a slow sensor read), <code>last</code> stays far behind <code>now</code>, so the condition is true on every call and the LED toggles over and over — one toggle per <code>loop()</code> turn — to "catch up" on all the missed beats, until <code>last</code> reaches <code>now</code> again. When you do not want that burst, either reset <code>last = now</code> after a long block, or allow at most one catch-up (for example <code>if (now - b-&gt;last &gt;= 2 * INTERVAL_MS) b-&gt;last = now; else b-&gt;last += INTERVAL_MS;</code>). Better still: do not block <code>loop()</code> at all.</p>
<p>The rest of the output is about something critical for long-running devices:</p>
<div class="out">== millis() tran so sau 2^32 ms ==
2^32 ms = 49.71 ngay
Dung (now - last) voi so khong dau: van doi trang thai 3 lan khi now quay ve 0
Kieu dung: now - last = 100 (&lt; 500) -> chua doi
Kieu sai : now &gt;= last + 500 (last + 500 tran thanh 204) -> DOI NGAY (sai, qua som)</div>
<p><code>millis()</code> is a 32-bit number, so after about 49.71 days it "overflows" and goes back to 0 (like a car odometer: after 999999 comes 000000). Subtracting <code>now - last</code> with unsigned integers still gives the correct distance even across the overflow, but the comparison <code>now &gt;= last + 500</code> is wrong: <code>last + 500</code> itself overflows into a small number (204), so the condition is true immediately. A device that runs fine for a month and suddenly "blinks wildly" on day 50 is exactly the kind of bug a short simulation never finds — that is why we test pure functions on the computer, including boundary values.</p>
<p>Now the same <code>blink_update</code> function inside an Arduino sketch. Paste this into Wokwi UNO (the 🔌 section below explains the wiring):</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

struct Blink { bool led; uint32_t last; };
const uint8_t PIN_LED = 13;
const uint32_t INTERVAL_MS = 500;
Blink blinker = {false, 0};

<span class="tok-comment">// same logic as 04-blink-millis.c</span>
bool blink_update(Blink *b, uint32_t now) {
  if ((uint32_t)(now - b-&gt;last) &gt;= INTERVAL_MS) { b-&gt;led = !b-&gt;led; b-&gt;last += INTERVAL_MS; return true; }
  return false;
}

void setup() {
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (blink_update(&amp;blinker, millis())) {
    digitalWrite(PIN_LED, blinker.led);
    Serial.println(millis());
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌 below; the logic is identical to <code>04-blink-millis.c</code> above.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it ran correctly for a minute in the simulator" does not mean "it will run correctly for a year".</strong> Accumulated error (delay adding up) and overflow bugs appear only after a very long time. How to prevent it: write the rules as a pure function, then test it on the computer with values near the boundary (such as <code>now</code> close to 4,294,967,295). Lesson 6.6 teaches firmware testing on the computer properly.</p></div>

<h3>3. Tinkercad Circuits: when to use it instead of Wokwi</h3>
<p>You have already used <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> for the IOT102 labs (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Lesson 2.3</a>). Keep using it when: (1) a school assignment asks specifically for Tinkercad; (2) you want the textbook parts it provides, including virtual instruments such as a multimeter; (3) you want your teacher to open your link and see the circuit immediately. Tinkercad needs a free Autodesk account, so if you only want to try a snippet quickly, Wokwi is handier because it needs no login.</p>
<table>
  <thead><tr><th></th><th>Wokwi</th><th>Tinkercad Circuits</th><th>Falstad</th></tr></thead>
  <tbody>
    <tr><td><strong>What it simulates</strong></td><td>Chip + firmware (UNO, ESP32, Pico, some STM32)</td><td>Arduino UNO circuits + textbook parts</td><td>Analog circuits: resistors, capacitors, diodes, transistors, logic gates</td></tr>
    <tr><td><strong>What you see</strong></td><td>LEDs, displays, Serial output</td><td>The circuit on a virtual breadboard, Serial</td><td>Voltage (colour) and current (moving dots) in every wire, graphs over time</td></tr>
    <tr><td><strong>Account</strong></td><td>A new project runs without login</td><td>Free Autodesk account needed</td><td>None</td></tr>
    <tr><td><strong>Use it to</strong></td><td>Write and test firmware, ESP32</td><td>Follow IOT102 labs and projects</td><td>Understand a circuit before building it</td></tr>
  </tbody>
</table>
<p>Chapter 4 (lesson 4.3 — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">Simulating before building</a>) goes deeper into choosing a tool for each kind of circuit; for now you only need to open all three and run one small experiment in each.</p>

<h3>4. Falstad: seeing voltage and current</h3>
<p>Voltage (unit volt, V) is the "pressure difference" that pushes electricity, like the difference in water level between two tanks; current (unit ampere, A, or milliampere, mA = a thousandth of an ampere) is how much water flows through the pipe each second; resistance (unit ohm, Ω) is how narrow the pipe is. Chapter 1 teaches this carefully. But "hearing about it" is not "seeing it": the <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> draws current as dots moving along the wires and colours wires by voltage (green usually means positive voltage, red negative, grey near zero). Hover over a component and its voltage and current appear at the lower right of the circuit area; right-click a component and choose Edit… to change values such as resistance or capacitance.</p>
<p>The best first experiment is <strong>charging a capacitor through a resistor</strong>. A capacitor is like a water tank: water flows in, the level (the voltage across the capacitor) rises, and the fuller it gets the slower it fills. The time to reach "63 % full" is called the <strong>time constant</strong> τ (tau) and equals R × C. Calculate it first with a program, then compare with Falstad. With R = 1000 Ω, C = 0.001 F (that is, 1 mF) and a 5 V source (an <em>example with assumptions</em> chosen so τ is a round 1 second):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-rc-falstad.mjs (shortened)</span>
const Vs = 5, R = 1000, C = 0.001;
const tau = R * C;                       <span class="tok-comment">// 1 second</span>
for (const k of [0, 0.5, 1, 2, 3, 5]) {
  const t = k * tau;
  const vc = Vs * (1 - Math.exp(-t / tau));   <span class="tok-comment">// voltage across the capacitor</span>
  const i = ((Vs - vc) / R) * 1000;             <span class="tok-comment">// current (mA)</span>
  console.log(k, t, vc.toFixed(3), i.toFixed(3));
}</code></pre>
<div class="out">== Nạp tụ RC (ví dụ với giả định: Vs=5 V, R=1000 ohm, C=0.001 F) ==
Hằng số thời gian tau = R*C = 1 giây
t (theo tau) | t (giây) | Vc (V) | Vc/Vs (%) | dòng (mA)
         0.0 |     0.00 |  0.000 |       0.0 |     5.000
         0.5 |     0.50 |  1.967 |      39.3 |     3.033
         1.0 |     1.00 |  3.161 |      63.2 |     1.839
         2.0 |     2.00 |  4.323 |      86.5 |     0.677
         3.0 |     3.00 |  4.751 |      95.0 |     0.249
         5.0 |     5.00 |  4.966 |      99.3 |     0.034</div>
<p>Reading it: at the start (t = 0) the capacitor is empty, so the full 5 V sits across the resistor and the current is at its maximum, 5 mA; after 1 τ the capacitor reaches 3.161 V (63.2 % of 5 V) and the current drops to 1.839 mA; after 5 τ the capacitor is almost full and the current is almost zero. This model returns in lesson 2.2 (capacitors), 8.4 (RC filter for PWM) and in filtering button noise. The same program also covers dividers — for example 4.2 V across two equal 10 kΩ resistors gives 2.100 V at the midpoint:</p>
<div class="out">== Cầu chia áp hai điện trở bằng nhau (để thử trên Falstad) ==
Vin=5 V, R1=10000 ohm, R2=10000 ohm -> Vout = Vin*R2/(R1+R2) = 2.500 V
Vin=4.2 V, R1=10000 ohm, R2=10000 ohm -> Vout = Vin*R2/(R1+R2) = 2.100 V
Vin=5 V, R1=10000 ohm, R2=20000 ohm -> Vout = Vin*R2/(R1+R2) = 3.333 V</div>
<div class="callout ok"><strong>Reading "time" in Falstad:</strong> the simulation runs on its own time axis (see the speed slider at the top), not on the wall clock. To measure τ, read the time axis on the graph (the scope) instead of timing it with a clock.</div>

<h3>5. Simulators lie — politely</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Lesson 2.3</a> already warned you: simulators give wires with no resistance, supplies that never sag, perfect sensors and buttons that never bounce. Let us be clear about what a simulation is good for and what it is not:</p>
<table>
  <thead><tr><th>A simulation checks WELL</th><th>A simulation does NOT prove</th></tr></thead>
  <tbody>
    <tr><td>Logic: loops, state machines, conditions</td><td>Electrical noise, long wires, loose contacts on a breadboard</td></tr>
    <tr><td>Syntax, compile errors, Serial output</td><td>Voltage sag when a motor starts, a weak supply</td></tr>
    <tr><td>Formulas: resistors, dividers, RC constants</td><td>Temperature, hot parts, real component tolerance</td></tr>
    <tr><td>Order of events, nominal delays</td><td>Button bounce, sensor noise, static discharge, lifetime</td></tr>
  </tbody>
</table>
<p>The button is the clearest example. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 Lesson 4.4</a> taught the debounce pattern. Here we measure the gap between "an ideal simulated button" and "a real button". The program <code>03-debounce.c</code> creates 5 presses, once with an ideal button and once with a button that bounces during the first 6 milliseconds (and on release; this is an <em>example model</em> assumed by the lesson — real buttons bounce differently). The function <code>debounce_update</code> is a pure function using the pattern "trust the input only after it has been stable for 20 ms":</p>
<pre><code class="language-c">typedef struct {
  bool stable;          <span class="tok-comment">// trusted state (true = pressed)</span>
  bool last_raw;        <span class="tok-comment">// previous raw reading</span>
  uint32_t last_change; <span class="tok-comment">// when the raw reading last changed</span>
  uint16_t presses;     <span class="tok-comment">// presses counted so far</span>
} Debouncer;
#define STABLE_MS 20

void debounce_update(Debouncer *d, bool raw, uint32_t now_ms) {
  if (raw != d-&gt;last_raw) { d-&gt;last_raw = raw; d-&gt;last_change = now_ms; }
  if ((uint32_t)(now_ms - d-&gt;last_change) &gt;= STABLE_MS &amp;&amp; raw != d-&gt;stable) {
    d-&gt;stable = raw;
    if (d-&gt;stable) d-&gt;presses++;
  }
}</code></pre>
<div class="out">== Dem so lan bam nut (5 lan bam that) ==
nut ly tuong (mo phong)    | bam that: 5 | dem ngay tho:  5 | dem co debounce: 5
nut that, co doi (6 ms)    | bam that: 5 | dem ngay tho: 20 | dem co debounce: 5</div>
<p>Reading it: with an ideal button, even naive counting gives exactly 5 — so work done in a simulator earns full marks. With a bouncing button, the same naive counting gives 20 (each press counted several times), while the debounce function still gives exactly 5. So on a real board, "the simulation passed" does not mean you are done.</p>
<div class="callout warn"><strong>A real story — Ariane 5, 1996.</strong> The first test flight of the Ariane 5 rocket (flight 501, 4 June 1996) destroyed itself about half a minute after lift-off. The <a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">ESA/CNES inquiry board</a> concluded that the cause was an overflow when converting a 64-bit floating-point number to a 16-bit integer in the inertial guidance software — software reused from Ariane 4, where the flight path was different so the value never grew that large; and it had not been tested against the Ariane 5 flight path. <strong>Lesson for you:</strong> "it worked under the old conditions" does not prove "it works under the new ones"; test boundary values and real conditions, not just "the LED blinked, done".</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating a simulation as electrical proof.</strong> A circuit that runs smoothly in Wokwi can still burn a pin on a real board if you forget a resistor, wire a motor straight to a pin, or apply too high a voltage. A simulation only says "the logic is right", not "it is safe". Always calculate current and voltage by hand (or with a demo like section 6) <em>before</em> applying real power.</p></div>

<h3>6. Calculate before you build: measuring a LiPo battery with a voltage divider</h3>
<p>A real situation in a smart-home or robot project: you want the device to say "battery low". A single-cell LiPo (<em>lithium polymer</em> — a flexible pouch lithium battery) has a nominal voltage of about 3.7 V and is full at 4.2 V. The ADC pin (<em>analog-to-digital converter</em>) of the UNO reads 0–5 V as a number 0–1023 (10 bits, per the ATmega328P datasheet), so it can read 4.2 V; but the ESP32 runs at 3.3 V and a pin must never receive more than the chip's own supply. The standard solution is a <strong>voltage divider</strong> (two resistors in series, taking the voltage at the midpoint), which you already tried in section 4. Here is the pure function that converts the ADC number back to battery voltage (<code>02-chia-ap-lipo.c</code>, an example with assumptions: 5.0 V reference, 10-bit ADC, two 10 kΩ resistors):</p>
<pre><code class="language-c">#define VREF 5.0
#define R1 10000.0
#define R2 10000.0

static double battery_volts(uint16_t adc) {
  double v_pin = (double)adc * VREF / 1024.0;   <span class="tok-comment">// voltage at the ADC pin</span>
  return v_pin * (R1 + R2) / R2;                 <span class="tok-comment">// undo the divider ratio</span>
}</code></pre>
<div class="out">== Chia ap 10k/10k doc pin 1 cell (VREF 5.0 V, ADC 10 bit) ==
V pin | V tai chan ADC | ADC | V suy nguoc | trang thai
4.20  | 2.100          | 430 | 4.199       | day
3.90  | 1.950          | 399 | 3.896       | binh thuong
3.70  | 1.850          | 378 | 3.691       | binh thuong
3.50  | 1.750          | 358 | 3.496       | sap het
3.20  | 1.600          | 327 | 3.193       | NGAT NGAY
3.00  | 1.500          | 307 | 2.998       | NGAT NGAY
Buoc luong tu hoa: 1 buoc ADC = 4.88 mV tai chan = 9.77 mV o pin

== Kiem tra chan co chiu duoc khong (khong duoc vuot dien ap cap cua chip) ==
UNO (Vcc 5.0 V): noi thang 4.2 V -> chap nhan duoc; qua chia ap (2.10 V) -> an toan
ESP32 (Vcc 3.3 V): noi thang 4.2 V -> VUOT Vcc, co the hong chan; qua chia ap (2.10 V) -> an toan
Cau chia ap rut dong 0.210 mA tu pin day -> 5.04 mAh moi ngay neu doc lien tuc 24 gio</div>
<p>Reading it: a full 4.2 V battery gives 2.100 V at the pin and ADC number 430; converting back gives 4.199 V (a small difference because the ADC only has steps of 4.88 mV, doubled to 9.77 mV at the battery — that is <em>quantisation</em>, taught in lesson 8.1). The thresholds "full / normal / low / cut off" here are <strong>example thresholds set by this lesson, not the specification of any battery</strong>; with a real cell, read that cell's own datasheet. The last line is the "what if" lesson: a 20 kΩ divider draws 0.210 mA continuously, adding up to 5.04 mAh per day — on a small battery that must last, this "tiny" draw is not tiny, so battery devices often switch the divider on only while measuring (lesson 7.5).</p>
<div class="callout ok"><strong>Try it right now in Falstad:</strong> draw a 4.2 V source feeding two 10 kΩ resistors in series down to ground, then hover over the midpoint — you should see 2.100 V. Change the source to 3.0 V and you see 1.500 V. These are the first and last rows of the table above.</div>

<h3>7. What kit to buy, and when — in steps, not all at once for the whole course</h3>
<p>The golden rule: <strong>buy nothing at the first step, and buy as you go</strong>. A giant "hundreds of parts" kit for the whole course usually costs a lot and many parts are never used. I deliberately <strong>give no prices</strong> here: prices change over time and between shops, so a number written today will be wrong in a few months. Compare prices at a few reputable electronics shops before choosing. The four steps below are by how much you spend, not by exact amounts:</p>
<table>
  <thead><tr><th>Step</th><th>What you have</th><th>What you can additionally do on real hardware</th></tr></thead>
  <tbody>
    <tr><td><strong>0 — Free</strong></td><td>A browser + a computer with Node.js 22 or later or a C compiler</td><td>The whole course runs via simulators and computer demos</td></tr>
    <tr><td><strong>1 — Borrow the library kit</strong></td><td>The Arduino UNO KIT borrowed from the library for IOT102 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">IOT102 Lesson 3.2</a>)</td><td>The UNO parts: Chapters 4–7 on a real circuit</td></tr>
    <tr><td><strong>2 — A small outlay</strong></td><td>One ESP32 board + a data-capable USB cable + a multimeter + a few loose parts</td><td>Chapters 1–3, 8–9, 11, 13–15 on real hardware</td></tr>
    <tr><td><strong>3 — A moderate outlay</strong>, for big projects</td><td>An STM32 Nucleo board (it includes the ST-LINK programmer), a logic analyzer, a car chassis + motors + an H-bridge driver</td><td>Chapters 10, 12, 16 on real hardware</td></tr>
  </tbody>
</table>
<p>The table "kit step ⇒ which chapters can be done on real hardware" above was not typed by hand: it comes from the program <code>05-kit-bao-phu.mjs</code>, run for real, using a "what each chapter needs" table set by this lesson so you can plan purchases (an <em>example model</em>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 05-kit-bao-phu.mjs (core): a chapter is doable on hardware = every part it needs is in the kit step</span>
const duoc = chuong.filter(([, , can]) =&gt; can.length &gt; 0 &amp;&amp; can.every((x) =&gt; co.includes(x)));</code></pre>
<div class="out">== Chuong nao lam duoc tren phan cung that theo tung bac kit (mo hinh vi du) ==
Bac 0: chi trinh duyet + may tinh
  phan cung: 0 chuong []
  chi mo phong/may tinh them: 16 chuong [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]
Bac 1: muon kit Arduino UNO o thu vien
  phan cung: 4 chuong [4,5,6,7]
  chi mo phong/may tinh them: 12 chuong [1,2,3,8,9,10,11,12,13,14,15,16]
Bac 2: + 1 board ESP32 + dong ho van nang + linh kien le
  phan cung: 13 chuong [1,2,3,4,5,6,7,8,9,11,13,14,15]
  chi mo phong/may tinh them: 3 chuong [10,12,16]
Bac 3: + board STM32 Nucleo + logic analyzer + khung xe
  phan cung: 16 chuong [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]
  chi mo phong/may tinh them: 0 chuong []
Luu y: o MOI bac, ca 17 chuong van hoc duoc bang Wokwi, Tinkercad, Falstad va chuong trinh chay tren may tinh.</div>
<p>The parts list, with where each part is used (so you know what to buy when you need it, and skip it until then):</p>
<table>
  <thead><tr><th>Part</th><th>What for</th><th>Used from lesson</th></tr></thead>
  <tbody>
    <tr><td>Arduino UNO (or the school kit), a USB cable <strong>with data wires</strong></td><td>Run sketches on a real chip. A charge-only cable makes the port disappear (↪ IOT102 2.3)</td><td>Chapters 5–7</td></tr>
    <tr><td>Breadboard (a solderless prototyping board), jumper wires</td><td>Build test circuits</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">4.2</a></td></tr>
    <tr><td>LEDs, resistors (common values), push buttons, potentiometers</td><td>First circuits, digital and analog I/O</td><td>Chapters 2, 5–8</td></tr>
    <tr><td>Multimeter</td><td>Measure voltage, continuity, check wiring</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a></td></tr>
    <tr><td>ESP32 DevKit (works at 3.3 V logic level)</td><td>Wi-Fi, Bluetooth, FreeRTOS, IoT</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a></td></tr>
    <tr><td>Sensors (DHT22, BME280, MPU-6050, ultrasonic), I2C OLED</td><td>Measure environment, motion, distance; display</td><td>Chapter 9</td></tr>
    <tr><td>Logic-level N-channel MOSFET, diodes, H-bridge, isolated relay module</td><td>Switch big loads safely</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">9.6</a></td></tr>
    <tr><td>STM32 Nucleo board</td><td>ARM Cortex-M, HAL, SWD, DMA</td><td>Chapter 12</td></tr>
    <tr><td>Logic analyzer</td><td>See UART/I2C/SPI signals</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a></td></tr>
    <tr><td>AA battery holder; LiPo + protected charger (only after reading section 8)</td><td>Portable power</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a></td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Three things to check when buying:</strong> (1) The USB cable must have data wires. (2) Clone boards often use a CH340-style USB bridge chip and need a driver (↪ IOT102 2.3). (3) Check whether the board runs at 3.3 V or 5 V — mixing logic levels is the fastest way to damage a pin (lesson 4.4). Buy a soldering iron (lesson 4.2) only when someone can stand beside you to guide you: the tip is very hot and solder fumes need ventilation.</div>

<h3>8. Electrical safety: 220 V, LiPo batteries, static, and big loads</h3>
<p>Most experiments in this course use only 3.3 V or 5 V, but the four things below are where beginners get hurt or break parts. Read carefully once, then come back when needed:</p>
<table>
  <thead><tr><th>Hazard</th><th>Why it is dangerous</th><th>Rule</th></tr></thead>
  <tbody>
    <tr><td><strong>220 V mains</strong></td><td>220 V alternating current from a wall socket can kill, and starts fires if wires overload or short</td><td>Do not touch it without a qualified person guiding you. Simulate only, or use a low-voltage stand-in load</td></tr>
    <tr><td><strong>LiPo battery</strong></td><td>A short circuit gives a very large, hot current; overcharging, deep discharge or crushing can cause fire</td><td>Use a charger of the right type for 1 cell; never charge while away; never puncture; stop using it if it swells, heats or smells odd</td></tr>
    <tr><td><strong>Static (ESD)</strong></td><td>Charge on your body discharging into a chip pin can damage the very thin insulating layer of a transistor (↪ lesson 3.4)</td><td>Touch a grounded metal object before handling a board; hold boards by the edges; store in antistatic bags</td></tr>
    <tr><td><strong>Big loads wired straight to a pin</strong></td><td>Motors, relays and LED strips draw more current than a pin can take; coils kick back when switched off (↪ lesson 2.3)</td><td>Always go through a transistor/MOSFET or a driver module, with a flyback diode and a separate supply sharing a common ground</td></tr>
  </tbody>
</table>

<div class="callout danger"><strong>220 V mains.</strong> In Vietnam, the wall socket supplies 220 V, 50 Hz alternating current. This course never asks you to touch it at any step. When the smart-home project (lesson 15.5) needs to "switch a lamp/fan", simulate it, or use a low-voltage load (a 5 V LED lamp, a small 5 V fan). If one day a qualified person guides you in using an isolated relay module with a 220 V load, follow exactly what that person says — do not improvise.</div>

<p>The illustration shows how to recognise a pouch LiPo cell: a flat pouch with a red and a black wire is normal; a pouch that bulges tight is the sign to stop using it immediately. Without the image the idea still holds: swollen pouch = danger, do not charge, do not use.</p>

<p><strong>LiPo batteries — a real story.</strong> In 2016 Samsung <a href="https://news.samsung.com/us/samsung-galaxy-note7-us-voluntary-recall-update-firmware-update-green-battery-icon/" target="_blank" rel="noopener">recalled the Galaxy Note 7 phone</a> after battery fires (in the US, together with the CPSC, on 15 September 2016), then stopped making that model; the later investigation traced the cause to defects in the lithium battery. That was a product from a large company with its own test teams — meaning a lithium battery is not something to "just try out". For you: a single LiPo cell is full at 4.2 V (never charge beyond it); nominal 3.7 V; do not discharge it too low (the exact limit is in that cell's datasheet). Never wire a LiPo straight to the 3.3 V pin of an ESP32 or the 5 V pin of a UNO without a regulator of the right type — wait for lesson 1.4 (power sources) and lesson 7.5 (saving power) before using LiPo in a real project. Until then, AA/AAA batteries or USB power are enough.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is only 5 V, so no problem".</strong> 5 V will not shock you, but batteries and USB supplies can deliver large currents: a wire touching positive and negative of a LiPo by mistake will heat up and may ignite. Rule: check continuity with the multimeter (no beep between positive and ground before powering up), and use a fuse or a PTC resettable fuse in series, or a cell/circuit that has protection (a BMS or protection board), when using a strong supply. (A plain resistor is not protection: it does not stop a shorted LiPo, and one large enough to limit the current would drop the load voltage.)</p></div>
<p><strong>Static — why it harms without being seen.</strong> Walking on a carpet, taking off a wool sweater, or sitting on a plastic chair can charge your body to a level very high compared with the 3.3–5 V a chip pin tolerates; you feel nothing because the discharge current lasts an extremely short time. A MOSFET gate has a very thin insulating layer (lesson 3.4), and one strong discharge can break it down. The most dangerous case is "latent damage": the chip still works but weakens and dies a few weeks later — and you blame the code. If you later buy an antistatic wrist strap, a good one has a resistor inside to keep you safe.</p>
<p><strong>"What if" — a big load wired straight to a pin.</strong> The Arduino UNO R3 documentation lists a recommended 20 mA per I/O pin (the ATmega328P datasheet gives a higher absolute maximum, but that is the "breakage" limit, not a design limit). A relay coil or a small motor can draw more than that. Wired straight: the pin heats, the voltage sags, or the chip loses a pin — the "dead pin 13" failure many students meet in projects. Lesson 7.1 (GPIO electrically) and 9.4 do the numbers.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Match the schematic</span><span class="lz-d">Check each wire against the schematic, especially the orientation of LEDs, electrolytic capacitors and diodes.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Check continuity</span><span class="lz-d">Power off: use the multimeter to confirm there is no continuity between positive and ground.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Calculate current</span><span class="lz-d">Every pin and branch has a current-limiting resistor, and the current stays within what the pin can take.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Power up gently</span><span class="lz-d">Plug in USB and watch: anything hot, any smell, any LED lighting oddly? If so, unplug immediately.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Measure again with the multimeter</span><span class="lz-d">Only when the 5 V/3.3 V points read correctly do you upload more complex code.</span></div>
</div>

<h3>9. Study map: which tool in which chapter</h3>
<p>Below is the "what to look with, what to check with" map for each chapter — come back to this table each time you start a new chapter:</p>
<table>
  <thead><tr><th>Chapter</th><th>Main bench</th><th>On the computer</th></tr></thead>
  <tbody>
    <tr><td>0 — Sand to blinking LED</td><td>Wokwi UNO (this lesson and 0.8)</td><td>Wafer demos, manufacturing model</td></tr>
    <tr><td>1–3 — Electricity, parts, semiconductors</td><td>Falstad (see current and voltage), Tinkercad</td><td>Compute Ohm, dividers, RC</td></tr>
    <tr><td>4 — Reading and building circuits</td><td>Falstad, Tinkercad, Wokwi (lesson 4.3)</td><td>Check logic levels</td></tr>
    <tr><td>5–7 — Inside the chip, embedded C, timers/interrupts</td><td>Wokwi UNO</td><td>Pure functions, "fake registers", testing (lesson 6.6)</td></tr>
    <tr><td>8–9 — Analog, sensors, motors</td><td>Wokwi, Tinkercad; Falstad for RC filters</td><td>ADC, digital filters, PID</td></tr>
    <tr><td>10 — Communication buses</td><td>Wokwi; with a logic analyzer you see it for real</td><td>Framing UART/I2C bits</td></tr>
    <tr><td>11 — ESP32, wireless</td><td>Wokwi ESP32 (Wi-Fi/MQTT yes; Bluetooth/BLE no — a real board is needed)</td><td>Node.js to try protocols</td></tr>
    <tr><td>12 — STM32</td><td>Some STM32 boards run on Wokwi; SWD and DMA need a real board to do fully</td><td>Compute the clock tree</td></tr>
    <tr><td>13 — IoT cloud</td><td>Wokwi ESP32 sending data</td><td>Node.js: MQTT broker, PostgreSQL (you already know the backend side)</td></tr>
    <tr><td>14 — Security, reliability</td><td>Wokwi + analysis</td><td>Try encryption, signing</td></tr>
    <tr><td>15–16 — Project ladder</td><td>Wokwi; hardware if you have it</td><td>Simulate PID, state machines</td></tr>
  </tbody>
</table>
<p>A sustainable rhythm (no forced hours): for each lesson, <strong>read → run the demo on the computer → try it in a simulator → do the 🧪 exercise → write 3 lines in your notebook</strong> (what I predicted, what I saw, where it differed). The notebook is what you really remember, and it is also material to bring to interviews ("I built this project, hit this bug, fixed it like this"). You will soon do your OJT at FPT Software (12/2026) with a Node.js focus — keep a light rhythm then (one short lesson at a time, favouring Chapter 13 IoT cloud, which plugs straight into your backend skills) instead of stopping completely; stopping and restarting loses momentum.</p>

<h3>🔌 Try it in a simulator</h3>
<p><strong>Try A — blinking an LED with <code>blink_update</code> (Wokwi UNO).</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a> (no login needed). Press "+" to add 1 LED and 1 resistor of 330 Ω, and wire as in the table:</p>
<table>
  <thead><tr><th>Part · pin</th><th>⇒</th><th>Pin/point connected</th></tr></thead>
  <tbody>
    <tr><td>UNO · pin 13</td><td>⇒</td><td>330 Ω resistor · one end</td></tr>
    <tr><td>330 Ω resistor · other end</td><td>⇒</td><td>LED · pin A (anode, positive)</td></tr>
    <tr><td>LED · pin C (cathode, negative)</td><td>⇒</td><td>UNO · GND</td></tr>
  </tbody>
</table>
<p>Clear the content of <code>sketch.ino</code>, paste the sketch from section 2b, and press Start. <strong>You will see:</strong> the LED blinks, changing every half second (on for 0.5 s, off for 0.5 s); the small LED marked L on the board also blinks because pin 13 is wired to it. The Serial Monitor prints numbers growing by about 500 per line (they may be off by a few ms). The current through the LED in this circuit is about 9 mA if a red LED drops about 2 V (calculated in 0.8 and 2.4); do not leave out the resistor: an LED with no resistor draws more current than the pin can take.</p>
<p><strong>Try B — a button counter that does not bounce (Wokwi UNO).</strong> Add 1 push button, wire one upper pin to D2 and the opposite lower pin to GND. Paste this sketch and press Start:</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

struct Debouncer { bool stable; bool last_raw; uint32_t last_change; uint16_t presses; };
const uint8_t PIN_BUTTON = 2;
const uint32_t STABLE_MS = 20;
Debouncer btn = {false, false, 0, 0};
uint16_t shown = 0;

<span class="tok-comment">// same logic as 03-debounce.c</span>
void debounce_update(Debouncer *d, bool raw, uint32_t now_ms) {
  if (raw != d-&gt;last_raw) { d-&gt;last_raw = raw; d-&gt;last_change = now_ms; }
  if ((uint32_t)(now_ms - d-&gt;last_change) &gt;= STABLE_MS &amp;&amp; raw != d-&gt;stable) {
    d-&gt;stable = raw;
    if (d-&gt;stable) d-&gt;presses++;
  }
}

void setup() {
  pinMode(PIN_BUTTON, INPUT_PULLUP);   <span class="tok-comment">// internal pull-up resistor: not pressed = HIGH</span>
  Serial.begin(9600);
}

void loop() {
  debounce_update(&amp;btn, digitalRead(PIN_BUTTON) == LOW, millis());
  if (btn.presses != shown) {
    shown = btn.presses;
    Serial.print("So lan bam: ");
    Serial.println(shown);
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board; the logic matches <code>03-debounce.c</code>.) <strong>You will see:</strong> each time you click the button in Wokwi, Serial prints "So lan bam" going up by exactly 1. Virtual buttons are usually simulated as ideal, so you usually will <em>not</em> see a difference from naive counting — and that is exactly the lesson of section 5. To see the real difference you need a real button (step 1 or above).</p>
<p><strong>Try C — an ESP32 running the same function.</strong> Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a>, add an LED + 330 Ω resistor, connect the resistor to pin GPIO4 (the board picture labels it D4 or 4 depending on the board version), and the LED's other end to GND. Reuse the sketch from section 2b, change <code>PIN_LED</code> to <code>4</code> and use <code>Serial.begin(115200)</code>. <strong>You will see:</strong> the LED blinking at the same rhythm as on the UNO. One function, <code>blink_update</code>, runs on two completely different chips (8-bit AVR and 32-bit Xtensa) — the benefit of separating "rules" from "pins".</p>
<div class="callout warn"><strong>What Wokwi's ESP32 can and cannot do for wireless:</strong> Wi-Fi works, through a virtual network called <code>Wokwi-GUEST</code> that reaches the internet (so Wi-Fi and MQTT exercises in Chapters 11 and 13 can run in the browser — see the <a href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">Wokwi ESP32 Wi-Fi guide</a>). Bluetooth and BLE are <em>not</em> simulated: Wokwi's own ESP32 feature table marks Bluetooth as unsupported. Real radio behaviour (signal strength/RSSI, interference, range) is not modelled either. For those you need a real board.</div>
<p><strong>Try D — Falstad: charging a capacitor and a divider.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Draw a 5 V voltage source in series with a 1000 Ω resistor and a capacitor, the other end to ground (menus may differ a little by version; if drawing is hard, open an example circuit with a resistor and capacitor from the Circuits menu and edit the values). Right-click the resistor and choose Edit, set 1000 (ohms); on the capacitor, set 0.001 (the unit is farads); on the source set 5 (volts). Right-click the capacitor and choose to view it on the Scope. <strong>You will see:</strong> a graph of capacitor voltage rising from 0 toward 5 V with the dots slowing down; compare with the table in section 4: about 63 % (3.16 V) is reached at 1 τ. Then try the divider: 4.2 V across two 10 kΩ resistors gives 2.100 V at the midpoint.</p>
<p><strong>Try E — Tinkercad (if you want to follow the school labs).</strong> Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>, create a new circuit, drag in a UNO, an LED and a 330 Ω resistor, wire exactly as in Try A, switch the Code panel to text mode and paste the sketch. <strong>You will see:</strong> the LED blinking every half second, just like in Wokwi.</p>
<div class="callout warn"><strong>Safety:</strong> everything in the 🔌 section uses only low voltage or simulation. No step touches 220 V mains, LiPo batteries or soldering.</div>

<h3>▶ Run it step by step</h3>
<p>You need Node.js 22 or later and a C compiler (Mac: <code>xcode-select --install</code>; Windows: WSL or MSYS2). The complete files are in the course folder <code>chay/emb-0-9-bat-dau-khi-khong-co/</code> (the code in this lesson is the core part; you can also retype them as files with the same names in an empty folder). Then run:</p>
<pre><code class="language-bash"># 1) RC charging and the divider (section 4)
node 01-rc-falstad.mjs

# 2) Battery measurement through a divider (section 6)
cc -std=c11 -Wall -O2 -o 02-chia-ap-lipo 02-chia-ap-lipo.c -lm
./02-chia-ap-lipo

# 3) Button bounce and debounce (section 5)
cc -std=c11 -Wall -O2 -o 03-debounce 03-debounce.c -lm
./03-debounce

# 4) Blinking without delay and millis() overflow (section 2b)
cc -std=c11 -Wall -O2 -o 04-blink-millis 04-blink-millis.c -lm
./04-blink-millis

# 5) Kit steps and chapters (section 7)
node 05-kit-bao-phu.mjs</code></pre>
<p>Done when: each program prints exactly the lines shown in the output blocks of this lesson. If <code>node</code> or <code>cc</code> says "command not found", install as above and reopen the terminal.</p>

<h3>How it works at a company</h3>
<p>At an embedded company, "no board available" is an everyday thing: boards arrive late, the team shares a few units, or the device sits in a far-away factory. So testing is layered — cheap and fast at the bottom, expensive and real at the top:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Test on the laptop</span><span class="lz-v">Pure functions run on the development machine, thousands of cases in seconds, including boundary values such as <code>millis()</code> overflow (lesson 6.6).</span></div>
  <div class="lz-layer"><span class="lz-k">Emulate the chip</span><span class="lz-v">Run the actual firmware in an emulator such as QEMU or Renode, or a simulator such as Wokwi; automate it in CI (<em>continuous integration</em> — a machine that runs the tests every time code is pushed).</span></div>
  <div class="lz-layer"><span class="lz-k">Hardware in the loop</span><span class="lz-v">HIL (<em>hardware-in-the-loop</em>): a real board wired to a simulator of its environment (fake vehicle, motor, sensors); SIL (<em>software-in-the-loop</em>) is its software-only version. Common in automotive.</span></div>
  <div class="lz-layer"><span class="lz-k">Bring-up and long-run testing</span><span class="lz-v">The real board arrives: power it with a current limit, measure voltages, and only then load firmware; after that run for days under varied temperature and supply conditions.</span></div>
</div>
<p>Before a real board is ordered, the schematic is always reviewed by someone else (design review) because fixing it after manufacturing is very expensive. Figures such as the maximum current per pin come from the datasheet, never from guesswork. For a group project in an IOT102 lab, shrink it down: one person reviews the other's schematic before power-up, checks continuity, tests each block, and only then joins them.</p>

<h3>What the interviewer will ask</h3>
<ul>
  <li><strong>"Can a simulation replace real hardware?"</strong> No. A simulation checks logic, syntax, formulas and event order; it cannot prove noise, voltage sag, heat, button bounce, static discharge or lifetime. A good answer adds an example: a button counts correctly in simulation but counts several times on a real button if debounce is missing.</li>
  <li><strong>"When you have no board, how do you test firmware?"</strong> Split the rules into pure functions that touch no pins and run them on the computer, including boundary values; then run the firmware in an emulator (QEMU, Renode, Wokwi), and finally try it on a real board.</li>
  <li><strong>"Why not connect a motor or relay straight to a GPIO pin?"</strong> A pin only tolerates small current (the UNO recommends 20 mA), motors and relays draw more, and the coil produces a reverse voltage spike when switched off. Use a transistor/MOSFET or a driver module, with a flyback diode and a separate supply sharing a common ground.</li>
  <li><strong>"After how long does <code>millis()</code> overflow, and how do you handle it?"</strong> A 32-bit number overflows after about 49.7 days; the correct way is to compare using unsigned subtraction, <code>now - last &gt;= interval</code>, not <code>now &gt;= last + interval</code>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run <code>node 05-kit-bao-phu.mjs</code>. Pick the kit step you currently have (probably step 0 or 1) and note which chapters are doable on hardware and which are simulation only.</li>
  <li>Run <code>04-blink-millis.c</code>, then change the loop period from 7 ms to 11 ms (change <code>now += 7</code> to <code>now += 11</code> in <code>main</code>). Predict first: will the "drift" style slip more or less? Run it again to check.</li>
  <li>Open Wokwi UNO and do Try A and Try B. Then change <code>INTERVAL_MS</code> to 200 and <code>STABLE_MS</code> to 5; write down what you observe.</li>
  <li>Open Falstad and build the RC circuit from Try D. Change the capacitor to 0.002 (double): predict τ, then check on the scope.</li>
  <li>Write 3 lines in your notebook: which tool you will use for Chapter 1, and why.</li>
</ol><p><strong>Done when:</strong> the output of <code>05-kit-bao-phu.mjs</code> matches the table in section 7 and you can say why "drift" slips more when the loop period grows; sketch A blinks steadily and sketch B counts correctly in Wokwi; and Falstad shows the capacitor voltage at roughly 63 % at the time τ.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Simulator</span><span class="v">A program that runs a fake circuit or chip on your computer, so you can try things without real hardware.</span></div>
  <div class="kv"><span class="k">Firmware</span><span class="v">The program loaded into the Flash memory of a microcontroller.</span></div>
  <div class="kv"><span class="k">Sketch</span><span class="v">An Arduino program: a <code>.ino</code> file with <code>setup()</code> and <code>loop()</code>.</span></div>
  <div class="kv"><span class="k">Pure function</span><span class="v">A function that only computes outputs from inputs and touches no hardware pins; easy to test on a computer.</span></div>
  <div class="kv"><span class="k">Voltage divider</span><span class="v">Two resistors in series; the voltage at the midpoint is smaller than the input voltage.</span></div>
  <div class="kv"><span class="k">LiPo (lithium polymer)</span><span class="v">A flexible-pouch lithium battery; 4.2 V per cell when full; needs a charger of the right type, no shorting, no puncturing.</span></div>
  <div class="kv"><span class="k">ESD (electrostatic discharge)</span><span class="v">Charge on a person or object discharging into a chip pin, which can damage the chip even if you notice nothing.</span></div>
  <div class="kv"><span class="k">HIL / SIL</span><span class="v">Hardware-in-the-loop and software-in-the-loop: testing with real hardware or with software that simulates the environment.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>You do not need hardware to begin: Wokwi (firmware), Tinkercad (school labs), Falstad (seeing voltage/current) and your own computer (logic) cover most of the course.</li>
  <li>Each tool answers a different kind of question; do not use the wrong bench.</li>
  <li>A simulation checks logic but cannot prove electrical safety, noise, heat or button bounce; Ariane 5 shows that "worked under the old conditions" is not enough.</li>
  <li>Writing rules as pure functions and running them on the computer, in Wokwi and on a real board is the professional way to test firmware.</li>
  <li>Buy in steps, buy as you go; borrow the library kit first; no prices are given because prices change.</li>
  <li>Safety: do not touch 220 V, be careful with LiPo, guard against static, never wire big loads straight to a pin.</li>
</ul>

<h3>📚 Full references</h3>
<a class="link-card" href="https://sci.esa.int/web/cluster/-/38889-ariane-501-report-by-board-of-inquiry" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 inquiry board report (1996)</span><span class="lc-sub">The official record of why the first Ariane 5 flight failed; read it for the overflow in the reused guidance software.</span></span>
</a>
<a class="link-card" href="https://news.samsung.com/us/samsung-galaxy-note7-us-voluntary-recall-update-firmware-update-green-battery-icon/" target="_blank" rel="noopener">
  <span class="lc-ico">🔋</span>
  <span class="lc-body"><span class="lc-title">Samsung — Galaxy Note7 US voluntary recall update</span><span class="lc-sub">Samsung's own notice of the 2016 recall, with the CPSC recall date.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Official documentation: boards, available parts, how to run a project.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Analog circuit simulation in the browser, with visible voltage and current.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">Simulation of the Arduino UNO circuits from the IOT102 labs.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — official documentation</span><span class="lc-sub">Board specifications, maximum current per pin, pinout.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet</span><span class="lc-sub">The datasheet of the chip inside the UNO: memory, ADC, electrical limits.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📶</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Espressif's official documentation for the ESP32, used in Chapter 11.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn</span><span class="lc-sub">Easy-to-read guides on electronics, sensors and soldering.</span></span>
</a>
<p>More reading on the site: <a href="/courses/internet-of-things">IOT102 — Internet of Things</a> (the foundation of this course), <a href="/courses/programming-fundamentals">PRF192 — Introduction to C programming</a> (if C is still new), and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">lesson 0.8</a> before this one; the next lesson is <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1 — How a chip is made</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.9 · Bắt đầu tại đây (2/2)</span>
<h2>Chưa có phần cứng vẫn học được gần như cả khoá — trình duyệt là bàn thí nghiệm của bạn</h2>
<p class="lead">Bài trước (0.8) cho bạn bức tranh lớn của khoá. Bài này trả lời câu hỏi rất thực tế: "mình chưa có board, chưa có linh kiện — vậy học thế nào?". Bạn sẽ mở được Wokwi (trình mô phỏng — <em>simulator</em> — chạy Arduino UNO và ESP32 ngay trên trình duyệt), biết khi nào dùng Tinkercad (mạch bám lab IOT102) và Falstad (nhìn thấy điện áp, dòng điện), biết mô phỏng nói đúng và nói sai chỗ nào, biết mua kit gì khi bạn muốn (mua theo từng bậc, không mua một lần cho cả khoá), và nắm các quy tắc an toàn về điện lưới 220 V, pin LiPo, tĩnh điện — rồi có sẵn lộ trình học chương nào dùng công cụ nào.</p>

<p>Bạn <strong>không cần</strong> trả tiền hay đăng ký gì để bắt đầu: Wokwi chạy dự án mới ngay không cần đăng nhập (chỉ lưu và chia sẻ mới cần tài khoản), Falstad không cần tài khoản, còn Tinkercad Circuits cần tài khoản Autodesk miễn phí mà bạn đã dùng ở lab IOT102. Bài này không hướng dẫn tạo tài khoản; nếu chưa có, hãy tự đăng ký theo trang chính thức của họ.</p>

<h3>1. Ba bàn thí nghiệm ảo và một máy tính: mỗi nơi làm một việc</h3>
<p>Người mới hay hỏi "dùng cái nào?". Câu trả lời: <strong>mỗi công cụ trả lời một loại câu hỏi khác nhau</strong>, giống như trong nhà bếp bạn có dao, nồi và lò — không dùng nồi để thái. Hãy tưởng tượng một phòng thí nghiệm có bốn bàn:</p>
<table>
  <thead><tr><th>Bàn thí nghiệm</th><th>Câu hỏi nó trả lời</th><th>Dùng nhiều ở</th></tr></thead>
  <tbody>
    <tr><td><strong>Wokwi</strong></td><td>"Chương trình (firmware — phần mềm chạy trong chip) của mình có chạy đúng trên chip không? LED có nháy, nút có đếm, Serial có in không?"</td><td>Chương 5–12, 15–16: Arduino UNO, ESP32, Raspberry Pi Pico, một số board STM32</td></tr>
    <tr><td><strong>Tinkercad Circuits</strong></td><td>"Mạch + code mình làm ở lab IOT102 có chạy không?" — đúng bộ linh kiện giáo khoa của trường</td><td>Khi bám lab và đồ án IOT102</td></tr>
    <tr><td><strong>Falstad</strong></td><td>"Điện áp và dòng điện trong mạch này thật sự đang chảy thế nào?" — thấy được từng nhánh, từng thời điểm</td><td>Chương 1–4: Ohm, chia áp, tụ, diode, transistor</td></tr>
    <tr><td><strong>Máy tính của bạn</strong> (C hoặc Node.js)</td><td>"Công thức và quy tắc (logic) của mình đúng không?" — chạy hàng nghìn tình huống trong tích tắc</td><td>Mọi chương: demo đi kèm bài, và kiểm thử firmware (bài 6.6)</td></tr>
  </tbody>
</table>
<p>Nhớ lại ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Bài 2.3</a>: ở đó bạn đã biết Arduino IDE (viết và nạp), Tinkercad (mô phỏng) và Fritzing (vẽ) là ba công cụ ba việc. Khoá này thêm hai bàn mới (Wokwi, Falstad) và đi sâu hơn một bậc: <em>vì sao</em> mô phỏng đúng, <em>khi nào</em> nó sai, và làm sao biết.</p>

<p>Ảnh trên minh hoạ ý chính: bàn học của bạn lúc này chỉ cần một chiếc laptop; mạch, chip và đèn LED nằm trong trình duyệt. Kể cả khi ảnh không hiện, ý vẫn đủ: phòng thí nghiệm của bạn là cửa sổ trình duyệt cộng với terminal.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dự đoán</span><span class="lz-d">Trước khi chạy, viết một dòng: "mình nghĩ sẽ thấy…". Có dự đoán thì mới biết mình hiểu hay chỉ đang xem.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính trên giấy hoặc máy tính</span><span class="lz-d">Dùng công thức hoặc demo C/Node.js để có con số mong đợi (điện trở, thời gian, số lần nháy).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lắp trên mô phỏng</span><span class="lz-d">Wokwi, Tinkercad hoặc Falstad tuỳ câu hỏi ở bảng trên. Đổi một thông số mỗi lần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So sánh và ghi lại</span><span class="lz-d">Dự đoán khác kết quả? Chỗ khác đó chính là chỗ bạn học được nhiều nhất. Ghi vào nhật ký thí nghiệm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Phần cứng thật (nếu có)</span><span class="lz-d">Mượn kit ở thư viện hoặc kit của bạn: lặp lại đúng thí nghiệm, rồi xem mô phỏng nói sai chỗ nào.</span></div>
</div>

<h3>2. Wokwi: chạy Arduino UNO và ESP32 ngay trên trình duyệt</h3>
<p>Wokwi mô phỏng nguyên cả bo mạch: con chip, chân, LED, nút bấm, màn hình… Bạn dán chương trình vào, bấm một nút, và chip ảo chạy chương trình đó. Ba đường dẫn bạn cần nhớ (đều mở được không cần đăng nhập):</p>
<ul>
  <li>Arduino UNO: <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a></li>
  <li>ESP32: <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a></li>
  <li>Raspberry Pi Pico: <code>wokwi.com/projects/new/pi-pico</code> (dùng ở các bài sau nếu cần)</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở dự án mới</div><div class="lz-nsub">Bấm đường dẫn UNO ở trên. Wokwi mở sẵn một dự án mẫu với board và tệp <code>sketch.ino</code> (sketch = chương trình Arduino). Bạn có thể thay toàn bộ nội dung.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thêm linh kiện</div><div class="lz-nsub">Bấm nút "+" (dấu cộng) ở khung mạch, tìm LED, điện trở, nút nhấn… rồi kéo vào. Nối dây bằng cách kéo từ chân này sang chân kia.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dán mã, bấm Start</div><div class="lz-nsub">Dán sketch vào <code>sketch.ino</code>, bấm nút tam giác xanh (Start). Có lỗi cú pháp thì Wokwi báo ngay ở khung dưới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quan sát</div><div class="lz-nsub">LED nháy, Serial Monitor (cửa sổ chữ in ra từ <code>Serial.println</code>) hiện ở khung dưới. Dừng bằng nút Stop.</div></div></div>
</div>
<p><strong>Bên trong chip — Wokwi thật sự làm gì?</strong> Khi bấm Start, sketch của bạn được biên dịch thành <em>mã máy</em> (với UNO là tệp <code>.hex</code>, chính là thứ ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Bài 2.3</a> mô tả ở bước "avr-gcc biên dịch"). Sau đó một chương trình mô phỏng <em>con chip</em> đọc và thực hiện từng lệnh máy đó, kể cả việc ghi vào các thanh ghi (bảng công tắc điều khiển chân) mà bạn sẽ học ở Chương 5. Vì vậy mô phỏng này không phải "diễn hoạt hình": nó chạy cùng loại mã máy mà chip thật sẽ chạy. Nhưng có một thứ không có ở đó: đường nạp thật (cáp USB, bootloader, <code>avrdude</code>). Các lỗi như <code>not in sync</code> hay "cổng bị mờ" ở IOT102 chỉ xuất hiện với board thật.</p>
<div class="callout ok"><strong>Mẹo:</strong> mọi sketch Wokwi trong khoá đều viết sao cho <em>phần quy tắc</em> là một hàm thuần (không đụng chân). Nhờ vậy cùng hàm đó chạy được ở ba nơi: máy tính của bạn, Wokwi, và board thật. Bạn sẽ thấy ngay ở mục 2b.</div>

<h3>2b. Nhấp nháy không delay: cùng một hàm, chạy ở máy tính trước</h3>
<p>↪ Bạn đã học mẫu <code>millis()</code> ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 Bài 8.1</a>. Ở đây ta đi sâu hơn: <em>cách cập nhật mốc thời gian</em> quyết định LED có nháy đúng nhịp lâu dài hay không. Giải thích cú pháp dùng trong mã: <code>struct Blink {…}</code> gom hai biến thành một "hồ sơ"; <code>Blink *b</code> là <strong>con trỏ</strong> — địa chỉ của hồ sơ, để hàm sửa trực tiếp hồ sơ gốc; <code>b-&gt;last</code> là "trường <code>last</code> của hồ sơ mà <code>b</code> trỏ tới"; <code>uint32_t</code> là số nguyên không dấu đúng 32 bit (không âm, từ 0 tới 4.294.967.295), cùng kiểu mà <code>millis()</code> trả về.</p>
<pre><code class="language-c"><span class="tok-comment">// Hàm thuần: không gọi digitalWrite, nên chạy được ở bất kỳ đâu</span>
typedef struct { bool led; uint32_t last; } Blink;
#define INTERVAL_MS 500

<span class="tok-comment">// kiểu SAI: đặt mốc = now, mỗi lần trễ vài ms sẽ cộng dồn</span>
bool blink_update_drift(Blink *b, uint32_t now) {
  if ((uint32_t)(now - b-&gt;last) &gt;= INTERVAL_MS) { b-&gt;led = !b-&gt;led; b-&gt;last = now; return true; }
  return false;
}
<span class="tok-comment">// kiểu ĐÚNG: cộng đúng một chu kỳ, không tích luỹ trễ</span>
bool blink_update(Blink *b, uint32_t now) {
  if ((uint32_t)(now - b-&gt;last) &gt;= INTERVAL_MS) { b-&gt;led = !b-&gt;led; b-&gt;last += INTERVAL_MS; return true; }
  return false;
}</code></pre>
<p>Hãy tưởng tượng bạn hẹn mình "cứ 500 ms đổi LED một lần", nhưng vòng <code>loop()</code> chỉ quay mỗi 7 ms nên không thể đúng 500 mà chỉ đúng ở 504. Nếu lần sau bạn đếm 500 ms <em>từ lúc 504</em> (kiểu SAI), lần sau nữa lệch thêm. Nếu bạn đếm từ mốc lý tưởng 500 (kiểu ĐÚNG), sai số không tích luỹ. Chạy thử <code>04-blink-millis.c</code> (mô phỏng <code>loop()</code> quay mỗi 7 ms trong 60 giây):</p>
<div class="out">== Moc doi trang thai LED (loop() chay moi 7 ms, INTERVAL = 500 ms) ==
drift: lan 1 luc 504 ms
dung : lan 1 luc 504 ms
dung : lan 2 luc 1001 ms
drift: lan 2 luc 1008 ms
dung : lan 3 luc 1505 ms
drift: lan 3 luc 1512 ms
dung : lan 4 luc 2002 ms
drift: lan 4 luc 2016 ms
Sau 60 giay: kieu drift doi 119 lan (lan cuoi luc 59976 ms), kieu dung doi 120 lan (lan cuoi luc 60004 ms)
Ly tuong: 120 lan (moi 500 ms), kieu drift tre dan nen thieu lan cuoi
…</div>
<p>Đọc kết quả: kiểu SAI trễ thêm 4 ms mỗi lần — sau 60 giây thiếu một lần đổi. Kiểu ĐÚNG đổi đúng 120 lần. Ví dụ này chạy 60 giây; thiết bị thật chạy hàng tháng, nên sai số tích luỹ mới thành vấn đề.</p>
<p>Một lưu ý nữa về kiểu ĐÚNG (<code>b-&gt;last += INTERVAL_MS</code>): nó giả định <code>loop()</code> quay lại ít nhất một lần mỗi chu kỳ. Nếu có gì chặn <code>loop()</code> lâu hơn một chu kỳ (một lệnh <code>delay(2000)</code>, hay một lần đọc cảm biến chậm), <code>last</code> sẽ tụt xa sau <code>now</code>, điều kiện đúng ở mọi lần gọi và LED đổi trạng thái liên tục — mỗi vòng <code>loop()</code> một lần — để "bắt kịp" các nhịp đã lỡ, cho tới khi <code>last</code> đuổi kịp <code>now</code>. Khi không muốn cú đổi dồn dập đó, hãy đặt lại <code>last = now</code> sau một lần bị chặn lâu, hoặc chỉ cho bắt kịp tối đa một chu kỳ (ví dụ <code>if (now - b-&gt;last &gt;= 2 * INTERVAL_MS) b-&gt;last = now; else b-&gt;last += INTERVAL_MS;</code>). Tốt nhất là đừng chặn <code>loop()</code> ngay từ đầu.</p>
<p>Phần còn lại của output nói về một điều cực kỳ quan trọng với thiết bị chạy lâu:</p>
<div class="out">== millis() tran so sau 2^32 ms ==
2^32 ms = 49.71 ngay
Dung (now - last) voi so khong dau: van doi trang thai 3 lan khi now quay ve 0
Kieu dung: now - last = 100 (&lt; 500) -> chua doi
Kieu sai : now &gt;= last + 500 (last + 500 tran thanh 204) -> DOI NGAY (sai, qua som)</div>
<p><code>millis()</code> là số 32 bit nên sau khoảng 49,71 ngày nó "tràn" và quay về 0 (giống đồng hồ cơ số km: hết 999999 thì về 000000). Phép trừ <code>now - last</code> bằng số nguyên không dấu vẫn ra đúng khoảng cách kể cả khi tràn, còn phép so sánh <code>now &gt;= last + 500</code> thì sai: <code>last + 500</code> bị tràn thành số nhỏ (204), nên điều kiện đúng ngay lập tức. Một thiết bị chạy ổn một tháng rồi đột nhiên "nháy loạn" ngày thứ 50 là kiểu lỗi mà mô phỏng ngắn không bao giờ tìm ra — đây là lý do ta kiểm thử hàm thuần trên máy tính với cả các giá trị biên.</p>
<p>Giờ cùng hàm <code>blink_update</code> đó trong sketch Arduino. Mã này dán vào Wokwi UNO (mục 🔌 bên dưới nói cách nối dây):</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

struct Blink { bool led; uint32_t last; };
const uint8_t PIN_LED = 13;
const uint32_t INTERVAL_MS = 500;
Blink blinker = {false, 0};

<span class="tok-comment">// cùng logic với 04-blink-millis.c</span>
bool blink_update(Blink *b, uint32_t now) {
  if ((uint32_t)(now - b-&gt;last) &gt;= INTERVAL_MS) { b-&gt;led = !b-&gt;led; b-&gt;last += INTERVAL_MS; return true; }
  return false;
}

void setup() {
  pinMode(PIN_LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (blink_update(&amp;blinker, millis())) {
    digitalWrite(PIN_LED, blinker.led);
    Serial.println(millis());
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌 bên dưới; logic giống hệt <code>04-blink-millis.c</code> ở trên.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy đúng một phút trong mô phỏng" không có nghĩa là "chạy đúng một năm".</strong> Lỗi tích luỹ (trễ cộng dồn) và lỗi tràn số chỉ lộ ra sau rất lâu. Cách phòng: viết phần quy tắc thành hàm thuần, rồi kiểm thử trên máy tính với giá trị gần biên (như <code>now</code> sát 4.294.967.295). Bài 6.6 dạy kiểm thử firmware trên máy tính một cách bài bản.</p></div>

<h3>3. Tinkercad Circuits: khi nào dùng thay Wokwi</h3>
<p>Bạn đã dùng <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> cho lab IOT102 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Bài 2.3</a>). Giữ thói quen đó khi: (1) bài nộp của trường yêu cầu đúng Tinkercad; (2) bạn muốn dùng các linh kiện giáo khoa có sẵn trong thư viện của nó, kể cả dụng cụ đo ảo như đồng hồ vạn năng; (3) bạn muốn thầy cô mở link của bạn là thấy ngay. Tinkercad cần tài khoản Autodesk miễn phí, nên nếu bạn chỉ muốn thử nhanh một đoạn mã thì Wokwi tiện hơn vì không cần đăng nhập.</p>
<table>
  <thead><tr><th></th><th>Wokwi</th><th>Tinkercad Circuits</th><th>Falstad</th></tr></thead>
  <tbody>
    <tr><td><strong>Mô phỏng gì</strong></td><td>Chip + firmware (UNO, ESP32, Pico, một số STM32)</td><td>Mạch Arduino UNO + linh kiện giáo khoa</td><td>Mạch tương tự (analog): điện trở, tụ, diode, transistor, cổng logic</td></tr>
    <tr><td><strong>Thấy được</strong></td><td>LED, màn hình, Serial in ra</td><td>Mạch trên breadboard ảo, Serial</td><td>Điện áp (màu) và dòng điện (chấm chạy) trong từng dây, đồ thị theo thời gian</td></tr>
    <tr><td><strong>Tài khoản</strong></td><td>Dự án mới chạy không cần đăng nhập</td><td>Cần tài khoản Autodesk miễn phí</td><td>Không cần</td></tr>
    <tr><td><strong>Dùng khi</strong></td><td>Viết và thử firmware, ESP32</td><td>Bám lab và đồ án IOT102</td><td>Hiểu mạch trước khi lắp</td></tr>
  </tbody>
</table>
<p>Chương 4 (bài 4.3 — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">Mô phỏng trước khi lắp</a>) sẽ đi sâu việc chọn công cụ cho từng loại mạch; bài này chỉ cần bạn mở được cả ba và chạy được một thí nghiệm nhỏ ở mỗi nơi.</p>

<h3>4. Falstad: nhìn thấy điện áp và dòng điện</h3>
<p>Điện áp (<em>voltage</em>, đơn vị vôn V) là "độ chênh áp lực" đẩy điện đi, giống chênh lệch độ cao mực nước giữa hai bể; dòng điện (<em>current</em>, đơn vị ampe A, hoặc miliampe mA = một phần nghìn ampe) là lượng nước chảy qua ống mỗi giây; điện trở (<em>resistance</em>, đơn vị ôm Ω) là độ hẹp của ống. Chương 1 sẽ dạy kỹ. Nhưng "nghe nói" không bằng "thấy": <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> vẽ dòng điện bằng những chấm chạy dọc dây, và tô màu dây theo điện áp (xanh lục thường là điện áp dương, đỏ là âm, xám là gần bằng 0). Đưa chuột lên một linh kiện, giá trị điện áp/dòng điện hiện ở góc dưới bên phải khung mạch; chuột phải vào linh kiện chọn mục sửa (Edit…) để đổi giá trị như điện trở, tụ.</p>
<p>Thí nghiệm hay nhất để làm quen: <strong>nạp tụ qua điện trở</strong>. Tụ điện (<em>capacitor</em>) giống một bình chứa nước: nước chảy vào làm mực nước (điện áp trên tụ) dâng dần, càng đầy càng chảy chậm. Thời gian "đầy 63 %" gọi là <strong>hằng số thời gian</strong> τ (tau) và bằng R × C. Hãy tính trước bằng chương trình rồi so với Falstad. Với R = 1000 Ω, C = 0,001 F (tức 1 mF), nguồn 5 V (đây là <em>ví dụ với giả định</em> chọn cho τ tròn 1 giây):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-rc-falstad.mjs (rút gọn)</span>
const Vs = 5, R = 1000, C = 0.001;
const tau = R * C;                       <span class="tok-comment">// 1 giây</span>
for (const k of [0, 0.5, 1, 2, 3, 5]) {
  const t = k * tau;
  const vc = Vs * (1 - Math.exp(-t / tau));   <span class="tok-comment">// điện áp trên tụ</span>
  const i = ((Vs - vc) / R) * 1000;             <span class="tok-comment">// dòng (mA)</span>
  console.log(k, t, vc.toFixed(3), i.toFixed(3));
}</code></pre>
<div class="out">== Nạp tụ RC (ví dụ với giả định: Vs=5 V, R=1000 ohm, C=0.001 F) ==
Hằng số thời gian tau = R*C = 1 giây
t (theo tau) | t (giây) | Vc (V) | Vc/Vs (%) | dòng (mA)
         0.0 |     0.00 |  0.000 |       0.0 |     5.000
         0.5 |     0.50 |  1.967 |      39.3 |     3.033
         1.0 |     1.00 |  3.161 |      63.2 |     1.839
         2.0 |     2.00 |  4.323 |      86.5 |     0.677
         3.0 |     3.00 |  4.751 |      95.0 |     0.249
         5.0 |     5.00 |  4.966 |      99.3 |     0.034</div>
<p>Đọc output: lúc đầu (t = 0) tụ rỗng nên toàn bộ 5 V đặt lên điện trở, dòng cực đại 5 mA; sau 1 τ tụ đạt 3,161 V (63,2 % của 5 V) và dòng giảm còn 1,839 mA; sau 5 τ tụ gần như đầy và dòng gần bằng 0. Mô hình này sẽ quay lại ở bài 2.2 (tụ), 8.4 (lọc RC cho PWM) và ở lọc nhiễu nút bấm. Cũng trong cùng chương trình có phần chia áp — ví dụ 4,2 V qua hai điện trở 10 kΩ bằng nhau ra 2,100 V ở điểm giữa:</p>
<div class="out">== Cầu chia áp hai điện trở bằng nhau (để thử trên Falstad) ==
Vin=5 V, R1=10000 ohm, R2=10000 ohm -> Vout = Vin*R2/(R1+R2) = 2.500 V
Vin=4.2 V, R1=10000 ohm, R2=10000 ohm -> Vout = Vin*R2/(R1+R2) = 2.100 V
Vin=5 V, R1=10000 ohm, R2=20000 ohm -> Vout = Vin*R2/(R1+R2) = 3.333 V</div>
<div class="callout ok"><strong>Đọc "thời gian" trong Falstad:</strong> mô phỏng chạy theo trục thời gian của chính nó (thanh trượt tốc độ ở góc trên), không phải đồng hồ treo tường. Để đo τ, hãy đọc trục thời gian trên đồ thị (scope) chứ đừng bấm đồng hồ.</div>

<h3>5. Mô phỏng nói dối — một cách lịch sự</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">IOT102 Bài 2.3</a> đã cảnh báo: mô phỏng cho dây không điện trở, nguồn không sụt, cảm biến hoàn hảo, nút bấm không dội. Hãy làm rõ nó dùng được cho gì và không dùng được cho gì:</p>
<table>
  <thead><tr><th>Mô phỏng kiểm TỐT</th><th>Mô phỏng KHÔNG chứng minh được</th></tr></thead>
  <tbody>
    <tr><td>Logic: vòng lặp, máy trạng thái, điều kiện</td><td>Nhiễu điện, dây dài, tiếp xúc lỏng trên breadboard</td></tr>
    <tr><td>Cú pháp, lỗi biên dịch, in Serial</td><td>Sụt áp khi động cơ khởi động, nguồn yếu</td></tr>
    <tr><td>Công thức: điện trở, chia áp, hằng số RC</td><td>Nhiệt độ, linh kiện nóng, sai số thật của linh kiện</td></tr>
    <tr><td>Thứ tự sự kiện, độ trễ danh nghĩa</td><td>Nút bấm dội, cảm biến nhiễu, tĩnh điện, tuổi thọ</td></tr>
  </tbody>
</table>
<p>Nút bấm là ví dụ rõ nhất. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 Bài 4.4</a> đã dạy mẫu chống dội. Ở đây ta đo luôn khoảng cách giữa "mô phỏng lý tưởng" và "nút thật". Chương trình <code>03-debounce.c</code> tạo 5 lần bấm, một lần với nút lý tưởng, một lần với nút dội ở 6 mili giây đầu (và lúc nhả; <em>mô hình ví dụ</em> do bài giả định, nút thật dội khác nhau tuỳ loại). Hàm <code>debounce_update</code> là hàm thuần dùng mẫu "đã ổn định 20 ms mới tin":</p>
<pre><code class="language-c">typedef struct {
  bool stable;          <span class="tok-comment">// trạng thái đã tin cậy (true = đang bấm)</span>
  bool last_raw;        <span class="tok-comment">// lần đọc thô trước</span>
  uint32_t last_change; <span class="tok-comment">// lúc lần đọc thô đổi gần nhất</span>
  uint16_t presses;     <span class="tok-comment">// số lần bấm đã đếm</span>
} Debouncer;
#define STABLE_MS 20

void debounce_update(Debouncer *d, bool raw, uint32_t now_ms) {
  if (raw != d-&gt;last_raw) { d-&gt;last_raw = raw; d-&gt;last_change = now_ms; }
  if ((uint32_t)(now_ms - d-&gt;last_change) &gt;= STABLE_MS &amp;&amp; raw != d-&gt;stable) {
    d-&gt;stable = raw;
    if (d-&gt;stable) d-&gt;presses++;
  }
}</code></pre>
<div class="out">== Dem so lan bam nut (5 lan bam that) ==
nut ly tuong (mo phong)    | bam that: 5 | dem ngay tho:  5 | dem co debounce: 5
nut that, co doi (6 ms)    | bam that: 5 | dem ngay tho: 20 | dem co debounce: 5</div>
<p>Đọc kết quả: với nút lý tưởng, cách đếm ngây thơ cũng ra đúng 5 — nên một bài làm trong mô phỏng đạt điểm tuyệt đối. Với nút có dội, cùng cách đếm ngây thơ cho ra 20 (mỗi lần bấm bị đếm nhiều lần), còn hàm debounce vẫn ra đúng 5. Vì vậy, ở board thật, "mô phỏng chạy đúng" chưa phải là xong.</p>
<div class="callout warn"><strong>Chuyện thật — Ariane 5, 1996.</strong> Chuyến bay thử đầu tiên của tên lửa Ariane 5 (chuyến 501, ngày 4/6/1996) tự huỷ chỉ chừng nửa phút sau khi cất cánh. <a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">Hội đồng điều tra của ESA/CNES</a> kết luận nguyên nhân là lỗi tràn số khi đổi một số thực 64 bit sang số nguyên 16 bit trong phần mềm hệ dẫn đường quán tính — phần mềm này được dùng lại từ Ariane 4, nơi quỹ đạo bay khác nên giá trị không bao giờ lớn đến thế; và nó đã không được kiểm thử với quỹ đạo của Ariane 5. <strong>Bài học cho bạn:</strong> "chạy tốt trong điều kiện cũ" không chứng minh "chạy tốt trong điều kiện mới"; hãy kiểm với giá trị biên và điều kiện thật, chứ đừng chỉ thấy "đèn nháy là xong".</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi mô phỏng là bằng chứng về điện.</strong> Mạch chạy trơn tru trong Wokwi vẫn có thể cháy chân trên board thật nếu bạn quên điện trở, nối động cơ thẳng vào chân, hay cấp quá áp. Mô phỏng chỉ nói "logic đúng", không nói "an toàn". Luôn tính dòng và áp bằng tay (hoặc bằng demo như ở mục 6) <em>trước</em> khi cắm điện thật.</p></div>

<h3>6. Tính trước khi lắp: đo pin LiPo bằng cầu chia áp</h3>
<p>Một tình huống thật của dự án nhà thông minh hay robot: bạn muốn thiết bị tự báo "pin sắp hết". Pin LiPo (<em>lithium polymer</em> — pin lithium dạng túi dẻo) một cell có điện áp danh định khoảng 3,7 V và đầy ở 4,2 V. Chân ADC (<em>analog-to-digital converter</em> — bộ đổi tương tự sang số) của UNO đọc 0–5 V thành số 0–1023 (10 bit, theo datasheet ATmega328P) nên đọc được 4,2 V; nhưng ESP32 chạy ở 3,3 V và chân không được nhận điện áp cao hơn mức cấp của chip. Giải pháp chuẩn: <strong>cầu chia áp</strong> (hai điện trở nối tiếp, lấy điện áp ở điểm giữa), mà bạn đã thử ở mục 4. Đây là hàm thuần quy đổi số ADC về điện áp pin (<code>02-chia-ap-lipo.c</code>, ví dụ với giả định: tham chiếu 5,0 V, ADC 10 bit, hai điện trở 10 kΩ):</p>
<pre><code class="language-c">#define VREF 5.0
#define R1 10000.0
#define R2 10000.0

static double battery_volts(uint16_t adc) {
  double v_pin = (double)adc * VREF / 1024.0;   <span class="tok-comment">// điện áp tại chân ADC</span>
  return v_pin * (R1 + R2) / R2;                 <span class="tok-comment">// nhân lại tỉ lệ chia áp</span>
}</code></pre>
<div class="out">== Chia ap 10k/10k doc pin 1 cell (VREF 5.0 V, ADC 10 bit) ==
V pin | V tai chan ADC | ADC | V suy nguoc | trang thai
4.20  | 2.100          | 430 | 4.199       | day
3.90  | 1.950          | 399 | 3.896       | binh thuong
3.70  | 1.850          | 378 | 3.691       | binh thuong
3.50  | 1.750          | 358 | 3.496       | sap het
3.20  | 1.600          | 327 | 3.193       | NGAT NGAY
3.00  | 1.500          | 307 | 2.998       | NGAT NGAY
Buoc luong tu hoa: 1 buoc ADC = 4.88 mV tai chan = 9.77 mV o pin

== Kiem tra chan co chiu duoc khong (khong duoc vuot dien ap cap cua chip) ==
UNO (Vcc 5.0 V): noi thang 4.2 V -> chap nhan duoc; qua chia ap (2.10 V) -> an toan
ESP32 (Vcc 3.3 V): noi thang 4.2 V -> VUOT Vcc, co the hong chan; qua chia ap (2.10 V) -> an toan
Cau chia ap rut dong 0.210 mA tu pin day -> 5.04 mAh moi ngay neu doc lien tuc 24 gio</div>
<p>Đọc output: pin đầy 4,2 V ra 2,100 V ở chân và số ADC 430; quy ngược lại được 4,199 V (sai khác nhỏ vì ADC chỉ có các bậc 4,88 mV, nhân đôi ở pin thành 9,77 mV — đó là <em>lượng tử hoá</em>, bài 8.1 dạy kỹ). Các ngưỡng "đầy / bình thường / sắp hết / ngắt ngay" ở đây là <strong>ngưỡng ví dụ do bài tự đặt, không phải thông số của pin nào</strong>; khi dùng pin thật, hãy đọc datasheet của chính cell đó. Dòng cuối là bài học "nếu… thì sao": cầu chia áp 20 kΩ rút 0,210 mA liên tục, cộng dồn 5,04 mAh mỗi ngày — với pin nhỏ chạy lâu, mức rút "nhỏ xíu" này không nhỏ, nên thiết bị chạy pin thường đóng ngắt cầu chia áp bằng một chân khi không đo (bài 7.5).</p>
<div class="callout ok"><strong>Thử ngay trên Falstad:</strong> vẽ nguồn 4,2 V nối hai điện trở 10 kΩ nối tiếp xuống mass, đưa chuột vào điểm giữa — bạn phải thấy 2,100 V. Đổi nguồn thành 3,0 V, thấy 1,500 V. Chính là hàng đầu và hàng cuối của bảng ở trên.</div>

<h3>7. Mua kit gì, khi nào — theo bậc, không mua một lần cho cả khoá</h3>
<p>Quy tắc vàng: <strong>chưa cần mua gì ở bậc đầu, và mua tới đâu học tới đó</strong>. Mua một bộ kit khổng lồ "hàng trăm món" cho cả khoá thường tốn tiền mà nhiều món không bao giờ dùng. Mình cố ý <strong>không ghi giá</strong> ở đây: giá thay đổi theo thời điểm và nơi bán, nên con số ghi hôm nay sẽ sai vài tháng sau. Hãy so sánh giá ở vài cửa hàng linh kiện uy tín trước khi chọn. Bốn bậc dưới đây theo mức tiền bỏ ra, không tính bằng số tiền cụ thể:</p>
<table>
  <thead><tr><th>Bậc</th><th>Có gì</th><th>Làm được thêm trên phần cứng</th></tr></thead>
  <tbody>
    <tr><td><strong>0 — Không tốn tiền</strong></td><td>Trình duyệt + máy tính có Node.js 22 trở lên hoặc trình biên dịch C</td><td>Cả khoá chạy được bằng mô phỏng và demo trên máy tính</td></tr>
    <tr><td><strong>1 — Mượn kit thư viện</strong></td><td>Bộ KIT Arduino UNO mượn ở thư viện theo môn IOT102 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">IOT102 Bài 3.2</a>)</td><td>Phần UNO: Chương 4–7 trên mạch thật</td></tr>
    <tr><td><strong>2 — Khoản nhỏ</strong></td><td>Một board ESP32 + cáp USB truyền dữ liệu + đồng hồ vạn năng + vài linh kiện lẻ</td><td>Chương 1–3, 8–9, 11, 13–15 trên thật</td></tr>
    <tr><td><strong>3 — Khoản vừa</strong>, khi làm dự án lớn</td><td>Board STM32 Nucleo (có sẵn mạch nạp ST-LINK), logic analyzer, khung xe + động cơ + mạch cầu H</td><td>Chương 10, 12, 16 trên thật</td></tr>
  </tbody>
</table>
<p>Bảng "bậc kit ⇒ chương nào làm được trên thật" ở trên không chép tay: nó ra từ chương trình <code>05-kit-bao-phu.mjs</code> chạy thật, với bảng "chương cần gì" do bài tự đặt để bạn lập kế hoạch mua (<em>mô hình ví dụ</em>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 05-kit-bao-phu.mjs (lõi): chương làm được trên phần cứng = mọi món chương cần đều có trong bậc kit</span>
const duoc = chuong.filter(([, , can]) =&gt; can.length &gt; 0 &amp;&amp; can.every((x) =&gt; co.includes(x)));</code></pre>
<div class="out">== Chuong nao lam duoc tren phan cung that theo tung bac kit (mo hinh vi du) ==
Bac 0: chi trinh duyet + may tinh
  phan cung: 0 chuong []
  chi mo phong/may tinh them: 16 chuong [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]
Bac 1: muon kit Arduino UNO o thu vien
  phan cung: 4 chuong [4,5,6,7]
  chi mo phong/may tinh them: 12 chuong [1,2,3,8,9,10,11,12,13,14,15,16]
Bac 2: + 1 board ESP32 + dong ho van nang + linh kien le
  phan cung: 13 chuong [1,2,3,4,5,6,7,8,9,11,13,14,15]
  chi mo phong/may tinh them: 3 chuong [10,12,16]
Bac 3: + board STM32 Nucleo + logic analyzer + khung xe
  phan cung: 16 chuong [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]
  chi mo phong/may tinh them: 0 chuong []
Luu y: o MOI bac, ca 17 chuong van hoc duoc bang Wokwi, Tinkercad, Falstad va chuong trinh chay tren may tinh.</div>
<p>Danh sách món, mỗi món dùng ở đâu (để khi cần bạn biết mua gì, chưa cần thì khỏi mua):</p>
<table>
  <thead><tr><th>Món</th><th>Để làm gì</th><th>Dùng từ bài</th></tr></thead>
  <tbody>
    <tr><td>Arduino UNO (hoặc mượn kit trường), cáp USB <strong>có truyền dữ liệu</strong></td><td>Chạy sketch trên chip thật. Cáp chỉ sạc làm cổng không hiện (↪ IOT102 2.3)</td><td>Chương 5–7</td></tr>
    <tr><td>Breadboard (bảng cắm mạch không cần hàn), dây jumper (dây cắm)</td><td>Lắp mạch thử</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">4.2</a></td></tr>
    <tr><td>LED, điện trở (các giá trị thông dụng), nút nhấn, biến trở</td><td>Mạch đầu tiên, vào/ra số và tương tự</td><td>Chương 2, 5–8</td></tr>
    <tr><td>Đồng hồ vạn năng (multimeter)</td><td>Đo áp, thông mạch, kiểm dây</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a></td></tr>
    <tr><td>ESP32 DevKit (làm việc ở mức logic 3,3 V)</td><td>Wi-Fi, Bluetooth, FreeRTOS, IoT</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a></td></tr>
    <tr><td>Cảm biến (DHT22, BME280, MPU-6050, siêu âm), OLED I2C</td><td>Đo môi trường, chuyển động, khoảng cách, hiển thị</td><td>Chương 9</td></tr>
    <tr><td>MOSFET kênh N mức logic, diode, mạch cầu H, relay module cách ly</td><td>Đóng ngắt tải lớn an toàn</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">9.6</a></td></tr>
    <tr><td>Board STM32 Nucleo</td><td>ARM Cortex-M, HAL, SWD, DMA</td><td>Chương 12</td></tr>
    <tr><td>Logic analyzer</td><td>Nhìn tín hiệu UART/I2C/SPI</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a></td></tr>
    <tr><td>Hộp pin AA; pin LiPo + mạch sạc bảo vệ (chỉ khi đã đọc mục 8)</td><td>Cấp nguồn di động</td><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a></td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Ba điều cần kiểm khi mua:</strong> (1) Cáp USB phải có dây dữ liệu. (2) Board nhái thường dùng chip cầu nối USB kiểu CH340 và cần cài driver (↪ IOT102 2.3). (3) Đọc xem board chạy 3,3 V hay 5 V — nối nhầm mức logic là cách nhanh nhất làm hỏng chân (bài 4.4). Mỏ hàn (bài 4.2) chỉ mua khi có người hướng dẫn đứng cạnh: đầu mỏ rất nóng và khói hàn cần thông gió.</div>

<h3>8. An toàn điện: 220 V, pin LiPo, tĩnh điện và tải lớn</h3>
<p>Phần lớn thí nghiệm trong khoá chỉ dùng 3,3 V hoặc 5 V, nhưng bốn thứ dưới đây là những chỗ người mới hay bị thương hoặc hỏng đồ. Đọc kỹ một lần, rồi quay lại khi cần:</p>
<table>
  <thead><tr><th>Nguy cơ</th><th>Vì sao nguy hiểm</th><th>Quy tắc</th></tr></thead>
  <tbody>
    <tr><td><strong>Điện lưới 220 V</strong></td><td>Điện xoay chiều 220 V ở ổ cắm nhà có thể gây chết người, và gây cháy nếu dây quá tải hoặc chập</td><td>Không tự đụng khi chưa có người có chuyên môn hướng dẫn. Chỉ mô phỏng, hoặc dùng tải điện áp thấp thay thế</td></tr>
    <tr><td><strong>Pin LiPo</strong></td><td>Chập mạch cho dòng rất lớn và nóng; sạc quá áp, xả quá sâu, dập vỡ có thể cháy</td><td>Dùng mạch sạc đúng loại 1 cell; không sạc khi đi vắng; không đâm thủng; phồng, nóng, có mùi lạ thì ngừng dùng</td></tr>
    <tr><td><strong>Tĩnh điện (ESD)</strong></td><td>Điện tích tích trên người xả vào chân chip có thể làm hỏng lớp cách điện cực mỏng của transistor (↪ bài 3.4)</td><td>Chạm vật kim loại nối đất trước khi cầm board; cầm ở mép; cất trong túi chống tĩnh điện</td></tr>
    <tr><td><strong>Tải lớn nối thẳng chân</strong></td><td>Động cơ, relay, dải LED rút dòng hơn chân chịu được; cuộn dây sinh xung ngược khi ngắt (↪ bài 2.3)</td><td>Luôn qua transistor/MOSFET hoặc module driver, kèm diode dập xung, nguồn riêng nối mass chung</td></tr>
  </tbody>
</table>

<div class="callout danger"><strong>Điện lưới 220 V.</strong> Ở Việt Nam, điện ở ổ cắm là điện xoay chiều 220 V, 50 Hz. Khoá này không yêu cầu bạn đụng vào nó ở bất kỳ bước nào. Khi dự án nhà thông minh (bài 15.5) cần "bật đèn/quạt", hãy mô phỏng, hoặc dùng tải điện áp thấp (đèn LED 5 V, quạt nhỏ 5 V). Nếu sau này có người có chuyên môn hướng dẫn bạn dùng module relay cách ly với tải 220 V, hãy làm đúng hướng dẫn của người đó — không tự suy luận.</div>

<p>Ảnh minh hoạ cách nhận biết một cell LiPo dạng túi: túi phẳng, hai dây đỏ đen là bình thường; túi phồng căng lên là dấu hiệu phải ngừng dùng ngay. Không có ảnh vẫn hiểu được: túi phồng = nguy hiểm, không sạc, không dùng.</p>

<p><strong>Pin LiPo — chuyện thật.</strong> Năm 2016 Samsung <a href="https://news.samsung.com/us/samsung-galaxy-note7-us-voluntary-recall-update-firmware-update-green-battery-icon/" target="_blank" rel="noopener">thu hồi điện thoại Galaxy Note 7</a> sau các vụ pin bốc cháy (ở Mỹ, cùng cơ quan CPSC, ngày 15/9/2016), rồi ngừng sản xuất dòng máy này; điều tra sau đó quy nguyên nhân về lỗi ở pin lithium. Đó là sản phẩm của một hãng lớn, có đội kiểm thử riêng — nghĩa là pin lithium không phải thứ để "thử cho biết". Với bạn: một cell LiPo đầy ở 4,2 V (không sạc quá); danh định 3,7 V; không xả xuống quá thấp (ngưỡng cụ thể ghi trong datasheet của cell). Đừng bao giờ nối thẳng LiPo vào chân 3,3 V của ESP32 hay vào chân 5 V của UNO mà không qua mạch ổn áp đúng loại — hãy chờ bài 1.4 (nguồn điện) và bài 7.5 (tiết kiệm điện) trước khi dùng LiPo cho dự án thật. Cho tới lúc đó, pin AA/AAA hoặc nguồn USB là đủ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chỉ 5 V thôi nên không sao".</strong> 5 V không giật người, nhưng pin và nguồn USB có thể cấp dòng lớn: một sợi dây chạm nhầm giữa dương và âm của pin LiPo sẽ nóng lên và có thể cháy. Quy tắc: kiểm thông mạch bằng đồng hồ vạn năng (không có "bíp" giữa dương và mass trước khi cấp điện), và dùng cầu chì hoặc PTC (cầu chì tự phục hồi) nối tiếp, hoặc cell/mạch có bảo vệ (BMS/mạch bảo vệ), khi dùng nguồn mạnh. (Điện trở thường không phải là bảo vệ: nó không ngăn được LiPo bị chập, còn điện trở đủ lớn để hạn dòng thì làm tụt điện áp trên tải.)</p></div>
<p><strong>Tĩnh điện — vì sao hại mà không thấy.</strong> Đi trên thảm, cởi áo len, hay ngồi ghế nhựa có thể làm người tích điện tới mức rất cao so với 3,3–5 V chân chip chịu được; bạn không cảm thấy gì vì dòng xả cực ngắn. Chân MOSFET có lớp cách điện cổng rất mỏng (bài 3.4), một lần xả mạnh có thể xuyên thủng. Điều nguy hiểm nhất là "hỏng tiềm ẩn": chip vẫn chạy, nhưng yếu dần rồi chết sau vài tuần — bạn đổ lỗi cho code. Nếu sau này mua dây đeo cổ tay chống tĩnh điện, loại tốt có điện trở bên trong để an toàn cho người.</p>
<p><strong>"Nếu… thì sao" — tải lớn nối thẳng chân.</strong> Datasheet/trang tài liệu của Arduino UNO R3 ghi mức khuyến nghị 20 mA mỗi chân I/O (datasheet chip ATmega328P ghi giới hạn tuyệt đối tối đa cao hơn, nhưng đó là ngưỡng "hỏng", không phải ngưỡng thiết kế). Một cuộn relay hoặc động cơ nhỏ có thể rút nhiều hơn mức đó. Nếu nối thẳng: chân nóng, điện áp sụt, hoặc chip hỏng một chân — kiểu "lỗi chân 13 chết" mà nhiều sinh viên gặp ở đồ án. Bài 7.1 (GPIO về mặt điện) và 9.4 sẽ tính cụ thể.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đối chiếu sơ đồ</span><span class="lz-d">Kiểm dây từng cái với sơ đồ, chú ý chiều của LED, tụ hoá, diode.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đo thông mạch</span><span class="lz-d">Chưa cấp nguồn: dùng đồng hồ kiểm không có thông mạch giữa dương và mass.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tính dòng</span><span class="lz-d">Mỗi chân và mỗi nhánh có điện trở hạn dòng, dòng nằm trong mức chân chịu được.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Cấp nguồn từ từ</span><span class="lz-d">Cắm USB, quan sát: có nóng, có mùi, có LED sáng bất thường không? Có thì rút ngay.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Đo lại bằng vạn năng</span><span class="lz-d">Các điểm nguồn 5 V/3,3 V đúng giá trị thì mới nạp mã phức tạp.</span></div>
</div>

<h3>9. Lộ trình học: dùng công cụ nào ở chương nào</h3>
<p>Dưới đây là bản đồ "chương nào nhìn bằng gì, kiểm bằng gì" — bạn quay lại bảng này mỗi khi bắt đầu chương mới:</p>
<table>
  <thead><tr><th>Chương</th><th>Bàn thí nghiệm chính</th><th>Làm trên máy tính</th></tr></thead>
  <tbody>
    <tr><td>0 — Cát tới LED nháy</td><td>Wokwi UNO (bài này và 0.8)</td><td>Demo wafer, mô hình sản xuất</td></tr>
    <tr><td>1–3 — Điện, linh kiện, bán dẫn</td><td>Falstad (nhìn dòng và áp), Tinkercad</td><td>Tính Ohm, chia áp, RC</td></tr>
    <tr><td>4 — Đọc và lắp mạch</td><td>Falstad, Tinkercad, Wokwi (bài 4.3)</td><td>Kiểm tra mức logic</td></tr>
    <tr><td>5–7 — Bên trong chip, C nhúng, timer/ngắt</td><td>Wokwi UNO</td><td>Hàm thuần, "thanh ghi giả", kiểm thử (bài 6.6)</td></tr>
    <tr><td>8–9 — Tương tự, cảm biến, động cơ</td><td>Wokwi, Tinkercad; Falstad cho lọc RC</td><td>ADC, lọc số, PID</td></tr>
    <tr><td>10 — Bus truyền thông</td><td>Wokwi; có logic analyzer thì nhìn thật</td><td>Đóng khung bit UART/I2C</td></tr>
    <tr><td>11 — ESP32, không dây</td><td>Wokwi ESP32 (Wi-Fi/MQTT làm được; Bluetooth/BLE không — cần board thật)</td><td>Node.js thử giao thức</td></tr>
    <tr><td>12 — STM32</td><td>Một số board STM32 chạy trên Wokwi; SWD, DMA cần board thật để làm trọn</td><td>Tính cây xung nhịp</td></tr>
    <tr><td>13 — IoT cloud</td><td>Wokwi ESP32 gửi dữ liệu</td><td>Node.js: broker MQTT, PostgreSQL (bạn đã quen nền backend)</td></tr>
    <tr><td>14 — Bảo mật, tin cậy</td><td>Wokwi + phân tích</td><td>Thử mã hoá, ký số</td></tr>
    <tr><td>15–16 — Thang dự án</td><td>Wokwi; phần cứng nếu có</td><td>Mô phỏng PID, máy trạng thái</td></tr>
  </tbody>
</table>
<p>Một nhịp học bền (không ép số giờ): mỗi bài, <strong>đọc → chạy demo trên máy → lắp thử trên mô phỏng → làm bài 🧪 → viết 3 dòng vào nhật ký</strong> (mình dự đoán gì, thấy gì, khác ở đâu). Nhật ký là thứ thật sự nhớ lâu, đồng thời là tài liệu bạn đem đi phỏng vấn ("em có làm dự án này, lỗi này, đã sửa thế nào"). Bạn sắp OJT ở FPT Software (12/2026) với chuyên ngành Node.js — khi đó, giữ nhịp nhẹ (một bài ngắn mỗi lần, ưu tiên chương 13 IoT cloud nối thẳng vào kỹ năng backend) thay vì bỏ hẳn, dừng rồi quay lại sẽ mất đà.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p><strong>Thử A — LED nhấp nháy bằng <code>blink_update</code> (Wokwi UNO).</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a> (không cần đăng nhập). Bấm "+" thêm 1 LED và 1 điện trở 330 Ω, nối theo bảng:</p>
<table>
  <thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân/điểm nối</th></tr></thead>
  <tbody>
    <tr><td>UNO · chân 13</td><td>⇒</td><td>Điện trở 330 Ω · một đầu</td></tr>
    <tr><td>Điện trở 330 Ω · đầu còn lại</td><td>⇒</td><td>LED · chân A (anode, cực dương)</td></tr>
    <tr><td>LED · chân C (cathode, cực âm)</td><td>⇒</td><td>UNO · GND</td></tr>
  </tbody>
</table>
<p>Xoá nội dung <code>sketch.ino</code>, dán sketch ở mục 2b, bấm Start. <strong>Bạn sẽ thấy:</strong> LED nháy, cứ nửa giây đổi một lần (sáng 0,5 giây, tắt 0,5 giây); LED nhỏ có chữ L ngay trên board cũng nháy theo vì chân 13 nối với nó. Khung Serial Monitor in các số tăng xấp xỉ 500 mỗi dòng (có thể lệch vài ms). Dòng điện qua LED trong mạch này khoảng 9 mA nếu LED đỏ thả áp khoảng 2 V (tính ở 0.8 và 2.4); đừng bỏ điện trở: LED không điện trở rút dòng vượt khả năng của chân.</p>
<p><strong>Thử B — nút bấm đếm không dội (Wokwi UNO).</strong> Thêm 1 nút nhấn, nối một chân phía trên vào D2 và chân phía dưới (đối diện) vào GND. Dán sketch sau rồi Start:</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;

struct Debouncer { bool stable; bool last_raw; uint32_t last_change; uint16_t presses; };
const uint8_t PIN_BUTTON = 2;
const uint32_t STABLE_MS = 20;
Debouncer btn = {false, false, 0, 0};
uint16_t shown = 0;

<span class="tok-comment">// cùng logic với 03-debounce.c</span>
void debounce_update(Debouncer *d, bool raw, uint32_t now_ms) {
  if (raw != d-&gt;last_raw) { d-&gt;last_raw = raw; d-&gt;last_change = now_ms; }
  if ((uint32_t)(now_ms - d-&gt;last_change) &gt;= STABLE_MS &amp;&amp; raw != d-&gt;stable) {
    d-&gt;stable = raw;
    if (d-&gt;stable) d-&gt;presses++;
  }
}

void setup() {
  pinMode(PIN_BUTTON, INPUT_PULLUP);   <span class="tok-comment">// điện trở kéo lên bên trong: không bấm = HIGH</span>
  Serial.begin(9600);
}

void loop() {
  debounce_update(&amp;btn, digitalRead(PIN_BUTTON) == LOW, millis());
  if (btn.presses != shown) {
    shown = btn.presses;
    Serial.print("So lan bam: ");
    Serial.println(shown);
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật; logic giống <code>03-debounce.c</code>.) <strong>Bạn sẽ thấy:</strong> mỗi lần bấm nút trên Wokwi, Serial in "So lan bam" tăng đúng 1. Nút ảo thường được mô phỏng lý tưởng nên bạn thường <em>không</em> thấy sự khác biệt so với đếm ngây thơ — chính điều đó là bài học của mục 5. Muốn thấy khác biệt thật, bạn cần nút thật (ở bậc 1 trở lên).</p>
<p><strong>Thử C — ESP32 chạy cùng hàm.</strong> Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a>, thêm LED + điện trở 330 Ω, nối điện trở với chân GPIO4 (trên hình board ghi D4 hoặc 4 tuỳ phiên bản board), đầu kia của LED về GND. Dùng lại sketch ở mục 2b, đổi <code>PIN_LED</code> thành <code>4</code> và <code>Serial.begin(115200)</code>. <strong>Bạn sẽ thấy:</strong> LED nháy với nhịp như ở UNO. Cùng một hàm <code>blink_update</code> chạy trên hai chip khác hẳn nhau (8 bit AVR và 32 bit Xtensa) — đó là lợi ích của việc tách "quy tắc" khỏi "chân".</p>
<div class="callout warn"><strong>ESP32 trên Wokwi làm được và không làm được gì về không dây:</strong> Wi-Fi chạy được, qua một mạng ảo tên <code>Wokwi-GUEST</code> có ra internet (nên bài tập Wi-Fi và MQTT ở chương 11 và 13 làm được ngay trên trình duyệt — xem <a href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">hướng dẫn Wi-Fi ESP32 của Wokwi</a>). Bluetooth và BLE <em>không</em> được mô phỏng: bảng tính năng ESP32 của chính Wokwi ghi Bluetooth là chưa hỗ trợ. Hành vi sóng vô tuyến thật (cường độ tín hiệu/RSSI, nhiễu, tầm phủ) cũng không được mô hình hoá. Muốn làm những thứ đó bạn cần board thật.</div>
<p><strong>Thử D — Falstad: nạp tụ và chia áp.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Vẽ nguồn điện áp 5 V, nối tiếp với điện trở 1000 Ω và tụ điện, đầu kia về mass (menu có thể hơi khác theo phiên bản; nếu khó vẽ, mở một mạch mẫu có điện trở và tụ trong menu Circuits rồi sửa giá trị). Chuột phải vào điện trở chọn Edit, đặt 1000 (ôm); vào tụ, đặt 0.001 (đơn vị Farad); vào nguồn đặt 5 (vôn). Chuột phải vào tụ và chọn xem trên Scope. <strong>Bạn sẽ thấy:</strong> đồ thị điện áp tụ dâng từ 0 tới gần 5 V, chấm chạy chậm dần; đối chiếu với bảng ở mục 4: đạt khoảng 63 % (3,16 V) ở 1 τ. Sau đó thử chia áp: 4,2 V qua hai điện trở 10 kΩ, thấy 2,100 V ở điểm giữa.</p>
<p><strong>Thử E — Tinkercad (nếu muốn bám lab trường).</strong> Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>, tạo mạch mới, kéo UNO, LED và điện trở 330 Ω, nối y hệt bảng ở Thử A, chuyển khung Code sang chế độ văn bản và dán sketch. <strong>Bạn sẽ thấy:</strong> LED nháy nửa giây một lần như ở Wokwi.</p>
<div class="callout warn"><strong>An toàn:</strong> mọi thứ trong mục 🔌 chỉ dùng điện áp thấp hoặc mô phỏng. Không có bước nào đụng tới điện lưới 220 V, pin LiPo hay hàn.</div>

<h3>▶ Chạy thử từng bước</h3>
<p>Cần Node.js 22 trở lên và trình biên dịch C (Mac: <code>xcode-select --install</code>; Windows: WSL hoặc MSYS2). Các tệp đầy đủ nằm trong thư mục <code>chay/emb-0-9-bat-dau-khi-khong-co/</code> của khoá (đoạn mã trong bài là phần cốt lõi; bạn cũng có thể gõ lại thành tệp đúng tên trong một thư mục rỗng). Rồi chạy:</p>
<pre><code class="language-bash"># 1) Nạp tụ RC và chia áp (mục 4)
node 01-rc-falstad.mjs

# 2) Đo pin qua cầu chia áp (mục 6)
cc -std=c11 -Wall -O2 -o 02-chia-ap-lipo 02-chia-ap-lipo.c -lm
./02-chia-ap-lipo

# 3) Dội nút bấm và debounce (mục 5)
cc -std=c11 -Wall -O2 -o 03-debounce 03-debounce.c -lm
./03-debounce

# 4) Nhấp nháy không delay và tràn millis() (mục 2b)
cc -std=c11 -Wall -O2 -o 04-blink-millis 04-blink-millis.c -lm
./04-blink-millis

# 5) Bậc kit và chương học (mục 7)
node 05-kit-bao-phu.mjs</code></pre>
<p>Đạt khi: mỗi chương trình in đúng các dòng như phần output trong bài. Nếu <code>node</code> hoặc <code>cc</code> báo "command not found", cài như ở trên rồi mở lại terminal.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty nhúng, "không có board" là chuyện hằng ngày: bo mạch về muộn, chỉ có vài bộ cho cả nhóm, hoặc thiết bị nằm ở nhà máy xa. Vì vậy người ta kiểm thử theo tầng, rẻ và nhanh ở dưới, đắt và thật ở trên:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thử trên laptop</span><span class="lz-v">Hàm thuần chạy trên máy phát triển, hàng nghìn ca trong vài giây, có cả giá trị biên như tràn <code>millis()</code> (bài 6.6).</span></div>
  <div class="lz-layer"><span class="lz-k">Giả lập chip</span><span class="lz-v">Chạy chính firmware trong trình giả lập (<em>emulator</em>) như QEMU hoặc Renode, hoặc trình mô phỏng như Wokwi; tự động hoá trong CI (<em>continuous integration</em> — máy tự chạy kiểm thử mỗi lần đẩy mã).</span></div>
  <div class="lz-layer"><span class="lz-k">Phần cứng trong vòng điều khiển</span><span class="lz-v">HIL (<em>hardware-in-the-loop</em>): board thật nối với bộ giả lập môi trường (xe, động cơ, cảm biến giả); SIL (<em>software-in-the-loop</em>) là bản thuần phần mềm của nó. Phổ biến ở ô tô.</span></div>
  <div class="lz-layer"><span class="lz-k">Bring-up và thử trường kỳ</span><span class="lz-v">Bo thật về: cấp nguồn có giới hạn dòng, đo áp, rồi mới nạp firmware; sau đó chạy nhiều ngày, nhiều điều kiện nhiệt độ và nguồn.</span></div>
</div>
<p>Trước khi đặt làm mạch thật, sơ đồ luôn được người khác soát (design review) vì sửa sau khi sản xuất rất đắt. Mọi thông số như dòng tối đa mỗi chân đều lấy từ datasheet chứ không đoán. Với đồ án nhóm ở lab IOT102, thu gọn nó lại: một người soát sơ đồ của người kia trước khi cắm điện, kiểm thông mạch, thử từng khối rồi mới ghép.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Mô phỏng có thay được phần cứng thật không?"</strong> Không. Mô phỏng kiểm logic, cú pháp, công thức và thứ tự sự kiện; nó không chứng minh được nhiễu, sụt áp, nhiệt, dội nút, tĩnh điện, tuổi thọ. Trả lời tốt thêm một ví dụ: nút bấm đếm đúng trong mô phỏng nhưng đếm nhiều lần ở nút thật nếu thiếu debounce.</li>
  <li><strong>"Khi chưa có board, em kiểm thử firmware thế nào?"</strong> Tách phần quy tắc thành hàm thuần không đụng chân, chạy thử trên máy với cả giá trị biên; sau đó chạy firmware trong trình giả lập (QEMU, Renode, Wokwi) và cuối cùng thử trên board thật.</li>
  <li><strong>"Vì sao không nối motor hoặc relay thẳng vào chân GPIO?"</strong> Chân chỉ chịu dòng nhỏ (UNO khuyến nghị 20 mA), motor và relay rút nhiều hơn và cuộn dây sinh xung điện áp ngược khi ngắt. Phải qua transistor/MOSFET hoặc module driver, kèm diode dập xung, và nguồn riêng nối mass chung.</li>
  <li><strong>"<code>millis()</code> tràn sau bao lâu và xử lý thế nào?"</strong> Số 32 bit tràn sau khoảng 49,7 ngày; cách đúng là so sánh bằng phép trừ số nguyên không dấu <code>now - last &gt;= interval</code>, không dùng <code>now &gt;= last + interval</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy <code>node 05-kit-bao-phu.mjs</code>. Chọn bậc kit bạn đang có (có thể là bậc 0 hoặc 1), ghi lại chương nào làm được trên phần cứng và chương nào chỉ mô phỏng.</li>
  <li>Chạy <code>04-blink-millis.c</code>, rồi sửa hằng số vòng lặp từ 7 ms thành 11 ms (đổi <code>now += 7</code> thành <code>now += 11</code> trong <code>main</code>). Dự đoán trước: kiểu "drift" sẽ trễ nhiều hơn hay ít hơn? Chạy lại để kiểm tra.</li>
  <li>Mở Wokwi UNO, làm Thử A và Thử B. Sau đó đổi <code>INTERVAL_MS</code> thành 200 và <code>STABLE_MS</code> thành 5; ghi lại điều bạn quan sát.</li>
  <li>Mở Falstad, dựng mạch RC ở Thử D. Đổi tụ thành 0.002 (gấp đôi): dự đoán τ, rồi đối chiếu trên scope.</li>
  <li>Viết vào nhật ký 3 dòng: công cụ nào bạn sẽ dùng cho chương 1, và vì sao.</li>
</ol><p><strong>Đạt khi:</strong> output của <code>05-kit-bao-phu.mjs</code> khớp bảng ở mục 7 và bạn nói được lý do vì sao "drift" lệch nhiều hơn khi chu kỳ vòng lặp tăng; sketch A nháy đều và sketch B đếm đúng trong Wokwi; và Falstad cho thấy điện áp tụ đạt xấp xỉ 63 % ở thời điểm τ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Simulator (trình mô phỏng)</span><span class="v">Chương trình chạy mạch hoặc chip giả trên máy tính, để thử mà không cần phần cứng thật.</span></div>
  <div class="kv"><span class="k">Firmware (phần mềm trong chip)</span><span class="v">Chương trình nạp vào bộ nhớ Flash của vi điều khiển.</span></div>
  <div class="kv"><span class="k">Sketch (chương trình Arduino)</span><span class="v">Tệp <code>.ino</code> có hàm <code>setup()</code> và <code>loop()</code>.</span></div>
  <div class="kv"><span class="k">Pure function (hàm thuần)</span><span class="v">Hàm chỉ tính từ đầu vào ra đầu ra, không đụng chân phần cứng; dễ kiểm thử trên máy tính.</span></div>
  <div class="kv"><span class="k">Voltage divider (cầu chia áp)</span><span class="v">Hai điện trở nối tiếp, lấy điện áp ở điểm giữa nhỏ hơn điện áp vào.</span></div>
  <div class="kv"><span class="k">LiPo (pin lithium polymer)</span><span class="v">Pin lithium dạng túi dẻo; đầy 4,2 V mỗi cell; cần mạch sạc đúng loại, không chập, không đâm thủng.</span></div>
  <div class="kv"><span class="k">ESD (xả tĩnh điện)</span><span class="v">Điện tích tích trên người hoặc vật xả vào chân chip, có thể làm hỏng chip dù không thấy ngay.</span></div>
  <div class="kv"><span class="k">HIL / SIL</span><span class="v">Hardware-in-the-loop và software-in-the-loop: kiểm thử với phần cứng thật hoặc phần mềm giả lập môi trường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bạn không cần phần cứng để bắt đầu: Wokwi (firmware), Tinkercad (lab trường), Falstad (nhìn điện áp/dòng) và máy tính của bạn (logic) đã phủ phần lớn khoá.</li>
  <li>Mỗi công cụ trả lời một loại câu hỏi; đừng dùng nhầm bàn thí nghiệm.</li>
  <li>Mô phỏng kiểm logic, không chứng minh được tính an toàn về điện, nhiễu, nhiệt và nút dội; Ariane 5 cho thấy "chạy tốt ở điều kiện cũ" chưa đủ.</li>
  <li>Viết quy tắc thành hàm thuần rồi chạy trên máy tính, Wokwi và board thật là cách kiểm thử firmware chuyên nghiệp.</li>
  <li>Mua theo bậc, mua tới đâu học tới đó; mượn kit thư viện trước; không ghi giá vì giá đổi.</li>
  <li>An toàn: không đụng 220 V, cẩn trọng với LiPo, chống tĩnh điện, không nối tải lớn thẳng chân.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://sci.esa.int/web/cluster/-/38889-ariane-501-report-by-board-of-inquiry" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Báo cáo hội đồng điều tra Ariane 501 (1996)</span><span class="lc-sub">Hồ sơ chính thức về lý do chuyến bay đầu của Ariane 5 thất bại; đọc để thấy lỗi tràn số trong phần mềm dẫn đường dùng lại.</span></span>
</a>
<a class="link-card" href="https://news.samsung.com/us/samsung-galaxy-note7-us-voluntary-recall-update-firmware-update-green-battery-icon/" target="_blank" rel="noopener">
  <span class="lc-ico">🔋</span>
  <span class="lc-body"><span class="lc-title">Samsung — cập nhật thu hồi tự nguyện Galaxy Note7 tại Mỹ</span><span class="lc-sub">Thông báo của chính Samsung về đợt thu hồi 2016, kèm ngày thu hồi cùng CPSC.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Tài liệu chính thức: board, linh kiện có sẵn, cách chạy dự án.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch tương tự trên trình duyệt, thấy được áp và dòng.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">Mô phỏng mạch Arduino UNO của lab IOT102.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — tài liệu chính thức</span><span class="lc-sub">Thông số board, dòng tối đa mỗi chân, sơ đồ chân.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P</span><span class="lc-sub">Tài liệu của chip trong UNO: bộ nhớ, ADC, giới hạn điện.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📶</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Tài liệu chính thức của Espressif cho ESP32, dùng ở chương 11.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn</span><span class="lc-sub">Bài hướng dẫn điện tử, cảm biến, hàn mạch dễ đọc.</span></span>
</a>
<p>Đọc thêm trong web: <a href="/courses/internet-of-things">IOT102 — Internet of Things</a> (nền của khoá này), <a href="/courses/programming-fundamentals">PRF192 — Nhập môn lập trình C</a> (nếu C còn lạ), và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">bài 0.8</a> trước bài này; bài kế tiếp là <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1 — Chip được làm thế nào</a>.</p>
</div>
`,
    },
    {
      title: "0.1 — How a chip is made: sand, wafers, photolithography and packaging|||0.1 — Chip được làm thế nào: cát, wafer, quang khắc và đóng gói",
      slug: "emb-0-1-chip-lam-the-nao",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi trọn hành trình từ cát thạch anh tới thỏi đơn tinh thể, đĩa wafer 300 mm, quang khắc DUV/EUV, đóng gói ATmega328P và mô phỏng số lý giải vì sao chip lớn rất đắt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · From sand to silicon</span>
<h2>Every chip starts as quartz sand — and becomes a layered city of billions of switches</h2>
<p class="lead">Look closely at the long black plastic rectangle sitting in the middle of an Arduino UNO board — the ATmega328P microcontroller you already met in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102 Lesson 2.1</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Lesson 2.2</a>. Almost all of that black rectangle is just protective plastic and metal legs. Hidden at its centre is a tiny flake of silicon, a few millimetres across, refined from ordinary quartz sand and sculpted with ultraviolet light. In this lesson you will follow the entire journey from sand to a finished chip, run real numerical models on your own computer to see why large chips cost exponentially more than small microcontrollers, and connect what happens inside a semiconductor factory to the exact pins on your Arduino.</p>

<p>If you have never studied chemistry or semiconductor physics before, do not worry. Every physical step below has an everyday equivalent, and every new term is explained on the spot. You do not need any physical hardware for this lesson — all four calculations run in Node.js or standard C on your laptop, and the pin-mapping check runs in Wokwi right in your browser.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Sand to pure silicon</span><span class="lz-d">Quartz sand (SiO2) is reduced with carbon in an electric arc furnace, then chemically purified via the Siemens process to electronic-grade silicon.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Single-crystal ingot &amp; wafer</span><span class="lz-d">Melted silicon is pulled into one flawless crystal cylinder (Czochralski method), sliced thin, and mirror-polished into round wafers (typically 300 mm for advanced chips).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Transistors (FEOL)</span><span class="lz-d">Photolithography (DUV or EUV), etching, and ion-implantation doping carve millions or billions of microscopic switches directly onto the wafer surface.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Metal wiring (BEOL)</span><span class="lz-d">Dozens of insulated copper interconnect layers are stacked on top of the transistors like multi-level city highways to wire the circuits together.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Wafer test &amp; dicing</span><span class="lz-d">Tiny probes test every rectangular die while still on the wafer, faulty regions are mapped or binned, and a precision saw cuts the wafer into individual dies.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 6</span><span class="lz-t">Packaging &amp; final test</span><span class="lz-d">Each good die is bonded to metal pins, sealed in plastic or ceramic so it can survive handling and soldering, and verified one last time before shipping.</span></div>
</div>

<h3>1. From quartz sand to a single-crystal wafer</h3>
<p>Why do chips start with sand? Because quartz sand is rich in <strong>silicon dioxide</strong> (<code>SiO2</code>) — one silicon atom bound to two oxygen atoms. Silicon is the second most abundant element in Earth's crust, and more importantly, it is a <strong>semiconductor</strong>: a material whose electrical conductivity can be switched between "blocking current" and "passing current" by adding tiny amounts of other elements and applying a voltage (Chapter 3, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">Lesson 3.1</a>, opens up the physics of how silicon does this).</p>

<p>Turning beach-like quartz into chip-grade silicon takes three major purification and crystal-growing steps:</p>
<ul>
  <li><strong>Step 1 — Metallurgical-grade silicon (removing oxygen):</strong> Crushed quartz is heated with carbon (such as coal or wood chips) inside a high-temperature electric arc furnace. Carbon grabs the oxygen and escapes as carbon monoxide gas, leaving behind rough silicon. Think of this like hulling rice: the husk is gone, so it looks like rice, yet it still contains far too many pebbles and impurities to cook a fine meal.</li>
  <li><strong>Step 2 — Electronic-grade silicon (the Siemens process):</strong> To remove almost every stray atom, factories convert the rough silicon into a volatile liquid/gas compound called <strong>trichlorosilane</strong> (<code>SiHCl3</code>), distil it repeatedly to separate impurities, and then deposit ultra-pure polycrystalline silicon back onto heated rods. The resulting silicon is extraordinarily pure — only a tiny handful of foreign atoms are tolerated among billions of silicon atoms.</li>
  <li><strong>Step 3 — Pulling a single crystal (Czochralski method) and slicing wafers:</strong> Even ultra-pure silicon is still a jumble of tiny crystals pointing in different directions. Electrons scatter at crystal boundaries, which ruins delicate transistors. So the pure silicon chunks are melted in a quartz crucible, a tiny "seed crystal" is dipped into the melt, and a machine slowly rotates and pulls it upward. The entire molten pool solidifies following the seed's exact atomic grid, forming one giant, cylindrical <strong>monocrystalline ingot</strong> (also called a <em>boule</em>). Think of pulling spun sugar, except every single atom locks into a perfectly straight three-dimensional lattice.</li>
</ul>

<p>Once cooled, the cylinder is ground to an exact diameter, sliced with a diamond wire saw into paper-thin discs called <strong>wafers</strong>, and chemically-mechanically polished until the surface is flatter than any household mirror. For modern advanced chips, the standard wafer diameter is <strong>300 mm</strong> — roughly the size of a large pizza — while older or specialised analogue/power fabs still use smaller wafers such as 200 mm.</p>


<p>Because a wafer is round while every finished chip (called a <strong>die</strong>) is rectangular, you cannot tile the entire circle cleanly. Factories must also leave a narrow margin around the wafer rim (<em>edge exclusion</em>) and tiny streets between dies (<em>scribe lines</em>) where the diamond saw blade will later pass. Let us see this geometry directly by running a Node.js simulation on your machine.</p>

<p>Save or inspect <code>chay/emb-0-1-chip-lam-the-nao/01-wafer-die-count.mjs</code> and run it with <code>node</code>. The numbers below use <em>example geometry assumptions</em> (300 mm wafer, 3.0 mm edge exclusion, 0.1 mm scribe line, and four representative die sizes) to make the trade-off visible:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-wafer-die-count.mjs</span>
<span class="tok-comment">// Simulate fitting square dies onto a 300 mm round wafer (example geometry assumptions)</span>

const WAFER_DIAMETER_MM = 300;
const EDGE_EXCLUSION_MM = 3.0; <span class="tok-comment">// unused rim margin (example assumption)</span>
const SCRIBE_LINE_MM = 0.1;    <span class="tok-comment">// saw street between dies (example assumption)</span>

function simulateWafer(dieW, dieH) {
  const usableR = WAFER_DIAMETER_MM / 2 - EDGE_EXCLUSION_MM;
  const pitchX = dieW + SCRIBE_LINE_MM;
  const pitchY = dieH + SCRIBE_LINE_MM;
  const halfCols = Math.ceil(usableR / pitchX);
  const halfRows = Math.ceil(usableR / pitchY);

  let fullDies = 0;
  let partialEdgeDies = 0;
  const grid = [];

  for (let r = -halfRows; r &lt;= halfRows; r++) {
    let rowStr = '';
    for (let c = -halfCols; c &lt;= halfCols; c++) {
      const x0 = c * pitchX - dieW / 2;
      const y0 = r * pitchY - dieH / 2;
      const corners = [
        [x0, y0],
        [x0 + dieW, y0],
        [x0, y0 + dieH],
        [x0 + dieW, y0 + dieH],
      ];
      let inside = 0;
      for (const [x, y] of corners) {
        if (x * x + y * y &lt;= usableR * usableR) inside++;
      }
      if (inside === 4) {
        fullDies++;
        rowStr += '#';
      } else if (inside &gt; 0) {
        partialEdgeDies++;
        rowStr += '.';
      } else {
        rowStr += ' ';
      }
    }
    if (rowStr.trim().length &gt; 0) grid.push(rowStr.trimEnd());
  }

  const waferArea = Math.PI * (WAFER_DIAMETER_MM / 2) ** 2;
  const usedArea = fullDies * dieW * dieH;
  const utilPct = (usedArea / waferArea) * 100;
  return { fullDies, partialEdgeDies, utilPct, grid };
}

const examples = [
  { name: 'Small MCU (example)', w: 2.5, h: 2.5 },
  { name: 'Wi-Fi MCU (example)', w: 5.0, h: 5.0 },
  { name: 'Mobile SoC (example)', w: 10.0, h: 10.0 },
  { name: 'Large CPU/GPU (example)', w: 22.0, h: 22.0 },
];

console.log('=== 300 mm Wafer Die-Count Model (example geometry assumptions) ===');
console.log('Die Type                | Size (mm)   | Full Dies | Edge Cut | Area Used');
console.log('------------------------+-------------+-----------+----------+----------');

let lastResult = null;
for (const ex of examples) {
  const res = simulateWafer(ex.w, ex.h);
  lastResult = { ex, res };
  const sizeStr = &#96;&#36;{ex.w.toFixed(1)} x &#36;{ex.h.toFixed(1)}&#96;;
  console.log(
    &#96;&#36;{ex.name.padEnd(23)} | &#36;{sizeStr.padEnd(11)} | &#36;{String(res.fullDies).padStart(9)} | &#36;{String(res.partialEdgeDies).padStart(8)} | &#36;{res.utilPct.toFixed(1).padStart(8)}%&#96;
  );
}

console.log('&#92;nMap for 22.0 x 22.0 mm dies on 300 mm wafer (# = usable die, . = wasted edge):');
for (const line of lastResult.res.grid) {
  console.log('  ' + line);
}</code></pre>

<div class="out">=== 300 mm Wafer Die-Count Model (example geometry assumptions) ===
Die Type                | Size (mm)   | Full Dies | Edge Cut | Area Used
------------------------+-------------+-----------+----------+----------
Small MCU (example)     | 2.5 x 2.5   |      9805 |      440 |     86.7%
Wi-Fi MCU (example)     | 5.0 x 5.0   |      2493 |      232 |     88.2%
Mobile SoC (example)    | 10.0 x 10.0 |       597 |      120 |     84.5%
Large CPU/GPU (example) | 22.0 x 22.0 |       113 |       56 |     77.4%

Map for 22.0 x 22.0 mm dies on 300 mm wafer (# = usable die, . = wasted edge):
        ...
     ....#....
    ..#######..
   ..#########..
   .###########.
   .###########.
  ..###########..
  .#############.
  ..###########..
   .###########.
   .###########.
   ..#########..
    ..#######..
     ....#....
        ...</div>

<p>Look at that output carefully. On the exact same 300 mm wafer, a tiny 2.5 × 2.5 mm microcontroller yields <strong>9,805</strong> full dies, while a large 22 × 22 mm processor yields only <strong>113</strong> — and notice all the <code>.</code> symbols around the circular rim: 56 partial dies are chopped off by the circular edge and thrown away. That is already a huge clue about chip pricing, and in Section 4 we will see how defects amplify this gap even further.</p>

<h3>2. Photolithography, etching, doping, and metallisation — building the microscopic city</h3>
<p>Before we zoom into the factory machines, a quick piece of history explains <em>why</em> chips are printed instead of wired by hand. In December 1947, John Bardeen and Walter Brattain (in a group led by William Shockley) built the first point-contact <strong>transistor</strong> at Bell Labs — earning the 1956 Nobel Prize in Physics. In 1958, Jack Kilby at Texas Instruments built the first working integrated circuit, and in 1959 Robert Noyce at Fairchild Semiconductor invented the <strong>planar</strong> integrated circuit, using flat layers and photographic masking so many components could be printed on one slice of silicon at once. That same year (1959), Mohamed Atalla and Dawon Kahng at Bell Labs invented the <strong>MOSFET</strong> (Metal-Oxide-Semiconductor Field-Effect Transistor), the switch design behind virtually all modern chips. By 1971, Intel released the <strong>Intel 4004</strong>, the first commercial single-chip microprocessor: roughly <strong>2,300 transistors</strong> built on a 10 µm process.</p>

<p>How do fabs print millions or billions of switches on one wafer without placing a single one by hand? They use <strong>photolithography</strong> (literally "writing on stone with light"). Imagine painting a complex mural on a wall using a stencil and light-sensitive glue: you coat the wafer with light-sensitive liquid, shine ultraviolet light through a precision blueprint plate (the <strong>photomask</strong> or <em>reticle</em>), wash away the exposed (or unexposed) glue, and then carve or modify only the bare spots that remain uncovered. One complete chip repeats this cycle dozens to over a hundred times, layer upon layer, inside an ultra-clean room (<strong>cleanroom</strong>) where air is continuously filtered to keep dust particles out.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Deposition / Oxidation</span><span class="lz-d">Grow or deposit a razor-thin film (silicon dioxide insulator, metal, or polysilicon) evenly across the wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Coat photoresist</span><span class="lz-d">Spin-coat a uniform layer of light-sensitive chemical called photoresist onto the wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Expose (DUV / EUV)</span><span class="lz-d">A scanner shines ultraviolet light through a photomask and shrinks the circuit pattern onto one die area, stepping across the whole wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Develop pattern</span><span class="lz-d">A chemical developer dissolves the softened photoresist, leaving the stencil pattern sitting on the wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Etch or dope</span><span class="lz-d">Plasma/chemicals etch away exposed material, or an ion implanter shoots dopant atoms (like phosphorus or boron) into exposed silicon.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Strip &amp; repeat</span><span class="lz-d">Remove the remaining photoresist, polish the surface flat (CMP), and repeat for the next layer.</span></div>
</div>

<p>Four core physical operations inside that loop build every circuit:</p>
<ul>
  <li><strong>Photolithography — DUV vs EUV:</strong> Light bends around tiny edges (diffraction), so you cannot print sharp lines much smaller than the wavelength of the light you use — just as you cannot paint hair-thin letters with a wide house-painting roller. Workhorse fabs use <strong>DUV</strong> (Deep Ultraviolet) argon-fluoride (ArF) lasers at a wavelength of <strong>193 nm</strong>, often with <em>immersion lithography</em> (placing a thin layer of ultra-pure water between the final lens and the wafer to sharpen focus). For the most advanced chips, fabs move to <strong>EUV</strong> (Extreme Ultraviolet) at <strong>13.5 nm</strong> — over fourteen times shorter! Because 13.5 nm light is absorbed by glass and even air, EUV scanners operate in a vacuum and steer light with ultra-flat multi-layer mirrors. Today, only one company in the world — <strong>ASML</strong> in the Netherlands — manufactures commercial EUV lithography scanners.</li>
  <li><strong>Etching (carving the pattern):</strong> Wet chemicals or electrically charged gas (<strong>plasma / dry etching</strong>) eat away the unprotected regions to carve trenches, pillars, and contact holes with nanometre precision.</li>
  <li><strong>Doping (ion implantation):</strong> Pure silicon barely conducts electricity. By firing beams of dopant atoms (such as phosphorus or boron) into chosen regions of silicon, engineers create <strong>n-type</strong> and <strong>p-type</strong> zones — the building blocks of diodes and MOSFET switches (you will dive into electrons, holes, and junctions in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">Lesson 3.1</a>).</li>
  <li><strong>Metallisation (wiring the city):</strong> Building the transistors right on the silicon surface is called <strong>FEOL</strong> (Front-End-of-Line). Transistors alone are useless until they are wired together. In <strong>BEOL</strong> (Back-End-of-Line), fabs deposit copper into etched trenches and vertical connector holes called <strong>vias</strong>, separated by insulating layers, stacking layer upon layer like multi-storey highway interchanges above the ground-floor buildings.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Package &amp; pins</span><span class="lz-v">Epoxy plastic body, leadframe, and bond wires (or flip-chip bumps) connecting the microscopic die to pins your fingers and soldering iron can handle.</span></div>
  <div class="lz-layer"><span class="lz-k">Passivation &amp; pads</span><span class="lz-v">A tough top barrier sealing the chip from moisture, with tiny open metal landing pads around the rim for probing and wire bonding.</span></div>
  <div class="lz-layer"><span class="lz-k">BEOL (metal layers)</span><span class="lz-v">Multiple stacked layers of copper wires and vertical vias carrying power, clock pulses, and signals between blocks — thicker wires on top, ultra-fine wires near the bottom.</span></div>
  <div class="lz-layer"><span class="lz-k">FEOL (transistors)</span><span class="lz-v">Millions or billions of microscopic MOSFET switches formed directly in doped silicon pockets and thin gate insulators.</span></div>
  <div class="lz-layer"><span class="lz-k">Silicon wafer base</span><span class="lz-v">The rigid single-crystal silicon substrate providing mechanical support and electrical reference for the whole structure.</span></div>
</div>


<p>Let us test the physics of DUV vs EUV with a real calculation. In optics, the smallest feature size (<em>Critical Dimension</em>, <code>CD</code>) a lithography machine can print in a single exposure follows the <strong>Rayleigh criterion</strong>: <code>CD = k1 * lambda / NA</code>, where <code>lambda</code> is the light wavelength, <code>NA</code> (Numerical Aperture) measures how wide an angle the lens or mirror collects light from, and <code>k1</code> is a process factor (physically bounded <em>below</em> at 0.25 for a single exposure: <code>k1 &lt; 0.25</code> is only reachable with multi-patterning; real production processes typically run at 0.3–0.4, so <code>CD &gt;= 0.25 * lambda / NA</code>). Run <code>03-litho-resolution.mjs</code> using the real wavelengths (193 nm for DUV ArF and 13.5 nm for EUV) alongside illustrative optical parameters:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-litho-resolution.mjs</span>
<span class="tok-comment">// Illustrate the Rayleigh single-exposure limit: CD = k1 * lambda / NA</span>
<span class="tok-comment">// Real wavelengths (DUV ArF 193 nm, EUV 13.5 nm); k1 and NA are illustrative physics parameters.</span>

const systems = [
  { name: 'DUV ArF Dry (193 nm)',        lambdaNm: 193.0, na: 0.85, k1: 0.35 },
  { name: 'DUV ArF Immersion (193 nm)',  lambdaNm: 193.0, na: 1.35, k1: 0.30 },
  { name: 'EUV Standard (13.5 nm)',      lambdaNm:  13.5, na: 0.33, k1: 0.35 },
  { name: 'EUV High-NA (13.5 nm)',       lambdaNm:  13.5, na: 0.55, k1: 0.35 },
];

console.log('=== Rayleigh Single-Exposure Limit: CD = k1 * lambda / NA ===');
console.log('Lithography Step           | Lambda    |  NA  |  k1  | Min CD (nm) | Shrink vs Dry');
console.log('---------------------------+-----------+------+------+-------------+--------------');

const dryCd = (systems[0].k1 * systems[0].lambdaNm) / systems[0].na;

for (const s of systems) {
  const cd = (s.k1 * s.lambdaNm) / s.na;
  const shrink = dryCd / cd;
  console.log(
    &#96;&#36;{s.name.padEnd(26)} | &#36;{s.lambdaNm.toFixed(1).padStart(6)} nm | &#36;{s.na.toFixed(2)} | &#36;{s.k1.toFixed(2)} | &#36;{cd.toFixed(1).padStart(8)} nm | &#36;{shrink.toFixed(1).padStart(11)}x&#96;
  );
}</code></pre>

<div class="out">=== Rayleigh Single-Exposure Limit: CD = k1 * lambda / NA ===
Lithography Step           | Lambda    |  NA  |  k1  | Min CD (nm) | Shrink vs Dry
---------------------------+-----------+------+------+-------------+--------------
DUV ArF Dry (193 nm)       |  193.0 nm | 0.85 | 0.35 |     79.5 nm |         1.0x
DUV ArF Immersion (193 nm) |  193.0 nm | 1.35 | 0.30 |     42.9 nm |         1.9x
EUV Standard (13.5 nm)     |   13.5 nm | 0.33 | 0.35 |     14.3 nm |         5.6x
EUV High-NA (13.5 nm)      |   13.5 nm | 0.55 | 0.35 |      8.6 nm |         9.3x</div>

<p>That single table explains decades of semiconductor engineering. Even with water immersion (raising <code>NA</code> above 1), a single DUV exposure hits a wall around tens of nanometres (fabs had to play painful multi-patterning tricks — exposing the same layer two or four times with separate masks). Switching to 13.5 nm EUV instantly shrinks the single-exposure feature size by over 5× compared with dry DUV, even with a smaller <code>NA</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "3 nm" or "7 nm" is NOT the physical size of a transistor.</strong> Beginners (and many tech articles) assume a "3 nm chip" has transistors measuring 3 nanometres wide. That used to be roughly true decades ago when process names matched a transistor's physical gate length. Today, names like "7 nm", "5 nm", and "3 nm" are <em>commercial marketing labels</em> indicating a newer generation of density, speed, and power efficiency — no single physical feature on the transistor actually measures 3 nm. Similarly, <strong>Moore's Law</strong> (Gordon Moore's 1965 Electronics article, revised in 1975 to transistors per chip roughly doubling every ~2 years) is an economic and engineering observation, not a law of physics.</p></div>

<h3>3. Wafer testing, dicing, packaging, and final test — and what is inside your Arduino chip</h3>
<p>When a wafer finishes all its FEOL and BEOL steps, it looks like a glittering rainbow grid of hundreds or thousands of identical chips. You still cannot plug it into a breadboard. Four post-fab steps turn that wafer into usable chips:</p>
<ol>
  <li><strong>Wafer probing (wafer sort):</strong> Packaging is expensive, so factories never waste a package on a dead die. An automated prober lowers a card of microscopic needles onto each die's test pads, powers it up, and runs built-in tests. Good and bad dies are logged into a digital <em>wafer map</em>.</li>
  <li><strong>Binning (grading partially working dies):</strong> What if an 8-core processor has a tiny dust defect inside just one core, while the other 7 cores work flawlessly? Throwing the whole die away would destroy profits. Instead, factories blow tiny one-time programmable switches called <strong>eFuses</strong> (electronic fuses) to permanently disable the faulty core (and sometimes one more to keep symmetry), and sell that same piece of silicon as a cheaper 6-core model!</li>
  <li><strong>Dicing:</strong> The wafer is mounted onto a sticky frame tape and sliced along the scribe lines with a diamond saw or laser into separate rectangular dies.</li>
  <li><strong>Packaging and final test:</strong> A pick-and-place arm lifts each good die onto a metal <strong>leadframe</strong> or miniature circuit substrate. Hair-thin gold or copper wires (<strong>wire bonding</strong>) — or tiny solder balls underneath the die (<strong>flip-chip</strong>) — connect the die's microscopic pads to the outside pins. Molten epoxy plastic is moulded around it, the chip model is laser-etched on top, and the packaged chip passes a final electrical and thermal test.</li>
</ol>

<p>Let us simulate wafer testing and <strong>eFuse binning</strong> in standard C — the exact language you will use to write embedded firmware later in this course. Before running the code, look at three embedded-C essentials used inside it:</p>
<ul>
  <li><code>uint8_t</code> (from <code>&lt;stdint.h&gt;</code>): an unsigned integer that is <em>guaranteed</em> to be exactly 8 bits wide (values 0 to 255). Here each of the 8 bits represents one CPU core (<code>1</code> = good, <code>0</code> = defective).</li>
  <li><code>(mask &gt;&gt; i) &amp; 1U</code>: shifts bit <code>i</code> right into position 0 and masks it with <code>1</code> to check whether core <code>i</code> is working.</li>
  <li><code>enabled |= (uint8_t)(1U &lt;&lt; i)</code>: turns bit <code>i</code> ON (sets it to <code>1</code>) in the active eFuse mask without disturbing the other bits.</li>
</ul>

<pre><code class="language-c"><span class="tok-comment">/* 04-binning-sim.c
 * Simulate wafer testing and eFuse binning on 8-core dies using bit masks.
 * Compile: cc -std=c11 -Wall -O2 -o 04-binning-sim 04-binning-sim.c
 */</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static int count_good_cores(uint8_t mask) {
    int count = 0;
    for (int i = 0; i &lt; 8; i++) {
        if ((mask &gt;&gt; i) &amp; 1U) {
            count++;
        }
    }
    return count;
}

static uint8_t fuse_to_target(uint8_t raw_mask, int target_cores) {
    uint8_t enabled = 0;
    int kept = 0;
    for (int i = 0; i &lt; 8 &amp;&amp; kept &lt; target_cores; i++) {
        if ((raw_mask &gt;&gt; i) &amp; 1U) {
            enabled |= (uint8_t)(1U &lt;&lt; i);
            kept++;
        }
    }
    return enabled;
}

static void print_bits8(uint8_t v) {
    for (int i = 7; i &gt;= 0; i--) {
        putchar(((v &gt;&gt; i) &amp; 1U) ? '1' : '0');
    }
}

int main(void) {
    <span class="tok-comment">/* Six 8-core dies after wafer probing: bit 1 = healthy core, bit 0 = defective */</span>
    const uint8_t wafer_dies[6] = {
        0xFF, <span class="tok-comment">/* 11111111: all 8 cores healthy */</span>
        0xFD, <span class="tok-comment">/* 11111101: core 1 defective */</span>
        0xDB, <span class="tok-comment">/* 11011011: cores 2 and 5 defective */</span>
        0x7E, <span class="tok-comment">/* 01111110: cores 0 and 7 defective */</span>
        0x35, <span class="tok-comment">/* 00110101: only 4 healthy cores */</span>
        0x11, <span class="tok-comment">/* 00010001: only 2 healthy cores */</span>
    };

    printf("=== Wafer Test &amp; eFuse Binning Simulation (8-core Die Example) ===&#92;n");
    printf("Die | Raw Mask | Good | Assigned Bin    | Active eFuse Mask&#92;n");
    printf("----+----------+------+-----------------+------------------&#92;n");

    for (int d = 0; d &lt; 6; d++) {
        uint8_t raw = wafer_dies[d];
        int good = count_good_cores(raw);
        const char *bin_name = "SCRAP (discard)";
        uint8_t final_mask = 0x00;

        if (good == 8) {
            bin_name = "Tier-A 8-core";
            final_mask = fuse_to_target(raw, 8);
        } else if (good &gt;= 6) {
            bin_name = "Tier-B 6-core";
            final_mask = fuse_to_target(raw, 6);
        } else if (good &gt;= 4) {
            bin_name = "Tier-C 4-core";
            final_mask = fuse_to_target(raw, 4);
        }

        printf("#%02d | ", d + 1);
        print_bits8(raw);
        printf(" | %4d | %-15s | ", good, bin_name);
        print_bits8(final_mask);
        printf(" (0x%02X)&#92;n", final_mask);
    }
    return 0;
}</code></pre>

<div class="out">=== Wafer Test &amp; eFuse Binning Simulation (8-core Die Example) ===
Die | Raw Mask | Good | Assigned Bin    | Active eFuse Mask
----+----------+------+-----------------+------------------
#01 | 11111111 |    8 | Tier-A 8-core   | 11111111 (0xFF)
#02 | 11111101 |    7 | Tier-B 6-core   | 01111101 (0x7D)
#03 | 11011011 |    6 | Tier-B 6-core   | 11011011 (0xDB)
#04 | 01111110 |    6 | Tier-B 6-core   | 01111110 (0x7E)
#05 | 00110101 |    4 | Tier-C 4-core   | 00110101 (0x35)
#06 | 00010001 |    2 | SCRAP (discard) | 00000000 (0x00)</div>

<p>Look at Die #02: one faulty core did not send it to the rubbish bin — the eFuse mask turned off the broken core <em>plus one perfectly good core</em>, rescuing it as a reliable <code>Tier-B 6-core</code> part (<code>0x7D</code>). Why disable a healthy core? Because the Tier-B bin sells exactly 6 cores (every unit of that SKU must behave identically), so a die with 7 good cores still has one locked off to reach the 6-core configuration. This is a simplified model: real vendors choose cores in pairs or clusters. Only Die #06, with just 2 healthy cores left, is scrapped.</p>

<p><strong>Inside your Arduino chip (bridging from IOT102 2.2):</strong> You already learned in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 Lesson 2.2</a> that the ATmega328P on an Arduino UNO R3 has 32 KB Flash, 2 KB SRAM, 1 KB EEPROM, a 16 MHz clock, 14 digital pins, and a 10-bit ADC (source: Microchip ATmega328P datasheet and Arduino UNO R3 docs). Physically, if you dissolved the black plastic of its 28-pin <strong>DIP-28</strong> (Dual In-line Package) shell, you would find that the actual silicon die at the centre is tiny compared with the plastic body. Thin bond wires radiate outward from tiny metal pads on the die to the metal leadframe, which emerges as the 28 legs plugged into the UNO socket. When your code sets bit <code>PB5</code> of register <code>PORTB</code> to <code>1</code>, transistors inside that tiny silicon die connect physical pin 19 of the DIP-28 package to 5 V — which the copper trace on the Arduino UNO PCB routes to header pin <strong>D13</strong> and the built-in LED. On smaller Arduino clones that use a flat square <strong>TQFP-32</strong> surface-mount package, it is the <em>same silicon die inside</em>, just sealed in a smaller, flatter package! <strong>Physical pin numbers depend on the package:</strong> PB5/SCK is pin 19 on DIP-28 but pin 17 on TQFP-32; the names PB5 and D13 do not change.</p>


<div class="pitfall co-tieu-de"><p><strong>Trap — Electrostatic discharge (ESD) from your fingertips can silently kill a chip.</strong> Inside a modern chip, the insulating oxide layer of a MOSFET gate can be only a few atoms thick. Walking across a room or sliding a chair builds up static electricity on your body. When your bare finger touches an exposed microcontroller pin on a borrowed university kit, a tiny invisible spark — far below the voltage you can even feel — can punch a microscopic hole through that gate oxide. Sometimes the chip dies immediately; worse, sometimes it suffers "latent damage" and glitches randomly weeks later during your final project demo. <strong>How to prevent it:</strong> touch a grounded metal surface (such as a metal PC case or table frame) before handling boards, hold circuit boards by their edges rather than touching chip pins, and store loose chips in antistatic (ESD) bags or conductive foam. Holding a board by its edges is not enough on its own: ground yourself <em>first</em>, then pick it up. At a proper bench, wear an ESD wrist strap and work on an antistatic mat. The strap connects to ground through about 1 MΩ, not a direct wire, so that if you accidentally touch a live supply the current is limited to a harmless level.</p></div>

<h3>4. Fabs, the global supply chain, and why chips are expensive and hard to make</h3>
<p>No single company and no single country makes an advanced microchip alone. Modern semiconductors depend on one of the most intricate global supply chains ever built:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">EDA software &amp; IP cores</div><div class="lz-nsub">Specialised design software (Synopsys, Cadence) and reusable processor blueprints (such as ARM cores) used to draw and verify billion-transistor layouts before manufacturing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fabless design companies</div><div class="lz-nsub">Companies that design chips without owning factories (such as Apple, NVIDIA, Qualcomm, AMD, or Espressif for ESP32). They send finalised blueprint files to a foundry.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Equipment &amp; ultra-pure materials</div><div class="lz-nsub">Precision scanners (ASML in the Netherlands for EUV), etching and deposition tools, blank silicon wafers, and ultra-pure chemicals supplied by specialist firms across Europe, Japan, the US, and Asia.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Foundries (Fabs) &amp; IDMs</div><div class="lz-nsub">Pure-play foundries (TSMC, Samsung Foundry, GlobalFoundries, UMC) manufacture chips for fabless customers; Integrated Device Manufacturers (IDMs like Intel, Texas Instruments, Microchip, STMicroelectronics) both design and fabricate many of their own chips.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">OSAT (Assembly &amp; Test)</div><div class="lz-nsub">Outsourced Semiconductor Assembly and Test specialists (ASE, Amkor, and regional assembly/test plants across Southeast Asia, including Intel's assembly and test facility in Ho Chi Minh City) dice wafers, package dies, and run final tests.</div></div></div>
</div>

<p>Now comes the question every beginner asks: <strong>why does a simple microcontroller cost very little, whereas a laptop CPU or AI GPU can cost hundreds or thousands of dollars?</strong> There are two huge mathematical reasons — and our second C program proves both at once.</p>

<p>Suppose dust particles and microscopic crystal defects land randomly across a wafer at some average rate <code>D0</code> (defects per square centimetre). In semiconductor manufacturing, a classic first-order formula called the <strong>Poisson yield model</strong> estimates the fraction of dies that escape getting hit by a killer defect: <code>Yield = exp(-Area * D0)</code>, with <code>Area</code> in cm² (the area of one <em>die</em>, not of the wafer) and <code>D0</code> in defects/cm². <strong>Worked by hand:</strong> a 22 × 22 mm die is 2.2 cm × 2.2 cm = 4.84 cm²; with <code>D0 = 0.25</code> the exponent is 4.84 × 0.25 = 1.21, so Yield = e<sup>-1.21</sup> ≈ 0.30, i.e. only about 30% of such dies are defect-free. Notice the exponential decay! A larger die does not just fit fewer copies onto a 300 mm wafer — it is also <em>a much bigger target</em> for random defects.</p>

<p>Look at <code>02-yield-model.c</code> below. Notice two more everyday embedded-C patterns: <code>typedef struct { ... } DieSpec;</code> groups related fields for one chip into a clean record, and passing a pointer <code>const DieSpec *spec</code> lets the function read the struct via <code>spec-&gt;die_w_mm</code> without copying the whole struct into limited RAM. The defect density (<code>0.25 defects/cm2</code>) and wafer cost (<code>10,000 normalised units</code>) are <em>illustrative model assumptions</em>, while the gross die counts come directly from our real run of <code>01-wafer-die-count.mjs</code>:</p>

<pre><code class="language-c"><span class="tok-comment">/* 02-yield-model.c
 * Simulate manufacturing yield (Poisson model) with an assumed defect density D0.
 * Compile: cc -std=c11 -Wall -O2 -o 02-yield-model 02-yield-model.c -lm
 */</span>
#include &lt;math.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    const char *name;
    double die_w_mm;
    double die_h_mm;
    int gross_dies; <span class="tok-comment">/* full dies from our 300 mm wafer geometry model */</span>
} DieSpec;

static double poisson_yield(const DieSpec *spec, double defect_density_per_cm2) {
    <span class="tok-comment">/* Convert area from mm^2 to cm^2: 1 cm^2 = 100 mm^2 */</span>
    double area_cm2 = (spec-&gt;die_w_mm * spec-&gt;die_h_mm) / 100.0;
    return exp(-area_cm2 * defect_density_per_cm2);
}

int main(void) {
    const double defect_density = 0.25;     <span class="tok-comment">/* assumed: 0.25 defects / cm^2 */</span>
    const double wafer_cost_units = 10000.0;<span class="tok-comment">/* normalised wafer cost = 10,000 units */</span>

    const DieSpec chips[] = {
        {"Small MCU (2.5x2.5mm)",     2.5,  2.5, 9805},
        {"Wi-Fi MCU (5.0x5.0mm)",     5.0,  5.0, 2493},
        {"Mobile SoC (10x10mm)",     10.0, 10.0,  597},
        {"Large Die (22x22mm)",      22.0, 22.0,  113},
    };
    const int n = (int)(sizeof(chips) / sizeof(chips[0]));

    printf("=== Poisson Yield &amp; Relative Cost Model (D0 = %.2f defects/cm^2) ===&#92;n",
           defect_density);
    printf("%-23s | %10s | %7s | %9s | %14s&#92;n",
           "Chip Example", "Area (cm2)", "Yield", "Good Dies", "Cost/Good Die");
    printf("------------------------+------------+---------+-----------+---------------&#92;n");

    for (int i = 0; i &lt; n; i++) {
        const DieSpec *c = &amp;chips[i];
        double area_cm2 = (c-&gt;die_w_mm * c-&gt;die_h_mm) / 100.0;
        double y = poisson_yield(c, defect_density);
        double good_dies = c-&gt;gross_dies * y;
        double unit_cost = wafer_cost_units / good_dies;
        printf("%-23s | %10.2f | %6.1f%% | %9.1f | %8.2f units&#92;n",
               c-&gt;name, area_cm2, y * 100.0, good_dies, unit_cost);
    }
    return 0;
}</code></pre>

<div class="out">=== Poisson Yield &amp; Relative Cost Model (D0 = 0.25 defects/cm^2) ===
Chip Example            | Area (cm2) |   Yield | Good Dies |  Cost/Good Die
------------------------+------------+---------+-----------+---------------
Small MCU (2.5x2.5mm)   |       0.06 |   98.4% |    9653.0 |     1.04 units
Wi-Fi MCU (5.0x5.0mm)   |       0.25 |   93.9% |    2342.0 |     4.27 units
Mobile SoC (10x10mm)    |       1.00 |   77.9% |     464.9 |    21.51 units
Large Die (22x22mm)     |       4.84 |   29.8% |      33.7 |   296.77 units</div>

<p>Pause and appreciate what that real calculation just revealed. Moving from the tiny 2.5 × 2.5 mm MCU to the large 22 × 22 mm die increases the area by ~77× — yet the cost per working die explodes by roughly <strong>285×</strong> (from 1.04 units to 296.77 units)! Why? Because the large die gets hit twice: first, far fewer dies fit inside the 300 mm circle (113 vs 9,805), and second, its survival rate collapses from <strong>98.4%</strong> down to <strong>29.8%</strong>. <em>What if one stray particle lands during exposure?</em> On the tiny MCU wafer it kills one chip out of nearly ten thousand; on the giant die wafer it wipes out a huge, expensive piece of silicon. Add the multi-billion-dollar cost of building an advanced fab, cleanrooms far cleaner than hospital operating theatres, EUV scanners, and wafer cycle times spanning months across hundreds of process steps — and you understand why chips are among the hardest things humanity manufactures.</p>

<div class="callout warn"><strong>Real-world incident — The 2020–2023 global chip shortage.</strong> When the COVID-19 pandemic struck in 2020, demand for laptops, servers, and home electronics surged while many automakers slashed chip orders expecting car sales to fall. When car demand rebounded quickly, foundry capacity was already booked solid. Because a single wafer lot takes months to complete and building a new fab takes years, automakers had to idle assembly lines and even ship vehicles missing certain electronic features. Meanwhile, embedded engineers and students felt the shock directly: common microcontrollers (such as popular STM32 families) and development boards became scarce and sharply more expensive for many quarters. <strong>Lesson:</strong> in hardware engineering, chip supply and lead time are engineering constraints, not just purchasing details.</div>

<div class="callout danger"><strong>Security &amp; hardware reality — Counterfeit chips and decapping.</strong> During shortages — or when students hunt for ultra-cheap parts from unverified marketplaces — <strong>counterfeit (remarked) chips</strong> appear: shady resellers sand off the original label on an older, cheaper, or salvaged chip and laser-engrave a pricier part number onto the plastic package. You solder it in and spend days debugging bizarre timing or memory failures that are not your code's fault. On the attacker side, physical adversaries can also dissolve a chip's plastic package with acid (<strong>decapping</strong>) to inspect the silicon die under a microscope or probe unprotected memory. <strong>How to defend:</strong> buy parts for serious projects from authorised distributors, verify behaviour against the official datasheet, and on commercial IoT products use chips with flash encryption and secure boot (covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">Lesson 14.1</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Lesson 14.3</a>).</div>

<h3>🔌 Try it in a simulator</h3>
<p>Wafer fabrication itself is a chemical and optical process that circuit simulators cannot run — which is why we used the four real Node.js and C models above to inspect wafer geometry, Rayleigh resolution, binning, and Poisson yield. Now let us connect the <strong>packaging and pinout</strong> layer directly to the Arduino UNO you know from IOT102, right inside your browser with zero hardware needed.</p>

<p>Open a new Arduino UNO project in <strong>Wokwi</strong> at <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">https://wokwi.com/projects/new/arduino-uno</a> (note: Wokwi lets you create and run a new simulation immediately with no login required; you only need an account if you want to save or share projects). Wire one external LED to pin 13 so you can watch the exact path from silicon die pad → DIP-28 physical pin 19 → UNO header D13:</p>

<table>
  <thead><tr><th>Component</th><th>From pin</th><th>To pin (Arduino UNO)</th><th>Purpose</th></tr></thead>
  <tbody>
    <tr><td>Resistor (220 Ω)</td><td>Terminal 1</td><td>UNO pin <code>13</code></td><td>Limits LED current so neither the LED nor the die pin burns</td></tr>
    <tr><td>LED (Red)</td><td>Anode (longer / bent leg)</td><td>Resistor Terminal 2</td><td>Positive side of the LED</td></tr>
    <tr><td>LED (Red)</td><td>Cathode (flat edge leg)</td><td>UNO <code>GND</code></td><td>Return path to ground</td></tr>
  </tbody>
</table>

<p>Paste the sketch below into Wokwi and click the green Play button <em>(this firmware runs on Wokwi or a real Arduino UNO board — see the wiring table above; the sketch uses <code>digitalWrite</code>; <code>PORTB |= (1&lt;&lt;PB5);</code> is the equivalent direct register write, the same kind of bit-mask operation you saw in <code>04-binning-sim.c</code>)</em>:</p>

<pre><code class="language-cpp"><span class="tok-comment">// Connect silicon die (PB5) -&gt; DIP-28 physical pin 19 -&gt; Arduino UNO D13</span>
<span class="tok-comment">// Runs on Wokwi (https://wokwi.com/projects/new/arduino-uno) or real UNO</span>

const int LED_PIN = 13;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("ATmega328P mapping: Die pad PB5 -&gt; Wire bond -&gt; DIP-28 pin 19 -&gt; UNO D13");
}

void loop() {
  <span class="tok-comment">// Toggle bit 5 of PORTB (PB5) via standard Arduino API</span>
  <span class="tok-comment">// Equivalent register write: PORTB |= (1&lt;&lt;PB5);   (set bit 5)</span>
  digitalWrite(LED_PIN, HIGH);
  Serial.println("PB5 = 1 (5V on DIP-28 pin 19 / UNO D13) -&gt; LED ON");
  delay(500);

  <span class="tok-comment">// Equivalent register write: PORTB &amp;= ~(1&lt;&lt;PB5);  (clear bit 5)</span>
  digitalWrite(LED_PIN, LOW);
  Serial.println("PB5 = 0 (0V on DIP-28 pin 19 / UNO D13) -&gt; LED OFF");
  delay(500);
}</code></pre>

<p><strong>What you will see:</strong> Both your external red LED and the tiny yellow <code>L</code> LED on the Arduino UNO blink together every half second, while the Serial Monitor prints each <code>PB5</code> state change. Zoom in on the long black 28-pin chip on the simulated UNO board: that is the ATmega328P DIP-28 package whose inside structure you just studied. If you later borrow an UNO kit from the FPTU library, inspect that chip in person — some boards use the socketed DIP-28 package and others use the flat square TQFP-32 package, yet both wrap the exact same silicon die.</p>

<h3>How companies do this</h3>
<p>In the chip industry, turning a design into silicon follows a strict pipeline: hardware engineers write the chip logic in a hardware description language (such as Verilog or SystemVerilog), verify it heavily in simulation, lay out every transistor and metal wire into a blueprint file format called <strong>GDSII</strong>, and send it to a foundry in a milestone called <strong>tape-out</strong>. Because a single set of advanced photomasks is hugely expensive and a wafer run takes months, you cannot "hotfix" a silicon bug the way you patch a web app.</p>

<p>On the product side — where firmware and IoT engineers work — understanding chip manufacturing changes two daily habits:</p>
<ul>
  <li><strong>Always read the Silicon Errata alongside the datasheet:</strong> Every real chip family occasionally ships with subtle silicon bugs discovered after tape-out. Manufacturers publish an <em>Errata Sheet</em> listing each bug by silicon revision and explaining the firmware workaround.</li>
  <li><strong>Review supply-chain risk (BOM review):</strong> Before committing a company product to a microcontroller, hardware leads check whether multiple packages or pin-compatible second-source chips exist so a future shortage cannot halt production.</li>
</ul>

<div class="note-ct"><strong>Web vs silicon mindset (thinking of cuongthai.com):</strong> When you spot a bug in your Express API or Next.js frontend on cuongthai.com, you edit the code, rebuild the Docker container, and redeploy in minutes. In silicon, a single wiring mistake discovered after tape-out can cost millions and months to fix with new masks — which is why firmware engineers often write small software workarounds documented in a chip's Silicon Errata rather than waiting for a new chip revision.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Does a '3 nm' process mean each transistor is 3 nanometres wide?"</strong><br /><em>Short answer:</em> No. Modern node names like 7 nm, 5 nm, and 3 nm are commercial marketing names indicating successive generations of density and efficiency, not an exact physical dimension of a transistor feature.</li>
  <li><strong>"Why are big desktop/AI chips dramatically more expensive per chip than tiny microcontrollers?"</strong><br /><em>Short answer:</em> Two compounding factors: far fewer large dies fit on a 300 mm round wafer (with higher edge waste), and by the Poisson yield model a larger area has an exponentially higher probability of catching a random killer defect — slashing good dies per wafer.</li>
  <li><strong>"What is binning, and why does a vendor sell the same die under several SKUs?"</strong><br /><em>Short answer:</em> One wafer yields dies with different quality: some have every core working, some have a broken core, some only reach lower clocks. After testing, the vendor sorts (bins) them by working core count and maximum stable clock, and blows eFuses to permanently disable faulty or surplus cores and lock the configuration. The same die is then sold as, e.g., 8-core, 6-core or a lower-clock SKU, so partly defective dies still earn revenue instead of being scrapped. (Die = the bare silicon piece cut from the wafer; package = the die plus bond wires and protective shell; wafer = the whole disc that holds hundreds of dies.)</li>
  <li><strong>"Your firmware looks completely right, the PCB wiring checks out, yet a peripheral on the microcontroller still misbehaves. What official vendor document should you check next?"</strong><br /><em>Short answer:</em> The chip's <strong>Silicon Errata</strong> sheet for your exact silicon revision — known hardware bugs and official software workarounds are listed there.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Open a terminal in the lesson workspace and run the wafer geometry model: <code>node chay/emb-0-1-chip-lam-the-nao/01-wafer-die-count.mjs</code>. Then add a fifth entry in <code>examples</code> for a <code>15.0 x 15.0</code> mm die and observe how both <code>Full Dies</code> and <code>Area Used</code> change.</li>
  <li>Compile and run the Poisson yield model in C: <code>cc -std=c11 -Wall -O2 -o chay/emb-0-1-chip-lam-the-nao/02-yield-model chay/emb-0-1-chip-lam-the-nao/02-yield-model.c -lm</code> and run it. Next, double <code>defect_density</code> from <code>0.25</code> to <code>0.50</code>, recompile, and compare how hard the <code>Large Die (22x22mm)</code> yield drops compared with the <code>Small MCU (2.5x2.5mm)</code>.</li>
  <li>Run <code>node chay/emb-0-1-chip-lam-the-nao/03-litho-resolution.mjs</code> and compile/run <code>chay/emb-0-1-chip-lam-the-nao/04-binning-sim.c</code>. In <code>04-binning-sim.c</code>, add a 7th die with hex value <code>0xBF</code> to <code>wafer_dies</code> and predict which bin and active eFuse mask it receives before running.</li>
  <li>Build and run the Wokwi Arduino UNO LED sketch from the 🔌 section above and verify that both the external LED and onboard <code>L</code> LED blink while the Serial Monitor prints <code>PB5</code>.</li>
</ol>
<p><strong>Done when:</strong> you can explain from your own terminal outputs why doubling defect density barely hurts the 2.5 × 2.5 mm MCU yet devastates the 22 × 22 mm die, you correctly predicted the bin for <code>0xBF</code> (7 good cores → <code>Tier-B 6-core</code>), and your Wokwi LED blinks in sync with the Serial Monitor.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Wafer</span><span class="v">A thin, mirror-polished disc sliced from a single-crystal silicon ingot (typically 300 mm across for advanced chips).</span></div>
  <div class="kv"><span class="k">Die</span><span class="v">One individual rectangular integrated circuit cut from a wafer before packaging.</span></div>
  <div class="kv"><span class="k">Photolithography</span><span class="v">Printing microscopic circuit patterns onto light-sensitive photoresist using ultraviolet light through a photomask.</span></div>
  <div class="kv"><span class="k">DUV / EUV</span><span class="v">Deep Ultraviolet (193 nm ArF) and Extreme Ultraviolet (13.5 nm, ASML scanners) light sources used to shrink printed features.</span></div>
  <div class="kv"><span class="k">Doping</span><span class="v">Implanting controlled impurity atoms (such as phosphorus or boron) into silicon to create n-type and p-type regions.</span></div>
  <div class="kv"><span class="k">Yield</span><span class="v">The percentage of dies on a wafer that pass testing and work properly; drops rapidly as die area or defect density grows.</span></div>
  <div class="kv"><span class="k">Binning</span><span class="v">Testing and sorting dies by working cores or speed — using eFuses to disable faulty parts and sell lower tiers instead of scrapping them.</span></div>
  <div class="kv"><span class="k">ESD</span><span class="v">Electrostatic Discharge — a tiny static spark from a human hand that can puncture microscopic transistor insulation inside a chip.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chips begin as quartz sand (<code>SiO2</code>), reduced to metallurgical silicon, purified via the Siemens process, pulled into a single-crystal ingot (Czochralski method), and sliced into mirror-flat wafers (300 mm for advanced processes).</li>
  <li>Photolithography (193 nm DUV and 13.5 nm EUV), etching, ion-implantation doping (FEOL), and stacked copper wiring (BEOL) build a multi-storey microscopic city of switches one layer at a time.</li>
  <li>Modern node names like "7 nm" or "3 nm" are commercial generation labels, not literal transistor measurements; Moore's Law is an economic–engineering trend, not a law of physics.</li>
  <li>After fabrication, wafers are probed, binned (disabling faulty cores with eFuses), diced into individual dies, wire-bonded or flip-chip mounted into protective packages, and tested again — inside an Arduino UNO's black DIP-28 shell sits a tiny ATmega328P silicon die.</li>
  <li>Chipmaking spans a fragile global supply chain (EDA, fabless designers, ASML and material suppliers, foundries, OSATs), and large dies cost exponentially more because fewer fit per wafer and random defects hit larger areas far harder.</li>
  <li>Now that you know how silicon switches are physically manufactured, the next mystery is how simple on/off switches add numbers and run your code — continue straight to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">Lesson 0.2 — Why a chip can compute</a> (or cross-read <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization &amp; Architecture</a> for the university theory angle).</li>
</ul>

<a class="link-card" href="https://www.asml.com/en/technology" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">ASML — Lithography Technology Overview</span><span class="lc-sub">Official explanation of how DUV and EUV lithography scanners print nanometre-scale patterns on silicon wafers.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P Product Page</span><span class="lc-sub">Official manufacturer page for the Arduino UNO chip, including its datasheet, package options (DIP-28, TQFP-32), and silicon errata.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — Official Hardware Documentation</span><span class="lc-sub">Pinout diagram and hardware specifications linking the packaged ATmega328P pins to the UNO board headers.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 0.2 — Why a chip can compute</span><span class="lc-sub">From a single electric switch to MOSFETs, logic gates, binary adders, memory, and a working CPU.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Từ cát tới silic</span>
<h2>Mọi con chip đều bắt đầu từ cát thạch anh — và trở thành một thành phố nhiều tầng của hàng tỷ công tắc</h2>
<p class="lead">Hãy nhìn kỹ miếng nhựa đen hình chữ nhật nằm giữa board Arduino UNO — con vi điều khiển ATmega328P mà bạn đã gặp ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">IOT102 Bài 2.1</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Bài 2.2</a>. Gần như toàn bộ miếng nhựa đen đó chỉ là lớp vỏ bảo vệ và các chân kim loại. Ẩn ở chính giữa nó là một mảnh silic bé xíu cỡ vài milimet, được tinh luyện từ cát thạch anh bình thường rồi điêu khắc bằng ánh sáng cực tím. Trong bài này, bạn sẽ đi trọn hành trình từ hạt cát tới con chip hoàn chỉnh, tự chạy 4 mô phỏng số thật ngay trên máy tính để thấy vì sao chip lớn đắt gấp hàng trăm lần vi điều khiển nhỏ, và nối kiến thức nhà máy bán dẫn về đúng các chân cắm trên Arduino.</p>

<p>Nếu bạn chưa từng học hoá học hay vật lý bán dẫn, cứ yên tâm. Mọi công đoạn vật lý dưới đây đều có liên tưởng đời thường, và mọi thuật ngữ tiếng Anh đều được giải nghĩa tiếng Việt ngay lần đầu xuất hiện. Bạn <strong>chưa cần phần cứng thật</strong> — cả bốn chương trình tính toán chạy ngay bằng Node.js hoặc trình biên dịch C trên máy tính của bạn, còn bài kiểm tra sơ đồ chân chạy trên Wokwi ngay trên trình duyệt.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Cát thành silic tinh khiết</span><span class="lz-d">Cát thạch anh (SiO2) được khử bằng cacbon trong lò hồ quang điện, rồi tinh chế hoá học theo quy trình Siemens thành silic cấp điện tử.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Thỏi đơn tinh thể &amp; wafer</span><span class="lz-d">Silic nóng chảy được kéo thành một trụ đơn tinh thể hoàn hảo (phương pháp Czochralski), cắt lát mỏng và mài bóng như gương thành đĩa wafer tròn (phổ biến 300 mm cho chip tiên tiến).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Tạo transistor (FEOL)</span><span class="lz-d">Quang khắc (DUV hoặc EUV), khắc ăn mòn và cấy ion pha tạp tạo ra hàng triệu tới hàng tỷ công tắc siêu nhỏ trực tiếp trên bề mặt wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Đi dây kim loại (BEOL)</span><span class="lz-d">Hàng chục tầng dây đồng cách điện được đắp chồng lên trên tầng transistor như mạng lưới cầu vượt nhiều tầng để nối mạch lại với nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Kiểm wafer &amp; cắt die</span><span class="lz-d">Kim dò siêu nhỏ kiểm tra từng ô die hình chữ nhật ngay trên đĩa wafer, đánh dấu hoặc phân hạng vùng lỗi, rồi lưỡi cưa chính xác cắt rời từng mảnh die.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 6</span><span class="lz-t">Đóng gói &amp; kiểm thử cuối</span><span class="lz-d">Mỗi mảnh die sống được nối ra chân kim loại, bọc kín trong vỏ nhựa hoặc gốm để chịu được cầm nắm và hàn mạch, rồi kiểm tra lần cuối trước khi xuất xưởng.</span></div>
</div>

<h3>1. Từ cát thạch anh tới thỏi đơn tinh thể và đĩa wafer</h3>
<p>Vì sao chip lại bắt đầu từ cát? Vì cát thạch anh (<em>quartz sand</em>) chứa rất nhiều <strong>silic điôxít</strong> (<code>SiO2</code>) — một nguyên tử silic gắn với hai nguyên tử oxy. Silic là nguyên tố phổ biến thứ hai trong vỏ Trái Đất, và quan trọng hơn, nó là một chất <strong>bán dẫn</strong> (<em>semiconductor</em>): vật liệu có thể điều khiển để lúc thì chặn dòng điện, lúc thì cho dòng điện chạy qua bằng cách pha thêm lượng cực nhỏ nguyên tố khác và đặt điện áp lên nó (Chương 3, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">Bài 3.1</a> sẽ mổ xẻ sâu phần vật lý này).</p>

<p>Để biến đá/cát thạch anh thành đĩa silic làm chip phải qua ba bước tinh luyện và nuôi tinh thể cực kỳ khắt khe:</p>
<ul>
  <li><strong>Bước 1 — Silic cấp luyện kim (<em>metallurgical-grade silicon</em>):</strong> Người ta nung thạch anh (<code>SiO2</code>) cùng với cacbon (than, dăm gỗ) trong lò hồ quang điện nhiệt độ cực cao. Cacbon "giật" lấy oxy để bay ra thành khí cacbon monoxit, để lại silic thô. Hãy tưởng tượng giống như xát thóc ra gạo: vỏ trấu đã bỏ đi, trông giống gạo rồi, nhưng vẫn còn lẫn quá nhiều sạn và tạp chất để làm mạch điện tử.</li>
  <li><strong>Bước 2 — Silic cấp điện tử (<em>electronic-grade silicon</em>) bằng quy trình Siemens:</strong> Để lọc sạch gần như toàn bộ tạp chất, nhà máy cho silic thô phản ứng tạo hợp chất bay hơi <strong>trichlorosilane</strong> (<code>SiHCl3</code>), chưng cất nhiều lần để tách tạp chất, rồi kết tủa lại silic đa tinh thể siêu tinh khiết lên các thanh gia nhiệt. Độ tinh khiết lúc này đạt mức cực cao — trong hàng tỷ nguyên tử silic chỉ cho phép lọt vào một nhúm cực nhỏ nguyên tử lạ.</li>
  <li><strong>Bước 3 — Kéo thỏi đơn tinh thể bằng phương pháp Czochralski và cắt wafer:</strong> Silic siêu sạch ở bước 2 vẫn gồm vô số hạt tinh thể nhỏ xếp lộn xộn nhiều hướng; khi electron chạy qua ranh giới giữa các hạt tinh thể đó chúng bị tán xạ và làm hỏng đặc tính transistor. Vì vậy, người ta nấu chảy silic trong nồi thạch anh, nhúng một tinh thể mầm (<em>seed crystal</em>) vào mặt chất lỏng, rồi vừa xoay vừa kéo chậm lên trên. Toàn bộ khối silic đông đặc theo đúng trật tự lưới nguyên tử của tinh thể mầm, tạo thành một <strong>thỏi đơn tinh thể</strong> (<em>monocrystalline ingot / boule</em>) hình trụ bóng loáng. Hãy hình dung giống như kéo kẹo mạch nha, nhưng mọi nguyên tử đều tự xếp hàng thẳng tắp thành một mạng tinh thể duy nhất không đứt gãy.</li>
</ul>

<p>Sau khi nguội, thỏi hình trụ được mài tròn đúng đường kính, cắt bằng cưa dây kim cương thành những lát mỏng như tờ bìa gọi là <strong>wafer</strong> (đĩa silic), rồi đánh bóng hoá-cơ phẳng hơn bất kỳ chiếc gương soi nào trong nhà bạn. Với chip tiên tiến ngày nay, đường kính wafer tiêu chuẩn phổ biến là <strong>300 mm</strong> (to cỡ một chiếc bánh pizza lớn), trong khi nhiều nhà máy làm chip tương tự hoặc công suất vẫn dùng wafer nhỏ hơn như 200 mm.</p>


<p>Vì đĩa wafer hình tròn còn mỗi con chip — gọi là <strong>die</strong> (vi mạch trần) — lại hình vuông hoặc chữ nhật, bạn không thể phủ kín toàn bộ mặt đĩa. Nhà máy còn phải chừa một viền mép không in mạch (<em>edge exclusion</em> — vùng loại trừ mép) và các rãnh nhỏ giữa các ô die (<em>scribe line</em> — đường rãnh cưa) để lưỡi cưa đi qua về sau. Hãy tự nhìn tận mắt bài toán hình học này bằng một mô phỏng Node.js chạy thật trên máy tính của bạn.</p>

<p>Mở hoặc chạy tệp <code>chay/emb-0-1-chip-lam-the-nao/01-wafer-die-count.mjs</code> bằng lệnh <code>node</code>. Các con số dưới đây là <em>ví dụ với giả định hình học</em> (wafer 300 mm, viền mép 3,0 mm, rãnh cưa 0,1 mm và bốn cỡ die minh hoạ) để bạn thấy rõ sự đánh đổi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-wafer-die-count.mjs</span>
<span class="tok-comment">// Mô phỏng xếp die vuông lên đĩa wafer tròn 300 mm (ví dụ với giả định hình học)</span>

const WAFER_DIAMETER_MM = 300;
const EDGE_EXCLUSION_MM = 3.0; <span class="tok-comment">// vùng mép không in chip (ví dụ giả định)</span>
const SCRIBE_LINE_MM = 0.1;    <span class="tok-comment">// rãnh lưỡi cưa cắt giữa các die (ví dụ giả định)</span>

function simulateWafer(dieW, dieH) {
  const usableR = WAFER_DIAMETER_MM / 2 - EDGE_EXCLUSION_MM;
  const pitchX = dieW + SCRIBE_LINE_MM;
  const pitchY = dieH + SCRIBE_LINE_MM;
  const halfCols = Math.ceil(usableR / pitchX);
  const halfRows = Math.ceil(usableR / pitchY);

  let fullDies = 0;
  let partialEdgeDies = 0;
  const grid = [];

  for (let r = -halfRows; r &lt;= halfRows; r++) {
    let rowStr = '';
    for (let c = -halfCols; c &lt;= halfCols; c++) {
      const x0 = c * pitchX - dieW / 2;
      const y0 = r * pitchY - dieH / 2;
      const corners = [
        [x0, y0],
        [x0 + dieW, y0],
        [x0, y0 + dieH],
        [x0 + dieW, y0 + dieH],
      ];
      let inside = 0;
      for (const [x, y] of corners) {
        if (x * x + y * y &lt;= usableR * usableR) inside++;
      }
      if (inside === 4) {
        fullDies++;
        rowStr += '#';
      } else if (inside &gt; 0) {
        partialEdgeDies++;
        rowStr += '.';
      } else {
        rowStr += ' ';
      }
    }
    if (rowStr.trim().length &gt; 0) grid.push(rowStr.trimEnd());
  }

  const waferArea = Math.PI * (WAFER_DIAMETER_MM / 2) ** 2;
  const usedArea = fullDies * dieW * dieH;
  const utilPct = (usedArea / waferArea) * 100;
  return { fullDies, partialEdgeDies, utilPct, grid };
}

const examples = [
  { name: 'Small MCU (example)', w: 2.5, h: 2.5 },
  { name: 'Wi-Fi MCU (example)', w: 5.0, h: 5.0 },
  { name: 'Mobile SoC (example)', w: 10.0, h: 10.0 },
  { name: 'Large CPU/GPU (example)', w: 22.0, h: 22.0 },
];

console.log('=== 300 mm Wafer Die-Count Model (example geometry assumptions) ===');
console.log('Die Type                | Size (mm)   | Full Dies | Edge Cut | Area Used');
console.log('------------------------+-------------+-----------+----------+----------');

let lastResult = null;
for (const ex of examples) {
  const res = simulateWafer(ex.w, ex.h);
  lastResult = { ex, res };
  const sizeStr = &#96;&#36;{ex.w.toFixed(1)} x &#36;{ex.h.toFixed(1)}&#96;;
  console.log(
    &#96;&#36;{ex.name.padEnd(23)} | &#36;{sizeStr.padEnd(11)} | &#36;{String(res.fullDies).padStart(9)} | &#36;{String(res.partialEdgeDies).padStart(8)} | &#36;{res.utilPct.toFixed(1).padStart(8)}%&#96;
  );
}

console.log('&#92;nMap for 22.0 x 22.0 mm dies on 300 mm wafer (# = usable die, . = wasted edge):');
for (const line of lastResult.res.grid) {
  console.log('  ' + line);
}</code></pre>

<div class="out">=== 300 mm Wafer Die-Count Model (example geometry assumptions) ===
Die Type                | Size (mm)   | Full Dies | Edge Cut | Area Used
------------------------+-------------+-----------+----------+----------
Small MCU (example)     | 2.5 x 2.5   |      9805 |      440 |     86.7%
Wi-Fi MCU (example)     | 5.0 x 5.0   |      2493 |      232 |     88.2%
Mobile SoC (example)    | 10.0 x 10.0 |       597 |      120 |     84.5%
Large CPU/GPU (example) | 22.0 x 22.0 |       113 |       56 |     77.4%

Map for 22.0 x 22.0 mm dies on 300 mm wafer (# = usable die, . = wasted edge):
        ...
     ....#....
    ..#######..
   ..#########..
   .###########.
   .###########.
  ..###########..
  .#############.
  ..###########..
   .###########.
   .###########.
   ..#########..
    ..#######..
     ....#....
        ...</div>

<p>Đọc kỹ bảng output đó. Trên CÙNG một đĩa wafer 300 mm, một con vi điều khiển nhỏ cỡ 2,5 × 2,5 mm xếp được tới <strong>9.805</strong> die trọn vẹn, trong khi một bộ xử lý lớn 22 × 22 mm chỉ xếp được đúng <strong>113</strong> die — và nhìn dãy dấu chấm <code>.</code> chạy quanh viền tròn kia: 56 mảnh bị cạnh tròn cắt lẹm buộc phải bỏ đi. Đây mới chỉ là manh mối đầu tiên về giá chip; sang Mục 4 bạn sẽ thấy yếu tố lỗi bụi còn khuếch đại khoảng cách này mạnh hơn nữa.</p>

<h3>2. Quang khắc (DUV, EUV), khắc, pha tạp và kim loại hoá — dựng thành phố vi mô</h3>
<p>Trước khi bước vào phòng máy quang khắc, vài mốc lịch sử ngắn sẽ giúp bạn hiểu <em>vì sao</em> người ta in chip thay vì hàn tay từng linh kiện. Tháng 12/1947, John Bardeen và Walter Brattain (trong nhóm do William Shockley phụ trách) chế tạo ra chiếc <strong>transistor</strong> (linh kiện bán dẫn đóng ngắt/khuếch đại) tiếp điểm điểm đầu tiên tại Bell Labs — cả ba nhận giải Nobel Vật lý năm 1956. Năm 1958, Jack Kilby (Texas Instruments) tạo ra mạch tích hợp đầu tiên, và năm 1959 Robert Noyce (Fairchild Semiconductor) phát minh ra mạch tích hợp <strong>phẳng</strong> (<em>planar IC</em>) dùng mặt nạ ánh sáng để in hàng loạt linh kiện trên cùng một phiến silic. Cũng trong năm 1959, Mohamed Atalla và Dawon Kahng tại Bell Labs phát minh ra <strong>MOSFET</strong> (transistor hiệu ứng trường kim loại–oxit–bán dẫn) — kiểu công tắc nền tảng của hầu hết chip ngày nay. Tới năm 1971, <strong>Intel 4004</strong> ra đời: vi xử lý thương mại một chip đầu tiên, tích hợp khoảng <strong>2.300 transistor</strong> trên quy trình 10 µm.</p>

<p>Làm sao nhà máy in được hàng triệu tới hàng tỷ công tắc lên một tấm wafer mà không đặt tay từng cái? Câu trả lời là <strong>quang khắc</strong> (<em>photolithography</em> — nghĩa đen là "in lên đá bằng ánh sáng"). Hãy liên tưởng đời thường: quang khắc giống hệt như <strong>in ảnh qua phim âm bản hoặc sơn hình lên tường qua một tấm khuôn tô (stencil) lên lớp keo nhạy sáng</strong>. Bạn phủ đều lên wafer một lớp keo nhạy sáng gọi là <strong>chất cản quang</strong> (<em>photoresist</em>), chiếu ánh sáng cực tím xuyên qua một tấm bản vẽ kính siêu chuẩn gọi là <strong>mặt nạ quang</strong> (<em>photomask / reticle</em>) để thu nhỏ hoa văn xuống hàng nghìn lần, tráng rửa phần keo bị mềm ra, rồi khắc hoặc cấy tạp chất vào đúng chỗ silic lộ thiên. Cả quy trình diễn ra trong <strong>phòng sạch</strong> (<em>cleanroom</em>) lọc bụi liên tục, lặp đi lặp lại hàng chục đến hơn một trăm lần cho từng tầng mạch.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phủ màng / Oxy hoá</span><span class="lz-d">Nuôi hoặc phủ một lớp màng siêu mỏng (oxit cách điện SiO2, kim loại hoặc silic đa tinh thể) đều khắp mặt wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phủ chất cản quang</span><span class="lz-d">Quay ly tâm để trải đều một lớp dung dịch nhạy sáng (photoresist) lên toàn bộ bề mặt wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chiếu sáng (DUV / EUV)</span><span class="lz-d">Máy quét chiếu tia cực tím qua mặt nạ photomask, thu nhỏ bản vẽ lên từng ô die rồi dịch chuyển đều khắp đĩa wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tráng rửa hiện hình</span><span class="lz-d">Dung dịch tráng rửa hoà tan phần keo đã đổi tính chất, để lộ hoa văn khuôn tô trên mặt wafer.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khắc hoặc pha tạp</span><span class="lz-d">Plasma/hoá chất ăn mòn chỗ lộ thiên (khắc), hoặc máy cấy ion bắn nguyên tử tạp chất (phốt pho, bo) vào đúng vùng silic hở.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Bóc keo &amp; lặp lại</span><span class="lz-d">Rửa sạch lớp keo còn sót, mài phẳng mặt tầng (CMP), rồi lặp lại chu trình này cho tầng mạch tiếp theo.</span></div>
</div>

<p>Bốn công đoạn kỹ thuật cốt lõi trong vòng lặp trên quyết định cấu trúc bên trong chip:</p>
<ul>
  <li><strong>Quang khắc (<em>Photolithography</em>) — DUV và EUV:</strong> Ánh sáng có hiện tượng nhiễu xạ (bẻ cong quanh mép vật cản), nên bạn không thể in nét sắc nhỏ hơn nhiều so với bước sóng ánh sáng — giống như không thể dùng con lăn sơn tường to bản để viết chữ mảnh như sợi tóc. Các nhà máy phổ biến dùng tia cực tím sâu <strong>DUV</strong> (<em>Deep Ultraviolet</em>) laser ArF bước sóng <strong>193 nm</strong>, và có biến thể <strong>ngâm nước</strong> (<em>immersion lithography</em> — cho một lớp nước siêu tinh khiết vào khe giữa thấu kính cuối và wafer để tăng độ nét). Với chip tiên tiến nhất, ngành bán dẫn buộc phải chuyển sang tia cực tím cực ngắn <strong>EUV</strong> (<em>Extreme Ultraviolet</em>) bước sóng <strong>13,5 nm</strong> — ngắn hơn gấp mười bốn lần! Vì tia 13,5 nm bị cả thuỷ tinh lẫn không khí hấp thụ sạch, buồng máy EUV phải hút chân không và dẫn tia bằng hệ gương phản xạ siêu phẳng thay cho thấu kính. Hiện nay trên toàn thế giới, chỉ duy nhất hãng <strong>ASML</strong> (Hà Lan) sản xuất được máy quét EUV thương mại.</li>
  <li><strong>Khắc (<em>Etching</em>):</strong> Dùng hoá chất ướt hoặc khí ion hoá (<strong>khắc khô bằng plasma</strong> — <em>dry etching</em>) để ăn mòn chính xác các vùng không được keo che phủ, tạo thành rãnh, trụ và lỗ tiếp xúc cỡ nanomet.</li>
  <li><strong>Pha tạp (<em>Doping / Ion implantation</em>):</strong> Silic tinh khiết dẫn điện rất kém. Nhà máy dùng máy gia tốc bắn có kiểm soát các nguyên tử tạp chất (như phốt pho hoặc bo) vào đúng vùng lộ thiên của silic để tạo bán dẫn loại n và loại p — nền tảng của diode và công tắc MOSFET (bạn sẽ học kỹ electron, lỗ trống và tiếp giáp PN ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">Bài 3.1</a>).</li>
  <li><strong>Kim loại hoá (<em>Metallisation</em>):</strong> Phần tạo ra các transistor ngay trên nền silic gọi là <strong>FEOL</strong> (<em>Front-End-of-Line</em> — công đoạn đầu dây chuyền). Nhưng hàng triệu transistor đứng rời nhau chưa làm được gì cho tới khi được nối dây. Ở công đoạn <strong>BEOL</strong> (<em>Back-End-of-Line</em> — công đoạn cuối dây chuyền), nhà máy điền đồng vào các rãnh ngang và các lỗ xuyên thẳng đứng gọi là <strong>via</strong>, ngăn cách bằng lớp cách điện, chồng hàng chục tầng lên nhau hệt như hệ thống cầu vượt cao tốc nhiều tầng nằm phía trên khu nhà mặt đất.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vỏ đóng gói &amp; chân</span><span class="lz-v">Thân nhựa epoxy, khung dẫn kim loại và dây nối (hoặc bi hàn flip-chip) đưa tín hiệu từ mảnh die siêu nhỏ ra chân mà tay người và mỏ hàn chạm được.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp bảo vệ &amp; pad</span><span class="lz-v">Màng chắn trên cùng chống ẩm/oxy hoá, chừa các ô kim loại hở (pad) quanh mép để kim đo chạm thử và gắn dây nối.</span></div>
  <div class="lz-layer"><span class="lz-k">BEOL (các tầng dây)</span><span class="lz-v">Nhiều tầng dây đồng và lỗ nối dọc (via) dẫn nguồn, xung nhịp và tín hiệu giữa các khối mạch — dây to ở tầng trên, dây siêu mảnh ở tầng sát đáy.</span></div>
  <div class="lz-layer"><span class="lz-k">FEOL (tầng transistor)</span><span class="lz-v">Hàng triệu tới hàng tỷ công tắc MOSFET cực nhỏ tạo trực tiếp trên vùng silic pha tạp và lớp oxit cực cổng siêu mỏng.</span></div>
  <div class="lz-layer"><span class="lz-k">Nền wafer silic</span><span class="lz-v">Tấm đơn tinh thể silic cứng vững làm bệ đỡ cơ học và nền điện học cho toàn bộ công trình.</span></div>
</div>


<p>Hãy kiểm chứng vật lý của DUV so với EUV bằng một phép tính chạy thật. Trong quang học, kích thước chi tiết nhỏ nhất (<em>Critical Dimension</em>, <code>CD</code>) in được trong một lần chiếu tuân theo <strong>tiêu chuẩn Rayleigh</strong>: <code>CD = k1 * lambda / NA</code>, trong đó <code>lambda</code> là bước sóng ánh sáng, <code>NA</code> (<em>Numerical Aperture</em> — khẩu độ số) đo độ mở gom sáng của thấu kính/gương, còn <code>k1</code> là hệ số quy trình (có giới hạn vật lý <em>dưới</em> là 0,25 cho một lần chiếu đơn: <code>k1 &lt; 0,25</code> chỉ đạt được khi dùng multi-patterning; quy trình thực tế thường 0,3–0,4, tức <code>CD &gt;= 0,25 * lambda / NA</code>). Chạy <code>03-litho-resolution.mjs</code> với bước sóng thật (193 nm cho DUV ArF và 13,5 nm cho EUV) cùng các tham số <code>NA</code>, <code>k1</code> minh hoạ vật lý:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-litho-resolution.mjs</span>
<span class="tok-comment">// Minh hoạ công thức giới hạn phân giải quang khắc Rayleigh: CD = k1 * lambda / NA</span>
<span class="tok-comment">// Bước sóng thực tế (DUV ArF 193 nm, EUV 13.5 nm); k1 và NA là tham số minh hoạ vật lý.</span>

const systems = [
  { name: 'DUV ArF Dry (193 nm)',        lambdaNm: 193.0, na: 0.85, k1: 0.35 },
  { name: 'DUV ArF Immersion (193 nm)',  lambdaNm: 193.0, na: 1.35, k1: 0.30 },
  { name: 'EUV Standard (13.5 nm)',      lambdaNm:  13.5, na: 0.33, k1: 0.35 },
  { name: 'EUV High-NA (13.5 nm)',       lambdaNm:  13.5, na: 0.55, k1: 0.35 },
];

console.log('=== Rayleigh Single-Exposure Limit: CD = k1 * lambda / NA ===');
console.log('Lithography Step           | Lambda    |  NA  |  k1  | Min CD (nm) | Shrink vs Dry');
console.log('---------------------------+-----------+------+------+-------------+--------------');

const dryCd = (systems[0].k1 * systems[0].lambdaNm) / systems[0].na;

for (const s of systems) {
  const cd = (s.k1 * s.lambdaNm) / s.na;
  const shrink = dryCd / cd;
  console.log(
    &#96;&#36;{s.name.padEnd(26)} | &#36;{s.lambdaNm.toFixed(1).padStart(6)} nm | &#36;{s.na.toFixed(2)} | &#36;{s.k1.toFixed(2)} | &#36;{cd.toFixed(1).padStart(8)} nm | &#36;{shrink.toFixed(1).padStart(11)}x&#96;
  );
}</code></pre>

<div class="out">=== Rayleigh Single-Exposure Limit: CD = k1 * lambda / NA ===
Lithography Step           | Lambda    |  NA  |  k1  | Min CD (nm) | Shrink vs Dry
---------------------------+-----------+------+------+-------------+--------------
DUV ArF Dry (193 nm)       |  193.0 nm | 0.85 | 0.35 |     79.5 nm |         1.0x
DUV ArF Immersion (193 nm) |  193.0 nm | 1.35 | 0.30 |     42.9 nm |         1.9x
EUV Standard (13.5 nm)     |   13.5 nm | 0.33 | 0.35 |     14.3 nm |         5.6x
EUV High-NA (13.5 nm)      |   13.5 nm | 0.55 | 0.35 |      8.6 nm |         9.3x</div>

<p>Chỉ một bảng số đó đã tóm gọn hàng chục năm nỗ lực của cả ngành bán dẫn. Dù đã dùng mẹo ngâm nước (đẩy <code>NA</code> vượt 1), một lần chiếu DUV vẫn chạm tường ở vài chục nanomet (nhà máy từng phải dùng kỹ thuật chiếu chồng nhiều mặt nạ rất tốn kém gọi là multi-patterning). Chuyển sang EUV 13,5 nm lập tức thu nhỏ kích thước nét in đơn xuống hơn 5 lần so với DUV khô, ngay cả khi <code>NA</code> nhỏ hơn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tên tiến trình "3 nm" hay "7 nm" KHÔNG phải kích thước thật của một con transistor.</strong> Người mới học (và rất nhiều bài báo công nghệ) thường tưởng "chip 3 nm" nghĩa là mỗi transistor rộng đúng 3 nanomet. Chuyện đó từng gần đúng hàng chục năm trước, khi tên tiến trình gắn với chiều dài cực cổng (gate length) của transistor. Ngày nay, các cái tên "7 nm", "5 nm", "3 nm" chỉ là <em>tên thương mại</em> để gọi các thế hệ công nghệ mới hơn (mật độ cao hơn, nhanh hơn hoặc ít tốn điện hơn) — KHÔNG có chi tiết vật lý cụ thể nào trên transistor đo đúng 3 nm cả. Tương tự, <strong>định luật Moore</strong> (bài báo năm 1965 của Gordon Moore trên tạp chí <em>Electronics</em>, đến năm 1975 được ông chỉnh thành mật độ transistor gấp đôi sau mỗi khoảng 2 năm) là một quan sát kinh tế–kỹ thuật, chứ không phải định luật vật lý bất biến.</p></div>

<h3>3. Kiểm wafer, cắt die, đóng gói, kiểm thử — và bên trong con chip Arduino của bạn</h3>
<p>Khi đĩa wafer hoàn tất mọi tầng FEOL và BEOL, nó trông như một tấm gương óng ánh màu cầu vồng chia thành hàng trăm hay hàng nghìn ô chip giống hệt nhau. Nhưng bạn vẫn chưa thể cắm nó lên breadboard. Bốn bước hậu kỳ sau đây mới tạo ra con chip bạn cầm trên tay:</p>
<ol>
  <li><strong>Kiểm wafer (<em>Wafer probing / wafer sort</em>):</strong> Đóng gói tốn tiền nên nhà máy không bao giờ đóng gói một mảnh die đã chết. Máy dò tự động hạ một thẻ gắn hàng trăm mũi kim siêu nhỏ chạm trực tiếp vào các pad tiếp xúc trên từng ô die, cấp điện và chạy bài kiểm tra ngay khi die còn nằm trên wafer. Ô nào tốt hay lỗi được lưu vào một bản đồ số gọi là <em>wafer map</em>.</li>
  <li><strong>Phân hạng chip (<em>Binning</em>):</strong> Nếu một con chip 8 lõi chỉ dính một hạt bụi làm hỏng đúng 1 lõi, trong khi 7 lõi còn lại chạy hoàn hảo thì sao? Vứt bỏ cả mảnh die sẽ lỗ nặng. Thay vào đó, nhà máy kích hoạt các cầu chì điện tử dùng một lần gọi là <strong>eFuse</strong> để khoá vĩnh viễn lõi bị lỗi (và đôi khi tắt thêm 1 lõi nữa cho đối xứng), rồi bán chính mảnh silic đó thành phiên bản 6 lõi giá mềm hơn!</li>
  <li><strong>Cắt die (<em>Dicing</em>):</strong> Đĩa wafer được dán lên một màng nhựa căng rồi dùng lưỡi cưa kim cương siêu mỏng (hoặc tia laser) cắt dọc theo các đường rãnh cưa (<em>scribe line</em>) để tách thành từng mảnh die riêng rẽ.</li>
  <li><strong>Đóng gói (<em>Packaging</em>) và kiểm thử cuối (<em>Final test</em>):</strong> Tay máy gắp từng mảnh die tốt đặt lên một khung dẫn kim loại (<strong>leadframe</strong>) hoặc một đế mạch mini (<strong>substrate</strong>). Những sợi dây vàng hoặc đồng mảnh hơn sợi tóc (<strong>wire bonding</strong> — hàn dây) — hoặc các hạt bi thiếc hàn úp mặt (<strong>flip-chip</strong>) — nối các pad vi mô trên die ra các chân kim loại bên ngoài. Sau đó, vỏ nhựa epoxy nóng chảy được đúc bọc kín, tên chip được khắc laser lên mặt trên, và con chip đóng gói hoàn chỉnh qua vòng kiểm thử cuối cùng về điện áp, tốc độ và nhiệt độ trước khi xuất xưởng.</li>
</ol>

<p>Hãy mô phỏng ngay bước kiểm wafer và <strong>phân hạng bằng eFuse</strong> bằng ngôn ngữ C chuẩn — đúng ngôn ngữ bạn sẽ dùng viết firmware nhúng ở các chương sau. Trước khi đọc mã, nắm nhanh 3 cú pháp C nhúng rất hay gặp có mặt trong chương trình này:</p>
<ul>
  <li><code>uint8_t</code> (từ thư viện <code>&lt;stdint.h&gt;</code>): kiểu số nguyên không dấu <em>chắc chắn</em> rộng đúng 8 bit (giá trị 0 tới 255). Ở đây mỗi bit đại diện cho một lõi CPU (<code>1</code> = lõi tốt, <code>0</code> = lõi lỗi).</li>
  <li><code>(mask &gt;&gt; i) &amp; 1U</code>: dịch bit thứ <code>i</code> sang phải về vị trí 0 rồi thực hiện phép AND với <code>1</code> để kiểm tra lõi thứ <code>i</code> có sống hay không.</li>
  <li><code>enabled |= (uint8_t)(1U &lt;&lt; i)</code>: bật bit thứ <code>i</code> lên <code>1</code> trong mặt nạ eFuse kích hoạt mà không làm ảnh hưởng các bit còn lại.</li>
</ul>

<pre><code class="language-c"><span class="tok-comment">/* 04-binning-sim.c
 * Mô phỏng bước kiểm wafer và phân hạng chip (binning) bằng mặt nạ bit 8 lõi.
 * Biên dịch: cc -std=c11 -Wall -O2 -o 04-binning-sim 04-binning-sim.c
 */</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static int count_good_cores(uint8_t mask) {
    int count = 0;
    for (int i = 0; i &lt; 8; i++) {
        if ((mask &gt;&gt; i) &amp; 1U) {
            count++;
        }
    }
    return count;
}

static uint8_t fuse_to_target(uint8_t raw_mask, int target_cores) {
    uint8_t enabled = 0;
    int kept = 0;
    for (int i = 0; i &lt; 8 &amp;&amp; kept &lt; target_cores; i++) {
        if ((raw_mask &gt;&gt; i) &amp; 1U) {
            enabled |= (uint8_t)(1U &lt;&lt; i);
            kept++;
        }
    }
    return enabled;
}

static void print_bits8(uint8_t v) {
    for (int i = 7; i &gt;= 0; i--) {
        putchar(((v &gt;&gt; i) &amp; 1U) ? '1' : '0');
    }
}

int main(void) {
    <span class="tok-comment">/* 6 con die 8 lõi sau bước kiểm wafer: bit 1 = lõi tốt, bit 0 = lõi hỏng */</span>
    const uint8_t wafer_dies[6] = {
        0xFF, <span class="tok-comment">/* 11111111: cả 8 lõi tốt */</span>
        0xFD, <span class="tok-comment">/* 11111101: hỏng lõi 1 */</span>
        0xDB, <span class="tok-comment">/* 11011011: hỏng lõi 2 và 5 */</span>
        0x7E, <span class="tok-comment">/* 01111110: hỏng lõi 0 và 7 */</span>
        0x35, <span class="tok-comment">/* 00110101: chỉ còn 4 lõi tốt */</span>
        0x11, <span class="tok-comment">/* 00010001: chỉ còn 2 lõi tốt */</span>
    };

    printf("=== Wafer Test &amp; eFuse Binning Simulation (8-core Die Example) ===&#92;n");
    printf("Die | Raw Mask | Good | Assigned Bin    | Active eFuse Mask&#92;n");
    printf("----+----------+------+-----------------+------------------&#92;n");

    for (int d = 0; d &lt; 6; d++) {
        uint8_t raw = wafer_dies[d];
        int good = count_good_cores(raw);
        const char *bin_name = "SCRAP (discard)";
        uint8_t final_mask = 0x00;

        if (good == 8) {
            bin_name = "Tier-A 8-core";
            final_mask = fuse_to_target(raw, 8);
        } else if (good &gt;= 6) {
            bin_name = "Tier-B 6-core";
            final_mask = fuse_to_target(raw, 6);
        } else if (good &gt;= 4) {
            bin_name = "Tier-C 4-core";
            final_mask = fuse_to_target(raw, 4);
        }

        printf("#%02d | ", d + 1);
        print_bits8(raw);
        printf(" | %4d | %-15s | ", good, bin_name);
        print_bits8(final_mask);
        printf(" (0x%02X)&#92;n", final_mask);
    }
    return 0;
}</code></pre>

<div class="out">=== Wafer Test &amp; eFuse Binning Simulation (8-core Die Example) ===
Die | Raw Mask | Good | Assigned Bin    | Active eFuse Mask
----+----------+------+-----------------+------------------
#01 | 11111111 |    8 | Tier-A 8-core   | 11111111 (0xFF)
#02 | 11111101 |    7 | Tier-B 6-core   | 01111101 (0x7D)
#03 | 11011011 |    6 | Tier-B 6-core   | 11011011 (0xDB)
#04 | 01111110 |    6 | Tier-B 6-core   | 01111110 (0x7E)
#05 | 00110101 |    4 | Tier-C 4-core   | 00110101 (0x35)
#06 | 00010001 |    2 | SCRAP (discard) | 00000000 (0x00)</div>

<p>Nhìn Die #02 kìa: hỏng 1 lõi không làm nó bị vứt đi — mặt nạ eFuse tắt lõi lỗi <em>kèm thêm 1 lõi vẫn đang tốt</em> để cứu nó thành sản phẩm <code>Tier-B 6-core</code> chạy ổn định (<code>0x7D</code>). Vì sao phải tắt cả một lõi tốt? Vì bin Tier-B bán đúng 6 lõi (mọi chiếc cùng SKU phải đồng nhất), nên die có 7 lõi tốt vẫn phải khoá 1 lõi để đủ cấu hình 6. Đây là mô hình đơn giản hoá: hãng thật thường chọn lõi theo cặp hoặc theo cụm. Chỉ Die #06 (chỉ còn 2 lõi sống) mới bị loại bỏ.</p>

<p><strong>Bên trong con chip Arduino của bạn (nối từ IOT102 2.2):</strong> ↪ Đã học ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 Bài 2.2</a>: con ATmega328P trên Arduino UNO R3 có 32 KB Flash, 2 KB SRAM, 1 KB EEPROM, xung nhịp 16 MHz, 14 chân số và ADC 10 bit (nguồn: datasheet Microchip ATmega328P + tài liệu Arduino UNO R3). Về mặt vật lý, nếu bạn hoà tan lớp vỏ nhựa đen của chiếc vỏ 28 chân kiểu <strong>DIP-28</strong> (<em>Dual In-line Package</em> — hai hàng chân xuyên lỗ) trên board UNO, bạn sẽ thấy miếng die silic thật ở chính giữa bé xíu so với thân nhựa bên ngoài. Các sợi dây nối mảnh toả từ các pad kim loại quanh mép die ra khung dẫn kim loại, rồi chìa ra thành 28 chân cắm vào đế trên UNO. Khi code của bạn bật bit <code>PB5</code> trong thanh ghi <code>PORTB</code> lên <code>1</code>, các transistor bên trong miếng die bé xíu ấy sẽ nối chân vật lý số 19 của vỏ DIP-28 lên 5 V — và đường đồng trên mạch in Arduino UNO dẫn tiếp tín hiệu đó ra chân cắm <strong>D13</strong> cùng đèn LED tích hợp. Ở những board UNO dùng chip vuông dẹt hàn dán kiểu <strong>TQFP-32</strong>, bên trong vẫn là <em>cùng một miếng die ATmega328P</em>, chỉ khác chiếc áo vỏ đóng gói bên ngoài! <strong>Số chân vật lý phụ thuộc gói:</strong> PB5/SCK là chân 19 ở DIP-28 nhưng là chân 17 ở TQFP-32; còn tên PB5 và D13 thì không đổi.</p>


<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phóng tĩnh điện (ESD) từ đầu ngón tay có thể giết chết con chip trong âm thầm.</strong> Bên trong chip hiện đại, lớp oxit cách điện ở cực cổng transistor mỏng chỉ vài lớp nguyên tử. Khi bạn đi lại trong phòng điều hoà hay kéo ghế, cơ thể tích sẵn điện tích tĩnh. Chạm tay trần thẳng vào chân chip trên bộ kit mượn ở thư viện trường có thể tạo một tia tĩnh điện <strong>ESD</strong> (<em>Electrostatic Discharge</em> — phóng tĩnh điện) cực nhỏ — nhỏ hơn cả ngưỡng tay người cảm thấy giật — nhưng vẫn đủ đánh thủng lớp cách điện siêu mỏng ấy. Có khi chip chết ngay; tệ hơn là chip bị "tổn thương ngầm", lúc chạy lúc treo ngay hôm bảo vệ đồ án. <strong>Cách phòng:</strong> chạm tay vào khung kim loại nối đất (vỏ máy tính để bàn, chân bàn kim loại) trước khi cầm mạch, luôn cầm vào mép board thay vì chạm chân chip, và cất chip rời trong túi chống tĩnh điện (túi ESD) hoặc xốp dẫn điện. Cầm mép board vẫn chưa đủ: phải tự xả điện (chạm đất) <em>trước</em> rồi mới nhấc board. Ở bàn làm việc đúng chuẩn, hãy đeo dây đeo cổ tay chống tĩnh điện và làm việc trên thảm chống tĩnh điện. Dây nối đất qua điện trở khoảng 1 MΩ chứ không nối trực tiếp, để nếu bạn chạm nhầm vào nguồn đang cấp điện thì dòng qua người bị hạn chế ở mức vô hại.</p></div>

<h3>4. Nhà máy (fab), chuỗi cung ứng toàn cầu — và vì sao chip đắt, khó làm</h3>
<p>Không một công ty đơn lẻ và không một quốc gia duy nhất nào tự làm hết mọi công đoạn của một con chip tiên tiến. Ngành bán dẫn vận hành trên một trong những chuỗi cung ứng toàn cầu phức tạp nhất lịch sử:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phần mềm thiết kế EDA &amp; lõi IP</div><div class="lz-nsub">Phần mềm chuyên dụng (Synopsys, Cadence) và các thiết kế lõi xử lý sẵn có (như lõi ARM) giúp vẽ và kiểm chứng mạch hàng tỷ transistor trước khi đưa đi sản xuất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Công ty thiết kế không có nhà máy (Fabless)</div><div class="lz-nsub">Những công ty chỉ thiết kế chip rồi gửi bản vẽ đi thuê đúc (như Apple, NVIDIA, Qualcomm, AMD, hay Espressif — hãng làm ESP32).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Máy móc &amp; vật liệu siêu tinh khiết</div><div class="lz-nsub">Máy quang khắc (ASML Hà Lan cho EUV), máy khắc/phủ màng, đĩa wafer trắng và hoá chất siêu tinh khiết đến từ các hãng chuyên sâu tại châu Âu, Nhật Bản, Mỹ và châu Á.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhà máy đúc (Foundry / Fab) &amp; IDM</div><div class="lz-nsub">Foundry thuần đúc (TSMC, Samsung Foundry, GlobalFoundries, UMC) nhận gia công cho khách fabless; còn các hãng IDM (Integrated Device Manufacturer như Intel, Texas Instruments, Microchip, STMicroelectronics) vừa tự thiết kế vừa tự vận hành nhà máy cho nhiều dòng sản phẩm của mình.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đóng gói &amp; kiểm thử chuyên biệt (OSAT)</div><div class="lz-nsub">Các nhà máy chuyên cắt die, đóng gói và kiểm thử cuối (ASE, Amkor và mạng lưới cơ sở lắp ráp/kiểm thử tại Đông Nam Á, trong đó có nhà máy lắp ráp và kiểm thử của Intel tại TP.HCM).</div></div></div>
</div>

<p>Giờ tới câu hỏi ai mới học cũng thắc mắc: <strong>vì sao một con vi điều khiển nhỏ giá rất rẻ, còn CPU máy tính hay GPU AI lại đắt gấp hàng trăm đến hàng nghìn lần?</strong> Có hai lý do toán học chồng lên nhau — và chương trình C thứ hai sẽ chứng minh cả hai chỉ trong một bảng kết quả.</p>

<p>Giả sử hạt bụi siêu nhỏ hoặc khuyết tật tinh thể rơi ngẫu nhiên lên mặt wafer với mật độ trung bình <code>D0</code> (số lỗi trên mỗi cm²). Trong kỹ thuật sản xuất bán dẫn, một mô hình cơ bản kinh điển gọi là <strong>mô hình hiệu suất Poisson</strong> (<em>Poisson yield model</em>) ước lượng tỷ lệ die sống sót thoát khỏi lỗi chí mạng: <code>Yield = exp(-Area * D0)</code>, trong đó <code>Area</code> tính bằng cm² (là diện tích một <em>con die</em>, không phải diện tích wafer) và <code>D0</code> tính bằng lỗi/cm². <strong>Tính tay thử:</strong> die 22 × 22 mm = 2,2 cm × 2,2 cm = 4,84 cm²; với <code>D0 = 0,25</code> số mũ là 4,84 × 0,25 = 1,21, nên Yield = e<sup>-1,21</sup> ≈ 0,30, tức chỉ khoảng 30% die cỡ đó không dính lỗi. Chú ý hàm mũ âm! Một con die càng to thì không chỉ xếp được ít bản sao hơn trên đĩa 300 mm, mà còn trở thành <em>một tấm bia to hơn hẳn</em> cho hạt bụi rơi trúng.</p>

<p>Xem chương trình <code>02-yield-model.c</code> dưới đây. Tiện thể làm quen thêm hai cú pháp C nhúng rất phổ biến: <code>typedef struct { ... } DieSpec;</code> gom các thuộc tính của một loại chip thành một bản ghi gọn gàng, và truyền con trỏ <code>const DieSpec *spec</code> giúp hàm đọc trực tiếp trường dữ liệu bằng mũi tên <code>spec-&gt;die_w_mm</code> mà không phải sao chép cả bản ghi tốn RAM. Lưu ý: mật độ lỗi (<code>0,25 lỗi/cm²</code>) và chi phí một wafer chuẩn hoá (<code>10.000 đơn vị</code>) là <em>giả định mô hình ví dụ</em>, còn số die trọn vẹn trên đĩa lấy trực tiếp từ kết quả chạy thật của <code>01-wafer-die-count.mjs</code>:</p>

<pre><code class="language-c"><span class="tok-comment">/* 02-yield-model.c
 * Mô phỏng hiệu suất sản xuất (Poisson yield model) với giả định mật độ lỗi D0.
 * Biên dịch: cc -std=c11 -Wall -O2 -o 02-yield-model 02-yield-model.c -lm
 */</span>
#include &lt;math.h&gt;
#include &lt;stdio.h&gt;

typedef struct {
    const char *name;
    double die_w_mm;
    double die_h_mm;
    int gross_dies; <span class="tok-comment">/* số die trọn vẹn lấy từ mô hình đĩa 300 mm */</span>
} DieSpec;

static double poisson_yield(const DieSpec *spec, double defect_density_per_cm2) {
    <span class="tok-comment">/* Đổi diện tích từ mm^2 sang cm^2: 1 cm^2 = 100 mm^2 */</span>
    double area_cm2 = (spec-&gt;die_w_mm * spec-&gt;die_h_mm) / 100.0;
    return exp(-area_cm2 * defect_density_per_cm2);
}

int main(void) {
    const double defect_density = 0.25;     <span class="tok-comment">/* giả định: 0.25 lỗi / cm^2 */</span>
    const double wafer_cost_units = 10000.0;<span class="tok-comment">/* chi phí chuẩn hoá 1 wafer = 10,000 đơn vị */</span>

    const DieSpec chips[] = {
        {"Small MCU (2.5x2.5mm)",     2.5,  2.5, 9805},
        {"Wi-Fi MCU (5.0x5.0mm)",     5.0,  5.0, 2493},
        {"Mobile SoC (10x10mm)",     10.0, 10.0,  597},
        {"Large Die (22x22mm)",      22.0, 22.0,  113},
    };
    const int n = (int)(sizeof(chips) / sizeof(chips[0]));

    printf("=== Poisson Yield &amp; Relative Cost Model (D0 = %.2f defects/cm^2) ===&#92;n",
           defect_density);
    printf("%-23s | %10s | %7s | %9s | %14s&#92;n",
           "Chip Example", "Area (cm2)", "Yield", "Good Dies", "Cost/Good Die");
    printf("------------------------+------------+---------+-----------+---------------&#92;n");

    for (int i = 0; i &lt; n; i++) {
        const DieSpec *c = &amp;chips[i];
        double area_cm2 = (c-&gt;die_w_mm * c-&gt;die_h_mm) / 100.0;
        double y = poisson_yield(c, defect_density);
        double good_dies = c-&gt;gross_dies * y;
        double unit_cost = wafer_cost_units / good_dies;
        printf("%-23s | %10.2f | %6.1f%% | %9.1f | %8.2f units&#92;n",
               c-&gt;name, area_cm2, y * 100.0, good_dies, unit_cost);
    }
    return 0;
}</code></pre>

<div class="out">=== Poisson Yield &amp; Relative Cost Model (D0 = 0.25 defects/cm^2) ===
Chip Example            | Area (cm2) |   Yield | Good Dies |  Cost/Good Die
------------------------+------------+---------+-----------+---------------
Small MCU (2.5x2.5mm)   |       0.06 |   98.4% |    9653.0 |     1.04 units
Wi-Fi MCU (5.0x5.0mm)   |       0.25 |   93.9% |    2342.0 |     4.27 units
Mobile SoC (10x10mm)    |       1.00 |   77.9% |     464.9 |    21.51 units
Large Die (22x22mm)     |       4.84 |   29.8% |      33.7 |   296.77 units</div>

<p>Dừng lại vài giây để nhìn con số vừa chạy ra. Từ con vi điều khiển nhỏ 2,5 × 2,5 mm sang con die lớn 22 × 22 mm, diện tích tăng khoảng 77 lần — nhưng chi phí trên mỗi die sống vọt lên gấp khoảng <strong>285 lần</strong> (từ 1,04 đơn vị lên 296,77 đơn vị)! Tại sao? Vì die lớn ăn hai đòn liên tiếp: thứ nhất, số ô xếp vừa vào vòng tròn 300 mm giảm mạnh (113 so với 9.805); thứ hai, hiệu suất sống sót (<em>yield</em>) lao dốc từ <strong>98,4%</strong> xuống chỉ còn <strong>29,8%</strong>. <em>Nếu một hạt bụi nhỏ rơi vào lúc quang khắc thì sao?</em> Trên wafer chứa vi điều khiển nhỏ, nó chỉ giết 1 con trên gần 10.000 con; trên wafer die lớn, một hạt bụi giết mất cả một mảng silic đắt đỏ. Cộng thêm chi phí xây một nhà máy fab tiên tiến lên tới hàng tỷ USD, phòng sạch sạch hơn rất nhiều lần phòng mổ bệnh viện, máy EUV, và thời gian chạy một lô wafer qua hàng trăm bước kéo dài nhiều tháng — bạn đã hiểu tận gốc vì sao chip là một trong những thứ đắt và khó làm nhất của loài người.</p>

<div class="callout warn"><strong>Sự cố thật — Khủng hoảng thiếu chip toàn cầu 2020–2023.</strong> Khi đại dịch COVID-19 bùng phát năm 2020, nhu cầu laptop, máy chủ và đồ điện tử làm việc tại nhà tăng vọt, trong khi nhiều hãng ô tô lại cắt giảm đơn đặt chip vì dự báo doanh số xe giảm. Lúc thị trường ô tô hồi phục nhanh, công suất các nhà máy fab đã kín lịch cho khách hàng khác. Vì mỗi lô wafer mất nhiều tháng mới hoàn thành còn xây một nhà máy fab mới mất nhiều năm, hàng loạt hãng xe phải tạm dừng dây chuyền hoặc giao xe thiếu một số tính năng điện tử. Giới kỹ sư nhúng và sinh viên cũng nếm đòn trực tiếp: nhiều dòng vi điều khiển phổ biến (như họ STM32) và board phát triển (Raspberry Pi, nhiều mẫu Arduino) khan hàng, đội giá kéo dài nhiều quý. <strong>Bài học:</strong> trong nghề phần cứng, tính ổn định nguồn cung và thời gian giao hàng của chip là ràng buộc kỹ thuật thật sự, không chỉ là chuyện của phòng mua hàng.</div>

<div class="callout danger"><strong>Góc kẻ xấu &amp; thực tế phần cứng — Chip giả (remarked) và mài nắp chip (decapping).</strong> Vào những đợt khan hàng — hoặc khi sinh viên mua linh kiện trôi nổi giá siêu rẻ để làm đồ án — thị trường xuất hiện <strong>chip giả / chip khắc lại mã</strong> (<em>counterfeit / remarked chips</em>): kẻ gian mài bỏ chữ trên vỏ nhựa của một con chip cũ, rẻ tiền hoặc tháo máy rồi khắc laser lại tên của một con chip đắt tiền hơn. Bạn lắp vào mạch rồi mất nhiều ngày gỡ lỗi vì chip thiếu bộ nhớ hoặc sai tốc độ mà cứ tưởng code mình sai. Ở góc độ an ninh phần cứng, kẻ tấn công vật lý còn có thể dùng axit hoà tan lớp vỏ nhựa đóng gói (<strong>decapping</strong>) để soi miếng die silic dưới kính hiển vi hoặc chấm kim dò đọc dữ liệu từ chip không được bảo vệ. <strong>Cách phòng:</strong> mua linh kiện cho dự án nghiêm túc từ nhà phân phối uỷ quyền, đối chiếu hành vi thực tế với datasheet chính thức, và với sản phẩm IoT thương mại hãy dùng chip có mã hoá bộ nhớ và khởi động an toàn (xem trước <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">Bài 14.1</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">Bài 14.3</a>).</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Quá trình luyện silic hay chiếu tia EUV là công nghệ hoá-quang nên trình mô phỏng mạch điện không tái hiện trực tiếp được — đó là lý do ta vừa dùng 4 mô phỏng số chạy thật bằng Node.js và C ở trên để thấy rõ hình học wafer, giới hạn Rayleigh, phân hạng eFuse và hiệu suất Poisson. Giờ hãy nối phần <strong>đóng gói và sơ đồ chân</strong> trực tiếp sang chiếc Arduino UNO quen thuộc từ IOT102, chạy ngay trên trình duyệt mà không cần phần cứng.</p>

<p>Mở một dự án Arduino UNO mới trên <strong>Wokwi</strong> tại <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">https://wokwi.com/projects/new/arduino-uno</a> (lưu ý: Wokwi cho tạo và chạy dự án mới ngay lập tức không cần đăng nhập; bạn chỉ cần tài khoản khi muốn lưu hoặc chia sẻ dự án). Nối thêm một đèn LED ngoài vào chân 13 để theo dõi trọn đường đi từ pad trên miếng die silic → chân vật lý số 19 của vỏ DIP-28 → chân D13 trên board UNO:</p>

<table>
  <thead><tr><th>Linh kiện</th><th>Từ chân</th><th>Tới chân (Arduino UNO)</th><th>Vai trò</th></tr></thead>
  <tbody>
    <tr><td>Điện trở (220 Ω)</td><td>Chân 1</td><td>Chân <code>13</code> của UNO</td><td>Hạn dòng bảo vệ LED và chân trên miếng die chip</td></tr>
    <tr><td>Đèn LED (Đỏ)</td><td>Anode (chân dài / gập góc)</td><td>Chân 2 của điện trở</td><td>Cực dương của LED</td></tr>
    <tr><td>Đèn LED (Đỏ)</td><td>Cathode (chân cạnh vát phẳng)</td><td><code>GND</code> của UNO</td><td>Đường hồi về mass (0 V)</td></tr>
  </tbody>
</table>

<p>Dán đoạn mã dưới đây vào Wokwi rồi bấm nút Play màu xanh <em>(đoạn này chạy trên Wokwi/board thật — xem bảng nối dây 🔌 ở trên; sketch dùng <code>digitalWrite</code>; <code>PORTB |= (1&lt;&lt;PB5);</code> là cách ghi thanh ghi tương đương, cũng chính là phép mặt nạ bit (bit-mask) bạn thấy ở <code>04-binning-sim.c</code>)</em>:</p>

<pre><code class="language-cpp"><span class="tok-comment">// Nối mạch từ miếng die silic (PB5) -&gt; chân vật lý 19 (DIP-28) -&gt; Arduino UNO D13</span>
<span class="tok-comment">// Chạy trên Wokwi (https://wokwi.com/projects/new/arduino-uno) hoặc board UNO thật</span>

const int LED_PIN = 13;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("ATmega328P mapping: Die pad PB5 -&gt; Wire bond -&gt; DIP-28 pin 19 -&gt; UNO D13");
}

void loop() {
  <span class="tok-comment">// Bật/tắt bit số 5 của thanh ghi PORTB (PB5) qua hàm chuẩn Arduino</span>
  <span class="tok-comment">// Cách ghi thanh ghi tương đương: PORTB |= (1&lt;&lt;PB5);   (đặt bit 5)</span>
  digitalWrite(LED_PIN, HIGH);
  Serial.println("PB5 = 1 (5V on DIP-28 pin 19 / UNO D13) -&gt; LED ON");
  delay(500);

  <span class="tok-comment">// Cách ghi thanh ghi tương đương: PORTB &amp;= ~(1&lt;&lt;PB5);  (xoá bit 5)</span>
  digitalWrite(LED_PIN, LOW);
  Serial.println("PB5 = 0 (0V on DIP-28 pin 19 / UNO D13) -&gt; LED OFF");
  delay(500);
}</code></pre>

<p><strong>Bạn sẽ thấy:</strong> Cả đèn LED đỏ bạn vừa lắp lẫn đèn LED vàng ký hiệu <code>L</code> gắn sẵn trên board Arduino UNO cùng nhấp nháy đều đặn mỗi nửa giây, đồng thời khung Serial Monitor in ra từng lần đổi trạng thái của bit <code>PB5</code>. Hãy phóng to vào con chip đen dài 28 chân trên board UNO mô phỏng: đó chính là vỏ đóng gói DIP-28 của ATmega328P mà bạn vừa tìm hiểu cấu tạo bên trong. Sau này khi mượn bộ kit Arduino UNO ở thư viện FPTU, bạn hãy nhìn tận mắt con chip đó — có board dùng chip cắm dài DIP-28, có board dùng chip vuông dẹt TQFP-32 hàn chết trên mạch, nhưng bên trong đều bọc cùng một miếng die silic ATmega328P.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các công ty thiết kế chip, hành trình ra một con chip thật đi theo quy trình cực kỳ kỷ luật: kỹ sư phần cứng mô tả mạch bằng ngôn ngữ mô tả phần cứng (như Verilog hoặc SystemVerilog), chạy mô phỏng kiểm chứng hàng nghìn kịch bản, bố trí từng transistor và tầng dây thành tệp bản vẽ định dạng <strong>GDSII</strong>, rồi gửi sang nhà máy đúc ở cột mốc gọi là <strong>tape-out</strong>. Vì một bộ mặt nạ quang khắc tiên tiến cực kỳ đắt và một lô wafer chạy mất hàng tháng trời, bạn không thể sửa lỗi silicon nhanh như sửa lỗi phần mềm web.</p>

<p>Còn ở phía công ty làm sản phẩm nhúng/IoT — nơi kỹ sư firmware như bạn sẽ làm việc — hiểu cách chip được làm tạo ra hai thói quen nghề nghiệp rất đáng giá:</p>
<ul>
  <li><strong>Luôn đọc Silicon Errata song song với datasheet:</strong> Ngay cả những hãng chip lớn nhất đôi khi vẫn có lỗi thiết kế/sản xuất nhỏ bị phát hiện sau khi đã tape-out. Hãng sẽ phát hành tài liệu <em>Errata Sheet</em> (bản đính chính lỗi silicon) liệt kê từng lỗi theo từng phiên bản die (<em>silicon revision</em>) kèm cách viết firmware vòng tránh (<em>workaround</em>).</li>
  <li><strong>Kiểm tra rủi ro chuỗi cung ứng (BOM review):</strong> Trước khi chốt chọn một vi điều khiển cho sản phẩm sản xuất hàng loạt, trưởng nhóm phần cứng kiểm tra xem linh kiện có dễ mua, có nhiều phiên bản vỏ đóng gói hay có mã chip thay thế tương thích chân (<em>second source</em>) không để tránh bị kẹt dây chuyền như đợt thiếu chip 2020–2023.</li>
</ul>

<div class="note-ct"><strong>Khác biệt giữa làm web và làm phần cứng (liên hệ cuongthai.com):</strong> Khi bạn phát hiện một bug trên API Express hay giao diện Next.js của cuongthai.com, bạn sửa code, build lại container Docker rồi deploy lại trong vài phút. Với một con chip đã tape-out lên wafer, một lỗi đi dây nhỏ có thể tốn hàng triệu USD và nhiều tháng làm lại mặt nạ — vì thế kỹ sư firmware thường phải viết các đoạn mã vòng tránh đúng theo tài liệu Silicon Errata của hãng thay vì chờ họ đúc lại phiên bản chip mới.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Tiến trình '3 nm' có nghĩa là mỗi transistor rộng đúng 3 nanomet không?"</strong><br /><em>Cách trả lời ngắn:</em> Không. Các tên như 7 nm, 5 nm, 3 nm ngày nay là tên thương mại chỉ các thế hệ công nghệ cải thiện mật độ và hiệu năng nối tiếp nhau, không phải kích thước đo vật lý chính xác của một bộ phận cụ thể trên transistor.</li>
  <li><strong>"Tại sao CPU/GPU cỡ lớn lại đắt hơn rất nhiều lần so với một con vi điều khiển nhỏ?"</strong><br /><em>Cách trả lời ngắn:</em> Do hai hiệu ứng cộng dồn: diện tích die lớn khiến số die xếp vừa trên đĩa wafer 300 mm giảm mạnh (tỷ lệ mép bỏ đi cao hơn), đồng thời theo mô hình Poisson xác suất dính lỗi ngẫu nhiên tăng nhanh theo diện tích nên hiệu suất die sống (yield) giảm sâu.</li>
  <li><strong>"Binning là gì và vì sao hãng bán cùng một die với nhiều SKU?"</strong><br /><em>Cách trả lời ngắn:</em> Cùng một wafer cho ra các die chất lượng khác nhau: có die đủ mọi lõi chạy tốt, có die hỏng một lõi, có die chỉ đạt xung thấp hơn. Sau khi kiểm thử, hãng phân hạng (bin) theo số lõi hoạt động và xung tối đa ổn định, rồi đốt eFuse để tắt vĩnh viễn lõi lỗi hoặc lõi thừa và khoá cấu hình. Cùng một die vì thế được bán thành SKU 8 lõi, 6 lõi hay bản xung thấp, nhờ vậy die hỏng một phần vẫn tạo ra doanh thu thay vì bị bỏ. (Die = mảnh silic trần cắt từ wafer; package = die cộng dây nối và vỏ bảo vệ; wafer = cả đĩa chứa hàng trăm die.)</li>
  <li><strong>"Code firmware đúng, mạch PCB kiểm tra không chập đứt, nhưng một ngoại vi trên vi điều khiển vẫn chạy sai kỳ lạ. Bạn kiểm tra tài liệu chính thức nào tiếp theo của hãng chip?"</strong><br /><em>Cách trả lời ngắn:</em> Kiểm tra tệp <strong>Silicon Errata</strong> đúng theo phiên bản silicon (revision) của con chip đang dùng — các lỗi phần cứng đã biết và cách viết firmware vòng tránh đều được ghi trong đó.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Mở terminal trong thư mục bài học và chạy mô phỏng hình học wafer: <code>node chay/emb-0-1-chip-lam-the-nao/01-wafer-die-count.mjs</code>. Sau đó thêm một mục thứ năm vào mảng <code>examples</code> với cỡ die <code>15.0 x 15.0</code> mm rồi chạy lại để xem <code>Full Dies</code> và <code>Area Used</code> thay đổi thế nào.</li>
  <li>Biên dịch và chạy mô hình hiệu suất Poisson bằng C: <code>cc -std=c11 -Wall -O2 -o chay/emb-0-1-chip-lam-the-nao/02-yield-model chay/emb-0-1-chip-lam-the-nao/02-yield-model.c -lm</code> rồi chạy tệp thực thi. Tiếp theo, tăng <code>defect_density</code> gấp đôi từ <code>0.25</code> lên <code>0.50</code>, biên dịch lại và so sánh mức sụt giảm hiệu suất của <code>Large Die (22x22mm)</code> với <code>Small MCU (2.5x2.5mm)</code>.</li>
  <li>Chạy <code>node chay/emb-0-1-chip-lam-the-nao/03-litho-resolution.mjs</code> và biên dịch/chạy <code>chay/emb-0-1-chip-lam-the-nao/04-binning-sim.c</code>. Trong <code>04-binning-sim.c</code>, thêm con die thứ 7 có giá trị hex <code>0xBF</code> vào mảng <code>wafer_dies</code>, tự đoán trước hạng bin và mặt nạ eFuse rồi mới chạy kiểm chứng.</li>
  <li>Lắp và chạy mạch LED Arduino UNO trên Wokwi ở mục 🔌 phía trên, quan sát cả LED ngoài và LED <code>L</code> tích hợp nhấp nháy đồng bộ với dòng log <code>PB5</code> trên Serial Monitor.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tự giải thích được từ output terminal của chính mình vì sao tăng gấp đôi mật độ lỗi gần như không làm sứt mẻ MCU 2,5 × 2,5 mm nhưng lại đánh gục die lớn 22 × 22 mm, đoán đúng hạng cho <code>0xBF</code> (7 lõi tốt → <code>Tier-B 6-core</code>), và đèn LED trên Wokwi nhấp nháy khớp Serial Monitor.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Wafer (đĩa silic)</span><span class="v">Lát mỏng mài bóng như gương cắt từ thỏi đơn tinh thể silic (đường kính phổ biến 300 mm với chip tiên tiến).</span></div>
  <div class="kv"><span class="k">Die (vi mạch trần)</span><span class="v">Một mảnh mạch tích hợp hình chữ nhật riêng lẻ được cắt ra từ đĩa wafer trước khi đóng gói.</span></div>
  <div class="kv"><span class="k">Photolithography (quang khắc)</span><span class="v">Kỹ thuật in hoa văn mạch siêu nhỏ lên lớp keo nhạy sáng bằng tia cực tím chiếu qua mặt nạ photomask.</span></div>
  <div class="kv"><span class="k">DUV / EUV (cực tím sâu / cực ngắn)</span><span class="v">Nguồn sáng 193 nm ArF (DUV) và 13,5 nm (EUV, máy quét do ASML chế tạo) dùng để thu nhỏ nét in trên wafer.</span></div>
  <div class="kv"><span class="k">Doping (pha tạp)</span><span class="v">Bắn có kiểm soát các nguyên tử tạp chất (như phốt pho, bo) vào silic để tạo vùng bán dẫn loại n và loại p.</span></div>
  <div class="kv"><span class="k">Yield (hiệu suất die sống)</span><span class="v">Tỷ lệ phần trăm các mảnh die trên wafer hoạt động đạt chuẩn; giảm rất nhanh khi diện tích die hoặc mật độ lỗi tăng.</span></div>
  <div class="kv"><span class="k">Binning (phân hạng chip)</span><span class="v">Kiểm tra và phân loại chip theo số lõi tốt hoặc tốc độ — dùng eFuse tắt phần hỏng để bán hạng thấp hơn thay vì vứt bỏ.</span></div>
  <div class="kv"><span class="k">ESD (phóng tĩnh điện)</span><span class="v">Tia tĩnh điện cực nhỏ từ tay người có thể đánh thủng lớp oxit cách điện siêu mỏng của transistor bên trong chip.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chip bắt đầu từ cát thạch anh (<code>SiO2</code>), khử bằng cacbon thành silic luyện kim, tinh chế theo quy trình Siemens, kéo thành thỏi đơn tinh thể (Czochralski) rồi cắt thành đĩa wafer phẳng như gương (300 mm cho tiến trình tiên tiến).</li>
  <li>Quang khắc (DUV 193 nm và EUV 13,5 nm), khắc ăn mòn, pha tạp cấy ion (tầng transistor FEOL) và đi dây đồng nhiều lớp (tầng nối dây BEOL) xây nên cả một thành phố công tắc vi mô từng lớp một.</li>
  <li>Tên tiến trình kiểu "7 nm" hay "3 nm" ngày nay là nhãn thương mại chỉ thế hệ công nghệ, không phải kích thước vật lý của transistor; định luật Moore là quan sát kinh tế–kỹ thuật, không phải định luật vật lý.</li>
  <li>Sau khi hoàn tất wafer, chip được kim dò kiểm thử, phân hạng (tắt lõi lỗi bằng eFuse), cắt rời từng die, hàn dây hoặc gắn bi vào vỏ bảo vệ rồi kiểm thử lần cuối — bên trong chiếc vỏ DIP-28 đen của Arduino UNO chỉ là một mảnh die ATmega328P bé xíu.</li>
  <li>Sản xuất chip dựa trên chuỗi cung ứng toàn cầu mong manh (EDA, fabless, máy ASML và vật liệu, foundry, OSAT), và chip diện tích lớn đắt theo cấp số mũ do vừa ít die trên mỗi wafer vừa dễ dính lỗi ngẫu nhiên hơn nhiều.</li>
  <li>Giờ bạn đã biết các công tắc silic được tạo ra ngoài đời thật thế nào; câu hỏi tiếp theo là làm sao các công tắc bật/tắt đơn giản đó cộng được số và chạy được code của bạn — hãy đi tiếp sang <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">Bài 0.2 — Vì sao chip tính được</a> (và có thể đọc thêm <a href="/courses/computer-organization-and-architecture">môn CEA201 Kiến trúc máy tính</a> nếu muốn đối chiếu góc nhìn lý thuyết ở trường).</li>
</ul>

<a class="link-card" href="https://www.asml.com/en/technology" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">ASML — Tổng quan công nghệ quang khắc</span><span class="lc-sub">Tài liệu chính thức từ hãng duy nhất sản xuất máy quét EUV, giải thích cách DUV và EUV in hoa văn cỡ nanomet lên wafer silic.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microchip — Trang sản phẩm ATmega328P</span><span class="lc-sub">Trang chính thức của nhà sản xuất con chip trên Arduino UNO: xem datasheet, các kiểu vỏ đóng gói (DIP-28, TQFP-32) và Silicon Errata.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — Tài liệu phần cứng chính thức</span><span class="lc-sub">Sơ đồ chân và thông số board UNO R3 giúp đối chiếu trực tiếp chân vỏ chip ATmega328P với các chân cắm trên board.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 0.2 — Vì sao chip tính được</span><span class="lc-sub">Từ một công tắc điện sang MOSFET, cổng logic, bộ cộng nhị phân, bộ nhớ và CPU hoàn chỉnh.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Why a chip can compute: switch, transistor, logic gate, adder, memory, CPU|||0.2 — Vì sao chip tính được: công tắc, transistor, cổng logic, bộ cộng, bộ nhớ, CPU",
      slug: "emb-0-2-vi-sao-chip-tinh-duoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi sáu bậc thang từ công tắc điện, transistor MOSFET, cổng NAND, bộ cộng, flip-flop tới CPU chạy từng nhịp xung, mỗi bậc kèm chương trình chạy thật và mạch thử trên Wokwi/Falstad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · From a switch to a CPU</span>
<h2>A chip can compute because billions of switches turn each other on and off: from one transistor to logic gates, an adder, memory and a CPU</h2>
<p class="lead">A microcontroller looks like a lump of black plastic, yet inside it there are only switches. This lesson climbs six steps — the electric switch, the MOSFET transistor, NOT/NAND/NOR gates, the binary adder, the flip-flop that remembers 1 bit, and the CPU running beat by beat — and at each step you run a real program yourself to see that it is right.</p>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">Lesson 0.1</a> you saw how a chip is "printed" onto a silicon disc: millions to billions of <strong>transistors</strong> (microscopic semiconductor switches) arranged into a multi-storey city. One big question was left open: <em>how can a heap of switches add 5 + 3, remember a number, and then run your <code>digitalWrite(13, HIGH)</code> line?</em> This lesson answers it one step at a time, and at every step you will <strong>run a program yourself</strong> that simulates exactly what happens inside the chip.</p>
<p>You do not need to know electronics yet. The only two ideas you need are explained right below; everything else is taught at the place it first appears. No hardware is required: everything runs in C or Node.js on your own computer, plus one small circuit on Wokwi (a browser simulator) in the 🔌 section.</p>
<h3>0. Two ideas you need, and the map of six steps</h3>
<p><strong>Voltage (unit volt, symbol V)</strong> can be pictured as the <em>difference in water level</em> between two places: water flows from the high place to the low place. Inside a chip the "high place" is the supply pin <strong>VDD</strong> (5 V on an Arduino UNO; many other chips use 3.3 V) and the "low place" is <strong>GND</strong> (ground, 0 V). Chapter 1 teaches voltage properly; for now just picture "high" and "low".</p>
<p>A <strong>bit</strong> is a digit with only two values: 0 or 1. In a chip: <strong>bit 1 = a wire that is actively connected to VDD (high level)</strong>, <strong>bit 0 = a wire that is actively connected to GND (low level)</strong>. Every number, letter, photo and program in a computer is, in the end, a string of such 0s and 1s.</p>
<p>From switches to a processor we climb six steps. Each step uses only what the step below it provides:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Step 6 · CPU</span><span class="lz-v">Fetches instructions from memory, decodes and executes them, a few clock ticks each — it runs your program</span></div>
  <div class="lz-layer"><span class="lz-k">Step 5 · Memory and registers</span><span class="lz-v">A flip-flop remembers 1 bit; many of them form registers and SRAM</span></div>
  <div class="lz-layer"><span class="lz-k">Step 4 · Adder</span><span class="lz-v">Logic gates combined into a circuit that adds two binary numbers (the ALU — arithmetic logic unit — is a bigger adder)</span></div>
  <div class="lz-layer"><span class="lz-k">Step 3 · Logic gates</span><span class="lz-v">NOT, NAND, NOR built from a few transistors: they turn inputs into an output by a fixed rule</span></div>
  <div class="lz-layer"><span class="lz-k">Step 2 · MOSFET transistor</span><span class="lz-v">A switch with no moving parts, turned on and off by a voltage on a control pin</span></div>
  <div class="lz-layer"><span class="lz-k">Step 1 · Electrically controlled switch</span><span class="lz-v">The root idea: one electrical signal closes or opens another circuit (the relay is the classic example)</span></div>
</div>
<h3>1. Step 1 — The electrically controlled switch</h3>
<p>The light switch at home is flipped by a <em>human hand</em>. For a machine to compute by itself, the switch must be flipped by an <em>electrical signal</em>. The classic example is the <strong>relay</strong> — you will meet it again in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">Lesson 2.3</a>: a small current through a coil makes it an electromagnet that pulls a metal blade to close (or open) the contact of a different circuit. <em>One small circuit controlling another circuit</em> — that is the seed of everything that follows.</p>
<p>From that seed, just two ways of wiring switches already reveal logic. Picture one lamp and two switches A and B:</p>
<table><thead><tr><th>Wiring</th><th>Lamp is on when…</th><th>Logic name</th><th>Picture it</th></tr></thead><tbody><tr><td>A and B in <strong>series</strong> (one single path)</td><td>both A <em>and</em> B are closed</td><td>AND</td><td>a door with two locks: both must be open</td></tr><tr><td>A and B in <strong>parallel</strong> (two paths)</td><td>A <em>or</em> B is closed (or both)</td><td>OR</td><td>two doors into a room: either one works</td></tr><tr><td>Relay with a <strong>normally closed</strong> contact</td><td>the coil has <em>no</em> power</td><td>NOT</td><td>power in turns the lamp off, no power turns it on</td></tr></tbody></table>
<p>Remember the rule <strong>series = AND, parallel = OR</strong>. At step 3 you will see this exact rule sitting inside every logic gate of a chip.</p>
<p>Early computers (1940s, such as ENIAC in 1945) built their switches from relays or vacuum tubes. They were big, hot, power-hungry and failure-prone; wanting more switches meant wanting a bigger room. Transistors replaced them because they have <em>no moving parts, are tiny and very fast</em> and, above all, can be <strong>printed in bulk by photolithography</strong> as you learned in Lesson 0.1.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Generation 1</span><span class="lz-t">Hand switch</span><span class="lz-d">A person flips it. Slow, cannot automate a calculation.</span></div>
  <div class="lz-step"><span class="lz-k">Generation 2</span><span class="lz-t">Relay</span><span class="lz-d">A coil pulls a metal blade. Moving parts make it slow and wear out; it clicks audibly.</span></div>
  <div class="lz-step"><span class="lz-k">Generation 3</span><span class="lz-t">Vacuum tube</span><span class="lz-d">No mechanical motion, but big, hot and the filament burns out.</span></div>
  <div class="lz-step"><span class="lz-k">Generation 4</span><span class="lz-t">Transistor on silicon</span><span class="lz-d">Small, fast, printed in bulk. A single chip holds a huge number of switches.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A 0 bit is not "no electricity" or "a wire left open".</strong> Inside a chip, 0 is a wire <em>actively</em> connected down to GND, just as 1 is a wire actively connected up to VDD. An input pin <em>left unconnected</em> (called a <strong>floating</strong> pin) is not 0 but "undefined": it picks up noise from your hand and the air and reads as a random 0 or 1. That is why in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 Lesson 4.1</a> a push button needs a pull-up/pull-down resistor or <code>INPUT_PULLUP</code>: so the wire is always actively pulled to one clear level.</p></div>
<h3>2. Step 2 — The MOSFET transistor is a switch</h3>
<p>The <strong>MOSFET</strong> (Metal-Oxide-Semiconductor Field-Effect Transistor) is the kind of transistor found in most digital chips today. For this lesson, simply treat it as a <strong>switch with three pins</strong>:</p>
<ul>
  <li><strong>Gate (G)</strong> — the <em>control</em> pin. You apply a high or low voltage here.</li>
  <li><strong>Source (S)</strong> and <strong>drain (D)</strong> — the two ends of the <em>switch</em>. When the switch is "closed", current can flow between D and S; when "open", it cannot.</li>
</ul>
<p>A water picture: a <strong>big water pipe with a valve</strong> that you turn using a <strong>small tap</strong>. The gate is like the valve handle: a very light touch there controls the large flow between D and S. What is special about the MOSFET: the gate is separated from the rest by a <strong>thin insulating oxide layer</strong>, so once the state is settled almost <em>no current flows into the gate</em> — controlling it costs next to nothing, only a little energy at the moment of switching (charging/discharging the gate).</p>
<p>The picture above is that comparison: water in the big pipe flows only when the small tap opens the valve. If the image does not show, no problem — the table below is enough to get the idea.</p>
<p>There are <strong>two kinds</strong> of MOSFET that work in opposite ways — and because they are opposite, pairing them is very profitable:</p>
<table><thead><tr><th>Type</th><th>Full name</th><th>Gate G = 1 (high)</th><th>Gate G = 0 (low)</th><th>Source S usually tied to</th></tr></thead><tbody><tr><td>NMOS</td><td>N-channel MOSFET</td><td><strong>CLOSED</strong> (D–S conducts)</td><td>OPEN (no conduction)</td><td>GND (ground)</td></tr><tr><td>PMOS</td><td>P-channel MOSFET</td><td>OPEN (no conduction)</td><td><strong>CLOSED</strong> (D–S conducts)</td><td>VDD (supply)</td></tr></tbody></table>
<p>One way to remember: <strong>NMOS "likes" high</strong> (gate high turns it on), <strong>PMOS "likes" low</strong> (gate low turns it on; in many diagrams the PMOS symbol has a small circle at the gate to remind you of the "inversion"). In practice, NMOS pulls a wire down to GND very well while PMOS pulls a wire up to VDD very well — so each type is given the job it is good at. This complementary pair names the <strong>CMOS</strong> technology (Complementary MOS), the basis of nearly every digital chip: processors, the ATmega328P, the ESP32. This is also why a CMOS circuit at rest draws almost no power (only tiny leakage); it burns energy mainly every time the switches <em>change state</em>. To save battery: make the chip change state less often (lower the clock) — you will meet this in the power chapter.</p>
<p>Verified milestones: the MOSFET was built by <strong>Mohamed Atalla and Dawon Kahng</strong> (Bell Labs) in <strong>1959</strong>; the <strong>CMOS</strong> arrangement was invented by <strong>Frank Wanlass</strong> (Fairchild) in <strong>1963</strong>; the <strong>Intel 4004</strong> chip (1971), the first commercial single-chip microprocessor, holds about 2,300 transistors. This lesson does not dig into semiconductor physics — "why does a voltage create a conducting channel in silicon" is in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">Lesson 3.4</a>. For now, the rule in the table is all we need.</p>
<p>The cross-section above (if it shows) is a real MOSFET seen from the side: a silicon base at the bottom, two regions for source and drain, a thin oxide layer and the gate on top. The image has no text, so the labels are here: the gate sits <em>above</em> the oxide layer, the source and drain sit <em>on either side</em>, and the conducting channel (when the gate is on) forms <em>right under the oxide</em>, joining the two sides.</p>
<h3>3. Step 3 — NOT, NAND and NOR gates built from transistors</h3>
<p>A <strong>logic gate</strong> is a circuit that takes one or a few input bits and produces one output bit by a fixed rule. A CMOS gate is always built to one template: <strong>a pull-up network of PMOS joining the output to VDD</strong> and <strong>a pull-down network of NMOS joining the output to GND</strong>. For every combination of inputs, <em>exactly one</em> of the two networks conducts: it either pulls the output up to 1 or down to 0.</p>
<p>The <strong>NOT gate</strong> (inverter) is the simplest: one PMOS on top, one NMOS below, both gates tied together as the input. Input 0 → PMOS closed, NMOS open → output 1. Input 1 → PMOS open, NMOS closed → output 0. In total <strong>2 transistors</strong>.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">VDD (high, 1)</span><span class="lz-v">the positive supply — the "top" of the waterfall</span></div>
  <div class="lz-layer"><span class="lz-k">Pull-up network (PMOS)</span><span class="lz-v">conducts when the gates are at 0; joins the output up to VDD</span></div>
  <div class="lz-layer"><span class="lz-k">OUTPUT</span><span class="lz-v">the single wire that the next gate reads</span></div>
  <div class="lz-layer"><span class="lz-k">Pull-down network (NMOS)</span><span class="lz-v">conducts when the gates are at 1; joins the output down to GND</span></div>
  <div class="lz-layer"><span class="lz-k">GND (low, 0)</span><span class="lz-v">ground — the "bottom" of the waterfall</span></div>
</div>
<p>With two inputs A and B, the rule <strong>series = AND, parallel = OR</strong> from step 1 gives the two most important gates:</p>
<ul>
  <li><strong>NAND</strong> (NOT-AND): outputs 0 <em>only when both A and B are 1</em>. Pull-down = two NMOS in <strong>series</strong> (both must close to pull down). Pull-up = two PMOS in <strong>parallel</strong> (one closed is enough to pull up). <strong>4 transistors.</strong></li>
  <li><strong>NOR</strong> (NOT-OR): outputs 1 <em>only when both A and B are 0</em>. Pull-down = two NMOS in <strong>parallel</strong>; pull-up = two PMOS in <strong>series</strong>. <strong>4 transistors.</strong></li>
</ul>
<p>Read the program below (file <code>chay/emb-0-2-vi-sao-chip-tinh-duoc/01-cong-cmos.c</code>). It treats each transistor as a switch following the table in step 2, builds a series network with the C operator <code>&amp;&amp;</code> ("and") and a parallel network with <code>||</code> ("or"), then checks that for every input <em>exactly one</em> network conducts:</p>
<pre><code class="language-c">static int nmos(int g) { return g == 1; }   <span class="tok-comment">// NMOS conducts when gate = 1</span>
static int pmos(int g) { return g == 0; }   <span class="tok-comment">// PMOS conducts when gate = 0</span>

static Net cong_nand(int a, int b) {
    <span class="tok-comment">// pull-up: 2 PMOS in PARALLEL (||); pull-down: 2 NMOS in SERIES (&amp;&amp;)</span>
    Net n = { pmos(a) || pmos(b), nmos(a) &amp;&amp; nmos(b) };
    return n;
}</code></pre>
<p>Syntax notes: <code>static int nmos(int g)</code> is a function that takes an integer <code>g</code> and returns 1 (true) or 0 (false); <code>g == 1</code> is a comparison (two equals signs, unlike the single-equals assignment). <code>Net n = { x, y };</code> creates a small "form" (a struct) with two boxes holding the results of the two networks. After running you get:</p>
<div class="out">=== NOT: 1 PMOS + 1 NMOS = 2 transistor ===
A | PMOS ON | NMOS ON | OUT | state
0 |    1    |    0    |  1  | OK -&gt; VDD
1 |    0    |    1    |  0  | OK -&gt; GND

=== NAND: 2 PMOS parallel + 2 NMOS series = 4 transistor ===
A B | pull_up pull_down | OUT | state
0 0 |    1        0     |  1  | OK -&gt; VDD
0 1 |    1        0     |  1  | OK -&gt; VDD
1 0 |    1        0     |  1  | OK -&gt; VDD
1 1 |    0        1     |  0  | OK -&gt; GND

=== NOR: 2 PMOS series + 2 NMOS parallel = 4 transistor ===
A B | pull_up pull_down | OUT | state
0 0 |    1        0     |  1  | OK -&gt; VDD
0 1 |    0        1     |  0  | OK -&gt; GND
1 0 |    0        1     |  0  | OK -&gt; GND
1 1 |    0        1     |  0  | OK -&gt; GND

Mismatches vs C operators (!, &amp;&amp;, ||): 0</div>
<p>Every row says <code>OK -&gt; VDD</code> or <code>OK -&gt; GND</code>: the output is always <em>actively</em> pulled one way, and the last line shows 0 mismatches against C's <code>!</code>, <code>&amp;&amp;</code>, <code>||</code> operators. You have just "proven by machine" that the transistor diagrams above are right.</p>
<p><strong>What if…?</strong> Imagine a wiring mistake: if the NAND's pull-down were wired in <em>parallel</em> instead of in series, then with A = 1, B = 0 both networks would conduct at once: a straight path from VDD to GND through the transistors — a <strong>short circuit</strong>, large current, a hot chip; the program above would print <code>SHORT VDD-GND!</code> for that row (the 🧪 practice below has you try it). Conversely, if <em>neither</em> network conducts, the output floats (<code>FLOATING</code>) — like the open pin in the trap above. A correct design guarantees the output is always clear.</p>
<p>The next marvel: <strong>NAND alone can build every other gate</strong> — so NAND (and NOR too) is called a <strong>universal</strong> gate. Tie the two inputs of a NAND together and you get NOT; a NOT after a NAND gives AND; NOTs on both inputs then a NAND gives OR; four NANDs give XOR ("1 when the inputs differ"). The program <code>02-nand-van-nang.c</code> uses only one function, <code>nand</code>:</p>
<pre><code class="language-c">static int nand(int a, int b) { return !(a &amp;&amp; b); }

static int g_not(int a)        { return nand(a, a); }
static int g_and(int a, int b) { return g_not(nand(a, b)); }
static int g_or(int a, int b)  { return nand(g_not(a), g_not(b)); }
static int g_xor(int a, int b) {
    int n1 = nand(a, b);
    return nand(nand(a, n1), nand(b, n1));
}</code></pre>
<div class="out">=== NAND only ===
A B | NOT(A) AND OR XOR
0 0 |   1     0   0  0
0 1 |   1     0   1  1
1 0 |   0     0   1  1
1 1 |   0     1   1  0

NAND count for NOT: 1
NAND count for AND: 2
NAND count for OR : 3
NAND count for XOR: 4
Mismatches: 0</div>
<p>This is the real meaning of "a computer is just switches": a single kind of gate is enough for every computation. Real chips do not use only NAND (they also use NOR, XOR and many other "standard cells" to save area), but the principle is unchanged. <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">Lesson 3.5</a> builds them in more detail on circuits; here you only need to trust it and see that it is right.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Never let the pull-up and pull-down networks conduct together.</strong> A correct CMOS gate always has <em>exactly one</em> network conducting. If, through a design fault or a floating input sitting at an "in-between" level (unclear 0 or 1), both PMOS and NMOS partly conduct, a VDD–GND short current flows and the chip heats up and wastes power. How to avoid it: never leave an input pin of a digital circuit floating; always use a pull resistor or a fixed connection (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Lesson 4.4</a>).</p></div>
<h3>4. Step 4 — The binary adder</h3>
<p>With gates in hand, we can add numbers. Add <code>0101 + 0011</code> (that is 5 + 3) by hand, column by column from right to left, exactly as you added decimal numbers in primary school, except each column has only 0 and 1:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Column 0</span><span class="lz-t">1 + 1 = 10</span><span class="lz-d">Write 0, carry 1 to the next column on the left. (In binary, 1 + 1 equals 2, written 10.)</span></div>
  <div class="lz-step"><span class="lz-k">Column 1</span><span class="lz-t">0 + 1 + 1 (carry) = 10</span><span class="lz-d">Write 0, carry 1 again.</span></div>
  <div class="lz-step"><span class="lz-k">Column 2</span><span class="lz-t">1 + 0 + 1 (carry) = 10</span><span class="lz-d">Write 0, carry 1 again.</span></div>
  <div class="lz-step"><span class="lz-k">Column 3</span><span class="lz-t">0 + 0 + 1 (carry) = 1</span><span class="lz-d">Write 1, no carry left. Result 1000 = 8. Correct!</span></div>
</div>
<p>Every column does the same job: take <strong>three input bits</strong> (bit A, bit B, the carry from the column on the right) and produce <strong>two output bits</strong> (the sum bit, the carry to the column on the left). The circuit doing this is the <strong>full adder</strong>. The rule is compact: <strong>sum bit = A XOR B XOR carry-in</strong> (1 when the count of 1-bits is odd); <strong>carry-out = 1 when at least two of the three inputs are 1</strong>. Built from 9 NAND gates, the code is (taken from <code>05-cpu-do-choi.c</code>, the same circuit as in <code>03-bo-cong.c</code>):</p>
<pre><code class="language-c">static void full_adder(int a, int b, int cin, int *sum, int *cout) {
    int n1 = nand(a, b), n2 = nand(a, n1), n3 = nand(b, n1), x1 = nand(n2, n3); <span class="tok-comment">// x1 = a XOR b</span>
    int n5 = nand(x1, cin), n6 = nand(x1, n5), n7 = nand(cin, n5);
    *sum  = nand(n6, n7);   <span class="tok-comment">// a XOR b XOR cin</span>
    *cout = nand(n1, n5);   <span class="tok-comment">// carry out</span>
}
<span class="tok-comment">// 8-bit adder: chain 8 full adders, the carry travels from low bit to high bit</span>
static uint8_t alu_add(uint8_t a, uint8_t b, int cin) {
    uint8_t s = 0; int c = cin;
    for (int i = 0; i &lt; 8; i++) {
        int si;
        full_adder((a &gt;&gt; i) &amp; 1, (b &gt;&gt; i) &amp; 1, c, &amp;si, &amp;c);
        s |= (uint8_t)(si &lt;&lt; i);
    }
    return s;
}</code></pre>
<p>Four pieces of new C syntax explained: <code>int *sum</code> is a <strong>pointer</strong> — "the address of a memory cell" so the function can <em>write results outward</em> (a function can <code>return</code> only one value, but we need two, so we write both results through <code>*sum</code> and <code>*cout</code>; <code>&amp;si</code> means "the address of the variable <code>si</code>"). <code>(a &gt;&gt; i) &amp; 1</code> picks <strong>bit number i</strong> of <code>a</code>: shift right by <code>i</code> places then keep the last bit (you will study this properly in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">Lesson 5.3</a>). <code>s |= x</code> "switches on" the bits of <code>x</code> in <code>s</code>. <code>uint8_t</code> = an unsigned integer of exactly 8 bits (0–255); <code>si &lt;&lt; i</code> shifts the bit <code>si</code> left by <code>i</code> places to put it in the right column before it is OR-ed into <code>s</code>. The result of running <code>03-bo-cong</code>:</p>
<div class="out">=== Full adder (1 bit) from 9 NAND ===
A B Cin | Sum Cout
0 0  0  |  0   0
0 0  1  |  1   0
0 1  0  |  1   0
0 1  1  |  0   1
1 0  0  |  1   0
1 0  1  |  0   1
1 1  0  |  0   1
1 1  1  |  1   1

=== 4-bit adder: examples ===
 5 +  3 = 0101 + 0011 -&gt; carry=0 sum=1000 (8)
 9 +  7 = 1001 + 0111 -&gt; carry=1 sum=0000 (0)
15 +  1 = 1111 + 0001 -&gt; carry=1 sum=0000 (0)
11 +  4 = 1011 + 0100 -&gt; carry=0 sum=1111 (15)

Exhaustive 4-bit test: 512 cases, 0 wrong

=== Size of N-bit ripple adder (4 transistors per 2-input NAND) ===
bits | NAND gates | transistors | gate levels (longest path)
   4 |         36 |         144 | 12
   8 |         72 |         288 | 20
  16 |        144 |         576 | 36
  32 |        288 |        1152 | 68

8-bit: 200 + 100 -&gt; sum=44 carry=1  (uint8_t: 44)
Mismatches: 0</div>
<p>Three things worth noticing in the output:</p>
<ul>
  <li><strong>Absolutely correct</strong>: "Exhaustive 4-bit test: 512 cases, 0 wrong" means the program tried <em>every</em> combination (16 × 16 × 2) and got none wrong. The 4-bit adder takes only 36 NANDs = 144 transistors (each 2-input NAND uses 4 transistors, per step 3).</li>
  <li><strong>The wider the adder, the more switches and the slower</strong>: the carry must travel from low bit to high bit through every full adder ("ripple-carry" — the carry ripples like a wave). The longest gate-level path in the table is 2 × bits + 4. Since the output is correct only after every level has settled, the chip's clock must be slow enough for this longest path. Modern CPUs use faster adders (such as carry-lookahead — looking ahead at the carry; you meet this name in the <a href="/courses/computer-organization-and-architecture">CEA201</a> course).</li>
  <li><strong>Finite bits means overflow</strong>: <code>200 + 100</code> in 8 bits gives 44 with carry = 1, because 300 = 256 + 44; the 256 "falls off" beyond 8 bits. Exactly like the <code>uint8_t</code> in the C you write.</li>
</ul>
<div class="callout warn"><strong>A real incident — Ariane 5, flight 501 (4 June 1996).</strong> Europe's Ariane 5 launcher self-destructed less than a minute after lift-off on its first flight. The ESA inquiry board concluded the cause was the inertial guidance software converting a 64-bit floating-point number to a 16-bit signed integer; the value was larger than 16 bits could hold, causing an overflow error (operand error), the guidance system shut down and the rocket veered off course and was destroyed. The same nature as the <code>200 + 100</code> above: <em>the number of bits is finite, going past it breaks things</em>. <strong>Lesson / prevention:</strong> always know the range of each variable, pick a type wide enough, check the range before a cast, and test the boundary values as well. Source: the Ariane 501 inquiry board report (ESA, 1996) — link at the end of the lesson.</div>
<h3>5. Step 5 — The flip-flop: remembering one bit</h3>
<p>None of the gates above has <strong>memory</strong>: the output depends only on the inputs <em>right now</em>. But a program must remember variables and which instruction it is on. To remember, you need <strong>feedback</strong>: send a circuit's output back around to be its own input.</p>
<p>An analogy: two people on the two ends of a <strong>seesaw</strong>. If one sits low, the other is certainly up high, and that state <em>holds itself</em> until someone pushes hard enough to flip sides. Two stable states = 1 bit of memory. In a circuit: take <strong>two NOR gates</strong> and cross-connect each gate's output to the other's input — that is the <strong>SR latch</strong>, with two pins <strong>S (set — put to 1)</strong> and <strong>R (reset — put to 0)</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Set: S = 1, R = 0</span><span class="lz-d">Output Q goes to 1. The seesaw flips to the "1" side.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Hold: S = 0, R = 0</span><span class="lz-d">Nobody pushes: Q stays 1. <strong>This is memory</strong> — the inputs are back to 0 yet the output remembers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Reset: S = 0, R = 1</span><span class="lz-d">Q goes to 0. The seesaw flips to the "0" side.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Hold again</span><span class="lz-d">Q stays 0. The same input combination (0,0) but the output depends on <em>history</em>.</span></div>
</div>
<p>The program <code>04-flipflop.c</code> simulates this circuit by <em>looping</em> the two NOR gates until the outputs stop changing (just as the voltages in a real circuit "settle" after an instant):</p>
<pre><code class="language-c">typedef struct { int q, qn; } Sr;           <span class="tok-comment">// q and qn (= "not q") are the two outputs</span>
static void sr_settle(Sr *l, int s, int r) {
    for (int i = 0; i &lt; 8; i++) {           <span class="tok-comment">// loop until it stands still</span>
        int q2  = nor(r, l-&gt;qn);
        int qn2 = nor(s, q2);
        if (q2 == l-&gt;q &amp;&amp; qn2 == l-&gt;qn) break;
        l-&gt;q = q2; l-&gt;qn = qn2;
    }
}</code></pre>
<p><code>l-&gt;q</code> means "the field <code>q</code> of the structure that the pointer <code>l</code> points to". The simulated output:</p>
<div class="out">=== SR latch from 2 NOR ===
S R | Q Qn | note
1 0 | 1  0  | set
0 0 | 1  0  | hold (remembers 1)
0 1 | 0  1  | reset
0 0 | 0  1  | hold (remembers 0)
1 1 | 0  0  | forbidden: both 0</div>
<p>The two "hold" rows have the same input <code>0 0</code> yet different outputs (1 then 0): that is exactly <strong>one bit of memory</strong>. The last row (S = R = 1) is the <strong>forbidden</strong> combination: both outputs go to 0, which is meaningless, and when both inputs are released at the same moment a real circuit may dither, unable to choose a side.</p>
<p>To remove the forbidden combination, a few gates are added: <strong>one data pin D</strong> and <strong>one enable pin E</strong>. When E = 1 the latch is <em>"transparent"</em> — Q follows D; when E = 0 the latch <em>holds</em>. That is the <strong>D latch</strong>, built from 4 NAND gates. One problem remains: while transparent, if D jumps around, Q jumps with it. The fix is to chain <strong>two D latches in series with opposite E</strong> (the "master" latch is open when the clock is low, the "slave" latch is open when the clock is high). The result is the <strong>D flip-flop</strong>: Q takes the value of D <strong>only at the instant the clock goes from 0 to 1</strong> (the <em>rising edge</em>), like taking a photo and keeping that photo until the next shot.</p>
<div class="out">=== D flip-flop (master-slave, 8 NAND + 1 inverter): Q changes only on rising edge ===
step CLK D | Q
   0  0   1 | 0
   1  1   1 | 1   &lt;- rising edge: captured D
   2  1   0 | 1
   3  0   0 | 1
   4  0   1 | 1
   5  1   1 | 1   &lt;- rising edge: captured D
   6  0   0 | 1
   7  1   0 | 0   &lt;- rising edge: captured D</div>
<p>Look at the Q column: at step 1 (a rising edge) Q takes D = 1. At step 2 the clock is high and D changes to 0 — Q does <strong>not</strong> follow. Only at step 7 (another rising edge, with D = 0) does Q become 0. The clock is the "drum beat" for the whole chip: every flip-flop photographs its new state at the same instant.</p>
<p>Put many flip-flops on one shared clock and you have a <strong>register</strong>. An 8-bit register = 8 flip-flops. Add an adder and you get a <strong>counter</strong>: on each beat, the old value goes through an adder that adds 1, and the flip-flops photograph the result:</p>
<div class="out">=== 4-bit counter = 4 flip-flops + adder (+1 each clock) ===
clock | Q3 Q2 Q1 Q0 | value
    0 |  0  0  0  0 |  0
    1 |  0  0  0  1 |  1
    2 |  0  0  1  0 |  2
    3 |  0  0  1  1 |  3
…
   14 |  1  1  1  0 |  14
   15 |  1  1  1  1 |  15
   16 |  0  0  0  0 |  0
   17 |  0  0  0  1 |  1
Transistors in this NAND-built flip-flop: 8 NAND x 4 + 1 NOT x 2 = 34
An 8-bit register of such flip-flops: 8 x 34 = 272 transistors</div>
<p>It counts 0, 1, 2, 3, … 15 and then <strong>wraps to 0</strong> (4-bit overflow, just like the adder in step 4). The last lines of the output give a building count: the teaching-style flip-flop in this lesson (8 NAND + 1 inverter) costs 34 transistors per bit; an 8-bit register of this kind is 272 transistors. Real chips use more economical designs, but you have seen the staircase: <em>remembering 1 bit is also just a few NAND gates wired in a loop</em>.</p>
<div class="note-ct"><strong>Connection to your Arduino:</strong> when IOT102 Lesson 2.2 says "pin 13 is really bit PB5 of port B", that bit lives inside a <em>register</em> called <code>PORTB</code> — a row of 8 flip-flops. The command <code>digitalWrite(13, HIGH)</code> ultimately writes 1 into the PB5 flip-flop; its output drives the output transistor that joins pin 13 to VDD, and the LED lights. <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Lesson 5.2</a> lets you write that register yourself. The 2 KB <strong>SRAM</strong> of the ATmega328P is also an array of "1-bit cells" built on the same principle (two inverters wired in a loop), so it is wiped when power is lost; <strong>Flash</strong> uses a different mechanism (trapping charge in an insulating layer) so it keeps the program with the power off.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A flip-flop does not "see" every change of D — only at the clock edge.</strong> If the input changes <em>right at</em> the moment the clock rises (for example a push button pressed by a human, not synchronised with the clock), the flip-flop can get stuck in an in-between state for a while and then fall randomly to 0 or 1 — a phenomenon called <strong>metastability</strong>. This is one reason signals from the outside world (buttons, sensors) must be "cleaned" and synchronised before use — continuing the debounce topic in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 Lesson 4.4</a>.</p></div>
<h3>6. Step 6 — The CPU: fetching instructions and running them tick by tick</h3>
<p>Now we have three ingredients: <strong>logic gates</strong> to compute, an <strong>adder/ALU</strong> for arithmetic, and <strong>flip-flops/registers</strong> to remember. Add a <strong>memory</strong> holding the program and a <strong>control unit</strong> that knows which switch to flip on which beat, and you have a <strong>CPU</strong> (Central Processing Unit). A minimal CPU has:</p>
<ul>
  <li><strong>Program Counter (PC)</strong>: a register holding <em>the memory address of the next instruction</em>.</li>
  <li><strong>Instruction Register (IR)</strong>: holds the instruction being processed.</li>
  <li><strong>A data register</strong> (in the toy CPU below, a single register called <strong>A</strong>, the <em>accumulator</em>).</li>
  <li><strong>The ALU</strong>: the adder (and subtractor, and logic operations) from step 4.</li>
  <li><strong>Memory</strong>: holds both instructions and data — just bytes at addresses.</li>
  <li><strong>The control unit</strong>: a state machine that orchestrates everything on the beat of the clock.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Clock</span><span class="lz-v">the shared drum beat: on each tick, every flip-flop photographs its new state</span></div>
  <div class="lz-layer"><span class="lz-k">Control unit</span><span class="lz-v">reads the opcode, decides which switch to flip on which beat</span></div>
  <div class="lz-layer"><span class="lz-k">PC · IR · A (registers)</span><span class="lz-v">flip-flops in a row: instruction address, current instruction, data</span></div>
  <div class="lz-layer"><span class="lz-k">ALU (adder/subtractor)</span><span class="lz-v">computes using logic gates as in step 4</span></div>
  <div class="lz-layer"><span class="lz-k">Memory</span><span class="lz-v">a row of bytes: opcodes and data, each byte with an address</span></div>
</div>
<p>The CPU runs an endless loop called the <strong>instruction cycle</strong>: <strong>fetch → decode → execute</strong>, then fetch the next one.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fetch</div><div class="lz-nsub">Read the byte at address PC in memory into IR; add 1 to PC so it points at the next instruction.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Decode</div><div class="lz-nsub">The control unit splits IR into an opcode ("what to do") and an operand ("with which memory cell/number").</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Execute</div><div class="lz-nsub">Flip the right switches: the ALU adds, or a register is loaded from memory, or written out to memory, or PC is changed to jump.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Back to step 1</div><div class="lz-nsub">Next clock tick, next instruction. Your program is just a string of bytes run this way millions of times a second.</div></div></div>
</div>
<p>To <em>see</em> this, the file <code>05-cpu-do-choi.c</code> is a working toy 8-bit CPU. Each instruction is exactly <strong>1 byte</strong>: the first 3 bits are the opcode, the last 5 bits the operand (so memory is only 32 bytes). The instruction set has 8 instructions, and the ALU is the very NAND adder of step 4 (subtraction is done by <strong>two's complement addition</strong>: <code>a - b = a + (~b) + 1</code>, where <code>~b</code> flips every bit of b — for example 5 − 1: 00000101 + 11111110 + 1 = 1<code>00000100</code>, drop the 9th bit and 4 remains):</p>
<table><thead><tr><th>Code (3 bits)</th><th>Instruction</th><th>What it does</th><th>Example</th></tr></thead><tbody><tr><td>000</td><td>LDI n</td><td>A = n (load a constant)</td><td>LDI 5 → A = 5</td></tr><tr><td>001</td><td>LDA x</td><td>A = memory[x]</td><td>LDA 30</td></tr><tr><td>010</td><td>STA x</td><td>memory[x] = A</td><td>STA 29</td></tr><tr><td>011</td><td>ADD x</td><td>A = A + memory[x] (the ALU adds)</td><td>ADD 29</td></tr><tr><td>100</td><td>SUB x</td><td>A = A − memory[x] (two's complement add)</td><td>SUB 28</td></tr><tr><td>101</td><td>JNZ x</td><td>if A ≠ 0 then PC = x (jump)</td><td>JNZ 4</td></tr><tr><td>110</td><td>OUT</td><td>print the value of A</td><td>OUT</td></tr><tr><td>111</td><td>HLT</td><td>halt the machine</td><td>HLT</td></tr></tbody></table>
<p>The sample program computes <strong>5 + 4 + 3 + 2 + 1</strong> with a loop (cell 28 holds the constant 1, cell 29 is the counter, cell 30 is the sum). The heart of the CPU — exactly the three steps fetch/decode/execute — is only a few lines:</p>
<pre><code class="language-c">IR = mem[PC];                    <span class="tok-comment">// FETCH: read the instruction at address PC</span>
PC = (uint8_t)((PC + 1) &amp; 31);   <span class="tok-comment">// PC points to the next one (32 cells so "&amp; 31" wraps around)</span>
int op = IR &gt;&gt; 5, x = IR &amp; 31;   <span class="tok-comment">// DECODE: top 3 bits = opcode, low 5 bits = operand</span>
switch (op) {                    <span class="tok-comment">// EXECUTE: depends on the opcode</span>
    case LDI: A = (uint8_t)x; break;
    case LDA: A = mem[x]; break;
    case STA: mem[x] = A; break;
    case ADD: A = alu_add(A, mem[x], 0); break;
    case SUB: A = alu_sub(A, mem[x]); break;
    case JNZ: if (A != 0) PC = (uint8_t)x; break;
    case OUT: printf("A = %d", A); break;
    case HLT: halted = 1; break;
}</code></pre>
<p>Syntax pattern: <code>IR &gt;&gt; 5</code> shifts right by 5 bits, dropping the low 5 and keeping the top 3; <code>IR &amp; 31</code> keeps the low 5 bits (31 = 00011111 in binary, called a <strong>bit mask</strong>). The run result:</p>
<div class="out">=== Program in memory (address: opcode operand) ===
 0: 000 00101  = 0x05  LDI 5
 1: 010 11101  = 0x5D  STA 29
 2: 000 00000  = 0x00  LDI 0
 3: 010 11110  = 0x5E  STA 30
 4: 001 11110  = 0x3E  LDA 30
 5: 011 11101  = 0x7D  ADD 29
 6: 010 11110  = 0x5E  STA 30
 7: 001 11101  = 0x3D  LDA 29
 8: 100 11100  = 0x9C  SUB 28
 9: 010 11101  = 0x5D  STA 29
10: 101 00100  = 0xA4  JNZ 4
11: 001 11110  = 0x3E  LDA 30
12: 110 00000  = 0xC0  OUT 0
13: 111 00000  = 0xE0  HLT 0

=== One instruction = 3 clock ticks (toy model) ===
clk   0 FETCH   PC=0 -&gt; IR=00000101, PC becomes 1
clk   1 DECODE  opcode=0 (LDI), operand=5
clk   2 EXECUTE A=5
clk   3-  5  PC= 1  STA 29  A=  5
clk   6-  8  PC= 2  LDI 0   A=  0
clk   9- 11  PC= 3  STA 30  A=  0
clk  12- 14  PC= 4  LDA 30  A=  0
clk  15- 17  PC= 5  ADD 29  A=  5
clk  18- 20  PC= 6  STA 30  A=  5
clk  21- 23  PC= 7  LDA 29  A=  5
clk  24- 26  PC= 8  SUB 28  A=  4
clk  27- 29  PC= 9  STA 29  A=  4
clk  30- 32  PC=10  JNZ 4   A=  4
  ...
clk 122 OUT     ==&gt; A = 15

HALT. instructions=42, clock ticks=126, mem[30] (sum)=15
Check: 1+2+...+5 = 15</div>
<p>Read three things closely:</p>
<ul>
  <li><strong>The program is just bytes</strong> in memory (the binary/hex listing at the top). The CPU does not "understand" the word <code>LDI</code>; it just sees <code>00000101</code> and splits off the top 3 bits and the low 5 bits.</li>
  <li><strong>Each instruction takes exactly 3 ticks</strong> in this teaching model (fetch, decode, execute), so 42 instructions = 126 ticks. A real CPU is faster: the Arduino's AVR microcontroller has a two-stage <em>pipeline</em> (fetching the next instruction while executing the current one), so most instructions take just <strong>1 clock cycle</strong> (according to the ATmega328P datasheet).</li>
  <li><strong>A loop = a jump instruction</strong>: <code>JNZ 4</code> sets PC back to 4 while A is non-zero, so the block at 4–10 repeats 5 times. Every <code>for</code>, <code>while</code>, <code>loop()</code> you write is ultimately compiled into jumps like this.</li>
</ul>
<div class="callout ok"><strong>Inside your ATmega328P chip:</strong> the chip on an Arduino UNO has the same ingredients as the toy CPU, only more refined. According to the Microchip ATmega328P datasheet: the 8-bit AVR core has <strong>32 general-purpose 8-bit registers</strong> wired straight into the ALU (instead of our single register A); the program sits in <strong>Flash</strong> while data sits in <strong>SRAM</strong> with two separate buses (an architecture called <em>Harvard</em>), so it can fetch an instruction and read/write data at the same time; the core has the two-stage pipeline mentioned above. The 16 MHz clock on the UNO means each tick lasts exactly 62.5 ns (a number computed by the program <code>06-so-lieu.mjs</code>, right below). Port-register names like <code>PORTB</code> that you met in IOT102 are precisely the rows of flip-flops from step 5.</div>
<div class="out">=== Clock period at 16 MHz ===
1 / 16 MHz = 62.5 ns per tick
If an instruction takes 1 tick: 16 million instructions per second

=== Memory in transistors (EXAMPLE assumption: 6 transistors per SRAM bit) ===
SRAM 2 KB = 16384 bits -&gt; 98304 transistors in the cells
Intel 4004 (1971) had about 2300 transistors -&gt; SRAM cells alone = 42.7 x that

=== Ripple-carry speed limit (EXAMPLE assumption: 0.1 ns per NAND gate) ===
bits | levels | delay (ns) | max clock if this adder must finish in 1 tick
   4 |     12 |        1.2 | 833 MHz
   8 |     20 |        2.0 | 500 MHz
  16 |     36 |        3.6 | 278 MHz
  32 |     68 |        6.8 | 147 MHz

=== LED current for the Wokwi circuit (EXAMPLE assumptions: pin 5 V, LED drop 2.0 V) ===
R =  220 ohm -&gt; I = 13.6 mA
R =  330 ohm -&gt; I = 9.1 mA
R = 1000 ohm -&gt; I = 3.0 mA</div>
<p>The numbers above are <strong>examples under the assumptions stated in their own headers</strong> (6 transistors per SRAM bit is a common textbook design; 0.1 ns per gate is only to illustrate the order of magnitude), not the specification of a particular chip. Takeaways: (1) the SRAM cells of the 2 KB alone are about 43 times the transistor count of the entire Intel 4004 chip (1971) — thanks to the photolithography of Lesson 0.1; (2) if the adder must finish within one tick, the longest carry path sets a <strong>ceiling on the clock</strong>: add bits or levels and you must slow the clock or invent a cleverer circuit.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — A 16 MHz CPU does not run 16 million lines of C per second.</strong> 16 MHz is 16 million clock <em>ticks</em> per second. One machine instruction usually takes 1 to a few ticks, and one line of C may compile into several machine instructions. For example the Arduino's <code>digitalWrite()</code> in IOT102 Lesson 2.2 takes about 50 clock cycles because it must look up the pin table, while writing the register directly takes only one or two instructions. Do not confuse "clock frequency" with "lines of code per second".</p></div>
<h3>7. Putting it all together: from a switch to a blinking LED</h3>
<p>You have just walked the whole vertical slice of a microcontroller. When you upload the Blink sketch to an Arduino, this is the path of events:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">C code</span><span class="lz-t">digitalWrite(13, HIGH)</span><span class="lz-d">The compiler turns it into machine instructions (bytes) stored in Flash.</span></div>
  <div class="lz-step"><span class="lz-k">CPU</span><span class="lz-t">Fetch → decode → execute</span><span class="lz-d">PC points at the instruction, the control unit decodes, the ALU and registers work on the 16 MHz beat.</span></div>
  <div class="lz-step"><span class="lz-k">Register</span><span class="lz-t">Bit PB5 of PORTB = 1</span><span class="lz-d">A flip-flop photographs the value 1 at the clock's rising edge.</span></div>
  <div class="lz-step"><span class="lz-k">Output transistor</span><span class="lz-t">Pin 13 joined up to VDD</span><span class="lz-d">The flip-flop output opens a PMOS/NMOS in the output stage, pulling the pin up to about 5 V.</span></div>
  <div class="lz-step"><span class="lz-k">LED + resistor</span><span class="lz-t">Current flows, the LED lights</span><span class="lz-d">Through the current-limiting resistor (Lesson 1.2), the LED glows. Every layer below is switches.</span></div>
</div>
<h3>Run it step by step</h3>
<p>Mac or Linux machines usually already have <code>cc</code> (on a Mac, if not, type <code>cc --version</code> and follow the prompt to install the command-line tools). On Windows use WSL (Ubuntu) or install a C compiler such as gcc via MSYS2. Node.js 22 or later is enough if you only run the two <code>.mjs</code> files. From the course root folder:</p>
<pre><code class="language-bash">cd chay/emb-0-2-vi-sao-chip-tinh-duoc
<span class="tok-comment"># 1) compile and run each C demo</span>
for n in 01-cong-cmos 02-nand-van-nang 03-bo-cong 04-flipflop 05-cpu-do-choi; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: xong, $(wc -l &lt; "$n.txt") dòng"
done
<span class="tok-comment"># 2) the two Node.js demos</span>
node 06-so-lieu.mjs &gt; 06-so-lieu.txt 2&gt;&amp;1
node 07-node-tran-so.mjs &gt; 07-node-tran-so.txt 2&gt;&amp;1
cat 05-cpu-do-choi.txt</code></pre>
<p>If everything is right you will have seven <code>.txt</code> files whose content matches the outputs in this lesson. One more Node.js demo connects this lesson to your web world: the same <code>200 + 100</code> but in JavaScript:</p>
<pre><code class="language-javascript">const a = 200, b = 100;
console.log('JS number      :', a + b);            <span class="tok-comment">// a normal JavaScript number: no overflow</span>
const u8 = new Uint8Array(1);                     <span class="tok-comment">// an array of 1 cell, each cell exactly 8 unsigned bits</span>
u8[0] = a + b;
console.log('Uint8Array (8 bit):', u8[0]);
console.log('(a + b) &amp; 0xFF :', (a + b) &amp; 0xFF);   <span class="tok-comment">// a mask that keeps the low 8 bits</span></code></pre>
<div class="out">JS number      : 300
Uint8Array (8 bit): 44
(a + b) &amp; 0xFF : 44</div>
<div class="note-ct"><strong>Link to your backend:</strong> when cuongthai.com reads a byte from a <code>Buffer</code> or <code>Uint8Array</code> (for example a data packet from an IoT device over MQTT), that 8-bit type behaves <em>exactly</em> like an 8-bit register of the ATmega328P: 200 + 100 wraps around to 44. When server software and firmware exchange numbers, both sides must agree on how many bits each number has, and whether it is signed.</div>
<h3>🔌 Try it in a simulator</h3>
<p>Two simulations, both running right in the browser, no hardware needed. <strong>Wokwi</strong> runs a new project without logging in (an account is needed only to save or share). Note: on Tinkercad Circuits (a free Autodesk account, which you create yourself) you can also build this exact circuit and sketch if you want to follow the school lab.</p>
<p><strong>A. Wokwi — a 4-bit NAND-only adder shown on 5 LEDs.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>. Click the <code>+</code> button (add a part) to add 5 LEDs and 5 resistors; click each resistor and set its value to 220 (Ω). Wire it as in the table:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th><th>Meaning</th></tr></thead><tbody><tr><td>Arduino UNO</td><td>D2</td><td>⇒</td><td>Resistor R1 pin 1</td><td>bit 0 of the sum</td></tr><tr><td>Resistor R1</td><td>pin 2</td><td>⇒</td><td>LED1 pin A (anode)</td><td></td></tr><tr><td>LED1</td><td>pin C (cathode)</td><td>⇒</td><td>Arduino GND</td><td></td></tr><tr><td>Arduino UNO</td><td>D3 → R2 → LED2 → GND</td><td>⇒</td><td>same as the row above</td><td>bit 1 of the sum</td></tr><tr><td>Arduino UNO</td><td>D4 → R3 → LED3 → GND</td><td>⇒</td><td>same as the row above</td><td>bit 2 of the sum</td></tr><tr><td>Arduino UNO</td><td>D5 → R4 → LED4 → GND</td><td>⇒</td><td>same as the row above</td><td>bit 3 of the sum</td></tr><tr><td>Arduino UNO</td><td>D6 → R5 → LED5 → GND</td><td>⇒</td><td>same as the row above</td><td>carry bit</td></tr></tbody></table>
<p>Delete the sample sketch, paste the code below into <code>sketch.ino</code>, then press the run button (▶). On each pass, <code>a</code> goes from 0 to 15 and is added to the constant <code>B = 5</code> using exactly the 9-NAND circuit of step 4:</p>
<pre><code class="language-cpp">const int PIN_SUM[4] = {2, 3, 4, 5};   <span class="tok-comment">// LEDs for sum bits 0..3</span>
const int PIN_CARRY = 6;               <span class="tok-comment">// carry LED</span>

int nand(int a, int b) { return !(a &amp;&amp; b); }

void full_adder(int a, int b, int cin, int *sum, int *cout) {
  int n1 = nand(a, b), n2 = nand(a, n1), n3 = nand(b, n1), x1 = nand(n2, n3);
  int n5 = nand(x1, cin), n6 = nand(x1, n5), n7 = nand(cin, n5);
  *sum  = nand(n6, n7);
  *cout = nand(n1, n5);
}

void setup() {
  for (int i = 0; i &lt; 4; i++) pinMode(PIN_SUM[i], OUTPUT);
  pinMode(PIN_CARRY, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  const int B = 5;                      <span class="tok-comment">// change this number to try other additions</span>
  for (int a = 0; a &lt; 16; a++) {
    int c = 0, total = 0;
    for (int i = 0; i &lt; 4; i++) {       <span class="tok-comment">// bit 0 first, the carry passes up to the higher bits</span>
      int s;
      full_adder((a &gt;&gt; i) &amp; 1, (B &gt;&gt; i) &amp; 1, c, &amp;s, &amp;c);
      digitalWrite(PIN_SUM[i], s);
      total |= s &lt;&lt; i;
    }
    digitalWrite(PIN_CARRY, c);
    Serial.print(a);  Serial.print(" + ");  Serial.print(B);
    Serial.print(" = ");  Serial.print(total);
    Serial.print(" carry=");  Serial.println(c);
    delay(800);
  }
}</code></pre>
<p>(This snippet runs on Wokwi/a real board — see 🔌; the logic is identical to the demo <code>03-bo-cong.c</code> above, with the same <code>full_adder</code> function.)</p>
<p><strong>You will see:</strong> every 0.8 seconds the LEDs change once and the Serial Monitor prints a line. With <code>a = 0</code>: the bit-0 and bit-2 LEDs are lit (0101 = 5), the carry LED is off, the printed line is <code>0 + 5 = 5 carry=0</code>. With <code>a = 3</code>: only the bit-3 LED is lit (1000 = 8). With <code>a = 11</code>: 11 + 5 = 16 does not fit in 4 bits — all four sum LEDs go off, <strong>the carry LED lights</strong>, the printed line is <code>11 + 5 = 0 carry=1</code>. With <code>a = 15</code>: <code>15 + 5 = 4 carry=1</code>. Seeing the carry LED light exactly when the sum "wraps around" means the simulation is right. Each LED through a 220 Ω resistor carries about 13.6 mA (an example under the assumptions of a 5 V pin and an LED drop of about 2 V, see the end of the output of <code>06-so-lieu.mjs</code> in step 6): bright enough, safe for the chip's pin.</p>
<div class="callout danger"><strong>Electrical safety:</strong> the circuit above is 5 V from USB/the simulator — safe. But build the right habits right now: (1) <strong>never</strong> leave out the resistor when connecting an LED to a chip pin — unlimited current can destroy the LED and the microcontroller pin (the simulator may not complain, real life will); (2) <strong>never connect</strong> a motor or relay straight to a microcontroller pin — a pin can only supply a tiny current, big loads need a transistor or a dedicated driver circuit (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">Lesson 3.4</a>); (3) <strong>220 V mains</strong> is not to be touched without an experienced person guiding you in person — simulate only, or use an isolated relay module; (4) when handling a real board and chips, discharge static first by touching a grounded metal object (Lesson 0.1).</div>
<p><strong>B. Falstad — build a NOT gate yourself from two MOSFETs.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs in the browser, no account). Use the <strong>Draw</strong> menu to add: one <strong>N-MOSFET</strong>, one <strong>P-MOSFET</strong>, a +5 V <strong>voltage source</strong>, a <strong>Ground</strong>, a <strong>Logic Input</strong> (a 0/1 switch) and a <strong>Logic Output</strong> or a voltmeter. Menu item names may differ slightly between versions; if you cannot find them, open a few logic example circuits in the <strong>Circuits</strong> menu to see where they place components. Wiring (exactly as in step 3):</p>
<ul>
  <li>The <strong>gate</strong> of both MOSFETs joined together to the Logic Input.</li>
  <li>The P-MOSFET <strong>source</strong> to +5 V; the N-MOSFET <strong>source</strong> to ground.</li>
  <li>The <strong>drains</strong> of the two MOSFETs joined together — this is the <strong>output</strong>, to the Logic Output.</li>
</ul>
<p><strong>You will see:</strong> flip the input switch to 1 and the output drops to about 0 V; flip it back to 0 and the output rises to about 5 V — an inverter. You will also see the current dots move mainly <em>during switching</em>; at rest there is almost no current flowing from supply to ground. If the output does not invert, most likely you swapped source and drain or mixed up P/N: re-check the table in step 2.</p>
<h3>How it is done at a company</h3>
<p>This lesson's knowledge is the base of the job on two sides. At a <strong>chip design company</strong>, engineers describe circuits in a hardware description language (such as Verilog), simulate thousands of verification scenarios, and test <em>exhaustively</em> for small circuits like our 4-bit adder (512 cases) while large circuits use constrained-random testing and formal proofs. Because fixing silicon is very expensive (Lesson 0.1), testing before sending to manufacture is done extremely carefully. A historical lesson: in 1994 the maths professor Thomas Nicely found that the floating-point divider of some Intel Pentium chips returned wrong results for a few rare divisions; the cause was a few wrong/missing entries in a lookup table inside the divider circuit. Intel then replaced chips for users. A hardware bug cannot be "patched" with an update the way the web can.</p>
<p>At an <strong>embedded/IoT product company</strong> you are a firmware engineer. Work that connects directly to this lesson:</p>
<ul>
  <li><strong>Write logic as pure C functions and test them on a computer before flashing the chip</strong> — exactly how we ran <code>full_adder</code> and the CPU loop above. Tests run in milliseconds and go into CI (continuous integration) like any web project.</li>
  <li><strong>The MISRA C coding standard</strong> (a safe-C rule set, widely used in automotive): it has rules about integer type sizes and conversions, aimed at exactly the overflow/lost-bit bugs like <code>200 + 100</code> or the Ariane 5 case. Static-analysis tools run in the review process.</li>
  <li><strong>Reading datasheets</strong>: the "Absolute Maximum Ratings" section gives the maximum current per pin; the register description section tells you which bit controls what. Lesson 2.5 teaches how to read one.</li>
  <li><strong>Schematic review</strong> before ordering the PCB: does every input pin have a defined level (pull resistor), do the voltage levels of two connected chips match (Lesson 4.4).</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"Why is NAND called a universal gate?"</strong><br /><em>Short answer:</em> Because with NAND alone you can build NOT (tie the two inputs together), AND (NAND then NOT), OR (NOT both inputs then NAND) and every other logic function; NOR does the same. So one kind of gate is enough to build a whole computer.</li>
  <li><strong>"How do a latch and a flip-flop differ?"</strong><br /><em>Short answer:</em> A latch is sensitive to the <em>level</em> of its enable pin: while open it is "transparent" and the output follows the input. A flip-flop is sensitive to the clock <em>edge</em>: it samples the input only at the instant the clock rises (or falls), typically built from two master–slave latches.</li>
  <li><strong>"What is <code>uint8_t x = 200; x += 100;</code> and why?"</strong><br /><em>Short answer:</em> x equals 44. The addition gives 300 but only 8 bits are stored, so 300 mod 256 = 44; unsigned integers in C are defined to wrap around. For <em>signed</em> integers, overflow is undefined behaviour — very different.</li>
  <li><strong>"Why does a chip's clock have an upper limit?"</strong><br /><em>Short answer:</em> Within each tick the signal must travel through the longest logic path (the critical path) and settle before the next flip-flop photographs it. A clock faster than that time captures a not-yet-stable value and gets a wrong result.</li>
</ol>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all seven programs per the "Run it step by step" section. Open <code>01-cong-cmos.txt</code> and find the last line: the number of mismatches against the C operators.</li>
  <li>Open <code>01-cong-cmos.c</code>, and in the function <code>cong_nand</code> change <code>nmos(a) &amp;&amp; nmos(b)</code> to <code>nmos(a) || nmos(b)</code> (the pull-down becomes parallel), then compile and run again. Read the <code>state</code> column of the NAND table, then change it back.</li>
  <li>Open <code>05-cpu-do-choi.c</code> and change <code>LENH(LDI, 5)</code> in the first line of the program to <code>LENH(LDI, 7)</code> to compute 1 + 2 + … + 7. Run it again and compare.</li>
  <li>On Wokwi (section 🔌 A), change <code>B = 5</code> to <code>B = 9</code>, run again and find when the carry LED first lights.</li>
</ol>
<p><strong>Done when:</strong> (1) <code>01-cong-cmos.txt</code> reports 0 mismatches; (2) after the edit, the NAND table has exactly 2 lines <code>SHORT VDD-GND!</code> (rows A B = 0 1 and 1 0) and the last line reports 2 mismatches; (3) the CPU program prints <code>mem[30] (sum)=28</code> and <code>instructions=56, clock ticks=168</code>; (4) with <code>B = 9</code>, the Serial line <code>7 + 9 = 0 carry=1</code> appears and the carry LED lights.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Transistor</span><span class="v">a three-pin part that switches current on/off by a voltage on the control pin</span></div>
  <div class="kv"><span class="k">MOSFET</span><span class="v">a transistor type with an insulated gate; comes in NMOS and PMOS kinds</span></div>
  <div class="kv"><span class="k">CMOS (complementary MOS)</span><span class="v">a PMOS pull-up paired with an NMOS pull-down; at rest it draws almost no power</span></div>
  <div class="kv"><span class="k">NAND — universal gate</span><span class="v">NAND alone is enough to build every other gate</span></div>
  <div class="kv"><span class="k">Full adder</span><span class="v">a circuit adding three input bits (A, B, carry-in) giving a sum bit and a carry-out bit</span></div>
  <div class="kv"><span class="k">Flip-flop</span><span class="v">a 1-bit memory circuit that takes data only at the rising edge of the clock</span></div>
  <div class="kv"><span class="k">CPU and instruction cycle</span><span class="v">fetch → decode → execute, repeated on every clock beat</span></div>
  <div class="kv"><span class="k">Clock</span><span class="v">a periodic signal giving the shared beat to every flip-flop; the UNO uses 16 MHz</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
  <li>A MOSFET transistor is a switch controlled by the voltage on its gate: NMOS conducts when the gate is high, PMOS conducts when the gate is low.</li>
  <li>The rule series = AND, parallel = OR builds the NOT gate (2 transistors), NAND and NOR (4 transistors); NAND is universal, so a single kind of gate is enough to build every digital circuit.</li>
  <li>A binary adder is a chain of full adders; with finite bits there is overflow (200 + 100 in 8 bits = 44 with carry 1), the root of the 1996 Ariane 5 failure.</li>
  <li>Feedback creates memory: the SR latch, the D latch and then the flip-flop that photographs data only at the clock's rising edge; many flip-flops form a register, for example <code>PORTB</code>.</li>
  <li>A CPU runs the fetch, decode, execute loop forever: PC selects the instruction, the control unit decodes, the ALU and registers carry it out; your program is only a string of bytes in memory.</li>
  <li>You have gone from a switch to a CPU; the next lesson places this chip on the map of chip kinds: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">Lesson 0.3 — The chip landscape: MCU, MPU, SoC, FPGA</a>.</li>
</ul>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 inquiry board report</span><span class="lc-sub">ESA's official press release on the inquiry board's findings about the 1996 Ariane 5 self-destruction caused by a numeric overflow.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Opens a blank Arduino UNO project right in the browser so you can paste this lesson's 4-bit adder sketch.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">An in-browser circuit simulator where you see the current move: the place to build a NOT gate from two MOSFETs yourself.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">The original document for the chip on the Arduino UNO: the AVR core features, registers, memory and instruction timing.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn — Electronics tutorials for beginners</span><span class="lc-sub">A free library of tutorials on basic electronics, transistors, digital logic and Arduino, with plenty of figures.</span></span>
</a>
<a class="link-card" href="https://www.nand2tetris.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Nand2Tetris — Build a computer from NAND gates</span><span class="lc-sub">A well-known free course: start from the NAND gate and arrive at a computer that runs programs — exactly the spirit of this lesson.</span></span>
</a>
<a class="link-card" href="/courses/computer-organization-and-architecture">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">CEA201 — Computer Organization and Architecture (Academy)</span><span class="lc-sub">The school course that goes deeper into binary, the ALU and the instruction cycle; read more to compare the theoretical view.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 0.3 — The chip landscape</span><span class="lc-sub">How a microcontroller differs from a processor; where AVR, ESP32, STM32 and the Raspberry Pi sit on the map.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Từ công tắc tới CPU</span>
<h2>Chip tính được vì hàng tỉ công tắc biết bật tắt lẫn nhau: từ một transistor đến cổng logic, bộ cộng, bộ nhớ và CPU</h2>
<p class="lead">Một vi điều khiển trông như cục nhựa đen, nhưng bên trong chỉ có công tắc. Bài này đi sáu bậc thang — công tắc điện, transistor MOSFET, cổng NOT/NAND/NOR, bộ cộng nhị phân, flip-flop nhớ 1 bit, CPU chạy từng nhịp xung — và ở mỗi bậc bạn tự chạy một chương trình thật để thấy nó đúng.</p>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">bài 0.1</a> bạn đã thấy chip được "in" lên đĩa silic thế nào: hàng triệu đến hàng tỉ <strong>transistor</strong> (công tắc bán dẫn cực nhỏ) xếp thành một thành phố nhiều tầng. Nhưng một câu hỏi lớn vẫn còn bỏ ngỏ: <em>một đống công tắc thì làm sao cộng được 5 + 3, nhớ được một con số, rồi chạy được dòng <code>digitalWrite(13, HIGH)</code> của bạn?</em> Bài này trả lời bằng cách đi từng bậc thang, và ở mỗi bậc bạn sẽ <strong>tự chạy một chương trình</strong> mô phỏng đúng thứ đang xảy ra bên trong chip.</p>
<p>Bạn không cần biết điện tử trước. Hai khái niệm duy nhất cần có đã được giải thích ngay dưới đây; mọi thứ khác được dạy đúng chỗ nó xuất hiện. Không cần phần cứng: tất cả chạy bằng C hoặc Node.js trên máy bạn, cộng một mạch nhỏ trên Wokwi (mô phỏng trong trình duyệt) ở mục 🔌.</p>
<h3>0. Hai khái niệm cần có và bản đồ sáu bậc thang</h3>
<p><strong>Điện áp (voltage, đơn vị vôn, ký hiệu V)</strong> hiểu như <em>chênh lệch độ cao mực nước</em> giữa hai chỗ: nước chảy từ chỗ cao xuống chỗ thấp. Trong một chip, "chỗ cao" là chân nguồn <strong>VDD</strong> (5 V trên Arduino UNO; nhiều chip khác dùng 3,3 V), "chỗ thấp" là <strong>GND</strong> (ground, đất, 0 V). Chương 1 sẽ dạy điện áp kỹ hơn; ở đây chỉ cần hình dung "cao" và "thấp".</p>
<p><strong>Bit</strong> là một chữ số chỉ có hai giá trị: 0 hoặc 1. Trong chip: <strong>bit 1 = một dây đang được nối chủ động tới VDD (mức cao)</strong>, <strong>bit 0 = dây đang được nối chủ động tới GND (mức thấp)</strong>. Mọi con số, chữ cái, bức ảnh, chương trình trong máy tính cuối cùng chỉ là những dãy 0 và 1 như vậy.</p>
<p>Từ các công tắc tới một bộ vi xử lý, ta đi sáu bậc. Mỗi bậc chỉ dùng thứ của bậc ngay dưới nó:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 6 · CPU</span><span class="lz-v">Nhận lệnh từ bộ nhớ, giải mã, thực hiện, mỗi lệnh vài nhịp xung — chạy chương trình của bạn</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 5 · Bộ nhớ và thanh ghi</span><span class="lz-v">Flip-flop (mạch lật) nhớ được 1 bit; xếp nhiều cái thành thanh ghi và SRAM</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 4 · Bộ cộng</span><span class="lz-v">Cổng logic ghép thành mạch cộng hai số nhị phân (ALU — đơn vị số học và logic — là bộ cộng lớn hơn)</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Cổng logic</span><span class="lz-v">NOT, NAND, NOR dựng từ vài transistor: biến "đầu vào" thành "đầu ra" theo quy tắc</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Transistor MOSFET</span><span class="lz-v">Công tắc không có phần chuyển động, được bật tắt bằng điện áp ở một chân điều khiển</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Công tắc điều khiển bằng điện</span><span class="lz-v">Ý tưởng gốc: một tín hiệu điện đóng/mở một mạch điện khác (rơ-le là ví dụ cổ điển)</span></div>
</div>
<h3>1. Bậc 1 — Công tắc điều khiển bằng điện</h3>
<p>Công tắc đèn trong nhà bạn do <em>tay người</em> bật. Muốn máy tự tính toán thì công tắc phải do <em>chính tín hiệu điện</em> bật tắt. Ví dụ cổ điển là <strong>rơ-le (relay)</strong> — bạn sẽ gặp lại ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>: một cuộn dây có dòng nhỏ chạy qua thành nam châm, hút một lá kim loại để đóng (hoặc mở) tiếp điểm của một mạch khác. <em>Một mạch nhỏ điều khiển một mạch khác</em> — đó là hạt giống của mọi thứ phía sau.</p>
<p>Từ hạt giống đó, chỉ cần hai cách nối công tắc là đủ thấy logic xuất hiện. Hãy hình dung một bóng đèn và hai công tắc A, B:</p>
<table><thead><tr><th>Cách nối</th><th>Đèn sáng khi…</th><th>Tên logic</th><th>Hình dung</th></tr></thead><tbody><tr><td>A và B nối <strong>tiếp</strong> (một đường duy nhất)</td><td>cả A <em>và</em> B cùng đóng</td><td>AND (VÀ)</td><td>cửa hai khoá: phải mở cả hai</td></tr><tr><td>A và B nối <strong>song song</strong> (hai đường)</td><td>A <em>hoặc</em> B đóng (hoặc cả hai)</td><td>OR (HOẶC)</td><td>hai cửa vào phòng: qua cửa nào cũng được</td></tr><tr><td>Rơ-le tiếp điểm <strong>thường đóng</strong></td><td>cuộn <em>không</em> có điện</td><td>NOT (ĐẢO)</td><td>có điện vào thì đèn tắt, mất điện thì đèn sáng</td></tr></tbody></table>
<p>Hãy nhớ kỹ quy tắc <strong>nối tiếp = VÀ, song song = HOẶC</strong>. Ở bậc 3 bạn sẽ thấy chính quy tắc này nằm trong ruột mỗi cổng logic của chip.</p>
<p>Máy tính đời đầu (thập niên 1940, như ENIAC năm 1945) làm công tắc bằng rơ-le hoặc đèn chân không. Chúng to, nóng, ngốn điện và dễ hỏng; muốn nhiều công tắc hơn là muốn một căn phòng lớn hơn. Transistor thay thế vì <em>không có phần chuyển động, rất nhỏ, rất nhanh</em> và quan trọng nhất là có thể <strong>in hàng loạt bằng quang khắc</strong> như bạn đã học ở bài 0.1.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thế hệ 1</span><span class="lz-t">Công tắc tay</span><span class="lz-d">Con người bật tắt. Chậm, không tự động hoá được phép tính.</span></div>
  <div class="lz-step"><span class="lz-k">Thế hệ 2</span><span class="lz-t">Rơ-le</span><span class="lz-d">Cuộn dây hút lá kim loại. Có phần chuyển động nên chậm và mòn, kêu lách cách.</span></div>
  <div class="lz-step"><span class="lz-k">Thế hệ 3</span><span class="lz-t">Đèn chân không</span><span class="lz-d">Không chuyển động cơ khí nhưng to, nóng, dễ cháy tim đèn.</span></div>
  <div class="lz-step"><span class="lz-k">Thế hệ 4</span><span class="lz-t">Transistor trên silic</span><span class="lz-d">Nhỏ, nhanh, in hàng loạt. Một con chip chứa rất nhiều công tắc.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bit 0 không phải là "không có điện" hay "dây để hở".</strong> Trong chip, 0 là dây được nối <em>chủ động</em> xuống GND, y như 1 là dây được nối chủ động lên VDD. Một chân đầu vào <em>để hở, không nối gì</em> (gọi là chân <strong>floating</strong> — lơ lửng) không phải 0 mà là "không xác định": nó hứng nhiễu từ tay, từ không khí và đọc ra 0/1 ngẫu nhiên. Đây chính là lý do ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 bài 4.1</a> nút bấm cần điện trở kéo (pull-up/pull-down) hoặc <code>INPUT_PULLUP</code>: để dây luôn được kéo chủ động về một mức rõ ràng.</p></div>
<h3>2. Bậc 2 — Transistor MOSFET là một công tắc</h3>
<p><strong>MOSFET</strong> (Metal-Oxide-Semiconductor Field-Effect Transistor — transistor hiệu ứng trường kim loại–oxit–bán dẫn) là loại transistor có mặt trong hầu hết chip số hiện nay. Với mục đích của bài này, bạn chỉ cần coi nó là <strong>công tắc có ba chân</strong>:</p>
<ul>
  <li><strong>Cực cổng (gate, G)</strong> — chân <em>điều khiển</em>. Bạn đặt điện áp cao hoặc thấp vào đây.</li>
  <li><strong>Cực nguồn (source, S)</strong> và <strong>cực máng (drain, D)</strong> — hai đầu của <em>công tắc</em>. Khi công tắc "đóng", dòng điện đi được giữa D và S; khi "mở", không đi được.</li>
</ul>
<p>Liên tưởng nước: một <strong>vòi nước lớn có van</strong> mà bạn xoay bằng một <strong>vòi nhỏ</strong>. Cực cổng giống tay vặn van: chỉ cần một lực rất nhẹ ở van là điều khiển được cả dòng nước lớn chảy giữa D và S. Điểm đặc biệt của MOSFET: cực cổng được ngăn cách với phần còn lại bằng một <strong>lớp oxit cách điện mỏng</strong>, nên khi trạng thái đã ổn định hầu như <em>không có dòng điện đi vào cực cổng</em> — điều khiển gần như không tốn gì, chỉ tốn một chút điện lúc chuyển trạng thái (nạp/xả điện tích cho cực cổng).</p>
<p>Hình trên là phép so sánh: nước trong ống lớn chỉ chảy khi tay vặn ở vòi nhỏ mở van. Nếu ảnh chưa hiển thị cũng không sao — bảng dưới đây đủ để bạn nắm ý.</p>
<p>Có <strong>hai loại</strong> MOSFET, hoạt động ngược nhau — và chính vì ngược nhau nên ghép chúng lại rất lợi:</p>
<table><thead><tr><th>Loại</th><th>Tên gọi</th><th>Cổng G = 1 (mức cao)</th><th>Cổng G = 0 (mức thấp)</th><th>Thường nối S tới</th></tr></thead><tbody><tr><td>NMOS</td><td>N-channel MOSFET</td><td><strong>ĐÓNG</strong> (dẫn điện D–S)</td><td>MỞ (không dẫn)</td><td>GND (đất)</td></tr><tr><td>PMOS</td><td>P-channel MOSFET</td><td>MỞ (không dẫn)</td><td><strong>ĐÓNG</strong> (dẫn điện D–S)</td><td>VDD (nguồn)</td></tr></tbody></table>
<p>Một cách nhớ: <strong>NMOS "thích" mức cao</strong> (cổng cao thì bật), <strong>PMOS "thích" mức thấp</strong> (cổng thấp thì bật, trong nhiều sơ đồ, ký hiệu PMOS có vòng tròn nhỏ ở chân cổng để nhắc "đảo"). Thực tế, NMOS kéo dây xuống GND rất tốt, còn PMOS kéo dây lên VDD rất tốt — nên mỗi loại được giao đúng việc nó giỏi. Cặp bù nhau (<em>complementary</em>) này đặt tên cho công nghệ <strong>CMOS</strong> (Complementary MOS), nền tảng của gần như mọi chip số: vi xử lý, ATmega328P, ESP32. Chính vì thế, khi trạng thái đứng yên, mạch CMOS gần như không tiêu điện (chỉ rò rỉ rất ít); nó tốn điện chủ yếu mỗi lần các công tắc <em>đổi trạng thái</em>. Muốn tiết kiệm pin: bắt chip đổi trạng thái ít đi (hạ xung nhịp) — bạn sẽ gặp ở chương năng lượng.</p>
<p>Mốc lịch sử đã kiểm: MOSFET được <strong>Mohamed Atalla và Dawon Kahng</strong> (Bell Labs) chế tạo năm <strong>1959</strong>; kiến trúc <strong>CMOS</strong> do <strong>Frank Wanlass</strong> (Fairchild) phát minh năm <strong>1963</strong>; chip <strong>Intel 4004</strong> (1971), vi xử lý một chip thương mại đầu tiên, chứa khoảng 2.300 transistor. Bài này không đi sâu vật lý bán dẫn — phần "vì sao một lớp điện áp lại tạo được kênh dẫn điện trong silic" nằm ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>. Còn bây giờ, ta chỉ cần quy tắc bảng trên.</p>
<p>Hình mặt cắt phía trên (nếu có) cho thấy một MOSFET thật nhìn từ bên cạnh: nền silic ở dưới, hai vùng cực nguồn/cực máng, lớp oxit mỏng và cực cổng nằm trên cùng. Các chữ giải thích nằm ở đoạn văn này vì ảnh không có chữ: cực cổng nằm <em>phía trên</em> lớp oxit, cực nguồn và cực máng nằm <em>hai bên</em>, và kênh dẫn (khi cổng được bật) hình thành <em>ngay dưới lớp oxit</em>, nối hai bên với nhau.</p>
<h3>3. Bậc 3 — Cổng NOT, NAND, NOR dựng từ transistor</h3>
<p><strong>Cổng logic (logic gate)</strong> là một mạch nhận một hay vài bit vào và cho một bit ra theo quy tắc cố định. Cách dựng cổng CMOS luôn theo một khuôn: <strong>một mạng kéo lên (pull-up) gồm PMOS nối đầu ra tới VDD</strong> và <strong>một mạng kéo xuống (pull-down) gồm NMOS nối đầu ra tới GND</strong>. Với mọi tổ hợp đầu vào, <em>đúng một</em> trong hai mạng dẫn điện: hoặc kéo đầu ra lên 1, hoặc kéo xuống 0.</p>
<p><strong>Cổng NOT</strong> (đảo, còn gọi inverter) đơn giản nhất: một PMOS ở trên, một NMOS ở dưới, cả hai chung chân cổng làm đầu vào. Vào 0 → PMOS đóng, NMOS mở → ra 1. Vào 1 → PMOS mở, NMOS đóng → ra 0. Tổng cộng <strong>2 transistor</strong>.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">VDD (mức cao, 1)</span><span class="lz-v">nguồn điện dương — "đỉnh" của thác nước</span></div>
  <div class="lz-layer"><span class="lz-k">Mạng kéo lên (PMOS)</span><span class="lz-v">dẫn khi các cổng ở mức 0; nối đầu ra lên VDD</span></div>
  <div class="lz-layer"><span class="lz-k">ĐẦU RA</span><span class="lz-v">dây duy nhất mà cổng tiếp theo sẽ đọc</span></div>
  <div class="lz-layer"><span class="lz-k">Mạng kéo xuống (NMOS)</span><span class="lz-v">dẫn khi các cổng ở mức 1; nối đầu ra xuống GND</span></div>
  <div class="lz-layer"><span class="lz-k">GND (mức thấp, 0)</span><span class="lz-v">đất — "đáy" của thác nước</span></div>
</div>
<p>Với hai đầu vào A, B, quy tắc <strong>nối tiếp = VÀ, song song = HOẶC</strong> từ bậc 1 cho ra hai cổng quan trọng nhất:</p>
<ul>
  <li><strong>NAND</strong> (NOT-AND): ra 0 <em>chỉ khi cả A và B đều bằng 1</em>. Mạng kéo xuống = hai NMOS <strong>nối tiếp</strong> (phải đóng cả hai mới kéo xuống được). Mạng kéo lên = hai PMOS <strong>song song</strong> (một cái đóng là đủ kéo lên). <strong>4 transistor.</strong></li>
  <li><strong>NOR</strong> (NOT-OR): ra 1 <em>chỉ khi cả A và B đều bằng 0</em>. Mạng kéo xuống = hai NMOS <strong>song song</strong>; mạng kéo lên = hai PMOS <strong>nối tiếp</strong>. <strong>4 transistor.</strong></li>
</ul>
<p>Đọc chương trình dưới đây (tệp <code>chay/emb-0-2-vi-sao-chip-tinh-duoc/01-cong-cmos.c</code>). Nó coi mỗi transistor là một công tắc theo đúng bảng ở mục 2, ghép mạng nối tiếp bằng toán tử <code>&amp;&amp;</code> ("và") và song song bằng <code>||</code> ("hoặc"), rồi kiểm tra rằng với mọi đầu vào <em>đúng một</em> mạng dẫn:</p>
<pre><code class="language-c">static int nmos(int g) { return g == 1; }   <span class="tok-comment">// NMOS dẫn khi cổng = 1</span>
static int pmos(int g) { return g == 0; }   <span class="tok-comment">// PMOS dẫn khi cổng = 0</span>

static Net cong_nand(int a, int b) {
    <span class="tok-comment">// kéo lên: 2 PMOS SONG SONG (||); kéo xuống: 2 NMOS NỐI TIẾP (&amp;&amp;)</span>
    Net n = { pmos(a) || pmos(b), nmos(a) &amp;&amp; nmos(b) };
    return n;
}</code></pre>
<p>Giải thích cú pháp: <code>static int nmos(int g)</code> là một hàm nhận số nguyên <code>g</code> và trả về 1 (đúng) hoặc 0 (sai); <code>g == 1</code> là phép so sánh (hai dấu bằng, khác với phép gán một dấu bằng). <code>Net n = { x, y };</code> tạo một "phiếu" (struct) có hai ô ghi kết quả của hai mạng. Chạy xong, bạn nhận được:</p>
<div class="out">=== NOT: 1 PMOS + 1 NMOS = 2 transistor ===
A | PMOS ON | NMOS ON | OUT | state
0 |    1    |    0    |  1  | OK -&gt; VDD
1 |    0    |    1    |  0  | OK -&gt; GND

=== NAND: 2 PMOS parallel + 2 NMOS series = 4 transistor ===
A B | pull_up pull_down | OUT | state
0 0 |    1        0     |  1  | OK -&gt; VDD
0 1 |    1        0     |  1  | OK -&gt; VDD
1 0 |    1        0     |  1  | OK -&gt; VDD
1 1 |    0        1     |  0  | OK -&gt; GND

=== NOR: 2 PMOS series + 2 NMOS parallel = 4 transistor ===
A B | pull_up pull_down | OUT | state
0 0 |    1        0     |  1  | OK -&gt; VDD
0 1 |    0        1     |  0  | OK -&gt; GND
1 0 |    0        1     |  0  | OK -&gt; GND
1 1 |    0        1     |  0  | OK -&gt; GND

Mismatches vs C operators (!, &amp;&amp;, ||): 0</div>
<p>Mỗi hàng ghi <code>OK -&gt; VDD</code> hoặc <code>OK -&gt; GND</code>: đầu ra luôn được kéo <em>chủ động</em> về một phía, và dòng cuối cho thấy 0 chỗ sai so với các toán tử <code>!</code>, <code>&amp;&amp;</code>, <code>||</code> của C. Bạn vừa "chứng minh bằng máy" rằng sơ đồ transistor ở trên đúng.</p>
<p><strong>Nếu… thì sao?</strong> Thử hình dung ghép nhầm: nếu mạng kéo xuống của NAND bị nối <em>song song</em> thay vì nối tiếp, thì khi A = 1, B = 0 cả hai mạng cùng dẫn: một đường thông thẳng từ VDD xuống GND qua các transistor — <strong>chập</strong>, dòng lớn, chip nóng; chương trình ở trên sẽ in <code>SHORT VDD-GND!</code> cho dòng đó (bài 🧪 bên dưới bảo bạn tự thử). Ngược lại nếu <em>không</em> mạng nào dẫn thì đầu ra lơ lửng (<code>FLOATING</code>) — giống chân hở ở bẫy trên. Thiết kế đúng là điều kiện để đầu ra luôn rõ ràng.</p>
<p>Điều kỳ diệu tiếp theo: <strong>chỉ cần NAND là dựng được mọi cổng khác</strong> — nên NAND (và cả NOR) được gọi là cổng <strong>vạn năng (universal)</strong>. Nối hai đầu vào của NAND lại với nhau cho ra NOT; NOT đặt sau NAND cho ra AND; NOT ở hai đầu vào rồi qua NAND cho ra OR; bốn NAND cho ra XOR ("khác nhau thì 1"). Chương trình <code>02-nand-van-nang.c</code> chỉ dùng một hàm <code>nand</code>:</p>
<pre><code class="language-c">static int nand(int a, int b) { return !(a &amp;&amp; b); }

static int g_not(int a)        { return nand(a, a); }
static int g_and(int a, int b) { return g_not(nand(a, b)); }
static int g_or(int a, int b)  { return nand(g_not(a), g_not(b)); }
static int g_xor(int a, int b) {
    int n1 = nand(a, b);
    return nand(nand(a, n1), nand(b, n1));
}</code></pre>
<div class="out">=== NAND only ===
A B | NOT(A) AND OR XOR
0 0 |   1     0   0  0
0 1 |   1     0   1  1
1 0 |   0     0   1  1
1 1 |   0     1   1  0

NAND count for NOT: 1
NAND count for AND: 2
NAND count for OR : 3
NAND count for XOR: 4
Mismatches: 0</div>
<p>Đây là ý nghĩa thật sự của "máy tính chỉ là công tắc": một loại cổng đủ cho mọi phép tính. Chip thật không chỉ dùng NAND (họ còn dùng NOR, XOR và nhiều "ô chuẩn" khác để tiết kiệm diện tích), nhưng nguyên lý không đổi. Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> sẽ dựng chúng kỹ hơn trên mạch; ở đây bạn chỉ cần tin và thấy được rằng nó đúng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đừng nối thẳng mạng kéo lên và mạng kéo xuống cùng dẫn.</strong> Một cổng CMOS đúng luôn có <em>đúng một</em> mạng dẫn. Nếu vì lỗi thiết kế, hoặc vì chân đầu vào lơ lửng ở mức "lưng chừng" (không rõ 0 hay 1), cả PMOS và NMOS có thể cùng dẫn một phần, tạo dòng chập VDD–GND làm chip nóng và tốn điện. Cách tránh: không bao giờ để chân đầu vào của mạch số lơ lửng; luôn có điện trở kéo hoặc nối cố định (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>).</p></div>
<h3>4. Bậc 4 — Bộ cộng nhị phân</h3>
<p>Có cổng rồi, ta cộng số. Hãy cộng tay <code>0101 + 0011</code> (tức 5 + 3) theo cột, từ phải sang trái, đúng như bạn cộng số thập phân ở tiểu học, chỉ khác là mỗi cột chỉ có 0 và 1:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cột 0</span><span class="lz-t">1 + 1 = 10</span><span class="lz-d">Viết 0, nhớ 1 sang cột bên trái. (Trong hệ nhị phân, 1 + 1 bằng 2, viết là 10.)</span></div>
  <div class="lz-step"><span class="lz-k">Cột 1</span><span class="lz-t">0 + 1 + 1 (nhớ) = 10</span><span class="lz-d">Viết 0, lại nhớ 1.</span></div>
  <div class="lz-step"><span class="lz-k">Cột 2</span><span class="lz-t">1 + 0 + 1 (nhớ) = 10</span><span class="lz-d">Viết 0, lại nhớ 1.</span></div>
  <div class="lz-step"><span class="lz-k">Cột 3</span><span class="lz-t">0 + 0 + 1 (nhớ) = 1</span><span class="lz-d">Viết 1, không còn nhớ. Kết quả 1000 = 8. Đúng!</span></div>
</div>
<p>Mỗi cột làm cùng một việc: nhận <strong>ba bit vào</strong> (bit A, bit B, bit nhớ từ cột bên phải) và cho <strong>hai bit ra</strong> (bit tổng, bit nhớ sang cột bên trái). Mạch làm việc này gọi là <strong>bộ cộng đầy đủ (full adder)</strong>. Quy luật rất gọn: <strong>bit tổng = A XOR B XOR nhớ vào</strong> (số lượng bit 1 là lẻ thì ra 1); <strong>bit nhớ ra = 1 khi có ít nhất hai bit 1 trong ba bit vào</strong>. Dựng bằng 9 cổng NAND, bạn có đoạn mã (rút từ <code>05-cpu-do-choi.c</code>, cũng là đúng mạch trong <code>03-bo-cong.c</code>):</p>
<pre><code class="language-c">static void full_adder(int a, int b, int cin, int *sum, int *cout) {
    int n1 = nand(a, b), n2 = nand(a, n1), n3 = nand(b, n1), x1 = nand(n2, n3); <span class="tok-comment">// x1 = a XOR b</span>
    int n5 = nand(x1, cin), n6 = nand(x1, n5), n7 = nand(cin, n5);
    *sum  = nand(n6, n7);   <span class="tok-comment">// a XOR b XOR cin</span>
    *cout = nand(n1, n5);   <span class="tok-comment">// nhớ ra</span>
}
<span class="tok-comment">// bộ cộng 8 bit: xâu 8 bộ cộng đầy đủ, nhớ đi từ bit thấp lên bit cao</span>
static uint8_t alu_add(uint8_t a, uint8_t b, int cin) {
    uint8_t s = 0; int c = cin;
    for (int i = 0; i &lt; 8; i++) {
        int si;
        full_adder((a &gt;&gt; i) &amp; 1, (b &gt;&gt; i) &amp; 1, c, &amp;si, &amp;c);
        s |= (uint8_t)(si &lt;&lt; i);
    }
    return s;
}</code></pre>
<p>Giải thích bốn mẩu cú pháp C mới: <code>int *sum</code> là một <strong>con trỏ</strong> — "địa chỉ của ô nhớ" để hàm <em>ghi kết quả ra ngoài</em> (hàm chỉ <code>return</code> được một giá trị, mà ta cần hai nên ghi hai kết quả qua <code>*sum</code> và <code>*cout</code>; <code>&amp;si</code> là "địa chỉ của biến <code>si</code>"). <code>(a &gt;&gt; i) &amp; 1</code> lấy <strong>bit thứ i</strong> của <code>a</code>: dịch phải <code>i</code> vị trí rồi giữ lại bit cuối (bạn sẽ học kỹ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>). <code>s |= x</code> "bật" các bit của <code>x</code> vào <code>s</code>. <code>uint8_t</code> = số nguyên không dấu đúng 8 bit (0–255); <code>si &lt;&lt; i</code> dịch bit <code>si</code> sang trái <code>i</code> vị trí để đặt đúng cột trước khi OR vào <code>s</code>. Kết quả chạy <code>03-bo-cong</code>:</p>
<div class="out">=== Full adder (1 bit) from 9 NAND ===
A B Cin | Sum Cout
0 0  0  |  0   0
0 0  1  |  1   0
0 1  0  |  1   0
0 1  1  |  0   1
1 0  0  |  1   0
1 0  1  |  0   1
1 1  0  |  0   1
1 1  1  |  1   1

=== 4-bit adder: examples ===
 5 +  3 = 0101 + 0011 -&gt; carry=0 sum=1000 (8)
 9 +  7 = 1001 + 0111 -&gt; carry=1 sum=0000 (0)
15 +  1 = 1111 + 0001 -&gt; carry=1 sum=0000 (0)
11 +  4 = 1011 + 0100 -&gt; carry=0 sum=1111 (15)

Exhaustive 4-bit test: 512 cases, 0 wrong

=== Size of N-bit ripple adder (4 transistors per 2-input NAND) ===
bits | NAND gates | transistors | gate levels (longest path)
   4 |         36 |         144 | 12
   8 |         72 |         288 | 20
  16 |        144 |         576 | 36
  32 |        288 |        1152 | 68

8-bit: 200 + 100 -&gt; sum=44 carry=1  (uint8_t: 44)
Mismatches: 0</div>
<p>Ba điều đáng chú ý trong output:</p>
<ul>
  <li><strong>Đúng tuyệt đối</strong>: "Exhaustive 4-bit test: 512 cases, 0 wrong" nghĩa là chương trình thử <em>mọi</em> tổ hợp (16 × 16 × 2) và không sai trường hợp nào. Bộ cộng 4 bit chỉ có 36 NAND = 144 transistor (mỗi NAND 2 đầu vào dùng 4 transistor, theo mục 3).</li>
  <li><strong>Bộ cộng càng rộng càng tốn công tắc và càng chậm</strong>: dòng nhớ phải chạy từ bit thấp lên bit cao qua từng bộ cộng (kiểu "ripple-carry" — nhớ lan như sóng). Số tầng cổng dài nhất ở bảng là 2 × số bit + 4. Vì đầu ra chỉ đúng sau khi mọi tầng ổn định, xung nhịp của chip phải đủ chậm cho đường dài nhất này. CPU hiện đại dùng mạch cộng nhanh hơn (như carry-lookahead — nhìn trước dòng nhớ; bạn gặp tên này ở môn <a href="/courses/computer-organization-and-architecture">CEA201</a>).</li>
  <li><strong>Hữu hạn bit nên có tràn</strong>: <code>200 + 100</code> trong 8 bit cho 44 và carry = 1, vì 300 = 256 + 44; số 256 "rơi" ra ngoài 8 bit. Đúng y như <code>uint8_t</code> trong C bạn viết.</li>
</ul>
<div class="callout warn"><strong>Sự cố thật — Ariane 5, chuyến bay 501 (4/6/1996).</strong> Tên lửa đẩy châu Âu Ariane 5 tự huỷ chưa đầy một phút sau khi cất cánh trong chuyến bay đầu tiên. Hội đồng điều tra của ESA kết luận nguyên nhân là phần mềm dẫn đường quán tính đổi một số thực 64 bit sang số nguyên có dấu 16 bit; giá trị lớn hơn mức 16 bit chứa được nên gây lỗi tràn (operand error), hệ thống dẫn đường tắt và tên lửa lệch hướng rồi bị tự huỷ. Cùng một bản chất với <code>200 + 100</code> ở trên: <em>số bit là hữu hạn, vượt quá là hỏng</em>. <strong>Bài học / cách phòng:</strong> luôn biết khoảng giá trị của từng biến, chọn kiểu đủ rộng, kiểm tra phạm vi trước khi ép kiểu, và thử cả các giá trị biên. Nguồn: báo cáo Hội đồng điều tra Ariane 501 (ESA, 1996) — link ở cuối bài.</div>
<h3>5. Bậc 5 — Flip-flop: nhớ một bit</h3>
<p>Mọi cổng ở trên đều <strong>không có trí nhớ</strong>: đầu ra chỉ phụ thuộc đầu vào <em>ngay lúc này</em>. Nhưng chương trình cần nhớ biến, cần nhớ dòng lệnh đang chạy. Muốn nhớ, phải có <strong>hồi tiếp (feedback)</strong>: đưa đầu ra của mạch quay lại làm đầu vào của chính nó.</p>
<p>Liên tưởng: hai người ngồi hai đầu <strong>bập bênh</strong>. Một người đang ngồi thấp thì người kia chắc chắn đang ở trên cao, và trạng thái đó <em>tự giữ</em> cho tới khi có ai đó đẩy mạnh làm bập bênh đổi bên. Hai trạng thái ổn định = 1 bit nhớ. Trong mạch: lấy <strong>hai cổng NOR</strong> và nối chéo đầu ra của cổng này vào đầu vào của cổng kia — đó là <strong>chốt SR (SR latch)</strong>, với hai chân <strong>S (set — đặt lên 1)</strong> và <strong>R (reset — đặt về 0)</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Set: S = 1, R = 0</span><span class="lz-d">Ngõ ra Q lên 1. Bập bênh đổi sang bên "1".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hold: S = 0, R = 0</span><span class="lz-d">Không ai đẩy: Q vẫn là 1. <strong>Đây là trí nhớ</strong> — đầu vào đã về 0 mà đầu ra vẫn nhớ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Reset: S = 0, R = 1</span><span class="lz-d">Q về 0. Bập bênh sang bên "0".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hold lần nữa</span><span class="lz-d">Q vẫn là 0. Cùng tổ hợp đầu vào (0,0) nhưng đầu ra phụ thuộc <em>lịch sử</em>.</span></div>
</div>
<p>Chương trình <code>04-flipflop.c</code> mô phỏng mạch này bằng cách <em>lặp</em> tính hai cổng NOR cho tới khi đầu ra dừng đổi (đúng như điện áp trong mạch thật "lắng" lại sau một thoáng):</p>
<pre><code class="language-c">typedef struct { int q, qn; } Sr;           <span class="tok-comment">// q và qn (= "không q") là hai đầu ra</span>
static void sr_settle(Sr *l, int s, int r) {
    for (int i = 0; i &lt; 8; i++) {           <span class="tok-comment">// lặp cho tới khi đứng yên</span>
        int q2  = nor(r, l-&gt;qn);
        int qn2 = nor(s, q2);
        if (q2 == l-&gt;q &amp;&amp; qn2 == l-&gt;qn) break;
        l-&gt;q = q2; l-&gt;qn = qn2;
    }
}</code></pre>
<p><code>l-&gt;q</code> nghĩa là "trường <code>q</code> của cấu trúc mà con trỏ <code>l</code> chỉ tới". Đầu ra mô phỏng:</p>
<div class="out">=== SR latch from 2 NOR ===
S R | Q Qn | note
1 0 | 1  0  | set
0 0 | 1  0  | hold (remembers 1)
0 1 | 0  1  | reset
0 0 | 0  1  | hold (remembers 0)
1 1 | 0  0  | forbidden: both 0</div>
<p>Hai dòng "hold" có cùng đầu vào <code>0 0</code> mà đầu ra khác nhau (1 rồi 0): đó chính là <strong>một bit nhớ</strong>. Dòng cuối (S = R = 1) là tổ hợp <strong>cấm</strong>: cả hai đầu ra cùng về 0, vô nghĩa, và khi thả cả hai ra cùng lúc thì mạch thật có thể lưỡng lự không biết rơi về bên nào.</p>
<p>Để hết tổ hợp cấm, người ta thêm vài cổng: có <strong>một chân dữ liệu D</strong> và <strong>một chân cho phép E (enable)</strong>. Khi E = 1, chốt <em>"trong suốt"</em> — Q bám theo D; khi E = 0, chốt <em>giữ nguyên</em>. Đó là <strong>chốt D (D latch)</strong>, dựng từ 4 cổng NAND. Vẫn còn một vấn đề: lúc trong suốt, nếu D nhảy lung tung thì Q nhảy theo. Giải pháp là ghép <strong>hai chốt D nối tiếp với E ngược nhau</strong> (chốt "chủ" master mở khi xung nhịp thấp, chốt "tớ" slave mở khi xung nhịp cao). Kết quả là <strong>flip-flop D (D flip-flop)</strong>: Q chỉ lấy giá trị D <strong>đúng khoảnh khắc xung nhịp (clock) nhảy từ 0 lên 1</strong> (<em>cạnh lên</em>), như chụp một tấm ảnh rồi giữ nguyên tấm ảnh đó cho tới lần chụp sau.</p>
<div class="out">=== D flip-flop (master-slave, 8 NAND + 1 inverter): Q changes only on rising edge ===
step CLK D | Q
   0  0   1 | 0
   1  1   1 | 1   &lt;- rising edge: captured D
   2  1   0 | 1
   3  0   0 | 1
   4  0   1 | 1
   5  1   1 | 1   &lt;- rising edge: captured D
   6  0   0 | 1
   7  1   0 | 0   &lt;- rising edge: captured D</div>
<p>Nhìn cột Q: ở bước 1 (cạnh lên) Q lấy D = 1. Ở bước 2, xung nhịp đang cao và D đổi sang 0 — Q <strong>không</strong> đổi theo. Chỉ đến bước 7 (một cạnh lên khác, lúc D = 0) Q mới đổi thành 0. Xung nhịp chính là "nhịp trống" cho cả chip: mọi flip-flop cùng chụp trạng thái mới tại cùng một khoảnh khắc.</p>
<p>Ghép nhiều flip-flop dùng chung một xung nhịp, ta có <strong>thanh ghi (register)</strong>. Thanh ghi 8 bit = 8 flip-flop. Thêm một bộ cộng, ta có <strong>bộ đếm (counter)</strong>: mỗi nhịp, giá trị cũ đi qua bộ cộng cộng 1 rồi được flip-flop chụp lại:</p>
<div class="out">=== 4-bit counter = 4 flip-flops + adder (+1 each clock) ===
clock | Q3 Q2 Q1 Q0 | value
    0 |  0  0  0  0 |  0
    1 |  0  0  0  1 |  1
    2 |  0  0  1  0 |  2
    3 |  0  0  1  1 |  3
…
   14 |  1  1  1  0 |  14
   15 |  1  1  1  1 |  15
   16 |  0  0  0  0 |  0
   17 |  0  0  0  1 |  1
Transistors in this NAND-built flip-flop: 8 NAND x 4 + 1 NOT x 2 = 34
An 8-bit register of such flip-flops: 8 x 34 = 272 transistors</div>
<p>Đếm 0, 1, 2, 3, … 15 rồi <strong>quay về 0</strong> (tràn 4 bit, y như bộ cộng ở mục 4). Cuối output là con số xây dựng: flip-flop kiểu dạy học trong bài (8 NAND + 1 đảo) tốn 34 transistor mỗi bit; một thanh ghi 8 bit kiểu này là 272 transistor. Chip thật dùng thiết kế tiết kiệm hơn, nhưng bạn đã thấy bậc thang: <em>nhớ 1 bit cũng chỉ là vài cổng NAND nối vòng</em>.</p>
<div class="note-ct"><strong>Liên hệ với Arduino của bạn:</strong> khi IOT102 bài 2.2 nói "chân 13 chính là bit PB5 của cổng B", thì bit đó nằm trong một <em>thanh ghi</em> tên <code>PORTB</code> — tức một hàng 8 flip-flop. Lệnh <code>digitalWrite(13, HIGH)</code> cuối cùng là ghi 1 vào flip-flop PB5; đầu ra của nó điều khiển transistor đầu ra nối chân 13 với VDD, và LED sáng. Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a> sẽ cho bạn tự ghi thanh ghi đó. Bộ nhớ <strong>SRAM</strong> 2 KB của ATmega328P cũng là cả một mảng "ô nhớ 1 bit" cùng loại nguyên lý (hai cổng đảo quay vòng), nên mất điện là mất sạch; còn <strong>Flash</strong> dùng cơ chế khác (giữ điện tích trong lớp cách điện) nên giữ được chương trình khi tắt nguồn.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Flip-flop không "thấy" mọi thay đổi của D — chỉ thấy lúc cạnh xung.</strong> Nếu tín hiệu vào đổi <em>sát ngay lúc</em> xung nhịp lên (ví dụ nút bấm do tay người, không đồng bộ với clock), flip-flop có thể kẹt ở trạng thái lưng chừng một lúc rồi rơi ngẫu nhiên về 0 hoặc 1 — hiện tượng gọi là <strong>metastability</strong> (siêu bền). Đây là một lý do tín hiệu từ bên ngoài (nút bấm, cảm biến) cần được "làm sạch" và đồng bộ trước khi dùng — nối tiếp với chủ đề chống dội ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 bài 4.4</a>.</p></div>
<h3>6. Bậc 6 — CPU: nhận lệnh và chạy từng nhịp xung</h3>
<p>Giờ ta có đủ ba món: <strong>cổng logic</strong> để tính, <strong>bộ cộng/ALU</strong> để làm phép số học, <strong>flip-flop/thanh ghi</strong> để nhớ. Ghép thêm một <strong>bộ nhớ</strong> chứa chương trình và một <strong>bộ điều khiển</strong> biết bật công tắc nào ở nhịp nào, ta có <strong>CPU</strong> (Central Processing Unit — bộ xử lý trung tâm). Một CPU tối thiểu có:</p>
<ul>
  <li><strong>Bộ đếm chương trình (PC — Program Counter)</strong>: thanh ghi chứa <em>địa chỉ ô nhớ của lệnh kế tiếp</em>.</li>
  <li><strong>Thanh ghi lệnh (IR — Instruction Register)</strong>: giữ lệnh đang được xử lý.</li>
  <li><strong>Thanh ghi dữ liệu</strong> (trong CPU đồ chơi dưới đây là một thanh ghi duy nhất tên <strong>A</strong>, gọi là <em>accumulator</em> — thanh ghi tích luỹ).</li>
  <li><strong>ALU</strong>: bộ cộng (và trừ, và các phép logic) ở mục 4.</li>
  <li><strong>Bộ nhớ</strong>: chứa cả lệnh lẫn dữ liệu — chỉ là các byte nằm ở các địa chỉ.</li>
  <li><strong>Bộ điều khiển (control unit)</strong>: máy trạng thái điều phối mọi thứ theo nhịp xung nhịp.</li>
</ul>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Xung nhịp (clock)</span><span class="lz-v">nhịp trống chung: mỗi tích tắc, mọi flip-flop chụp trạng thái mới</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ điều khiển</span><span class="lz-v">đọc mã lệnh, quyết định bật công tắc nào ở nhịp nào</span></div>
  <div class="lz-layer"><span class="lz-k">PC · IR · A (thanh ghi)</span><span class="lz-v">flip-flop xếp hàng: địa chỉ lệnh, lệnh hiện hành, dữ liệu</span></div>
  <div class="lz-layer"><span class="lz-k">ALU (bộ cộng/trừ)</span><span class="lz-v">tính toán bằng cổng logic như mục 4</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ nhớ</span><span class="lz-v">dãy byte: mã lệnh và dữ liệu, mỗi byte có một địa chỉ</span></div>
</div>
<p>CPU chạy một vòng lặp vô tận, gọi là <strong>chu trình lệnh (instruction cycle)</strong>: <strong>lấy lệnh (fetch) → giải mã (decode) → thực hiện (execute)</strong>, rồi lại lấy lệnh kế.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fetch — lấy lệnh</div><div class="lz-nsub">Đọc byte ở địa chỉ PC trong bộ nhớ, đưa vào IR; tăng PC lên 1 để trỏ lệnh kế.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Decode — giải mã</div><div class="lz-nsub">Bộ điều khiển tách IR thành mã lệnh (opcode: "làm gì") và toán hạng (operand: "với ô nhớ/số nào").</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Execute — thực hiện</div><div class="lz-nsub">Bật các công tắc phù hợp: ALU cộng, hay nạp thanh ghi từ bộ nhớ, hay ghi thanh ghi ra bộ nhớ, hay đổi PC để nhảy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quay lại bước 1</div><div class="lz-nsub">Xung nhịp kế tiếp, lệnh kế tiếp. Chương trình của bạn chỉ là một dãy byte được chạy kiểu này hàng triệu lần mỗi giây.</div></div></div>
</div>
<p>Để <em>thấy</em> điều này, tệp <code>05-cpu-do-choi.c</code> là một CPU 8 bit đồ chơi chạy được. Mỗi lệnh dài đúng <strong>1 byte</strong>: 3 bit đầu là mã lệnh, 5 bit sau là toán hạng (nên bộ nhớ chỉ 32 byte). Bộ lệnh gồm 8 lệnh, và ALU chính là bộ cộng NAND ở mục 4 (phép trừ làm bằng <strong>cộng bù hai</strong>: <code>a - b = a + (~b) + 1</code>, với <code>~b</code> là đảo mọi bit của b — ví dụ 5 − 1: 00000101 + 11111110 + 1 = 1<code>00000100</code>, bỏ bit thứ 9 còn 4):</p>
<table><thead><tr><th>Mã (3 bit)</th><th>Lệnh</th><th>Việc làm</th><th>Ví dụ</th></tr></thead><tbody><tr><td>000</td><td>LDI n</td><td>A = n (nạp hằng số)</td><td>LDI 5 → A = 5</td></tr><tr><td>001</td><td>LDA x</td><td>A = bộ nhớ[x]</td><td>LDA 30</td></tr><tr><td>010</td><td>STA x</td><td>bộ nhớ[x] = A</td><td>STA 29</td></tr><tr><td>011</td><td>ADD x</td><td>A = A + bộ nhớ[x] (ALU cộng)</td><td>ADD 29</td></tr><tr><td>100</td><td>SUB x</td><td>A = A − bộ nhớ[x] (cộng bù hai)</td><td>SUB 28</td></tr><tr><td>101</td><td>JNZ x</td><td>nếu A ≠ 0 thì PC = x (nhảy)</td><td>JNZ 4</td></tr><tr><td>110</td><td>OUT</td><td>in giá trị A ra</td><td>OUT</td></tr><tr><td>111</td><td>HLT</td><td>dừng máy</td><td>HLT</td></tr></tbody></table>
<p>Chương trình mẫu tính <strong>5 + 4 + 3 + 2 + 1</strong> bằng một vòng lặp (ô 28 chứa hằng số 1, ô 29 là bộ đếm, ô 30 là tổng). Phần lõi của CPU — đúng ba bước fetch/decode/execute — chỉ vài dòng:</p>
<pre><code class="language-c">IR = mem[PC];                    <span class="tok-comment">// FETCH: đọc lệnh tại địa chỉ PC</span>
PC = (uint8_t)((PC + 1) &amp; 31);   <span class="tok-comment">// PC trỏ sang lệnh kế (32 ô nên "&amp; 31" quay vòng)</span>
int op = IR &gt;&gt; 5, x = IR &amp; 31;   <span class="tok-comment">// DECODE: 3 bit cao = mã lệnh, 5 bit thấp = toán hạng</span>
switch (op) {                    <span class="tok-comment">// EXECUTE: tuỳ mã lệnh</span>
    case LDI: A = (uint8_t)x; break;
    case LDA: A = mem[x]; break;
    case STA: mem[x] = A; break;
    case ADD: A = alu_add(A, mem[x], 0); break;
    case SUB: A = alu_sub(A, mem[x]); break;
    case JNZ: if (A != 0) PC = (uint8_t)x; break;
    case OUT: printf("A = %d", A); break;
    case HLT: halted = 1; break;
}</code></pre>
<p>Mẫu cú pháp: <code>IR &gt;&gt; 5</code> dịch phải 5 bit, bỏ 5 bit thấp, còn lại 3 bit cao; <code>IR &amp; 31</code> giữ lại 5 bit thấp (31 = 00011111 trong nhị phân, gọi là <strong>mặt nạ bit</strong> — bit mask). Kết quả chạy:</p>
<div class="out">=== Program in memory (address: opcode operand) ===
 0: 000 00101  = 0x05  LDI 5
 1: 010 11101  = 0x5D  STA 29
 2: 000 00000  = 0x00  LDI 0
 3: 010 11110  = 0x5E  STA 30
 4: 001 11110  = 0x3E  LDA 30
 5: 011 11101  = 0x7D  ADD 29
 6: 010 11110  = 0x5E  STA 30
 7: 001 11101  = 0x3D  LDA 29
 8: 100 11100  = 0x9C  SUB 28
 9: 010 11101  = 0x5D  STA 29
10: 101 00100  = 0xA4  JNZ 4
11: 001 11110  = 0x3E  LDA 30
12: 110 00000  = 0xC0  OUT 0
13: 111 00000  = 0xE0  HLT 0

=== One instruction = 3 clock ticks (toy model) ===
clk   0 FETCH   PC=0 -&gt; IR=00000101, PC becomes 1
clk   1 DECODE  opcode=0 (LDI), operand=5
clk   2 EXECUTE A=5
clk   3-  5  PC= 1  STA 29  A=  5
clk   6-  8  PC= 2  LDI 0   A=  0
clk   9- 11  PC= 3  STA 30  A=  0
clk  12- 14  PC= 4  LDA 30  A=  0
clk  15- 17  PC= 5  ADD 29  A=  5
clk  18- 20  PC= 6  STA 30  A=  5
clk  21- 23  PC= 7  LDA 29  A=  5
clk  24- 26  PC= 8  SUB 28  A=  4
clk  27- 29  PC= 9  STA 29  A=  4
clk  30- 32  PC=10  JNZ 4   A=  4
  ...
clk 122 OUT     ==&gt; A = 15

HALT. instructions=42, clock ticks=126, mem[30] (sum)=15
Check: 1+2+...+5 = 15</div>
<p>Hãy đọc kỹ ba chỗ:</p>
<ul>
  <li><strong>Chương trình chỉ là các byte</strong> trong bộ nhớ (danh sách mã nhị phân/hex ở đầu). CPU không "hiểu" chữ <code>LDI</code>; nó chỉ thấy <code>00000101</code>, tách 3 bit cao và 5 bit thấp.</li>
  <li><strong>Mỗi lệnh chiếm đúng 3 nhịp</strong> trong mô hình dạy học này (fetch, decode, execute), nên 42 lệnh = 126 nhịp. CPU thật nhanh hơn: vi điều khiển AVR của Arduino có cơ chế <em>pipeline</em> hai tầng (vừa lấy lệnh kế vừa thực hiện lệnh hiện tại), nên phần lớn lệnh chỉ mất <strong>1 chu kỳ xung</strong> (theo datasheet ATmega328P).</li>
  <li><strong>Vòng lặp = lệnh nhảy</strong>: <code>JNZ 4</code> đổi PC về 4 khi A khác 0, nên đoạn 4–10 lặp 5 lần. Mọi <code>for</code>, <code>while</code>, <code>loop()</code> bạn viết cuối cùng được dịch thành những lệnh nhảy như thế.</li>
</ul>
<div class="callout ok"><strong>Bên trong chip ATmega328P của bạn:</strong> con chip trên Arduino UNO có cùng các thành phần như CPU đồ chơi, chỉ tinh vi hơn. Theo datasheet Microchip ATmega328P: lõi AVR 8 bit có <strong>32 thanh ghi đa dụng 8 bit</strong> nối thẳng vào ALU (thay cho một thanh ghi A duy nhất của ta); chương trình nằm trong <strong>Flash</strong> còn dữ liệu nằm trong <strong>SRAM</strong> với hai đường truyền riêng (kiến trúc gọi là <em>Harvard</em>), để vừa lấy lệnh vừa đọc/ghi dữ liệu được cùng lúc; lõi có pipeline hai tầng như đã nói. Xung nhịp 16 MHz trên UNO nghĩa là mỗi tích tắc dài đúng 62,5 ns (số tính từ chương trình <code>06-so-lieu.mjs</code>, ngay dưới đây). Tên các thanh ghi cổng như <code>PORTB</code> bạn đã gặp ở IOT102 chính là những hàng flip-flop của mục 5.</div>
<div class="out">=== Clock period at 16 MHz ===
1 / 16 MHz = 62.5 ns per tick
If an instruction takes 1 tick: 16 million instructions per second

=== Memory in transistors (EXAMPLE assumption: 6 transistors per SRAM bit) ===
SRAM 2 KB = 16384 bits -&gt; 98304 transistors in the cells
Intel 4004 (1971) had about 2300 transistors -&gt; SRAM cells alone = 42.7 x that

=== Ripple-carry speed limit (EXAMPLE assumption: 0.1 ns per NAND gate) ===
bits | levels | delay (ns) | max clock if this adder must finish in 1 tick
   4 |     12 |        1.2 | 833 MHz
   8 |     20 |        2.0 | 500 MHz
  16 |     36 |        3.6 | 278 MHz
  32 |     68 |        6.8 | 147 MHz

=== LED current for the Wokwi circuit (EXAMPLE assumptions: pin 5 V, LED drop 2.0 V) ===
R =  220 ohm -&gt; I = 13.6 mA
R =  330 ohm -&gt; I = 9.1 mA
R = 1000 ohm -&gt; I = 3.0 mA</div>
<p>Các con số trên là <strong>ví dụ với giả định ghi ngay trong tiêu đề</strong> (6 transistor cho mỗi bit SRAM là thiết kế phổ biến trong giáo trình; 0,1 ns mỗi cổng chỉ để minh hoạ bậc độ lớn), không phải thông số của một con chip cụ thể. Điều cần rút ra: (1) chỉ riêng các ô SRAM của 2 KB đã gấp khoảng 43 lần số transistor của cả chip Intel 4004 (1971) — nhờ quang khắc của bài 0.1; (2) nếu bộ cộng phải xong trong một tích tắc thì đường nhớ dài nhất đặt <strong>trần cho xung nhịp</strong>: thêm bit hoặc thêm tầng là phải chậm xung hoặc nghĩ ra mạch khéo hơn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — CPU 16 MHz không có nghĩa là chạy 16 triệu dòng C mỗi giây.</strong> 16 MHz là 16 triệu <em>tích tắc</em> mỗi giây. Một lệnh máy thường mất 1–vài tích tắc, và một dòng C có thể dịch ra nhiều lệnh máy. Ví dụ <code>digitalWrite()</code> của Arduino ở IOT102 bài 2.2 mất khoảng 50 chu kỳ xung vì phải tra bảng chân, còn ghi thẳng thanh ghi chỉ mất một hai lệnh. Đừng nhầm "tần số xung" với "số dòng mã chạy được".</p></div>
<h3>7. Ghép tất cả lại: từ công tắc tới đèn LED nhấp nháy</h3>
<p>Bạn vừa đi trọn chiều dọc của một vi điều khiển. Khi bạn nạp sketch Blink lên Arduino, chuyện xảy ra theo đường này:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mã C</span><span class="lz-t">digitalWrite(13, HIGH)</span><span class="lz-d">Trình biên dịch dịch ra các lệnh máy (dãy byte) lưu trong Flash.</span></div>
  <div class="lz-step"><span class="lz-k">CPU</span><span class="lz-t">Fetch → decode → execute</span><span class="lz-d">PC trỏ lệnh, bộ điều khiển giải mã, ALU và thanh ghi làm việc theo nhịp 16 MHz.</span></div>
  <div class="lz-step"><span class="lz-k">Thanh ghi</span><span class="lz-t">Bit PB5 của PORTB = 1</span><span class="lz-d">Một flip-flop chụp giá trị 1 ở cạnh lên của xung nhịp.</span></div>
  <div class="lz-step"><span class="lz-k">Transistor đầu ra</span><span class="lz-t">Chân 13 nối lên VDD</span><span class="lz-d">Đầu ra flip-flop mở một PMOS/NMOS trong mạch đầu ra, kéo chân lên khoảng 5 V.</span></div>
  <div class="lz-step"><span class="lz-k">LED + điện trở</span><span class="lz-t">Dòng chạy, LED sáng</span><span class="lz-d">Qua điện trở hạn dòng (bài 1.2), LED phát sáng. Mọi tầng dưới đều là công tắc.</span></div>
</div>
<h3>Chạy thử từng bước</h3>
<p>Máy Mac hoặc Linux thường đã có <code>cc</code> (trên Mac: nếu chưa có, gõ <code>cc --version</code> và làm theo gợi ý cài công cụ dòng lệnh). Máy Windows: dùng WSL (Ubuntu) hoặc cài một trình biên dịch C như gcc trong MSYS2. Chỉ cần Node.js 22 trở lên nếu bạn chỉ chạy hai tệp <code>.mjs</code>. Từ thư mục gốc của khoá:</p>
<pre><code class="language-bash">cd chay/emb-0-2-vi-sao-chip-tinh-duoc
<span class="tok-comment"># 1) biên dịch và chạy từng demo C</span>
for n in 01-cong-cmos 02-nand-van-nang 03-bo-cong 04-flipflop 05-cpu-do-choi; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: xong, $(wc -l &lt; "$n.txt") dòng"
done
<span class="tok-comment"># 2) hai demo Node.js</span>
node 06-so-lieu.mjs &gt; 06-so-lieu.txt 2&gt;&amp;1
node 07-node-tran-so.mjs &gt; 07-node-tran-so.txt 2&gt;&amp;1
cat 05-cpu-do-choi.txt</code></pre>
<p>Nếu mọi thứ đúng, bạn sẽ có bảy tệp <code>.txt</code> có nội dung trùng với các output trong bài. Một demo Node.js nữa nối bài này với thế giới web của bạn: cùng phép <code>200 + 100</code>, nhưng ở JavaScript:</p>
<pre><code class="language-javascript">const a = 200, b = 100;
console.log('JS number      :', a + b);            <span class="tok-comment">// số JavaScript bình thường: không tràn</span>
const u8 = new Uint8Array(1);                     <span class="tok-comment">// mảng 1 ô, mỗi ô đúng 8 bit không dấu</span>
u8[0] = a + b;
console.log('Uint8Array (8 bit):', u8[0]);
console.log('(a + b) &amp; 0xFF :', (a + b) &amp; 0xFF);   <span class="tok-comment">// mặt nạ giữ 8 bit thấp</span></code></pre>
<div class="out">JS number      : 300
Uint8Array (8 bit): 44
(a + b) &amp; 0xFF : 44</div>
<div class="note-ct"><strong>Liên hệ với backend của bạn:</strong> khi cuongthai.com đọc một byte từ <code>Buffer</code> hay <code>Uint8Array</code> (ví dụ gói dữ liệu từ thiết bị IoT qua MQTT), kiểu dữ liệu 8 bit đó <em>y hệt</em> thanh ghi 8 bit của ATmega328P: 200 + 100 quay vòng thành 44. Khi phần mềm server và firmware trao đổi số, hai bên phải thống nhất mỗi số rộng bao nhiêu bit, kể cả có dấu hay không.</div>
<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Hai mô phỏng, đều chạy ngay trên trình duyệt, không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ khi muốn lưu hoặc chia sẻ mới cần tài khoản). Ghi chú: trên Tinkercad Circuits (cần tài khoản Autodesk miễn phí, bạn tự tạo) bạn cũng dựng được đúng mạch và sketch này nếu muốn bám lab ở trường.</p>
<p><strong>A. Wokwi — bộ cộng 4 bit bằng NAND hiện trên 5 đèn LED.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>. Bấm dấu <code>+</code> (thêm linh kiện) để thêm 5 LED và 5 điện trở; bấm vào từng điện trở và đặt giá trị 220 (Ω). Nối dây theo bảng:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối tới</th><th>Ý nghĩa</th></tr></thead><tbody><tr><td>Arduino UNO</td><td>D2</td><td>⇒</td><td>Điện trở R1 chân 1</td><td>bit 0 của tổng</td></tr><tr><td>Điện trở R1</td><td>chân 2</td><td>⇒</td><td>LED1 chân A (anode)</td><td></td></tr><tr><td>LED1</td><td>chân C (cathode)</td><td>⇒</td><td>GND của Arduino</td><td></td></tr><tr><td>Arduino UNO</td><td>D3 → R2 → LED2 → GND</td><td>⇒</td><td>như hàng trên</td><td>bit 1 của tổng</td></tr><tr><td>Arduino UNO</td><td>D4 → R3 → LED3 → GND</td><td>⇒</td><td>như hàng trên</td><td>bit 2 của tổng</td></tr><tr><td>Arduino UNO</td><td>D5 → R4 → LED4 → GND</td><td>⇒</td><td>như hàng trên</td><td>bit 3 của tổng</td></tr><tr><td>Arduino UNO</td><td>D6 → R5 → LED5 → GND</td><td>⇒</td><td>như hàng trên</td><td>bit nhớ (carry)</td></tr></tbody></table>
<p>Xoá sketch mẫu, dán đoạn dưới vào <code>sketch.ino</code>, rồi bấm nút chạy (▶). Mỗi vòng, <code>a</code> đi từ 0 đến 15 và cộng với hằng <code>B = 5</code> bằng đúng mạch 9 NAND ở mục 4:</p>
<pre><code class="language-cpp">const int PIN_SUM[4] = {2, 3, 4, 5};   <span class="tok-comment">// LED bit 0..3 của tổng</span>
const int PIN_CARRY = 6;               <span class="tok-comment">// LED bit nhớ</span>

int nand(int a, int b) { return !(a &amp;&amp; b); }

void full_adder(int a, int b, int cin, int *sum, int *cout) {
  int n1 = nand(a, b), n2 = nand(a, n1), n3 = nand(b, n1), x1 = nand(n2, n3);
  int n5 = nand(x1, cin), n6 = nand(x1, n5), n7 = nand(cin, n5);
  *sum  = nand(n6, n7);
  *cout = nand(n1, n5);
}

void setup() {
  for (int i = 0; i &lt; 4; i++) pinMode(PIN_SUM[i], OUTPUT);
  pinMode(PIN_CARRY, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  const int B = 5;                      <span class="tok-comment">// đổi số này để thử các phép cộng khác</span>
  for (int a = 0; a &lt; 16; a++) {
    int c = 0, total = 0;
    for (int i = 0; i &lt; 4; i++) {       <span class="tok-comment">// bit 0 trước, nhớ truyền lên bit cao</span>
      int s;
      full_adder((a &gt;&gt; i) &amp; 1, (B &gt;&gt; i) &amp; 1, c, &amp;s, &amp;c);
      digitalWrite(PIN_SUM[i], s);
      total |= s &lt;&lt; i;
    }
    digitalWrite(PIN_CARRY, c);
    Serial.print(a);  Serial.print(" + ");  Serial.print(B);
    Serial.print(" = ");  Serial.print(total);
    Serial.print(" carry=");  Serial.println(c);
    delay(800);
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt demo <code>03-bo-cong.c</code> ở trên, cùng hàm <code>full_adder</code>.)</p>
<p><strong>Bạn sẽ thấy:</strong> cứ 0,8 giây các LED đổi một lần và cửa sổ Serial Monitor in một dòng. Với <code>a = 0</code>: LED bit 0 và bit 2 sáng (0101 = 5), đèn nhớ tắt, dòng in <code>0 + 5 = 5 carry=0</code>. Với <code>a = 3</code>: chỉ LED bit 3 sáng (1000 = 8). Với <code>a = 11</code>: 11 + 5 = 16 không vừa 4 bit — cả bốn LED tổng tắt, <strong>LED nhớ sáng</strong>, dòng in <code>11 + 5 = 0 carry=1</code>. Với <code>a = 15</code>: <code>15 + 5 = 4 carry=1</code>. Thấy LED nhớ bật đúng lúc tổng "quay vòng" nghĩa là mô phỏng đúng. Mỗi LED qua điện trở 220 Ω chịu khoảng 13,6 mA (ví dụ với giả định chân 5 V và LED sụt khoảng 2 V, xem phần cuối output của <code>06-so-lieu.mjs</code> ở mục 6): đủ sáng, an toàn cho chân chip.</p>
<div class="callout danger"><strong>An toàn điện:</strong> mạch trên là 5 V từ USB/mô phỏng — an toàn. Nhưng hãy giữ thói quen đúng ngay từ bây giờ: (1) <strong>không bao giờ</strong> bỏ điện trở khi nối LED vào chân chip — dòng không bị hạn chế có thể làm hỏng LED và chân vi điều khiển (mô phỏng có thể không báo lỗi, ngoài đời thì có); (2) <strong>không nối thẳng</strong> động cơ hay rơ-le vào chân vi điều khiển — chân chỉ chịu dòng rất nhỏ, tải lớn cần transistor hoặc mạch điều khiển riêng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>); (3) <strong>điện lưới 220 V</strong> không tự đụng khi chưa có người có kinh nghiệm hướng dẫn trực tiếp — chỉ mô phỏng, hoặc dùng module rơ-le cách ly; (4) khi cầm board và chip thật, xả tĩnh điện trước bằng cách chạm vật kim loại nối đất (bài 0.1).</div>
<p><strong>B. Falstad — tự lắp cổng NOT bằng hai MOSFET.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy trong trình duyệt, không cần tài khoản). Dùng menu <strong>Draw</strong> (vẽ) để thêm: một <strong>N-MOSFET</strong>, một <strong>P-MOSFET</strong>, một <strong>nguồn điện áp</strong> +5 V, một <strong>đất (Ground)</strong>, một <strong>Logic Input</strong> (công tắc 0/1) và một <strong>Logic Output</strong> hoặc đồng hồ đo điện áp. Tên mục menu có thể hơi khác giữa các phiên bản; nếu bạn không thấy, hãy mở vài mạch mẫu về logic trong menu <strong>Circuits</strong> để xem họ đặt linh kiện ở đâu. Cách nối (đúng như mục 3):</p>
<ul>
  <li>Cực <strong>cổng (gate)</strong> của cả hai MOSFET nối chung vào Logic Input.</li>
  <li><strong>Cực nguồn (source)</strong> của P-MOSFET nối +5 V; <strong>cực nguồn</strong> của N-MOSFET nối đất.</li>
  <li><strong>Cực máng (drain)</strong> của hai MOSFET nối với nhau — đây là <strong>đầu ra</strong>, nối tới Logic Output.</li>
</ul>
<p><strong>Bạn sẽ thấy:</strong> bấm công tắc đầu vào lên 1 thì đầu ra xuống gần 0 V; bấm về 0 thì đầu ra lên gần 5 V — mạch đảo. Bạn cũng sẽ thấy các chấm dòng điện chạy chủ yếu <em>lúc chuyển</em>, đứng yên thì gần như không có dòng chạy từ nguồn xuống đất. Nếu đầu ra không đảo, nhiều khả năng bạn nối nhầm cực nguồn với cực máng hoặc nhầm P/N: nhìn lại bảng ở mục 2.</p>
<h3>Ở công ty làm thế nào</h3>
<p>Kiến thức bài này là nền của công việc ở hai phía. Ở <strong>công ty thiết kế chip</strong>, kỹ sư viết mạch bằng ngôn ngữ mô tả phần cứng (như Verilog), mô phỏng hàng nghìn kịch bản kiểm chứng, và thử <em>vét cạn</em> với mạch nhỏ như bộ cộng 4 bit của ta (512 trường hợp) còn mạch lớn thì dùng thử ngẫu nhiên có ràng buộc và chứng minh hình thức. Vì sửa lỗi silicon rất đắt (bài 0.1), việc thử trước khi gửi đi sản xuất được làm cực kỳ kỹ. Một bài học lịch sử: năm 1994, giáo sư toán Thomas Nicely phát hiện bộ chia dấu phẩy động của một số chip Intel Pentium trả kết quả sai ở một vài phép chia hiếm gặp; nguyên nhân là vài ô sai/thiếu trong một bảng tra của mạch chia. Intel sau đó đổi chip cho người dùng. Lỗi phần cứng không "vá" bằng một bản cập nhật như web được.</p>
<p>Ở <strong>công ty sản phẩm nhúng/IoT</strong>, bạn là kỹ sư firmware. Những việc liên quan trực tiếp tới bài này:</p>
<ul>
  <li><strong>Viết logic thành hàm C thuần rồi kiểm thử trên máy tính trước khi nạp lên chip</strong> — đúng cách ta chạy <code>full_adder</code> và vòng lặp CPU ở trên. Test chạy trong vài mili-giây, đưa vào CI (tích hợp liên tục) như mọi dự án web.</li>
  <li><strong>Chuẩn viết mã MISRA C</strong> (bộ quy tắc C an toàn, dùng nhiều trong ô tô): có quy tắc về kích thước kiểu số nguyên và chuyển kiểu, nhằm tránh đúng các lỗi tràn/mất bit như <code>200 + 100</code> hay vụ Ariane 5. Công cụ phân tích tĩnh được chạy trong quy trình review.</li>
  <li><strong>Đọc datasheet</strong>: mục "Absolute Maximum Ratings" cho dòng tối đa mỗi chân; mục mô tả thanh ghi cho biết bit nào điều khiển gì. Bài 2.5 sẽ dạy cách đọc.</li>
  <li><strong>Review sơ đồ nguyên lý</strong> trước khi đặt mạch in: mỗi chân đầu vào có mức xác định chưa (điện trở kéo), mức điện áp hai chip nối nhau có khớp không (bài 4.4).</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao NAND được gọi là cổng vạn năng?"</strong><br /><em>Trả lời ngắn:</em> Vì chỉ với NAND có thể dựng NOT (nối hai đầu vào), AND (NAND rồi NOT), OR (NOT hai đầu vào rồi NAND) và mọi hàm logic khác; NOR cũng vậy. Nên một loại cổng đủ để xây cả máy tính.</li>
  <li><strong>"Latch và flip-flop khác nhau thế nào?"</strong><br /><em>Trả lời ngắn:</em> Latch nhạy theo <em>mức</em> của chân cho phép: khi mở nó "trong suốt" và đầu ra bám đầu vào. Flip-flop nhạy theo <em>cạnh</em> xung nhịp: chỉ lấy mẫu đầu vào đúng lúc xung nhảy lên (hoặc xuống), thường dựng từ hai latch master–slave.</li>
  <li><strong>"<code>uint8_t x = 200; x += 100;</code> thì x bằng bao nhiêu và vì sao?"</strong><br /><em>Trả lời ngắn:</em> x bằng 44. Phép cộng cho 300 nhưng chỉ lưu được 8 bit nên lấy 300 mod 256 = 44; số nguyên không dấu trong C được định nghĩa là quay vòng. Với số nguyên <em>có dấu</em>, tràn là hành vi không xác định — khác hẳn.</li>
  <li><strong>"Vì sao xung nhịp của chip có giới hạn trên?"</strong><br /><em>Trả lời ngắn:</em> Trong mỗi tích tắc, tín hiệu phải đi qua đường logic dài nhất (đường tới hạn — critical path) và lắng xuống trước khi flip-flop kế tiếp chụp. Xung nhanh hơn thời gian đó thì chụp phải giá trị chưa ổn định, sai kết quả.</li>
</ol>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả bảy chương trình theo mục "Chạy thử từng bước". Mở <code>01-cong-cmos.txt</code> và tìm dòng cuối: số chỗ sai so với toán tử C.</li>
  <li>Mở <code>01-cong-cmos.c</code>, trong hàm <code>cong_nand</code> đổi <code>nmos(a) &amp;&amp; nmos(b)</code> thành <code>nmos(a) || nmos(b)</code> (nối xuống thành song song), biên dịch và chạy lại. Đọc cột <code>state</code> của bảng NAND rồi đổi lại như cũ.</li>
  <li>Mở <code>05-cpu-do-choi.c</code>, đổi <code>LENH(LDI, 5)</code> ở dòng đầu chương trình thành <code>LENH(LDI, 7)</code> để tính 1 + 2 + … + 7. Chạy lại và đối chiếu.</li>
  <li>Trên Wokwi (mục 🔌 A), đổi <code>B = 5</code> thành <code>B = 9</code>, chạy lại và tìm lúc LED nhớ sáng đầu tiên.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) <code>01-cong-cmos.txt</code> báo 0 chỗ sai; (2) sau khi sửa, bảng NAND có đúng 2 dòng <code>SHORT VDD-GND!</code> (hàng A B = 0 1 và 1 0) và dòng cuối báo 2 chỗ sai; (3) chương trình CPU in <code>mem[30] (sum)=28</code> và <code>instructions=56, clock ticks=168</code>; (4) với <code>B = 9</code>, dòng Serial <code>7 + 9 = 0 carry=1</code> xuất hiện và LED nhớ sáng.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Transistor (công tắc bán dẫn)</span><span class="v">linh kiện ba chân bật/tắt dòng điện bằng điện áp ở chân điều khiển</span></div>
  <div class="kv"><span class="k">MOSFET (transistor hiệu ứng trường)</span><span class="v">loại transistor có cực cổng cách điện; có hai kiểu NMOS và PMOS</span></div>
  <div class="kv"><span class="k">CMOS (MOS bù nhau)</span><span class="v">ghép PMOS kéo lên với NMOS kéo xuống; đứng yên gần như không tiêu điện</span></div>
  <div class="kv"><span class="k">NAND — cổng vạn năng (universal gate)</span><span class="v">chỉ cần NAND là dựng được mọi cổng khác</span></div>
  <div class="kv"><span class="k">Bộ cộng đầy đủ (full adder)</span><span class="v">mạch cộng ba bit vào (A, B, nhớ vào) ra bit tổng và bit nhớ ra</span></div>
  <div class="kv"><span class="k">Flip-flop (mạch lật)</span><span class="v">mạch nhớ 1 bit, chỉ lấy dữ liệu ở cạnh lên của xung nhịp</span></div>
  <div class="kv"><span class="k">CPU và chu trình lệnh (instruction cycle)</span><span class="v">lấy lệnh → giải mã → thực hiện, lặp lại mỗi nhịp xung</span></div>
  <div class="kv"><span class="k">Xung nhịp (clock)</span><span class="v">tín hiệu tuần hoàn làm nhịp chung cho mọi flip-flop; UNO dùng 16 MHz</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một transistor MOSFET là công tắc điều khiển bằng điện áp ở cực cổng: NMOS dẫn khi cổng ở mức cao, PMOS dẫn khi cổng ở mức thấp.</li>
  <li>Quy tắc nối tiếp = VÀ, song song = HOẶC dựng được cổng NOT (2 transistor), NAND và NOR (4 transistor); NAND là cổng vạn năng nên một loại cổng đủ xây mọi mạch số.</li>
  <li>Bộ cộng nhị phân là chuỗi bộ cộng đầy đủ; số bit hữu hạn nên có tràn (200 + 100 trong 8 bit = 44, nhớ 1), nguồn gốc của vụ Ariane 5 năm 1996.</li>
  <li>Hồi tiếp tạo ra trí nhớ: chốt SR, chốt D rồi flip-flop chỉ chụp dữ liệu ở cạnh lên xung nhịp; nhiều flip-flop thành thanh ghi, ví dụ <code>PORTB</code>.</li>
  <li>CPU chạy vô hạn vòng fetch, decode, execute: PC chọn lệnh, bộ điều khiển giải mã, ALU và thanh ghi thực hiện; chương trình của bạn chỉ là dãy byte trong bộ nhớ.</li>
  <li>Bạn đã đi từ công tắc tới CPU; bài kế tiếp đặt chip này vào bản đồ các loại chip: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">Bài 0.3 — Bản đồ chip: MCU, MPU, SoC, FPGA</a>.</li>
</ul>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">ESA — Báo cáo điều tra Ariane 501</span><span class="lc-sub">Thông cáo chính thức của ESA về kết luận của hội đồng điều tra vụ tên lửa Ariane 5 tự huỷ năm 1996 vì lỗi tràn số.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Mở thẳng một dự án Arduino UNO trống trong trình duyệt để dán sketch bộ cộng 4 bit của bài này.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch trong trình duyệt, thấy dòng điện chạy: nơi tự lắp cổng NOT từ hai MOSFET.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Tài liệu gốc của con chip trên Arduino UNO: phần đặc điểm lõi AVR, thanh ghi, bộ nhớ và chu kỳ lệnh.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn — Hướng dẫn điện tử cho người mới</span><span class="lc-sub">Kho bài hướng dẫn miễn phí về điện tử cơ bản, transistor, logic số và Arduino, có nhiều hình minh hoạ.</span></span>
</a>
<a class="link-card" href="https://www.nand2tetris.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Nand2Tetris — Dựng máy tính từ cổng NAND</span><span class="lc-sub">Khoá miễn phí nổi tiếng: bắt đầu từ cổng NAND và đi tới một máy tính chạy được chương trình — đúng tinh thần của bài này.</span></span>
</a>
<a class="link-card" href="/courses/computer-organization-and-architecture">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">CEA201 — Kiến trúc máy tính (Academy)</span><span class="lc-sub">Môn ở trường đào sâu nhị phân, ALU và chu trình lệnh; đọc thêm để đối chiếu góc nhìn lý thuyết.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 0.3 — Bản đồ chip</span><span class="lc-sub">Vi điều khiển khác vi xử lý thế nào; AVR, ESP32, STM32 và Raspberry Pi nằm ở đâu trên bản đồ.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — The chip landscape: MCU, MPU, SoC, FPGA — Arduino, ESP32, STM32, Raspberry Pi|||0.3 — Bản đồ chip: MCU, MPU, SoC, FPGA — Arduino, ESP32, STM32, Raspberry Pi",
      slug: "emb-0-3-ban-do-chip",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt vi điều khiển, vi xử lý, SoC và FPGA lên một bản đồ, so sánh Arduino/AVR, ESP32, STM32 và Raspberry Pi bằng số liệu và chương trình chạy thật, rồi biết khi nào chọn board nào.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · The chip landscape</span>
<h2>Chips are not sorted by "strong or weak" but by the job they must do: microcontrollers keep time, microprocessors run Linux, FPGAs rewire their own hardware</h2>
<p class="lead">Arduino, ESP32, STM32, Raspberry Pi, FPGA — they sound like five different worlds, but the differences come down to a few questions: does the chip bundle its own memory and control pins, does it run a bare program or an operating system, or does it not run a program at all and instead change its circuit? After this lesson you can read that map and say which board a project needs, and why.</p>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">lesson 0.1</a> you saw a chip "printed" onto a wafer (a disc of silicon); in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">lesson 0.2</a> you saw billions of switches become a CPU. This lesson steps back and looks at the whole "chip market": they are all CPUs, so why is one cheap and runs Arduino, another runs Linux, another rewires its own insides? This closes the "what is a chip" part of Section 0; Chapter 1 then starts electricity from zero.</p>
<p>↪ <strong>Already covered in IOT102:</strong> the Arduino UNO and its ATmega328P chip in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">Lesson 2.1</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Lesson 2.2</a>, and the "move up to the ESP32" hint in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">Lesson A.1</a>. We do not re-teach the UNO here; we place it on the map and ask: why does it have only 2 KB of RAM, and when does it stop being enough?</p>
<p>The picture above (if present) shows four boards side by side: an Arduino UNO-style board, an ESP32 board with an antenna, an STM32 board with connectors, and a small Raspberry Pi-style computer. If there is no picture, no problem: the main idea is that <strong>they are the same size as a hand, yet the four boards do four kinds of work</strong>.</p>

<h3>0. Three ideas you need before drawing the map</h3>
<p>A <strong>core</strong> is the part of the chip that actually runs instructions: fetch an instruction, decode it, compute (you saw a toy CPU in lesson 0.2). A chip may have one core (UNO) or several (the ESP32 has two, the Raspberry Pi 4 has four).</p>
<p>An <strong>ISA — Instruction Set Architecture</strong> — is the "menu" of instructions a core understands: add, load, jump… A program compiled for one menu runs only on cores that understand that menu, like a disc that plays only in the right kind of player. AVR, Xtensa, RISC-V and ARM are four different menus (section 3).</p>
<p><strong>Three kinds of memory</strong>, pictured as things on a study desk: <strong>SRAM</strong> (static RAM) is the <em>desktop</em> — very fast, inside the chip, but small; <strong>DRAM</strong> (dynamic RAM, what a computer simply calls "RAM") is the <em>bookshelf in the room</em> — much bigger, cheaper per byte, a separate chip, and it must be constantly "refreshed" because its tiny capacitors leak; <strong>Flash</strong> (or an SD card) is the <em>storeroom</em> — it keeps data with the power off, but it is slow. From IOT102 Lesson 2.2: the UNO has 32 KB Flash, 2 KB SRAM, 1 KB EEPROM (ATmega328P datasheet).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Desktop · SRAM</span><span class="lz-v">Fastest, inside the chip, small (UNO: 2 KB). Your program's variables live here; power off and they are gone.</span></div>
<div class="lz-layer"><span class="lz-k">Bookshelf · DRAM</span><span class="lz-v">Large (Raspberry Pi: gigabytes), a separate chip on the board, needs a memory controller. Power off and it is gone.</span></div>
<div class="lz-layer"><span class="lz-k">Storeroom · Flash, SD card</span><span class="lz-v">Keeps data when powered off: programs, the operating system, files. Slower, and limited in write cycles.</span></div>
</div>
<p>With those three ideas, the map has five groups. Read the table once to get familiar; the next sections explain each row:</p>
<table><thead><tr><th>Group</th><th>Main idea</th><th>Example in this course</th><th>Runs</th></tr></thead><tbody>
<tr><td><strong>MCU</strong> — microcontroller</td><td>Core + Flash + SRAM + control pins packed into <em>one</em> chip</td><td>ATmega328P (UNO), ESP32, STM32, RP2040</td><td>A bare program or an RTOS</td></tr>
<tr><td><strong>MPU</strong> — microprocessor</td><td>A strong core; RAM, storage and power are <em>separate</em> parts on the board</td><td>The Cortex-A chip on a Raspberry Pi 4</td><td>An operating system such as Linux</td></tr>
<tr><td><strong>SoC</strong> — system on chip</td><td>A way of <em>packaging</em>: many blocks (core, Wi-Fi, memory…) on one die</td><td>ESP32 (an MCU built as a SoC), the Broadcom chip on a Pi (an MPU built as a SoC)</td><td>Depends on the chip</td></tr>
<tr><td><strong>FPGA</strong> — field-programmable gate array</td><td>It does not run instructions; you <em>rewire</em> its inner circuit</td><td>Only met on the map, not used in the course</td><td>The circuit you describe</td></tr>
<tr><td><strong>ASIC</strong> — application-specific integrated circuit</td><td>A chip designed for one job, unchangeable after manufacture</td><td>The chip in a phone charger, a coin-mining chip…</td><td>One fixed job</td></tr>
</tbody></table>

<h3>1. How a microcontroller (MCU) differs from a microprocessor (MPU)</h3>
<p>Picture a <strong>studio flat</strong> and a <strong>house built from parts</strong>. An MCU is the studio: bed, kitchen and bathroom in one room — walk in and live there, compact, low power. An MPU is a very clever person (the brain) who carries nothing: the desk (RAM), the filing cabinet (memory card) and the power supply all sit in other rooms and must be wired together. The brain is far stronger, but to get any work done you need a whole house of rooms.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">MCU · one chip</span><span class="lz-t">Everything in one</span><span class="lz-d">Core, Flash holding the program, SRAM for variables, input/output pins, timers, ADC, UART — on one piece of silicon. Apply power and it runs.</span></div>
<div class="lz-step"><span class="lz-k">MPU · chip + board</span><span class="lz-t">A brain plus its companions</span><span class="lz-d">A strong core (several cores, an MMU), plus separate DRAM chips, a separate memory card or eMMC, a separate power circuit. A few seconds to tens of seconds to boot Linux.</span></div>
<div class="lz-step"><span class="lz-k">Consequence</span><span class="lz-t">Price, power, timing accuracy</span><span class="lz-d">An MCU is cheap, can sleep at very low power, and runs instructions cycle by cycle. An MPU is strong and uses more power, but its timing is hard to predict exactly.</span></div>
</div>
<p>An <strong>MMU (Memory Management Unit)</strong> is a hardware block that gives each program the illusion of its own private memory; thanks to it Linux can run many programs without one buggy program taking down the whole machine. Cortex-A cores (used on the Raspberry Pi) have an MMU; Cortex-M cores (used in STM32) do not. That is the real technical border between "can run full Linux" and "cannot".</p>
<p>And the numbers? The program below (<code>01-bo-nho-va-ti-le.c</code>) divides each chip's RAM by the UNO's 2 KB of SRAM, then asks: does one picture frame even fit in RAM?</p>
<pre><code class="language-c">double qvga = 320.0 * 240.0 * 1.0;     // grey image 320x240: 1 byte per pixel
double fhd  = 1920.0 * 1080.0 * 3.0;   // Full HD colour image: 3 bytes per pixel
printf("ảnh xám = %.1f lần SRAM của UNO&#92;n", qvga / (2 * 1024.0));</code></pre>
<div class="out">== RAM của từng chip so với UNO ==
ATmega328P (UNO)                 2048 byte  gấp          1 lần UNO
STM32F446RE                    131072 byte  gấp         64 lần UNO
RP2040 (Pico)                  270336 byte  gấp        132 lần UNO
ESP32                          532480 byte  gấp        260 lần UNO
Raspberry Pi 4 (4 GB)      4294967296 byte  gấp    2097152 lần UNO

== Một khung ảnh có vừa RAM không? ==
Ảnh xám 320x240      =     76800 byte =   37.5 lần SRAM của UNO
Ảnh màu 1920x1080    =   6220800 byte =   3038 lần SRAM của UNO
Ảnh màu 1920x1080 / SRAM ESP32 = 11.7 lần (chưa kể phần hệ thống đã dùng)
Ảnh màu 1920x1080 / RAM Pi 4 4 GB = 0.0014 (rất nhỏ)</div>
<p>(Sources: 2 KB — ATmega328P datasheet; 520 KB SRAM — Espressif's ESP32; 264 KB — Raspberry Pi's RP2040; 128 KB — ST's STM32F446; the Raspberry Pi 4 has a 4 GB version with separate RAM. Here 1 KB = 1024 bytes. The program's output text is in Vietnamese; the numbers are what matter.) Read the picture-frame part closely: even a small grey image is almost forty times the UNO's SRAM, so the UNO cannot hold even a small frame in RAM; the ESP32 can hold the small image but not a Full HD one; the Raspberry Pi holds thousands of frames. That is why <strong>cameras, image recognition, browsers and databases</strong> belong to MPUs, while <strong>reading buttons, spinning motors and measuring temperature</strong> belong to MCUs.</p>
<div class="callout ok"><strong>Why are MCUs cheap?</strong> Partly because the die is small: a wafer costs a fixed amount, the smaller the die the more of them you cut out, and the lower the chance that each one catches a defect (you saw the formula in lesson 0.1). The program <code>07-die-va-gia.c</code> runs with <em>assumptions</em>: a 300 mm wafer, a defect density of 0.1 defects/cm² and a constant wafer cost — a teaching model, not any company's numbers.</div>
<div class="out">== Wafer 300 mm, D0 = 0,1 lỗi/cm2 (mô hình ví dụ) ==
loại die                              mm2  die/wafer hiệu suất  die tốt giá/die tốt
die nhỏ kiểu MCU 8 bit                4      17338     99.6%      17269         1.0x
die vừa kiểu MCU 32 bit              25       2694     97.5%       2627         6.6x
die lớn kiểu SoC                    100        640     90.5%        579        29.8x
die rất lớn kiểu bộ xử lý máy chủ      400        143     67.0%         96       180.2x
(giá/die tốt tính theo chi phí wafer không đổi, lấy die nhỏ nhất làm 1,0x)</div>
<p>A die 100 times larger makes the price per good die jump many times over: fewer dies <em>and</em> more of them defective. That is why big MPU chips are expensive while a tiny 8-bit MCU can be sold extremely cheaply.</p>
<div class="callout ok"><strong>"SoC" is not a type on the same level as MCU.</strong> MCU/MPU describe a <em>role</em> (self-sufficient or needing separate parts). SoC describes a <em>way of packaging</em>: many blocks on one die. The ESP32 is both an MCU (self-sufficient, running a bare program or an RTOS) and a SoC (Wi-Fi and Bluetooth built into the same chip). The Broadcom chip on a Pi is an MPU built as a SoC: it packs cores, a GPU and many peripherals onto one die, but the RAM is still a separate chip.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "MPU" has two meanings; do not mix them up.</strong> In this lesson MPU means <em>micro processing unit</em> (a microprocessor). But in ARM Cortex-M documents, <strong>MPU means Memory Protection Unit</strong>: a small block that lets you mark regions of memory as read-only or no-execute. It does <em>not</em> turn a Cortex-M into a chip that runs Linux (it has no virtual-address translation like an MMU). When you meet the letters MPU, check the context: is it about a whole chip, or about a block inside a Cortex-M core?</p></div>

<h3>2. Three ways to run a program: bare, RTOS, operating system</h3>
<p>All of them "run a program", but at three levels of leaning on someone else. Picture <em>a cook</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bare-metal</span><span class="lz-v">You cook everything from A to Z, alone, with nobody cutting in. The program is one big loop: <code>setup()</code> then <code>loop()</code> forever — exactly like the IOT102 Arduino sketches. Timing is the easiest to predict; you handle everything yourself.</span></div>
<div class="lz-layer"><span class="lz-k">RTOS (real-time operating system)</span><span class="lz-v">A tiny coordinator shares the kitchen between a few cooks (called <em>tasks</em>); whoever is more urgent goes first. Small, and it still answers on time. The ESP32 runs FreeRTOS underneath; you will learn it in lesson 11.4.</span></div>
<div class="lz-layer"><span class="lz-k">General-purpose OS (Linux)</span><span class="lz-v">A big restaurant with a manager, a pantry and a head chef: it runs very many programs at once, with a file system, networking and drivers. Powerful and convenient, but the manager may be "busy" and you cannot know exactly when.</span></div>
</div>
<p>The most important difference is <strong>determinism in time</strong>. In motor control, a command that is 1 millisecond late can make a robot fall over. A <strong>hard real-time</strong> system is one where being late is <em>wrong</em>, not just slow. Measure it yourself: the program <code>04-jitter.mjs</code> asks your computer's operating system to "sleep exactly 1000 µs" (µs is a microsecond, one millionth of a second) and records how long it really took, 300 times. The lower half computes the hardware timer Timer0 of the ATmega328P at 16 MHz.</p>
<pre><code class="language-javascript">const kho = new Int32Array(new SharedArrayBuffer(4));
const ngu = (ms) =&gt; Atomics.wait(kho, 0, 0, ms);   // hand the CPU to the OS for ms milliseconds
const t0 = process.hrtime.bigint();
ngu(1);                                           // ask to sleep 1 ms
const dt_us = Number(process.hrtime.bigint() - t0) / 1000;</code></pre>
<div class="out">== Hệ điều hành đa dụng: xin ngủ 1000 µs, đo 300 lần ==
ít nhất  = 1087 µs
trung bình = 1506 µs
p99      = 1563 µs
nhiều nhất = 1571 µs
lần trễ nhất so với hẹn = 571 µs (mỗi lần chạy mỗi khác)

== Timer0 của ATmega328P ở 16 MHz: chia 64, OCR0A = 249 ==
một nhịp đếm = 4 µs
chu kỳ ngắt  = (249 + 1) × 4 µs = 1000 µs
tần số ngắt  = 1000 Hz
độ trễ vào hàm ngắt tối thiểu 4 chu kỳ xung nhịp = 0.25 µs (theo datasheet)</div>
<p><strong>Your numbers will differ</strong> (a different machine, a different operating system and a different moment all change them) — that is exactly the point. Asking to sleep 1000 µs, even the fastest case overshoots by tens of µs, the average overshoots by hundreds of µs, and every run differs because the operating system decides which process goes first. The lower part is completely different: a hardware counter divides the 16 MHz clock by 64, counts 250 ticks of 4 µs each, exactly 1000 µs every time; even when jumping into an interrupt handler the minimum delay is only 4 clock cycles (0.25 µs) per the datasheet. When timing matters the microcontroller wins, not because it is faster, but because <em>nobody cuts in</em>.</p>
<p>A short note on "hand the CPU over" in the code: <code>Atomics.wait</code> is how Node.js sleeps synchronously (it avoids Node's own timers, which round to milliseconds), close to what a C program does by calling <code>nanosleep</code> on Linux. What you are seeing is the delay of your own computer's operating system.</p>
<div class="callout warn"><strong>A real story: Mars Pathfinder (1997).</strong> The Mars probe ran the real-time operating system VxWorks. After landing, its computer kept resetting itself. The cause was <strong>priority inversion</strong>: a low-priority task held a shared lock, a medium-priority task cut in, so a high-priority task had to wait past its deadline and a watchdog reset the system. The engineers fixed it by switching on <em>priority inheritance</em> remotely, on a spacecraft very far from Earth. Lesson: <strong>choosing an RTOS and configuring it correctly is a life-or-death matter</strong>, and you need a way to update remotely (lessons 11.5, 14.3).</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a stronger chip does control better".</strong> Putting a 1000-times-per-second motor control loop on a Raspberry Pi sounds reasonable because a Pi is hundreds of times faster than a UNO. But Linux does not promise the loop runs exactly every 1 ms: sometimes another process, a driver or a memory-card write cuts in, and the measurement above showed delays that vary from run to run. A balancing robot that worked yesterday wobbles today because the timing slipped. How to avoid it: give the work that needs exact timing to an MCU (or an RTOS), give heavy work and big memory to the Pi, and let the two talk over UART or I2C (see lesson 16.5).</p></div>

<h3>3. The core: AVR, Xtensa, RISC-V, ARM Cortex-M</h3>
<p>The core is the "brain"; a manufacturer picks an ISA and builds a core around it. The four menus you will meet:</p>
<table><thead><tr><th>Core</th><th>Data width</th><th>Who uses it</th><th>Worth remembering</th></tr></thead><tbody>
<tr><td><strong>AVR</strong></td><td>8 bit</td><td>ATmega328P in the Arduino UNO (Atmel, now part of Microchip)</td><td>Simple and easy to learn; 32 registers of 8 bits; 1 cycle for most instructions. A 32-bit number must be added one byte at a time.</td></tr>
<tr><td><strong>Xtensa</strong></td><td>32 bit</td><td>ESP32 (Espressif): two Xtensa LX6 cores, up to 240 MHz</td><td>A configurable core from Cadence (formerly Tensilica). The original ESP32 and the ESP32-S3 use Xtensa.</td></tr>
<tr><td><strong>RISC-V</strong></td><td>32 bit (64-bit versions exist)</td><td>ESP32-C3 (Espressif) and many newer chips</td><td>An <em>open</em> ISA: anyone can design a core to the standard without buying an ISA licence.</td></tr>
<tr><td><strong>ARM Cortex-M</strong></td><td>32 bit</td><td>STM32 (ST), RP2040 (Raspberry Pi), nRF52 (Nordic), Arduino UNO R4…</td><td>Arm <em>sells core designs</em> to hundreds of companies, so the same core appears in many chips with shared tools. There are M0, M0+, M3, M4, M7… (small to strong).</td></tr>
</tbody></table>
<p>A way to remember it: <strong>AVR = an 8-column abacus</strong> (simple, one column at a time); <strong>ARM/Xtensa/RISC-V = a 32-column abacus</strong> (a big number in one go). So a 32-bit family is wider not only in clock speed but in <em>work done per instruction</em>. The program <code>03-cong-8-va-32-bit.c</code> does exactly what an AVR does when adding two 32-bit numbers: four 8-bit additions chained by the carry bit — the adder of lesson 0.2, but at the instruction level.</p>
<pre><code class="language-c">// byte 0: ADD, later bytes: ADC (also add the carry from the previous byte)
unsigned tong = x + y + nho;              // x, y are one byte of a and b
kq |= (uint32_t)(tong &amp; 0xFFu) &lt;&lt; (8 * byte);   // write the result byte in place
nho = tong &gt;&gt; 8;                         // the carry moves to the next byte</code></pre>
<div class="out">== 0x0001FFFF + 0x00000001 bằng 4 phép cộng 8 bit ==
  byte 0: 0xFF + 0x01 + nhớ 0 = 0x100 -&gt; ghi 0x00, nhớ ra 1
  byte 1: 0xFF + 0x00 + nhớ 1 = 0x100 -&gt; ghi 0x00, nhớ ra 1
  byte 2: 0x01 + 0x00 + nhớ 1 = 0x002 -&gt; ghi 0x02, nhớ ra 0
  byte 3: 0x00 + 0x00 + nhớ 0 = 0x000 -&gt; ghi 0x00, nhớ ra 0
kết quả = 0x00020000 sau 4 phép cộng 8 bit
một phép cộng 32 bit: 0x00020000</div>
<p>The <code>byte 0</code> line shows <code>0xFF + 0x01 = 0x100</code>: it does not fit in 8 bits, so it writes <code>0x00</code> and <em>carries 1 to the next byte</em>. That carry travels through byte 1 and only stops at byte 2, giving exactly <code>0x00020000</code>. A million random pairs all match the plain 32-bit addition. On an AVR that is 1 ADD + 3 ADC instructions (1 cycle each), on a Cortex-M just 1 ADD instruction.</p>
<div class="callout ok"><strong>The <code>int</code> type is not the same on every chip.</strong> The rest of the output shows the consequence: <code>40000 + 40000</code> in a 16-bit number gives <code>14464</code> (80000 − 65536), while in a 32-bit number it gives exactly 80000. On the Arduino UNO, <code>int</code> is <em>16 bits</em>; on the ESP32 and STM32 it is 32 bits. You will check this yourself with <code>sizeof(int)</code> on Wokwi in the 🔌 section. The safe habit: use fixed-width types such as <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code> (lesson 6.1). This is also a cousin of the <em>Ariane 5</em> failure (lesson 0.2): converting between widths without checking.</div>
<div class="out">== Cùng phép 40000 + 40000: số 16 bit (như int trên AVR) và số 32 bit ==
uint16_t: 40000 + 40000 = 14464
uint32_t: 40000 + 40000 = 80000
80000 - 65536 = 14464
máy này: sizeof(int) = 4 byte (UNO: 2 byte, ESP32 và STM32: 4 byte)</div>

<h3>4. 🔬 Inside the chip: the "switch panel" of 8-bit AVR and 32-bit ARM</h3>
<p>A <strong>register</strong> is like a "switch panel on the wall": flip one bit and one pin changes. Different chips have different panels. (You will study registers and memory-mapped I/O properly later, in lesson 5.2 of chapter 5; here is just a first look.) First, four pieces of C syntax you will meet in the code:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Bit shift <code>1 &lt;&lt; 5</code></span><span class="v">builds a number with exactly bit 5 set: <code>0b00100000</code> = 0x20. A "mask" for picking one pin.</span></div>
<div class="kv"><span class="k"><code>|=</code> set, <code>&amp;= ~</code> clear, <code>^=</code> toggle</span><span class="v"><code>x |= m</code> sets the bits in m; <code>x &amp;= ~m</code> clears them; <code>x ^= m</code> flips them. All other bits stay as they are.</span></div>
<div class="kv"><span class="k"><code>volatile</code></span><span class="v">tells the compiler "this value can change outside the program" (hardware changes it), so do not drop any read or write.</span></div>
<div class="kv"><span class="k"><code>struct</code> and the pointer <code>-&gt;</code></span><span class="v">a <code>struct</code> groups several variables into one block; <code>p-&gt;ODR</code> means "go to address p, take the member ODR". Registers sit side by side, which matches a struct.</span></div>
</div>
<p>The program <code>02-thanh-ghi-8-va-32-bit.c</code> runs two fake "panels" in your computer's RAM. On a real chip, the ATmega328P's <code>PORTB</code> sits at the fixed address <code>0x25</code> (<code>DDRB</code> at 0x24, <code>PINB</code> at 0x23, per the datasheet), and a line like <code>#define PORTB (*(volatile uint8_t *)0x25)</code> means "treat address 0x25 as one byte, and make every read or write real". The code you type here is identical to AVR code; only the place where the variable lives differs.</p>
<pre><code class="language-c">// AVR 8 bit: 1 bit = 1 pin, 8 pins per register
DDRB |= (1u &lt;&lt; PB5);          // set bit 5 of DDRB: PB5 (pin 13) becomes an output
PORTB ^= (1u &lt;&lt; PB5);         // flip bit 5 of PORTB: the LED changes state

// ARM 32 bit, STM32 F4/L4 style: 2 bits per pin in MODER
GPIOA-&gt;MODER = (GPIOA-&gt;MODER &amp; ~(3u &lt;&lt; (5 * 2))) | (1u &lt;&lt; (5 * 2));  // clear 2 bits then write 01
GPIOA-&gt;ODR ^= (1u &lt;&lt; 5);   // flip bit 5 of ODR</code></pre>
<div class="out">== AVR 8 bit: đặt PB5 (chân 13) làm ngõ ra rồi nháy ==
DDRB     = 0b00000000  (0x00)
DDRB     = 0b00100000  (0x20)
PORTB    = 0b00100000  (0x20)
PORTB    = 0b00000000  (0x00)
DDRB     = 0b00101000  (0x28)
PORTB    = 0b00001000  (0x08)
Một thanh ghi 8 bit = đúng 8 chân của cổng B; 1 bit cho 1 chân.

== ARM 32 bit kiểu STM32: đặt PA5 làm ngõ ra ==
MODER    = 0b00000000_00000000_00000000_00000000  (0x00000000)
MODER    = 0b00000000_00000000_00000100_00000000  (0x00000400)
ODR      = 0b00000000_00000000_00000000_00100000  (0x00000020)
ODR      = 0b00000000_00000000_00000000_00000000  (0x00000000)
Mỗi chân cần 2 bit trong MODER, nên 16 chân dùng hết 32 bit.

== Vị trí các thanh ghi trong struct (offsetof) ==
MODER  offset 0x00
IDR    offset 0x10
ODR    offset 0x14
sizeof(GPIO_TypeDef) = 24 byte

== Dòng qua LED nối PB5 (ví dụ: nguồn 5 V, LED sụt 2,0 V, điện trở 220 ohm) ==
I = (5,0 - 2,0) / 220 = 13.6 mA</div>
<p>Compare the two halves. On the AVR, one 8-bit register controls exactly 8 pins at 1 bit each, so <code>DDRB</code> going from <code>0x00</code> to <code>0x20</code> sets only bit 5. In the STM32 style each pin needs 2 bits in <code>MODER</code> (00 input, 01 output, 10 alternate function, 11 analog), so pin 5 sits at bits 10–11 and <code>MODER</code> becomes <code>0x00000400</code>. The same idea, "make this pin an output", written two ways, both just flipping bits. The <code>offsetof</code> part shows the registers lying side by side in the struct (MODER at offset 0x00, IDR 0x10, ODR 0x14) just like a chip's register table — so one pointer to the port's base address is enough to reach every register. Note that the demo struct is simplified to 6 registers (MODER, OTYPER, OSPEEDR, PUPDR, IDR, ODR), which is why <code>sizeof</code> prints 24 bytes; the real STM32F4 GPIO register table also has BSRR, LCKR, AFRL and AFRH, so the real struct is longer (0x28 = 40 bytes). Base addresses and register names <em>differ between STM32 families</em>; always read the reference manual of the family you use (lesson 12.2). The last line computes the current through an LED: assuming a 5 V supply, a 2.0 V LED drop and a 220 Ω resistor, it gives 13.6 mA, within what a UNO pin can supply (lesson 7.1 teaches current limits).</p>
<div class="callout danger"><strong>Safety:</strong> a microcontroller pin can supply only a tiny current. Never wire a motor, relay or coil directly to a pin — the large current and reverse spike can destroy the chip. Always go through a transistor/MOSFET or an isolated module (lessons 3.4, 9.4, 9.6). Mains 220 V is <strong>not to be touched on your own</strong> without someone qualified guiding you; this course only simulates it or uses an isolated relay module.</div>

<h3>5. Four familiar names: Arduino, ESP32, STM32, Raspberry Pi</h3>
<p>These four names are not the same kind of thing, so this is where beginners mix them up most. Tell apart the <strong>chip</strong> (the piece of silicon), the <strong>board</strong> (the circuit board carrying the chip and connectors), and the <strong>ecosystem</strong> (software, libraries, community).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Arduino — an ecosystem, not a chip</div><div class="lz-nsub">A board + the Arduino IDE software + a familiar set of functions such as <code>digitalWrite</code>. Arduino began in 2005 in Ivrea (Italy). The Arduino UNO R3 uses the ATmega328P chip (AVR, 8 bit); the UNO R4 uses the Renesas RA4M1 chip (Cortex-M4). Arduino-style libraries also run on the ESP32 and STM32.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 — a microcontroller with Wi-Fi and Bluetooth built in</div><div class="lz-nsub">From Espressif; the ESP8266 became popular from 2014, the ESP32 launched in 2016. The original ESP32: two Xtensa LX6 cores up to 240 MHz, 520 KB SRAM. The program is stored in an external Flash chip inside the module. Strength: low-cost networked IoT devices.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STM32 — ST's family of Cortex-M microcontrollers</div><div class="lz-nsub">Hundreds of part numbers from small to strong, sharing the same tools; widely used in industry and cars. Example STM32F446RE: Cortex-M4 up to 180 MHz, 512 KB Flash, 128 KB SRAM. Strength: many timers, ADCs, DMA, CAN; steady control loops.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Raspberry Pi — a small computer running Linux</div><div class="lz-nsub">The first Raspberry Pi appeared in 2012. The Pi 4 and Pi 5 use a Broadcom chip with Cortex-A cores, separate RAM measured in GB, and run Raspberry Pi OS (Linux). Do not confuse it with the <strong>Raspberry Pi Pico</strong>: the Pico uses the RP2040 chip (two Cortex-M0+ cores up to 133 MHz, 264 KB SRAM) — that is a <em>microcontroller</em>, launched in 2021, and it has a template on Wokwi.</div></div></div>
</div>
<p>A compact table to set them side by side:</p>
<table><thead><tr><th>Family</th><th>Core</th><th>RAM (SRAM inside the chip)</th><th>Runs</th><th>Strength</th></tr></thead><tbody>
<tr><td>Arduino UNO R3 (ATmega328P)</td><td>AVR 8 bit, 16 MHz</td><td>2 KB</td><td>A bare program</td><td>Learning, small projects, plenty of examples</td></tr>
<tr><td>ESP32</td><td>Xtensa 32 bit, 2 cores</td><td>520 KB</td><td>FreeRTOS, a bare program</td><td>Wi-Fi, Bluetooth, IoT, OTA</td></tr>
<tr><td>STM32F446RE</td><td>Cortex-M4, up to 180 MHz</td><td>128 KB</td><td>A bare program, an RTOS</td><td>Control, industry, many peripherals</td></tr>
<tr><td>Raspberry Pi 4</td><td>Cortex-A, several cores</td><td>(separate DRAM, measured in GB)</td><td>Linux</td><td>Cameras, graphics, a small server, Node.js</td></tr>
</tbody></table>
<p>Figures come from datasheets: ATmega328P (Microchip), ESP32 (Espressif), STM32F446 (ST), RP2040 (Raspberry Pi). Re-check them against the datasheet when you buy a real chip — that is also a professional habit (lesson 2.5).</p>
<div class="callout warn"><strong>A real story: the chip shortage of 2020–2023.</strong> In those years demand jumped suddenly while factories could not keep up; many carmakers cut production for lack of chips, and many popular boards became hard to buy or more expensive. Lesson for firmware people: <strong>do not tie your code to one chip</strong>. Put the hardware behind its own layer (HAL — hardware abstraction layer), use tools such as PlatformIO so switching boards is easy (lessons 6.5 and 12.2), and ask from day one "if this chip is out of stock, what replaces it?" — exactly the question the purchasing department asks at a company.</div>

<h3>6. FPGA: it does not run a program, it rewires its circuit</h3>
<p>Everything so far <em>runs instructions in order</em>: fetch one, execute, fetch the next. Picture <strong>a cook following a recipe</strong>: very flexible, but only one thing at a time. An <strong>FPGA</strong> is different: instead of hiring one cook, you <em>build a whole kitchen assembly line</em> with many people working in parallel, each at a fixed station. To get a different line you do not change the people, you "rewire".</p>
<p>The picture above (if present) shows a grid of small squares laid out evenly, with wires between them that can branch; that is the mental image of an FPGA: many identical cells plus a network of wires that can be switched. If there is no picture, no problem — the text below explains it with a program that really runs.</p>
<p>Inside an FPGA there are thousands to millions of <strong>logic cells</strong>, each with a <strong>LUT (look-up table)</strong> and a flip-flop (remembers 1 bit, lesson 0.2), plus a network of wires that can be switched on or off. A 4-input LUT is a table of 16 cells: the 4 inputs pick one of the 16 cells, and the value in that cell is the output. <strong>Changing the 16 bits in the table changes what the cell does</strong> while the hardware stays the same. The configuration file for all the cells is called a <strong>bitstream</strong>, like a wiring drawing. The program <code>06-fpga-lut.c</code> simulates exactly that:</p>
<pre><code class="language-c">static int lut(uint16_t cau_hinh, int a, int b, int c, int d) {
  int chi_so = a | (b &lt;&lt; 1) | (c &lt;&lt; 2) | (d &lt;&lt; 3);   // 4 inputs pick 1 of 16 cells
  return (cau_hinh &gt;&gt; chi_so) &amp; 1;                    // read the matching bit
}</code></pre>
<div class="out">== Cùng một ô LUT, bốn cấu hình 16 bit khác nhau ==
AND 4 đầu vào  cấu hình = 0x8000
OR 4 đầu vào   cấu hình = 0xFFFE
XOR 4 đầu vào  cấu hình = 0x6996
tổng (a^b^cin)  cấu hình = 0x9696
nhớ ra (đa số) cấu hình = 0xE8E8

== Bộ cộng đầy đủ bằng 2 LUT: a + b + cin ==
a=0 b=0 cin=0  -&gt;  tổng=0 nhớ=0
a=1 b=0 cin=0  -&gt;  tổng=1 nhớ=0
a=0 b=1 cin=0  -&gt;  tổng=1 nhớ=0
a=1 b=1 cin=0  -&gt;  tổng=0 nhớ=1
a=0 b=0 cin=1  -&gt;  tổng=1 nhớ=0
a=1 b=0 cin=1  -&gt;  tổng=0 nhớ=1
a=0 b=1 cin=1  -&gt;  tổng=0 nhớ=1
a=1 b=1 cin=1  -&gt;  tổng=1 nhớ=1
số dòng sai = 0

== Bộ cộng 4 bit nối 4 cặp LUT: kiểm mọi cặp 0..15 ==
256 cặp, số cặp sai = 0
Số bit cấu hình của 8 LUT (4 cặp x 2) = 128 bit</div>
<p>Look at the five configurations: <code>0x8000</code> sets only bit 15 (a=b=c=d=1), so it is an AND gate; <code>0xFFFE</code> sets every bit except bit 0, so it is OR; <code>0x6996</code> is a 4-input XOR. Two LUTs configured as <code>0x9696</code> (sum) and <code>0xE8E8</code> (carry out) combine into a full adder — the very adder lesson 0.2 built from NAND gates — and four such pairs chained carry-out to carry-in make a 4-bit adder, checked against all 256 pairs. That is why an FPGA can "change its circuit": the same hardware, different 16 bits.</p>
<div class="callout ok"><strong>When do you use an FPGA?</strong> When you need many processing paths running <em>truly at the same time</em> (very high-speed signal processing, a custom protocol, trying out a chip design before sending it to manufacture — lesson 0.1), or when you want to build your own CPU (a <em>soft core</em>) inside the FPGA. You describe the circuit in a hardware language such as Verilog or VHDL, and the vendor's tools turn it into a bitstream. Many FPGAs keep their configuration in SRAM, so it must be loaded again at every power-up, usually from a small Flash chip next to it. This course does <em>not</em> use FPGAs: we only need to know where they sit on the map.</div>
<p>An <strong>ASIC</strong> is the next step: when the circuit is final and sold in very large numbers, a chip that cannot be changed is manufactured just for it. Fast and cheap at volume, but with a very large up-front design cost (lesson 0.1 says why). An FPGA is "a circuit you can fix", an ASIC is "a circuit carved in stone".</p>

<h3>7. How a Raspberry Pi running Linux differs from an ESP32</h3>
<p>This is the pair beginners find "alike yet different", because both are small, both join Wi-Fi, both have GPIO pins. But inside they work in very different ways. Compare the path from power-on to doing the real job:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">ESP32</span><span class="lz-t">Power → code in ROM → bootloader → application</span><span class="lz-d">The core runs fixed start-up code inside the chip, loads the application from Flash, then enters <code>setup()</code>/<code>loop()</code>. Very fast, and there is no operating system that must be "shut down" properly.</span></div>
<div class="lz-step"><span class="lz-k">Raspberry Pi</span><span class="lz-t">Power → boot software → Linux kernel → services → application</span><span class="lz-d">It must read the memory card, start the Linux kernel and several services before your program runs. A few seconds to tens of seconds, and it needs a proper shutdown.</span></div>
</div>
<table><thead><tr><th>Criterion</th><th>ESP32 (microcontroller)</th><th>Raspberry Pi (Linux)</th></tr></thead><tbody>
<tr><td>Software</td><td>One program (firmware), usually on FreeRTOS</td><td>A full operating system with many processes</td></tr>
<tr><td>Languages</td><td>C/C++ (Arduino, ESP-IDF); MicroPython is possible</td><td>Nearly any language: Python, <strong>Node.js</strong>, Java, C…</td></tr>
<tr><td>Timing</td><td>Predictable, steady loops</td><td>Hard to predict exactly (measured in section 2)</td></tr>
<tr><td>Sudden power loss</td><td>Tolerated if the code writes Flash correctly</td><td>Risk of corrupted files or memory card if it was writing</td></tr>
<tr><td>Power use</td><td>Very frugal sleep modes (lesson 7.5)</td><td>Uses more, hard to run on a battery for long</td></tr>
<tr><td>GPIO pins</td><td>Close to the hardware: write registers directly</td><td>Reached through the operating system's drivers: slower and less exact in timing</td></tr>
<tr><td>Typical output</td><td>Sensors, motors, relays, sending data</td><td>Cameras, graphical interfaces, databases, a small server</td></tr>
</tbody></table>
<p><strong>For you, the interesting point is Node.js:</strong> a Pi can run Node.js, Express and even PostgreSQL — like a small VPS sitting in your home. An ESP32 does not run Node.js; it sends data up (MQTT or HTTP) to a Node.js backend somewhere else. The familiar smart-home pattern: several ESP32s with sensors and relays, and one Pi or one VPS acting as broker + server (lessons 13.1, 13.2).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — wiring 5 V into a 3.3 V GPIO pin.</strong> The GPIO pins of the ESP32 and the Raspberry Pi work at 3.3 V and cannot take 5 V; the UNO outputs 5 V. If you wire a 5 V output pin of the UNO straight into an ESP32 or Pi pin to "talk", the chip may fail at once or slowly die. How to avoid it: use a level shifter or a voltage divider (lesson 4.4) and always check the pin voltage limits in the datasheet before connecting. Also, the Pi's memory card needs a stable supply and a proper shutdown; a power cut mid-write can corrupt data.</p></div>
<p><strong>Mixing them is normal:</strong> robots and mini self-driving cars often have <em>two layers</em>: a Pi (or ESP32-CAM) handles images and decides "turn left", while an MCU runs the steady motor-control loop. The two talk over UART (lesson 10.1). Giving the right job to the right chip is exactly what this lesson wants you to take away.</p>

<h3>8. When to pick which board</h3>
<p>Ask five questions in order and stop at the first "yes":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Need a camera, an operating system, Node.js?</span><span class="lz-d">Yes ⇒ Raspberry Pi (add an MCU if there are motors that need exact timing).</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Need many parallel processing paths you design yourself?</span><span class="lz-d">Yes ⇒ FPGA (rarely needed at learning level).</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Need Wi-Fi, Bluetooth, OTA?</span><span class="lz-d">Yes ⇒ ESP32.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Need a steady control loop, many timers, ADC, DMA, industrial toughness?</span><span class="lz-d">Yes ⇒ STM32.</span></div>
<div class="lz-step"><span class="lz-k">Question 5</span><span class="lz-t">Anything else: simple, still learning?</span><span class="lz-d">Arduino UNO — many examples, simulated ready-made on Tinkercad and Wokwi.</span></div>
</div>
<p>The program <code>05-chon-board.mjs</code> writes exactly those five questions as a pure function and runs it for each rung of the project ladder. This is a <strong>rule of thumb for learning</strong>, not a law — an ESP32 can do a line-following car, an STM32 can do IoT, and a mini elevator runs fine on a UNO. But the result shows each chip's "character":</p>
<pre><code class="language-javascript">function chon(y) {
  if (y.camera || y.chayNode) return { chon: 'Raspberry Pi (Linux)' /* … */ };
  if (y.songSongTuyChinh)     return { chon: 'FPGA' /* … */ };
  if (y.wifiBle)              return { chon: 'ESP32' /* … */ };
  if (y.vongLapDeu &amp;&amp; y.nhieuNgoaiVi) return { chon: 'STM32' /* … */ };
  return { chon: 'Arduino UNO (ATmega328P)' /* … */ };
}</code></pre>
<div class="out">== Gợi ý chọn board cho từng bậc thang dự án (quy tắc ngón tay cái) ==
Đèn giao thông             -&gt; Arduino UNO (ATmega328P)   | phụ: ESP32 nếu cần nhiều RAM | vì: đơn giản, nhiều ví dụ, mô phỏng sẵn trên Tinkercad và Wokwi
Thang máy mini             -&gt; STM32                      | phụ: ESP32 nếu cần thêm Wi-Fi | vì: timer, ADC, DMA phong phú, dòng chip cùng họ dễ nâng cấp
Khoá cửa có kết nối        -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Trạm thời tiết chạy pin    -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Nhà thông minh             -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Xe dò line                 -&gt; Arduino UNO (ATmega328P)   | phụ: ESP32 nếu cần nhiều RAM | vì: đơn giản, nhiều ví dụ, mô phỏng sẵn trên Tinkercad và Wokwi
Robot cân bằng             -&gt; STM32                      | phụ: ESP32 nếu cần thêm Wi-Fi | vì: timer, ADC, DMA phong phú, dòng chip cùng họ dễ nâng cấp
Ô tô tự lái mini (camera)  -&gt; Raspberry Pi (Linux)       | phụ: cộng thêm MCU lo động cơ | vì: xử lý ảnh cần RAM lớn và thư viện Linux
Đội thiết bị IoT có OTA    -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Máy chủ Node.js tại nhà    -&gt; Raspberry Pi (Linux)       | phụ: một mình Pi là đủ | vì: chạy Node.js, cơ sở dữ liệu cần hệ điều hành
Bộ lọc tín hiệu tự chế     -&gt; FPGA                       | phụ: MCU nếu tốc độ đủ | vì: cần nhiều đường xử lý chạy cùng lúc, tự thiết kế phần cứng</div>
<p>Read the "phụ" (secondary) column: the mini self-driving car picks a Pi <em>plus</em> an MCU — exactly the two-layer pattern of section 7. The "Máy chủ Node.js tại nhà" (home Node.js server) row is a reminder that a Pi can run exactly what you now run on a VPS.</p>
<div class="callout ok"><strong>"What if…?"</strong> If you use a Raspberry Pi only to blink one LED on a schedule: it works, but it burns power, boots slowly, and can corrupt the memory card on a power cut — like driving a truck to buy vegetables. If you use a UNO for face recognition: not enough RAM (section 1 computed it: even one small frame is many times the SRAM). Choosing <em>just enough</em> always beats choosing <em>the strongest</em>.</div>
<p><strong>Your real situation:</strong> the IOT102 course at FPTU lends an Arduino KIT from the library, so the UNO is the right choice for the labs (cheap, well documented, Tinkercad ready). When a group project needs to send data over the network, that is exactly the moment to "move up to the ESP32" as Lesson A.1 suggests. And when you want a car with a camera, you move to a Pi + MCU. This map tells you when to switch.</p>

<h3>Run it step by step</h3>
<p>You need a Mac/Windows machine with <strong>Node.js 22 or newer</strong> (check with <code>node --version</code>) and a C compiler (<code>cc</code> or <code>gcc</code>; on Windows use WSL or MinGW). Download the files in the folder <code>chay/emb-0-3-ban-do-chip/</code> into one directory, open a terminal there and run in order:</p>
<pre><code class="language-bash"># Step 1: chip RAM compared with the UNO
cc -std=c11 -Wall -O2 -o 01-bo-nho 01-bo-nho-va-ti-le.c -lm &amp;&amp; ./01-bo-nho

# Step 2: 8-bit (AVR) and 32-bit (STM32-style) registers
cc -std=c11 -Wall -O2 -o 02-thanh-ghi 02-thanh-ghi-8-va-32-bit.c -lm &amp;&amp; ./02-thanh-ghi

# Step 3: 32-bit add done as four 8-bit adds, and 16-bit overflow
cc -std=c11 -Wall -O2 -o 03-cong 03-cong-8-va-32-bit.c -lm &amp;&amp; ./03-cong

# Step 4: operating-system delay and the AVR Timer0 (Node.js)
node 04-jitter.mjs

# Step 5: the board-picking function for each rung of the project ladder (Node.js)
node 05-chon-board.mjs

# Step 6: FPGA-style LUT, then the die and price model
cc -std=c11 -Wall -O2 -o 06-fpga 06-fpga-lut.c -lm &amp;&amp; ./06-fpga
cc -std=c11 -Wall -O2 -o 07-die 07-die-va-gia.c -lm &amp;&amp; ./07-die</code></pre>
<p>If <code>cc</code> reports "not found" on plain Windows, do not guess at installs: use WSL, or run on Wokwi/Tinkercad in the section below. Step 4 gives different numbers on every run — that is normal and is exactly what you should see. The other programs give the same result every time.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Here we prove, on a simulated "real chip", the two things the lesson just claimed: (1) on the UNO one bit of <code>PORTB</code> drives pin 13, (2) <code>int</code> on the UNO is smaller than on the ESP32. Wokwi runs a new project right in the browser with no sign-in (only saving and sharing need an account).</p>
<p><strong>Try 1 — Arduino UNO:</strong> open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — new Arduino UNO</a>. Add an LED and a resistor with the <code>+</code> button in the interface, then wire them as in the table:</p>
<table><thead><tr><th>Part · pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>220 Ω resistor · pin 1</td><td>⇒</td><td>UNO · digital pin 13</td></tr>
<tr><td>220 Ω resistor · pin 2</td><td>⇒</td><td>LED · anode (long leg, "A")</td></tr>
<tr><td>LED · cathode (short leg, "C")</td><td>⇒</td><td>UNO · GND</td></tr>
</tbody></table>
<p>Paste the code into <code>sketch.ino</code> and press run (▶):</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(9600);
  DDRB |= (1 &lt;&lt; PB5);          // PB5 = pin 13: make it an output through the register
  Serial.print("sizeof(int) = ");
  Serial.println(sizeof(int));
}

void loop() {
  PORTB ^= (1 &lt;&lt; PB5);         // flip bit 5 of PORTB: the LED changes state
  delay(500);
}</code></pre>
<p>(This part runs on Wokwi/real board — see 🔌; the logic matches demo <code>02-thanh-ghi-8-va-32-bit.c</code> above.)</p>
<div class="callout ok"><strong>You will see:</strong> the LED blinks about every half second (the "L" LED on the UNO board, if the simulation shows it, blinks too since it shares pin 13), and the Serial Monitor shows <code>sizeof(int) = 2</code>. The 2 means <code>int</code> takes 2 bytes (16 bits) on the UNO — just like the <code>uint16_t</code> case in step 3.</div>
<p><strong>Try 2 — ESP32:</strong> open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi — new ESP32</a>. No extra wiring is needed. Paste:</p>
<pre><code class="language-cpp">#include &lt;WiFi.h&gt;

void setup() {
  Serial.begin(115200);
  Serial.print("sizeof(int) = ");
  Serial.println(sizeof(int));
  Serial.printf("Chip: %s, %d cores, %u MHz&#92;n", ESP.getChipModel(), ESP.getChipCores(), ESP.getCpuFreqMHz());
  Serial.printf("Free heap: %u bytes&#92;n", ESP.getFreeHeap());
  WiFi.begin("Wokwi-GUEST", "", 6);          // Wokwi's built-in fake Wi-Fi network
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print('.'); }
  Serial.println();
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {}</code></pre>
<p>(This part runs on Wokwi/real board — see 🔌; Wi-Fi is taught properly in lesson 11.2.)</p>
<div class="callout ok"><strong>You will see:</strong> the line <code>sizeof(int) = 4</code> (unlike the UNO); a line with the chip name, the number of cores (usually 2) and the CPU frequency; a line with free RAM in the range of a few hundred thousand bytes (the exact number depends on the version); a few dots, then an IP address, meaning Wi-Fi has connected. The UNO shows none of these lines because it has no Wi-Fi in the chip. Wokwi's Wi-Fi guide is at <a href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">docs.wokwi.com/guides/esp32-wifi</a>.</div>
<p>Wokwi also has a template for the Raspberry Pi Pico (RP2040, a Cortex-M0+ microcontroller) at wokwi.com/projects/new/pi-pico. Simulating a Raspberry Pi 4 running Linux is not Wokwi's job; when you need Linux, use your own computer or a VPS as a stand-in "Pi" — the Node.js parts of section 7 run the same way.</p>
<div class="callout warn"><strong>If you have a real kit:</strong> the UNO plugs in by USB; the ESP32 also plugs in by USB, but it runs at 3.3 V — never wire its pins straight to the UNO's 5 V signals. A LiPo (lithium polymer) battery for the ESP32 must go through a charger circuit with protection; do not improvise, because a LiPo that is shorted or charged wrongly can catch fire. Touching a board's metal pins while you carry static charge can damage a chip; touch a grounded metal object first.</div>

<h3>How it is done at a company</h3>
<p>At a hardware/IoT company, choosing a chip is not "buy whatever looks good" but a documented process. You write the firmware, yet you will sit in that meeting, so know the steps:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Requirements</span><span class="lz-d">What must be on time, how much RAM/Flash, whether Wi-Fi is needed, how long on battery, how many units to sell, the cost per unit.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Shortlist candidates</span><span class="lz-d">Check the vendor's selection table, read the datasheet and the errata (the list of known chip bugs), buy an evaluation kit.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Try it on the evaluation board</span><span class="lz-d">Run the hardest part (the control loop, Wi-Fi) before drawing the PCB. Measure power, measure timing.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Supply chain</span><span class="lz-d">Whether it stays in production long term, second sources (same family, same pins), lead times. The 2020–2023 shortage lesson in section 5.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Review and decide</span><span class="lz-d">Review the schematic, the software plan and the coding standard (many automotive companies use MISRA C — a rule set for safe C).</span></div>
</div>
<p>One practical detail: an IoT product with Wi-Fi must pass radio certification, so many companies use a <strong>pre-certified module</strong> (an ESP32 chip already packaged with an antenna and Flash) instead of designing their own Wi-Fi circuit. During an internship at a software company you usually touch firmware through protocol documents and simulators, so knowing "is this device an MCU or Linux?" tells you at once what it can and cannot do.</p>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>"How does a microcontroller differ from a microprocessor?"</strong> — Answer: an MCU packs the core, Flash, SRAM and peripherals on one chip, runs a bare program or an RTOS, is cheap, low power and predictable in time; an MPU is a strong core with an MMU that needs separate DRAM and storage and runs an operating system such as Linux. Add one example: STM32 and ESP32 are MCUs, the Raspberry Pi 4 is an MPU.</li>
<li><strong>"Why not run a balancing robot's control directly on a Raspberry Pi?"</strong> — Answer: the control loop needs a steady period; Linux has scheduling delays you cannot predict, so use an MCU (or an RTOS) for the control loop and let the Pi handle the camera and decisions; the two talk over UART.</li>
<li><strong>"How many bits is an <code>int</code>?"</strong> — Answer: it is not fixed; 16 bits on AVR (UNO), 32 bits on ESP32 and STM32. That is why firmware uses <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code>, so the code behaves the same and overflow is avoided.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run steps 1–3 of "Run it step by step". Open <code>02-thanh-ghi-8-va-32-bit.c</code>, and just below the line <code>DDRB |= (1u &lt;&lt; PB5);</code> add a line <code>DDRB |= (1u &lt;&lt; 4);</code> to make PB4 (pin 12) an output; the <code>DDRB</code> print right after it will show the new value. Predict the value first, then run to check.</li>
<li>Open <code>06-fpga-lut.c</code>, add a function <code>nand4</code> (returning <code>!(a &amp; b &amp; c &amp; d)</code>) and print its configuration. Prediction: every bit set except bit 15.</li>
<li>Open <code>05-chon-board.mjs</code>, add a new row to the <code>duAn</code> array, for example <code>['Chuông cửa có camera', { camera: true }]</code>, and run it again. Predict it will give Raspberry Pi; see if you are right.</li>
<li>On Wokwi run the two sketches from the 🔌 section and note the value of <code>sizeof(int)</code> on the UNO and on the ESP32.</li>
</ol>
<p><strong>Done when:</strong> you see <code>DDRB = 0b00110000</code> after adding PB4 (together with the bit 5 already there), the <code>nand4</code> configuration prints <code>0x7FFF</code>, your new row appears in the board table, and you have noted <code>sizeof(int)</code> as 2 on the UNO and 4 on the ESP32.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">MCU — microcontroller</span><span class="v">a chip bundling core, Flash, SRAM and peripherals; runs a bare program or an RTOS</span></div>
<div class="kv"><span class="k">MPU — microprocessor</span><span class="v">a strong core with an MMU that needs separate DRAM and storage; runs Linux</span></div>
<div class="kv"><span class="k">SoC — system on chip</span><span class="v">many blocks packaged on one die; a way of packaging, not a role</span></div>
<div class="kv"><span class="k">FPGA — field-programmable gate array</span><span class="v">a chip that rewires its inner circuit with a bitstream</span></div>
<div class="kv"><span class="k">ISA — instruction set architecture</span><span class="v">the "menu" of instructions a core understands: AVR, Xtensa, RISC-V, ARM</span></div>
<div class="kv"><span class="k">MMU — memory management unit</span><span class="v">gives each program its own virtual memory; needed to run full Linux</span></div>
<div class="kv"><span class="k">RTOS — real-time operating system</span><span class="v">a small operating system that prioritises tasks and answers on time</span></div>
<div class="kv"><span class="k">LUT — look-up table</span><span class="v">a 16-cell table for 4 inputs; changing the 16 bits changes what an FPGA cell does</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An MCU packs core, Flash, SRAM and peripherals into one chip, so it is cheap, low-power and on time; an MPU has a strong core but needs separate RAM and storage and runs Linux.</li>
<li>SoC is a way of packaging many blocks on one die; the ESP32 is both an MCU and a SoC, and "MPU" is also the name of the Memory Protection Unit in Cortex-M, so do not mix them up.</li>
<li>Four cores to remember: 8-bit AVR (UNO), Xtensa and RISC-V (ESP32), ARM Cortex-M (STM32); <code>int</code> is 16 bits on the UNO but 32 bits on the ESP32 and STM32, so use fixed-width types.</li>
<li>Arduino is an ecosystem, not a chip; the Raspberry Pi 4 is a Linux computer, while the Raspberry Pi Pico is a microcontroller.</li>
<li>An FPGA does not run instructions but changes its circuit by configuration, for example one 16-bit LUT can be AND, OR, XOR or an adder.</li>
<li>Pick a chip that is just enough: give exact-timing work to an MCU, cameras and Node.js to Linux, combine two layers when needed; the next lesson is <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">Lab chapter 0</a>, where you apply this map to your own project topic by hand.</li>
</ul>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the PORTB register sketch and read sizeof(int) = 2 right in the browser, no login needed.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new ESP32 project</span><span class="lc-sub">Run the sketch that prints chip information and joins the simulated Wokwi-GUEST Wi-Fi to see how the ESP32 differs from the UNO.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi — Wi-Fi guide for the ESP32</span><span class="lc-sub">Explains the simulated Wi-Fi network, how to connect, and its limits.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">The original document of the UNO's chip: memories, register addresses such as PORTB, Timer0, interrupt response time.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide for the ESP32 (Espressif)</span><span class="lc-sub">Official documentation: cores, memory, FreeRTOS and Wi-Fi of the ESP32.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — hardware documentation</span><span class="lc-sub">Pinout and specifications of the UNO R3 board on Arduino's official page.</span></span>
</a>
<a class="link-card" href="/courses/computer-organization-and-architecture">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">CEA201 — Computer Organization and Architecture (Academy)</span><span class="lc-sub">Further reading on the CPU, memory, cache and MMU, to go deeper into "how an MCU differs from an MPU".</span></span>
</a>
<a class="link-card" href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">IOT102 A.1 — Where to go next: ESP32, power and edge AI</span><span class="lc-sub">Advice on upgrading from the UNO to the ESP32, which this lesson has already placed on the chip map.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next: Lab chapter 0 and Project milestone 0</span><span class="lc-sub">Apply the chip map to your own project topic.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Bản đồ chip</span>
<h2>Chip không chia theo "mạnh hay yếu" mà theo việc nó phải làm: vi điều khiển lo đúng giờ, vi xử lý chạy Linux, FPGA tự đi dây lại phần cứng</h2>
<p class="lead">Arduino, ESP32, STM32, Raspberry Pi, FPGA — nghe như năm thứ khác hẳn nhau, nhưng thật ra chỉ là vài câu hỏi: chip có gói sẵn bộ nhớ và chân điều khiển không, chạy chương trình trần hay chạy hệ điều hành, hay không chạy chương trình mà tự đổi mạch. Học xong bài này bạn đọc được bản đồ đó, và biết dự án nào nên chọn board nào, vì sao.</p>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">bài 0.1</a> bạn thấy chip được "in" lên wafer (đĩa silic), ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">bài 0.2</a> bạn thấy hàng tỉ công tắc biến thành CPU. Bài này lùi ra xa nhìn cả "khu chợ chip": cùng là CPU, vì sao có con giá vài chục nghìn đồng chạy Arduino, có con chạy được Linux, có con tự thay đổi mạch bên trong? Đây là bài kết thúc phần "chip là gì" của Mục 0; sang Chương 1 ta mới bắt đầu điện từ số 0.</p>
<p>↪ <strong>Đã học ở IOT102:</strong> Arduino UNO với chip ATmega328P ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-arduino-uno">Bài 2.1</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Bài 2.2</a>, và lời gợi ý "nâng lên ESP32" ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">Bài A.1</a>. Ở đây ta không dạy lại UNO; ta đặt UNO vào bản đồ và hỏi: vì sao nó chỉ có 2 KB RAM, khi nào thì nó không còn đủ?</p>
<p>Ảnh trên (nếu đã có) vẽ bốn bo mạch đặt cạnh nhau: một bo kiểu Arduino UNO, một bo ESP32 có ăng-ten, một bo STM32 có đầu nối, một máy tính nhỏ kiểu Raspberry Pi. Nếu chưa có ảnh cũng không sao: ý chính là <strong>cùng cỡ bàn tay nhưng bốn bo làm bốn kiểu việc khác nhau</strong>.</p>

<h3>0. Ba khái niệm cần có trước khi vẽ bản đồ</h3>
<p><strong>Lõi (core)</strong> là phần chip thực sự chạy lệnh: lấy lệnh, giải mã, tính toán (bạn đã thấy CPU đồ chơi ở bài 0.2). Một chip có thể có một lõi (UNO) hoặc nhiều lõi (ESP32 có hai, Raspberry Pi 4 có bốn).</p>
<p><strong>Kiến trúc tập lệnh (ISA — Instruction Set Architecture)</strong> là "thực đơn" các lệnh mà lõi hiểu: lệnh cộng, lệnh nạp, lệnh nhảy… Chương trình đã biên dịch cho thực đơn này chỉ chạy trên lõi hiểu thực đơn đó, giống như đĩa chỉ phát được trên đầu đọc đúng chuẩn. AVR, Xtensa, RISC-V, ARM là bốn thực đơn khác nhau (mục 3).</p>
<p><strong>Ba loại bộ nhớ</strong>, hình dung như đồ dùng khi học bài: <strong>SRAM</strong> (bộ nhớ truy cập ngẫu nhiên tĩnh) là <em>mặt bàn</em> — rất nhanh, ngay trong chip, nhưng nhỏ; <strong>DRAM</strong> (bộ nhớ động, thứ bạn gọi là "RAM" trong máy tính) là <em>tủ sách trong phòng</em> — to hơn nhiều, rẻ hơn mỗi byte, là chip riêng và phải được "làm tươi" liên tục vì các tụ nhớ rò điện; <strong>Flash</strong> (hoặc thẻ nhớ SD) là <em>kho</em> — giữ dữ liệu cả khi mất điện, nhưng chậm. Đã học ở IOT102 Bài 2.2: UNO có 32 KB Flash, 2 KB SRAM, 1 KB EEPROM (datasheet ATmega328P).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mặt bàn · SRAM</span><span class="lz-v">Nhanh nhất, nằm trong chip, nhỏ (UNO: 2 KB). Biến của chương trình sống ở đây; mất điện là mất.</span></div>
<div class="lz-layer"><span class="lz-k">Tủ sách · DRAM</span><span class="lz-v">Dung lượng lớn (Raspberry Pi: hàng GB), là chip riêng trên bo, cần mạch điều khiển bộ nhớ. Mất điện là mất.</span></div>
<div class="lz-layer"><span class="lz-k">Kho · Flash, thẻ SD</span><span class="lz-v">Giữ dữ liệu khi tắt nguồn: chương trình, hệ điều hành, tệp. Chậm hơn, và có giới hạn số lần ghi.</span></div>
</div>
<p>Từ ba khái niệm này, bản đồ gồm năm nhóm. Hãy đọc bảng một lần cho quen mặt, các mục sau sẽ giải thích từng hàng:</p>
<table><thead><tr><th>Nhóm</th><th>Ý chính</th><th>Ví dụ trong khoá này</th><th>Chạy gì</th></tr></thead><tbody>
<tr><td><strong>MCU</strong> — vi điều khiển (microcontroller)</td><td>Lõi + Flash + SRAM + chân điều khiển gói trong <em>một</em> chip</td><td>ATmega328P (UNO), ESP32, STM32, RP2040</td><td>Chương trình trần hoặc RTOS</td></tr>
<tr><td><strong>MPU</strong> — vi xử lý (microprocessor)</td><td>Lõi mạnh; RAM, kho lưu trữ, nguồn là chip <em>rời</em> trên bo</td><td>Chip lõi Cortex-A trên Raspberry Pi 4</td><td>Hệ điều hành như Linux</td></tr>
<tr><td><strong>SoC</strong> — hệ thống trên một chip (system on chip)</td><td>Cách <em>đóng gói</em>: nhiều khối (lõi, Wi-Fi, bộ nhớ…) trên một <em>die</em> (miếng silic cắt ra từ wafer)</td><td>ESP32 (một MCU kiểu SoC), chip Broadcom của Pi (một MPU kiểu SoC)</td><td>Tuỳ chip</td></tr>
<tr><td><strong>FPGA</strong> — mảng cổng lập trình được (field-programmable gate array)</td><td>Không chạy lệnh; bạn <em>đi dây lại</em> mạch bên trong</td><td>Chỉ gặp trên bản đồ, không dùng trong khoá</td><td>Mạch bạn mô tả</td></tr>
<tr><td><strong>ASIC</strong> — mạch tích hợp chuyên dụng (application-specific integrated circuit)</td><td>Chip thiết kế riêng cho một việc, không đổi được sau khi sản xuất</td><td>Chip trong bộ sạc, chip khai thác coin…</td><td>Một việc cố định</td></tr>
</tbody></table>

<h3>1. Vi điều khiển (MCU) khác vi xử lý (MPU) thế nào</h3>
<p>Hãy hình dung <strong>căn hộ studio</strong> và <strong>ngôi nhà ghép</strong>. MCU như căn studio: giường, bếp, nhà vệ sinh nằm chung một phòng, vào là ở được, nhỏ gọn, ít tốn điện. MPU như một người rất giỏi (bộ não) nhưng không mang theo gì: bàn làm việc (RAM), tủ hồ sơ (thẻ nhớ), nguồn điện đều phải đặt riêng ở phòng khác rồi đi dây nối. Bộ não mạnh hơn nhiều, nhưng để làm được việc phải có cả một ngôi nhà đủ phòng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">MCU · một chip</span><span class="lz-t">Tất cả trong một</span><span class="lz-d">Lõi, Flash chứa chương trình, SRAM làm biến, chân vào/ra, timer, ADC, UART — cùng một miếng silic. Cấp điện là chạy.</span></div>
<div class="lz-step"><span class="lz-k">MPU · chip + bo</span><span class="lz-t">Bộ não cộng đồ đi kèm</span><span class="lz-d">Lõi mạnh (nhiều lõi, có MMU), cộng chip DRAM rời, thẻ nhớ hoặc eMMC (bộ nhớ flash hàn sẵn trên bo) rời, mạch nguồn rời. Mất vài giây tới vài chục giây để khởi động Linux.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả</span><span class="lz-t">Giá, điện, độ chính xác thời gian</span><span class="lz-d">MCU rẻ, ngủ được ở mức điện rất thấp, chạy lệnh đúng từng chu kỳ. MPU mạnh, cần nhiều điện hơn, nhưng thời gian khó đoán chính xác.</span></div>
</div>
<p><strong>MMU (Memory Management Unit — bộ quản lý bộ nhớ)</strong> là khối phần cứng giúp mỗi chương trình tưởng mình có một vùng RAM riêng; nhờ nó Linux mới chạy được nhiều chương trình mà một chương trình lỗi không kéo sập cả máy. Lõi Cortex-A (dùng trên Raspberry Pi) có MMU; lõi Cortex-M (dùng trong STM32) không có. Đó là ranh giới kỹ thuật thật sự giữa "chạy Linux đầy đủ" và "không chạy".</p>
<p>Còn con số thì sao? Chương trình dưới đây (<code>01-bo-nho-va-ti-le.c</code>) lấy RAM của từng chip chia cho 2 KB SRAM của UNO, rồi hỏi: một khung ảnh có nhét vừa RAM không?</p>
<pre><code class="language-c">double qvga = 320.0 * 240.0 * 1.0;     // ảnh xám 320x240: 1 byte mỗi điểm
double fhd  = 1920.0 * 1080.0 * 3.0;   // ảnh màu Full HD: 3 byte mỗi điểm
printf("ảnh xám = %.1f lần SRAM của UNO&#92;n", qvga / (2 * 1024.0));</code></pre>
<div class="out">== RAM của từng chip so với UNO ==
ATmega328P (UNO)                 2048 byte  gấp          1 lần UNO
STM32F446RE                    131072 byte  gấp         64 lần UNO
RP2040 (Pico)                  270336 byte  gấp        132 lần UNO
ESP32                          532480 byte  gấp        260 lần UNO
Raspberry Pi 4 (4 GB)      4294967296 byte  gấp    2097152 lần UNO

== Một khung ảnh có vừa RAM không? ==
Ảnh xám 320x240      =     76800 byte =   37.5 lần SRAM của UNO
Ảnh màu 1920x1080    =   6220800 byte =   3038 lần SRAM của UNO
Ảnh màu 1920x1080 / SRAM ESP32 = 11.7 lần (chưa kể phần hệ thống đã dùng)
Ảnh màu 1920x1080 / RAM Pi 4 4 GB = 0.0014 (rất nhỏ)</div>
<p>(Số liệu: 2 KB — datasheet ATmega328P; 520 KB SRAM — ESP32 của Espressif; 264 KB — RP2040 của Raspberry Pi; 128 KB — STM32F446 của ST; Raspberry Pi 4 có bản 4 GB RAM rời. Ở đây 1 KB = 1024 byte.) Đọc kỹ phần khung ảnh: một ảnh xám nhỏ <em>đã</em> gấp gần bốn chục lần SRAM của UNO, nên UNO không thể giữ nổi một khung ảnh nhỏ trong RAM; ESP32 giữ được ảnh nhỏ nhưng ảnh Full HD thì không; Raspberry Pi giữ được hàng nghìn khung. Đây là lý do <strong>camera, nhận diện ảnh, trình duyệt, cơ sở dữ liệu</strong> thuộc về MPU, còn <strong>đọc nút, quay động cơ, đo nhiệt độ</strong> thuộc về MCU.</p>
<div class="callout ok"><strong>Vì sao MCU rẻ?</strong> Một phần vì die nhỏ: wafer đắt cố định, die càng nhỏ thì cắt ra càng nhiều chiếc, và xác suất mỗi chiếc dính lỗi càng thấp (bạn đã thấy công thức ở bài 0.1). Chương trình <code>07-die-va-gia.c</code> chạy với <em>giả định</em> wafer 300 mm, mật độ lỗi 0,1 lỗi/cm² và chi phí wafer không đổi — đây là mô hình ví dụ, không phải số của hãng nào.</div>
<div class="out">== Wafer 300 mm, D0 = 0,1 lỗi/cm2 (mô hình ví dụ) ==
loại die                              mm2  die/wafer hiệu suất  die tốt giá/die tốt
die nhỏ kiểu MCU 8 bit                4      17338     99.6%      17269         1.0x
die vừa kiểu MCU 32 bit              25       2694     97.5%       2627         6.6x
die lớn kiểu SoC                    100        640     90.5%        579        29.8x
die rất lớn kiểu bộ xử lý máy chủ      400        143     67.0%         96       180.2x
(giá/die tốt tính theo chi phí wafer không đổi, lấy die nhỏ nhất làm 1,0x)</div>
<p>Die lớn gấp 100 lần thì giá mỗi die tốt vọt lên gấp nhiều lần: vì ít die hơn <em>và</em> nhiều die hỏng hơn. Vì thế chip MPU lớn đắt, mà MCU 8 bit nhỏ xíu có thể bán cực rẻ.</p>
<div class="callout ok"><strong>"SoC" không phải là một loại ngang hàng với MCU.</strong> MCU/MPU nói về <em>vai trò</em> (tự đủ hay cần đồ rời). SoC nói về <em>cách đóng gói</em>: nhiều khối trên một die. ESP32 vừa là MCU (tự đủ, chạy chương trình trần/RTOS) vừa là SoC (nhét cả Wi-Fi và Bluetooth vào cùng chip). Chip Broadcom của Pi là MPU kiểu SoC: nhét lõi, GPU, nhiều ngoại vi vào một die, nhưng RAM vẫn là chip rời.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "MPU" có hai nghĩa, đừng lẫn.</strong> Trong bài này MPU là <em>micro processing unit</em> (vi xử lý). Nhưng trong tài liệu ARM Cortex-M, <strong>MPU là Memory Protection Unit</strong> (bộ bảo vệ bộ nhớ): một khối nhỏ cho phép đánh dấu vùng RAM chỉ-đọc hoặc không-chạy-lệnh. Nó <em>không</em> biến Cortex-M thành chip chạy Linux (không có dịch địa chỉ ảo như MMU). Gặp chữ MPU, hãy nhìn ngữ cảnh: đang nói về cả con chip hay về một khối bên trong lõi Cortex-M.</p></div>

<h3>2. Ba cách chạy chương trình: trần, RTOS, hệ điều hành</h3>
<p>Cùng là "chạy chương trình", nhưng có ba mức nhờ vả khác nhau. Hãy hình dung <em>một người nấu ăn</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chạy trần (bare-metal)</span><span class="lz-v">Bạn tự nấu từ A tới Z, một mình, không ai chen vào. Chương trình là một vòng lặp lớn: <code>setup()</code> rồi <code>loop()</code> mãi mãi — đúng như sketch Arduino IOT102. Thời gian dễ đoán nhất; việc gì cũng tự lo.</span></div>
<div class="lz-layer"><span class="lz-k">RTOS (hệ điều hành thời gian thực)</span><span class="lz-v">Một người điều phối nhỏ xíu chia bếp cho vài đầu bếp (gọi là <em>task</em>), người nào gấp hơn thì được ưu tiên. Nhỏ gọn, vẫn trả lời đúng hạn. ESP32 chạy FreeRTOS bên dưới; sẽ học ở bài 11.4.</span></div>
<div class="lz-layer"><span class="lz-k">Hệ điều hành đa dụng (Linux)</span><span class="lz-v">Một nhà hàng lớn có quản lý, kho, bếp trưởng: chạy được rất nhiều chương trình cùng lúc, có hệ thống tệp, mạng, trình điều khiển. Mạnh và tiện, nhưng quản lý có thể "bận" mà bạn không biết lúc nào.</span></div>
</div>
<p>Điểm khác quan trọng nhất là <strong>tính xác định về thời gian</strong>. Trong điều khiển động cơ, một lệnh chậm 1 mili-giây có thể khiến robot ngã. Hệ thống <strong>thời gian thực cứng (hard real-time)</strong> là hệ thống mà trễ quá hạn là <em>sai</em>, không chỉ là chậm. Hãy tự đo: chương trình <code>04-jitter.mjs</code> xin hệ điều hành của máy bạn "ngủ đúng 1000 µs" (µs là micro-giây, một phần triệu giây) rồi ghi lại 300 lần thực tế mất bao lâu. Nửa dưới tính bộ định thời Timer0 của ATmega328P ở 16 MHz.</p>
<pre><code class="language-javascript">const kho = new Int32Array(new SharedArrayBuffer(4));
const ngu = (ms) =&gt; Atomics.wait(kho, 0, 0, ms);   // nhường CPU cho hệ điều hành trong ms mili-giây
const t0 = process.hrtime.bigint();
ngu(1);                                           // xin ngủ 1 ms
const dt_us = Number(process.hrtime.bigint() - t0) / 1000;</code></pre>
<div class="out">== Hệ điều hành đa dụng: xin ngủ 1000 µs, đo 300 lần ==
ít nhất  = 1087 µs
trung bình = 1506 µs
p99      = 1563 µs
nhiều nhất = 1571 µs
lần trễ nhất so với hẹn = 571 µs (mỗi lần chạy mỗi khác)

== Timer0 của ATmega328P ở 16 MHz: chia 64, OCR0A = 249 ==
một nhịp đếm = 4 µs
chu kỳ ngắt  = (249 + 1) × 4 µs = 1000 µs
tần số ngắt  = 1000 Hz
độ trễ vào hàm ngắt tối thiểu 4 chu kỳ xung nhịp = 0.25 µs (theo datasheet)</div>
<p><strong>Số đo của bạn sẽ khác</strong> (máy khác, hệ điều hành khác, lúc khác đều khác) — đó chính là điểm chính. Xin ngủ 1000 µs mà lần nhanh nhất cũng thừa vài chục µs, trung bình thừa hàng trăm µs, và mỗi lần một khác vì hệ điều hành cân nhắc chạy tiến trình nào trước. Phần dưới thì khác hẳn: bộ đếm phần cứng chia xung 16 MHz cho 64, đếm 250 nhịp mỗi nhịp 4 µs, đúng 1000 µs mỗi lần; kể cả lúc nhảy vào hàm ngắt, trễ tối thiểu chỉ 4 chu kỳ xung nhịp (0,25 µs) theo datasheet. Khi thời gian quan trọng thì vi điều khiển thắng, không phải vì nó nhanh hơn, mà vì <em>nó không bị ai chen ngang</em>.</p>
<p>Ghi chú ngắn về "xin nhường CPU" ở đoạn mã: <code>Atomics.wait</code> là cách Node.js ngủ đồng bộ (không dùng bộ đếm giờ của Node vốn làm tròn theo mili-giây), gần với cách chương trình C gọi <code>nanosleep</code> trên Linux. Điều bạn đang thấy là độ trễ của chính hệ điều hành máy bạn.</p>
<div class="callout warn"><strong>Chuyện thật: Mars Pathfinder (1997).</strong> Tàu thăm dò sao Hỏa chạy hệ điều hành thời gian thực VxWorks. Sau khi hạ cánh, máy tính của nó liên tục tự khởi động lại. Nguyên nhân là <strong>đảo ngược ưu tiên (priority inversion)</strong>: một task ưu tiên thấp giữ khoá dùng chung, task trung bình chen vào, khiến task ưu tiên cao phải chờ quá hạn và bộ giám sát (watchdog) tự reset hệ thống. Đội kỹ sư sửa bằng cách bật tính năng <em>kế thừa ưu tiên (priority inheritance)</em> từ xa trên một con tàu cách Trái Đất rất xa. Bài học: <strong>chọn RTOS và cấu hình nó cho đúng là chuyện sống còn</strong>, và phải có cách cập nhật từ xa (bài 11.5, 14.3).</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chip mạnh hơn thì làm điều khiển tốt hơn".</strong> Đưa vòng điều khiển động cơ 1000 lần mỗi giây lên Raspberry Pi nghe hợp lý vì Pi nhanh gấp hàng trăm lần UNO. Nhưng Linux không hứa vòng lặp chạy đúng 1 ms: có lúc bị tiến trình khác, trình điều khiển hoặc việc ghi thẻ nhớ chen vào, đo ở trên đã cho thấy độ trễ lúc nhiều lúc ít. Robot cân bằng chạy tốt hôm trước, hôm sau lắc vì thời gian lệch. Cách tránh: việc cần đúng giờ giao cho một MCU (hoặc RTOS), việc nặng và nhiều RAM giao cho Pi, hai bên nói chuyện qua UART hoặc I2C (xem bài 16.5).</p></div>

<h3>3. Lõi chip: AVR, Xtensa, RISC-V, ARM Cortex-M</h3>
<p>Lõi là "bộ não"; nhà sản xuất chọn một ISA và dựng lõi quanh nó. Bốn thực đơn bạn sẽ gặp:</p>
<table><thead><tr><th>Lõi</th><th>Độ rộng dữ liệu</th><th>Ai dùng</th><th>Điều đáng nhớ</th></tr></thead><tbody>
<tr><td><strong>AVR</strong></td><td>8 bit</td><td>ATmega328P trong Arduino UNO (Atmel, nay thuộc Microchip)</td><td>Đơn giản, dễ học; 32 thanh ghi 8 bit; 1 chu kỳ cho phần lớn lệnh. Số 32 bit phải cộng từng byte một.</td></tr>
<tr><td><strong>Xtensa</strong></td><td>32 bit</td><td>ESP32 (Espressif): hai lõi Xtensa LX6, tới 240 MHz</td><td>Lõi của Cadence (trước là Tensilica), cấu hình được. Dòng ESP32 gốc và ESP32-S3 dùng Xtensa.</td></tr>
<tr><td><strong>RISC-V</strong></td><td>32 bit (có bản 64 bit)</td><td>ESP32-C3 (Espressif) và nhiều chip mới</td><td>ISA <em>mở</em>: ai cũng thiết kế lõi theo chuẩn mà không phải mua giấy phép ISA.</td></tr>
<tr><td><strong>ARM Cortex-M</strong></td><td>32 bit</td><td>STM32 (ST), RP2040 (Raspberry Pi), nRF52 (Nordic), Arduino UNO R4…</td><td>Arm <em>bán bản thiết kế lõi</em> cho hàng trăm hãng; nên cùng một lõi có mặt trong nhiều chip và công cụ chung. Có M0, M0+, M3, M4, M7… (nhỏ tới mạnh).</td></tr>
</tbody></table>
<p>Cách nhớ: <strong>AVR = bàn tính 8 hàng</strong> (đơn giản, từng hàng một); <strong>ARM/Xtensa/RISC-V = bàn tính 32 hàng</strong> (một lần xử lý cả số lớn). Vì vậy họ 32 bit rộng hơn không chỉ về tốc độ xung nhịp mà còn về <em>số việc làm mỗi lệnh</em>. Chương trình <code>03-cong-8-va-32-bit.c</code> làm đúng việc của AVR khi cộng hai số 32 bit: 4 phép cộng 8 bit nối nhau bằng bit nhớ — chính là bộ cộng của bài 0.2 nhưng nằm ở cấp lệnh.</p>
<pre><code class="language-c">// byte 0: ADD, các byte sau: ADC (cộng cả bit nhớ của byte trước)
unsigned tong = x + y + nho;              // x, y là một byte của a và b
kq |= (uint32_t)(tong &amp; 0xFFu) &lt;&lt; (8 * byte);   // ghi byte kết quả vào đúng vị trí
nho = tong &gt;&gt; 8;                         // bit nhớ chuyển sang byte kế</code></pre>
<div class="out">== 0x0001FFFF + 0x00000001 bằng 4 phép cộng 8 bit ==
  byte 0: 0xFF + 0x01 + nhớ 0 = 0x100 -&gt; ghi 0x00, nhớ ra 1
  byte 1: 0xFF + 0x00 + nhớ 1 = 0x100 -&gt; ghi 0x00, nhớ ra 1
  byte 2: 0x01 + 0x00 + nhớ 1 = 0x002 -&gt; ghi 0x02, nhớ ra 0
  byte 3: 0x00 + 0x00 + nhớ 0 = 0x000 -&gt; ghi 0x00, nhớ ra 0
kết quả = 0x00020000 sau 4 phép cộng 8 bit
một phép cộng 32 bit: 0x00020000</div>
<p>Dòng <code>byte 0</code> cho thấy <code>0xFF + 0x01 = 0x100</code>: không vừa 8 bit nên ghi <code>0x00</code> và <em>nhớ 1 sang byte kế</em>. Bit nhớ đó chạy qua byte 1 rồi mới dừng ở byte 2, ra đúng <code>0x00020000</code>. Một triệu cặp số thử ngẫu nhiên đều khớp với phép cộng 32 bit thẳng. Trên AVR đó là 1 lệnh ADD + 3 lệnh ADC (mỗi lệnh 1 chu kỳ), trên Cortex-M chỉ 1 lệnh ADD.</p>
<div class="callout ok"><strong>Kiểu <code>int</code> không giống nhau giữa các chip.</strong> Phần còn lại của output cho thấy hậu quả: <code>40000 + 40000</code> trong số 16 bit ra <code>14464</code> (80000 − 65536), còn trong số 32 bit ra đúng 80000. Trên Arduino UNO, <code>int</code> là <em>16 bit</em>; trên ESP32 và STM32 là 32 bit. Bạn sẽ tự kiểm bằng <code>sizeof(int)</code> trên Wokwi ở mục 🔌. Cách an toàn: dùng kiểu có độ rộng cố định như <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code> (bài 6.1). Đây cũng là họ hàng của vụ <em>Ariane 5</em> (bài 0.2): đổi số giữa các độ rộng mà không kiểm tra.</div>
<div class="out">== Cùng phép 40000 + 40000: số 16 bit (như int trên AVR) và số 32 bit ==
uint16_t: 40000 + 40000 = 14464
uint32_t: 40000 + 40000 = 80000
80000 - 65536 = 14464
máy này: sizeof(int) = 4 byte (UNO: 2 byte, ESP32 và STM32: 4 byte)</div>

<h3>4. 🔬 Bên trong chip: "bảng công tắc" của AVR 8 bit và ARM 32 bit</h3>
<p><strong>Thanh ghi (register)</strong> giống như một "bảng công tắc treo tường": gạt một bit là thay đổi một chân. Hai chip khác nhau thì bảng khác nhau. (Bạn sẽ học kỹ thanh ghi và memory-mapped I/O sau này ở bài 5.2, chương 5; ở đây chỉ là làm quen bước đầu.) Trước hết là bốn mẩu cú pháp C sẽ gặp trong đoạn mã:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Dịch bit <code>1 &lt;&lt; 5</code> (shift)</span><span class="v">tạo số có đúng bit 5 bật: <code>0b00100000</code> = 0x20. "Mặt nạ" để chọn một chân.</span></div>
<div class="kv"><span class="k"><code>|=</code> bật, <code>&amp;= ~</code> tắt, <code>^=</code> đảo</span><span class="v"><code>x |= m</code> bật các bit trong m; <code>x &amp;= ~m</code> tắt chúng; <code>x ^= m</code> đảo chúng. Các bit khác giữ nguyên.</span></div>
<div class="kv"><span class="k"><code>volatile</code> (dễ đổi)</span><span class="v">báo trình biên dịch "giá trị này có thể đổi ngoài chương trình" (phần cứng đổi), nên đừng bỏ lần đọc/ghi nào.</span></div>
<div class="kv"><span class="k"><code>struct</code> và con trỏ <code>-&gt;</code></span><span class="v"><code>struct</code> gom nhiều biến thành một khối; <code>p-&gt;ODR</code> là "đi tới địa chỉ p, lấy thành viên ODR". Thanh ghi nằm liền nhau nên khớp với struct.</span></div>
</div>
<p>Chương trình <code>02-thanh-ghi-8-va-32-bit.c</code> chạy hai "bảng" giả trong RAM máy tính. Trên chip thật, <code>PORTB</code> của ATmega328P nằm ở địa chỉ cố định <code>0x25</code> (<code>DDRB</code> ở 0x24, <code>PINB</code> ở 0x23, theo datasheet), và dòng như <code>#define PORTB (*(volatile uint8_t *)0x25)</code> nghĩa là "coi địa chỉ 0x25 là một byte, mỗi lần đọc/ghi phải thật". Mã bạn gõ ở đây giống hệt mã AVR; chỉ khác chỗ biến nằm.</p>
<pre><code class="language-c">// AVR 8 bit: 1 bit = 1 chân, 8 chân một thanh ghi
DDRB |= (1u &lt;&lt; PB5);          // bật bit 5 của DDRB: PB5 (chân 13) là ngõ ra
PORTB ^= (1u &lt;&lt; PB5);         // đảo bit 5 của PORTB: đèn đổi trạng thái

// ARM 32 bit kiểu STM32 F4/L4: 2 bit cho mỗi chân trong MODER
GPIOA-&gt;MODER = (GPIOA-&gt;MODER &amp; ~(3u &lt;&lt; (5 * 2))) | (1u &lt;&lt; (5 * 2));  // xoá 2 bit rồi ghi 01
GPIOA-&gt;ODR ^= (1u &lt;&lt; 5);   // đảo bit 5 của ODR</code></pre>
<div class="out">== AVR 8 bit: đặt PB5 (chân 13) làm ngõ ra rồi nháy ==
DDRB     = 0b00000000  (0x00)
DDRB     = 0b00100000  (0x20)
PORTB    = 0b00100000  (0x20)
PORTB    = 0b00000000  (0x00)
DDRB     = 0b00101000  (0x28)
PORTB    = 0b00001000  (0x08)
Một thanh ghi 8 bit = đúng 8 chân của cổng B; 1 bit cho 1 chân.

== ARM 32 bit kiểu STM32: đặt PA5 làm ngõ ra ==
MODER    = 0b00000000_00000000_00000000_00000000  (0x00000000)
MODER    = 0b00000000_00000000_00000100_00000000  (0x00000400)
ODR      = 0b00000000_00000000_00000000_00100000  (0x00000020)
ODR      = 0b00000000_00000000_00000000_00000000  (0x00000000)
Mỗi chân cần 2 bit trong MODER, nên 16 chân dùng hết 32 bit.

== Vị trí các thanh ghi trong struct (offsetof) ==
MODER  offset 0x00
IDR    offset 0x10
ODR    offset 0x14
sizeof(GPIO_TypeDef) = 24 byte

== Dòng qua LED nối PB5 (ví dụ: nguồn 5 V, LED sụt 2,0 V, điện trở 220 ohm) ==
I = (5,0 - 2,0) / 220 = 13.6 mA</div>
<p>Hãy so hai nửa. Với AVR, một thanh ghi 8 bit điều khiển đúng 8 chân và 1 bit mỗi chân, nên <code>DDRB</code> từ <code>0x00</code> sang <code>0x20</code> chỉ có bit 5 bật. Với kiểu STM32, mỗi chân cần 2 bit trong <code>MODER</code> (00 vào, 01 ra, 10 chức năng khác, 11 tương tự), nên chân 5 nằm ở bit 10–11 và <code>MODER</code> thành <code>0x00000400</code>. Cùng ý "đặt chân làm ngõ ra", hai cách ghi khác nhau và đều chỉ là bật tắt bit. Phần <code>offsetof</code> cho thấy các thanh ghi nằm liền nhau trong struct (MODER ở offset 0x00, IDR 0x10, ODR 0x14) đúng như bảng thanh ghi của chip thật — nhờ vậy một con trỏ trỏ vào địa chỉ gốc của cổng là đủ truy cập mọi thanh ghi. Lưu ý: struct trong demo đã được rút gọn còn 6 thanh ghi (MODER, OTYPER, OSPEEDR, PUPDR, IDR, ODR), nên <code>sizeof</code> in ra 24 byte; bảng thanh ghi GPIO thật của STM32F4 còn có BSRR, LCKR, AFRL, AFRH, nên struct thật dài hơn (0x28 = 40 byte). Địa chỉ gốc và tên thanh ghi <em>khác nhau giữa các dòng STM32</em>; luôn đọc reference manual của dòng bạn dùng (bài 12.2). Dòng cuối tính dòng điện qua LED: với giả định nguồn 5 V, LED sụt 2,0 V, điện trở 220 Ω thì ra 13,6 mA, nằm trong khả năng của một chân UNO (bài 7.1 dạy giới hạn dòng).</p>
<div class="callout danger"><strong>An toàn:</strong> chân vi điều khiển chỉ cấp được dòng rất nhỏ. Đừng nối thẳng động cơ, relay hay cuộn dây vào chân — dòng lớn và xung ngược có thể làm hỏng chip. Luôn qua transistor/MOSFET hoặc module có cách ly (bài 3.4, 9.4, 9.6). Điện lưới 220 V thì <strong>không tự đụng</strong> khi chưa có người hướng dẫn; khoá này chỉ mô phỏng hoặc dùng relay module cách ly.</div>

<h3>5. Bốn cái tên quen mặt: Arduino, ESP32, STM32, Raspberry Pi</h3>
<p>Bốn cái tên này không cùng loại, nên đây là chỗ người mới hay lẫn nhất. Hãy phân biệt <strong>chip</strong> (con silic), <strong>board</strong> (bo mạch gắn chip và đầu nối), và <strong>hệ sinh thái</strong> (phần mềm, thư viện, cộng đồng).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Arduino — một hệ sinh thái, không phải một chip</div><div class="lz-nsub">Là bo mạch + phần mềm Arduino IDE + bộ hàm quen thuộc như <code>digitalWrite</code>. Arduino ra đời năm 2005 ở Ivrea (Ý). Arduino UNO R3 dùng chip ATmega328P (AVR, 8 bit); UNO R4 dùng chip Renesas RA4M1 (Cortex-M4). Thư viện kiểu Arduino cũng chạy được trên ESP32 và STM32.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 — vi điều khiển có Wi-Fi và Bluetooth sẵn</div><div class="lz-nsub">Của hãng Espressif; ESP8266 phổ biến từ 2014, ESP32 ra mắt 2016. ESP32 gốc: hai lõi Xtensa LX6 tới 240 MHz, 520 KB SRAM. Chương trình lưu ở chip Flash ngoài nằm trong module. Sở trường: thiết bị IoT nối mạng, giá thấp.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STM32 — họ vi điều khiển Cortex-M của ST</div><div class="lz-nsub">Hàng trăm mã chip từ nhỏ tới mạnh, dùng chung bộ công cụ; được dùng nhiều trong công nghiệp và ô tô. Ví dụ STM32F446RE: Cortex-M4 tới 180 MHz, 512 KB Flash, 128 KB SRAM. Sở trường: nhiều timer, ADC, DMA, CAN; vòng điều khiển đều đặn.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Raspberry Pi — máy tính nhỏ chạy Linux</div><div class="lz-nsub">Dòng Raspberry Pi đầu tiên ra năm 2012. Dòng Pi 4 và Pi 5 dùng chip Broadcom có lõi Cortex-A, RAM rời tính bằng GB, chạy Raspberry Pi OS (Linux). Đừng nhầm với <strong>Raspberry Pi Pico</strong>: Pico dùng chip RP2040 (hai lõi Cortex-M0+ tới 133 MHz, 264 KB SRAM) — đó là <em>vi điều khiển</em>, ra năm 2021, và có mẫu mô phỏng trên Wokwi.</div></div></div>
</div>
<p>Bảng so sánh gọn để đặt cạnh nhau:</p>
<table><thead><tr><th>Họ</th><th>Lõi</th><th>RAM (SRAM trong chip)</th><th>Chạy gì</th><th>Sở trường</th></tr></thead><tbody>
<tr><td>Arduino UNO R3 (ATmega328P)</td><td>AVR 8 bit, 16 MHz</td><td>2 KB</td><td>Chương trình trần</td><td>Học, dự án nhỏ, ví dụ phong phú</td></tr>
<tr><td>ESP32</td><td>Xtensa 32 bit, 2 lõi</td><td>520 KB</td><td>FreeRTOS, chương trình trần</td><td>Wi-Fi, Bluetooth, IoT, OTA (cập nhật firmware qua mạng)</td></tr>
<tr><td>STM32F446RE</td><td>Cortex-M4, tới 180 MHz</td><td>128 KB</td><td>Chương trình trần, RTOS</td><td>Điều khiển, công nghiệp, nhiều ngoại vi</td></tr>
<tr><td>Raspberry Pi 4</td><td>Cortex-A, nhiều lõi</td><td>(DRAM rời, tính bằng GB)</td><td>Linux</td><td>Camera, giao diện, máy chủ nhỏ, Node.js</td></tr>
</tbody></table>
<p>Số liệu lấy từ datasheet: ATmega328P (Microchip), ESP32 (Espressif), STM32F446 (ST), RP2040 (Raspberry Pi). Hãy tự kiểm lại trên datasheet khi bạn mua chip thật — đó cũng là thói quen nghề (bài 2.5).</p>
<div class="callout warn"><strong>Chuyện thật: thiếu chip 2020–2023.</strong> Trong những năm này, nhu cầu tăng đột ngột trong khi nhà máy sản xuất không kịp; nhiều hãng ô tô phải giảm sản xuất vì không đủ chip, và nhiều bo mạch phổ biến khó mua hoặc đắt lên. Bài học cho người làm firmware: <strong>đừng buộc mã vào một con chip</strong>. Tách phần cứng ra một lớp riêng (HAL — hardware abstraction layer, lớp trừu tượng phần cứng), dùng công cụ như PlatformIO để đổi board dễ (bài 6.5 và 12.2), và ngay từ đầu hỏi "nếu chip này hết hàng thì thay bằng chip nào?" — đúng câu mà phòng thu mua ở công ty hỏi.</div>

<h3>6. FPGA: không chạy chương trình mà tự đi dây lại mạch</h3>
<p>Mọi thứ trên đây đều <em>chạy lệnh theo thứ tự</em>: lấy lệnh, thực hiện, lấy lệnh kế. Hãy hình dung <strong>một đầu bếp làm theo công thức</strong>: rất linh hoạt, nhưng mỗi lúc chỉ một việc. <strong>FPGA</strong> thì khác: thay vì thuê một đầu bếp, bạn <em>dựng cả dây chuyền bếp</em> với nhiều người làm song song, mỗi người một khâu cố định. Muốn dây chuyền khác thì không thay người mà "đi dây lại".</p>
<p>Ảnh trên (nếu đã có) vẽ một lưới các ô vuông nhỏ nằm đều nhau, giữa các ô là những đường dây có chỗ rẽ; đó là hình dung về FPGA: nhiều ô giống nhau cộng một mạng dây có thể bật tắt. Nếu chưa có ảnh cũng không sao, phần dưới giải thích bằng chương trình chạy thật.</p>
<p>Bên trong FPGA là hàng nghìn tới hàng triệu <strong>ô logic</strong>, mỗi ô có một <strong>LUT (look-up table — bảng tra)</strong> và một flip-flop (nhớ 1 bit, bài 0.2), cộng một mạng dây nối có thể bật/tắt. LUT 4 đầu vào là một bảng 16 ô: 4 đầu vào chọn một trong 16 ô, giá trị ô đó là đầu ra. <strong>Đổi 16 bit trong bảng là đổi chức năng của ô</strong> mà phần cứng không đổi. Tệp cấu hình của tất cả các ô gọi là <strong>bitstream</strong> (chuỗi bit cấu hình), giống một bản vẽ đi dây. Chương trình <code>06-fpga-lut.c</code> mô phỏng đúng điều đó:</p>
<pre><code class="language-c">static int lut(uint16_t cau_hinh, int a, int b, int c, int d) {
  int chi_so = a | (b &lt;&lt; 1) | (c &lt;&lt; 2) | (d &lt;&lt; 3);   // 4 đầu vào chọn 1 trong 16 ô
  return (cau_hinh &gt;&gt; chi_so) &amp; 1;                    // đọc bit tương ứng
}</code></pre>
<div class="out">== Cùng một ô LUT, bốn cấu hình 16 bit khác nhau ==
AND 4 đầu vào  cấu hình = 0x8000
OR 4 đầu vào   cấu hình = 0xFFFE
XOR 4 đầu vào  cấu hình = 0x6996
tổng (a^b^cin)  cấu hình = 0x9696
nhớ ra (đa số) cấu hình = 0xE8E8

== Bộ cộng đầy đủ bằng 2 LUT: a + b + cin ==
a=0 b=0 cin=0  -&gt;  tổng=0 nhớ=0
a=1 b=0 cin=0  -&gt;  tổng=1 nhớ=0
a=0 b=1 cin=0  -&gt;  tổng=1 nhớ=0
a=1 b=1 cin=0  -&gt;  tổng=0 nhớ=1
a=0 b=0 cin=1  -&gt;  tổng=1 nhớ=0
a=1 b=0 cin=1  -&gt;  tổng=0 nhớ=1
a=0 b=1 cin=1  -&gt;  tổng=0 nhớ=1
a=1 b=1 cin=1  -&gt;  tổng=1 nhớ=1
số dòng sai = 0

== Bộ cộng 4 bit nối 4 cặp LUT: kiểm mọi cặp 0..15 ==
256 cặp, số cặp sai = 0
Số bit cấu hình của 8 LUT (4 cặp x 2) = 128 bit</div>
<p>Nhìn năm cấu hình: <code>0x8000</code> chỉ bật bit số 15 (a=b=c=d=1) nên là cổng AND; <code>0xFFFE</code> bật mọi bit trừ bit 0 nên là OR; <code>0x6996</code> là XOR 4 đầu vào. Hai LUT cấu hình <code>0x9696</code> (tổng) và <code>0xE8E8</code> (nhớ ra) ghép thành bộ cộng đầy đủ — đúng bộ cộng mà bài 0.2 dựng từ cổng NAND — và bốn cặp như vậy nối nhớ-ra tới nhớ-vào thành bộ cộng 4 bit, kiểm đúng 256 cặp. Đó là lý do FPGA "đổi mạch" được: cùng phần cứng, 16 bit khác.</p>
<div class="callout ok"><strong>Khi nào dùng FPGA?</strong> Khi cần nhiều đường xử lý chạy <em>cùng lúc</em> thật sự (xử lý tín hiệu tốc độ rất cao, giao thức riêng, thử một thiết kế chip trước khi đem đi sản xuất — bài 0.1), hoặc khi cần dựng cả CPU của riêng mình (<em>soft core</em> — lõi mềm) ngay trong FPGA. Mô tả mạch bằng ngôn ngữ phần cứng như Verilog hoặc VHDL, rồi công cụ của hãng biến thành bitstream. Nhiều FPGA lưu cấu hình trong SRAM nên phải được nạp lại mỗi lần cấp điện, thường từ một chip Flash nhỏ cạnh bên. Khoá này <em>không</em> dùng FPGA: ta chỉ cần biết nó nằm ở đâu trên bản đồ.</div>
<p><strong>ASIC</strong> là bước tiếp: khi mạch đã chốt và bán số lượng rất lớn, người ta sản xuất riêng một chip không đổi được. Nhanh, rẻ khi sản xuất nhiều, nhưng chi phí thiết kế ban đầu rất lớn (bài 0.1 nói vì sao). FPGA là "mạch có thể sửa", ASIC là "mạch khắc vào đá".</p>

<h3>7. Raspberry Pi chạy Linux khác gì ESP32</h3>
<p>Đây là cặp mà người mới thấy "giống mà khác", vì cùng nhỏ, cùng nối Wi-Fi, cùng có chân GPIO (chân vào/ra đa dụng). Nhưng bên trong là hai cách làm việc khác hẳn. Hãy so quãng đường từ lúc cấp điện tới lúc chạy đúng việc:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">ESP32</span><span class="lz-t">Cấp điện → mã trong ROM → bộ nạp → ứng dụng</span><span class="lz-d">Lõi chạy mã khởi động cố định trong chip, nạp ứng dụng từ Flash, rồi vào hàm <code>setup()</code>/<code>loop()</code>. Rất nhanh, và không có hệ điều hành nào cần "tắt máy" đúng cách.</span></div>
<div class="lz-step"><span class="lz-k">Raspberry Pi</span><span class="lz-t">Cấp điện → phần mềm khởi động → nhân Linux → dịch vụ → ứng dụng</span><span class="lz-d">Phải đọc thẻ nhớ, khởi động nhân Linux, bật nhiều dịch vụ rồi mới chạy chương trình của bạn. Mất vài giây tới vài chục giây, và cần tắt máy đúng cách.</span></div>
</div>
<table><thead><tr><th>Tiêu chí</th><th>ESP32 (vi điều khiển)</th><th>Raspberry Pi (Linux)</th></tr></thead><tbody>
<tr><td>Phần mềm</td><td>Một chương trình (firmware), thường qua FreeRTOS</td><td>Hệ điều hành đầy đủ với nhiều tiến trình</td></tr>
<tr><td>Ngôn ngữ</td><td>C/C++ (Arduino, ESP-IDF); có thể MicroPython</td><td>Gần như mọi ngôn ngữ: Python, <strong>Node.js</strong>, Java, C…</td></tr>
<tr><td>Thời gian</td><td>Dễ đoán, vòng lặp đều đặn</td><td>Khó đoán chính xác (đã đo ở mục 2)</td></tr>
<tr><td>Cúp điện đột ngột</td><td>Chịu được nếu mã ghi Flash đúng cách</td><td>Có nguy cơ hỏng tệp hoặc thẻ nhớ nếu đang ghi</td></tr>
<tr><td>Điện năng</td><td>Có chế độ ngủ rất tiết kiệm (bài 7.5)</td><td>Tốn nhiều hơn, khó chạy pin lâu</td></tr>
<tr><td>Chân GPIO</td><td>Gần phần cứng: ghi thanh ghi trực tiếp</td><td>Truy cập qua trình điều khiển của hệ điều hành: chậm hơn và kém chính xác thời gian hơn</td></tr>
<tr><td>Đầu ra điển hình</td><td>Cảm biến, động cơ, relay, gửi dữ liệu</td><td>Camera, giao diện đồ hoạ, cơ sở dữ liệu, máy chủ nhỏ</td></tr>
</tbody></table>
<p><strong>Với Cường, điểm thú vị là Node.js:</strong> Pi chạy được Node.js, Express, thậm chí cả PostgreSQL — như một VPS nhỏ đặt ngay trong nhà. ESP32 không chạy Node.js mà gửi dữ liệu lên (MQTT hoặc HTTP) cho backend Node.js ở đâu đó. Mô hình quen thuộc của dự án nhà thông minh: nhiều ESP32 gắn cảm biến và relay, một Pi hoặc một VPS đóng vai broker + server (bài 13.1, 13.2).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối 5 V vào chân GPIO 3,3 V.</strong> Chân GPIO của ESP32 và Raspberry Pi hoạt động ở 3,3 V và không chịu được 5 V; UNO thì xuất 5 V. Nếu bạn nối thẳng một chân ra 5 V của UNO vào chân ESP32 hoặc Pi để "nói chuyện", chip có thể hỏng ngay hoặc chết dần. Cách tránh: dùng mạch chuyển mức (level shifter) hoặc cầu chia áp (bài 4.4) và luôn kiểm điện áp chân trong datasheet trước khi nối. Ngoài ra, thẻ nhớ của Pi cần nguồn ổn định và tắt máy đúng cách; cúp điện lúc đang ghi có thể làm hỏng dữ liệu.</p></div>
<p><strong>Lai ghép là chuyện bình thường:</strong> robot và xe tự lái mini thường có <em>hai tầng</em>: Pi (hoặc ESP32-CAM) xử lý ảnh, quyết định "rẽ trái", còn một MCU lo vòng điều khiển động cơ đều đặn. Hai bên nói chuyện qua UART (bài 10.1). Tách đúng việc cho đúng chip chính là điều bài này muốn bạn mang đi.</p>

<h3>8. Khi nào chọn board nào</h3>
<p>Hãy hỏi lần lượt năm câu, dừng ở câu đầu tiên trả lời "có":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Cần camera, hệ điều hành, Node.js?</span><span class="lz-d">Có ⇒ Raspberry Pi (thêm MCU nếu có động cơ cần đúng giờ).</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Cần nhiều đường xử lý song song tự thiết kế?</span><span class="lz-d">Có ⇒ FPGA (hiếm khi cần ở mức học).</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Cần Wi-Fi, Bluetooth, OTA?</span><span class="lz-d">Có ⇒ ESP32.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Cần vòng điều khiển đều, nhiều timer, ADC, DMA, độ bền công nghiệp?</span><span class="lz-d">Có ⇒ STM32.</span></div>
<div class="lz-step"><span class="lz-k">Câu 5</span><span class="lz-t">Còn lại: đơn giản, đang học?</span><span class="lz-d">Arduino UNO — nhiều ví dụ, mô phỏng sẵn trên Tinkercad và Wokwi.</span></div>
</div>
<p>Chương trình <code>05-chon-board.mjs</code> viết đúng năm câu hỏi đó thành một hàm thuần rồi chạy cho từng bậc của thang dự án. Đây là <strong>quy tắc ngón tay cái để học</strong>, không phải định luật — ESP32 làm được xe dò line, STM32 làm được cả IoT, thang máy mini chạy tốt trên UNO. Nhưng nhìn kết quả bạn sẽ thấy "tính cách" của từng chip:</p>
<pre><code class="language-javascript">function chon(y) {
  if (y.camera || y.chayNode) return { chon: 'Raspberry Pi (Linux)' /* … */ };
  if (y.songSongTuyChinh)     return { chon: 'FPGA' /* … */ };
  if (y.wifiBle)              return { chon: 'ESP32' /* … */ };
  if (y.vongLapDeu &amp;&amp; y.nhieuNgoaiVi) return { chon: 'STM32' /* … */ };
  return { chon: 'Arduino UNO (ATmega328P)' /* … */ };
}</code></pre>
<div class="out">== Gợi ý chọn board cho từng bậc thang dự án (quy tắc ngón tay cái) ==
Đèn giao thông             -&gt; Arduino UNO (ATmega328P)   | phụ: ESP32 nếu cần nhiều RAM | vì: đơn giản, nhiều ví dụ, mô phỏng sẵn trên Tinkercad và Wokwi
Thang máy mini             -&gt; STM32                      | phụ: ESP32 nếu cần thêm Wi-Fi | vì: timer, ADC, DMA phong phú, dòng chip cùng họ dễ nâng cấp
Khoá cửa có kết nối        -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Trạm thời tiết chạy pin    -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Nhà thông minh             -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Xe dò line                 -&gt; Arduino UNO (ATmega328P)   | phụ: ESP32 nếu cần nhiều RAM | vì: đơn giản, nhiều ví dụ, mô phỏng sẵn trên Tinkercad và Wokwi
Robot cân bằng             -&gt; STM32                      | phụ: ESP32 nếu cần thêm Wi-Fi | vì: timer, ADC, DMA phong phú, dòng chip cùng họ dễ nâng cấp
Ô tô tự lái mini (camera)  -&gt; Raspberry Pi (Linux)       | phụ: cộng thêm MCU lo động cơ | vì: xử lý ảnh cần RAM lớn và thư viện Linux
Đội thiết bị IoT có OTA    -&gt; ESP32                      | phụ: STM32 + module Wi-Fi | vì: Wi-Fi/BLE có sẵn trong chip, hỗ trợ OTA
Máy chủ Node.js tại nhà    -&gt; Raspberry Pi (Linux)       | phụ: một mình Pi là đủ | vì: chạy Node.js, cơ sở dữ liệu cần hệ điều hành
Bộ lọc tín hiệu tự chế     -&gt; FPGA                       | phụ: MCU nếu tốc độ đủ | vì: cần nhiều đường xử lý chạy cùng lúc, tự thiết kế phần cứng</div>
<p>Đọc cột "phụ": ô tô tự lái mini chọn Pi <em>cộng thêm</em> MCU — đúng mô hình hai tầng ở mục 7. Hàng "Máy chủ Node.js tại nhà" nhắc rằng Pi có thể chạy đúng thứ bạn đang chạy trên VPS.</p>
<div class="callout ok"><strong>"Nếu… thì sao?"</strong> Nếu bạn dùng Raspberry Pi chỉ để nháy một LED theo lịch: chạy được, nhưng tốn điện, khởi động chậm, dễ hỏng thẻ nhớ khi cúp điện — như lái xe tải đi mua rau. Nếu bạn dùng UNO để nhận diện khuôn mặt: không đủ RAM (mục 1 đã tính: một khung ảnh nhỏ đã gấp bội SRAM). Chọn <em>vừa đủ</em> luôn tốt hơn chọn <em>mạnh nhất</em>.</div>
<p><strong>Tình huống thật của bạn:</strong> môn IOT102 ở FPTU cho mượn bộ KIT Arduino ở thư viện, nên UNO là lựa chọn đúng cho lab (rẻ, nhiều tài liệu, Tinkercad sẵn). Khi đồ án nhóm cần gửi dữ liệu lên mạng, đó chính là lúc "nâng lên ESP32" như Bài A.1 gợi ý. Còn khi bạn muốn làm xe có camera thì sang Pi + MCU. Bản đồ này cho bạn biết khi nào nên đổi.</p>

<h3>Chạy thử từng bước</h3>
<p>Bạn cần một máy Mac/Windows có <strong>Node.js 22 trở lên</strong> (kiểm bằng <code>node --version</code>) và một trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>; trên Windows dùng WSL hoặc MinGW). Tải các tệp trong thư mục <code>chay/emb-0-3-ban-do-chip/</code> về một thư mục, mở terminal ở đó và chạy lần lượt:</p>
<pre><code class="language-bash"># Bước 1: RAM của các chip so với UNO
cc -std=c11 -Wall -O2 -o 01-bo-nho 01-bo-nho-va-ti-le.c -lm &amp;&amp; ./01-bo-nho

# Bước 2: thanh ghi 8 bit (AVR) và 32 bit (kiểu STM32)
cc -std=c11 -Wall -O2 -o 02-thanh-ghi 02-thanh-ghi-8-va-32-bit.c -lm &amp;&amp; ./02-thanh-ghi

# Bước 3: cộng 32 bit bằng 4 phép cộng 8 bit, và số 16 bit tràn
cc -std=c11 -Wall -O2 -o 03-cong 03-cong-8-va-32-bit.c -lm &amp;&amp; ./03-cong

# Bước 4: độ trễ của hệ điều hành và Timer0 của AVR (Node.js)
node 04-jitter.mjs

# Bước 5: hàm chọn board cho từng bậc thang dự án (Node.js)
node 05-chon-board.mjs

# Bước 6: LUT kiểu FPGA, rồi mô hình die và giá
cc -std=c11 -Wall -O2 -o 06-fpga 06-fpga-lut.c -lm &amp;&amp; ./06-fpga
cc -std=c11 -Wall -O2 -o 07-die 07-die-va-gia.c -lm &amp;&amp; ./07-die</code></pre>
<p>Nếu <code>cc</code> báo lỗi "không tìm thấy" trên Windows thuần, đừng cài mò: dùng WSL hoặc chạy trên Wokwi/Tinkercad ở mục dưới. Bước 4 cho số khác nhau mỗi lần chạy — đó là bình thường và là điều cần thấy. Các chương trình còn lại cho đúng cùng một kết quả mỗi lần.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ở đây ta chứng minh trên "chip thật được mô phỏng" hai điều bài vừa nói: (1) trên UNO một bit của <code>PORTB</code> điều khiển chân 13, (2) <code>int</code> trên UNO nhỏ hơn trên ESP32. Wokwi chạy dự án mới ngay trên trình duyệt, không cần đăng nhập (chỉ lưu/chia sẻ mới cần tài khoản).</p>
<p><strong>Thử 1 — Arduino UNO:</strong> mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO mới</a>. Thêm một LED và một điện trở bằng nút <code>+</code> trên giao diện, rồi nối như bảng:</p>
<table><thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Nối tới</th></tr></thead><tbody>
<tr><td>Điện trở 220 Ω · chân 1</td><td>⇒</td><td>UNO · chân số 13</td></tr>
<tr><td>Điện trở 220 Ω · chân 2</td><td>⇒</td><td>LED · anode (chân dài, "A")</td></tr>
<tr><td>LED · cathode (chân ngắn, "C")</td><td>⇒</td><td>UNO · GND</td></tr>
</tbody></table>
<p>Dán mã vào <code>sketch.ino</code> và bấm nút chạy (▶):</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(9600);
  DDRB |= (1 &lt;&lt; PB5);          // PB5 = chân 13: đặt làm ngõ ra bằng thanh ghi
  Serial.print("sizeof(int) = ");
  Serial.println(sizeof(int));
}

void loop() {
  PORTB ^= (1 &lt;&lt; PB5);         // đảo bit 5 của PORTB: LED đổi trạng thái
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo <code>02-thanh-ghi-8-va-32-bit.c</code> ở trên.)</p>
<div class="callout ok"><strong>Bạn sẽ thấy:</strong> LED nhấp nháy khoảng mỗi nửa giây (đèn "L" trên bo UNO, nếu mô phỏng hiển thị, cũng nháy theo vì cùng nối chân 13), và cửa sổ Serial Monitor hiện <code>sizeof(int) = 2</code>. Số 2 nghĩa là <code>int</code> chiếm 2 byte (16 bit) trên UNO — đúng như phần <code>uint16_t</code> ở bước 3.</div>
<p><strong>Thử 2 — ESP32:</strong> mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi — ESP32 mới</a>. Không cần nối dây gì thêm. Dán mã:</p>
<pre><code class="language-cpp">#include &lt;WiFi.h&gt;

void setup() {
  Serial.begin(115200);
  Serial.print("sizeof(int) = ");
  Serial.println(sizeof(int));
  Serial.printf("Chip: %s, %d cores, %u MHz&#92;n", ESP.getChipModel(), ESP.getChipCores(), ESP.getCpuFreqMHz());
  Serial.printf("Free heap: %u bytes&#92;n", ESP.getFreeHeap());
  WiFi.begin("Wokwi-GUEST", "", 6);          // mạng Wi-Fi giả có sẵn của Wokwi
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print('.'); }
  Serial.println();
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; phần Wi-Fi sẽ học kỹ ở bài 11.2.)</p>
<div class="callout ok"><strong>Bạn sẽ thấy:</strong> dòng <code>sizeof(int) = 4</code> (khác UNO); một dòng tên chip, số lõi (thường là 2) và tần số CPU; một dòng RAM trống cỡ vài trăm nghìn byte (số chính xác tuỳ phiên bản); vài dấu chấm rồi một địa chỉ IP, nghĩa là Wi-Fi đã kết nối. UNO không có những dòng này vì nó không có Wi-Fi trong chip. Hướng dẫn kết nối Wi-Fi của Wokwi ở <a href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">docs.wokwi.com/guides/esp32-wifi</a>.</div>
<p>Wokwi cũng có mẫu cho Raspberry Pi Pico (RP2040, một vi điều khiển Cortex-M0+) tại địa chỉ wokwi.com/projects/new/pi-pico. Mô phỏng Raspberry Pi 4 chạy Linux thì không phải việc của Wokwi; khi cần Linux, hãy dùng máy tính của bạn hoặc một VPS làm "Pi" tạm — phần Node.js ở mục 7 chạy y như vậy.</p>
<div class="callout warn"><strong>Nếu có kit thật:</strong> UNO cắm USB; ESP32 cũng cắm USB, nhưng nó chạy ở 3,3 V — đừng nối chân của nó thẳng vào tín hiệu 5 V của UNO. LiPo (pin lithium) cho ESP32 phải qua mạch sạc có bảo vệ; không tự chế vì pin LiPo bị chập hoặc nạp sai có thể cháy. Chạm vào chân kim loại của board khi tay đang tích điện tĩnh có thể làm hỏng chip; hãy chạm vào vật kim loại nối đất trước.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/IoT, chọn chip không phải chuyện "thấy hay thì mua", mà là một quy trình có giấy tờ. Bạn là người viết firmware nhưng sẽ ngồi trong cuộc họp đó, nên biết các bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Yêu cầu</span><span class="lz-d">Việc gì cần đúng giờ, cần bao nhiêu RAM/Flash, cần Wi-Fi hay không, chạy pin bao lâu, bán bao nhiêu chiếc, chi phí mỗi chiếc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn ứng viên</span><span class="lz-d">Xem bảng chọn của hãng, đọc datasheet và errata (danh sách lỗi đã biết của chip), mua board đánh giá (evaluation kit).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thử trên board đánh giá</span><span class="lz-d">Chạy thử phần khó nhất (ví dụ vòng điều khiển, Wi-Fi) trước khi vẽ mạch in. Đo điện năng, đo thời gian.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuỗi cung ứng</span><span class="lz-d">Có còn sản xuất lâu dài không, nguồn thay thế (cùng họ, cùng chân), thời gian giao hàng. Bài học thiếu chip 2020–2023 ở mục 5.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Review và chốt</span><span class="lz-d">Review sơ đồ nguyên lý, kế hoạch phần mềm, chuẩn mã (nhiều công ty ô tô dùng MISRA C — bộ quy tắc C an toàn).</span></div>
</div>
<p>Một chi tiết thực tế: sản phẩm IoT có Wi-Fi phải đạt chứng nhận vô tuyến; nên nhiều công ty dùng <strong>module đã chứng nhận sẵn</strong> (chip ESP32 đã đóng cùng ăng-ten và Flash) thay vì tự thiết kế mạch Wi-Fi. Khi là OJT ở công ty phần mềm, bạn thường chạm vào firmware thông qua tài liệu giao thức và bộ mô phỏng, nên biết "thiết bị này là MCU hay Linux" giúp bạn hiểu ngay thiết bị có thể làm và không thể làm gì.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vi điều khiển khác vi xử lý thế nào?"</strong> — Trả lời: MCU gói lõi, Flash, SRAM và ngoại vi trên một chip, chạy chương trình trần hoặc RTOS, rẻ, ít điện, thời gian dễ đoán; MPU là lõi mạnh có MMU, cần DRAM và bộ nhớ lưu trữ rời, chạy hệ điều hành như Linux. Thêm một ví dụ: STM32 và ESP32 là MCU, Raspberry Pi 4 là MPU.</li>
<li><strong>"Vì sao không điều khiển robot cân bằng thẳng trên Raspberry Pi?"</strong> — Trả lời: vòng điều khiển cần chu kỳ đều; Linux có độ trễ lập lịch không đoán được, nên dùng MCU (hoặc RTOS) cho vòng điều khiển, còn Pi lo camera và quyết định; hai bên nói chuyện qua UART.</li>
<li><strong>"<code>int</code> có mấy bit?"</strong> — Trả lời: không cố định; 16 bit trên AVR (UNO), 32 bit trên ESP32 và STM32. Vì vậy trong firmware dùng <code>uint8_t</code>, <code>uint16_t</code>, <code>uint32_t</code> để mã chạy giống nhau và để tránh tràn số.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy bước 1–3 ở mục "Chạy thử từng bước". Mở <code>02-thanh-ghi-8-va-32-bit.c</code>, thêm ngay dưới dòng <code>DDRB |= (1u &lt;&lt; PB5);</code> một dòng <code>DDRB |= (1u &lt;&lt; 4);</code> để đặt PB4 (chân 12) làm ngõ ra; dòng in <code>DDRB</code> ngay sau đó sẽ cho kết quả mới. Dự đoán trước giá trị, rồi chạy kiểm.</li>
<li>Mở <code>06-fpga-lut.c</code>, thêm một hàm <code>nand4</code> (trả về <code>!(a &amp; b &amp; c &amp; d)</code>) và in cấu hình của nó. Dự đoán: mọi bit bật trừ bit 15.</li>
<li>Mở <code>05-chon-board.mjs</code>, thêm vào mảng <code>duAn</code> một dòng mới, ví dụ <code>['Chuông cửa có camera', { camera: true }]</code> rồi chạy lại. Đoán trước sẽ ra Raspberry Pi; xem ra đúng không.</li>
<li>Trên Wokwi chạy hai sketch ở mục 🔌 và ghi lại giá trị <code>sizeof(int)</code> của UNO và của ESP32.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy <code>DDRB = 0b00110000</code> sau khi thêm PB4 (kèm bit 5 đã có), cấu hình <code>nand4</code> in ra <code>0x7FFF</code>, hàng mới của bạn xuất hiện trong bảng chọn board, và bạn ghi được <code>sizeof(int)</code> là 2 trên UNO và 4 trên ESP32.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">MCU — microcontroller (vi điều khiển)</span><span class="v">chip gói sẵn lõi, Flash, SRAM và ngoại vi; chạy chương trình trần hoặc RTOS</span></div>
<div class="kv"><span class="k">MPU — microprocessor (vi xử lý)</span><span class="v">lõi mạnh có MMU, cần DRAM và bộ nhớ lưu trữ rời; chạy Linux</span></div>
<div class="kv"><span class="k">SoC — system on chip (hệ thống trên một chip)</span><span class="v">nhiều khối gói chung một die; cách đóng gói, không phải vai trò</span></div>
<div class="kv"><span class="k">FPGA — field-programmable gate array (mảng cổng lập trình được)</span><span class="v">chip tự đi dây lại mạch bên trong bằng bitstream</span></div>
<div class="kv"><span class="k">ISA — instruction set architecture (kiến trúc tập lệnh)</span><span class="v">"thực đơn" lệnh mà lõi hiểu: AVR, Xtensa, RISC-V, ARM</span></div>
<div class="kv"><span class="k">MMU — memory management unit (bộ quản lý bộ nhớ)</span><span class="v">cho mỗi chương trình một vùng RAM ảo riêng; cần có để chạy Linux đầy đủ</span></div>
<div class="kv"><span class="k">RTOS — real-time operating system (hệ điều hành thời gian thực)</span><span class="v">hệ điều hành nhỏ, ưu tiên task, trả lời đúng hạn</span></div>
<div class="kv"><span class="k">LUT — look-up table (bảng tra)</span><span class="v">bảng 16 ô cho 4 đầu vào; đổi 16 bit là đổi chức năng của ô FPGA</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>MCU gói lõi, Flash, SRAM và ngoại vi trong một chip nên rẻ, ít điện và chạy đúng giờ; MPU có lõi mạnh nhưng cần RAM và kho lưu trữ rời, chạy Linux.</li>
<li>SoC là cách đóng gói nhiều khối trên một die; ESP32 vừa là MCU vừa là SoC, và "MPU" còn là tên của Memory Protection Unit trong Cortex-M, đừng nhầm.</li>
<li>Bốn lõi cần nhớ: AVR 8 bit (UNO), Xtensa và RISC-V (ESP32), ARM Cortex-M (STM32); <code>int</code> là 16 bit trên UNO nhưng 32 bit trên ESP32 và STM32, nên dùng kiểu có độ rộng cố định.</li>
<li>Arduino là hệ sinh thái chứ không phải một chip; Raspberry Pi 4 là máy tính Linux, còn Raspberry Pi Pico lại là vi điều khiển.</li>
<li>FPGA không chạy lệnh mà đổi mạch bằng cấu hình, ví dụ một LUT 16 bit làm được AND, OR, XOR hay bộ cộng.</li>
<li>Chọn chip vừa đủ cho việc: việc cần đúng giờ giao MCU, camera và Node.js giao Linux, ghép hai tầng khi cần; bài kế tiếp là <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">Lab chương 0</a>, nơi bạn tự tay áp bản đồ này vào đề tài của mình.</li>
</ul>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch thanh ghi PORTB và đọc sizeof(int) = 2 ngay trên trình duyệt, không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án ESP32 mới</span><span class="lc-sub">Chạy sketch in thông tin chip và nối Wi-Fi giả Wokwi-GUEST để thấy ESP32 khác UNO thế nào.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wokwi — hướng dẫn Wi-Fi cho ESP32</span><span class="lc-sub">Giải thích mạng Wi-Fi mô phỏng, cách nối và giới hạn của nó.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Tài liệu gốc của chip UNO: bộ nhớ, địa chỉ thanh ghi như PORTB, Timer0, thời gian đáp ứng ngắt.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide cho ESP32 (Espressif)</span><span class="lc-sub">Tài liệu chính thức: lõi, bộ nhớ, FreeRTOS, Wi-Fi của ESP32.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — tài liệu phần cứng</span><span class="lc-sub">Sơ đồ chân và thông số bo UNO R3 trên trang chính thức của Arduino.</span></span>
</a>
<a class="link-card" href="/courses/computer-organization-and-architecture">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">CEA201 — Kiến trúc máy tính (Academy)</span><span class="lc-sub">Đọc thêm về CPU, bộ nhớ, cache và MMU để đào sâu phần "MCU khác MPU".</span></span>
</a>
<a class="link-card" href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">IOT102 A.1 — Đi tiếp về đâu: ESP32, năng lượng và AI ở biên</span><span class="lc-sub">Gợi ý nâng cấp từ UNO sang ESP32 mà bài này đã đặt vào bản đồ chip.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài kế: Lab chương 0 và Mốc dự án 0</span><span class="lc-sub">Tự tay áp dụng bản đồ chip vào đề tài dự án của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — 🧪 Lab 0: chip yield, NAND logic, registers, LED resistor + 🛠 Project milestone 0|||0.4 — 🧪 Lab 0: hiệu suất chip, logic NAND, thanh ghi, điện trở LED + 🛠 Mốc dự án 0",
      slug: "emb-0-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bốn thử thách tự tay làm (số die tốt trên wafer, bộ cộng chỉ từ NAND, mặt nạ bit trên thanh ghi, điện trở LED) rồi Mốc dự án 0: hồ sơ đề tài với chọn chip, hàm quy tắc có kiểm thử và chạy trên Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.4 · Lab + Project milestone 0</span>
<h2>Four hands-on challenges close Chapter 0 — and the first step of your final project</h2>
<p class="lead">You have gone from a grain of sand to a blinking LED by reading and running examples. This lesson makes you <strong>do it yourself</strong>: count good chips on a wafer, build an adder from NAND gates only, drive pins with bit masks, calculate an LED resistor — then use exactly those skills to open the file for your own final project.</p>
<h3>🎯 Context: you have just been given the job</h3>
<p>Picture this. Your project team (or your upcoming OJT, the on-the-job internship) is about to build a small device. The team lead does not ask "do you know Arduino?" but four very down-to-earth questions:</p>
<ol>
<li>"A chip of this size — how many <em>good</em> ones does one wafer give? What if the factory is less clean?" — a question about <strong>price</strong>.</li>
<li>"Is the logic at the base of a computer correct — can you build and check it yourself?" — a question about <strong>trust</strong>.</li>
<li>"Is switching pins through registers correct, and does it leave the other pins alone?" — a question about <strong>code safety</strong>.</li>
<li>"How much resistor does this LED need, and the shop sells only standard values — which one do you pick?" — a question about the <strong>real circuit</strong>.</li>
</ol>
<p>Then the fifth, most important one: <strong>"Which chip does your topic use, and what are its operating rules?"</strong> In IOT102 you wired an LED with a 220 Ω resistor from the teacher's table and borrowed a library KIT for the project; today you calculate and check it yourself. That is the difference between someone who follows instructions and someone who does the job.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Challenge 1</span><span class="lz-t">Chip file</span><span class="lz-d">Good dies per wafer by chip size and defect density. Revisits lesson 0.1.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 2</span><span class="lz-t">Logic from NAND</span><span class="lz-d">Every gate, a 4-bit adder and subtractor from NAND only. Revisits lesson 0.2.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 3</span><span class="lz-t">Registers</span><span class="lz-d">Macros to set/clear/toggle bits, a chaser on PB0–PB5. Revisits lessons 0.3 and 0.8.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 4</span><span class="lz-t">LED resistor</span><span class="lz-d">Calculate, pick a standard E12 value, check the real current. Revisits lessons 0.8 and 0.9.</span></div>
  <div class="lz-step"><span class="lz-k">Project milestone 0</span><span class="lz-t">Topic file</span><span class="lz-d">Choose the chip, draw the block diagram, write the rule function + tests, run it on Wokwi.</span></div>
</div>
<h3>🛠 Setup and method: RED test first, then GREEN</h3>
<p>Every challenge runs on your own computer, no hardware needed. You need a terminal and a C compiler (the <code>cc</code> command; on a Mac install Xcode's command-line tools, Linux usually has <code>gcc</code>, on Windows use WSL or MinGW). Create the folder <code>chay/emb-0-4-lab/</code> and save each listing below as a file named exactly as in the first line of the listing.</p>
<p>The method is the one professional firmware people use: <strong>write the check first, watch it go RED (wrong), then fix the code until it turns GREEN (right)</strong>. Challenges 2 and 3 hand you the checks and an empty function body: the first run is red, and your job is to turn it green. Why bother? Because red-then-green proves the check <em>really can catch the bug</em> — a check that has never been red might do nothing at all (see the Trap in Challenge 3).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the starter</span><span class="lz-d">See RED — you know exactly what is missing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Fix one small thing</span><span class="lz-d">One gate, one macro, one line.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run again</span><span class="lz-d">The red lines shrink in number.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">GREEN</span><span class="lz-d">Compare with the solution only after trying it yourself.</span></div>
</div>
<p>The compile command shared by every file (replace <code>NAME</code> with the file name without the <code>.c</code> extension):</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-0-4-lab/NAME chay/emb-0-4-lab/NAME.c -lm
./chay/emb-0-4-lab/NAME &gt; chay/emb-0-4-lab/NAME.txt 2&gt;&amp;1
cat chay/emb-0-4-lab/NAME.txt</code></pre>
<h3>1️⃣ Challenge 1 — Chip file: how many good dies does one wafer give?</h3>
<p>↪ <em>Revisiting lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1</a>:</em> a wafer is a round silicon disc of 300 mm; a <strong>die</strong> (a bare piece of integrated circuit) is each rectangle cut out to become one chip; defects on the wafer (dust particles, crystal flaws) fall at random. Picture <strong>rain falling on a sheet of rice paper</strong> that you then cut into square pieces: each raindrop is a defect, and every piece that gets a drop is ruined. The bigger the piece, the likelier it catches one. With an average defect density <code>D0</code> (defects per cm²) and a die area <code>A</code> (cm²), the Poisson model says: the probability that a die has <em>no</em> defect at all is <code>exp(−A × D0)</code>. Here <code>exp</code> is the exponential function, <code>e</code> to a power; you do not need to prove it, just remember "the larger A, the more negative the exponent, the smaller the survival chance".</p>
<p>The starter program below counts dies on the wafer by laying out a grid and discarding cells whose corners fall outside the circle (the same way as lesson 0.1), then applies the formula. <strong>Every number is an example under assumptions</strong> (3 mm edge exclusion, 0.1 mm scribe line, a given D0) — a real factory has its own models and figures, and does not publish them to you.</p>
<pre><code class="language-c"><span class="tok-comment">// 01-wafer-khoi-dau.c — STARTER CODE for exercise 1: dies per 300 mm wafer and yield (Poisson model)</span>
<span class="tok-comment">// Every number is an EXAMPLE under assumptions: 3 mm edge exclusion, 0.1 mm scribe line, a given defect density D0.</span>
#include &lt;math.h&gt;
#include &lt;stdio.h&gt;

#define WAFER_D_MM 300.0
#define EDGE_MM 3.0
#define SCRIBE_MM 0.1

<span class="tok-comment">// Count whole dies: a grid cell counts only if all 4 corners lie inside the usable circle</span>
static int dies_per_wafer(double w, double h) {
  double r = WAFER_D_MM / 2 - EDGE_MM, px = w + SCRIBE_MM, py = h + SCRIBE_MM;
  int cols = (int)ceil(r / px), rows = (int)ceil(r / py), n = 0;
  for (int j = -rows; j &lt;= rows; j++)
    for (int i = -cols; i &lt;= cols; i++) {
      double x0 = i * px - w / 2, y0 = j * py - h / 2, x1 = x0 + w, y1 = y0 + h;
      if (x0 * x0 + y0 * y0 &lt;= r * r &amp;&amp; x1 * x1 + y0 * y0 &lt;= r * r &amp;&amp;
          x0 * x0 + y1 * y1 &lt;= r * r &amp;&amp; x1 * x1 + y1 * y1 &lt;= r * r) n++;
    }
  return n;
}

<span class="tok-comment">// Poisson yield: probability that a die has NO defect = exp(-area * defect density)</span>
static double yield_poisson(double w_mm, double h_mm, double d0_per_cm2) {
  double area_cm2 = (w_mm / 10.0) * (h_mm / 10.0);
  return exp(-area_cm2 * d0_per_cm2);
}

int main(void) {
  const double d0 = 0.25;  <span class="tok-comment">// defects / cm^2 (assumption)</span>
  puts("== Bai 1 (khoi dau): mot chip, mot D0 ==");
  const double w = 5.0, h = 5.0;
  int n = dies_per_wafer(w, h);
  double y = yield_poisson(w, h, d0);
  printf("die %.1f x %.1f mm, D0 = %.2f /cm2&#92;n", w, h, d0);
  printf("die nguyen ven tren wafer : %d&#92;n", n);
  printf("hieu suat (Poisson)       : %.1f %%&#92;n", y * 100.0);
  printf("die tot moi wafer         : %.1f&#92;n", n * y);
  return 0;
}</code></pre>
<div class="out">== Bai 1 (khoi dau): mot chip, mot D0 ==
die 5.0 x 5.0 mm, D0 = 0.25 /cm2
die nguyen ven tren wafer : 2493
hieu suat (Poisson)       : 93.9 %
die tot moi wafer         : 2342.0</div>
<p><strong>Your job:</strong> (a) copy, compile (remember <code>-lm</code> because of the math function <code>exp</code>) and run; (b) write a second program <code>01b-wafer-loi-giai.c</code> that prints a table of <strong>good dies per wafer</strong> for three square die sizes 2.5 / 5.0 / 22.0 mm at four defect densities 0.10 / 0.25 / 0.50 / 1.00 defects/cm²; (c) find the smallest D0 (step 0.05) that pushes the 22 × 22 mm die yield below 10 %; (d) write <strong>one sentence</strong> explaining why a small MCU die tolerates a "dirtier" factory better than a big chip.</p>
<p><strong>What if…?</strong> The 2020–2023 chip shortage showed that chips depend on a whole supply chain: many car and electronics lines had to slow down because a single small chip was missing, and that alone could keep a whole car from being finished. The chip file you make today is a miniature of the conversation that purchasing departments keep having with factories.</p>
<h3>2️⃣ Challenge 2 — Build logic from NAND gates only</h3>
<p>↪ <em>Revisiting lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">0.2</a>:</em> the NAND gate (AND, then invert) is a <strong>universal gate</strong> — like a master key that opens every lock: one kind of gate is enough to build NOT, AND, OR, XOR, then an adder, then a whole CPU. A two-input NAND in CMOS technology uses 4 transistors (2 PMOS + 2 NMOS). This challenge makes you <strong>do yourself</strong> what lesson 0.2 only showed: if a chip vendor sold you a crate of nothing but NANDs, could you wire up an adder?</p>
<p>Three pieces of C syntax appear in the code, each explainable in two lines:</p>
<ul>
<li><code>static int nand_count = 0;</code> — a global variable that <em>counts</em> how many times we use a NAND gate (each call to <code>nand()</code> adds 1). It lets us count the transistor cost.</li>
<li><code>(a &gt;&gt; i) &amp; 1</code> — shift <code>a</code> right by <code>i</code> bits and keep the last bit: <em>get bit number i of a</em>. For example with <code>a = 0b0110</code>, <code>(a &gt;&gt; 2) &amp; 1</code> is 1.</li>
<li><code>void f(int *sum)</code> — a <strong>pointer</strong> parameter: <code>sum</code> is the <em>address</em> of a variable in the caller, so the function can write a result back with <code>*sum = 5;</code>. Call it as <code>f(&amp;result)</code> — the <code>&amp;</code> means "take the address of".</li>
</ul>
<p>The starter has four empty gate functions (returning 0) and a checker that tries every input combination:</p>
<pre><code class="language-c"><span class="tok-comment">// 02-logic-khoi-dau.c — STARTER CODE for exercise 2: build every gate using nand() only.</span>
<span class="tok-comment">// The functions n_not/n_and/n_or/n_xor are empty (return 0): running it shows a RED test.</span>
#include &lt;stdio.h&gt;

static int nand_count = 0;                         <span class="tok-comment">// count how many times a NAND gate is "used"</span>
static int nand(int a, int b) { nand_count++; return !(a &amp;&amp; b); }

static int n_not(int a)        { (void)a; return 0; }          <span class="tok-comment">// TODO: use nand() only</span>
static int n_and(int a, int b) { (void)a; (void)b; return 0; } <span class="tok-comment">// TODO</span>
static int n_or(int a, int b)  { (void)a; (void)b; return 0; } <span class="tok-comment">// TODO</span>
static int n_xor(int a, int b) { (void)a; (void)b; return 0; } <span class="tok-comment">// TODO</span>

int main(void) {
  (void)nand;                                      <span class="tok-comment">// you will use nand() inside n_not/n_and/...</span>
  int sai_not = 0, sai_and = 0, sai_or = 0, sai_xor = 0;
  for (int a = 0; a &lt;= 1; a++) {
    sai_not += n_not(a) != !a;
    for (int b = 0; b &lt;= 1; b++) {
      sai_and += n_and(a, b) != (a &amp; b);
      sai_or  += n_or(a, b)  != (a | b);
      sai_xor += n_xor(a, b) != (a ^ b);
    }
  }
  puts("== Bai 2 (khoi dau): kiem cac cong dung tu NAND ==");
  printf("NOT: sai %d / 2 truong hop&#92;n", sai_not);
  printf("AND: sai %d / 4 truong hop&#92;n", sai_and);
  printf("OR : sai %d / 4 truong hop&#92;n", sai_or);
  printf("XOR: sai %d / 4 truong hop&#92;n", sai_xor);
  printf("ket luan: %s&#92;n", (sai_not + sai_and + sai_or + sai_xor) ? "DO - con viec phai lam" : "XANH");
  return 0;
}</code></pre>
<div class="out">== Bai 2 (khoi dau): kiem cac cong dung tu NAND ==
NOT: sai 1 / 2 truong hop
AND: sai 1 / 4 truong hop
OR : sai 3 / 4 truong hop
XOR: sai 2 / 4 truong hop
ket luan: DO - con viec phai lam</div>
<p>The line <code>sai 1 / 2 truong hop</code> for NOT comes from a function that always returns 0, which happens to be right for half of the cases: <em>a wrong function can still be "accidentally right" on a few cases</em> — so check every combination, not a few at random.</p>
<p><strong>Your job:</strong> (1) fill in the four functions <code>n_not, n_and, n_or, n_xor</code> using only calls to <code>nand()</code> until all four lines report <code>sai 0</code>; (2) write <code>full_adder(a, b, cin, &amp;sum, &amp;cout)</code> — the full adder — using <strong>exactly 9</strong> calls to <code>nand()</code>; (3) write <code>add4</code>, chaining four full adders by the carry wire; (4) write <code>sub4</code> to subtract <em>using the adder itself</em> through <strong>two's complement</strong>: <code>a − b = a + (~b) + 1</code> (~b flips every bit of b, and <code>+ 1</code> goes into the carry-in pin); (5) check all 256 pairs (a, b) from 0 to 15 against C's own <code>+</code> and <code>-</code>.</p>
<p><strong>Why bother?</strong> In 4 bits, <code>13 + 7</code> gives <code>4</code> with carry-out 1: the result "20" does not fit in 4 bits. If the code drops that carry without anyone checking, you have an <em>overflow</em> — the same family of bug as Ariane 5 in 1996 (the guidance software converted a 64-bit floating-point value to a 16-bit integer that could not hold it; source: the Ariane 501 inquiry board report). Inside a chip, overflow is just a carry-out wire that nobody connected to anything.</p>
<h3>3️⃣ Challenge 3 — Drive pins with bit masks on a register</h3>
<p>↪ <em>Revisiting lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">0.3</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a>:</em> a register is a <strong>board of switches on a wall</strong> — each bit is one switch, and eight switches make a byte. On an Arduino UNO, <code>DDRB</code> decides which pins are outputs and <code>PORTB</code> decides the output level; pin 13 is bit 5 of <code>PORTB</code> (called <code>PB5</code>). In IOT102 you called <code>digitalWrite(13, HIGH)</code>; here you write its insides yourself. The real addresses in the ATmega328P datasheet: <code>PINB</code> at 0x23, <code>DDRB</code> at 0x24, <code>PORTB</code> at 0x25 (data memory).</p>
<p><strong>🔬 Inside the chip:</strong> each bit of <code>PORTB</code> is a flip-flop (a one-bit memory, lesson 0.2) connected through a driver circuit to a pin. When you write <code>PORTB |= (1 &lt;&lt; 5)</code>, the CPU <em>reads</em> the whole byte, <em>changes</em> exactly bit 5, and <em>writes</em> it back — only one flip-flop changes state, and the voltage at pin 13 jumps to about 5 V. For registers in the low address area, the AVR compiler usually turns that whole operation into a single instruction (<code>sbi</code> to set a bit, <code>cbi</code> to clear a bit; see the AVR instruction set manual).</p>
<p>Syntax to understand in this lesson, a few lines each:</p>
<ul>
<li>A <strong>macro</strong> (<code>#define</code>) is <em>copy-and-paste of text</em> before compiling, not a function. <code>#define SQ(x) ((x)*(x))</code> turns <code>SQ(2+1)</code> into <code>((2+1)*(2+1))</code> = 9. Without the parentheses, <code>SQ(2+1)</code> becomes <code>2+1*2+1</code> = 5 — wrong. That is why macros are wrapped in parentheses everywhere.</li>
<li><code>uint8_t</code> is an unsigned integer of exactly 8 bits (0–255), matching the AVR register width; <code>1u</code> is the number 1 as an unsigned type, so shifting bits never yields a negative number.</li>
<li><code>volatile uint8_t *reg</code> is a pointer to a byte that hardware may change by itself; <code>volatile</code> tells the compiler <em>not to skip or merge reads/writes</em> because each one may have an effect on the real world. Lesson 6.1 digs deeper.</li>
</ul>
<p>The starter: four empty macros, six tests waiting.</p>
<pre><code class="language-c"><span class="tok-comment">// 03-thanh-ghi-khoi-dau.c — STARTER CODE for exercise 3: four bit-manipulation macros on a "fake register"</span>
<span class="tok-comment">// The macros are currently (void)0 / 0 — the tests stay RED until you fill them in correctly.</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint8_t DDRB = 0x00;
static uint8_t PORTB = 0x00;
#define PB0 0
#define PB4 4
#define PB5 5

#define SET_BIT(reg, n)  ((void)0)   <span class="tok-comment">// TODO: set bit n of reg to 1, keep the other bits</span>
#define CLR_BIT(reg, n)  ((void)0)   <span class="tok-comment">// TODO: clear bit n to 0</span>
#define TGL_BIT(reg, n)  ((void)0)   <span class="tok-comment">// TODO: flip bit n</span>
#define GET_BIT(reg, n)  (0)         <span class="tok-comment">// TODO: read bit n, giving 0 or 1</span>

static int fail = 0;
#define CHECK(cond, ten) do { int ok = (cond); printf("%-4s %s&#92;n", ok ? "OK" : "SAI", ten); if (!ok) fail++; } while (0)

int main(void) {
  puts("== Bai 3 (khoi dau): test macro bit ==");
  PORTB = 0x00; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x20, "SET_BIT bit 5 tu 0x00 -&gt; 0x20");
  PORTB = 0x11; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x31, "SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)");
  PORTB = 0xFF; CLR_BIT(PORTB, PB4);            CHECK(PORTB == 0xEF, "CLR_BIT bit 4 tu 0xFF -&gt; 0xEF");
  PORTB = 0x20; TGL_BIT(PORTB, PB5);            CHECK(PORTB == 0x00, "TGL_BIT bat -&gt; tat");
  TGL_BIT(PORTB, PB5);                          CHECK(PORTB == 0x20, "TGL_BIT tat -&gt; bat");
  PORTB = 0x21;                                 CHECK(GET_BIT(PORTB, PB5) == 1 &amp;&amp; GET_BIT(PORTB, PB4) == 0, "GET_BIT doc dung 1 va 0");
  (void)DDRB; (void)PB0;
  printf("ket luan: %s (%d test sai)&#92;n", fail ? "DO" : "XANH", fail);
  return 0;
}</code></pre>
<div class="out">== Bai 3 (khoi dau): test macro bit ==
SAI  SET_BIT bit 5 tu 0x00 -&gt; 0x20
SAI  SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)
SAI  CLR_BIT bit 4 tu 0xFF -&gt; 0xEF
SAI  TGL_BIT bat -&gt; tat
OK   TGL_BIT tat -&gt; bat
SAI  GET_BIT doc dung 1 va 0
ket luan: DO (5 test sai)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — one green test proves nothing.</strong> Look at the line <code>OK TGL_BIT tat -&gt; bat</code>: the code is still <em>wrong</em> and yet that test is green, because the empty macro does nothing and <code>PORTB</code> happens to sit at exactly the value 0x20 the test expects. A weak test gives you false confidence. How to avoid it: (1) run the tests against wrong code first and watch them go red (that is why this lesson hands you an empty starter); (2) check each behaviour in both directions (on→off <em>and</em> off→on) and check that neighbouring bits stay untouched.</p></div>
<p><strong>Your job:</strong> (1) fill in the four macros <code>SET_BIT, CLR_BIT, TGL_BIT, GET_BIT</code> until 6/6 tests say <code>OK</code>; (2) write a "chaser" for 6 LEDs on <code>PB0..PB5</code> (UNO pins 8–13): one bit lit per step, turning back at PB5; (3) write <code>write_field</code> to write the 3-bit field <code>PB0..PB2</code> <em>without touching</em> <code>PB3..PB5</code>; (4) deliberately write a macro without parentheses, <code>#define BIT_BAD(n) 1u &lt;&lt; n</code>, and print <code>~BIT_BAD(3)</code> to see for yourself where it goes wrong.</p>
<h3>4️⃣ Challenge 4 — Calculate an LED resistor, then pick a value the shop actually sells</h3>
<p>↪ <em>Revisiting IOT102 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">lesson 3.1</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">lesson 3.3</a>, and lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-9-bat-dau-khi-khong-co">0.9</a>:</em> an LED does not limit its own current. The voltage across an LED is almost fixed (called <strong>Vf</strong>, forward voltage), so the rest of the voltage must drop across the resistor: <code>R = (Vcc − Vf) / I</code>. Picture <strong>water flowing through a valve</strong>: the LED is a small fixed-height waterfall; the resistor is the throttle valve that decides the flow. (Lesson 1.2 teaches Ohm's law in full; here you only need this formula.)</p>
<p>A shop does not stock every resistor value; they come in <strong>standard series</strong>. The <strong>E12</strong> series has 12 values per decade: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 (then ×10, ×100…). The picking rule: take the E12 value that is the <em>smallest not below</em> the calculated one, so the real current <em>never exceeds</em> the target. Lesson 2.1 covers colour bands and tolerance.</p>
<p><strong>The lesson's assumptions (examples):</strong> red LED Vf = 2.0 V; blue LED Vf = 3.0 V; target current 15 mA. The real Vf is in each LED's datasheet and changes with current and temperature. The starter computes one red LED on a 5 V supply (like the UNO) and on 3.3 V (like the ESP32):</p>
<pre><code class="language-c"><span class="tok-comment">// 04-mach-led-khoi-dau.c — STARTER CODE for exercise 4: pick a standard E12 resistor for an LED</span>
<span class="tok-comment">// Assumptions (examples, not real part specs): red LED Vf = 2.0 V; blue LED Vf = 3.0 V;</span>
<span class="tok-comment">// target current 15 mA. The real Vf is in each LED's datasheet and changes with current.</span>
#include &lt;stdio.h&gt;

static const double E12[] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};

<span class="tok-comment">// calculated R -&gt; the smallest E12 value NOT SMALLER than it (so the current never exceeds the target)</span>
static double pick_e12(double r) {
  double decade = 1;
  while (r &gt;= 100 * decade) decade *= 10;
  while (r &lt; 10 * decade &amp;&amp; decade &gt; 0.1) decade /= 10;
  for (int pass = 0; pass &lt; 2; pass++, decade *= 10)
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * decade &gt;= r - 1e-9) return E12[i] * decade;
  return -1;
}

static void tinh(const char *ten, double vcc, double vf, double i_target_ma) {
  double r = (vcc - vf) / (i_target_ma / 1000.0);
  double rs = pick_e12(r);
  double i_real_ma = (vcc - vf) / rs * 1000.0;
  printf("%-24s Vcc=%.1f Vf=%.1f  R=%6.1f ohm -&gt; chon %5.0f ohm -&gt; dong %5.2f mA&#92;n",
         ten, vcc, vf, r, rs, i_real_ma);
}

int main(void) {
  puts("== Bai 4 (khoi dau): dien tro cho 1 LED ==");
  tinh("LED do tren 5 V", 5.0, 2.0, 15);
  tinh("LED do tren 3,3 V", 3.3, 2.0, 15);
  return 0;
}</code></pre>
<div class="out">== Bai 4 (khoi dau): dien tro cho 1 LED ==
LED do tren 5 V          Vcc=5.0 Vf=2.0  R= 200.0 ohm -&gt; chon   220 ohm -&gt; dong 13.64 mA
LED do tren 3,3 V        Vcc=3.3 Vf=2.0  R=  86.7 ohm -&gt; chon   100 ohm -&gt; dong 13.00 mA</div>
<p>Reading the result: at 5 V the calculated 200 Ω is not in E12, so we pick <strong>220 Ω</strong> (the one you used in IOT102), giving 13.64 mA — below 15 mA. At 3.3 V only 100 Ω is needed. Pin limits: the ATmega328P datasheet lists an absolute maximum of 40 mA per pin, while Arduino recommends staying under 20 mA; 13.64 mA sits comfortably inside.</p>
<p><strong>What if you drop the resistor?</strong> The "fixed Vf" model only holds while a resistor carries the leftover voltage. Without it, the current is limited only by the tiny resistance inside the LED and inside the supply/chip pin — very large compared with 15 mA — so the LED or the microcontroller pin itself can be destroyed. And <strong>never wire a 5 V signal into a 3.3 V pin</strong>: many 3.3 V boards (like the ESP32) cannot tolerate 5 V on a pin; always read each chip's datasheet (lesson 4.4 covers logic levels in depth).</p>
<p><strong>Your job:</strong> (1) copy and run it; (2) write <code>04b-mach-led-loi-giai.c</code> adding two cases: <strong>two red LEDs in series</strong> at 5 V and at 3.3 V (total Vf = 2 × 2.0 V; a case without enough voltage must print a warning instead of a meaningless number); (3) also compute the heat dissipated in the resistor (<code>P = I² × R</code>); (4) test sensitivity: a blue LED at 3.3 V with R = 22 Ω while the real Vf drifts from 2.8 to 3.2 V — how does the current change?</p>
<h3>💡 Hints — open one layer at a time</h3>
<p>Try it yourself first. Read level 1 only when stuck, then level 2, then level 3. Level 3 is nearly the solution — once read, the chance to think it through is gone.</p>
<table><thead><tr><th>Challenge</th><th>Level 1 — a direction</th><th>Level 2 — closer</th><th>Level 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · Wafer</td><td>The table is two nested loops: the outer one over die sizes, the inner one over D0.</td><td>Good dies = whole dies × yield; yield changes with D0, but the whole-die count does not.</td><td>Find the threshold with a loop <code>i</code> from 1, D0 = i × 0.05; stop at the first time <code>yield_poisson(22,22,D0) &lt; 0.10</code>. Verify with the formula ln(10) divided by the area (cm²).</td></tr>
<tr><td>2 · NAND</td><td>NOT is a NAND with both inputs tied together. What about AND?</td><td>AND = NAND then NOT. OR = NAND of the two inverted inputs. XOR needs one NAND "shared" by both branches.</td><td>XOR(a,b): n1 = nand(a,b); output = nand(nand(a,n1), nand(b,n1)). Full adder: take x = XOR(a,b), then add x and cin by the same pattern; carry-out = nand(n1, nand(x,cin)).</td></tr>
<tr><td>3 · Registers</td><td>Set a bit with OR (<code>|</code>), clear it with AND against the inverted number, flip it with XOR (<code>^</code>).</td><td>The mask for bit n is <code>(1u &lt;&lt; n)</code>; clearing needs AND with <code>~</code> of the mask.</td><td><code>SET: reg |= mask</code>; <code>CLR: reg &amp;= ~mask</code>; <code>TGL: reg ^= mask</code>; <code>GET: (reg &gt;&gt; n) &amp; 1u</code>. Wrap every parameter in parentheses and cast to <code>uint8_t</code>.</td></tr>
<tr><td>4 · LED</td><td>Two LEDs in series "eat" 2 × Vf of voltage, not 1 × Vf.</td><td>If Vcc − n × Vf is not positive or very small, no R can work: print a warning.</td><td>Power: <code>P = I × I × R</code> with I in amperes; multiply by 1000 for mW. Sensitivity: <code>I = (3.3 − Vf) / 22</code>.</td></tr>
</tbody></table>
<h3>📊 Grading rubric (10 points in total)</h3>
<p>Score yourself before submitting; a marker (or a study partner) uses exactly this table.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: the 3 sizes × 4 defect densities table matches the solution; the D0 threshold is right; one sentence explains the real reason (a big die catches more defects)</td><td>1.5</td></tr>
<tr><td>Challenge 2: the four gates use only NAND and the checker reports 0 wrong (1.0); the full adder uses exactly 9 NANDs and all 256 addition pairs are right (0.5); subtraction by two's complement right on all 256 pairs (0.5)</td><td>2.0</td></tr>
<tr><td>Challenge 3: four macros pass 6/6 tests (1.0); the chaser and <code>write_field</code> are right and leave other bits alone (0.5); a correct explanation of why the macro without parentheses is wrong (0.5)</td><td>2.0</td></tr>
<tr><td>Challenge 4: the resistor table is right for one LED, two LEDs and the not-enough-voltage case (1.0); a correct remark about sensitivity to Vf (0.5)</td><td>1.5</td></tr>
<tr><td>🛠 Project milestone 0: the topic card has all 8 lines (0.5); the chip choice has ≥ 3 criteria (0.5); a block diagram (0.5); a pure function + ≥ 5 green tests with output pasted in the document (1.0); runs on Wokwi with a screenshot or the sketch (0.5)</td><td>3.0</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td></tr>
</tbody></table>
<h3>✅ Reference solution (read only after you have tried)</h3>
<p>Every output below is copied from a real run of exactly the files in the folder <code>chay/emb-0-4-lab/</code>. Your solution may be written differently as long as the results match.</p>
<h4>Challenge 1 — <code>01b-wafer-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 01b-wafer-loi-giai.c — SOLUTION to exercise 1: sweep D0, find the threshold that kills the big die</span>
#include &lt;math.h&gt;
#include &lt;stdio.h&gt;

#define WAFER_D_MM 300.0
#define EDGE_MM 3.0
#define SCRIBE_MM 0.1

<span class="tok-comment">(keep dies_per_wafer and yield_poisson exactly as in the starter)</span>

int main(void) {
  const double sizes[3] = {2.5, 5.0, 22.0};   <span class="tok-comment">// side of a square die, mm</span>
  const double d0s[4] = {0.10, 0.25, 0.50, 1.00};
  puts("== Bai 1 (loi giai): die tot moi wafer theo D0 ==");
  printf("%-10s %-10s", "die (mm)", "nguyen ven");
  for (int k = 0; k &lt; 4; k++) printf(" D0=%.2f", d0s[k]);
  puts("   (cot D0 = so die tot)");
  for (int s = 0; s &lt; 3; s++) {
    int n = dies_per_wafer(sizes[s], sizes[s]);
    printf("%-10.1f %-10d", sizes[s], n);
    for (int k = 0; k &lt; 4; k++) printf(" %7.1f", n * yield_poisson(sizes[s], sizes[s], d0s[k]));
    puts("");
  }
  <span class="tok-comment">// Find the smallest D0 (step 0.05) at which the 22 x 22 mm die yield drops below 10 %</span>
  int found = 0;
  for (int i = 1; i &lt;= 40 &amp;&amp; !found; i++) {
    double d0 = i * 0.05;
    double y = yield_poisson(22.0, 22.0, d0);
    if (y &lt; 0.10) {
      printf("die 22x22: hieu suat &lt; 10 %% lan dau o D0 = %.2f /cm2 (y = %.2f %%)&#92;n", d0, y * 100.0);
      found = 1;
    }
  }
  printf("kiem lai bang cong thuc: ln(10)/dien_tich = %.4f /cm2&#92;n", log(10.0) / (2.2 * 2.2));
  return 0;
}</code></pre>
<div class="out">== Bai 1 (loi giai): die tot moi wafer theo D0 ==
die (mm)   nguyen ven D0=0.10 D0=0.25 D0=0.50 D0=1.00   (cot D0 = so die tot)
2.5        9805        9743.9  9653.0  9503.3  9210.9
5.0        2493        2431.4  2342.0  2200.1  1941.6
22.0       113           69.6    33.7    10.0     0.9
die 22x22: hieu suat &lt; 10 % lan dau o D0 = 0.50 /cm2 (y = 8.89 %)
kiem lai bang cong thuc: ln(10)/dien_tich = 0.4757 /cm2</div>
<p>How to read it: the whole-die count does not change with D0 (second column); only the yield does. At D0 = 1.00 the 2.5 mm MCU die still gives 9210.9 good dies out of 9805, while the 22 mm die gives just 0.9 out of 113 — practically not a single good one. The threshold for the 22 × 22 mm die to fall under 10 % is D0 = ln(10) / 4.84 ≈ 0.4757 defects/cm²; since the sweep step is 0.05, the first step where you see it is 0.50. <strong>One-sentence explanation:</strong> defects fall at random over the whole wafer, so a die with a larger area catches more of them and the probability of "catching none" drops exponentially with area — while a small chip is both hit less often and loses very little when one die is bad. Remember: this is an example model, not any factory's real data.</p>
<h4>Challenge 2 — <code>02b-logic-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 02b-logic-loi-giai.c — SOLUTION to exercise 2: gates from NAND, a 9-NAND full adder, a 4-bit adder/subtractor</span>
#include &lt;stdio.h&gt;

static int nand_count = 0;
static int nand(int a, int b) { nand_count++; return !(a &amp;&amp; b); }

static int n_not(int a)        { return nand(a, a); }
static int n_and(int a, int b) { return n_not(nand(a, b)); }
static int n_or(int a, int b)  { return nand(n_not(a), n_not(b)); }
static int n_xor(int a, int b) {
  int n1 = nand(a, b);
  return nand(nand(a, n1), nand(b, n1));           <span class="tok-comment">// exactly 4 NANDs</span>
}

<span class="tok-comment">// Full adder built straight from 9 NANDs</span>
static void full_adder(int a, int b, int cin, int *sum, int *cout) {
  int n1 = nand(a, b), n2 = nand(a, n1), n3 = nand(b, n1);
  int x = nand(n2, n3);                            <span class="tok-comment">// x = a XOR b</span>
  int n5 = nand(x, cin), n6 = nand(x, n5), n7 = nand(cin, n5);
  *sum = nand(n6, n7);                             <span class="tok-comment">// x XOR cin</span>
  *cout = nand(n1, n5);                            <span class="tok-comment">// (a AND b) OR (x AND cin)</span>
}

<span class="tok-comment">// 4-bit add: 4 full adders chained by the carry wire; returns the carry-out bit</span>
static int add4(int a, int b, int cin, int *sum) {
  int carry = cin; *sum = 0;
  for (int i = 0; i &lt; 4; i++) {
    int s, c;
    full_adder((a &gt;&gt; i) &amp; 1, (b &gt;&gt; i) &amp; 1, carry, &amp;s, &amp;c);
    *sum |= s &lt;&lt; i; carry = c;
  }
  return carry;
}

<span class="tok-comment">// 4-bit subtract: a - b = a + (~b) + 1 (two's complement) — reuse the adder itself</span>
static int sub4(int a, int b, int *diff) {
  int nb = 0;
  for (int i = 0; i &lt; 4; i++) nb |= n_not((b &gt;&gt; i) &amp; 1) &lt;&lt; i;
  return add4(a, nb, 1, diff);                     <span class="tok-comment">// carry = 1 means NO borrow (a &gt;= b)</span>
}

int main(void) {
  int sai_not = 0, sai_and = 0, sai_or = 0, sai_xor = 0;
  for (int a = 0; a &lt;= 1; a++) {
    sai_not += n_not(a) != !a;
    for (int b = 0; b &lt;= 1; b++) {
      sai_and += n_and(a, b) != (a &amp; b);
      sai_or  += n_or(a, b)  != (a | b);
      sai_xor += n_xor(a, b) != (a ^ b);
    }
  }
  puts("== Bai 2 (loi giai): cong dung tu NAND ==");
  printf("NOT sai %d | AND sai %d | OR sai %d | XOR sai %d&#92;n", sai_not, sai_and, sai_or, sai_xor);

  nand_count = 0; n_not(1);            printf("so NAND trong NOT : %d&#92;n", nand_count);
  nand_count = 0; n_and(1, 1);         printf("so NAND trong AND : %d&#92;n", nand_count);
  nand_count = 0; n_or(1, 0);          printf("so NAND trong OR  : %d&#92;n", nand_count);
  nand_count = 0; n_xor(1, 0);         printf("so NAND trong XOR : %d&#92;n", nand_count);
  int s, c;
  nand_count = 0; full_adder(1, 1, 1, &amp;s, &amp;c);
  printf("so NAND trong bo cong day du: %d  (1+1+1 = sum %d, carry %d)&#92;n", nand_count, s, c);
  printf("moi NAND CMOS 2 dau vao = 4 transistor =&gt; bo cong day du = %d transistor, bo cong 4 bit = %d&#92;n",
         nand_count * 4, nand_count * 4 * 4);

  int sai_add = 0, sai_cout = 0, sai_sub = 0, sai_borrow = 0, tong = 0;
  for (int a = 0; a &lt; 16; a++)
    for (int b = 0; b &lt; 16; b++) {
      int sum, d;
      int co = add4(a, b, 0, &amp;sum);
      sai_add += sum != ((a + b) &amp; 15);
      sai_cout += co != ((a + b) &gt; 15);
      int nb = sub4(a, b, &amp;d);
      sai_sub += d != ((a - b) &amp; 15);
      sai_borrow += nb != (a &gt;= b);
      tong++;
    }
  printf("kiem het %d cap (a, b) tu 0..15: cong sai %d, nho sai %d, tru sai %d, muon sai %d&#92;n",
         tong, sai_add, sai_cout, sai_sub, sai_borrow);
  int sum, d;
  int co = add4(13, 7, 0, &amp;sum);
  printf("vi du 13 + 7 = %d, nho ra = %d (20 &gt; 15: tran 4 bit)&#92;n", sum, co);
  int nb = sub4(3, 5, &amp;d);
  printf("vi du 3 - 5 = %d (4 bit, bu hai), co 'khong muon' = %d&#92;n", d, nb);
  return 0;
}</code></pre>
<div class="out">== Bai 2 (loi giai): cong dung tu NAND ==
NOT sai 0 | AND sai 0 | OR sai 0 | XOR sai 0
so NAND trong NOT : 1
so NAND trong AND : 2
so NAND trong OR  : 3
so NAND trong XOR : 4
so NAND trong bo cong day du: 9  (1+1+1 = sum 1, carry 1)
moi NAND CMOS 2 dau vao = 4 transistor =&gt; bo cong day du = 36 transistor, bo cong 4 bit = 144
kiem het 256 cap (a, b) tu 0..15: cong sai 0, nho sai 0, tru sai 0, muon sai 0
vi du 13 + 7 = 4, nho ra = 1 (20 &gt; 15: tran 4 bit)
vi du 3 - 5 = 14 (4 bit, bu hai), co 'khong muon' = 0</div>
<p>Worth noting: NOT, AND, OR, XOR cost 1, 2, 3, 4 NAND gates respectively; a full adder built the "NAND-only" way costs 9 gates, i.e. 36 transistors with the convention of 4 transistors per NAND, and the 4-bit adder is 144. Those numbers belong to <em>this construction</em>; real chips use far more optimised designs. Subtraction reuses the adder as is: <code>3 − 5</code> gives <code>14</code> (that is −2 in 4-bit two's complement) and the "no borrow" flag equal to 0 tells you a is smaller than b — the same mechanism a real CPU uses to compare two numbers.</p>
<h4>Challenge 3 — <code>03b-thanh-ghi-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 03b-thanh-ghi-loi-giai.c — SOLUTION to exercise 3: correct bit macros, a "chaser" on PB0..PB5, writing a bit field</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint8_t DDRB = 0x00;
static uint8_t PORTB = 0x00;
#define PB0 0
#define PB4 4
#define PB5 5

#define SET_BIT(reg, n)  ((reg) |= (uint8_t)(1u &lt;&lt; (n)))
#define CLR_BIT(reg, n)  ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (n)))
#define TGL_BIT(reg, n)  ((reg) ^= (uint8_t)(1u &lt;&lt; (n)))
#define GET_BIT(reg, n)  (((reg) &gt;&gt; (n)) &amp; 1u)

<span class="tok-comment">// A sloppy macro for comparison: missing parentheses around (1u &lt;&lt; n)</span>
#define BIT_BAD(n) 1u &lt;&lt; n

static int fail = 0;
#define CHECK(cond, ten) do { int ok = (cond); printf("%-4s %s&#92;n", ok ? "OK" : "SAI", ten); if (!ok) fail++; } while (0)

static void print_bits(const char *name, uint8_t v) {
  char s[9];
  for (int i = 0; i &lt; 8; i++) s[i] = (v &amp; (1u &lt;&lt; (7 - i))) ? '1' : '0';
  s[8] = '&#92;0';
  printf("%-5s = 0b%s&#92;n", name, s);
}

<span class="tok-comment">// Write a bit FIELD: change only the bits inside mask, keep the rest</span>
static void write_field(volatile uint8_t *reg, uint8_t mask, uint8_t value) {
  *reg = (uint8_t)((*reg &amp; (uint8_t)~mask) | (value &amp; mask));
}

int main(void) {
  puts("== Bai 3 (loi giai): test macro bit ==");
  PORTB = 0x00; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x20, "SET_BIT bit 5 tu 0x00 -&gt; 0x20");
  PORTB = 0x11; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x31, "SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)");
  PORTB = 0xFF; CLR_BIT(PORTB, PB4);            CHECK(PORTB == 0xEF, "CLR_BIT bit 4 tu 0xFF -&gt; 0xEF");
  PORTB = 0x20; TGL_BIT(PORTB, PB5);            CHECK(PORTB == 0x00, "TGL_BIT bat -&gt; tat");
  TGL_BIT(PORTB, PB5);                          CHECK(PORTB == 0x20, "TGL_BIT tat -&gt; bat");
  PORTB = 0x21;                                 CHECK(GET_BIT(PORTB, PB5) == 1 &amp;&amp; GET_BIT(PORTB, PB4) == 0, "GET_BIT doc dung 1 va 0");
  printf("ket luan: %s (%d test sai)&#92;n", fail ? "DO" : "XANH", fail);

  puts("&#92;n== Den chay 6 LED tren PB0..PB5 (chan 8..13 cua UNO) ==");
  DDRB = 0x3F;                                   <span class="tok-comment">// the first 6 pins are outputs (like calling pinMode 6 times)</span>
  PORTB = 0x00;
  int pos = 0, dir = 1;
  for (int step = 0; step &lt; 10; step++) {
    PORTB = 0x00; SET_BIT(PORTB, pos);
    printf("buoc %2d: ", step); print_bits("PORTB", PORTB);
    if (pos == 5) dir = -1;
    if (pos == 0) dir = 1;
    pos += dir;
  }

  puts("&#92;n== Ghi mot truong bit: PB0..PB2 = 0b101, giu nguyen PB3..PB5 ==");
  PORTB = 0x38;                                  <span class="tok-comment">// PB3, PB4, PB5 are on</span>
  print_bits("truoc", PORTB);
  write_field(&amp;PORTB, 0x07, 0x05);
  print_bits("sau", PORTB);

  puts("&#92;n== Bay macro thieu ngoac ==");
  uint8_t tot = (uint8_t)~(1u &lt;&lt; 3);
  uint8_t xau = (uint8_t)(~BIT_BAD(3) &amp; 0xFFu);          <span class="tok-comment">// = (~1u) &lt;&lt; 3, NOT ~(1u &lt;&lt; 3)</span>
  print_bits("~(1u&lt;&lt;3)", tot);
  print_bits("~BIT_BAD(3)", xau);
  return 0;
}</code></pre>
<div class="out">== Bai 3 (loi giai): test macro bit ==
OK   SET_BIT bit 5 tu 0x00 -&gt; 0x20
OK   SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)
OK   CLR_BIT bit 4 tu 0xFF -&gt; 0xEF
OK   TGL_BIT bat -&gt; tat
OK   TGL_BIT tat -&gt; bat
OK   GET_BIT doc dung 1 va 0
ket luan: XANH (0 test sai)

== Den chay 6 LED tren PB0..PB5 (chan 8..13 cua UNO) ==
buoc  0: PORTB = 0b00000001
buoc  1: PORTB = 0b00000010
buoc  2: PORTB = 0b00000100
buoc  3: PORTB = 0b00001000
buoc  4: PORTB = 0b00010000
buoc  5: PORTB = 0b00100000
buoc  6: PORTB = 0b00010000
buoc  7: PORTB = 0b00001000
buoc  8: PORTB = 0b00000100
buoc  9: PORTB = 0b00000010

== Ghi mot truong bit: PB0..PB2 = 0b101, giu nguyen PB3..PB5 ==
truoc = 0b00111000
sau   = 0b00111101

== Bay macro thieu ngoac ==
~(1u&lt;&lt;3) = 0b11110111
~BIT_BAD(3) = 0b11110000</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a macro without parentheses clears three extra bits.</strong> <code>~BIT_BAD(3)</code> is copy-pasted into <code>~1u &lt;&lt; 3</code>, and the operator <code>~</code> binds tighter than <code>&lt;&lt;</code>, so it computes <code>(~1u) &lt;&lt; 3</code> = <code>0b11110000</code> instead of <code>0b11110111</code>. Used as a mask to clear a bit, it would <em>also clear PB0, PB1, PB2</em> — three pins nobody asked about. How to avoid it: wrap the whole macro body and every parameter in parentheses; or use a <code>static inline</code> function when possible (safe-coding standards such as MISRA C advise functions over function-like macros where the two are interchangeable).</p></div>
<h4>Challenge 4 — <code>04b-mach-led-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 04b-mach-led-loi-giai.c — SOLUTION to exercise 4: two LEDs in series, the not-enough-voltage case, and sensitivity to Vf</span>
#include &lt;stdio.h&gt;

static const double E12[] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};

<span class="tok-comment">(keep pick_e12 exactly as in the starter)</span>

<span class="tok-comment">// n identical LEDs in SERIES: total voltage drop = n * Vf</span>
static void tinh(const char *ten, double vcc, double vf, int n, double i_target_ma) {
  double du = vcc - n * vf;
  if (du &lt;= 0.2) {   <span class="tok-comment">// with under 0.2 V to spare the current is practically uncontrollable</span>
    printf("%-24s Vcc=%.1f, %d x Vf=%.1f  =&gt; du chi %.2f V: KHONG DU AP, doi nguon hoac mac song song&#92;n",
           ten, vcc, n, vf, du);
    return;
  }
  double r = du / (i_target_ma / 1000.0);
  double rs = pick_e12(r);
  double i_real_ma = du / rs * 1000.0;
  double p_mw = (i_real_ma / 1000.0) * (i_real_ma / 1000.0) * rs * 1000.0;
  printf("%-24s Vcc=%.1f Vf=%.1f x%d  R=%6.1f ohm -&gt; chon %4.0f ohm -&gt; dong %5.2f mA, R toa %5.1f mW&#92;n",
         ten, vcc, vf, n, r, rs, i_real_ma, p_mw);
}

int main(void) {
  puts("== Bai 4 (loi giai): chon dien tro E12 ==");
  tinh("LED do tren 5 V", 5.0, 2.0, 1, 15);
  tinh("LED do tren 3,3 V", 3.3, 2.0, 1, 15);
  tinh("2 LED do noi tiep 5 V", 5.0, 2.0, 2, 15);
  tinh("2 LED do noi tiep 3,3 V", 3.3, 2.0, 2, 15);
  puts("-- do nhay: LED xanh duong tren 3,3 V, Vf that lech so voi gia dinh 3,0 V --");
  for (double vf = 2.8; vf &lt; 3.25; vf += 0.1) {
    double i_ma = (3.3 - vf) / 22.0 * 1000.0;
    printf("Vf = %.1f V, R = 22 ohm -&gt; dong %5.2f mA&#92;n", vf, i_ma);
  }
  return 0;
}</code></pre>
<div class="out">== Bai 4 (loi giai): chon dien tro E12 ==
LED do tren 5 V          Vcc=5.0 Vf=2.0 x1  R= 200.0 ohm -&gt; chon  220 ohm -&gt; dong 13.64 mA, R toa  40.9 mW
LED do tren 3,3 V        Vcc=3.3 Vf=2.0 x1  R=  86.7 ohm -&gt; chon  100 ohm -&gt; dong 13.00 mA, R toa  16.9 mW
2 LED do noi tiep 5 V    Vcc=5.0 Vf=2.0 x2  R=  66.7 ohm -&gt; chon   68 ohm -&gt; dong 14.71 mA, R toa  14.7 mW
2 LED do noi tiep 3,3 V  Vcc=3.3, 2 x Vf=2.0  =&gt; du chi -0.70 V: KHONG DU AP, doi nguon hoac mac song song
-- do nhay: LED xanh duong tren 3,3 V, Vf that lech so voi gia dinh 3,0 V --
Vf = 2.8 V, R = 22 ohm -&gt; dong 22.73 mA
Vf = 2.9 V, R = 22 ohm -&gt; dong 18.18 mA
Vf = 3.0 V, R = 22 ohm -&gt; dong 13.64 mA
Vf = 3.1 V, R = 22 ohm -&gt; dong  9.09 mA
Vf = 3.2 V, R = 22 ohm -&gt; dong  4.55 mA</div>
<p>Two red LEDs in series at 5 V: 66.7 Ω calculated, so pick 68 Ω, current 14.71 mA, the resistor dissipates about 14.7 mW. At 3.3 V there is <em>not enough voltage</em>: two LEDs need 4.0 V and the supply gives only 3.3 V, so no resistor can save it — change the supply or wire them in parallel (one resistor per LED). On sensitivity: at 3.3 V a blue LED has only 0.3 V "to spare", so a 0.4 V drift in Vf (2.8 → 3.2 V) makes the current jump from 22.73 mA down to 4.55 mA — about five times apart. <strong>Design lesson:</strong> the closer the supply is to Vf, the more the current depends on LED-to-LED and temperature variation; leave generous headroom or use a dedicated current-source circuit (later chapters).</p>
<h3>🚀 Extra challenges (for those who want to go further)</h3>
<ul>
<li><strong>An 8-bit adder with a signed-overflow flag.</strong> Join two <code>add4</code> into <code>add8</code>; the overflow flag for two's-complement signed numbers equals <em>the carry into the top bit XOR the carry out of the top bit</em>. Check all 65,536 pairs (a, b).</li>
<li><strong>A fake register with an address.</strong> Create an array <code>uint8_t mem[256]</code> and define <code>#define PORTB (*(volatile uint8_t *)&amp;mem[0x25])</code> — the very address 0x25 from the ATmega328P datasheet — then rerun your macros. You have just written the way chip vendors declare registers.</li>
<li><strong>The optimal wafer.</strong> With D0 = 0.25, sweep the square die side from 2 to 25 mm (step 0.5) and print good dies per wafer. The curve shows why nobody makes a microcontroller as big as a hand.</li>
<li><strong>Add an ALARM state to the fish feeder:</strong> if the food door stays open longer than 5 seconds (a sensor reports a jam), switch to ALARM and leave only on a reset command; write two more tests.</li>
</ul>
<h3>🛠 Project milestone 0 — Your topic file</h3>
<p class="note-ct">This milestone applies Chapter 0 to <strong>the topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong> (section 11, the topic card). If you have not registered yet, do it right now: pick one of the ten suggested topics or invent your own. The table below says what this milestone means for each topic; a self-chosen topic follows the common requirements — if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h4>✅ Required</h4>
<ol>
<li>A <strong>topic card</strong> with all 8 lines (template in lesson 0.8) at the top of the <code>README.md</code> of a project folder (a separate git repo is recommended).</li>
<li><strong>Chip choice</strong> in <code>docs/chon-chip.md</code>: a table with at least <strong>3 criteria</strong> (for example: need Wi-Fi? need to react on time? need Linux/camera? how many input/output pins? runs on a simulator?) and a conclusion choosing Arduino UNO, ESP32, STM32 or Raspberry Pi (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">0.3</a>). Once chosen, say <em>why not</em> the two nearest candidates.</li>
<li>A <strong>block diagram</strong> in <code>docs/so-do-khoi.md</code>: sensor/button → chip → actuator (and the network part if any); write the planned component name in each block.</li>
<li>A <strong>pure rule function</strong> (<code>firmware/logic.c</code>) rewriting <em>one core rule</em> of your topic as a function that touches no hardware pin, with a <code>test_logic.c</code> holding <strong>at least 5 tests</strong>, green on your computer; paste the output into <code>docs/ket-qua-kiem-thu.txt</code>.</li>
<li><strong>Run it in a simulator:</strong> paste that very function into a Wokwi sketch and run it; keep a screenshot or <code>sketch.ino</code> in the repo (Wokwi runs a new project without logging in; saving/sharing a link needs an account — not required).</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Add a test for a failure situation (a sensor returns a nonsense value, a button is held for a long time) and harden the function.</li><li>Write <code>docs/ngan-sach.md</code>: list the input/output pins you need and compare with the pin count of the chip you chose.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>The pure rule function you write at Milestone 0</th><th>Chips to consider</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>Extend the lesson-0.8 <code>tl_step</code> with a night mode (blinking amber); test: a button press during red does not change the order</td><td>Arduino UNO</td></tr>
<tr><td>Mini elevator</td><td><code>lift_step</code>: states idle/going up/going down/door open for 3 floors; test: the door never opens while moving</td><td>Arduino UNO or STM32</td></tr>
<tr><td>Code + card door lock</td><td><code>lock_step</code>: count wrong attempts; test: the 3rd wrong try locks it for a while</td><td>ESP32 if you need to send logs; UNO if it stays local</td></tr>
<tr><td>Weather / air-quality station</td><td><code>make_payload</code>: pack temperature and humidity (integers, times 10) into one string to send; test: negative numbers, zero</td><td>ESP32</td></tr>
<tr><td>Smart home</td><td><code>should_be_on</code>: schedule on/off by minute of the day; test: a window that crosses midnight (22:00 → 06:00)</td><td>ESP32</td></tr>
<tr><td>Line-following car</td><td><code>line_error</code>: from 5 sensor bits to a line-offset error; test: line centred, left, right, line lost</td><td>Arduino UNO or STM32</td></tr>
<tr><td>Obstacle-avoiding car</td><td><code>avoid_step</code>: from the measured distance to a go-straight/turn decision; test: right at the threshold and a failed reading of 0</td><td>Arduino UNO</td></tr>
<tr><td>Self-balancing two-wheel robot <em>(hard — cut it small)</em></td><td>Only <code>clamp_output</code> (limit the motor command) + tests; PID waits for later chapters</td><td>STM32 or ESP32</td></tr>
<tr><td>Mini self-driving car with a camera <em>(hard — cut it small)</em></td><td><code>decode_cmd</code>: decode one command line from the on-board computer to the motor-control chip; test: a corrupted command stops the car</td><td>Raspberry Pi + an MCU for the motors</td></tr>
<tr><td>IoT fleet with OTA</td><td><code>version_newer</code>: compare "1.10.0" with "1.9.2" number by number, not as text; test: three cases</td><td>ESP32</td></tr>
<tr><td>Self-chosen</td><td>A rule with clear inputs, outputs and states</td><td>Per your own criteria table</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>⚠ Smart home and 220 V mains.</strong> 220 V mains electricity can kill. Milestone 0 needs only the logic function and a simulation; when later chapters reach switching loads, use only an isolated relay module or a low-voltage load (5–12 V), and <strong>never wire into a wall socket without a qualified person guiding you</strong>. Never connect a motor or a relay coil straight to a microcontroller pin.</p></div>
<h4>▶️ Minimal working example — sample topic “Automatic fish feeder”</h4>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. The program below was run for real; the output is pasted unchanged.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Topic card</div><div class="lz-nsub">Fish feeder: a manual button or a timer → a servo opens the food door for 3 seconds; locked for 10 seconds after each feeding; at most 3 portions per "day".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Choose the chip</div><div class="lz-nsub">No Wi-Fi needed, no Linux, few pins, ready-made on Wokwi → Arduino UNO; ESP32 is the fallback if remote control is wanted later; STM32 would be more than enough but is not needed yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Block diagram</div><div class="lz-nsub">Button (pin 2) + a 1-second tick → UNO chip (the <code>feeder_step</code> function) → servo (pin 9) opens/closes the door; the Serial port prints a log.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pure function + tests</div><div class="lz-nsub">The rules live in <code>feeder_step</code>; a 70-second scenario and 5 tests run on the laptop before any servo is touched.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Paste into Wokwi</div><div class="lz-nsub">The same function, plus reading the button and driving the servo; watch the servo turn 90° and back.</div></div></div>
</div>
<pre><code class="language-c"><span class="tok-comment">// 05-cho-ca-an.c — PROJECT MILESTONE 0, SAMPLE topic "Automatic fish feeder" (deliberately not one of the 10 suggested topics)</span>
<span class="tok-comment">// The rules live in ONE pure function feeder_step(): it never touches a hardware pin.</span>
<span class="tok-comment">// The same function gets pasted into the Wokwi sketch (servo = food door) — same code, different place to run.</span>
#include &lt;stdbool.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { IDLE, FEEDING, COOLDOWN } State;

#define FEED_SECS      3    <span class="tok-comment">// the food door stays open 3 seconds</span>
#define COOLDOWN_SECS 10    <span class="tok-comment">// after each feeding, lock for 10 seconds</span>
#define MAX_PORTIONS   3    <span class="tok-comment">// at most 3 portions per "day" (a simulated day here)</span>

typedef struct {
  State state;
  uint8_t secs;       <span class="tok-comment">// seconds spent in the current state</span>
  uint8_t portions;   <span class="tok-comment">// portions given today</span>
  bool door_open;     <span class="tok-comment">// output: the servo opens the door</span>
} Feeder;

<span class="tok-comment">// Called once per second. want_feed = manual button OR scheduled time reached</span>
static void feeder_step(Feeder *f, bool want_feed) {
  f-&gt;secs++;
  switch (f-&gt;state) {
    case IDLE:
      if (want_feed &amp;&amp; f-&gt;portions &lt; MAX_PORTIONS) {
        f-&gt;state = FEEDING; f-&gt;secs = 0; f-&gt;portions++; f-&gt;door_open = true;
      }
      break;
    case FEEDING:
      if (f-&gt;secs &gt;= FEED_SECS) { f-&gt;state = COOLDOWN; f-&gt;secs = 0; f-&gt;door_open = false; }
      break;
    case COOLDOWN:
      if (f-&gt;secs &gt;= COOLDOWN_SECS) { f-&gt;state = IDLE; f-&gt;secs = 0; }
      break;
  }
}

static const char *NAME[] = {"IDLE", "FEEDING", "COOLDOWN"};
static int fail = 0;
#define CHECK(cond, ten) do { int ok = (cond); printf("%-4s %s&#92;n", ok ? "OK" : "SAI", ten); if (!ok) fail++; } while (0)

int main(void) {
  Feeder f = {IDLE, 0, 0, false};
  <span class="tok-comment">// Scenario: at which seconds a feed request arrives</span>
  const int req[] = {2, 8, 20, 40, 60};
  puts("== Mốc dự án 0: máy cho cá ăn — kịch bản 70 giây (chỉ in khi trạng thái đổi) ==");
  State prev = f.state;
  bool door_seen_at_2 = false, ignored_in_cooldown = false, third_ok = false;
  for (int t = 1; t &lt;= 70; t++) {
    bool want = false;
    for (int k = 0; k &lt; 5; k++) if (req[k] == t) want = true;
    uint8_t before = f.portions;
    feeder_step(&amp;f, want);
    if (want &amp;&amp; f.state == COOLDOWN &amp;&amp; t == 8) ignored_in_cooldown = (f.portions == before);
    if (t == 3 &amp;&amp; f.door_open) door_seen_at_2 = true;
    if (t == 40 &amp;&amp; f.portions == 3) third_ok = true;
    if (want &amp;&amp; f.portions == before)
      printf("t=%2d  yeu cau BI TU CHOI (trang thai %s, phan %d/%d)&#92;n", t, NAME[f.state], f.portions, MAX_PORTIONS);
    if (f.state != prev) {
      printf("t=%2d  %-8s -&gt; %-8s  cua=%s  phan=%d/%d&#92;n", t, NAME[prev], NAME[f.state],
             f.door_open ? "MO" : "DONG", f.portions, MAX_PORTIONS);
      prev = f.state;
    }
  }
  puts("&#92;n== Kiểm thử ==");
  CHECK(door_seen_at_2, "yeu cau o giay 2 -&gt; cua MO, den giay 3 van dang mo");
  CHECK(ignored_in_cooldown, "yeu cau o giay 8 (dang COOLDOWN) bi bo qua");
  CHECK(third_ok, "den giay 40 da cho phan thu 3");
  CHECK(f.portions == 3, "het kich ban: dung 3 phan, yeu cau thu 5 (giay 60) bi tu choi vi het han muc");
  CHECK(f.state == IDLE &amp;&amp; !f.door_open, "ket thuc o IDLE, cua dong");
  printf("ket luan: %s&#92;n", fail ? "DO" : "XANH");
  return 0;
}</code></pre>
<div class="out">== Mốc dự án 0: máy cho cá ăn — kịch bản 70 giây (chỉ in khi trạng thái đổi) ==
t= 2  IDLE     -&gt; FEEDING   cua=MO  phan=1/3
t= 5  FEEDING  -&gt; COOLDOWN  cua=DONG  phan=1/3
t= 8  yeu cau BI TU CHOI (trang thai COOLDOWN, phan 1/3)
t=15  COOLDOWN -&gt; IDLE      cua=DONG  phan=1/3
t=20  IDLE     -&gt; FEEDING   cua=MO  phan=2/3
t=23  FEEDING  -&gt; COOLDOWN  cua=DONG  phan=2/3
t=33  COOLDOWN -&gt; IDLE      cua=DONG  phan=2/3
t=40  IDLE     -&gt; FEEDING   cua=MO  phan=3/3
t=43  FEEDING  -&gt; COOLDOWN  cua=DONG  phan=3/3
t=53  COOLDOWN -&gt; IDLE      cua=DONG  phan=3/3
t=60  yeu cau BI TU CHOI (trang thai IDLE, phan 3/3)

== Kiểm thử ==
OK   yeu cau o giay 2 -&gt; cua MO, den giay 3 van dang mo
OK   yeu cau o giay 8 (dang COOLDOWN) bi bo qua
OK   den giay 40 da cho phan thu 3
OK   het kich ban: dung 3 phan, yeu cau thu 5 (giay 60) bi tu choi vi het han muc
OK   ket thuc o IDLE, cua dong
ket luan: XANH</div>
<p>How to read it: at second 2 a request arrives → door OPEN; at second 5 it closes and enters the lock (COOLDOWN); at second 8 someone presses again but is refused because it is locked; ... second 40 is the 3rd portion; second 60 is refused because the <em>quota is used up</em>, even though the lock time has long ended. All five tests are GREEN. Note that <code>door_open</code> is an <em>output of the function</em>: the function only <em>says</em> whether the door should be open or closed, while turning the servo belongs to the sketch — this very separation lets you test it without any servo.</p>
<p>The suggested folder layout for your repo:</p>
<pre><code class="language-text">du-an-&lt;ten&gt;/
  README.md                 <span class="tok-comment">// the topic card (8 lines) + how to run</span>
  docs/
    chon-chip.md            <span class="tok-comment">// chip choice table + reasons (&gt;= 3 criteria)</span>
    so-do-khoi.md           <span class="tok-comment">// block diagram as text or an image</span>
    ket-qua-kiem-thu.txt    <span class="tok-comment">// paste the output of test_logic here</span>
  firmware/
    logic.c  logic.h        <span class="tok-comment">// pure functions: the topic rules, no hardware pins</span>
    test_logic.c            <span class="tok-comment">// &gt;= 5 tests, run on the laptop</span>
    sketch.ino              <span class="tok-comment">// the same functions, real pins on Wokwi</span>
  anh/                      <span class="tok-comment">// Wokwi screenshots</span></code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — the "rule" function secretly calls hardware.</strong> A single <code>digitalWrite</code> or <code>delay</code> inside <code>feeder_step</code> and you can no longer run it on a laptop, losing automated testing. The golden rule: a pure function only takes inputs (button, time) and returns/writes outputs into a variable (should the door be open or closed); the sketch is the only place that talks to pins. Also do not pick the biggest topic and abandon it: a small project that runs smoothly beats a big one stuck halfway.</p></div>
<h3>🔌 Try it in a simulator</h3>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — new Arduino UNO project</a>. Wokwi runs a new project right in the browser with no login (only saving and sharing a link needs an account — you do not have to). For the LED exercise (Challenge 4) you can also build it in <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> like the school lab, or watch the real current in <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>.</p>
<h4>Try A — the chaser of Challenge 3 (6 LEDs on PB0..PB5)</h4>
<table><thead><tr><th>Part</th><th>Pin ⇒ pin</th></tr></thead><tbody>
<tr><td>6 resistors of 220 Ω (R1..R6)</td><td>UNO pins 8, 9, 10, 11, 12, 13 ⇒ one end of R1..R6 respectively</td></tr>
<tr><td>6 LEDs (LED1..LED6)</td><td>the other end of each resistor ⇒ the long leg (anode) of the matching LED</td></tr>
<tr><td>Ground wire</td><td>the short leg (cathode) of all 6 LEDs ⇒ UNO GND</td></tr>
</tbody></table>
<pre><code class="language-cpp"><span class="tok-comment">// Chaser on PB0..PB5 (pins 8..13) through registers — same logic as 03b</span>
uint8_t pos = 0;
int8_t dir = 1;

void setup() {
  DDRB |= 0x3F;                          <span class="tok-comment">// first 6 pins are outputs (PB0..PB5)</span>
}

void loop() {
  PORTB = (PORTB &amp; 0xC0) | (1u &lt;&lt; pos);  <span class="tok-comment">// change only the low 6 bits, keep PB6, PB7</span>
  delay(120);
  if (pos == 5) dir = -1;
  if (pos == 0) dir = 1;
  pos += dir;
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is identical to the "chaser" demo in <code>03b-thanh-ghi-loi-giai.c</code>.) <strong>You will see:</strong> a dot of light running from LED1 to LED6 and back, forever. Try replacing the <code>PORTB &amp; 0xC0</code> part with <code>PORTB = (1u &lt;&lt; pos)</code> — on the UNO it still runs because the two top bits are not wired out, but the habit of "change only the bits you need" is what saves you when a register holds bits of other functions.</p>
<h4>Try B — the fish feeder</h4>
<table><thead><tr><th>Part</th><th>Pin ⇒ pin</th></tr></thead><tbody>
<tr><td>Servo</td><td>PWM ⇒ UNO pin 9 · V+ ⇒ 5V · GND ⇒ GND</td></tr>
<tr><td>Push button</td><td>one pin ⇒ UNO pin 2; the pin on the opposite side (the other side of the button) ⇒ GND (using the internal pull-up resistor: <code>INPUT_PULLUP</code>)</td></tr>
</tbody></table>
<pre><code class="language-cpp">#include &lt;Servo.h&gt;

typedef enum { IDLE, FEEDING, COOLDOWN } State;
#define FEED_SECS      3
#define COOLDOWN_SECS 10
#define MAX_PORTIONS   3

typedef struct { State state; uint8_t secs; uint8_t portions; bool door_open; } Feeder;

<span class="tok-comment">// Pure function: EXACTLY the one in 05-cho-ca-an.c — no digitalWrite or servo calls in here</span>
void feeder_step(Feeder *f, bool want_feed) {
  f-&gt;secs++;
  switch (f-&gt;state) {
    case IDLE:
      if (want_feed &amp;&amp; f-&gt;portions &lt; MAX_PORTIONS) {
        f-&gt;state = FEEDING; f-&gt;secs = 0; f-&gt;portions++; f-&gt;door_open = true;
      }
      break;
    case FEEDING:
      if (f-&gt;secs &gt;= FEED_SECS) { f-&gt;state = COOLDOWN; f-&gt;secs = 0; f-&gt;door_open = false; }
      break;
    case COOLDOWN:
      if (f-&gt;secs &gt;= COOLDOWN_SECS) { f-&gt;state = IDLE; f-&gt;secs = 0; }
      break;
  }
}

Feeder feeder = {IDLE, 0, 0, false};
Servo door;
bool wanted = false;            <span class="tok-comment">// flag "someone pressed during this second"</span>
uint32_t last_tick = 0;
const char *NAME[] = {"IDLE", "FEEDING", "COOLDOWN"};

void setup() {
  pinMode(2, INPUT_PULLUP);     <span class="tok-comment">// pressed = LOW (connected to GND)</span>
  door.attach(9);
  door.write(0);                <span class="tok-comment">// door closed</span>
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == LOW) wanted = true;
  if (millis() - last_tick &gt;= 1000) {        <span class="tok-comment">// one step per second, no delay</span>
    last_tick += 1000;
    feeder_step(&amp;feeder, wanted);
    wanted = false;
    door.write(feeder.door_open ? 90 : 0);   <span class="tok-comment">// 90 degrees = door open</span>
    Serial.print(NAME[feeder.state]);
    Serial.print(" portions=");
    Serial.println(feeder.portions);
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is identical to <code>feeder_step</code> in <code>05-cho-ca-an.c</code> above.) <strong>You will see:</strong> press the button → the servo arm turns to 90° for 3 seconds then returns to 0°; pressing again within the next 10 seconds does nothing; after three feedings, further presses do not turn it either (restart the simulation to try again). The Serial window prints lines like <code>IDLE portions=0</code>, <code>FEEDING portions=1</code>... every second. The sketch reads the button as a "pressed during this second" flag, so a bouncing button causes no trouble — but proper debouncing from IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">lesson 4.4</a>) is still needed when you count each individual press.</p>
<div class="callout warn"><p><strong>In real life:</strong> a servo draws a large current at start-up and can sag the supply so the UNO restarts by itself; give the servo its own supply (with a common GND to the board). The simulator does not show you this — one of the places where "simulation lies" in lesson 0.9. Never connect a motor or a relay straight to a microcontroller pin.</p></div>
<h4>🎯 Done when</h4>
<ul>
<li><code>test_logic</code> prints at least 5 <code>OK</code> lines and a GREEN conclusion line; the output is in <code>docs/ket-qua-kiem-thu.txt</code></li>
<li><code>docs/chon-chip.md</code> has a table of ≥ 3 criteria and the "why not" sentence for the other two candidates</li>
<li>The Wokwi sketch runs the same function; a screenshot or the <code>sketch.ino</code> file is in the repo</li>
</ul>
<h4>📤 Submit</h4>
<ul><li>repository link (and the commit or tag completing Milestone 0)</li><li>a screenshot of the <code>test_logic</code> output and a Wokwi screenshot</li></ul>
<p>Paste the repository link into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>
<h3>How it is done at a company</h3>
<ul>
<li><strong>Test the logic on a computer first, hardware second.</strong> Firmware teams split rules into pure functions (like <code>feeder_step</code>) so automated tests can run on a computer or a server at every code change; real boards are used only for what a simulator cannot see (noise, heat, power). Lesson 6.6 goes deep into this.</li>
<li><strong>Every change goes through review.</strong> Someone else reads the code (and the tests too) before it merges into the main branch. A macro missing parentheses like <code>BIT_BAD</code> is the kind of bug an alert reviewer catches in seconds.</li>
<li><strong>Read the datasheet before wiring.</strong> The first thing with any part is reading <em>Absolute Maximum Ratings</em> (exceed them and it breaks) and the <em>Electrical Characteristics</em>, as you just did with Vf and the maximum pin current.</li>
<li><strong>Chip choices are written down.</strong> The decision "which chip" goes into a design document with the criteria, the options rejected and the reasons; purchasing also checks whether the chip has a stable supply and whether an alternative exists — a lesson of the chip-shortage period.</li>
<li><strong>Coding standards.</strong> The automotive industry and other safety fields often apply the MISRA C rule set: use fixed-width types (<code>uint8_t</code>), limit function-like macros, forbid operations that easily cause undefined behaviour. The Chapter 6 lessons come back to this.</li>
</ul>
<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why is a big chip so much more expensive than its area ratio suggests?"</strong> — Answer: one wafer holds fewer big dies, and each big die is likelier to catch a random defect, so yield falls exponentially with area (the Poisson model, <code>exp(−A × D0)</code>); the number of <em>good</em> dies collapses quickly. Say clearly that this is a model — the real numbers belong to the factory.</li>
<li><strong>"Write macros to set and clear a bit; why does <code>PORTB |= (1 &lt;&lt; 5)</code> not touch other pins?"</strong> — Answer: set a bit with OR against a mask, clear it with AND against the inverted mask; the operation is read-modify-write so other bits keep their old values. Parenthesise the macro and use <code>uint8_t</code>/<code>1u</code>. (If an interrupt also modifies the same register midway, care is needed — Chapter 7.)</li>
<li><strong>"How do you test firmware before you have hardware?"</strong> — Answer: write the rule as a pure function that calls no pins and run automated tests on a computer; then run on a simulator such as Wokwi; only last go to a real board to check what simulation cannot see (noise, power, heat).</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>02-logic-khoi-dau.c</code>, compile and run: you must see <code>ket luan: DO - con viec phai lam</code>. Fill in the four gate functions using only <code>nand()</code>, run again until all four lines report <code>sai 0</code> and the conclusion line says <code>XANH</code>.</li>
<li>Copy <code>03-thanh-ghi-khoi-dau.c</code> and run it: you must see 5 <code>SAI</code> lines and 1 <code>OK</code> line (that OK is "green by luck" — explain to yourself why). Fill in the four macros until <code>ket luan: XANH (0 test sai)</code>.</li>
<li>Copy <code>04-mach-led-khoi-dau.c</code>. Change the line <code>tinh("LED do tren 5 V", 5.0, 2.0, 15);</code> to the same line with <code>20</code> at the end. Predict first, then run: what R is calculated, which value is chosen, and what real current in mA?</li>
<li>Copy <code>05-cho-ca-an.c</code>. Change <code>COOLDOWN_SECS</code> from 10 to 20, rerun, and find the line <code>t=20 yeu cau BI TU CHOI</code> plus at least one <code>SAI</code> line in the test part; explain why the old tests now go red, then change it back to 10.</li>
<li>On Wokwi UNO run Try A (the chaser) or Try B (the fish feeder) and write down what you see in one sentence.</li>
</ol>
<p><strong>Done when:</strong> (1) in steps 1 and 2 you take the output from red to green with exactly the conclusion lines named above; (2) step 3 prints the line <code>R= 150.0 ohm -&gt; chon 150 ohm -&gt; dong 20.00 mA</code> for the red LED at 5 V; (3) step 4 shows the request at second 20 being refused when the lock lasts 20 seconds; (4) you can submit your Project Milestone 0 repo following the "Done when" list above.</p></div>
<h3>🗂 Key terms</h3><div class="kv-grid"><div class="kv"><span class="k">Yield</span><span class="v">The fraction of defect-free dies on a wafer; computed here as exp(−A × D0), an example model.</span></div><div class="kv"><span class="k">Defect density D0</span><span class="v">The average number of defects per cm² of wafer; the lower, the cleaner the factory.</span></div><div class="kv"><span class="k">NAND — universal gate</span><span class="v">This one gate is enough to build every other gate and even an adder.</span></div><div class="kv"><span class="k">Two's complement</span><span class="v">A way to represent negative numbers: −b = flip the bits of b then add 1; so subtraction reuses the adder.</span></div><div class="kv"><span class="k">Bit mask</span><span class="v">A binary number used with |, &amp;, ^ to set, clear or flip exactly the bits you need.</span></div><div class="kv"><span class="k">Macro (text copy-paste)</span><span class="v">#define is replaced by text before compiling; wrap it in parentheses to keep the order of operations.</span></div><div class="kv"><span class="k">Pure function</span><span class="v">A function that only computes outputs from inputs and touches no hardware pin; testable on a computer.</span></div><div class="kv"><span class="k">E12 (standard resistor series)</span><span class="v">12 values per decade (10, 12, 15, …, 82) that shops sell; pick the one not smaller than the calculated value.</span></div></div>
<h3>📌 Summary</h3>
<ul>
<li>A big chip is expensive because fewer dies fit on a wafer and the yield falls exponentially with area; a small chip tolerates a "dirty" factory far better — in the example model, at D0 = 1.00 the 22 mm chip gives 0.9 good dies out of 113.</li>
<li>The NAND gate alone builds NOT, AND, OR, XOR, a full adder (9 NANDs) and a 4-bit adder/subtractor; subtraction reuses the adder through two's complement.</li>
<li>Bit handling: set with OR, clear with AND against the inverted mask, flip with XOR; macros need parentheses, and a green test proves little if you have never seen it go red.</li>
<li>LED resistor: R = (Vcc − Vf) / I, pick an E12 value not smaller; two LEDs in series need a large enough supply, and a supply close to Vf makes the current very sensitive to variation.</li>
<li>Write your topic's rules as a pure function, test it on a computer, then paste it into Wokwi — same code, different place to run.</li>
<li>You now have your Milestone 0 file; the next lesson is the Chapter 0 quiz (8 questions), then Chapter 1 — Electricity from zero.</li>
</ul>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the chaser or fish-feeder sketch and run it right in the browser, no login needed.</span></span></a><a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener"><span class="lc-ico">⚡</span><span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build supply + resistor + LED to watch the current flow and compare it with Challenge 4 calculations.</span></span></a><a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener"><span class="lc-ico">🧩</span><span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">The Arduino UNO simulator of the IOT102 lab: rebuild the LED circuit with the resistor you just chose.</span></span></a><a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">The primary document: the PORTB/DDRB/PINB register tables and the pin Absolute Maximum Ratings.</span></span></a><a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Pinout, electrical figures and current recommendations for the board you use in IOT102.</span></span></a><a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener"><span class="lc-ico">📗</span><span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Official docs: boards, built-in parts (servo, push button, LED) and how to run a project.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.4 · Lab + Mốc dự án 0</span>
<h2>Bốn thử thách tự tay làm khép lại chương 0 — và bước đầu tiên của dự án cuối khoá của bạn</h2>
<p class="lead">Bạn đã đi từ hạt cát tới đèn LED nhấp nháy bằng đọc và chạy thử. Bài này bắt bạn <strong>tự làm</strong>: tính số chip tốt trên một wafer, dựng bộ cộng chỉ từ cổng NAND, điều khiển "chân" bằng mặt nạ bit, tính điện trở cho LED — rồi dùng đúng những kỹ năng đó để mở hồ sơ dự án cuối khoá của bạn.</p>
<h3>🎯 Bối cảnh: bạn vừa nhận việc</h3>
<p>Hãy tưởng tượng thế này. Nhóm đồ án của bạn (hoặc đợt OJT sắp tới) chuẩn bị làm một thiết bị nhỏ. Trưởng nhóm không hỏi "bạn biết Arduino chưa?" mà hỏi bốn câu rất đời thường:</p>
<ol>
<li>"Một con chip cỡ này, một đĩa wafer cho ra được mấy con <em>tốt</em>? Nếu nhà máy kém sạch hơn thì sao?" — câu hỏi về <strong>giá</strong>.</li>
<li>"Phần logic nền của máy tính có đúng không, bạn tự dựng và tự kiểm được chưa?" — câu hỏi về <strong>niềm tin</strong>.</li>
<li>"Bật tắt chân bằng thanh ghi có đúng không, có làm hỏng chân khác không?" — câu hỏi về <strong>an toàn của mã</strong>.</li>
<li>"LED này cần điện trở bao nhiêu, cửa hàng chỉ bán giá trị chuẩn, chọn cái nào?" — câu hỏi về <strong>mạch thật</strong>.</li>
</ol>
<p>Rồi câu thứ năm, quan trọng nhất: <strong>"Đề tài của bạn dùng chip nào, và quy tắc hoạt động của nó là gì?"</strong> Ở IOT102 bạn đã nối LED với điện trở 220 Ω theo bảng của thầy và mượn KIT thư viện để làm đồ án; hôm nay bạn tự tính và tự kiểm. Đó chính là khác biệt giữa người làm theo hướng dẫn và người làm nghề.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử thách 1</span><span class="lz-t">Hồ sơ chip</span><span class="lz-d">Số die tốt trên wafer theo cỡ chip và mật độ lỗi. Ôn bài 0.1.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 2</span><span class="lz-t">Logic từ NAND</span><span class="lz-d">Mọi cổng, bộ cộng, bộ trừ 4 bit chỉ từ NAND. Ôn bài 0.2.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 3</span><span class="lz-t">Thanh ghi</span><span class="lz-d">Macro đặt/xoá/đảo bit, đèn chạy PB0–PB5. Ôn bài 0.3 và 0.8.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 4</span><span class="lz-t">Điện trở LED</span><span class="lz-d">Tính, chọn trị số chuẩn E12, kiểm dòng thật. Ôn bài 0.8 và 0.9.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc dự án 0</span><span class="lz-t">Hồ sơ đề tài</span><span class="lz-d">Chọn chip, vẽ sơ đồ khối, viết hàm quy tắc + kiểm thử, chạy trên Wokwi.</span></div>
</div>
<h3>🛠 Chuẩn bị và cách làm: test ĐỎ trước, rồi XANH</h3>
<p>Mọi thử thách chạy trên máy tính của bạn, không cần phần cứng. Bạn cần một cửa sổ dòng lệnh (terminal) và một trình biên dịch C (lệnh <code>cc</code>; trên Mac cài công cụ dòng lệnh của Xcode, trên Linux có sẵn gói <code>gcc</code>, trên Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-0-4-lab/</code>, lưu từng đoạn mã bên dưới thành tệp có đúng tên ghi ở dòng đầu mỗi đoạn.</p>
<p>Cách làm là cách mà dân firmware chuyên nghiệp hay dùng: <strong>viết bài kiểm tra trước, thấy nó ĐỎ (sai), sửa mã cho tới khi XANH (đúng)</strong>. Thử thách 2 và 3 cho bạn sẵn bộ kiểm tra và một thân hàm rỗng: chạy lần đầu sẽ thấy đỏ, nhiệm vụ của bạn là làm nó xanh. Vì sao làm vậy? Vì đỏ rồi mới xanh chứng minh bài kiểm tra <em>thật sự bắt được lỗi</em> — một bài kiểm tra chưa bao giờ đỏ thì bạn chưa biết nó có tác dụng không (xem Bẫy ở Thử thách 3).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy mã khởi đầu</span><span class="lz-d">Thấy ĐỎ — biết chính xác thiếu gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sửa một chỗ nhỏ</span><span class="lz-d">Một cổng, một macro, một dòng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy lại</span><span class="lz-d">Số dòng đỏ giảm dần.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">XANH</span><span class="lz-d">Đối chiếu lời giải sau khi tự làm xong.</span></div>
</div>
<p>Lệnh biên dịch dùng chung cho mọi tệp (thay <code>TEN</code> bằng tên tệp không có đuôi <code>.c</code>):</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-0-4-lab/TEN chay/emb-0-4-lab/TEN.c -lm
./chay/emb-0-4-lab/TEN &gt; chay/emb-0-4-lab/TEN.txt 2&gt;&amp;1
cat chay/emb-0-4-lab/TEN.txt</code></pre>
<h3>1️⃣ Thử thách 1 — Hồ sơ chip: một wafer cho ra bao nhiêu die tốt?</h3>
<p>↪ <em>Ôn từ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1</a>:</em> wafer là đĩa silic tròn 300 mm; <strong>die</strong> (mảnh vi mạch trần) là từng hình chữ nhật được cắt ra thành một con chip; lỗi trên wafer (hạt bụi, tinh thể lệch) rơi ngẫu nhiên. Hình dung <strong>mưa rơi lên một tấm bánh tráng</strong> rồi bạn cắt bánh thành các miếng vuông: mỗi giọt mưa là một lỗi, miếng nào dính giọt là hỏng. Miếng càng to càng dễ dính. Với mật độ lỗi trung bình <code>D0</code> (số lỗi trên mỗi cm²) và diện tích die <code>A</code> (cm²), mô hình Poisson nói: xác suất một die <em>không</em> có lỗi nào là <code>exp(−A × D0)</code>. Ở đây <code>exp</code> là hàm mũ <code>e</code> mũ; bạn không cần chứng minh, chỉ cần nhớ "A càng to, số mũ càng âm, xác suất sống càng nhỏ".</p>
<p>Chương trình khởi đầu dưới đây đếm die trên wafer bằng cách xếp lưới rồi loại các ô có góc rơi ra ngoài vòng tròn (đúng cách của bài 0.1), sau đó áp công thức. <strong>Mọi con số là ví dụ với giả định</strong> (mép loại 3 mm, rãnh cắt 0,1 mm, D0 cho trước) — nhà máy thật có mô hình và số liệu riêng, và họ không công bố cho bạn.</p>
<pre><code class="language-c"><span class="tok-comment">// 01-wafer-khoi-dau.c — MÃ KHỞI ĐẦU bài tập 1: số die trên wafer 300 mm và hiệu suất (mô hình Poisson)</span>
<span class="tok-comment">// Mọi số là VÍ DỤ với giả định: mép loại 3 mm, rãnh cắt 0,1 mm, mật độ lỗi D0 cho trước.</span>
#include &lt;math.h&gt;
#include &lt;stdio.h&gt;

#define WAFER_D_MM 300.0
#define EDGE_MM 3.0
#define SCRIBE_MM 0.1

<span class="tok-comment">// Đếm die nguyên vẹn: một ô lưới được tính nếu cả 4 góc nằm trong vòng tròn dùng được</span>
static int dies_per_wafer(double w, double h) {
  double r = WAFER_D_MM / 2 - EDGE_MM, px = w + SCRIBE_MM, py = h + SCRIBE_MM;
  int cols = (int)ceil(r / px), rows = (int)ceil(r / py), n = 0;
  for (int j = -rows; j &lt;= rows; j++)
    for (int i = -cols; i &lt;= cols; i++) {
      double x0 = i * px - w / 2, y0 = j * py - h / 2, x1 = x0 + w, y1 = y0 + h;
      if (x0 * x0 + y0 * y0 &lt;= r * r &amp;&amp; x1 * x1 + y0 * y0 &lt;= r * r &amp;&amp;
          x0 * x0 + y1 * y1 &lt;= r * r &amp;&amp; x1 * x1 + y1 * y1 &lt;= r * r) n++;
    }
  return n;
}

<span class="tok-comment">// Hiệu suất Poisson: xác suất một die KHÔNG có lỗi = exp(-diện tích * mật độ lỗi)</span>
static double yield_poisson(double w_mm, double h_mm, double d0_per_cm2) {
  double area_cm2 = (w_mm / 10.0) * (h_mm / 10.0);
  return exp(-area_cm2 * d0_per_cm2);
}

int main(void) {
  const double d0 = 0.25;  <span class="tok-comment">// lỗi / cm^2 (giả định)</span>
  puts("== Bai 1 (khoi dau): mot chip, mot D0 ==");
  const double w = 5.0, h = 5.0;
  int n = dies_per_wafer(w, h);
  double y = yield_poisson(w, h, d0);
  printf("die %.1f x %.1f mm, D0 = %.2f /cm2&#92;n", w, h, d0);
  printf("die nguyen ven tren wafer : %d&#92;n", n);
  printf("hieu suat (Poisson)       : %.1f %%&#92;n", y * 100.0);
  printf("die tot moi wafer         : %.1f&#92;n", n * y);
  return 0;
}</code></pre>
<div class="out">== Bai 1 (khoi dau): mot chip, mot D0 ==
die 5.0 x 5.0 mm, D0 = 0.25 /cm2
die nguyen ven tren wafer : 2493
hieu suat (Poisson)       : 93.9 %
die tot moi wafer         : 2342.0</div>
<p><strong>Việc của bạn:</strong> (a) chép, biên dịch (nhớ <code>-lm</code> vì có hàm toán <code>exp</code>) và chạy; (b) viết thêm chương trình <code>01b-wafer-loi-giai.c</code> in bảng <strong>số die tốt mỗi wafer</strong> cho ba cỡ die vuông 2,5 / 5,0 / 22,0 mm ở bốn mật độ lỗi 0,10 / 0,25 / 0,50 / 1,00 lỗi/cm²; (c) tìm D0 nhỏ nhất (bước 0,05) làm hiệu suất của die 22 × 22 mm xuống dưới 10 %; (d) viết <strong>một câu</strong> giải thích vì sao chip MCU nhỏ chịu được nhà máy "bẩn" hơn chip to.</p>
<p><strong>Nếu… thì sao?</strong> Giai đoạn thiếu chip 2020–2023 cho thấy chip là hàng hoá phụ thuộc cả chuỗi cung ứng: nhiều dây chuyền ô tô và thiết bị điện tử phải chậm lại vì thiếu một loại chip nhỏ cũng đủ làm cả chiếc xe chưa thể hoàn thiện. Hồ sơ chip bạn làm hôm nay là phiên bản thu nhỏ của cuộc trò chuyện mà bộ phận mua hàng của các hãng vẫn có với nhà máy.</p>
<h3>2️⃣ Thử thách 2 — Dựng logic chỉ từ cổng NAND</h3>
<p>↪ <em>Ôn từ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">0.2</a>:</em> cổng NAND (VÀ rồi ĐẢO) là <strong>cổng vạn năng</strong> — như một ổ khoá vạn năng làm được mọi chìa: chỉ cần một loại cổng là dựng được NOT, AND, OR, XOR, rồi bộ cộng, rồi cả CPU. Một cổng NAND hai đầu vào theo công nghệ CMOS dùng 4 transistor (2 PMOS + 2 NMOS). Thử thách này bắt bạn <strong>tự làm</strong> điều bài 0.2 chỉ cho xem: nếu chip bán cho bạn một thùng toàn NAND, bạn nối nên bộ cộng được không?</p>
<p>Ba mẩu cú pháp C xuất hiện trong mã, mỗi cái đủ hai dòng để hiểu:</p>
<ul>
<li><code>static int nand_count = 0;</code> — biến toàn cục để <em>đếm</em> số lần ta dùng cổng NAND (mỗi lần gọi <code>nand()</code> cộng 1). Nhờ nó mà ta đếm được chi phí transistor.</li>
<li><code>(a &gt;&gt; i) &amp; 1</code> — dịch phải <code>a</code> đi <code>i</code> bit rồi giữ bit cuối: <em>lấy bit số i của a</em>. Ví dụ <code>a = 0b0110</code>, <code>(a &gt;&gt; 2) &amp; 1</code> = 1.</li>
<li><code>void f(int *sum)</code> — tham số kiểu <strong>con trỏ</strong>: <code>sum</code> là <em>địa chỉ</em> của một biến ở nơi gọi, để hàm ghi kết quả ra ngoài bằng <code>*sum = 5;</code>. Gọi bằng <code>f(&amp;ket_qua)</code> — dấu <code>&amp;</code> là "lấy địa chỉ".</li>
</ul>
<p>Mã khởi đầu có bốn hàm cổng để trống (trả 0) và bộ kiểm tra thử hết các tổ hợp đầu vào:</p>
<pre><code class="language-c"><span class="tok-comment">// 02-logic-khoi-dau.c — MÃ KHỞI ĐẦU bài tập 2: chỉ được dùng nand() để dựng mọi cổng.</span>
<span class="tok-comment">// Các hàm n_not/n_and/n_or/n_xor đang để trống (trả 0): chạy sẽ thấy test ĐỎ.</span>
#include &lt;stdio.h&gt;

static int nand_count = 0;                         <span class="tok-comment">// đếm số lần "dùng cổng NAND"</span>
static int nand(int a, int b) { nand_count++; return !(a &amp;&amp; b); }

static int n_not(int a)        { (void)a; return 0; }          <span class="tok-comment">// TODO: chỉ dùng nand()</span>
static int n_and(int a, int b) { (void)a; (void)b; return 0; } <span class="tok-comment">// TODO</span>
static int n_or(int a, int b)  { (void)a; (void)b; return 0; } <span class="tok-comment">// TODO</span>
static int n_xor(int a, int b) { (void)a; (void)b; return 0; } <span class="tok-comment">// TODO</span>

int main(void) {
  (void)nand;                                      <span class="tok-comment">// nand() sẽ được bạn dùng trong n_not/n_and/...</span>
  int sai_not = 0, sai_and = 0, sai_or = 0, sai_xor = 0;
  for (int a = 0; a &lt;= 1; a++) {
    sai_not += n_not(a) != !a;
    for (int b = 0; b &lt;= 1; b++) {
      sai_and += n_and(a, b) != (a &amp; b);
      sai_or  += n_or(a, b)  != (a | b);
      sai_xor += n_xor(a, b) != (a ^ b);
    }
  }
  puts("== Bai 2 (khoi dau): kiem cac cong dung tu NAND ==");
  printf("NOT: sai %d / 2 truong hop&#92;n", sai_not);
  printf("AND: sai %d / 4 truong hop&#92;n", sai_and);
  printf("OR : sai %d / 4 truong hop&#92;n", sai_or);
  printf("XOR: sai %d / 4 truong hop&#92;n", sai_xor);
  printf("ket luan: %s&#92;n", (sai_not + sai_and + sai_or + sai_xor) ? "DO - con viec phai lam" : "XANH");
  return 0;
}</code></pre>
<div class="out">== Bai 2 (khoi dau): kiem cac cong dung tu NAND ==
NOT: sai 1 / 2 truong hop
AND: sai 1 / 4 truong hop
OR : sai 3 / 4 truong hop
XOR: sai 2 / 4 truong hop
ket luan: DO - con viec phai lam</div>
<p>Dòng <code>sai 1 / 2 truong hop</code> ở NOT là kết quả của việc hàm luôn trả 0 mà NOT đúng ở một nửa số ca: <em>một hàm sai vẫn có thể "đúng ngẫu nhiên" ở vài trường hợp</em> — nên phải kiểm hết các tổ hợp, không kiểm lẻ tẻ.</p>
<p><strong>Việc của bạn:</strong> (1) điền bốn hàm <code>n_not, n_and, n_or, n_xor</code> chỉ bằng lời gọi <code>nand()</code> cho tới khi cả bốn dòng báo <code>sai 0</code>; (2) viết <code>full_adder(a, b, cin, &amp;sum, &amp;cout)</code> — bộ cộng đầy đủ — dùng <strong>đúng 9 lần</strong> <code>nand()</code>; (3) viết <code>add4</code> ghép bốn bộ cộng đầy đủ nối dây nhớ; (4) viết <code>sub4</code> làm phép trừ <em>bằng chính bộ cộng</em> nhờ <strong>bù hai</strong>: <code>a − b = a + (~b) + 1</code> (~b là đảo từng bit của b, <code>+ 1</code> đưa vào chân nhớ vào); (5) kiểm hết 256 cặp (a, b) từ 0 đến 15 so với phép <code>+</code> và <code>-</code> của C.</p>
<p><strong>Vì sao đáng làm?</strong> Với số 4 bit, <code>13 + 7</code> ra <code>4</code> và bit nhớ ra bằng 1: kết quả "20" không nhét vừa 4 bit. Nếu mã bỏ rơi bit nhớ đó mà không ai kiểm, bạn có <em>tràn số</em> — cùng họ lỗi với vụ Ariane 5 năm 1996 (phần mềm dẫn đường đổi một số thực 64 bit sang số nguyên 16 bit mà giá trị không vừa; nguồn: báo cáo hội đồng điều tra Ariane 501). Trong chip, tràn số chỉ là một dây nhớ ra không ai nối đi đâu.</p>
<h3>3️⃣ Thử thách 3 — Điều khiển chân bằng mặt nạ bit trên thanh ghi</h3>
<p>↪ <em>Ôn từ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">0.3</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a>:</em> thanh ghi là <strong>bảng công tắc trên tường</strong> — mỗi bit là một công tắc, tám công tắc gom thành một byte. Trên Arduino UNO, <code>DDRB</code> quyết định chân nào là ngõ ra, <code>PORTB</code> quyết định mức ra; chân 13 chính là bit 5 của <code>PORTB</code> (gọi là <code>PB5</code>). Ở IOT102 bạn gọi <code>digitalWrite(13, HIGH)</code>; ở đây bạn tự viết phần ruột của nó. Địa chỉ thật trong datasheet ATmega328P: <code>PINB</code> ở 0x23, <code>DDRB</code> ở 0x24, <code>PORTB</code> ở 0x25 (bộ nhớ dữ liệu).</p>
<p><strong>🔬 Bên trong chip:</strong> mỗi bit của <code>PORTB</code> là một flip-flop (mạch nhớ một bit, bài 0.2) nối qua mạch đệm tới một chân. Khi bạn ghi <code>PORTB |= (1 &lt;&lt; 5)</code>, CPU <em>đọc</em> cả byte, <em>đổi</em> đúng bit 5, rồi <em>ghi</em> lại — chỉ một flip-flop đổi trạng thái, và điện áp ở chân 13 nhảy lên khoảng 5 V. Với thanh ghi ở vùng địa chỉ thấp, trình biên dịch AVR thường dịch cả thao tác đó thành một lệnh duy nhất (<code>sbi</code> để đặt bit, <code>cbi</code> để xoá bit; xem tài liệu tập lệnh AVR).</p>
<p>Cú pháp cần hiểu ở bài này, mỗi cái vài dòng:</p>
<ul>
<li><strong>Macro</strong> (<code>#define</code>) là <em>chép dán văn bản</em> trước khi biên dịch, không phải hàm. <code>#define SQ(x) ((x)*(x))</code> làm cho <code>SQ(2+1)</code> thành <code>((2+1)*(2+1))</code> = 9. Nếu thiếu ngoặc, <code>SQ(2+1)</code> thành <code>2+1*2+1</code> = 5 — sai. Vì thế macro luôn bọc ngoặc dày đặc.</li>
<li><code>uint8_t</code> là số nguyên không dấu đúng 8 bit (0–255), khớp với độ rộng thanh ghi AVR; <code>1u</code> là số 1 kiểu không dấu, để dịch bit không sinh số âm.</li>
<li><code>volatile uint8_t *reg</code> là con trỏ tới một byte mà phần cứng có thể tự đổi; <code>volatile</code> ("dễ bay hơi") dặn trình biên dịch <em>đừng bỏ qua hay gộp các lần đọc/ghi</em> vì mỗi lần có thể có tác dụng ra thế giới thật. Bài 6.1 sẽ đào sâu.</li>
</ul>
<p>Mã khởi đầu: bốn macro đang rỗng, sáu test đang chờ.</p>
<pre><code class="language-c"><span class="tok-comment">// 03-thanh-ghi-khoi-dau.c — MÃ KHỞI ĐẦU bài tập 3: bốn macro thao tác bit trên "thanh ghi giả"</span>
<span class="tok-comment">// Các macro đang là (void)0 / 0 — test sẽ ĐỎ cho tới khi bạn điền đúng.</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint8_t DDRB = 0x00;
static uint8_t PORTB = 0x00;
#define PB0 0
#define PB4 4
#define PB5 5

#define SET_BIT(reg, n)  ((void)0)   <span class="tok-comment">// TODO: đặt bit n của reg lên 1, giữ nguyên bit khác</span>
#define CLR_BIT(reg, n)  ((void)0)   <span class="tok-comment">// TODO: đưa bit n về 0</span>
#define TGL_BIT(reg, n)  ((void)0)   <span class="tok-comment">// TODO: đảo bit n</span>
#define GET_BIT(reg, n)  (0)         <span class="tok-comment">// TODO: đọc bit n, ra 0 hoặc 1</span>

static int fail = 0;
#define CHECK(cond, ten) do { int ok = (cond); printf("%-4s %s&#92;n", ok ? "OK" : "SAI", ten); if (!ok) fail++; } while (0)

int main(void) {
  puts("== Bai 3 (khoi dau): test macro bit ==");
  PORTB = 0x00; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x20, "SET_BIT bit 5 tu 0x00 -&gt; 0x20");
  PORTB = 0x11; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x31, "SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)");
  PORTB = 0xFF; CLR_BIT(PORTB, PB4);            CHECK(PORTB == 0xEF, "CLR_BIT bit 4 tu 0xFF -&gt; 0xEF");
  PORTB = 0x20; TGL_BIT(PORTB, PB5);            CHECK(PORTB == 0x00, "TGL_BIT bat -&gt; tat");
  TGL_BIT(PORTB, PB5);                          CHECK(PORTB == 0x20, "TGL_BIT tat -&gt; bat");
  PORTB = 0x21;                                 CHECK(GET_BIT(PORTB, PB5) == 1 &amp;&amp; GET_BIT(PORTB, PB4) == 0, "GET_BIT doc dung 1 va 0");
  (void)DDRB; (void)PB0;
  printf("ket luan: %s (%d test sai)&#92;n", fail ? "DO" : "XANH", fail);
  return 0;
}</code></pre>
<div class="out">== Bai 3 (khoi dau): test macro bit ==
SAI  SET_BIT bit 5 tu 0x00 -&gt; 0x20
SAI  SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)
SAI  CLR_BIT bit 4 tu 0xFF -&gt; 0xEF
SAI  TGL_BIT bat -&gt; tat
OK   TGL_BIT tat -&gt; bat
SAI  GET_BIT doc dung 1 va 0
ket luan: DO (5 test sai)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — một test xanh không chứng minh gì.</strong> Hãy nhìn dòng <code>OK TGL_BIT tat -&gt; bat</code>: mã còn <em>sai</em> mà test vẫn xanh, vì macro rỗng không làm gì và <code>PORTB</code> tình cờ đang ở đúng giá trị 0x20 mà test chờ. Bộ kiểm tra yếu sẽ cho bạn niềm tin giả. Cách tránh: (1) chạy test với mã sai trước để thấy đỏ (đó là lý do bài này đưa mã khởi đầu rỗng); (2) mỗi hành vi kiểm ở cả hai chiều (bật→tắt <em>và</em> tắt→bật) và kiểm cả bit lân cận không bị đổi.</p></div>
<p><strong>Việc của bạn:</strong> (1) điền bốn macro <code>SET_BIT, CLR_BIT, TGL_BIT, GET_BIT</code> cho tới khi 6/6 test <code>OK</code>; (2) viết "đèn chạy" cho 6 LED trên <code>PB0..PB5</code> (chân 8–13 của UNO): mỗi bước chỉ một bit sáng, chạy tới PB5 thì quay lại; (3) viết <code>write_field</code> để ghi trường 3 bit <code>PB0..PB2</code> mà <em>không đụng</em> <code>PB3..PB5</code>; (4) cố ý viết một macro thiếu ngoặc <code>#define BIT_BAD(n) 1u &lt;&lt; n</code> và in <code>~BIT_BAD(3)</code> để tự thấy nó sai ở đâu.</p>
<h3>4️⃣ Thử thách 4 — Tính điện trở cho LED, rồi chọn trị số cửa hàng có bán</h3>
<p>↪ <em>Ôn từ IOT102 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">bài 3.1</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">bài 3.3</a>, và bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-9-bat-dau-khi-khong-co">0.9</a>:</em> LED không tự giới hạn dòng. Điện áp rơi trên LED gần như cố định (gọi là <strong>Vf</strong>, forward voltage — điện áp thuận), nên phần điện áp còn lại phải rơi hết trên điện trở: <code>R = (Vcc − Vf) / I</code>. Hình dung <strong>vòi nước chảy qua một van</strong>: LED là cái thác nhỏ cố định độ cao; điện trở là van tiết lưu quyết định lưu lượng. (Bài 1.2 sẽ dạy Định luật Ohm đầy đủ; ở đây bạn chỉ cần công thức này.)</p>
<p>Điện trở ngoài cửa hàng không có mọi trị số; chúng thuộc các <strong>dãy chuẩn</strong>. Dãy <strong>E12</strong> có 12 giá trị mỗi bậc mười: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 (rồi ×10, ×100…). Quy tắc chọn: lấy trị số E12 <em>nhỏ nhất không nhỏ hơn</em> giá trị tính ra, để dòng thật <em>không vượt</em> mục tiêu. Bài 2.1 sẽ nói về vạch màu và sai số.</p>
<p><strong>Giả định của bài (ví dụ):</strong> LED đỏ Vf = 2,0 V; LED xanh dương Vf = 3,0 V; dòng mục tiêu 15 mA. Vf thật nằm trong datasheet từng LED và đổi theo dòng và nhiệt độ. Mã khởi đầu tính cho một LED đỏ ở nguồn 5 V (như UNO) và 3,3 V (như ESP32):</p>
<pre><code class="language-c"><span class="tok-comment">// 04-mach-led-khoi-dau.c — MÃ KHỞI ĐẦU bài tập 4: chọn điện trở chuẩn E12 cho LED</span>
<span class="tok-comment">// Giả định (ví dụ, không phải thông số linh kiện thật): LED đỏ Vf = 2,0 V; LED xanh dương Vf = 3,0 V;</span>
<span class="tok-comment">// dòng mục tiêu 15 mA. Vf thật có trong datasheet từng LED và thay đổi theo dòng.</span>
#include &lt;stdio.h&gt;

static const double E12[] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};

<span class="tok-comment">// R tính được -&gt; trị số E12 nhỏ nhất KHÔNG NHỎ HƠN nó (để dòng không vượt mục tiêu)</span>
static double pick_e12(double r) {
  double decade = 1;
  while (r &gt;= 100 * decade) decade *= 10;
  while (r &lt; 10 * decade &amp;&amp; decade &gt; 0.1) decade /= 10;
  for (int pass = 0; pass &lt; 2; pass++, decade *= 10)
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * decade &gt;= r - 1e-9) return E12[i] * decade;
  return -1;
}

static void tinh(const char *ten, double vcc, double vf, double i_target_ma) {
  double r = (vcc - vf) / (i_target_ma / 1000.0);
  double rs = pick_e12(r);
  double i_real_ma = (vcc - vf) / rs * 1000.0;
  printf("%-24s Vcc=%.1f Vf=%.1f  R=%6.1f ohm -&gt; chon %5.0f ohm -&gt; dong %5.2f mA&#92;n",
         ten, vcc, vf, r, rs, i_real_ma);
}

int main(void) {
  puts("== Bai 4 (khoi dau): dien tro cho 1 LED ==");
  tinh("LED do tren 5 V", 5.0, 2.0, 15);
  tinh("LED do tren 3,3 V", 3.3, 2.0, 15);
  return 0;
}</code></pre>
<div class="out">== Bai 4 (khoi dau): dien tro cho 1 LED ==
LED do tren 5 V          Vcc=5.0 Vf=2.0  R= 200.0 ohm -&gt; chon   220 ohm -&gt; dong 13.64 mA
LED do tren 3,3 V        Vcc=3.3 Vf=2.0  R=  86.7 ohm -&gt; chon   100 ohm -&gt; dong 13.00 mA</div>
<p>Đọc kết quả: ở 5 V, tính ra 200 Ω không có trong E12 nên chọn <strong>220 Ω</strong> (cái bạn đã dùng ở IOT102) cho dòng 13,64 mA — dưới 15 mA. Ở 3,3 V chỉ cần 100 Ω. Giới hạn chân: datasheet ATmega328P ghi mức tối đa tuyệt đối 40 mA mỗi chân, còn Arduino khuyên dùng không quá 20 mA; 13,64 mA nằm gọn bên trong.</p>
<p><strong>Nếu bỏ điện trở thì sao?</strong> Mô hình "Vf cố định" chỉ đúng khi có điện trở gánh phần điện áp dư. Không có nó, dòng chỉ còn bị giới hạn bởi điện trở nhỏ xíu bên trong LED và bên trong nguồn/chân chip — rất lớn so với 15 mA — nên LED hoặc chính chân vi điều khiển có thể hỏng. Và <strong>đừng nối thẳng một chân 5 V vào chân 3,3 V</strong>: nhiều board 3,3 V (như ESP32) không chịu được 5 V ở chân; luôn đọc datasheet của từng chip (bài 4.4 nói kỹ về mức logic).</p>
<p><strong>Việc của bạn:</strong> (1) chép và chạy; (2) viết <code>04b-mach-led-loi-giai.c</code> thêm hai ca: <strong>hai LED đỏ nối tiếp</strong> ở 5 V và ở 3,3 V (tổng Vf = 2 × 2,0 V; ca nào không đủ áp phải in cảnh báo thay vì ra một con số vô nghĩa); (3) tính thêm công suất toả nhiệt trên điện trở (<code>P = I² × R</code>); (4) thử độ nhạy: LED xanh dương ở 3,3 V với R = 22 Ω khi Vf thật lệch từ 2,8 tới 3,2 V — dòng đổi thế nào?</p>
<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, rồi bậc 3. Bậc 3 gần như lời giải — đọc xong là mất cơ hội tự nghĩ.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1 · Wafer</td><td>Bảng là hai vòng lặp lồng nhau: ngoài chạy theo cỡ die, trong chạy theo D0.</td><td>Số die tốt = số die nguyên vẹn × hiệu suất; hiệu suất đổi theo D0 nhưng số die nguyên vẹn thì không.</td><td>Tìm ngưỡng bằng vòng lặp <code>i</code> từ 1, D0 = i × 0,05; dừng ở lần đầu <code>yield_poisson(22,22,D0) &lt; 0.10</code>. Kiểm bằng công thức ln(10) chia diện tích (cm²).</td></tr>
<tr><td>2 · NAND</td><td>NOT là NAND với hai đầu vào nối chung. Còn AND?</td><td>AND = NAND rồi NOT. OR = NAND của hai đầu vào đã bị đảo. XOR cần một NAND "dùng chung" cho hai nhánh.</td><td>XOR(a,b): n1 = nand(a,b); đầu ra = nand(nand(a,n1), nand(b,n1)). Bộ cộng đầy đủ: lấy x = XOR(a,b) rồi cộng x với cin cũng theo mẫu đó; bit nhớ ra = nand(n1, nand(x,cin)).</td></tr>
<tr><td>3 · Thanh ghi</td><td>Đặt bit dùng OR (<code>|</code>), xoá bit dùng AND với số đã đảo, đảo bit dùng XOR (<code>^</code>).</td><td>Mặt nạ của bit n là <code>(1u &lt;&lt; n)</code>; xoá bit cần AND với <code>~</code> của mặt nạ.</td><td><code>SET: reg |= mặt_nạ</code>; <code>CLR: reg &amp;= ~mặt_nạ</code>; <code>TGL: reg ^= mặt_nạ</code>; <code>GET: (reg &gt;&gt; n) &amp; 1u</code>. Bọc ngoặc quanh từng tham số và ép về <code>uint8_t</code>.</td></tr>
<tr><td>4 · LED</td><td>Hai LED nối tiếp "ăn" 2 × Vf điện áp, không phải 1 × Vf.</td><td>Nếu Vcc − n × Vf không dương hoặc rất nhỏ thì không có R nào làm việc: in cảnh báo.</td><td>Công suất: <code>P = I × I × R</code> với I tính bằng ampe; đổi ra mW nhân 1000. Độ nhạy: <code>I = (3,3 − Vf) / 22</code>.</td></tr>
</tbody></table>
<h3>📊 Rubric chấm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; người chấm (hoặc bạn học cùng) dùng đúng bảng này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: bảng 3 cỡ × 4 mật độ lỗi khớp lời giải; ngưỡng D0 đúng; có một câu giải thích đúng bản chất (die to hứng nhiều lỗi hơn)</td><td>1,5</td></tr>
<tr><td>Thử thách 2: bốn cổng chỉ dùng NAND và bộ kiểm báo sai 0 (1,0); bộ cộng đầy đủ đúng 9 NAND và 256 cặp cộng đúng (0,5); trừ bằng bù hai đúng 256 cặp (0,5)</td><td>2,0</td></tr>
<tr><td>Thử thách 3: bốn macro qua 6/6 test (1,0); đèn chạy và <code>write_field</code> đúng, không đụng bit khác (0,5); giải thích đúng vì sao macro thiếu ngoặc sai (0,5)</td><td>2,0</td></tr>
<tr><td>Thử thách 4: bảng điện trở đúng cả ca một LED, hai LED, ca thiếu áp (1,0); nhận xét đúng về độ nhạy theo Vf (0,5)</td><td>1,5</td></tr>
<tr><td>🛠 Mốc dự án 0: thẻ đề tài đủ 8 dòng (0,5); chọn chip có ≥ 3 tiêu chí (0,5); sơ đồ khối (0,5); hàm thuần + ≥ 5 test xanh với output dán trong tài liệu (1,0); chạy trên Wokwi có ảnh chụp hoặc sketch (0,5)</td><td>3,0</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td></tr>
</tbody></table>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mọi output dưới đây chép từ lần chạy thật của đúng các tệp trong thư mục <code>chay/emb-0-4-lab/</code>. Lời giải của bạn có thể khác về cách viết miễn kết quả khớp.</p>
<h4>Thử thách 1 — <code>01b-wafer-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 01b-wafer-loi-giai.c — LỜI GIẢI bài tập 1: quét D0, tìm ngưỡng làm die lớn "chết"</span>
#include &lt;math.h&gt;
#include &lt;stdio.h&gt;

#define WAFER_D_MM 300.0
#define EDGE_MM 3.0
#define SCRIBE_MM 0.1

<span class="tok-comment">(giữ nguyên hai hàm dies_per_wafer và yield_poisson như mã khởi đầu)</span>

int main(void) {
  const double sizes[3] = {2.5, 5.0, 22.0};   <span class="tok-comment">// cạnh die vuông, mm</span>
  const double d0s[4] = {0.10, 0.25, 0.50, 1.00};
  puts("== Bai 1 (loi giai): die tot moi wafer theo D0 ==");
  printf("%-10s %-10s", "die (mm)", "nguyen ven");
  for (int k = 0; k &lt; 4; k++) printf(" D0=%.2f", d0s[k]);
  puts("   (cot D0 = so die tot)");
  for (int s = 0; s &lt; 3; s++) {
    int n = dies_per_wafer(sizes[s], sizes[s]);
    printf("%-10.1f %-10d", sizes[s], n);
    for (int k = 0; k &lt; 4; k++) printf(" %7.1f", n * yield_poisson(sizes[s], sizes[s], d0s[k]));
    puts("");
  }
  <span class="tok-comment">// Tìm D0 nhỏ nhất (bước 0,05) mà hiệu suất die 22 x 22 mm xuống dưới 10 %</span>
  int found = 0;
  for (int i = 1; i &lt;= 40 &amp;&amp; !found; i++) {
    double d0 = i * 0.05;
    double y = yield_poisson(22.0, 22.0, d0);
    if (y &lt; 0.10) {
      printf("die 22x22: hieu suat &lt; 10 %% lan dau o D0 = %.2f /cm2 (y = %.2f %%)&#92;n", d0, y * 100.0);
      found = 1;
    }
  }
  printf("kiem lai bang cong thuc: ln(10)/dien_tich = %.4f /cm2&#92;n", log(10.0) / (2.2 * 2.2));
  return 0;
}</code></pre>
<div class="out">== Bai 1 (loi giai): die tot moi wafer theo D0 ==
die (mm)   nguyen ven D0=0.10 D0=0.25 D0=0.50 D0=1.00   (cot D0 = so die tot)
2.5        9805        9743.9  9653.0  9503.3  9210.9
5.0        2493        2431.4  2342.0  2200.1  1941.6
22.0       113           69.6    33.7    10.0     0.9
die 22x22: hieu suat &lt; 10 % lan dau o D0 = 0.50 /cm2 (y = 8.89 %)
kiem lai bang cong thuc: ln(10)/dien_tich = 0.4757 /cm2</div>
<p>Cách đọc: số die nguyên vẹn không đổi theo D0 (cột thứ hai); chỉ hiệu suất đổi. Ở D0 = 1,00, chip MCU 2,5 mm còn 9210,9 die tốt trên 9805, còn chip 22 mm chỉ còn 0,9 trên 113 — gần như không ra nổi một con tốt. Ngưỡng cho die 22 × 22 mm tụt dưới 10 % là D0 = ln(10) / 4,84 ≈ 0,4757 lỗi/cm²; vì bước quét là 0,05 nên lần đầu thấy nó là ở 0,50. <strong>Một câu giải thích:</strong> lỗi rơi ngẫu nhiên trên cả tấm wafer, nên die có diện tích lớn hơn hứng nhiều lỗi hơn và xác suất "không dính lỗi nào" giảm theo hàm mũ của diện tích — còn chip nhỏ vừa ít bị dính vừa mất rất ít khi một con hỏng. Nhớ lại: đây là mô hình ví dụ, không phải số liệu của nhà máy nào.</p>
<h4>Thử thách 2 — <code>02b-logic-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 02b-logic-loi-giai.c — LỜI GIẢI bài tập 2: cổng từ NAND, bộ cộng đầy đủ 9 NAND, bộ cộng/trừ 4 bit</span>
#include &lt;stdio.h&gt;

static int nand_count = 0;
static int nand(int a, int b) { nand_count++; return !(a &amp;&amp; b); }

static int n_not(int a)        { return nand(a, a); }
static int n_and(int a, int b) { return n_not(nand(a, b)); }
static int n_or(int a, int b)  { return nand(n_not(a), n_not(b)); }
static int n_xor(int a, int b) {
  int n1 = nand(a, b);
  return nand(nand(a, n1), nand(b, n1));           <span class="tok-comment">// đúng 4 NAND</span>
}

<span class="tok-comment">// Bộ cộng đầy đủ dựng thẳng từ 9 NAND</span>
static void full_adder(int a, int b, int cin, int *sum, int *cout) {
  int n1 = nand(a, b), n2 = nand(a, n1), n3 = nand(b, n1);
  int x = nand(n2, n3);                            <span class="tok-comment">// x = a XOR b</span>
  int n5 = nand(x, cin), n6 = nand(x, n5), n7 = nand(cin, n5);
  *sum = nand(n6, n7);                             <span class="tok-comment">// x XOR cin</span>
  *cout = nand(n1, n5);                            <span class="tok-comment">// (a AND b) OR (x AND cin)</span>
}

<span class="tok-comment">// Cộng 4 bit: 4 bộ cộng đầy đủ nối dây nhớ; trả về bit nhớ ra</span>
static int add4(int a, int b, int cin, int *sum) {
  int carry = cin; *sum = 0;
  for (int i = 0; i &lt; 4; i++) {
    int s, c;
    full_adder((a &gt;&gt; i) &amp; 1, (b &gt;&gt; i) &amp; 1, carry, &amp;s, &amp;c);
    *sum |= s &lt;&lt; i; carry = c;
  }
  return carry;
}

<span class="tok-comment">// Trừ 4 bit: a - b = a + (~b) + 1 (bù hai) — dùng lại chính bộ cộng</span>
static int sub4(int a, int b, int *diff) {
  int nb = 0;
  for (int i = 0; i &lt; 4; i++) nb |= n_not((b &gt;&gt; i) &amp; 1) &lt;&lt; i;
  return add4(a, nb, 1, diff);                     <span class="tok-comment">// carry = 1 nghĩa là KHÔNG mượn (a &gt;= b)</span>
}

int main(void) {
  int sai_not = 0, sai_and = 0, sai_or = 0, sai_xor = 0;
  for (int a = 0; a &lt;= 1; a++) {
    sai_not += n_not(a) != !a;
    for (int b = 0; b &lt;= 1; b++) {
      sai_and += n_and(a, b) != (a &amp; b);
      sai_or  += n_or(a, b)  != (a | b);
      sai_xor += n_xor(a, b) != (a ^ b);
    }
  }
  puts("== Bai 2 (loi giai): cong dung tu NAND ==");
  printf("NOT sai %d | AND sai %d | OR sai %d | XOR sai %d&#92;n", sai_not, sai_and, sai_or, sai_xor);

  nand_count = 0; n_not(1);            printf("so NAND trong NOT : %d&#92;n", nand_count);
  nand_count = 0; n_and(1, 1);         printf("so NAND trong AND : %d&#92;n", nand_count);
  nand_count = 0; n_or(1, 0);          printf("so NAND trong OR  : %d&#92;n", nand_count);
  nand_count = 0; n_xor(1, 0);         printf("so NAND trong XOR : %d&#92;n", nand_count);
  int s, c;
  nand_count = 0; full_adder(1, 1, 1, &amp;s, &amp;c);
  printf("so NAND trong bo cong day du: %d  (1+1+1 = sum %d, carry %d)&#92;n", nand_count, s, c);
  printf("moi NAND CMOS 2 dau vao = 4 transistor =&gt; bo cong day du = %d transistor, bo cong 4 bit = %d&#92;n",
         nand_count * 4, nand_count * 4 * 4);

  int sai_add = 0, sai_cout = 0, sai_sub = 0, sai_borrow = 0, tong = 0;
  for (int a = 0; a &lt; 16; a++)
    for (int b = 0; b &lt; 16; b++) {
      int sum, d;
      int co = add4(a, b, 0, &amp;sum);
      sai_add += sum != ((a + b) &amp; 15);
      sai_cout += co != ((a + b) &gt; 15);
      int nb = sub4(a, b, &amp;d);
      sai_sub += d != ((a - b) &amp; 15);
      sai_borrow += nb != (a &gt;= b);
      tong++;
    }
  printf("kiem het %d cap (a, b) tu 0..15: cong sai %d, nho sai %d, tru sai %d, muon sai %d&#92;n",
         tong, sai_add, sai_cout, sai_sub, sai_borrow);
  int sum, d;
  int co = add4(13, 7, 0, &amp;sum);
  printf("vi du 13 + 7 = %d, nho ra = %d (20 &gt; 15: tran 4 bit)&#92;n", sum, co);
  int nb = sub4(3, 5, &amp;d);
  printf("vi du 3 - 5 = %d (4 bit, bu hai), co 'khong muon' = %d&#92;n", d, nb);
  return 0;
}</code></pre>
<div class="out">== Bai 2 (loi giai): cong dung tu NAND ==
NOT sai 0 | AND sai 0 | OR sai 0 | XOR sai 0
so NAND trong NOT : 1
so NAND trong AND : 2
so NAND trong OR  : 3
so NAND trong XOR : 4
so NAND trong bo cong day du: 9  (1+1+1 = sum 1, carry 1)
moi NAND CMOS 2 dau vao = 4 transistor =&gt; bo cong day du = 36 transistor, bo cong 4 bit = 144
kiem het 256 cap (a, b) tu 0..15: cong sai 0, nho sai 0, tru sai 0, muon sai 0
vi du 13 + 7 = 4, nho ra = 1 (20 &gt; 15: tran 4 bit)
vi du 3 - 5 = 14 (4 bit, bu hai), co 'khong muon' = 0</div>
<p>Đáng chú ý: NOT, AND, OR, XOR tốn lần lượt 1, 2, 3, 4 cổng NAND; bộ cộng đầy đủ dựng kiểu "chỉ NAND" tốn 9 cổng, tức 36 transistor với quy ước 4 transistor/NAND, và bộ cộng 4 bit là 144. Đây là con số của <em>cách dựng này</em>; chip thật dùng thiết kế tối ưu hơn nhiều. Phép trừ dùng lại nguyên bộ cộng: <code>3 − 5</code> ra <code>14</code> (tức −2 trong cách biểu diễn bù hai 4 bit) và cờ "không mượn" bằng 0 báo cho bạn biết a nhỏ hơn b — cùng cơ chế mà CPU thật dùng để so sánh hai số.</p>
<h4>Thử thách 3 — <code>03b-thanh-ghi-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 03b-thanh-ghi-loi-giai.c — LỜI GIẢI bài tập 3: macro bit đúng, "đèn chạy" PB0..PB5, ghi một trường bit</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint8_t DDRB = 0x00;
static uint8_t PORTB = 0x00;
#define PB0 0
#define PB4 4
#define PB5 5

#define SET_BIT(reg, n)  ((reg) |= (uint8_t)(1u &lt;&lt; (n)))
#define CLR_BIT(reg, n)  ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (n)))
#define TGL_BIT(reg, n)  ((reg) ^= (uint8_t)(1u &lt;&lt; (n)))
#define GET_BIT(reg, n)  (((reg) &gt;&gt; (n)) &amp; 1u)

<span class="tok-comment">// Macro viết ẩu để so sánh: thiếu ngoặc quanh (1u &lt;&lt; n)</span>
#define BIT_BAD(n) 1u &lt;&lt; n

static int fail = 0;
#define CHECK(cond, ten) do { int ok = (cond); printf("%-4s %s&#92;n", ok ? "OK" : "SAI", ten); if (!ok) fail++; } while (0)

static void print_bits(const char *name, uint8_t v) {
  char s[9];
  for (int i = 0; i &lt; 8; i++) s[i] = (v &amp; (1u &lt;&lt; (7 - i))) ? '1' : '0';
  s[8] = '&#92;0';
  printf("%-5s = 0b%s&#92;n", name, s);
}

<span class="tok-comment">// Ghi một TRƯỜNG bit: chỉ đổi các bit trong mask, giữ nguyên phần còn lại</span>
static void write_field(volatile uint8_t *reg, uint8_t mask, uint8_t value) {
  *reg = (uint8_t)((*reg &amp; (uint8_t)~mask) | (value &amp; mask));
}

int main(void) {
  puts("== Bai 3 (loi giai): test macro bit ==");
  PORTB = 0x00; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x20, "SET_BIT bit 5 tu 0x00 -&gt; 0x20");
  PORTB = 0x11; SET_BIT(PORTB, PB5);            CHECK(PORTB == 0x31, "SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)");
  PORTB = 0xFF; CLR_BIT(PORTB, PB4);            CHECK(PORTB == 0xEF, "CLR_BIT bit 4 tu 0xFF -&gt; 0xEF");
  PORTB = 0x20; TGL_BIT(PORTB, PB5);            CHECK(PORTB == 0x00, "TGL_BIT bat -&gt; tat");
  TGL_BIT(PORTB, PB5);                          CHECK(PORTB == 0x20, "TGL_BIT tat -&gt; bat");
  PORTB = 0x21;                                 CHECK(GET_BIT(PORTB, PB5) == 1 &amp;&amp; GET_BIT(PORTB, PB4) == 0, "GET_BIT doc dung 1 va 0");
  printf("ket luan: %s (%d test sai)&#92;n", fail ? "DO" : "XANH", fail);

  puts("&#92;n== Den chay 6 LED tren PB0..PB5 (chan 8..13 cua UNO) ==");
  DDRB = 0x3F;                                   <span class="tok-comment">// 6 chân đầu là ngõ ra (như pinMode 6 lần)</span>
  PORTB = 0x00;
  int pos = 0, dir = 1;
  for (int step = 0; step &lt; 10; step++) {
    PORTB = 0x00; SET_BIT(PORTB, pos);
    printf("buoc %2d: ", step); print_bits("PORTB", PORTB);
    if (pos == 5) dir = -1;
    if (pos == 0) dir = 1;
    pos += dir;
  }

  puts("&#92;n== Ghi mot truong bit: PB0..PB2 = 0b101, giu nguyen PB3..PB5 ==");
  PORTB = 0x38;                                  <span class="tok-comment">// PB3, PB4, PB5 đang bật</span>
  print_bits("truoc", PORTB);
  write_field(&amp;PORTB, 0x07, 0x05);
  print_bits("sau", PORTB);

  puts("&#92;n== Bay macro thieu ngoac ==");
  uint8_t tot = (uint8_t)~(1u &lt;&lt; 3);
  uint8_t xau = (uint8_t)(~BIT_BAD(3) &amp; 0xFFu);          <span class="tok-comment">// = (~1u) &lt;&lt; 3, KHÔNG phải ~(1u &lt;&lt; 3)</span>
  print_bits("~(1u&lt;&lt;3)", tot);
  print_bits("~BIT_BAD(3)", xau);
  return 0;
}</code></pre>
<div class="out">== Bai 3 (loi giai): test macro bit ==
OK   SET_BIT bit 5 tu 0x00 -&gt; 0x20
OK   SET_BIT giu nguyen bit khac (0x11 -&gt; 0x31)
OK   CLR_BIT bit 4 tu 0xFF -&gt; 0xEF
OK   TGL_BIT bat -&gt; tat
OK   TGL_BIT tat -&gt; bat
OK   GET_BIT doc dung 1 va 0
ket luan: XANH (0 test sai)

== Den chay 6 LED tren PB0..PB5 (chan 8..13 cua UNO) ==
buoc  0: PORTB = 0b00000001
buoc  1: PORTB = 0b00000010
buoc  2: PORTB = 0b00000100
buoc  3: PORTB = 0b00001000
buoc  4: PORTB = 0b00010000
buoc  5: PORTB = 0b00100000
buoc  6: PORTB = 0b00010000
buoc  7: PORTB = 0b00001000
buoc  8: PORTB = 0b00000100
buoc  9: PORTB = 0b00000010

== Ghi mot truong bit: PB0..PB2 = 0b101, giu nguyen PB3..PB5 ==
truoc = 0b00111000
sau   = 0b00111101

== Bay macro thieu ngoac ==
~(1u&lt;&lt;3) = 0b11110111
~BIT_BAD(3) = 0b11110000</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — macro thiếu ngoặc xoá nhầm ba bit.</strong> <code>~BIT_BAD(3)</code> được chép dán thành <code>~1u &lt;&lt; 3</code>, và toán tử <code>~</code> ưu tiên cao hơn <code>&lt;&lt;</code>, nên nó tính <code>(~1u) &lt;&lt; 3</code> = <code>0b11110000</code> thay vì <code>0b11110111</code>. Dùng kết quả đó làm mặt nạ xoá bit sẽ <em>xoá luôn PB0, PB1, PB2</em> — ba chân không ai nhờ. Cách tránh: bọc ngoặc quanh toàn bộ thân macro và từng tham số; hoặc dùng hàm <code>static inline</code> khi có thể (các chuẩn viết mã an toàn như MISRA C khuyên dùng hàm thay cho macro dạng hàm nếu hai bên thay thế được cho nhau).</p></div>
<h4>Thử thách 4 — <code>04b-mach-led-loi-giai.c</code></h4>
<pre><code class="language-c"><span class="tok-comment">// 04b-mach-led-loi-giai.c — LỜI GIẢI bài tập 4: thêm hai LED nối tiếp, ca thiếu áp, và độ nhạy theo Vf</span>
#include &lt;stdio.h&gt;

static const double E12[] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};

<span class="tok-comment">(giữ nguyên hàm pick_e12 như mã khởi đầu)</span>

<span class="tok-comment">// n LED giống nhau nối TIẾP: tổng điện áp rơi = n * Vf</span>
static void tinh(const char *ten, double vcc, double vf, int n, double i_target_ma) {
  double du = vcc - n * vf;
  if (du &lt;= 0.2) {   <span class="tok-comment">// còn dư dưới 0,2 V thì gần như không điều khiển được dòng</span>
    printf("%-24s Vcc=%.1f, %d x Vf=%.1f  =&gt; du chi %.2f V: KHONG DU AP, doi nguon hoac mac song song&#92;n",
           ten, vcc, n, vf, du);
    return;
  }
  double r = du / (i_target_ma / 1000.0);
  double rs = pick_e12(r);
  double i_real_ma = du / rs * 1000.0;
  double p_mw = (i_real_ma / 1000.0) * (i_real_ma / 1000.0) * rs * 1000.0;
  printf("%-24s Vcc=%.1f Vf=%.1f x%d  R=%6.1f ohm -&gt; chon %4.0f ohm -&gt; dong %5.2f mA, R toa %5.1f mW&#92;n",
         ten, vcc, vf, n, r, rs, i_real_ma, p_mw);
}

int main(void) {
  puts("== Bai 4 (loi giai): chon dien tro E12 ==");
  tinh("LED do tren 5 V", 5.0, 2.0, 1, 15);
  tinh("LED do tren 3,3 V", 3.3, 2.0, 1, 15);
  tinh("2 LED do noi tiep 5 V", 5.0, 2.0, 2, 15);
  tinh("2 LED do noi tiep 3,3 V", 3.3, 2.0, 2, 15);
  puts("-- do nhay: LED xanh duong tren 3,3 V, Vf that lech so voi gia dinh 3,0 V --");
  for (double vf = 2.8; vf &lt; 3.25; vf += 0.1) {
    double i_ma = (3.3 - vf) / 22.0 * 1000.0;
    printf("Vf = %.1f V, R = 22 ohm -&gt; dong %5.2f mA&#92;n", vf, i_ma);
  }
  return 0;
}</code></pre>
<div class="out">== Bai 4 (loi giai): chon dien tro E12 ==
LED do tren 5 V          Vcc=5.0 Vf=2.0 x1  R= 200.0 ohm -&gt; chon  220 ohm -&gt; dong 13.64 mA, R toa  40.9 mW
LED do tren 3,3 V        Vcc=3.3 Vf=2.0 x1  R=  86.7 ohm -&gt; chon  100 ohm -&gt; dong 13.00 mA, R toa  16.9 mW
2 LED do noi tiep 5 V    Vcc=5.0 Vf=2.0 x2  R=  66.7 ohm -&gt; chon   68 ohm -&gt; dong 14.71 mA, R toa  14.7 mW
2 LED do noi tiep 3,3 V  Vcc=3.3, 2 x Vf=2.0  =&gt; du chi -0.70 V: KHONG DU AP, doi nguon hoac mac song song
-- do nhay: LED xanh duong tren 3,3 V, Vf that lech so voi gia dinh 3,0 V --
Vf = 2.8 V, R = 22 ohm -&gt; dong 22.73 mA
Vf = 2.9 V, R = 22 ohm -&gt; dong 18.18 mA
Vf = 3.0 V, R = 22 ohm -&gt; dong 13.64 mA
Vf = 3.1 V, R = 22 ohm -&gt; dong  9.09 mA
Vf = 3.2 V, R = 22 ohm -&gt; dong  4.55 mA</div>
<p>Hai LED đỏ nối tiếp ở 5 V: tính ra 66,7 Ω nên chọn 68 Ω, dòng 14,71 mA, điện trở toả khoảng 14,7 mW. Ở 3,3 V <em>không đủ áp</em>: hai LED cần 4,0 V mà nguồn chỉ có 3,3 V, không điện trở nào cứu được — phải đổi nguồn hoặc mắc song song (mỗi LED một điện trở riêng). Về độ nhạy: ở 3,3 V, LED xanh dương chỉ còn "dư" 0,3 V, nên Vf lệch 0,4 V (2,8 → 3,2 V) làm dòng nhảy từ 22,73 mA xuống 4,55 mA — chênh nhau khoảng năm lần. <strong>Bài học thiết kế:</strong> nguồn càng sát Vf, dòng càng nhạy với sai lệch giữa các con LED và theo nhiệt độ; nên chừa điện áp dư rộng hoặc dùng mạch cấp dòng riêng (các chương sau).</p>
<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ul>
<li><strong>Bộ cộng 8 bit có cờ tràn có dấu.</strong> Ghép hai <code>add4</code> thành <code>add8</code>; cờ tràn khi coi số là có dấu bù hai bằng <em>bit nhớ đi vào bit cao nhất XOR bit nhớ đi ra khỏi bit cao nhất</em>. Kiểm hết 65.536 cặp (a, b).</li>
<li><strong>Thanh ghi giả có địa chỉ.</strong> Tạo mảng <code>uint8_t mem[256]</code> và định nghĩa <code>#define PORTB (*(volatile uint8_t *)&amp;mem[0x25])</code> — đúng địa chỉ 0x25 của datasheet ATmega328P — rồi chạy lại macro của bạn. Bạn vừa viết cách hãng chip khai báo thanh ghi.</li>
<li><strong>Wafer tối ưu.</strong> Với D0 = 0,25, quét cạnh die vuông từ 2 tới 25 mm (bước 0,5) và in số die tốt mỗi wafer. Đường cong cho bạn thấy vì sao không ai làm chip vi điều khiển to bằng bàn tay.</li>
<li><strong>Thêm trạng thái ALARM vào máy cho cá ăn:</strong> nếu cửa thức ăn mở quá 5 giây (cảm biến báo kẹt), chuyển ALARM và chỉ thoát bằng một lệnh reset; viết thêm hai test.</li>
</ul>
<h3>🛠 Mốc dự án 0 — Hồ sơ đề tài của bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 0 vào <strong>đề tài bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong> (mục 11, thẻ đề tài). Nếu bạn chưa đăng ký, hãy làm ngay bây giờ: chọn một trong mười đề tài gợi ý hoặc tự đặt. Bảng dưới cho biết mốc này nghĩa là gì với từng đề tài; đề tài tự chọn làm theo các yêu cầu chung — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Thẻ đề tài</strong> đủ 8 dòng (mẫu ở bài 0.8) nằm đầu <code>README.md</code> của một thư mục dự án (đề nghị đặt git repo riêng).</li>
<li><strong>Chọn chip</strong> trong <code>docs/chon-chip.md</code>: một bảng ít nhất <strong>3 tiêu chí</strong> (ví dụ: có cần Wi-Fi không? có cần phản ứng đúng hạn không? có cần chạy Linux/camera không? cần bao nhiêu chân vào/ra? chạy được trên mô phỏng không?) và kết luận chọn Arduino UNO, ESP32, STM32 hay Raspberry Pi (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-3-ban-do-chip">0.3</a>). Chọn xong phải nói <em>vì sao không chọn</em> hai ứng viên còn lại gần nhất.</li>
<li><strong>Sơ đồ khối</strong> trong <code>docs/so-do-khoi.md</code>: cảm biến/nút → chip → cơ cấu chấp hành (và phần mạng nếu có); mỗi khối ghi tên linh kiện dự kiến.</li>
<li><strong>Hàm quy tắc thuần</strong> (<code>firmware/logic.c</code>) viết lại <em>một quy tắc cốt lõi</em> của đề tài thành hàm không đụng chân phần cứng, kèm <code>test_logic.c</code> có <strong>ít nhất 5 test</strong>, chạy xanh trên máy tính; output dán vào <code>docs/ket-qua-kiem-thu.txt</code>.</li>
<li><strong>Chạy trên mô phỏng:</strong> dán đúng hàm đó vào một sketch Wokwi, chạy được; lưu ảnh chụp màn hình hoặc <code>sketch.ino</code> vào repo (Wokwi chạy dự án mới không cần đăng nhập; lưu/chia sẻ liên kết thì cần tài khoản — không bắt buộc).</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Thêm một test cho tình huống lỗi (cảm biến trả giá trị vô lý, nút bấm giữ lâu) và sửa hàm cho chịu được.</li><li>Viết <code>docs/ngan-sach.md</code>: liệt kê chân vào/ra cần dùng và so với số chân của chip bạn chọn.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Hàm quy tắc thuần bạn viết ở Mốc 0</th><th>Chip gợi ý để cân nhắc</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Mở rộng <code>tl_step</code> của bài 0.8 thêm chế độ đêm (nháy vàng); test: nút bấm giữa lúc đỏ không đổi thứ tự</td><td>Arduino UNO</td></tr>
<tr><td>Thang máy mini</td><td><code>lift_step</code>: trạng thái đứng/đi lên/đi xuống/mở cửa cho 3 tầng; test: không mở cửa khi đang chạy</td><td>Arduino UNO hoặc STM32</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td><code>lock_step</code>: đếm lần nhập sai; test: sai lần thứ 3 thì khoá một khoảng thời gian</td><td>ESP32 nếu cần gửi nhật ký; UNO nếu chỉ ở chỗ</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td><code>make_payload</code>: gom nhiệt độ, độ ẩm (số nguyên, nhân 10) thành một chuỗi gửi đi; test: số âm, số 0</td><td>ESP32</td></tr>
<tr><td>Nhà thông minh</td><td><code>should_be_on</code>: hẹn giờ bật tắt theo phút trong ngày; test: khoảng giờ vắt qua nửa đêm (22:00 → 06:00)</td><td>ESP32</td></tr>
<tr><td>Xe dò line</td><td><code>line_error</code>: từ 5 bit cảm biến ra sai số lệch vạch; test: vạch ở giữa, lệch trái, lệch phải, mất vạch</td><td>Arduino UNO hoặc STM32</td></tr>
<tr><td>Xe tránh vật cản</td><td><code>avoid_step</code>: từ khoảng cách đọc được ra quyết định đi thẳng/rẽ; test: ngay sát ngưỡng và đọc lỗi bằng 0</td><td>Arduino UNO</td></tr>
<tr><td>Robot hai bánh tự cân bằng <em>(khó — cắt nhỏ)</em></td><td>Chỉ hàm <code>clamp_output</code> (giới hạn lệnh động cơ) + test; PID để chương sau</td><td>STM32 hoặc ESP32</td></tr>
<tr><td>Ô tô tự lái mini có camera <em>(khó — cắt nhỏ)</em></td><td><code>decode_cmd</code>: giải mã một dòng lệnh từ máy tính trên xe xuống chip điều khiển động cơ; test: lệnh hỏng thì dừng xe</td><td>Raspberry Pi + một MCU lo động cơ</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td><code>version_newer</code>: so sánh "1.10.0" với "1.9.2" theo từng số, không theo chữ; test: đúng ba trường hợp</td><td>ESP32</td></tr>
<tr><td>Tự chọn</td><td>Một quy tắc có đầu vào, đầu ra và trạng thái rõ ràng</td><td>Theo bảng tiêu chí của bạn</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>⚠ Nhà thông minh và điện 220 V.</strong> Điện lưới 220 V có thể gây chết người. Mốc 0 chỉ cần hàm logic và mô phỏng; khi chương sau tới phần đóng cắt tải, chỉ dùng module relay cách ly hoặc tải điện áp thấp (5–12 V) và <strong>không tự đấu dây vào ổ cắm khi chưa có người có chuyên môn hướng dẫn</strong>. Không bao giờ nối thẳng động cơ hay cuộn relay vào chân vi điều khiển.</p></div>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Máy cho cá ăn tự động”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý: nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Chương trình dưới đây đã chạy THẬT; output dán nguyên văn.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thẻ đề tài</div><div class="lz-nsub">Máy cho cá ăn: nút bấm tay hoặc hẹn giờ → servo mở cửa thức ăn 3 giây; khoá 10 giây sau mỗi lần; tối đa 3 phần mỗi "ngày".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chọn chip</div><div class="lz-nsub">Không cần Wi-Fi, không cần Linux, ít chân, mô phỏng sẵn trên Wokwi → Arduino UNO; ESP32 là phương án dự phòng nếu sau này muốn điều khiển từ xa; STM32 thừa sức nhưng chưa cần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sơ đồ khối</div><div class="lz-nsub">Nút bấm (chân 2) + đồng hồ nhịp 1 giây → chip UNO (hàm <code>feeder_step</code>) → servo (chân 9) mở/đóng cửa; cổng Serial in nhật ký.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hàm thuần + kiểm thử</div><div class="lz-nsub">Quy tắc nằm trong <code>feeder_step</code>; kịch bản 70 giây và 5 test chạy trên laptop trước khi đụng tới servo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dán vào Wokwi</div><div class="lz-nsub">Cùng hàm, thêm đọc nút và điều khiển servo; xem servo quay 90° rồi về.</div></div></div>
</div>
<pre><code class="language-c"><span class="tok-comment">// 05-cho-ca-an.c — MỐC DỰ ÁN 0, đề tài MẪU "Máy cho cá ăn tự động" (cố ý không nằm trong 10 đề tài gợi ý)</span>
<span class="tok-comment">// Quy tắc nằm trong MỘT hàm thuần feeder_step(): không đụng chân phần cứng.</span>
<span class="tok-comment">// Cùng hàm này sẽ được dán vào sketch Wokwi (servo = cửa thức ăn) — cùng mã, khác chỗ chạy.</span>
#include &lt;stdbool.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { IDLE, FEEDING, COOLDOWN } State;

#define FEED_SECS      3    <span class="tok-comment">// cửa thức ăn mở 3 giây</span>
#define COOLDOWN_SECS 10    <span class="tok-comment">// sau mỗi lần cho ăn, khoá 10 giây</span>
#define MAX_PORTIONS   3    <span class="tok-comment">// tối đa 3 phần mỗi "ngày" (đây là ngày giả lập)</span>

typedef struct {
  State state;
  uint8_t secs;       <span class="tok-comment">// số giây đã ở trong trạng thái hiện tại</span>
  uint8_t portions;   <span class="tok-comment">// số phần đã cho hôm nay</span>
  bool door_open;     <span class="tok-comment">// ngõ ra: servo mở cửa</span>
} Feeder;

<span class="tok-comment">// Gọi mỗi giây một lần. want_feed = nút bấm tay HOẶC đến giờ hẹn</span>
static void feeder_step(Feeder *f, bool want_feed) {
  f-&gt;secs++;
  switch (f-&gt;state) {
    case IDLE:
      if (want_feed &amp;&amp; f-&gt;portions &lt; MAX_PORTIONS) {
        f-&gt;state = FEEDING; f-&gt;secs = 0; f-&gt;portions++; f-&gt;door_open = true;
      }
      break;
    case FEEDING:
      if (f-&gt;secs &gt;= FEED_SECS) { f-&gt;state = COOLDOWN; f-&gt;secs = 0; f-&gt;door_open = false; }
      break;
    case COOLDOWN:
      if (f-&gt;secs &gt;= COOLDOWN_SECS) { f-&gt;state = IDLE; f-&gt;secs = 0; }
      break;
  }
}

static const char *NAME[] = {"IDLE", "FEEDING", "COOLDOWN"};
static int fail = 0;
#define CHECK(cond, ten) do { int ok = (cond); printf("%-4s %s&#92;n", ok ? "OK" : "SAI", ten); if (!ok) fail++; } while (0)

int main(void) {
  Feeder f = {IDLE, 0, 0, false};
  <span class="tok-comment">// Kịch bản: giây nào có yêu cầu cho ăn</span>
  const int req[] = {2, 8, 20, 40, 60};
  puts("== Mốc dự án 0: máy cho cá ăn — kịch bản 70 giây (chỉ in khi trạng thái đổi) ==");
  State prev = f.state;
  bool door_seen_at_2 = false, ignored_in_cooldown = false, third_ok = false;
  for (int t = 1; t &lt;= 70; t++) {
    bool want = false;
    for (int k = 0; k &lt; 5; k++) if (req[k] == t) want = true;
    uint8_t before = f.portions;
    feeder_step(&amp;f, want);
    if (want &amp;&amp; f.state == COOLDOWN &amp;&amp; t == 8) ignored_in_cooldown = (f.portions == before);
    if (t == 3 &amp;&amp; f.door_open) door_seen_at_2 = true;
    if (t == 40 &amp;&amp; f.portions == 3) third_ok = true;
    if (want &amp;&amp; f.portions == before)
      printf("t=%2d  yeu cau BI TU CHOI (trang thai %s, phan %d/%d)&#92;n", t, NAME[f.state], f.portions, MAX_PORTIONS);
    if (f.state != prev) {
      printf("t=%2d  %-8s -&gt; %-8s  cua=%s  phan=%d/%d&#92;n", t, NAME[prev], NAME[f.state],
             f.door_open ? "MO" : "DONG", f.portions, MAX_PORTIONS);
      prev = f.state;
    }
  }
  puts("&#92;n== Kiểm thử ==");
  CHECK(door_seen_at_2, "yeu cau o giay 2 -&gt; cua MO, den giay 3 van dang mo");
  CHECK(ignored_in_cooldown, "yeu cau o giay 8 (dang COOLDOWN) bi bo qua");
  CHECK(third_ok, "den giay 40 da cho phan thu 3");
  CHECK(f.portions == 3, "het kich ban: dung 3 phan, yeu cau thu 5 (giay 60) bi tu choi vi het han muc");
  CHECK(f.state == IDLE &amp;&amp; !f.door_open, "ket thuc o IDLE, cua dong");
  printf("ket luan: %s&#92;n", fail ? "DO" : "XANH");
  return 0;
}</code></pre>
<div class="out">== Mốc dự án 0: máy cho cá ăn — kịch bản 70 giây (chỉ in khi trạng thái đổi) ==
t= 2  IDLE     -&gt; FEEDING   cua=MO  phan=1/3
t= 5  FEEDING  -&gt; COOLDOWN  cua=DONG  phan=1/3
t= 8  yeu cau BI TU CHOI (trang thai COOLDOWN, phan 1/3)
t=15  COOLDOWN -&gt; IDLE      cua=DONG  phan=1/3
t=20  IDLE     -&gt; FEEDING   cua=MO  phan=2/3
t=23  FEEDING  -&gt; COOLDOWN  cua=DONG  phan=2/3
t=33  COOLDOWN -&gt; IDLE      cua=DONG  phan=2/3
t=40  IDLE     -&gt; FEEDING   cua=MO  phan=3/3
t=43  FEEDING  -&gt; COOLDOWN  cua=DONG  phan=3/3
t=53  COOLDOWN -&gt; IDLE      cua=DONG  phan=3/3
t=60  yeu cau BI TU CHOI (trang thai IDLE, phan 3/3)

== Kiểm thử ==
OK   yeu cau o giay 2 -&gt; cua MO, den giay 3 van dang mo
OK   yeu cau o giay 8 (dang COOLDOWN) bi bo qua
OK   den giay 40 da cho phan thu 3
OK   het kich ban: dung 3 phan, yeu cau thu 5 (giay 60) bi tu choi vi het han muc
OK   ket thuc o IDLE, cua dong
ket luan: XANH</div>
<p>Cách đọc: giây 2 có yêu cầu → cửa MỞ; giây 5 đóng và vào khoá (COOLDOWN); giây 8 có người bấm nữa nhưng bị từ chối vì đang khoá; ... giây 40 là phần thứ 3; giây 60 bị từ chối vì <em>hết hạn mức</em>, dù đã hết thời gian khoá. Cả năm test XANH. Lưu ý trạng thái <code>door_open</code> là <em>ngõ ra của hàm</em>: hàm chỉ <em>nói</em> cửa nên mở hay đóng, còn việc quay servo là của sketch — chính cách tách này khiến bạn kiểm thử được mà không cần cái servo nào.</p>
<p>Cấu trúc thư mục đề nghị cho repo của bạn:</p>
<pre><code class="language-text">du-an-&lt;ten&gt;/
  README.md                 <span class="tok-comment">// thẻ đề tài (8 dòng) + cách chạy</span>
  docs/
    chon-chip.md            <span class="tok-comment">// bảng chọn chip + lý do (&gt;= 3 tiêu chí)</span>
    so-do-khoi.md           <span class="tok-comment">// sơ đồ khối bằng chữ hoặc ảnh</span>
    ket-qua-kiem-thu.txt    <span class="tok-comment">// dán output của test_logic</span>
  firmware/
    logic.c  logic.h        <span class="tok-comment">// hàm thuần: quy tắc của đề tài, không đụng chân phần cứng</span>
    test_logic.c            <span class="tok-comment">// &gt;= 5 test, chạy trên laptop</span>
    sketch.ino              <span class="tok-comment">// cùng hàm, dùng chân thật trên Wokwi</span>
  anh/                      <span class="tok-comment">// ảnh chụp màn hình Wokwi</span></code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hàm "quy tắc" lén gọi phần cứng.</strong> Chỉ cần một dòng <code>digitalWrite</code> hay <code>delay</code> nằm trong <code>feeder_step</code> là bạn không còn chạy nổi nó trên laptop, và mất luôn khả năng kiểm thử tự động. Quy tắc vàng: hàm thuần chỉ nhận đầu vào (nút bấm, thời gian) và trả/ghi đầu ra vào một biến (cửa nên mở hay đóng); sketch mới là nơi duy nhất nói chuyện với chân. Cũng đừng chọn đề tài to nhất rồi bỏ dở: dự án nhỏ chạy mượt đáng hơn dự án lớn treo giữa chừng.</p></div>
<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — dự án Arduino UNO mới</a>. Wokwi chạy dự án mới ngay trên trình duyệt, không cần đăng nhập (chỉ lưu và chia sẻ liên kết mới cần tài khoản — bạn không phải làm điều đó). Với bài tính LED (Thử thách 4) bạn cũng có thể dựng bằng <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> như lab trường, hoặc nhìn dòng điện thật bằng <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>.</p>
<h4>Thử A — đèn chạy của Thử thách 3 (6 LED trên PB0..PB5)</h4>
<table><thead><tr><th>Linh kiện</th><th>Chân ⇒ chân</th></tr></thead><tbody>
<tr><td>6 điện trở 220 Ω (R1..R6)</td><td>UNO chân 8, 9, 10, 11, 12, 13 ⇒ một đầu của R1..R6 tương ứng</td></tr>
<tr><td>6 LED (LED1..LED6)</td><td>đầu còn lại của mỗi điện trở ⇒ chân dài (anode) của LED tương ứng</td></tr>
<tr><td>Dây mass</td><td>chân ngắn (cathode) của cả 6 LED ⇒ GND của UNO</td></tr>
</tbody></table>
<pre><code class="language-cpp"><span class="tok-comment">// Đèn chạy trên PB0..PB5 (chân 8..13) bằng thanh ghi — cùng logic với 03b</span>
uint8_t pos = 0;
int8_t dir = 1;

void setup() {
  DDRB |= 0x3F;                          <span class="tok-comment">// 6 chân đầu là ngõ ra (PB0..PB5)</span>
}

void loop() {
  PORTB = (PORTB &amp; 0xC0) | (1u &lt;&lt; pos);  <span class="tok-comment">// chỉ đổi 6 bit thấp, giữ PB6, PB7</span>
  delay(120);
  if (pos == 5) dir = -1;
  if (pos == 0) dir = 1;
  pos += dir;
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt demo "đèn chạy" trong <code>03b-thanh-ghi-loi-giai.c</code>.) <strong>Bạn sẽ thấy:</strong> một đốm sáng chạy từ LED1 tới LED6 rồi quay ngược lại, lặp mãi. Thử bỏ phần <code>PORTB &amp; 0xC0</code> thành <code>PORTB = (1u &lt;&lt; pos)</code> — trên UNO vẫn chạy vì hai bit cao không nối ra ngoài, nhưng thói quen "chỉ đổi bit mình cần" là thứ cứu bạn khi trên thanh ghi có những bit của chức năng khác.</p>
<h4>Thử B — máy cho cá ăn</h4>
<table><thead><tr><th>Linh kiện</th><th>Chân ⇒ chân</th></tr></thead><tbody>
<tr><td>Servo</td><td>PWM ⇒ UNO chân 9 · V+ ⇒ 5V · GND ⇒ GND</td></tr>
<tr><td>Nút bấm</td><td>một chân ⇒ UNO chân 2; chân ở phía đối diện (bên kia của nút) ⇒ GND (dùng điện trở kéo lên bên trong: <code>INPUT_PULLUP</code>)</td></tr>
</tbody></table>
<pre><code class="language-cpp">#include &lt;Servo.h&gt;

typedef enum { IDLE, FEEDING, COOLDOWN } State;
#define FEED_SECS      3
#define COOLDOWN_SECS 10
#define MAX_PORTIONS   3

typedef struct { State state; uint8_t secs; uint8_t portions; bool door_open; } Feeder;

<span class="tok-comment">// Hàm thuần: Y HỆT hàm trong 05-cho-ca-an.c — không gọi digitalWrite hay servo ở đây</span>
void feeder_step(Feeder *f, bool want_feed) {
  f-&gt;secs++;
  switch (f-&gt;state) {
    case IDLE:
      if (want_feed &amp;&amp; f-&gt;portions &lt; MAX_PORTIONS) {
        f-&gt;state = FEEDING; f-&gt;secs = 0; f-&gt;portions++; f-&gt;door_open = true;
      }
      break;
    case FEEDING:
      if (f-&gt;secs &gt;= FEED_SECS) { f-&gt;state = COOLDOWN; f-&gt;secs = 0; f-&gt;door_open = false; }
      break;
    case COOLDOWN:
      if (f-&gt;secs &gt;= COOLDOWN_SECS) { f-&gt;state = IDLE; f-&gt;secs = 0; }
      break;
  }
}

Feeder feeder = {IDLE, 0, 0, false};
Servo door;
bool wanted = false;            <span class="tok-comment">// cờ "có người bấm nút trong giây này"</span>
uint32_t last_tick = 0;
const char *NAME[] = {"IDLE", "FEEDING", "COOLDOWN"};

void setup() {
  pinMode(2, INPUT_PULLUP);     <span class="tok-comment">// bấm nút = LOW (nối xuống GND)</span>
  door.attach(9);
  door.write(0);                <span class="tok-comment">// cửa đóng</span>
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == LOW) wanted = true;
  if (millis() - last_tick &gt;= 1000) {        <span class="tok-comment">// mỗi giây một bước, không dùng delay</span>
    last_tick += 1000;
    feeder_step(&amp;feeder, wanted);
    wanted = false;
    door.write(feeder.door_open ? 90 : 0);   <span class="tok-comment">// 90 độ = mở cửa</span>
    Serial.print(NAME[feeder.state]);
    Serial.print(" portions=");
    Serial.println(feeder.portions);
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt <code>feeder_step</code> trong <code>05-cho-ca-an.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> bấm nút → tay servo quay sang 90° trong 3 giây rồi về 0°; bấm tiếp trong 10 giây sau đó thì không có gì xảy ra; sau ba lần cho ăn, bấm nữa cũng không quay (muốn thử lại thì khởi động lại mô phỏng). Cửa sổ Serial in dòng <code>IDLE portions=0</code>, <code>FEEDING portions=1</code>... mỗi giây. Cả sketch lấy nút bằng cờ "có bấm trong giây này", nên nút dội cũng không gây vấn đề — nhưng bài debounce đúng nghĩa ở IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">bài 4.4</a>) vẫn cần khi bạn đếm từng lần bấm.</p>
<div class="callout warn"><p><strong>Ngoài đời thật:</strong> servo kéo dòng lớn lúc khởi động và có thể làm sụt nguồn khiến UNO tự khởi động lại; hãy cấp nguồn riêng cho servo (nối chung GND với board). Mô phỏng không cho bạn thấy điều này — đó là một trong những chỗ "mô phỏng nói dối" ở bài 0.9. Không nối thẳng động cơ hay relay vào chân vi điều khiển.</p></div>
<h4>🎯 Đạt khi</h4>
<ul>
<li><code>test_logic</code> in ra ít nhất 5 dòng <code>OK</code> và dòng kết luận XANH; output nằm trong <code>docs/ket-qua-kiem-thu.txt</code></li>
<li><code>docs/chon-chip.md</code> có bảng ≥ 3 tiêu chí và câu "vì sao không chọn" hai ứng viên còn lại</li>
<li>Sketch Wokwi chạy cùng hàm; có ảnh chụp hoặc tệp <code>sketch.ino</code> trong repo</li>
</ul>
<h4>📤 Nộp</h4>
<ul><li>liên kết repo (và commit hoặc tag hoàn thành Mốc 0)</li><li>ảnh chụp output <code>test_logic</code> và ảnh chụp Wokwi</li></ul>
<p>Dán liên kết repo vào ô nộp bên dưới bài, tick các mục "Đạt khi", rồi đánh dấu hoàn thành mốc.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Kiểm thử logic trên máy tính trước, phần cứng sau.</strong> Đội firmware tách quy tắc ra hàm thuần (như <code>feeder_step</code>) để chạy kiểm thử tự động trên máy tính hoặc máy chủ mỗi lần có thay đổi mã; board thật chỉ dùng cho những gì mô phỏng không thấy (nhiễu, nhiệt, nguồn). Bài 6.6 sẽ đi sâu việc này.</li>
<li><strong>Mọi thay đổi đi qua review.</strong> Người khác đọc mã (và đọc cả bài kiểm thử) trước khi trộn vào nhánh chính. Macro thiếu ngoặc như <code>BIT_BAD</code> là loại lỗi mà một người review tỉnh táo bắt được trong vài giây.</li>
<li><strong>Đọc datasheet trước khi nối dây.</strong> Việc đầu tiên khi dùng một linh kiện là đọc mục <em>Absolute Maximum Ratings</em> (giới hạn tuyệt đối: vượt là hỏng) và mục thông số điện (<em>Electrical Characteristics</em>), như bạn vừa làm với Vf và dòng chân tối đa.</li>
<li><strong>Chọn chip được ghi lại.</strong> Quyết định "dùng chip nào" được viết vào tài liệu thiết kế với tiêu chí, phương án đã loại và lý do; người mua hàng còn xét chip có nguồn cung ổn định không và có chip thay thế không — bài học của giai đoạn thiếu chip.</li>
<li><strong>Chuẩn viết mã.</strong> Ngành ô tô và các ngành an toàn hay áp dụng bộ quy tắc MISRA C: dùng kiểu có độ rộng cố định (<code>uint8_t</code>), hạn chế macro dạng hàm, cấm các thao tác dễ sinh hành vi không xác định. Các bài chương 6 sẽ quay lại.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao chip lớn đắt hơn nhiều so với tỉ lệ diện tích?"</strong> — Trả lời: một wafer chứa ít die lớn hơn, và mỗi die lớn lại dễ dính lỗi ngẫu nhiên hơn nên hiệu suất giảm theo hàm mũ của diện tích (mô hình Poisson, <code>exp(−A × D0)</code>); số die <em>tốt</em> tụt rất nhanh. Nhớ nói rõ đây là mô hình, số thật thuộc về nhà máy.</li>
<li><strong>"Viết macro đặt và xoá một bit; vì sao <code>PORTB |= (1 &lt;&lt; 5)</code> không đụng tới chân khác?"</strong> — Trả lời: đặt bit dùng OR với mặt nạ, xoá bit dùng AND với mặt nạ đảo; thao tác là đọc-sửa-ghi nên bit khác giữ nguyên giá trị cũ. Bọc ngoặc cho macro và dùng <code>uint8_t</code>/<code>1u</code>. (Nếu một ngắt cũng sửa cùng thanh ghi ở giữa chừng thì phải cẩn thận — chương 7.)</li>
<li><strong>"Làm sao kiểm thử firmware khi chưa có phần cứng?"</strong> — Trả lời: viết quy tắc thành hàm thuần không gọi chân, chạy kiểm thử tự động trên máy tính; sau đó chạy trên mô phỏng như Wokwi; cuối cùng mới tới board thật để kiểm điều mô phỏng không thấy (nhiễu, nguồn, nhiệt).</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>02-logic-khoi-dau.c</code>, biên dịch và chạy: phải thấy <code>ket luan: DO - con viec phai lam</code>. Điền bốn hàm cổng chỉ bằng <code>nand()</code>, chạy lại cho tới khi cả bốn dòng báo <code>sai 0</code> và dòng kết luận là <code>XANH</code>.</li>
<li>Chép <code>03-thanh-ghi-khoi-dau.c</code>, chạy: phải thấy 5 dòng <code>SAI</code> và 1 dòng <code>OK</code> (dòng OK này là "xanh nhờ may mắn" — tự giải thích vì sao). Điền bốn macro cho tới khi <code>ket luan: XANH (0 test sai)</code>.</li>
<li>Chép <code>04-mach-led-khoi-dau.c</code>. Đổi dòng <code>tinh("LED do tren 5 V", 5.0, 2.0, 15);</code> thành dòng đó với <code>20</code> ở cuối. Dự đoán trước, rồi chạy: R tính ra bao nhiêu, chọn trị số nào, dòng thật bao nhiêu mA?</li>
<li>Chép <code>05-cho-ca-an.c</code>. Đổi <code>COOLDOWN_SECS</code> từ 10 thành 20, chạy lại và tìm dòng <code>t=20 yeu cau BI TU CHOI</code> cùng ít nhất một dòng <code>SAI</code> ở phần kiểm thử; giải thích vì sao các test cũ giờ đỏ, rồi đổi lại 10.</li>
<li>Trên Wokwi UNO chạy Thử A (đèn chạy) hoặc Thử B (máy cho cá ăn) và ghi lại điều bạn thấy bằng một câu.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) ở bước 1 và 2 bạn đưa được output từ đỏ sang xanh với đúng các dòng kết luận ghi trên; (2) bước 3 in ra dòng <code>R= 150.0 ohm -&gt; chon 150 ohm -&gt; dong 20.00 mA</code> cho LED đỏ ở 5 V; (3) bước 4 cho thấy yêu cầu giây 20 bị từ chối khi khoá dài 20 giây; (4) bạn nộp được repo của Mốc dự án 0 theo mục "Đạt khi" ở trên.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3><div class="kv-grid"><div class="kv"><span class="k">Yield (hiệu suất sản xuất)</span><span class="v">Tỉ lệ die không lỗi trên wafer; trong bài tính bằng exp(−A × D0), là mô hình ví dụ.</span></div><div class="kv"><span class="k">Defect density D0 (mật độ lỗi)</span><span class="v">Số lỗi trung bình trên mỗi cm² wafer; càng thấp, nhà máy càng sạch.</span></div><div class="kv"><span class="k">NAND — universal gate (cổng vạn năng)</span><span class="v">Chỉ cần cổng này là dựng được mọi cổng và cả bộ cộng.</span></div><div class="kv"><span class="k">Two's complement (bù hai)</span><span class="v">Cách biểu diễn số âm: −b = đảo bit của b rồi cộng 1; nhờ đó phép trừ dùng lại bộ cộng.</span></div><div class="kv"><span class="k">Bit mask (mặt nạ bit)</span><span class="v">Số nhị phân dùng với |, &amp;, ^ để đặt, xoá, đảo đúng các bit cần.</span></div><div class="kv"><span class="k">Macro (chép dán văn bản)</span><span class="v">#define được thay thế bằng văn bản trước khi biên dịch; phải bọc ngoặc để không sai thứ tự phép tính.</span></div><div class="kv"><span class="k">Pure function (hàm thuần)</span><span class="v">Hàm chỉ tính từ đầu vào ra đầu ra, không đụng chân phần cứng; kiểm thử được trên máy tính.</span></div><div class="kv"><span class="k">E12 (dãy điện trở chuẩn)</span><span class="v">12 giá trị mỗi bậc mười (10, 12, 15, …, 82) mà cửa hàng bán; chọn giá trị không nhỏ hơn giá trị tính.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Chip to đắt vì ít die trên mỗi wafer và hiệu suất giảm theo hàm mũ của diện tích; chip nhỏ chịu nhà máy "bẩn" tốt hơn nhiều — trong mô hình ví dụ, ở D0 = 1,00 chip 22 mm còn 0,9 die tốt trên 113.</li>
<li>Chỉ cần cổng NAND là dựng được NOT, AND, OR, XOR, bộ cộng đầy đủ (9 NAND) và bộ cộng/trừ 4 bit; phép trừ dùng lại bộ cộng nhờ bù hai.</li>
<li>Thao tác bit: đặt bằng OR, xoá bằng AND với mặt nạ đảo, đảo bằng XOR; macro phải bọc ngoặc, và một test xanh chưa chắc chứng minh gì nếu chưa từng thấy nó đỏ.</li>
<li>Điện trở LED: R = (Vcc − Vf) / I, chọn trị số E12 không nhỏ hơn; hai LED nối tiếp cần nguồn đủ lớn, và nguồn sát Vf làm dòng rất nhạy với sai lệch.</li>
<li>Viết quy tắc đề tài thành hàm thuần, kiểm thử trên máy tính, rồi mới dán vào Wokwi — cùng mã, khác chỗ chạy.</li>
<li>Bạn đã có hồ sơ Mốc dự án 0; bài kế tiếp là bài kiểm tra chương 0 (8 câu), rồi tới Chương 1 — Điện từ số 0.</li>
</ul>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch đèn chạy hoặc máy cho cá ăn và chạy ngay trên trình duyệt, không cần đăng nhập.</span></span></a><a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener"><span class="lc-ico">⚡</span><span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng nguồn + điện trở + LED để thấy dòng điện chạy và so với phép tính của Thử thách 4.</span></span></a><a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener"><span class="lc-ico">🧩</span><span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">Mô phỏng Arduino UNO của lab IOT102: dựng lại mạch LED với điện trở bạn vừa chọn.</span></span></a><a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Tài liệu gốc: bảng thanh ghi PORTB/DDRB/PINB và giới hạn tuyệt đối của chân (Absolute Maximum Ratings).</span></span></a><a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Sơ đồ chân, thông số điện và khuyến nghị dòng của board bạn dùng ở IOT102.</span></span></a><a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener"><span class="lc-ico">📗</span><span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Tài liệu chính thức: board, linh kiện có sẵn (servo, nút bấm, LED) và cách chạy dự án.</span></span></a>
</div>
`,
    },
    {
      title: "0.5 — Chapter 0 quiz|||0.5 — Kiểm tra Chương 0",
      slug: "emb-0-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 0: hiệu suất wafer, binning, cổng NAND, bộ cộng, MCU với Linux, thanh ghi, điện trở LED và chia áp pin LiPo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.5 · Quiz</span>
<h2>Check what stuck: from sand to a blinking pin in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 0: wafers, logic gates, the chip map, registers, the LED resistor and the LiPo divider. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a big die costs much more per good chip than a small one (lesson 0.1).</li>
<li>I can build OR, AND and NOT from NAND gates alone and count them (lesson 0.2).</li>
<li>I can tell when a job needs a microcontroller timer and not a Linux board (lesson 0.3).</li>
<li>I can set one bit of a register without touching the others, using <code>|=</code> and a mask (lessons 0.3 and 0.8).</li>
<li>I can compute an LED resistor and pick a value a shop really sells (lesson 0.4).</li>
<li>I know a 4.2 V battery must not go straight into a 3.3 V pin (lesson 0.9).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the register line that "works" once.</strong> <code>PORTB ^= (1 &lt;&lt; 5);</code> turns PB5 on the first time, so a quick test says it is right. It toggles: the second run turns the pin off again. To set a bit for good, use <code>|=</code>.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0.1</span><span class="lz-t">Sand to chip</span><span class="lz-d">Wafer, lithography, yield, binning.</span></div>
<div class="lz-step"><span class="lz-k">0.2</span><span class="lz-t">Switch to CPU</span><span class="lz-d">Transistor, NAND, adder, memory.</span></div>
<div class="lz-step"><span class="lz-k">0.3</span><span class="lz-t">Chip map</span><span class="lz-d">MCU, MPU, FPGA, registers.</span></div>
<div class="lz-step"><span class="lz-k">0.4, 0.9</span><span class="lz-t">Lab and tools</span><span class="lz-d">LED resistor, divider, simulators.</span></div>
</div>
<p>Practice tools for the questions: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">lab 0.4</a> for the numbers, and the simulators below for the circuits.</p>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Test the register question yourself: put PORTB |= and PORTB ^= side by side. It runs without signing in.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad circuit simulator</span><span class="lc-sub">Build the 10 kΩ / 10 kΩ divider and watch 4.2 V become 2.1 V.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ cát tới một chân nhấp nháy trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 0: wafer, cổng logic, bản đồ chip, thanh ghi, điện trở LED và cầu chia áp cho pin LiPo. Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao một die lớn tốn nhiều tiền hơn hẳn trên mỗi chip tốt so với die nhỏ (bài 0.1).</li>
<li>Tôi dựng được cổng OR, AND và NOT chỉ từ cổng NAND và đếm được số cổng (bài 0.2).</li>
<li>Tôi biết khi nào việc cần timer của vi điều khiển (MCU) chứ không phải board Linux (bài 0.3).</li>
<li>Tôi đặt được một bit của thanh ghi (register) mà không đụng bit khác, bằng <code>|=</code> và mặt nạ bit (mask) (bài 0.3 và 0.8).</li>
<li>Tôi tính được điện trở cho LED và chọn được trị số cửa hàng thật sự bán (bài 0.4).</li>
<li>Tôi biết pin 4,2 V không được nối thẳng vào chân 3,3 V (bài 0.9).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dòng thanh ghi "chạy đúng" một lần.</strong> <code>PORTB ^= (1 &lt;&lt; 5);</code> bật PB5 ở lần đầu nên thử nhanh thấy đúng. Nhưng nó ĐẢO bit: lần chạy thứ hai chân lại tắt. Muốn đặt bit lên hẳn, dùng <code>|=</code>.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0.1</span><span class="lz-t">Từ cát tới chip</span><span class="lz-d">Wafer, quang khắc, hiệu suất (yield), phân loại (binning).</span></div>
<div class="lz-step"><span class="lz-k">0.2</span><span class="lz-t">Từ công tắc tới CPU</span><span class="lz-d">Transistor, NAND, bộ cộng, bộ nhớ.</span></div>
<div class="lz-step"><span class="lz-k">0.3</span><span class="lz-t">Bản đồ chip</span><span class="lz-d">MCU, MPU, FPGA, thanh ghi.</span></div>
<div class="lz-step"><span class="lz-k">0.4, 0.9</span><span class="lz-t">Lab và công cụ</span><span class="lz-d">Điện trở LED, cầu chia áp, mô phỏng.</span></div>
</div>
<p>Công cụ để tự thử các câu hỏi: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">lab 0.4</a> cho các con số, và các trình mô phỏng bên dưới cho mạch.</p>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Tự thử câu về thanh ghi: đặt PORTB |= và PORTB ^= cạnh nhau. Chạy không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Trình mô phỏng mạch Falstad</span><span class="lc-sub">Dựng cầu chia áp 10 kΩ / 10 kΩ và xem 4,2 V thành 2,1 V.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Two chips are printed on the same 300 mm wafer with the same defect density (example model: 0.25 defects/cm²). Chip A is tiny (0.06 cm²), chip B is huge (4.84 cm²). Why does one good chip B cost far more than one good chip A?|||Hai chip được in trên cùng một wafer 300 mm với cùng mật độ lỗi (mô hình ví dụ: 0,25 lỗi/cm²). Chip A rất nhỏ (0,06 cm²), chip B rất lớn (4,84 cm²). Vì sao một chip B tốt đắt hơn một chip A tốt rất nhiều?",
            "options": [
              "Defects only land on large chips, small chips are never hit|||Lỗi chỉ rơi vào chip lớn, chip nhỏ không bao giờ dính lỗi",
              "A wafer holds far fewer big dies, AND a big die has a much larger chance of catching at least one defect, so fewer of them are good|||Một wafer chứa ít die lớn hơn nhiều, VÀ một die lớn có khả năng dính ít nhất một lỗi cao hơn nhiều, nên tỉ lệ die tốt thấp hơn",
              "Lithography cannot print shapes bigger than 1 cm²|||Quang khắc không in nổi hình lớn hơn 1 cm²",
              "Big chips are cut from a different, more expensive sand|||Chip lớn được cắt từ loại cát khác, đắt hơn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right: the model gives about 98% good dies for A but only about 30% for B (run in chay/emb-0-5-quiz), and fewer big dies fit on the wafer too, so both effects multiply. The tempting A is wrong: defects land at random everywhere on the wafer; a small die is just a small target.|||VI: B đúng: mô hình cho khoảng 98% die tốt với chip A nhưng chỉ khoảng 30% với chip B (chạy thật trong chay/emb-0-5-quiz), lại thêm số die lớn trên wafer ít hơn, hai tác động nhân lên nhau. Phương án A hấp dẫn nhưng SAI: lỗi rơi ngẫu nhiên khắp wafer; die nhỏ chỉ là mục tiêu nhỏ hơn. (Bài 0.1)"
          },
          {
            "question": "In the 8-core binning example of lesson 0.1, wafer test finds a die with 7 good cores and 1 broken core. What is the sensible outcome?|||Trong ví dụ phân loại (binning) chip 8 nhân ở bài 0.1, kiểm wafer thấy một die có 7 nhân tốt và 1 nhân hỏng. Kết cục hợp lý là gì?",
            "options": [
              "Throw the die away, because a chip must have all 8 cores to work|||Vứt die, vì chip phải đủ 8 nhân mới chạy được",
              "Re-print the broken core with a second lithography pass|||In lại nhân hỏng bằng một lượt quang khắc nữa",
              "Let the program discover the broken core while running and skip it|||Để chương trình tự phát hiện nhân hỏng lúc chạy rồi bỏ qua",
              "Switch off the broken core (e.g. with fuses) and sell the die as a cheaper 6-core part|||Tắt nhân hỏng (ví dụ bằng cầu chì điện tử) rồi bán die như sản phẩm 6 nhân rẻ hơn"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right: the example sim assigns it to the 6-core tier with a fuse mask that disables the bad core. A is the tempting one but wasteful: a die with several good cores still has value. Printed silicon cannot be re-printed (B), and a core that gives wrong answers must be disabled before it ships (C).|||VI: D đúng: mô phỏng ví dụ xếp die vào hạng 6 nhân, dùng mặt nạ cầu chì tắt nhân hỏng. A hấp dẫn nhưng phí: die còn nhiều nhân tốt vẫn có giá trị. Silicon đã in không in lại được (B), và nhân cho kết quả sai phải bị tắt TRƯỚC khi xuất xưởng (C). (Bài 0.1)"
          },
          {
            "question": "You only have 2-input NAND gates (the universal gate of lesson 0.2). How many NAND gates do you need to build one OR gate?|||Bạn chỉ có cổng NAND 2 ngõ vào (cổng vạn năng ở bài 0.2). Cần bao nhiêu cổng NAND để dựng MỘT cổng OR?",
            "options": [
              "3 — two to invert A and B, one to combine them|||3 — hai cổng để đảo A và B, một cổng để ghép chúng",
              "2 — the same as an AND gate|||2 — giống cổng AND",
              "1 — NAND already contains OR|||1 — NAND đã chứa sẵn OR",
              "4 — the same as XOR|||4 — giống cổng XOR"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right: NOT(x) = NAND(x,x), and OR(a,b) = NAND(NOT a, NOT b) = 3 gates; the run checked all 4 input cases. AND needs 2 (NAND then NOT) and XOR needs 4, which is why B and D tempt but fit other gates.|||VI: A đúng: NOT(x) = NAND(x,x), và OR(a,b) = NAND(NOT a, NOT b) = 3 cổng; chương trình đã kiểm cả 4 trường hợp đầu vào. AND cần 2 (NAND rồi NOT), XOR cần 4, nên B và D hấp dẫn nhưng là của cổng khác. (Bài 0.2)"
          },
          {
            "question": "A 4-bit ripple adder (lesson 0.2) computes 9 + 7 (1001 + 0111). What does it output?|||Bộ cộng 4 bit (bài 0.2) tính 9 + 7 (1001 + 0111). Nó cho ra gì?",
            "options": [
              "Sum 1111 and carry-out 0|||Tổng 1111 và bit nhớ ra 0",
              "Sum 10000 on the four output wires|||Tổng 10000 trên bốn dây ra",
              "Sum 0000 and carry-out 1, because 16 does not fit in 4 bits|||Tổng 0000 và bit nhớ ra 1, vì 16 không vừa trong 4 bit",
              "Sum 0000 and carry-out 0, it silently gives 0|||Tổng 0000 và bit nhớ ra 0, nó lặng lẽ cho ra 0"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right: 16 = 1 0000, so the four sum wires read 0000 and the fifth signal, carry-out, is 1. Ignoring it is silent overflow. D is the tempting one: the wrong value really is shown, but the carry-out flags it. (The Ariane 5 failure of 1996 was an overflow in a conversion.)|||VI: C đúng: 16 = 1 0000, bốn dây tổng đọc 0000 còn tín hiệu thứ năm, bit nhớ ra, bằng 1. Bỏ qua nó là tràn số âm thầm. D hấp dẫn: giá trị sai đúng là hiện ra, nhưng bit nhớ ra chính là cờ báo. (Vụ Ariane 5 năm 1996 là một lỗi tràn khi đổi kiểu số.) (Bài 0.2)"
          },
          {
            "question": "A buzzer must switch exactly every 1 ms, with no visible wobble, on a small battery. Why is a microcontroller timer a better fit than a Linux board sleeping 1000 µs?|||Một còi phải đổi trạng thái đúng mỗi 1 ms, không lệch đáng kể, chạy pin nhỏ. Vì sao timer của vi điều khiển hợp hơn một board Linux gọi ngủ 1000 µs?",
            "options": [
              "The Linux board is too slow to count to 1000|||Board Linux quá chậm nên không đếm nổi tới 1000",
              "The timer counts clock ticks in hardware (e.g. 1000 Hz exactly), while a general-purpose OS can wake up late (the sim showed up to 571 µs late)|||Timer đếm xung nhịp bằng phần cứng (ví dụ đúng 1000 Hz), còn hệ điều hành đa dụng có thể thức dậy trễ (mô phỏng cho thấy trễ tới 571 µs)",
              "Microcontrollers never run any other code, so nothing ever delays them|||Vi điều khiển không bao giờ chạy mã nào khác nên không gì làm nó trễ",
              "Linux cannot toggle pins at all|||Linux hoàn toàn không đổi được trạng thái chân"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right: the lesson-0.3 sim asked a general OS for 1000 µs and saw up to 1571 µs, while Timer0 of the ATmega328P at 16 MHz gives exactly 1000 Hz with prescaler 64 and OCR0A = 249. A is tempting but wrong: the Pi is fast, it is just not punctual. C is false too: an interrupt or a long loop can also delay a microcontroller.|||VI: B đúng: mô phỏng ở bài 0.3 xin hệ điều hành đa dụng 1000 µs và thấy tới 1571 µs, còn Timer0 của ATmega328P ở 16 MHz với chia 64 và OCR0A = 249 cho đúng 1000 Hz. A hấp dẫn nhưng SAI: Pi rất nhanh, chỉ là không đúng giờ. C cũng sai: ngắt hoặc một vòng lặp dài vẫn làm vi điều khiển trễ. (Bài 0.3)"
          },
          {
            "question": "On an Arduino UNO, DDRB already makes PB5 an output and PORTB currently reads 0b00001000 (PB3 is high). Which line turns PB5 on and leaves PB3 alone, however many times it runs?|||Trên Arduino UNO, DDRB đã đặt PB5 làm ngõ ra và PORTB đang là 0b00001000 (PB3 đang cao). Dòng nào bật PB5 và giữ nguyên PB3, dù chạy bao nhiêu lần?",
            "options": [
              "PORTB = (1 << 5);|||PORTB = (1 << 5);",
              "PORTB ^= (1 << 5);|||PORTB ^= (1 << 5);",
              "PORTB &= ~(1 << 5);|||PORTB &= ~(1 << 5);",
              "PORTB |= (1 << 5);|||PORTB |= (1 << 5);"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right: OR with a mask sets only that bit (0x08 → 0x28), and running it again stays 0x28. A overwrites the whole register and loses PB3 (0x20). B looks right the first time (0x28) but toggles: the second run gives 0x08. C clears the bit instead.|||VI: D đúng: OR với mặt nạ chỉ đặt đúng bit đó (0x08 → 0x28), chạy lại vẫn 0x28. A ghi đè cả thanh ghi nên mất PB3 (0x20). B lần đầu có vẻ đúng (0x28) nhưng là ĐẢO bit: lần chạy thứ hai ra 0x08. C thì xoá bit chứ không đặt. (Bài 0.3 và 0.8)"
          },
          {
            "question": "You want a red LED at about 10 mA without going over it. Supply 5.0 V, LED drop 2.0 V (assumed example). The ideal resistor is 300 Ω, which shops do not sell in the E12 series. Which stock value is the best pick?|||Bạn muốn LED đỏ khoảng 10 mA mà không vượt. Nguồn 5,0 V, LED sụt 2,0 V (giả định ví dụ). Điện trở lý tưởng là 300 Ω, nhưng cửa hàng không bán số đó trong dãy E12. Chọn trị số có sẵn nào là tốt nhất?",
            "options": [
              "330 Ω (about 9.1 mA)|||330 Ω (khoảng 9,1 mA)",
              "270 Ω (about 11.1 mA)|||270 Ω (khoảng 11,1 mA)",
              "220 Ω (about 13.6 mA)|||220 Ω (khoảng 13,6 mA)",
              "100 Ω (30 mA)|||100 Ω (30 mA)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right: 3.0 V / 330 Ω = 9.09 mA, the closest value that stays under 10 mA. B is the tempting one: 270 Ω is as close to 300 Ω as 330 Ω is, but it goes over the limit you set. 100 Ω gives 30 mA, above the 20 mA the lesson recommends.|||VI: A đúng: 3,0 V / 330 Ω = 9,09 mA, gần nhất mà vẫn dưới 10 mA. B hấp dẫn: 270 Ω cách 300 Ω bằng đúng 330 Ω nhưng vượt mức bạn đặt ra. 100 Ω cho 30 mA, quá mức 20 mA bài khuyên dùng. (Bài 0.4)"
          },
          {
            "question": "A fully charged LiPo cell reads 4.2 V and you want an ESP32 (3.3 V supply) to measure it. Which wiring is right?|||Một cell pin LiPo đầy đo được 4,2 V và bạn muốn ESP32 (nguồn 3,3 V) đo nó. Cách nối nào đúng?",
            "options": [
              "Wire the battery straight to the ADC pin, 4.2 V is below the 5 V of an UNO|||Nối thẳng pin vào chân ADC, vì 4,2 V nhỏ hơn 5 V của UNO",
              "Put one 220 Ω resistor in series with the pin to drop the voltage|||Nối nối tiếp một điện trở 220 Ω vào chân để hạ điện áp",
              "Use a 10 kΩ / 10 kΩ voltage divider, so the pin sees 2.1 V|||Dùng cầu chia áp 10 kΩ / 10 kΩ, để chân chỉ thấy 2,1 V",
              "Add a capacitor across the battery to smooth it down to 3.3 V|||Mắc tụ điện qua pin để làm mượt xuống 3,3 V"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right: the divider halves 4.2 V to 2.10 V, which is below the 3.3 V the pin tolerates. But the ESP32 ADC does not measure up to 3.3 V by default: at the default 0 dB attenuation it only reads up to about 1.1 V, so 2.1 V would saturate at the maximum value. Set 11 dB attenuation (for example analogSetPinAttenuation or ADC_ATTEN_DB_12, range up to about 3.1 V) to measure 2.1 V. A is tempting only because an UNO runs at 5 V, so its pins tolerate 4.2 V; an ESP32 pin tolerates about 3.3 V at most, so 4.2 V may damage it. A series resistor (B) drops almost nothing because an ADC input draws almost no current, and a capacitor (D) does not change the DC level. Safety: a shorted or reversed LiPo can catch fire, so never let the two terminals touch and put the real resistors in the divider before you connect the battery. Also, a 10 kΩ / 10 kΩ divider draws 4.2 V / 20 kΩ = 0.21 mA from the battery all the time; on a battery device, switch it on only while measuring (lesson 0.9).|||VI: C đúng: cầu chia áp giảm đôi 4,2 V thành 2,10 V, nhỏ hơn 3,3 V mà chân chịu được. Nhưng ADC của ESP32 mặc định không đo tới 3,3 V: ở suy hao mặc định 0 dB nó chỉ đo tới khoảng 1,1 V, nên 2,1 V sẽ bão hoà và đọc ra giá trị tối đa. Phải đặt suy hao 11 dB (ví dụ analogSetPinAttenuation hoặc ADC_ATTEN_DB_12, dải tới khoảng 3,1 V) mới đo được 2,1 V. A hấp dẫn chỉ vì UNO chạy 5 V nên chân của nó chịu được 4,2 V, còn chân ESP32 chỉ chịu tối đa khoảng 3,3 V, nên 4,2 V có thể làm hỏng chân. Điện trở nối tiếp (B) hầu như không làm sụt áp vì ngõ vào ADC gần như không hút dòng, và tụ (D) không đổi mức một chiều. An toàn: pin LiPo bị chập hoặc nối ngược có thể cháy, nên không để hai cực chạm nhau và phải lắp điện trở thật vào cầu chia áp rồi mới cắm pin. Ngoài ra cầu chia 10 kΩ / 10 kΩ hút liên tục 4,2 V / 20 kΩ = 0,21 mA từ pin; thiết bị chạy pin nên chỉ bật nó lúc đo. (Bài 0.9)"
          }
        ]
      },
    },
  ],
};
