/**
 * nhung-iot-chuyen-sau — Chapter 7 — Timers, interrupts and low power / Chương 7 — Timer, ngắt và tiết kiệm điện
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-06T08:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Timers, interrupts and low power|||Chương 7 — Timer, ngắt và tiết kiệm điện",
  description: "Làm đúng nhịp, phản ứng tức thì và chạy pin nhiều tháng.",
  lessons: [
    {
      title: "7.1 — GPIO electrically: source, sink and current limits|||7.1 — GPIO về mặt điện: cấp dòng, hút dòng và giới hạn",
      slug: "emb-7-1-gpio-dien",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất điện bên trong chân GPIO: tầng đẩy-kéo CMOS, cấp dòng (source) và hút dòng (sink), giới hạn dòng 3 tầng theo datasheet ATmega328P, cách kéo tải lớn an toàn qua BJT/MOSFET và nguyên lý chân open-drain không xung đột bus.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · GPIO electrically: source, sink and current limits</span>
<h2>A GPIO pin is a control signal, not a power supply — understand push-pull MOSFETs, three-tier current limits, transistor load drivers, and open-drain buses before you burn a chip</h2>
<p class="lead">In Chapter 6 you wrote clean, fast, testable firmware to toggle GPIO bits. Now we cross from software back into real copper and silicon: <strong>what actually happens electrically when a pin drives HIGH or LOW?</strong> In this lesson you will look inside the CMOS push-pull stage of a microcontroller pin, calculate voltage droop and three-tier current limits directly from the ATmega328P datasheet, size BJT and MOSFET stages for heavy loads, and master <strong>open-drain</strong> pins that let multiple devices share a single wire without shorting out — all verified with five real C and Node.js programs plus Wokwi and Falstad simulations.</p>

<h3>0. Why GPIO electricity matters: a microcontroller pin is a signal, not a power supply</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already learned in IOT102 4.1</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">IOT102 4.2</a>: you connected LEDs through 220 &Omega; resistors, wrote <code>digitalWrite(pin, HIGH)</code>, and read a quick warning that an Arduino UNO pin handles 20 mA safely (40 mA absolute maximum) and 200 mA total for the whole chip. In a basic lab, that single rule of thumb seems enough. Yet the moment you build a real project — eight bright LEDs turned on at once, a 5 V relay coil, a mini DC water pump, or two chips sharing one communication wire — that rule of thumb has huge blind spots.</p>
<p><strong>Everyday analogy.</strong> Think of a microcontroller pin like a light switch on a bedroom wall wired with hair-thin bell wire, <em>not</em> like the heavy copper cable feeding an air conditioner. Flipping a switch sends a tiny control signal; trying to run a 1,500 W kettle through doorbell wire melts the wire. Inside an ATmega328P, each GPIO pin is driven by two microscopic transistors carved into silicon — meant to signal logic states and light small indicator LEDs, never to power motors or heaters.</p>
<p>You hit these electrical boundaries in everyday engineering scenarios:</p>
<ul>
<li><strong>School IOT102 kit &amp; capstone project.</strong> You borrow an Arduino UNO kit from the university library and wire a small buzzer, a 5 V relay coil, or a tiny DC motor straight to pin D8 because it “is also 5 V”. The pin either browns out the board, heats up quietly, or stops outputting HIGH forever — and you now owe a damaged board.</li>
<li><strong>Multi-LED dashboard or 7-segment display.</strong> You expand the 8-LED chase from <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">IOT102 4.2</a> so all eight LEDs stay lit simultaneously on pins D5–D12 at 20 mA each. Total current is 160 mA — below the 200 mA chip limit — so you assume it is safe. In reality, you just violated a hidden <strong>port-group limit</strong> in the datasheet!</li>
<li><strong>Node.js backend parallel.</strong> On a server like cuongthai.com (Express + PostgreSQL), exceeding an API rate limit returns HTTP <code>429 Too Many Requests</code> and the server survives. On bare silicon, exceeding a GPIO current or voltage rating throws no exception: microscopic aluminium/copper tracks and MOSFET channels overheat, degrade, or fuse permanently.</li>
<li><strong>Hardware internship (OJT).</strong> Two modules accidentally share a wire with standard push-pull outputs, or a powered sensor drives 5 V into an unpowered 3.3 V MCU. Nothing catches fire dramatically, yet the board randomly resets or fails qualification tests.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — “It ran for five minutes on my desk without smoking, so the wiring must be fine.”</strong> Silicon rarely explodes like a movie prop when moderately overloaded (for example 35–55 mA on an ATmega328P pin). Instead, the pin’s internal transistor runs hotter than rated, its output voltage sags, and electromigration slowly damages the die over hours or weeks. Always verify current and voltage numbers against the datasheet <em>before</em> powering on — never judge electrical safety by whether you smell smoke.</p></div>

<h3>1. Inside a GPIO pin: the CMOS push-pull stage, sourcing and sinking</h3>
<p>Before calculating a single milliamp, zoom inside the ATmega328P die right behind one physical metal leg (say, Arduino pin D6 = <code>PD6</code>). As you learned in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5 (CMOS logic gates)</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2 (registers)</a>, a standard digital output is a <strong>push-pull</strong> (totem-pole) pair of MOSFETs — one P-channel MOSFET on top connected to <code>VCC</code>, and one N-channel MOSFET on the bottom connected to <code>GND</code> — guarded by two tiny ESD protection diodes.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Control registers</span><span class="lz-v"><code>DDRxn</code> enables or disables the output driver; <code>PORTxn</code> chooses whether the upper PMOS (HIGH) or lower NMOS (LOW) turns on. When <code>DDRxn = 0</code>, both transistors turn OFF (Hi-Z input).</span></div>
<div class="lz-layer"><span class="lz-k">Upper PMOS (Push / Source)</span><span class="lz-v">Connects the pin to internal <code>VCC</code> (5 V on UNO). When ON, current flows <strong>out</strong> of the pin into your external circuit toward <code>GND</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Lower NMOS (Pull / Sink)</span><span class="lz-v">Connects the pin to internal <code>GND</code> (0 V). When ON, current flows <strong>into</strong> the pin from an external supply toward <code>GND</code>.</span></div>
<div class="lz-layer"><span class="lz-k">ESD clamping diodes</span><span class="lz-v">Two microscopic diodes (pin &rarr; <code>VCC</code> and <code>GND</code> &rarr; pin) shunt brief static shocks safely to the rails — but also limit steady pin voltage to <code>&minus;0.5 V .. VCC + 0.5 V</code> (ATmega328P Automotive datasheet Atmel-7810 rev. 7810D &sect;28.1, except RESET).</span></div>
<div class="lz-layer"><span class="lz-k">Input path &amp; pull-up</span><span class="lz-v">Schmitt-trigger buffer reads the pin cleanly into <code>PINxn</code>; an optional internal pull-up resistor (<code>20–50 k&Omega;</code> on ATmega328P) activates when <code>DDRxn = 0</code> and <code>PORTxn = 1</code>.</span></div>
</div>

<h4>1.1 Source (active-HIGH) vs Sink (active-LOW): two directions of current</h4>
<p><strong>Everyday analogy.</strong> Picture your pin as a T-junction between a rooftop water tank (<code>VCC</code> = 5 V) and a floor drain (<code>GND</code> = 0 V). Turning on the top valve (<strong>Source</strong>) pushes water <em>out</em> of the pin to spin a little waterwheel (your LED) before it drains to the floor. Turning on the bottom valve (<strong>Sink</strong>) opens a path to the floor drain, pulling water <em>into</em> the pin from an outside pipe that already came through the waterwheel.</p>
<p>Compare the two wiring styles side by side: on the left (<strong>Source</strong>), current leaves the upper PMOS inside the chip, passes through the resistor and LED, and ends at GND — writing <code>HIGH</code> turns the LED ON. On the right (<strong>Sink</strong>), current starts at external <code>VCC</code>, flows through the resistor and LED, enters the chip pin, and drains through the lower NMOS to GND — writing <code>LOW</code> turns the LED ON (<strong>active-LOW</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Source (Active-HIGH)</span><span class="lz-t">Chip pushes current OUT</span><span class="lz-d"><code>VCC</code> &rarr; internal PMOS &rarr; Pin &rarr; Resistor &rarr; LED &rarr; <code>GND</code>. Write <code>HIGH</code> = ON, <code>LOW</code> = OFF. Current adds to the chip’s <code>VCC</code> pin budget.</span></div>
<div class="lz-step"><span class="lz-k">Sink (Active-LOW)</span><span class="lz-t">Chip pulls current IN</span><span class="lz-d"><code>VCC</code> &rarr; Resistor &rarr; LED &rarr; Pin &rarr; internal NMOS &rarr; <code>GND</code>. Write <code>LOW</code> = ON, <code>HIGH</code> = OFF. Current adds to the chip’s <code>GND</code> pin budget.</span></div>
<div class="lz-step"><span class="lz-k">Why engineers love Sink</span><span class="lz-t">Historical &amp; practical edge</span><span class="lz-d">Many older logic chips and optocoupler modules sink current better than they source it (NMOS silicon conducts electrons more easily than PMOS conducts holes), and Sink wiring pairs naturally with open-drain outputs.</span></div>
</div>

<h4>1.2 Why HIGH is not really 5.00 V and LOW is not really 0.00 V: voltage droop</h4>
<p>Ideal switches have zero resistance. Real MOSFETs inside a microcontroller do not: when conducting, each tiny output MOSFET behaves roughly like a small resistance on the order of tens of ohms. By Ohm’s law (<code>V = I &times; R</code>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">lesson 1.2</a>), the more current you pull through a pin, the more voltage drops <em>inside the chip</em>:</p>
<ul>
<li>In <strong>Source</strong> mode, the pin voltage <code>VOH</code> sags <em>below</em> <code>VCC</code>: <code>V_pin = VCC &minus; I &times; R_pmos</code>. In the ATmega328P Automotive datasheet (Atmel-7810 rev. 7810D, &sect;28.2), at <code>VCC = 5 V</code> and test load <code>IOH = 20 mA</code>, the chip guarantees <code>VOH &ge; 4.1 V</code> (the commercial ATmega328P datasheet DS40002061B / Atmel-8271J Table 30-1 used on Arduino UNO guarantees <code>VOH &ge; 4.2 V</code> at 85 &deg;C, <code>&ge; 4.1 V</code> at 105 &deg;C) — nearly a full volt can disappear inside the pin!</li>
<li>In <strong>Sink</strong> mode, the pin voltage <code>VOL</code> rises <em>above</em> <code>0 V</code>: <code>V_pin = I &times; R_nmos</code>. At <code>VCC = 5 V</code> and <code>IOL = 20 mA</code>, the Automotive datasheet guarantees <code>VOL &le; 0.8 V</code> (commercial DS40002061B / Atmel-8271J Table 30-1 at 85 &deg;C: <code>VOL &le; 0.9 V</code>; at 105 &deg;C: <code>&le; 1.0 V</code>).</li>
<li>Every milliwatt lost across that internal resistance (<code>P = I&sup2; &times; R_on</code>) turns directly into <strong>heat inside a microscopic patch of silicon</strong>.</li>
</ul>

<h4>1.3 Sizing an LED resistor by hand and running the droop model</h4>
<p>Before jumping into code, memorize the single most-asked GPIO formula in both interviews and daily bench work — choosing a current-limiting resistor for an LED (valid for both Source and Sink wiring):</p>
<div class="callout ok"><p><strong>LED resistor formula:</strong> <code>R = (VCC &minus; Vf) / I_target</code>.<br><strong>Worked example:</strong> drive a red LED (<code>Vf &approx; 2.0 V</code>) from a <code>5.0 V</code> UNO pin at a safe target current <code>I_target = 10 mA</code> (<code>0.010 A</code>):<br><code>R = (5.0 &minus; 2.0) / 0.010 = 300 &Omega;</code> &rarr; round up to the nearest standard E12 resistor <strong><code>330 &Omega;</code></strong> &rarr; ideal current <code>(5.0 &minus; 2.0) / 330 &approx; 9.1 mA</code> (and once the pin’s own internal resistance is included in Demo 01 below, actual current settles slightly lower at <code>8.5 mA</code>).</p></div>
<p>The C program <code>chay/emb-7-1-gpio-dien/01-source-sink-droop.c</code> models an ATmega328P output pin with illustrative linear MOSFET resistance <code>R_pmos = R_nmos = 25 &Omega;</code> driving a red LED (<code>Vf = 2.0 V</code>, <code>VCC = 5.0 V</code>) as you shrink the external resistor from <code>1000 &Omega;</code> all the way down to <code>0 &Omega;</code> (the classic “what if I forget the LED resistor?” mistake). Note that <strong><code>25 &Omega;</code> is an illustrative value</strong> to make the droop math transparent; the datasheet worst-case limits above (<code>VOL &le; 0.8–0.9 V</code>, <code>VOH &ge; 4.1–4.2 V</code> at <code>20 mA</code>) correspond to <code>~40–45 &Omega;</code>, so a real chip — especially when hot — will droop more than this table shows:</p>
<pre><code class="language-c">const double vcc = 5.0, vf_led = 2.0;
const double r_pmos = 25.0, r_nmos = 25.0;  // illustrative internal MOSFET resistance

// Source mode: VCC -&gt; PMOS -&gt; pin -&gt; R_ext -&gt; LED -&gt; GND
double i_a      = (vcc - vf_led) / (r_pmos + r_ext);
double v_pin_oh = vcc - i_a * r_pmos;        // VOH droops below 5.0 V
double p_pin_mw = i_a * i_a * r_pmos * 1000.0;

// Sink mode:   VCC -&gt; R_ext -&gt; LED -&gt; pin -&gt; NMOS -&gt; GND
double v_pin_ol = i_a * r_nmos;              // VOL rises above 0.0 V</code></pre>
<div class="out">== 1. Che do CAP DONG (Source / Active-HIGH): VCC -&gt; PMOS -&gt; chan -&gt; R -&gt; LED -&gt; GND ==
Gia dinh: VCC = 5.0 V, Vf_LED = 2.0 V, R_pmos = 25 Ohm
R_ngoai   | I_pin     | V_pin(VOH) | P_trong_pin | Danh gia
----------+-----------+------------+-------------+------------------------------
  1000 Oh |    2.9 mA |    4.93 V  |      0.2 mW | AN TOAN (&lt;= 20 mA dk thu)
   330 Oh |    8.5 mA |    4.79 V  |      1.8 mW | AN TOAN (&lt;= 20 mA dk thu)
   220 Oh |   12.2 mA |    4.69 V  |      3.7 mW | AN TOAN (&lt;= 20 mA dk thu)
   100 Oh |   24.0 mA |    4.40 V  |     14.4 mW | CANH BAO (&gt; 20 mA, sat tran)
    47 Oh |   41.7 mA |    3.96 V  |     43.4 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)
     0 Oh |  120.0 mA |    2.00 V  |    360.0 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)

== 2. Che do HUT DONG (Sink / Active-LOW): VCC -&gt; R -&gt; LED -&gt; chan -&gt; NMOS -&gt; GND ==
Gia dinh: VCC = 5.0 V, Vf_LED = 2.0 V, R_nmos = 25 Ohm
R_ngoai   | I_pin     | V_pin(VOL) | P_trong_pin | Danh gia
----------+-----------+------------+-------------+------------------------------
  1000 Oh |    2.9 mA |    0.07 V  |      0.2 mW | AN TOAN (&lt;= 20 mA dk thu)
   330 Oh |    8.5 mA |    0.21 V  |      1.8 mW | AN TOAN (&lt;= 20 mA dk thu)
   220 Oh |   12.2 mA |    0.31 V  |      3.7 mW | AN TOAN (&lt;= 20 mA dk thu)
   100 Oh |   24.0 mA |    0.60 V  |     14.4 mW | CANH BAO (&gt; 20 mA, sat tran)
    47 Oh |   41.7 mA |    1.04 V  |     43.4 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)
     0 Oh |  120.0 mA |    3.00 V  |    360.0 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)</div>
<p>Study that last row (<code>R_ngoai = 0 &Omega;</code>). On a real board, the pin’s internal resistance is the only thing stopping infinite current, so the LED briefly lights up while <strong>three times the absolute maximum current</strong> (<code>120 mA / 40 mA = 3&times;</code>) blasts through the pin and dumps hundreds of milliwatts into a speck of silicon! Also notice the pleasant surprise at <code>330 &Omega;</code> (<code>8.5 mA</code>) and <code>1000 &Omega;</code> (<code>2.9 mA</code>): modern indicator LEDs are already clearly visible at <code>3–10 mA</code>, while keeping pin heat under <code>2 mW</code> and leaving generous headroom for the rest of the chip.</p>

<h3>2. Three-tier current limits: per pin, per port group, and the whole chip</h3>
<p>Most beginners memorize only two numbers: “20 mA per pin, 200 mA for the chip.” If you open the real <strong>ATmega328P Automotive datasheet (Atmel-7810 rev. 7810D, sections 28.1 and 28.2, pages 258–259)</strong> and cross-check the <strong>commercial ATmega328P datasheet (Microchip DS40002061B, 09/2020 — direct successor to Atmel-8271J — sections 29.1/30.1 and Table 30-1, pages 308 and 322–323)</strong> used on Arduino UNO, you discover there are actually <strong>three separate electrical bottlenecks</strong> nested inside each other. Both datasheet editions enforce the exact same three-tier current limits below — including <code>&Sigma;IOL &le; 100 mA</code> across three Sink groups and <code>&Sigma;IOH &le; 150 mA</code> across two Source groups (the minor editorial differences are that DS40002061B swaps the footnote numbers — Note 3 is <code>IOH &le; 150 mA</code>, Note 4 is <code>IOL &le; 100 mA</code> — also names <code>ADC6/ADC7/RESET</code> for 32-pin packages, and specifies 20 mA voltage limits as <code>VOH &ge; 4.2 V</code> / <code>VOL &le; 0.9 V</code> at 85 &deg;C or <code>4.1 V / 1.0 V</code> at 105 &deg;C, versus <code>4.1 V / 0.8 V</code> in Automotive Atmel-7810D).</p>
<p><strong>Everyday analogy.</strong> Think of your house’s electrical wiring: (1) each wall socket has its own limit (<strong>per-pin limit</strong>), (2) all sockets in one bedroom share a room breaker (<strong>port-group limit</strong>), and (3) every room feeds through the single main breaker at the front door (<strong>whole-chip VCC/GND limit</strong>). You can stay under every individual wall socket’s rating <em>and</em> under the main house breaker, yet still trip the bedroom breaker if you plug too many appliances into the same room!</p>
<p>Inside the microcontroller package, tiny internal bus traces group neighbouring port pins together before joining the main gold bond wires that run to the chip’s <code>VCC</code> and <code>GND</code> legs. Overloading one port group overheats that internal bus strip even when the rest of the chip sits idle.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Per-pin limit (individual MOSFET driver)</div><div class="lz-nsub">ATmega328P: <strong>20 mA</strong> datasheet test condition at 5 V (target &le; 15–20 mA continuous); <strong>40 mA Absolute Maximum</strong> (stress ceiling — never design here!).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Port-group sum limit (shared internal power bus)</div><div class="lz-nsub">Commercial DS40002061B Table 30-1 p. 323 Notes 3 &amp; 4 (and Automotive 7810D &sect;28.2 Notes 3 &amp; 4) — <strong>asymmetric between Sink and Source!</strong> Sink sum <code>IOL &le; 100 mA</code> across 3 groups; Source sum <code>IOH &le; 150 mA</code> across 2 groups (exact pin sets in the table below).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Whole-chip VCC / GND limit (package bond wires)</div><div class="lz-nsub">ATmega328P (&sect;29.1/30.1 DS40002061B; &sect;28.1 7810D): <strong>200 mA max</strong> through <code>VCC</code> (MCU core + all sourced pins) and <strong>200 mA max</strong> through <code>GND</code> (MCU core + all sunk pins).</div></div></div>
</div>

<table>
<thead><tr><th>ATmega328P limit tier (DS40002061B &amp; Atmel-7810D)</th><th>Exact pin grouping (Arduino UNO mapping)</th><th>Limit</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>Per I/O pin (Absolute Maximum)</td><td>Any single GPIO pin</td><td><code>40 mA</code></td><td>Damage/stress ceiling (&sect;29.1/30.1 DS40002061B; &sect;28.1 7810D), <strong>not</strong> a continuous operating target</td></tr>
<tr><td>Per I/O pin (DC test condition)</td><td>Any single GPIO pin at <code>VCC = 5 V</code></td><td><code>20 mA</code></td><td>Commercial DS40002061B Table 30-1 @ 85 &deg;C: <code>VOH &ge; 4.2 V</code>, <code>VOL &le; 0.9 V</code> (Automotive 7810D &sect;28.2: <code>&ge; 4.1 V</code>, <code>&le; 0.8 V</code>)</td></tr>
<tr><td>Port-group <strong>Sink</strong> sum <code>&Sigma;IOL</code> (DS40002061B Table 30-1 p. 323 note 4; 7810D note 3)</td><td><code>{C0–C5, ADC7, ADC6}</code> (<code>A0–A5</code>) &middot; <code>{B0–B5, D5–D7, XTAL1, XTAL2}</code> (<code>D8–D13, D5–D7</code>) &middot; <code>{D0–D4, RESET}</code> (<code>D0–D4</code>)</td><td><code>&le; 100 mA</code> each group</td><td>3 groups of 100 mA in <em>both</em> DS40002061B and 7810D (<code>ADC6/ADC7/RESET</code> explicitly listed in DS40002061B); notice <code>D5–D7</code> shares a group with Port B, <em>not</em> <code>D0–D4</code>!</td></tr>
<tr><td>Port-group <strong>Source</strong> sum <code>&Sigma;IOH</code> (DS40002061B Table 30-1 p. 323 note 3; 7810D note 4)</td><td><code>{C0–C5, D0–D4, ADC7, RESET}</code> (<code>A0–A5, D0–D4</code>) &middot; <code>{B0–B5, D5–D7, ADC6, XTAL1, XTAL2}</code> (<code>D8–D13, D5–D7</code>)</td><td><code>&le; 150 mA</code> each group</td><td>2 groups of 150 mA — different grouping and limit from Sink; never confuse Note 3 (<code>IOH</code>) with Note 4 (<code>IOL</code>)</td></tr>
<tr><td>Whole-chip <code>VCC</code> &amp; <code>GND</code></td><td>Total through supply pins (including CPU core)</td><td><code>&le; 200 mA</code></td><td>Remember to add CPU core current (~10–20 mA active at 5 V/16 MHz)</td></tr>
</tbody>
</table>

<p><strong>What about 3.3 V modern MCUs (ESP32, STM32)?</strong> Classic 5 V AVR chips like the ATmega328P have relatively beefy GPIO drivers. Newer 3.3 V chips built on smaller silicon nodes (such as ESP32 and ARM Cortex-M STM32) generally operate with <strong>tighter per-pin and total-package current budgets</strong>, and chips like the ESP32 even let you configure output <em>drive strength</em> per pin in software (while special pins like ESP32 <code>GPIO34–39</code> are input-only with no output driver at all). Always check the specific chip’s datasheet before driving multiple LEDs directly — as a professional habit, keep indicator LEDs around <code>3–8 mA</code> and offload anything heavier to a transistor or driver IC.</p>

<h4>2.1 Run it for real: catching the hidden port-group bug in C</h4>
<p>The C program <code>chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip.c</code> encodes the exact three-tier ATmega328P datasheet rules and audits four realistic project designs (using an illustrative active CPU core draw of <code>15 mA</code>). Notice how the struct <code>PinLoad</code> and enum <code>PinDir</code> keep the check clean and readable:</p>
<pre><code class="language-c">typedef enum { DIR_OFF = 0, DIR_SOURCE, DIR_SINK } PinDir;
typedef enum { PORT_B = 0, PORT_C, PORT_D } PortId;

typedef struct {
    const char *arduino_name;
    PortId port;
    uint8_t bit;
    PinDir dir;
    double current_ma;
} PinLoad;

// Port-group routing from ATmega328P DS40002061B Table 30-1 p. 323 (Notes 3-4) &amp; 7810D sec. 28.2:
if (p.dir == DIR_SINK) {
    if (p.port == PORT_C) sink_c += p.current_ma;
    else if (p.port == PORT_D &amp;&amp; p.bit &lt;= 4) sink_d += p.current_ma;
    else sink_bd += p.current_ma;   // {B0..B5, D5..D7}
} else if (p.dir == DIR_SOURCE) {
    if (p.port == PORT_C || (p.port == PORT_D &amp;&amp; p.bit &lt;= 4)) src_cd += p.current_ma;
    else src_bd += p.current_ma;    // {B0..B5, D5..D7}
}</code></pre>
<div class="out">== A. IOT102 4.2 hieu ung duoi (1 LED sang @ 15 mA) ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=0 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=15 | {B0-B5,D5-D7}=0 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=30 mA | GND=15 mA
  =&gt; KET QUA: DAT (trong vung an toan)

== B. 8 LED cung sang tren D5..D12 (20 mA, Source - bay nhom IOH!) ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=0 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=0 | {B0-B5,D5-D7}=160 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=175 mA | GND=15 mA
  =&gt; KET QUA: KHONG DAT (vuot gioi han datasheet!)

== C. 6 LED cung sang tren D5..D10 (18 mA, Sink - bay nhom IOL!) ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=108 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=0 | {B0-B5,D5-D7}=0 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=15 mA | GND=123 mA
  =&gt; KET QUA: KHONG DAT (vuot gioi han datasheet!)

== D. Thiet ke lai: chia 2 nhom (A0-A3 &amp; D5-D8), 8 mA/LED ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=0 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=32 | {B0-B5,D5-D7}=32 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=79 mA | GND=15 mA
  =&gt; KET QUA: DAT (trong vung an toan)</div>
<p>Look at Scenarios B and C — that output alone justifies reading the datasheet! In Scenario B, every single pin sits at <code>20 mA</code> and total chip <code>VCC</code> current is <code>175 mA &lt; 200 mA</code>, yet placing all eight LEDs on <code>D5–D12</code> piles <code>160 mA</code> onto the single source group <code>{B0–B5, D5–D7}</code>, breaking its <code>150 mA</code> limit. Scenario C is even sneakier: only six LEDs at <code>18 mA</code> sinking (<code>108 mA</code>) breaks the <code>100 mA</code> sink group limit! Scenario D fixes both effortlessly by splitting pins across two port groups and using <code>390 &Omega;</code> resistors (<code>~8 mA/LED</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Treating 40 mA as a normal operating current or ignoring port-group sums.</strong> The datasheet explicitly labels 40 mA under <em>Absolute Maximum Ratings</em>: exposure to absolute maximum conditions for extended periods may affect device reliability. Design continuous pin currents around or below the DC test condition (20 mA on ATmega328P, ideally 5–10 mA for LEDs), and always audit all three tiers (pin, port group, and whole-chip VCC/GND including core draw).</p></div>

<h3>3. Driving heavy loads safely through transistors, MOSFETs and relays</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Already introduced in IOT102 3.2</a>, and covered in component detail in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3 (relays &amp; flyback diodes)</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">lesson 3.3 (BJT switch)</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4 (MOSFET)</a>. Here we look specifically at the <strong>GPIO electrical boundary</strong>: how to make sure the microcontroller pin sees only a tiny, safe control current while an external switch carries all the heavy load current and higher voltage.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. MCU GPIO pin</span><span class="lz-t">Tiny control signal</span><span class="lz-d">Outputs 0 V / 5 V (or 3.3 V) at &lt; 1 mA (MOSFET) or a few mA (BJT). Never touches the 12 V supply or motor current.</span></div>
<div class="lz-step"><span class="lz-k">2. Interface resistors</span><span class="lz-t"><code>Rb</code> + <code>Rpd</code> or <code>Rg</code> + <code>Rpd</code></span><span class="lz-d"><code>Rb</code> sets BJT saturation base current; <code>Rg</code> (e.g. 220 &Omega;) caps the MOSFET gate charging spike; <code>Rpd</code> (10 k&Omega; from Base or Gate to GND) forces both BJT and MOSFET loads solidly OFF while the MCU resets in Hi-Z!</span></div>
<div class="lz-step"><span class="lz-k">3. Power switch</span><span class="lz-t">NPN BJT or Logic N-MOSFET</span><span class="lz-d">Low-side switch closes the load’s path to <code>GND</code>. Carries 70 mA to several amps safely on its own heavy silicon die.</span></div>
<div class="lz-step"><span class="lz-k">4. Load + Flyback</span><span class="lz-t">Separate power + protection</span><span class="lz-d">Inductive loads (relay coil, DC motor, solenoid) <strong>must</strong> have a reverse flyback diode across the coil so turn-off voltage spikes dissipate safely instead of punching through the transistor and MCU.</span></div>
</div>

<h4>3.1 Run it for real: BJT vs Logic-level MOSFET across three real loads</h4>
<p>Suppose your project needs to switch three increasingly heavy loads from a 5 V GPIO pin: a 5 V / 70 &Omega; relay coil (<code>71.4 mA</code>), a 12 V LED strip (<code>300 mA</code>), and a 5 V mini water pump (<code>800 mA</code>). The C program <code>chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai.c</code> computes the exact GPIO load and switch heat for each approach (illustrative parameters: BJT forced saturation <code>&beta;_sat = 10</code>, <code>Vbe = 0.7 V</code>, <code>Vce(sat) = 0.2 V</code>; logic-level N-MOSFET <code>Rds(on) = 40 m&Omega;</code>, <code>Rg = 220 &Omega;</code>, <code>Rpd = 10 k&Omega;</code>, internal pin <code>R_pmos = 25 &Omega;</code>):</p>
<pre><code class="language-c">// BJT forced saturation (beta_sat = 10):
double ib_needed_ma = c.i_load_ma / beta_sat;
double rb_max_ohm   = (v_gpio - v_be) / (ib_needed_ma / 1000.0);
double p_bjt_mw     = (v_ce_sat * i_load_a) * 1000.0;

// Logic-level N-MOSFET:
double i_gate_peak_ma   = (v_gpio / (r_gate + r_pmos)) * 1000.0; // brief charging spike
double i_gpio_steady_ma = (v_gpio / (r_gate + r_pd)) * 1000.0;   // steady DC through Rpd
double p_mos_mw         = (i_load_a * i_load_a * r_ds_on) * 1000.0;</code></pre>
<div class="out">Gia dinh: V_gpio = 5.0 V | BJT: Vbe=0.7 V, Vce_sat=0.2 V, beta_sat=10 | MOSFET: Rds(on)=40 mOhm, Rg=220 Ohm, Rpd=10 kOhm

== Tai: Cuon relay 5V / 70 Ohm [tai cam: can diode flyback song song] (nguon 5 V, dong 71.4 mA) ==
  [Noi thang GPIO]   I_gpio =   71.4 mA -&gt; CHAY CHAN (vuot 40 mA; chua ke xung nguoc/lech ap!)
  [BJT NPN bao hoa]  Ib =   7.1 mA (Rb &lt;=   602 Ohm), P_bjt =  14.3 mW -&gt; DAT (GPIO chiu tot)
  [Logic N-MOSFET]   I_gpio_tinh = 0.49 mA (xung nap dinh 20.4 mA khi bat), P_mos =   0.2 mW -&gt; DAT

== Tai: Dai LED 12V (nguon 12 V, dong 300.0 mA) ==
  [Noi thang GPIO]   I_gpio =  300.0 mA -&gt; CHAY CHAN (vuot 40 mA; chua ke xung nguoc/lech ap!)
  [BJT NPN bao hoa]  Ib =  30.0 mA (Rb &lt;=   143 Ohm), P_bjt =  60.0 mW -&gt; CANH BAO (&gt; 20 mA!)
  [Logic N-MOSFET]   I_gpio_tinh = 0.49 mA (xung nap dinh 20.4 mA khi bat), P_mos =   3.6 mW -&gt; DAT

== Tai: Bom mini 5V [dong co: can diode flyback song song] (nguon 5 V, dong 800.0 mA) ==
  [Noi thang GPIO]   I_gpio =  800.0 mA -&gt; CHAY CHAN (vuot 40 mA; chua ke xung nguoc/lech ap!)
  [BJT NPN bao hoa]  Ib =  80.0 mA (Rb &lt;=    54 Ohm), P_bjt = 160.0 mW -&gt; VUOT 40 mA GPIO! (khong dung BJT don)
  [Logic N-MOSFET]   I_gpio_tinh = 0.49 mA (xung nap dinh 20.4 mA khi bat), P_mos =  25.6 mW -&gt; DAT</div>
<p>Three crisp engineering lessons jump straight out of those numbers:</p>
<ol>
<li><strong>Small loads (~50–150 mA, like a relay coil or buzzer):</strong> an inexpensive NPN BJT (e.g. with <code>Rb = 470 &Omega;</code> or <code>560 &Omega;</code>, giving <code>(5 &minus; 0.7)/470 &approx; 9.1 mA</code> or <code>(5 &minus; 0.7)/560 &approx; 7.7 mA</code> — i.e. <code>~8–9 mA</code>, safely above the <code>7.1 mA</code> / <code>Rb &le; 602 &Omega;</code> saturation threshold) is easy, cheap, and safe. Just like a MOSFET, add a <code>10 k&Omega;</code> base pull-down resistor <code>Rpd</code> from Base to Emitter/GND so the BJT stays solidly OFF while the MCU resets in Hi-Z.</li>
<li><strong>Medium-to-heavy loads (&ge; 200 mA, or anything driven from a 3.3 V MCU):</strong> a single BJT hits a wall because forcing saturation at <code>&beta;_sat = 10</code> demands <code>30–80 mA</code> of base current — blowing past the GPIO pin’s limit! A <strong>logic-level N-MOSFET</strong> solves it completely: its insulated gate draws only <code>0.49 mA</code> steady through the <code>10 k&Omega;</code> pull-down resistor, and dissipates just <code>25.6 mW</code> at <code>800 mA</code> (versus <code>160 mW</code> in the BJT). And remember: the <code>800 mA</code> mini pump is a DC motor (an inductive load), so it <strong>must</strong> have a reverse flyback diode wired in parallel across its terminals just like the relay coil!</li>
<li><strong>Why the 220 &Omega; gate resistor <code>Rg</code> matters:</strong> a MOSFET gate looks like a tiny discharged capacitor at the exact nanosecond the GPIO switches HIGH. Without <code>Rg</code>, the instantaneous inrush spike can momentarily exceed 40 mA on every PWM edge! Adding <code>Rg = 220 &Omega;</code> caps the peak spike right around <code>20.4 mA</code> while still switching in fractions of a microsecond.</li>
</ol>
<div class="callout danger"><p><strong>Electrical safety rules you must never bend:</strong> (1) <strong>Never connect a motor, solenoid, or raw relay coil directly to a microcontroller pin</strong> — use a transistor/MOSFET stage (or H-bridge IC, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>) plus a flyback diode and a separate power supply sharing common <code>GND</code>. (2) <strong>Never touch 220 V AC mains</strong> on a breadboard or without qualified supervision: use a properly rated optocoupler-isolated relay module (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>) or keep mains-voltage experiments strictly in a simulator. (3) Treat LiPo batteries with care (never short terminals or exceed discharge ratings) and ground yourself against static electricity (ESD) before handling bare chips.</p></div>

<h3>4. Open-drain pins: shared wires, zero bus contention, and cross-voltage control</h3>
<p>So far every output pin we studied was <strong>push-pull</strong>: it actively drives the wire to <code>VCC</code> (HIGH) <em>and</em> actively drives it to <code>GND</code> (LOW). That works wonderfully when <strong>one</strong> output talks to one or more inputs. Now ask the crucial “what if?” question: <strong>what happens if two devices need to share the exact same wire to send signals?</strong></p>
<p><strong>What if you tie two push-pull outputs together?</strong> Suppose Device A outputs <code>HIGH</code> (its upper PMOS connects the wire to 5 V) at the exact moment Device B outputs <code>LOW</code> (its lower NMOS connects the same wire to 0 V). You just created a direct short circuit from 5 V through A’s PMOS straight into B’s NMOS to GND! Engineers call this <strong>bus contention</strong> (xung đột bus): huge shoot-through current damages both pins, and the wire sits at an undefined half-supply voltage.</p>
<p><strong>The genius fix: Open-Drain (and Open-Collector for BJTs).</strong> Delete the upper PMOS transistor completely! An <strong>open-drain</strong> pin only contains the <em>lower</em> NMOS transistor connected to <code>GND</code>. It can do only two things:</p>
<ul>
<li><strong>Pull LOW:</strong> turn the lower NMOS ON &rarr; connects the wire solidly to <code>GND</code> (0 V).</li>
<li><strong>Release (Hi-Z):</strong> turn the lower NMOS OFF &rarr; disconnects from the wire completely. Because there is no upper transistor, the pin <em>cannot</em> push the wire HIGH by itself — an external <strong>pull-up resistor</strong> (<code>Rpu</code>) gently lifts the wire to <code>VDD</code> whenever nobody is pulling it down!</li>
</ul>
<p><strong>Everyday analogy.</strong> Imagine a bus-stop pull-cord running down the ceiling of a bus, held taut by a light spring at the front (the pull-up resistor). Any passenger can pull the cord down (LOW) to signal a stop, or let go (Hi-Z). Even if five passengers pull the cord down at the exact same moment, nobody fights anyone else — the cord simply stays down until <em>every</em> passenger lets go, and the spring gently pulls it back up! That is why an open-drain shared line acts automatically as a hardware <strong>wired-AND</strong> gate: the line is HIGH if and only if Device A <em>and</em> Device B <em>and</em> every other device release it.</p>
<p>Visualizing both architectures side by side makes the benefit unmistakable: on the left, two push-pull drivers opposing each other create a direct short-circuit path between supply and ground; on the right, two open-drain drivers share a single pull-up resistor so multiple devices can pull LOW simultaneously with zero short-circuit current.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Use case 1 · Shared buses</span><span class="lz-v"><strong>I2C</strong> (<code>SDA</code>/<code>SCL</code>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">lesson 10.2</a>) and <strong>1-Wire</strong> (DS18B20, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">lesson 10.5</a>) use open-drain so master and slaves can take turns (or stretch the clock) on the same copper trace without ever shorting out.</span></div>
<div class="lz-layer"><span class="lz-k">Use case 2 · Wired-OR alerts</span><span class="lz-v">Connect the active-low <code>INT</code> or <code>FAULT</code> pins of four sensors to <em>one</em> microcontroller interrupt pin with one pull-up resistor: if any sensor detects an emergency, it pulls the shared line LOW to wake the MCU.</span></div>
<div class="lz-layer"><span class="lz-k">Use case 3 · Cross-voltage safety</span><span class="lz-v">Because an open-drain pin never pushes its own <code>VCC</code> onto the wire, a 5 V MCU in open-drain mode can safely talk on a bus pulled up to 3.3 V (provided the 5 V chip reads 3.3 V as HIGH — on ATmega328P at 5 V, <code>VIH min = 0.6 &times; 5 V = 3.0 V &lt; 3.3 V</code>!).</span></div>
</div>

<h4>4.1 Inside the chip: emulating true Open-Drain on ATmega328P with DDRx and PORTx</h4>
<p>Modern chips like STM32 and ESP32 have a dedicated hardware configuration bit for open-drain (for example <code>GPIO_MODE_OUTPUT_OD</code> in ESP-IDF). On an ATmega328P, general-purpose pins are push-pull by default — yet you can emulate <strong>true hardware open-drain</strong> cleanly in two lines of register code! Remember Table 13-1 of the ATmega328P datasheet (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>):</p>
<ul>
<li>Keep <code>PORTxn = 0</code> <strong>permanently</strong> (so the upper PMOS <em>never</em> turns on and the internal pull-up never accidentally injects 5 V onto a 3.3 V bus).</li>
<li>To <strong>pull LOW</strong>: set <code>DDRxn = 1</code> (Output LOW &rarr; lower NMOS turns ON).</li>
<li>To <strong>release (Hi-Z)</strong>: clear <code>DDRxn = 0</code> (Input Hi-Z &rarr; both transistors OFF; external pull-up lifts the wire).</li>
</ul>
<p>Quick C syntax note before reading Demo 04: <code>AvrPort *p</code> is a pointer to a struct holding simulated <code>ddr</code> and <code>port</code> registers; <code>p-&gt;ddr</code> accesses the <code>ddr</code> field through the pointer; and <code>(uint8_t)~(1u &lt;&lt; bit)</code> builds an inverted bit mask to clear one specific bit without disturbing the other seven bits on the port (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a>).</p>

<h4>4.2 Run it for real: push-pull contention vs open-drain wired-AND</h4>
<p>The C program <code>chay/emb-7-1-gpio-dien/04-open-drain-bus.c</code> first calculates the destructive short-circuit current of a push-pull clash, then runs all four state combinations of two AVR devices sharing a <code>4.7 k&Omega;</code> open-drain bus using the exact <code>od_pull_low()</code> / <code>od_release()</code> register functions, and finally verifies cross-voltage 5 V-to-3.3 V safety:</p>
<pre><code class="language-c">static void od_init(AvrPort *p, uint8_t bit) {
    p-&gt;port &amp;= (uint8_t)~(1u &lt;&lt; bit); // lock PORTxn = 0: NEVER push 5 V onto the wire
    p-&gt;ddr  &amp;= (uint8_t)~(1u &lt;&lt; bit); // DDRxn = 0: release to Hi-Z
}
static void od_pull_low(AvrPort *p, uint8_t bit) {
    p-&gt;port &amp;= (uint8_t)~(1u &lt;&lt; bit); // safety guard
    p-&gt;ddr  |= (uint8_t)(1u &lt;&lt; bit);  // DDRxn = 1 -&gt; Output LOW (NMOS ON)
}
static void od_release(AvrPort *p, uint8_t bit) {
    p-&gt;ddr  &amp;= (uint8_t)~(1u &lt;&lt; bit); // DDRxn = 0 -&gt; Input Hi-Z (external R_pu pulls HIGH)
}</code></pre>
<div class="out">== 1. Xung dot bus Push-Pull (Device A = HIGH, Device B = LOW) ==
Gia dinh: VCC = 5.0 V, R_pmos = 25 Ohm, R_nmos = 25 Ohm
Dong ngan mach A -&gt; B = 100.0 mA (vuot 40 mA ABS MAX!), V_bus = 2.50 V (lung lo), P_moi_chan = 250.0 mW

== 2. Bus Open-Drain chung 2 thiet bi (gia lap AVR DDRD/PORTD, R_pu = 4.7 kOhm -&gt; 5.0 V) ==
Thiet bi A  | Thiet bi B  | DDR/PORT A    | DDR/PORT B    | V_bus     | I_keo_len | Logic (Wired-AND)
------------+-------------+---------------+---------------+-----------+-----------+------------------
THA (Hi-Z)  | THA (Hi-Z)  | D=0 P=0       | D=0 P=0       |  5.000 V  |   0.00 mA | HIGH (1)
THA (Hi-Z)  | KEO LOW     | D=0 P=0       | D=1 P=0       |  0.026 V  |   1.06 mA | LOW  (0)
KEO LOW     | THA (Hi-Z)  | D=1 P=0       | D=0 P=0       |  0.026 V  |   1.06 mA | LOW  (0)
KEO LOW     | KEO LOW     | D=1 P=0       | D=1 P=0       |  0.013 V  |   1.06 mA | LOW  (0)

== 3. Giao tiep cheo ap: MCU 5 V (Open-Drain) noi vao bus keo len 3.3 V ==
  Khi MCU 5 V THA (DDR=0, PORT=0)  : V_bus = 3.30 V (chi keo len 3.3 V -&gt; AN TOAN cho chip 3.3 V)
  Khi MCU 5 V KEO (DDR=1, PORT=0)  : V_bus = 0.017 V, I_sink = 0.70 mA -&gt; AN TOAN
  BAY: lo bat PORT=1 khi DDR=1     : MCU 5 V day thang 5.0 V vao rail 3.3 V -&gt; QUA AP chip 3.3 V!</div>
<p>Compare part 1 and part 2: a push-pull collision slams <strong>100.0 mA</strong> through both pins at a broken <code>2.50 V</code> mid-rail level. On the open-drain bus, even when <em>both</em> devices pull LOW at once (fourth row), current stays a gentle <strong>1.06 mA</strong> (split harmlessly between the two NMOS transistors) and the bus drops cleanly to <code>0.013 V</code>!</p>

<h4>4.3 The two hidden edges of real pins: pull-up rise time and ESD phantom powering</h4>
<p>Open-drain has one electrical trade-off you must size carefully: because the wire rises back to HIGH passively through <code>Rpu</code> charging the bus wire capacitance <code>C_bus</code> (<code>t_rise(10–90%) = ln(9) &times; Rpu &times; C_bus &approx; 2.197 &times; Rpu &times; C_bus</code>, from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>), too small an <code>Rpu</code> wastes current while too large an <code>Rpu</code> rounds off fast clock edges until I2C stops working.</p>
<p>And look at one more real-world electrical trap right next to every GPIO pin: <strong>phantom powering (back-powering) through the ESD clamping diode</strong>. Remember the internal diode from every pin up to <code>VCC</code>? If your MCU is switched OFF (<code>VCC = 0 V</code>) while an external powered module still sends a <code>5.0 V</code> signal into a GPIO pin, current flows straight <em>through that tiny ESD diode</em> into the chip’s <code>VCC</code> rail! That can burn the ESD diode, trigger destructive CMOS <em>latch-up</em>, or half-power the chip so it never cleanly resets.</p>
<p>The Node.js script <code>chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code> computes both effects with illustrative assumptions (<code>C_bus = 100 pF</code> at <code>3.3 V</code>; external <code>5.0 V</code> signal with <code>10 &Omega;</code> source impedance hitting an unpowered pin’s <code>0.5 V</code> ESD diode):</p>
<pre><code class="language-javascript">const tRiseNs = Math.log(9) * r * C_BUS_F * 1e9; // 10%-&gt;90% RC rise time
const iMa = ((V_SIG - VF_ESD) / (R_SRC + rSeries)) * 1000; // ESD diode fault current</code></pre>
<div class="out">== 1. Danh doi dien tro keo len Open-Drain (VDD = 3.3 V, C_bus = 100 pF gia dinh) ==
R_pu      | I_sink(LOW) | t_rise(10-90%) | Nhan xet
----------+-------------+----------------+---------------------------------------------------------------
  1000 Oh |     3.30 mA |         220 ns | Dat I2C 400 kHz (&lt;= 300 ns) &amp; 100 kHz; ton dong hon
  2200 Oh |     1.50 mA |         483 ns | Dat I2C 100 kHz (&lt;= 1000 ns), vuot tran 300 ns (400 kHz)
  4700 Oh |     0.70 mA |        1033 ns | Vuot 1000 ns o C_bus nay (chi dat 100 kHz khi C_bus &lt;= 96 pF)
 10000 Oh |     0.33 mA |        2197 ns | Tiet kiem dien, phu hop toc do cham / nut bam (&gt; 1000 ns)
 47000 Oh |     0.07 mA |       10327 ns | Canh len qua cham (&gt; 5 us), de hong bus nhanh!

== 2. Bay cap nguon ma (Phantom Powering) qua diode ESD khi MCU tat nguon (VCC = 0 V) ==
Gia dinh: Tin hieu ngoai V_sig = 5.0 V, Vf_diode_ESD = 0.5 V, noi tro nguon 10 Ohm
R_series  | I_diode_ESD | Trang thai
----------+-------------+-----------------------------------------------------
     0 Oh |   450.00 mA | NGUY HIEM (chay diode ESD / kich latch-up / nuoi nguon ma!)
   220 Oh |    19.57 mA | NGUY HIEM (chay diode ESD / kich latch-up / nuoi nguon ma!)
  1000 Oh |     4.46 mA | CANH BAO (van co the nuoi chip nguon ma khi chip ngu)
  4700 Oh |     0.96 mA | GIAM RUI RO (dong nho &lt;= 1 mA, nen dung buffer cach ly nguon)
 10000 Oh |     0.45 mA | GIAM RUI RO (dong nho &lt;= 1 mA, nen dung buffer cach ly nguon)</div>
<p>Read those rise times closely: under the <code>10–90%</code> RC criterion at <code>C_bus = 100 pF</code>, <code>2.2 k&Omega;</code> (<code>483 ns</code>) passes I2C Standard-mode (<code>100 kHz</code>, ceiling <code>1000 ns</code>) but fails Fast-mode (<code>400 kHz</code>, ceiling <code>300 ns</code>, which needs <code>R &le; ~1.3 k&Omega;</code> at <code>100 pF</code>). Meanwhile, <code>4.7 k&Omega;</code> (<code>1033 ns</code>) already nudges past <code>1000 ns</code> at <code>100 pF</code> and only fits <code>100 kHz</code> on shorter buses (<code>C_bus &le; 96 pF</code>) — never pick <code>4.7 k&Omega;</code> blindly without checking wire capacitance!</p>
<p><strong>Security &amp; fault-resilience angle at the electrical layer.</strong> On deployed IoT products, exposed external headers and shared open-drain lines are real reliability and attack surfaces: (1) a faulty or tampered accessory on an open-drain bus can pull <code>SDA</code>/<code>SCL</code> LOW forever and <em>denial-of-service</em> every other sensor on the bus (a “stuck bus” — you will build recovery routines for it in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">lesson 10.2</a>); (2) driving raw voltage or electrostatic discharge onto an unprotected connector pin can crash or destroy the MCU unless the board places series current-limiting resistors and external TVS/ESD protection diodes at the connector (and disables unused debug pins in production — see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">lesson 14.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting the external pull-up resistor on an open-drain pin, or accidentally setting <code>PORTxn = 1</code> during AVR open-drain emulation.</strong> Without a pull-up resistor, releasing an open-drain pin leaves the wire floating — your logic analyzer or voltmeter sees garbage instead of HIGH. Worse, if you emulate open-drain on a 5 V UNO connected to a 3.3 V bus and call <code>digitalWrite(pin, HIGH)</code> (setting <code>PORTxn = 1</code> while <code>DDRxn = 1</code>), you instantly slam 5 V into the 3.3 V device! Wrap open-drain operations in dedicated helper functions and never mix raw <code>digitalWrite(pin, HIGH)</code> on that pin.</p></div>

<h3>5. Step-by-step hands-on runs on your own computer</h3>
<p>Open a terminal on macOS or Windows (with a C compiler and Node.js 22+) in the lesson workspace and run all five electrical models yourself — every table in this lesson comes straight from these executables:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/01-source-sink-droop chay/emb-7-1-gpio-dien/01-source-sink-droop.c -lm
./chay/emb-7-1-gpio-dien/01-source-sink-droop

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip.c -lm
./chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai.c -lm
./chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/04-open-drain-bus chay/emb-7-1-gpio-dien/04-open-drain-bus.c -lm
./chay/emb-7-1-gpio-dien/04-open-drain-bus

node chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code></pre>

<h3>🔌 Try it in a simulator</h3>
<p>You do <strong>not</strong> need physical hardware to see sourcing, sinking, and open-drain wired-AND work in front of your eyes. Try both browser simulators below — neither requires signing in to run a fresh simulation:</p>

<h4>A. Wokwi (Arduino UNO firmware — new projects run with no login)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (no login needed to run; only saving/sharing requires an account). Add components using the <code>+</code> button and wire them according to this table:</p>
<table>
<thead><tr><th>Component</th><th>Pin / leg</th><th>Connect to</th><th>Electrical role</th></tr></thead>
<tbody>
<tr><td>Red LED 1 (Source demo)</td><td>Anode (+) &rarr; 330 &Omega; resistor &rarr; pin; Cathode (&minus;)</td><td><code>D6</code> (<code>PD6</code>) and <code>GND</code></td><td>Active-HIGH: lights when <code>D6 = HIGH</code> (~8.5 mA sourced)</td></tr>
<tr><td>Green LED 2 (Sink demo)</td><td>Anode (+) &rarr; 330 &Omega; resistor &rarr; <code>5V</code>; Cathode (&minus;)</td><td><code>5V</code> and <code>D7</code> (<code>PD7</code>)</td><td>Active-LOW: lights when <code>D7 = LOW</code> (~8.5 mA sunk)</td></tr>
<tr><td>External pull-up resistor (4.7 k&Omega;)</td><td>One leg to <code>5V</code>, other leg to shared bus</td><td><code>5V</code> &harr; <code>D2</code> (<code>PD2</code>)</td><td>Pulls the shared open-drain wire HIGH when released</td></tr>
<tr><td>Pushbutton (Device B on bus)</td><td>One side to shared bus (<code>D2</code>), other side to <code>GND</code></td><td><code>D2</code> &harr; <code>GND</code></td><td>Simulates a second open-drain device pulling the same wire LOW!</td></tr>
<tr><td>Blue LED 3 (Bus monitor)</td><td>Anode (+) &rarr; 330 &Omega; resistor &rarr; <code>D13</code>; Cathode (&minus;)</td><td><code>D13</code> and <code>GND</code></td><td>Mirrors the real voltage read back on the shared open-drain line <code>D2</code></td></tr>
</tbody>
</table>
<p>Paste the firmware below into Wokwi’s editor (<em>this firmware runs on Wokwi or a real Arduino UNO — its open-drain register helpers match Demo 04 above</em>):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO demo: Source LED (D6), Sink LED (D7),
// and register-level Open-Drain shared bus on D2 (PD2)
static inline void od_d2_init(void) {
  PORTD &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // lock PORTD2 = 0 permanently (never drive 5V!)
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // DDRD2 = 0 -&gt; Hi-Z (4.7k pull-up holds wire HIGH)
}
static inline void od_d2_pull_low(void) {
  PORTD &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // safety guard
  DDRD  |= (uint8_t)(1u &lt;&lt; PD2);   // DDRD2 = 1 -&gt; Output LOW (pulls wire to GND)
}
static inline void od_d2_release(void) {
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // DDRD2 = 0 -&gt; Hi-Z (releases wire safely)
}

void setup() {
  Serial.begin(115200);
  pinMode(6, OUTPUT);   // Red LED: Source (Active-HIGH)
  pinMode(7, OUTPUT);   // Green LED: Sink (Active-LOW)
  pinMode(13, OUTPUT);  // Blue LED: mirrors open-drain bus state
  od_d2_init();
}

void loop() {
  static uint32_t last_ms = 0;
  static uint8_t phase = 0;
  uint32_t now = millis();

  if ((uint32_t)(now - last_ms) &gt;= 1500u) {
    last_ms = now;
    phase = (uint8_t)((phase + 1u) % 4u);

    // Phase 0: both LEDs OFF, bus released
    // Phase 1: Source LED ON (D6=HIGH), bus released
    // Phase 2: Sink LED ON (D7=LOW), bus released
    // Phase 3: both LEDs ON, MCU pulls open-drain bus D2 LOW
    digitalWrite(6, (phase == 1 || phase == 3) ? HIGH : LOW);
    digitalWrite(7, (phase == 2 || phase == 3) ? LOW : HIGH);
    if (phase == 3) od_d2_pull_low();
    else            od_d2_release();

    delayMicroseconds(50);  // let bus settle
    uint8_t bus_high = (PIND &amp; (1u &lt;&lt; PD2)) ? 1u : 0u;
    Serial.print(F("Phase=")); Serial.print(phase);
    Serial.print(F(" | Source(D6)=")); Serial.print((phase == 1 || phase == 3) ? F("ON") : F("OFF"));
    Serial.print(F(" | Sink(D7)=")); Serial.print((phase == 2 || phase == 3) ? F("ON") : F("OFF"));
    Serial.print(F(" | Bus(D2)=")); Serial.println(bus_high ? F("HIGH (released)") : F("LOW (pulled down)"));
  }

  // Continuously mirror physical D2 voltage onto Blue LED (D13)
  uint8_t bus_now = (PIND &amp; (1u &lt;&lt; PD2)) ? 1u : 0u;
  digitalWrite(13, bus_now ? HIGH : LOW);
}</code></pre>
<p><strong>What you will see:</strong> Every 1.5 seconds the circuit cycles through 4 phases. Notice the opposite logic: Red LED 1 turns ON when <code>D6</code> is <code>HIGH</code> (sourcing), while Green LED 2 turns ON when <code>D7</code> is <code>LOW</code> (sinking). Now <strong>press and hold the pushbutton on D2 during Phase 0, 1, or 2</strong>: Blue LED 3 immediately turns OFF and Serial prints <code>Bus(D2)=LOW</code> even though the MCU released D2. Then keep holding the button during Phase 3 when the MCU <em>also</em> pulls D2 LOW: <strong>no short circuit happens</strong> because D2 is true open-drain (<code>DDRD2=1, PORTD2=0</code>)! If you instead had set <code>D2</code> as a push-pull <code>HIGH</code> output and pressed the button to <code>GND</code>, that would be a direct short circuit.</p>

<h4>B. Falstad Circuit Simulator (see the current dots flow — no login)</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (runs straight in your browser, no account needed). Build two mini circuits side by side: (1) a 5 V rail &rarr; 25 &Omega; resistor (modelling internal PMOS) &rarr; 330 &Omega; resistor &rarr; LED &rarr; GND, and hover over the node between the 25 &Omega; and 330 &Omega; resistors to watch <code>VOH</code> drop slightly below 5 V; then change 330 &Omega; to 10 &Omega; and watch the current dots speed up while the pin voltage sags dramatically; (2) wire two SPST switches to GND sharing one common node tied through a <code>4.7 k&Omega;</code> pull-up resistor to 5 V — close either or both switches and watch the wired-AND voltage drop cleanly to 0 V at ~1 mA with zero clash. If you are following FPTU’s IOT102 school labs, you can also replicate the Source/Sink LED pair in <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> and add a simulated multimeter to measure <code>V_pin</code> directly (or measure with a real multimeter if you borrow a hardware kit later).</p>

<h3>How engineering teams handle this in industry</h3>
<ul>
<li><strong>Pin-mux &amp; current-budget spreadsheet at schematic review.</strong> Before a single PCB is ordered, hardware and firmware engineers fill out a pin table listing every GPIO’s direction (push-pull / open-drain / input), steady current, peak current, port group sum, and total package VDD/VSS current — typically derated well below the datasheet’s continuous test condition, never anywhere near Absolute Maximum Ratings.</li>
<li><strong>Safe power-on / reset defaults.</strong> Because MCU pins start as high-impedance inputs during reset and bootloader execution, every MOSFET gate <em>or</em> BJT base driving a heater, pump, or motor gets an external <code>10 k&Omega;</code> pull-down resistor (or pull-up for active-low drivers) so actuators never twitch unexpectedly at boot.</li>
<li><strong>Connector-edge protection.</strong> Any GPIO signal leaving the PCB onto a cable gets a series current-limiting resistor and an external ESD/TVS diode (or a dedicated buffer/optocoupler IC) so a technician’s static spark or a backwards cable cannot kill the main microcontroller.</li>
<li><strong>Explicit open-drain in HAL &amp; code review.</strong> On STM32/ESP32 teams, I2C, 1-Wire, and shared alert lines are strictly configured as hardware open-drain (<code>GPIO_MODE_OUTPUT_OD</code>) in one centralized board-support header; code reviewers reject any mixed push-pull write to a shared bus.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“An engineer connects eight 20 mA LEDs to pins D5–D12 of an ATmega328P, all turned on simultaneously. Total LED current is 160 mA, under the 200 mA chip limit. Is this design safe?”</strong><br><em>Model answer:</em> No. Even though each pin is at 20 mA and total chip current (160 mA + CPU core) is under 200 mA, pins D5–D12 (<code>PD5–PD7</code> and <code>PB0–PB4</code>) all belong to the same ATmega328P port group <code>{B0–B5, D5–D7}</code>, whose datasheet limit is <code>150 mA</code> sourcing (<code>IOH</code>) and <code>100 mA</code> sinking (<code>IOL</code>). Fix it by lowering LED current (e.g., 5–8 mA), splitting pins across port groups, or driving them via transistors / a shift register / LED driver IC.</li>
<li><strong>“Why does I2C require open-drain outputs instead of push-pull, and how do you emulate open-drain on a chip that lacks an open-drain mode bit?”</strong><br><em>Model answer:</em> Multiple devices share the same <code>SDA</code>/<code>SCL</code> wires; with push-pull, one chip driving HIGH while another drives LOW causes a short circuit (bus contention). Open-drain can only pull LOW or release to Hi-Z while an external pull-up lifts the line HIGH (wired-AND). On AVR, keep <code>PORTxn = 0</code> permanently and toggle <code>DDRxn</code>: <code>DDRxn = 1</code> pulls LOW, <code>DDRxn = 0</code> releases to Hi-Z.</li>
<li><strong>“A smart-irrigation board uses an N-MOSFET on a GPIO pin to switch a 12 V pump. Every time the board powers up or resets, the pump jerks ON for half a second. Why, and how do you fix it?”</strong><br><em>Model answer:</em> During reset and bootloader startup, GPIO pins default to high-impedance inputs (Hi-Z), leaving the insulated MOSFET gate floating so stray charge or noise can turn it ON. Adding a <code>10 k&Omega;</code> pull-down resistor directly from Gate to GND holds the MOSFET solidly OFF until firmware configures the pin as an output and intentionally drives it HIGH.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Foundation you built on:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2 Ohm’s law &amp; power</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Inductors, relays &amp; flyback diodes</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3 BJT as a switch</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFETs</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Logic levels &amp; pull-ups</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2 Driving pins through registers</a>.</li>
<li><strong>Where this leads next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Hardware timers &amp; PWM</a> (fast switching of MOSFETs &amp; LEDs) &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Sleep modes &amp; battery life</a> (eliminating pull-up &amp; phantom-power leaks) &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4 DC motors &amp; H-bridges</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">9.6 Relays &amp; high-power loads</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 I2C bus</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">10.5 CAN &amp; 1-Wire</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 ESP32 pins to avoid</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1 Device attack surface</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Fix a failing port-group budget:</strong> open <code>chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip.c</code> and inspect scenario <code>kb_b</code> (8 LEDs on <code>D5–D12</code> at 20 mA sourcing). Without lowering LED brightness below <code>15 mA</code>, move four LEDs to Port C (<code>A0–A3</code>) and recompile/run the binary to see both source groups drop safely below <code>150 mA</code> and total <code>VCC</code> stay under <code>200 mA</code>.</li>
<li><strong>Size a MOSFET for a 3.3 V ESP32:</strong> copy <code>chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai.c</code> (or edit a temporary test copy) changing <code>v_gpio</code> from <code>5.0</code> to <code>3.3</code> and <code>r_gate</code> to <code>330.0</code>. Re-run and note the new gate peak current and steady GPIO draw for the 800 mA mini pump — also note why the MOSFET must be a true 3.3 V logic-level part (<code>Vgs(th)</code> well below 3.3 V).</li>
<li><strong>Test bus capacitance on Open-Drain:</strong> edit <code>C_BUS_F</code> in <code>chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code> from <code>100e-12</code> (100 pF) to <code>300e-12</code> (300 pF, mimicking a long cable) and run <code>node chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code>. Which resistor values still achieve a rise time under <code>1000 ns</code> (required for standard 100 kHz I2C)?</li>
<li><strong>Verify wired-AND on Wokwi:</strong> assemble the 3-LED + 1-button circuit from the <code>🔌</code> section on Wokwi, run it, and hold the D2 button across all four phases to verify both active-HIGH/active-LOW LED polarity and clash-free open-drain behavior.</li>
</ol>
<p><strong>Done when:</strong> your modified <code>02-ngan-sach-dong-chip</code> prints <code>DAT (trong vung an toan)</code> for your relocated 8-LED layout, your 300 pF run of <code>05-open-drain-esd.mjs</code> identifies that only <code>1000 &Omega;</code> (<code>659 ns</code>) stays below <code>1000 ns</code> while <code>2200 &Omega;</code> reaches <code>1450 ns</code>, and your Wokwi Serial Monitor shows <code>Bus(D2)=LOW</code> cleanly whenever the button is held with zero errors.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Push-Pull (totem-pole)</span><span class="v">Standard GPIO output with both an upper PMOS (to VCC) and lower NMOS (to GND), actively driving both HIGH and LOW.</span></div>
<div class="kv"><span class="k">Source (Active-HIGH)</span><span class="v">Output mode where current flows <em>out</em> of the GPIO pin into the external load toward GND.</span></div>
<div class="kv"><span class="k">Sink (Active-LOW)</span><span class="v">Output mode where current flows from external VCC through the load <em>into</em> the GPIO pin to GND.</span></div>
<div class="kv"><span class="k">VOH / VOL droop</span><span class="v">Voltage sag below VCC (or rise above 0 V) caused by load current flowing through the pin’s internal MOSFET resistance.</span></div>
<div class="kv"><span class="k">Absolute Maximum Rating</span><span class="v">Datasheet stress ceiling (40 mA/pin on ATmega328P) beyond which permanent damage may occur — never a continuous design target.</span></div>
<div class="kv"><span class="k">Bus contention</span><span class="v">A direct short circuit created when two push-pull outputs tied to the same wire drive opposite logic levels (HIGH vs LOW).</span></div>
<div class="kv"><span class="k">Open-Drain / Wired-AND</span><span class="v">An output with only a lower NMOS (pull LOW or Hi-Z) plus an external pull-up resistor, allowing safe multi-device wire sharing.</span></div>
<div class="kv"><span class="k">Phantom powering (ESD diode)</span><span class="v">Unintended current flowing from an active signal through a pin’s internal ESD protection diode into an unpowered chip’s VCC rail.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A standard CMOS GPIO pin is a pair of microscopic push-pull MOSFETs guarded by ESD diodes — designed for logic signals and small LEDs, not power loads.</li>
<li><strong>Source</strong> pushes current out of the pin (<code>VOH</code> sags below VCC); <strong>Sink</strong> pulls current into the pin (<code>VOL</code> rises above 0 V), and dropping the LED resistor dumps destructive current and heat straight into the silicon.</li>
<li>Always audit <strong>three</strong> datasheet current limits on ATmega328P (verified in both commercial DS40002061B Table 30-1 p. 323 Notes 3–4 and Automotive Atmel-7810D &sect;28.1–28.2): per pin (<code>20 mA</code> test condition, <code>40 mA</code> ABS MAX), port-group sums (<code>IOL &le; 100 mA</code> across 3 sink groups vs <code>IOH &le; 150 mA</code> across 2 source groups), and whole-chip <code>VCC</code>/<code>GND &le; 200 mA</code> including CPU core current.</li>
<li>For any load above a small indicator LED (relays, LED strips, motors), isolate the GPIO behind a saturated NPN BJT (small loads, with <code>Rb</code> + <code>Rpd</code>) or a logic-level N-MOSFET with <code>Rg</code>, <code>Rpd = 10 k&Omega;</code>, and a flyback diode for inductive coils — never touch 220 V AC directly.</li>
<li>Use <strong>open-drain</strong> plus an external pull-up resistor whenever multiple devices share a wire (I2C, 1-Wire, wired-OR interrupts) or cross voltage domains; on AVR, emulate it cleanly by locking <code>PORTxn = 0</code> and toggling <code>DDRxn</code>.</li>
<li>Size open-drain pull-up resistors to balance sink current against RC rise time (<code>t_r &approx; 2.2 &times; Rpu &times; C_bus</code>), and watch out for phantom powering through ESD diodes when mixing power domains.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Automotive Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Sections 13 (I/O-Ports) and 28.1–28.2 (pages 258–259): primary source for the Automotive <code>VOH/VOL</code> figures and 3-tier current limits (Notes 3 &amp; 4).</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Product Page (Commercial DS40002061B)</span><span class="lc-sub">Official Microchip page for the commercial ATmega328P used on Arduino UNO, linking directly to DS40002061B (Table 30-1, pp. 322–323: Note 3 <code>IOH &le; 150 mA</code>, Note 4 <code>IOL &le; 100 mA</code>).</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF GPIO &amp; RTC GPIO Reference</span><span class="lc-sub">See how a modern 3.3 V MCU exposes hardware open-drain (<code>GPIO_MODE_OUTPUT_OD</code>), selectable drive strength, and input-only pin rules in software.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn — Pull-up Resistors</span><span class="lc-sub">Visual refresher on how external and internal pull-up resistors hold released open-drain lines and button inputs at a clean logic HIGH.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Launch a fresh browser simulation right away to test the Source, Sink, and register-level Open-Drain firmware from this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · GPIO về mặt điện: cấp dòng, hút dòng và giới hạn</span>
<h2>Chân GPIO là tín hiệu điều khiển, không phải nguồn điện — hiểu rõ MOSFET đẩy-kéo, giới hạn dòng 3 tầng, kéo tải qua transistor và chân open-drain trước khi làm cháy chip</h2>
<p class="lead">Ở Chương 6 bạn đã viết được firmware gọn, nhanh và kiểm thử được để bật/tắt bit chân vi điều khiển. Giờ ta bước từ phần mềm quay lại thế giới đồng và silic thật: <strong>về mặt điện, chuyện gì thật sự xảy ra khi một chân xuất HIGH hoặc LOW?</strong> Trong bài này bạn sẽ nhìn thẳng vào tầng đẩy-kéo CMOS bên trong chân chip, tính độ sụt áp và ngân sách dòng 3 tầng theo đúng datasheet ATmega328P, chọn mạch BJT/MOSFET kéo tải nặng an toàn, và nắm vững chân <strong>open-drain</strong> (cực máng hở) giúp nhiều thiết bị dùng chung một dây mà không bị chập — tất cả kiểm chứng bằng 5 chương trình C và Node.js chạy thật cùng mô phỏng Wokwi và Falstad.</p>

<h3>0. Vì sao phải hiểu GPIO về mặt điện — chân chip không phải nguồn điện</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 4.1</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">IOT102 2.2</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">IOT102 4.2</a>: bạn đã cắm LED qua điện trở 220 &Omega;, gọi <code>digitalWrite(pin, HIGH)</code> và đọc lời nhắc ngắn rằng mỗi chân Arduino UNO chịu an toàn 20 mA (tối đa tuyệt đối 40 mA) và cả chip 200 mA. Ở các bài lab nhỏ, câu nhớ nhanh đó có vẻ đủ. Nhưng ngay khi bước sang dự án thật — bật cùng lúc 8 đèn LED sáng rõ, đóng cuộn dây relay 5 V, chạy máy bơm mini, hay nối hai chip chung một đường dây truyền thông — câu nhớ nhanh ấy để lộ rất nhiều điểm mù nguy hiểm.</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy coi chân vi điều khiển như <em>công tắc đèn trên tường đi bằng dây chuông mảnh như sợi tóc</em>, tuyệt đối <strong>không</strong> phải dây cáp đồng to cấp điện cho máy lạnh. Bật công tắc chỉ truyền tín hiệu điều khiển rất nhỏ; cố cắm ấm siêu tốc 1.500 W vào dây chuông sẽ làm chảy dây ngay lập tức. Bên trong ATmega328P, mỗi chân <strong>GPIO</strong> (<em>General-Purpose Input/Output</em> — vào/ra đa năng) được lái bởi hai transistor siêu nhỏ khắc trên silic — chỉ sinh ra để báo mức logic và nuôi LED báo nhỏ, không bao giờ để gánh động cơ hay tải công suất lớn.</p>
<p>Bạn sẽ đụng đúng ranh giới điện này trong những tình huống rất quen:</p>
<ul>
<li><strong>Mượn bộ KIT ở thư viện làm lab IOT102 và đồ án nhóm.</strong> Thấy còi buzzer, cuộn relay 5 V hay động cơ DC mini ghi “5 V”, nhiều bạn nối thẳng vào chân D8 của Arduino UNO vì “chân cũng ra 5 V”. Hậu quả: board bị sụt áp tự reset, chân chip nóng âm ỉ, hoặc chết hẳn một chân không xuất HIGH được nữa — thế là mất tiền đền kit.</li>
<li><strong>Bảng đèn nhiều LED hoặc LED 7 đoạn.</strong> Bạn mở rộng bài dãy 8 LED ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-led-array">IOT102 4.2</a> thành 8 LED sáng <em>cùng lúc</em> trên các chân D5–D12, mỗi LED 20 mA. Tổng dòng là 160 mA — thấp hơn 200 mA của cả chip — nên bạn yên tâm là an toàn. Thực tế, bạn vừa vi phạm <strong>giới hạn theo nhóm cổng</strong> ẩn trong datasheet!</li>
<li><strong>So sánh với backend Node.js.</strong> Trên web như cuongthai.com (Express + PostgreSQL), gọi vượt ngưỡng rate-limit thì server trả mã HTTP <code>429 Too Many Requests</code> và hệ thống vẫn sống. Trên mạch silic, vượt giới hạn dòng hay áp không trả về thông báo lỗi nào: đường dẫn kim loại siêu mảnh và kênh transistor bên trong quá nhiệt, xuống cấp hoặc đứt vĩnh viễn.</li>
<li><strong>Đi thực tập OJT phần cứng/firmware.</strong> Hai module lỡ nối chung một dây bằng ngõ ra đẩy-kéo thông thường, hoặc một cảm biến đang có điện đẩy 5 V vào chân MCU 3,3 V đang tắt nguồn. Mạch không bốc khói ngay, nhưng thiết bị hay treo ngẫu nhiên và rớt bài kiểm định độ bền.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Chạy thử 5 phút trên bàn thấy không bốc khói, chắc đấu thẳng như vậy là ổn.”</strong> Mạch bán dẫn rất ít khi nổ đùng như phim khi bị quá tải vừa phải (ví dụ kéo 35–55 mA từ một chân ATmega328P). Thay vào đó, transistor trong chân nóng vượt chuẩn, điện áp đầu ra bị sụt, và hiện tượng dịch chuyển nguyên tử kim loại (<em>electromigration</em>) âm thầm phá hỏng chip sau vài giờ hoặc vài tuần. Luôn tính dòng và áp đối chiếu datasheet <em>trước</em> khi cấp điện — đừng bao giờ kiểm an toàn bằng mũi ngửi mùi khét.</p></div>

<h3>1. Bên trong một chân GPIO: tầng đẩy-kéo CMOS, cấp dòng (source) và hút dòng (sink)</h3>
<p>Trước khi tính một mili-ampe nào, hãy phóng to vào miếng silic ATmega328P ngay sau một chân kim loại (ví dụ chân D6 trên UNO = <code>PD6</code>). Như bạn đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5 (cổng logic CMOS)</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2 (thanh ghi)</a>, ngõ ra số tiêu chuẩn là một cặp MOSFET <strong>đẩy-kéo</strong> (<em>push-pull</em>, còn gọi là <em>totem-pole</em>) — một MOSFET kênh P phía trên nối lên <code>VCC</code> và một MOSFET kênh N phía dưới nối xuống <code>GND</code> — được bảo vệ bởi hai diode kẹp chống tĩnh điện <strong>ESD</strong> (<em>Electrostatic Discharge</em> — phóng tĩnh điện).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thanh ghi điều khiển</span><span class="lz-v"><code>DDRxn</code> bật hoặc tắt tầng lái ra; <code>PORTxn</code> chọn mở PMOS trên (HIGH) hay NMOS dưới (LOW). Khi <code>DDRxn = 0</code>, cả hai transistor đều NGẮT (ngõ vào trở kháng cao <strong>Hi-Z</strong>).</span></div>
<div class="lz-layer"><span class="lz-k">PMOS phía trên (Đẩy / Source)</span><span class="lz-v">Nối chân ra đường nguồn <code>VCC</code> (5 V trên UNO). Khi dẫn, dòng điện chạy <strong>từ trong chân đi ra ngoài</strong> qua tải về <code>GND</code>.</span></div>
<div class="lz-layer"><span class="lz-k">NMOS phía dưới (Kéo / Sink)</span><span class="lz-v">Nối chân xuống mass <code>GND</code> (0 V). Khi dẫn, dòng điện chạy từ nguồn ngoài qua tải <strong>chảy vào trong chân</strong> rồi thoát xuống <code>GND</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Diode kẹp ESD</span><span class="lz-v">Hai diode siêu nhỏ (từ chân lên <code>VCC</code> và từ <code>GND</code> lên chân) xả nhanh tia tĩnh điện sang đường nguồn — đồng thời giới hạn áp tĩnh trên chân ở mức <code>&minus;0,5 V .. VCC + 0,5 V</code> (datasheet ATmega328P bản Automotive Atmel-7810 rev. 7810D mục 28.1, trừ chân RESET).</span></div>
<div class="lz-layer"><span class="lz-k">Nhánh đọc vào &amp; kéo lên</span><span class="lz-v">Bộ đệm Schmitt đọc sạch mức logic vào <code>PINxn</code>; điện trở kéo lên nội (<code>20–50 k&Omega;</code> trên ATmega328P) bật lên khi <code>DDRxn = 0</code> và <code>PORTxn = 1</code>.</span></div>
</div>

<h4>1.1 Cấp dòng (Source / Active-HIGH) và Hút dòng (Sink / Active-LOW): hai chiều dòng điện</h4>
<p><strong>Liên tưởng đời thường.</strong> Hãy hình dung chân GPIO là một ngã ba ống nước nằm giữa bồn nước trên mái (<code>VCC</code> = 5 V) và cống thoát sàn (<code>GND</code> = 0 V). Mở van trên (<strong>Source — cấp dòng</strong>) sẽ đẩy nước <em>từ trong chân chảy ra ngoài</em> làm quay guồng nước (đèn LED) rồi thoát xuống sàn. Mở van dưới (<strong>Sink — hút dòng</strong>) sẽ thông ra cống thoát sàn, kéo nước từ đường ống ngoài đi qua guồng nước rồi <em>chảy ngược vào chân</em> xuống cống.</p>
<p>Đặt hai kiểu đấu dây cạnh nhau bạn sẽ thấy rõ ngay: bên trái (<strong>Cấp dòng — Source</strong>), dòng đi ra từ PMOS trên trong chip, qua điện trở và LED rồi về GND — ghi <code>HIGH</code> là LED sáng (<strong>tích cực mức cao — Active-HIGH</strong>). Bên phải (<strong>Hút dòng — Sink</strong>), dòng đi từ <code>VCC</code> ngoài qua điện trở và LED, chui vào chân chip rồi qua NMOS dưới về GND — ghi <code>LOW</code> là LED sáng (<strong>tích cực mức thấp — Active-LOW</strong>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cấp dòng (Source / Active-HIGH)</span><span class="lz-t">Chip ĐẨY dòng ra ngoài</span><span class="lz-d"><code>VCC</code> &rarr; PMOS nội &rarr; Chân &rarr; Điện trở &rarr; LED &rarr; <code>GND</code>. Ghi <code>HIGH</code> = SÁNG, <code>LOW</code> = TẮT. Dòng cộng vào ngân sách chân <code>VCC</code> của chip.</span></div>
<div class="lz-step"><span class="lz-k">Hút dòng (Sink / Active-LOW)</span><span class="lz-t">Chip HÚT dòng vào trong</span><span class="lz-d"><code>VCC</code> &rarr; Điện trở &rarr; LED &rarr; Chân &rarr; NMOS nội &rarr; <code>GND</code>. Ghi <code>LOW</code> = SÁNG, <code>HIGH</code> = TẮT. Dòng cộng vào ngân sách chân <code>GND</code> của chip.</span></div>
<div class="lz-step"><span class="lz-k">Vì sao kỹ sư thích Sink</span><span class="lz-t">Ưu thế vật lý &amp; thực chiến</span><span class="lz-d">Nhiều IC logic đời cũ và module cách ly quang (optocoupler) hút dòng khoẻ hơn cấp dòng (kênh NMOS dẫn electron tốt hơn PMOS dẫn lỗ trống), đồng thời cách đấu Sink khớp tự nhiên với ngõ ra open-drain.</span></div>
</div>

<h4>1.2 Vì sao mức HIGH không thật sự là 5,00 V và LOW không thật sự là 0,00 V: hiện tượng sụt áp</h4>
<p>Công tắc lý tưởng có điện trở bằng 0. MOSFET thật trong vi điều khiển thì không: khi dẫn, mỗi MOSFET ngõ ra nhỏ xíu vẫn có nội trở cỡ vài chục ohm. Theo định luật Ohm (<code>V = I &times; R</code>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">bài 1.2</a>), bạn kéo dòng qua chân càng lớn thì điện áp rơi <em>ngay bên trong chip</em> càng nhiều:</p>
<ul>
<li>Ở chế độ <strong>Source</strong>, điện áp đầu ra mức cao <code>VOH</code> (<em>Output High Voltage</em>) bị <strong>sụt xuống dưới</strong> <code>VCC</code>: <code>V_pin = VCC &minus; I &times; R_pmos</code>. Trong datasheet ATmega328P bản Automotive (Atmel-7810 rev. 7810D, mục 28.2), tại <code>VCC = 5 V</code> và dòng thử <code>IOH = 20 mA</code>, hãng đảm bảo <code>VOH &ge; 4,1 V</code> (bản thương mại DS40002061B / Atmel-8271J Bảng 30-1 dùng trên Arduino UNO đảm bảo <code>VOH &ge; 4,2 V</code> ở 85 &deg;C, <code>&ge; 4,1 V</code> ở 105 &deg;C) — gần 1 V có thể biến mất ngay bên trong chân chip!</li>
<li>Ở chế độ <strong>Sink</strong>, điện áp đầu ra mức thấp <code>VOL</code> (<em>Output Low Voltage</em>) bị <strong>dâng lên trên</strong> <code>0 V</code>: <code>V_pin = I &times; R_nmos</code>. Tại <code>VCC = 5 V</code> và <code>IOL = 20 mA</code>, bản Automotive đảm bảo <code>VOL &le; 0,8 V</code> (bản thương mại DS40002061B / Atmel-8271J Bảng 30-1 ở 85 &deg;C: <code>VOL &le; 0,9 V</code>; ở 105 &deg;C: <code>&le; 1,0 V</code>).</li>
<li>Toàn bộ công suất tổn hao trên nội trở đó (<code>P = I&sup2; &times; R_on</code>) biến thẳng thành <strong>nhiệt đốt nóng một chấm silic cực nhỏ</strong>.</li>
</ul>

<h4>1.3 Tính tay điện trở hạn dòng LED và chạy mô hình sụt áp</h4>
<p>Trước khi chạy mã, hãy nhớ nằm lòng công thức GPIO hay bị hỏi nhất cả khi đi phỏng vấn lẫn đi làm — chọn điện trở hạn dòng cho LED (dùng y hệt nhau cho cả đấu Source và Sink):</p>
<div class="callout ok"><p><strong>Công thức chọn điện trở LED:</strong> <code>R = (VCC &minus; Vf) / I_muc_tieu</code>.<br><strong>Ví dụ làm tay:</strong> kéo một LED đỏ (<code>Vf &approx; 2,0 V</code>) từ chân UNO <code>5,0 V</code> với dòng mục tiêu an toàn <code>I_muc_tieu = 10 mA</code> (<code>0,010 A</code>):<br><code>R = (5,0 &minus; 2,0) / 0,010 = 300 &Omega;</code> &rarr; chọn giá trị chuẩn E12 gần nhất phía trên là <strong><code>330 &Omega;</code></strong> &rarr; dòng lý tưởng <code>(5,0 &minus; 2,0) / 330 &approx; 9,1 mA</code> (và khi tính thêm nội trở chân chip ở Demo 01 dưới đây, dòng thực tế hạ nhẹ xuống <code>8,5 mA</code>).</p></div>
<p>Chương trình C <code>chay/emb-7-1-gpio-dien/01-source-sink-droop.c</code> mô phỏng một chân ATmega328P với giả định minh hoạ tuyến tính <code>R_pmos = R_nmos = 25 &Omega;</code> kéo một LED đỏ (<code>Vf = 2,0 V</code>, <code>VCC = 5,0 V</code>) khi giảm dần điện trở hạn dòng từ <code>1000 &Omega;</code> xuống tới <code>0 &Omega;</code> (tình huống “nếu bỏ quên điện trở hạn dòng cho LED thì sao?”). Lưu ý rằng <strong><code>25 &Omega;</code> chỉ là con số minh hoạ</strong> cho dễ nhìn; giới hạn trường hợp xấu nhất trong datasheet nêu trên (<code>VOL &le; 0,8–0,9 V</code>, <code>VOH &ge; 4,1–4,2 V</code> tại <code>20 mA</code>) ứng với khoảng <code>~40–45 &Omega;</code>, nên chip thật — nhất là khi nóng — sẽ sụt áp nhiều hơn bảng dưới đây:</p>
<pre><code class="language-c">const double vcc = 5.0, vf_led = 2.0;
const double r_pmos = 25.0, r_nmos = 25.0;  // gia dinh noi tro MOSFET ben trong chan

// Che do Source: VCC -&gt; PMOS -&gt; chan -&gt; R_ext -&gt; LED -&gt; GND
double i_a      = (vcc - vf_led) / (r_pmos + r_ext);
double v_pin_oh = vcc - i_a * r_pmos;        // VOH bi sut xuong duoi 5.0 V
double p_pin_mw = i_a * i_a * r_pmos * 1000.0;

// Che do Sink:   VCC -&gt; R_ext -&gt; LED -&gt; chan -&gt; NMOS -&gt; GND
double v_pin_ol = i_a * r_nmos;              // VOL bi dang len tren 0.0 V</code></pre>
<div class="out">== 1. Che do CAP DONG (Source / Active-HIGH): VCC -&gt; PMOS -&gt; chan -&gt; R -&gt; LED -&gt; GND ==
Gia dinh: VCC = 5.0 V, Vf_LED = 2.0 V, R_pmos = 25 Ohm
R_ngoai   | I_pin     | V_pin(VOH) | P_trong_pin | Danh gia
----------+-----------+------------+-------------+------------------------------
  1000 Oh |    2.9 mA |    4.93 V  |      0.2 mW | AN TOAN (&lt;= 20 mA dk thu)
   330 Oh |    8.5 mA |    4.79 V  |      1.8 mW | AN TOAN (&lt;= 20 mA dk thu)
   220 Oh |   12.2 mA |    4.69 V  |      3.7 mW | AN TOAN (&lt;= 20 mA dk thu)
   100 Oh |   24.0 mA |    4.40 V  |     14.4 mW | CANH BAO (&gt; 20 mA, sat tran)
    47 Oh |   41.7 mA |    3.96 V  |     43.4 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)
     0 Oh |  120.0 mA |    2.00 V  |    360.0 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)

== 2. Che do HUT DONG (Sink / Active-LOW): VCC -&gt; R -&gt; LED -&gt; chan -&gt; NMOS -&gt; GND ==
Gia dinh: VCC = 5.0 V, Vf_LED = 2.0 V, R_nmos = 25 Ohm
R_ngoai   | I_pin     | V_pin(VOL) | P_trong_pin | Danh gia
----------+-----------+------------+-------------+------------------------------
  1000 Oh |    2.9 mA |    0.07 V  |      0.2 mW | AN TOAN (&lt;= 20 mA dk thu)
   330 Oh |    8.5 mA |    0.21 V  |      1.8 mW | AN TOAN (&lt;= 20 mA dk thu)
   220 Oh |   12.2 mA |    0.31 V  |      3.7 mW | AN TOAN (&lt;= 20 mA dk thu)
   100 Oh |   24.0 mA |    0.60 V  |     14.4 mW | CANH BAO (&gt; 20 mA, sat tran)
    47 Oh |   41.7 mA |    1.04 V  |     43.4 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)
     0 Oh |  120.0 mA |    3.00 V  |    360.0 mW | NGUY HIEM (&gt; 40 mA ABS MAX!)</div>
<p>Hãy nhìn kỹ dòng cuối (<code>R_ngoai = 0 &Omega;</code>). Trên mạch thật, chỉ còn nội trở của chân chip là thứ duy nhất ngăn dòng điện tăng vọt, nên LED vẫn lóe sáng trong khi <strong>dòng gấp 3 lần ngưỡng tối đa tuyệt đối</strong> lao qua chân và xả hàng trăm mili-watt nhiệt vào một chấm bán dẫn! Ngược lại, hãy để ý hai dòng <code>330 &Omega;</code> (<code>8,5 mA</code>) và <code>1000 &Omega;</code> (<code>2,9 mA</code>): LED báo hiện đại chỉ cần <code>3–10 mA</code> là đã sáng rõ mắt, trong khi nhiệt tỏa trong chân chưa tới <code>2 mW</code> và để dư rất nhiều ngân sách dòng cho cả chip.</p>

<h3>2. Giới hạn dòng điện 3 tầng: từng chân, từng nhóm cổng và cả con chip</h3>
<p>Phần lớn người mới chỉ nhớ hai con số: “20 mA mỗi chân, 200 mA cả chip”. Khi mở <strong>datasheet ATmega328P bản Automotive (Atmel-7810 rev. 7810D, mục 28.1 và 28.2, trang 258–259)</strong> và đối chiếu trực tiếp với <strong>bản thương mại (Microchip DS40002061B, 09/2020 — kế thừa trực tiếp Atmel-8271J — mục 29.1/30.1 và Bảng 30-1, trang 308 và 322–323)</strong> dùng trên Arduino UNO, bạn sẽ thấy thực ra có tới <strong>ba cổ chai điện độc lập</strong> lồng vào nhau. Cả hai bản datasheet đều quy định đúng cùng bộ giới hạn dòng 3 tầng dưới đây — gồm <code>&Sigma;IOL &le; 100 mA</code> chia 3 nhóm hút dòng và <code>&Sigma;IOH &le; 150 mA</code> chia 2 nhóm cấp dòng (điểm khác nhỏ về trình bày là bản thương mại DS40002061B đảo thứ tự chú thích — Chú thích 3 là <code>IOH &le; 150 mA</code>, Chú thích 4 là <code>IOL &le; 100 mA</code> — có liệt kê thêm chân <code>ADC6/ADC7/RESET</code> cho vỏ 32 chân, và ghi ngưỡng áp tại 20 mA là <code>VOH &ge; 4,2 V</code> / <code>VOL &le; 0,9 V</code> ở 85 &deg;C hoặc <code>4,1 V / 1,0 V</code> ở 105 &deg;C, so với <code>4,1 V / 0,8 V</code> ở bản Automotive Atmel-7810D).</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy tưởng tượng lưới điện trong nhà bạn: (1) mỗi ổ cắm trên tường chịu một mức riêng (<strong>tầng từng chân</strong>), (2) tất cả ổ cắm trong một phòng ngủ đi chung một aptomat nhánh (<strong>tầng nhóm cổng</strong>), và (3) cả ngôi nhà đi qua một cầu dao tổng ngoài cửa (<strong>tầng cả chip VCC/GND</strong>). Bạn hoàn toàn có thể cắm mỗi ổ dưới mức cho phép <em>và</em> tổng cả nhà dưới cầu dao tổng, nhưng vẫn làm nhảy aptomat phòng ngủ vì dồn hết thiết bị vào chung một phòng!</p>
<p>Bên trong vỏ chip vi điều khiển, các nhánh dây nguồn nhỏ gom một nhóm chân cạnh nhau đi chung một thanh dẫn trước khi nhập vào sợi dây vàng nối ra chân <code>VCC</code> và <code>GND</code> tổng. Quá tải một nhóm cổng sẽ làm nóng nhánh thanh dẫn đó ngay cả khi phần còn lại của chip đang nghỉ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 1 — Giới hạn từng chân (MOSFET lái riêng lẻ)</div><div class="lz-nsub">ATmega328P: điều kiện thử DC <strong>20 mA</strong> ở 5 V (nên thiết kế &le; 15–20 mA liên tục); <strong>40 mA tối đa tuyệt đối</strong> (<em>Absolute Maximum</em> — trần gây hỏng, không dùng làm mức thiết kế!).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 2 — Tổng dòng theo nhóm cổng (nhánh nguồn nội bộ)</div><div class="lz-nsub">Bản thương mại DS40002061B Bảng 30-1 trang 323 chú thích 3 &amp; 4 (và bản Automotive 7810D mục 28.2 chú thích 3 &amp; 4) — <strong>khác nhau giữa chiều hút và chiều cấp!</strong> Tổng hút <code>IOL &le; 100 mA</code> chia 3 nhóm; tổng cấp <code>IOH &le; 150 mA</code> chia 2 nhóm (xem bảng phân nhóm chuẩn bên dưới).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 3 — Tổng dòng cả chip qua VCC / GND (dây nối vỏ chip)</div><div class="lz-nsub">ATmega328P (mục 29.1/30.1 DS40002061B; mục 28.1 7810D): tối đa <strong>200 mA</strong> đi qua chân <code>VCC</code> (lõi CPU + mọi chân cấp dòng) và tối đa <strong>200 mA</strong> đi qua chân <code>GND</code> (lõi CPU + mọi chân hút dòng).</div></div></div>
</div>

<table>
<thead><tr><th>Tầng giới hạn ATmega328P (DS40002061B &amp; Atmel-7810D)</th><th>Phân nhóm chân chính xác (tương ứng trên Arduino UNO)</th><th>Ngưỡng</th><th>Lưu ý quan trọng</th></tr></thead>
<tbody>
<tr><td>Mỗi chân I/O (Tối đa tuyệt đối)</td><td>Bất kỳ chân GPIO đơn lẻ nào</td><td><code>40 mA</code></td><td>Ngưỡng chịu đựng cực hạn (mục 29.1/30.1 DS40002061B; mục 28.1 7810D), <strong>không</strong> phải dòng chạy liên tục</td></tr>
<tr><td>Mỗi chân I/O (Điều kiện thử DC)</td><td>Bất kỳ chân GPIO nào ở <code>VCC = 5 V</code></td><td><code>20 mA</code></td><td>Bản thương mại DS40002061B Bảng 30-1 @ 85 &deg;C: <code>VOH &ge; 4,2 V</code>, <code>VOL &le; 0,9 V</code> (Bản Automotive 7810D mục 28.2: <code>&ge; 4,1 V</code>, <code>&le; 0,8 V</code>)</td></tr>
<tr><td>Nhóm cổng <strong>hút dòng</strong> <code>&Sigma;IOL</code> (DS40002061B Bảng 30-1 tr. 323 chú thích 4; 7810D chú thích 3)</td><td><code>{C0–C5, ADC7, ADC6}</code> (<code>A0–A5</code>) &middot; <code>{B0–B5, D5–D7, XTAL1, XTAL2}</code> (<code>D8–D13, D5–D7</code>) &middot; <code>{D0–D4, RESET}</code> (<code>D0–D4</code>)</td><td><code>&le; 100 mA</code> mỗi nhóm</td><td>Cùng trần 100 mA chia 3 nhóm trên <em>cả</em> DS40002061B lẫn 7810D (<code>ADC6/ADC7/RESET</code> liệt kê rõ trong DS40002061B); chú ý <code>D5–D7</code> chung nhóm với Port B, <em>không</em> chung với <code>D0–D4</code>!</td></tr>
<tr><td>Nhóm cổng <strong>cấp dòng</strong> <code>&Sigma;IOH</code> (DS40002061B Bảng 30-1 tr. 323 chú thích 3; 7810D chú thích 4)</td><td><code>{C0–C5, D0–D4, ADC7, RESET}</code> (<code>A0–A5, D0–D4</code>) &middot; <code>{B0–B5, D5–D7, ADC6, XTAL1, XTAL2}</code> (<code>D8–D13, D5–D7</code>)</td><td><code>&le; 150 mA</code> mỗi nhóm</td><td>2 nhóm 150 mA — khác cả cách gom nhóm lẫn ngưỡng so với chiều hút; tránh nhầm Chú thích 3 (<code>IOH</code>) với Chú thích 4 (<code>IOL</code>)</td></tr>
<tr><td>Cả chip <code>VCC</code> &amp; <code>GND</code></td><td>Tổng dòng qua chân nguồn (tính cả lõi CPU)</td><td><code>&le; 200 mA</code></td><td>Nhớ cộng dòng lõi CPU (cỡ 10–20 mA khi chạy 5 V/16 MHz)</td></tr>
</tbody>
</table>

<p><strong>Còn vi điều khiển 3,3 V hiện đại (ESP32, STM32) thì sao?</strong> Các chip AVR 5 V đời cũ như ATmega328P có chân lái khá khoẻ. Những chip 3,3 V hiện đại sản xuất trên tiến trình nhỏ hơn (như ESP32 hay STM32 ARM Cortex-M) thường có <strong>ngân sách dòng mỗi chân và cả chip chặt hơn</strong>, và ESP32 còn cho phép chỉnh <em>độ khoẻ dòng lái</em> (<em>drive strength</em>) từng chân bằng phần mềm (còn các chân <code>GPIO34–39</code> của ESP32 chỉ là ngõ vào, hoàn toàn không có tầng lái ra). Hãy luôn mở đúng datasheet của con chip bạn dùng — thói quen chuyên nghiệp là chỉ kéo <code>3–8 mA</code> cho LED báo, còn mọi tải lớn hơn đều đưa qua transistor hoặc IC lái riêng.</p>

<h4>2.1 Chạy thật: bắt lỗi vi phạm nhóm cổng ẩn trong bảng tính C</h4>
<p>Chương trình C <code>chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip.c</code> cài đặt đúng luật 3 tầng của datasheet ATmega328P và kiểm toán 4 kịch bản thực tế (với giả định dòng lõi CPU đang chạy là <code>15 mA</code>). Để ý cách dùng <code>enum</code> và <code>struct PinLoad</code> giúp bảng kiểm cực kỳ rõ ràng:</p>
<pre><code class="language-c">typedef enum { DIR_OFF = 0, DIR_SOURCE, DIR_SINK } PinDir;
typedef enum { PORT_B = 0, PORT_C, PORT_D } PortId;

typedef struct {
    const char *arduino_name;
    PortId port;
    uint8_t bit;
    PinDir dir;
    double current_ma;
} PinLoad;

// Phan nhom dung theo ATmega328P DS40002061B Bang 30-1 tr. 323 (Notes 3-4) &amp; 7810D muc 28.2:
if (p.dir == DIR_SINK) {
    if (p.port == PORT_C) sink_c += p.current_ma;
    else if (p.port == PORT_D &amp;&amp; p.bit &lt;= 4) sink_d += p.current_ma;
    else sink_bd += p.current_ma;   // {B0..B5, D5..D7}
} else if (p.dir == DIR_SOURCE) {
    if (p.port == PORT_C || (p.port == PORT_D &amp;&amp; p.bit &lt;= 4)) src_cd += p.current_ma;
    else src_bd += p.current_ma;    // {B0..B5, D5..D7}
}</code></pre>
<div class="out">== A. IOT102 4.2 hieu ung duoi (1 LED sang @ 15 mA) ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=0 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=15 | {B0-B5,D5-D7}=0 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=30 mA | GND=15 mA
  =&gt; KET QUA: DAT (trong vung an toan)

== B. 8 LED cung sang tren D5..D12 (20 mA, Source - bay nhom IOH!) ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=0 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=0 | {B0-B5,D5-D7}=160 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=175 mA | GND=15 mA
  =&gt; KET QUA: KHONG DAT (vuot gioi han datasheet!)

== C. 6 LED cung sang tren D5..D10 (18 mA, Sink - bay nhom IOL!) ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=108 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=0 | {B0-B5,D5-D7}=0 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=15 mA | GND=123 mA
  =&gt; KET QUA: KHONG DAT (vuot gioi han datasheet!)

== D. Thiet ke lai: chia 2 nhom (A0-A3 &amp; D5-D8), 8 mA/LED ==
  Tang 1 (moi chan): vuot 40 mA=0, vuot 20 mA=0
  Tang 2 (nhom IOL &lt;= 100 mA): {C0-C5}=0 | {B0-B5,D5-D7}=0 | {D0-D4}=0 mA
  Tang 2 (nhom IOH &lt;= 150 mA): {C0-C5,D0-D4}=32 | {B0-B5,D5-D7}=32 mA
  Tang 3 (ca chip &lt;= 200 mA, gom I_core=15 mA): VCC=79 mA | GND=15 mA
  =&gt; KET QUA: DAT (trong vung an toan)</div>
<p>Hãy nhìn kỹ Kịch bản B và C — chỉ riêng kết quả này đã đủ chứng minh vì sao phải đọc datasheet! Ở Kịch bản B, từng chân đều đúng <code>20 mA</code> và tổng chân <code>VCC</code> mới là <code>175 mA &lt; 200 mA</code>, nhưng vì 8 đèn nằm hết trên <code>D5–D12</code> nên nhóm cấp dòng <code>{B0–B5, D5–D7}</code> bị dồn tới <code>160 mA &gt; 150 mA</code>! Kịch bản C còn kín đáo hơn: chỉ 6 LED hút <code>18 mA</code> (<code>108 mA</code>) trên <code>D5–D10</code> đã vượt trần nhóm hút <code>100 mA</code>! Kịch bản D giải quyết triệt để bằng cách chia đều đèn sang hai nhóm cổng và dùng điện trở <code>390 &Omega;</code> (<code>~8 mA/LED</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi 40 mA là dòng làm việc bình thường hoặc quên cộng tổng theo nhóm cổng.</strong> Datasheet ghi rõ 40 mA nằm trong mục <em>Absolute Maximum Ratings</em> (giới hạn tuyệt đối): để chip hoạt động ở mức này kéo dài sẽ ảnh hưởng độ bền. Hãy luôn thiết kế dòng liên tục ở mức hoặc dưới điều kiện thử DC (20 mA trên ATmega328P, đẹp nhất là 5–10 mA cho LED) và kiểm đủ cả 3 tầng: từng chân, từng nhóm cổng và tổng VCC/GND có tính cả dòng lõi CPU.</p></div>

<h3>3. Kéo tải lớn an toàn qua transistor, MOSFET và relay</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Đã làm quen ở IOT102 3.2</a>, và đã học sâu cấu tạo linh kiện ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3 (relay &amp; diode dập xung)</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">bài 3.3 (BJT làm công tắc)</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4 (MOSFET)</a>. Ở bài 7.1 này ta tập trung đúng vào <strong>ranh giới điện của chân GPIO</strong>: làm sao để chân vi điều khiển chỉ phải xuất một dòng điều khiển nhỏ xíu, an toàn, còn công tắc ngoài gánh trọn dòng tải lớn và điện áp cao hơn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Chân GPIO chip</span><span class="lz-t">Tín hiệu điều khiển nhỏ</span><span class="lz-d">Chỉ xuất 0 V / 5 V (hoặc 3,3 V) với dòng &lt; 1 mA (MOSFET) hoặc vài mA (BJT). Không bao giờ chạm vào nguồn 12 V hay dòng động cơ.</span></div>
<div class="lz-step"><span class="lz-k">2. Điện trở giao tiếp</span><span class="lz-t"><code>Rb</code> + <code>Rpd</code> hoặc <code>Rg</code> + <code>Rpd</code></span><span class="lz-d"><code>Rb</code> đặt dòng nền bão hoà cho BJT; <code>Rg</code> (vd 220 &Omega;) ghìm xung nạp tụ cổng MOSFET; <code>Rpd</code> (10 k&Omega; từ cực B hoặc cực G xuống GND) ép cả mạch BJT lẫn MOSFET TẮT hẳn trong lúc MCU đang reset ở trạng thái Hi-Z!</span></div>
<div class="lz-step"><span class="lz-k">3. Công tắc công suất</span><span class="lz-t">BJT NPN hoặc N-MOSFET mức logic</span><span class="lz-d">Đóng ngắt phía thấp (<em>low-side switch</em>) nối tải xuống <code>GND</code>. Tự gánh dòng 70 mA tới nhiều ampe trên tấm silic dày của riêng nó.</span></div>
<div class="lz-step"><span class="lz-k">4. Tải + Diode dập xung</span><span class="lz-t">Nguồn riêng + bảo vệ xung ngược</span><span class="lz-d">Mọi tải cảm kháng (cuộn relay, động cơ DC, van điện từ) <strong>bắt buộc</strong> có diode dập xung (<em>flyback diode</em>) mắc ngược song song cuộn dây để triệt xung điện áp ngược khi ngắt.</span></div>
</div>

<h4>3.1 Chạy thật: so sánh BJT và Logic-level MOSFET trên 3 tải thực tế</h4>
<p>Giả sử dự án của bạn cần bật/tắt 3 loại tải nặng dần từ một chân GPIO 5 V: cuộn dây relay 5 V / 70 &Omega; (<code>71,4 mA</code>), dải LED 12 V (<code>300 mA</code>) và máy bơm mini 5 V (<code>800 mA</code>). Chương trình C <code>chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai.c</code> tính chính xác dòng mà chân GPIO phải gánh và nhiệt tỏa trên công tắc cho từng phương án (giả định minh hoạ: BJT ép bão hoà <code>&beta;_sat = 10</code>, <code>Vbe = 0,7 V</code>, <code>Vce(sat) = 0,2 V</code>; N-MOSFET mức logic <code>Rds(on) = 40 m&Omega;</code>, <code>Rg = 220 &Omega;</code>, <code>Rpd = 10 k&Omega;</code>, nội trở chân <code>R_pmos = 25 &Omega;</code>):</p>
<pre><code class="language-c">// BJT ep bao hoa (beta_sat = 10):
double ib_needed_ma = c.i_load_ma / beta_sat;
double rb_max_ohm   = (v_gpio - v_be) / (ib_needed_ma / 1000.0);
double p_bjt_mw     = (v_ce_sat * i_load_a) * 1000.0;

// Logic-level N-MOSFET:
double i_gate_peak_ma   = (v_gpio / (r_gate + r_pmos)) * 1000.0; // xung nap cuc ngan luc bat
double i_gpio_steady_ma = (v_gpio / (r_gate + r_pd)) * 1000.0;   // dong tinh qua Rpd
double p_mos_mw         = (i_load_a * i_load_a * r_ds_on) * 1000.0;</code></pre>
<div class="out">Gia dinh: V_gpio = 5.0 V | BJT: Vbe=0.7 V, Vce_sat=0.2 V, beta_sat=10 | MOSFET: Rds(on)=40 mOhm, Rg=220 Ohm, Rpd=10 kOhm

== Tai: Cuon relay 5V / 70 Ohm [tai cam: can diode flyback song song] (nguon 5 V, dong 71.4 mA) ==
  [Noi thang GPIO]   I_gpio =   71.4 mA -&gt; CHAY CHAN (vuot 40 mA; chua ke xung nguoc/lech ap!)
  [BJT NPN bao hoa]  Ib =   7.1 mA (Rb &lt;=   602 Ohm), P_bjt =  14.3 mW -&gt; DAT (GPIO chiu tot)
  [Logic N-MOSFET]   I_gpio_tinh = 0.49 mA (xung nap dinh 20.4 mA khi bat), P_mos =   0.2 mW -&gt; DAT

== Tai: Dai LED 12V (nguon 12 V, dong 300.0 mA) ==
  [Noi thang GPIO]   I_gpio =  300.0 mA -&gt; CHAY CHAN (vuot 40 mA; chua ke xung nguoc/lech ap!)
  [BJT NPN bao hoa]  Ib =  30.0 mA (Rb &lt;=   143 Ohm), P_bjt =  60.0 mW -&gt; CANH BAO (&gt; 20 mA!)
  [Logic N-MOSFET]   I_gpio_tinh = 0.49 mA (xung nap dinh 20.4 mA khi bat), P_mos =   3.6 mW -&gt; DAT

== Tai: Bom mini 5V [dong co: can diode flyback song song] (nguon 5 V, dong 800.0 mA) ==
  [Noi thang GPIO]   I_gpio =  800.0 mA -&gt; CHAY CHAN (vuot 40 mA; chua ke xung nguoc/lech ap!)
  [BJT NPN bao hoa]  Ib =  80.0 mA (Rb &lt;=    54 Ohm), P_bjt = 160.0 mW -&gt; VUOT 40 mA GPIO! (khong dung BJT don)
  [Logic N-MOSFET]   I_gpio_tinh = 0.49 mA (xung nap dinh 20.4 mA khi bat), P_mos =  25.6 mW -&gt; DAT</div>
<p>Ba bài học thiết kế sắc nét lộ ra ngay từ bảng số chạy thật:</p>
<ol>
<li><strong>Tải nhỏ (~50–150 mA, như cuộn relay hay còi):</strong> một con BJT NPN rẻ tiền (chọn <code>Rb = 470 &Omega;</code> hoặc <code>560 &Omega;</code>, cho <code>(5 &minus; 0,7)/470 &approx; 9,1 mA</code> hoặc <code>(5 &minus; 0,7)/560 &approx; 7,7 mA</code> — tức <code>~8–9 mA</code>, cao hơn an toàn so với ngưỡng bão hoà <code>7,1 mA</code> / <code>Rb &le; 602 &Omega;</code> của Demo 03) là gọn, rẻ và rất an toàn. Giống MOSFET, hãy gắn thêm một điện trở kéo xuống nền <code>Rpd = 10 k&Omega;</code> từ cực B xuống cực E/GND để đảm bảo BJT tắt hẳn khi MCU reset ở trạng thái Hi-Z.</li>
<li><strong>Tải vừa tới nặng (&ge; 200 mA, hoặc kéo từ chân 3,3 V):</strong> BJT đơn đụng trần ngay vì ép bão hoà với <code>&beta;_sat = 10</code> đòi tới <code>30–80 mA</code> dòng nền — vượt quá giới hạn chân GPIO! <strong>N-MOSFET mức logic</strong> (<em>logic-level N-MOSFET</em>) giải quyết triệt để: cực cổng cách điện chỉ rút <code>0,49 mA</code> dòng tĩnh qua điện trở kéo xuống <code>10 k&Omega;</code>, và chỉ tỏa <code>25,6 mW</code> ở <code>800 mA</code> (so với <code>160 mW</code> ở BJT). Và lưu ý: máy bơm mini <code>800 mA</code> là động cơ DC (tải cảm kháng) nên <strong>bắt buộc</strong> phải mắc diode dập xung (flyback) ngược song song hai cực bơm giống như cuộn relay!</li>
<li><strong>Vì sao điện trở cổng <code>Rg = 220 &Omega;</code> quan trọng:</strong> cực cổng MOSFET giống một tụ điện nhỏ đang trống ở nano-giây đầu tiên khi GPIO chuyển lên HIGH. Nếu bỏ <code>Rg</code>, xung nạp đỉnh tức thời có thể vọt quá 40 mA ở mỗi cạnh xung PWM! Thêm <code>Rg = 220 &Omega;</code> ghìm xung đỉnh gọn gàng quanh <code>20,4 mA</code> mà vẫn đóng mở trong phần nhỏ của micro-giây.</li>
</ol>
<div class="callout danger"><p><strong>Nguyên tắc an toàn điện không bao giờ được bỏ qua:</strong> (1) <strong>Không nối thẳng động cơ, van điện từ hay cuộn dây relay vào chân vi điều khiển</strong> — luôn đi qua tầng transistor/MOSFET (hoặc IC cầu H ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>) kèm diode dập xung và nguồn riêng nối chung <code>GND</code>. (2) <strong>Tuyệt đối không tự đụng vào điện lưới 220 V AC</strong> trên breadboard hay khi chưa có người hướng dẫn chuyên môn: hãy dùng module relay cách ly quang đạt chuẩn (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>) hoặc chỉ mô phỏng trên máy tính. (3) Cẩn thận với pin LiPo (không làm chập cực hay xả quá dòng) và xả tĩnh điện tay trước khi cầm chip trần.</p></div>

<h3>4. Chân open-drain: một dây chung, không xung đột và giao tiếp chéo áp</h3>
<p>Từ đầu bài tới giờ, mọi chân ngõ ra ta nói đều là kiểu <strong>đẩy-kéo (push-pull)</strong>: nó chủ động đẩy dây lên <code>VCC</code> (HIGH) <em>và</em> chủ động kéo dây xuống <code>GND</code> (LOW). Kiểu này tuyệt vời khi <strong>một</strong> ngõ ra nói chuyện với một hay nhiều ngõ vào. Giờ hãy đặt câu hỏi “nếu… thì sao?” cực quan trọng: <strong>chuyện gì xảy ra nếu hai thiết bị cần dùng chung ĐÚNG MỘT sợi dây để thay phiên gửi tín hiệu?</strong></p>
<p><strong>Nếu nối thẳng hai chân push-pull vào chung một dây thì sao?</strong> Giả sử Thiết bị A xuất <code>HIGH</code> (PMOS trên nối dây lên 5 V) đúng lúc Thiết bị B xuất <code>LOW</code> (NMOS dưới nối cùng dây đó xuống 0 V). Bạn vừa tạo ra một cú <strong>ngắn mạch trực tiếp</strong> từ 5 V qua PMOS của A đâm thẳng vào NMOS của B xuống GND! Kỹ sư gọi đây là <strong>xung đột bus</strong> (<em>bus contention</em>): dòng ngắn mạch lớn làm hỏng cả hai chân, còn điện áp trên dây treo lửng lơ ở giữa.</p>
<p><strong>Cách giải thiên tài: Open-Drain (cực máng hở — tương đương Open-Collector ở BJT).</strong> Hãy <em>bỏ hẳn</em> MOSFET kênh P phía trên đi! Một chân <strong>open-drain</strong> chỉ có duy nhất MOSFET kênh N phía dưới nối xuống <code>GND</code>. Nó chỉ làm được đúng hai việc:</p>
<ul>
<li><strong>Kéo LOW:</strong> bật NMOS dưới &rarr; kéo chắc sợi dây xuống <code>GND</code> (0 V).</li>
<li><strong>Thả nổi (Hi-Z):</strong> tắt NMOS dưới &rarr; rút hẳn khỏi sợi dây. Vì không có transistor trên, bản thân chân <em>không thể</em> tự đẩy dây lên HIGH — ta lắp một <strong>điện trở kéo lên</strong> (<em>pull-up resistor</em>, <code>Rpu</code>) ở ngoài để nhẹ nhàng nâng dây lên <code>VDD</code> mỗi khi không có ai kéo xuống!</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Hãy nghĩ tới sợi dây kéo báo dừng chạy dọc trần xe buýt, có một lò xo nhỏ ở đầu xe kéo căng lên (chính là điện trở kéo lên). Bất kỳ hành khách nào cũng có thể KÉO dây xuống (LOW) để báo dừng, hoặc THẢ tay (Hi-Z). Dù năm người cùng kéo xuống một lúc cũng chẳng ai giằng co với ai — sợi dây cứ ở trạng thái thấp cho tới khi <em>tất cả mọi người</em> đều thả tay thì lò xo mới kéo nó lên lại! Vì vậy, đường dây chung open-drain tự nhiên tạo thành cổng logic phần cứng <strong>wired-AND</strong> (AND bằng dây): dây chỉ lên HIGH khi Thiết bị A <em>VÀ</em> Thiết bị B <em>VÀ</em> mọi thiết bị khác cùng thả.</p>
<p>Đặt hai sơ đồ cạnh nhau sẽ thấy rõ sự khác biệt ngay: bên trái, hai tầng push-pull ngược chiều tạo thành đường ngắn mạch thẳng từ nguồn xuống mass; bên phải, hai chân open-drain dùng chung một điện trở kéo lên nên nhiều thiết bị có thể kéo LOW cùng lúc mà hoàn toàn không có xung đột dòng.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ứng dụng 1 · Bus nhiều thiết bị</span><span class="lz-v"><strong>I2C</strong> (<code>SDA</code>/<code>SCL</code>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">bài 10.2</a>) và <strong>1-Wire</strong> (cảm biến DS18B20, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">bài 10.5</a>) dùng open-drain để thiết bị chủ và các cảm biến thay phiên nhau (thậm chí giữ xung clock) trên cùng một mạch đồng mà không bao giờ chập.</span></div>
<div class="lz-layer"><span class="lz-k">Ứng dụng 2 · Dây báo ngắt chung</span><span class="lz-v">Nối chân báo lỗi/ngắt tích cực thấp (<code>INT</code>/<code>FAULT</code>) của 4 cảm biến vào chung <em>một</em> chân ngắt của MCU qua một điện trở kéo lên (<em>wired-OR</em> báo lỗi): bất kỳ cảm biến nào có sự cố đều kéo dây xuống LOW đánh thức MCU.</span></div>
<div class="lz-layer"><span class="lz-k">Ứng dụng 3 · Giao tiếp chéo áp</span><span class="lz-v">Vì chân open-drain không bao giờ đẩy điện áp <code>VCC</code> của chính nó ra dây, một MCU 5 V chạy open-drain có thể nói chuyện an toàn trên bus kéo lên 3,3 V (miễn chip 5 V nhận được 3,3 V là HIGH — với ATmega328P ở 5 V, <code>VIH min = 0,6 &times; 5 V = 3,0 V &lt; 3,3 V</code>!).</span></div>
</div>

<h4>4.1 Bên trong chip: giả lập Open-Drain chuẩn trên ATmega328P bằng DDRx và PORTx</h4>
<p>Chip đời mới như STM32 hay ESP32 có sẵn bit phần cứng để chọn chế độ open-drain (ví dụ <code>GPIO_MODE_OUTPUT_OD</code> trong ESP-IDF). Trên ATmega328P, chân GPIO thường chỉ có chế độ đẩy-kéo — nhưng bạn hoàn toàn có thể giả lập <strong>open-drain chuẩn phần cứng</strong> chỉ bằng hai dòng thanh ghi! Nhớ lại Bảng 13-1 datasheet ATmega328P (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>):</p>
<ul>
<li>Khoá <code>PORTxn = 0</code> <strong>cố định</strong> (để PMOS trên <em>không bao giờ</em> bật và pull-up nội không lỡ đẩy 5 V sang bus 3,3 V).</li>
<li>Muốn <strong>kéo LOW</strong>: đặt <code>DDRxn = 1</code> (Output LOW &rarr; bật NMOS dưới kéo dây xuống GND).</li>
<li>Muốn <strong>thả nổi (Hi-Z)</strong>: xoá <code>DDRxn = 0</code> (Input Hi-Z &rarr; ngắt cả hai transistor; điện trở kéo lên ngoài tự kéo dây lên HIGH).</li>
</ul>
<p>Giải thích nhanh cú pháp C ngay tại chỗ cho Demo 04: <code>AvrPort *p</code> là con trỏ trỏ tới <code>struct</code> mô phỏng hai thanh ghi <code>ddr</code> và <code>port</code>; <code>p-&gt;ddr</code> truy cập trường <code>ddr</code> qua con trỏ; còn <code>(uint8_t)~(1u &lt;&lt; bit)</code> tạo mặt nạ đảo bit để xoá đúng 1 bit mà không đụng tới 7 chân còn lại của cổng (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>).</p>

<h4>4.2 Chạy thật: xung đột push-pull so với bus open-drain wired-AND</h4>
<p>Chương trình C <code>chay/emb-7-1-gpio-dien/04-open-drain-bus.c</code> tính trước dòng ngắn mạch khi hai chân push-pull đấu đá nhau, sau đó chạy đủ 4 tổ hợp trạng thái của 2 thiết bị AVR dùng chung bus open-drain <code>4,7 k&Omega;</code> bằng chính các hàm thanh ghi <code>od_pull_low()</code> / <code>od_release()</code>, và kiểm tra ca giao tiếp chéo áp 5 V &harr; 3,3 V:</p>
<pre><code class="language-c">static void od_init(AvrPort *p, uint8_t bit) {
    p-&gt;port &amp;= (uint8_t)~(1u &lt;&lt; bit); // khoa PORTxn = 0: KHONG BAO GIO day 5 V ra day
    p-&gt;ddr  &amp;= (uint8_t)~(1u &lt;&lt; bit); // DDRxn = 0: tha noi Hi-Z
}
static void od_pull_low(AvrPort *p, uint8_t bit) {
    p-&gt;port &amp;= (uint8_t)~(1u &lt;&lt; bit); // khoa an toan
    p-&gt;ddr  |= (uint8_t)(1u &lt;&lt; bit);  // DDRxn = 1 -&gt; Output LOW (bat NMOS)
}
static void od_release(AvrPort *p, uint8_t bit) {
    p-&gt;ddr  &amp;= (uint8_t)~(1u &lt;&lt; bit); // DDRxn = 0 -&gt; Input Hi-Z (R_pu ngoai keo HIGH)
}</code></pre>
<div class="out">== 1. Xung dot bus Push-Pull (Device A = HIGH, Device B = LOW) ==
Gia dinh: VCC = 5.0 V, R_pmos = 25 Ohm, R_nmos = 25 Ohm
Dong ngan mach A -&gt; B = 100.0 mA (vuot 40 mA ABS MAX!), V_bus = 2.50 V (lung lo), P_moi_chan = 250.0 mW

== 2. Bus Open-Drain chung 2 thiet bi (gia lap AVR DDRD/PORTD, R_pu = 4.7 kOhm -&gt; 5.0 V) ==
Thiet bi A  | Thiet bi B  | DDR/PORT A    | DDR/PORT B    | V_bus     | I_keo_len | Logic (Wired-AND)
------------+-------------+---------------+---------------+-----------+-----------+------------------
THA (Hi-Z)  | THA (Hi-Z)  | D=0 P=0       | D=0 P=0       |  5.000 V  |   0.00 mA | HIGH (1)
THA (Hi-Z)  | KEO LOW     | D=0 P=0       | D=1 P=0       |  0.026 V  |   1.06 mA | LOW  (0)
KEO LOW     | THA (Hi-Z)  | D=1 P=0       | D=0 P=0       |  0.026 V  |   1.06 mA | LOW  (0)
KEO LOW     | KEO LOW     | D=1 P=0       | D=1 P=0       |  0.013 V  |   1.06 mA | LOW  (0)

== 3. Giao tiep cheo ap: MCU 5 V (Open-Drain) noi vao bus keo len 3.3 V ==
  Khi MCU 5 V THA (DDR=0, PORT=0)  : V_bus = 3.30 V (chi keo len 3.3 V -&gt; AN TOAN cho chip 3.3 V)
  Khi MCU 5 V KEO (DDR=1, PORT=0)  : V_bus = 0.017 V, I_sink = 0.70 mA -&gt; AN TOAN
  BAY: lo bat PORT=1 khi DDR=1     : MCU 5 V day thang 5.0 V vao rail 3.3 V -&gt; QUA AP chip 3.3 V!</div>
<p>So sánh phần 1 và phần 2: xung đột push-pull đẩy thẳng <strong>100,0 mA</strong> qua cả hai chân cùng mức áp hỏng <code>2,50 V</code> lửng lơ. Trên bus open-drain, ngay cả khi <em>cả hai</em> thiết bị cùng kéo LOW một lúc (dòng thứ tư), dòng chạy qua điện trở kéo lên vẫn chỉ là <strong>1,06 mA</strong> nhẹ nhàng (chia đôi êm ái cho hai NMOS) và dây rơi gọn xuống <code>0,013 V</code>!</p>

<h4>4.3 Hai góc khuất điện của chân thật: thời gian tăng của pull-up và cấp nguồn ma qua diode ESD</h4>
<p>Open-drain có một sự đánh đổi bạn phải tính kỹ: vì đường dây tăng trở lại mức HIGH một cách thụ động nhờ <code>Rpu</code> nạp điện dung ký sinh của đường dây <code>C_bus</code> (<code>t_rise(10–90%) = ln(9) &times; Rpu &times; C_bus &approx; 2,197 &times; Rpu &times; C_bus</code>, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>), nên chọn <code>Rpu</code> quá nhỏ thì hao điện, còn quá lớn thì cạnh lên bị bo tròn làm hỏng giao tiếp tốc độ cao như I2C.</p>
<p>Và còn một cái bẫy điện cực hay gặp ngoài đời ngay sát chân GPIO: <strong>cấp nguồn ma (<em>phantom powering</em> / <em>back-powering</em>) qua diode kẹp ESD</strong>. Nhớ con diode bảo vệ nối từ mỗi chân lên <code>VCC</code> ở Mục 1 không? Nếu vi điều khiển đang tắt nguồn (<code>VCC = 0 V</code>) mà một module ngoài vẫn đang bật nguồn và xuất <code>5,0 V</code> vào chân GPIO, dòng điện sẽ chạy thẳng <em>xuyên qua diode ESD siêu nhỏ đó</em> đổ vào thanh nguồn <code>VCC</code> của chip! Điều này có thể làm cháy diode ESD, kích hoạt hiện tượng chốt ngắn mạch CMOS (<em>latch-up</em>), hoặc nuôi chip lờ mờ khiến nó không bao giờ reset sạch được.</p>
<p>Script Node.js <code>chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code> tính cả hai hiện tượng trên với giả định minh hoạ (<code>C_bus = 100 pF</code> ở <code>3,3 V</code>; tín hiệu ngoài <code>5,0 V</code> có nội trở <code>10 &Omega;</code> đập vào diode ESD <code>0,5 V</code> của chip đang tắt nguồn):</p>
<pre><code class="language-javascript">const tRiseNs = Math.log(9) * r * C_BUS_F * 1e9; // thoi gian tang RC 10% -&gt; 90%
const iMa = ((V_SIG - VF_ESD) / (R_SRC + rSeries)) * 1000; // dong ro qua diode ESD</code></pre>
<div class="out">== 1. Danh doi dien tro keo len Open-Drain (VDD = 3.3 V, C_bus = 100 pF gia dinh) ==
R_pu      | I_sink(LOW) | t_rise(10-90%) | Nhan xet
----------+-------------+----------------+---------------------------------------------------------------
  1000 Oh |     3.30 mA |         220 ns | Dat I2C 400 kHz (&lt;= 300 ns) &amp; 100 kHz; ton dong hon
  2200 Oh |     1.50 mA |         483 ns | Dat I2C 100 kHz (&lt;= 1000 ns), vuot tran 300 ns (400 kHz)
  4700 Oh |     0.70 mA |        1033 ns | Vuot 1000 ns o C_bus nay (chi dat 100 kHz khi C_bus &lt;= 96 pF)
 10000 Oh |     0.33 mA |        2197 ns | Tiet kiem dien, phu hop toc do cham / nut bam (&gt; 1000 ns)
 47000 Oh |     0.07 mA |       10327 ns | Canh len qua cham (&gt; 5 us), de hong bus nhanh!

== 2. Bay cap nguon ma (Phantom Powering) qua diode ESD khi MCU tat nguon (VCC = 0 V) ==
Gia dinh: Tin hieu ngoai V_sig = 5.0 V, Vf_diode_ESD = 0.5 V, noi tro nguon 10 Ohm
R_series  | I_diode_ESD | Trang thai
----------+-------------+-----------------------------------------------------
     0 Oh |   450.00 mA | NGUY HIEM (chay diode ESD / kich latch-up / nuoi nguon ma!)
   220 Oh |    19.57 mA | NGUY HIEM (chay diode ESD / kich latch-up / nuoi nguon ma!)
  1000 Oh |     4.46 mA | CANH BAO (van co the nuoi chip nguon ma khi chip ngu)
  4700 Oh |     0.96 mA | GIAM RUI RO (dong nho &lt;= 1 mA, nen dung buffer cach ly nguon)
 10000 Oh |     0.45 mA | GIAM RUI RO (dong nho &lt;= 1 mA, nen dung buffer cach ly nguon)</div>
<p>Hãy đọc kỹ các mốc thời gian tăng đó: theo tiêu chí <code>10–90%</code> RC ở <code>C_bus = 100 pF</code>, mức <code>2,2 k&Omega;</code> (<code>483 ns</code>) đạt I2C Standard-mode (<code>100 kHz</code>, trần <code>1000 ns</code>) nhưng vượt trần Fast-mode (<code>400 kHz</code>, trần <code>300 ns</code>, vốn đòi hỏi <code>R &le; ~1,3 k&Omega;</code> ở <code>100 pF</code>). Còn <code>4,7 k&Omega;</code> (<code>1033 ns</code>) đã hơi vượt ngưỡng <code>1000 ns</code> tại <code>100 pF</code> và chỉ đạt <code>100 kHz</code> khi bus ngắn hơn (<code>C_bus &le; 96 pF</code>) — đừng bao giờ nhắm mắt chọn <code>4,7 k&Omega;</code> mà quên kiểm tra điện dung đường dây!</p>
<p><strong>Góc bảo mật &amp; độ bền tầng điện trên thiết bị thật.</strong> Trên sản phẩm IoT triển khai ngoài hiện trường, đầu cắm GPIO để hở và đường bus open-drain dùng chung đều là bề mặt tấn công và điểm lỗi thật: (1) một phụ kiện bị hỏng hoặc bị can thiệp trên bus open-drain có thể ghìm <code>SDA</code>/<code>SCL</code> xuống LOW vĩnh viễn để làm tê liệt (từ chối dịch vụ — DoS) toàn bộ các cảm biến khác (lỗi “treo bus”, bạn sẽ viết thuật toán giải cứu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">bài 10.2</a>); (2) đưa điện áp lạ hoặc tia tĩnh điện vào chân cắm không có bảo vệ có thể làm treo hoặc phá hỏng MCU nếu bo mạch không đặt điện trở nối tiếp hạn dòng kèm diode TVS/ESD ngoài ngay mép cổng (và khóa các chân gỡ lỗi không dùng ở bản thương mại — xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">bài 14.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên lắp điện trở kéo lên ngoài cho chân open-drain, hoặc lỡ đặt <code>PORTxn = 1</code> khi giả lập open-drain trên AVR.</strong> Không có điện trở kéo lên, mỗi lần chân open-drain thả ra thì dây bị thả nổi (floating) — mạch đo thấy toàn nhiễu thay vì mức HIGH. Nguy hiểm hơn, nếu bạn giả lập open-drain trên UNO 5 V nối vào bus 3,3 V mà lại lỡ gọi <code>digitalWrite(pin, HIGH)</code> (đặt <code>PORTxn = 1</code> khi <code>DDRxn = 1</code>), bạn lập tức đẩy thẳng 5 V vào chip 3,3 V! Hãy gói thao tác open-drain thành hàm riêng và tuyệt đối không gọi lẫn <code>digitalWrite(pin, HIGH)</code> lên chân đó.</p></div>

<h3>5. Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal trên macOS hoặc Windows (có trình biên dịch C và Node.js 22+) tại thư mục bài học và tự tay chạy cả 5 mô hình điện — mọi bảng số trong bài đều xuất trực tiếp từ các lệnh này:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/01-source-sink-droop chay/emb-7-1-gpio-dien/01-source-sink-droop.c -lm
./chay/emb-7-1-gpio-dien/01-source-sink-droop

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip.c -lm
./chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai.c -lm
./chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-1-gpio-dien/04-open-drain-bus chay/emb-7-1-gpio-dien/04-open-drain-bus.c -lm
./chay/emb-7-1-gpio-dien/04-open-drain-bus

node chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn <strong>chưa cần phần cứng thật</strong> để tận mắt thấy cấp dòng, hút dòng và đường dây chung open-drain wired-AND hoạt động. Hãy thử ngay cả hai công cụ mô phỏng trên trình duyệt dưới đây — cả hai đều chạy dự án mới không cần đăng nhập:</p>

<h4>A. Wokwi (chạy firmware Arduino UNO — tạo dự án mới không cần đăng nhập)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (chạy dự án mới không cần đăng nhập; chỉ khi lưu/chia sẻ mới cần tài khoản). Nhấn nút <code>+</code> thêm linh kiện và đấu dây theo bảng:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân linh kiện</th><th>Nối tới</th><th>Vai trò điện học</th></tr></thead>
<tbody>
<tr><td>LED Đỏ 1 (demo Source)</td><td>Anode (+) &rarr; điện trở 330 &Omega; &rarr; chân; Cathode (&minus;)</td><td><code>D6</code> (<code>PD6</code>) và <code>GND</code></td><td>Active-HIGH: sáng khi <code>D6 = HIGH</code> (cấp dòng ~8,5 mA)</td></tr>
<tr><td>LED Xanh lá 2 (demo Sink)</td><td>Anode (+) &rarr; điện trở 330 &Omega; &rarr; <code>5V</code>; Cathode (&minus;)</td><td><code>5V</code> và <code>D7</code> (<code>PD7</code>)</td><td>Active-LOW: sáng khi <code>D7 = LOW</code> (hút dòng ~8,5 mA)</td></tr>
<tr><td>Điện trở kéo lên ngoài (4,7 k&Omega;)</td><td>Một chân nối <code>5V</code>, chân kia nối dây bus chung</td><td><code>5V</code> &harr; <code>D2</code> (<code>PD2</code>)</td><td>Kéo dây open-drain lên HIGH khi tất cả cùng thả</td></tr>
<tr><td>Nút bấm (giả làm Thiết bị B trên bus)</td><td>Một bên nối dây chung (<code>D2</code>), bên kia nối <code>GND</code></td><td><code>D2</code> &harr; <code>GND</code></td><td>Mô phỏng thiết bị open-drain thứ hai kéo chung dây về LOW!</td></tr>
<tr><td>LED Xanh dương 3 (đèn soi bus)</td><td>Anode (+) &rarr; điện trở 330 &Omega; &rarr; <code>D13</code>; Cathode (&minus;)</td><td><code>D13</code> và <code>GND</code></td><td>Phản chiếu điện áp thật đọc lại được trên đường dây chung <code>D2</code></td></tr>
</tbody>
</table>
<p>Dán đoạn mã firmware sau vào trình soạn thảo của Wokwi (<em>đoạn này chạy trên Wokwi/board thật — logic thanh ghi open-drain giống hệt Demo 04 ở trên</em>):</p>
<pre><code class="language-cpp">// Demo Wokwi Arduino UNO: LED Source (D6), LED Sink (D7),
// va bus chung Open-Drain gia lap thanh ghi tren D2 (PD2)
static inline void od_d2_init(void) {
  PORTD &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // khoa PORTD2 = 0 co dinh (khong bao gio day 5V!)
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // DDRD2 = 0 -&gt; Hi-Z (dien tro 4.7k keo day len HIGH)
}
static inline void od_d2_pull_low(void) {
  PORTD &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // khoa an toan
  DDRD  |= (uint8_t)(1u &lt;&lt; PD2);   // DDRD2 = 1 -&gt; Output LOW (keo day xuong GND)
}
static inline void od_d2_release(void) {
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD2);  // DDRD2 = 0 -&gt; Hi-Z (tha day an toan)
}

void setup() {
  Serial.begin(115200);
  pinMode(6, OUTPUT);   // LED Do: Cap dong Source (Active-HIGH)
  pinMode(7, OUTPUT);   // LED Xanh la: Hut dong Sink (Active-LOW)
  pinMode(13, OUTPUT);  // LED Xanh duong: soi trang thai bus open-drain
  od_d2_init();
}

void loop() {
  static uint32_t last_ms = 0;
  static uint8_t phase = 0;
  uint32_t now = millis();

  if ((uint32_t)(now - last_ms) &gt;= 1500u) {
    last_ms = now;
    phase = (uint8_t)((phase + 1u) % 4u);

    // Pha 0: ca 2 LED TAT, tha bus
    // Pha 1: LED Source SANG (D6=HIGH), tha bus
    // Pha 2: LED Sink SANG (D7=LOW), tha bus
    // Pha 3: ca 2 LED SANG, MCU keo bus open-drain D2 xuong LOW
    digitalWrite(6, (phase == 1 || phase == 3) ? HIGH : LOW);
    digitalWrite(7, (phase == 2 || phase == 3) ? LOW : HIGH);
    if (phase == 3) od_d2_pull_low();
    else            od_d2_release();

    delayMicroseconds(50);  // cho bus on dinh
    uint8_t bus_high = (PIND &amp; (1u &lt;&lt; PD2)) ? 1u : 0u;
    Serial.print(F("Phase=")); Serial.print(phase);
    Serial.print(F(" | Source(D6)=")); Serial.print((phase == 1 || phase == 3) ? F("ON") : F("OFF"));
    Serial.print(F(" | Sink(D7)=")); Serial.print((phase == 2 || phase == 3) ? F("ON") : F("OFF"));
    Serial.print(F(" | Bus(D2)=")); Serial.println(bus_high ? F("HIGH (released)") : F("LOW (pulled down)"));
  }

  // Lien tuc phan chieu dien ap vat ly tren D2 ra LED Xanh duong (D13)
  uint8_t bus_now = (PIND &amp; (1u &lt;&lt; PD2)) ? 1u : 0u;
  digitalWrite(13, bus_now ? HIGH : LOW);
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> Cứ mỗi 1,5 giây mạch đổi qua 4 pha. Để ý cực tính ngược nhau: LED Đỏ 1 sáng khi <code>D6</code> ở <code>HIGH</code> (cấp dòng), còn LED Xanh lá 2 sáng khi <code>D7</code> ở <code>LOW</code> (hút dòng). Giờ hãy <strong>nhấn giữ nút bấm nối D2 ở Pha 0, 1 hoặc 2</strong>: LED Xanh dương 3 tắt ngay và Serial in <code>Bus(D2)=LOW</code> dù MCU đang thả D2. Tiếp tục giữ nút bước sang Pha 3 khi MCU <em>cũng</em> kéo D2 xuống LOW: <strong>hoàn toàn không có chập mạch</strong> vì D2 đang ở open-drain chuẩn (<code>DDRD2=1, PORTD2=0</code>)! Nếu bạn để D2 là push-pull xuất <code>HIGH</code> rồi nhấn nút nối xuống <code>GND</code> thì đó đã là cú ngắn mạch trực tiếp.</p>

<h4>B. Falstad Circuit Simulator (nhìn hạt dòng điện chạy thật — không cần tài khoản)</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (chạy trực tiếp trên trình duyệt, không cần đăng nhập). Vẽ nhanh hai mạch nhỏ cạnh nhau: (1) nguồn 5 V &rarr; điện trở 25 &Omega; (mô phỏng PMOS nội) &rarr; điện trở 330 &Omega; &rarr; LED &rarr; GND, rê chuột lên nút giữa 25 &Omega; và 330 &Omega; bạn sẽ thấy <code>VOH</code> tụt nhẹ dưới 5 V; thử sửa 330 &Omega; thành 10 &Omega; để thấy các chấm dòng điện chạy vù vù còn điện áp chân sụt thê thảm; (2) mắc hai công tắc xuống GND chung một nút rồi kéo lên 5 V qua điện trở <code>4,7 k&Omega;</code> — đóng từng công tắc hoặc đóng cả hai cùng lúc để thấy dây wired-AND hạ gọn về 0 V ở ~1 mA không hề xung đột. Nếu đang theo lab môn IOT102 ở trường, bạn cũng có thể dựng cặp LED Source/Sink này trên <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> kèm đồng hồ vạn năng ảo đo thẳng <code>V_pin</code> (hoặc nếu sau này có bộ kit thật, hãy dùng đồng hồ vạn năng đo trực tiếp độ sụt áp trên chân D6 khi đổi điện trở từ 1 k&Omega; xuống 220 &Omega;).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bảng phân chân &amp; ngân sách dòng (<em>Pin-mux &amp; Current Budget</em>) khi review sơ đồ.</strong> Trước khi đặt làm mạch in PCB, kỹ sư phần cứng và firmware cùng soát bảng liệt kê từng chân: kiểu lái (push-pull / open-drain / input), dòng tĩnh, dòng đỉnh, tổng theo nhóm cổng và tổng cả vỏ chip VDD/VSS — thường hạ định mức (<em>derating</em>) thấp hơn hẳn điều kiện thử liên tục của datasheet, không bao giờ thiết kế sát trần <em>Absolute Maximum</em>.</li>
<li><strong>Trạng thái an toàn lúc cấp nguồn / reset.</strong> Vì chân MCU khởi động ở chế độ ngõ vào trở kháng cao (Hi-Z) trong lúc reset và chạy bootloader, mọi cực cổng MOSFET <em>hoặc</em> cực nền BJT điều khiển bơm, lò sưởi hay động cơ đều bắt buộc có điện trở kéo xuống <code>10 k&Omega;</code> ngoài (hoặc kéo lên với mạch tích cực thấp) để thiết bị không giật cục khi bật nguồn.</li>
<li><strong>Bảo vệ mép đầu cắm (<em>connector-edge protection</em>).</strong> Mọi đường GPIO đi ra dây cáp ngoài bo mạch đều qua điện trở nối tiếp hạn dòng và diode bảo vệ ESD/TVS ngoài (hoặc IC đệm/cách ly quang) để tia tĩnh điện hay cắm ngược dây không làm chết vi điều khiển chính.</li>
<li><strong>Khai báo tường minh open-drain trong lớp HAL và code review.</strong> Ở các đội làm STM32/ESP32, chân I2C, 1-Wire và đường báo lỗi chung được cấu hình cứng chế độ open-drain phần cứng (<code>GPIO_MODE_OUTPUT_OD</code>) trong đúng một tệp cấu hình board duy nhất; người review sẽ chặn ngay mọi lệnh ghi push-pull lẫn vào bus chung.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Một kỹ sư nối 8 LED mỗi con 20 mA vào chân D5–D12 của ATmega328P và bật sáng cùng lúc. Tổng dòng LED là 160 mA, nhỏ hơn giới hạn 200 mA của chip. Thiết kế này có an toàn không?”</strong><br><em>Gợi ý trả lời:</em> Không. Dù từng chân là 20 mA và tổng cả chip (160 mA + dòng lõi CPU) vẫn dưới 200 mA, nhưng 8 chân D5–D12 (<code>PD5–PD7</code> và <code>PB0–PB4</code>) đều thuộc cùng một nhóm cổng <code>{B0–B5, D5–D7}</code> của ATmega328P với giới hạn datasheet là <code>150 mA</code> khi cấp dòng (<code>IOH</code>) và <code>100 mA</code> khi hút dòng (<code>IOL</code>). Cách sửa: giảm dòng mỗi LED xuống 5–8 mA, chia bớt sang nhóm cổng khác, hoặc dùng transistor / IC dịch bit / IC lái LED chuyên dụng.</li>
<li><strong>“Vì sao bus I2C bắt buộc dùng ngõ ra open-drain thay vì push-pull? Nếu chip không có chế độ open-drain phần cứng (như AVR) thì giả lập bằng thanh ghi thế nào?”</strong><br><em>Gợi ý trả lời:</em> Vì nhiều thiết bị dùng chung dây <code>SDA</code>/<code>SCL</code>; nếu dùng push-pull mà một chip xuất HIGH còn chip kia xuất LOW sẽ gây ngắn mạch (xung đột bus). Open-drain chỉ kéo LOW hoặc thả nổi Hi-Z nhờ điện trở kéo lên ngoài nâng mức HIGH (wired-AND). Trên AVR, ta khoá cố định <code>PORTxn = 0</code> và điều khiển bằng <code>DDRxn</code>: <code>DDRxn = 1</code> để kéo LOW, <code>DDRxn = 0</code> để thả nổi Hi-Z.</li>
<li><strong>“Bo mạch tưới cây dùng N-MOSFET nối vào chân GPIO để đóng máy bơm 12 V. Cứ mỗi lần bật nguồn hoặc reset, máy bơm lại giật chạy nửa giây rồi mới tắt. Nguyên nhân là gì và sửa phần cứng ra sao?”</strong><br><em>Gợi ý trả lời:</em> Trong lúc reset và bootloader chạy, chân GPIO mặc định ở trạng thái ngõ vào trở kháng cao (Hi-Z), làm cực cổng cách điện của MOSFET bị thả nổi nên điện tích dư hoặc nhiễu tự kích mở MOSFET. Cách sửa chuẩn là gắn thêm một điện trở kéo xuống <code>10 k&Omega;</code> nối thẳng từ cực Gate xuống GND để ghìm MOSFET tắt hẳn cho tới khi firmware chủ động xuất HIGH.</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Nền tảng đã học trước:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2 Định luật Ohm &amp; công suất</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Cuộn cảm, relay &amp; diode dập xung</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3 Transistor BJT làm công tắc</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Mức logic &amp; điện trở kéo</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2 Điều khiển chân bằng thanh ghi</a>.</li>
<li><strong>Mở đường cho các bài tiếp theo:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Timer phần cứng &amp; PWM</a> (đóng ngắt nhanh MOSFET và LED) &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Chế độ ngủ &amp; tuổi thọ pin</a> (diệt dòng rò pull-up và cấp nguồn ma) &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4 Động cơ DC &amp; cầu H</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">9.6 Relay &amp; tải lớn</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 Bus I2C</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">10.5 CAN &amp; 1-Wire</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 Các chân nên tránh trên ESP32</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1 Bề mặt tấn công thiết bị</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Sửa lỗi quá tải nhóm cổng:</strong> mở <code>chay/emb-7-1-gpio-dien/02-ngan-sach-dong-chip.c</code>, xem kịch bản <code>kb_b</code> (8 LED trên <code>D5–D12</code>, mỗi con 20 mA cấp dòng). Giữ nguyên độ sáng tối thiểu <code>15 mA</code> mỗi LED, hãy chuyển 4 LED sang Port C (<code>A0–A3</code>), biên dịch lại và chạy để thấy cả hai nhóm cấp dòng đều tụt gọn dưới <code>150 mA</code> và tổng <code>VCC</code> dưới <code>200 mA</code>.</li>
<li><strong>Tính mạch MOSFET cho ESP32 3,3 V:</strong> tạo bản sao tạm từ <code>chay/emb-7-1-gpio-dien/03-tinh-mach-keo-tai.c</code>, đổi <code>v_gpio</code> từ <code>5.0</code> sang <code>3.3</code> và <code>r_gate</code> sang <code>330.0</code>. Chạy lại để đọc dòng nạp đỉnh cổng và dòng tĩnh GPIO khi lái máy bơm mini 800 mA — đồng thời giải thích vì sao lúc này bắt buộc phải chọn MOSFET mức logic 3,3 V (có ngưỡng mở <code>Vgs(th)</code> thấp hơn hẳn 3,3 V).</li>
<li><strong>Khảo sát điện dung dây trên bus Open-Drain:</strong> sửa biến <code>C_BUS_F</code> trong <code>chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code> từ <code>100e-12</code> (100 pF) lên <code>300e-12</code> (300 pF, mô phỏng dây cáp dài) rồi chạy <code>node chay/emb-7-1-gpio-dien/05-open-drain-esd.mjs</code>. Những giá trị điện trở nào vẫn giữ thời gian tăng dưới <code>1000 ns</code> (chuẩn I2C 100 kHz)?</li>
<li><strong>Kiểm chứng wired-AND trên Wokwi:</strong> lắp mạch 3 LED + 1 nút bấm ở mục <code>🔌</code> trên Wokwi, chạy thử và nhấn giữ nút ở D2 qua đủ 4 pha để thấy rõ sự khác biệt Active-HIGH/Active-LOW và bus open-drain không bị chập.</li>
</ol>
<p><strong>Đạt khi:</strong> bản sửa <code>02-ngan-sach-dong-chip</code> in <code>DAT (trong vung an toan)</code> cho bố trí 8 LED mới; bản chạy <code>300 pF</code> của <code>05-open-drain-esd.mjs</code> chỉ ra được chỉ còn <code>1000 &Omega;</code> (<code>659 ns</code>) dưới <code>1000 ns</code> trong khi <code>2200 &Omega;</code> lên tới <code>1450 ns</code>; và Serial Monitor trên Wokwi báo <code>Bus(D2)=LOW</code> sạch sẽ mỗi khi giữ nút mà không có lỗi ngắn mạch.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Push-Pull (ngõ ra đẩy-kéo)</span><span class="v">Ngõ ra GPIO chuẩn gồm cả PMOS phía trên (lên VCC) và NMOS phía dưới (xuống GND), chủ động xuất cả HIGH lẫn LOW.</span></div>
<div class="kv"><span class="k">Source (cấp dòng / Active-HIGH)</span><span class="v">Chế độ dòng điện đi <em>từ trong chân GPIO ra ngoài</em> qua tải về GND.</span></div>
<div class="kv"><span class="k">Sink (hút dòng / Active-LOW)</span><span class="v">Chế độ dòng điện đi từ VCC ngoài qua tải rồi <em>chảy vào trong chân GPIO</em> xuống GND.</span></div>
<div class="kv"><span class="k">VOH / VOL droop (sụt áp / dâng áp chân)</span><span class="v">Điện áp chân bị tụt dưới VCC (hoặc dâng trên 0 V) do dòng tải chạy qua nội trở MOSFET trong chip.</span></div>
<div class="kv"><span class="k">Absolute Maximum Rating (giới hạn tuyệt đối)</span><span class="v">Ngưỡng chịu đựng cực hạn trong datasheet (40 mA/chân trên ATmega328P), vượt qua dễ hỏng chip — không dùng làm mức thiết kế.</span></div>
<div class="kv"><span class="k">Bus contention (xung đột bus)</span><span class="v">Tình trạng ngắn mạch xảy ra khi hai chân push-pull nối chung một dây lại xuất ngược mức logic (HIGH đấu với LOW).</span></div>
<div class="kv"><span class="k">Open-Drain / Wired-AND (cực máng hở)</span><span class="v">Ngõ ra chỉ có NMOS dưới (kéo LOW hoặc thả Hi-Z) kết hợp điện trở kéo lên ngoài, cho phép nhiều thiết bị dùng chung một dây an toàn.</span></div>
<div class="kv"><span class="k">Phantom powering (cấp nguồn ma qua diode ESD)</span><span class="v">Dòng điện rò từ tín hiệu ngoài đi xuyên qua diode bảo vệ tĩnh điện của chân vào đường VCC của chip đang tắt nguồn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một chân GPIO CMOS tiêu chuẩn là cặp MOSFET đẩy-kéo siêu nhỏ được bọc diode ESD — chỉ sinh ra cho tín hiệu logic và LED nhỏ, không phải nguồn kéo tải.</li>
<li><strong>Source</strong> đẩy dòng ra ngoài (<code>VOH</code> tụt dưới VCC); <strong>Sink</strong> hút dòng vào trong (<code>VOL</code> dâng trên 0 V), và quên điện trở LED sẽ xả dòng quá tải cùng hàng trăm mW nhiệt trực tiếp vào silic.</li>
<li>Luôn kiểm đủ <strong>3 tầng</strong> dòng trên ATmega328P (đối chiếu khớp ở cả bản thương mại DS40002061B Bảng 30-1 tr. 323 chú thích 3–4 lẫn bản Automotive Atmel-7810D mục 28.1–28.2): từng chân (điều kiện thử <code>20 mA</code>, trần tuyệt đối <code>40 mA</code>), tổng nhóm cổng (hút <code>IOL &le; 100 mA</code> chia 3 nhóm khác cấp <code>IOH &le; 150 mA</code> chia 2 nhóm) và tổng cả chip <code>VCC</code>/<code>GND &le; 200 mA</code> tính cả dòng lõi CPU.</li>
<li>Với mọi tải lớn hơn LED báo (relay, dải LED, động cơ), luôn cách ly chân GPIO qua BJT NPN bão hoà (tải nhỏ, kèm <code>Rb</code> + <code>Rpd</code>) hoặc N-MOSFET mức logic kèm <code>Rg</code>, <code>Rpd = 10 k&Omega;</code> và diode dập xung cho tải cảm — tuyệt đối không tự đụng điện lưới 220 V.</li>
<li>Dùng chân <strong>open-drain</strong> kèm điện trở kéo lên ngoài mỗi khi nhiều thiết bị dùng chung một dây (I2C, 1-Wire, báo ngắt chung) hoặc giao tiếp chéo áp; trên AVR có thể giả lập chuẩn bằng cách khoá <code>PORTxn = 0</code> và bật/tắt <code>DDRxn</code>.</li>
<li>Chọn giá trị điện trở kéo lên open-drain cần cân bằng giữa dòng hút và thời gian tăng RC (<code>t_r &approx; 2,2 &times; Rpu &times; C_bus</code>), đồng thời phòng bẫy cấp nguồn ma qua diode ESD khi nối các mạch khác nguồn.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P bản Automotive (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Mục 13 (I/O-Ports) và 28.1–28.2 (trang 258–259): nguồn trực tiếp cho thông số <code>VOH/VOL</code> bản Automotive và bộ giới hạn dòng 3 tầng (chú thích 3 &amp; 4).</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Trang sản phẩm Microchip ATmega328P (bản thương mại DS40002061B)</span><span class="lc-sub">Trang chính thức của Microchip cho chip ATmega328P thương mại trên Arduino UNO, dẫn thẳng tới DS40002061B (Bảng 30-1, tr. 322–323: chú thích 3 <code>IOH &le; 150 mA</code>, chú thích 4 <code>IOL &le; 100 mA</code>).</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GPIO của Espressif ESP-IDF (ESP32)</span><span class="lc-sub">Xem cách một vi điều khiển 3,3 V hiện đại cấu hình open-drain phần cứng (<code>GPIO_MODE_OUTPUT_OD</code>), chỉnh độ khoẻ dòng lái và quản lý chân chỉ-vào bằng phần mềm.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn — Điện trở kéo lên (Pull-up Resistors)</span><span class="lc-sub">Minh hoạ trực quan cách điện trở kéo lên ngoài và nội giữ dây open-drain hoặc nút bấm ở mức HIGH sạch sẽ.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Mở ngay board Arduino UNO ảo trên trình duyệt để chạy thử mạch Source, Sink và bus Open-Drain thanh ghi của bài học.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Hardware timers and PWM|||7.2 — Timer phần cứng và PWM",
      slug: "emb-7-2-timer-pwm",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc ngoại vi timer phần cứng bên trong vi điều khiển: bộ đếm TCNT, bộ chia tần prescaler, thanh ghi so sánh OCR/ICR, Fast PWM và Phase-Correct PWM, cùng cách tính và điều khiển PWM chuẩn xác cho LED (hiệu chỉnh gamma), động cơ DC (im lặng 25 kHz) và servo (Timer1 16-bit 50 Hz).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Hardware timers and PWM</span>
<h2>A hardware timer is a tireless silicon clockmaker — master counters, prescalers, compare registers, and PWM for LEDs, DC motors, and servos without stalling your CPU</h2>
<p class="lead">In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a> you learned how a GPIO pin switches current safely through MOSFETs and drivers. Now we answer the next core question of embedded engineering: <strong>how does a microcontroller generate rock-solid, microsecond-accurate pulses and dim LEDs, spin motors, or aim servos while the CPU is busy doing other work?</strong> In this lesson you will open the lid on the ATmega328P’s three hardware timers, calculate prescalers and <code>OCR/ICR</code> registers without overflowing 16-bit math, compare Fast PWM against Phase-Correct PWM tick by tick, and engineer dedicated PWM setups for smooth gamma-corrected LEDs, silent 25 kHz DC motors, and jitter-free 50 Hz servos — all verified with five real C and Node.js programs plus Wokwi and Falstad simulations.</p>

<h3>0. Why hardware timers exist: software timing drifts, silicon counters never blink</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Already learned in IOT102 5.1</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">IOT102 5.3</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">IOT102 6.3</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a>: you called <code>analogWrite(pin, 0..255)</code> to fade LEDs, attached a servo with <code>Servo.h</code>, and saw a quick warning that Timer0 runs <code>millis()</code> while <code>Servo</code> takes over Timer1 and breaks PWM on pins 9 and 10. In introductory labs, those library calls feel like magic black boxes. The moment you build a real robot, smart lamp, or industrial controller, that black box breaks down fast.</p>
<p><strong>Everyday analogy.</strong> Imagine you are cooking three dishes at once in a busy kitchen. If you stare at a wall clock counting seconds in your head so you can flip a steak every 30 seconds (<em>software polling</em> or <code>delay()</code>), the moment someone rings the doorbell or you chop onions, you lose count and burn the steak. A <strong>hardware timer</strong> is a dedicated mechanical kitchen timer clipped to the stove: you set the gear ratio (<strong>prescaler</strong>), turn the dial to the alarm mark (<strong>compare register</strong>), and walk away. Even while your hands are completely occupied with other tasks, the kitchen timer ticks relentlessly on its own gears and flips the switch at the exact microsecond.</p>
<p>You run straight into hardware timer realities in everyday projects and engineering work:</p>
<ul>
<li><strong>School IOT102 capstone &amp; mini robot car.</strong> You drive two DC motors with <code>analogWrite()</code> on an Arduino UNO and hear an annoying high-pitched whine at low speed, then you add <code>#include &lt;Servo.h&gt;</code> for an ultrasonic scanner and suddenly one wheel stops responding because <code>Servo</code> silently hijacked Timer1 (pins D9 and D10)!</li>
<li><strong>Smartphone video flicker &amp; jerky LED fades.</strong> Your linear 8-bit <code>analogWrite()</code> LED fade jumps visibly in the dark, and when you film your project demo on a phone camera, dark scrolling bands appear across the LED because the PWM frequency is too low.</li>
<li><strong>Node.js backend parallel.</strong> In <a href="/courses/nodejs">Node.js</a> (like your cuongthai.com Express server), <code>setInterval(fn, 10)</code> runs inside a single-threaded event loop — if a heavy JSON parse or synchronous call blocks the loop for 40 ms, your 10 ms timer slips completely. Inside an MCU, a hardware timer is an <strong>independent digital circuit</strong> running in parallel with the CPU core: even if your <code>loop()</code> stalls for 500 ms, the hardware PWM pin keeps toggling with nanosecond precision.</li>
<li><strong>OJT &amp; commercial hardware.</strong> Whether you move from AVR to ESP32 (LEDC/MCPWM) or STM32 (TIM1–TIM14), the register names change slightly, yet the exact same three-block engine — <em>prescaler &rarr; counter &rarr; compare/reload</em> — powers everything from drone ESCs and 4-pin PC fans to switching power supplies.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — “<code>analogWrite(pin, 128)</code> outputs a true steady 2.5 V analog voltage.”</strong> No! An Arduino UNO has <strong>no DAC</strong> (Digital-to-Analog Converter). Pin <code>~9</code> only ever outputs <code>0 V</code> or <code>5 V</code> — it just switches between them hundreds or thousands of times per second. An LED or motor smooths those pulses naturally (your eye’s persistence of vision or the motor’s coil inductance and mechanical inertia), which is why it <em>acts</em> like half brightness or half speed. If you feed raw PWM directly into a sensitive analog circuit expecting smooth 2.5 V, it sees a violent 5 V square wave unless you pass it through a low-pass RC filter (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">lesson 8.4</a>).</p></div>

<h3>1. Inside a hardware timer: counter, prescaler, and compare match</h3>
<p>Let us zoom directly into the silicon peripheral block sitting beside the CPU core inside the ATmega328P (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">lesson 5.1</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>). A hardware timer is remarkably simple once you separate its four cooperating blocks:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Clock source (<code>f_CPU</code>)</span><span class="lz-v">On Arduino UNO, the ceramic resonator/crystal ticks at <code>16,000,000 Hz</code> (16 MHz) — one tick every <code>62.5 ns</code>. Way too fast for human-scale milliseconds without dividing down.</span></div>
<div class="lz-layer"><span class="lz-k">2. Prescaler (<code>N</code>)</span><span class="lz-v">A hardware gear-reduction divider controlled by Clock Select bits (<code>CSx2:0</code>). On ATmega328P Timer0/1 it divides <code>f_CPU</code> by <code>1, 8, 64, 256, or 1024</code> (Timer2 also offers <code>32</code> and <code>128</code>), slowing ticks down to <code>f_tick = f_CPU / N</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. Counter register (<code>TCNTx</code>)</span><span class="lz-v">An unsigned binary counter (<code>0..255</code> for 8-bit Timer0/2; <code>0..65535</code> for 16-bit Timer1) that increments (or counts up-and-down) by 1 on every prescaled tick. When it hits its ceiling (<strong>TOP</strong>), it wraps back to <strong>BOTTOM</strong> (<code>0</code>) and raises an overflow flag (<code>TOVx</code>).</span></div>
<div class="lz-layer"><span class="lz-k">4. Comparator &amp; Output Pin (<code>OCRx</code>, <code>ICRx</code>, <code>OCx</code>)</span><span class="lz-v">A hardware digital comparator constantly checks <code>TCNTx == OCRx</code> every tick. On a match, the <strong>Waveform Generator</strong> directly flips the dedicated hardware output pin (<code>OC0A/B</code>, <code>OC1A/B</code>, <code>OC2A/B</code>) or resets <code>TCNTx</code> — with <strong>zero CPU instructions</strong>!</span></div>
</div>
<p>Notice what happens once firmware configures those registers: the CPU core can go back to reading buttons, parsing Serial packets, or even sleeping, while the prescaler, counter, comparator, and physical output pin run autonomously in silicon at full hardware precision.</p>

<h4>1.1 The ATmega328P’s three hardware timers — and who already owns them on Arduino UNO</h4>
<p>Before you touch a single timer register on an Arduino UNO, memorize this ownership map from the Microchip ATmega328P datasheet (Atmel-7810 rev. 7810D, Chapters 14, 15, and 17) and the Arduino core (<code>wiring.c</code>):</p>
<table>
<thead><tr><th>Hardware Timer</th><th>Width (<code>TCNT</code>)</th><th>Prescalers (<code>N</code>)</th><th>Hardware PWM pins (AVR / UNO)</th><th>Arduino core default mode &amp; frequency</th><th>Libraries / functions that own it</th></tr></thead>
<tbody>
<tr><td><strong>Timer0</strong></td><td>8-bit (<code>0..255</code>)</td><td><code>1, 8, 64, 256, 1024</code></td><td><code>OC0A</code> = <code>PD6</code> (<strong>D6</strong>)<br><code>OC0B</code> = <code>PD5</code> (<strong>D5</strong>)</td><td>Fast PWM, <code>N = 64</code> &rarr; <strong><code>976.56 Hz</code></strong></td><td><code>millis()</code>, <code>micros()</code>, <code>delay()</code> — <strong>avoid modifying Timer0</strong> unless you accept breaking Arduino time functions!</td></tr>
<tr><td><strong>Timer1</strong></td><td><strong>16-bit</strong> (<code>0..65535</code>)</td><td><code>1, 8, 64, 256, 1024</code></td><td><code>OC1A</code> = <code>PB1</code> (<strong>D9</strong>)<br><code>OC1B</code> = <code>PB2</code> (<strong>D10</strong>)</td><td>8-bit Phase-Correct PWM, <code>N = 64</code> &rarr; <strong><code>490.20 Hz</code></strong></td><td><code>Servo.h</code>, <code>TimerOne</code> — your best workhorse for custom 50 Hz servo, 25 kHz motor, or 12-bit LED PWM</td></tr>
<tr><td><strong>Timer2</strong></td><td>8-bit (<code>0..255</code>)</td><td><code>1, 8, 32, 64, 128, 256, 1024</code></td><td><code>OC2A</code> = <code>PB3</code> (<strong>D11</strong>)<br><code>OC2B</code> = <code>PD3</code> (<strong>D3</strong>)</td><td>8-bit Phase-Correct PWM, <code>N = 64</code> &rarr; <strong><code>490.20 Hz</code></strong></td><td><code>tone()</code> (and many IR remote libraries) — calling <code>tone()</code> disables PWM on <strong>D3 and D11</strong></td></tr>
</tbody>
</table>
<p>Notice two mysteries from IOT102 immediately click into place: (1) why only pins <code>3, 5, 6, 9, 10, 11</code> have the <code>~</code> symbol on the UNO silkscreen — those are the exact six physical pins wired inside the silicon to <code>OC0A/B</code>, <code>OC1A/B</code>, and <code>OC2A/B</code>; and (2) why Arduino’s default PWM frequency is <strong>976.56 Hz</strong> on D5/D6 (Timer0 Fast PWM) yet <strong>490.20 Hz</strong> on D3/D9/D10/D11 (Timer1/Timer2 Phase-Correct PWM)!</p>

<h4>1.2 Prescaler trade-off and the 16-bit overflow trap (run it for real)</h4>
<p>Choosing a prescaler <code>N</code> is always a tug-of-war between <strong>time resolution</strong> (how small one tick <code>t_tick = N / f_CPU</code> is) and <strong>maximum period</strong> (how long until the counter overflows). To hit an exact target frequency <code>f_target</code> in CTC or Fast PWM mode with programmable <code>TOP</code>, remember that counting from <code>0</code> through <code>TOP</code> inclusive takes <strong><code>TOP + 1</code> ticks</strong>, giving the golden timer equation:</p>
<div class="callout ok"><p><strong>Golden Fast PWM / CTC frequency equation:</strong> <code>f_out = f_CPU / (N &times; (TOP + 1))</code> &hArr; <strong><code>TOP = f_CPU / (N &times; f_target) &minus; 1</code></strong>.<br><strong>Rule:</strong> choose the <strong>smallest prescaler <code>N</code></strong> whose resulting <code>TOP</code> still fits inside your timer’s bit width (<code>&le; 255</code> for 8-bit, <code>&le; 65535</code> for 16-bit). Smaller <code>N</code> gives you a larger <code>TOP</code>, which means finer duty-cycle resolution!</p></div>
<p><strong>What if your calculated <code>TOP</code> exceeds 65,535 and you assign it straight into a 16-bit register?</strong> Remember the real-world disaster of <strong>Ariane 5 Flight 501 (June 4, 1996)</strong> (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">ESA Inquiry Board report</a>), where converting a 64-bit floating-point horizontal velocity into a 16-bit signed integer triggered an unhandled overflow exception that shut down the guidance computer and forced the rocket to self-destruct seconds after liftoff. <strong>Note the difference in mechanism:</strong> on Ariane 5, an unhandled overflow exception crashed the software; in C with <code>uint16_t</code>, the hardware/compiler silently truncates the upper bits (modulo 65,536), which is treacherous precisely because there is no crash or runtime error at all — stuffing <code>1,999,999</code> into a 16-bit register silently turns your <code>1 Hz</code> timer into a wild <code>58.96 Hz</code> oscillation!</p>
<p>The C program <code>chay/emb-7-2-timer-pwm/01-bo-dem-prescaler.c</code> computes the complete ATmega328P prescaler table, checks five real firmware targets (including that exact 16-bit truncation trap), and proves Arduino UNO’s two default PWM frequencies:</p>
<pre><code class="language-c">// Compute TOP = f_CPU / (N * f_target) - 1 and guard against register overflow
uint32_t max_reg = (ds[i].bits == 8) ? 255u : 65535u;
double top_exact = (F_CPU_HZ / ((double)ds[i].prescaler * ds[i].f_target_hz)) - 1.0;
long long top_round = llround(top_exact);

if (top_round &lt; 0 || (uint64_t)top_round &gt; max_reg) {
    uint16_t bi_cat = (uint16_t)top_round; // silent 16-bit wraparound trap!
    double f_sai = F_CPU_HZ / ((double)ds[i].prescaler * ((double)bi_cat + 1.0));
}</code></pre>
<div class="out">== 1. Danh doi Prescaler tren ATmega328P (f_CPU = 16 MHz) ==
N     | f_tick        | t_tick (us) | Tran 8-bit (256) | Tran 16-bit (65536)
------+---------------+-------------+------------------+--------------------
   1  | 16000000.00 Hz |    0.0625 us |       0.0160 ms  |          4.096 ms
   8  | 2000000.00 Hz |    0.5000 us |       0.1280 ms  |         32.768 ms
  64  |  250000.00 Hz |    4.0000 us |       1.0240 ms  |        262.144 ms
 256  |   62500.00 Hz |   16.0000 us |       4.0960 ms  |       1048.576 ms
1024  |   15625.00 Hz |   64.0000 us |      16.3840 ms  |       4194.304 ms

== 2. Tinh TOP = f_CPU / (N * f_target) - 1 cho 5 bai toan thuc te ==

[1] CTC 1 ms (1000 Hz) - Timer0 8-bit (f_muc_tieu = 1000.0 Hz, N = 64, 8-bit)
  TOP = 249 (hop le &lt;= 255) | f_thuc = 1000.000 Hz | sai so = 0.0000%

[2] CTC 1 s (1 Hz) - Timer1 N=8 (TRAN!) (f_muc_tieu = 1.0 Hz, N = 8, 16-bit)
  TOP ly thuyet = 1999999 -&gt; VUOT TRAN 16-bit (max 65535)!
  BAY neu ghi thang vao uint16_t: bi cat con 33919 -&gt; f_thuc = 58.96 Hz (SAI BET!)

[3] CTC 1 s (1 Hz) - Timer1 N=256 (f_muc_tieu = 1.0 Hz, N = 256, 16-bit)
  TOP = 62499 (hop le &lt;= 65535) | f_thuc = 1.000 Hz | sai so = 0.0000%

[4] Servo 50 Hz - Timer1 Mode 14 N=8 (f_muc_tieu = 50.0 Hz, N = 8, 16-bit)
  TOP = 39999 (hop le &lt;= 65535) | f_thuc = 50.000 Hz | sai so = 0.0000%

[5] Dong co im lang 25 kHz - Timer1 N=1 (f_muc_tieu = 25000.0 Hz, N = 1, 16-bit)
  TOP = 639 (hop le &lt;= 65535) | f_thuc = 25000.000 Hz | sai so = 0.0000%

== 3. Vi sao analogWrite() mac dinh tren Arduino UNO co 2 tan so khac nhau ==
  Timer0 (D5, D6)   : Fast PWM 8-bit, N=64          -&gt; f = 16M / (64 * 256) = 976.56 Hz (T = 1.024 ms)
  Timer1 (D9, D10)  : Phase-Correct PWM 8-bit, N=64 -&gt; f = 16M / (64 * 510) = 490.20 Hz (T = 2.040 ms)
  Timer2 (D3, D11)  : Phase-Correct PWM 8-bit, N=64 -&gt; f = 16M / (64 * 510) = 490.20 Hz (T = 2.040 ms)</div>
<p>Study cases <code>[2]</code>–<code>[5]</code> closely — those four numbers are gold you will reuse on every AVR project: <code>TOP = 249</code> at <code>N = 64</code> gives an exact <code>1.000 ms</code> tick; <code>TOP = 62,499</code> at <code>N = 256</code> gives an exact <code>1.000 Hz</code> heartbeat; <code>TOP = 39,999</code> at <code>N = 8</code> gives an exact <code>50.000 Hz</code> servo frame at <code>0.5 µs</code> per tick; and <code>TOP = 639</code> at <code>N = 1</code> gives an exact <code>25,000.000 Hz</code> silent motor PWM with 640 discrete speed steps — all with <strong>0.0000% frequency error</strong>!</p>

<h3>2. Frequency, duty cycle, and PWM modes: Fast PWM vs Phase-Correct PWM</h3>
<p>A <strong>PWM</strong> (<em>Pulse Width Modulation</em>) signal is defined by just two independent numbers:</p>
<ul>
<li><strong>Frequency <code>f_PWM = 1 / T</code> (Hz):</strong> how many times per second the full cycle repeats (<code>T</code> is the period). Set by the prescaler <code>N</code>, the ceiling <code>TOP</code>, and the counting mode (sawtooth vs triangle).</li>
<li><strong>Duty cycle <code>D = t_ON / T</code> (0%–100%):</strong> the fraction of each period spent at <code>HIGH</code> (controlled by the compare register <code>OCR</code>). The <strong>average voltage</strong> over one cycle is <code>V_avg = D &times; V_HIGH</code> (for example, 30% duty on a 5 V pin delivers <code>1.5 V</code> average power — though the instantaneous wire voltage is still jumping between <code>0 V</code> and <code>5 V</code>!).</li>
</ul>
<p>Hardware timers support four fundamental operating modes that you will see in almost every MCU datasheet (AVR, STM32, ESP32):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mode 1 · Normal</span><span class="lz-t">Free-running counter</span><span class="lz-d"><code>TCNT</code> counts <code>0 &rarr; MAX</code> (255 or 65535) and wraps to <code>0</code>. Great for measuring elapsed time or generating simple overflow ticks.</span></div>
<div class="lz-step"><span class="lz-k">Mode 2 · CTC</span><span class="lz-t">Clear Timer on Compare</span><span class="lz-d"><code>TCNT</code> counts <code>0 &rarr; OCRxA</code> then resets to <code>0</code>. Used for exact periodic interrupts (e.g. 1 ms system tick, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>) or exact square-wave tones (<code>f = f_CPU / (2 &times; N &times; (OCR + 1))</code>).</span></div>
<div class="lz-step"><span class="lz-k">Mode 3 · Fast PWM</span><span class="lz-t">Sawtooth ramp (single-slope)</span><span class="lz-d"><code>TCNT</code> climbs <code>0 &rarr; TOP</code> and snaps straight back to <code>0</code>. Highest frequency (<code>f = f_CPU / (N &times; (TOP + 1))</code>) — ideal for LED dimming, DC motor speed, power converters, and 50 Hz servos.</span></div>
<div class="lz-step"><span class="lz-k">Mode 4 · Phase-Correct</span><span class="lz-t">Triangle ramp (dual-slope)</span><span class="lz-d"><code>TCNT</code> counts <code>0 &rarr; TOP &rarr; 0</code> symmetrically. Roughly half the frequency (<code>f = f_CPU / (2 &times; N &times; TOP)</code>), keeps pulse centers aligned as duty changes — preferred in motor-control bridges and clean 0% turn-off.</span></div>
</div>
<p><strong>Why does Phase-Correct PWM exist if Fast PWM is twice as fast?</strong> Look at what happens when you widen or narrow a pulse: in Fast PWM, the rising edge is always pinned at <code>BOTTOM</code> while only the falling edge shifts right — so the pulse’s <em>center of gravity</em> shifts in phase. In Phase-Correct PWM, both edges move inward/outward symmetrically around the peak/valley, keeping the phase constant and reducing electromagnetic noise and torque harmonics in multi-phase motor drives — plus Phase-Correct PWM genuinely outputs <code>0.00%</code> at <code>OCR = 0</code> without any hardware spike!</p>
<p><strong>Quick register snapshot — configuring CTC mode for an exact 1 ms tick (a classic interview question):</strong> in Demo 01 above we calculated <code>TOP = 249</code> at <code>N = 64</code> on 8-bit Timer0 for an exact <code>1,000 Hz</code> (<code>1.000 ms</code>) CTC period. In bare-metal AVR C, loading that prescaler, mode, and compare register takes just five lines:</p>
<pre><code class="language-c">// Illustrative AVR register setup: Timer0 CTC 1 ms (1000 Hz, N = 64, TOP = 249)
TCCR0A = (1u &lt;&lt; WGM01);                // Mode 2: CTC (TOP = OCR0A), clears WGM00
TCCR0B = 0u;                           // stop clock while loading registers
TCNT0  = 0u;                           // reset counter to 0
OCR0A  = 249u;                         // 250 ticks * 4 us/tick = 1.000 ms
TCCR0B = (1u &lt;&lt; CS01) | (1u &lt;&lt; CS00);  // prescaler N = 64 (CS02:0 = 011) -&gt; start</code></pre>
<p><em>Note:</em> this is an <strong>illustrative bare-metal register snippet</strong> (remember from Section 1.1 that on Arduino UNO, Timer0 normally backs <code>millis()</code> and <code>delay()</code>). Every <code>1.000 ms</code>, hardware resets <code>TCNT0</code> to <code>0</code> and raises the compare-match flag <code>OCF0A</code> — enabling the timer interrupt (<code>TIMSK0</code>) and writing the <code>ISR(TIMER0_COMPA_vect)</code> handler is covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>. (For Demo 01’s <code>1 Hz</code> heartbeat on 16-bit Timer1, the exact same pattern applies: set CTC Mode 4 with <code>WGM12 = 1</code>, load <code>OCR1A = 62499u</code>, and select <code>N = 256</code> with <code>CS12 = 1</code>.)</p>

<h4>2.1 Run it for real: Fast PWM vs Phase-Correct tick by tick, the <code>OCR = 0</code> spike, and Double Buffering</h4>
<p>Two datasheet details catch almost every beginner off guard when they switch from <code>analogWrite()</code> to raw registers:</p>
<ol>
<li><strong>The Fast PWM <code>OCR = 0</code> narrow spike (ATmega328P datasheet &sect;14.7.3 &amp; &sect;15.9.3):</strong> in non-inverting Fast PWM (<code>COMx1:0 = 10</code>), hardware sets the pin HIGH at <code>BOTTOM</code> (<code>TCNT = 0</code>) and clears it on the clock tick <em>after</em> <code>TCNT == OCR</code>. That means the pin stays HIGH for <strong><code>OCR + 1</code> ticks</strong>! Even when you write <code>OCR = 0</code>, the pin still emits a 1-tick HIGH glitch (<code>1 / 256 = 0.39%</code> duty) every period — an LED glows dimly instead of turning completely off! (Arduino’s <code>analogWrite(pin, 0)</code> hides this quirk by silently calling <code>digitalWrite(pin, LOW)</code> instead of writing <code>OCR = 0</code>.)</li>
<li><strong>Double Buffering (shadow register):</strong> in PWM modes, when your code writes a new value to <code>OCR</code> halfway through a cycle, the hardware does <em>not</em> jam it straight into the live comparator. Instead it stores it in a hidden <strong>shadow buffer</strong> and transfers it cleanly at <code>BOTTOM</code> (Fast PWM) or <code>TOP</code> (Phase-Correct). Without double buffering, lowering <code>OCR</code> below the current <code>TCNT</code> causes the counter to miss the match entirely, forcing a dangerous 100%-duty full-power spike!</li>
</ol>
<p>The C simulator <code>chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc.c</code> steps an AVR timer tick by tick so you can see all three behaviors directly on screen (<code>#</code> = HIGH, <code>_</code> = LOW):</p>
<pre><code class="language-c">// Fast PWM non-inverting: HIGH for TCNT = 0..OCR (OCR+1 ticks), LOW for OCR+1..TOP
int out_fast = (t &lt;= ocr) ? 1 : 0;

// Phase-Correct non-inverting: clear on up-count match, set on down-count match
if (ocr == 0)           out = 0;
else if (ocr &gt;= top)    out = 1;
else if (up &amp;&amp; t == ocr)  out = 0; // clear while counting UP
else if (!up &amp;&amp; t == ocr) out = 1; // set while counting DOWN</code></pre>
<div class="out">== 1. So sanh dang song tung nhip (TOP = 7, OCR = 3, non-inverting) ==
Fast PWM (rang cua, chu ky = 8 tick):
  TCNT : 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 
  OUT  : # # # # _ _ _ _ # # # # _ _ _ _ 
  -&gt; Duty Fast PWM = 4/8 = 50.00%

Phase-Correct PWM (tam giac doi xung, chu ky = 14 tick):
  TCNT : 0 1 2 3 4 5 6 7 6 5 4 3 2 1 
  OUT  : # # # _ _ _ _ _ _ _ _ # # # 
  -&gt; Duty Phase-Correct = 6/14 = 42.86% (tan so bang 0.57x Fast PWM)

== 2. Bay gai 1 tick o OCR = 0 tren Timer 8-bit (TOP = 255) ==
OCR  | Fast PWM (OCR+1)/256 | Phase-Correct (OCR/255) | Ghi chu
-----+----------------------+-------------------------+-------------------------------------
  0  |               0.39%  |                  0.00%  | Fast PWM CON GAI 1 TICK (0.39%), KHONG TAT HAN!
  1  |               0.78%  |                  0.39%  | 
 64  |              25.39%  |                 25.10%  | 
127  |              50.00%  |                 49.80%  | Fast PWM dat dung 50.00% o OCR=127
128  |              50.39%  |                 50.20%  | 
254  |              99.61%  |                 99.61%  | 
255  |             100.00%  |                100.00%  | Ca 2 dat 100.00% (luon HIGH)

== 3. Vi sao PWM can Double Buffering khi doi OCR giua chu ky (TOP = 7) ==
Kich ban: chu ky 1 OCR=5, tai TCNT=4 firmware doi OCR xuong 2.
  Khong dem (loi): ########|###_____| &lt;- Chu ky 1 dinh 100% (LO MATCH!)
  Co dem (chuan) : ######__|###_____| &lt;- Chu ky 1 tron 6/8, chu ky 2 gon 3/8</div>
<p>Look at Part 3: just one line shows why hardware double buffering saves motors and MOSFETs from sudden full-power jolts. And notice one subtle AVR-specific detail for <strong>16-bit Timer1 registers</strong> (<code>TCNT1</code>, <code>OCR1A</code>, <code>ICR1</code>): because the ATmega328P data bus is 8 bits wide, writing a 16-bit register actually takes two instructions using a shared internal <code>TEMP</code> byte latch. The C compiler handles the required byte order automatically when you write <code>OCR1A = 2999;</code> — but if an interrupt service routine (ISR) also touches a 16-bit Timer1 register in the middle of that two-byte access, it corrupts <code>TEMP</code>! You will learn how to guard shared registers atomically with critical sections in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting to clear Arduino’s default <code>TCCR1A</code>/<code>TCCR1B</code> bits before configuring Timer1, or forgetting <code>DDRB</code>!</strong> Before your <code>setup()</code> even starts, Arduino’s hidden <code>init()</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a>) already sets <code>TCCR1A = (1 &lt;&lt; WGM10)</code> and <code>TCCR1B = (1 &lt;&lt; CS11) | (1 &lt;&lt; CS10)</code>. If you configure Mode 14 using <code>|=</code> without first writing <code>TCCR1A = 0; TCCR1B = 0;</code>, the leftover <code>WGM10 = 1</code> silently turns Mode 14 into Mode 15 (<code>TOP = OCR1A</code>) and leftover <code>CS10 = 1</code> keeps prescaler 64 instead of 8! And even with perfect timer registers, if you forget <code>DDRB |= (1 &lt;&lt; PB1)</code>, the pin stays an input and outputs flat 0 V. Always zero <code>TCCR1A/B</code> first and set the pin’s <code>DDR</code> bit to output.</p></div>

<h3>3. PWM in the real world: LEDs, DC motors, and servos need completely different settings</h3>
<p>One of the biggest beginner misconceptions is thinking “PWM is PWM — just call <code>analogWrite()</code> for everything.” In reality, LEDs, DC motors, and hobby servos respond to <strong>completely different physical properties</strong> of a PWM wave:</p>
<table>
<thead><tr><th>Actuator</th><th>What it cares about</th><th>Recommended PWM frequency</th><th>Resolution needed</th><th>Electrical &amp; firmware key point</th></tr></thead>
<tbody>
<tr><td><strong>LED</strong> (indicator / lamp / RGB)</td><td>Duty cycle (<code>0–100%</code>) &rarr; perceived brightness</td><td>&ge; 200 Hz (no eye flicker); <strong>1–4 kHz+</strong> (no phone camera banding)</td><td><strong>10–12 bit</strong> if using Gamma correction (8-bit steps visibly in the dark)</td><td>Always use a current-limiting resistor (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>); apply Gamma ~2.2 curve</td></tr>
<tr><td><strong>DC Motor</strong> (wheel / fan / pump)</td><td>Duty cycle (<code>0–100%</code>) &rarr; average torque / speed</td><td><strong>20–25 kHz</strong> (above human hearing ~20 kHz, low MOSFET switching loss)</td><td>8–10 bit (<code>256–1000</code> steps is plenty)</td><td><strong>NEVER direct to GPIO!</strong> Use logic-level MOSFET + <code>Rg</code> + <code>Rpd</code> + flyback diode or H-bridge (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>)</td></tr>
<tr><td><strong>Hobby Servo</strong> (SG90 / MG996R)</td><td><strong>Absolute pulse width</strong> (<code>~1.0–2.0 ms</code>) inside a <code>20 ms</code> frame (only <code>5–10%</code> duty!)</td><td><strong>50 Hz</strong> (exact <code>20 ms</code> period)</td><td><strong>16-bit timer</strong> (<code>0.5–1 &mu;s</code> tick); 8-bit timer is far too coarse!</td><td>Separate 5 V power supply + common <code>GND</code>; clamp angles to prevent mechanical stall (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-5-servo-stepper">lesson 9.5</a>)</td></tr>
</tbody>
</table>

<h4>3.1 LED dimming: why 8-bit gamma banding happens and how 12-bit Timer1 fixes it</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">In IOT102 5.3</a>, the “Beyond the syllabus” box introduced a crucial biological fact: the human eye perceives brightness logarithmically, so linear duty steps look like a harsh jump from <code>0 &rarr; 20</code> and almost frozen from <code>200 &rarr; 255</code>. Applying a gamma curve (commonly <code>duty = (level / 255)^2.2</code>) fixes the perceived speed — <strong>but creates a hidden math problem on an 8-bit timer!</strong></p>
<p>Run <code>chay/emb-7-2-timer-pwm/03-pwm-led-gamma.c</code> to see what quantization does to an 8-bit timer (<code>TOP = 255</code>) versus configuring 16-bit Timer1 as a 12-bit Fast PWM generator (<code>N = 1, ICR1 = 4095</code> &rarr; <code>f_PWM = 16 MHz / 4096 = 3,906.25 Hz</code>, completely flicker-free even on phone video):</p>
<pre><code class="language-c">static uint16_t gamma_to_ocr(uint8_t level, uint16_t top, double gamma) {
    if (level == 0) return 0;
    double norm = (double)level / 255.0;
    double corrected = pow(norm, gamma);
    long val = lround(corrected * (double)top);
    return (uint16_t)(val &gt; top ? top : val);
}</code></pre>
<div class="out">== 1. Bang do sang LED: Tuyen tinh vs Gamma 2.2 (Timer 8-bit vs Timer1 12-bit) ==
Muc mat | Tuyen tinh 8-bit | Gamma 2.2 (8-bit, 0..255) | Gamma 2.2 (12-bit, 0..4095)
--------+------------------+---------------------------+----------------------------
  0/255 |    0 (  0.00%)  |    0 (  0.00%)           |    0 (  0.00%)
  4/255 |    4 (  1.57%)  |    0 (  0.00%)           |    0 (  0.00%)
  8/255 |    8 (  3.14%)  |    0 (  0.00%)           |    2 (  0.05%)
 12/255 |   12 (  4.71%)  |    0 (  0.00%)           |    5 (  0.12%)
 16/255 |   16 (  6.27%)  |    1 (  0.39%)           |    9 (  0.22%)
 24/255 |   24 (  9.41%)  |    1 (  0.39%)           |   23 (  0.56%)
 32/255 |   32 ( 12.55%)  |    3 (  1.18%)           |   43 (  1.05%)
 64/255 |   64 ( 25.10%)  |   12 (  4.71%)           |  196 (  4.79%)
128/255 |  128 ( 50.20%)  |   56 ( 21.96%)           |  899 ( 21.95%)
192/255 |  192 ( 75.29%)  |  137 ( 53.73%)           | 2193 ( 53.55%)
255/255 |  255 (100.00%)  |  255 (100.00%)           | 4095 (100.00%)

== 2. Dem so bac sang THUC SU phan biet duoc sau khi luong tu hoa Gamma 2.2 ==
  Vung toi (muc 0..32, co 33 muc dau vao):
    Timer 8-bit  (TOP=255)  : chi con  4 bac phan biet -&gt; bi giat bac ro ret!
    Timer1 12-bit(TOP=4095) : giu duoc 26 bac phan biet -&gt; mo dan cuc muot!
  Toan dai (muc 0..255, co 256 muc dau vao):
    Timer 8-bit  (TOP=255)  : 184 / 256 bac phan biet
    Timer1 12-bit(TOP=4095) : 249 / 256 bac phan biet (f_PWM = 16M/4096 = 3906.25 Hz, khong nhay tren camera)</div>
<p>Look at those numbers for the dark zone (<code>level 0..32</code>): an 8-bit timer crushes 33 distinct input brightness levels down to <strong>just 4 integer steps</strong> (<code>0, 1, 2, 3</code>), so a breathing night-light stutters visibly as it dims! Switching to 12-bit PWM on Timer1 (or 12-bit LEDC on ESP32) preserves <strong>26 smooth steps</strong> in the exact same dark zone while simultaneously raising frequency to <code>3.9 kHz</code> so your phone camera records zero flicker. (In production firmware, you precompute the gamma lookup table into Flash with <code>const</code>/<code>PROGMEM</code> rather than calling heavy floating-point <code>pow()</code> inside <code>loop()</code>!)</p>

<h4>3.2 DC motors: why Arduino robots whine and why 20–25 kHz is the sweet spot</h4>
<p>Every student who builds an Arduino robot car in IOT102 notices two weird behaviors: (1) below roughly 20–35% duty cycle, the wheels refuse to move (<strong>static friction / deadband</strong>) while emitting a loud, annoying buzz; and (2) even while cruising, the motors sing a high-pitched whine. Why? Because a DC motor’s copper windings sit inside a magnetic field — just like a loudspeaker voice coil! When Arduino drives it at default <strong>490 Hz</strong> or <strong>976 Hz</strong>, both frequencies sit squarely inside human hearing (<code>20 Hz–20 kHz</code>), turning the motor chassis into a miniature speaker.</p>
<p>Wait — why not crank PWM up to <code>500 kHz</code> then? Because two opposite physics effects fight each other:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Too low (&lt; 1 kHz)</span><span class="lz-t">Discontinuous current &amp; whine</span><span class="lz-d">The motor coil’s <code>L/R</code> time constant cannot bridge the long OFF gap: current drops to <code>0 A</code> every cycle (huge ripple <code>&Delta;I</code>), causing torque vibration and loud audible whine.</span></div>
<div class="lz-step"><span class="lz-k">Sweet spot (20–25 kHz)</span><span class="lz-t">Ultrasonic &amp; smooth torque</span><span class="lz-d">Above human hearing (silent!), coil inductance smooths current into a tiny ripple, and MOSFET switching loss stays low. (This is why 4-pin PC fans and modern motor drivers standardize around ~25 kHz!)</span></div>
<div class="lz-step"><span class="lz-k">Too high (&gt; 100 kHz)</span><span class="lz-t">Switching loss climbs with little gain</span><span class="lz-d">Switching loss rises linearly with frequency (10&times; higher from 25 kHz to 250 kHz) while offering almost no extra current smoothness. On a larger MOSFET, heavier current, or slower gate drive, that extra dissipation heats the switch up for real.</span></div>
</div>
<p>The Node.js physics simulation <code>chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code> integrates a small 12 V DC motor model (illustrative assumptions: <code>R = 4 &Omega;</code>, <code>L = 2 mH</code>, back-EMF <code>4 V</code>, duty <code>50%</code>, flyback diode <code>Vf = 0.7 V</code>, MOSFET <code>Rds(on) = 40 m&Omega;</code>, switching time <code>t_sw = 100 ns</code>) from <code>50 Hz</code> all the way to <code>250 kHz</code>:</p>
<pre><code class="language-javascript">// During ON:  L * di/dt = V_bus - V_bemf - i * R
// During OFF: L * di/dt = -V_diode - V_bemf - i * R (clamped &gt;= 0 by flyback diode)
const pCondMw = (iSqOnSum / stepsPerCycle) * R_DS_ON * 1000.0;
const pSwMw   = 0.5 * V_BUS * iAvg * T_SW * fHz * 1000.0;</code></pre>
<div class="out">== Mo phong tan so PWM cho dong co DC 12 V (gia dinh: R=4 Ohm, L=2 mH, V_bemf=4 V, Duty=50%) ==
Gia dinh MOSFET: Rds(on)=40 mOhm, t_sw=100 ns, diode flyback Vf=0.7 V (tau = L/R = 0.50 ms)
f_PWM     | I_min  | I_max  | Gon dI | P_dan  | P_chuyen | Tong MOSFET | Danh gia
----------+--------+--------+--------+--------+----------+-------------+---------------------------------------------------
    50 Hz |  0.00A |  2.00A |  2.00A | 74.5mW |    0.0mW |      74.5mW | QUA THAP (dong ngat quang, dong co rung giat)
   490 Hz |  0.00A |  1.74A |  1.74A | 31.4mW |    0.2mW |      31.6mW | REU TAI (trong dai nghe 20 Hz-20 kHz!)
   976 Hz |  0.00A |  1.28A |  1.28A | 14.0mW |    0.3mW |      14.4mW | REU TAI (trong dai nghe 20 Hz-20 kHz!)
    4 kHz |  0.21A |  0.61A |  0.40A |  3.8mW |    1.0mW |       4.8mW | REU TAI (trong dai nghe 20 Hz-20 kHz!)
   20 kHz |  0.37A |  0.45A |  0.08A |  3.4mW |    4.9mW |       8.4mW | DIEM NGOT (im lang sieu am, gon song &amp; nhiet thap)
   25 kHz |  0.38A |  0.44A |  0.06A |  3.4mW |    6.2mW |       9.6mW | DIEM NGOT (im lang sieu am, gon song &amp; nhiet thap)
  100 kHz |  0.40A |  0.42A |  0.02A |  3.4mW |   24.7mW |      28.1mW | TON HAO CHUYEN MACH TANG MANH (it loi ich them)
  250 kHz |  0.41A |  0.42A |  0.01A |  3.4mW |   61.9mW |      65.3mW | TON HAO CHUYEN MACH TANG MANH (it loi ich them)</div>
<p>Read that U-shaped MOSFET loss curve! At <code>50–976 Hz</code>, current slams between <code>0 A</code> and <code>1.28–2.00 A</code> (causing both audible noise and higher <code>I&sup2;R</code> conduction heating!). At <code>20–25 kHz</code>, ripple shrinks to a silky <code>0.06–0.08 A</code>, the whine vanishes completely, and total MOSFET dissipation stays under <code>10 mW</code>. Push up to <code>250 kHz</code>, and switching loss rises proportionally by <strong>10&times;</strong> (from <code>6.2 mW</code> at <code>25 kHz</code> to <code>61.9 mW</code> at <code>250 kHz</code>) with virtually no extra benefit (ripple only trims from <code>0.06 A</code> to <code>0.01 A</code>). <em>Scale caveat:</em> those modest milliwatt figures hold <strong>only</strong> for this light <code>0.4 A</code> simulation assuming a crisp <code>t_sw = 100 ns</code> switching edge. On a larger power MOSFET, a heavier motor load (e.g., <code>24 V / 10 A</code>), or a slow gate resistor (<code>t_sw &approx; 500 ns</code>, which you will test in Practice), switching loss scales straight into multiple watts (<code>0.5 &times; 24 V &times; 10 A &times; 500 ns &times; 100 kHz = 6 W</code>) and the MOSFET will genuinely overheat. (To reverse a DC motor’s direction as well as control its speed, pair this PWM signal with an H-bridge driver like TB6612FNG — covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>.)</p>
<div class="callout danger"><p><strong>Electrical safety for PWM power stages:</strong> (1) <strong>Never connect a DC motor, fan, solenoid, or relay coil directly to an MCU PWM pin</strong> — drive it through a logic-level MOSFET with a gate resistor (<code>Rg &approx; 220 &Omega;</code>), a <code>10 k&Omega;</code> gate pull-down resistor (<code>Rpd</code>), a fast <strong>flyback diode</strong> across the motor terminals, and a separate motor power supply sharing <code>GND</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>). (2) <strong>Never attempt AC mains (220 V) phase-angle dimming or bare relay wiring without qualified supervision</strong> — keep mains experiments strictly in simulators or certified isolated modules. (3) Never short LiPo battery packs used for robots/servos, and ground yourself against static discharge (ESD) before handling exposed boards.</p></div>

<h4>3.3 Hobby servos: exact 50 Hz / 1–2 ms hardware PWM on Timer1 (no <code>Servo.h</code> needed!)</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">Already learned in IOT102 6.3</a>: a standard hobby servo expects a repeating <strong>50 Hz</strong> frame (every <code>20 ms = 20,000 &mu;s</code>), where the <em>high pulse width</em> encodes the target angle: typically <code>1.0 ms &rarr; 0&deg;</code>, <code>1.5 ms &rarr; 90&deg;</code>, and <code>2.0 ms &rarr; 180&deg;</code> (note: some hobby servos like certain SG90 clones accept ~<code>500–2400 &mu;s</code> for their full mechanical throw — always check your specific servo’s datasheet and tune <code>min_us</code>/<code>max_us</code> carefully so it never grinds against its internal end-stop!).</p>
<p>Why can you <strong>not</strong> drive a hobby servo cleanly with an 8-bit timer at 50 Hz? Because the entire usable angle range (<code>1.0 ms &rarr; 2.0 ms</code>) occupies only <strong>5%</strong> of the <code>20 ms</code> frame (from <code>5%</code> duty to <code>10%</code> duty)! Divide 256 steps across <code>20,000 &mu;s</code> and each tick is a massive <code>78.125 &mu;s</code> — leaving only <strong>12 coarse steps</strong> for <code>0&deg;..180&deg;</code> (<code>15&deg;</code> per jerk!). Now switch to <strong>16-bit Timer1 in Fast PWM Mode 14</strong> (<code>TOP = ICR1</code>, prescaler <code>N = 8</code> &rarr; <code>0.5 &mu;s/tick</code>, <code>ICR1 = 39,999</code>): the exact same <code>1.0–2.0 ms</code> window now spans <strong>2,000 hardware ticks</strong> (<code>0.09&deg;</code> resolution!), with <strong>zero CPU overhead</strong> and <strong>zero interrupt jitter</strong>!</p>
<p>The C program <code>chay/emb-7-2-timer-pwm/04-pwm-servo-timer1.c</code> proves that resolution jump and unit-tests the exact pure C helper function <code>servo_angle_to_ocr1a()</code> that we will drop straight into our Wokwi firmware below (applying the native-testing architecture from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>):</p>
<pre><code class="language-c">static uint16_t servo_angle_to_ocr1a(int angle_deg, uint16_t min_us, uint16_t max_us) {
    if (angle_deg &lt; 0) angle_deg = 0;         // safety clamp: protect servo gears
    if (angle_deg &gt; 180) angle_deg = 180;
    uint32_t span_us  = (uint32_t)(max_us - min_us);
    uint32_t pulse_us = (uint32_t)min_us + (span_us * (uint32_t)angle_deg + 90u) / 180u;
    uint32_t ticks    = pulse_us * 2u;        // N=8 at 16 MHz =&gt; 0.5 us/tick =&gt; 2 ticks/us
    return (ticks &gt; 0u) ? (uint16_t)(ticks - 1u) : 0u; // Fast PWM width = OCR1A + 1 ticks
}</code></pre>
<div class="out">== 1. Vi sao Timer 8-bit KHONG DU do chinh xac cho Servo 50 Hz (khung 20 ms) ==
  Timer 8-bit  (TOP=255)   : 78.125 us/tick -&gt; trong dai 1.0..2.0 ms chi co   12 buoc (~15.00 do/buoc!)
  Timer1 16-bit(ICR1=39999): 0.500 us/tick -&gt; trong dai 1.0..2.0 ms co toi 2000 buoc (~0.09 do/buoc!)

== 2. Bang thanh ghi Timer1 (Mode 14, N=8, ICR1=39999) cho dai xung 1000..2000 us ==
Goc lenh | Sau chan | OCR1A | So tick | Xung thuc (us) | Duty (/20ms) | Trang thai
---------+----------+-------+---------+----------------+--------------+---------------------------
  -20 do |     0 do |  1999 |    2000 |      1000.0 us |       5.00%  | DA CHAN AN TOAN (tranh ket!)
    0 do |     0 do |  1999 |    2000 |      1000.0 us |       5.00%  | HOP LE (phan cung tu phat)
   30 do |    30 do |  2333 |    2334 |      1167.0 us |       5.83%  | HOP LE (phan cung tu phat)
   45 do |    45 do |  2499 |    2500 |      1250.0 us |       6.25%  | HOP LE (phan cung tu phat)
   90 do |    90 do |  2999 |    3000 |      1500.0 us |       7.50%  | HOP LE (phan cung tu phat)
  135 do |   135 do |  3499 |    3500 |      1750.0 us |       8.75%  | HOP LE (phan cung tu phat)
  180 do |   180 do |  3999 |    4000 |      2000.0 us |      10.00%  | HOP LE (phan cung tu phat)
  240 do |   180 do |  3999 |    4000 |      2000.0 us |      10.00%  | DA CHAN AN TOAN (tranh ket!)</div>
<p>Quick C syntax note: <code>+ 90u</code> inside <code>(span_us * angle_deg + 90u) / 180u</code> performs clean <em>integer round-to-nearest</em> (adding half the divisor <code>180 / 2 = 90</code> before dividing) with zero floating-point math, and casting operands to <code>uint32_t</code> prevents 16-bit overflow (since <code>1000 &times; 180 = 180,000 &gt; 65,535</code> — on 8-bit AVR, plain <code>int</code> is only 16 bits, so forgetting <code>uint32_t</code> would silently overflow!).</p>
<p><strong>Decoding the Timer1 register bits (why those two lines give “Mode 14, N = 8, non-inverting”):</strong> before you read the Wokwi firmware below, check how the ATmega328P datasheet (Chapter 15) splits Timer1’s control fields across two 8-bit registers, <code>TCCR1A</code> and <code>TCCR1B</code>:</p>
<table>
<thead><tr><th>Bit group</th><th>Binary value</th><th>Meaning (ATmega328P Ch. 15)</th><th>Where the bits live</th></tr></thead>
<tbody>
<tr><td><code>WGM13:0</code></td><td><code>1110</code> (= 14)</td><td><strong>Fast PWM, <code>TOP = ICR1</code></strong> (Waveform Generation Mode 14)</td><td>Split! <code>WGM13:12 = 11</code> in <code>TCCR1B</code> [4:3]; <code>WGM11:10 = 10</code> in <code>TCCR1A</code> [1:0]</td></tr>
<tr><td><code>COM1A1:0</code></td><td><code>10</code></td><td><strong>Non-inverting on <code>OC1A</code> (D9):</strong> clear pin LOW on compare match, set HIGH at <code>BOTTOM</code></td><td><code>TCCR1A</code> [7:6] (<code>COM1A1 = 1</code>, <code>COM1A0 = 0</code>)</td></tr>
<tr><td><code>CS12:0</code></td><td><code>010</code></td><td><strong>Prescaler <code>N = 8</code></strong> (<code>16 MHz / 8 = 2 MHz</code> &rarr; <code>0.5 &mu;s/tick</code>)</td><td><code>TCCR1B</code> [2:0] (<code>CS12 = 0</code>, <code>CS11 = 1</code>, <code>CS10 = 0</code>)</td></tr>
</tbody>
</table>
<p>Now combine only the bits that equal <code>1</code> in each register using bitwise OR (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a>) — every omitted bit stays <code>0</code> because we use plain assignment <code>=</code>:</p>
<ul>
<li><code>TCCR1A = (1u &lt;&lt; COM1A1) | (1u &lt;&lt; WGM11);</code> &rarr; binary <code>1000_0010</code> (<code>0x82</code>): turns on non-inverting <code>OC1A</code> and sets the lower half of Mode 14 (<code>WGM11:10 = 10</code>).</li>
<li><code>TCCR1B = (1u &lt;&lt; WGM13) | (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11);</code> &rarr; binary <code>0001_1010</code> (<code>0x1A</code>): sets the upper half of Mode 14 (<code>WGM13:12 = 11</code>) and starts Timer1 with prescaler <code>N = 8</code> (<code>CS12:0 = 010</code>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Timer conflict when combining libraries (<code>Servo.h</code>, <code>tone()</code>, <code>analogWrite()</code>).</strong> On Arduino UNO, calling <code>Servo.attach()</code> takes over Timer1, silently disabling <code>analogWrite()</code> on <strong>D9 and D10</strong>; calling <code>tone()</code> takes over Timer2, silently disabling <code>analogWrite()</code> on <strong>D3 and D11</strong>; and modifying Timer0’s prescaler breaks <code>millis()</code> and <code>delay()</code> everywhere. Always draw a 3-row timer allocation map (Timer0 / Timer1 / Timer2) before writing line 1 of a multi-actuator sketch!</p></div>

<h3>4. Safety, security, and carrying this mental model to ESP32 &amp; STM32</h3>
<p>Because a hardware timer runs independently of the CPU, it introduces two real-world safety and security concerns that firmware engineers must design for explicitly:</p>
<ul>
<li><strong>“What if the CPU hangs while PWM is running?” (Silent runaway hazard).</strong> Suppose your firmware sets a heater or DC motor PWM to <code>80%</code> duty cycle, and three seconds later a bug causes the CPU to lock up in an infinite loop. <strong>The hardware timer does NOT stop!</strong> It keeps pulsing <code>80%</code> power forever while your dead CPU ignores all temperature sensors and emergency-stop buttons. That is why safety-critical firmware pairs hardware PWM with a <strong>Watchdog Timer</strong> (resetting the chip into a safe Hi-Z state if the CPU hangs — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>), and why industrial motor-control timers on STM32 even include a dedicated hardware <em>Break Input (BKIN)</em> pin that shuts off PWM outputs in nanoseconds without waiting for software.</li>
<li><strong>Unvalidated remote commands (IoT security &amp; actuator abuse).</strong> On a connected IoT robot or smart lock, if an attacker or buggy web client sends an unclamped JSON/MQTT command like <code>{"angle": 999}</code> or <code>{"pwm_us": 15000}</code> directly into <code>OCR1A</code>, the servo jams hard against its mechanical stop, draws heavy stall current, strips its plastic gears, or overheats. Always validate and clamp pulse-width/duty bounds at the firmware driver boundary (just like <code>servo_angle_to_ocr1a()</code> above).</li>
</ul>
<p><strong>Same timer engine across every MCU family you will touch in this course:</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR ATmega328P (Arduino UNO — this lesson)</div><div class="lz-nsub">Prescaler <code>CSx2:0</code> &rarr; Counter <code>TCNTx</code> &rarr; Period ceiling <code>TOP</code> (<code>255</code> or <code>ICR1</code>) &rarr; Duty compare <code>OCRxA/B</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 LEDC &amp; MCPWM (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chapter 11</a>)</div><div class="lz-nsub">Up to 16 independent LEDC PWM channels with configurable bit resolution (<code>1–16 bit</code>) and frequency, plus dedicated MCPWM hardware for motors &amp; dead-time — still the exact same divider + counter + compare model!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STM32 ARM Cortex-M TIMx (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Chapter 12</a>)</div><div class="lz-nsub"><code>PSC</code> (16-bit prescaler, divides by <code>PSC + 1</code>) &rarr; <code>CNT</code> (counter) &rarr; <code>ARR</code> (Auto-Reload Register = <code>TOP</code>) &rarr; <code>CCR1..4</code> (Capture/Compare Registers = <code>OCR</code>). Master ATmega328P today and STM32 timers take 10 minutes to read!</div></div></div>
</div>

<h3>5. Step-by-step hands-on runs on your own computer</h3>
<p>Open a terminal on macOS or Windows (with a C compiler and Node.js 22+) in the workspace and run all five timer and PWM programs yourself — every output table above comes directly from these runs:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/01-bo-dem-prescaler chay/emb-7-2-timer-pwm/01-bo-dem-prescaler.c -lm
./chay/emb-7-2-timer-pwm/01-bo-dem-prescaler

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc.c -lm
./chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/03-pwm-led-gamma chay/emb-7-2-timer-pwm/03-pwm-led-gamma.c -lm
./chay/emb-7-2-timer-pwm/03-pwm-led-gamma

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/04-pwm-servo-timer1 chay/emb-7-2-timer-pwm/04-pwm-servo-timer1.c -lm
./chay/emb-7-2-timer-pwm/04-pwm-servo-timer1

node chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code></pre>

<h3>🔌 Try it in a simulator</h3>
<p>You do <strong>not</strong> need a physical board or oscilloscope to watch hardware Timer1 drive a real servo at 50 Hz without <code>Servo.h</code> while Timer2 dims a gamma-corrected LED in parallel. Run both browser simulators below — neither requires signing in for a fresh simulation:</p>

<h4>A. Wokwi (Arduino UNO raw Timer1 Servo + Timer2 Gamma LED — new projects run with no login)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (no login needed to run a new project; only saving/sharing needs an account). Click <code>+</code> to add a <strong>Potentiometer</strong>, a <strong>Servo</strong>, an <strong>LED</strong>, and a <strong>330 &Omega; Resistor</strong>, then wire them as follows:</p>
<table>
<thead><tr><th>Component</th><th>Pin / leg</th><th>Connect to</th><th>Hardware timer role</th></tr></thead>
<tbody>
<tr><td>Potentiometer (10 k&Omega;)</td><td><code>VCC</code> / <code>SIG</code> / <code>GND</code></td><td><code>5V</code> / <code>A0</code> / <code>GND</code></td><td>Reads user knob (<code>0..1023</code>) for both servo angle and LED brightness</td></tr>
<tr><td>Hobby Servo (SG90)</td><td><code>V+</code> / <code>PWM</code> / <code>GND</code></td><td><code>5V</code>* / <strong><code>D9</code> (<code>PB1 / OC1A</code>)</strong> / <code>GND</code></td><td>Driven directly by <strong>16-bit Timer1 Mode 14</strong> (<code>50 Hz</code>, <code>0.5 &mu;s/tick</code>) — no <code>Servo.h</code>!</td></tr>
<tr><td>LED + 330 &Omega; Resistor</td><td>Anode (+) &rarr; 330 &Omega; &rarr; pin; Cathode (&minus;)</td><td><strong><code>D11</code> (<code>PB3 / OC2A</code>)</strong> and <code>GND</code></td><td>Driven by <strong>Timer2 8-bit <code>analogWrite()</code> (490 Hz)</strong> with Gamma 2.2 — shows a second independent timer on Wokwi (see 8-bit note below)</td></tr>
</tbody>
</table>
<p><em>*Real hardware note:</em> in Wokwi simulation wiring the servo to UNO <code>5V</code> runs cleanly, but on a real Arduino UNO kit always power the servo from an external 5 V supply with <strong>common <code>GND</code></strong> so servo start/stall current never browns out the board.</p>
<p>Paste the firmware below into Wokwi’s editor (<em>this firmware runs on Wokwi or a real Arduino UNO — its <code>servo_angle_to_ocr1a()</code> function is the exact same pure C logic verified in Demo 04 above</em>):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Raw Timer1 Mode 14 (50 Hz Servo on D9/OC1A) + Gamma LED on D11 (Timer2)
#include &lt;math.h&gt;

static uint16_t servo_angle_to_ocr1a(int angle_deg, uint16_t min_us, uint16_t max_us) {
  if (angle_deg &lt; 0) angle_deg = 0;
  if (angle_deg &gt; 180) angle_deg = 180;
  uint32_t span_us  = (uint32_t)(max_us - min_us);
  uint32_t pulse_us = (uint32_t)min_us + (span_us * (uint32_t)angle_deg + 90u) / 180u;
  uint32_t ticks    = pulse_us * 2u; // N=8 at 16 MHz =&gt; 0.5 us/tick
  return (ticks &gt; 0u) ? (uint16_t)(ticks - 1u) : 0u;
}

static uint8_t gamma_to_pwm8(uint8_t level) {
  if (level == 0u) return 0u;
  double norm = (double)level / 255.0;
  return (uint8_t)lround(pow(norm, 2.2) * 255.0);
}

static void timer1_servo_init(void) {
  DDRB |= (1u &lt;&lt; PB1);   // D9 (OC1A) MUST be OUTPUT!
  TCCR1A = 0u;           // clear Arduino default Timer1 config first
  TCCR1B = 0u;
  TCNT1  = 0u;
  ICR1   = 39999u;       // TOP = 39999 -&gt; 40,000 * 0.5 us = 20,000 us (50.00 Hz)
  OCR1A  = 2999u;        // 3000 * 0.5 us = 1500 us (90 deg center)
  // Bit breakdown in Section 3.3: WGM13:0=1110 (Mode 14, TOP=ICR1),
  // COM1A1:0=10 (non-inverting OC1A), CS12:0=010 (prescaler N=8)
  TCCR1A = (1u &lt;&lt; COM1A1) | (1u &lt;&lt; WGM11);
  TCCR1B = (1u &lt;&lt; WGM13)  | (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11);
}

void setup() {
  Serial.begin(115200);
  pinMode(11, OUTPUT);   // LED on D11 (Timer2 8-bit OC2A - independent of Timer1)
  timer1_servo_init();
}

void loop() {
  static uint32_t last_print_ms = 0u;
  uint16_t raw   = (uint16_t)analogRead(A0);
  int angle      = (int)(((uint32_t)raw * 180u + 511u) / 1023u);
  uint8_t level  = (uint8_t)(raw &gt;&gt; 2); // 0..1023 -&gt; 0..255
  uint16_t ocr1a = servo_angle_to_ocr1a(angle, 1000u, 2000u);
  uint8_t pwm_led = gamma_to_pwm8(level);

  OCR1A = ocr1a;         // double-buffered hardware update at BOTTOM (0 jitter!)
  analogWrite(11, pwm_led); // 8-bit 490 Hz demo on Timer2 (for silky dark fades, use 12-bit Timer1 as in Demo 03)

  uint32_t now = millis();
  if ((uint32_t)(now - last_print_ms) &gt;= 250u) {
    last_print_ms = now;
    Serial.print(F("A0=")); Serial.print(raw);
    Serial.print(F(" | Angle=")); Serial.print(angle);
    Serial.print(F(" deg | OCR1A=")); Serial.print(ocr1a);
    Serial.print(F(" (")); Serial.print((ocr1a + 1u) / 2u);
    Serial.print(F(" us) | LED_Gamma=")); Serial.println(pwm_led);
  }
}</code></pre>
<p><strong>What you will see:</strong> Turn the potentiometer knob slowly from left to right. Even though <strong>no <code>Servo.h</code> library is included</strong>, the servo arm rotates smoothly from <code>0&deg;</code> to <code>180&deg;</code> while Serial prints <code>OCR1A</code> moving cleanly from <code>1999</code> (<code>1000 us</code>) through <code>2999</code> (<code>1500 us</code>) to <code>3999</code> (<code>2000 us</code>). Meanwhile, the LED on D11 dims via Timer2 completely independently of Timer1. <em>Important note on the D11 LED:</em> because 16-bit Timer1 is already dedicated to the <code>50 Hz</code> servo on D9, this Wokwi sketch uses Timer2’s <strong>8-bit <code>analogWrite()</code> (490 Hz)</strong> solely to fit both actuators on one UNO — as Section 3.1 proved, 8-bit gamma still steps noticeably in the dark zone (<code>0..32</code>). For a truly silky, flicker-free LED fade in a real project, dedicate Timer1 to <strong>12-bit Fast PWM (<code>N = 1, ICR1 = 4095, 3.9 kHz</code>) as in Demo 03</strong> (or use an ESP32 LEDC channel). Bonus test: temporarily add <code>delay(2000);</code> inside <code>loop()</code> and observe that the servo still holds its exact angle rock-steady without twitching — proving Timer1 keeps generating <code>50.00 Hz</code> pulses in silicon even while the CPU is frozen!</p>

<h4>B. Falstad Circuit Simulator &amp; Tinkercad Oscilloscope (see the square wave &amp; average voltage)</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (runs right in your browser, no login required). Add a variable-duty square-wave voltage source (<code>0 V</code> to <code>5 V</code>, e.g. <code>500 Hz</code>) feeding two parallel branches: (1) a <code>330 &Omega;</code> resistor + LED to GND, and (2) a <code>10 k&Omega;</code> resistor + <code>1 &mu;F</code> capacitor to GND (a simple RC low-pass filter previewing <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">lesson 8.4</a>). Right-click both the source wire and the capacitor node and choose <em>View in Scope</em>: drag the Duty Cycle slider from <code>10%</code> to <code>90%</code> and watch the square-wave HIGH width grow while the filtered average voltage climbs proportionally from <code>0.5 V</code> to <code>4.5 V</code>! If you are following FPTU’s IOT102 school labs on <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>, you can also attach Tinkercad’s virtual <strong>Oscilloscope</strong> directly to Arduino pin D9 on the sketch above to measure the exact <code>20 ms</code> period and <code>1.0–2.0 ms</code> pulse width visually (or connect a real logic analyzer / oscilloscope later when you have hardware).</p>

<h3>How engineering teams handle this in industry</h3>
<ul>
<li><strong>Timer allocation table in the architecture doc.</strong> Before writing firmware, teams lock down a hardware timer map — e.g., SysTick/Timer0 for RTOS ticks, TIM1 for complementary 25 kHz motor PWM with hardware dead-time, TIM2 for encoder counting, TIM3 for LED dimming — so no two drivers ever silently overwrite the same peripheral.</li>
<li><strong>Hardware fault/break pins + watchdog on power PWM.</strong> On motor controllers, heaters, and battery chargers, PWM timers are wired to hardware over-current comparator pins (<code>BKIN</code> on STM32) and supervised by a Watchdog Timer so an infinite loop or short circuit forces PWM outputs into a safe OFF state in hardware.</li>
<li><strong>Precomputed lookup tables &amp; fixed-point math.</strong> Production firmware avoids calling slow floating-point <code>pow()</code> or division inside tight timer loops: gamma curves and motor linearization maps live in <code>const</code> Flash arrays (<code>uint16_t gamma_lut[256]</code>) indexed in a single cycle.</li>
<li><strong>Oscilloscope / logic analyzer sign-off.</strong> Firmware engineers never trust timer math on paper alone — they probe every PWM pin with an oscilloscope or logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>) to verify exact frequency, minimum/maximum duty, clean <code>0%</code> shutoff (no 1-tick spike!), and glitch-free transitions during duty changes.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“On a 16 MHz ATmega328P, how do you generate an exact 50 Hz hardware PWM signal on pin D9 with fine resolution for a servo, and why not use an 8-bit timer?”</strong><br><em>Model answer:</em> An 8-bit timer at 50 Hz (<code>20 ms</code>) gives <code>20,000 / 256 &approx; 78.1 &mu;s</code> per step — only 12 steps across a servo’s <code>1.0–2.0 ms</code> control window (~<code>15&deg;</code>/step, unusable). Instead, use 16-bit Timer1 in Fast PWM Mode 14 (<code>TOP = ICR1</code>) with prescaler <code>N = 8</code> (<code>0.5 &mu;s/tick</code>): set <code>ICR1 = 16,000,000 / (8 &times; 50) &minus; 1 = 39,999</code> for exact <code>50.00 Hz</code>, and vary <code>OCR1A</code> from <code>1999</code> (<code>1.0 ms</code>) to <code>3999</code> (<code>2.0 ms</code>) for 2,000 steps (<code>0.09&deg;</code> resolution) with zero CPU load.</li>
<li><strong>“Why does a DC motor driven by Arduino’s default <code>analogWrite()</code> emit a loud whine, and why shouldn’t you just raise the PWM frequency to 500 kHz?”</strong><br><em>Model answer:</em> Arduino’s default PWM runs at <code>490 Hz</code> or <code>976 Hz</code>, well inside human hearing (<code>20 Hz–20 kHz</code>), so the motor windings vibrate acoustically like a speaker coil (and low frequency also causes large inductive current ripple). Raising PWM to <code>20–25 kHz</code> pushes noise above human hearing and smooths coil current, while going much higher (e.g., <code>500 kHz</code>) increases MOSFET switching losses linearly (<code>P_sw &prop; V &times; I &times; t_sw &times; f_PWM</code>) with virtually no extra smoothness — causing real overheating on high-current loads or slow gate drivers.</li>
<li><strong>“What is the difference between Fast PWM and Phase-Correct PWM, and what happens if you write <code>OCR0A = 0</code> in non-inverting Fast PWM on ATmega328P?”</strong><br><em>Model answer:</em> Fast PWM counts sawtooth <code>0 &rarr; TOP &rarr; 0</code> (twice the frequency, single-slope, pulse center shifts with duty); Phase-Correct PWM counts triangle <code>0 &rarr; TOP &rarr; 0</code> (half the frequency, center-aligned symmetric pulses, lower motor harmonics). In non-inverting Fast PWM on ATmega328P, the output stays HIGH for <code>OCR + 1</code> ticks, so <code>OCR0A = 0</code> still produces a narrow 1-tick spike (<code>0.39%</code> duty) instead of true <code>0%</code> — you must disconnect the pin or switch to Phase-Correct mode for clean full shutoff.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Foundation you built on:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Capacitors &amp; RC time constant</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Inductors &amp; flyback diodes</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFETs</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Binary &amp; bit masks</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Testing firmware on your laptop</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 GPIO electrically</a>.</li>
<li><strong>Where this leads next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Interrupts done right (ISR &amp; volatile)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog timers</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 DAC &amp; PWM + RC filter</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4 DC motors &amp; H-bridges</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-5-servo-stepper">9.5 Servos &amp; stepper motors</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 ESP32 hardware &amp; peripherals</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 &amp; ARM Cortex-M</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-1-pid">16.1 PID control</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Design a 20 kHz silent motor PWM timer:</strong> open <code>chay/emb-7-2-timer-pwm/01-bo-dem-prescaler.c</code> and add a 6th entry to array <code>ds[]</code> for a <code>20,000 Hz</code> motor PWM on 16-bit Timer1 with <code>prescaler = 1</code>. Recompile and run: what exact <code>TOP</code> value does it compute, how many duty steps do you get, and what is the frequency error?</li>
<li><strong>Verify the extended SG90 pulse range:</strong> open <code>chay/emb-7-2-timer-pwm/04-pwm-servo-timer1.c</code> and change the call to <code>servo_angle_to_ocr1a(raw, 1000u, 2000u)</code> to <code>servo_angle_to_ocr1a(raw, 500u, 2400u)</code> (common extended SG90 clone range). Recompile and run to record the exact <code>OCR1A</code> values for <code>0&deg;</code>, <code>90&deg;</code>, and <code>180&deg;</code>.</li>
<li><strong>Investigate a slow MOSFET gate driver:</strong> in <code>chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code>, increase <code>T_SW</code> from <code>100e-9</code> (100 ns) to <code>500e-9</code> (500 ns — mimicking a large <code>1 k&Omega;</code> gate resistor slowing down switching). Run <code>node chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code> and observe how <code>P_chuyen</code> jumps at <code>25 kHz</code> and <code>100 kHz</code>.</li>
<li><strong>Build &amp; prove CPU-independent PWM on Wokwi:</strong> wire the Potentiometer + Servo (D9) + LED (D11) sketch from the <code>🔌</code> section on Wokwi without <code>Servo.h</code>, sweep from <code>0&deg;</code> to <code>180&deg;</code>, then temporarily add <code>delay(2000);</code> to <code>loop()</code> to prove Timer1 keeps holding the servo steady even while the CPU stalls.</li>
</ol>
<p><strong>Done when:</strong> your modified <code>01-bo-dem-prescaler</code> prints <code>TOP = 799</code> with <code>f_thuc = 20000.000 Hz</code> and <code>0.0000%</code> error; <code>04-pwm-servo-timer1</code> outputs <code>OCR1A = 999</code> (<code>500.0 us</code>), <code>2899</code> (<code>1450.0 us</code>), and <code>4799</code> (<code>2400.0 us</code>) for <code>0&deg;/90&deg;/180&deg;</code>; <code>05-pwm-dong-co-tan-so.mjs</code> shows <code>P_chuyen</code> rising 5&times; (to <code>30.9 mW</code> at <code>25 kHz</code> and <code>123.7 mW</code> at <code>100 kHz</code>); and your Wokwi Servo tracks the knob cleanly via raw <code>OCR1A</code> registers.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hardware Timer (Counter)</span><span class="v">An autonomous digital peripheral inside the MCU that counts clock ticks in silicon independently of the CPU core.</span></div>
<div class="kv"><span class="k">Prescaler (<code>N</code>)</span><span class="v">A clock divider (1, 8, 64, 256, 1024 on ATmega328P Timer0/1) that slows <code>f_CPU</code> down to balance tick resolution against maximum period.</span></div>
<div class="kv"><span class="k">TCNT / TOP / OCR / ICR</span><span class="v">Core timer registers: live counter (<code>TCNT</code>), cycle ceiling (<code>TOP</code>/<code>ICR1</code>), and duty-cycle compare threshold (<code>OCR</code>).</span></div>
<div class="kv"><span class="k">Duty Cycle (<code>D</code>)</span><span class="v">Percentage of one PWM period spent at logic HIGH (<code>t_ON / T</code>), setting average power delivered to an LED or DC motor.</span></div>
<div class="kv"><span class="k">Fast PWM (Single-slope)</span><span class="v">Sawtooth counting mode (<code>0 &rarr; TOP &rarr; 0</code>) yielding maximum frequency <code>f_CPU / (N &times; (TOP + 1))</code>; watch the 1-tick spike at <code>OCR = 0</code>.</span></div>
<div class="kv"><span class="k">Phase-Correct PWM (Dual-slope)</span><span class="v">Symmetric up-down triangle mode (<code>0 &rarr; TOP &rarr; 0</code>) at roughly half Fast PWM speed, producing center-aligned pulses and clean <code>0%</code> off.</span></div>
<div class="kv"><span class="k">Double Buffering</span><span class="v">Hardware shadow register that defers <code>OCR</code> updates until <code>BOTTOM</code>/<code>TOP</code> so duty-cycle changes never produce missed-match glitches.</span></div>
<div class="kv"><span class="k">Gamma Correction</span><span class="v">Non-linear brightness mapping (e.g. <code>(level/255)^2.2</code>) matching human eye perception; requires &ge; 10–12 bit PWM to avoid dark-zone stepping.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A hardware timer (<code>f_CPU &rarr; Prescaler &rarr; TCNT &rarr; Comparator/OCR &rarr; OCx pin</code>) generates microsecond-accurate pulses in silicon completely independently of the CPU.</li>
<li>On Arduino UNO (ATmega328P @ 16 MHz), Timer0 (D5/D6, <code>976.56 Hz</code>) drives <code>millis()</code>, Timer1 (16-bit, D9/D10, <code>490.20 Hz</code>) is owned by <code>Servo.h</code>, and Timer2 (D3/D11, <code>490.20 Hz</code>) is owned by <code>tone()</code> — always map timer ownership before combining libraries.</li>
<li>Use <code>TOP = f_CPU / (N &times; f_target) &minus; 1</code> with the smallest prescaler <code>N</code> whose <code>TOP</code> fits in 8 or 16 bits, and guard against silent <code>uint16_t</code> truncation overflows.</li>
<li>Fast PWM doubles frequency over Phase-Correct PWM and uses double buffering for glitch-free updates, but watch its 1-tick spike at <code>OCR = 0</code> and remember to zero Arduino’s default <code>TCCR1A/B</code> bits before custom setup.</li>
<li>Match PWM physics to the load: <strong>1–4 kHz+ &amp; 12-bit gamma</strong> for smooth, camera-safe LEDs; <strong>20–25 kHz via MOSFET + flyback diode</strong> for silent, cool DC motors; and <strong>16-bit 50 Hz (<code>ICR1 = 39,999</code>, <code>0.5 &mu;s/tick</code>)</strong> with clamped pulse widths for jitter-free hobby servos.</li>
<li>Because hardware PWM keeps running even if the CPU freezes, pair power PWM stages with input clamping, Watchdog Timers (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>), and hardware fault protection — the exact same timer model carries straight to ESP32 and STM32.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chapters 14, 15, and 17: authoritative register tables for Timer0, 16-bit Timer1 (Mode 14 <code>ICR1</code>), Timer2, Fast PWM vs Phase-Correct PWM, and the <code>OCR=0</code> spike note.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 Official Hardware Documentation</span><span class="lc-sub">Official pinout reference confirming the six hardware PWM pins (<code>~3, ~5, ~6, ~9, ~10, ~11</code>) and ATmega328P 16 MHz clock specifications.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Explore how modern 32-bit ESP32 chips scale the exact same prescaler/counter/compare architecture into LEDC (16-bit LED PWM) and MCPWM motor-control peripherals.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Launch a fresh browser simulation right away to run the raw Timer1 Mode 14 servo controller and Timer2 gamma LED sketch.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator (interactive waveforms, no login)</span><span class="lc-sub">Drag duty-cycle sliders on a live oscilloscope to see how square-wave pulse widths turn into average voltage across an LED and an RC filter.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Timer phần cứng và PWM</span>
<h2>Timer phần cứng là người thợ đồng hồ bằng silic không biết mệt — làm chủ bộ đếm, prescaler, thanh ghi so sánh và PWM cho LED, động cơ DC, servo mà không làm treo CPU</h2>
<p class="lead">Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a> bạn đã biết cách chân GPIO đóng ngắt dòng điện an toàn qua MOSFET và mạch kéo tải. Giờ ta trả lời câu hỏi cốt lõi tiếp theo của lập trình nhúng: <strong>làm sao vi điều khiển phát ra các xung chính xác tới từng micro-giây để làm mờ LED, điều tốc động cơ hay xoay servo trong lúc CPU vẫn rảnh tay làm việc khác?</strong> Trong bài này bạn sẽ mở nắp ba bộ timer phần cứng bên trong ATmega328P, tính hệ số chia tần (<em>prescaler</em>) và thanh ghi <code>OCR/ICR</code> không bị tràn số 16 bit, so sánh từng nhịp giữa Fast PWM và Phase-Correct PWM, rồi tự thiết kế PWM đúng chuẩn cho LED hiệu chỉnh gamma mượt mà, động cơ DC im lặng ở 25 kHz và servo 50 Hz không giật — tất cả kiểm chứng bằng 5 chương trình C và Node.js chạy thật cùng mô phỏng Wokwi và Falstad.</p>

<h3>0. Vì sao phải có timer phần cứng: đếm bằng phần mềm thì lệch nhịp, bộ đếm bằng silic không bao giờ chớp mắt</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Đã học ở IOT102 5.1</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">IOT102 5.3</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">IOT102 6.3</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a>: bạn đã gọi <code>analogWrite(pin, 0..255)</code> để làm mờ LED, điều khiển servo bằng thư viện <code>Servo.h</code>, và từng đọc lời nhắc ngắn rằng Timer0 nuôi <code>millis()</code> còn <code>Servo</code> chiếm Timer1 nên chân 9 và 10 mất PWM. Ở các bài lab mở đầu, những hàm thư viện ấy giống như hộp đen kỳ diệu. Nhưng ngay khi bạn làm xe robot thật, đèn thông minh hay bộ điều khiển công nghiệp, chiếc hộp đen ấy lập tức bộc lộ giới hạn.</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy tưởng tượng bạn đang nấu cùng lúc ba món trong bếp. Nếu bạn cứ phải ngước nhìn đồng hồ treo tường tự đếm nhẩm từng giây để lật miếng thịt sau đúng 30 giây (giống <em>polling</em> — thăm dò bằng phần mềm — hoặc <code>delay()</code>), chỉ cần có người bấm chuông cửa hay bạn đang thái hành là mất nhịp và thịt cháy ngay. Một <strong>hardware timer</strong> (<em>bộ định thời phần cứng</em>) giống như chiếc đồng hồ hẹn giờ cơ gắn ngay trên bếp: bạn chỉnh hộp số chia nhịp (<strong>prescaler</strong> — bộ chia tần), xoay kim tới mốc báo thức (<strong>compare register</strong> — thanh ghi so sánh), rồi quay đi làm việc khác. Dù hai tay bạn bận túi bụi, chiếc đồng hồ ấy vẫn tự chạy đều đặn bằng bánh răng riêng và bật/tắt công tắc đúng tới từng micro-giây.</p>
<p>Bạn sẽ đụng thẳng các bài toán timer phần cứng này trong mọi đồ án và công việc thực tế:</p>
<ul>
<li><strong>Đồ án IOT102 ở trường &amp; xe robot mini.</strong> Bạn điều tốc hai động cơ DC bằng <code>analogWrite()</code> trên Arduino UNO và nghe tiếng rít chói tai khi xe chạy chậm; xong bạn thêm <code>#include &lt;Servo.h&gt;</code> để xoay cảm biến siêu âm thì tự dưng một bên bánh xe đứng im vì <code>Servo</code> đã âm thầm chiếm mất Timer1 (chân D9 và D10)!</li>
<li><strong>Quay video điện thoại bị sọc đen &amp; LED mờ bị giật bậc.</strong> LED mờ tuyến tính 8 bit bằng <code>analogWrite()</code> nhảy bậc rõ rệt ở vùng tối, và lúc quay clip nộp bài bằng điện thoại bạn thấy dải sọc đen chạy ngang đèn do tần số PWM quá thấp.</li>
<li><strong>Liên hệ với backend Node.js của bạn.</strong> Trong <a href="/courses/nodejs">Node.js</a> (như máy chủ Express trên cuongthai.com), <code>setInterval(fn, 10)</code> chạy chung trên một vòng lặp sự kiện (<em>event loop</em>) đơn luồng — nếu một phép đọc JSON nặng chặn luồng 40 ms thì nhịp 10 ms bị trễ hẳn. Bên trong vi điều khiển, timer phần cứng là một <strong>mạch số độc lập</strong> chạy song song với nhân CPU: kể cả khi hàm <code>loop()</code> bị kẹt 500 ms, chân PWM phần cứng vẫn đảo xung đều tăm tắp ở mức nano-giây.</li>
<li><strong>Đi làm OJT &amp; sản phẩm thương mại.</strong> Dù sau này bạn chuyển từ AVR sang ESP32 (LEDC/MCPWM) hay STM32 (TIM1–TIM14), tên thanh ghi có đổi chút ít, nhưng đúng cỗ máy ba khối này — <em>prescaler &rarr; bộ đếm &rarr; so sánh/nạp lại</em> — vẫn là trái tim của mọi ESC máy bay không người lái, quạt PC 4 dây hay bộ nguồn xung.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Gọi <code>analogWrite(pin, 128)</code> là chân Arduino xuất ra điện áp tương tự 2,5 V phẳng lì.”</strong> Sai hoàn toàn! Arduino UNO <strong>không có bộ DAC</strong> (<em>Digital-to-Analog Converter</em> — bộ chuyển số sang tương tự). Chân <code>~9</code> chỉ có đúng hai mức điện áp là <code>0 V</code> và <code>5 V</code> — nó chỉ bật tắt liên tục hàng trăm tới hàng nghìn lần mỗi giây. Mắt người (nhờ lưu ảnh) hoặc động cơ (nhờ độ tự cảm cuộn dây và quán tính cơ học) tự làm trung bình dãy xung đó nên bạn <em>thấy giống</em> sáng một nửa hoặc quay nửa tốc độ. Nếu đưa thẳng chân PWM vào một mạch tương tự nhạy cần điện áp 2,5 V phẳng, mạch đó sẽ nhận nguyên một sóng vuông 5 V nhảy loạn xạ trừ khi bạn cho đi qua bộ lọc thông thấp RC (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">bài 8.4</a>).</p></div>

<h3>1. Bên trong một timer phần cứng: bộ đếm (TCNT), bộ chia tần (prescaler) và bộ so sánh (OCR/ICR)</h3>
<p>Hãy phóng to thẳng vào khối ngoại vi bằng silic nằm ngay cạnh lõi CPU trong ATmega328P (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">bài 5.1</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>). Cấu tạo của một timer phần cứng cực kỳ rõ ràng khi tách ra đúng 4 khối phối hợp nhau:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Nguồn xung nhịp (<code>f_CPU</code>)</span><span class="lz-v">Trên Arduino UNO, thạch anh/bộ cộng hưởng gốm gõ nhịp ở <code>16.000.000 Hz</code> (16 MHz) — cứ <code>62,5 ns</code> lại có một nhịp. Tốc độ này quá nhanh nếu muốn đo cỡ mili-giây mà không chia nhỏ.</span></div>
<div class="lz-layer"><span class="lz-k">2. Bộ chia tần — Prescaler (<code>N</code>)</span><span class="lz-v">Giống hộp số giảm tốc bằng phần cứng, chọn qua các bit <code>CSx2:0</code> (<em>Clock Select</em>). Trên Timer0/Timer1 của ATmega328P, nó chia <code>f_CPU</code> cho <code>1, 8, 64, 256 hoặc 1024</code> (riêng Timer2 có thêm <code>32</code> và <code>128</code>), hạ tốc độ đếm xuống còn <code>f_tick = f_CPU / N</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. Thanh ghi bộ đếm (<code>TCNTx</code>)</span><span class="lz-v">Bộ đếm nhị phân không dấu (<code>0..255</code> với Timer0/2 8 bit; <code>0..65535</code> với Timer1 16 bit) tự tăng thêm 1 (hoặc đếm lên rồi đếm xuống) sau mỗi nhịp đã chia. Khi chạm trần (<strong>TOP</strong>), nó quay về đáy (<strong>BOTTOM</strong> = <code>0</code>) và dựng cờ tràn <code>TOVx</code> (<em>Timer Overflow</em>).</span></div>
<div class="lz-layer"><span class="lz-k">4. Bộ so sánh &amp; chân ngõ ra (<code>OCRx</code>, <code>ICRx</code>, <code>OCx</code>)</span><span class="lz-v">Mạch so sánh phần cứng liên tục kiểm tra <code>TCNTx == OCRx</code> (<em>Output Compare Register</em> — thanh ghi so sánh ngõ ra) ở từng nhịp. Hễ khớp nhau, khối <strong>Waveform Generator</strong> (<em>bộ tạo dạng sóng</em>) tự lật thẳng chân phần cứng (<code>OC0A/B</code>, <code>OC1A/B</code>, <code>OC2A/B</code>) hoặc đặt lại <code>TCNTx</code> — <strong>không tốn một lệnh CPU nào</strong>!</span></div>
</div>
<p>Hãy để ý điều kỳ diệu sau khi firmware cấu hình xong mấy thanh ghi đó: lõi CPU có thể quay sang đọc nút bấm, xử lý gói tin Serial hoặc thậm chí đi ngủ, còn bộ chia tần, bộ đếm, bộ so sánh và chân ngõ ra vật lý vẫn tự chạy hoàn toàn trong phần cứng silic với độ chuẩn xác tuyệt đối.</p>

<h4>1.1 Ba bộ timer phần cứng trên ATmega328P — và ai đang chiếm chúng trên Arduino UNO</h4>
<p>Trước khi chạm vào bất kỳ thanh ghi timer nào trên Arduino UNO, bạn phải nắm chắc bản đồ sở hữu tài nguyên này theo datasheet Microchip ATmega328P (bản Automotive Atmel-7810 rev. 7810D, Chương 14, 15, 17) và mã lõi Arduino (<code>wiring.c</code>):</p>
<table>
<thead><tr><th>Timer phần cứng</th><th>Độ rộng (<code>TCNT</code>)</th><th>Hệ số chia (<code>N</code>)</th><th>Chân PWM phần cứng (AVR / UNO)</th><th>Chế độ &amp; tần số mặc định của Arduino</th><th>Thư viện / hàm đang chiếm dùng</th></tr></thead>
<tbody>
<tr><td><strong>Timer0</strong></td><td>8 bit (<code>0..255</code>)</td><td><code>1, 8, 64, 256, 1024</code></td><td><code>OC0A</code> = <code>PD6</code> (<strong>D6</strong>)<br><code>OC0B</code> = <code>PD5</code> (<strong>D5</strong>)</td><td>Fast PWM, <code>N = 64</code> &rarr; <strong><code>976,56 Hz</code></strong></td><td><code>millis()</code>, <code>micros()</code>, <code>delay()</code> — <strong>tránh sửa Timer0</strong> nếu không muốn làm hỏng toàn bộ đồng hồ thời gian của Arduino!</td></tr>
<tr><td><strong>Timer1</strong></td><td><strong>16 bit</strong> (<code>0..65535</code>)</td><td><code>1, 8, 64, 256, 1024</code></td><td><code>OC1A</code> = <code>PB1</code> (<strong>D9</strong>)<br><code>OC1B</code> = <code>PB2</code> (<strong>D10</strong>)</td><td>Phase-Correct PWM 8 bit, <code>N = 64</code> &rarr; <strong><code>490,20 Hz</code></strong></td><td><code>Servo.h</code>, <code>TimerOne</code> — “con ngựa thồ” mạnh nhất để bạn tự chế PWM servo 50 Hz, động cơ 25 kHz hay LED 12 bit</td></tr>
<tr><td><strong>Timer2</strong></td><td>8 bit (<code>0..255</code>)</td><td><code>1, 8, 32, 64, 128, 256, 1024</code></td><td><code>OC2A</code> = <code>PB3</code> (<strong>D11</strong>)<br><code>OC2B</code> = <code>PD3</code> (<strong>D3</strong>)</td><td>Phase-Correct PWM 8 bit, <code>N = 64</code> &rarr; <strong><code>490,20 Hz</code></strong></td><td><code>tone()</code> (và nhiều thư viện hồng ngoại IR) — gọi <code>tone()</code> sẽ tắt PWM ở <strong>D3 và D11</strong></td></tr>
</tbody>
</table>
<p>Ngay lập tức hai bí ẩn từ môn IOT102 đã sáng tỏ hoàn toàn: (1) vì sao trên mặt mạch UNO chỉ đúng 6 chân <code>3, 5, 6, 9, 10, 11</code> có dấu ngã <code>~</code> — vì đúng 6 chân vật lý đó được nối dây bên trong silic tới <code>OC0A/B</code>, <code>OC1A/B</code> và <code>OC2A/B</code>; và (2) vì sao tần số PWM mặc định của Arduino là <strong>976,56 Hz</strong> trên D5/D6 (Timer0 chạy Fast PWM) nhưng lại chỉ là <strong>490,20 Hz</strong> trên D3/D9/D10/D11 (Timer1/Timer2 chạy Phase-Correct PWM)!</p>

<h4>1.2 Đánh đổi Prescaler và bẫy tràn thanh ghi 16 bit (chạy thử thật)</h4>
<p>Chọn hệ số chia tần <code>N</code> luôn là cuộc kéo co giữa <strong>độ phân giải thời gian</strong> (mỗi nhịp đếm <code>t_tick = N / f_CPU</code> mịn cỡ nào) và <strong>chu kỳ tối đa</strong> (đếm được bao lâu trước khi tràn). Để đạt đúng tần số mục tiêu <code>f_target</code> ở chế độ CTC hoặc Fast PWM có trần <code>TOP</code> tuỳ chỉnh, hãy nhớ đếm từ <code>0</code> tới <code>TOP</code> (tính cả hai đầu) tốn đúng <strong><code>TOP + 1</code> nhịp</strong>, cho ta công thức vàng:</p>
<div class="callout ok"><p><strong>Công thức vàng cho Fast PWM / CTC:</strong> <code>f_out = f_CPU / (N &times; (TOP + 1))</code> &hArr; <strong><code>TOP = f_CPU / (N &times; f_target) &minus; 1</code></strong>.<br><strong>Nguyên tắc chọn:</strong> luôn chọn <strong>prescaler <code>N</code> nhỏ nhất</strong> sao cho giá trị <code>TOP</code> tính ra vẫn lọt gọn trong độ rộng thanh ghi (<code>&le; 255</code> với 8 bit, <code>&le; 65535</code> với 16 bit). <code>N</code> càng nhỏ thì <code>TOP</code> càng lớn, nghĩa là bạn có càng nhiều bước mịn để chỉnh độ rộng xung!</p></div>
<p><strong>Nếu <code>TOP</code> tính ra vượt quá 65.535 mà bạn vẫn gán thẳng vào thanh ghi 16 bit thì sao?</strong> Hãy nhớ thảm hoạ phần mềm nhúng có thật của <strong>tên lửa Ariane 5 chuyến bay 501 (ngày 4/6/1996)</strong> (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">báo cáo Uỷ ban điều tra ESA</a>): phép chuyển đổi vận tốc ngang từ số thực 64 bit sang số nguyên 16 bit có dấu đã ném ra một ngoại lệ tràn không được xử lý, làm sập máy tính dẫn đường và tên lửa phải tự huỷ chỉ sau vài chục giây rời bệ phóng. <strong>Lưu ý sự khác biệt về cơ chế:</strong> ở Ariane 5 là ngoại lệ tràn không được bắt làm dừng phần mềm; còn trong C với <code>uint16_t</code> là phép lặng lẽ cắt bỏ các bit cao (chia lấy dư 65.536), cực kỳ nguy hiểm vì hoàn toàn không có báo lỗi lúc chạy — nhét <code>1.999.999</code> vào thanh ghi 16 bit sẽ âm thầm biến nhịp <code>1 Hz</code> thành dao động <code>58,96 Hz</code> loạn xạ!</p>
<p>Chương trình C <code>chay/emb-7-2-timer-pwm/01-bo-dem-prescaler.c</code> lập đầy đủ bảng prescaler ATmega328P, giải 5 bài toán thực tế (gồm đúng cái bẫy tràn 16 bit đó) và chứng minh hai tần số mặc định của Arduino UNO:</p>
<pre><code class="language-c">// Tinh TOP = f_CPU / (N * f_target) - 1 va kiem tra tran thanh ghi
uint32_t max_reg = (ds[i].bits == 8) ? 255u : 65535u;
double top_exact = (F_CPU_HZ / ((double)ds[i].prescaler * ds[i].f_target_hz)) - 1.0;
long long top_round = llround(top_exact);

if (top_round &lt; 0 || (uint64_t)top_round &gt; max_reg) {
    uint16_t bi_cat = (uint16_t)top_round; // bay cat bit 16-bit am tham!
    double f_sai = F_CPU_HZ / ((double)ds[i].prescaler * ((double)bi_cat + 1.0));
}</code></pre>
<div class="out">== 1. Danh doi Prescaler tren ATmega328P (f_CPU = 16 MHz) ==
N     | f_tick        | t_tick (us) | Tran 8-bit (256) | Tran 16-bit (65536)
------+---------------+-------------+------------------+--------------------
   1  | 16000000.00 Hz |    0.0625 us |       0.0160 ms  |          4.096 ms
   8  | 2000000.00 Hz |    0.5000 us |       0.1280 ms  |         32.768 ms
  64  |  250000.00 Hz |    4.0000 us |       1.0240 ms  |        262.144 ms
 256  |   62500.00 Hz |   16.0000 us |       4.0960 ms  |       1048.576 ms
1024  |   15625.00 Hz |   64.0000 us |      16.3840 ms  |       4194.304 ms

== 2. Tinh TOP = f_CPU / (N * f_target) - 1 cho 5 bai toan thuc te ==

[1] CTC 1 ms (1000 Hz) - Timer0 8-bit (f_muc_tieu = 1000.0 Hz, N = 64, 8-bit)
  TOP = 249 (hop le &lt;= 255) | f_thuc = 1000.000 Hz | sai so = 0.0000%

[2] CTC 1 s (1 Hz) - Timer1 N=8 (TRAN!) (f_muc_tieu = 1.0 Hz, N = 8, 16-bit)
  TOP ly thuyet = 1999999 -&gt; VUOT TRAN 16-bit (max 65535)!
  BAY neu ghi thang vao uint16_t: bi cat con 33919 -&gt; f_thuc = 58.96 Hz (SAI BET!)

[3] CTC 1 s (1 Hz) - Timer1 N=256 (f_muc_tieu = 1.0 Hz, N = 256, 16-bit)
  TOP = 62499 (hop le &lt;= 65535) | f_thuc = 1.000 Hz | sai so = 0.0000%

[4] Servo 50 Hz - Timer1 Mode 14 N=8 (f_muc_tieu = 50.0 Hz, N = 8, 16-bit)
  TOP = 39999 (hop le &lt;= 65535) | f_thuc = 50.000 Hz | sai so = 0.0000%

[5] Dong co im lang 25 kHz - Timer1 N=1 (f_muc_tieu = 25000.0 Hz, N = 1, 16-bit)
  TOP = 639 (hop le &lt;= 65535) | f_thuc = 25000.000 Hz | sai so = 0.0000%

== 3. Vi sao analogWrite() mac dinh tren Arduino UNO co 2 tan so khac nhau ==
  Timer0 (D5, D6)   : Fast PWM 8-bit, N=64          -&gt; f = 16M / (64 * 256) = 976.56 Hz (T = 1.024 ms)
  Timer1 (D9, D10)  : Phase-Correct PWM 8-bit, N=64 -&gt; f = 16M / (64 * 510) = 490.20 Hz (T = 2.040 ms)
  Timer2 (D3, D11)  : Phase-Correct PWM 8-bit, N=64 -&gt; f = 16M / (64 * 510) = 490.20 Hz (T = 2.040 ms)</div>
<p>Nhìn kỹ 4 bài toán <code>[1]</code>, <code>[3]</code>, <code>[4]</code>, <code>[5]</code> — đây là bốn bộ số “vàng” dùng đi dùng lại trên mọi dự án AVR: <code>TOP = 249</code> ở <code>N = 64</code> cho đúng nhịp <code>1,000 ms</code>; <code>TOP = 62.499</code> ở <code>N = 256</code> cho đúng nhịp tim <code>1,000 Hz</code>; <code>TOP = 39.999</code> ở <code>N = 8</code> cho đúng khung servo <code>50,000 Hz</code> mịn tới <code>0,5 &mu;s/tick</code>; và <code>TOP = 639</code> ở <code>N = 1</code> cho đúng PWM động cơ im lặng <code>25.000,000 Hz</code> với 640 nấc tốc độ — tất cả đều đạt <strong>sai số tần số 0,0000%</strong>!</p>

<h3>2. Tần số, độ rộng xung và hai chế độ PWM: Fast PWM so với Phase-Correct PWM</h3>
<p>Một tín hiệu <strong>PWM</strong> (<em>Pulse Width Modulation</em> — điều chế độ rộng xung) được xác định trọn vẹn bởi hai con số độc lập:</p>
<ul>
<li><strong>Tần số <code>f_PWM = 1 / T</code> (Hz):</strong> số chu kỳ lặp lại trong 1 giây (<code>T</code> là chu kỳ). Do prescaler <code>N</code>, trần đếm <code>TOP</code> và kiểu đếm (răng cưa hay tam giác) quyết định.</li>
<li><strong>Chu kỳ nhiệm vụ — Duty cycle <code>D = t_ON / T</code> (0%–100%):</strong> tỉ lệ thời gian chân ở mức <code>HIGH</code> trong mỗi chu kỳ (do thanh ghi so sánh <code>OCR</code> quyết định). <strong>Điện áp trung bình</strong> qua một chu kỳ là <code>V_avg = D &times; V_HIGH</code> (ví dụ duty 30% trên chân 5 V cấp công suất trung bình tương đương <code>1,5 V</code> — dù điện áp tức thời trên dây vẫn nhảy giữa <code>0 V</code> và <code>5 V</code>!).</li>
</ul>
<p>Timer phần cứng có bốn chế độ chạy nền tảng mà bạn sẽ gặp lại trong datasheet của hầu như mọi họ vi điều khiển (AVR, STM32, ESP32):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chế độ 1 · Normal</span><span class="lz-t">Đếm tự do tới MAX</span><span class="lz-d"><code>TCNT</code> đếm <code>0 &rarr; MAX</code> (255 hoặc 65535) rồi quay về <code>0</code>. Dùng để đo khoảng thời gian trôi qua hoặc tạo nhịp tràn đơn giản.</span></div>
<div class="lz-step"><span class="lz-k">Chế độ 2 · CTC</span><span class="lz-t">Xoá bộ đếm khi khớp</span><span class="lz-d"><em>Clear Timer on Compare Match</em>: <code>TCNT</code> đếm <code>0 &rarr; OCRxA</code> rồi đặt về <code>0</code>. Dùng tạo ngắt định kỳ chuẩn xác (như nhịp hệ thống 1 ms ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>) hoặc phát sóng vuông âm thanh (<code>f = f_CPU / (2 &times; N &times; (OCR + 1))</code>).</span></div>
<div class="lz-step"><span class="lz-k">Chế độ 3 · Fast PWM</span><span class="lz-t">Răng cưa (đếm một chiều)</span><span class="lz-d"><code>TCNT</code> leo <code>0 &rarr; TOP</code> rồi rơi thẳng về <code>0</code>. Cho tần số cao nhất (<code>f = f_CPU / (N &times; (TOP + 1))</code>) — hợp làm mờ LED, điều tốc động cơ DC, nguồn xung và servo 50 Hz.</span></div>
<div class="lz-step"><span class="lz-k">Chế độ 4 · Phase-Correct</span><span class="lz-t">Tam giác (đếm hai chiều)</span><span class="lz-d"><code>TCNT</code> đếm lên <code>0 &rarr; TOP</code> rồi đếm lùi về <code>0</code> đối xứng. Tần số gần bằng một nửa (<code>f = f_CPU / (2 &times; N &times; TOP)</code>), giữ tâm xung cố định khi đổi duty — ưa chuộng trong cầu điều khiển động cơ và tắt sạch 0%.</span></div>
</div>
<p><strong>Vì sao cần Phase-Correct PWM (PWM giữ pha) khi Fast PWM nhanh gấp đôi?</strong> Hãy nhìn điều gì xảy ra lúc bạn mở rộng hay thu hẹp độ rộng xung: ở Fast PWM, cạnh lên luôn bị ghim cứng ở <code>BOTTOM</code> còn chỉ mình cạnh xuống dịch sang phải — làm <em>trọng tâm xung</em> bị trượt pha theo thời gian. Ở Phase-Correct PWM, cả hai cạnh xung co giãn đối xứng quanh đáy/đỉnh, giữ pha ổn định giúp giảm nhiễu điện từ và giảm rung mô-men trên mạch điều khiển động cơ nhiều pha — đồng thời Phase-Correct PWM xuất được đúng <code>0,00%</code> tại <code>OCR = 0</code> mà không dính gai xung!</p>
<p><strong>Đoạn mã minh hoạ đặt thanh ghi CTC tạo đúng nhịp 1 ms (câu phỏng vấn kinh điển):</strong> ở Demo 01 ta đã tính được <code>TOP = 249</code> tại <code>N = 64</code> trên Timer0 8 bit cho đúng chu kỳ CTC <code>1.000 Hz</code> (<code>1,000 ms</code>). Khi lập trình thanh ghi AVR trực tiếp, việc nạp chế độ, prescaler và ngưỡng so sánh chỉ gói gọn trong 5 dòng:</p>
<pre><code class="language-c">// Ma minh hoa thanh ghi AVR: Timer0 CTC 1 ms (1000 Hz, N = 64, TOP = 249)
TCCR0A = (1u &lt;&lt; WGM01);                // Mode 2: CTC (TOP = OCR0A), xoa WGM00
TCCR0B = 0u;                           // tam dung clock khi dang nap thanh ghi
TCNT0  = 0u;                           // dat bo dem ve 0
OCR0A  = 249u;                         // 250 tick * 4 us/tick = 1.000 ms
TCCR0B = (1u &lt;&lt; CS01) | (1u &lt;&lt; CS00);  // prescaler N = 64 (CS02:0 = 011) -&gt; chay</code></pre>
<p><em>Lưu ý:</em> đây là <strong>đoạn mã minh hoạ cấu hình thanh ghi trần</strong> (hãy nhớ mục 1.1: trên Arduino UNO, Timer0 đang nuôi <code>millis()</code> và <code>delay()</code> nên không ghi đè trong sketch cần hai hàm đó). Cứ mỗi <code>1,000 ms</code>, phần cứng tự đưa <code>TCNT0</code> về <code>0</code> và dựng cờ khớp <code>OCF0A</code> — phần bật ngắt (<code>TIMSK0</code>) và viết hàm phục vụ ngắt <code>ISR(TIMER0_COMPA_vect)</code> sẽ học chuyên sâu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>. (Tương tự, để tạo nhịp <code>1 Hz</code> của Demo 01 trên Timer1 16 bit, ta áp đúng cùng khuôn mẫu: chọn CTC Mode 4 bằng <code>WGM12 = 1</code>, nạp <code>OCR1A = 62499u</code> và chọn <code>N = 256</code> bằng <code>CS12 = 1</code>.)</p>

<h4>2.1 Chạy thử thật: Fast PWM so với Phase-Correct từng nhịp, bẫy gai 1 tick ở <code>OCR = 0</code> và Double Buffering</h4>
<p>Hai chi tiết trong datasheet khiến hầu hết người mới ngã ngửa khi rời <code>analogWrite()</code> sang viết thanh ghi trực tiếp:</p>
<ol>
<li><strong>Bẫy gai hẹp 1 tick ở <code>OCR = 0</code> trong Fast PWM (datasheet ATmega328P mục 14.7.3 &amp; 15.9.3):</strong> ở chế độ Fast PWM không đảo (<em>non-inverting</em>, <code>COMx1:0 = 10</code>), phần cứng kéo chân lên HIGH tại <code>BOTTOM</code> (<code>TCNT = 0</code>) và hạ xuống LOW ở nhịp <em>sau</em> khi <code>TCNT == OCR</code>. Tức là chân ở mức HIGH đúng <strong><code>OCR + 1</code> nhịp</strong>! Ngay cả khi bạn ghi <code>OCR = 0</code>, chân vẫn lóe ra một gai HIGH rộng 1 tick (<code>1 / 256 = 0,39%</code>) mỗi chu kỳ — khiến bóng LED cứ sáng mờ mờ không tắt hẳn! (Hàm <code>analogWrite(pin, 0)</code> của Arduino phải giấu hiện tượng này bằng cách tự gọi <code>digitalWrite(pin, LOW)</code> thay vì nạp <code>OCR = 0</code>.)</li>
<li><strong>Đệm kép — Double Buffering (thanh ghi bóng):</strong> ở các chế độ PWM, khi code của bạn ghi giá trị <code>OCR</code> mới giữa chừng chu kỳ, phần cứng <em>không</em> nhét thẳng nó vào bộ so sánh đang chạy. Nó cất vào một <strong>thanh ghi đệm bóng (shadow buffer)</strong> rồi chờ tới đúng mốc <code>BOTTOM</code> (Fast PWM) hoặc <code>TOP</code> (Phase-Correct) mới nạp sang sạch sẽ. Nếu không có đệm kép, hạ <code>OCR</code> xuống thấp hơn <code>TCNT</code> hiện tại sẽ khiến bộ đếm bỏ lỡ phép so sánh và bung xung 100% công suất cực kỳ nguy hiểm!</li>
</ol>
<p>Chương trình mô phỏng C <code>chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc.c</code> cho timer AVR chạy từng nhịp để bạn tận mắt thấy cả ba hiện tượng trên màn hình (<code>#</code> = HIGH, <code>_</code> = LOW):</p>
<pre><code class="language-c">// Fast PWM khong dao: HIGH khi TCNT = 0..OCR (tong OCR+1 tick), LOW khi OCR+1..TOP
int out_fast = (t &lt;= ocr) ? 1 : 0;

// Phase-Correct khong dao: xoa khi dem len gap OCR, bat khi dem xuong gap OCR
if (ocr == 0)           out = 0;
else if (ocr &gt;= top)    out = 1;
else if (up &amp;&amp; t == ocr)  out = 0; // xoa khi dang dem LEN
else if (!up &amp;&amp; t == ocr) out = 1; // bat khi dang dem XUONG</code></pre>
<div class="out">== 1. So sanh dang song tung nhip (TOP = 7, OCR = 3, non-inverting) ==
Fast PWM (rang cua, chu ky = 8 tick):
  TCNT : 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 
  OUT  : # # # # _ _ _ _ # # # # _ _ _ _ 
  -&gt; Duty Fast PWM = 4/8 = 50.00%

Phase-Correct PWM (tam giac doi xung, chu ky = 14 tick):
  TCNT : 0 1 2 3 4 5 6 7 6 5 4 3 2 1 
  OUT  : # # # _ _ _ _ _ _ _ _ # # # 
  -&gt; Duty Phase-Correct = 6/14 = 42.86% (tan so bang 0.57x Fast PWM)

== 2. Bay gai 1 tick o OCR = 0 tren Timer 8-bit (TOP = 255) ==
OCR  | Fast PWM (OCR+1)/256 | Phase-Correct (OCR/255) | Ghi chu
-----+----------------------+-------------------------+-------------------------------------
  0  |               0.39%  |                  0.00%  | Fast PWM CON GAI 1 TICK (0.39%), KHONG TAT HAN!
  1  |               0.78%  |                  0.39%  | 
 64  |              25.39%  |                 25.10%  | 
127  |              50.00%  |                 49.80%  | Fast PWM dat dung 50.00% o OCR=127
128  |              50.39%  |                 50.20%  | 
254  |              99.61%  |                 99.61%  | 
255  |             100.00%  |                100.00%  | Ca 2 dat 100.00% (luon HIGH)

== 3. Vi sao PWM can Double Buffering khi doi OCR giua chu ky (TOP = 7) ==
Kich ban: chu ky 1 OCR=5, tai TCNT=4 firmware doi OCR xuong 2.
  Khong dem (loi): ########|###_____| &lt;- Chu ky 1 dinh 100% (LO MATCH!)
  Co dem (chuan) : ######__|###_____| &lt;- Chu ky 1 tron 6/8, chu ky 2 gon 3/8</div>
<p>Hãy nhìn Phần 3: chỉ một dòng ký tự đủ thấy vì sao cơ chế đệm kép phần cứng cứu động cơ và MOSFET khỏi những cú giật 100% công suất bất ngờ. Thêm một điểm tinh tế riêng của AVR với các <strong>thanh ghi 16 bit của Timer1</strong> (<code>TCNT1</code>, <code>OCR1A</code>, <code>ICR1</code>): vì bus dữ liệu ATmega328P chỉ rộng 8 bit, mỗi lần ghi thanh ghi 16 bit thật ra tốn 2 lệnh đi qua một thanh ghi chốt tạm chung tên là <code>TEMP</code>. Trình biên dịch C tự lo đúng thứ tự byte khi bạn viết <code>OCR1A = 2999;</code> — nhưng nếu một hàm ngắt (ISR) chen vào giữa 2 byte đó và cũng động tới một thanh ghi 16 bit của Timer1, thanh ghi <code>TEMP</code> sẽ bị ghi đè hỏng số! Cách khoá vùng găng (<em>critical section</em>) chống lỗi đua dữ liệu này sẽ được dạy kỹ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên xoá cấu hình mặc định của Arduino trong <code>TCCR1A</code>/<code>TCCR1B</code> trước khi cài Timer1, hoặc quên bật <code>DDRB</code>!</strong> Trước khi <code>setup()</code> của bạn chạy, hàm <code>init()</code> ẩn của Arduino (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a>) đã đặt sẵn <code>TCCR1A = (1 &lt;&lt; WGM10)</code> và <code>TCCR1B = (1 &lt;&lt; CS11) | (1 &lt;&lt; CS10)</code>. Nếu bạn cấu hình Mode 14 bằng toán tử <code>|=</code> mà quên viết <code>TCCR1A = 0; TCCR1B = 0;</code> trước, bit <code>WGM10 = 1</code> còn sót lại sẽ âm thầm biến Mode 14 thành Mode 15 (<code>TOP = OCR1A</code>) và bit <code>CS10 = 1</code> còn sót giữ nguyên prescaler 64 thay vì 8! Ngoài ra, dù cấu hình timer đúng từng bit mà quên <code>DDRB |= (1 &lt;&lt; PB1)</code>, chân D9 vẫn ở chế độ ngõ vào nên điện áp im re ở 0 V. Luôn xoá trắng <code>TCCR1A/B</code> trước và nhớ cấu hình <code>DDR</code> là ngõ ra.</p></div>

<h3>3. PWM trong thực tế: LED, động cơ DC và servo đòi hỏi cấu hình hoàn toàn khác nhau</h3>
<p>Hiểu nhầm lớn nhất của người mới là nghĩ “PWM nào chẳng như nhau — cứ gọi <code>analogWrite()</code> cho tất cả”. Sự thật là LED, động cơ DC và servo đáp ứng với <strong>ba đặc tính vật lý hoàn toàn khác nhau</strong> của sóng PWM:</p>
<table>
<thead><tr><th>Cơ cấu chấp hành</th><th>Thứ nó quan tâm</th><th>Tần số PWM khuyến nghị</th><th>Độ phân giải cần thiết</th><th>Điểm mấu chốt điện học &amp; firmware</th></tr></thead>
<tbody>
<tr><td><strong>LED</strong> (đèn báo / đèn chiếu / RGB)</td><td>Duty cycle (<code>0–100%</code>) &rarr; độ sáng cảm nhận</td><td>&ge; 200 Hz (mắt hết nháy); <strong>1–4 kHz+</strong> (quay điện thoại không sọc đen)</td><td><strong>10–12 bit</strong> nếu hiệu chỉnh Gamma (8 bit bị giật bậc ở vùng tối)</td><td>Luôn có điện trở hạn dòng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>); áp đường cong Gamma ~2,2</td></tr>
<tr><td><strong>Động cơ DC</strong> (bánh xe / quạt / bơm)</td><td>Duty cycle (<code>0–100%</code>) &rarr; mô-men / tốc độ trung bình</td><td><strong>20–25 kHz</strong> (vượt ngưỡng tai người ~20 kHz, tổn hao MOSFET vẫn thấp)</td><td>8–10 bit (<code>256–1000</code> nấc là dư dùng)</td><td><strong>TUYỆT ĐỐI không nối thẳng GPIO!</strong> Dùng MOSFET mức logic + <code>Rg</code> + <code>Rpd</code> + diode dập xung hoặc cầu H (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>)</td></tr>
<tr><td><strong>Servo</strong> (SG90 / MG996R)</td><td><strong>Độ rộng xung tuyệt đối</strong> (<code>~1,0–2,0 ms</code>) trong khung <code>20 ms</code> (chỉ chiếm <code>5–10%</code> duty!)</td><td><strong>50 Hz</strong> (đúng chu kỳ <code>20 ms</code>)</td><td><strong>Timer 16 bit</strong> (<code>0,5–1 &mu;s</code>/tick); timer 8 bit quá thô!</td><td>Cấp nguồn 5 V riêng + nối chung <code>GND</code>; kẹp giới hạn góc tránh kẹt bánh răng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-5-servo-stepper">bài 9.5</a>)</td></tr>
</tbody>
</table>

<h4>3.1 Làm mờ LED: vì sao Gamma 8 bit bị giật bậc và Timer1 12 bit xử lý dứt điểm thế nào</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">Trong IOT102 5.3</a>, hộp “Ngoài giáo trình” từng nhắc một sự thật sinh học thú vị: mắt người cảm nhận độ sáng theo kiểu logarit (phi tuyến), nên tăng duty đều từng bước nhìn sẽ thấy đèn vọt sáng gắt ở đoạn <code>0 &rarr; 20</code> rồi gần như đứng yên ở đoạn <code>200 &rarr; 255</code>. Áp đường cong hiệu chỉnh gamma (<em>gamma correction</em>, phổ biến là <code>duty = (level / 255)^2,2</code>) giúp mắt thấy mượt hơn — <strong>nhưng lại đẻ ra một bài toán lượng tử hoá ẩn trên timer 8 bit!</strong></p>
<p>Hãy chạy <code>chay/emb-7-2-timer-pwm/03-pwm-led-gamma.c</code> để thấy timer 8 bit (<code>TOP = 255</code>) bị mất bậc thê thảm thế nào so với cấu hình Timer1 16 bit thành bộ PWM 12 bit (<code>N = 1, ICR1 = 4095</code> &rarr; <code>f_PWM = 16 MHz / 4096 = 3.906,25 Hz</code>, hoàn toàn hết sọc nhấp nháy ngay cả khi quay video bằng điện thoại):</p>
<pre><code class="language-c">static uint16_t gamma_to_ocr(uint8_t level, uint16_t top, double gamma) {
    if (level == 0) return 0;
    double norm = (double)level / 255.0;
    double corrected = pow(norm, gamma);
    long val = lround(corrected * (double)top);
    return (uint16_t)(val &gt; top ? top : val);
}</code></pre>
<div class="out">== 1. Bang do sang LED: Tuyen tinh vs Gamma 2.2 (Timer 8-bit vs Timer1 12-bit) ==
Muc mat | Tuyen tinh 8-bit | Gamma 2.2 (8-bit, 0..255) | Gamma 2.2 (12-bit, 0..4095)
--------+------------------+---------------------------+----------------------------
  0/255 |    0 (  0.00%)  |    0 (  0.00%)           |    0 (  0.00%)
  4/255 |    4 (  1.57%)  |    0 (  0.00%)           |    0 (  0.00%)
  8/255 |    8 (  3.14%)  |    0 (  0.00%)           |    2 (  0.05%)
 12/255 |   12 (  4.71%)  |    0 (  0.00%)           |    5 (  0.12%)
 16/255 |   16 (  6.27%)  |    1 (  0.39%)           |    9 (  0.22%)
 24/255 |   24 (  9.41%)  |    1 (  0.39%)           |   23 (  0.56%)
 32/255 |   32 ( 12.55%)  |    3 (  1.18%)           |   43 (  1.05%)
 64/255 |   64 ( 25.10%)  |   12 (  4.71%)           |  196 (  4.79%)
128/255 |  128 ( 50.20%)  |   56 ( 21.96%)           |  899 ( 21.95%)
192/255 |  192 ( 75.29%)  |  137 ( 53.73%)           | 2193 ( 53.55%)
255/255 |  255 (100.00%)  |  255 (100.00%)           | 4095 (100.00%)

== 2. Dem so bac sang THUC SU phan biet duoc sau khi luong tu hoa Gamma 2.2 ==
  Vung toi (muc 0..32, co 33 muc dau vao):
    Timer 8-bit  (TOP=255)  : chi con  4 bac phan biet -&gt; bi giat bac ro ret!
    Timer1 12-bit(TOP=4095) : giu duoc 26 bac phan biet -&gt; mo dan cuc muot!
  Toan dai (muc 0..255, co 256 muc dau vao):
    Timer 8-bit  (TOP=255)  : 184 / 256 bac phan biet
    Timer1 12-bit(TOP=4095) : 249 / 256 bac phan biet (f_PWM = 16M/4096 = 3906.25 Hz, khong nhay tren camera)</div>
<p>Nhìn con số ở vùng tối (<code>mức 0..32</code>): timer 8 bit bóp nát 33 mức đầu vào thành <strong>chỉ còn đúng 4 bậc nguyên</strong> (<code>0, 1, 2, 3</code>), khiến đèn ngủ thở sáng bị khựng bậc rất khó chịu! Chuyển sang PWM 12 bit trên Timer1 (hoặc LEDC 12 bit trên ESP32) giữ lại tới <strong>26 bậc mượt mà</strong> ở cùng vùng tối đó, đồng thời đẩy tần số lên <code>3,9 kHz</code> giúp camera điện thoại quay hoàn toàn sạch sọc. (Trong firmware thương mại, kỹ sư tính sẵn bảng tra gamma lưu vào Flash bằng <code>const</code>/<code>PROGMEM</code> thay vì gọi hàm số thực <code>pow()</code> nặng nề trong <code>loop()</code>!)</p>

<h4>3.2 Động cơ DC: vì sao xe robot Arduino kêu rít tai và vì sao 20–25 kHz là “điểm ngọt”</h4>
<p>Mọi sinh viên từng lắp xe robot Arduino ở môn IOT102 đều gặp hai hiện tượng lạ: (1) dưới khoảng 20–35% duty, bánh xe đứng im không chịu quay (<strong>vùng chết ma sát tĩnh — deadband</strong>) mà lại kêu rè rè rất to; và (2) ngay cả lúc xe đang chạy, động cơ vẫn phát tiếng rít chói tai. Tại sao? Vì cuộn dây đồng của động cơ DC nằm trong từ trường nam châm — cấu tạo y hệt cuộn loa! Khi Arduino cấp PWM mặc định <strong>490 Hz</strong> hay <strong>976 Hz</strong>, cả hai tần số này nằm trọn trong dải nghe của tai người (<code>20 Hz–20 kHz</code>), biến vỏ động cơ thành một cái loa mini kêu váng cả phòng.</p>
<p>Vậy tại sao không vặn tần số PWM lên hẳn <code>500 kHz</code> cho êm tuyệt đối? Vì có hai hiện tượng vật lý kéo ngược chiều nhau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Quá thấp (&lt; 1 kHz)</span><span class="lz-t">Dòng ngắt quãng &amp; rít tai</span><span class="lz-d">Hằng số thời gian <code>L/R</code> của cuộn dây động cơ không đủ giữ dòng qua khoảng tắt dài: dòng tụt về <code>0 A</code> mỗi chu kỳ (gợn sóng <code>&Delta;I</code> lớn), gây rung giật mô-men và tiếng rít lớn.</span></div>
<div class="lz-step"><span class="lz-k">Điểm ngọt (20–25 kHz)</span><span class="lz-t">Siêu âm im lặng &amp; mượt</span><span class="lz-d">Vượt ngưỡng tai người (hết rít!), độ tự cảm cuộn dây san phẳng dòng điện với gợn sóng rất nhỏ, còn tổn hao chuyển mạch của MOSFET vẫn thấp. (Đó là lý do quạt PC 4 dây và mạch lái động cơ hiện đại hay chuẩn hoá quanh ~25 kHz!)</span></div>
<div class="lz-step"><span class="lz-k">Quá cao (&gt; 100 kHz)</span><span class="lz-t">Tổn hao chuyển mạch tăng mạnh, lợi ích không thêm</span><span class="lz-d">Tổn hao chuyển mạch tăng tỉ lệ thuận với tần số (tăng 10&times; từ 25 kHz lên 250 kHz) mà độ êm dòng gần như không cải thiện thêm. Với MOSFET lớn, dòng tải nặng hoặc mạch lái cổng chậm, nhiệt phát sinh sẽ làm nóng thật sự.</span></div>
</div>
<p>Mô phỏng vật lý Node.js <code>chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code> tích phân dòng điện cuộn dây của một động cơ DC 12 V (giả định minh hoạ: <code>R = 4 &Omega;</code>, <code>L = 2 mH</code>, sức phản điện động <code>V_bemf = 4 V</code>, duty <code>50%</code>, diode dập xung <code>Vf = 0,7 V</code>, MOSFET <code>Rds(on) = 40 m&Omega;</code>, thời gian chuyển mạch <code>t_sw = 100 ns</code>) quét từ <code>50 Hz</code> lên tới <code>250 kHz</code>:</p>
<pre><code class="language-javascript">// Luc BAT: L * di/dt = V_bus - V_bemf - i * R
// Luc TAT: L * di/dt = -V_diode - V_bemf - i * R (diode flyback chan i &gt;= 0)
const pCondMw = (iSqOnSum / stepsPerCycle) * R_DS_ON * 1000.0;
const pSwMw   = 0.5 * V_BUS * iAvg * T_SW * fHz * 1000.0;</code></pre>
<div class="out">== Mo phong tan so PWM cho dong co DC 12 V (gia dinh: R=4 Ohm, L=2 mH, V_bemf=4 V, Duty=50%) ==
Gia dinh MOSFET: Rds(on)=40 mOhm, t_sw=100 ns, diode flyback Vf=0.7 V (tau = L/R = 0.50 ms)
f_PWM     | I_min  | I_max  | Gon dI | P_dan  | P_chuyen | Tong MOSFET | Danh gia
----------+--------+--------+--------+--------+----------+-------------+---------------------------------------------------
    50 Hz |  0.00A |  2.00A |  2.00A | 74.5mW |    0.0mW |      74.5mW | QUA THAP (dong ngat quang, dong co rung giat)
   490 Hz |  0.00A |  1.74A |  1.74A | 31.4mW |    0.2mW |      31.6mW | REU TAI (trong dai nghe 20 Hz-20 kHz!)
   976 Hz |  0.00A |  1.28A |  1.28A | 14.0mW |    0.3mW |      14.4mW | REU TAI (trong dai nghe 20 Hz-20 kHz!)
    4 kHz |  0.21A |  0.61A |  0.40A |  3.8mW |    1.0mW |       4.8mW | REU TAI (trong dai nghe 20 Hz-20 kHz!)
   20 kHz |  0.37A |  0.45A |  0.08A |  3.4mW |    4.9mW |       8.4mW | DIEM NGOT (im lang sieu am, gon song &amp; nhiet thap)
   25 kHz |  0.38A |  0.44A |  0.06A |  3.4mW |    6.2mW |       9.6mW | DIEM NGOT (im lang sieu am, gon song &amp; nhiet thap)
  100 kHz |  0.40A |  0.42A |  0.02A |  3.4mW |   24.7mW |      28.1mW | TON HAO CHUYEN MACH TANG MANH (it loi ich them)
  250 kHz |  0.41A |  0.42A |  0.01A |  3.4mW |   61.9mW |      65.3mW | TON HAO CHUYEN MACH TANG MANH (it loi ich them)</div>
<p>Hãy ngắm đường cong hình chữ U của tổn hao MOSFET! Ở <code>50–976 Hz</code>, dòng điện dập lên xuống tận <code>0 A &harr; 1,28–2,00 A</code> (vừa kêu rít vừa làm tổn hao dẫn <code>I&sup2;R</code> vọt lên tới <code>74,5 mW</code>!). Tới <code>20–25 kHz</code>, gợn sóng dòng chỉ còn <code>0,06–0,08 A</code> êm ru, hết sạch tiếng rít và tổng tổn hao MOSFET chưa tới <code>10 mW</code>. Đẩy lên <code>250 kHz</code>, tổn hao chuyển mạch tăng tỉ lệ thuận <strong>gấp 10 lần</strong> (từ <code>6,2 mW</code> ở <code>25 kHz</code> lên <code>61,9 mW</code> ở <code>250 kHz</code>) mà lợi ích gần như không thêm (gợn dòng chỉ giảm từ <code>0,06 A</code> xuống <code>0,01 A</code>). <em>Lưu ý về quy mô:</em> các con số cỡ vài chục mW này chỉ đúng với <strong>giả định mô phỏng tải nhẹ <code>0,4 A</code> và cạnh đóng mở nhanh <code>t_sw = 100 ns</code></strong>. Trên MOSFET công suất lớn, động cơ ăn dòng cao (ví dụ <code>24 V / 10 A</code>) hoặc điện trở cổng lớn làm chuyển mạch chậm (<code>t_sw &approx; 500 ns</code>, bạn sẽ tự thử ở phần Thực hành), tổn hao chuyển mạch vọt ngay lên nhiều watt (<code>0,5 &times; 24 V &times; 10 A &times; 500 ns &times; 100 kHz = 6 W</code>) khiến MOSFET nóng thật sự. (Để vừa điều tốc vừa đảo chiều quay động cơ DC, bạn ghép tín hiệu PWM này với mạch cầu H như TB6612FNG — học sâu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>.)</p>
<div class="callout danger"><p><strong>An toàn điện cho tầng công suất PWM:</strong> (1) <strong>Tuyệt đối không nối thẳng động cơ DC, quạt, van điện từ hay cuộn relay vào chân PWM của vi điều khiển</strong> — phải đi qua MOSFET mức logic có điện trở cổng (<code>Rg &approx; 220 &Omega;</code>), điện trở kéo xuống cổng <code>10 k&Omega;</code> (<code>Rpd</code>), <strong>diode dập xung (flyback diode)</strong> nối song song ngược chiều hai đầu động cơ và nguồn riêng nối chung <code>GND</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>). (2) <strong>Không tự làm mạch dimmer cắt pha điện lưới 220 V hay đấu relay trần vào 220 V</strong> khi chưa có người hướng dẫn chuyên môn — giữ mọi thực nghiệm điện áp lưới trong mô phỏng hoặc module cách ly đạt chuẩn. (3) Cẩn trọng với pin LiPo nuôi robot/servo (tránh chập cực) và xả tĩnh điện (ESD) trước khi cầm vào bo mạch trần.</p></div>

<h4>3.3 Điều khiển Servo chuẩn xác 50 Hz / 1–2 ms bằng Timer1 phần cứng (không cần <code>Servo.h</code>!)</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">Đã học ở IOT102 6.3</a>: một servo vị trí tiêu chuẩn nhận khung xung lặp lại đúng <strong>50 Hz</strong> (chu kỳ <code>20 ms = 20.000 &mu;s</code>), trong đó <em>độ rộng xung HIGH</em> mã hoá góc quay: tiêu chuẩn là <code>1,0 ms &rarr; 0&deg;</code>, <code>1,5 ms &rarr; 90&deg;</code> và <code>2,0 ms &rarr; 180&deg;</code> (lưu ý: một số mẫu servo giá rẻ như các bản SG90 trên thị trường nhận dải rộng hơn cỡ <code>500–2400 &mu;s</code> cho hết hành trình — luôn kiểm tra datasheet đúng mã servo và chỉnh <code>min_us</code>/<code>max_us</code> cẩn thận kẻo servo đâm kịch cữ làm vỡ bánh răng nhựa!).</p>
<p>Vì sao bạn <strong>không thể</strong> lái servo mượt bằng timer 8 bit ở 50 Hz? Vì toàn bộ dải góc <code>0&deg;..180&deg;</code> (<code>1,0 ms &rarr; 2,0 ms</code>) chỉ chiếm đúng <strong>5%</strong> chiều rộng khung <code>20 ms</code> (từ duty <code>5%</code> tới <code>10%</code>)! Chia 256 nấc cho <code>20.000 &mu;s</code> thì mỗi tick rộng tới <code>78,125 &mu;s</code> — cả dải <code>1000 &mu;s</code> chỉ nhét vừa <strong>12 bước nhảy thô kệch</strong> (mỗi nấc giật <code>15&deg;</code>!). Giờ chuyển sang <strong>Timer1 16 bit ở Fast PWM Mode 14</strong> (<code>TOP = ICR1</code>, prescaler <code>N = 8</code> &rarr; <code>0,5 &mu;s/tick</code>, <code>ICR1 = 39.999</code>): cùng cửa sổ <code>1,0–2,0 ms</code> đó giờ có tới <strong>2.000 nấc phần cứng</strong> (mịn <code>0,09&deg;/bước</code>!), phát xung <strong>tốn 0% CPU</strong> và <strong>0 giật nhịp (jitter)</strong>!</p>
<p>Chương trình C <code>chay/emb-7-2-timer-pwm/04-pwm-servo-timer1.c</code> chứng minh cú nhảy độ phân giải đó và kiểm thử hàm C thuần <code>servo_angle_to_ocr1a()</code> — chính hàm ta sẽ thả nguyên xi vào firmware Wokwi ở dưới (áp dụng kỹ thuật kiểm thử native từ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>):</p>
<pre><code class="language-c">static uint16_t servo_angle_to_ocr1a(int angle_deg, uint16_t min_us, uint16_t max_us) {
    if (angle_deg &lt; 0) angle_deg = 0;         // chan an toan: bao ve banh rang servo
    if (angle_deg &gt; 180) angle_deg = 180;
    uint32_t span_us  = (uint32_t)(max_us - min_us);
    uint32_t pulse_us = (uint32_t)min_us + (span_us * (uint32_t)angle_deg + 90u) / 180u;
    uint32_t ticks    = pulse_us * 2u;        // N=8 tai 16 MHz =&gt; 0.5 us/tick =&gt; 2 tick/us
    return (ticks &gt; 0u) ? (uint16_t)(ticks - 1u) : 0u; // Fast PWM: do rong = OCR1A + 1 tick
}</code></pre>
<div class="out">== 1. Vi sao Timer 8-bit KHONG DU do chinh xac cho Servo 50 Hz (khung 20 ms) ==
  Timer 8-bit  (TOP=255)   : 78.125 us/tick -&gt; trong dai 1.0..2.0 ms chi co   12 buoc (~15.00 do/buoc!)
  Timer1 16-bit(ICR1=39999): 0.500 us/tick -&gt; trong dai 1.0..2.0 ms co toi 2000 buoc (~0.09 do/buoc!)

== 2. Bang thanh ghi Timer1 (Mode 14, N=8, ICR1=39999) cho dai xung 1000..2000 us ==
Goc lenh | Sau chan | OCR1A | So tick | Xung thuc (us) | Duty (/20ms) | Trang thai
---------+----------+-------+---------+----------------+--------------+---------------------------
  -20 do |     0 do |  1999 |    2000 |      1000.0 us |       5.00%  | DA CHAN AN TOAN (tranh ket!)
    0 do |     0 do |  1999 |    2000 |      1000.0 us |       5.00%  | HOP LE (phan cung tu phat)
   30 do |    30 do |  2333 |    2334 |      1167.0 us |       5.83%  | HOP LE (phan cung tu phat)
   45 do |    45 do |  2499 |    2500 |      1250.0 us |       6.25%  | HOP LE (phan cung tu phat)
   90 do |    90 do |  2999 |    3000 |      1500.0 us |       7.50%  | HOP LE (phan cung tu phat)
  135 do |   135 do |  3499 |    3500 |      1750.0 us |       8.75%  | HOP LE (phan cung tu phat)
  180 do |   180 do |  3999 |    4000 |      2000.0 us |      10.00%  | HOP LE (phan cung tu phat)
  240 do |   180 do |  3999 |    4000 |      2000.0 us |      10.00%  | DA CHAN AN TOAN (tranh ket!)</div>
<p>Giải thích nhanh hai mẹo C nhúng trong đoạn mã trên: cộng <code>+ 90u</code> trong <code>(span_us * angle_deg + 90u) / 180u</code> là mẹo <em>làm tròn số nguyên gần nhất</em> (cộng nửa số chia <code>180 / 2 = 90</code> trước khi chia) không cần số thực dấu phẩy động; và ép kiểu sang <code>uint32_t</code> tránh tràn số nguyên 16 bit (vì <code>1000 &times; 180 = 180.000 &gt; 65.535</code> — trên AVR 8 bit kiểu <code>int</code> chỉ có 16 bit nên quên <code>uint32_t</code> sẽ làm phép nhân tràn âm thầm ngay lập tức!).</p>
<p><strong>Giải mã các bit thanh ghi Timer1 (vì sao hai dòng lệnh lại ra “Mode 14, N = 8, không đảo”):</strong> trước khi xem đoạn mã Wokwi bên dưới, hãy tra nhanh cách datasheet ATmega328P (Chương 15) chia các nhóm bit điều khiển Timer1 vào hai thanh ghi 8 bit <code>TCCR1A</code> và <code>TCCR1B</code>:</p>
<table>
<thead><tr><th>Nhóm bit</th><th>Giá trị nhị phân</th><th>Ý nghĩa (ATmega328P Ch. 15)</th><th>Nằm ở thanh ghi nào</th></tr></thead>
<tbody>
<tr><td><code>WGM13:0</code></td><td><code>1110</code> (= 14)</td><td><strong>Fast PWM, <code>TOP = ICR1</code></strong> (chế độ tạo sóng Mode 14)</td><td>Bị tách đôi! <code>WGM13:12 = 11</code> ở <code>TCCR1B</code> [4:3]; <code>WGM11:10 = 10</code> ở <code>TCCR1A</code> [1:0]</td></tr>
<tr><td><code>COM1A1:0</code></td><td><code>10</code></td><td><strong>Không đảo (non-inverting) trên <code>OC1A</code> (D9):</strong> xoá về LOW khi khớp <code>OCR1A</code>, bật lên HIGH tại <code>BOTTOM</code></td><td><code>TCCR1A</code> [7:6] (<code>COM1A1 = 1</code>, <code>COM1A0 = 0</code>)</td></tr>
<tr><td><code>CS12:0</code></td><td><code>010</code></td><td><strong>Bộ chia tần <code>N = 8</code></strong> (<code>16 MHz / 8 = 2 MHz</code> &rarr; <code>0,5 &mu;s/tick</code>)</td><td><code>TCCR1B</code> [2:0] (<code>CS12 = 0</code>, <code>CS11 = 1</code>, <code>CS10 = 0</code>)</td></tr>
</tbody>
</table>
<p>Giờ chỉ cần ghép các bit có giá trị <code>1</code> của từng thanh ghi bằng phép OR bit (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>) — mọi bit không ghi tới tự mang giá trị <code>0</code> vì ta dùng phép gán <code>=</code>:</p>
<ul>
<li><code>TCCR1A = (1u &lt;&lt; COM1A1) | (1u &lt;&lt; WGM11);</code> &rarr; nhị phân <code>1000_0010</code> (<code>0x82</code>): bật <code>OC1A</code> không đảo và nạp nửa thấp của Mode 14 (<code>WGM11:10 = 10</code>).</li>
<li><code>TCCR1B = (1u &lt;&lt; WGM13) | (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11);</code> &rarr; nhị phân <code>0001_1010</code> (<code>0x1A</code>): nạp nửa cao của Mode 14 (<code>WGM13:12 = 11</code>) và khởi chạy Timer1 với bộ chia <code>N = 8</code> (<code>CS12:0 = 010</code>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đụng độ Timer khi ghép nhiều thư viện (<code>Servo.h</code>, <code>tone()</code>, <code>analogWrite()</code>).</strong> Trên Arduino UNO, chỉ cần gọi <code>Servo.attach()</code> là Timer1 bị chiếm trọn, âm thầm làm tắt <code>analogWrite()</code> trên chân <strong>D9 và D10</strong>; gọi <code>tone()</code> là Timer2 bị chiếm, làm tắt <code>analogWrite()</code> trên chân <strong>D3 và D11</strong>; còn sửa prescaler của Timer0 sẽ làm sai lệch toàn bộ <code>millis()</code> và <code>delay()</code>. Luôn kẻ sẵn bảng phân bổ 3 dòng (Timer0 / Timer1 / Timer2) trước khi gõ dòng code đầu tiên của dự án nhiều thiết bị!</p></div>

<h3>4. An toàn, bảo mật khi PWM chạy độc lập — và mang tư duy này sang ESP32 &amp; STM32</h3>
<p>Chính vì timer phần cứng tự chạy độc lập với CPU, nó kéo theo hai rủi ro an toàn và bảo mật thực tế mà kỹ sư firmware bắt buộc phải chủ động phòng thủ:</p>
<ul>
<li><strong>“Nếu CPU bị treo trong lúc PWM đang chạy thì sao?” (Mối nguy chạy không phanh).</strong> Giả sử firmware đang bật PWM ở <code>80%</code> cho thanh nhiệt hoặc động cơ DC, rồi 3 giây sau một lỗi phần mềm khiến CPU rơi vào vòng lặp vô hạn. <strong>Timer phần cứng KHÔNG HỀ DỪNG LẠI!</strong> Nó tiếp tục bơm đều <code>80%</code> công suất mãi mãi trong khi CPU đã chết lâm sàng, bỏ mặc cảm biến quá nhiệt lẫn nút dừng khẩn cấp. Đó là lý do các thiết bị an toàn luôn ghép PWM công suất với <strong>Watchdog Timer</strong> (bộ giám sát tự reset chip về trạng thái Hi-Z an toàn khi CPU treo — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>), còn timer điều khiển động cơ công nghiệp trên STM32 có hẳn chân <em>Break Input (BKIN)</em> cắt cứng ngõ ra PWM trong vài nano-giây không cần chờ phần mềm.</li>
<li><strong>Lệnh điều khiển từ xa chưa kiểm duyệt (bảo mật IoT &amp; phá hỏng cơ cấu).</strong> Trên robot hay khoá cửa IoT nối mạng, nếu kẻ xấu hoặc giao diện web lỗi gửi lệnh JSON/MQTT kiểu <code>{"angle": 999}</code> hay <code>{"pwm_us": 15000}</code> nạp thẳng vào <code>OCR1A</code>, servo sẽ húc mạnh vào chốt chặn cơ khí, hút dòng kẹt lớn làm gãy bánh răng, quá nhiệt hoặc sụt áp reset mạch. Luôn kiểm tra và kẹp chặn biên độ xung ngay ở tầng driver firmware (như hàm <code>servo_angle_to_ocr1a()</code> ở trên).</li>
</ul>
<p><strong>Cùng một cỗ máy timer trên mọi họ vi điều khiển bạn sẽ học trong khoá này:</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR ATmega328P (Arduino UNO — bài này)</div><div class="lz-nsub">Prescaler <code>CSx2:0</code> &rarr; Bộ đếm <code>TCNTx</code> &rarr; Trần chu kỳ <code>TOP</code> (<code>255</code> hoặc <code>ICR1</code>) &rarr; Ngưỡng so sánh duty <code>OCRxA/B</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 LEDC &amp; MCPWM (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chương 11</a>)</div><div class="lz-nsub">Lên tới 16 kênh LEDC PWM độc lập chọn được độ phân giải (<code>1–16 bit</code>) và tần số linh hoạt, cộng khối MCPWM chuyên lái động cơ có thời gian chết (<em>dead-time</em>) — vẫn đúng mô hình bộ chia + bộ đếm + so sánh!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STM32 ARM Cortex-M TIMx (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Chương 12</a>)</div><div class="lz-nsub"><code>PSC</code> (prescaler 16 bit, chia cho <code>PSC + 1</code>) &rarr; <code>CNT</code> (bộ đếm) &rarr; <code>ARR</code> (<em>Auto-Reload Register</em> = <code>TOP</code>) &rarr; <code>CCR1..4</code> (<em>Capture/Compare</em> = <code>OCR</code>). Hiểu gốc ATmega328P hôm nay thì sang STM32 bạn đọc datasheet timer trong 10 phút là thông!</div></div></div>
</div>

<h3>5. Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal trên macOS hoặc Windows (có trình biên dịch C và Node.js 22+) tại thư mục làm việc và tự tay biên dịch, chạy cả 5 chương trình timer &amp; PWM — mọi bảng số ở trên đều lấy trực tiếp từ các lệnh này:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/01-bo-dem-prescaler chay/emb-7-2-timer-pwm/01-bo-dem-prescaler.c -lm
./chay/emb-7-2-timer-pwm/01-bo-dem-prescaler

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc.c -lm
./chay/emb-7-2-timer-pwm/02-mo-phong-pwm-fast-vs-pc

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/03-pwm-led-gamma chay/emb-7-2-timer-pwm/03-pwm-led-gamma.c -lm
./chay/emb-7-2-timer-pwm/03-pwm-led-gamma

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-2-timer-pwm/04-pwm-servo-timer1 chay/emb-7-2-timer-pwm/04-pwm-servo-timer1.c -lm
./chay/emb-7-2-timer-pwm/04-pwm-servo-timer1

node chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn <strong>chưa cần bo mạch thật hay máy hiện sóng</strong> để tận mắt thấy Timer1 phần cứng tự xoay servo ở đúng 50 Hz không cần <code>Servo.h</code>, song song với Timer2 làm mờ LED theo đường cong Gamma. Hãy mở ngay cả hai mô phỏng trên trình duyệt sau — cả hai đều chạy dự án mới không cần đăng nhập:</p>

<h4>A. Wokwi (Arduino UNO: Servo bằng thanh ghi Timer1 + LED Gamma bằng Timer2 — không cần đăng nhập)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (tạo dự án mới chạy ngay không cần đăng nhập; chỉ khi lưu/chia sẻ mới cần tài khoản). Nhấn nút <code>+</code> thêm một <strong>Potentiometer</strong> (biến trở), một <strong>Servo</strong>, một <strong>LED</strong> và một <strong>Resistor 330 &Omega;</strong>, rồi nối dây theo bảng:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân linh kiện</th><th>Nối tới</th><th>Vai trò timer phần cứng</th></tr></thead>
<tbody>
<tr><td>Biến trở (10 k&Omega;)</td><td><code>VCC</code> / <code>SIG</code> / <code>GND</code></td><td><code>5V</code> / <code>A0</code> / <code>GND</code></td><td>Đọc góc xoay núm vặn (<code>0..1023</code>) điều khiển cả servo lẫn độ sáng LED</td></tr>
<tr><td>Động cơ Servo (SG90)</td><td><code>V+</code> / <code>PWM</code> / <code>GND</code></td><td><code>5V</code>* / <strong><code>D9</code> (<code>PB1 / OC1A</code>)</strong> / <code>GND</code></td><td>Lái trực tiếp bằng <strong>Timer1 16 bit Mode 14</strong> (<code>50 Hz</code>, <code>0,5 &mu;s/tick</code>) — không dùng <code>Servo.h</code>!</td></tr>
<tr><td>LED + Điện trở 330 &Omega;</td><td>Anode (+) &rarr; 330 &Omega; &rarr; chân; Cathode (&minus;)</td><td><strong><code>D11</code> (<code>PB3 / OC2A</code>)</strong> và <code>GND</code></td><td>Lái bằng <strong>Timer2 8 bit qua <code>analogWrite()</code> (490 Hz)</strong> kèm Gamma 2,2 — minh hoạ chạy song song timer thứ hai trên Wokwi (xem lưu ý 8 bit bên dưới)</td></tr>
</tbody>
</table>
<p><em>*Lưu ý khi dùng kit thật:</em> trên mô phỏng Wokwi nối nguồn servo vào chân <code>5V</code> của UNO chạy bình thường, nhưng trên phần cứng thật bạn <strong>luôn phải cấp nguồn 5 V riêng cho servo và nối chung dây <code>GND</code></strong> để dòng khởi động/kẹt servo không làm sụt áp reset Arduino.</p>
<p>Dán đoạn mã firmware dưới đây vào Wokwi (<em>đoạn này chạy trên Wokwi/board thật — hàm <code>servo_angle_to_ocr1a()</code> chính là hàm C thuần đã kiểm chứng trong Demo 04 ở trên</em>):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Thanh ghi Timer1 Mode 14 (Servo 50 Hz chan D9/OC1A) + LED Gamma D11 (Timer2)
#include &lt;math.h&gt;

static uint16_t servo_angle_to_ocr1a(int angle_deg, uint16_t min_us, uint16_t max_us) {
  if (angle_deg &lt; 0) angle_deg = 0;
  if (angle_deg &gt; 180) angle_deg = 180;
  uint32_t span_us  = (uint32_t)(max_us - min_us);
  uint32_t pulse_us = (uint32_t)min_us + (span_us * (uint32_t)angle_deg + 90u) / 180u;
  uint32_t ticks    = pulse_us * 2u; // N=8 tai 16 MHz =&gt; 0.5 us/tick
  return (ticks &gt; 0u) ? (uint16_t)(ticks - 1u) : 0u;
}

static uint8_t gamma_to_pwm8(uint8_t level) {
  if (level == 0u) return 0u;
  double norm = (double)level / 255.0;
  return (uint8_t)lround(pow(norm, 2.2) * 255.0);
}

static void timer1_servo_init(void) {
  DDRB |= (1u &lt;&lt; PB1);   // D9 (OC1A) BAT BUOC phai la OUTPUT!
  TCCR1A = 0u;           // xoa sach cau hinh Timer1 mac dinh cua Arduino truoc
  TCCR1B = 0u;
  TCNT1  = 0u;
  ICR1   = 39999u;       // TOP = 39999 -&gt; 40.000 * 0.5 us = 20.000 us (50.00 Hz)
  OCR1A  = 2999u;        // 3000 * 0.5 us = 1500 us (goc giua 90 do)
  // Giai ma bit o muc 3.3: WGM13:0=1110 (Mode 14, TOP=ICR1),
  // COM1A1:0=10 (khong dao OC1A), CS12:0=010 (prescaler N=8)
  TCCR1A = (1u &lt;&lt; COM1A1) | (1u &lt;&lt; WGM11);
  TCCR1B = (1u &lt;&lt; WGM13)  | (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11);
}

void setup() {
  Serial.begin(115200);
  pinMode(11, OUTPUT);   // LED tren D11 (Timer2 8-bit OC2A - doc lap voi Timer1)
  timer1_servo_init();
}

void loop() {
  static uint32_t last_print_ms = 0u;
  uint16_t raw   = (uint16_t)analogRead(A0);
  int angle      = (int)(((uint32_t)raw * 180u + 511u) / 1023u);
  uint8_t level  = (uint8_t)(raw &gt;&gt; 2); // 0..1023 -&gt; 0..255
  uint16_t ocr1a = servo_angle_to_ocr1a(angle, 1000u, 2000u);
  uint8_t pwm_led = gamma_to_pwm8(level);

  OCR1A = ocr1a;         // phan cung tu dem kep nap tai BOTTOM (0 giat!)
  analogWrite(11, pwm_led); // ban 8-bit 490 Hz tren Timer2 (muon muot vung toi dung Timer1 12-bit nhu Demo 03)

  uint32_t now = millis();
  if ((uint32_t)(now - last_print_ms) &gt;= 250u) {
    last_print_ms = now;
    Serial.print(F("A0=")); Serial.print(raw);
    Serial.print(F(" | Angle=")); Serial.print(angle);
    Serial.print(F(" deg | OCR1A=")); Serial.print(ocr1a);
    Serial.print(F(" (")); Serial.print((ocr1a + 1u) / 2u);
    Serial.print(F(" us) | LED_Gamma=")); Serial.println(pwm_led);
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> Xoay núm biến trở chậm từ trái sang phải. Dù trong mã <strong>hoàn toàn không có <code>#include &lt;Servo.h&gt;</code></strong>, cánh tay servo vẫn quay êm từ <code>0&deg;</code> tới <code>180&deg;</code> còn Serial Monitor in giá trị <code>OCR1A</code> chạy gọn từ <code>1999</code> (<code>1000 us</code>) qua <code>2999</code> (<code>1500 us</code>) tới <code>3999</code> (<code>2000 us</code>). Song song đó, LED trên D11 đổi độ sáng nhờ Timer2 hoàn toàn độc lập với Timer1. <em>Lưu ý quan trọng về LED trên D11:</em> vì Timer1 16 bit đã dành riêng cho khung servo <code>50 Hz</code> ở D9, đây chỉ là <strong>bản 8 bit (<code>analogWrite</code> 490 Hz trên Timer2)</strong> để chạy minh hoạ đồng thời hai tải trên Wokwi — đúng như mục 3.1 đã chỉ ra, Gamma 8 bit vẫn bị giật bậc ở vùng tối (<code>0..32</code>). Muốn làm mờ LED thật sự mượt và không sọc camera trên sản phẩm thật, hãy dành riêng Timer1 chạy <strong>12 bit (<code>N = 1, ICR1 = 4095, 3,9 kHz</code>) như Demo 03</strong> (hoặc dùng kênh LEDC trên ESP32). Thử nghiệm cực đã: hãy tạm chèn thêm <code>delay(2000);</code> vào cuối <code>loop()</code> rồi xem servo vẫn giữ chắc góc không hề rung giật — bằng chứng trực quan nhất cho thấy Timer1 vẫn tự phát xung <code>50,00 Hz</code> bằng phần cứng ngay cả khi CPU đang bị đóng băng!</p>

<h4>B. Falstad Circuit Simulator &amp; máy hiện sóng Tinkercad (nhìn sóng vuông biến thành điện áp trung bình)</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (chạy trực tiếp trên trình duyệt, không cần tài khoản). Đặt một nguồn sóng vuông chỉnh được duty cycle (<code>0 V</code> tới <code>5 V</code>, ví dụ <code>500 Hz</code>) nuôi đồng thời hai nhánh song song: (1) điện trở <code>330 &Omega;</code> + LED về GND, và (2) điện trở <code>10 k&Omega;</code> + tụ <code>1 &mu;F</code> về GND (bộ lọc thông thấp RC đơn giản — xem trước <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">bài 8.4</a>). Chuột phải lên cả dây nguồn và cực tụ chọn <em>View in Scope</em>: kéo thanh trượt Duty Cycle từ <code>10%</code> lên <code>90%</code> và tận mắt thấy phần xung HIGH rộng dần ra còn đường điện áp trung bình sau tụ dâng tỉ lệ thuận từ <code>0,5 V</code> lên <code>4,5 V</code>! Nếu đang học lab IOT102 trên <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>, bạn còn có thể kẹp thẳng linh kiện <strong>Oscilloscope</strong> (máy hiện sóng ảo) vào chân D9 của đoạn mã trên để đo trực quan đúng chu kỳ <code>20 ms</code> và độ rộng xung <code>1,0–2,0 ms</code> (hoặc nếu sau này có bộ kit + logic analyzer thật, bạn sẽ đo được từng micro-giây trên dây thật).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bảng phân bổ Timer (<em>Timer Allocation Table</em>) trong tài liệu kiến trúc.</strong> Trước khi viết firmware, cả nhóm khoá cứng ai dùng timer nào — ví dụ SysTick/Timer0 cho nhịp hệ điều hành RTOS, TIM1 cho PWM động cơ 25 kHz có dead-time, TIM2 đếm encoder, TIM3 làm mờ LED — để không bao giờ xảy ra chuyện hai driver ghi đè cấu hình của nhau.</li>
<li><strong>Chân ngắt sự cố phần cứng (<em>Break Input</em>) + Watchdog cho PWM công suất.</strong> Trên mạch điều khiển động cơ, bộ gia nhiệt hay mạch sạc pin, timer PWM được nối thẳng vào chân cảm biến quá dòng phần cứng (như <code>BKIN</code> trên STM32) và đặt dưới sự giám sát của Watchdog Timer để mọi lỗi treo CPU hay chập tải đều cắt ngõ ra PWM về mức tắt an toàn bằng phần cứng.</li>
<li><strong>Bảng tra tính sẵn (<em>Lookup Table</em>) và toán số nguyên.</strong> Firmware sản phẩm tránh gọi <code>pow()</code> hay phép chia số thực trong vòng lặp tốc độ cao: bảng gamma LED và đường cong bù vùng chết động cơ được tính sẵn lúc biên dịch lưu trong mảng <code>const</code> trên Flash (<code>uint16_t gamma_lut[256]</code>), tra cứu chỉ tốn đúng một chu kỳ lệnh.</li>
<li><strong>Nghiệm thu bằng máy hiện sóng / logic analyzer.</strong> Kỹ sư firmware không bao giờ chỉ tin công thức trên giấy — họ luôn kẹp đầu đo máy hiện sóng hoặc logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>) vào từng chân PWM để kiểm tra đúng tần số, duty cực tiểu/cực đại, mức <code>0%</code> tắt sạch (không còn gai 1 tick!) và quá trình đổi duty không bị sụp xung.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Trên ATmega328P chạy 16 MHz, làm sao tạo xung PWM phần cứng đúng 50 Hz trên chân D9 có độ mịn cao cho servo, và vì sao không dùng timer 8 bit?”</strong><br><em>Gợi ý trả lời:</em> Timer 8 bit ở 50 Hz (<code>20 ms</code>) có mỗi bước rộng <code>20.000 / 256 &approx; 78,1 &mu;s</code> — cả dải điều khiển <code>1,0–2,0 ms</code> của servo chỉ có 12 bước (~<code>15&deg;</code>/bước, quá thô). Thay vào đó, dùng Timer1 16 bit ở Fast PWM Mode 14 (<code>TOP = ICR1</code>) với prescaler <code>N = 8</code> (<code>0,5 &mu;s/tick</code>): đặt <code>ICR1 = 16.000.000 / (8 &times; 50) &minus; 1 = 39.999</code> để được đúng <code>50,00 Hz</code>, rồi chỉnh <code>OCR1A</code> từ <code>1999</code> (<code>1,0 ms</code>) tới <code>3999</code> (<code>2,0 ms</code>) cho 2.000 bước mịn (<code>0,09&deg;</code>/bước) không tốn CPU.</li>
<li><strong>“Vì sao động cơ DC chạy bằng <code>analogWrite()</code> mặc định của Arduino hay kêu rít chói tai, và tại sao không tăng tần số PWM lên hẳn 500 kHz?”</strong><br><em>Gợi ý trả lời:</em> PWM mặc định của Arduino chạy ở <code>490 Hz</code> hoặc <code>976 Hz</code>, nằm gọn trong dải nghe tai người (<code>20 Hz–20 kHz</code>), làm cuộn dây động cơ rung như màng loa (đồng thời gợn sóng dòng điện lớn). Tăng lên <code>20–25 kHz</code> đẩy tiếng ồn lên ngưỡng siêu âm và làm mượt dòng cuộn dây, nhưng nếu tăng quá cao (như <code>500 kHz</code>) thì tổn hao chuyển mạch MOSFET (<code>P_sw &prop; V &times; I &times; t_sw &times; f_PWM</code>) tăng tỉ lệ thuận theo tần số mà gần như không êm thêm, dễ gây nóng linh kiện khi kéo tải dòng lớn hoặc mạch lái cổng chậm.</li>
<li><strong>“Fast PWM khác Phase-Correct PWM ở điểm nào, và chuyện gì xảy ra nếu ghi <code>OCR0A = 0</code> trong Fast PWM không đảo trên ATmega328P?”</strong><br><em>Gợi ý trả lời:</em> Fast PWM đếm răng cưa <code>0 &rarr; TOP &rarr; 0</code> (tần số gấp đôi, tâm xung dịch theo duty); Phase-Correct PWM đếm tam giác <code>0 &rarr; TOP &rarr; 0</code> (tần số khoảng một nửa, xung đối xứng tâm, ít nhiễu sóng hài động cơ). Ở Fast PWM không đảo trên ATmega328P, chân ở mức HIGH trong <code>OCR + 1</code> tick, nên <code>OCR0A = 0</code> vẫn phát ra gai hẹp 1 tick (<code>0,39%</code>) thay vì tắt hẳn <code>0%</code> — muốn tắt sạch phải ngắt kết nối chân OC0A hoặc chuyển sang Phase-Correct.</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Nền tảng đã học trước:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Tụ điện &amp; hằng số RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Cuộn cảm &amp; diode dập xung</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Nhị phân &amp; mặt nạ bit</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Kiểm thử firmware trên máy tính</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 GPIO về mặt điện</a>.</li>
<li><strong>Mở đường cho các bài tiếp theo:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Ngắt làm cho đúng (ISR &amp; volatile)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog timer</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 DAC &amp; PWM + bộ lọc RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4 Động cơ DC &amp; cầu H</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-5-servo-stepper">9.5 Servo &amp; động cơ bước</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 Họ ESP32 &amp; ngoại vi</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 &amp; ARM Cortex-M</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-1-pid">16.1 Điều khiển PID</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thiết kế timer PWM động cơ im lặng 20 kHz:</strong> mở <code>chay/emb-7-2-timer-pwm/01-bo-dem-prescaler.c</code> và thêm phần tử thứ 6 vào mảng <code>ds[]</code> cho mục tiêu <code>20.000 Hz</code> trên Timer1 16 bit với <code>prescaler = 1</code>. Biên dịch lại và chạy: giá trị <code>TOP</code> chính xác là bao nhiêu, bạn có bao nhiêu bước duty, và sai số tần số là mấy phần trăm?</li>
<li><strong>Tính bảng thanh ghi cho servo dải xung mở rộng:</strong> mở <code>chay/emb-7-2-timer-pwm/04-pwm-servo-timer1.c</code> và đổi lời gọi <code>servo_angle_to_ocr1a(raw, 1000u, 2000u)</code> sang <code>servo_angle_to_ocr1a(raw, 500u, 2400u)</code> (dải phổ biến trên nhiều mẫu SG90). Biên dịch và chạy lại để ghi ra đúng giá trị <code>OCR1A</code> tại <code>0&deg;</code>, <code>90&deg;</code> và <code>180&deg;</code>.</li>
<li><strong>Khảo sát hậu quả của mạch lái cổng MOSFET chậm:</strong> trong <code>chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code>, tăng biến <code>T_SW</code> từ <code>100e-9</code> (100 ns) lên <code>500e-9</code> (500 ns — giống trường hợp lắp điện trở cổng <code>1 k&Omega;</code> quá lớn làm MOSFET đóng mở ì ạch). Chạy <code>node chay/emb-7-2-timer-pwm/05-pwm-dong-co-tan-so.mjs</code> và quan sát <code>P_chuyen</code> nhảy vọt ra sao ở <code>25 kHz</code> và <code>100 kHz</code>.</li>
<li><strong>Chứng minh PWM độc lập CPU trên Wokwi:</strong> lắp mạch Biến trở + Servo (D9) + LED (D11) ở mục <code>🔌</code> trên Wokwi không dùng <code>Servo.h</code>, vặn quét <code>0&deg;..180&deg;</code>, sau đó thử chèn tạm <code>delay(2000);</code> vào <code>loop()</code> để tận mắt thấy Timer1 vẫn giữ góc servo vững vàng dù CPU bị đứng hình.</li>
</ol>
<p><strong>Đạt khi:</strong> bản sửa <code>01-bo-dem-prescaler</code> in <code>TOP = 799</code> với <code>f_thuc = 20000.000 Hz</code> và sai số <code>0.0000%</code>; <code>04-pwm-servo-timer1</code> xuất ra <code>OCR1A = 999</code> (<code>500.0 us</code>), <code>2899</code> (<code>1450.0 us</code>) và <code>4799</code> (<code>2400.0 us</code>) cho <code>0&deg;/90&deg;/180&deg;</code>; <code>05-pwm-dong-co-tan-so.mjs</code> chỉ ra <code>P_chuyen</code> tăng đúng 5 lần (lên <code>30.9 mW</code> ở <code>25 kHz</code> và <code>123.7 mW</code> ở <code>100 kHz</code>); và Servo trên Wokwi xoay mượt theo biến trở chỉ bằng thanh ghi <code>OCR1A</code> thuần.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hardware Timer (bộ định thời phần cứng)</span><span class="v">Khối ngoại vi số độc lập bên trong vi điều khiển tự đếm xung nhịp bằng silic mà không cần CPU đứng canh.</span></div>
<div class="kv"><span class="k">Prescaler (bộ chia tần <code>N</code>)</span><span class="v">Bộ chia xung nhịp (1, 8, 64, 256, 1024 trên Timer0/1 ATmega328P) làm chậm <code>f_CPU</code> để cân bằng giữa độ mịn và chu kỳ tối đa.</span></div>
<div class="kv"><span class="k">TCNT / TOP / OCR / ICR (các thanh ghi timer)</span><span class="v">Bộ đếm hiện tại (<code>TCNT</code>), trần chu kỳ (<code>TOP</code>/<code>ICR1</code>) và ngưỡng so sánh độ rộng xung (<code>OCR</code>).</span></div>
<div class="kv"><span class="k">Duty Cycle (chu kỳ nhiệm vụ <code>D</code>)</span><span class="v">Tỉ lệ phần trăm thời gian xung ở mức HIGH trong một chu kỳ (<code>t_ON / T</code>), quyết định công suất trung bình tới LED hoặc động cơ DC.</span></div>
<div class="kv"><span class="k">Fast PWM (PWM nhanh / đếm răng cưa)</span><span class="v">Chế độ đếm một chiều <code>0 &rarr; TOP &rarr; 0</code> cho tần số cực đại <code>f_CPU / (N &times; (TOP + 1))</code>; lưu ý gai 1 tick tại <code>OCR = 0</code>.</span></div>
<div class="kv"><span class="k">Phase-Correct PWM (PWM giữ pha / tam giác)</span><span class="v">Chế độ đếm lên rồi xuống đối xứng <code>0 &rarr; TOP &rarr; 0</code> với tần số khoảng một nửa Fast PWM, xung đối xứng tâm và tắt sạch <code>0%</code>.</span></div>
<div class="kv"><span class="k">Double Buffering (đệm kép thanh ghi)</span><span class="v">Thanh ghi bóng phần cứng hoãn nạp giá trị <code>OCR</code> mới tới mốc <code>BOTTOM</code>/<code>TOP</code> để đổi duty mượt không sinh gai xung lỗi.</span></div>
<div class="kv"><span class="k">Gamma Correction (hiệu chỉnh gamma)</span><span class="v">Ánh xạ độ sáng phi tuyến (ví dụ <code>(level/255)^2,2</code>) khớp cảm nhận mắt người; cần PWM &ge; 10–12 bit để không giật bậc ở vùng tối.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Timer phần cứng (<code>f_CPU &rarr; Prescaler &rarr; TCNT &rarr; Bộ so sánh OCR &rarr; chân OCx</code>) tự phát xung chính xác tới từng micro-giây trong silic hoàn toàn độc lập với CPU.</li>
<li>Trên Arduino UNO (ATmega328P 16 MHz), Timer0 (D5/D6, <code>976,56 Hz</code>) nuôi <code>millis()</code>, Timer1 (16 bit, D9/D10, <code>490,20 Hz</code>) bị <code>Servo.h</code> chiếm, còn Timer2 (D3/D11, <code>490,20 Hz</code>) bị <code>tone()</code> chiếm — luôn vẽ bảng phân bổ timer trước khi ghép thư viện.</li>
<li>Áp công thức <code>TOP = f_CPU / (N &times; f_target) &minus; 1</code> với prescaler <code>N</code> nhỏ nhất sao cho <code>TOP</code> không vượt trần 8 bit hay 16 bit, và luôn kiểm tra chống lỗi cắt bit tràn số <code>uint16_t</code>.</li>
<li>Fast PWM nhanh gấp đôi Phase-Correct PWM và có đệm kép chống sụp xung, nhưng hãy nhớ bẫy gai 1 tick ở <code>OCR = 0</code> và luôn xoá trắng <code>TCCR1A/B</code> mặc định của Arduino trước khi cấu hình tay.</li>
<li>Chọn đúng thông số PWM theo tải: <strong>1–4 kHz+ &amp; 12 bit gamma</strong> cho LED mượt không sọc camera; <strong>20–25 kHz qua MOSFET + diode dập xung</strong> cho động cơ DC im lặng mát máy; và <strong>Timer1 16 bit 50 Hz (<code>ICR1 = 39.999</code>, <code>0,5 &mu;s/tick</code>)</strong> có kẹp góc an toàn cho servo không giật.</li>
<li>Vì PWM phần cứng vẫn chạy ngay cả khi CPU treo, luôn ghép tầng PWM công suất với kẹp biên độ lệnh, Watchdog Timer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>) và mạch bảo vệ phần cứng — cùng tư duy timer này áp thẳng sang ESP32 và STM32.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chương 14, 15 và 17: bảng thanh ghi chính thức của Timer0, Timer1 16 bit (Mode 14 <code>ICR1</code>), Timer2, Fast PWM vs Phase-Correct PWM và lưu ý gai <code>OCR=0</code>.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Tài liệu phần cứng chính thức Arduino UNO Rev3</span><span class="lc-sub">Sơ đồ chân chính hãng xác nhận 6 chân PWM phần cứng (<code>~3, ~5, ~6, ~9, ~10, ~11</code>) và xung nhịp 16 MHz của ATmega328P.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn lập trình Espressif ESP-IDF (ESP32)</span><span class="lc-sub">Xem cách dòng chip 32 bit ESP32 mở rộng đúng kiến trúc prescaler/bộ đếm/so sánh sang ngoại vi LEDC (PWM LED 16 bit) và MCPWM lái động cơ.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Mở ngay board UNO ảo trên trình duyệt để chạy bộ lái servo bằng thanh ghi Timer1 Mode 14 và LED Gamma trên Timer2 của bài học.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng mạch Falstad (xem sóng trực tiếp, không cần tài khoản)</span><span class="lc-sub">Kéo thanh trượt duty cycle trên máy hiện sóng trực quan để thấy độ rộng xung vuông biến thành điện áp trung bình qua LED và mạch lọc RC.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Interrupts done right: ISR, volatile, critical sections|||7.3 — Ngắt làm cho đúng: ISR, volatile, vùng găng",
      slug: "emb-7-3-ngat-isr",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc cơ chế ngắt bên trong vi điều khiển: bảng vector ngắt, trình tự phần cứng lưu PC/SREG, giữ ISR cực ngắn để tránh chặn Serial và treo delay, vì sao volatile thôi chưa đủ chống đọc xé đôi và lỗi Read-Modify-Write, bảo vệ vùng găng bằng lưu/khôi phục SREG, bộ đệm vòng SPSC không khoá và chống bão ngắt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Interrupts done right</span>
<h2>An interrupt is a hardware phone call mid-sentence — keep ISRs razor-short, tame <code>volatile</code>, and guard shared state with critical sections</h2>
<p class="lead">In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a> you saw how hardware timers tick autonomously in silicon and ended with a warning: if an interrupt fires while your code is updating a 16-bit timer register or reading a multi-byte counter, data silently corrupts. Now we open the complete engineering playbook for <strong>interrupts</strong>. You will trace what the CPU hardware actually does in silicon when a pin or timer fires, verify with real C and Node.js simulations why <code>Serial.print()</code> inside an ISR blocks for tens of milliseconds (drifting <code>millis()</code> and dropping UART RX bytes — or deadlocking naive custom drivers) and why <code>volatile</code> alone <em>cannot</em> prevent torn reads or Read-Modify-Write data races, build nest-safe critical sections by saving and restoring <code>SREG</code>, and engineer a lock-free SPSC ring buffer and storm-proof button interrupt you can run right now on Wokwi.</p>

<h3>0. Why interrupts exist — and why sloppy ISRs create the hardest bugs in embedded systems</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">Already learned in IOT102 8.2</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a>: you wired a button to pin 2 (<code>INT0</code>) with <code>attachInterrupt()</code>, used <code>TimerOne</code> for a periodic tick, and memorized four quick rules ("keep it short, no <code>delay()</code>, no <code>Serial</code>, use <code>volatile</code>"). In school labs, those rules look like arbitrary teacher warnings. The moment you build a motor encoder, a keypad lock, or a telemetry node, breaking even one rule produces <em>Heisenbugs</em> (a pun on Heisenberg’s uncertainty principle: timing-sensitive bugs that vanish or shift the instant you add debug prints to observe them, then strike unpredictably hours later).</p>
<p><strong>Everyday analogy.</strong> Imagine a head chef chopping vegetables in a busy kitchen (your <code>loop()</code>). If the chef stops chopping every two seconds to walk out to the front door just to see whether a delivery rider arrived, half the day is wasted walking back and forth (<em>polling</em>) — and if a rider drops off a parcel and leaves in 1 second while the chef is busy stirring soup, the parcel is missed completely. Installing a <strong>doorbell</strong> is a <strong>hardware interrupt</strong>: the chef keeps cooking until the bell rings, puts down the knife cleanly, accepts the parcel slip at the door in two seconds (a short <strong>ISR</strong>), pins the slip onto the order rail (a shared buffer), and immediately picks the knife back up. What if the chef starts cooking the entire new meal <em>right at the front door</em> while holding the door open? Every other doorbell and oven timer gets ignored — the kitchen locks up!</p>
<p>You collide with interrupt mechanics constantly in real projects and software engineering:</p>
<ul>
<li><strong>School IOT102 project &amp; mini robot wheel encoder.</strong> Your robot car reads a 32-bit encoder counter in <code>loop()</code> to compute wheel speed. Everything looks smooth for ten minutes, then for a single millisecond the wheel speed spikes by <code>+65,536</code> pulses and the robot violently spins into a wall — a textbook <strong>torn read</strong> on an 8-bit CPU.</li>
<li><strong>Node.js backend parallel.</strong> On your <a href="/courses/nodejs">Node.js</a> backend (such as cuongthai.com), JavaScript runs on a single-threaded event loop: a callback only starts <em>after</em> the current synchronous function returns, so two JS callbacks never interrupt each other mid-line. On a microcontroller, a hardware interrupt is <strong>true preemption in silicon</strong> — the CPU can freeze your <code>loop()</code> right in the middle of reading byte 2 of a 4-byte variable, run the ISR to completion, and resume <code>loop()</code> on byte 3!</li>
<li><strong>Home devices &amp; battery-powered sensors.</strong> Every smart door sensor, TV remote, and smoke detector sleeps in microamp power-down mode (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>) until an external interrupt wakes the silicon core in microseconds.</li>
<li><strong>OJT &amp; commercial firmware.</strong> UART receive drivers, SPI/I2C transfers, CAN bus frames, motor Hall-effect sensors, and RTOS tick schedulers all rely on ISRs handing data cleanly to main code without ever dropping events or corrupting memory.</li>
</ul>

<h3>1. Inside the chip: what actually happens in silicon when an interrupt fires</h3>
<p>Before writing interrupt code, trace the exact hardware sequence inside an ATmega328P (Microchip datasheet Atmel-7810 rev. 7810D, Chapters 7, 11, and 12) so interrupts stop feeling like magic. Recall from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a> that the very bottom of Flash memory holds the <strong>Interrupt Vector Table (IVT)</strong> — a fixed lookup table of jump instructions, one slot per hardware interrupt source (Reset, <code>INT0</code>, <code>INT1</code>, <code>PCINT0..2</code>, <code>TIMER1_COMPA</code>, <code>TIMER0_OVF</code>, <code>USART_RX</code>, and more).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Trigger</span><span class="lz-t">Hardware flag latches</span><span class="lz-d">A falling edge on <code>PD2</code> sets bit <code>INTF0 = 1</code> in <code>EIFR</code> (or Timer1 matching <code>OCR1A</code> sets <code>OCF1A = 1</code> in <code>TIFR1</code>). Even if interrupts are currently masked, the latch remembers the event!</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Finish op</span><span class="lz-t">Complete current instruction</span><span class="lz-d">The CPU never breaks a single machine instruction in half. It finishes the active 1-to-4-cycle opcode, then checks if Global Interrupt Enable (<code>I</code>, bit 7 of <code>SREG</code>) is <code>1</code> and the source mask bit is <code>1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Push &amp; Mask</span><span class="lz-t">Save PC &amp; clear <code>I = 0</code></span><span class="lz-d">Hardware pushes the 2-byte Program Counter (return address) onto the SRAM stack, automatically clears the interrupt flag, and clears bit <code>I = 0</code> in <code>SREG</code> so no second ISR can preempt this one by default.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Vector Jump</span><span class="lz-t">Dispatch through IVT</span><span class="lz-d">The CPU loads the fixed IVT address for that source (for example <code>INT0_vect</code> or <code>TIMER1_COMPA_vect</code>) and jumps straight into your ISR function.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Prologue &amp; Body</span><span class="lz-t">Save registers, run tiny code</span><span class="lz-d">Note: AVR hardware does <em>not</em> push <code>SREG</code> automatically! The compiler-generated ISR <strong>prologue</strong> (hidden entry instructions inserted before your first line of C) pushes <code>SREG</code> and every working register your ISR touches onto the stack, runs your short C body, then the <strong>epilogue</strong> (hidden exit instructions) pops them back.</span></div>
<div class="lz-step"><span class="lz-k">Step 6 · RETI</span><span class="lz-t">Return &amp; re-enable <code>I = 1</code></span><span class="lz-d">The special <code>RETI</code> instruction pops the saved Program Counter from the stack and atomically sets <code>I = 1</code> in <code>SREG</code>, resuming <code>loop()</code> at the exact next instruction.</span></div>
</div>
<p>Look closely at <strong>Step 3</strong> and <strong>Step 5</strong> — two huge practical consequences drop straight out of the silicon:</p>
<ol>
<li><strong>Stack cost:</strong> every working register your ISR touches must be pushed onto SRAM stack in the prologue and popped in the epilogue. Calling an external function (like <code>Serial.print</code> or floating-point division) forces the compiler to push nearly <em>all</em> <strong>caller-saved registers</strong> (scratch registers such as <code>R18..R27, R30..R31</code> that any callee is allowed to overwrite under AVR’s calling convention — ~18+ bytes of stack + dozens of clock cycles!), eating your precious 2 KB SRAM (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">lesson 6.3</a>) and bloating interrupt latency.</li>
<li><strong>No nesting by default on AVR (and why you rarely enable it):</strong> because Step 3 clears <code>I = 0</code>, while your ISR runs, <strong>every other interrupt waits in line</strong> — including Timer0 (<code>millis()</code>), UART receive/transmit, and external encoders. Technically, AVR allows <em>nested interrupts</em> if you explicitly call <code>sei()</code> at the start of an ISR (or declare <code>ISR(vec, ISR_NOBLOCK)</code>), letting another interrupt preempt the running one. In practice, firmware engineers almost never enable nesting on AVR: each nested level pushes another full register frame onto the tiny 2 KB stack (risking silent <strong>stack overflow</strong>), a fast source can recursively preempt itself (<strong>re-entrancy crash</strong>), and unlike ARM Cortex-M NVIC, AVR has no hardware priority levels to prevent a low-priority interrupt from preempting a critical one. Keep ISRs razor-short instead!</li>
</ol>

<h4>1.1 Beyond <code>attachInterrupt()</code>: <code>INT0/INT1</code> vs Pin Change Interrupts (<code>PCINT</code>) vs Timer Interrupts</h4>
<p>In IOT102 you learned that Arduino UNO only allows <code>attachInterrupt()</code> on pins <strong>D2 (<code>INT0</code>)</strong> and <strong>D3 (<code>INT1</code>)</strong>. That leaves beginners wondering: <em>what if my robot has four wheel encoders or a 4-button keypad?</em> Open the ATmega328P datasheet (Chapter 12) and you discover a superpower Arduino hides: <strong>Pin Change Interrupts (<code>PCINT</code>)</strong> work on <em>all 23 I/O pins</em> of the chip!</p>
<table>
<thead><tr><th>Interrupt type on ATmega328P</th><th>Supported UNO pins</th><th>Edge detection</th><th>Key control registers</th><th>Best engineering use</th></tr></thead>
<tbody>
<tr><td><strong>External (<code>INT0</code>, <code>INT1</code>)</strong></td><td>Only <strong>D2 (<code>PD2</code>)</strong> and <strong>D3 (<code>PD3</code>)</strong></td><td>Selectable per pin: <code>LOW</code>, <code>CHANGE</code>, <code>FALLING</code>, <code>RISING</code></td><td><code>EICRA</code> (mode), <code>EIMSK</code> (enable), <code>EIFR</code> (flag)</td><td>Dedicated high-speed single pulse input (encoder channel, zero-crossing, wake-up pin)</td></tr>
<tr><td><strong>Pin Change (<code>PCINT0..2</code>)</strong></td><td><strong>Every digital &amp; analog I/O pin</strong> (grouped by Port B, C, D)</td><td><code>CHANGE</code> only (rising or falling) — firmware reads <code>PINx</code> to see which pin flipped</td><td><code>PCICR</code> (port enable), <code>PCMSK0..2</code> (pin mask), <code>PCIFR</code> (flag)</td><td>Multi-button keypads, 2–4 rotary encoders, SoftwareSerial RX, waking from sleep on any pin</td></tr>
<tr><td><strong>Timer Compare / Overflow</strong></td><td>Internal silicon peripheral (no external pin needed)</td><td>Exact hardware tick match (<code>TCNT == OCR</code>) or wrap</td><td><code>TIMSK0/1/2</code> (<code>OCIE</code>/<code>TOIE</code>), <code>TIFR0/1/2</code> (<code>OCF</code>/<code>TOV</code>)</td><td>Fixed-rate sampling, PID control loops, periodic button debounce scanning, soft timers</td></tr>
</tbody>
</table>
<p><strong>C syntax note — what does <code>ISR(TIMER1_COMPA_vect)</code> actually mean?</strong> In bare-metal AVR C (<code>&lt;avr/interrupt.h&gt;</code>), <code>ISR(...)</code> is a preprocessor macro that expands into a special C function attached to the exact vector name in the IVT with the compiler attribute <code>__attribute__((signal))</code>. That attribute tells the compiler two critical things: (1) save and restore <code>SREG</code> plus every modified register on the stack, and (2) end the function with <code>RETI</code> instead of a normal <code>RET</code> so <code>I</code> turns back on. (If you ever accidentally misspell a vector name like <code>ISR(TIMER1_COMP_vect)</code>, avr-gcc prints a warning and the chip silently jumps to the default <code>__bad_interrupt</code> handler which resets the MCU!)</p>
<p>Here is how bare-metal AVR C configures both Timer1 CTC <code>10 ms</code> (picking up directly from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>) and <code>INT0</code> falling edge — notice the classic AVR quirk on line 9:</p>
<pre><code class="language-c">// Illustrative bare-metal AVR C (ATmega328P 16 MHz): Timer1 CTC 10 ms + INT0 falling edge
#include &lt;avr/io.h&gt;
#include &lt;avr/interrupt.h&gt;

static void hardware_irq_init(void) {
  // 1) Timer1 CTC Mode 4 (TOP = OCR1A), N = 64 (4 us/tick) -&gt; 2500 ticks = 10.00 ms
  TCCR1A = 0u;
  TCCR1B = 0u;
  TCNT1  = 0u;
  OCR1A  = 2499u;                          // 2500 * 4 us = 10,000 us = 10.00 ms
  TIFR1  = (1u &lt;&lt; OCF1A);                  // AVR quirk: write 1 (using =, NOT |=) to clear stale flag!
  TIMSK1 = (1u &lt;&lt; OCIE1A);                 // enable Timer1 Compare Match A interrupt
  TCCR1B = (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11) | (1u &lt;&lt; CS10); // CTC mode + N = 64

  // 2) External Interrupt INT0 on PD2 (UNO D2), falling edge (ISC01:0 = 10)
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD2);          // D2 as input
  PORTD |= (1u &lt;&lt; PD2);                    // enable internal pull-up (~20-50 kOhm)
  EICRA  = (uint8_t)((EICRA &amp; ~((1u &lt;&lt; ISC01) | (1u &lt;&lt; ISC00))) | (1u &lt;&lt; ISC01));
  EIFR   = (1u &lt;&lt; INTF0);                  // clear any pending INT0 flag BEFORE enabling
  EIMSK |= (1u &lt;&lt; INT0);                   // unmask INT0
}</code></pre>
<p><em>(This bare-metal snippet runs on AVR/PlatformIO or Wokwi — see the <code>🔌</code> simulator section below for the full runnable Arduino UNO version.)</em> Why write <code>EIFR = (1u &lt;&lt; INTF0);</code> using <code>=</code> instead of <code>|=</code>? In AVR hardware, interrupt flag bits are <strong>write-1-to-clear</strong>. If you wrote <code>EIFR |= (1u &lt;&lt; INTF0)</code> while <code>INTF1</code> also happened to be <code>1</code>, the read-modify-write would write <code>1</code> back to <code>INTF1</code> and accidentally erase a pending <code>INT1</code> event! Writing <code>EIFR = (1u &lt;&lt; INTF0)</code> clears <em>only</em> bit <code>INTF0</code> and leaves <code>INTF1</code> untouched.</p>
<p><strong>How Pin Change Interrupts (<code>PCINT</code>) work in code (classic interview topic):</strong> instead of spending 23 separate IVT slots, ATmega328P groups all 23 I/O pins into <strong>three port-wide vectors</strong> — <code>PCINT0_vect</code> (Port B: D8–D13), <code>PCINT1_vect</code> (Port C: A0–A5), and <code>PCINT2_vect</code> (Port D: D0–D7). Because hardware only tells you "some enabled pin on Port D changed," your ISR compares the current <code>PIND</code> register against the previous snapshot with XOR (<code>changed = cur ^ last</code>) to find <em>which</em> pin flipped and whether it fell or rose:</p>
<pre><code class="language-c">// Pin Change Interrupt (PCINT) on UNO D4 (PD4 = PCINT20, Port D -&gt; PCINT2_vect)
static volatile uint8_t g_last_pind = 0xFFu;
static volatile uint8_t g_d4_pressed = 0u;

static void pcint_d4_init(void) {
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD4); PORTD |= (1u &lt;&lt; PD4); // D4 INPUT_PULLUP
  g_last_pind = PIND;             // baseline port snapshot before enabling
  PCIFR  = (1u &lt;&lt; PCIF2);         // clear stale Port D flag (write-1-to-clear)
  PCICR |= (1u &lt;&lt; PCIE2);         // enable Port D pin-change group (PCINT16..23)
  PCMSK2 |= (1u &lt;&lt; PCINT20);      // unmask specifically PD4 (UNO D4)
}

ISR(PCINT2_vect) {
  uint8_t cur = PIND;
  uint8_t changed = cur ^ g_last_pind; // bits that toggled since last ISR
  g_last_pind = cur;
  if ((changed &amp; (1u &lt;&lt; PD4)) &amp;&amp; !(cur &amp; (1u &lt;&lt; PD4))) {
    g_d4_pressed = 1u;                 // D4 transitioned HIGH -&gt; LOW (falling edge)
  }
}</code></pre>

<h3>2. Rule #1 — Keep ISRs razor-short: CPU budget, latency, and why <code>Serial.print()</code> blocks the whole system</h3>
<p>Every millisecond your CPU spends inside an ISR is time stolen from <code>loop()</code> and time during which <strong>all other interrupts are frozen</strong>. Two metrics govern every real-time embedded design:</p>
<ul>
<li><strong>Interrupt latency (how long from hardware trigger until your ISR body runs):</strong> per ATmega328P datasheet &sect;7.7.1, the silicon hardware alone needs a <strong>minimum of 4 clock cycles</strong> to push <code>PC</code> and clear <code>I</code>, plus 2–3 cycles for the IVT jump (~7 cycles &approx; <code>0.44 &mu;s</code> at 16 MHz), plus 1–4 cycles to finish the active instruction and ~5+ cycles for the compiler prologue before your first line of C executes. If another ISR is already running with <code>I = 0</code>, latency explodes by the full duration of that ISR! For example, Timer0 needs to fire every <code>1.024 ms</code> to update <code>millis()</code>; if your external ISR runs for <code>2.5 ms</code>, Timer0 overflows <em>twice</em> while <code>I = 0</code> — the hardware flag only stores a single bit ("overflowed"), so <strong>one overflow is permanently lost</strong> and your clock drifts behind real time!</li>
<li><strong>ISR CPU utilization (<code>U_ISR = t_ISR_total &times; f_IRQ</code>):</strong> if an interrupt arrives every <code>T_IRQ</code> microseconds and each invocation takes <code>t_ISR_total</code> (entry/exit overhead plus ISR body), then <code>loop()</code> only receives <code>100% &minus; U_ISR</code> of the CPU. The moment <code>U_ISR &ge; 100%</code>, your system hits <strong>interrupt livelock</strong> (unlike a deadlock where code sits idle waiting forever, in a livelock the CPU runs flat-out at 100% load yet makes 0% forward progress in <code>loop()</code>): the instant <code>RETI</code> finishes, the next interrupt is already pending, so <code>loop()</code> freezes at <strong>0% CPU</strong>!</li>
</ul>
<p><strong>What if you call <code>delay()</code>, <code>Serial.print()</code>, or <code>malloc()</code> / Arduino <code>String</code> inside an ISR?</strong></p>
<ul>
<li><strong><code>delay()</code> hangs forever:</strong> Arduino’s <code>delay()</code> waits in a loop for <code>micros()</code>/Timer0 overflow interrupts to advance time. Inside an ISR, <code>I = 0</code>, so Timer0’s ISR can never run — <code>delay()</code> waits until eternity.</li>
<li><strong><code>Serial.print()</code> is sneaky — it looks fast three times, then blocks for tens of milliseconds (or deadlocks custom drivers)!</strong> Arduino UNO’s <code>HardwareSerial</code> uses a <strong>64-byte TX ring buffer</strong> drained byte by byte by the UART Data Register Empty interrupt (<code>USART_UDRE_vect</code>). At 9600 baud (8N1 = 10 bits/byte), each byte takes <code>1.04 ms</code> to leave the wire. The first few short <code>Serial.print()</code> calls inside your ISR succeed quickly "by luck" while free slots remain. Once the 64-byte buffer fills up while <code>I = 0</code>, Arduino’s real AVR core (<code>HardwareSerial::write()</code>) avoids a permanent hang by checking bit <code>I == 0</code> in <code>SREG</code>, manually polling the hardware <code>UDRE0</code> flag, and calling <code>_tx_udr_empty_irq()</code> in a busy loop. That keeps the chip from freezing forever — <strong>yet your ISR now blocks for ~1.04 ms per remaining byte (20+ ms for a single line!) with <code>I = 0</code></strong>, delaying every other interrupt, making <code>millis()</code> drift badly, and causing incoming UART RX bytes to overflow and drop! <em>(And if you ever write your own interrupt-driven UART driver without that manual <code>UDRE0</code> polling fallback, a full buffer with <code>I = 0</code> causes a true permanent deadlock.)</em></li>
<li><strong><code>malloc()</code> / <code>free()</code> / <code>String</code> corrupts the heap:</strong> dynamic memory allocators manipulate linked lists of free blocks that are <em>not re-entrant</em>. If an ISR calls <code>String</code> concatenation while <code>loop()</code> is mid-allocation, the heap metadata tears in half and crashes the chip unpredictably (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">lesson 6.3</a>).</li>
</ul>
<p>Run <code>chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr.c</code> to see exact ISR CPU budgets across six real workloads (using an illustrative <code>2.0 &mu;s</code> = 32-cycle AVR entry/exit overhead model at 16 MHz) and watch the 64-byte Serial TX buffer saturate and block step by step:</p>
<pre><code class="language-c">// Compute ISR CPU utilization and detect livelock (U_ISR &gt;= 100%)
double tong_us = ISR_OVERHEAD_US + ds[i].than_isr_us;
double chu_ky_us = 1000000.0 / ds[i].tan_so_hz;
double tai_pct = (tong_us / chu_ky_us) * 100.0;
// Serial TX blocking check: when free buffer &lt; message length while I = 0
if (MSG_LEN &gt; (BUF_CAP - tx_used)) { /* Arduino AVR polls UDRE0 (~1.04 ms/byte) -&gt; ISR blocks! */ }</code></pre>
<div class="out">== 1. Ngan sach CPU cua ISR (gia dinh ATmega328P 16 MHz, overhead = 2.0 us) ==
Kich ban                                   | Tong ISR  | Chu ky    | Tai CPU  | Trang thai
-------------------------------------------+-----------+-----------+----------+-------------------------
Timer0 1 kHz (dung co flag, 1 us)          |    3.0 us | 1000.0 us |    0.3%  | AN TOAN (loop rong rai)
Encoder 5 kHz (tang bien dem, 2 us)        |    4.0 us |  200.0 us |    2.0%  | AN TOAN (loop rong rai)
Timer 10 kHz (loc nhanh, 15 us)            |   17.0 us |  100.0 us |   17.0%  | CAN CHU Y (giam nhe loop)
Encoder 5 kHz (tinh float/chia, 120 us)    |  122.0 us |  200.0 us |   61.0%  | NGUY HIEM (loop bi giat)
Timer 1 kHz (goi delay_us 1200 us!)        | 1202.0 us | 1000.0 us |  120.2%  | TRAN / LIVELOCK (loop 0%!)
Bao ngat nhieu 50 kHz (chan tha noi)       |   22.0 us |   20.0 us |  110.0%  | TRAN / LIVELOCK (loop 0%!)

== 2. Mo phong BI CHAN (BLOCKING) khi goi Serial.print() trong ISR ==
Gia dinh: UART TX buffer = 64 byte, 9600 baud (1.04 ms/byte), moi ISR in 24 byte, cach 5.0 ms
  Lan 1 (t= 0.0 ms): UART kip xa 0 byte | TX buffer 24/64 byte -&gt; lot (an may!)
  Lan 2 (t= 5.0 ms): UART kip xa 4 byte | TX buffer 44/64 byte -&gt; lot (an may!)
  Lan 3 (t=10.0 ms): UART kip xa 4 byte | TX buffer 64/64 byte -&gt; lot (an may!)
  Lan 4 (t=15.0 ms): UART kip xa 4 byte | TX con trong  4 byte &lt; 24 byte can ghi (thieu 20 byte)!
  -&gt; Arduino AVR poll UDRE0 bang tay: ISR BI CHAN ~20.8 ms voi I=0 (tre moi ngat, troi millis, rot RX)!
  -&gt; (Voi driver UART ngat tu viet khong co poll khi I=0: treo han / deadlock tai day!)</div>
<p>Look at Part 2 of that output — every Arduino student has met this exact surprise: <em>"My <code>Serial.println("Pressed!")</code> inside the ISR felt fine when I tapped slowly, then made my stepper motor stutter, drifted <code>millis()</code>, and dropped incoming UART packets when bursts arrived!"</em> Now you know why down to the exact byte count (24 &rarr; 44 &rarr; 64 &rarr; call #4 blocks inside the ISR for <strong>~20.8 ms</strong> with <code>I = 0</code> while manually polling <code>UDRE0</code>, and deadlocks completely on any custom UART driver without that polling fallback). And look at Part 1: doing software floating-point division inside a 5 kHz encoder ISR burns <strong>61% of the CPU</strong> (ATmega328P has no hardware FPU!), while merely incrementing a counter burns just <strong>2.0%</strong>. Golden rule: <strong>do the bare minimum inside the ISR</strong> (capture timestamp/pin state, set a flag, increment a counter, or push one struct into a ring buffer), and defer all heavy math, OLED drawing, and <code>Serial.print()</code> to <code>loop()</code>!</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “I put <code>Serial.println()</code> inside my ISR to debug it and it worked fine!”</strong> It only looked harmless because your print string fit inside the remaining space of Arduino’s 64-byte TX buffer and interrupts arrived slowly enough for UART to drain between calls. The moment a burst hits 64/64 while <code>I = 0</code>, Arduino’s AVR core falls back to polling <code>UDRE0</code> byte by byte — stalling your ISR for tens of milliseconds, delaying every other interrupt, making <code>millis()</code> drift, and dropping incoming UART RX bytes (and on a custom non-polling driver, locking up permanently). If you need to verify whether an ISR actually ran, either toggle a fast LED/debug pin (<code>PINB = (1u &lt;&lt; PB5);</code> — toggling a pin via <code>PINx</code> on AVR takes just 1–2 cycles!) or increment a <code>volatile</code> counter and print it inside <code>loop()</code>.</p></div>

<h3>3. Rule #2 — Shared variables and <code>volatile</code>: necessary for visibility, NEVER enough for atomicity</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">lesson 6.1</a> you ran the real <code>-O0</code> vs <code>-O2</code> experiment proving how an optimizing compiler caches a non-<code>volatile</code> flag in a CPU register and turns <code>while (!ready) {}</code> into an infinite loop because the compiler sees no code inside the loop modifying <code>ready</code> (the compiler does not know an ISR can fire out of thin air!). Let us now sharpen two syntax and mental-model details that trip up even intermediate C developers:</p>
<ol>
<li><strong>Exact C syntax for <code>volatile</code> with pointers and structs:</strong>
  <ul>
  <li><code>volatile uint32_t g_ticks;</code> &rarr; every read and write of <code>g_ticks</code> must go straight to SRAM (no register caching, no dead-store elimination).</li>
  <li><code>volatile uint8_t *reg = (volatile uint8_t *)0x25;</code> &rarr; a pointer to a <code>volatile</code> byte (the target hardware register or shared byte changes outside the compiler’s view).</li>
  <li><code>uint8_t * volatile ptr;</code> &rarr; a <code>volatile</code> pointer itself (the <em>address</em> stored in <code>ptr</code> can change inside an ISR, e.g., double-buffer pointer swap!).</li>
  <li><strong>Struct rule:</strong> if an entire struct is shared with an ISR, marking the struct variable <code>volatile SensorFrame g_frame;</code> makes every field volatile; or inside a ring buffer struct, you mark only the cross-context index fields <code>volatile uint8_t head;</code> and <code>volatile uint8_t tail;</code>.</li>
  </ul>
</li>
<li><strong>What <code>volatile</code> DOES NOT do (the #1 embedded misconception):</strong> <code>volatile</code> is purely a <em>compiler directive</em> saying "do not optimize away or cache accesses to this memory address." It does <strong>NOT</strong> generate any hardware lock, does <strong>NOT</strong> disable interrupts, does <strong>NOT</strong> combine 4 byte reads into 1 atomic read, and does <strong>NOT</strong> stop an ISR from interrupting <code>counter++</code> halfway through!</li>
<li><strong>When <code>volatile</code> alone <em>is</em> enough (interview rule of thumb):</strong> on an 8-bit AVR, if a shared variable is <strong>1 byte</strong> (<code>volatile uint8_t</code> or <code>volatile bool</code>) and has a <strong>single-direction writer</strong> — for example, the ISR only writes a status/flag byte (<code>g_state = 1</code>) and <code>loop()</code> only reads it without modifying it — then each single-byte <code>LDS</code>/<code>STS</code> instruction is naturally atomic, so no critical section is required. The moment a variable exceeds 1 byte (<code>uint16_t</code>/<code>uint32_t</code>) or both sides modify it (RMW like <code>pending--</code> or check-then-clear), you <em>must</em> add a critical section.</li>
</ol>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · <code>volatile</code></span><span class="lz-v">Solves <strong>compiler visibility</strong>: forces every read/write to hit SRAM instead of a stale CPU register copy. Mandatory for every variable touched by both an ISR and <code>loop()</code> — yet <strong>insufficient alone</strong> for multi-byte or RMW access.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Critical Section</span><span class="lz-v">Solves <strong>atomicity</strong>: temporarily disables interrupts (saving &amp; restoring <code>SREG</code>) around a multi-byte copy or Read-Modify-Write update so an ISR cannot slice the operation in half.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · SPSC Ring Buffer</span><span class="lz-v">Solves <strong>burst events &amp; low latency</strong>: separates ownership (ISR writes only <code>head</code>, <code>loop()</code> writes only <code>tail</code>) so bursts of events queue cleanly without losing pulses or locking out interrupts for long stretches.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Hardware Mask &amp; Filter</span><span class="lz-v">Solves <strong>physical noise &amp; interrupt storms</strong>: RC filter + self-masking <code>EIMSK</code> / Timer re-arm ensures bouncy buttons or 50 kHz wire noise can never livelock your CPU.</span></div>
</div>

<h3>4. Data races exposed: four bugs that survive <code>volatile</code> (and one famous Mars mission)</h3>
<p>A <strong>data race</strong> happens whenever two execution contexts — here, your main <code>loop()</code> and an ISR — access the same memory location or hardware register concurrently, at least one of them writes, and nothing prevents the ISR from slicing in mid-operation. Let us dissect the four classic embedded data races and prove them with real code.</p>

<h4>4.1 Torn Read / Torn Write on an 8-bit CPU (run it for real)</h4>
<p>The ATmega328P is an <strong>8-bit CPU</strong>: its data bus and working registers (<code>R0..R31</code>) move <strong>one byte at a time</strong>. Reading a 32-bit <code>volatile uint32_t encoder_ticks</code> requires <strong>four separate <code>LDS</code> instructions</strong> (byte 0, byte 1, byte 2, byte 3). Imagine <code>encoder_ticks</code> currently holds <code>0x0000FFFF</code> (<code>65,535</code>) in little-endian SRAM (<code>b[0]=0xFF, b[1]=0xFF, b[2]=0x00, b[3]=0x00</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">T1 · loop()</span><span class="lz-t">Reads b[0] &amp; b[1]</span><span class="lz-d"><code>loop()</code> executes two <code>LDS</code> instructions and fetches the low two bytes: <code>0xFF</code> and <code>0xFF</code>.</span></div>
<div class="lz-step"><span class="lz-k">T2 · ⚡ ISR fires!</span><span class="lz-t">Increments in SRAM</span><span class="lz-d">Right before <code>loop()</code> reads <code>b[2]</code>, the encoder ISR triggers and increments <code>0x0000FFFF &rarr; 0x00010000</code> (writing <code>0x00, 0x00, 0x01, 0x00</code>).</span></div>
<div class="lz-step"><span class="lz-k">T3 · loop() resumes</span><span class="lz-t">Reads b[2] &amp; b[3]</span><span class="lz-d"><code>loop()</code> finishes its remaining two <code>LDS</code> instructions and fetches the <em>new</em> high bytes: <code>0x01</code> and <code>0x00</code>.</span></div>
<div class="lz-step"><span class="lz-k">T4 · Result 💥</span><span class="lz-t">Frankenstein value!</span><span class="lz-d">Combined result: <code>0x0001FFFF</code> = <strong><code>131,071</code></strong> — a phantom jump of <strong><code>+65,536</code></strong> that never existed in reality!</span></div>
</div>
<p>Remember: even on a 16-bit <code>uint16_t</code> (crossing <code>0x00FF &rarr; 0x0100</code>), the exact same tear happens across 2 bytes (<code>+256</code> or <code>&minus;255</code> jump)! And remember the Timer1 warning from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>: reading/writing ATmega328P’s 16-bit Timer1 registers (<code>TCNT1</code>, <code>OCR1A</code>, <code>ICR1</code>) shares a single hardware 8-bit <code>TEMP</code> latch inside Timer1 — if an ISR accesses <em>any</em> 16-bit Timer1 register while <code>loop()</code> is halfway through accessing another 16-bit Timer1 register, the ISR overwrites <code>TEMP</code> and corrupts <code>loop()</code>’s high byte! (ATmega328P datasheet &sect;15.3 explicitly mandates disabling interrupts during 16-bit Timer1 access if ISRs also touch Timer1.)</p>
<p>Run <code>chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read.c</code> to see an 8-bit AVR byte-by-byte read tear <code>0x0000FFFF</code> into <code>0x0001FFFF</code> right in front of your eyes, then vanish completely once guarded by a critical section:</p>
<pre><code class="language-c">// Simulate an 8-bit AVR reading 4 bytes of a volatile uint32_t one LDS at a time
for (int i = 0; i &lt; 4; i++) {
    r[i] = s-&gt;b[i];                      // 1 byte load (LDS)
    if (i + 1 == isr_chen_sau_byte) {
        if (cli_bao_ve) isr_cho = 1;     // critical section defers ISR until exit
        else isr_tang_bien_32bit(s);     // no cli(): ISR preempts mid-read!
    }
}</code></pre>
<div class="out">== 1. Can canh 1 lan doc xe doi (Torn Read) tai ranh gioi 16-bit ==
Bien dung chung dang la 0x0000FFFF (65535); ISR sap tang len 0x00010000 (65536).
Gia tri hop le duy nhat ma loop() duoc phep thay la 65535 HOAC 65536.

  [Khong cli - chi volatile] Doc duoc: 0x0001FFFF (131071) -&gt; SAI LECH +65536 xung!
  [Co vung gang cli/SREG   ] Doc duoc: 0x0000FFFF (65535), ngay sau do bien = 65536 -&gt; HOP LE 100%!

== 2. Kiem thu 100.000 lan doc lien tiep khi ISR xen ngang ==
  [Chi volatile, khong cli] So lan doc xe doi: 131 / 100000 | Sai so cuc dai: 65536
  [Co vung gang cli/SREG  ] So lan doc xe doi: 0 / 100000 | Gia tri cuoi: 100000</div>
<p>Notice the most terrifying thing about that result: under this illustrative simulation model (rotating ISR preemption across byte boundaries 1, 2, and 3), the buggy code triggers <strong>131 failures out of 100,000 reads</strong> — over 99.8% of the time it looks completely healthy! On real hardware the exact failure rate depends on interrupt frequency and loop timing, yet the takeaway is identical: torn reads slip past quick classroom demos and blow up randomly during live presentations or in products shipped to customers. With a 4-cycle critical section around the copy, failures drop to <strong>0 / 100,000</strong> and <em>zero</em> encoder pulses are lost (the pending interrupt fires immediately after <code>SREG</code> is restored).</p>

<h4>4.2 Read-Modify-Write (RMW) lost updates — even on a 1-byte <code>uint8_t</code>!</h4>
<p>Many students think: <em>"Okay, I will shrink my shared variable to 1 byte (<code>volatile uint8_t</code>) so I never need critical sections!"</em> <strong>Wrong!</strong> A single-byte <em>read</em> or single-byte <em>write</em> is atomic on an 8-bit AVR — but <code>pending--</code>, <code>pending++</code>, or <code>PORTB |= (1u &lt;&lt; PB5)</code> is <strong>NOT one operation</strong>! It is a three-step <strong>Read-Modify-Write (RMW)</strong> sequence:</p>
<ol>
<li><code>LDS R24, pending</code> (LOAD byte from SRAM into CPU register <code>R24</code> — say <code>10</code>)</li>
<li><code>DEC R24</code> (SUBTRACT 1 inside ALU &rarr; <code>R24 = 9</code>) — <em>⚡ ISR fires right here and increments SRAM <code>pending</code> from <code>10 &rarr; 11</code>!</em></li>
<li><code>STS pending, R24</code> (STORE stale <code>9</code> back into SRAM — <strong>silently wiping out the ISR’s increment!</strong> Correct value should have been <code>10</code>, not <code>9</code>!)</li>
</ol>
<p>The exact same RMW race happens on <strong>hardware port registers</strong>! Suppose <code>loop()</code> toggles an LED on <code>PB5</code> (D13) via <code>PORTB |= (1u &lt;&lt; PB5)</code> while an ISR updates another pin on the same port <code>PB0</code> (D8) via <code>PORTB &amp;= ~(1u &lt;&lt; PB0)</code>. If the ISR interrupts between <code>loop()</code>’s read of <code>PORTB</code> and write back to <code>PORTB</code>, <code>loop()</code> overwrites the ISR’s change to <code>PB0</code>! (Note: on AVR, single-bit <code>SBI</code>/<code>CBI</code> instructions exist for low I/O addresses <code>0x00..0x1F</code> such as <code>PORTB</code> when the bit position is a compile-time constant, which the compiler often emits atomically — but for a runtime pin variable or any high-address register above <code>0x1F</code>, AVR falls back to non-atomic <code>LDS / ORI / STS</code>, so guarding shared ports with a critical section is the safe, portable habit.)</p>

<h4>4.3 Check-then-Clear lost events &amp; the Nested Critical Section trap</h4>
<p>Two more subtle bugs appear in almost every beginner’s first interrupt sketch:</p>
<ul>
<li><strong>Check-then-clear lost flag:</strong> writing <code>if (flag) { process_packet(); flag = 0; }</code>. If a second interrupt arrives <em>while</em> <code>process_packet()</code> is running, the ISR sets <code>flag = 1</code> — and then <code>flag = 0;</code> at the end of the <code>if</code> block immediately erases it! Always <strong>snapshot-and-clear atomically <em>before</em> doing the work</strong>.</li>
<li><strong>Nested <code>noInterrupts()</code> / <code>interrupts()</code> trap:</strong> suppose helper function <code>read_counter()</code> disables interrupts with <code>noInterrupts()</code> and blindly re-enables them with <code>interrupts()</code>. Now another function enters its own critical section (disabling interrupts) and calls <code>read_counter()</code>. When <code>read_counter()</code> returns, its blind <code>interrupts()</code> turns global interrupts <strong>back ON</strong> while the outer critical section is still running — silently stripping away protection!</li>
</ul>
<p>Run <code>chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco.c</code> to verify all three bugs and their exact fixes:</p>
<pre><code class="language-c">// Nested-safe critical section: save SREG before cli(), restore SREG on exit!
static void ham_phu_chuan_sreg(void) {
    uint8_t saved = sim_sreg;    // save current Global Interrupt bit I (0 or 1)
    sim_sreg &amp;= (uint8_t)~0x80u; // cli()
    /* ... read/update shared state ... */
    sim_sreg = saved;            // restore exact prior state (stays 0 if caller was in cli!)
}</code></pre>
<div class="out">== 1. Loi Read-Modify-Write (RMW) ngay ca tren bien 1 byte uint8_t ==
Kich ban: 1000 xung den tu ISR (pending++), loop() xu ly tung xung (pending--).
Gia su moi 10 lan loop() tru thi co 1 lan ISR xen giua LOAD va STORE.
  [Khong cli - chi volatile] ISR tao: 1010 | Loop xu ly + ton: 910 | BI MAT: 100 su kien!
  [Co vung gang bao ve RMW ] ISR tao: 1010 | Loop xu ly + ton: 1010 | BI MAT: 0 su kien

== 2. Loi xoa co sau khi lam viec (Check-then-Clear) vs Atomic Snapshot ==
Kich ban: 5 xung den, trong do xung #2 va #4 den dung luc loop() dang xu ly xung truoc.
  [Mau SAI: xu_ly() roi moi flag = 0   ] Tong 5 xung -&gt; xu ly duoc 3/5 (MAT 2 xung!)
  [Mau CHUAN: chup-va-xoa trong cli()  ] Tong 5 xung -&gt; xu ly duoc 5/5 (MAT 0 xung!)

== 3. Bay vung gang long nhau: noInterrupts()/interrupts() vs luu SREG ==
  [Cach SAI  ] Ham ngoai vao vung gang: I=0 -&gt; goi ham_phu_sai() -&gt; sau ham phu: I=1 (BI BAT SOM! Vung ngoai mat bao ve!)
  [Cach CHUAN] Ham ngoai vao vung gang: I=0 -&gt; goi ham_phu_chuan_sreg() -&gt; sau ham phu: I=0 (VAN AN TOAN) -&gt; thoat ham ngoai: I=1</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking “<code>volatile uint8_t</code> never needs a critical section” or using raw <code>noInterrupts()/interrupts()</code> in helper functions.</strong> Demo 03 just illustrated both traps (note: the <strong>100 out of 1,010 lost events</strong> comes from our hand-picked simulation schedule of 1 ISR preemption per 10 <code>loop()</code> decrements, just like <code>131/100,000</code> in Demo 02 — on real hardware the loss rate depends on timing overlap, yet even one lost event is a real bug!): (1) even a 1-byte <code>volatile uint8_t</code> loses updates during Read-Modify-Write (<code>pending--</code> vs <code>pending++</code>), and (2) calling a helper that ends with blind <code>interrupts()</code> turned <code>I = 1</code> right in the middle of an outer critical section! Always guard RMW updates and always save/restore <code>SREG</code> (or use <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>).</p></div>

<h4>4.4 Real-world lesson: Mars Pathfinder (1997) — why holding locks or critical sections too long breaks real-time systems</h4>
<p>In July 1997, shortly after NASA’s <strong>Mars Pathfinder</strong> lander began transmitting stunning photos from the Martian surface, the spacecraft started suffering mysterious <strong>total system resets</strong>, discarding science data each time (<a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">Mike Jones’s classic Mars Pathfinder analysis, Cornell CS614 archive</a>). The root cause was a famous real-time concurrency hazard called <strong>priority inversion</strong> inside its VxWorks RTOS: a low-priority meteorological task held a mutex lock on a shared information bus, got preempted by medium-priority communication tasks, and therefore blocked the high-priority bus-management task from finishing on time — causing the <strong>watchdog timer</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>) to declare the system hung and reboot the entire spacecraft! Engineers diagnosed the bug on an Earth replica and uploaded a patch enabling <em>priority inheritance</em> on the mutex.</p>
<p><strong>The takeaway for your microcontroller critical sections:</strong> while priority inversion is an RTOS mutex phenomenon (which you will master in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">lesson 11.4 FreeRTOS</a>), the underlying real-time law is identical when you disable interrupts on bare metal: <strong>turning off interrupts raises the current code to the highest priority in the entire chip</strong>. Keep every critical section microscopic — copy the variable into a local snapshot (3–6 clock cycles), restore <code>SREG</code> immediately, and do all printing, formatting, or math <em>outside</em> the critical section!</p>

<h3>5. Rule #3 — Critical sections done right &amp; going lock-free with an SPSC Ring Buffer</h3>
<p>On AVR (Arduino UNO / ATmega328P), avr-libc gives you an official, zero-overhead macro in <code>&lt;util/atomic.h&gt;</code> that implements the exact <code>SREG</code> save-and-restore pattern automatically — even if your code exits the block early with <code>return</code> or <code>break</code> (via GCC’s cleanup attribute!):</p>
<pre><code class="language-c">// Recommended AVR idiom #1: &lt;util/atomic.h&gt; (nest-safe, handles early return!)
#include &lt;util/atomic.h&gt;

volatile uint32_t g_encoder_ticks = 0u;

uint32_t read_encoder_safe(void) {
    uint32_t snap;
    ATOMIC_BLOCK(ATOMIC_RESTORESTATE) {
        snap = g_encoder_ticks;   // only 4 LDS instructions with interrupts off!
    }                             // SREG automatically restored here
    return snap;
}

// Equivalent manual SREG save/restore (works everywhere on AVR without extra header)
uint32_t read_encoder_manual(void) {
    uint8_t sreg_save = SREG;
    cli();
    uint32_t snap = g_encoder_ticks;
    SREG = sreg_save;
    return snap;
}</code></pre>

<h4>5.1 Passing bursts of events without losing data: the Lock-Free SPSC Ring Buffer</h4>
<p>What if an ISR produces structured events (e.g., UART bytes, IR remote timings, or timestamped button presses) faster than <code>loop()</code> prints to an OLED? A single <code>volatile bool flag</code> only remembers "at least one happened" — bursts get squashed. The industry-standard solution is a <strong>Single-Producer Single-Consumer (SPSC) Ring Buffer</strong> (circular FIFO queue): literally the same pattern inside Arduino’s own <code>HardwareSerial</code> driver!</p>
<p>Why is an SPSC ring buffer so clean on an 8-bit single-core MCU like ATmega328P?</p>
<ul>
<li><strong>Strict single-writer ownership:</strong> the ISR (Producer) is the <em>only</em> code allowed to write <code>buf[head]</code> and update <code>head</code>; <code>loop()</code> (Consumer) is the <em>only</em> code allowed to read <code>buf[tail]</code> and update <code>tail</code>. Neither side ever performs a Read-Modify-Write on the other side’s index!</li>
<li><strong>Power-of-2 wrap-around in 1 cycle:</strong> choosing <code>RB_SIZE = 16</code> (<code>RB_MASK = 15</code>) lets you wrap with <code>(head + 1u) &amp; 15u</code> — a single-cycle bitwise AND instead of an expensive modulo <code>%</code> division! (One slot stays empty to distinguish full from empty, so capacity is <code>RB_SIZE &minus; 1 = 15</code> items.)</li>
<li><strong>Write-before-publish ordering + compiler barrier:</strong> the ISR writes <code>rb-&gt;buf[h] = ev</code> <em>first</em>, and only then publishes the new 1-byte <code>rb-&gt;head = next_h</code>. On 8-bit single-core AVR, the CPU executes instructions in order (no hardware memory reordering) and 1-byte stores are atomic — <strong>however, the compiler is still a threat!</strong> Because <code>buf[]</code> is not <code>volatile</code>, <code>avr-gcc -O2</code> is allowed to reorder the non-<code>volatile</code> write <code>rb-&gt;buf[h] = ev</code> <em>after</em> the <code>volatile</code> store <code>rb-&gt;head = next_h</code> (and similarly reorder <code>*out = rb-&gt;buf[t]</code> <em>after</em> advancing <code>rb-&gt;tail</code>). Placing a zero-instruction <strong>compiler barrier</strong> <code>__asm__ volatile("" ::: "memory")</code> between payload access and index update forbids the compiler from crossing that boundary, letting <code>loop()</code> pop items safely on AVR without disabling interrupts at all! <em>(Portability note: when you move to a multi-core 32-bit chip like ESP32 or an out-of-order CPU, you must add hardware memory barriers / C11 <code>_Atomic</code> or use FreeRTOS <code>xQueueSendFromISR()</code> — see Section 6.3.)</em></li>
</ul>
<p>Because we wrote the ring buffer as pure C in <code>chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree.c</code>, you can unit-test burst arrival, controlled overflow counting (<code>dropped</code>), FIFO order, and index wrap-around (<code>15 &rarr; 0</code>) natively on your laptop (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>) and paste the <em>exact same functions</em> into Wokwi!</p>
<pre><code class="language-c">// Pure C SPSC Ring Buffer — identical logic runs on laptop tests and Wokwi AVR!
#define COMPILER_BARRIER() __asm__ volatile("" ::: "memory")

static bool rb_push_from_isr(SpscRingBuf *rb, IrqEvent ev) {
    uint8_t h = rb-&gt;head;
    uint8_t next_h = (uint8_t)((h + 1u) &amp; RB_MASK);
    if (next_h == rb-&gt;tail) {
        rb-&gt;dropped++;    // full: count overflow cleanly, never overwrite unread data
        return false;
    }
    rb-&gt;buf[h] = ev;      // 1) write payload BEFORE publishing index
    COMPILER_BARRIER();   // forbid compiler from reordering buf[h] after head
    rb-&gt;head = next_h;    // 2) publish 1-byte head atomically on AVR
    return true;
}

static bool rb_pop_in_loop(SpscRingBuf *rb, IrqEvent *out) {
    uint8_t t = rb-&gt;tail;
    if (t == rb-&gt;head) return false; // empty
    *out = rb-&gt;buf[t];               // 1) read payload BEFORE freeing slot
    COMPILER_BARRIER();              // forbid compiler from reordering buf[t] after tail
    rb-&gt;tail = (uint8_t)((t + 1u) &amp; RB_MASK); // 2) advance tail
    return true;
}</code></pre>
<div class="out">== Bo dem vong SPSC (RB_SIZE = 16, suc chua thuc = 15 phan tu) ==

[Dot 1] ISR day 18 su kien lien tiep khi loop() ban:
  Nhan vao: 15 | Tran bi bo (dropped): 3 | head=15, tail=0, dang ton=15

[Dot 2] loop() rut 10 su kien dau (kiem tra dung thu tu FIFO):
  #1(10ms) #2(20ms) #3(30ms) #4(40ms) #5(50ms) #6(60ms) #7(70ms) #8(80ms) #9(90ms) #10(100ms) 
  Sau khi rut 10: head=15, tail=10, con ton=5

[Dot 3] ISR day them 8 su kien (wrap-around chi so 15 -&gt; 0):
  Nhan vao: 8 | head=7 (da quay vong!), tail=10, dang ton=13

[Dot 4] loop() rut het phan con lai (giu nguyen #11..#15 va #19..#26; #16..#18 da drop):
  #11 #12 #13 #14 #15 #19 #20 #21 #22 #23 #24 #25 #26 
  Tong rut dot 4: 13 su kien | Cuoi: head=7, tail=7, ton=0, tong dropped=3 -&gt; KHOP 100%!</div>
<p>Look at Dot 4: even after an 18-event overload and wrapping past slot 15 back to slot 0, the queue preserved every single accepted event in exact FIFO order (<code>#1..#15</code>, then <code>#19..#26</code>) and transparently reported <code>dropped = 3</code> instead of silently corrupting memory. (Remember one subtle point: <code>rb-&gt;dropped</code> is a 16-bit <code>uint16_t</code>, so whenever <code>loop()</code> reads <code>rb.dropped</code> for diagnostics on AVR, wrap that read in a 2-instruction <code>SREG</code> critical section!)</p>

<h3>6. Interrupt storms, electrical safety, and moving beyond AVR (STM32 &amp; ESP32)</h3>

<h4>6.1 The security &amp; reliability angle: Interrupt Storms (DoS by wire noise or attacker)</h4>
<p>What happens if you attach an edge interrupt directly to an external button or long sensor cable exposed outside a box — and either a loose wire picks up electromagnetic interference, a switch chatters violently, or an adversary intentionally injects a <strong>20 kHz square wave</strong> onto your interrupt pin? Even if your ISR checks <code>if (now - last &gt;= 50)</code>, <strong>the CPU still gets interrupted 20,000 times per second</strong> just to enter the ISR, evaluate that <code>if</code>, and exit — burning tens of percent of CPU time depending on ISR length and <code>attachInterrupt()</code> dispatch overhead, and approaching 100% (<strong>interrupt storm / livelock</strong>) when the noise frequency climbs high enough (such as 50 kHz in the "Interrupt storm" row of Demo 01), starving your main safety loop and tripping the watchdog!</p>
<p>The professional fix has two layers: (1) a small hardware RC low-pass filter on the pin (filtering high-frequency spikes before they reach silicon), and (2) <strong>self-masking interrupt rate-limiting</strong> (or polling buttons inside a fixed 5–10 ms Timer ISR instead of an external pin interrupt!): the instant <code>INT0</code> fires, the ISR clears its own enable bit (<code>EIMSK &amp;= ~(1u &lt;&lt; INT0)</code>) and schedules a 50 ms countdown in Timer1’s 10 ms tick to clear stale flags (<code>EIFR = (1u &lt;&lt; INTF0)</code>) and re-enable <code>INT0</code>. Run <code>chay/emb-7-3-ngat-isr/05-chong-bao-ngat-va-debounce-isr.mjs</code> to compare all three architectures side by side:</p>
<pre><code class="language-javascript">// Architecture 3: self-masking INT0 + Timer re-arm after 50 ms lockout
if (t &lt; c3_rearmAt) continue; // hardware INT0 mask is 0 -&gt; CPU is NOT interrupted!
c3_isrCalls++;
c3_events++;
c3_rearmAt = t + LOCKOUT_MS;</code></pre>
<div class="out">== Kich ban A: 2 cu nhan nut co khi bi doi (tong 14 canh FALLING vat ly) ==
Kien truc                               | So lan vao ISR | Su kien dem duoc | Danh gia
----------------------------------------+----------------+------------------+---------------------------
1. ISR ngay tho (dem moi canh)          |             14 |               14 | SAI (dem luon doi &amp; nhieu)
2. ISR kiem tra millis() &gt;= 50 ms       |             14 |                2 | Dem dung, van vao ISR nhieu
3. ISR tu tat mask + Timer bat lai 50ms |              2 |                2 | AN TOAN (mien nhiem bao ngat)

== Kich ban B: Nhieu / tan cong xung 20 kHz trong 100 ms (tong 2000 canh FALLING vat ly) ==
Kien truc                               | So lan vao ISR | Su kien dem duoc | Danh gia
----------------------------------------+----------------+------------------+---------------------------
1. ISR ngay tho (dem moi canh)          |           2000 |             2000 | SAI (dem luon doi &amp; nhieu)
2. ISR kiem tra millis() &gt;= 50 ms       |           2000 |                2 | DE BI BAO NGAT (CPU ban!)
3. ISR tu tat mask + Timer bat lai 50ms |              2 |                2 | AN TOAN (mien nhiem bao ngat)</div>
<p>Compare rows 2 and 3 under Scenario B: both count 2 events, yet row 2 forced the CPU into the ISR <strong>2,000 times in 100 ms</strong>, while row 3 entered the ISR <strong>only 2 times</strong> — a <strong>1,000&times; reduction in interrupt load</strong>! And remember the practical advice from senior firmware engineers: <em>for slow human pushbuttons, you often do not need an external interrupt at all</em> — polling and debouncing buttons inside a calm 10 ms Timer ISR (or <code>millis()</code> state machine) is completely immune to bounce storms unless you specifically need an external interrupt to wake a sleeping MCU (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>).</p>

<h4>6.2 Electrical safety on external interrupt pins</h4>
<div class="callout danger"><p><strong>Electrical safety warning for external interrupt wiring:</strong></p>
<ul>
<li><strong>Never leave an interrupt pin floating!</strong> An unconnected wire acts as an antenna picking up 50/60 Hz mains hum and static electricity, firing phantom interrupts nonstop. Always enable <code>INPUT_PULLUP</code> or install an external pull-up/pull-down resistor (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>).</li>
<li><strong>Respect pin voltage limits — never wire 220 V AC mains or 12 V/24 V industrial sensors directly to an UNO pin, and shift 5 V signals before wiring to 3.3 V MCUs!</strong> On Arduino UNO (<code>VCC = 5 V</code>), ATmega328P’s Absolute Maximum Rating is <code>&minus;0.5 V .. VCC + 0.5 V</code> (max <code>5.5 V</code>, datasheet &sect;28.1): applying 12 V/24 V or 220 V AC directly destroys the ESD clamp diodes and kills the chip. For mains AC zero-crossing or industrial signals, always use an <strong>optocoupler isolation module</strong> (never touch live 220 V AC without qualified supervision — simulate first!). And when you move to 3.3 V chips such as <strong>ESP32 or STM32</strong> (<code>VCC = 3.3 V</code>), even a <code>5 V</code> sensor/Arduino output exceeds the pin rating and requires a voltage divider or logic level shifter.</li>
<li><strong>Static electricity (ESD) on long button cables:</strong> a finger touching a metal enclosure or long jumper wire can inject a kilovolt ESD pulse straight into <code>INT0</code>. On real PCBs, add a series resistor (<code>1–10 k&Omega;</code>), small filter capacitor, or TVS diode at the board edge.</li>
</ul></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Testing an <code>INT0</code> sketch with a loose jumper wire instead of a pulled-up button.</strong> If you call <code>pinMode(2, INPUT)</code> (without <code>INPUT_PULLUP</code>) and wave your hand near pin D2 on a real Arduino UNO, your counter skyrockets by hundreds per second from stray 50 Hz electromagnetic fields! Always use <code>INPUT_PULLUP</code> (active-LOW button to <code>GND</code>) or a defined external resistor.</p></div>

<h4>6.3 Cross-MCU map: how interrupts evolve from AVR to STM32 and ESP32</h4>
<p>Every rule you just mastered — short ISRs, <code>volatile</code>, atomic critical sections, and SPSC queues — carries directly into 32-bit professional chips, with three hardware upgrades to keep on your radar for Chapters 11 and 12:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR / ATmega328P (8-bit, single-core)</div><div class="lz-nsub">No hardware nesting by default (<code>I = 0</code> in <code>SREG</code>). Even 16-bit and 32-bit reads need <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>. Every GPIO supports <code>PCINT</code>, while <code>INT0/INT1</code> sit on D2/D3.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">STM32 / ARM Cortex-M (32-bit, single-core — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">lesson 12.1</a>)</div><div class="lz-nsub">Hardware <strong>NVIC</strong> (Nested Vectored Interrupt Controller) automatically stacks 8 core registers in silicon and supports <strong>preemption priorities</strong> (a high-priority motor fault ISR can preempt a lower-priority UART ISR!). Critical sections save/restore <code>PRIMASK</code> (all IRQs) or <code>BASEPRI</code> (mask only lower priorities). Aligned 32-bit loads/stores are single-cycle atomic, yet RMW still needs critical sections or <code>LDREX/STREX</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 (32-bit, dual-core + FreeRTOS — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4</a>)</div><div class="lz-nsub">Two crucial twists: (1) ISRs must be marked <code>IRAM_ATTR</code> so their code sits in fast internal RAM (not external SPI Flash, which is temporarily unavailable during Flash writes/OTA!). (2) Disabling interrupts on Core 0 does <strong>NOT</strong> stop Core 1 — so critical sections use a spinlock mutex (<code>portENTER_CRITICAL_ISR(&amp;mux)</code>) and ISR-to-task handoff uses FreeRTOS <code>xQueueSendFromISR()</code>!</div></div></div>
</div>

<h3>Step-by-step run on your computer</h3>
<p>You can compile and run all five C and Node.js simulations right now on macOS or Linux/Windows (with <code>cc</code> / GCC / Clang and Node 22+) directly from the workspace root — no hardware board needed:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr.c -lm
./chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read.c -lm
./chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco.c -lm
./chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree.c -lm
./chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree

node chay/emb-7-3-ngat-isr/05-chong-bao-ngat-va-debounce-isr.mjs</code></pre>

<h3>🔌 Try it in a simulator</h3>
<p>You do <strong>not</strong> need physical hardware to test a production-grade interrupt pipeline combining Timer1 CTC <code>10 ms</code>, a storm-proof self-masking <code>INT0</code> button ISR, an atomic <code>SREG</code> snapshot, and the exact SPSC ring buffer from Demo 04. Open these browser simulators right now:</p>

<h4>A. Wokwi (Arduino UNO: Timer1 10 ms + Self-Masking <code>INT0</code> + SPSC Ring Buffer — no login required)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (new projects run immediately without creating an account; you only need an account if you want to save or share). Click <code>+</code> to add one <strong>Pushbutton</strong>, two <strong>LEDs</strong> (green and yellow), and two <strong>330 &Omega; Resistors</strong>, then wire according to this table:</p>
<table>
<thead><tr><th>Component</th><th>Component pin</th><th>Connect to UNO</th><th>Role in interrupt architecture</th></tr></thead>
<tbody>
<tr><td>Pushbutton</td><td>Side A / Side B (opposite diagonal pins)</td><td><strong><code>D2</code> (<code>PD2 / INT0</code>)</strong> and <code>GND</code></td><td>Active-LOW external interrupt trigger (<code>INPUT_PULLUP</code>); self-masks via <code>EIMSK</code> for 50 ms on press</td></tr>
<tr><td>Green LED + 330 &Omega;</td><td>Anode (+) &rarr; 330 &Omega; &rarr; pin; Cathode (&minus;)</td><td><strong><code>D13</code> (<code>PB5</code>)</strong> and <code>GND</code></td><td>Toggles in <code>loop()</code> every time an event is popped from the SPSC ring buffer</td></tr>
<tr><td>Yellow LED + 330 &Omega;</td><td>Anode (+) &rarr; 330 &Omega; &rarr; pin; Cathode (&minus;)</td><td><strong><code>D8</code> (<code>PB0</code>)</strong> and <code>GND</code></td><td>500 ms heartbeat driven by atomic <code>tick_10ms</code> snapshot — proves <code>loop()</code> never blocks!</td></tr>
</tbody>
</table>
<p>Paste the firmware below into Wokwi (<em>this runs on Wokwi or a real Arduino UNO — the SPSC ring buffer functions are identical to Demo 04 above, and we use <code>attachInterrupt()</code> together with <code>EIMSK</code>/<code>EIFR</code> so there is zero linker clash with Arduino’s core</em>):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Timer1 CTC 10 ms + Self-Masking INT0 + SPSC Ring Buffer + SREG Critical Section
#include &lt;avr/interrupt.h&gt;

#define RB_SIZE 16u
#define RB_MASK (RB_SIZE - 1u)
#define COMPILER_BARRIER() __asm__ volatile("" ::: "memory")

struct IrqEvent {
  uint32_t timestamp_ms;
  uint8_t  event_id;
};

struct SpscRingBuf {
  IrqEvent          buf[RB_SIZE];
  volatile uint8_t  head;
  volatile uint8_t  tail;
  volatile uint16_t dropped;
};

// Explicit prototypes below structs prevent Arduino's auto-prototype bug ("was not declared in this scope")
static bool rb_push_from_isr(struct SpscRingBuf *rb, struct IrqEvent ev);
static bool rb_pop_in_loop(struct SpscRingBuf *rb, struct IrqEvent *out);

static SpscRingBuf       g_rb;
static volatile uint32_t g_ticks_10ms = 0u;
static volatile uint8_t  g_int0_lockout_ticks = 0u;
static volatile uint8_t  g_next_id = 0u;

static bool rb_push_from_isr(struct SpscRingBuf *rb, struct IrqEvent ev) {
  uint8_t h = rb-&gt;head;
  uint8_t next_h = (uint8_t)((h + 1u) &amp; RB_MASK);
  if (next_h == rb-&gt;tail) {
    rb-&gt;dropped++;
    return false;
  }
  rb-&gt;buf[h] = ev;
  COMPILER_BARRIER();
  rb-&gt;head = next_h;
  return true;
}

static bool rb_pop_in_loop(struct SpscRingBuf *rb, struct IrqEvent *out) {
  uint8_t t = rb-&gt;tail;
  if (t == rb-&gt;head) return false;
  *out = rb-&gt;buf[t];
  COMPILER_BARRIER();
  rb-&gt;tail = (uint8_t)((t + 1u) &amp; RB_MASK);
  return true;
}

// Nest-safe atomic readers using SREG save/restore (identical to Demo 02 &amp; 03!)
static uint32_t read_ticks_atomic(void) {
  uint8_t sreg = SREG;
  cli();
  uint32_t snap = g_ticks_10ms;
  SREG = sreg;
  return snap;
}

static uint16_t read_dropped_atomic(void) {
  uint8_t sreg = SREG;
  cli();
  uint16_t snap = g_rb.dropped;
  SREG = sreg;
  return snap;
}

// ISR 1: Hardware Timer1 CTC exact 10.00 ms tick (re-arms INT0 after 50 ms lockout)
ISR(TIMER1_COMPA_vect) {
  g_ticks_10ms++;
  if (g_int0_lockout_ticks &gt; 0u) {
    g_int0_lockout_ticks--;
    if (g_int0_lockout_ticks == 0u) {
      EIFR  = (1u &lt;&lt; INTF0);   // clear bounce flag accumulated during lockout
      EIMSK |= (1u &lt;&lt; INT0);   // re-enable INT0 cleanly
    }
  }
}

// ISR 2: Storm-proof button falling edge (zero Serial, zero delay, self-masking!)
void onButtonFall() {
  EIMSK &amp;= (uint8_t)~(1u &lt;&lt; INT0); // mask INT0 immediately against bounce &amp; storms
  g_int0_lockout_ticks = 5u;       // 5 * 10 ms = 50 ms hardware lockout
  g_next_id++;
  IrqEvent ev = { g_ticks_10ms * 10u, g_next_id };
  rb_push_from_isr(&amp;g_rb, ev);
}

static void timer1_10ms_init(void) {
  uint8_t sreg = SREG;
  cli();
  TCCR1A = 0u;
  TCCR1B = 0u;
  TCNT1  = 0u;
  OCR1A  = 2499u;                  // 16 MHz / 64 = 250 kHz -&gt; 2500 ticks = 10.00 ms
  TIFR1  = (1u &lt;&lt; OCF1A);
  TIMSK1 = (1u &lt;&lt; OCIE1A);
  TCCR1B = (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11) | (1u &lt;&lt; CS10); // CTC Mode 4, N = 64
  SREG = sreg;
}

void setup() {
  Serial.begin(115200);
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(8, OUTPUT);
  g_rb.head = 0u; g_rb.tail = 0u; g_rb.dropped = 0u;

  timer1_10ms_init();
  attachInterrupt(digitalPinToInterrupt(2), onButtonFall, FALLING);
  Serial.println(F("Ready: press button on D2 (INT0) — storm-proof SPSC queue active!"));
}

void loop() {
  static uint32_t last_hb_tick = 0u;
  static bool led_event = false;
  static bool led_hb = false;

  // 1) Drain every queued button event outside ISR (safe to call Serial here!)
  IrqEvent ev;
  while (rb_pop_in_loop(&amp;g_rb, &amp;ev)) {
    led_event = !led_event;
    digitalWrite(13, led_event ? HIGH : LOW);
    Serial.print(F("Event #")); Serial.print(ev.event_id);
    Serial.print(F(" | t="));   Serial.print(ev.timestamp_ms);
    Serial.print(F(" ms | dropped=")); Serial.println(read_dropped_atomic());
  }

  // 2) 500 ms heartbeat using atomic 32-bit tick snapshot (no delay!)
  uint32_t now_ticks = read_ticks_atomic();
  if ((uint32_t)(now_ticks - last_hb_tick) &gt;= 50u) {
    last_hb_tick = now_ticks;
    led_hb = !led_hb;
    digitalWrite(8, led_hb ? HIGH : LOW);
  }
}</code></pre>
<p><strong>What you will see:</strong> As soon as the simulation starts, the yellow LED on <code>D8</code> blinks steadily every <code>500 ms</code> using your atomic <code>Timer1</code> 10 ms counter. Each time you click the pushbutton on <code>D2</code> (even though Wokwi’s <code>wokwi-pushbutton</code> simulates realistic mechanical contact bounce by default when the <code>bounce</code> attribute is omitted; you can set <code>"bounce": "0"</code> in <code>diagram.json</code> if you ever want to disable bouncing for comparison!), the green LED on <code>D13</code> toggles cleanly <strong>once per press</strong> and the Serial Monitor prints a single crisp timestamped event (<code>Event #1 | t=... ms | dropped=0</code>). Now run a fun proof test: temporarily insert <code>delay(3000);</code> at the bottom of <code>loop()</code> and click the button <strong>5 times quickly</strong> while <code>loop()</code> is frozen — when <code>loop()</code> wakes up, all 5 events pour out in exact FIFO order with their original millisecond timestamps preserved by the SPSC ring buffer! (If you click more than 15 times during the 3-second stall, you will see <code>dropped</code> increment cleanly without crashing.)</p>

<h4>B. Falstad (hardware RC debounce filter on an interrupt pin — no login required)</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (no account needed) to visualize hardware interrupt-pin filtering: wire a <code>5 V</code> source through a <code>10 k&Omega;</code> pull-up resistor to a node, connect a switch to <code>GND</code>, and add a <code>100 nF</code> capacitor from the node to <code>GND</code> (time constant <code>&tau; = R &times; C = 1 ms</code>, from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>). Rapidly click the switch and view the node voltage in the scope — sharp microsecond bounce spikes smooth out into a clean single curve!</p>

<h3>How companies do it in production</h3>
<ul>
<li><strong>Measure worst-case ISR execution time (WCET) with a GPIO toggle &amp; oscilloscope/logic analyzer.</strong> Teams set a spare debug pin HIGH at the first line of an ISR and LOW at the last line, then measure the pulse width on a logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>) under peak load to guarantee <code>U_ISR</code> stays well under budget (typically single-digit percent for routine ticks).</li>
<li><strong>Strict ISR / Task split (Deferred Interrupt Processing).</strong> In production firmware (both bare-metal and FreeRTOS), ISRs almost never parse protocols, format strings, or call drivers that block. An ISR copies hardware registers into a ring buffer or calls <code>xQueueSendFromISR()</code> / <code>vTaskNotifyGiveFromISR()</code>, waking a dedicated handler task to do the heavy lifting.</li>
<li><strong>Static analysis &amp; code-review checklists (MISRA C / compiler warnings).</strong> Pull requests touching any <code>ISR(...)</code> undergo mandatory review checking four items: (1) every shared variable is <code>volatile</code>, (2) every multi-byte or RMW shared access sits in a nest-safe critical section (<code>ATOMIC_RESTORESTATE</code> / <code>PRIMASK</code> / spinlock), (3) zero blocking calls or dynamic allocations inside ISRs, and (4) external pins are protected against floating states and interrupt storms.</li>
<li><strong>Hardware-first noise immunity.</strong> Industrial boards never expose a raw MCU interrupt pin directly to external connectors: they put RC filters, Schmitt triggers, optocouplers, and ESD protection diodes in front of the silicon so bad wiring cannot crash firmware.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“I declared <code>volatile uint32_t counter;</code> shared between an ISR and <code>main()</code> on an 8-bit MCU. Is reading <code>counter</code> in <code>main()</code> completely safe now? Why or why not?”</strong><br><em>Suggested answer:</em> No! <code>volatile</code> only stops the compiler from caching <code>counter</code> in a CPU register — it guarantees <em>visibility</em>, not <em>atomicity</em>. On an 8-bit MCU (like ATmega328P), reading a 32-bit integer takes four separate byte loads (<code>LDS</code>). If the ISR fires halfway through while <code>counter</code> rolls from <code>0x0000FFFF</code> to <code>0x00010000</code>, <code>main()</code> reads a corrupted torn value (<code>0x0001FFFF</code>). You must copy <code>counter</code> into a local snapshot inside a brief critical section that saves and restores <code>SREG</code> (or <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>).</li>
<li><strong>“Why is calling <code>Serial.print()</code> inside an Arduino ISR dangerous even though it sometimes appears to work during testing?”</strong><br><em>Suggested answer:</em> Arduino’s <code>Serial</code> copies bytes into a 64-byte TX ring buffer drained by the UART transmit interrupt. Inside an ISR, global interrupts are disabled (<code>I = 0</code> on AVR). The first few short prints appear fast while free space remains in the 64-byte buffer, but once the buffer fills up, Arduino AVR’s <code>HardwareSerial::write()</code> detects <code>I == 0</code> in <code>SREG</code> and manually polls <code>UDRE0</code> (calling <code>_tx_udr_empty_irq()</code>) byte by byte. That avoids an infinite lockup, yet blocks the ISR for ~1 ms per byte at 9600 baud (tens of milliseconds with <code>I = 0</code>), delaying all other interrupts, making <code>millis()</code> drift, and risking UART RX buffer overruns — and on a custom interrupt-driven UART driver without that manual polling fallback, it causes a permanent deadlock.</li>
<li><strong>“What bug hides inside a reusable helper function that wraps a critical section with <code>noInterrupts()</code> and <code>interrupts()</code>, and how do you fix it?”</strong><br><em>Suggested answer:</em> If another function already disabled interrupts for its own outer critical section and calls that helper, the helper’s unconditional <code>interrupts()</code> turns global interrupts back ON prematurely, leaving the rest of the outer critical section unprotected. The fix is to save the previous interrupt state before disabling and restore that saved state on exit: <code>uint8_t sreg = SREG; cli(); ... SREG = sreg;</code> (or <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code> on AVR, saving <code>PRIMASK</code> on Cortex-M).</li>
</ol>

<h3>Related knowledge</h3>
<ul>
<li><strong>Built on earlier lessons:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Capacitors &amp; RC filtering</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Logic levels &amp; pull-ups</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 Startup &amp; interrupt vector table</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1 Embedded C &amp; volatile</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Stack, heap &amp; 2 KB RAM</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Testing firmware on your laptop</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Hardware timers &amp; PWM</a>.</li>
<li><strong>Prepares you for next lessons:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog timers &amp; hang recovery</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Sleep modes &amp; waking by interrupt</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">10.1 UART buffers &amp; frames</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4 Logic analyzers</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4 FreeRTOS queues &amp; spinlocks</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 NVIC</a> &middot; <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> (concurrency &amp; locks).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Measure baud-rate impact on Serial-in-ISR blocking:</strong> open <code>chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr.c</code>, change the baud rate denominator from <code>9600.0</code> to <code>115200.0</code> inside <code>mo_phong_chan_serial_tx()</code>, and change <code>ISR_PERIOD_MS</code> from <code>5.0</code> to <code>1.0</code> (1 kHz burst). Recompile and run: how many bytes drain per millisecond at 115200 baud, and on which call does the 64-byte buffer still saturate and start blocking?</li>
<li><strong>Trigger a downward torn read (<code>0x00000000</code>):</strong> open <code>chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read.c</code> and inspect <code>main_doc_32bit()</code>. Imagine a compiler loads the high bytes <em>first</em> (<code>i = 3</code> down to <code>0</code>) while <code>0x0000FFFF &rarr; 0x00010000</code> happens after 2 bytes. In a copy of that function, make <strong>two</strong> changes: reverse the loop (<code>for (int i = 3; i &gt;= 0; i--)</code>) <em>and</em> change the injection test to <code>if (4 - i == isr_chen_sau_byte)</code> — so the ISR still fires after the 2 bytes already read (<code>b3</code>, <code>b2</code>). Recompile and watch <code>0x0000FFFF</code> collapse all the way down to <code>0x00000000</code> (<code>0</code>)! (If you reverse the loop but keep <code>i + 1 == isr_chen_sau_byte</code>, the ISR fires when <code>i == 1</code>, i.e. after <strong>3</strong> bytes: you read <code>b3=00, b2=00, b1=FF</code> (old) and <code>b0=00</code> (new) and get <code>0x0000FF00</code> (<code>65280</code>) instead — still a torn read, just a different one. Also expect the <code>+... xung</code> figure on that line to wrap to a huge number such as <code>+4294901761</code>, because the program subtracts with unsigned 32-bit arithmetic and the torn value is now <em>below</em> 65535.)</li>
<li><strong>Double the SPSC ring buffer capacity safely:</strong> in <code>chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree.c</code>, change <code>#define RB_SIZE 16u</code> to <code>32u</code> (keeping a power of 2 so <code>RB_MASK</code> automatically becomes <code>31u</code>). Recompile and run: verify how many events Dot 1 accepts and confirm <code>dropped</code> drops to <code>0</code>.</li>
<li><strong>Prove the SPSC queue survives a 3-second <code>loop()</code> stall on Wokwi:</strong> run the Wokwi sketch in section <code>🔌</code>, verify normal presses give 1 event per click, then add <code>delay(3000);</code> at the end of <code>loop()</code> and click the button 5 times rapidly during the stall. Watch all 5 events print cleanly in FIFO order once <code>loop()</code> resumes!</li>
</ol>
<p><strong>Done when:</strong> your modified <code>01</code> shows <code>11</code> bytes drained per <code>1.0 ms</code> at 115200 baud and starts blocking (<code>~1.0 ms</code>) on call <code>#5</code> (because <code>24 &gt; 11</code>); your reversed-loop check in <code>02</code> (loop <code>i = 3…0</code> plus <code>4 - i == isr_chen_sau_byte</code>) prints <code>0x00000000 (0)</code> without <code>cli()</code> and <code>65535</code> with <code>cli()</code>; your <code>RB_SIZE = 32u</code> run of <code>04</code> prints <code>Nhan vao: 18 | Tran bi bo (dropped): 0</code>; and Wokwi queues all 5 stalled clicks without losing a single press.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ISR (Interrupt Service Routine)</span><span class="v">A short hardware-triggered function jumped to via the Interrupt Vector Table that saves context, captures an event, and returns via <code>RETI</code>.</span></div>
<div class="kv"><span class="k">IVT (Interrupt Vector Table)</span><span class="v">Fixed table of jump addresses at the start of Flash mapping each hardware interrupt source (<code>INT0</code>, <code>TIMER1_COMPA</code>, etc.) to its ISR.</span></div>
<div class="kv"><span class="k"><code>volatile</code></span><span class="v">C qualifier forcing every read/write to hit RAM directly (visibility); mandatory for ISR-shared variables, yet does <em>not</em> make accesses atomic.</span></div>
<div class="kv"><span class="k">Torn Read / Torn Write</span><span class="v">Data corruption when an ISR preempts a multi-byte access on a narrower bus (e.g., 32-bit read on an 8-bit AVR), mixing old and new bytes.</span></div>
<div class="kv"><span class="k">Read-Modify-Write (RMW) Race</span><span class="v">Lost update when <code>loop()</code> loads a variable (even 1 byte), gets preempted by an ISR modifying it, then stores back the stale result.</span></div>
<div class="kv"><span class="k">Critical Section (<code>SREG</code> / <code>ATOMIC_BLOCK</code>)</span><span class="v">A tiny code block executed with interrupts temporarily disabled and previous <code>SREG</code> restored on exit so shared accesses stay atomic and nest-safe.</span></div>
<div class="kv"><span class="k">SPSC Ring Buffer</span><span class="v">Circular FIFO queue with one producer (ISR updating <code>head</code>) and one consumer (<code>loop()</code> updating <code>tail</code>), queuing bursts cleanly without losing events.</span></div>
<div class="kv"><span class="k">Interrupt Storm / Livelock</span><span class="v">High-frequency pin noise or bouncing triggering ISRs so rapidly that CPU load reaches 100% and main <code>loop()</code> freezes completely.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When an interrupt fires on ATmega328P, silicon finishes the current instruction, pushes <code>PC</code> onto the stack, clears global interrupt bit <code>I = 0</code> in <code>SREG</code>, and jumps through the IVT; the compiler’s <code>ISR()</code> prologue saves <code>SREG</code> and registers, then <code>RETI</code> restores <code>PC</code> and sets <code>I = 1</code>.</li>
<li>Keep every ISR razor-short (capture data, set a counter/flag, or push to a ring buffer) — never call <code>delay()</code> (hangs forever), <code>Serial.print()</code> (blocks tens of ms when the 64-byte TX buffer fills, delaying all other interrupts, drifting <code>millis()</code>, and risking UART RX loss — or deadlocking custom non-polling drivers), or <code>malloc()</code>/<code>String</code> (corrupts heap) inside an ISR.</li>
<li><code>volatile</code> is mandatory for compiler visibility on every ISR-shared variable, yet it <strong>never</strong> makes multi-byte reads or Read-Modify-Write operations (<code>pending--</code>, <code>PORTB |= ...</code>) atomic.</li>
<li>Guard multi-byte snapshots, RMW updates, and Timer1 16-bit register accesses with microscopic critical sections that <strong>save and restore <code>SREG</code></strong> (<code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>), never blind <code>noInterrupts()/interrupts()</code> inside helpers.</li>
<li>Use a power-of-2 <strong>SPSC Ring Buffer</strong> to hand off event bursts cleanly from ISR to <code>loop()</code>, and defend external interrupt pins with pull-ups, electrical isolation/filtering, and self-masking <code>EIMSK</code> + Timer re-arm against bounce and interrupt storms.</li>
<li>The exact same discipline scales directly to 32-bit professional chips: STM32 adds NVIC priorities and <code>PRIMASK</code>/<code>BASEPRI</code>, while dual-core ESP32 requires <code>IRAM_ATTR</code>, <code>portMUX</code> spinlocks, and FreeRTOS <code>FromISR</code> queues.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chapters 7, 11, 12, and 15.3: official Interrupt Vector Table, SREG bit I, INT0/INT1 &amp; PCINT registers (EICRA/EIMSK/EIFR/PCICR), and 16-bit Timer1 TEMP latch warning.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Official Arduino UNO Rev3 Hardware Documentation</span><span class="lc-sub">Pinout confirming external interrupt pins D2 (INT0) and D3 (INT1) plus full port mapping (PB/PC/PD) for Pin Change Interrupts.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">What Really Happened on Mars? — Mars Pathfinder (1997)</span><span class="lc-sub">Mike Jones’s classic primary-source breakdown of priority inversion, shared-resource blocking, and watchdog resets on NASA’s Pathfinder lander.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Reference for dual-core interrupt rules: IRAM_ATTR placement, portMUX spinlock critical sections, and FreeRTOS FromISR APIs.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login needed)</span><span class="lc-sub">Run this lesson’s Timer1 10 ms + self-masking INT0 + SPSC ring buffer firmware directly in your browser and test button bursts live.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Ngắt làm cho đúng</span>
<h2>Ngắt là cuộc gọi khẩn từ phần cứng giữa câu — giữ ISR cực ngắn, hiểu đúng <code>volatile</code> và khoá dữ liệu chung bằng vùng găng</h2>
<p class="lead">Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a> bạn đã thấy timer phần cứng tự đếm độc lập trong silic và kết lại bằng một lời cảnh báo: nếu một ngắt nhảy vào đúng lúc chương trình chính đang cập nhật thanh ghi 16 bit hay đọc bộ đếm nhiều byte, dữ liệu sẽ bị hỏng một cách âm thầm. Bài này mở trọn bộ cẩm nang kỹ thuật cho <strong>ngắt (interrupt)</strong>. Bạn sẽ nhìn tận mắt phần cứng CPU làm gì từng bước khi chân tín hiệu hay timer kích ngắt, tự tay kiểm chứng qua 5 chương trình C và Node.js chạy thật vì sao <code>Serial.print()</code> trong ISR chặn CPU hàng chục mili-giây (làm trôi <code>millis()</code>, trễ mọi ngắt khác và rớt byte RX — hoặc treo hẳn với driver tự viết), vì sao riêng <code>volatile</code> <em>không</em> chặn được lỗi đọc xé đôi hay lỗi đua dữ liệu Read-Modify-Write, cách tạo vùng găng an toàn lồng nhau bằng lưu/khôi phục thanh ghi <code>SREG</code>, và dựng một bộ đệm vòng SPSC không khoá kèm cơ chế chống bão ngắt chạy ngay trên Wokwi.</p>

<h3>0. Vì sao cần ngắt — và vì sao viết ISR cẩu thả sinh ra những lỗi khó săn nhất nghề nhúng</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">Đã học ở IOT102 8.2</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">IOT102 8.3</a>: bạn đã từng nối nút bấm vào chân D2 (<code>INT0</code>) gọi <code>attachInterrupt()</code>, dùng thư viện <code>TimerOne</code> để tạo nhịp định kỳ, và thuộc lòng 4 quy tắc ngắn ("giữ ISR ngắn, không <code>delay()</code>, không <code>Serial</code>, khai báo <code>volatile</code>"). Ở bài lab nhập môn, 4 quy tắc đó nghe giống luật thầy cô đặt ra cho vui. Nhưng vừa bước sang làm bộ đếm vòng quay động cơ (encoder), khoá bàn phím hay thiết bị IoT thật, chỉ cần phạm một quy tắc là bạn dính ngay <em>Heisenbug</em> (lỗi nhạy thời gian — đặt tên chơi chữ theo nguyên lý bất định Heisenberg: hễ bạn thêm dòng in gỡ lỗi làm chậm nhịp chạy đi vài mili-giây thì lỗi tạm biến mất, gỡ dòng in ra nó lại nổ ngẫu nhiên sau vài giờ!).</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy tưởng tượng một đầu bếp trưởng đang thái rau trong bếp (vòng <code>loop()</code> của bạn). Nếu cứ 2 giây ông ấy lại đặt dao xuống, chạy ra cửa trước ngó xem shipper có tới chưa rồi quay vào thái tiếp, nửa ngày bị đốt vô ích cho việc đi lại — đó là <em>thăm dò (polling)</em> — mà lỡ shipper ghé 1 giây đúng lúc đầu bếp đang đảo chảo là mất luôn đơn hàng. Gắn một chiếc <strong>chuông cửa</strong> chính là <strong>ngắt phần cứng (hardware interrupt)</strong>: đầu bếp cứ yên tâm nấu nướng; hễ chuông reo, ông đặt dao gọn gàng, chạy ra nhận đúng tờ phiếu giao hàng trong 2 giây (một <strong>ISR — Interrupt Service Routine</strong>, hàm phục vụ ngắt cực ngắn), ghim tờ phiếu lên thanh kẹp đơn (bộ đệm dùng chung), rồi quay vào cầm dao thái tiếp đúng chỗ đang dở. Còn nếu đầu bếp đứng ngay ngoài cửa, vừa giữ chốt cửa vừa nổi bếp nấu luôn món mới thì sao? Mọi tiếng chuông khác và đồng hồ hẹn giờ lò nướng đều bị bỏ mặc — cả căn bếp tắc cứng!</p>
<p>Bạn sẽ đụng thẳng cơ chế ngắt trong hàng loạt tình huống hằng ngày và đi làm:</p>
<ul>
<li><strong>Đồ án IOT102 ở trường &amp; xe robot đọc encoder bánh xe.</strong> Xe robot đọc biến đếm 32 bit trong <code>loop()</code> để tính tốc độ bánh xe. Mọi thứ êm ru suốt 10 phút, bỗng trong đúng 1 mili-giây tốc độ vọt thêm <code>+65.536</code> xung khiến xe giật mạnh lao vào tường — đó là lỗi <strong>đọc xé đôi (torn read)</strong> kinh điển trên CPU 8 bit.</li>
<li><strong>So sánh với backend Node.js của bạn.</strong> Trên server <a href="/courses/nodejs">Node.js</a> (như web cuongthai.com), JavaScript chạy trên một vòng sự kiện (event loop) đơn luồng: hàm callback tiếp theo chỉ bắt đầu chạy <em>sau khi</em> hàm đồng bộ hiện tại đã kết thúc trọn vẹn, nên hai callback không bao giờ cắt ngang nhau giữa dòng lệnh. Trên vi điều khiển, ngắt phần cứng là <strong>chiếm quyền thật sự trong silic (true hardware preemption)</strong> — CPU có thể đóng băng <code>loop()</code> đúng lúc nó vừa đọc xong byte thứ 2 của một biến 4 byte, nhảy đi chạy hết ISR, rồi quay lại đọc tiếp byte thứ 3!</li>
<li><strong>Thiết bị trong nhà &amp; cảm biến chạy pin.</strong> Cảm biến mở cửa, điều khiển TV hay đầu báo khói hầu như suốt ngày nằm ngủ ở mức vài micro-ampe (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>), chỉ tỉnh dậy trong vài micro-giây khi có một ngắt ngoài đánh thức lõi silic.</li>
<li><strong>Đi làm OJT &amp; firmware thương mại.</strong> Trình điều khiển nhận UART, truyền SPI/I2C, khung CAN bus ô tô, cảm biến Hall động cơ và bộ lập lịch hệ điều hành thời gian thực (RTOS) đều sống nhờ ISR trao dữ liệu gọn gàng cho chương trình chính mà không rớt sự kiện hay hỏng bộ nhớ.</li>
</ul>

<h3>1. Bên trong con chip: chuyện gì thật sự xảy ra trong silic khi có ngắt?</h3>
<p>Trước khi viết một dòng mã ngắt nào, hãy nhìn thẳng vào trình tự phần cứng bên trong ATmega328P (datasheet Microchip Atmel-7810 bản 7810D, Chương 7, 11 và 12) để ngắt không còn là "phép màu". Nhớ lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a>: ngay đầu bộ nhớ Flash là <strong>Bảng vector ngắt (IVT — Interrupt Vector Table)</strong> — một bảng tra cố định gồm các lệnh nhảy, mỗi nguồn ngắt phần cứng chiếm một ô riêng (Reset, <code>INT0</code>, <code>INT1</code>, <code>PCINT0..2</code>, <code>TIMER1_COMPA</code>, <code>TIMER0_OVF</code>, <code>USART_RX</code>…).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Kích hoạt</span><span class="lz-t">Chốt cờ phần cứng</span><span class="lz-d">Một cạnh xuống trên chân <code>PD2</code> dựng bit cờ <code>INTF0 = 1</code> trong thanh ghi <code>EIFR</code> (hoặc Timer1 khớp <code>OCR1A</code> dựng <code>OCF1A = 1</code> trong <code>TIFR1</code>). Dù ngắt đang tạm tắt, chốt cờ này vẫn nhớ sự kiện vừa tới!</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Hết lệnh</span><span class="lz-t">Chạy nốt lệnh máy đang dở</span><span class="lz-d">CPU không bao giờ bẻ đôi một lệnh máy duy nhất. Nó chạy hết lệnh hiện tại (1–4 chu kỳ xung), rồi kiểm tra xem bit Cho phép ngắt toàn cục (<code>I</code> — Global Interrupt Enable, bit 7 của thanh ghi trạng thái <code>SREG</code>) có bằng <code>1</code> và bit mặt nạ nguồn ngắt có đang bật không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Đẩy &amp; Khoá</span><span class="lz-t">Lưu PC &amp; hạ <code>I = 0</code></span><span class="lz-d">Phần cứng tự đẩy bộ đếm chương trình <code>PC</code> (2 byte địa chỉ quay về) xuống ngăn xếp (stack) trong SRAM, tự xoá cờ ngắt, và tự đặt <code>I = 0</code> trong <code>SREG</code> để mặc định không có ngắt thứ hai nào chen ngang giữa chừng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Nhảy IVT</span><span class="lz-t">Rẽ qua bảng vector</span><span class="lz-d">CPU nạp địa chỉ ô tương ứng trong IVT (như <code>INT0_vect</code> hay <code>TIMER1_COMPA_vect</code>) và nhảy thẳng vào đầu hàm ISR của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Dạo đầu &amp; Thân</span><span class="lz-t">Cất thanh ghi, chạy mã ngắn</span><span class="lz-d">Chú ý quan trọng: phần cứng AVR <em>không</em> tự cất <code>SREG</code>! Đoạn <strong>dạo đầu (prologue</strong> — các lệnh máy ẩn trình biên dịch tự chèn trước dòng C đầu tiên của ISR) sẽ đẩy <code>SREG</code> và mọi thanh ghi làm việc mà ISR đụng tới xuống stack, chạy thân ISR cực ngắn của bạn, rồi đoạn <strong>kết hàm (epilogue</strong> — các lệnh ẩn ở cuối hàm) lấy (pop) tất cả ra lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6 · RETI</span><span class="lz-t">Quay về &amp; bật lại <code>I = 1</code></span><span class="lz-d">Lệnh đặc biệt <code>RETI</code> (Return from Interrupt) rút địa chỉ <code>PC</code> cũ khỏi stack đồng thời bật lại bit <code>I = 1</code> trong <code>SREG</code> một cách nguyên tử, đưa <code>loop()</code> chạy tiếp đúng lệnh kế tiếp.</span></div>
</div>
<p>Hãy nhìn kỹ <strong>Bước 3</strong> và <strong>Bước 5</strong> — hai hệ quả thực chiến cực lớn sinh ra trực tiếp từ cấu trúc silic này:</p>
<ol>
<li><strong>Chi phí ngăn xếp (stack):</strong> mọi thanh ghi làm việc nào mà ISR chạm tới đều phải được đẩy xuống stack trong SRAM ở phần prologue và rút ra ở phần epilogue. Nếu trong ISR bạn gọi hàm bên ngoài (như <code>Serial.print</code> hay phép chia số thực), trình biên dịch không biết hàm đó sẽ sửa thanh ghi nào nên buộc phải cất gần như <em>toàn bộ</em> các <strong>thanh ghi tạm phía gọi hàm (caller-saved registers</strong> — nhóm thanh ghi nháp như <code>R18..R27, R30..R31</code> mà quy ước gọi hàm AVR cho phép hàm con thoải mái ghi đè, tốn ~18+ byte stack cùng hàng chục chu kỳ xung!), vừa ngốn bộ nhớ 2 KB SRAM ít ỏi (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">bài 6.3</a>) vừa làm tăng độ trễ ngắt.</li>
<li><strong>Mặc định không lồng ngắt trên AVR (và vì sao hiếm khi nên bật):</strong> vì Bước 3 tự hạ <code>I = 0</code>, trong suốt thời gian ISR của bạn đang chạy, <strong>mọi ngắt khác đều phải đứng xếp hàng chờ</strong> — kể cả Timer0 nuôi <code>millis()</code>, ngắt nhận/gửi UART và các cảm biến vòng quay khác. Về mặt kỹ thuật, trên AVR bạn <em>có thể</em> bật lại ngắt lồng nhau (nested interrupts) bằng cách gọi <code>sei()</code> ngay đầu ISR (hoặc khai báo <code>ISR(vec, ISR_NOBLOCK)</code>) để ngắt khác được chen ngang. Nhưng thực tế kỹ sư hầu như tránh lồng ngắt trên AVR: mỗi tầng lồng đẩy thêm nguyên một khung thanh ghi xuống stack 2 KB cực nhỏ (dễ <strong>tràn stack</strong> âm thầm), nếu chính nguồn ngắt đó bắn lại trước khi ISR chạy xong sẽ gây <strong>đệ quy tự chen ngang</strong> làm sập stack, và khác với bộ NVIC trên ARM Cortex-M, AVR không có mức ưu tiên phần cứng để chặn ngắt ít quan trọng chen ngang ngắt sống còn. Cách đúng là giữ ISR cực ngắn thay vì lồng ngắt!</li>
</ol>

<h4>1.1 Vượt qua <code>attachInterrupt()</code>: <code>INT0/INT1</code> so với Ngắt đổi trạng thái chân (<code>PCINT</code>) và Ngắt Timer</h4>
<p>Ở IOT102 bạn biết Arduino UNO chỉ cho gọi <code>attachInterrupt()</code> trên đúng 2 chân <strong>D2 (<code>INT0</code>)</strong> và <strong>D3 (<code>INT1</code>)</strong>. Điều đó khiến người mới thắc mắc: <em>vậy nếu xe robot của mình có 4 encoder hoặc bàn phím 4 nút thì sao?</em> Mở datasheet ATmega328P (Chương 12) bạn sẽ thấy một tính năng cực mạnh mà hàm cơ bản của Arduino ẩn đi: <strong>Ngắt đổi trạng thái chân (<code>PCINT</code> — Pin Change Interrupt)</strong> hoạt động trên <em>cả 23 chân I/O</em> của con chip!</p>
<table>
<thead><tr><th>Loại ngắt trên ATmega328P</th><th>Chân UNO hỗ trợ</th><th>Phát hiện cạnh</th><th>Thanh ghi điều khiển chính</th><th>Ứng dụng kỹ thuật phù hợp</th></tr></thead>
<tbody>
<tr><td><strong>Ngắt ngoài (<code>INT0</code>, <code>INT1</code>)</strong></td><td>Chỉ <strong>D2 (<code>PD2</code>)</strong> và <strong>D3 (<code>PD3</code>)</strong></td><td>Chọn riêng từng chân: <code>LOW</code>, <code>CHANGE</code>, <code>FALLING</code>, <code>RISING</code></td><td><code>EICRA</code> (chế độ), <code>EIMSK</code> (bật/tắt), <code>EIFR</code> (cờ)</td><td>Tín hiệu xung nhanh chuyên biệt (kênh encoder, dò điểm 0, chân đánh thức ngủ sâu)</td></tr>
<tr><td><strong>Ngắt đổi chân (<code>PCINT0..2</code>)</strong></td><td><strong>Mọi chân số và analog</strong> (gom theo cổng Port B, C, D)</td><td>Chỉ báo <code>CHANGE</code> (lên hoặc xuống) — firmware đọc thanh ghi <code>PINx</code> để biết chân nào đổi chiều nào</td><td><code>PCICR</code> (bật cổng), <code>PCMSK0..2</code> (mặt nạ chân), <code>PCIFR</code> (cờ)</td><td>Nhiều nút bấm, 2–4 encoder, chân RX của SoftwareSerial, đánh thức từ bất kỳ chân nào</td></tr>
<tr><td><strong>Ngắt Timer (Compare / Overflow)</strong></td><td>Ngoại vi nội trong silic (không cần chân ngoài)</td><td>Khớp nhịp đếm chính xác (<code>TCNT == OCR</code>) hoặc tràn</td><td><code>TIMSK0/1/2</code> (<code>OCIE</code>/<code>TOIE</code>), <code>TIFR0/1/2</code> (<code>OCF</code>/<code>TOV</code>)</td><td>Lấy mẫu đều nhịp, vòng điều khiển PID, quét chống dội nút định kỳ, bộ định giờ mềm</td></tr>
</tbody>
</table>
<p><strong>Giải thích cú pháp C — <code>ISR(TIMER1_COMPA_vect)</code> thực chất là gì?</strong> Trong C trần cho AVR (<code>&lt;avr/interrupt.h&gt;</code>), <code>ISR(...)</code> là một macro tiền xử lý mở rộng thành một hàm C gắn trực tiếp vào đúng tên vector trong IVT kèm thuộc tính trình biên dịch <code>__attribute__((signal))</code>. Thuộc tính này ra lệnh hai việc sống còn: (1) sinh mã cất và khôi phục <code>SREG</code> cùng mọi thanh ghi bị sửa trên stack, và (2) kết thúc hàm bằng lệnh <code>RETI</code> thay vì lệnh <code>RET</code> thường để bật lại bit <code>I</code>. (Nếu lỡ gõ sai chính tả tên vector kiểu <code>ISR(TIMER1_COMP_vect)</code>, avr-gcc sẽ cảnh báo và chip âm thầm nhảy vào hàm mặc định <code>__bad_interrupt</code> làm reset cả vi điều khiển!)</p>
<p>Dưới đây là đoạn mã C trần cho AVR cấu hình đồng thời Timer1 CTC <code>10 ms</code> (nối thẳng từ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>) và ngắt ngoài <code>INT0</code> cạnh xuống — hãy chú ý mẹo thanh ghi cờ kinh điển ở dòng 9:</p>
<pre><code class="language-c">// Ma AVR C tran minh hoa (ATmega328P 16 MHz): Timer1 CTC 10 ms + INT0 canh xuong
#include &lt;avr/io.h&gt;
#include &lt;avr/interrupt.h&gt;

static void hardware_irq_init(void) {
  // 1) Timer1 CTC Mode 4 (TOP = OCR1A), N = 64 (4 us/tick) -&gt; 2500 tick = 10.00 ms
  TCCR1A = 0u;
  TCCR1B = 0u;
  TCNT1  = 0u;
  OCR1A  = 2499u;                          // 2500 * 4 us = 10.000 us = 10.00 ms
  TIFR1  = (1u &lt;&lt; OCF1A);                  // Meo AVR: ghi bit 1 (dung =, KHONG dung |=) de xoa co cu!
  TIMSK1 = (1u &lt;&lt; OCIE1A);                 // bat ngat so sanh Timer1 Compare Match A
  TCCR1B = (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11) | (1u &lt;&lt; CS10); // che do CTC + N = 64

  // 2) Ngat ngoai INT0 tren PD2 (UNO D2), canh xuong (ISC01:0 = 10)
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD2);          // D2 la ngo vao (INPUT)
  PORTD |= (1u &lt;&lt; PD2);                    // bat dien tro keo len noi (~20-50 kOhm)
  EICRA  = (uint8_t)((EICRA &amp; ~((1u &lt;&lt; ISC01) | (1u &lt;&lt; ISC00))) | (1u &lt;&lt; ISC01));
  EIFR   = (1u &lt;&lt; INTF0);                  // xoa sach co INT0 ton dong TRUOC khi mo ngat
  EIMSK |= (1u &lt;&lt; INT0);                   // mo mat na cho phep INT0
}</code></pre>
<p><em>(Đoạn này chạy trên AVR/PlatformIO hoặc board thật — xem mục <code>🔌</code> bên dưới cho bản Arduino UNO chạy ngay trên Wokwi.)</em> Vì sao phải viết <code>EIFR = (1u &lt;&lt; INTF0);</code> bằng dấu <code>=</code> mà KHÔNG dùng <code>|=</code>? Trong phần cứng AVR, các bit cờ ngắt theo quy ước <strong>ghi 1 để xoá (write-1-to-clear)</strong>. Nếu bạn viết <code>EIFR |= (1u &lt;&lt; INTF0)</code> đúng lúc <code>INTF1</code> cũng đang bằng <code>1</code>, thao tác đọc-sửa-ghi sẽ ghi trả số <code>1</code> vào cả <code>INTF1</code> và vô tình xoá mất sự kiện <code>INT1</code> đang chờ! Viết thẳng <code>EIFR = (1u &lt;&lt; INTF0)</code> chỉ xoá đúng <code>INTF0</code> còn <code>INTF1</code> (ghi 0) vẫn được giữ nguyên.</p>
<p><strong>Cách viết Ngắt đổi chân (<code>PCINT</code>) trong thực tế (câu hay vào phỏng vấn):</strong> thay vì tốn 23 ô riêng trong bảng IVT, ATmega328P gom cả 23 chân I/O thành <strong>3 vector dùng chung theo cổng</strong> — <code>PCINT0_vect</code> (Port B: D8–D13), <code>PCINT1_vect</code> (Port C: A0–A5) và <code>PCINT2_vect</code> (Port D: D0–D7). Vì phần cứng chỉ báo "có một chân đang mở mặt nạ trên Port D vừa đổi trạng thái", trong ISR bạn phải lấy thanh ghi <code>PIND</code> hiện tại so XOR với bản chụp cũ (<code>changed = cur ^ last</code>) để biết chính xác <em>chân nào</em> vừa đổi và đổi theo cạnh lên hay cạnh xuống:</p>
<pre><code class="language-c">// Ngat doi chan (PCINT) tren UNO D4 (PD4 = PCINT20, Port D -&gt; PCINT2_vect)
static volatile uint8_t g_last_pind = 0xFFu;
static volatile uint8_t g_d4_pressed = 0u;

static void pcint_d4_init(void) {
  DDRD  &amp;= (uint8_t)~(1u &lt;&lt; PD4); PORTD |= (1u &lt;&lt; PD4); // D4 INPUT_PULLUP
  g_last_pind = PIND;             // chup trang thai goc cua Port D truoc khi bat ngat
  PCIFR  = (1u &lt;&lt; PCIF2);         // xoa co ton dong Port D (write-1-to-clear)
  PCICR |= (1u &lt;&lt; PCIE2);         // bat nhom PCINT cua Port D (PCINT16..23)
  PCMSK2 |= (1u &lt;&lt; PCINT20);      // mo mat na rieng cho chan PD4 (UNO D4)
}

ISR(PCINT2_vect) {
  uint8_t cur = PIND;
  uint8_t changed = cur ^ g_last_pind; // nhung bit vua dao trang thai
  g_last_pind = cur;
  if ((changed &amp; (1u &lt;&lt; PD4)) &amp;&amp; !(cur &amp; (1u &lt;&lt; PD4))) {
    g_d4_pressed = 1u;                 // D4 vua roi tu HIGH xuong LOW (canh xuong)
  }
}</code></pre>

<h3>2. Luật #1 — Giữ ISR cực ngắn: ngân sách CPU, độ trễ và vì sao <code>Serial.print()</code> chặn cứng hệ thống</h3>
<p>Mỗi mili-giây CPU ngồi trong ISR là thời gian bị rút khỏi <code>loop()</code> và là khoảng thời gian <strong>mọi ngắt khác bị đóng băng</strong>. Hai thông số sống còn của mọi hệ nhúng thời gian thực là:</p>
<ul>
<li><strong>Độ trễ ngắt (interrupt latency — thời gian từ lúc phần cứng kích ngắt tới khi thân ISR bắt đầu chạy):</strong> theo datasheet ATmega328P mục 7.7.1, riêng phần cứng đã cần <strong>tối thiểu 4 chu kỳ xung nhịp</strong> để đẩy <code>PC</code> và hạ <code>I</code>, cộng 2–3 chu kỳ cho lệnh nhảy ở IVT (~7 chu kỳ &approx; <code>0,44 &mu;s</code> ở 16 MHz), thêm 1–4 chu kỳ chạy nốt lệnh đang dở và khoảng 5+ chu kỳ cho đoạn prologue trước khi chạm tới dòng C đầu tiên của bạn. Nếu một ISR khác đang chạy với <code>I = 0</code>, độ trễ phình thêm trọn thời gian chạy của ISR đó! Ví dụ, Timer0 cần kích mỗi <code>1,024 ms</code> để cộng <code>millis()</code>; nếu ISR ngoài của bạn chạy tới <code>2,5 ms</code>, Timer0 sẽ tràn <em>hai lần</em> trong lúc <code>I = 0</code> — cờ phần cứng chỉ có đúng 1 bit ("đã tràn"), nên <strong>một nhịp tràn bị mất vĩnh viễn</strong> và đồng hồ <code>millis()</code> bị trôi chậm dần!</li>
<li><strong>Tải CPU của ISR (<code>U_ISR = t_ISR_tong &times; f_IRQ</code>):</strong> nếu ngắt tới mỗi <code>T_IRQ</code> micro-giây và mỗi lần tốn <code>t_ISR_tong</code> (gồm chi phí vào/ra ISR cộng thân ISR), thì <code>loop()</code> chỉ còn lại <code>100% &minus; U_ISR</code> CPU. Ngay khi <code>U_ISR &ge; 100%</code>, hệ thống rơi vào <strong>bế tắc hoạt động do ngắt (interrupt livelock</strong> — khác với deadlock là ngồi chờ bất động, ở livelock CPU chạy 100% công suất không ngừng nghỉ nhưng <code>loop()</code> không nhích thêm được một bước nào): vừa chạy xong <code>RETI</code> thì ngắt tiếp theo đã chờ sẵn, khiến <code>loop()</code> đứng hình ở <strong>0% CPU</strong>!</li>
</ul>
<p><strong>Chuyện gì xảy ra nếu bạn gọi <code>delay()</code>, <code>Serial.print()</code> hay <code>malloc()</code> / <code>String</code> trong ISR?</strong></p>
<ul>
<li><strong><code>delay()</code> treo vĩnh viễn:</strong> <code>delay()</code> của Arduino chờ trong vòng lặp cho tới khi ngắt tràn Timer0 đẩy thời gian <code>micros()</code> tăng lên. Nhưng bên trong ISR thì <code>I = 0</code> nên ngắt Timer0 không bao giờ chạy được — <code>delay()</code> đứng chờ tới vô tận.</li>
<li><strong><code>Serial.print()</code> cực hiểm — lọt nhanh 3 lần đầu rồi chặn CPU hàng chục mili-giây (hoặc treo hẳn với driver tự viết)!</strong> <code>HardwareSerial</code> của Arduino UNO có một <strong>bộ đệm vòng gửi (TX ring buffer) 64 byte</strong> được ngắt thanh ghi truyền rỗng UART (<code>USART_UDRE_vect</code>) lần lượt xả từng byte ra dây. Ở 9600 baud (khung 8N1 = 10 bit/byte), mỗi byte mất <code>1,04 ms</code> để truyền xong. Vài lần gọi <code>Serial.print()</code> ngắn đầu tiên trong ISR vẫn lọt nhanh "ăn may" khi bộ đệm còn trống. Nhưng ngay lúc bộ đệm chạm 64/64 byte trong khi <code>I = 0</code>, lõi Arduino AVR thật (<code>HardwareSerial::write()</code>) tránh treo hẳn bằng cách kiểm tra bit <code>I == 0</code> trong <code>SREG</code>, tự đứng poll cờ phần cứng <code>UDRE0</code> rồi gọi <code>_tx_udr_empty_irq()</code> bằng tay. Nhờ vậy mạch không chết đứng mãi mãi — <strong>nhưng ISR của bạn bị chặn (block) ~1,04 ms cho mỗi byte còn thiếu (hàng chục mili-giây cho một dòng in!) với <code>I = 0</code></strong>, làm trễ mọi ngắt khác, làm <code>millis()</code> trôi mạnh và khiến bộ đệm nhận UART RX dễ bị tràn rớt byte! <em>(Còn nếu bạn tự viết driver UART dùng ngắt mà không có đoạn tự poll <code>UDRE0</code> khi <code>I = 0</code>, bộ đệm đầy sẽ gây treo hẳn / deadlock vĩnh viễn.)</em></li>
<li><strong><code>malloc()</code> / <code>free()</code> / <code>String</code> làm hỏng heap:</strong> bộ cấp phát động thao tác trên danh sách liên kết các khối nhớ trống — vốn <em>không an toàn khi bị gọi chồng chéo (non-reentrant)</em>. Nếu ISR ghép chuỗi <code>String</code> đúng lúc <code>loop()</code> đang cấp phát dở, cấu trúc heap bị xé nát và chip treo bất thường (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">bài 6.3</a>).</li>
</ul>
<p>Chạy chương trình <code>chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr.c</code> để thấy con số tải CPU thực tế của 6 kịch bản ISR (giả định minh hoạ chi phí vào/ra ISR trên ATmega328P 16 MHz là <code>2,0 &mu;s</code> = 32 chu kỳ) và chứng kiến tận mắt bộ đệm Serial TX 64 byte bão hoà rồi chặn ISR đúng từ lần gọi thứ 4:</p>
<pre><code class="language-c">// Tinh tai CPU cua ISR va phat hien bao hoa / livelock (U_ISR &gt;= 100%)
double tong_us = ISR_OVERHEAD_US + ds[i].than_isr_us;
double chu_ky_us = 1000000.0 / ds[i].tan_so_hz;
double tai_pct = (tong_us / chu_ky_us) * 100.0;
// Kiem tra bi chan Serial TX: khi cho trong &lt; do dai chuoi ma I = 0
if (MSG_LEN &gt; (BUF_CAP - tx_used)) { /* Loi Arduino AVR poll UDRE0 (~1.04 ms/byte) -&gt; ISR bi chan! */ }</code></pre>
<div class="out">== 1. Ngan sach CPU cua ISR (gia dinh ATmega328P 16 MHz, overhead = 2.0 us) ==
Kich ban                                   | Tong ISR  | Chu ky    | Tai CPU  | Trang thai
-------------------------------------------+-----------+-----------+----------+-------------------------
Timer0 1 kHz (dung co flag, 1 us)          |    3.0 us | 1000.0 us |    0.3%  | AN TOAN (loop rong rai)
Encoder 5 kHz (tang bien dem, 2 us)        |    4.0 us |  200.0 us |    2.0%  | AN TOAN (loop rong rai)
Timer 10 kHz (loc nhanh, 15 us)            |   17.0 us |  100.0 us |   17.0%  | CAN CHU Y (giam nhe loop)
Encoder 5 kHz (tinh float/chia, 120 us)    |  122.0 us |  200.0 us |   61.0%  | NGUY HIEM (loop bi giat)
Timer 1 kHz (goi delay_us 1200 us!)        | 1202.0 us | 1000.0 us |  120.2%  | TRAN / LIVELOCK (loop 0%!)
Bao ngat nhieu 50 kHz (chan tha noi)       |   22.0 us |   20.0 us |  110.0%  | TRAN / LIVELOCK (loop 0%!)

== 2. Mo phong BI CHAN (BLOCKING) khi goi Serial.print() trong ISR ==
Gia dinh: UART TX buffer = 64 byte, 9600 baud (1.04 ms/byte), moi ISR in 24 byte, cach 5.0 ms
  Lan 1 (t= 0.0 ms): UART kip xa 0 byte | TX buffer 24/64 byte -&gt; lot (an may!)
  Lan 2 (t= 5.0 ms): UART kip xa 4 byte | TX buffer 44/64 byte -&gt; lot (an may!)
  Lan 3 (t=10.0 ms): UART kip xa 4 byte | TX buffer 64/64 byte -&gt; lot (an may!)
  Lan 4 (t=15.0 ms): UART kip xa 4 byte | TX con trong  4 byte &lt; 24 byte can ghi (thieu 20 byte)!
  -&gt; Arduino AVR poll UDRE0 bang tay: ISR BI CHAN ~20.8 ms voi I=0 (tre moi ngat, troi millis, rot RX)!
  -&gt; (Voi driver UART ngat tu viet khong co poll khi I=0: treo han / deadlock tai day!)</div>
<p>Nhìn Phần 2 của kết quả chạy thật — rất nhiều bạn học Arduino từng gặp đúng hiện tượng này: <em>"Em để <code>Serial.println("Pressed!")</code> trong ISR, bấm chậm thì chạy êm, nhưng hễ tín hiệu tới dồn là động cơ bước giật cục, <code>millis()</code> chạy chậm hẳn và gói UART nhận về bị rớt mất chữ!"</em> Giờ bạn đã hiểu tận từng byte (24 &rarr; 44 &rarr; 64 &rarr; từ lần 4 ISR bắt đầu bị chặn <strong>~20,8 ms</strong> với <code>I = 0</code> để tự poll <code>UDRE0</code>, và sẽ treo hẳn trên driver UART tự viết không có nhánh poll). Còn Phần 1 cho thấy: nhét phép chia số thực <code>float</code> vào ISR encoder 5 kHz ngốn tới <strong>61% CPU</strong> (ATmega328P không có bộ xử lý dấu phẩy động phần cứng FPU!), trong khi chỉ tăng bộ đếm chỉ tốn <strong>2,0%</strong>. Quy tắc vàng: <strong>trong ISR chỉ làm tối thiểu</strong> (chốt mốc thời gian/trạng thái chân, bật cờ, tăng bộ đếm, hoặc đẩy 1 gói vào bộ đệm vòng), mọi phép tính nặng, vẽ màn OLED và <code>Serial.print()</code> đẩy hết ra <code>loop()</code>!</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Mình nhét <code>Serial.println()</code> vào ISR để gỡ lỗi mà thấy nó vẫn chạy bình thường!”</strong> Nó chỉ có vẻ ổn vì chuỗi in còn lọt vừa khoảng trống của bộ đệm TX 64 byte và ngắt tới đủ thưa để UART kịp xả giữa hai lần gọi. Chỉ cần một đợt xung dồn làm bộ đệm chạm 64/64 lúc <code>I = 0</code>, lõi Arduino AVR phải chuyển sang tự poll <code>UDRE0</code> từng byte — chặn cứng ISR hàng chục mili-giây, làm trễ mọi ngắt khác, làm <code>millis()</code> trôi và dễ tràn rớt byte UART RX (còn với driver tự viết không poll thì treo hẳn vĩnh viễn). Muốn kiểm tra ISR có chạy thật hay không, hãy đảo nhanh một chân LED/gỡ lỗi (<code>PINB = (1u &lt;&lt; PB5);</code> — ghi 1 vào <code>PINx</code> trên AVR đảo chân chỉ tốn 1–2 chu kỳ!) hoặc tăng một biến đếm <code>volatile</code> rồi in nó trong <code>loop()</code>.</p></div>

<h3>3. Luật #2 — Biến dùng chung và <code>volatile</code>: bắt buộc cho khả năng nhìn thấy, nhưng KHÔNG BAO GIỜ đủ cho tính nguyên tử</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">bài 6.1</a> bạn đã chạy thí nghiệm <code>-O0</code> so với <code>-O2</code> chứng minh trình biên dịch tối ưu hoá có thể giữ bản sao của một biến cờ không có <code>volatile</code> trong thanh ghi CPU rồi biến <code>while (!ready) {}</code> thành vòng lặp vô tận (vì trình biên dịch chỉ đọc luồng code chính, không hề biết một ISR có thể bất ngờ thay đổi RAM!). Giờ ta đào sâu hai điểm cú pháp và tư duy mà ngay cả lập trình viên C trung cấp vẫn hay nhầm:</p>
<ol>
<li><strong>Cú pháp C chuẩn cho <code>volatile</code> với con trỏ và <code>struct</code>:</strong>
  <ul>
  <li><code>volatile uint32_t g_ticks;</code> &rarr; mọi lần đọc và ghi <code>g_ticks</code> đều phải chạm thẳng xuống SRAM (cấm lưu tạm trong thanh ghi CPU, cấm xoá lệnh ghi thừa).</li>
  <li><code>volatile uint8_t *reg = (volatile uint8_t *)0x25;</code> &rarr; con trỏ trỏ tới một byte <code>volatile</code> (thanh ghi phần cứng hoặc ô nhớ chia sẻ có thể tự thay đổi ngoài tầm nhìn trình biên dịch).</li>
  <li><code>uint8_t * volatile ptr;</code> &rarr; bản thân con trỏ là <code>volatile</code> (chính <em>địa chỉ</em> lưu trong <code>ptr</code> có thể bị ISR đổi sang vùng đệm khác, ví dụ kỹ thuật đổi con trỏ đệm kép).</li>
  <li><strong>Với <code>struct</code>:</strong> nếu cả cấu trúc dùng chung với ISR, đặt <code>volatile SensorFrame g_frame;</code> sẽ áp <code>volatile</code> lên mọi trường; còn trong bộ đệm vòng, chỉ cần đánh dấu <code>volatile</code> cho các chỉ số trao đổi giữa hai bên như <code>volatile uint8_t head;</code> và <code>volatile uint8_t tail;</code>.</li>
  </ul>
</li>
<li><strong>Điều <code>volatile</code> KHÔNG LÀM ĐƯỢC (hiểu nhầm số 1 của dân nhúng mới):</strong> <code>volatile</code> thuần tuý là một <em>chỉ thị cho trình biên dịch</em> mang nghĩa "đừng tối ưu bỏ qua hay cất đệm địa chỉ nhớ này". Nó <strong>KHÔNG</strong> sinh ra bất kỳ ổ khoá phần cứng nào, <strong>KHÔNG</strong> tắt ngắt, <strong>KHÔNG</strong> gộp 4 lần đọc byte thành 1 lần đọc nguyên tử, và <strong>KHÔNG</strong> ngăn được ISR cắt ngang phép <code>counter++</code> ở giữa chừng!</li>
<li><strong>Khi nào chỉ cần <code>volatile</code> là ĐỦ (quy tắc hay vào phỏng vấn):</strong> trên AVR 8 bit, nếu biến dùng chung có kích thước đúng <strong>1 byte</strong> (<code>volatile uint8_t</code> hoặc <code>volatile bool</code>) và chỉ <strong>ghi một chiều</strong> — ví dụ ISR chỉ ghi một lá cờ/trạng thái (<code>g_state = 1</code>) còn <code>loop()</code> chỉ đọc chứ không sửa — thì mỗi lệnh <code>LDS</code>/<code>STS</code> 1 byte tự nó đã nguyên tử, nên không cần vùng găng. Ngay khi biến lớn hơn 1 byte (<code>uint16_t</code>/<code>uint32_t</code>) hoặc cả hai phía cùng sửa (phép RMW như <code>pending--</code> hay kiểm tra rồi xoá cờ), bạn <em>bắt buộc</em> phải bọc vùng găng.</li>
</ol>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · <code>volatile</code></span><span class="lz-v">Giải quyết <strong>tính nhìn thấy (visibility)</strong> trước trình biên dịch: ép mọi lần đọc/ghi chạm SRAM thay vì bản cũ trong thanh ghi CPU. Bắt buộc cho mọi biến dùng chung với ISR — nhưng <strong>chưa đủ</strong> cho biến nhiều byte hay phép đọc-sửa-ghi.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Vùng găng</span><span class="lz-v">Giải quyết <strong>tính nguyên tử (atomicity)</strong>: tạm tắt ngắt (có lưu &amp; khôi phục <code>SREG</code>) bọc quanh đoạn chép biến nhiều byte hoặc phép Read-Modify-Write để ISR không thể cắt đôi thao tác.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bộ đệm vòng SPSC</span><span class="lz-v">Giải quyết <strong>chuỗi sự kiện dồn dập &amp; độ trễ thấp</strong>: tách rạch ròi quyền ghi (ISR chỉ ghi <code>head</code>, <code>loop()</code> chỉ ghi <code>tail</code>) giúp xếp hàng mượt nhiều sự kiện mà không mất xung hay phải tắt ngắt lâu.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Mặt nạ &amp; Lọc phần cứng</span><span class="lz-v">Giải quyết <strong>nhiễu vật lý &amp; bão ngắt</strong>: bộ lọc RC + cơ chế tự tắt mặt nạ <code>EIMSK</code> rồi hẹn Timer mở lại giúp nút bấm dội hay nhiễu dây 50 kHz không bao giờ làm treo CPU.</span></div>
</div>

<h3>4. Vạch trần lỗi đua dữ liệu (Data Races): 4 lỗi vẫn sống khoẻ dù đã có <code>volatile</code> (và bài học Sao Hoả)</h3>
<p><strong>Lỗi đua dữ liệu (data race)</strong> xảy ra bất cứ khi nào hai luồng thực thi — ở đây là vòng <code>loop()</code> và một ISR — cùng truy cập một vùng nhớ hoặc thanh ghi phần cứng, có ít nhất một bên ghi, và không có cơ chế ngăn ISR cắt ngang giữa thao tác. Hãy mổ xẻ 4 lỗi đua dữ liệu kinh điển nhất và tự tay kiểm chứng chúng.</p>

<h4>4.1 Lỗi đọc xé đôi / ghi xé đôi (Torn Read / Torn Write) trên CPU 8 bit (chạy thật)</h4>
<p>ATmega328P là <strong>CPU 8 bit</strong>: bus dữ liệu và các thanh ghi làm việc (<code>R0..R31</code>) chỉ chuyển được <strong>mỗi lần đúng 1 byte</strong>. Để đọc một biến 32 bit <code>volatile uint32_t encoder_ticks</code>, CPU bắt buộc phải chạy <strong>4 lệnh <code>LDS</code> liên tiếp</strong> (byte 0, byte 1, byte 2, byte 3). Giả sử <code>encoder_ticks</code> đang mang giá trị <code>0x0000FFFF</code> (<code>65.535</code>) trong SRAM theo thứ tự little-endian (<code>b[0]=0xFF, b[1]=0xFF, b[2]=0x00, b[3]=0x00</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">T1 · loop()</span><span class="lz-t">Đọc b[0] &amp; b[1]</span><span class="lz-d"><code>loop()</code> chạy 2 lệnh <code>LDS</code> đầu tiên và lấy được hai byte thấp: <code>0xFF</code> và <code>0xFF</code>.</span></div>
<div class="lz-step"><span class="lz-k">T2 · ⚡ ISR nhảy vào!</span><span class="lz-t">Tăng biến trong SRAM</span><span class="lz-d">Ngay trước khi <code>loop()</code> kịp đọc <code>b[2]</code>, ngắt encoder nổ ra và cộng <code>0x0000FFFF &rarr; 0x00010000</code> (ghi <code>0x00, 0x00, 0x01, 0x00</code> xuống SRAM).</span></div>
<div class="lz-step"><span class="lz-k">T3 · loop() chạy tiếp</span><span class="lz-t">Đọc b[2] &amp; b[3]</span><span class="lz-d"><code>loop()</code> chạy nốt 2 lệnh <code>LDS</code> còn lại và đọc được hai byte cao <em>mới</em>: <code>0x01</code> và <code>0x00</code>.</span></div>
<div class="lz-step"><span class="lz-k">T4 · Kết quả 💥</span><span class="lz-t">Con số lai tạp sai bét!</span><span class="lz-d">Ghép 4 byte lại thành <code>0x0001FFFF</code> = <strong><code>131.071</code></strong> — một cú nhảy ảo <strong><code>+65.536</code></strong> chưa bao giờ tồn tại ngoài đời thật!</span></div>
</div>
<p>Đừng quên: ngay cả với biến 16 bit <code>uint16_t</code> (qua mốc <code>0x00FF &rarr; 0x0100</code>), hiện tượng xé đôi hệt như vậy vẫn xảy ra qua 2 byte (vọt <code>+256</code> hoặc tụt <code>&minus;255</code>)! Và nhớ lại cảnh báo về Timer1 ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>: mọi thanh ghi 16 bit của Timer1 trên ATmega328P (<code>TCNT1</code>, <code>OCR1A</code>, <code>ICR1</code>) đều dùng chung duy nhất một thanh ghi chốt tạm 8 bit nội <code>TEMP</code> — nếu ISR đụng vào <em>bất kỳ</em> thanh ghi 16 bit nào của Timer1 đúng lúc <code>loop()</code> đang đọc/ghi dở một thanh ghi 16 bit khác của Timer1, ISR sẽ ghi đè <code>TEMP</code> và làm hỏng byte cao của <code>loop()</code>! (Datasheet ATmega328P mục 15.3 bắt buộc phải tắt ngắt khi truy cập thanh ghi 16 bit Timer1 nếu ISR cũng dùng Timer1.)</p>
<p>Chạy <code>chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read.c</code> để thấy tận mắt CPU 8 bit xé <code>0x0000FFFF</code> thành <code>0x0001FFFF</code>, rồi biến mất hoàn toàn về 0 lỗi khi bọc vùng găng:</p>
<pre><code class="language-c">// Mo phong AVR 8-bit doc tung byte (4 lenh LDS) cua bien volatile uint32_t
for (int i = 0; i &lt; 4; i++) {
    r[i] = s-&gt;b[i];                      // moi vong la 1 lenh doc 1 byte (LDS)
    if (i + 1 == isr_chen_sau_byte) {
        if (cli_bao_ve) isr_cho = 1;     // vung gang giu ISR cho toi luc thoat
        else isr_tang_bien_32bit(s);     // khong cli(): ISR xen ngang giua chung!
    }
}</code></pre>
<div class="out">== 1. Can canh 1 lan doc xe doi (Torn Read) tai ranh gioi 16-bit ==
Bien dung chung dang la 0x0000FFFF (65535); ISR sap tang len 0x00010000 (65536).
Gia tri hop le duy nhat ma loop() duoc phep thay la 65535 HOAC 65536.

  [Khong cli - chi volatile] Doc duoc: 0x0001FFFF (131071) -&gt; SAI LECH +65536 xung!
  [Co vung gang cli/SREG   ] Doc duoc: 0x0000FFFF (65535), ngay sau do bien = 65536 -&gt; HOP LE 100%!

== 2. Kiem thu 100.000 lan doc lien tiep khi ISR xen ngang ==
  [Chi volatile, khong cli] So lan doc xe doi: 131 / 100000 | Sai so cuc dai: 65536
  [Co vung gang cli/SREG  ] So lan doc xe doi: 0 / 100000 | Gia tri cuoi: 100000</div>
<p>Điểm đáng sợ nhất nằm ở dòng kết quả: với kịch bản mô phỏng chọn tay này (xoay vòng điểm ISR xen vào sau byte 1, 2, 3), đoạn mã lỗi gặp <strong>131 lần sai trong 100.000 lần đọc</strong> — hơn 99,8% thời gian trông hoàn toàn bình thường! Trên phần cứng thật tỉ lệ lỗi còn tuỳ vào tần số ngắt và nhịp chạy của <code>loop()</code>, nhưng hệ quả vẫn y nguyên: lỗi đọc xé đôi dễ dàng lọt qua bài kiểm tra nhanh trên lớp rồi nổ tung ngẫu nhiên đúng buổi bảo vệ đồ án hoặc khi giao thiết bị cho khách. Chỉ cần bọc đoạn sao chép bằng một vùng găng 4 chu kỳ xung, số lỗi tụt về <strong>0 / 100.000</strong> và <em>không mất bất kỳ xung encoder nào</em> (ngắt đang chờ sẽ tự chạy ngay lập tức sau khi khôi phục <code>SREG</code>).</p>

<h4>4.2 Lỗi Đọc-Sửa-Ghi (Read-Modify-Write — RMW) mất cập nhật — ngay cả trên biến 1 byte <code>uint8_t</code>!</h4>
<p>Nhiều bạn nghĩ: <em>"Thế mình thu nhỏ biến dùng chung xuống 1 byte (<code>volatile uint8_t</code>) là khỏi cần tắt ngắt luôn!"</em> <strong>Sai lầm!</strong> Trên AVR 8 bit, một phép <em>chỉ đọc</em> hoặc <em>chỉ ghi</em> 1 byte là nguyên tử — nhưng <code>pending--</code>, <code>pending++</code> hay <code>PORTB |= (1u &lt;&lt; PB5)</code> <strong>KHÔNG PHẢI một lệnh</strong>! Nó là chuỗi 3 bước <strong>Đọc-Sửa-Ghi (Read-Modify-Write)</strong>:</p>
<ol>
<li><code>LDS R24, pending</code> (ĐỌC 1 byte từ SRAM lên thanh ghi CPU <code>R24</code> — ví dụ đang là <code>10</code>)</li>
<li><code>DEC R24</code> (TRỪ 1 trong khối ALU &rarr; <code>R24 = 9</code>) — <em>⚡ Đúng lúc này ISR nổ ra và tăng <code>pending</code> trong SRAM từ <code>10 &rarr; 11</code>!</em></li>
<li><code>STS pending, R24</code> (GHI đè số <code>9</code> cũ xuống SRAM — <strong>xoá trắng luôn lần cộng của ISR!</strong> Đáng ra kết quả phải là <code>10</code> chứ không phải <code>9</code>!)</li>
</ol>
<p>Đúng lỗi RMW này cũng xảy ra trên <strong>thanh ghi cổng GPIO</strong>! Giả sử <code>loop()</code> bật LED ở chân <code>PB5</code> (D13) bằng <code>PORTB |= (1u &lt;&lt; PB5)</code> trong khi một ISR tắt chân khác trên cùng cổng là <code>PB0</code> (D8) bằng <code>PORTB &amp;= ~(1u &lt;&lt; PB0)</code>. Nếu ISR xen vào giữa bước đọc <code>PORTB</code> và ghi trả <code>PORTB</code> của <code>loop()</code>, <code>loop()</code> sẽ vô tình ghi đè xoá mất thay đổi ở <code>PB0</code>! (Ghi chú kỹ thuật: trên AVR có lệnh đơn bit <code>SBI</code>/<code>CBI</code> nguyên tử cho vùng địa chỉ I/O thấp <code>0x00..0x1F</code> như <code>PORTB</code> khi vị trí bit là hằng số lúc biên dịch, nhưng nếu số chân là biến lúc chạy hoặc thanh ghi nằm trên địa chỉ <code>0x1F</code> thì AVR phải tách thành 3 lệnh <code>LDS / ORI / STS</code> không nguyên tử — nên bọc vùng găng khi dùng chung cổng là thói quen an toàn, di động sang mọi chip.)</p>

<h4>4.3 Lỗi xoá cờ sau khi làm việc (Check-then-Clear) &amp; Bẫy vùng găng lồng nhau</h4>
<p>Còn hai lỗi tinh vi nữa xuất hiện gần như trong mọi bài tập ngắt đầu tay:</p>
<ul>
<li><strong>Xoá cờ sau khi xử lý (Check-then-Clear):</strong> viết <code>if (flag) { xu_ly_goi_tin(); flag = 0; }</code>. Nếu một ngắt thứ hai tới đúng <em>trong lúc</em> <code>xu_ly_goi_tin()</code> đang chạy, ISR bật <code>flag = 1</code> — rồi dòng <code>flag = 0;</code> ở cuối khối <code>if</code> quét bay nó luôn! Luôn phải <strong>chụp-và-xoá nguyên tử <em>trước</em> khi làm việc</strong>.</li>
<li><strong>Bẫy lồng <code>noInterrupts()</code> / <code>interrupts()</code>:</strong> giả sử hàm phụ <code>doc_bo_dem()</code> tắt ngắt bằng <code>noInterrupts()</code> rồi kết thúc bằng <code>interrupts()</code>. Một hàm khác ở lớp ngoài đã tắt ngắt để bảo vệ vùng găng của riêng nó rồi gọi vào <code>doc_bo_dem()</code>. Khi <code>doc_bo_dem()</code> trả về, lệnh <code>interrupts()</code> mù quáng của nó <strong>bật ngắt toàn cục trở lại quá sớm</strong> ngay khi vùng găng bên ngoài vẫn chưa chạy xong — âm thầm tháo mất lớp giáp bảo vệ!</li>
</ul>
<p>Chạy <code>chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco.c</code> để kiểm chứng tận mắt cả ba lỗi trên cùng cách sửa chuẩn:</p>
<pre><code class="language-c">// Vung gang an toan khi long nhau: luu SREG truoc cli(), khoi phuc dung SREG khi thoat!
static void ham_phu_chuan_sreg(void) {
    uint8_t saved = sim_sreg;    // luu nguyen trang thai bit I truoc do (0 hoac 1)
    sim_sreg &amp;= (uint8_t)~0x80u; // cli()
    /* ... doc/cap nhat bien dung chung ... */
    sim_sreg = saved;            // tra ve dung trang thai cu (giu I=0 neu ben ngoai dang tat!)
}</code></pre>
<div class="out">== 1. Loi Read-Modify-Write (RMW) ngay ca tren bien 1 byte uint8_t ==
Kich ban: 1000 xung den tu ISR (pending++), loop() xu ly tung xung (pending--).
Gia su moi 10 lan loop() tru thi co 1 lan ISR xen giua LOAD va STORE.
  [Khong cli - chi volatile] ISR tao: 1010 | Loop xu ly + ton: 910 | BI MAT: 100 su kien!
  [Co vung gang bao ve RMW ] ISR tao: 1010 | Loop xu ly + ton: 1010 | BI MAT: 0 su kien

== 2. Loi xoa co sau khi lam viec (Check-then-Clear) vs Atomic Snapshot ==
Kich ban: 5 xung den, trong do xung #2 va #4 den dung luc loop() dang xu ly xung truoc.
  [Mau SAI: xu_ly() roi moi flag = 0   ] Tong 5 xung -&gt; xu ly duoc 3/5 (MAT 2 xung!)
  [Mau CHUAN: chup-va-xoa trong cli()  ] Tong 5 xung -&gt; xu ly duoc 5/5 (MAT 0 xung!)

== 3. Bay vung gang long nhau: noInterrupts()/interrupts() vs luu SREG ==
  [Cach SAI  ] Ham ngoai vao vung gang: I=0 -&gt; goi ham_phu_sai() -&gt; sau ham phu: I=1 (BI BAT SOM! Vung ngoai mat bao ve!)
  [Cach CHUAN] Ham ngoai vao vung gang: I=0 -&gt; goi ham_phu_chuan_sreg() -&gt; sau ham phu: I=0 (VAN AN TOAN) -&gt; thoat ham ngoai: I=1</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng “<code>volatile uint8_t</code> không bao giờ cần vùng găng” hoặc gọi trần <code>noInterrupts()/interrupts()</code> trong hàm tiện ích dùng lại.</strong> Demo 03 vừa minh hoạ rõ cả hai cái bẫy đó (lưu ý: con số <strong>100 trên 1.010 sự kiện bị mất</strong> là kết quả của lịch mô phỏng chọn tay "cứ 10 lần <code>loop()</code> trừ thì có 1 lần ISR xen giữa", tương tự <code>131/100.000</code> ở Demo 02 — trên phần cứng thật tỉ lệ mất còn tuỳ xác suất trùng nhịp, nhưng chỉ mất 1 sự kiện đã là lỗi thật!): (1) ngay cả biến 1 byte <code>volatile uint8_t</code> vẫn mất cập nhật khi Đọc-Sửa-Ghi (<code>pending--</code> đụng <code>pending++</code>), và (2) hàm phụ gọi <code>interrupts()</code> mù quáng đã bật <code>I = 1</code> giữa chừng vùng găng ngoài! Luôn bảo vệ phép RMW và luôn lưu/khôi phục <code>SREG</code> (hoặc dùng <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>).</p></div>

<h4>4.4 Sự cố lịch sử: Mars Pathfinder (1997) — cái giá của việc giữ khoá và vùng găng quá lâu</h4>
<p>Tháng 7/1997, ngay sau khi tàu đổ bộ <strong>Mars Pathfinder</strong> của NASA đáp xuống Sao Hoả và bắt đầu gửi ảnh về Trái Đất, máy tính trên tàu bất ngờ liên tục <strong>tự khởi động lại toàn hệ thống (system reset)</strong>, xoá sạch dữ liệu khoa học đang thu thập (<a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">bài phân tích gốc của Mike Jones, lưu trữ tại Cornell CS614</a>). Thủ phạm là lỗi đồng thời thời gian thực nổi tiếng mang tên <strong>đảo ngược ưu tiên (priority inversion)</strong> trong hệ điều hành VxWorks: một tác vụ khí tượng ưu tiên thấp đang giữ khoá mutex trên bus thông tin dùng chung, bị các tác vụ truyền thông ưu tiên trung bình chiếm CPU, khiến tác vụ quản lý bus ưu tiên cao nhất bị chặn quá hạn — thế là <strong>Watchdog Timer</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>) kết luận hệ thống bị treo và ép reset cả con tàu! Các kỹ sư đã tái hiện đúng lỗi trên bản sao ở Trái Đất và gửi bản vá từ xa bật tính năng <em>kế thừa ưu tiên (priority inheritance)</em> cho mutex.</p>
<p><strong>Bài học cho vùng găng trên vi điều khiển của bạn:</strong> dù đảo ngược ưu tiên là bài toán của mutex trên RTOS (bạn sẽ thực hành sâu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">bài 11.4 FreeRTOS</a>), định luật thời gian thực phía sau hoàn toàn giống khi bạn tắt ngắt trên phần cứng trần: <strong>tắt ngắt tức là đẩy đoạn mã hiện tại lên mức ưu tiên cao nhất cả con chip</strong>. Hãy giữ mọi vùng găng siêu nhỏ — chỉ chép biến ra bản sao cục bộ (tốn 3–6 chu kỳ xung), khôi phục <code>SREG</code> ngay lập tức, rồi mới in ấn, định dạng chuỗi hay tính toán ở <em>bên ngoài</em> vùng găng!</p>

<h3>5. Luật #3 — Viết vùng găng chuẩn xác &amp; chuyển sang không khoá với Bộ đệm vòng SPSC</h3>
<p>Trên AVR (Arduino UNO / ATmega328P), thư viện chuẩn <code>avr-libc</code> cung cấp sẵn macro trong <code>&lt;util/atomic.h&gt;</code> thực hiện đúng mẫu lưu và khôi phục <code>SREG</code> không tốn thêm chi phí — thậm chí vẫn khôi phục <code>SREG</code> an toàn kể cả khi bạn thoát sớm khỏi khối bằng <code>return</code> hay <code>break</code> (nhờ cơ chế cleanup của GCC):</p>
<pre><code class="language-c">// Cach chuan AVR #1: &lt;util/atomic.h&gt; (an toan long nhau, xu ly ca lenh return som!)
#include &lt;util/atomic.h&gt;

volatile uint32_t g_encoder_ticks = 0u;

uint32_t read_encoder_safe(void) {
    uint32_t snap;
    ATOMIC_BLOCK(ATOMIC_RESTORESTATE) {
        snap = g_encoder_ticks;   // chi 4 lenh LDS khi tat ngat!
    }                             // SREG tu dong khoi phuc dung o day
    return snap;
}

// Cach thu cong tuong duong (chay moi noi tren AVR khong can them header)
uint32_t read_encoder_manual(void) {
    uint8_t sreg_save = SREG;
    cli();
    uint32_t snap = g_encoder_ticks;
    SREG = sreg_save;
    return snap;
}</code></pre>

<h4>5.1 Truyền chuỗi sự kiện dồn dập không rớt dữ liệu: Bộ đệm vòng SPSC không khoá</h4>
<p>Chuyện gì xảy ra nếu ISR sinh ra từng gói sự kiện (ví dụ byte UART tới liên tiếp, xung điều khiển hồng ngoại, hay các cú nhấn nút kèm mốc thời gian) nhanh hơn tốc độ <code>loop()</code> vẽ màn hình OLED? Một lá cờ <code>volatile bool flag</code> chỉ nhớ được "có ít nhất 1 sự kiện" — các xung đến dồn sẽ bị gộp mất. Giải pháp chuẩn công nghiệp là <strong>Bộ đệm vòng SPSC (Single-Producer Single-Consumer Ring Buffer — hàng đợi vòng một bên ghi, một bên đọc)</strong>: chính là kiến trúc nằm trong trình điều khiển <code>HardwareSerial</code> của Arduino!</p>
<p>Vì sao bộ đệm vòng SPSC lại gọn đẹp đến vậy trên vi điều khiển đơn lõi 8 bit như ATmega328P?</p>
<ul>
<li><strong>Phân quyền ghi tuyệt đối:</strong> ISR (bên sản xuất — Producer) là nơi <em>duy nhất</em> được ghi vào <code>buf[head]</code> và tăng <code>head</code>; <code>loop()</code> (bên tiêu thụ — Consumer) là nơi <em>duy nhất</em> được đọc <code>buf[tail]</code> và tăng <code>tail</code>. Không bên nào từng làm phép Đọc-Sửa-Ghi lên chỉ số của bên kia!</li>
<li><strong>Quay vòng luỹ thừa của 2 chỉ 1 chu kỳ:</strong> chọn <code>RB_SIZE = 16</code> (<code>RB_MASK = 15</code>) giúp quay chỉ số bằng <code>(head + 1u) &amp; 15u</code> — một lệnh AND bit siêu nhanh thay cho phép chia lấy dư <code>%</code> cực chậm trên AVR! (Giữ 1 ô trống để phân biệt đầy và rỗng, nên sức chứa thực là <code>RB_SIZE &minus; 1 = 15</code> phần tử.)</li>
<li><strong>Thứ tự ghi dữ liệu trước, công bố chỉ số sau + hàng rào trình biên dịch (compiler barrier):</strong> ISR ghi <code>rb-&gt;buf[h] = ev</code> <em>trước</em>, sau đó mới cập nhật 1 byte <code>rb-&gt;head = next_h</code>. Trên AVR 8 bit đơn lõi, bản thân CPU chạy lệnh tuần tự (không tự đảo thứ tự bộ nhớ) và phép ghi 1 byte là nguyên tử — <strong>nhưng trình biên dịch vẫn là mối đe doạ!</strong> Vì mảng <code>buf[]</code> không phải <code>volatile</code>, <code>avr-gcc -O2</code> có quyền dời lệnh ghi <code>rb-&gt;buf[h] = ev</code> ra <em>sau</em> lệnh ghi <code>rb-&gt;head = next_h</code> (và tương tự dời lệnh đọc <code>*out = rb-&gt;buf[t]</code> ra <em>sau</em> lệnh cập nhật <code>rb-&gt;tail</code>). Đặt một <strong>hàng rào trình biên dịch</strong> 0 lệnh máy <code>__asm__ volatile("" ::: "memory")</code> giữa thao tác trên <code>buf[]</code> và chỉ số sẽ cấm trình biên dịch đảo thứ tự qua ranh giới đó, giúp <code>loop()</code> lấy phần tử an toàn trên AVR mà không cần tắt ngắt chút nào! <em>(Lưu ý khi nâng cấp chip: khi chuyển sang chip đa lõi 32 bit như ESP32 hoặc CPU đảo thứ tự lệnh, bạn cần thêm hàng rào bộ nhớ phần cứng / C11 <code>_Atomic</code> hoặc dùng hàng đợi FreeRTOS <code>xQueueSendFromISR()</code> — xem mục 6.3.)</em></li>
</ul>
<p>Vì ta tách bộ đệm vòng thành hàm C thuần trong <code>chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree.c</code>, bạn có thể viết kiểm thử ngay trên laptop cho tình huống dồn 18 sự kiện, đếm tràn có kiểm soát (<code>dropped</code>), thứ tự vào trước ra trước (FIFO) và quay vòng qua chỉ số <code>15 &rarr; 0</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>), rồi dán <em>nguyên xi hai hàm đó</em> lên Wokwi!</p>
<pre><code class="language-c">// Bo dem vong SPSC bang C thuan — dung cung 1 ma cho unit test laptop va Wokwi AVR!
#define COMPILER_BARRIER() __asm__ volatile("" ::: "memory")

static bool rb_push_from_isr(SpscRingBuf *rb, IrqEvent ev) {
    uint8_t h = rb-&gt;head;
    uint8_t next_h = (uint8_t)((h + 1u) &amp; RB_MASK);
    if (next_h == rb-&gt;tail) {
        rb-&gt;dropped++;    // day: dem su kien tran gon gang, khong ghi de du lieu chua doc
        return false;
    }
    rb-&gt;buf[h] = ev;      // 1) ghi goi du lieu TRUOC khi cong bo chi so
    COMPILER_BARRIER();   // cam trinh bien dich doi ghi buf[h] ra sau head
    rb-&gt;head = next_h;    // 2) cong bo 1 byte head nguyen tu tren AVR
    return true;
}

static bool rb_pop_in_loop(SpscRingBuf *rb, IrqEvent *out) {
    uint8_t t = rb-&gt;tail;
    if (t == rb-&gt;head) return false; // rong
    *out = rb-&gt;buf[t];               // 1) doc goi du lieu TRUOC khi giai phong o nho
    COMPILER_BARRIER();              // cam trinh bien dich doi doc buf[t] ra sau tail
    rb-&gt;tail = (uint8_t)((t + 1u) &amp; RB_MASK); // 2) tien tail len 1 o
    return true;
}</code></pre>
<div class="out">== Bo dem vong SPSC (RB_SIZE = 16, suc chua thuc = 15 phan tu) ==

[Dot 1] ISR day 18 su kien lien tiep khi loop() ban:
  Nhan vao: 15 | Tran bi bo (dropped): 3 | head=15, tail=0, dang ton=15

[Dot 2] loop() rut 10 su kien dau (kiem tra dung thu tu FIFO):
  #1(10ms) #2(20ms) #3(30ms) #4(40ms) #5(50ms) #6(60ms) #7(70ms) #8(80ms) #9(90ms) #10(100ms) 
  Sau khi rut 10: head=15, tail=10, con ton=5

[Dot 3] ISR day them 8 su kien (wrap-around chi so 15 -&gt; 0):
  Nhan vao: 8 | head=7 (da quay vong!), tail=10, dang ton=13

[Dot 4] loop() rut het phan con lai (giu nguyen #11..#15 va #19..#26; #16..#18 da drop):
  #11 #12 #13 #14 #15 #19 #20 #21 #22 #23 #24 #25 #26 
  Tong rut dot 4: 13 su kien | Cuoi: head=7, tail=7, ton=0, tong dropped=3 -&gt; KHOP 100%!</div>
<p>Xem Đợt 4: dù vừa hứng đợt quá tải 18 sự kiện vừa quay vòng qua ô 15 về lại ô 0, hàng đợi vẫn giữ nguyên thứ tự FIFO chuẩn xác cho từng sự kiện được nhận (<code>#1..#15</code> rồi tới <code>#19..#26</code>) và báo minh bạch <code>dropped = 3</code> thay vì âm thầm làm hỏng bộ nhớ. (Chú ý một chi tiết tinh tế: vì <code>rb-&gt;dropped</code> là biến 16 bit <code>uint16_t</code>, nên mỗi khi <code>loop()</code> đọc <code>rb.dropped</code> để in chẩn đoán trên AVR, hãy bọc phép đọc đó bằng vùng găng <code>SREG</code> dài 2 lệnh!)</p>

<h3>6. Bão ngắt, an toàn điện và bước ra ngoài AVR (STM32 &amp; ESP32)</h3>

<h4>6.1 Góc độ bảo mật &amp; độ tin cậy: Bão ngắt (Interrupt Storm — DoS từ nhiễu dây hoặc kẻ xấu)</h4>
<p>Chuyện gì xảy ra nếu bạn gắn thẳng ngắt cạnh vào một nút bấm ngoài vỏ máy hoặc dây cảm biến dài — rồi dây lỏng dính nhiễu điện từ, công tắc bị chập chờn, hoặc kẻ phá hoại cố tình bơm một chuỗi xung <strong>20 kHz</strong> vào chân ngắt đó? Ngay cả khi trong ISR bạn đã cẩn thận viết <code>if (now - last &gt;= 50)</code>, <strong>CPU vẫn bị gọi nhảy vào ISR tới 20.000 lần mỗi giây</strong> chỉ để chạy phép <code>if</code> đó rồi thoát ra — ngốn vài chục % CPU tuỳ độ dài ISR và chi phí gọi gián tiếp của <code>attachInterrupt()</code>; thậm chí tiến gần 100% (<strong>bão ngắt — interrupt storm / livelock</strong>) khi tần số nhiễu đủ cao (ví dụ 50 kHz như dòng "Bão ngắt" ở Demo 01), làm đói vòng lặp an toàn chính và kích Watchdog reset liên tục!</p>
<p>Cách phòng vệ chuẩn công nghiệp gồm hai lớp: (1) một bộ lọc thông thấp RC nhỏ ngay trước chân chip (lọc xung gai tần số cao trước khi kịp vào silic), và (2) <strong>tự khoá mặt nạ ngắt để giới hạn tốc độ (self-masking rate-limiting)</strong> — hoặc quét nút bấm ngay trong ngắt Timer định kỳ 5–10 ms thay vì dùng ngắt ngoài: ngay khoảnh khắc <code>INT0</code> nổ ra, ISR tự tắt bit cho phép của chính nó (<code>EIMSK &amp;= ~(1u &lt;&lt; INT0)</code>) rồi nhờ bộ đếm 10 ms của Timer1 chờ đủ 50 ms mới xoá cờ dội (<code>EIFR = (1u &lt;&lt; INTF0)</code>) và mở lại <code>INT0</code>. Chạy <code>chay/emb-7-3-ngat-isr/05-chong-bao-ngat-va-debounce-isr.mjs</code> để so sánh trực diện 3 kiến trúc:</p>
<pre><code class="language-javascript">// Kien truc 3: ISR tu tat mask INT0 + hen Timer bat lai sau 50 ms khoa
if (t &lt; c3_rearmAt) continue; // mat na phan cung INT0 dang = 0 -&gt; CPU KHONG bi ngat!
c3_isrCalls++;
c3_events++;
c3_rearmAt = t + LOCKOUT_MS;</code></pre>
<div class="out">== Kich ban A: 2 cu nhan nut co khi bi doi (tong 14 canh FALLING vat ly) ==
Kien truc                               | So lan vao ISR | Su kien dem duoc | Danh gia
----------------------------------------+----------------+------------------+---------------------------
1. ISR ngay tho (dem moi canh)          |             14 |               14 | SAI (dem luon doi &amp; nhieu)
2. ISR kiem tra millis() &gt;= 50 ms       |             14 |                2 | Dem dung, van vao ISR nhieu
3. ISR tu tat mask + Timer bat lai 50ms |              2 |                2 | AN TOAN (mien nhiem bao ngat)

== Kich ban B: Nhieu / tan cong xung 20 kHz trong 100 ms (tong 2000 canh FALLING vat ly) ==
Kien truc                               | So lan vao ISR | Su kien dem duoc | Danh gia
----------------------------------------+----------------+------------------+---------------------------
1. ISR ngay tho (dem moi canh)          |           2000 |             2000 | SAI (dem luon doi &amp; nhieu)
2. ISR kiem tra millis() &gt;= 50 ms       |           2000 |                2 | DE BI BAO NGAT (CPU ban!)
3. ISR tu tat mask + Timer bat lai 50ms |              2 |                2 | AN TOAN (mien nhiem bao ngat)</div>
<p>Hãy đối chiếu dòng 2 và dòng 3 ở Kịch bản B: cả hai cùng đếm ra 2 sự kiện, nhưng cách 2 bắt CPU phải nhảy vào ISR tới <strong>2.000 lần trong 100 ms</strong>, còn cách 3 chỉ vào ISR <strong>đúng 2 lần</strong> — giảm tải ngắt đi <strong>1.000 lần</strong>! Và nhớ lời khuyên xương máu của kỹ sư firmware lâu năm: <em>với nút bấm tay người chậm chạp, phần lớn trường hợp bạn không hề cần ngắt ngoài</em> — quét và chống dội nút ngay trong ngắt Timer 10 ms (hoặc máy trạng thái <code>millis()</code>) đã miễn nhiễm hoàn toàn với bão dội, trừ khi bạn thật sự cần ngắt ngoài để đánh thức vi điều khiển đang ngủ sâu (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>).</p>

<h4>6.2 An toàn điện cho chân ngắt ngoài</h4>
<div class="callout danger"><p><strong>Cảnh báo an toàn điện khi đấu dây vào chân ngắt:</strong></p>
<ul>
<li><strong>Tuyệt đối không thả nổi (floating) một chân đang bật ngắt!</strong> Một sợi dây bỏ trống đóng vai trò ăng-ten bắt nhiễu điện lưới 50/60 Hz và tĩnh điện xung quanh, làm ISR bắn điên cuồng hàng trăm lần mỗi giây. Luôn bật <code>INPUT_PULLUP</code> hoặc lắp điện trở kéo lên/kéo xuống rõ ràng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>).</li>
<li><strong>Tuân thủ giới hạn điện áp chân — tuyệt đối không nối điện lưới 220 V AC hay cảm biến 12 V/24 V trực tiếp vào chân UNO, và luôn chuyển mức tín hiệu 5 V khi sang chip 3,3 V!</strong> Trên Arduino UNO (<code>VCC = 5 V</code>), giới hạn tuyệt đối của ATmega328P là <code>&minus;0,5 V .. VCC + 0,5 V</code> (tối đa <code>5,5 V</code>, datasheet mục 28.1): đưa thẳng 12 V/24 V hay 220 V AC vào là cháy diode kẹp ESD và chết chip ngay. Khi cần dò điểm 0 điện lưới 220 V hoặc tín hiệu công nghiệp, bắt buộc dùng <strong>module cách ly quang (optocoupler)</strong> (không tự chạm điện lưới 220 V khi chưa có người hướng dẫn chuyên môn — hãy mô phỏng trước!). Còn khi bạn chuyển sang các chip 3,3 V như <strong>ESP32 hay STM32</strong> (<code>VCC = 3,3 V</code>), ngay cả tín hiệu <code>5 V</code> cũng vượt ngưỡng chịu đựng và bắt buộc phải qua cầu chia áp hoặc mạch chuyển mức logic (level shifter).</li>
<li><strong>Tĩnh điện (ESD) trên dây nút bấm dài:</strong> ngón tay chạm vào vỏ kim loại hay dây cắm dài có thể phóng xung tĩnh điện hàng ki-lô-vôn thẳng vào chân <code>INT0</code>. Trên mạch in thật, kỹ sư luôn thêm điện trở nối tiếp (<code>1–10 k&Omega;</code>), tụ lọc nhỏ hoặc diode chống sốc TVS ngay mép bo mạch.</li>
</ul></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thử mạch <code>INT0</code> bằng một sợi dây cắm thả nổi thay vì nút bấm có điện trở kéo lên.</strong> Nếu bạn viết <code>pinMode(2, INPUT)</code> (quên <code>INPUT_PULLUP</code>) rồi phẩy tay ngang chân D2 trên Arduino UNO thật, bộ đếm sẽ nhảy vọt hàng trăm xung mỗi giây do nhiễu điện trường 50 Hz trong phòng! Luôn dùng <code>INPUT_PULLUP</code> (nút bấm kéo xuống <code>GND</code>) hoặc điện trở kéo định mức.</p></div>

<h4>6.3 Bản đồ đa dòng chip: ngắt tiến hoá thế nào từ AVR lên STM32 và ESP32?</h4>
<p>Toàn bộ kỷ luật bạn vừa nắm vững — ISR cực ngắn, <code>volatile</code>, vùng găng nguyên tử và hàng đợi SPSC — áp thẳng sang các chip 32 bit công nghiệp, kèm 3 nâng cấp phần cứng bạn sẽ gặp ở Chương 11 và 12:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR / ATmega328P (8 bit, đơn lõi)</div><div class="lz-nsub">Mặc định không lồng ngắt (<code>I = 0</code> trong <code>SREG</code>). Ngay cả phép đọc 16 bit và 32 bit cũng cần <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>. Mọi chân GPIO đều có <code>PCINT</code>, còn <code>INT0/INT1</code> nằm ở D2/D3.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">STM32 / ARM Cortex-M (32 bit, đơn lõi — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">bài 12.1</a>)</div><div class="lz-nsub">Bộ điều khiển ngắt <strong>NVIC</strong> (Nested Vectored Interrupt Controller) tự động cất 8 thanh ghi lõi bằng phần cứng và hỗ trợ <strong>độ ưu tiên chiếm quyền</strong> (ngắt báo sự cố động cơ ưu tiên cao có thể cắt ngang ngắt UART ưu tiên thấp!). Vùng găng lưu/khôi phục <code>PRIMASK</code> (tắt mọi ngắt) hoặc <code>BASEPRI</code> (chỉ chặn ngắt mức thấp hơn). Phép đọc/ghi 32 bit thẳng hàng là nguyên tử, nhưng RMW vẫn cần vùng găng hoặc lệnh <code>LDREX/STREX</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 (32 bit, hai lõi + FreeRTOS — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4</a>)</div><div class="lz-nsub">Hai điểm khác biệt sống còn: (1) hàm ISR bắt buộc gắn nhãn <code>IRAM_ATTR</code> để mã nằm trong RAM nội nhanh (không nằm trên Flash SPI ngoài — vốn bị tạm ngắt khi ghi Flash/OTA!). (2) Tắt ngắt trên Lõi 0 <strong>KHÔNG</strong> làm dừng Lõi 1 — nên vùng găng phải dùng khoá xoay (spinlock <code>portENTER_CRITICAL_ISR(&amp;mux)</code>) và truyền dữ liệu từ ISR sang task dùng hàng đợi FreeRTOS <code>xQueueSendFromISR()</code>!</div></div></div>
</div>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Bạn có thể biên dịch và chạy ngay cả 5 chương trình mô phỏng C và Node.js trên máy Mac, Linux hoặc Windows (có trình biên dịch <code>cc</code> / GCC / Clang và Node 22+) ngay tại thư mục dự án — chưa cần bất kỳ bo mạch phần cứng nào:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr.c -lm
./chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read.c -lm
./chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco.c -lm
./chay/emb-7-3-ngat-isr/03-dua-du-lieu-rmw-va-xoaco

cc -std=c11 -Wall -Wextra -Werror -O2 -o chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree.c -lm
./chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree

node chay/emb-7-3-ngat-isr/05-chong-bao-ngat-va-debounce-isr.mjs</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn <strong>chưa cần bo mạch thật</strong> để chạy thử trọn vẹn dây chuyền ngắt chuẩn sản phẩm gồm Timer1 CTC <code>10 ms</code>, ngắt nút bấm <code>INT0</code> tự khoá mặt nạ chống bão, đọc 32 bit nguyên tử lưu/khôi phục <code>SREG</code> và đúng bộ đệm vòng SPSC của Demo 04. Mở ngay các trình mô phỏng trên trình duyệt sau:</p>

<h4>A. Wokwi (Arduino UNO: Timer1 10 ms + <code>INT0</code> tự khoá chống bão + Bộ đệm vòng SPSC — không cần đăng nhập)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (tạo dự án mới chạy ngay không cần đăng nhập; chỉ khi lưu/chia sẻ mới cần tài khoản). Nhấn nút <code>+</code> thêm một <strong>Pushbutton</strong> (nút bấm), hai <strong>LED</strong> (xanh lá và vàng) cùng hai <strong>Resistor 330 &Omega;</strong>, rồi nối dây theo bảng:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân linh kiện</th><th>Nối tới UNO</th><th>Vai trò trong kiến trúc ngắt</th></tr></thead>
<tbody>
<tr><td>Nút bấm (Pushbutton)</td><td>Cặp chân chéo nhau</td><td><strong><code>D2</code> (<code>PD2 / INT0</code>)</strong> và <code>GND</code></td><td>Kích ngắt ngoài mức tích cực LOW (<code>INPUT_PULLUP</code>); tự khoá <code>EIMSK</code> 50 ms khi nhấn</td></tr>
<tr><td>LED xanh + 330 &Omega;</td><td>Anode (+) &rarr; 330 &Omega; &rarr; chân; Cathode (&minus;)</td><td><strong><code>D13</code> (<code>PB5</code>)</strong> và <code>GND</code></td><td>Đảo trạng thái trong <code>loop()</code> mỗi khi rút ra 1 sự kiện từ bộ đệm vòng SPSC</td></tr>
<tr><td>LED vàng + 330 &Omega;</td><td>Anode (+) &rarr; 330 &Omega; &rarr; chân; Cathode (&minus;)</td><td><strong><code>D8</code> (<code>PB0</code>)</strong> và <code>GND</code></td><td>Nhịp tim 500 ms dùng bản chụp nguyên tử <code>tick_10ms</code> — chứng minh <code>loop()</code> không bị treo!</td></tr>
</tbody>
</table>
<p>Dán đoạn mã firmware dưới đây vào Wokwi (<em>đoạn này chạy trên Wokwi/board thật — hai hàm bộ đệm vòng SPSC giống hệt Demo 04 ở trên, và ta dùng <code>attachInterrupt()</code> kết hợp trực tiếp <code>EIMSK</code>/<code>EIFR</code> để không đụng độ linker với nhân Arduino</em>):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Timer1 CTC 10 ms + INT0 tu khoa mat na + Bo dem vong SPSC + Vung gang SREG
#include &lt;avr/interrupt.h&gt;

#define RB_SIZE 16u
#define RB_MASK (RB_SIZE - 1u)
#define COMPILER_BARRIER() __asm__ volatile("" ::: "memory")

struct IrqEvent {
  uint32_t timestamp_ms;
  uint8_t  event_id;
};

struct SpscRingBuf {
  IrqEvent          buf[RB_SIZE];
  volatile uint8_t  head;
  volatile uint8_t  tail;
  volatile uint16_t dropped;
};

// Khai bao prototype thu cong ben duoi struct tranh loi tu sinh prototype cua Arduino ("was not declared in this scope")
static bool rb_push_from_isr(struct SpscRingBuf *rb, struct IrqEvent ev);
static bool rb_pop_in_loop(struct SpscRingBuf *rb, struct IrqEvent *out);

static SpscRingBuf       g_rb;
static volatile uint32_t g_ticks_10ms = 0u;
static volatile uint8_t  g_int0_lockout_ticks = 0u;
static volatile uint8_t  g_next_id = 0u;

static bool rb_push_from_isr(struct SpscRingBuf *rb, struct IrqEvent ev) {
  uint8_t h = rb-&gt;head;
  uint8_t next_h = (uint8_t)((h + 1u) &amp; RB_MASK);
  if (next_h == rb-&gt;tail) {
    rb-&gt;dropped++;
    return false;
  }
  rb-&gt;buf[h] = ev;
  COMPILER_BARRIER();
  rb-&gt;head = next_h;
  return true;
}

static bool rb_pop_in_loop(struct SpscRingBuf *rb, struct IrqEvent *out) {
  uint8_t t = rb-&gt;tail;
  if (t == rb-&gt;head) return false;
  *out = rb-&gt;buf[t];
  COMPILER_BARRIER();
  rb-&gt;tail = (uint8_t)((t + 1u) &amp; RB_MASK);
  return true;
}

// Ham doc nguyen tu an toan long nhau bang luu/khoi phuc SREG (giong Demo 02 &amp; 03!)
static uint32_t read_ticks_atomic(void) {
  uint8_t sreg = SREG;
  cli();
  uint32_t snap = g_ticks_10ms;
  SREG = sreg;
  return snap;
}

static uint16_t read_dropped_atomic(void) {
  uint8_t sreg = SREG;
  cli();
  uint16_t snap = g_rb.dropped;
  SREG = sreg;
  return snap;
}

// ISR 1: Ngat Timer1 CTC dung 10.00 ms (mo lai INT0 sau 50 ms khoa chong bao)
ISR(TIMER1_COMPA_vect) {
  g_ticks_10ms++;
  if (g_int0_lockout_ticks &gt; 0u) {
    g_int0_lockout_ticks--;
    if (g_int0_lockout_ticks == 0u) {
      EIFR  = (1u &lt;&lt; INTF0);   // xoa co doi phat sinh trong luc khoa
      EIMSK |= (1u &lt;&lt; INT0);   // bat lai INT0 sach se
    }
  }
}

// ISR 2: Ngat nut bam chong bao (khong Serial, khong delay, tu tat mat na!)
void onButtonFall() {
  EIMSK &amp;= (uint8_t)~(1u &lt;&lt; INT0); // tat ngay mat na INT0 chong doi va chong bao ngat
  g_int0_lockout_ticks = 5u;       // 5 * 10 ms = 50 ms khoa bang phan cung
  g_next_id++;
  IrqEvent ev = { g_ticks_10ms * 10u, g_next_id };
  rb_push_from_isr(&amp;g_rb, ev);
}

static void timer1_10ms_init(void) {
  uint8_t sreg = SREG;
  cli();
  TCCR1A = 0u;
  TCCR1B = 0u;
  TCNT1  = 0u;
  OCR1A  = 2499u;                  // 16 MHz / 64 = 250 kHz -&gt; 2500 tick = 10.00 ms
  TIFR1  = (1u &lt;&lt; OCF1A);
  TIMSK1 = (1u &lt;&lt; OCIE1A);
  TCCR1B = (1u &lt;&lt; WGM12) | (1u &lt;&lt; CS11) | (1u &lt;&lt; CS10); // CTC Mode 4, N = 64
  SREG = sreg;
}

void setup() {
  Serial.begin(115200);
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(8, OUTPUT);
  g_rb.head = 0u; g_rb.tail = 0u; g_rb.dropped = 0u;

  timer1_10ms_init();
  attachInterrupt(digitalPinToInterrupt(2), onButtonFall, FALLING);
  Serial.println(F("Ready: press button on D2 (INT0) — storm-proof SPSC queue active!"));
}

void loop() {
  static uint32_t last_hb_tick = 0u;
  static bool led_event = false;
  static bool led_hb = false;

  // 1) Rut het su kien trong hang doi o ngoai ISR (goi Serial thoai mai o day!)
  IrqEvent ev;
  while (rb_pop_in_loop(&amp;g_rb, &amp;ev)) {
    led_event = !led_event;
    digitalWrite(13, led_event ? HIGH : LOW);
    Serial.print(F("Event #")); Serial.print(ev.event_id);
    Serial.print(F(" | t="));   Serial.print(ev.timestamp_ms);
    Serial.print(F(" ms | dropped=")); Serial.println(read_dropped_atomic());
  }

  // 2) Nhip tim 500 ms dung ban chup nguyen tu 32-bit (khong dung delay!)
  uint32_t now_ticks = read_ticks_atomic();
  if ((uint32_t)(now_ticks - last_hb_tick) &gt;= 50u) {
    last_hb_tick = now_ticks;
    led_hb = !led_hb;
    digitalWrite(8, led_hb ? HIGH : LOW);
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> Ngay khi bấm chạy, LED vàng ở chân <code>D8</code> chớp đều đặn mỗi <code>500 ms</code> nhờ bộ đếm <code>Timer1</code> 10 ms đọc nguyên tử. Mỗi lần bạn nhấn nút trên chân <code>D2</code> (dù linh kiện <code>wokwi-pushbutton</code> của Wokwi mặc định đã mô phỏng độ dội tiếp điểm cơ khí thật khi bỏ trống thuộc tính <code>bounce</code>; bạn có thể thêm <code>"bounce": "0"</code> trong <code>diagram.json</code> nếu muốn tắt độ dội để so sánh!), LED xanh ở <code>D13</code> chỉ đảo gọn gàng <strong>đúng 1 lần cho mỗi cú nhấn</strong> và Serial Monitor in ra 1 dòng kèm mốc thời gian chuẩn xác (<code>Event #1 | t=... ms | dropped=0</code>). Giờ hãy thử thí nghiệm cực đã: chèn tạm <code>delay(3000);</code> vào cuối <code>loop()</code> rồi bấm nút nhanh <strong>5 lần</strong> trong lúc <code>loop()</code> đang đứng hình — ngay khi <code>loop()</code> tỉnh lại, cả 5 sự kiện tuôn ra đủ theo đúng thứ tự FIFO với mốc mili-giây gốc được bộ đệm vòng SPSC giữ trọn vẹn! (Nếu bấm quá 15 lần trong 3 giây đó, bạn sẽ thấy chỉ số <code>dropped</code> tăng lên minh bạch mà hệ thống không hề treo.)</p>

<h4>B. Falstad (mạch lọc chống dội RC cho chân ngắt — không cần đăng nhập)</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (chạy trực tiếp không cần tài khoản) để thấy lọc phần cứng bảo vệ chân ngắt: nối nguồn <code>5 V</code> qua điện trở kéo lên <code>10 k&Omega;</code> vào một nút chung, nối công tắc từ nút đó xuống <code>GND</code>, rồi mắc thêm tụ <code>100 nF</code> song song từ nút xuống <code>GND</code> (hằng số thời gian <code>&tau; = R &times; C = 1 ms</code> như <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>). Bật <em>View in Scope</em> rồi nhấp nhanh công tắc — các gai dội vi giây biến thành một đường cong mượt duy nhất!</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Đo thời gian chạy xấu nhất của ISR (WCET — Worst-Case Execution Time) bằng chân GPIO và logic analyzer.</strong> Kỹ sư kéo một chân gỡ lỗi lên mức HIGH ở dòng đầu ISR và hạ LOW ở dòng cuối, rồi đo bề rộng xung trên máy phân tích logic (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>) lúc tải nặng nhất để bảo đảm tổng tải <code>U_ISR</code> nằm xa ngưỡng nguy hiểm (thường chỉ vài phần trăm cho các ngắt định kỳ).</li>
<li><strong>Tách cứng ISR và Tác vụ xử lý (Deferred Interrupt Processing).</strong> Trong firmware thương mại (dù chạy trần hay chạy FreeRTOS), ISR hầu như không bao giờ phân tích gói tin, ghép chuỗi hay gọi driver có chờ. ISR chỉ chép thanh ghi phần cứng vào bộ đệm vòng hoặc gọi <code>xQueueSendFromISR()</code> / <code>vTaskNotifyGiveFromISR()</code> để đánh thức task chuyên trách làm phần nặng.</li>
<li><strong>Phân tích tĩnh &amp; bảng kiểm duyệt mã nguồn (MISRA C / code review).</strong> Mọi Pull Request có đụng tới <code>ISR(...)</code> đều phải qua 4 điểm kiểm bắt buộc: (1) mọi biến dùng chung đều là <code>volatile</code>, (2) mọi thao tác nhiều byte hay RMW đều nằm trong vùng găng an toàn lồng nhau (<code>ATOMIC_RESTORESTATE</code> / <code>PRIMASK</code> / spinlock), (3) không có lệnh chờ, <code>printf</code> hay cấp phát động trong ISR, và (4) chân ngắt ngoài có bảo vệ chống thả nổi và chống bão ngắt.</li>
<li><strong>Chống nhiễu từ tầng phần cứng trước.</strong> Bo mạch công nghiệp không bao giờ đưa thẳng chân ngắt vi điều khiển ra giắc cắm bên ngoài: luôn có tầng lọc RC, cổng Schmitt trigger, optocoupler cách ly và diode chống tĩnh điện ESD chắn trước silic để lỗi đấu dây không làm treo firmware.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Mình đã khai báo <code>volatile uint32_t counter;</code> dùng chung giữa ISR và <code>main()</code> trên vi điều khiển 8 bit. Vậy đọc <code>counter</code> trong <code>main()</code> đã an toàn tuyệt đối chưa? Vì sao?”</strong><br><em>Gợi ý trả lời:</em> Chưa! <code>volatile</code> chỉ cấm trình biên dịch cất đệm <code>counter</code> trong thanh ghi CPU — nó đảm bảo <em>tính nhìn thấy (visibility)</em>, chứ KHÔNG đảm bảo <em>tính nguyên tử (atomicity)</em>. Trên chip 8 bit (như ATmega328P), đọc số 32 bit mất 4 lệnh <code>LDS</code> tách rời. Nếu ISR nhảy vào giữa chừng đúng lúc <code>counter</code> nhảy từ <code>0x0000FFFF</code> lên <code>0x00010000</code>, <code>main()</code> sẽ đọc ra số bị xé đôi sai lệch (<code>0x0001FFFF</code>). Phải sao chép <code>counter</code> sang biến cục bộ bên trong một vùng găng cực ngắn có lưu và khôi phục <code>SREG</code> (hoặc <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>).</li>
<li><strong>“Vì sao gọi <code>Serial.print()</code> trong ISR Arduino rất nguy hiểm dù lúc thử nhanh đôi khi thấy nó vẫn chạy?”</strong><br><em>Gợi ý trả lời:</em> <code>Serial</code> của Arduino đẩy ký tự vào bộ đệm vòng TX 64 byte và dùng ngắt truyền UART (<code>USART_UDRE_vect</code>) để xả từng byte ra dây. Bên trong ISR, ngắt toàn cục đã bị tắt (<code>I = 0</code> trên AVR). Vài lần in ngắn đầu tiên vẫn lọt nhanh khi bộ đệm còn trống, nhưng ngay khi bộ đệm đầy 64/64 byte, lõi Arduino AVR (<code>HardwareSerial::write()</code>) phát hiện bit <code>I == 0</code> trong <code>SREG</code> và tự đứng poll cờ <code>UDRE0</code> rồi gọi <code>_tx_udr_empty_irq()</code> bằng tay. Mạch không treo hẳn, nhưng ISR bị chặn ~1 ms cho mỗi byte ở 9600 baud (hàng chục ms với <code>I = 0</code>), làm trễ mọi ngắt khác, làm <code>millis()</code> trôi và dễ tràn rớt byte UART RX — còn với driver UART ngắt tự viết không có nhánh poll, bộ đệm đầy sẽ gây treo hẳn (deadlock).</li>
<li><strong>“Một hàm tiện ích dùng lại bọc vùng găng bằng <code>noInterrupts()</code> ở đầu và <code>interrupts()</code> ở cuối ẩn chứa lỗi gì, và sửa thế nào?”</strong><br><em>Gợi ý trả lời:</em> Nếu một hàm khác ở tầng ngoài đang tắt ngắt cho vùng găng của chính nó rồi gọi vào hàm tiện ích này, lệnh <code>interrupts()</code> vô điều kiện ở cuối hàm phụ sẽ bật ngắt toàn cục sớm hơn dự kiến, làm nửa sau của vùng găng bên ngoài mất sạch bảo vệ. Cách sửa chuẩn là lưu trạng thái ngắt cũ trước khi tắt rồi khôi phục lại đúng trạng thái đó khi thoát: <code>uint8_t sreg = SREG; cli(); ... SREG = sreg;</code> (hoặc <code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code> trên AVR, lưu <code>PRIMASK</code> trên ARM Cortex-M).</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Nền tảng đã học trước:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Tụ điện &amp; lọc RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Mức logic &amp; điện trở kéo</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 Khởi động &amp; bảng vector ngắt</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">6.1 C nhúng &amp; volatile</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Stack, heap &amp; 2 KB RAM</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Kiểm thử firmware trên máy tính</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Timer phần cứng &amp; PWM</a>.</li>
<li><strong>Mở đường cho các bài tiếp theo:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog &amp; tự hồi phục khi treo</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Chế độ ngủ &amp; đánh thức bằng ngắt</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">10.1 Bộ đệm &amp; khung UART</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4 Máy phân tích logic</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4 FreeRTOS queue &amp; spinlock</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 NVIC</a> &middot; <a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a> (đồng thời &amp; khoá).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Khảo sát ảnh hưởng của tốc độ baud lên thời gian bị chặn của Serial trong ISR:</strong> mở <code>chay/emb-7-3-ngat-isr/01-ngan-xep-ngat-va-ngan-sach-isr.c</code>, trong hàm <code>mo_phong_chan_serial_tx()</code> đổi mẫu số baud từ <code>9600.0</code> sang <code>115200.0</code> và giảm <code>ISR_PERIOD_MS</code> từ <code>5.0</code> xuống <code>1.0</code> (chuỗi xung 1 kHz). Biên dịch lại và chạy: ở 115200 baud, UART kịp xả bao nhiêu byte mỗi mili-giây, và bộ đệm 64 byte vẫn bắt đầu bị chặn ở đúng lần gọi thứ mấy?</li>
<li><strong>Tạo lỗi đọc xé đôi sụt về <code>0x00000000</code>:</strong> mở <code>chay/emb-7-3-ngat-isr/02-doc-xe-doi-torn-read.c</code> và xem hàm <code>main_doc_32bit()</code>. Giả sử trình biên dịch đọc các byte cao <em>trước</em> (<code>i = 3</code> lùi về <code>0</code>) trong khi <code>0x0000FFFF &rarr; 0x00010000</code> xảy ra sau 2 byte. Trong một bản sao của hàm đó, sửa <strong>hai</strong> chỗ: đảo chiều vòng lặp (<code>for (int i = 3; i &gt;= 0; i--)</code>) <em>và</em> đổi điều kiện chen ngắt thành <code>if (4 - i == isr_chen_sau_byte)</code> — để ISR vẫn chen vào đúng sau 2 byte đã đọc (<code>b3</code>, <code>b2</code>). Biên dịch lại và xem con số <code>65535</code> rơi thẳng xuống <code>0x00000000</code> (<code>0</code>)! (Nếu chỉ đảo vòng lặp mà giữ nguyên <code>i + 1 == isr_chen_sau_byte</code>, ISR sẽ chen vào lúc <code>i == 1</code>, tức sau <strong>3</strong> byte: bạn đọc được <code>b3=00, b2=00, b1=FF</code> (cũ) và <code>b0=00</code> (mới), ra <code>0x0000FF00</code> (<code>65280</code>) — vẫn là đọc xé đôi nhưng là một kiểu khác. Dòng đó cũng sẽ in con số <code>+... xung</code> rất lớn như <code>+4294901761</code>, vì chương trình trừ bằng số học không dấu 32-bit mà giá trị bị xé giờ lại <em>nhỏ hơn</em> 65535.)</li>
<li><strong>Tăng gấp đôi sức chứa bộ đệm vòng SPSC an toàn:</strong> trong <code>chay/emb-7-3-ngat-isr/04-bo-dem-vong-spsc-lockfree.c</code>, đổi <code>#define RB_SIZE 16u</code> thành <code>32u</code> (giữ luỹ thừa của 2 để <code>RB_MASK</code> tự thành <code>31u</code>). Biên dịch lại và chạy: kiểm tra Đợt 1 nhận vào bao nhiêu sự kiện và xác nhận <code>dropped</code> giảm về <code>0</code>.</li>
<li><strong>Chứng minh hàng đợi SPSC chịu được <code>loop()</code> treo 3 giây trên Wokwi:</strong> chạy mạch Wokwi ở mục <code>🔌</code>, xác nhận bấm bình thường cho đúng 1 sự kiện mỗi cú nhấn, sau đó thêm tạm <code>delay(3000);</code> vào cuối <code>loop()</code> rồi bấm nút nhanh 5 lần trong lúc <code>loop()</code> đang đứng hình. Quan sát đủ cả 5 sự kiện tuôn ra đúng thứ tự FIFO ngay khi <code>loop()</code> chạy tiếp!</li>
</ol>
<p><strong>Đạt khi:</strong> bản sửa <code>01</code> in ra UART xả <code>11</code> byte mỗi <code>1,0 ms</code> ở 115200 baud và bắt đầu bị chặn (<code>~1,0 ms</code>) ở <code>Lan 5</code> (vì <code>24 &gt; 11</code>); bản đảo chiều đọc ở <code>02</code> (vòng <code>i = 3…0</code> cùng điều kiện <code>4 - i == isr_chen_sau_byte</code>) in ra <code>0x00000000 (0)</code> khi không có <code>cli()</code> và giữ đúng <code>65535</code> khi có <code>cli()</code>; bản <code>RB_SIZE = 32u</code> của <code>04</code> in <code>Nhan vao: 18 | Tran bi bo (dropped): 0</code>; và Wokwi giữ đủ trọn vẹn cả 5 lần bấm trong lúc <code>loop()</code> bị treo 3 giây.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ISR — Interrupt Service Routine (hàm phục vụ ngắt)</span><span class="v">Hàm cực ngắn được phần cứng gọi nhảy qua bảng vector khi có sự kiện, cất ngữ cảnh, ghi nhận dữ liệu rồi trả về bằng <code>RETI</code>.</span></div>
<div class="kv"><span class="k">IVT — Interrupt Vector Table (bảng vector ngắt)</span><span class="v">Bảng địa chỉ cố định ở đầu Flash ánh xạ từng nguồn ngắt phần cứng (<code>INT0</code>, <code>TIMER1_COMPA</code>…) tới hàm ISR tương ứng.</span></div>
<div class="kv"><span class="k"><code>volatile</code> (biến dễ biến đổi)</span><span class="v">Từ khoá C ép mọi thao tác đọc/ghi chạm thẳng RAM (đảm bảo tính nhìn thấy); bắt buộc cho biến dùng chung với ISR nhưng <em>không</em> tạo tính nguyên tử.</span></div>
<div class="kv"><span class="k">Torn Read / Torn Write (đọc/ghi xé đôi)</span><span class="v">Lỗi hỏng dữ liệu khi ISR xen giữa phép đọc/ghi biến nhiều byte trên bus hẹp hơn (ví dụ 32 bit trên AVR 8 bit), trộn byte cũ với byte mới.</span></div>
<div class="kv"><span class="k">Read-Modify-Write Race (lỗi đua đọc-sửa-ghi)</span><span class="v">Lỗi mất cập nhật khi <code>loop()</code> đọc một biến (dù chỉ 1 byte), bị ISR sửa biến đó xen ngang, rồi ghi đè giá trị cũ trở lại SRAM.</span></div>
<div class="kv"><span class="k">Critical Section (vùng găng — <code>SREG</code> / <code>ATOMIC_BLOCK</code>)</span><span class="v">Đoạn mã siêu ngắn chạy trong lúc tạm tắt ngắt và khôi phục đúng thanh ghi <code>SREG</code> cũ khi thoát để đảm bảo tính nguyên tử và an toàn lồng nhau.</span></div>
<div class="kv"><span class="k">SPSC Ring Buffer (bộ đệm vòng một ghi – một đọc)</span><span class="v">Hàng đợi vòng FIFO với một bên ghi (ISR sửa <code>head</code>) và một bên đọc (<code>loop()</code> sửa <code>tail</code>), xếp hàng chuỗi sự kiện dồn dập mà không mất dữ liệu.</span></div>
<div class="kv"><span class="k">Interrupt Storm / Livelock (bão ngắt / bế tắc)</span><span class="v">Tình trạng nhiễu chân hoặc dội nút kích ISR dồn dập khiến tải CPU chạm 100% và vòng <code>loop()</code> bị đóng băng hoàn toàn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khi có ngắt trên ATmega328P, silic chạy nốt lệnh máy hiện tại, đẩy <code>PC</code> xuống stack, hạ bit ngắt toàn cục <code>I = 0</code> trong <code>SREG</code> và nhảy qua IVT; đoạn dạo đầu <code>ISR()</code> do trình biên dịch sinh sẽ cất <code>SREG</code> và thanh ghi, cuối cùng <code>RETI</code> rút <code>PC</code> và bật lại <code>I = 1</code>.</li>
<li>Giữ mọi ISR cực ngắn (chụp dữ liệu, tăng bộ đếm/cờ hoặc đẩy vào bộ đệm vòng) — tuyệt đối không gọi <code>delay()</code> (treo vĩnh viễn), <code>Serial.print()</code> (chặn hàng chục ms khi bộ đệm TX 64 byte đầy, làm trễ mọi ngắt khác, trôi <code>millis()</code> và dễ rớt byte RX — hoặc treo hẳn trên driver tự viết không poll), hay <code>malloc()</code>/<code>String</code> (làm hỏng heap) trong ISR.</li>
<li><code>volatile</code> bắt buộc để trình biên dịch nhìn thấy thay đổi trên mọi biến dùng chung với ISR, nhưng nó <strong>không bao giờ</strong> làm phép đọc nhiều byte hay phép Đọc-Sửa-Ghi (<code>pending--</code>, <code>PORTB |= ...</code>) trở nên nguyên tử.</li>
<li>Bảo vệ mọi phép chụp biến nhiều byte, cập nhật RMW và truy cập thanh ghi 16 bit Timer1 bằng vùng găng siêu nhỏ có <strong>lưu và khôi phục <code>SREG</code></strong> (<code>ATOMIC_BLOCK(ATOMIC_RESTORESTATE)</code>), không dùng <code>noInterrupts()/interrupts()</code> trần trong hàm phụ.</li>
<li>Dùng <strong>Bộ đệm vòng SPSC</strong> cỡ luỹ thừa của 2 để chuyển chuỗi sự kiện dồn dập từ ISR sang <code>loop()</code>, đồng thời bảo vệ chân ngắt ngoài bằng điện trở kéo, cách ly/lọc điện và tự khoá <code>EIMSK</code> + Timer mở lại chống dội và bão ngắt.</li>
<li>Cùng kỷ luật này áp thẳng lên chip 32 bit chuyên nghiệp: STM32 bổ sung bộ ưu tiên NVIC và <code>PRIMASK</code>/<code>BASEPRI</code>, còn ESP32 hai lõi yêu cầu thêm <code>IRAM_ATTR</code>, khoá xoay <code>portMUX</code> và hàng đợi FreeRTOS <code>FromISR</code>.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chương 7, 11, 12 và mục 15.3: bảng vector ngắt chính thức, bit I trong SREG, thanh ghi INT0/INT1 &amp; PCINT (EICRA/EIMSK/EIFR/PCICR) và lưu ý chốt TEMP 16 bit của Timer1.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Tài liệu phần cứng chính thức Arduino UNO Rev3</span><span class="lc-sub">Sơ đồ chân chính hãng xác nhận hai chân ngắt ngoài D2 (INT0), D3 (INT1) và ánh xạ đầy đủ các cổng PB/PC/PD cho ngắt đổi chân PCINT.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Chuyện gì thực sự xảy ra trên Sao Hoả? — Mars Pathfinder (1997)</span><span class="lc-sub">Bài phân tích gốc kinh điển của Mike Jones về lỗi đảo ngược ưu tiên, chiếm khoá tài nguyên chung và watchdog reset trên tàu đổ bộ NASA Pathfinder.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn lập trình Espressif ESP-IDF (ESP32)</span><span class="lc-sub">Tài liệu chính hãng về quy tắc ngắt trên chip hai lõi: đặt ISR trong IRAM_ATTR, vùng găng spinlock portMUX và các hàm FreeRTOS FromISR.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Chạy ngay firmware Timer1 10 ms + INT0 tự khoá chống bão + bộ đệm vòng SPSC của bài học trên trình duyệt và thử bấm dồn lúc loop() đứng hình.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Watchdog timers and recovering from hangs|||7.4 — Watchdog và tự hồi phục khi treo",
      slug: "emb-7-4-watchdog",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc Watchdog Timer trong silic: bộ dao động 128 kHz độc lập, thanh ghi WDTCSR và khoá an toàn 4 chu kỳ WDCE, tránh bẫy bootloop 16 ms và cho chó ăn sai trong Timer ISR, áp dụng Task Heartbeat Bitmap và Windowed Watchdog, lưu hộp đen sự cố trong SRAM .noinit có CRC-16 kết hợp Safe Mode bảo vệ EEPROM.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Watchdog timers</span>
<h2>A watchdog timer is a hardware dead-man’s switch inside silicon — feed it only when real work succeeds, and record why the chip restarted</h2>
<p class="lead">What happens when a microcontroller mounted on a rooftop or sealed inside a junction box freezes at 2 a.m. with nobody there to press Reset? In this lesson you will learn how a hardware <strong>Watchdog Timer (WDT)</strong> detects hangs and reboots the chip automatically, where to “feed” it safely without hiding real bugs, and how to preserve crash clues across a reboot without wearing out EEPROM or leaving loads running unsafely.</p>

<h3>0. Why embedded devices need a hardware watchdog — nobody is standing next to the Reset button</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">Already touched in IOT102 8.3</a> (which introduced the idea of a watchdog-style safety check) and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a> (which showed the <code>WDRF</code> reset flag in <code>MCUSR</code>). Here we go all the way down to the silicon registers, failure modes, and production recovery architecture.</p>
<p><strong>Everyday analogy.</strong> Think of the <strong>dead-man’s switch</strong> on a locomotive train: as long as the driver is awake and periodically presses the pedal, the train glides along normally. If the driver faints and stops pressing, a countdown expires and the train automatically slams the emergency brakes. A <strong>Watchdog Timer (WDT)</strong> works the same way — imagine a strict guard dog with a kitchen timer: while your firmware is healthy, it periodically “feeds” (<em>pets</em> or <em>kicks</em>) the dog to reset the timer back to zero; the instant your firmware freezes in an infinite loop or waits forever on a stuck sensor bus, nobody feeds the dog, the timer hits zero, and the dog pulls the chip’s hardware <code>RESET</code> line to reboot the system cleanly.</p>
<p>You run into this exact need everywhere in projects, home hardware, and backend engineering:</p>
<ul>
<li><strong>School IOT102 &amp; rooftop weather station.</strong> A sensor wire picks up a power spike from a nearby pump, an I2C bus (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">lesson 10.2</a>) hangs mid-transaction, and your <code>while (!done)</code> loop freezes forever. If the board is mounted inside a ceiling junction box or on a rooftop, nobody is climbing a ladder at 2 a.m. to press the physical Reset button.</li>
<li><strong>Node.js &amp; Docker parallel (cuongthai.com).</strong> On your <a href="/courses/nodejs">Node.js</a> / <a href="/courses/docker">Docker</a> VPS running <code>cuongthai.com</code>, Docker’s <code>HEALTHCHECK</code> with <code>restart: unless-stopped</code> (or <code>systemd</code>’s <code>WatchdogSec=</code>) monitors your web server from outside and restarts the container if the Node.js event loop stops responding. A bare microcontroller has <em>no external operating system</em> watching over it — so chip makers etch a completely independent countdown timer right into the silicon!</li>
<li><strong>Everyday appliances &amp; spacecraft.</strong> Home Wi-Fi routers, washing machines, automotive engine controllers (ECUs), and interplanetary landers all rely on hardware watchdogs so a rare software glitch or cosmic-ray bit flip never turns a device into a permanent brick.</li>
</ul>

<h3>1. Inside the chip: how the ATmega328P Watchdog Timer works in silicon</h3>
<p>Open Section 10.8 (<em>Watchdog Timer</em>) and Section 10.9 (<em>Register Description</em> — <code>MCUSR</code> and <code>WDTCSR</code>) of the Microchip ATmega328P datasheet (<code>Atmel-7810</code> rev. 7810D) and look at the single most important hardware guarantee: the ATmega328P Watchdog Timer is clocked by its own <strong>dedicated internal 128 kHz RC oscillator</strong>, completely separate from the 16 MHz crystal driving the CPU! What if a mechanical shock cracks the 16 MHz crystal or a bad clock switch stalls the CPU? Because the 128 kHz watchdog oscillator keeps ticking independently, the WDT still counts down and rescues the chip.</p>
<p><strong>Trade-off to remember:</strong> unlike a quartz crystal, an internal RC oscillator drifts noticeably with supply voltage (<code>VCC</code>) and temperature. The datasheet timeout values (16 ms, 32 ms, 64 ms, …, 8 s at 128 kHz) are <em>typical</em> figures at 5 V and 25 °C — never cut your safety margin razor-thin.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Armed</span><span class="lz-t">Independent 128 kHz clock</span><span class="lz-d">The separate internal RC oscillator feeds a programmable prescaler (<code>WDP3:0</code>), setting a nominal timeout between <code>16 ms</code> and <code>8.192 s</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Healthy</span><span class="lz-t">Firmware executes <code>wdr</code></span><span class="lz-d">When real work finishes, firmware executes the single AVR machine instruction <code>WDR</code> (<code>wdt_reset()</code>), zeroing the watchdog counter before it overflows.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Hang</span><span class="lz-t">Feed stops arriving</span><span class="lz-d">A stuck bus, deadlock, or runaway interrupt prevents the main supervisor from reaching <code>wdt_reset()</code>. The independent counter keeps climbing toward overflow.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Warning</span><span class="lz-t">Optional <code>WDT_vect</code> ISR</span><span class="lz-d">In dual mode (<code>WDIE=1, WDE=1</code>), the first timeout fires <code>ISR(WDT_vect)</code> and automatically clears <code>WDIE=0</code>, giving you microseconds to stamp a crash breadcrumb in <code>.noinit</code> SRAM.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Reset</span><span class="lz-t">Hardware Reset &amp; <code>WDRF=1</code></span><span class="lz-d">On System Reset timeout, silicon forces an internal reset, sets bit <code>WDRF</code> (bit 3) in <code>MCUSR</code>, puts all GPIO pins into Hi-Z input mode, and restarts at vector <code>0x0000</code> (or the Optiboot bootloader address on Arduino UNO because the <code>BOOTRST</code> fuse is programmed — which is why a bootloader can clear <code>MCUSR</code> before your sketch runs).</span></div>
<div class="lz-step"><span class="lz-k">Step 6 · Disarm early</span><span class="lz-t">Clear <code>WDRF</code> &amp; disable in <code>.init3</code></span><span class="lz-d">Because WDT stays <em>enabled at ~16 ms</em> after a WDT reset on ATmega328P, early startup code saves and clears <code>MCUSR</code>, then disables WDT before long <code>setup()</code> tasks begin.</span></div>
</div>

<h4>1.1 The <code>WDTCSR</code> register and its four operating modes</h4>
<p>On ATmega328P, the 8-bit <strong>Watchdog Timer Control Register (<code>WDTCSR</code>)</strong> controls everything: bit 7 is <code>WDIF</code> (interrupt flag), bit 6 is <code>WDIE</code> (interrupt enable), <strong>bit 5 is <code>WDP3</code></strong> (watch out — <code>WDP3</code> sits separated at bit 5 instead of next to <code>WDP2:0</code> at bits 2..0!), bit 4 is <code>WDCE</code> (Watchdog Change Enable), bit 3 is <code>WDE</code> (System Reset Enable), and bits 2..0 are <code>WDP2:0</code>. Assuming the hardware fuse <code>WDTON</code> is unprogrammed (default on Arduino UNO), the pair <code>(WDE, WDIE)</code> selects one of four modes:</p>
<table>
<thead><tr><th><code>WDE</code></th><th><code>WDIE</code></th><th>Operating Mode</th><th>Action on Timeout</th><th>Primary Engineering Use</th></tr></thead>
<tbody>
<tr><td><code>0</code></td><td><code>0</code></td><td><strong>Stopped</strong></td><td>None (counter off)</td><td>Default after Power-on Reset; lowest power when WDT is unused</td></tr>
<tr><td><code>0</code></td><td><code>1</code></td><td><strong>Interrupt Only</strong></td><td>Calls <code>ISR(WDT_vect)</code>, no reset</td><td>Periodic wake-up from deep power-down sleep (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>)</td></tr>
<tr><td><code>1</code></td><td><code>0</code></td><td><strong>System Reset</strong></td><td>Immediate hardware reset + sets <code>WDRF=1</code></td><td>Standard hang recovery (what <code>wdt_enable()</code> configures)</td></tr>
<tr><td><code>1</code></td><td><code>1</code></td><td><strong>Interrupt + System Reset</strong></td><td>1st timeout calls <code>ISR(WDT_vect)</code> and clears <code>WDIE=0</code>; 2nd timeout forces hardware reset</td><td><strong>“Last-gasp” black box:</strong> capture stage/uptime into <code>.noinit</code> SRAM right before reset!</td></tr>
</tbody>
</table>

<h4>1.2 The 4-cycle <code>WDCE</code> timed lock — and the classic 16 ms bootloop trap</h4>
<p>What if a wild pointer or electrical noise causes the CPU to jump randomly into memory and write a stray byte into <code>WDTCSR</code> — accidentally <em>turning off</em> the very safety net meant to catch crashes? To block stray writes, ATmega328P enforces a hardware <strong>4-cycle timed sequence</strong> to <strong>clear <code>WDE</code> (from <code>1</code> to <code>0</code>) or change prescaler bits <code>WDP3:0</code></strong>. Note a subtle hardware rule: <em>setting</em> <code>WDE</code> from <code>0</code> to <code>1</code> does <em>not</em> require <code>WDCE</code> — so if you try to enable WDT with a 2 s prescaler without unlocking <code>WDCE</code> first, silicon accepts <code>WDE = 1</code> and rejects the prescaler, accidentally arming System Reset at the default <code>~16 ms</code>!</p>
<ol>
<li>Save <code>SREG</code> and disable interrupts (<code>cli()</code>) so no ISR can steal clock cycles in the middle of the unlock window.</li>
<li>Call <code>wdt_reset()</code> (the <code>WDR</code> instruction) so a nearly expired counter cannot trip mid-change.</li>
<li>Write <code>1</code> to <strong>both <code>WDCE</code> and <code>WDE</code></strong> in a single write: <code>WDTCSR |= (1u &lt;&lt; WDCE) | (1u &lt;&lt; WDE);</code> — hardware opens a strict <strong>4-clock-cycle window</strong>.</li>
<li>Within <strong>4 CPU cycles</strong> (250 ns at 16 MHz!), write the new <code>WDTCSR</code> value with <code>WDCE = 0</code>. If an interrupt sneaks in or unoptimized code takes more than 4 cycles, hardware automatically clears <code>WDCE</code> and silently rejects the change!</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — the infinite 16 ms Watchdog Bootloop (forgetting <code>WDRF</code> or old bootloaders).</strong> Two hardware quirks on ATmega328P combine into a notorious brick-like loop: (1) right after a Watchdog System Reset, the WDT does <em>not</em> turn off — it stays enabled with its <strong>shortest timeout (~16 ms, <code>WDP = 0000</code>)</strong>; and (2) as long as bit <code>WDRF</code> in <code>MCUSR</code> remains <code>1</code>, silicon <strong>overrides <code>WDE</code> to <code>1</code></strong>, making it physically impossible to turn off the WDT! If your board has an older bootloader that waits 1–2 seconds for an upload without disabling WDT, or if your code forgets <code>MCUSR &amp;= ~(1u &lt;&lt; WDRF);</code> before calling <code>wdt_disable()</code>, the chip resets every 16 ms forever until you unplug power or reflash via ISP. (Modern Optiboot on UNO R3 disables WDT early, yet placing an early disarm function in <code>.init3</code> is mandatory professional practice.)</p></div>

<p><strong>C syntax note — what do <code>__attribute__((naked))</code> and <code>__attribute__((section(".init3")))</code> mean?</strong> On AVR-GCC, startup code runs sections <code>.init0</code> through <code>.init9</code> sequentially as one continuous chain of machine instructions before entering <code>main()</code> (recall <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a>). Placing a tiny disarm function in <code>.init3</code> runs it right after the stack pointer is set and <em>before</em> <code>.bss</code>/<code>setup()</code> begins. Adding <code>__attribute__((naked))</code> tells the compiler <em>not</em> to emit a <code>RET</code> instruction at the end (because <code>.init3</code> is fallen through into <code>.init4</code>, not called with <code>CALL</code> — a stray <code>RET</code> would pop garbage off an empty stack and crash!). Keep a <code>.init3</code> function strictly limited to simple register writes and avr-libc macros:</p>
<pre><code class="language-c">// Standard avr-libc pattern: capture MCUSR, clear WDRF, and disarm WDT before setup()
#include &lt;avr/io.h&gt;
#include &lt;avr/wdt.h&gt;
#include &lt;avr/interrupt.h&gt;

uint8_t g_saved_mcusr __attribute__((section(".noinit")));

void wdt_early_init(void) __attribute__((naked)) __attribute__((section(".init3")));
void wdt_early_init(void) {
  g_saved_mcusr = MCUSR;   // save reset flags before clearing
  MCUSR = 0u;              // MUST clear WDRF=0 before wdt_disable() can clear WDE!
  wdt_disable();           // runs timed 4-cycle sequence safely
}

// Manual bare-metal example: arm Dual Mode (Interrupt + Reset) for ~4 s (WDP3:0 = 1000)
// Requires -Os/-O2 (or inline assembly) so the two WDTCSR writes stay within 4 CPU cycles!
static void wdt_arm_dual_4s(void) {
  uint8_t sreg = SREG;
  cli();
  wdt_reset();
  WDTCSR |= (1u &lt;&lt; WDCE) | (1u &lt;&lt; WDE);                 // write #1: open 4-cycle unlock window
  WDTCSR  = (1u &lt;&lt; WDIE) | (1u &lt;&lt; WDE) | (1u &lt;&lt; WDP3);  // write #2: must land &lt;= 4 cycles later! (WDP3 = bit 5)
  SREG = sreg;
}</code></pre>
<p><strong>Important compiler warning (why <code>|=</code> followed by <code>=</code> can break at <code>-O0</code>):</strong> those two lines compile into two separate memory-mapped register writes, and the second write must execute within 4 CPU cycles of the first. If you compile without optimization (<code>-O0</code>), GCC can emit extra load/store instructions between them and exceed 4 cycles, causing hardware to ignore the change silently! <strong>In real projects, prefer avr-libc’s <code>wdt_enable()</code> and <code>wdt_disable()</code></strong> because they are implemented in hand-tuned AVR assembly to guarantee the 4-cycle timing regardless of compiler flags (and when configuring Dual Mode manually, compile with <code>-Os</code>/<code>-O2</code> or use inline assembly). <em>(This AVR snippet runs on Wokwi/real ATmega328P hardware — see the <code>🔌</code> simulator section below; the exact register rules and 4-cycle state machine are verified on your computer in Demo 01 right now.)</em></p>

<p><strong>Demo 01 (run on your machine):</strong> <code>chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky.c</code> models the <code>WDTCSR</code> bit layout, the 4-cycle <code>WDCE</code> countdown lock (including setting <code>WDE</code> without <code>WDCE</code> while rejecting <code>WDP3:0</code>), the <code>MCUSR.WDRF</code> override rule, and calculates all 10 nominal timeouts from the 128 kHz oscillator (plus an illustrative <code>&plusmn;15%</code> drift band to remind you why RC clocks need margin). <em>(Output note: demo prints ASCII Vietnamese labels: <code>CHI NHAN WDE=1, TU CHOI WDP</code> = accepted WDE=1 only, rejected prescaler, <code>BI TU CHOI</code> = rejected, <code>CHAP NHAN</code> = accepted, <code>quen xoa WDRF</code> = forgot to clear WDRF, <code>Danh dinh</code> = nominal.)</em></p>
<div class="out">=== DEMO 01: THANH GHI WDTCSR &amp; KHOA 4 CHU KY (ATmega328P) ===

-- 1) Thu ghi WDTCSR khi CHUA mo khoa WDCE --
[GHI] bat WDE + 2s (khong WDCE)            -&gt; CHI NHAN WDE=1, TU CHOI WDP (khong WDCE) | 0x00 -&gt; 0x08 | mode=System Reset | WDP=0

-- 2) Mo khoa WDCE nhung bi tre 6 chu ky (&gt; 4 chu ky) --
[GHI] mo khoa WDCE|WDE                     -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
      ... ngat/lenh thua chiem 6 chu ky -&gt; WDCE tu xoa (con 0 chu ky)
[GHI] ghi WDE + 2s sau 6 chu ky            -&gt; BI TU CHOI (het han WDCE) | 0x08 -&gt; 0x08 | mode=System Reset | WDP=0

-- 3) Trinh tu chuan (cli + ghi trong 2 chu ky &lt;= 4 chu ky): che do kep 4s --
[GHI] mo khoa WDCE|WDE (cli)               -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
[GHI] ghi WDIE|WDE + WDP=8 (4s)            -&gt; CHAP NHAN | 0x18 -&gt; 0x68 | mode=Interrupt + System Reset | WDP=8

-- 4) Bay kinh dien sau Watchdog Reset: quen xoa MCUSR.WDRF truoc khi tat --
      Sau WDT Reset: MCUSR=0x08 (WDRF=1), WDTCSR=0x08 (WDE=1, WDP=0 -&gt; ~16 ms!)
[GHI] mo khoa WDCE|WDE (quen xoa WDRF)     -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
[GHI] ghi 0x00 de tat WDT                  -&gt; CHAP NHAN | 0x18 -&gt; 0x08 | mode=System Reset | WDP=0 [BI EP WDE=1 VI WDRF=1!]

-- 5) Cach tat DUNG: xoa MCUSR.WDRF = 0 truoc, roi moi chay trinh tu 4 chu ky --
      Da xoa WDRF -&gt; MCUSR=0x00
[GHI] mo khoa WDCE|WDE (da xoa WDRF)       -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
[GHI] ghi 0x00 de tat WDT                  -&gt; CHAP NHAN | 0x18 -&gt; 0x00 | mode=Stopped (Tat) | WDP=0

-- 6) Bang timeout danh dinh cua WDT ATmega328P (dao dong noi 128 kHz, vi du sai lech +-15%) --
WDP3:0 | Macro avr-libc | Chu ky 128kHz | Danh dinh (ms) | Gia dinh -15% .. +15% (ms)
-------+----------------+---------------+----------------+----------------------------
  0000 | WDTO_15MS      |          2048 |           16.0 |       13.6 .. 18.4      
  0001 | WDTO_30MS      |          4096 |           32.0 |       27.2 .. 36.8      
  0010 | WDTO_60MS      |          8192 |           64.0 |       54.4 .. 73.6      
  0011 | WDTO_120MS     |         16384 |          128.0 |      108.8 .. 147.2     
  0100 | WDTO_250MS     |         32768 |          256.0 |      217.6 .. 294.4     
  0101 | WDTO_500MS     |         65536 |          512.0 |      435.2 .. 588.8     
  0110 | WDTO_1S        |        131072 |         1024.0 |      870.4 .. 1177.6    
  0111 | WDTO_2S        |        262144 |         2048.0 |     1740.8 .. 2355.2    
  1000 | WDTO_4S        |        524288 |         4096.0 |     3481.6 .. 4710.4    
  1001 | WDTO_8S        |       1048576 |         8192.0 |     6963.2 .. 9420.8    </div>
<p>Notice three practical takeaways in Demo 01’s output: first, in test 1, writing <code>WDE + 2s</code> without unlocking <code>WDCE</code> changes <code>WDTCSR</code> from <code>0x00</code> to <code>0x08</code> — silicon turns System Reset ON but rejects the prescaler, leaving an unexpected <code>~16 ms</code> timeout! Second, avr-libc names the constants <code>WDTO_15MS</code>, <code>WDTO_30MS</code>, <code>WDTO_60MS</code> for historical reasons even though <code>2048 / 128 kHz = 16.0 ms</code> (and <code>1048576 / 128 kHz = 8192 ms</code>); third, in test 4, writing <code>0x00</code> inside the valid 4-cycle window <em>still</em> leaves <code>WDTCSR = 0x08</code> (<code>WDE = 1</code>) until test 5 clears <code>MCUSR.WDRF = 0</code> first!</p>

<h3>2. Feeding the dog in the right place — and why feeding inside a Timer ISR is a fatal mistake</h3>
<p>Turning on the Watchdog takes one line of code (<code>wdt_enable(WDTO_2S)</code>). Designing <em>where</em> and <em>when</em> to call <code>wdt_reset()</code> is what separates toy code from reliable industrial firmware.</p>
<p><strong>Anti-pattern #1 (the #1 bug in beginner firmware): feeding the watchdog inside a Timer ISR!</strong> Beginners often think: <em>“I’ll just put <code>wdt_reset()</code> inside <code>ISR(TIMER1_COMPA_vect)</code> every 200 ms so it never accidentally times out!”</em> Think about what happens when <code>loop()</code> freezes forever inside <code>while (!i2c_ready);</code>: hardware Timer1 does <em>not</em> care that <code>loop()</code> is dead — Timer1 keeps firing its ISR every 200 ms and dutifully feeding the guard dog! Your robot car drives straight into a wall, your pump runs dry, and the watchdog happily sleeps on the job.</p>
<p><strong>Anti-pattern #2: sprinkling <code>wdt_reset()</code> inside blocking <code>while</code> loops.</strong> Writing <code>while (!sensor_ready()) { wdt_reset(); }</code> turns a hung sensor into an infinite self-feeding loop. Every blocking wait must have its own <em>bounded timeout</em> (using <code>millis()</code> or a state machine from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-4-may-trang-thai">lesson 6.4</a>), never an unconditional watchdog feed.</p>
<p><strong>The professional solution: Centralized Task Heartbeat Bitmap.</strong> Put <code>wdt_reset()</code> in <strong>exactly ONE place</strong> — the supervisor check at the end of <code>loop()</code> (or a dedicated monitor task in RTOS). Assign every critical subsystem its own bit in a <code>heartbeat_mask</code> (<code>TASK_SENSOR_BIT</code>, <code>TASK_CONTROL_BIT</code>, <code>TASK_COMM_BIT</code>). Each task sets its bit <em>only after genuinely completing a work cycle</em>. The supervisor feeds the hardware watchdog <strong>only when every required bit is set</strong> (<code>(mask &amp; ALL_TASKS_MASK) == ALL_TASKS_MASK</code>), then clears the mask back to <code>0</code>. If even <em>one</em> task stalls, the mask never completes, feeding stops, and the hardware watchdog rescues the system!</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Work Tasks</span><span class="lz-v">Sensor, control, and communication state machines run non-blocking steps and call <code>wdt_sup_checkin(bit)</code> only upon real progress.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Heartbeat Gate</span><span class="lz-v">A single centralized supervisor checks <code>(heartbeat_mask &amp; ALL_TASKS_MASK) == ALL_TASKS_MASK</code> — no single task can feed the hardware WDT directly.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Window Check</span><span class="lz-v">On advanced MCUs (like STM32 <code>WWDG</code>), hardware also enforces a lower bound <code>T_min</code>: feeding <em>too early</em> catches runaway loops that accidentally jump straight to the feed call.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Silicon WDT</span><span class="lz-v">Independent hardware counter resets the MCU if no valid feed arrives before <code>T_max</code>, breaking any deadlock or bus hang.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking a timeout too tight for worst-case execution plus RC oscillator drift.</strong> Suppose your normal <code>loop()</code> takes 50 ms, but once every minute saving a flash page or reconnecting Wi-Fi takes 900 ms. If you set a <code>1 s</code> watchdog whose RC clock happens to run 15% fast in cold weather (~870 ms actual timeout), the watchdog will brutally reset a <em>healthy</em> device every minute! Rule of thumb: measure your worst-case non-blocking cycle time, break long blocking operations into state-machine steps, and set <code>T_WDT &ge; 2&ndash;3 &times; T_cycle_worst</code> after accounting for RC drift.</p></div>

<p><strong>How to handle legitimate long-running work (Flash/OTA updates, Wi-Fi reconnect, EEPROM block writes):</strong> this is a classic firmware interview question, and the rule is strict — <strong>never disable the Watchdog (<code>wdt_disable()</code>)</strong> during a long operation! Flash erases, OTA downloads, and TLS handshakes are the <em>exact</em> moments a power glitch or dropped packet can freeze the chip permanently. Instead, use two safe patterns: (1) <strong>split the job into small bounded steps</strong> (e.g., write one 256-byte Flash/EEPROM page or run one non-blocking Wi-Fi state-machine step at a time) and feed the watchdog only between <em>verified</em> progress checkpoints (checksum OK, ACK received, bounded retry count); or (2) if an atomic hardware operation (such as erasing a large Flash sector) genuinely blocks longer than your normal timeout, <strong>temporarily switch to a longer bounded WDT timeout</strong> (for example from <code>2 s</code> to <code>8 s</code>) right before the erase and restore <code>2 s</code> immediately afterward.</p>

<p><strong>Demo 02 (pure C logic you can reuse on hardware):</strong> look at the core supervisor functions in <code>chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap.c</code> — the same C struct and logic compile both on your laptop for unit testing (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>) and inside an Arduino/STM32 project:</p>
<pre><code class="language-c">// Pure C Task Heartbeat Bitmap + optional Windowed Watchdog check (Demo 02)
#define TASK_SENSOR_BIT   (1u &lt;&lt; 0)
#define TASK_CONTROL_BIT  (1u &lt;&lt; 1)
#define TASK_COMM_BIT     (1u &lt;&lt; 2)
#define ALL_TASKS_MASK    (TASK_SENSOR_BIT | TASK_CONTROL_BIT | TASK_COMM_BIT)

static void wdt_sup_checkin(WatchdogSupervisor *s, uint8_t task_bit) {
  s-&gt;heartbeat_mask |= task_bit;
}

static int wdt_sup_try_feed(WatchdogSupervisor *s, bool force_feed) {
  if (force_feed || ((s-&gt;heartbeat_mask &amp; ALL_TASKS_MASK) == ALL_TASKS_MASK)) {
    if (s-&gt;windowed &amp;&amp; s-&gt;elapsed_ms &lt; WWDG_WINDOW_MIN) {
      s-&gt;reset_count++; s-&gt;elapsed_ms = 0u; s-&gt;heartbeat_mask = 0u;
      return 2; // Fed too early (&lt; T_min) -&gt; runaway loop detected!
    }
    s-&gt;elapsed_ms = 0u; s-&gt;heartbeat_mask = 0u; s-&gt;feed_count++;
  }
  return 0;
}</code></pre>
<p>Running Demo 02 compares all three scenarios when the <code>CONTROL</code> task hangs at <code>t = 950 ms</code> (scenario A: Timer ISR feeds every 200 ms; scenario B: centralized Heartbeat Bitmap; scenario C: Windowed Watchdog <code>[400 ms, 1000 ms]</code> catching an early feed at <code>150 ms</code>):</p>
<div class="out">=== DEMO 02: CHO CHO AN SAI TRONG ISR vs HEARTBEAT BITMAP vs WINDOWED WDT ===
Gia dinh: WDT timeout = 1000 ms | Cua so WWDG = [400 ms, 1000 ms] | CONTROL treo tu t=950 ms

[A - SAI: cho an trong Timer ISR]
  Den t=4000 ms: CONTROL chay 4 lan (da chet tu 950 ms) | So lan cho an=20 | WDT reset=0
  Ket luan: HE THONG TREO VINH VIEN vi Timer ISR van lua Watchdog!

[B - DUNG: Task Heartbeat Bitmap tap trung (yeu cau du 3 bit 0x07)]
  t= 300 ms | Du 3 tac vu (mask=0x07) -&gt; CHO CHO AN hop le (lan #1)
  t= 600 ms | Du 3 tac vu (mask=0x07) -&gt; CHO CHO AN hop le (lan #2)
  t= 900 ms | Du 3 tac vu (mask=0x07) -&gt; CHO CHO AN hop le (lan #3)
  t= 950 ms | SU CO: tac vu CONTROL bi treo (khong con bao song)
  t=1900 ms | WDT HET GIO (thieu bit CONTROL, mask=0x05!) -&gt; TU RESET CUU HE THONG!
  Ket luan: Phat hien tac vu chet va tu hoi phuc sau dung 1 chu ky WDT (1000 ms).

[C - WINDOWED WDT: cua so hop le [400 ms, 1000 ms]]
  Lan 1: cho an sau 600 ms -&gt; HOP LE (trong cua so [400..1000] ms)
  Lan 2: cho an sau 500 ms -&gt; HOP LE (trong cua so [400..1000] ms)
  Lan 3: cho an sau 150 ms -&gt; RESET NGAY (QUA SOM &lt; 400 ms: nghi ngo runaway loop!)</div>
<p>Read line 13 carefully: at <code>t = 1900 ms</code> (exactly <code>1000 ms</code> after feed #3 at <code>900 ms</code>), <code>mask = 0x05</code> (binary <code>101</code>: <code>SENSOR</code> and <code>COMM</code> checked in, <code>CONTROL</code> bit 1 is missing!), so the supervisor refuses to feed and the watchdog cleanly resets the system — whereas scenario A fed the dog 20 times while the control loop stayed dead!</p>

<h3>3. Recording the reset reason and a “.noinit” Crash Black Box — without destroying EEPROM</h3>
<p>A watchdog reset is an <strong>emergency bandage, not a cure</strong>. If your device quietly reboots twice a day in the field and leaves zero trace behind, you have no idea whether it suffered a power brown-out, a bug in your I2C driver, or a user pressing Reset. That is why professional firmware always combines three tools:</p>
<ol>
<li><strong>Hardware reset flags (<code>MCUSR</code> on AVR, <code>esp_reset_reason()</code> on ESP32):</strong> read right at startup (in <code>.init3</code> on AVR) and clear immediately so flags do not pile up across reboots (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a>).</li>
<li><strong>A Crash Breadcrumb “Black Box” in <code>.noinit</code> SRAM:</strong> normal global variables live in <code>.bss</code> or <code>.data</code> and get wiped by startup code on every reset. SRAM itself, however, <strong>retains its contents across a Watchdog Reset</strong> as long as power never dropped! By placing a small <code>struct CrashBreadcrumb</code> in section <code>.noinit</code>, the stage ID and uptime recorded right before the hang survive the reboot intact.</li>
<li><strong>Magic Number + CRC-16 validation:</strong> on a fresh cold power-on (<code>PORF</code>), <code>.noinit</code> SRAM holds random garbage bytes. Stamping a fixed 32-bit <code>magic = 0x57445431u</code> (<code>"WDT1"</code>) plus a <strong>CRC-16/CCITT</strong> checksum over the struct lets boot code prove with mathematical certainty whether the black box contains genuine crash telemetry or cold-start noise.</li>
</ol>

<p><strong>C syntax note — why <code>offsetof(CrashBreadcrumb, crc16)</code> instead of <code>sizeof(CrashBreadcrumb) - 2</code>?</strong> On 32-bit or 64-bit CPUs (your laptop, STM32, ESP32), the compiler often inserts invisible <strong>padding bytes</strong> at the end of a <code>struct</code> so its total size is a multiple of 4 bytes! In our 14-byte <code>CrashBreadcrumb</code>, <code>sizeof(CrashBreadcrumb)</code> on a 64-bit host is actually <code>16</code> bytes (2 padding bytes after <code>crc16</code>). Subtracting <code>sizeof(uint16_t)</code> would compute the CRC over 14 bytes — accidentally hashing the <code>crc16</code> field itself! Using standard <code>&lt;stddef.h&gt;</code> macro <code>offsetof(CrashBreadcrumb, crc16)</code> measures the <em>exact</em> byte offset up to (and excluding) <code>crc16</code> on every CPU architecture:</p>
<pre><code class="language-c">// Pure C Crash Breadcrumb in .noinit SRAM with Magic + CRC-16 (Demo 03)
typedef struct {
  uint32_t magic;          // 0x57445431 ("WDT1")
  uint16_t boot_count;     // total boots since cold power-on
  uint8_t  wdt_streak;     // consecutive WDT resets without healthy uptime
  uint8_t  last_stage;     // breadcrumb: which firmware stage was running
  uint32_t last_uptime_ms; // timestamp of last checkpoint
  uint16_t crc16;          // CRC-16/CCITT over bytes [0 .. offsetof(crc16)-1]
} CrashBreadcrumb;

static uint16_t breadcrumb_calc_crc(const CrashBreadcrumb *b) {
  return crc16_ccitt((const uint8_t *)b, offsetof(CrashBreadcrumb, crc16));
}</code></pre>
<p><strong>Using Dual Mode (<code>WDIE + WDE</code>) safely:</strong> if you enable both <code>WDIE</code> and <code>WDE</code> on ATmega328P (as in <code>wdt_arm_dual_4s()</code> from section 1.2), the first timeout jumps into <code>ISR(WDT_vect)</code> and silicon automatically clears <code>WDIE = 0</code>; if the hang persists, the second timeout forces the hardware reset. Remember <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>: keep <code>ISR(WDT_vect)</code> tiny — only stamp a <code>volatile</code> stage code and uptime into your <code>.noinit</code> struct and update CRC (a few microseconds). <strong>Never</strong> call <code>Serial.print()</code> or slow EEPROM writes (~3.3 ms/byte) inside <code>ISR(WDT_vect)</code>:</p>
<pre><code class="language-c">// AVR Dual Mode (WDIE=1, WDE=1): microsecond-short "last-gasp" ISR before hardware reset
extern volatile uint8_t  g_current_stage; // updated by firmware as it enters each phase
extern volatile uint32_t g_uptime_ms;     // updated by a fast 1 ms tick
extern CrashBreadcrumb   g_box;           // placed in .noinit SRAM

ISR(WDT_vect) {
  g_box.last_stage     = g_current_stage; // record where CPU was stuck
  g_box.last_uptime_ms = g_uptime_ms;     // record approximate uptime
  g_box.crc16          = breadcrumb_calc_crc(&amp;g_box);
  // Silicon already cleared WDIE=0; if still hung, next timeout pulls hardware RESET!
}</code></pre>
<p><em>(Note: the Wokwi sketch in section <code>🔌</code> below uses single-stage <code>wdt_enable(WDTO_2S)</code> and stamps <code>box_mark_stage()</code> proactively before risky calls so it works cleanly with standard avr-libc macros; if you switch to Dual Mode via <code>wdt_arm_dual_4s()</code>, add this exact <code>ISR(WDT_vect)</code> so unexpected hangs are stamped automatically.)</em></p>
<p><strong>Safe Mode stops infinite crash loops:</strong> what if an I2C sensor cable is physically shorted to <code>GND</code>, causing the firmware to hang inside <code>STAGE_I2C_READ</code> on every single boot? Rebooting forever solves nothing and repeatedly pulses actuators. Track <code>wdt_streak</code> (consecutive WDT resets); clear it back to <code>0</code> once the device runs smoothly for a healthy window (e.g., 10–60 s). If <code>wdt_streak</code> hits <code>MAX_WDT_STREAK = 3</code>, enter <strong>Safe Mode</strong>: lock all motors/relays OFF, light an error LED, keep diagnostic UART/network alive, and wait for maintenance!</p>
<p><strong>Demo 03 (run on your machine):</strong> <code>chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop.c</code> simulates cold power-on (garbage SRAM <code>0xA5</code>), a single recoverable hang at <code>STAGE_I2C_READ</code>, recovery clearing <code>wdt_streak</code>, and then a hard short-circuit triggering 3 consecutive WDT resets straight into Safe Mode:</p>
<div class="out">=== DEMO 03: HOP DEN .noinit + CRC-16 + SAFE MODE CHONG BOOTLOOP ===

--- Lan 1: Cam dien lan dau (SRAM chua rac 0xA5...) ---
[BOOT] Nguyen nhan: POWER_ON (PORF)      | .noinit CRC: KHONG HOP LE (rac SRAM / cap dien moi)
       -&gt; Khoi tao hop den sach: boot=1, wdt_streak=0

--- Lan 2: Bi treo trong STAGE_I2C_READ -&gt; WDT Reset ---
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=4500 ms | boot=2 | wdt_streak=1/3
       -&gt; He thong chay on dinh 65000 ms -&gt; xoa wdt_streak = 0

--- Lan 3..5: Day I2C chap mass gay treo lien tiep moi lan boot ---
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=850 ms | boot=3 | wdt_streak=1/3
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=900 ms | boot=4 | wdt_streak=2/3
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=950 ms | boot=5 | wdt_streak=3/3
       -&gt; [CANH BAO] Cham nguong 3 lan WDT lien tiep -&gt; CHUYEN SANG SAFE MODE (ngat tai, dung bootloop!)
       -&gt; Ket qua cuoi: Tai nguy hiem da tat an toan, giu nguyen ban ghi CRC=0xB1B5 de ky su doc!</div>

<h4>3.1 Protecting EEPROM from a Watchdog Reset Storm</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Already learned in IOT102 9.1</a>: ATmega328P’s internal EEPROM is rated for roughly <strong>100,000 write cycles per cell</strong>, and commercial devices rotate writes across multiple addresses (<em>wear-levelling</em>) to multiply endurance. Now ask the deadly “what if?” question: <em>what happens if your firmware writes a crash counter straight to fixed EEPROM address <code>0</code> on every Watchdog reset, and a bug puts the board into a 2-second bootloop?</em></p>
<div class="pitfall co-tieu-de"><p><strong>Trap — logging every Watchdog Reset straight to fixed EEPROM kills the chip in 2.31 days!</strong> In a 2-second reset storm, your firmware executes <code>43,200</code> EEPROM writes per day and burns through the 100,000-cycle rating in just <code>200,000 seconds (~2.31 days)</code>. Always keep high-frequency counters in <code>.noinit</code> SRAM first, enforce a <strong>write rate limit</strong> (e.g., max 1 EEPROM write per 10 minutes), combine with <strong>Safe Mode</strong> after 3 consecutive resets, and use a ring of wear-levelled EEPROM slots when persisting historical fault records across power cuts.</p></div>

<p><strong>Demo 04 (run on your machine):</strong> <code>chay/emb-7-4-watchdog/04-bao-ve-eeprom-khi-reset-storm.mjs</code> computes the exact endurance numbers comparing naive fixed EEPROM logging vs. <code>.noinit</code> + rate-limit + Safe Mode vs. 32-slot wear-levelling:</p>
<div class="out">=== DEMO 04: TUOI THO EEPROM DUOI BAO WATCHDOG RESET (BOOTLOOP) ===

Gia dinh: do ben EEPROM = 100,000 lan ghi/o | Chu ky bootloop = 2s

[1] SAI - Ghi thang 1 o EEPROM co dinh moi lan WDT reset (khong Safe Mode):
    So lan ghi trong 1 ngay (86400s): 43200 lan/ngay
    O EEPROM cham 100.000 lan va HONG sau: 200000 giay (~2.31 ngay!)

[2] DUNG - Luu trong .noinit + rate-limit 600s + Safe Mode sau 3 lan:
    Sau con bao loi 72 gio: wdt_streak=3 | safe_mode=true | So lan ghi EEPROM=1
    Ket luan: Bao ve tuyet doi EEPROM — chi ton dung 1 lan ghi thay vi 100.000 lan!

[3] So sanh khi thiet bi gap su co that (4 lan/ngay, co ghi lich su su co):
    - 1 o co dinh         : toi da 100,000 ban ghi -&gt; ~68.5 nam
    - Wear-levelling 32 o : toi da 3,200,000 ban ghi -&gt; ~2191.8 nam (gap 32x)</div>

<h3>4. Real-world history: Mars Pathfinder (1997) — when the Watchdog saved a spacecraft on Mars</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a> you met the famous <strong>NASA Mars Pathfinder</strong> incident (July 1997, documented by Mike Jones from JPL lead engineer Glenn Reeves’s report at <a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">cs.cornell.edu</a>). A few days after landing on Mars, the lander began suffering mysterious total system resets. Before tracing what happened inside its flight computer, let us unpack four operating-system terms in plain English:</p>
<ul>
<li><strong>VxWorks:</strong> a commercial real-time operating system (RTOS) that runs multiple software tasks on one CPU and always lets the highest-priority ready task run first.</li>
<li><strong>Mutex (mutual exclusion lock):</strong> a single shared “key” ensuring only one task reads or writes a shared resource (here, the spacecraft’s shared data bus) at a time.</li>
<li><strong>Priority inversion:</strong> a scheduling trap where a high-priority task gets indirectly delayed by an unrelated medium-priority task because a low-priority task is currently holding the mutex.</li>
<li><strong>Priority inheritance:</strong> the fix — while a low-priority task holds a mutex that a high-priority task is waiting for, the RTOS temporarily lends the high priority to the low-priority task so it finishes quickly and hands over the key.</li>
</ul>
<p><strong>Everyday analogy for priority inversion:</strong> imagine an office with <strong>one meeting-room key (the mutex)</strong>. A junior intern (<strong>LOW</strong> priority) enters the room first and locks the door to file a report. Moments later, the company director (<strong>HIGH</strong> priority) arrives for an urgent call and has to wait outside for that key. Before the intern can finish and hand over the key, a middle manager (<strong>MED</strong> priority) pulls the intern away in the hallway for a long, unrelated errand! Now the VIP director is stuck waiting behind the middle manager — priorities have effectively flipped upside down. With <strong>priority inheritance</strong> enabled, the intern temporarily borrows the director’s VIP badge while holding the key, so the middle manager cannot interrupt; the intern finishes in seconds, hands over the key, and the director gets right to work.</p>
<p><strong>What happened on Mars — and how the Watchdog saved the mission:</strong> on Pathfinder’s VxWorks computer, a low-priority meteorological task held the shared information-bus mutex needed by the high-priority <strong>bus distribution task (<code>bc_dist</code>)</strong>, while medium-priority communication tasks kept preempting the meteorological task. Because <code>bc_dist</code> stayed blocked waiting for the mutex, it failed to finish its bus-distribution cycle on time. When the higher-priority <strong>bus scheduler (<code>bc_sched</code>)</strong> ran its periodic check and detected that <code>bc_dist</code> had missed its deadline, it triggered a <strong>total system reset</strong> (acting as the mission’s watchdog safeguard) — rescuing the spacecraft from a permanent stall millions of kilometers from Earth! Even better, because Pathfinder logged trace and reset telemetry, JPL engineers reproduced the bug on their Earth testbed and uplinked a tiny remote patch enabling <em>priority inheritance</em> on that mutex — ending the resets for the rest of the mission.</p>
<p><strong>Demo 05 (educational model run on your machine):</strong> <code>chay/emb-7-4-watchdog/05-watchdog-toan-cuc-va-bai-toan-pathfinder.mjs</code> uses simplified illustrative timings (<code>LOW = 30 ms</code> holding mutex, <code>HIGH = 10 ms</code> modeling <code>bc_dist</code> waiting on mutex, <code>MED = 120 ms</code>, <code>WDT = 100 ms</code> modeling the deadline checked by <code>bc_sched</code> — illustrative model, not actual NASA flight logs) to show the watchdog tripping without Priority Inheritance and staying quiet once Priority Inheritance is enabled:</p>
<div class="out">=== DEMO 05: MO HINH WATCHDOG &amp; DAO NGUOC UU TIEN (MARS PATHFINDER 1997) ===
Gia dinh minh hoa: LOW can 30 ms (giu mutex), HIGH can 10 ms (can mutex), MED can 120 ms, WDT = 100 ms

[1] TAT Priority Inheritance (cau hinh ban dau):
    MED chen ngang LOW tu t=20 ms -&gt; HIGH doi mutex toi t=110 ms -&gt; WATCHDOG RESET!
    Trang thai luc bi reset: LOW con 10 ms | MED con 30 ms | HIGH con 10 ms

[2] BAT Priority Inheritance (ban va tu xa cua NASA):
    LOW tam muon uu tien cua HIGH, tra mutex o t=30 ms -&gt; HIGH xong luc t=40 ms -&gt; cho WDT an kip!
    Ket qua: WDT Reset = KHONG (0 lan) | HIGH xong som hon han 70 ms.</div>

<h3>5. Attacker angle, electrical safety during Reset, and the multi-chip map</h3>

<h4>5.1 Attacker &amp; reliability angle: Watchdog DoS and Fail-Safe state</h4>
<p>What can a malicious actor (or harsh electromagnetic noise) do with your Watchdog? If an attacker discovers a malformed packet, UART frame, or BLE request that makes your firmware hang for 3 seconds, they can repeatedly trigger your Watchdog — turning your self-recovery tool into a <strong>Reset Storm / Availability Denial-of-Service (DoS)</strong> attack:</p>
<ul>
<li><strong>Blinding the device:</strong> a smart security camera or smoke alarm stuck rebooting every 3 seconds is offline during every boot window.</li>
<li><strong>Hardware wear-out:</strong> naive EEPROM crash logging gets destroyed in days (Demo 04).</li>
<li><strong>Unlocking or pulsing actuators during Reset:</strong> if a smart door lock or relay board temporarily glitches into the “unlocked/ON” state whenever the MCU resets, an attacker only needs to crash the MCU once to open the door!</li>
</ul>
<p><strong>How to defend:</strong> put strict timeouts on every external parser and bus read, protect EEPROM with rate-limiting and Safe Mode, and design <strong>Fail-Safe hardware defaults</strong> so a resetting MCU always holds dangerous loads OFF and doors safely locked.</p>

<h4>5.2 Electrical safety during a Watchdog Reset (Hi-Z floating pins!)</h4>
<div class="callout danger"><p><strong>Electrical safety — what happens to your GPIO pins the instant Watchdog pulls Reset?</strong> When ATmega328P resets, hardware clears every direction register (<code>DDRB/C/D = 0</code>), immediately switching <strong>every GPIO pin to <code>INPUT</code> (high-impedance / floating Hi-Z)</strong>! Ask “what if?”: suppose pin <code>D9</code> drives the Gate of an N-MOSFET controlling a DC motor, water pump, or heater (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>). Without an external <strong><code>10 k&Omega;</code> pull-down resistor</strong> from Gate to <code>GND</code>, the floating Gate voltage becomes <strong>undefined</strong> — parasitic gate capacitance and nearby electrical noise can leave it high enough to keep the MOSFET turned ON (or make it switch erratically) during the reboot! Likewise, active-low relay modules need a proper pull-up resistor so they stay OFF during Reset. In addition, whenever a MOSFET drives an <strong>inductive load</strong> (a DC motor or relay coil), always wire a <strong>flyback diode</strong> in reverse-parallel across the coil so the high-voltage inductive kickback spike produced when the MOSFET shuts off cannot destroy the transistor (review <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>). And remember: <strong>never touch or wire 220 V AC mains</strong> without qualified supervision — use opto-isolated relay modules with low-voltage test loads or browser simulation, and never drive relay coils or motors directly from an MCU pin.</p></div>

<h4>5.3 Multi-chip Watchdog map: AVR vs. STM32 vs. ESP32</h4>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR — ATmega328P (Arduino UNO)</div><div class="lz-nsub">Single hardware WDT on its independent <code>128 kHz</code> RC oscillator (<code>WDTCSR</code>, <code>&lt;avr/wdt.h&gt;</code>, ~16 ms to ~8 s). Supports Interrupt, Reset, and Dual (Interrupt + Reset) modes; no Windowed mode. Reset reason in <code>MCUSR</code>; black box in <code>.noinit</code> SRAM.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">STM32 — ARM Cortex-M (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Chapter 12</a>)</div><div class="lz-nsub">Two dedicated hardware watchdogs: <strong><code>IWDG</code></strong> (Independent Watchdog on internal LSI oscillator — catches full freezes and crystal loss) and <strong><code>WWDG</code></strong> (Window Watchdog on APB clock — enforces <code>[T_min, T_max]</code> window plus an <em>Early Wakeup Interrupt</em> <code>EWI</code> right before reset). Reset flags live in the RCC control/status register.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 — Dual-core FreeRTOS (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">Chapter 11</a>)</div><div class="lz-nsub">Layered ESP-IDF watchdogs: <strong><code>IWDT</code></strong> (Interrupt Watchdog catches ISRs blocking too long) and <strong><code>TWDT</code></strong> (Task Watchdog monitors subscribed FreeRTOS tasks including per-core IDLE tasks — infamous for <code>Task watchdog got triggered</code> when a tight <code>while(1)</code> never calls <code>vTaskDelay()</code>). Read reset reason via <code>esp_reset_reason()</code> and persist black-box structs across WDT reset using <code>RTC_NOINIT_ATTR</code>.</div></div></div>
</div>

<h3>Step-by-step on your computer</h3>
<p>Open a terminal in the workspace (macOS/Linux/Windows with <code>cc</code> and Node.js 22+) and run all five demos yourself to watch the exact outputs:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky.c -lm
./chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap.c -lm
./chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop.c -lm
./chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop

node chay/emb-7-4-watchdog/04-bao-ve-eeprom-khi-reset-storm.mjs
node chay/emb-7-4-watchdog/05-watchdog-toan-cuc-va-bai-toan-pathfinder.mjs</code></pre>

<h3>🔌 Try it in a simulator</h3>

<h4>A. Wokwi Arduino UNO (real hardware WDT + <code>.noinit</code> CRC black box + Safe Mode — no login required)</h4>
<p>Open a blank Arduino UNO project at <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (runs directly in your browser without creating an account). Click <code>+</code> to add one <strong>Pushbutton</strong>, one <strong>Red LED</strong>, and one <strong>220 &Omega; Resistor</strong>, then wire them according to the table below (the built-in LED on <code>D13</code> acts as the green heartbeat indicator):</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>&rArr; Connects to</th><th>Role</th></tr></thead>
<tbody>
<tr><td>Pushbutton (Hang Trigger)</td><td>Left leg (<code>1.l</code>)</td><td>UNO <code>D2</code> (<code>INPUT_PULLUP</code>)</td><td>Press to inject a deliberate hang in <code>STAGE_I2C_READ</code></td></tr>
<tr><td>Pushbutton (Hang Trigger)</td><td>Right leg (<code>2.l</code>)</td><td>UNO <code>GND</code></td><td>Pulls <code>D2</code> LOW when pressed</td></tr>
<tr><td>Built-in UNO LED</td><td><code>D13</code></td><td>On-board</td><td>Blinks every <code>300 ms</code> while healthy; freezes during hang</td></tr>
<tr><td>Red LED (Safe Mode)</td><td>Anode (long leg)</td><td>UNO <code>D8</code> via <code>220 &Omega;</code> resistor</td><td>Turns ON solid after 3 consecutive WDT resets (Safe Mode)</td></tr>
<tr><td>Red LED (Safe Mode)</td><td>Cathode (short leg)</td><td>UNO <code>GND</code></td><td>Common ground return</td></tr>
</tbody>
</table>
<p>Paste this complete sketch into <code>sketch.ino</code> (it reuses the exact CRC-16 black-box and Heartbeat Bitmap logic from Demos 02 and 03, plus the avr-libc <code>.init3</code> early WDT disarm):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Hardware WDT (2s) + .init3 disarm + .noinit CRC-16 Black Box + Safe Mode
#include &lt;avr/wdt.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

#define PIN_BTN_HANG   2u
#define PIN_LED_HB     13u
#define PIN_LED_SAFE   8u
#define CRASH_MAGIC    0x57445431u
#define MAX_WDT_STREAK 3u

#define TASK_HB_BIT    (1u &lt;&lt; 0)
#define TASK_BTN_BIT   (1u &lt;&lt; 1)
#define ALL_TASK_BITS  (TASK_HB_BIT | TASK_BTN_BIT)

enum FirmwareStage {
  STAGE_BOOT = 0,
  STAGE_NORMAL_LOOP = 1,
  STAGE_I2C_READ = 2,
  STAGE_SAFE_MODE = 3
};

struct CrashBreadcrumb {
  uint32_t magic;
  uint16_t boot_count;
  uint8_t  wdt_streak;
  uint8_t  last_stage;
  uint32_t last_uptime_ms;
  uint16_t crc16;
};

// Survive hardware WDT reset without being cleared by .bss startup code
uint8_t g_saved_mcusr __attribute__((section(".noinit")));
struct CrashBreadcrumb g_box __attribute__((section(".noinit")));

static uint8_t  g_hb_mask = 0u;
static bool     g_safe_mode = false;
static uint32_t g_last_hb_ms = 0u;
static bool     g_led_state = false;

static uint16_t crc16_ccitt(const uint8_t *data, size_t len);
static uint16_t box_calc_crc(const struct CrashBreadcrumb *b);
static bool     box_is_valid(const struct CrashBreadcrumb *b);
static void     box_mark_stage(uint8_t stage);

// Runs before setup() to save/clear MCUSR and prevent 16 ms WDT bootloop
void wdt_early_init(void) __attribute__((naked)) __attribute__((section(".init3")));
void wdt_early_init(void) {
  g_saved_mcusr = MCUSR;
  MCUSR = 0u;
  wdt_disable();
}

static uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFFu;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)((uint16_t)data[i] &lt;&lt; 8);
    for (uint8_t b = 0; b &lt; 8u; b++) {
      crc = (crc &amp; 0x8000u) ? (uint16_t)((crc &lt;&lt; 1) ^ 0x1021u) : (uint16_t)(crc &lt;&lt; 1);
    }
  }
  return crc;
}

static uint16_t box_calc_crc(const struct CrashBreadcrumb *b) {
  return crc16_ccitt((const uint8_t *)b, offsetof(struct CrashBreadcrumb, crc16));
}

static bool box_is_valid(const struct CrashBreadcrumb *b) {
  return (b-&gt;magic == CRASH_MAGIC) &amp;&amp; (b-&gt;crc16 == box_calc_crc(b));
}

static void box_mark_stage(uint8_t stage) {
  g_box.last_stage = stage;
  g_box.last_uptime_ms = millis();
  g_box.crc16 = box_calc_crc(&amp;g_box);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_HANG, INPUT_PULLUP);
  pinMode(PIN_LED_HB, OUTPUT);
  pinMode(PIN_LED_SAFE, OUTPUT);
  digitalWrite(PIN_LED_SAFE, LOW);

  bool valid = box_is_valid(&amp;g_box);
  // Also fallback to .noinit stage marker if a bootloader/simulator cleared MCUSR to 0
  bool is_wdt = ((g_saved_mcusr &amp; (1u &lt;&lt; WDRF)) != 0u) ||
                (valid &amp;&amp; g_saved_mcusr == 0u &amp;&amp; g_box.last_stage == STAGE_I2C_READ);
  bool is_por = (g_saved_mcusr &amp; (1u &lt;&lt; PORF)) != 0u;

  Serial.println();
  Serial.println(F("=== BOOT: Watchdog + .noinit Black Box ==="));
  Serial.print(F("MCUSR=0x")); Serial.println(g_saved_mcusr, HEX);

  if (!valid || is_por) {
    g_box.magic = CRASH_MAGIC;
    g_box.boot_count = 1u;
    g_box.wdt_streak = 0u;
    box_mark_stage(STAGE_BOOT);
    Serial.println(F("Fresh cold boot: initialized black box."));
  } else {
    g_box.boot_count++;
    if (is_wdt) {
      g_box.wdt_streak++;
      Serial.print(F("RECOVERED FROM WATCHDOG! Previous stage="));
      Serial.print(g_box.last_stage);
      Serial.print(F(" at uptime=")); Serial.print(g_box.last_uptime_ms);
      Serial.print(F(" ms | streak=")); Serial.println(g_box.wdt_streak);
    } else {
      g_box.wdt_streak = 0u;
      Serial.println(F("Normal / external reset."));
    }
    g_box.crc16 = box_calc_crc(&amp;g_box);
  }

  if (g_box.wdt_streak &gt;= MAX_WDT_STREAK) {
    g_safe_mode = true;
    box_mark_stage(STAGE_SAFE_MODE);
    digitalWrite(PIN_LED_SAFE, HIGH);
    Serial.println(F("[SAFE MODE] 3 consecutive WDT resets! Outputs locked safe. Press Reset to clear."));
    return;
  }

  box_mark_stage(STAGE_NORMAL_LOOP);
  wdt_enable(WDTO_2S); // Arm 2-second hardware watchdog
  Serial.println(F("WDT armed (2s). Press button on D2 to simulate a firmware hang!"));
}

void loop() {
  if (g_safe_mode) {
    return;
  }

  // Task 1: Heartbeat LED every 300 ms
  uint32_t now = millis();
  if ((uint32_t)(now - g_last_hb_ms) &gt;= 300u) {
    g_last_hb_ms = now;
    g_led_state = !g_led_state;
    digitalWrite(PIN_LED_HB, g_led_state ? HIGH : LOW);
    g_hb_mask |= TASK_HB_BIT;
    if (now &gt;= 10000u &amp;&amp; g_box.wdt_streak &gt; 0u) {
      g_box.wdt_streak = 0u;
      box_mark_stage(STAGE_NORMAL_LOOP);
    }
  }

  // Task 2: Check hang-injection button on D2
  if (digitalRead(PIN_BTN_HANG) == LOW) {
    box_mark_stage(STAGE_I2C_READ);
    Serial.println(F("Simulating hang inside STAGE_I2C_READ... Watchdog will rescue in ~2s!"));
    while (true) {
      // Frozen! No task checks in -&gt; hardware WDT resets the chip.
    }
  }
  g_hb_mask |= TASK_BTN_BIT;

  // Centralized feed: ONLY pet WDT when ALL required tasks checked in
  if ((g_hb_mask &amp; ALL_TASK_BITS) == ALL_TASK_BITS) {
    wdt_reset();
    g_hb_mask = 0u;
  }
}</code></pre>
<p><strong>You will see:</strong> right after clicking Play, Serial Monitor prints <code>Fresh cold boot</code> and the built-in <code>D13</code> LED blinks smoothly every <code>300 ms</code>. Click the pushbutton on <code>D2</code> once: Serial Monitor prints <code>Simulating hang inside STAGE_I2C_READ...</code>, LED <code>D13</code> freezes immediately, and roughly <strong>2 seconds later</strong> the chip reboots itself automatically — Serial Monitor prints <code>RECOVERED FROM WATCHDOG! Previous stage=2 at uptime=... ms | streak=1</code> and the LED resumes blinking! Now test the Safe Mode guard: press the hang button three times in a row (within 10 seconds of each reboot). On the third recovery, the <strong>red LED on <code>D8</code> lights up solid</strong> and Serial Monitor announces <code>[SAFE MODE] 3 consecutive WDT resets!</code> — stopping the bootloop cleanly. <em>(Note: on real UNO hardware with some bootloaders, <code>MCUSR</code> may be cleared before <code>setup()</code>; Wokwi executes firmware directly without Optiboot, and the code prints the raw <code>MCUSR=0x...</code> value so you can inspect it firsthand.)</em></p>

<h4>B. Falstad (why a 10 k&Omega; pull-down keeps a MOSFET load OFF when WDT Reset floats a GPIO pin — no login required)</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (no account needed). Build a quick low-side N-MOSFET switch (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>): connect a <code>5 V</code> logic source through a switch (modeling the MCU pin switching between <code>OUTPUT HIGH</code> and <code>INPUT Hi-Z</code> during a WDT reset!) to the MOSFET Gate, with an LED + <code>220 &Omega;</code> load on the Drain. First, open the switch <em>without</em> a pull-down resistor: because Falstad simulates an <strong>idealized MOSFET model</strong> (virtually zero gate leakage), the floating Gate keeps holding its charge near <code>5 V</code> and the load stays ON — illustrating the worst-case hazard of an undefined floating gate! Next, add a <code>10 k&Omega;</code> resistor from Gate to <code>GND</code> and open the switch again: Gate voltage drops immediately to <code>0 V</code> and the load shuts off safely every single time. <em>(This quick demo uses a resistive LED load; if you swap the LED for a real DC motor or relay coil, always add a <strong>flyback diode</strong> in reverse-parallel across the coil as covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a> so inductive voltage spikes cannot damage the MOSFET when it turns off.)</em></p>

<h3>How teams do this at work</h3>
<ul>
<li><strong>External hardware Watchdog IC for safety-critical products.</strong> In industrial PLCs, medical devices, and automotive ECUs, engineers often add a dedicated external supervisor chip (such as an external WDT + voltage supervisor IC) wired straight to the MCU’s physical <code>RESET</code> pin. Even if a severe brown-out or silicon latch-up freezes the MCU’s internal clock tree completely, the external supervisor still guarantees a hard reset.</li>
<li><strong>Fault-Injection testing in QA.</strong> Before shipping firmware, QA engineers deliberately trigger every hang path — shorting I2C SDA to GND, pulling a Wi-Fi router plug mid-TLS handshake, or injecting a hidden debug command that executes <code>while(1)</code> — and verify on a logic analyzer that the WDT resets within budget, actuators stay in Fail-Safe state, and the exact crash stage appears in telemetry.</li>
<li><strong>Reset Reason Telemetry in the cloud.</strong> Every production IoT device uploads its <code>reset_reason</code>, <code>boot_count</code>, and <code>last_stage</code> to the backend (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">lesson 14.4</a> and <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>). A sudden spike in <code>WDRF</code> across a fleet immediately alerts firmware engineers to a regression introduced in the latest release.</li>
<li><strong>Hardware-first Fail-Safe review.</strong> During schematic review, hardware and firmware teams inspect every output driving motors, heaters, locks, or relays and verify its electrical state while all MCU pins are floating Hi-Z during Reset or boot.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“Why is calling <code>wdt_reset()</code> inside a periodic Timer ISR considered a critical design bug?”</strong><br><em>Short answer:</em> A hardware Timer ISR runs independently of <code>loop()</code> or application tasks. If your main loop deadlocks or gets stuck waiting on a sensor bus, the Timer ISR keeps firing and feeding the watchdog indefinitely — masking the hang so the system never recovers. Feed the watchdog from one centralized supervisor only after every critical task checks into a heartbeat bitmap.</li>
<li><strong>“How do you record where firmware hung before a Watchdog Reset without wearing out internal EEPROM?”</strong><br><em>Short answer:</em> Store a compact <code>CrashBreadcrumb</code> struct in <code>.noinit</code> SRAM (or <code>RTC_NOINIT_ATTR</code> on ESP32) sealed with a Magic Number and CRC-16 checksum; SRAM survives a hardware WDT reset while the Magic+CRC rejects cold power-on garbage. On AVR, you can also use Dual Mode (<code>WDIE + WDE</code>) to capture the last state in a microsecond-short <code>ISR(WDT_vect)</code>. Only persist summaries to EEPROM with rate-limiting, wear-levelling, and a Safe Mode cap on consecutive WDT resets.</li>
<li><strong>“What is the difference between an Independent Watchdog (<code>IWDG</code>) and a Window Watchdog (<code>WWDG</code>)?”</strong><br><em>Short answer:</em> An Independent Watchdog runs on a separate internal RC oscillator and only checks an upper bound (<code>t &lt; T_max</code>), rescuing complete freezes or crystal failure. A Window Watchdog enforces <em>both</em> a lower and upper bound (<code>[T_min, T_max]</code>): feeding too late catches hangs, while feeding <em>too early</em> catches runaway loops or corrupted control flow that repeatedly jumps straight to the feed instruction.</li>
<li><strong>“How should you handle the Watchdog during legitimate long operations like OTA/Flash writes or Wi-Fi reconnection?”</strong><br><em>Short answer:</em> Never disable the WDT during those steps because they are prime places for hangs. Break the operation into small non-blocking chunks or state-machine steps and feed only between verified progress checkpoints; if an atomic Flash erase genuinely exceeds the normal timeout, temporarily raise the WDT timeout to a bounded upper limit and restore it immediately afterward.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Prerequisites reviewed here:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET switching</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Logic levels &amp; floating pins</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Bit masks in C</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 Boot sequence, MCUSR &amp; .noinit</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-4-may-trang-thai">6.4 State machines</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Testing firmware on your laptop</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Interrupts, volatile &amp; critical sections</a>.</li>
<li><strong>What comes next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Sleep modes &amp; waking with WDT interrupt</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 I2C &amp; bus hang recovery</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4 FreeRTOS tasks &amp; ESP32 TWDT</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 Cortex-M (IWDG/WWDG)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4 Reliability in the field</a> &middot; <a href="/courses/debug-co-phuong-phap">Systematic Debugging</a> &middot; <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Break the 4-cycle lock boundary in Demo 01:</strong> open <code>chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky.c</code>. In section 3 (where <code>hw_advance_cycles(&amp;hw, 2u)</code> is called), change <code>2u</code> to <code>4u</code>, recompile, and run. Why did hardware reject the write at <code>4u</code>, and what is the maximum cycle advance in this model that still leaves the window open?</li>
<li><strong>Add a fourth task to the Heartbeat Bitmap in Demo 02:</strong> open <code>chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap.c</code>, define <code>TASK_NET_BIT (1u &lt;&lt; 3)</code>, add it to <code>ALL_TASKS_MASK</code> (now <code>0x0F</code>), and simulate <code>NET</code> checking in every <code>400 ms</code> while <code>CONTROL</code> stays healthy. Then make <code>NET</code> hang at <code>t = 1300 ms</code> and verify the exact timestamp and bitmask (<code>0x07</code>) printed when WDT rescues the system.</li>
<li><strong>Corrupt one bit in the <code>.noinit</code> black box in Demo 03:</strong> open <code>chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop.c</code>. Right before “Lan 2” calls <code>firmware_boot(FLAG_WDRF)</code>, flip a single bit with <code>g_noinit_sram.last_uptime_ms ^= 1u;</code>. Recompile and run to confirm CRC-16 catches the silent 1-bit SRAM corruption and refuses to trust corrupted telemetry.</li>
<li><strong>Trigger and inspect Safe Mode live on Wokwi:</strong> build the Wokwi UNO circuit from section <code>🔌</code>. Trigger 1 hang, wait 12 seconds so the healthy-uptime rule clears <code>wdt_streak</code> back to <code>0</code>, then trigger 3 rapid hangs in a row and verify the red LED on <code>D8</code> locks ON in Safe Mode.</li>
</ol>
<p><strong>Done when:</strong> Demo 01 rejects the write when advancing <code>4u</code> cycles (leaving <code>wdce_cycles_left = 0</code>) and accepts up to <code>3u</code>; Demo 02 prints <code>mask=0x0F</code> on healthy feeds and trips WDT with <code>mask=0x07</code> exactly <code>1000 ms</code> after the last feed when <code>NET</code> hangs; Demo 03 prints <code>.noinit CRC: KHONG HOP LE</code> after the 1-bit flip; and Wokwi lights LED <code>D8</code> solid on the third consecutive hang.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">WDT — Watchdog Timer</span><span class="v">An independent hardware countdown timer inside the MCU that automatically resets the chip if firmware stops feeding it on time.</span></div>
<div class="kv"><span class="k">Feeding / Petting / Kicking (<code>wdr</code>)</span><span class="v">Resetting the watchdog counter back to zero via the <code>WDR</code> instruction (<code>wdt_reset()</code>) after verified healthy progress.</span></div>
<div class="kv"><span class="k"><code>WDTCSR</code> &amp; <code>WDCE</code> Timed Lock</span><span class="v">ATmega328P’s watchdog control register requiring a strict 4-cycle unlock sequence to prevent stray code from disabling WDT.</span></div>
<div class="kv"><span class="k">Watchdog Bootloop (16 ms loop)</span><span class="v">An endless rapid reset cycle after a WDT reset caused by failing to clear <code>MCUSR.WDRF</code> and disable WDT early in <code>.init3</code>.</span></div>
<div class="kv"><span class="k">Task Heartbeat Bitmap</span><span class="v">A bitmask where each critical task sets its own bit upon real progress; one central supervisor feeds WDT only when all bits are set.</span></div>
<div class="kv"><span class="k">Windowed Watchdog (<code>WWDG</code>)</span><span class="v">A watchdog that resets the chip on both late feeds (hangs) and too-early feeds (runaway loops) outside window <code>[T_min, T_max]</code>.</span></div>
<div class="kv"><span class="k"><code>.noinit</code> Crash Breadcrumb</span><span class="v">A small struct in uninitialized SRAM sealed with a Magic Number and CRC-16 so crash stage and streak survive a WDT reset.</span></div>
<div class="kv"><span class="k">Safe Mode &amp; Fail-Safe State</span><span class="v">Locking dangerous outputs OFF via hardware pull resistors (during Hi-Z reset) and software thresholds (after consecutive WDT resets).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The ATmega328P Watchdog Timer runs on its own independent <code>128 kHz</code> internal RC oscillator (nominal <code>16 ms</code> to <code>8.192 s</code>), rescuing the CPU even if the main crystal stops — always leave wide margin for RC drift.</li>
<li>Clearing <code>WDE</code> (<code>1 &rarr; 0</code>) or changing prescaler bits <code>WDP3:0</code> in <code>WDTCSR</code> requires disabling interrupts and writing within a strict 4-cycle <code>WDCE</code> window (prefer avr-libc’s assembly-backed <code>wdt_enable()</code> / <code>wdt_disable()</code> in production); after a WDT reset, always capture and clear <code>MCUSR.WDRF = 0</code> before calling <code>wdt_disable()</code> in <code>.init3</code> to avoid a 16 ms bootloop.</li>
<li>Never feed the watchdog inside a Timer ISR or blocking <code>while</code> loops — use one centralized supervisor gated by a <strong>Task Heartbeat Bitmap</strong> (and a <strong>Windowed Watchdog</strong> where hardware supports it).</li>
<li>Treat every watchdog reset as a bug to diagnose: store a Magic + CRC-16 <strong>Crash Breadcrumb</strong> in <code>.noinit</code> SRAM (using <code>offsetof</code> to avoid struct padding bugs), enforce a Safe Mode cap on consecutive resets, and rate-limit / wear-level EEPROM writes so reset storms never wear out the 100,000-cycle cells.</li>
<li>The 1997 Mars Pathfinder mission proved both halves of watchdog discipline: the watchdog rescued the lander from priority-inversion stalls, and saved telemetry enabled a remote software fix.</li>
<li>Hardware reset puts every GPIO pin into floating Hi-Z input mode — always add external pull-down/pull-up resistors on MOSFET Gates and relays so loads default to a physically safe OFF state during every reboot.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chapter 10.8 &amp; 10.9: official MCUSR reset flags, 128 kHz watchdog oscillator, WDTCSR bit layout, 4-cycle WDCE timed sequence, and WDRF override rule.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">What Really Happened on Mars? — Mars Pathfinder (Mike Jones, 1997)</span><span class="lc-sub">Primary historical account of how priority inversion starved bus distribution (bc_dist), why bc_sched triggered watchdog resets that saved the lander, and how JPL patched it remotely.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Official reference for multi-core watchdogs (IWDT and Task Watchdog TWDT), esp_reset_reason(), and RTC_NOINIT_ATTR crash persistence.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Run the lesson’s 2-second hardware WDT, .noinit CRC-16 black box, and 3-strike Safe Mode sketch directly in your browser.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator (no login required)</span><span class="lc-sub">Verify visually why a 10 kOhm pull-down resistor on a MOSFET Gate guarantees a Fail-Safe OFF state when a Watchdog Reset floats MCU pins to Hi-Z.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Watchdog</span>
<h2>Watchdog là công tắc “người lái còn tỉnh” khắc thẳng trong silic — chỉ cho chó ăn khi việc thật đã xong, và luôn lưu lại lý do chip tự khởi động lại</h2>
<p class="lead">Chuyện gì xảy ra khi một mạch vi điều khiển gắn trên sân thượng hay trong hộp điện kín bị treo lúc 2 giờ sáng mà không có ai đứng cạnh bấm nút Reset? Bài này giúp bạn làm chủ bộ <strong>Watchdog Timer (bộ định thời chó canh)</strong> phần cứng: hiểu cách nó chạy độc lập để tự khởi động lại chip, biết đặt lệnh “cho chó ăn” đúng chỗ mà không che giấu lỗi thật, và lưu lại dấu vết treo an toàn mà không làm hỏng EEPROM hay để tải chạy mất kiểm soát.</p>

<h3>0. Vì sao thiết bị nhúng cần Watchdog phần cứng — không ai đứng canh cạnh nút Reset cả</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-timer-interrupt">Đã nhắc thoáng ở IOT102 8.3</a> (ý tưởng một phép kiểm an toàn kiểu watchdog) và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a> (cờ <code>WDRF</code> trong <code>MCUSR</code>). Ở bài này, ta đi tận gốc xuống thanh ghi silic, các chế độ hỏng thật và kiến trúc tự cứu chuẩn công nghiệp.</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy hình dung <strong>cần gạt “người lái còn tỉnh” (dead-man’s switch)</strong> trên đầu máy tàu hoả: chừng nào lái tàu còn tỉnh táo và đều đặn đạp giữ bàn đạp, đoàn tàu chạy êm ru; chỉ cần lái tàu ngất xỉu thả chân ra, đồng hồ đếm ngược chạm đáy và tàu tự kéo phanh khẩn cấp. Bộ <strong>Watchdog Timer (WDT — bộ định thời giám sát / chó canh)</strong> hoạt động y hệt vậy — giống một chú chó gác cổng có gắn đồng hồ hẹn giờ: lúc firmware khoẻ mạnh, nó định kỳ “cho chó ăn” (<em>feed / pet / kick</em>) để đặt đồng hồ đếm ngược về 0; ngay giây phút firmware bị treo trong vòng lặp vô tận hoặc chờ mãi một cảm biến hỏng, không còn ai ra cho ăn nữa, đồng hồ chạm 0 và chú chó lập tức kéo đường <code>RESET</code> phần cứng khởi động lại cả con chip!</p>
<p>Bạn gặp đúng bài toán này ở khắp mọi nơi, từ đồ án trường tới hệ thống ngoài đời:</p>
<ul>
<li><strong>Đồ án IOT102 &amp; trạm thời tiết trên sân thượng.</strong> Dây cảm biến dính xung nhiễu khi máy bơm gần đó bật tắt, bus I2C (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">bài 10.2</a>) bị treo giữa chừng khiến vòng <code>while (!done)</code> đứng hình mãi mãi. Khi hộp mạch đã gắn trên trần nhà hay mái tôn, không ai trèo thang lúc 2 giờ sáng chỉ để bấm nút Reset!</li>
<li><strong>So sánh trực tiếp với Node.js &amp; Docker trên VPS <code>cuongthai.com</code>.</strong> Trên server <a href="/courses/nodejs">Node.js</a> / <a href="/courses/docker">Docker</a> chạy <code>cuongthai.com</code>, bạn có <code>HEALTHCHECK</code> + <code>restart: unless-stopped</code> của Docker (hoặc <code>WatchdogSec=</code> của <code>systemd</code>) đứng bên ngoài giám sát và tự khởi động lại container nếu event loop Node.js bị đơ. Một vi điều khiển trần <em>không có hệ điều hành nào đứng bên ngoài canh hộ</em> — vì vậy hãng chip khắc hẳn một bộ đếm độc lập bằng transistor ngay bên trong silic!</li>
<li><strong>Thiết bị trong nhà &amp; tàu vũ trụ.</strong> Router Wi-Fi, máy giặt, hộp điều khiển động cơ ô tô (ECU) cho tới tàu đổ bộ Sao Hoả đều có Watchdog phần cứng để một lỗi hiếm gặp hay tia bức xạ làm lật bit không bao giờ biến thiết bị thành “cục gạch” vĩnh viễn.</li>
</ul>

<h3>1. Bên trong chip: Watchdog Timer trên ATmega328P chạy trong silic thế nào</h3>
<p>Mở mục 10.8 (<em>Watchdog Timer</em>) và mục 10.9 (<em>Register Description</em> — thanh ghi <code>MCUSR</code>/<code>WDTCSR</code>) trong datasheet Microchip ATmega328P (<code>Atmel-7810</code> bản 7810D) bạn sẽ thấy điểm ăn tiền nhất của thiết kế phần cứng: Watchdog Timer của ATmega328P được nuôi bằng một <strong>bộ dao động RC nội 128 kHz hoàn toàn độc lập</strong>, tách rời khỏi thạch anh 16 MHz nuôi CPU! Hãy đặt câu hỏi “nếu… thì sao?”: nếu một cú va đập làm nứt thạch anh 16 MHz hoặc lỗi cấu hình làm đứng xung nhịp chính của CPU thì sao? Vì bộ dao động 128 kHz của Watchdog vẫn chạy riêng rẽ trong silic, nó vẫn đếm hết giờ và kéo Reset cứu chip!</p>
<p><strong>Đánh đổi cần nhớ:</strong> khác với thạch anh, bộ dao động RC nội bị <em>trôi tần số</em> đáng kể theo điện áp nguồn (<code>VCC</code>) và nhiệt độ môi trường. Các mốc thời gian trong bảng datasheet (16 ms, 32 ms, 64 ms, …, 8 s ở 128 kHz) chỉ là giá trị <em>danh định (typical)</em> ở 5 V và 25 °C — tuyệt đối đừng bao giờ chọn biên độ an toàn sát rạt.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Lên cò</span><span class="lz-t">Xung 128 kHz độc lập</span><span class="lz-d">Bộ dao động RC riêng đi qua bộ chia tần lập trình được (<code>WDP3:0</code>), tạo hạn chờ danh định từ <code>16 ms</code> tới <code>8,192 s</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Khoẻ mạnh</span><span class="lz-t">Firmware chạy lệnh <code>wdr</code></span><span class="lz-d">Khi công việc thật đã hoàn tất, firmware gọi lệnh máy AVR <code>WDR</code> (<code>wdt_reset()</code>) để đặt bộ đếm watchdog về 0 trước khi nó tràn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Bị treo</span><span class="lz-t">Mất xung cho ăn</span><span class="lz-d">Bus cảm biến treo, deadlock hay bão ngắt ngăn bộ giám sát chạm tới <code>wdt_reset()</code>. Bộ đếm độc lập vẫn lầm lũi tiến về ngưỡng tràn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Cảnh báo</span><span class="lz-t">Tuỳ chọn ngắt <code>WDT_vect</code></span><span class="lz-d">Ở chế độ kép (<code>WDIE=1, WDE=1</code>), lần hết giờ đầu gọi <code>ISR(WDT_vect)</code> rồi phần cứng tự xoá <code>WDIE=0</code>, cho bạn vài micro-giây kịp ghi dấu vết treo vào SRAM <code>.noinit</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Cứu hộ</span><span class="lz-t">Reset phần cứng &amp; <code>WDRF=1</code></span><span class="lz-d">Khi hết giờ ở chế độ Reset, silic kéo Reset nội bộ, dựng cờ <code>WDRF</code> (bit 3) trong <code>MCUSR</code>, đưa mọi chân GPIO về <code>INPUT</code> thả nổi (Hi-Z) và nhảy lại vector <code>0x0000</code> (trên Arduino UNO là địa chỉ bootloader Optiboot trước do cầu chì <code>BOOTRST</code> được bật — vì thế bootloader có thể đã xoá <code>MCUSR</code> trước khi chạy chương trình của bạn).</span></div>
<div class="lz-step"><span class="lz-k">Bước 6 · Tháo cò sớm</span><span class="lz-t">Xoá <code>WDRF</code> &amp; tắt ở <code>.init3</code></span><span class="lz-d">Vì sau WDT Reset trên ATmega328P, WDT <em>vẫn bật ở mức ngắn nhất ~16 ms</em>, đoạn khởi động sớm phải lưu/xoá <code>MCUSR</code> rồi tắt WDT trước khi chạy <code>setup()</code> dài.</span></div>
</div>

<h4>1.1 Thanh ghi <code>WDTCSR</code> và bốn chế độ hoạt động</h4>
<p>Trên ATmega328P, thanh ghi 8 bit <strong>Watchdog Timer Control Register (<code>WDTCSR</code> — thanh ghi điều khiển Watchdog)</strong> nắm toàn bộ quyền sinh sát: bit 7 là <code>WDIF</code> (cờ ngắt WDT), bit 6 là <code>WDIE</code> (cho phép ngắt WDT), <strong>bit 5 là <code>WDP3</code></strong> (cẩn thận bẫy bố trí bit — <code>WDP3</code> bị tách riêng lên bit 5 thay vì nằm liền với <code>WDP2:0</code> ở bit 2..0!), bit 4 là <code>WDCE</code> (Watchdog Change Enable — khoá cho phép thay đổi), bit 3 là <code>WDE</code> (bật Reset hệ thống), và bit 2..0 là <code>WDP2:0</code>. Khi cầu chì phần cứng <code>WDTON</code> chưa bị bật ép (mặc định trên Arduino UNO), cặp bit <code>(WDE, WDIE)</code> chọn một trong bốn chế độ:</p>
<table>
<thead><tr><th><code>WDE</code></th><th><code>WDIE</code></th><th>Chế độ hoạt động</th><th>Hành động khi hết giờ</th><th>Ứng dụng kỹ thuật chính</th></tr></thead>
<tbody>
<tr><td><code>0</code></td><td><code>0</code></td><td><strong>Stopped (Tắt)</strong></td><td>Không làm gì (bộ đếm dừng)</td><td>Mặc định sau cấp điện (POR); tiết kiệm điện nhất khi không dùng WDT</td></tr>
<tr><td><code>0</code></td><td><code>1</code></td><td><strong>Interrupt Only (Chỉ ngắt)</strong></td><td>Gọi <code>ISR(WDT_vect)</code>, không reset</td><td>Đánh thức chip định kỳ khỏi chế độ ngủ sâu (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>)</td></tr>
<tr><td><code>1</code></td><td><code>0</code></td><td><strong>System Reset (Reset hệ thống)</strong></td><td>Reset phần cứng ngay + bật <code>WDRF=1</code></td><td>Cứu treo tiêu chuẩn (chế độ mà <code>wdt_enable()</code> thiết lập)</td></tr>
<tr><td><code>1</code></td><td><code>1</code></td><td><strong>Interrupt + System Reset (Chế độ kép)</strong></td><td>Lần 1 gọi <code>ISR(WDT_vect)</code> và tự xoá <code>WDIE=0</code>; lần 2 kéo Reset phần cứng</td><td><strong>Hộp đen “hơi thở cuối”:</strong> kịp ghi giai đoạn/uptime vào SRAM <code>.noinit</code> ngay trước khi reset!</td></tr>
</tbody>
</table>

<h4>1.2 Khoá an toàn 4 chu kỳ <code>WDCE</code> — và cái bẫy bootloop 16 ms kinh điển</h4>
<p>Điều gì xảy ra nếu một con trỏ chạy loạn hay xung nhiễu điện khiến CPU nhảy bậy và ghi nhầm một byte rác vào <code>WDTCSR</code> — vô tình <em>tắt luôn</em> chính lưới an toàn sinh ra để bắt lỗi? Để chặn ghi nhầm, ATmega328P ép buộc một <strong>trình tự định thời 4 chu kỳ (timed sequence)</strong> để <strong>xoá bit <code>WDE</code> (từ <code>1</code> về <code>0</code>) hoặc đổi các bit chia tần <code>WDP3:0</code></strong>. Lưu ý chi tiết rất dễ sập bẫy của phần cứng: <em>bật</em> <code>WDE</code> từ <code>0</code> lên <code>1</code> lại <em>không cần</em> <code>WDCE</code> — nên nếu bạn quên mở khoá <code>WDCE</code> mà ghi thẳng <code>WDE + 2 s</code>, chip sẽ chấp nhận bật <code>WDE = 1</code> nhưng từ chối phần chia tần, vô tình kích hoạt Reset ở mức mặc định ngắn nhất <code>~16 ms</code>!</p>
<ol>
<li>Lưu <code>SREG</code> và tắt ngắt (<code>cli()</code>) để không có ISR nào chen ngang làm trôi mất chu kỳ trong cửa sổ mở khoá.</li>
<li>Gọi <code>wdt_reset()</code> (lệnh <code>WDR</code>) để bộ đếm đang gần chạm đáy không bất ngờ nổ giữa lúc đổi cấu hình.</li>
<li>Ghi đồng thời <code>1</code> vào <strong>cả <code>WDCE</code> và <code>WDE</code></strong> trong một lệnh: <code>WDTCSR |= (1u &lt;&lt; WDCE) | (1u &lt;&lt; WDE);</code> — phần cứng mở ra một cửa sổ nghiêm ngặt kéo dài đúng <strong>4 chu kỳ xung nhịp</strong>.</li>
<li>Trong vòng <strong>4 chu kỳ CPU</strong> (chỉ 250 ns ở 16 MHz!), ghi giá trị mới vào <code>WDTCSR</code> với <code>WDCE = 0</code>. Nếu bị ngắt chen ngang hoặc mã không tối ưu tốn quá 4 chu kỳ, phần cứng tự xoá <code>WDCE</code> và âm thầm từ chối lệnh ghi!</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vòng lặp khởi động lại vô tận mỗi 16 ms (Watchdog Bootloop do quên <code>WDRF</code> hoặc bootloader cũ).</strong> Hai đặc tính phần cứng của ATmega328P kết hợp tạo ra cơn ác mộng nổi tiếng với dân Arduino: (1) ngay sau một lần Watchdog System Reset, WDT <em>KHÔNG tự tắt</em> — nó giữ nguyên trạng thái bật ở <strong>thời gian ngắn nhất (~16 ms, <code>WDP = 0000</code>)</strong>; và (2) chừng nào bit <code>WDRF</code> trong <code>MCUSR</code> còn bằng <code>1</code>, phần cứng <strong>ép cứng <code>WDE = 1</code></strong>, khiến bạn không thể nào tắt được WDT! Nếu board dùng bootloader đời cũ (như một số Nano/Pro Mini cũ đợi 1–2 giây nạp code mà không tắt WDT), hoặc code của bạn quên <code>MCUSR &amp;= ~(1u &lt;&lt; WDRF);</code> trước khi gọi <code>wdt_disable()</code>, con chip sẽ tự reset lặp lại mỗi 16 ms mãi mãi cho tới khi rút điện hoặc nạp lại bằng mạch ISP! (Optiboot đời mới trên UNO R3 đã tắt WDT sớm, nhưng đặt hàm tháo cò WDT trong <code>.init3</code> vẫn là thói quen bắt buộc của kỹ sư firmware.)</p></div>

<p><strong>Giải thích cú pháp C — <code>__attribute__((naked))</code> và <code>__attribute__((section(".init3")))</code> là gì?</strong> Với trình biên dịch AVR-GCC, mã khởi động chạy nối tiếp các phân đoạn <code>.init0</code> tới <code>.init9</code> như một dải lệnh liên tục trước khi vào <code>main()</code> (nhớ lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a>). Đặt một hàm nhỏ vào <code>.init3</code> giúp nó chạy ngay sau khi dựng ngăn xếp và <em>trước cả</em> lúc xoá <code>.bss</code> hay vào <code>setup()</code>. Từ khoá <code>__attribute__((naked))</code> bảo trình biên dịch <em>không</em> sinh lệnh trả về <code>RET</code> ở cuối hàm (vì <code>.init3</code> chạy trượt thẳng sang <code>.init4</code> chứ không được gọi bằng <code>CALL</code> — có lệnh <code>RET</code> thừa sẽ rút rác từ ngăn xếp rỗng làm treo ngay lập tức!). Trong hàm <code>.init3</code>, chỉ viết vài thao tác thanh ghi đơn giản và macro avr-libc:</p>
<pre><code class="language-c">// Mau chuan avr-libc: chup MCUSR, xoa WDRF va tat WDT truoc khi vao setup()
#include &lt;avr/io.h&gt;
#include &lt;avr/wdt.h&gt;
#include &lt;avr/interrupt.h&gt;

uint8_t g_saved_mcusr __attribute__((section(".noinit")));

void wdt_early_init(void) __attribute__((naked)) __attribute__((section(".init3")));
void wdt_early_init(void) {
  g_saved_mcusr = MCUSR;   // luu lai co ly do reset truoc khi xoa
  MCUSR = 0u;              // BAT BUOC xoa WDRF=0 truoc thi wdt_disable() moi xoa duoc WDE!
  wdt_disable();           // tu chay trinh tu khoa 4 chu ky an toan
}

// Vi du thanh ghi tran: bat Che do kep (Ngat + Reset) ~4 s (WDP3:0 = 1000)
// Can bien dich voi -Os/-O2 (hoac assembly) de hai lenh ghi WDTCSR nam gon trong 4 chu ky!
static void wdt_arm_dual_4s(void) {
  uint8_t sreg = SREG;
  cli();
  wdt_reset();
  WDTCSR |= (1u &lt;&lt; WDCE) | (1u &lt;&lt; WDE);                 // lenh ghi #1: mo cua so khoa 4 chu ky
  WDTCSR  = (1u &lt;&lt; WDIE) | (1u &lt;&lt; WDE) | (1u &lt;&lt; WDP3);  // lenh ghi #2: phai chay &lt;= 4 chu ky sau! (WDP3 = bit 5)
  SREG = sreg;
}</code></pre>
<p><strong>Lưu ý cực quan trọng về trình biên dịch (vì sao <code>|=</code> rồi <code>=</code> có thể hỏng khi bật <code>-O0</code>):</strong> hai dòng trên là <em>hai lệnh ghi thanh ghi riêng biệt</em> và lệnh thứ hai phải chạy trong đúng 4 chu kỳ CPU sau lệnh đầu. Nếu biên dịch không tối ưu (<code>-O0</code>), trình biên dịch có thể sinh thêm lệnh trung gian làm vượt quá 4 chu kỳ và phần cứng âm thầm bỏ qua! <strong>Trong thực tế, hãy dùng <code>wdt_enable()</code> / <code>wdt_disable()</code> của avr-libc</strong> vì chúng được viết sẵn bằng mã hợp ngữ (assembly) để bảo đảm chắc chắn đúng 4 chu kỳ bất kể cờ biên dịch (còn khi tự cấu hình Chế độ kép, hãy bật tối ưu <code>-Os</code>/<code>-O2</code> hoặc dùng inline assembly). <em>(Đoạn AVR này chạy trên Wokwi/board ATmega328P thật — xem mục <code>🔌</code> ở dưới; quy tắc thanh ghi và khoá 4 chu kỳ y hệt như Demo 01 chạy thật trên máy tính ngay sau đây.)</em></p>

<p><strong>Demo 01 (chạy thật trên máy tính của bạn):</strong> tệp <code>chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky.c</code> mô phỏng trọn vẹn từng bit <code>WDTCSR</code>, bộ đếm ngược khoá 4 chu kỳ <code>WDCE</code> (gồm cả việc bật <code>WDE</code> không cần <code>WDCE</code> nhưng phần chia tần <code>WDP3:0</code> bị từ chối), quy tắc <code>MCUSR.WDRF</code> ép giữ <code>WDE = 1</code>, và tính ra toàn bộ 10 mức thời gian danh định từ bộ dao động 128 kHz (kèm cột biên độ trôi giả định <code>&plusmn;15%</code> để bạn thấy trực quan vì sao không được chọn biên quá sát):</p>
<div class="out">=== DEMO 01: THANH GHI WDTCSR &amp; KHOA 4 CHU KY (ATmega328P) ===

-- 1) Thu ghi WDTCSR khi CHUA mo khoa WDCE --
[GHI] bat WDE + 2s (khong WDCE)            -&gt; CHI NHAN WDE=1, TU CHOI WDP (khong WDCE) | 0x00 -&gt; 0x08 | mode=System Reset | WDP=0

-- 2) Mo khoa WDCE nhung bi tre 6 chu ky (&gt; 4 chu ky) --
[GHI] mo khoa WDCE|WDE                     -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
      ... ngat/lenh thua chiem 6 chu ky -&gt; WDCE tu xoa (con 0 chu ky)
[GHI] ghi WDE + 2s sau 6 chu ky            -&gt; BI TU CHOI (het han WDCE) | 0x08 -&gt; 0x08 | mode=System Reset | WDP=0

-- 3) Trinh tu chuan (cli + ghi trong 2 chu ky &lt;= 4 chu ky): che do kep 4s --
[GHI] mo khoa WDCE|WDE (cli)               -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
[GHI] ghi WDIE|WDE + WDP=8 (4s)            -&gt; CHAP NHAN | 0x18 -&gt; 0x68 | mode=Interrupt + System Reset | WDP=8

-- 4) Bay kinh dien sau Watchdog Reset: quen xoa MCUSR.WDRF truoc khi tat --
      Sau WDT Reset: MCUSR=0x08 (WDRF=1), WDTCSR=0x08 (WDE=1, WDP=0 -&gt; ~16 ms!)
[GHI] mo khoa WDCE|WDE (quen xoa WDRF)     -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
[GHI] ghi 0x00 de tat WDT                  -&gt; CHAP NHAN | 0x18 -&gt; 0x08 | mode=System Reset | WDP=0 [BI EP WDE=1 VI WDRF=1!]

-- 5) Cach tat DUNG: xoa MCUSR.WDRF = 0 truoc, roi moi chay trinh tu 4 chu ky --
      Da xoa WDRF -&gt; MCUSR=0x00
[GHI] mo khoa WDCE|WDE (da xoa WDRF)       -&gt; mo khoa WDCE=1 (cua so = 4 chu ky) | WDTCSR=0x18
[GHI] ghi 0x00 de tat WDT                  -&gt; CHAP NHAN | 0x18 -&gt; 0x00 | mode=Stopped (Tat) | WDP=0

-- 6) Bang timeout danh dinh cua WDT ATmega328P (dao dong noi 128 kHz, vi du sai lech +-15%) --
WDP3:0 | Macro avr-libc | Chu ky 128kHz | Danh dinh (ms) | Gia dinh -15% .. +15% (ms)
-------+----------------+---------------+----------------+----------------------------
  0000 | WDTO_15MS      |          2048 |           16.0 |       13.6 .. 18.4      
  0001 | WDTO_30MS      |          4096 |           32.0 |       27.2 .. 36.8      
  0010 | WDTO_60MS      |          8192 |           64.0 |       54.4 .. 73.6      
  0011 | WDTO_120MS     |         16384 |          128.0 |      108.8 .. 147.2     
  0100 | WDTO_250MS     |         32768 |          256.0 |      217.6 .. 294.4     
  0101 | WDTO_500MS     |         65536 |          512.0 |      435.2 .. 588.8     
  0110 | WDTO_1S        |        131072 |         1024.0 |      870.4 .. 1177.6    
  0111 | WDTO_2S        |        262144 |         2048.0 |     1740.8 .. 2355.2    
  1000 | WDTO_4S        |        524288 |         4096.0 |     3481.6 .. 4710.4    
  1001 | WDTO_8S        |       1048576 |         8192.0 |     6963.2 .. 9420.8    </div>
<p>Hãy để ý ba chi tiết cực thực tế trong kết quả Demo 01: thứ nhất, ở thí nghiệm 1, ghi <code>WDE + 2s</code> khi chưa mở khoá <code>WDCE</code> làm <code>WDTCSR</code> nhảy từ <code>0x00</code> lên <code>0x08</code> — phần cứng vẫn bật Reset nhưng từ chối prescaler, để lại timeout mặc định chỉ <code>~16 ms</code>! Thứ hai, thư viện avr-libc đặt tên hằng là <code>WDTO_15MS</code>, <code>WDTO_30MS</code>, <code>WDTO_60MS</code>… vì lý do lịch sử dù phép chia chuẩn <code>2048 / 128 kHz = 16,0 ms</code> (và <code>1048576 / 128 kHz = 8192 ms</code>); thứ ba, ở thí nghiệm 4, dù đã mở khoá 4 chu kỳ đúng luật và ghi <code>0x00</code>, thanh ghi vẫn bị phần cứng ép giữ <code>0x08</code> (<code>WDE = 1</code>) cho tới khi thí nghiệm 5 xoá <code>MCUSR.WDRF = 0</code> trước!</p>

<h3>2. Cho chó ăn đúng chỗ — và vì sao cho ăn trong Timer ISR là sai lầm chết người</h3>
<p>Bật Watchdog chỉ tốn đúng một dòng (<code>wdt_enable(WDTO_2S)</code>). Thiết kế <em>đặt lệnh <code>wdt_reset()</code> ở đâu và khi nào</em> mới là ranh giới giữa mã đồ chơi và firmware công nghiệp bền bỉ.</p>
<p><strong>Phản mẫu #1 (lỗi số một của người mới): gọi <code>wdt_reset()</code> bên trong Timer ISR!</strong> Rất nhiều bạn mới học nghĩ: <em>“Mình cứ đặt <code>wdt_reset()</code> vào <code>ISR(TIMER1_COMPA_vect)</code> mỗi 200 ms cho chắc ăn, khỏi bao giờ sợ reset oan!”</em> Hãy nghĩ chuyện gì xảy ra khi <code>loop()</code> bị kẹt chết trong <code>while (!i2c_ready);</code>: phần cứng Timer1 <em>đâu có quan tâm</em> <code>loop()</code> đã chết — nó vẫn đều đặn kích ngắt mỗi 200 ms và vui vẻ cho chú chó ăn! Xe robot lao thẳng vào tường, máy bơm chạy cạn nước cháy cuộn dây, còn chú chó gác cổng vẫn no nê ngủ yên không hề báo động.</p>
<p><strong>Phản mẫu #2: rải <code>wdt_reset()</code> vào khắp các vòng <code>while</code> chờ phần cứng.</strong> Viết <code>while (!sensor_ready()) { wdt_reset(); }</code> biến một cảm biến hỏng thành vòng lặp tự cho chó ăn vĩnh viễn. Mọi vòng chờ phần cứng phải có <em>thời hạn chờ riêng</em> (dùng <code>millis()</code> hoặc máy trạng thái ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-4-may-trang-thai">bài 6.4</a>), tuyệt đối không đặt lệnh cho ăn vô điều kiện bên trong.</p>
<p><strong>Giải pháp chuẩn công nghiệp: Bản đồ bit nhịp tim tác vụ tập trung (Task Heartbeat Bitmap).</strong> Chỉ đặt <code>wdt_reset()</code> tại <strong>DUY NHẤT MỘT chỗ</strong> — bộ giám sát ở cuối <code>loop()</code> (hoặc một task giám sát riêng trong RTOS). Cấp cho mỗi phân hệ quan trọng đúng một bit trong biến <code>heartbeat_mask</code> (<code>TASK_SENSOR_BIT</code>, <code>TASK_CONTROL_BIT</code>, <code>TASK_COMM_BIT</code>). Mỗi tác vụ chỉ được bật bit của mình <em>sau khi hoàn thành thật sự một chu kỳ công việc</em>. Bộ giám sát chỉ cho Watchdog phần cứng ăn khi <strong>tất cả các bit bắt buộc đều đã bật</strong> (<code>(mask &amp; ALL_TASKS_MASK) == ALL_TASKS_MASK</code>), rồi xoá mặt nạ về <code>0</code>. Chỉ cần <em>một</em> tác vụ duy nhất bị kẹt, mặt nạ không bao giờ đủ bit, lệnh cho ăn dừng lại và Watchdog lập tức cứu cả hệ thống!</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Tác vụ</span><span class="lz-v">Các máy trạng thái cảm biến, điều khiển, truyền thông chạy từng bước không chặn và chỉ gọi <code>wdt_sup_checkin(bit)</code> khi có tiến triển thật.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Cổng Bitmap</span><span class="lz-v">Một bộ giám sát tập trung duy nhất kiểm <code>(heartbeat_mask &amp; ALL_TASKS_MASK) == ALL_TASKS_MASK</code> — không tác vụ đơn lẻ nào được tự ý gọi <code>wdt_reset()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Cửa sổ WWDG</span><span class="lz-v">Trên MCU chuyên sâu (như STM32 <code>WWDG</code>), phần cứng còn chặn cả cận dưới <code>T_min</code>: cho ăn <em>quá sớm</em> bắt quả tang lỗi vòng lặp chạy loạn (runaway loop) nhảy thẳng tới lệnh cho ăn.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Silic WDT</span><span class="lz-v">Bộ đếm phần cứng độc lập kéo Reset nếu quá hạn <code>T_max</code> không nhận được lượt cho ăn hợp lệ, phá vỡ mọi thế bế tắc hay treo bus.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt thời hạn WDT quá sát chu kỳ xấu nhất cộng sai số bộ dao động RC.</strong> Giả sử bình thường <code>loop()</code> chạy hết 50 ms, nhưng mỗi phút một lần việc ghi trang Flash hoặc nối lại Wi-Fi tốn 900 ms. Nếu bạn đặt WDT <code>1 s</code> mà trời lạnh làm bộ dao động RC chạy nhanh hơn 15% (thực tế chỉ còn ~870 ms), Watchdog sẽ nhẫn tâm reset một thiết bị <em>đang khoẻ mạnh</em> mỗi phút một lần! Quy tắc vàng: đo thời gian chu kỳ xấu nhất, chia nhỏ mọi việc nặng thành máy trạng thái không chặn, và đặt <code>T_WDT &ge; 2&ndash;3 &times; T_chu_ky_xau_nhat</code> sau khi đã trừ sai số dao động RC.</p></div>

<p><strong>Xử lý Watchdog khi có việc dài hợp lệ (ghi Flash/OTA, nối lại Wi-Fi, ghi khối EEPROM):</strong> đây là câu phỏng vấn firmware rất hay gặp, và nguyên tắc là <strong>tuyệt đối không tắt Watchdog (<code>wdt_disable()</code>)</strong> trong lúc làm việc dài! Xoá Flash, tải bản cập nhật OTA hay bắt tay Wi-Fi/TLS chính là những khoảnh khắc dễ dính sụt áp hoặc đứt mạng gây treo vĩnh viễn nhất. Thay vào đó, hãy dùng hai cách an toàn: (1) <strong>chia nhỏ việc dài thành từng bước có giới hạn</strong> (ví dụ ghi từng trang Flash/EEPROM 256 byte hoặc chạy từng bước máy trạng thái nối Wi-Fi không chặn) và chỉ cho chó ăn giữa các bước đã <em>kiểm chứng tiến triển thật</em> (đúng checksum, nhận ACK, còn trong số lần thử cho phép); hoặc (2) nếu một thao tác phần cứng nguyên tử (như xoá một sector Flash lớn) chắc chắn tốn lâu hơn mức bình thường, hãy <strong>tạm thời nâng timeout WDT lên mức trần có giới hạn</strong> (ví dụ đổi từ <code>2 s</code> lên <code>8 s</code>) ngay trước khi xoá rồi trả lại <code>2 s</code> ngay khi xong.</p>

<p><strong>Demo 02 (hàm C thuần dùng lại được ngay trên phần cứng):</strong> xem lõi hàm giám sát trong <code>chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap.c</code> — đúng cùng một struct và hàm C đó biên dịch chạy kiểm thử trên laptop (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>) rồi dán thẳng sang dự án Arduino/STM32:</p>
<pre><code class="language-c">// Ham C thuan: Ban do bit nhip tim (Heartbeat Bitmap) + Watchdog cua so (Demo 02)
#define TASK_SENSOR_BIT   (1u &lt;&lt; 0)
#define TASK_CONTROL_BIT  (1u &lt;&lt; 1)
#define TASK_COMM_BIT     (1u &lt;&lt; 2)
#define ALL_TASKS_MASK    (TASK_SENSOR_BIT | TASK_CONTROL_BIT | TASK_COMM_BIT)

static void wdt_sup_checkin(WatchdogSupervisor *s, uint8_t task_bit) {
  s-&gt;heartbeat_mask |= task_bit;
}

static int wdt_sup_try_feed(WatchdogSupervisor *s, bool force_feed) {
  if (force_feed || ((s-&gt;heartbeat_mask &amp; ALL_TASKS_MASK) == ALL_TASKS_MASK)) {
    if (s-&gt;windowed &amp;&amp; s-&gt;elapsed_ms &lt; WWDG_WINDOW_MIN) {
      s-&gt;reset_count++; s-&gt;elapsed_ms = 0u; s-&gt;heartbeat_mask = 0u;
      return 2; // Cho an qua som (&lt; T_min) -&gt; bat loi runaway loop!
    }
    s-&gt;elapsed_ms = 0u; s-&gt;heartbeat_mask = 0u; s-&gt;feed_count++;
  }
  return 0;
}</code></pre>
<p>Chạy Demo 02 so sánh trọn vẹn 3 kịch bản khi tác vụ <code>CONTROL</code> bất ngờ treo từ <code>t = 950 ms</code> (A: Timer ISR tự cho ăn mỗi 200 ms; B: Heartbeat Bitmap tập trung; C: Watchdog cửa sổ <code>[400 ms, 1000 ms]</code> bắt quả tang lần cho ăn quá sớm lúc <code>150 ms</code>):</p>
<div class="out">=== DEMO 02: CHO CHO AN SAI TRONG ISR vs HEARTBEAT BITMAP vs WINDOWED WDT ===
Gia dinh: WDT timeout = 1000 ms | Cua so WWDG = [400 ms, 1000 ms] | CONTROL treo tu t=950 ms

[A - SAI: cho an trong Timer ISR]
  Den t=4000 ms: CONTROL chay 4 lan (da chet tu 950 ms) | So lan cho an=20 | WDT reset=0
  Ket luan: HE THONG TREO VINH VIEN vi Timer ISR van lua Watchdog!

[B - DUNG: Task Heartbeat Bitmap tap trung (yeu cau du 3 bit 0x07)]
  t= 300 ms | Du 3 tac vu (mask=0x07) -&gt; CHO CHO AN hop le (lan #1)
  t= 600 ms | Du 3 tac vu (mask=0x07) -&gt; CHO CHO AN hop le (lan #2)
  t= 900 ms | Du 3 tac vu (mask=0x07) -&gt; CHO CHO AN hop le (lan #3)
  t= 950 ms | SU CO: tac vu CONTROL bi treo (khong con bao song)
  t=1900 ms | WDT HET GIO (thieu bit CONTROL, mask=0x05!) -&gt; TU RESET CUU HE THONG!
  Ket luan: Phat hien tac vu chet va tu hoi phuc sau dung 1 chu ky WDT (1000 ms).

[C - WINDOWED WDT: cua so hop le [400 ms, 1000 ms]]
  Lan 1: cho an sau 600 ms -&gt; HOP LE (trong cua so [400..1000] ms)
  Lan 2: cho an sau 500 ms -&gt; HOP LE (trong cua so [400..1000] ms)
  Lan 3: cho an sau 150 ms -&gt; RESET NGAY (QUA SOM &lt; 400 ms: nghi ngo runaway loop!)</div>
<p>Đọc kỹ dòng 13: đúng tại <code>t = 1900 ms</code> (chính xác <code>1000 ms</code> sau lần cho ăn #3 ở <code>900 ms</code>), <code>mask = 0x05</code> (nhị phân <code>101</code>: có <code>SENSOR</code> và <code>COMM</code>, thiếu đúng bit 1 của <code>CONTROL</code>!), nên bộ giám sát không cho ăn và Watchdog kéo Reset cứu hệ thống — trong khi kịch bản A vẫn đều đặn cho chó ăn 20 lần suốt lúc tác vụ điều khiển đã chết đứng!</p>

<h3>3. Lưu lý do reset và “Hộp đen sự cố” trong <code>.noinit</code> — mà không phá hỏng EEPROM</h3>
<p>Watchdog Reset chỉ là <strong>miếng băng cá nhân sơ cứu, không phải thuốc chữa bệnh</strong>. Nếu thiết bị ngoài hiện trường âm thầm tự khởi động lại 2 lần mỗi ngày mà không để lại dấu vết nào, bạn hoàn toàn mù tịt không biết đó là sụt áp nguồn, lỗi driver I2C hay người dùng rút điện. Vì vậy firmware chuyên nghiệp luôn kết hợp bộ ba công cụ sau:</p>
<ol>
<li><strong>Cờ lý do reset phần cứng (<code>MCUSR</code> trên AVR, <code>esp_reset_reason()</code> trên ESP32):</strong> đọc ngay đầu chương trình (trong <code>.init3</code> trên AVR) rồi xoá lập tức để các cờ không cộng dồn qua nhiều lần khởi động (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a>).</li>
<li><strong>“Hộp đen” dấu vết treo (Crash Breadcrumb) trong SRAM <code>.noinit</code>:</strong> biến toàn cục thông thường nằm ở <code>.bss</code> hoặc <code>.data</code> nên bị mã khởi động xoá sạch mỗi lần reset. Nhưng bản thân SRAM <strong>vẫn giữ nguyên dữ liệu sau một cú Watchdog Reset</strong> miễn là điện nguồn không bị cắt! Khi đặt một <code>struct CrashBreadcrumb</code> nhỏ vào phân đoạn <code>.noinit</code>, mã giai đoạn và thời điểm trước khi treo sẽ sống sót nguyên vẹn sang lần khởi động kế tiếp.</li>
<li><strong>Số thần chú (Magic Number) + Mã kiểm tra CRC-16:</strong> khi mới cắm điện lần đầu (<code>PORF</code>), vùng SRAM <code>.noinit</code> chứa toàn byte rác ngẫu nhiên. Đóng dấu một hằng 32 bit cố định <code>magic = 0x57445431u</code> (<code>"WDT1"</code>) kèm mã kiểm tra <strong>CRC-16/CCITT</strong> trên toàn cấu trúc giúp code lúc boot khẳng định chắc chắn đâu là hộp đen thật từ lần treo trước và đâu là rác lúc mới cấp điện.</li>
</ol>

<p><strong>Giải thích cú pháp C — vì sao dùng <code>offsetof(CrashBreadcrumb, crc16)</code> thay vì <code>sizeof(CrashBreadcrumb) - 2</code>?</strong> Trên CPU 32 bit hoặc 64 bit (laptop của bạn, STM32, ESP32), trình biên dịch thường chèn thêm <strong>byte đệm căn lề (struct padding)</strong> ở cuối <code>struct</code> để tổng kích thước chia hết cho 4! Với cấu trúc 14 byte <code>CrashBreadcrumb</code> dưới đây, trên máy 64 bit <code>sizeof(CrashBreadcrumb)</code> thực tế bằng <code>16</code> byte (dư 2 byte padding sau <code>crc16</code>). Nếu bạn lấy <code>sizeof - 2 = 14</code>, hàm CRC sẽ tính đè lên cả chính trường <code>crc16</code> ở vị trí 12..13 và sai bét! Macro chuẩn <code>offsetof(CrashBreadcrumb, crc16)</code> trong <code>&lt;stddef.h&gt;</code> trả về đúng số byte đứng trước trường <code>crc16</code> trên mọi kiến trúc CPU:</p>
<pre><code class="language-c">// Ham C thuan: Hop den CrashBreadcrumb trong SRAM .noinit co Magic + CRC-16 (Demo 03)
typedef struct {
  uint32_t magic;          // 0x57445431 ("WDT1")
  uint16_t boot_count;     // tong so lan khoi dong tu luc cam dien
  uint8_t  wdt_streak;     // so lan WDT reset lien tiep chua kip chay on dinh
  uint8_t  last_stage;     // dau vet: giai doan firmware dang chay luc bi treo
  uint32_t last_uptime_ms; // moc thoi gian checkpoint gan nhat
  uint16_t crc16;          // CRC-16/CCITT cho cac byte [0 .. offsetof(crc16)-1]
} CrashBreadcrumb;

static uint16_t breadcrumb_calc_crc(const CrashBreadcrumb *b) {
  return crc16_ccitt((const uint8_t *)b, offsetof(CrashBreadcrumb, crc16));
}</code></pre>
<p><strong>Khai thác Chế độ kép (<code>WDIE + WDE</code>) cho an toàn:</strong> nếu bật đồng thời <code>WDIE</code> và <code>WDE</code> trên ATmega328P (như hàm <code>wdt_arm_dual_4s()</code> ở mục 1.2), lần hết giờ đầu nhảy vào <code>ISR(WDT_vect)</code> và phần cứng tự xoá <code>WDIE = 0</code>; nếu chip vẫn treo, lần hết giờ thứ hai kéo Reset cứng. Nhớ kỷ luật <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>: giữ <code>ISR(WDT_vect)</code> siêu ngắn — chỉ chép mã giai đoạn và uptime từ biến <code>volatile</code> vào struct <code>.noinit</code> rồi cập nhật CRC (vài micro-giây). <strong>Tuyệt đối không</strong> gọi <code>Serial.print()</code> hay ghi EEPROM chậm (~3,3 ms mỗi byte) bên trong <code>ISR(WDT_vect)</code>:</p>
<pre><code class="language-c">// Che do kep AVR (WDIE=1, WDE=1): ISR "hoi tho cuoi" sieu ngan truoc khi Reset cung
extern volatile uint8_t  g_current_stage; // firmware cap nhat moi khi buoc vao giai doan moi
extern volatile uint32_t g_uptime_ms;     // bo dem tick 1 ms cap nhat nhanh
extern CrashBreadcrumb   g_box;           // dat trong SRAM .noinit

ISR(WDT_vect) {
  g_box.last_stage     = g_current_stage; // ghi lai CPU dang ket o giai doan nao
  g_box.last_uptime_ms = g_uptime_ms;     // ghi moc thoi gian xap xi luc treo
  g_box.crc16          = breadcrumb_calc_crc(&amp;g_box);
  // Phan cung da tu xoa WDIE=0; neu van treo, lan het gio ke tiep se keo RESET cung!
}</code></pre>
<p><em>(Lưu ý: sketch Wokwi ở mục <code>🔌</code> phía dưới dùng chế độ đơn chuẩn <code>wdt_enable(WDTO_2S)</code> và chủ động gọi <code>box_mark_stage()</code> trước các thao tác rủi ro để tương thích gọn với macro avr-libc; khi bạn chuyển sang Chế độ kép bằng <code>wdt_arm_dual_4s()</code>, chỉ cần thêm đúng hàm <code>ISR(WDT_vect)</code> trên để tự động đóng dấu mọi cú treo bất ngờ.)</em></p>
<p><strong>Chế độ an toàn (Safe Mode) chặn đứng vòng lặp crash vô tận:</strong> nếu dây cảm biến I2C bị chập thật xuống <code>GND</code> khiến firmware cứ khởi động lên tới <code>STAGE_I2C_READ</code> là lại treo thì sao? Cứ reset mãi mãi không sửa được dây đứt mà còn làm relay/động cơ giật liên tục. Hãy đếm <code>wdt_streak</code> (số lần WDT reset liên tiếp), chỉ xoá về <code>0</code> sau khi thiết bị chạy ổn định một khoảng thời gian (ví dụ 10–60 giây). Nếu <code>wdt_streak</code> chạm ngưỡng <code>MAX_WDT_STREAK = 3</code>, lập tức chuyển sang <strong>Safe Mode (Chế độ an toàn)</strong>: khoá tắt toàn bộ động cơ/relay, bật đèn báo lỗi, giữ cổng chẩn đoán UART/mạng hoạt động chờ kỹ sư xử lý!</p>
<p><strong>Demo 03 (chạy thật trên máy tính):</strong> <code>chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop.c</code> mô phỏng từ lúc mới cắm điện (SRAM đầy rác <code>0xA5</code>), gặp 1 lần treo ở <code>STAGE_I2C_READ</code> rồi hồi phục xoá streak, sau đó dây I2C chập mass gây treo 3 lần liên tiếp và tự khoá vào Safe Mode:</p>
<div class="out">=== DEMO 03: HOP DEN .noinit + CRC-16 + SAFE MODE CHONG BOOTLOOP ===

--- Lan 1: Cam dien lan dau (SRAM chua rac 0xA5...) ---
[BOOT] Nguyen nhan: POWER_ON (PORF)      | .noinit CRC: KHONG HOP LE (rac SRAM / cap dien moi)
       -&gt; Khoi tao hop den sach: boot=1, wdt_streak=0

--- Lan 2: Bi treo trong STAGE_I2C_READ -&gt; WDT Reset ---
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=4500 ms | boot=2 | wdt_streak=1/3
       -&gt; He thong chay on dinh 65000 ms -&gt; xoa wdt_streak = 0

--- Lan 3..5: Day I2C chap mass gay treo lien tiep moi lan boot ---
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=850 ms | boot=3 | wdt_streak=1/3
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=900 ms | boot=4 | wdt_streak=2/3
[BOOT] Nguyen nhan: WATCHDOG (WDRF)      | .noinit CRC: HOP LE
       -&gt; PHAT HIEN TREO TRUOC DO: chet tai STAGE_I2C_READ    luc uptime=950 ms | boot=5 | wdt_streak=3/3
       -&gt; [CANH BAO] Cham nguong 3 lan WDT lien tiep -&gt; CHUYEN SANG SAFE MODE (ngat tai, dung bootloop!)
       -&gt; Ket qua cuoi: Tai nguy hiem da tat an toan, giu nguyen ban ghi CRC=0xB1B5 de ky su doc!</div>

<h4>3.1 Bảo vệ EEPROM trước cơn bão Watchdog Reset (Reset Storm)</h4>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Đã học ở IOT102 9.1</a>: bộ nhớ EEPROM nội của ATmega328P chịu khoảng <strong>100.000 chu kỳ ghi mỗi ô</strong>, và thiết bị thương mại xoay vòng qua nhiều địa chỉ (<em>wear-levelling — cân bằng hao mòn</em>) để nhân tuổi thọ lên nhiều lần. Giờ hãy đặt câu hỏi “nếu… thì sao?” cực đau: <em>chuyện gì xảy ra nếu bạn ghi thẳng bộ đếm sự cố vào địa chỉ EEPROM <code>0</code> mỗi lần Watchdog reset, rồi một lỗi làm board rơi vào bootloop 2 giây?</em></p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi log thẳng vào 1 ô EEPROM mỗi lần Watchdog Reset sẽ giết chết ô nhớ chỉ sau 2,31 ngày!</strong> Với chu kỳ bootloop 2 giây, firmware thực hiện tới <code>43.200</code> lần ghi EEPROM mỗi ngày và đốt sạch 100.000 chu kỳ ghi trong đúng <code>200.000 giây (~2,31 ngày)</code>! Luôn giữ bộ đếm tần suất cao trong SRAM <code>.noinit</code> trước, đặt <strong>giới hạn tần suất ghi (rate-limit)</strong> (ví dụ tối đa 1 lần ghi EEPROM mỗi 10 phút), kết hợp <strong>Safe Mode</strong> sau 3 lần liên tiếp, và dùng bộ đệm vòng cân bằng hao mòn (wear-levelling) khi cần lưu lịch sử lỗi qua mất điện.</p></div>

<p><strong>Demo 04 (chạy thật trên máy tính):</strong> <code>chay/emb-7-4-watchdog/04-bao-ve-eeprom-khi-reset-storm.mjs</code> tính ra con số chính xác giữa ghi thẳng 1 ô EEPROM cố định so với chiến lược <code>.noinit</code> + rate-limit + Safe Mode và cân bằng hao mòn 32 ô:</p>
<div class="out">=== DEMO 04: TUOI THO EEPROM DUOI BAO WATCHDOG RESET (BOOTLOOP) ===

Gia dinh: do ben EEPROM = 100,000 lan ghi/o | Chu ky bootloop = 2s

[1] SAI - Ghi thang 1 o EEPROM co dinh moi lan WDT reset (khong Safe Mode):
    So lan ghi trong 1 ngay (86400s): 43200 lan/ngay
    O EEPROM cham 100.000 lan va HONG sau: 200000 giay (~2.31 ngay!)

[2] DUNG - Luu trong .noinit + rate-limit 600s + Safe Mode sau 3 lan:
    Sau con bao loi 72 gio: wdt_streak=3 | safe_mode=true | So lan ghi EEPROM=1
    Ket luan: Bao ve tuyet doi EEPROM — chi ton dung 1 lan ghi thay vi 100.000 lan!

[3] So sanh khi thiet bi gap su co that (4 lan/ngay, co ghi lich su su co):
    - 1 o co dinh         : toi da 100,000 ban ghi -&gt; ~68.5 nam
    - Wear-levelling 32 o : toi da 3,200,000 ban ghi -&gt; ~2191.8 nam (gap 32x)</div>

<h3>4. Sự cố lịch sử: Mars Pathfinder (1997) — khi Watchdog cứu cả một con tàu trên Sao Hoả</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a> bạn đã gặp sự cố kinh điển của tàu đổ bộ <strong>NASA Mars Pathfinder</strong> (tháng 7/1997, ghi chép gốc của Mike Jones từ báo cáo của kỹ sư trưởng JPL Glenn Reeves tại <a href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">cs.cornell.edu</a>). Vài ngày sau khi đáp xuống Sao Hoả, tàu liên tục tự khởi động lại toàn hệ thống. Trước khi mổ xẻ chuyện xảy ra trong máy tính bay, hãy hiểu rõ 4 khái niệm hệ điều hành nhúng bằng lời giản dị:</p>
<ul>
<li><strong>VxWorks:</strong> một hệ điều hành thời gian thực (RTOS) thương mại điều phối nhiều tác vụ trên cùng một CPU, luôn nhường quyền chạy trước cho tác vụ sẵn sàng có độ ưu tiên cao nhất.</li>
<li><strong>Mutex (khoá loại trừ tương hỗ):</strong> một “chiếc chìa khoá” duy nhất bảo đảm tại một thời điểm chỉ có đúng một tác vụ được truy cập tài nguyên dùng chung (ở đây là bus dữ liệu thông tin của tàu).</li>
<li><strong>Priority inversion (đảo ngược ưu tiên):</strong> lỗi lập lịch khiến một tác vụ ưu tiên cao bị chặn gián tiếp bởi một tác vụ ưu tiên trung bình không liên quan, chỉ vì một tác vụ ưu tiên thấp đang giữ chiếc mutex đó.</li>
<li><strong>Priority inheritance (kế thừa ưu tiên):</strong> cách hoá giải — khi tác vụ ưu tiên thấp đang giữ mutex mà tác vụ ưu tiên cao đang chờ, RTOS tạm cho tác vụ ưu tiên thấp “mượn” quyền ưu tiên cao để chạy cho xong nhanh rồi trả chìa khoá ngay.</li>
</ul>
<p><strong>Ví dụ đời thường cho đảo ngược ưu tiên:</strong> hãy tưởng tượng một công ty chỉ có <strong>một chiếc chìa khoá phòng họp (mutex)</strong>. Một nhân viên thực tập (ưu tiên <strong>THẤP</strong>) vào phòng trước và cầm chìa khoá để cất tài liệu. Vài giây sau, giám đốc (ưu tiên <strong>CAO</strong>) tới có cuộc họp khẩn và buộc phải đứng ngoài chờ chìa khoá. Chưa kịp bước ra trả chìa khoá, cậu thực tập lại bị một trưởng phòng (ưu tiên <strong>TRUNG BÌNH</strong>) gọi giật ra hành lang làm hộ việc lặt vặt kéo dài hàng tiếng! Thế là vị giám đốc tối quan trọng bị chặn gián tiếp bởi một trưởng phòng không hề liên quan — thứ tự ưu tiên bị đảo ngược hoàn toàn. Khi bật <strong>kế thừa ưu tiên (priority inheritance)</strong>, trong lúc cầm chìa khoá mà giám đốc đang cần, cậu thực tập được tạm đeo thẻ VIP của giám đốc nên không trưởng phòng nào chen ngang được; cậu xong việc trong vài giây, trả chìa khoá và giám đốc họp đúng giờ.</p>
<p><strong>Chuyện thật trên Sao Hoả — và cách Watchdog cứu cả sứ mệnh:</strong> trên máy tính chạy VxWorks của Pathfinder, một tác vụ khí tượng ưu tiên thấp đang giữ mutex của bus dữ liệu thông tin mà tác vụ ưu tiên cao <strong>phân phối dữ liệu bus (<code>bc_dist</code>)</strong> đang cần, đúng lúc các tác vụ truyền thông ưu tiên trung bình liên tục chen ngang chiếm CPU của tác vụ khí tượng. Vì bị kẹt chờ mutex, <code>bc_dist</code> không thể hoàn tất chu kỳ phân phối dữ liệu đúng hạn. Khi tác vụ ưu tiên cao hơn là <strong>bộ lập lịch bus (<code>bc_sched</code>)</strong> chạy kiểm tra và phát hiện <code>bc_dist</code> chưa xong đúng hạn, nó lập tức kích hoạt <strong>reset toàn hệ thống</strong> (đóng vai cơ chế giám sát kiểu watchdog) — cứu con tàu khỏi đứng hình vĩnh viễn cách Trái Đất hàng trăm triệu kilômét! Quan trọng không kém, nhờ hệ thống có lưu dấu vết reset và dữ liệu chẩn đoán gửi về, kỹ sư JPL đã tái hiện được lỗi dưới mặt đất rồi gửi bản vá từ xa bật <em>priority inheritance</em> cho mutex đó — chấm dứt hoàn toàn các lần reset suốt phần còn lại của sứ mệnh.</p>
<p><strong>Demo 05 (mô hình giáo dục chạy thật trên máy tính):</strong> <code>chay/emb-7-4-watchdog/05-watchdog-toan-cuc-va-bai-toan-pathfinder.mjs</code> dùng bộ mốc thời gian giả định giản lược (<code>LOW = 30 ms</code> giữ mutex, <code>HIGH = 10 ms</code> mô phỏng <code>bc_dist</code> cần mutex, <code>MED = 120 ms</code>, <code>WDT = 100 ms</code> mô phỏng hạn kiểm tra của <code>bc_sched</code> — mô hình minh hoạ cơ chế, không phải log bay thật của NASA) cho thấy rõ Watchdog nổ khi tắt Priority Inheritance và hoàn toàn yên ổn khi bật bản vá:</p>
<div class="out">=== DEMO 05: MO HINH WATCHDOG &amp; DAO NGUOC UU TIEN (MARS PATHFINDER 1997) ===
Gia dinh minh hoa: LOW can 30 ms (giu mutex), HIGH can 10 ms (can mutex), MED can 120 ms, WDT = 100 ms

[1] TAT Priority Inheritance (cau hinh ban dau):
    MED chen ngang LOW tu t=20 ms -&gt; HIGH doi mutex toi t=110 ms -&gt; WATCHDOG RESET!
    Trang thai luc bi reset: LOW con 10 ms | MED con 30 ms | HIGH con 10 ms

[2] BAT Priority Inheritance (ban va tu xa cua NASA):
    LOW tam muon uu tien cua HIGH, tra mutex o t=30 ms -&gt; HIGH xong luc t=40 ms -&gt; cho WDT an kip!
    Ket qua: WDT Reset = KHONG (0 lan) | HIGH xong som hon han 70 ms.</div>

<h3>5. Góc kẻ xấu, an toàn điện khi Reset và bản đồ đa chip (AVR · STM32 · ESP32)</h3>

<h4>5.1 Góc kẻ xấu &amp; độ tin cậy: Tấn công ép bão Watchdog (Watchdog DoS) và trạng thái an toàn Fail-Safe</h4>
<p>Kẻ xấu (hoặc nhiễu điện từ nặng trong nhà xưởng) có thể lợi dụng Watchdog như thế nào? Nếu kẻ tấn công tìm ra một gói tin mạng, khung UART hoặc yêu cầu BLE dị dạng khiến firmware của bạn treo 3 giây, chúng chỉ cần gửi lặp lại gói tin đó để biến công cụ tự cứu thành vũ khí <strong>Tấn công từ chối dịch vụ bằng bão Reset (Reset Storm / Availability DoS)</strong>:</p>
<ul>
<li><strong>Làm “mù” thiết bị:</strong> một camera an ninh hay đầu báo khói bị ép khởi động lại mỗi 3 giây sẽ mất giám sát trong suốt cửa sổ khởi động.</li>
<li><strong>Phá hỏng phần cứng từ xa:</strong> nếu firmware ghi thẳng EEPROM mỗi lần WDT reset, kẻ xấu làm mòn chết bộ nhớ chỉ sau vài ngày (Demo 04).</li>
<li><strong>Mở khoá hoặc kích tải trái phép trong lúc Reset:</strong> nếu một khoá cửa điện hay board relay vô tình nhả chốt hoặc bật tải trong tích tắc chip khởi động lại, kẻ xấu chỉ cần ép chip treo đúng một lần là mở được cửa!</li>
</ul>
<p><strong>Cách phòng thủ:</strong> đặt thời hạn chờ chặt trên mọi bộ phân tích gói tin/bus ngoài, bảo vệ EEPROM bằng rate-limit và Safe Mode, đồng thời thiết kế <strong>trạng thái mặc định an toàn phần cứng (Fail-Safe State)</strong> sao cho lúc MCU đang reset thì mọi tải nguy hiểm đều TẮT và cửa luôn KHOÁ.</p>

<h4>5.2 An toàn điện trong khoảnh khắc Watchdog kéo Reset (Chân GPIO thả nổi Hi-Z!)</h4>
<div class="callout danger"><p><strong>An toàn điện — chuyện gì xảy ra với các chân GPIO ngay giây phút Watchdog kéo Reset?</strong> Khi ATmega328P reset, phần cứng xoá toàn bộ thanh ghi hướng (<code>DDRB/C/D = 0</code>), lập tức đưa <strong>mọi chân GPIO về chế độ <code>INPUT</code> (trở kháng cao / thả nổi Hi-Z)</strong>! Hãy hỏi “nếu… thì sao?”: giả sử chân <code>D9</code> đang lái cổng Gate của N-MOSFET đóng động cơ DC, máy bơm hay thanh nhiệt (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>). Nếu bạn quên gắn điện trở kéo xuống <strong><code>10 k&Omega;</code> (pull-down)</strong> từ Gate xuống <code>GND</code>, điện áp cổng Gate rơi vào trạng thái <strong>không xác định</strong> — điện dung ký sinh ở cực Gate và nhiễu xung quanh có thể khiến cổng vẫn giữ mức đủ cao để MOSFET tiếp tục dẫn (hoặc bật/tắt chập chờn mất kiểm soát) trong lúc khởi động lại! Tương tự, module relay kích mức THẤP (active-low) cần điện trở kéo lên phù hợp để chắc chắn NGẮT khi reset. Ngoài ra, mỗi khi dùng MOSFET điều khiển <strong>tải cảm</strong> (động cơ DC hoặc cuộn dây relay), bắt buộc mắc thêm <strong>diode xả xung ngược (flyback diode)</strong> song song ngược chiều với cuộn dây để triệt xung điện áp ngược sinh ra lúc ngắt dòng (kể cả khi Watchdog Reset ngắt đột ngột), tránh đánh thủng MOSFET (xem lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>). Và luôn ghi nhớ: <strong>tuyệt đối không tự đấu nối điện lưới 220 V AC</strong> khi chưa có người có chuyên môn giám sát — hãy dùng module relay cách ly quang với tải thử điện áp thấp hoặc chạy mô phỏng, và không bao giờ nối thẳng cuộn dây relay/động cơ vào chân vi điều khiển.</p></div>

<h4>5.3 Bản đồ Watchdog đa chip: AVR · STM32 · ESP32</h4>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR — ATmega328P (Arduino UNO)</div><div class="lz-nsub">Một bộ WDT phần cứng chạy dao động RC <code>128 kHz</code> độc lập (<code>WDTCSR</code>, <code>&lt;avr/wdt.h&gt;</code>, ~16 ms tới ~8 s). Hỗ trợ chế độ Interrupt, Reset và Kép (Interrupt + Reset); không có chế độ cửa sổ. Đọc lý do ở <code>MCUSR</code>, lưu hộp đen ở <code>.noinit</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">STM32 — ARM Cortex-M (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Chương 12</a>)</div><div class="lz-nsub">Trang bị tới hai bộ Watchdog riêng biệt: <strong><code>IWDG</code></strong> (Independent Watchdog chạy xung nội LSI — cứu treo toàn phần và mất thạch anh) và <strong><code>WWDG</code></strong> (Window Watchdog chạy xung bus APB — ép cửa sổ <code>[T_min, T_max]</code> kèm ngắt cảnh báo sớm <code>EWI</code> ngay trước khi reset). Cờ reset nằm trong thanh ghi trạng thái của khối RCC.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 — FreeRTOS hai lõi (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">Chương 11</a>)</div><div class="lz-nsub">Nhiều tầng Watchdog trong ESP-IDF: <strong><code>IWDT</code></strong> (Interrupt Watchdog bắt ISR chạy/chặn quá lâu) và <strong><code>TWDT</code></strong> (Task Watchdog giám sát từng FreeRTOS task kể cả IDLE task mỗi lõi — cực kỳ nổi tiếng với thông báo <code>Task watchdog got triggered</code> khi một vòng <code>while(1)</code> quên gọi <code>vTaskDelay()</code>). Đọc lý do bằng <code>esp_reset_reason()</code> và giữ hộp đen qua reset bằng <code>RTC_NOINIT_ATTR</code>.</div></div></div>
</div>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal ngay tại thư mục bài học (macOS/Linux/Windows có trình biên dịch C <code>cc</code> và Node.js 22+) rồi tự tay biên dịch và chạy cả 5 demo để quan sát từng dòng kết quả thật:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky.c -lm
./chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap.c -lm
./chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop.c -lm
./chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop

node chay/emb-7-4-watchdog/04-bao-ve-eeprom-khi-reset-storm.mjs
node chay/emb-7-4-watchdog/05-watchdog-toan-cuc-va-bai-toan-pathfinder.mjs</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>

<h4>A. Wokwi Arduino UNO (WDT phần cứng thật + hộp đen <code>.noinit</code> CRC-16 + Safe Mode — không cần đăng nhập)</h4>
<p>Mở một dự án Arduino UNO mới tại <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (chạy trực tiếp trên trình duyệt không cần đăng nhập hay tạo tài khoản). Nhấn dấu <code>+</code> thêm 1 <strong>Pushbutton</strong>, 1 <strong>Red LED</strong> và 1 <strong>Resistor 220 &Omega;</strong>, rồi nối dây đúng bảng dưới đây (đèn LED tích hợp sẵn ở chân <code>D13</code> làm đèn nhịp tim):</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân linh kiện</th><th>&rArr; Nối tới</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td>Nút bấm (Gây treo)</td><td>Chân trái (<code>1.l</code>)</td><td>UNO <code>D2</code> (<code>INPUT_PULLUP</code>)</td><td>Nhấn để cố ý gây treo tại <code>STAGE_I2C_READ</code></td></tr>
<tr><td>Nút bấm (Gây treo)</td><td>Chân phải (<code>2.l</code>)</td><td>UNO <code>GND</code></td><td>Kéo <code>D2</code> xuống mức LOW khi nhấn</td></tr>
<tr><td>LED tích hợp trên UNO</td><td><code>D13</code></td><td>Có sẵn trên board</td><td>Chớp đều mỗi <code>300 ms</code> khi khoẻ; đứng im khi bị treo</td></tr>
<tr><td>LED đỏ (Safe Mode)</td><td>Anode (chân dài)</td><td>UNO <code>D8</code> qua điện trở <code>220 &Omega;</code></td><td>Sáng rực cố định sau 3 lần WDT reset liên tiếp (Safe Mode)</td></tr>
<tr><td>LED đỏ (Safe Mode)</td><td>Cathode (chân ngắn)</td><td>UNO <code>GND</code></td><td>Nối mass chung</td></tr>
</tbody>
</table>
<p>Dán trọn bộ mã sau vào <code>sketch.ino</code> (tái sử dụng đúng logic CRC-16 hộp đen và Heartbeat Bitmap của Demo 02 &amp; 03, kèm hàm tháo cò WDT sớm ở <code>.init3</code>):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: WDT phan cung 2s + thao co .init3 + Hop den .noinit CRC-16 + Safe Mode
#include &lt;avr/wdt.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stddef.h&gt;

#define PIN_BTN_HANG   2u
#define PIN_LED_HB     13u
#define PIN_LED_SAFE   8u
#define CRASH_MAGIC    0x57445431u
#define MAX_WDT_STREAK 3u

#define TASK_HB_BIT    (1u &lt;&lt; 0)
#define TASK_BTN_BIT   (1u &lt;&lt; 1)
#define ALL_TASK_BITS  (TASK_HB_BIT | TASK_BTN_BIT)

enum FirmwareStage {
  STAGE_BOOT = 0,
  STAGE_NORMAL_LOOP = 1,
  STAGE_I2C_READ = 2,
  STAGE_SAFE_MODE = 3
};

struct CrashBreadcrumb {
  uint32_t magic;
  uint16_t boot_count;
  uint8_t  wdt_streak;
  uint8_t  last_stage;
  uint32_t last_uptime_ms;
  uint16_t crc16;
};

// Dat trong .noinit de song sot qua WDT Reset ma khong bi doan .bss xoa ve 0
uint8_t g_saved_mcusr __attribute__((section(".noinit")));
struct CrashBreadcrumb g_box __attribute__((section(".noinit")));

static uint8_t  g_hb_mask = 0u;
static bool     g_safe_mode = false;
static uint32_t g_last_hb_ms = 0u;
static bool     g_led_state = false;

static uint16_t crc16_ccitt(const uint8_t *data, size_t len);
static uint16_t box_calc_crc(const struct CrashBreadcrumb *b);
static bool     box_is_valid(const struct CrashBreadcrumb *b);
static void     box_mark_stage(uint8_t stage);

// Chay truoc setup() de luu/xoa MCUSR va chong bootloop 16 ms
void wdt_early_init(void) __attribute__((naked)) __attribute__((section(".init3")));
void wdt_early_init(void) {
  g_saved_mcusr = MCUSR;
  MCUSR = 0u;
  wdt_disable();
}

static uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFFu;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)((uint16_t)data[i] &lt;&lt; 8);
    for (uint8_t b = 0; b &lt; 8u; b++) {
      crc = (crc &amp; 0x8000u) ? (uint16_t)((crc &lt;&lt; 1) ^ 0x1021u) : (uint16_t)(crc &lt;&lt; 1);
    }
  }
  return crc;
}

static uint16_t box_calc_crc(const struct CrashBreadcrumb *b) {
  return crc16_ccitt((const uint8_t *)b, offsetof(struct CrashBreadcrumb, crc16));
}

static bool box_is_valid(const struct CrashBreadcrumb *b) {
  return (b-&gt;magic == CRASH_MAGIC) &amp;&amp; (b-&gt;crc16 == box_calc_crc(b));
}

static void box_mark_stage(uint8_t stage) {
  g_box.last_stage = stage;
  g_box.last_uptime_ms = millis();
  g_box.crc16 = box_calc_crc(&amp;g_box);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_HANG, INPUT_PULLUP);
  pinMode(PIN_LED_HB, OUTPUT);
  pinMode(PIN_LED_SAFE, OUTPUT);
  digitalWrite(PIN_LED_SAFE, LOW);

  bool valid = box_is_valid(&amp;g_box);
  // Co nhanh du phong theo moc .noinit neu bootloader/mo phong da xoa MCUSR ve 0
  bool is_wdt = ((g_saved_mcusr &amp; (1u &lt;&lt; WDRF)) != 0u) ||
                (valid &amp;&amp; g_saved_mcusr == 0u &amp;&amp; g_box.last_stage == STAGE_I2C_READ);
  bool is_por = (g_saved_mcusr &amp; (1u &lt;&lt; PORF)) != 0u;

  Serial.println();
  Serial.println(F("=== BOOT: Watchdog + .noinit Black Box ==="));
  Serial.print(F("MCUSR=0x")); Serial.println(g_saved_mcusr, HEX);

  if (!valid || is_por) {
    g_box.magic = CRASH_MAGIC;
    g_box.boot_count = 1u;
    g_box.wdt_streak = 0u;
    box_mark_stage(STAGE_BOOT);
    Serial.println(F("Fresh cold boot: initialized black box."));
  } else {
    g_box.boot_count++;
    if (is_wdt) {
      g_box.wdt_streak++;
      Serial.print(F("RECOVERED FROM WATCHDOG! Previous stage="));
      Serial.print(g_box.last_stage);
      Serial.print(F(" at uptime=")); Serial.print(g_box.last_uptime_ms);
      Serial.print(F(" ms | streak=")); Serial.println(g_box.wdt_streak);
    } else {
      g_box.wdt_streak = 0u;
      Serial.println(F("Normal / external reset."));
    }
    g_box.crc16 = box_calc_crc(&amp;g_box);
  }

  if (g_box.wdt_streak &gt;= MAX_WDT_STREAK) {
    g_safe_mode = true;
    box_mark_stage(STAGE_SAFE_MODE);
    digitalWrite(PIN_LED_SAFE, HIGH);
    Serial.println(F("[SAFE MODE] 3 consecutive WDT resets! Outputs locked safe. Press Reset to clear."));
    return;
  }

  box_mark_stage(STAGE_NORMAL_LOOP);
  wdt_enable(WDTO_2S); // Bat Watchdog phan cung 2 giay
  Serial.println(F("WDT armed (2s). Press button on D2 to simulate a firmware hang!"));
}

void loop() {
  if (g_safe_mode) {
    return;
  }

  // Tac vu 1: Chop LED nhip tim moi 300 ms
  uint32_t now = millis();
  if ((uint32_t)(now - g_last_hb_ms) &gt;= 300u) {
    g_last_hb_ms = now;
    g_led_state = !g_led_state;
    digitalWrite(PIN_LED_HB, g_led_state ? HIGH : LOW);
    g_hb_mask |= TASK_HB_BIT;
    if (now &gt;= 10000u &amp;&amp; g_box.wdt_streak &gt; 0u) {
      g_box.wdt_streak = 0u;
      box_mark_stage(STAGE_NORMAL_LOOP);
    }
  }

  // Tac vu 2: Kiem tra nut bam gay treo tai D2
  if (digitalRead(PIN_BTN_HANG) == LOW) {
    box_mark_stage(STAGE_I2C_READ);
    Serial.println(F("Simulating hang inside STAGE_I2C_READ... Watchdog will rescue in ~2s!"));
    while (true) {
      // Dung hinh! Khong tac vu nao bao song -&gt; WDT phan cung tu reset chip.
    }
  }
  g_hb_mask |= TASK_BTN_BIT;

  // Cho cho an tap trung: CHI goi wdt_reset() khi DU TAT CA cac bit tac vu
  if ((g_hb_mask &amp; ALL_TASK_BITS) == ALL_TASK_BITS) {
    wdt_reset();
    g_hb_mask = 0u;
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> ngay khi bấm Play, Serial Monitor in <code>Fresh cold boot</code> và LED tích hợp <code>D13</code> chớp mượt mỗi <code>300 ms</code>. Bấm nút trên chân <code>D2</code> một lần: Serial Monitor hiện <code>Simulating hang inside STAGE_I2C_READ...</code>, LED <code>D13</code> lập tức đứng im, và khoảng <strong>2 giây sau</strong> board tự khởi động lại — Serial Monitor in <code>RECOVERED FROM WATCHDOG! Previous stage=2 at uptime=... ms | streak=1</code> rồi LED chớp trở lại bình thường! Giờ thử chế độ bảo vệ Safe Mode: bấm nút gây treo 3 lần liên tiếp (mỗi lần cách nhau dưới 10 giây). Ở lần hồi phục thứ 3, <strong>LED đỏ ở chân <code>D8</code> sáng rực cố định</strong> và Serial Monitor báo <code>[SAFE MODE] 3 consecutive WDT resets!</code> — chấm dứt gọn gàng vòng lặp crash. <em>(Lưu ý: trên UNO thật dùng một số bootloader, <code>MCUSR</code> có thể bị xoá trước khi vào <code>setup()</code>; Wokwi chạy firmware trực tiếp không qua Optiboot, và đoạn mã in thẳng giá trị <code>MCUSR=0x...</code> để bạn tự quan sát tận mắt.)</em></p>

<h4>B. Falstad (tận mắt thấy điện trở pull-down 10 k&Omega; giữ tải MOSFET TẮT an toàn khi WDT Reset làm thả nổi chân GPIO — không cần đăng nhập)</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (chạy trực tiếp không cần tài khoản). Lắp nhanh mạch công tắc N-MOSFET phía thấp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>): nối nguồn logic <code>5 V</code> qua một công tắc (mô phỏng chân MCU chuyển từ <code>OUTPUT HIGH</code> sang <code>INPUT Hi-Z</code> khi WDT Reset!) vào cổng Gate của MOSFET, nối tải LED + điện trở <code>220 &Omega;</code> ở cực Drain. Lần 1, ngắt công tắc khi <em>chưa có</em> điện trở kéo xuống: vì Falstad dùng <strong>mô hình MOSFET lý tưởng</strong> (gần như không có dòng rò cực Gate), cổng Gate giữ nguyên điện tích quanh <code>5 V</code> và tải vẫn dẫn — minh hoạ rõ kịch bản xấu nhất của cổng thả nổi không xác định! Lần 2, gắn thêm điện trở <code>10 k&Omega;</code> từ Gate xuống <code>GND</code> rồi ngắt công tắc: điện áp Gate rơi lập tức về <code>0 V</code> và tải ngắt gọn an toàn tuyệt đối. <em>(Thí nghiệm nhanh này dùng tải LED thuần trở; nếu bạn thay LED bằng động cơ DC hay cuộn dây relay thật, luôn nhớ mắc thêm <strong>diode xả xung ngược — flyback diode</strong> song song ngược chiều với cuộn dây như đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a> để bảo vệ MOSFET khi ngắt đột ngột.)</em></p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Dùng IC Watchdog phần cứng bên ngoài cho thiết bị an toàn cao.</strong> Trong PLC công nghiệp, thiết bị y tế và ECU ô tô, kỹ sư thường gắn thêm một chip giám sát độc lập bên ngoài (External Watchdog + Voltage Supervisor IC) nối thẳng vào chân <code>RESET</code> vật lý của MCU. Kể cả khi sụt áp nặng hay lỗi latch-up làm tê liệt toàn bộ cây xung nội bộ của MCU, IC ngoài vẫn bảo đảm kéo Reset cứng thành công.</li>
<li><strong>Kiểm thử tiêm lỗi (Fault-Injection Testing) trước khi xuất xưởng.</strong> Đội QA cố tình kích hoạt từng kịch bản treo thật — chập dây I2C SDA xuống GND, rút điện router Wi-Fi giữa lúc bắt tay TLS, hoặc gửi lệnh ẩn gọi <code>while(1)</code> — rồi đo trên logic analyzer để xác nhận WDT reset đúng thời hạn, mọi tải cơ khí ở trạng thái Fail-Safe và đúng mã giai đoạn treo xuất hiện trong log.</li>
<li><strong>Gửi thống kê lý do Reset (Reset Telemetry) lên hệ thống giám sát.</strong> Mọi thiết bị IoT thương mại đều báo cáo <code>reset_reason</code>, <code>boot_count</code> và <code>last_stage</code> về server (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">bài 14.4</a> và <a href="/courses/observability-monitoring">Giám sát &amp; Cảnh báo</a>). Chỉ cần tỷ lệ cờ <code>WDRF</code> trên đội thiết bị vọt lên sau bản cập nhật mới, đội firmware phát hiện lỗi ngay trong ngày.</li>
<li><strong>Duyệt trạng thái Fail-Safe ngay từ khâu vẽ sơ đồ nguyên lý.</strong> Khi review mạch, kỹ sư phần cứng và firmware soi từng chân điều khiển động cơ, thanh nhiệt, khoá cửa, relay để chắc chắn trạng thái điện hoàn toàn an toàn trong khoảng thời gian chân MCU thả nổi Hi-Z lúc Reset.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Vì sao gọi <code>wdt_reset()</code> bên trong một Timer ISR định kỳ lại bị xem là lỗi thiết kế nghiêm trọng?”</strong><br><em>Gợi ý trả lời:</em> Ngắt Timer chạy bằng phần cứng độc lập với <code>loop()</code> hoặc các tác vụ ứng dụng. Khi <code>loop()</code> bị deadlock hoặc treo chết chờ cảm biến, Timer ISR vẫn kích đều đặn và tiếp tục cho Watchdog ăn mãi mãi — che giấu hoàn toàn tình trạng treo khiến thiết bị không bao giờ tự hồi phục. Phải cho chó ăn ở duy nhất một bộ giám sát tập trung sau khi mọi tác vụ quan trọng đều báo sống qua bản đồ bit nhịp tim (Task Heartbeat Bitmap).</li>
<li><strong>“Làm sao lưu lại vị trí firmware bị treo trước khi Watchdog Reset mà không làm mòn hỏng bộ nhớ EEPROM?”</strong><br><em>Gợi ý trả lời:</em> Lưu một cấu trúc <code>CrashBreadcrumb</code> nhỏ trong vùng SRAM <code>.noinit</code> (hoặc <code>RTC_NOINIT_ATTR</code> trên ESP32) có niêm phong bằng Magic Number và mã kiểm tra CRC-16; SRAM vẫn giữ nguyên nội dung qua WDT Reset trong khi Magic+CRC giúp loại bỏ rác khi mới cấp điện. Trên AVR còn có thể dùng Chế độ kép (<code>WDIE + WDE</code>) để ghi mốc cuối trong <code>ISR(WDT_vect)</code> siêu ngắn. Chỉ ghi tóm tắt xuống EEPROM khi có giới hạn tần suất (rate-limit), cân bằng hao mòn (wear-levelling) và ngưỡng Safe Mode chặn bootloop.</li>
<li><strong>“Watchdog cửa sổ (<code>WWDG</code>) khác gì so với Watchdog độc lập thông thường (<code>IWDG</code>)?”</strong><br><em>Gợi ý trả lời:</em> <code>IWDG</code> chạy bằng bộ dao động RC nội độc lập và chỉ kiểm tra cận trên (<code>t &lt; T_max</code>), chuyên bắt lỗi treo cứng hoặc mất thạch anh chính. <code>WWDG</code> kiểm tra <em>cả hai đầu</em> trong cửa sổ <code>[T_min, T_max]</code>: cho ăn quá muộn bắt lỗi treo, còn cho ăn <em>quá sớm</em> (trước <code>T_min</code>) bắt cả lỗi vòng lặp chạy loạn hoặc lỗi nhảy luồng lệnh bất thường liên tục chạm vào lệnh cho chó ăn.</li>
<li><strong>“Xử lý Watchdog thế nào khi thiết bị phải làm một việc dài hợp lệ như ghi Flash/OTA hay nối lại Wi-Fi?”</strong><br><em>Gợi ý trả lời:</em> Tuyệt đối không tắt WDT vì đó chính là các bước rất dễ treo. Hãy chia nhỏ công việc thành từng mảnh hoặc bước máy trạng thái không chặn và chỉ cho ăn giữa các mốc tiến triển đã kiểm chứng; nếu thao tác phần cứng nguyên tử (như xoá sector Flash) thật sự vượt timeout thường, hãy tạm thời nâng timeout WDT lên một trần có giới hạn rồi hạ lại ngay sau khi xong.</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Nền tảng đã học trước:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 Đóng ngắt MOSFET</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Mức logic &amp; chân thả nổi</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Mặt nạ bit trong C</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5 Khởi động, MCUSR &amp; .noinit</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-4-may-trang-thai">6.4 Máy trạng thái</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Kiểm thử firmware trên máy tính</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Ngắt, volatile &amp; vùng găng</a>.</li>
<li><strong>Mở đường cho các bài tiếp theo:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Chế độ ngủ &amp; đánh thức bằng ngắt WDT</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 I2C &amp; xử lý bus treo</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-4-freertos">11.4 FreeRTOS &amp; ESP32 TWDT</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 Cortex-M (IWDG/WWDG)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4 Độ tin cậy ngoài hiện trường</a> &middot; <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> &middot; <a href="/courses/observability-monitoring">Giám sát &amp; Cảnh báo</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Kiểm tra ranh giới khoá 4 chu kỳ ở Demo 01:</strong> mở <code>chay/emb-7-4-watchdog/01-thanh-ghi-wdtcsr-va-trinh-tu-4-chuky.c</code>. Ở mục 3 (chỗ gọi <code>hw_advance_cycles(&amp;hw, 2u)</code>), đổi <code>2u</code> thành <code>4u</code>, biên dịch lại và chạy. Vì sao phần cứng từ chối lệnh ghi ở mức <code>4u</code>, và mức trễ chu kỳ lớn nhất trong mô hình này vẫn giữ được cửa sổ mở là bao nhiêu?</li>
<li><strong>Thêm tác vụ thứ 4 vào Heartbeat Bitmap ở Demo 02:</strong> mở <code>chay/emb-7-4-watchdog/02-cho-cho-an-sai-vs-heartbeat-bitmap.c</code>, định nghĩa thêm <code>TASK_NET_BIT (1u &lt;&lt; 3)</code>, gộp vào <code>ALL_TASKS_MASK</code> (thành <code>0x0F</code>), và cho <code>NET</code> báo sống mỗi <code>400 ms</code> trong khi <code>CONTROL</code> vẫn khoẻ. Sau đó cho riêng <code>NET</code> bị treo từ <code>t = 1300 ms</code> và kiểm chứng đúng thời điểm cùng mặt nạ bit (<code>0x07</code>) khi WDT kéo Reset cứu hệ thống.</li>
<li><strong>Thử làm hỏng đúng 1 bit trong hộp đen <code>.noinit</code> ở Demo 03:</strong> mở <code>chay/emb-7-4-watchdog/03-hop-den-noinit-crc-va-chong-bootloop.c</code>. Ngay trước lúc “Lan 2” gọi <code>firmware_boot(FLAG_WDRF)</code>, chèn một dòng lật 1 bit <code>g_noinit_sram.last_uptime_ms ^= 1u;</code>. Biên dịch lại và chạy để thấy mã CRC-16 bắt quả tang ngay lỗi lật 1 bit trong SRAM và từ chối tin dữ liệu hỏng.</li>
<li><strong>Kích hoạt và kiểm chứng Safe Mode trực tiếp trên Wokwi:</strong> lắp mạch Wokwi UNO ở mục <code>🔌</code>. Bấm nút gây treo 1 lần, chờ quá 10 giây để quy tắc chạy ổn định xoá <code>wdt_streak</code> về <code>0</code>, sau đó bấm gây treo 3 lần liên tiếp và quan sát LED đỏ ở chân <code>D8</code> bật sáng cố định trong chế độ Safe Mode.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 01 từ chối lệnh ghi khi trễ <code>4u</code> chu kỳ (còn <code>0</code> chu kỳ mở khoá) và chấp nhận tối đa <code>3u</code>; Demo 02 in <code>mask=0x0F</code> ở các lượt khoẻ mạnh và nổ WDT với <code>mask=0x07</code> sau đúng <code>1000 ms</code> kể từ lần cho ăn cuối khi <code>NET</code> treo; Demo 03 in <code>.noinit CRC: KHONG HOP LE</code> sau khi lật 1 bit; và Wokwi bật sáng cố định LED <code>D8</code> ở lần treo liên tiếp thứ 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">WDT — Watchdog Timer (bộ định thời chó canh)</span><span class="v">Bộ đếm ngược phần cứng độc lập bên trong MCU, tự động kéo Reset cứu chip nếu firmware bị treo và ngừng cho ăn đúng hạn.</span></div>
<div class="kv"><span class="k">Feed / Pet / Kick (cho chó ăn — lệnh <code>wdr</code>)</span><span class="v">Đặt bộ đếm watchdog về 0 bằng lệnh máy <code>WDR</code> (<code>wdt_reset()</code>) sau khi xác nhận các tác vụ thật đã chạy xong.</span></div>
<div class="kv"><span class="k"><code>WDTCSR</code> &amp; Khoá 4 chu kỳ <code>WDCE</code></span><span class="v">Thanh ghi điều khiển Watchdog trên ATmega328P yêu cầu mở khoá và ghi cấu hình mới trong đúng 4 chu kỳ để chặn code loạn tắt nhầm WDT.</span></div>
<div class="kv"><span class="k">Watchdog Bootloop (vòng lặp reset 16 ms)</span><span class="v">Lỗi reset lặp vô tận sau WDT Reset do quên xoá cờ <code>MCUSR.WDRF</code> và tắt WDT sớm trong phân đoạn <code>.init3</code>.</span></div>
<div class="kv"><span class="k">Task Heartbeat Bitmap (bản đồ bit nhịp tim)</span><span class="v">Mặt nạ bit trong đó mỗi tác vụ quan trọng tự bật bit của mình khi xong việc thật; chỉ một bộ giám sát duy nhất cho WDT ăn khi đủ hết các bit.</span></div>
<div class="kv"><span class="k">Windowed Watchdog — <code>WWDG</code> (watchdog cửa sổ)</span><span class="v">Watchdog kéo Reset khi cho ăn quá muộn (treo) lẫn khi cho ăn quá sớm (vòng lặp chạy loạn) ngoài cửa sổ <code>[T_min, T_max]</code>.</span></div>
<div class="kv"><span class="k"><code>.noinit</code> Crash Breadcrumb (hộp đen dấu vết treo)</span><span class="v">Struct nhỏ đặt trong SRAM không bị xoá lúc khởi động, niêm phong bằng Magic Number và CRC-16 để giữ giai đoạn treo sống sót qua WDT Reset.</span></div>
<div class="kv"><span class="k">Safe Mode &amp; Fail-Safe State (chế độ &amp; trạng thái an toàn)</span><span class="v">Khoá tắt tải nguy hiểm bằng điện trở kéo phần cứng (khi chân Hi-Z lúc reset) và ngưỡng phần mềm (khi gặp chuỗi WDT reset liên tiếp).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Watchdog Timer trên ATmega328P chạy bằng bộ dao động RC nội <code>128 kHz</code> hoàn toàn độc lập (danh định <code>16 ms</code> tới <code>8,192 s</code>), cứu được chip ngay cả khi thạch anh chính chết — luôn chừa biên rộng cho sai số trôi tần số RC.</li>
<li>Xoá bit <code>WDE</code> (<code>1 &rarr; 0</code>) hoặc đổi các bit chia tần <code>WDP3:0</code> trong <code>WDTCSR</code> bắt buộc tắt ngắt và ghi trong cửa sổ đúng 4 chu kỳ <code>WDCE</code> (trong thực tế hãy dùng <code>wdt_enable()</code> / <code>wdt_disable()</code> viết bằng assembly của avr-libc); sau WDT Reset luôn lưu và xoá <code>MCUSR.WDRF = 0</code> trước khi gọi <code>wdt_disable()</code> ngay tại <code>.init3</code> để tránh vòng lặp reset 16 ms.</li>
<li>Tuyệt đối không cho Watchdog ăn trong Timer ISR hay vòng <code>while</code> chờ vô hạn — hãy gom về một bộ giám sát duy nhất kiểm soát bằng <strong>Task Heartbeat Bitmap</strong> (và kết hợp <strong>Windowed Watchdog</strong> trên các họ chip có hỗ trợ).</li>
<li>Coi mọi lần Watchdog Reset là một lỗi cần truy tìm gốc rễ: lưu <strong>Crash Breadcrumb</strong> có Magic + CRC-16 trong SRAM <code>.noinit</code> (dùng <code>offsetof</code> tránh lỗi padding), giới hạn chuỗi reset liên tiếp vào Safe Mode, và rate-limit / wear-level EEPROM để bão reset không đốt chết ô nhớ 100.000 chu kỳ.</li>
<li>Sự cố Mars Pathfinder (1997) chứng minh trọn vẹn hai vế của Watchdog: nó tự cứu tàu khỏi bế tắc đảo ngược ưu tiên, và nhật ký reset đi kèm giúp kỹ sư gửi bản vá sửa dứt điểm từ Trái Đất.</li>
<li>Khi Watchdog kéo Reset, mọi chân GPIO chuyển ngay về <code>INPUT</code> thả nổi Hi-Z — luôn lắp điện trở pull-down/pull-up phần cứng ở cổng MOSFET và relay để mọi tải cơ khí/điện mặc định ở trạng thái TẮT an toàn suốt lúc khởi động lại.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 bản 7810D)</span><span class="lc-sub">Mục 10.8 và 10.9: cờ reset MCUSR chính thức, bộ dao động Watchdog 128 kHz, sơ đồ bit WDTCSR, trình tự khoá 4 chu kỳ WDCE và quy tắc WDRF ép giữ WDE.</span></span>
</a>
<a class="link-card" href="https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Chuyện gì thực sự xảy ra trên Sao Hoả? — Mars Pathfinder (Mike Jones, 1997)</span><span class="lc-sub">Tài liệu gốc kể lại lỗi đảo ngược ưu tiên làm đói tác vụ phân phối bus (bc_dist), cách bc_sched kích hoạt reset kiểu watchdog cứu tàu và bản vá từ xa của đội JPL.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn lập trình Espressif ESP-IDF (ESP32)</span><span class="lc-sub">Tài liệu chính hãng về hai tầng Watchdog trên chip đa lõi (IWDT và Task Watchdog TWDT), hàm esp_reset_reason() và bộ nhớ RTC_NOINIT_ATTR.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Chạy thử ngay sketch Watchdog phần cứng 2 giây, hộp đen .noinit có CRC-16 và chế độ an toàn Safe Mode sau 3 lần treo ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng mạch Falstad (không cần đăng nhập)</span><span class="lc-sub">Kiểm chứng trực quan vì sao điện trở pull-down 10 kOhm ở cổng MOSFET giữ tải tắt an toàn khi Watchdog Reset làm chân MCU chuyển sang thả nổi Hi-Z.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — Sleep modes and battery life|||7.5 — Chế độ ngủ và tuổi thọ pin",
      slug: "emb-7-5-tiet-kiem-dien",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc tiết kiệm điện từ vật lý cổng CMOS đến thanh ghi SMCR/PRR/BODS của ATmega328P và miền RTC Deep Sleep của ESP32: tránh lỗi ngủ quên vì race condition, phát hiện dòng rò ma cà rồng trên board, tính tuổi thọ pin thực tế có xét tự xả, gom mẫu bằng RTC_DATA_ATTR và phòng thủ tấn công rút cạn pin.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Sleep modes &amp; battery life</span>
<h2>Sleep is not “turning the chip off” — it is cutting clocks and power rails to idle silicon so a battery lasts months instead of hours</h2>
<p class="lead">Why does a TV remote or a wireless door sensor run for over a year on tiny batteries while an always-awake Arduino UNO drains a 2000 mAh pack in under two days? In this lesson you will trace low-power design from CMOS transistor physics down to ATmega328P sleep registers (<code>SMCR</code>, <code>PRR</code>, <code>BODS</code>) and ESP32 <strong>Deep Sleep</strong>, eliminate sleep race conditions and hidden “vampire” board drains, calculate realistic battery life including self-discharge, and defend battery-powered IoT nodes against sleep-deprivation attacks.</p>

<h3>0. Why a microcontroller can run for months on one battery — from CMOS physics to Deep Sleep</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">First previewed in IOT102 A.1</a> (the quick battery duty-cycle calculation) and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a> (waking from <code>SLEEP_MODE_PWR_DOWN</code> via an external interrupt). Here we go far deeper: why a real Arduino UNO board still burns tens of milliamps even in Power-down, how hardware registers shut down clocks and brown-out circuits safely, how to avoid the fatal sleep race condition, and how ESP32 Deep Sleep preserves data across reboots.</p>
<p><strong>Everyday analogy.</strong> Imagine a night security guard patrolling a quiet warehouse. If the guard sprints nonstop around the building all night checking every door every millisecond (<em>polling in <code>loop()</code></em>), they collapse from exhaustion before sunrise. Instead, a smart guard sits quietly in the guardhouse with the warehouse lights off and reacts <em>only</em> when a door bell rings (<strong>external interrupt</strong>) or a kitchen timer beeps every 15 minutes for a 5-second check (<strong>timer / watchdog wakeup</strong>). Inside a chip, cutting power to unused subsystems is just like flipping off the circuit breakers for empty rooms in a dormitory while leaving only the doorbell transformer powered.</p>
<p><strong>The silicon physics behind sleep (connecting <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>).</strong> Recall that a CMOS logic gate draws almost zero current while holding a steady <code>0</code> or <code>1</code>; nearly all its energy goes into charging and discharging tiny gate capacitances every time a clock edge flips transistors: <code>P_dynamic &prop; C &times; V&sup2; &times; f</code>. That equation hands embedded engineers three levers to crush power consumption:</p>
<ul>
<li><strong>Clock gating (stop <code>f</code>):</strong> freeze the clock signal going to the CPU or idle peripherals so millions of transistors stop switching — cutting current from tens of milliamps down to a few milliamps or microamps.</li>
<li><strong>Power gating (cut <code>V</code>):</strong> disconnect internal power rails completely from the CPU, main RAM, and radio modules, leaving only a tiny “always-on” island (such as an RTC timer or wake-interrupt detector) drawing a few microamps of static leakage.</li>
<li><strong>Duty cycling (shorten wake time):</strong> wake up fast, finish sensor reads and network transmissions in milliseconds or a couple of seconds, and drop straight back into deep sleep.</li>
</ul>
<p>You see this exact challenge across school labs, home hardware, and cloud engineering:</p>
<ul>
<li><strong>School IOT102 project &amp; battery surprises.</strong> Students often wire a 9 V battery to an Arduino UNO for a demo and watch it die in a single afternoon — because an always-awake UNO with its USB chip and <strong>LDO</strong> (<em>Low-Dropout</em> linear voltage regulator — an IC that burns excess voltage as heat and draws a constant <strong>quiescent current</strong> just to stay alive even with zero load) burns ~45 mA continuously (and a standard 9 V alkaline block holds relatively little capacity).</li>
<li><strong>Home &amp; field devices.</strong> Smart door contacts, wireless weather nodes (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-4-tram-thoi-tiet">lesson 15.4</a>), agricultural soil sensors, and bike trackers live far from wall sockets; battery life decides whether a product is usable or e-waste.</li>
<li><strong>Node.js / cloud parallel (cuongthai.com).</strong> Think of sleep modes like <em>scale-to-zero</em> serverless functions or idle worker containers on your <a href="/courses/nodejs">Node.js</a> / <a href="/courses/docker">Docker</a> infrastructure: keeping heavy processes spinning at 100% CPU while zero requests arrive wastes money, whereas waking on an incoming event costs almost nothing while idle — except on a battery node, “cold start” time and radio wake current directly eat your finite battery budget!</li>
</ul>

<h3>1. Power consumption across sleep modes — inside ATmega328P’s <code>SMCR</code>, <code>PRR</code>, and 4-cycle <code>BODS</code> lock</h3>
<p>Not all sleep is equal. Shutting down more clocks and power rails saves dramatically more energy, but restricts which hardware modules can wake the chip up and increases wake-up latency (waiting for a crystal oscillator to stabilize). Think of sleep modes as a staircase from light rest to near-hibernation:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 0 · Active</span><span class="lz-v">CPU, main clock (e.g., 16 MHz), Flash, SRAM, timers, UART/I2C/SPI, ADC, and <strong>BOD</strong> (<em>Brown-Out Detector</em> — a voltage-monitoring circuit that holds the chip in reset whenever <code>VCC</code> drops below a safe threshold so the CPU never executes corrupted instructions) all running. Bare ATmega328P draws roughly ~10–15 mA at 5 V/16 MHz (a full Arduino UNO R3 board draws ~40–50 mA including its USB-UART chip, LDO regulator, and power LED).</span></div>
<div class="lz-layer"><span class="lz-k">Level 1 · Idle</span><span class="lz-v">Stops only the CPU and Flash clock; all peripherals (Timer0/1/2, UART, SPI, TWI, ADC) keep running. Any interrupt wakes the CPU almost instantly. Current drops to a few milliamps on bare silicon.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 · ADC Noise Reduction</span><span class="lz-v">Stops CPU and most I/O clocks while keeping the ADC running so digital switching noise cannot corrupt sensitive analog conversions (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 · Power-save</span><span class="lz-v">Like Power-down, except asynchronous Timer2 can keep ticking from an external 32.768 kHz watch crystal to maintain a real-time clock while sleeping.</span></div>
<div class="lz-layer"><span class="lz-k">Level 4 · Power-down</span><span class="lz-v">Halts the main oscillator and every synchronous clock; SRAM and registers keep their values. With ADC and BOD disabled, bare ATmega328P drops below <code>1 &mu;A</code> (tenths of a microamp at 25 &deg;C per datasheet; adding WDT interrupt wakeup adds only a few microamps).</span></div>
</div>

<h4>1.1 All six ATmega328P sleep modes in <code>SMCR</code></h4>
<p>According to Chapter 9 (<em>Power Management and Sleep Modes</em>) of the Microchip ATmega328P datasheet (<code>Atmel-7810</code> rev. 7810D), the 8-bit <strong>Sleep Mode Control Register (<code>SMCR</code>)</strong> selects the sleep mode with bits <code>SM2:0</code> (bits 3..1) and arms the hardware sleep instruction with bit 0 (<code>SE</code> — Sleep Enable). Notice how <em>Standby</em> and <em>Extended Standby</em> keep the external crystal oscillating so the chip wakes in just 6 clock cycles instead of waiting milliseconds for crystal startup:</p>
<table>
<thead><tr><th><code>SM2:0</code></th><th>Mode</th><th>Main Oscillator</th><th>Clocks Still Active</th><th>Main Wake-up Sources</th></tr></thead>
<tbody>
<tr><td><code>000</code></td><td><strong>Idle</strong></td><td>ON</td><td>I/O, ADC, Timer, UART, SPI, TWI active; only CPU &amp; Flash stopped</td><td>Any internal or external interrupt (Timers, UART, ADC, INTx, WDT)</td></tr>
<tr><td><code>001</code></td><td><strong>ADC Noise Reduction</strong></td><td>ON</td><td>ADC, async Timer2</td><td>ADC complete, External INT/PCINT, TWI match, Timer2, WDT</td></tr>
<tr><td><code>010</code></td><td><strong>Power-down</strong></td><td><strong>OFF</strong></td><td>None (WDT 128 kHz optional)</td><td><code>INT0/INT1</code> (<strong>LOW level only</strong>), <code>PCINT</code>, TWI match, WDT Interrupt</td></tr>
<tr><td><code>011</code></td><td><strong>Power-save</strong></td><td><strong>OFF</strong></td><td>Async Timer2 (32.768 kHz)</td><td>Same as Power-down + Timer2 overflow/compare</td></tr>
<tr><td><code>110</code></td><td><strong>Standby</strong></td><td>ON (fast wake)</td><td>Main oscillator only</td><td>Same as Power-down (wakes in 6 cycles instead of ms)</td></tr>
<tr><td><code>111</code></td><td><strong>Extended Standby</strong></td><td>ON (fast wake)</td><td>Main osc + Async Timer2</td><td>Same as Power-save (fast 6-cycle wake)</td></tr>
</tbody>
</table>

<h4>1.2 Turning off silent power hogs: <code>ADCSRA.ADEN</code>, <code>PRR</code>, and the 4-cycle <code>BODS</code> lock</h4>
<p>Simply calling <code>SLEEP</code> in Power-down mode is <em>not</em> enough to reach microamp current! Three hidden internal circuits stay awake unless you explicitly shut them down in the exact datasheet order:</p>
<ol>
<li><strong>Disable the ADC analog core BEFORE setting <code>PRR.PRADC</code>:</strong> the <strong>Power Reduction Register (<code>PRR</code>)</strong> gates the digital clock to TWI (bit 7), Timer2 (bit 6), Timer0 (bit 5), Timer1 (bit 3), SPI (bit 2), USART0 (bit 1), and ADC (bit 0). However, the ATmega328P datasheet explicitly warns: <strong>you MUST clear bit <code>ADEN</code> in <code>ADCSRA</code> to <code>0</code> BEFORE writing <code>PRADC = 1</code>!</strong> If you cut the ADC clock while <code>ADEN</code> is still <code>1</code>, the analog converter circuit stays powered and keeps draining hundreds of microamps silently throughout sleep!</li>
<li><strong>Disable the Brown-Out Detector (BOD) during sleep via the 4-cycle <code>BODS/BODSE</code> timed sequence:</strong> remember the 4-cycle <code>WDCE</code> hardware lock from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>? While awake, BOD protects the chip by holding it in reset if <code>VCC</code> dips too low, but its comparator burns ~20 &mu;A. ATmega328P uses a nearly identical timed sequence in <code>MCUCR</code> to shut down BOD during Power-down/Power-save: first write <code>BODS = 1</code> and <code>BODSE = 1</code> together; within <strong>4 clock cycles</strong>, write <code>BODS = 1</code> and <code>BODSE = 0</code>; then execute the <code>SLEEP</code> instruction within the next <strong>3 clock cycles</strong>! Hardware automatically re-enables BOD the instant the chip wakes up. In real AVR code, call avr-libc’s assembly-backed <code>sleep_bod_disable()</code> so compiler optimization flags can never break the 3-cycle deadline.</li>
<li><strong>Do not leave unused GPIO pins floating:</strong> recall <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a> — a floating CMOS input drifting near mid-rail (<code>VCC / 2</code>) turns <em>both</em> its upper PMOS and lower NMOS transistors partially ON at once (shoot-through current), wasting tens to hundreds of microamps per pin! Configure unused pins to a defined state (for example <code>INPUT_PULLUP</code> when unconnected, or <code>OUTPUT LOW</code> when safe).</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — cutting <code>PRR.PRADC</code> without clearing <code>ADCSRA.ADEN</code> first (and expecting an Arduino UNO board to sleep at 1 &mu;A).</strong> Two classic beginner shocks happen right here: (1) flipping <code>PRR |= (1 &lt;&lt; PRADC)</code> while <code>ADCSRA.ADEN</code> is still <code>1</code> leaves the analog ADC front-end burning ~250 &mu;A right through Power-down — worse, because the ADC clock is now cut, you cannot even clear <code>ADEN</code> until you turn <code>PRADC</code> back to <code>0</code>! (2) Even after you optimize every ATmega328P register down to ~0.2–5 &mu;A, measuring a stock <strong>Arduino UNO R3</strong> board with a multimeter still shows <strong>~30–35 mA</strong> — because the on-board USB-to-Serial chip (ATmega16U2), the linear voltage regulator, the op-amp comparator, and the bright green power LED never go to sleep! True microamp AVR builds run a bare ATmega328P (or a modified Pro Mini / custom PCB) with an ultra-low-quiescent regulator.</p></div>

<pre><code class="language-c">// Standard AVR-GCC low-power shutdown sequence (ATmega328P, runs on Wokwi/board — logic verified in Demo 01)
#include &lt;avr/io.h&gt;
#include &lt;avr/sleep.h&gt;
#include &lt;avr/power.h&gt;
#include &lt;avr/interrupt.h&gt;

static void enter_power_down_clean(void) {
  uint8_t saved_adcsra = ADCSRA;
  ADCSRA &amp;= (uint8_t)~(1u &lt;&lt; ADEN); // Step 1: MUST turn off ADC analog block BEFORE PRR!
  power_all_disable();              // Step 2: Set PRR bits to gate peripheral clocks

  set_sleep_mode(SLEEP_MODE_PWR_DOWN);
  cli();
  sleep_enable();                   // Sets SE=1 in SMCR
  sleep_bod_disable();              // Timed 4-cycle BODS/BODSE unlock (valid 3 cycles!)
  sei();                            // Next instruction (SLEEP) is guaranteed atomic on AVR
  sleep_cpu();                      // CPU halts here until wake interrupt fires
  sleep_disable();                  // Clears SE=0 immediately on wake

  power_all_enable();               // Restore peripheral clocks needed after wake
  ADCSRA = saved_adcsra;            // Restore ADC enable state
}</code></pre>
<p><strong>Demo 01 (run on your machine):</strong> <code>chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr.c</code> models ATmega328P’s exact <code>SMCR</code>, <code>PRR</code>, <code>ADCSRA</code>, and 4-cycle/3-cycle <code>BODS</code> hardware windows using an illustrative current model proportional to the datasheet, then adds stock UNO R3 board overhead at step 8 so you see the contrast immediately. <em>(Output note: ASCII Vietnamese labels: <code>MO HINH GIA DINH MINH HOA</code> = illustrative assumed model, <code>QUEN ADEN=0</code> = forgot ADEN=0, <code>BI TU CHOI</code> = rejected, <code>Ket luan</code> = conclusion.)</em></p>
<div class="out">=== DEMO 01: THANH GHI SMCR, PRR VA KHOA BODS 4 CHU KY (ATmega328P) ===
Luu y: Cac muc dong (uA/mA) la MO HINH GIA DINH MINH HOA theo ty le datasheet.

-- A. Tung buoc cat dien tren RIENG CHIP ATmega328P (5V, 16 MHz) --
1) Active mac dinh (moi ngoai vi dang bat)   | SMCR=0x00 PRR=0x00 |  12870.0 uA (12.870 mA)
2) Idle (tat CPU, ngoai vi van chay)         | SMCR=0x01 PRR=0x00 |   4370.0 uA ( 4.370 mA)
3) Power-down + PRADC=1 (QUEN ADEN=0!)       | SMCR=0x05 PRR=0x01 |    270.2 uA ( 0.270 mA)  [BAY: PRADC=1 nhung quen tat ADEN!]
4) Power-down + ADEN=0 + PRR=0xEF (con BOD)  | SMCR=0x05 PRR=0xEF |     20.2 uA ( 0.020 mA)
5) Thu tat BOD tre 5 chu ky -&gt; BI TU CHOI    | SMCR=0x05 PRR=0xEF |     20.2 uA ( 0.020 mA)
6) Power-down + BODS dung trinh tu (&lt;=3 ck)  | SMCR=0x05 PRR=0xEF |      0.2 uA ( 0.000 mA)
7) Power-down + BODS + WDT Interrupt Only    | SMCR=0x05 PRR=0xEF |      5.2 uA ( 0.005 mA)

-- B. So sanh voi ca board Arduino UNO R3 (co LDO + ATmega16U2 + LED nguon) --
8) Arduino UNO R3 trong Power-down toi uu!   | SMCR=0x05 PRR=0xEF |  32005.2 uA (32.005 mA)

Che do dang chon trong SMCR=0x05: Power-down (010)
Ket luan: Rieng chip giam tu ~12.87 mA xuong ~0.005 mA (~2475x), nhung
          ca board UNO R3 van ngon ~32.005 mA vi linh kien phu ngoai chip!</div>
<p>Study rows 3 through 8: forgetting <code>ADEN = 0</code> (row 3) wastes <code>250 &mu;A</code> — over 1,000&times; higher than the bare chip’s <code>0.2 &mu;A</code> sleep floor! Missing the 4-cycle <code>BODS</code> window by 1 cycle (row 5) silently leaves the <code>20 &mu;A</code> BOD active. And row 8 reveals the single biggest hardware lesson for beginners: cutting the MCU from <code>12.87 mA</code> to <code>0.005 mA</code> (~2,475&times; lower!) barely moves the needle on a stock UNO R3 board because external board parts still gulp <code>~32 mA</code>.</p>

<h3>2. Waking up with interrupts and timers — and avoiding the “forever asleep” race condition</h3>
<p>Putting a chip to sleep is easy; guaranteeing it <em>always</em> wakes up on time and never misses an event is where real embedded engineering begins. In Power-down mode, your main timers (<code>Timer0</code> / <code>millis()</code>, <code>Timer1</code>) are frozen dead, so you rely on two workhorse wake-up mechanisms:</p>
<ol>
<li><strong>External Interrupt (<code>INT0/INT1</code>) or Pin Change Interrupt (<code>PCINT</code>):</strong> ideal for buttons, door reed switches, PIR motion sensors (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">lesson 9.2</a>), or RTC alarm pins. <strong>Critical ATmega328P datasheet rule (Table 9-1):</strong> because the I/O clock is stopped in Power-down, edge detectors (<code>RISING</code>/<code>FALLING</code>) on <code>INT0</code>/<code>INT1</code> are disabled — <strong>only a <code>LOW</code> level interrupt on <code>INT0</code>/<code>INT1</code></strong> (or an asynchronous <strong>Pin Change Interrupt <code>PCINT</code></strong>) is guaranteed to wake the chip from Power-down! When using <code>LOW</code> level on <code>INT0</code>, call <code>detachInterrupt()</code> inside the tiny wake ISR so holding the button down does not re-trigger the ISR continuously after wakeup; re-attach it right before the next sleep once the button is released.</li>
<li><strong>Watchdog Timer in Interrupt-Only Mode (<code>WDE = 0, WDIE = 1</code>):</strong> remember the 4-mode <code>WDTCSR</code> table from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>? Because the 128 kHz WDT oscillator runs independently of the stopped main crystal, setting <code>WDIE = 1, WDE = 0</code> turns the Watchdog into a low-power alarm clock (up to ~8 s per tick) that wakes the chip without resetting it! Need to sleep 5 minutes (300 s)? Simply sleep in an 8-second loop roughly 37–38 times — each intermediate wakeup checks a counter in microseconds and goes straight back to Power-down.</li>
</ol>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Flush</span><span class="lz-t">Finish UART / radio TX</span><span class="lz-d">Call <code>Serial.flush()</code> and wait for pending SPI/I2C transfers so cutting clocks mid-byte never corrupts logs or leaves a bus stuck.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Gate</span><span class="lz-t">Disable ADC &amp; set sleep mode</span><span class="lz-d">Clear <code>ADCSRA.ADEN = 0</code> before <code>PRR</code>, arm wake sources (<code>INT0 LOW</code> and/or <code>WDT WDIE</code>), and select <code>SLEEP_MODE_PWR_DOWN</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Lock</span><span class="lz-t"><code>cli()</code> &amp; check wake flag</span><span class="lz-d">Disable global interrupts first, then inspect <code>volatile</code> wake flags inside a critical section (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>) so no event can sneak in unnoticed.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Atomic</span><span class="lz-t"><code>BODS</code> + <code>sei(); sleep_cpu();</code></span><span class="lz-d">Hardware guarantees the instruction immediately after <code>SEI</code> executes before any pending interrupt — making <code>SEI + SLEEP</code> an atomic entry!</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Wake</span><span class="lz-t">ISR runs &amp; returns</span><span class="lz-d">External interrupt or WDT fires, restarts the oscillator, runs the tiny wake ISR (which sets a <code>volatile</code> flag), and resumes right after <code>sleep_cpu()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 6 · Restore</span><span class="lz-t"><code>sleep_disable()</code> &amp; work</span><span class="lz-d">Clear <code>SMCR.SE = 0</code> immediately, re-enable needed peripherals, handle the event cleanly in <code>loop()</code>, then prepare for the next sleep.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — the “Forever Asleep” Sleep Race Condition (checking flags while interrupts are enabled).</strong> Look at this seemingly innocent bug: <code>if (!g_btn_pressed) { sleep_cpu(); }</code>. Suppose <code>g_btn_pressed</code> is <code>0</code> when the <code>if</code> runs, and in the tiny 1-microsecond gap <em>between</em> the <code>if</code> and <code>sleep_cpu()</code>, the user presses the button! Because interrupts are enabled, the ISR fires immediately, sets <code>g_btn_pressed = 1</code>, clears the hardware interrupt flag, and returns to the <em>exact next instruction</em> — <code>sleep_cpu()</code>! Now the CPU goes straight to sleep even though the button was already pressed, missing the event until another interrupt happens (or forever!). <strong>The ironclad fix:</strong> call <code>cli()</code> <em>before</em> checking <code>if (!g_btn_pressed)</code>. If the button arrives during the check, silicon latches the pending hardware interrupt flag without running the ISR yet; when your code executes the atomic pair <code>sei(); sleep_cpu();</code>, AVR hardware enters sleep and wakes up <em>instantly</em> to service the pending flag:</p>
<pre><code class="language-c">// WRONG: interrupt can fire between if() and sleep_cpu() -&gt; forever asleep!
if (!g_btn_pressed) { sleep_cpu(); }

// RIGHT: cli() -&gt; check -&gt; sleep_enable() -&gt; sleep_bod_disable() -&gt; sei() -&gt; sleep_cpu()
cli();
if (!g_btn_pressed) {
  sleep_enable(); sleep_bod_disable();
  sei(); sleep_cpu(); sleep_disable();
} else { sei(); }</code></pre>
</div>

<p><strong>C syntax reminder (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">lesson 7.3</a>):</strong> why must <code>g_btn_pressed</code> be declared <code>volatile bool g_btn_pressed = false;</code>? Because <code>g_btn_pressed</code> is modified inside an ISR outside normal control flow — without <code>volatile</code>, the compiler may cache its value in a CPU register and skip re-reading SRAM inside your critical section!</p>
<p><strong>Demo 03 (run on your machine):</strong> <code>chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep.c</code> replays the exact microsecond race window comparing the buggy unlocked check (<code>A</code>) against the AVR atomic <code>cli() &rarr; check &rarr; sei(); sleep_cpu();</code> pattern (<code>B1</code> and <code>B2</code>):</p>
<div class="out">=== DEMO 03: SLEEP RACE CONDITION VA CAP LENH NGUYEN TU SEI + SLEEP ===

[A - SAI: Kiem tra co khi ngat dang BAT (khong dung cli/sei)]
  1) CPU kiem tra: if (!btn_flag) -&gt; thay btn_flag == 0, quyet dinh di ngu.
  [SU KIEN] Nut bam xay ra GIUA lenh if(!btn_flag) va lenh sleep_cpu()!
  [ISR]     Da chay ngay lap tuc -&gt; dat btn_flag = 1 (xoa co ngat phan cung).
  2) ISR tra ve dung dong ke tiep -&gt; CPU van thuc thi sleep_cpu()!
  =&gt; KET QUA: cpu_sleeping=1, btn_flag=1 -&gt; NGU QUEN VINH VIEN (bo lo nut bam cho toi khi co nut bam khac)!

[B2 - DUNG (cli -&gt; kiem co -&gt; sei+sleep): Nut bam den GIUA lenh if va sei+sleep]
  1) Goi cli() -&gt; tat ngat toan cuc (irq_global_enabled = 0).
  2) Kiem tra if (!btn_flag) trong vung gang (btn_flag=0).
  [SU KIEN] Nut bam xay ra GIUA lenh if va cap lenh sei()+sleep_cpu()!
  [PHAN CUNG] Ngat dang TAT (cli) -&gt; giu co irq_pending = 1 cho xu ly!
  3) Goi sleep_enable(); sei(); sleep_cpu(); (cap lenh nguyen tu).
  [SEI+SLEEP] Co irq_pending=1 -&gt; CPU thuc day TUC THI va chay ISR (btn_flag=1)!
  =&gt; KET QUA: cpu_sleeping=0, btn_flag=1 -&gt; KHONG BAO GIO BO LO SU KIEN!

[B1 - DUNG (cli -&gt; kiem co -&gt; sei+sleep): Nut bam den SAU cli(), TRUOC lenh if]
  1) Goi cli() -&gt; tat ngat toan cuc (irq_global_enabled = 0).
  [SU KIEN] Nut bam xay ra sau cli() va truoc khi kiem tra if!
  [PHAN CUNG] Ngat dang TAT (cli) -&gt; giu co irq_pending = 1 cho xu ly!
  2) Kiem tra if (!btn_flag) trong vung gang (btn_flag=0).
  3) Goi sleep_enable(); sei(); sleep_cpu(); (cap lenh nguyen tu).
  [SEI+SLEEP] Co irq_pending=1 -&gt; CPU thuc day TUC THI va chay ISR (btn_flag=1)!
  =&gt; KET QUA: cpu_sleeping=0, btn_flag=1 -&gt; KHONG BAO GIO BO LO SU KIEN!</div>

<h3>3. Engineering battery life math — Duty Cycle, regulator <code>I_q</code>, self-discharge, and “vampire” drains</h3>
<p>In <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 A.1</a> you saw the basic average-current formula. Now let us upgrade it to the <strong>production power-budget equation</strong> used by real hardware teams (connecting <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a> on battery capacity, internal resistance, and LDO regulators):</p>
<pre><code class="language-text">I_avg = (I_active * t_active + (I_sleep + I_q + I_leak_board) * t_sleep) / T_cycle + I_self_discharge
Battery_life_hours = (C_nominal_mAh * Usable_factor) / I_avg</code></pre>
<p>Every extra term in that equation exists because real-world prototypes fail when engineers ignore them:</p>
<ul>
<li><strong><code>Usable_factor</code> (typically ~0.80–0.85, illustrative):</strong> you can rarely extract 100% of a battery’s stamped mAh rating because voltage drops under high wireless current pulses (internal resistance, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a>) and reaches your regulator’s cutoff voltage before the chemistry is completely empty.</li>
<li><strong><code>I_q</code> (Regulator quiescent current):</strong> the current your voltage regulator burns just to stay alive with zero load. A classic <code>AMS1117</code> linear regulator on cheap dev boards can draw several milliamps of <code>I_q</code>, completely erasing a <code>10 &mu;A</code> MCU sleep mode — whereas low-power IoT LDOs or buck converters have <code>I_q</code> down to a few microamps!</li>
<li><strong><code>I_self_discharge</code> (Battery self-discharge):</strong> even sitting disconnected in a drawer, a rechargeable battery slowly loses charge through internal chemical leakage (e.g., an illustrative <code>2%/month</code> on a 1700 mAh usable cell equals roughly <code>~46.6 &mu;A</code> of invisible continuous drain!). Once your MCU averages below <code>20 &mu;A</code>, battery chemistry itself becomes your bottleneck — which is why 5-year industrial sensors use low-self-discharge primary lithium cells (like Li-SOCl<sub>2</sub>) instead of ordinary NiMH/Li-ion packs.</li>
</ul>

<p><strong>Demo 02 (run on your machine):</strong> <code>chay/emb-7-5-tiet-kiem-dien/02-chu-ky-nhiem-vu-va-tuoi-tho-pin.mjs</code> evaluates 6 concrete design scenarios on the exact same illustrative <code>2000 mAh</code> battery (85% usable = <code>1700 mAh</code>, <code>2%/month</code> self-discharge &approx; <code>46.6 &mu;A</code>) and breaks down what percentage of your battery goes to waking (<code>Thuc %</code>), sleeping + regulator (<code>Ngu+Iq%</code>), and self-discharge (<code>TuXa%</code>):</p>
<div class="out">=== DEMO 02: TINH DONG TRUNG BINH &amp; TUOI THO PIN (MO HINH THUC TE) ===
Gia dinh pin: 2000 mAh danh dinh, hieu dung 1700 mAh (85%), tu xa 2%/thang (~46.6 uA)

Kich ban                                     | I_tb (mA) | Thuc % | Ngu+Iq% | TuXa% | Tuoi tho
--------------------------------------------------------------------------------------------------
1) UNO R3 thuc suot (khong ngu)              |   45.0466 |   99.9 |     0.0 |   0.1 | 1.6 ngay
2) UNO R3 Power-down (con LED+LDO+16U2)      |   32.0899 |    0.5 |    99.4 |   0.1 | 2.2 ngay
3) ATmega328P tran + LDO Iq=2uA (WDT 60s)    |    0.0638 |   15.7 |    11.3 |  73.0 | 1111 ngay (~36.5 thang)
4) ESP32 DevKit + Wi-Fi 6s moi 5 phut        |   13.0466 |   24.5 |    75.1 |   0.4 | 5.4 ngay
5) ESP32 mach toi uu + Wi-Fi 4s moi 15 phut  |    0.7756 |   91.7 |     2.3 |   6.0 | 91 ngay (~3.0 thang)
6) ESP32 gom mau (Static IP, 1.5s moi 60p)   |    0.1312 |   50.8 |    13.7 |  35.5 | 540 ngay (~17.8 thang)

Nhan xet ky thuat:
- Kich ban 2 va 4: du chip da Deep Sleep, phan cung phu ngoai board (LDO/LED/USB-UART) an &gt;75%-99% dien!
- Kich ban 3: khi dong he thong xuong ~17 uA, chinh TU XA PIN (~46.6 uA) tro thanh nut that lon nhat (~73%)!
- Kich ban 5 vs 6: rut thoi gian thuc Wi-Fi (4s -&gt; 1.5s) va gom mau (15p -&gt; 60p) keo tuoi tho tang hon 5 lan!</div>
<p>Read the percentage columns like an X-ray! In scenario 5 (an optimized ESP32 board waking 4 s every 15 min), <strong>91.7% of all battery energy is spent awake on Wi-Fi</strong> and only 2.3% in sleep! Shaving sleep current from <code>15 &mu;A</code> to <code>5 &mu;A</code> would barely change battery life at all — whereas cutting Wi-Fi wake time from <code>4 s</code> to <code>1.5 s</code> and batching 4 readings per hour (scenario 6) jumps battery life from <strong>3.0 months to 17.8 months</strong> (nearly 6&times; longer!). Always optimize whichever column owns the biggest percentage first.</p>

<h4>3.1 Hunting “vampire draw” (hidden board leakage currents)</h4>
<p>Even when your MCU datasheet promises <code>10 &mu;A</code>, sloppy peripheral wiring turns your PCB into a silent battery drainer. Check these four classic vampires before finalizing any battery circuit (quantified in Demo 04 below):</p>
<ul>
<li><strong>Always-on battery voltage divider:</strong> wiring <code>10 k&Omega; + 10 k&Omega;</code> directly across a 3.7 V Li-ion cell (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>) leaks <code>3.7 V / 20 k&Omega; = 185 &mu;A</code> 24/7 — over 12&times; larger than ESP32 Deep Sleep! Fix: switch the divider ground/high side through a small MOSFET (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>) only during the 1 ms ADC read, or use megaohm resistors buffered with a 100 nF capacitor.</li>
<li><strong>Pull-up resistor fighting a normally-closed switch:</strong> a door reed switch that stays closed 99% of the day wired to an ESP32 internal <code>~45 k&Omega;</code> pull-up (per datasheet; AVR internal pull-ups range ~20–50 k&Omega;) continuously bleeds <code>3.3 V / 45 k&Omega; &approx; 73 &mu;A</code> straight to <code>GND</code> — nearly 5&times; higher than ESP32 Deep Sleep! Fix: use a high-value external pull-up (e.g., <code>1 M&Omega;</code>) or wake on level change and turn off the pull-up when closed.</li>
<li><strong>Permanent power LED &amp; cheap LDO:</strong> a single power indicator LED drawing <code>~1.3 mA</code> eats <code>~87&times;</code> more current than a sleeping ESP32, and a generic <code>AMS1117</code> LDO (~5 mA <code>I_q</code>) eats over <code>330&times;</code> more!</li>
<li><strong>Back-powering through GPIO protection diodes:</strong> what if you cut power to an I2C sensor with a MOSFET while leaving SDA/SCL driven <code>HIGH</code> at 3.3 V? Current flows <em>out</em> of the MCU pins through the unpowered sensor’s internal ESD clamping diodes, half-powering the sensor and draining your battery! Always set pins connected to a powered-down sensor to <code>INPUT</code> (no pull-up) or <code>OUTPUT LOW</code> before cutting the sensor’s supply.</li>
</ul>

<h3>4. ESP32 Deep Sleep — RTC power domain, <code>RTC_DATA_ATTR</code>, and cutting Wi-Fi energy</h3>
<p>Unlike an 8-bit ATmega328P, the <strong>ESP32</strong> is a dual-core 32-bit wireless SoC (up to 240 MHz, 520 KB SRAM, Wi-Fi + BLE — covered in depth in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chapter 11</a>). Its Wi-Fi radio can draw well over a hundred milliamps (with short transmit peaks reaching hundreds of milliamps), which makes ESP32’s multi-tier sleep architecture essential for any battery-powered Wi-Fi sensor. Per the Espressif ESP32 Datasheet and ESP-IDF <em>Sleep Modes</em> documentation, ESP32 offers five power modes:</p>
<table>
<thead><tr><th>ESP32 Mode</th><th>CPU &amp; Main DRAM</th><th>Wi-Fi / BT Radio</th><th>Wake-up Behavior</th><th>Typical Engineering Role</th></tr></thead>
<tbody>
<tr><td><strong>Active</strong></td><td>ON</td><td>ON</td><td>Already running</td><td>Connecting Wi-Fi, TLS/MQTT transmit, heavy processing</td></tr>
<tr><td><strong>Modem-sleep</strong></td><td>ON</td><td>Duty-cycled OFF</td><td>CPU never stopped</td><td>Stay associated with Wi-Fi router while saving radio power between beacons</td></tr>
<tr><td><strong>Light-sleep</strong></td><td>CPU paused, <strong>RAM kept</strong></td><td>OFF</td><td>Resumes at next line after sleep call</td><td>Fast response (&lt; few ms) while preserving TCP/heap state in RAM</td></tr>
<tr><td><strong>Deep-sleep</strong></td><td><strong>Power OFF</strong> (only RTC domain ON)</td><td>OFF</td><td><strong>Full reboot into <code>setup()</code></strong>; <code>RTC_DATA_ATTR</code> survives</td><td>Periodic sensor nodes waking every few minutes/hours (~10 &mu;A on bare chip with RTC timer + RTC memory per datasheet)</td></tr>
<tr><td><strong>Hibernation</strong></td><td><strong>Power OFF</strong> (RTC memory &amp; 8 MHz osc OFF)</td><td>OFF</td><td>Full reboot; only RTC timer / RTC GPIO active</td><td>Lowest chip current (single-digit &mu;A, e.g., ~5 &mu;A per datasheet); no RTC RAM retention</td></tr>
</tbody>
</table>

<h4>4.1 Inside ESP32 Deep Sleep: RTC Slow Memory &amp; <code>RTC_DATA_ATTR</code></h4>
<p>When you call <code>esp_deep_sleep_start()</code>, ESP32 cuts power to both main CPU cores and the entire 520 KB main SRAM! Every normal global variable (<code>int count = 0;</code>) vanishes when the chip wakes up and re-runs <code>setup()</code> from line 1. To remember state across Deep Sleep without wearing out Flash memory, ESP32 provides a tiny <strong>8 KB RTC Slow Memory</strong> inside the always-powered RTC domain.</p>
<p><strong>C/C++ syntax note — what does <code>RTC_DATA_ATTR</code> mean?</strong> In ESP-IDF and Arduino-ESP32, <code>RTC_DATA_ATTR</code> expands to a GCC linker attribute (similar to <code>__attribute__((section(".rtc.data")))</code>, just like <code>.noinit</code> in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>). Placing <code>RTC_DATA_ATTR</code> in front of a global variable instructs the linker to store it inside RTC Slow Memory instead of main DRAM. Its value <strong>survives Deep Sleep resets</strong> (and resets back to its initial value on cold power-on when the battery is removed):</p>
<pre><code class="language-cpp">// ESP32 Deep Sleep core APIs (runs on Wokwi ESP32 — see section 🔌 below)
#include "esp_sleep.h"
#include "driver/rtc_io.h"

RTC_DATA_ATTR uint32_t g_boot_count = 0; // Lives in 8 KB RTC Slow Memory (survives Deep Sleep!)

void go_to_deep_sleep(uint64_t seconds) {
  // 1) Wake after N seconds using 64-bit unsigned microsecond math (NEVER omit ULL!)
  esp_sleep_enable_timer_wakeup(seconds * 1000000ULL);

  // 2) Also wake immediately if RTC GPIO 33 is pulled LOW by a button/sensor
  rtc_gpio_pullup_en(GPIO_NUM_33);
  rtc_gpio_pulldown_dis(GPIO_NUM_33);
  esp_sleep_enable_ext0_wakeup(GPIO_NUM_33, 0); // 0 = wake on LOW, 1 = wake on HIGH

  Serial.flush();         // Finish sending UART bytes BEFORE powering down!
  esp_deep_sleep_start(); // Never returns — chip reboots into setup() on wake!
}</code></pre>
<p><strong>ESP32 wake-up sources at a glance:</strong></p>
<ul>
<li><strong>RTC Timer (<code>esp_sleep_enable_timer_wakeup(us)</code>):</strong> periodic wakeup in microseconds (<code>uint64_t</code>).</li>
<li><strong><code>ext0</code> (<code>esp_sleep_enable_ext0_wakeup(gpio, level)</code>):</strong> wake when <em>one</em> RTC-capable GPIO reaches <code>LOW</code> (0) or <code>HIGH</code> (1).</li>
<li><strong><code>ext1</code> (<code>esp_sleep_enable_ext1_wakeup(bitmask, mode)</code>):</strong> wake from <em>multiple</em> RTC GPIOs at once (e.g., <code>ESP_EXT1_WAKEUP_ANY_HIGH</code> or <code>ESP_EXT1_WAKEUP_ALL_LOW</code>), using even less RTC peripheral power than <code>ext0</code> when configured cleanly.</li>
<li><strong>Pin state retention (<code>gpio_hold_en()</code> + <code>gpio_deep_sleep_hold_en()</code> / <code>rtc_gpio_hold_en()</code>):</strong> normally, cutting power to the digital domain drops digital GPIO states. On ESP32, to hold a <strong>digital GPIO</strong> across Deep Sleep, call <code>gpio_hold_en(pin)</code> followed by <code>gpio_deep_sleep_hold_en()</code> before <code>esp_deep_sleep_start()</code> (for an <strong>RTC GPIO</strong>, use <code>rtc_gpio_hold_en(pin)</code>). After waking up, call <code>gpio_hold_dis(pin)</code> and <code>gpio_deep_sleep_hold_dis()</code> (or <code>rtc_gpio_hold_dis(pin)</code>) if you want to toggle the pin again — and still keep external pull-down/pull-up resistors on safety-critical loads.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the classic 32-bit <code>int</code> overflow in ESP32 microsecond timers (and using non-RTC GPIOs).</strong> Two bugs trip up almost every ESP32 beginner: (1) Writing <code>esp_sleep_enable_timer_wakeup(3600 * 1000000);</code> (1 hour in microseconds) multiplies two 32-bit signed <code>int</code> literals on ESP32! Because <code>3,600,000,000</code> exceeds <code>INT32_MAX</code> (<code>2,147,483,647</code>), the product overflows into negative <code>-694,967,296</code>, which then sign-extends into a monstrous <code>uint64_t</code> (<code>18,446,744,073,014,584,320 &mu;s</code> — over 584,000 years!). <strong>Always write <code>3600ULL * 1000000ULL</code></strong> (unsigned 64-bit literals). (2) Only <strong>RTC GPIOs</strong> (on classic ESP32: GPIO 0, 2, 4, 12–15, 25–27, 32–39; check your chip’s datasheet — avoid strapping pins like 0/2/12/15 if they affect boot, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">lesson 11.1</a>) can wake the chip from Deep Sleep via <code>ext0</code>/<code>ext1</code>, and always call <code>Serial.flush()</code> before <code>esp_deep_sleep_start()</code> so your last debug print is not chopped off mid-sentence.</p></div>

<h4>4.2 Cutting Wi-Fi wake cost: <code>RTC_DATA_ATTR</code> Batching + Static IP</h4>
<p>Remember Demo 02: on a Wi-Fi sensor node, <strong>turning on the Wi-Fi radio and completing DHCP + DNS + TCP/MQTT handshake takes ~3–6 seconds at ~160 mA</strong>, dwarfing the 0.25-second sensor read! Two field-proven tricks multiply battery life immediately:</p>
<ol>
<li><strong>Batching in <code>RTC_DATA_ATTR</code>:</strong> wake up every 15 minutes <em>without</em> initializing Wi-Fi at all, read the sensor in ~250 ms at low CPU current, append the sample to an <code>RTC_DATA_ATTR</code> array, and go right back to Deep Sleep. Only on the 4th boot (once per hour) do you turn on Wi-Fi and upload all 4 readings in a single burst!</li>
<li><strong>Static IP + cached Wi-Fi channel/BSSID (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-2-wifi-http">lesson 11.2</a>):</strong> skipping router channel scanning and DHCP negotiation cuts Wi-Fi connection time from ~4–6 s down to ~1–1.5 s. (And for multi-kilometer ultra-low-power telemetry where Wi-Fi is still too hungry, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">lesson 13.4</a> on MQTT vs CoAP vs LoRaWAN.)</li>
</ol>
<p><strong>Demo 05 (run on your machine):</strong> <code>chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit.c</code> reproduces the exact 32-bit microsecond overflow bug and compares naive per-reading Wi-Fi uploads against 4-sample <code>RTC_DATA_ATTR</code> batching:</p>
<div class="out">=== DEMO 05: ESP32 DEEP SLEEP — BAY TRAN 32-BIT &amp; GOM MAU RTC_DATA_ATTR ===

-- 1) Bay kinh dien: quen hau to ULL khi tinh micro-giay (sleep 3600 giay = 1 gio) --
  SAI  (int32_t 3600 * 1000000) -&gt; int32_t = -694967296 -&gt; ep uint64_t = 18446744073014584320 us (SAI HANG TRAM NGHIN NAM!)
  DUNG (3600ULL * 1000000ULL)   -&gt; uint64_t = 3600000000 us (dung 3600.0 giay = 1 gio)

-- 2) Mo phong 4 chu ky 15 phut (tong 1 gio) voi RTC_DATA_ATTR Batching --
  Boot #1 | temp=28.1 C | RTC_DATA_ATTR batch=1/4 | KHONG WI-FI (cat RTC)  | Q= 22.25 mAs
  Boot #2 | temp=28.4 C | RTC_DATA_ATTR batch=2/4 | KHONG WI-FI (cat RTC)  | Q= 22.25 mAs
  Boot #3 | temp=28.6 C | RTC_DATA_ATTR batch=3/4 | KHONG WI-FI (cat RTC)  | Q= 22.25 mAs
  Boot #4 | temp=28.3 C | RTC_DATA_ATTR batch=4/4 | BAT WI-FI GUI CA 4 MAU | Q=582.25 mAs

So sanh trong 1 gio (4 lan do, pin hieu dung 1700 mAh, bo qua tu xa de so rieng che do):
  Gui Wi-Fi moi lan (4 lan/gio) : 2329.00 mAs -&gt; I_tb = 0.6469 mA -&gt; ~109 ngay
  Gom 4 mau RTC_DATA_ATTR       :  649.00 mAs -&gt; I_tb = 0.1803 mA -&gt; ~393 ngay (tang 3.59x!)</div>
<p>Look at boots #1–#3 versus boot #4: reading the sensor and sleeping 15 minutes costs only <code>22.25 mAs</code>, whereas turning on Wi-Fi costs <code>582.25 mAs</code> (over 26&times; more!). Batching 4 readings into one Wi-Fi burst slashes hourly energy from <code>2,329 mAs</code> to <code>649 mAs</code> — stretching theoretical mode life by <strong>3.59&times;</strong> without changing a single resistor on the PCB.</p>

<h3>5. Attacker angle, battery &amp; electrical safety, and the multi-chip map</h3>

<h4>5.1 Attacker &amp; field reliability angle: Sleep Deprivation Attacks and Wi-Fi Retry Storms</h4>
<p>In IoT security, an attacker does not always need to crack your encryption to defeat your device. In a <strong>Sleep Deprivation Attack (Vampire Attack)</strong>, an adversary repeatedly sends forged wake-up frames, triggers an exposed wake sensor, or jams the Wi-Fi access point so your battery-powered sensor stays awake retrying network connections at full radio power. Even without a malicious attacker, a day-long home router power outage produces the exact same <strong>Wi-Fi Retry Storm</strong> if your firmware is naive!</p>
<p><strong>How to defend:</strong></p>
<ul>
<li><strong>Hard connection timeout:</strong> abort Wi-Fi/MQTT attempts after a strict upper bound (e.g., 5 seconds), never loop forever waiting for <code>WiFi.status() == WL_CONNECTED</code>.</li>
<li><strong>Exponential backoff in <code>RTC_DATA_ATTR</code>:</strong> track consecutive failures across Deep Sleep and double the sleep interval on each failure (<code>1 min &rarr; 2 &rarr; 4 &rarr; 8 &rarr; 16 &rarr; 32 &rarr; 60 min max</code>); reset backoff to normal once a send succeeds.</li>
<li><strong>Rate-limit external wakeups:</strong> if an external sensor/button triggers wakeups faster than physically plausible (e.g., jammed switch or tampering), temporarily switch from external wakeup to a cooldown timer wakeup so a stuck pin cannot drain the battery in hours.</li>
</ul>
<p><strong>Demo 04 (run on your machine):</strong> <code>chay/emb-7-5-tiet-kiem-dien/04-dong-ro-ma-ca-rong-va-tan-cong-rut-pin.mjs</code> audits the four hardware vampires from section 3.1 and simulates a 24-hour Wi-Fi outage / sleep-deprivation attack comparing naive 60-second retries against Hard Timeout + Exponential Backoff:</p>
<div class="out">=== DEMO 04: KIEM TOAN DONG RO "MA CA RONG" &amp; PHONG THU RUT PIN ===

-- A. Kiem toan "dong ro ma ca rong" (so voi muc ngu chip 15 uA) --
- Chip ESP32 dang Deep Sleep (muc chuan muc tieu)      |    15.0 uA (  1.0x chip)
    Cach sua: Giu nguyen (muc nen mong muon)
- Cau chia ap do pin Li-ion 10k + 10k noi thang 3.7V   |   185.0 uA ( 12.3x chip)
    Cach sua: Dung 1M + 1M kem tu 100nF hoac cat bang MOSFET
- 1 chan pull-up noi ~45k (ESP32) keo cong tac DONG    |    73.3 uA (  4.9x chip)
    Cach sua: Tat pull-up noi truoc khi ngu hoac doi logic NO/NC
- 1 den LED bao nguon (3.3V, LED 2.0V, R=1k)           |  1300.0 uA ( 86.7x chip)
    Cach sua: Bo LED nguon tren ban san pham hoac nhay bang GPIO
- On ap LDO AMS1117 dong tinh (gia dinh Iq ~ 5 mA)     |  5000.0 uA (333.3x chip)
    Cach sua: Thay bang LDO sieu tinh (Iq ~ 1-5 uA)

-- B. Su co mat Wi-Fi / Tan cong Sleep Deprivation suot 24 gio (1440 phut) --
Gia dinh: Dong luc thu ket noi Wi-Fi = 160 mA | Dong ngu = 0.015 mA | Pin hieu dung = 1700 mAh

[1] NGAY THO (thu lai moi 60s, cho 15s moi lan):
    So lan thu trong 24h : 1440 lan | Tong thoi gian phat Wi-Fi: 21600 s (6.0 gio)
    Dien nang bi rut     : 960.27 mAh/ngay (~56.5% ca vien pin chi trong 24 gio!)

[2] CHUYEN NGHIEP (Hard Timeout 5s + Exponential Backoff 1p -&gt; 60p):
    So lan thu trong 24h : 29 lan   | Tong thoi gian phat Wi-Fi: 145 s (2.42 phut)
    Dien nang bi rut     : 6.80 mAh/ngay (~0.40% pin)

=&gt; Hieu qua phong thu: Giam luong pin bi rut xuong 141.1 lan khi mat mang/bi tan cong!</div>
<p>That single number should stay with you for your entire career: a single 24-hour router outage drains <strong>56.5% of the entire battery</strong> on naive retry code (killing a 1-year sensor in ~48 hours!), whereas Hard Timeout + Exponential Backoff drops the loss to <strong>0.40%</strong> — a <strong>141.1&times; improvement</strong>!</p>

<h4>5.2 Electrical &amp; Li-ion / LiPo battery safety during sleep</h4>
<div class="callout danger"><p><strong>Battery &amp; electrical safety — over-discharge, thermal runaway, and sleeping GPIO outputs.</strong> Recall the real-world lithium-ion battery incidents from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a> (including the 2013 Boeing 787 lithium-ion battery fire investigated in NTSB report AIR-14/01 and the 2016 Samsung Galaxy Note 7 recall): lithium-ion and LiPo cells pack high energy density and demand strict electrical protection. (1) <strong>Never over-discharge a Li-ion/LiPo cell below ~3.0 V</strong> — deep over-discharge permanently damages internal chemistry and can cause internal shorts when later recharged; always use cells with a built-in protection circuit (BMS) and add a software low-battery cutoff that enters deep sleep permanently until recharged. (2) <strong>Never short battery terminals</strong> and always charge with a proper CC/CV lithium charger IC. (3) <strong>Watch GPIO states during Deep Sleep:</strong> when ESP32 enters Deep Sleep, digital GPIO outputs lose drive unless you explicitly call <code>gpio_hold_en(pin)</code> followed by <code>gpio_deep_sleep_hold_en()</code> before <code>esp_deep_sleep_start()</code> (or <code>rtc_gpio_hold_en(pin)</code> for an RTC GPIO), then call <code>gpio_hold_dis(pin)</code> and <code>gpio_deep_sleep_hold_dis()</code> (or <code>rtc_gpio_hold_dis(pin)</code>) after waking. Even then, any MOSFET Gate or relay control pin MUST still have an external hardware pull-down/pull-up resistor (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>) so motors, pumps, or heaters stay safely OFF during sleep and boot glitches. (4) <strong>Never wire 220 V AC mains</strong> without qualified supervision — keep experiments on low-voltage DC or browser simulators.</p></div>

<h4>5.3 Multi-chip low-power map: AVR vs. ESP32 vs. STM32</h4>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR — ATmega328P (Arduino UNO)</div><div class="lz-nsub">6 modes in <code>SMCR</code> (Idle down to Power-down &lt; 1 &mu;A bare chip), peripheral clock gating via <code>PRR</code>, 4-cycle <code>BODS</code> disable, and <strong>SRAM stays intact</strong> across Power-down (resumes right after <code>sleep_cpu()</code>). Wake via <code>INT0/INT1 LOW</code>, <code>PCINT</code>, or WDT Interrupt Only.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 — Wi-Fi/BLE SoC (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chapter 11</a>)</div><div class="lz-nsub">Modem-sleep, Light-sleep (RAM retained, resumes inline), <strong>Deep-sleep</strong> (main RAM off, reboots into <code>setup()</code>, persists variables in <code>RTC_DATA_ATTR</code>, optional ULP coprocessor), and Hibernation. Wake via RTC Timer (<code>ULL</code> &mu;s!), <code>ext0</code>/<code>ext1</code> RTC GPIOs, or touch/ULP.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STM32 — ARM Cortex-M (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Chapter 12</a>)</div><div class="lz-nsub">Three classic ARM/STM32 tiers: <strong>Sleep</strong> (<code>WFI</code>/<code>WFE</code> halts CPU clock, peripherals on), <strong>Stop</strong> (main oscillators off, SRAM/registers retained, fast wake from EXTI/RTC), and <strong>Standby/Shutdown</strong> (core power off like ESP32 Deep Sleep, wakes via reset pin / WKUP / RTC, tiny backup registers retained).</div></div></div>
</div>

<h3>Step-by-step on your computer</h3>
<p>Open a terminal in the workspace (macOS/Linux/Windows with <code>cc</code> and Node.js 22+) and run all five demos to verify every calculation and register transition yourself:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr.c -lm
./chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr

node chay/emb-7-5-tiet-kiem-dien/02-chu-ky-nhiem-vu-va-tuoi-tho-pin.mjs

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep.c
./chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep

node chay/emb-7-5-tiet-kiem-dien/04-dong-ro-ma-ca-rong-va-tan-cong-rut-pin.mjs

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit.c
./chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit</code></pre>

<h3>🔌 Try it in a simulator</h3>

<h4>A. Wokwi ESP32 — Deep Sleep + <code>RTC_DATA_ATTR</code> Batching + Timer &amp; Button <code>ext0</code> Wakeup (no login required)</h4>
<p>Open a blank ESP32 project at <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> (runs immediately in your browser without creating an account). Click <code>+</code> to add one <strong>Pushbutton</strong>, one <strong>Green LED</strong>, and one <strong>220 &Omega; Resistor</strong>, then connect them as follows:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>&rArr; Connects to</th><th>Role</th></tr></thead>
<tbody>
<tr><td>Pushbutton (Wake Button)</td><td>Left leg (<code>1.l</code>)</td><td>ESP32 <code>GPIO 33</code> (RTC GPIO)</td><td>Triggers immediate <code>ext0</code> wakeup on <code>LOW</code></td></tr>
<tr><td>Pushbutton (Wake Button)</td><td>Right leg (<code>2.l</code>)</td><td>ESP32 <code>GND</code></td><td>Pulls <code>GPIO 33</code> LOW when pressed</td></tr>
<tr><td>Green LED (Awake Indicator)</td><td>Anode (long leg)</td><td>ESP32 <code>GPIO 2</code> via <code>220 &Omega;</code> resistor</td><td>Stays ON briefly while ESP32 is awake, OFF during Deep Sleep</td></tr>
<tr><td>Green LED (Awake Indicator)</td><td>Cathode (short leg)</td><td>ESP32 <code>GND</code></td><td>Common ground return</td></tr>
</tbody>
</table>
<p>Paste this sketch into <code>sketch.ino</code> (it implements the exact <code>RTC_DATA_ATTR</code> batching and safe <code>ULL</code> timer pattern from Demo 05, shortened to a 10-second sleep cycle so you can observe multiple wakeups live):</p>
<pre><code class="language-cpp">// Wokwi ESP32: Deep Sleep + RTC_DATA_ATTR 4-sample batching + Timer (10s) &amp; EXT0 (GPIO33) wake
#include &lt;Arduino.h&gt;
#include "esp_sleep.h"
#include "driver/rtc_io.h"

#define PIN_LED_AWAKE  2
#define PIN_BTN_WAKE   GPIO_NUM_33
#define BATCH_SIZE     4
#define SLEEP_SEC      10ULL   // 10s for fast simulator demo (use 900ULL for 15 min)

// Persists in 8 KB RTC Slow Memory across Deep Sleep reboots!
RTC_DATA_ATTR uint32_t g_boot_count = 0;
RTC_DATA_ATTR uint8_t  g_batch_idx  = 0;
RTC_DATA_ATTR int16_t  g_temps_x10[BATCH_SIZE] = {0};

static void print_wakeup_reason(esp_sleep_wakeup_cause_t cause) {
  switch (cause) {
    case ESP_SLEEP_WAKEUP_TIMER:
      Serial.println("Wake cause: RTC TIMER (scheduled reading)");
      break;
    case ESP_SLEEP_WAKEUP_EXT0:
      Serial.println("Wake cause: EXT0 BUTTON on GPIO 33 (urgent event!)");
      break;
    default:
      Serial.println("Wake cause: Cold power-on / reset");
      break;
  }
}

void setup() {
  Serial.begin(115200);
  delay(100);
  pinMode(PIN_LED_AWAKE, OUTPUT);
  digitalWrite(PIN_LED_AWAKE, HIGH); // LED ON = CPU awake

  g_boot_count++;
  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();

  Serial.println();
  Serial.print("=== ESP32 BOOT #");
  Serial.print(g_boot_count);
  Serial.println(" ===");
  print_wakeup_reason(cause);

  // Simulated sensor sample (28.0 C + boot offset)
  int16_t sample_x10 = (int16_t)(280 + (g_boot_count % 7) * 2);
  g_temps_x10[g_batch_idx++] = sample_x10;
  Serial.print("Stored sample in RTC_DATA_ATTR [");
  Serial.print(g_batch_idx);
  Serial.print("/");
  Serial.print(BATCH_SIZE);
  Serial.print("]: ");
  Serial.print(sample_x10 / 10.0, 1);
  Serial.println(" C");

  // Upload batch only when full OR woken urgently by the button
  if (g_batch_idx &gt;= BATCH_SIZE || cause == ESP_SLEEP_WAKEUP_EXT0) {
    Serial.print("&gt;&gt; [SIMULATED WI-FI TX] Uploading ");
    Serial.print(g_batch_idx);
    Serial.print(" buffered samples: ");
    for (uint8_t i = 0; i &lt; g_batch_idx; i++) {
      Serial.print(g_temps_x10[i] / 10.0, 1);
      Serial.print(i + 1 &lt; g_batch_idx ? " C, " : " C");
    }
    Serial.println();
    delay(600); // Simulate short Wi-Fi burst while LED stays lit
    g_batch_idx = 0;
  } else {
    Serial.println("&gt;&gt; Skipping Wi-Fi this cycle to save battery!");
    delay(250);
  }

  // Configure RTC pull-up so GPIO 33 stays HIGH during Deep Sleep
  rtc_gpio_pullup_en(PIN_BTN_WAKE);
  rtc_gpio_pulldown_dis(PIN_BTN_WAKE);
  esp_sleep_enable_ext0_wakeup(PIN_BTN_WAKE, 0);          // Wake when GPIO 33 pulled LOW
  esp_sleep_enable_timer_wakeup(SLEEP_SEC * 1000000ULL);  // 64-bit ULL microsecond math!

  Serial.println("Entering Deep Sleep for 10s (or press GPIO 33 button to wake now)...");
  Serial.flush(); // MUST flush UART before cutting power!
  digitalWrite(PIN_LED_AWAKE, LOW); // LED OFF = Deep Sleep
  esp_deep_sleep_start();
}

void loop() {
  // Never reached because setup() enters Deep Sleep every cycle!
}</code></pre>
<p><strong>You will see:</strong> right after clicking Play, Serial Monitor prints <code>=== ESP32 BOOT #1 ===</code> and <code>Wake cause: Cold power-on / reset</code>, the green LED on <code>GPIO 2</code> blinks briefly (~250 ms) and turns OFF as ESP32 enters Deep Sleep. Wait 10 seconds without touching anything: the chip reboots into <code>BOOT #2</code> with <code>Wake cause: RTC TIMER</code> and <code>g_boot_count</code> / <code>g_temps_x10[]</code> preserved intact inside <code>RTC_DATA_ATTR</code>! On <code>BOOT #4</code>, it prints <code>[SIMULATED WI-FI TX] Uploading 4 buffered samples</code> and clears the batch. Now try pressing the pushbutton on <code>GPIO 33</code> while the green LED is OFF: ESP32 wakes up <em>immediately</em> with <code>Wake cause: EXT0 BUTTON on GPIO 33</code> without waiting for the 10-second timer! <strong>Release the button before the chip goes back to sleep (~0.7–0.85 s later)</strong> — because <code>ext0</code> wakes on <code>LOW</code> level, keeping the button held down will immediately wake ESP32 again and cause repeated boot loops. <em>(Note: Wokwi accurately simulates Deep Sleep timing, reboots, RTC RAM persistence, and wake causes, though it does not display live microamp current.)</em></p>

<h4>B. Wokwi Arduino UNO — Power-down + WDT Interrupt Only (~4 s) + <code>INT0</code> Button Wakeup (no login required)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (no login required). Add one <strong>Pushbutton</strong> connected between UNO <code>D2</code> (<code>INT0</code>) and <code>GND</code> (the built-in LED on <code>D13</code> shows awake status):</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>&rArr; Connects to</th><th>Role</th></tr></thead>
<tbody>
<tr><td>Pushbutton (Wake Button)</td><td>Left leg (<code>1.l</code>)</td><td>UNO <code>D2</code> (<code>INT0</code>, <code>INPUT_PULLUP</code>)</td><td>Wakes ATmega328P from Power-down via <code>LOW</code>-level interrupt</td></tr>
<tr><td>Pushbutton (Wake Button)</td><td>Right leg (<code>2.l</code>)</td><td>UNO <code>GND</code></td><td>Pulls <code>D2</code> LOW when pressed</td></tr>
<tr><td>Built-in UNO LED</td><td><code>D13</code></td><td>On-board</td><td>Blinks briefly while awake; OFF during <code>SLEEP_MODE_PWR_DOWN</code></td></tr>
</tbody>
</table>
<p>Paste this sketch into <code>sketch.ino</code> — notice how it puts together every AVR piece from this chapter: <code>WDTCSR</code> Interrupt-Only mode from lesson 7.4, <code>ADCSRA.ADEN = 0</code> from Demo 01, <code>LOW</code>-level <code>INT0</code> with immediate <code>detachInterrupt()</code>, and the atomic <code>cli() &rarr; sleep_bod_disable() &rarr; sei() &rarr; sleep_cpu()</code> sequence from Demo 03:</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: SLEEP_MODE_PWR_DOWN + WDT Interrupt (~4s) + INT0 LOW wakeup (atomic SEI+SLEEP)
#include &lt;avr/sleep.h&gt;
#include &lt;avr/wdt.h&gt;
#include &lt;avr/interrupt.h&gt;

#define PIN_BTN_WAKE  2
#define PIN_LED_AWAKE 13

volatile bool g_wdt_fired = false;
volatile bool g_btn_fired = false;
static uint32_t g_wake_cycles = 0;

ISR(WDT_vect) {
  g_wdt_fired = true;
}

void wakeButtonIsr() {
  // Detach immediately so holding the button does not loop LOW-level interrupts!
  detachInterrupt(digitalPinToInterrupt(PIN_BTN_WAKE));
  g_btn_fired = true;
}

static void arm_wdt_interrupt_4s(void) {
  uint8_t sreg = SREG;
  cli();
  wdt_reset();
  WDTCSR |= (1u &lt;&lt; WDCE) | (1u &lt;&lt; WDE);
  WDTCSR  = (1u &lt;&lt; WDIE) | (1u &lt;&lt; WDP3); // WDIE=1, WDE=0 (Interrupt Only), WDP3=1 (~4s)
  SREG = sreg;
}

static void sleep_power_down_safe(void) {
  // Wait until user releases button before attaching LOW-level interrupt
  while (digitalRead(PIN_BTN_WAKE) == LOW) {
    delay(10);
  }

  Serial.flush(); // Never cut clocks mid-UART byte!
  uint8_t saved_adcsra = ADCSRA;
  ADCSRA &amp;= (uint8_t)~(1u &lt;&lt; ADEN); // Turn off ADC analog core before sleeping

  set_sleep_mode(SLEEP_MODE_PWR_DOWN);
  cli();
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_WAKE), wakeButtonIsr, LOW);
  if (!g_wdt_fired &amp;&amp; !g_btn_fired) {
    sleep_enable();
    sleep_bod_disable();
    sei();       // Atomic pair: SLEEP runs before any pending interrupt!
    sleep_cpu();
    sleep_disable();
  } else {
    sei();
  }

  detachInterrupt(digitalPinToInterrupt(PIN_BTN_WAKE));
  ADCSRA = saved_adcsra;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_WAKE, INPUT_PULLUP);
  pinMode(PIN_LED_AWAKE, OUTPUT);
  arm_wdt_interrupt_4s();
  Serial.println(F("=== ATmega328P Power-down + WDT Interrupt (4s) + INT0 LOW ==="));
}

void loop() {
  digitalWrite(PIN_LED_AWAKE, LOW);
  sleep_power_down_safe();

  // Resumes right here (NO reboot, SRAM intact!)
  digitalWrite(PIN_LED_AWAKE, HIGH);
  g_wake_cycles++;

  bool by_btn = false;
  bool by_wdt = false;
  cli();
  by_btn = g_btn_fired; g_btn_fired = false;
  by_wdt = g_wdt_fired; g_wdt_fired = false;
  sei();

  Serial.print(F("Wake #"));
  Serial.print(g_wake_cycles);
  Serial.print(F(" | source="));
  if (by_btn)      Serial.println(F("BUTTON INT0 (LOW)"));
  else if (by_wdt) Serial.println(F("WDT INTERRUPT (~4s)"));
  else             Serial.println(F("OTHER"));

  delay(250); // Brief visible LED blink before going back to sleep
}</code></pre>
<p><strong>You will see:</strong> contrast this with ESP32 right above! Every ~4 seconds, Serial Monitor prints <code>Wake #1 | source=WDT INTERRUPT (~4s)</code>, <code>Wake #2</code>, … and the built-in <code>D13</code> LED flashes briefly for 250 ms — notice <code>setup()</code> does <strong>not</strong> run again because ATmega328P retains all SRAM across Power-down and continues right after <code>sleep_cpu()</code>! Click the button on <code>D2</code> anytime while the LED is OFF, and it wakes instantly with <code>source=BUTTON INT0 (LOW)</code>.</p>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Power Budget spreadsheet from Day 1.</strong> Before picking a battery or PCB size, hardware and firmware engineers build a power-budget model (just like Demo 02) listing every state: sleep, sensor warm-up, radio scan, TLS handshake, OTA download, and battery self-discharge. If the math already fails on paper, no last-minute code tweak will save it.</li>
<li><strong>Measuring dynamic current properly (why an ordinary multimeter lies!).</strong> An IoT node jumps from <code>10 &mu;A</code> to <code>250 mA</code> (a 25,000&times; dynamic range!) in microseconds. A cheap multimeter’s burden voltage and slow sampling miss short spikes or even brown-out the chip during Wi-Fi transmit! Firmware labs use dedicated current profilers such as the <strong>Nordic Power Profiler Kit II (PPK2)</strong>, <strong>Joulescope</strong>, or <strong>Otii Arc</strong>, which log microamp valleys and milliamp spikes simultaneously at tens of thousands of samples per second.</li>
<li><strong>Hardware load switches for power-hungry sensors.</strong> Many sensors (gas heaters, GPS modules, SD cards, ultrasonic rangers) still draw milliamps even when idle. Production PCBs place a tiny P-channel MOSFET or dedicated load-switch IC on each sensor’s <code>VCC</code> rail (remembering to set signal pins to <code>INPUT</code>/<code>LOW</code> first so pins do not back-power the sensor!).</li>
<li><strong>72-hour blackout &amp; weak-signal soak tests.</strong> QA deliberately unplugs the Wi-Fi router or places the device in an RF-attenuated box for 72 hours while measuring battery drain — verifying that Hard Timeout + Exponential Backoff protects the battery from retry storms before mass production.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“Your bare ATmega328P sleeps at ~5 &mu;A in Power-down, yet when you measure the full prototype board with a meter it draws 6 mA. Where do you look first?”</strong><br><em>Short answer:</em> Hunt hardware and peripheral “vampire” drains systematically: (1) voltage regulator quiescent current <code>I_q</code> (e.g., an AMS1117 drawing ~5 mA) and USB-UART chips left powered; (2) power indicator LEDs; (3) continuous voltage dividers or pull-up resistors fighting closed switches; (4) forgetting <code>ADCSRA.ADEN = 0</code> before <code>PRR.PRADC</code>, active BOD, floating CMOS inputs, or back-powering powered-down sensors through driven GPIO lines.</li>
<li><strong>“Explain the Sleep Race Condition when waking from an external interrupt, and how AVR solves it.”</strong><br><em>Short answer:</em> If you test <code>if (!wake_flag)</code> with interrupts enabled, the interrupt can fire in the gap before <code>sleep_cpu()</code> — the ISR sets the flag and clears the hardware interrupt, and then the CPU goes to sleep anyway and misses the event. The fix is to call <code>cli()</code> before checking the flag, then execute <code>sleep_enable(); sei(); sleep_cpu();</code>: AVR silicon guarantees the instruction right after <code>SEI</code> executes before any pending interrupt, so any latched event wakes the CPU immediately.</li>
<li><strong>“How does ESP32 Light Sleep differ from Deep Sleep, and how do you preserve data across Deep Sleep without wearing out Flash?”</strong><br><em>Short answer:</em> In Light Sleep, the CPU pauses while main SRAM stays powered, so execution resumes on the very next line after sleep. In Deep Sleep, the CPU and main DRAM power completely off (reaching ~10 &mu;A on bare silicon), and waking reboots the chip into <code>setup()</code>; data that must survive Deep Sleep without wearing out Flash is tagged with <code>RTC_DATA_ATTR</code> so the linker places it in the always-powered 8 KB RTC Slow Memory.</li>
<li><strong>“Your battery-powered Wi-Fi sensor lasts 2 weeks instead of 6 months, and current profiling shows 90% of energy is spent awake. What firmware changes give the biggest gain?”</strong><br><em>Short answer:</em> Attack wake time and wake frequency rather than chasing 1 &mu;A off sleep current: batch multiple sensor readings in <code>RTC_DATA_ATTR</code> without turning Wi-Fi on every cycle, use Static IP and cached BSSID/channel to slash Wi-Fi connect time, enforce a short hard timeout with exponential backoff when the router is unreachable, and choose lightweight protocols (MQTT/CoAP/LoRaWAN, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">lesson 13.4</a>).</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Prerequisites reviewed here:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4 Batteries, LDO/buck &amp; power sources</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET load switches</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5 CMOS logic &amp; switching power</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Floating pins &amp; pull-ups</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 GPIO electrical limits</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Interrupts, volatile &amp; critical sections</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog Timer (WDT Interrupt mode)</a>.</li>
<li><strong>What comes next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-6-lab">7.6 Chapter 7 Lab &amp; Project Milestone</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 ESP32 family &amp; strapping pins</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-2-wifi-http">11.2 Fast Wi-Fi reconnect &amp; Static IP</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 STM32 Cortex-M low-power modes</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">13.4 MQTT vs CoAP vs LoRaWAN power trade-offs</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-4-tram-thoi-tiet">15.4 Battery-powered weather station project</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Test the 3-cycle <code>BODS</code> window in Demo 01:</strong> open <code>chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr.c</code>. In step 6 (where <code>hw_tick_cycles(&amp;hw, 1u)</code> is called right after setting <code>MCUCR_BODS</code>), change that second <code>1u</code> to <code>3u</code>, recompile, and run. Verify that missing the 3-cycle <code>SLEEP</code> window causes current to jump back from <code>0.2 uA</code> to <code>20.2 uA</code>.</li>
<li><strong>Find the bottleneck on a smaller coin/LiPo battery in Demo 02:</strong> open <code>chay/emb-7-5-tiet-kiem-dien/02-chu-ky-nhiem-vu-va-tuoi-tho-pin.mjs</code>. Change <code>BATTERY_NOMINAL_MAH</code> to <code>500</code> and add a 7th scenario: an ESP32 waking <code>2.0 s</code> at <code>160 mA</code> once every <code>1800 s</code> (30 min) with <code>iSleep_mA = 0.015</code> and <code>ldoIq_mA = 0.003</code>. Run with <code>node</code> and record its <code>I_tb</code>, <code>Thuc %</code>, and lifetime in days.</li>
<li><strong>Double the batch size in Demo 05:</strong> open <code>chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit.c</code>. Change <code>BATCH_SIZE</code> to <code>8u</code>, extend <code>temps</code> to 8 values (modeling 2 hours = <code>7200.0 s</code> total), and verify how many times longer battery life becomes when sending 1 Wi-Fi burst every 2 hours instead of every 15 minutes.</li>
<li><strong>Verify both Wokwi sleep simulators live:</strong> run Sketch A on <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> and Sketch B on <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Trigger both timer wakeup and button wakeup on each board, and note the exact difference: ESP32 re-runs <code>setup()</code> on every wake (preserving <code>g_boot_count</code> only because of <code>RTC_DATA_ATTR</code>), while ATmega328P resumes inside <code>loop()</code> with all SRAM intact.</li>
</ol>
<p><strong>Done when:</strong> Demo 01 jumps to <code>20.2 uA</code> when ticking <code>3u</code> cycles after <code>BODS</code>; Demo 02 prints <code>I_tb = 0.2074 mA</code> and <code>~85 ngay</code> (~2.8 months) for the 500 mAh / 30-min ESP32 scenario (with <code>Thuc %</code> &approx; <code>85.7%</code>); Demo 05 shows <code>BATCH_SIZE = 8</code> cutting energy by <code>6.31&times;</code>; and both Wokwi projects wake cleanly on timer and button press.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Clock Gating &amp; Power Gating</span><span class="v">Stopping clock pulses (<code>f = 0</code>) or cutting supply rails (<code>V = 0</code>) to idle silicon blocks so CMOS transistors stop burning switching and leakage power.</span></div>
<div class="kv"><span class="k"><code>SMCR</code> &amp; <code>PRR</code> (ATmega328P)</span><span class="v">AVR registers that select one of six sleep modes (<code>SM2:0</code>, <code>SE</code>) and gate digital clocks to unused peripherals (always clear <code>ADCSRA.ADEN</code> before <code>PRADC</code>).</span></div>
<div class="kv"><span class="k"><code>BODS</code> / <code>BODSE</code> Timed Sequence</span><span class="v">Hardware 4-cycle unlock + 3-cycle sleep window in ATmega328P <code>MCUCR</code> that temporarily turns off the ~20 &mu;A Brown-Out Detector during Power-down.</span></div>
<div class="kv"><span class="k">Sleep Race Condition</span><span class="v">A subtle bug where a wake interrupt fires between checking a software flag and executing <code>SLEEP</code>, leaving the CPU asleep forever until prevented by <code>cli()</code> + atomic <code>sei(); sleep_cpu();</code>.</span></div>
<div class="kv"><span class="k">Duty Cycle &amp; Average Current (<code>I_avg</code>)</span><span class="v">The time-weighted average of wake current, sleep + regulator quiescent current (<code>I_q</code>), and battery self-discharge across one full cycle.</span></div>
<div class="kv"><span class="k">Vampire Draw (Quiescent Leakage)</span><span class="v">Hidden continuous current drains outside the sleeping MCU — cheap LDOs, power LEDs, permanent voltage dividers, closed-switch pull-ups, and back-powered sensors.</span></div>
<div class="kv"><span class="k">ESP32 Deep Sleep &amp; <code>RTC_DATA_ATTR</code></span><span class="v">ESP32 mode that powers off CPU and main DRAM (rebooting on wake) while keeping the RTC domain and 8 KB RTC Slow Memory alive for batched sensor variables.</span></div>
<div class="kv"><span class="k">Sleep Deprivation / Retry Storm</span><span class="v">Malicious or outage-induced rapid wakeups that trap a radio node at high transmit current — mitigated via hard timeouts, exponential backoff, and wake rate limits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>CMOS gates consume dynamic power proportional to <code>C &times; V&sup2; &times; f</code>: sleep modes slash power by gating clocks (Idle / Light-sleep) or cutting entire power domains (Power-down / Deep-sleep) so devices spend over 99% of their life at microamp levels.</li>
<li>On ATmega328P, reaching sub-microamp Power-down requires clearing <code>ADCSRA.ADEN = 0</code> <em>before</em> setting <code>PRR.PRADC = 1</code>, using the timed <code>sleep_bod_disable()</code> sequence, and avoiding floating GPIO pins — yet a stock Arduino UNO R3 board still draws ~32 mA because of its LDO, USB chip, and power LED.</li>
<li>Wake from AVR Power-down using WDT Interrupt-Only mode (<code>WDIE = 1, WDE = 0</code>) or <code>LOW</code>-level <code>INT0/INT1</code> / <code>PCINT</code>, and always guard sleep entry with <code>cli() &rarr; check flags &rarr; sei(); sleep_cpu();</code> to eliminate the “forever asleep” race condition.</li>
<li>Realistic battery math must include usable capacity (~80–85%), regulator quiescent current <code>I_q</code>, board leakage (“vampire draw”), and battery self-discharge — inspect percentage shares so you optimize the true bottleneck first.</li>
<li>ESP32 Deep Sleep shuts down CPU and main DRAM and reboots into <code>setup()</code> on wakeup: store counters and batched samples in <code>RTC_DATA_ATTR</code>, always use 64-bit <code>ULL</code> literals for microsecond timers, and call <code>Serial.flush()</code> before sleeping.</li>
<li>Protect battery life against router outages and Sleep Deprivation attacks with hard Wi-Fi timeouts and exponential backoff, and protect Li-ion/LiPo cells with BMS over-discharge protection and hardware pull-down/pull-up Fail-Safe resistors.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chapter 9 (Power Management and Sleep Modes): official SMCR/PRR/MCUCR registers, 6 sleep modes table, ADEN-before-PRADC rule, and 4-cycle BODS sequence.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP32 Series Datasheet</span><span class="lc-sub">Official electrical specifications for ESP32 Active, Modem-sleep, Light-sleep, Deep-sleep, Hibernation currents, and RTC GPIO pin mapping.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Official Sleep Modes API guide covering esp_sleep_enable_timer_wakeup(), ext0/ext1 RTC wakeups, RTC_DATA_ATTR memory, and gpio_hold_en() / gpio_deep_sleep_hold_en().</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi ESP32 Simulator (no login required)</span><span class="lc-sub">Run Sketch A directly in your browser to watch ESP32 Deep Sleep reboots, RTC_DATA_ATTR sample batching, and Timer vs. EXT0 GPIO 33 wakeups.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Run Sketch B directly in your browser to test ATmega328P Power-down with WDT Interrupt (~4 s), INT0 LOW wakeup, and atomic SEI + SLEEP entry.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Chế độ ngủ &amp; tuổi thọ pin</span>
<h2>Ngủ không phải là “tắt nguồn chip” — đó là nghệ thuật cắt xung nhịp và nguồn điện khỏi phần silic đang rảnh để một cục pin chạy nhiều tháng thay vì vài giờ</h2>
<p class="lead">Vì sao chiếc điều khiển TV hay cảm biến mở cửa không dây chạy hơn một năm chỉ bằng viên pin bé xíu, còn một board Arduino UNO thức suốt lại hút cạn viên pin 2000 mAh trong chưa đầy hai ngày? Bài này đưa bạn đi từ vật lý cổng transistor CMOS xuống tận thanh ghi ngủ của ATmega328P (<code>SMCR</code>, <code>PRR</code>, <code>BODS</code>) và chế độ <strong>Deep Sleep (ngủ sâu)</strong> của ESP32: biết cách tránh lỗi ngủ quên vì race condition, săn các “dòng rò ma cà rồng” ẩn trên mạch, tính tuổi thọ pin thực tế có xét tự xả và phòng thủ thiết bị trước tấn công rút cạn pin.</p>

<h3>0. Vì sao vi điều khiển chạy được nhiều tháng trên một cục pin — từ vật lý CMOS tới giấc ngủ sâu</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">Đã gặp ý tưởng ban đầu ở IOT102 A.1</a> (phép tính nhanh dòng trung bình theo chu kỳ) và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a> (đánh thức khỏi <code>SLEEP_MODE_PWR_DOWN</code> bằng ngắt ngoài). Ở bài này, ta đi sâu tận gốc: vì sao một board Arduino UNO thật vẫn ăn hàng chục miliamp dù chip đã vào Power-down, cách các thanh ghi phần cứng cắt xung nhịp và mạch dò sụt áp an toàn, cách triệt tiêu bẫy ngủ quên vì tranh chấp ngắt, và cách Deep Sleep trên ESP32 giữ lại dữ liệu qua mỗi lần khởi động lại.</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy tưởng tượng một bác bảo vệ trực đêm ở nhà kho vắng người. Nếu bác chạy vòng quanh kho không ngừng suốt đêm để giật thử từng tay nắm cửa mỗi mili giây (giống như <em>thăm dò liên tục trong <code>loop()</code></em>), bác sẽ kiệt sức trước khi trời sáng. Thay vào đó, bác bảo vệ thông minh tắt hết đèn kho, ngồi nghỉ trong phòng trực và chỉ bật dậy khi <strong>chuông cửa reo</strong> (<strong>ngắt ngoài — external interrupt</strong>) hoặc khi <strong>đồng hồ báo thức reo</strong> mỗi 15 phút để đi kiểm tra 5 giây rồi nghỉ tiếp (<strong>đánh thức bằng timer / watchdog</strong>). Bên trong con chip, việc tắt điện cho các khối không dùng hệt như dập cầu dao từng phòng trống trong ký túc xá, chỉ chừa đúng nguồn cho chiếc chuông cửa và đồng hồ báo thức.</p>
<p><strong>Gốc vật lý trong silic (nối tiếp <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>).</strong> Nhớ lại rằng một cổng logic CMOS gần như không tiêu thụ dòng điện khi đứng yên ở mức <code>0</code> hay <code>1</code>; phần lớn điện năng bị đốt khi nạp và xả điện dung siêu nhỏ ở cực cổng mỗi lần xung nhịp làm hàng triệu transistor lật trạng thái: <code>P_dong &prop; C &times; V&sup2; &times; f</code>. Công thức này trao cho kỹ sư nhúng ba đòn bẩy để kéo dòng tiêu thụ xuống đáy:</p>
<ul>
<li><strong>Cắt xung nhịp (<em>Clock gating</em> — đưa <code>f = 0</code>):</strong> khóa đường xung nhịp đi vào lõi CPU hoặc các ngoại vi đang rảnh để hàng triệu transistor ngừng lật — giảm dòng từ hàng chục miliamp xuống vài miliamp hoặc microamp.</li>
<li><strong>Cắt nguồn theo miền (<em>Power gating</em> — đưa <code>V = 0</code>):</strong> ngắt hẳn đường nguồn nuôi bên trong khỏi lõi CPU, RAM chính và khối thu phát sóng, chỉ giữ lại một “hòn đảo luôn thức” siêu nhỏ (như bộ đếm thời gian thực RTC hay mạch phát hiện ngắt đánh thức) ăn vài microamp dòng rò tĩnh.</li>
<li><strong>Rút ngắn chu kỳ nhiệm vụ (<em>Duty cycling</em>):</strong> thức dậy thật nhanh, đọc cảm biến và truyền gói tin gọn trong vài mili giây hoặc 1–2 giây rồi quay thẳng về giấc ngủ sâu.</li>
</ul>
<p>Bài toán này xuất hiện ở khắp mọi nơi từ phòng lab trường học, thiết bị trong nhà cho tới hệ thống web:</p>
<ul>
<li><strong>Đồ án IOT102 ở trường &amp; cú sốc pin 9 V.</strong> Rất nhiều nhóm sinh viên cắm cục pin vuông 9 V vào board Arduino UNO để chạy thử đồ án và ngỡ ngàng thấy pin cạn sạch chỉ sau một buổi chiều — vì một board UNO thức suốt (kèm chip USB và mạch ổn áp tuyến tính <strong>LDO</strong> — IC ổn áp tuyến tính đốt phần chênh áp thành nhiệt và luôn tự ăn một <strong>dòng tĩnh <em>quiescent</em></strong> ngay cả khi không tải) ăn khoảng ~45 mA liên tục, trong khi pin kiềm 9 V có dung lượng rất nhỏ.</li>
<li><strong>Thiết bị trong nhà &amp; ngoài hiện trường.</strong> Cảm biến cửa từ, trạm thời tiết sân thượng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-4-tram-thoi-tiet">bài 15.4</a>), cảm biến độ ẩm đất nông nghiệp hay thiết bị định vị xe đạp đều không thể kéo dây điện 220 V tới tận nơi; tuổi thọ pin quyết định sản phẩm có dùng được ngoài đời hay bị vứt xó.</li>
<li><strong>Liên hệ Node.js / hệ thống web (<code>cuongthai.com</code>).</strong> Chế độ ngủ của vi điều khiển rất giống mô hình <em>scale-to-zero</em> (tự thu về 0 khi rảnh) của hàm serverless hay worker chờ sự kiện trên hạ tầng <a href="/courses/nodejs">Node.js</a> / <a href="/courses/docker">Docker</a>: để tiến trình chạy vòng lặp 100% CPU lúc không có request nào thì vừa tốn tiền vừa nóng máy, còn ngủ chờ sự kiện đánh thức thì gần như không tốn tài nguyên — chỉ khác là trên thiết bị chạy pin, thời gian “khởi động nguội” (<em>cold start</em>) và dòng bật sóng Wi-Fi ăn thẳng vào viên pin hữu hạn của bạn!</li>
</ul>

<h3>1. Dòng tiêu thụ từng chế độ ngủ — giải phẫu thanh ghi <code>SMCR</code>, <code>PRR</code> và khoá 4 chu kỳ <code>BODS</code> trên ATmega328P</h3>
<p>Không phải kiểu ngủ nào cũng giống nhau. Càng tắt nhiều đường xung nhịp và miền nguồn thì càng tiết kiệm điện, nhưng đổi lại số nguồn phần cứng có thể đánh thức chip sẽ ít đi và thời gian tỉnh dậy (chờ bộ dao động thạch anh ổn định trở lại) sẽ lâu hơn. Hãy hình dung các chế độ ngủ như một cầu thang đi từ trạng thái nghỉ nhẹ tới ngủ sâu gần như tắt hẳn:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mức 0 · Active (Thức)</span><span class="lz-v">CPU, xung nhịp chính (vd 16 MHz), Flash, SRAM, timer, UART/I2C/SPI, ADC và <strong>BOD</strong> (<em>Brown-Out Detector</em> — mạch giám sát điện áp, khi <code>VCC</code> tụt dưới ngưỡng an toàn thì giữ chip ở trạng thái reset để khỏi chạy sai lệnh) đều bật. Riêng chip ATmega328P ăn cỡ ~10–15 mA ở 5 V/16 MHz (cả board Arduino UNO R3 ăn khoảng ~40–50 mA do có thêm chip USB-UART, ổn áp LDO và LED nguồn).</span></div>
<div class="lz-layer"><span class="lz-k">Mức 1 · Idle (Ngủ rảnh)</span><span class="lz-v">Chỉ dừng xung lõi CPU và bộ nhớ Flash; toàn bộ ngoại vi (Timer0/1/2, UART, SPI, TWI, ADC) vẫn chạy. Mọi ngắt đều đánh thức CPU gần như tức thì. Dòng riêng chip tụt xuống cỡ vài miliamp.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 2 · ADC Noise Reduction</span><span class="lz-v">Dừng CPU và phần lớn xung I/O nhưng giữ bộ ADC chạy để nhiễu chuyển mạch số không làm sai lệch phép đo tương tự nhạy cảm (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Mức 3 · Power-save</span><span class="lz-v">Tương tự Power-down, nhưng cho phép Timer2 chạy bất đồng bộ từ thạch anh đồng hồ 32,768 kHz bên ngoài để giữ đồng hồ thời gian thực ngay trong lúc ngủ.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 4 · Power-down (Ngủ sâu)</span><span class="lz-v">Tắt hoàn toàn bộ dao động chính và mọi xung đồng bộ; SRAM và thanh ghi vẫn giữ nguyên dữ liệu. Khi tắt cả ADC lẫn BOD, riêng chip ATmega328P tụt xuống <strong>dưới <code>1 &mu;A</code></strong> (cỡ phần mười microamp ở 25 &deg;C theo datasheet; bật thêm ngắt WDT chỉ tăng thêm vài microamp).</span></div>
</div>

<h4>1.1 Đủ 6 chế độ ngủ của ATmega328P trong thanh ghi <code>SMCR</code></h4>
<p>Theo Chương 9 (<em>Power Management and Sleep Modes</em> — Quản lý năng lượng và các chế độ ngủ) trong datasheet Microchip ATmega328P (<code>Atmel-7810</code> rev. 7810D), thanh ghi 8 bit <strong><code>SMCR</code> (<em>Sleep Mode Control Register</em> — Thanh ghi điều khiển chế độ ngủ)</strong> dùng 3 bit <code>SM2:0</code> (các bit 3..1) để chọn chế độ ngủ và bit 0 (<code>SE</code> — <em>Sleep Enable</em>, cho phép ngủ) để mở khóa cho lệnh hợp ngữ <code>SLEEP</code>. Để ý hai chế độ <em>Standby</em> và <em>Extended Standby</em> giữ nguyên thạch anh ngoài đang dao động nên chip tỉnh dậy chỉ sau 6 chu kỳ xung thay vì phải chờ vài mili giây cho thạch anh ổn định:</p>
<table>
<thead><tr><th><code>SM2:0</code></th><th>Chế độ ngủ</th><th>Dao động chính</th><th>Xung vẫn chạy</th><th>Nguồn đánh thức chính</th></tr></thead>
<tbody>
<tr><td><code>000</code></td><td><strong>Idle</strong></td><td>BẬT</td><td>I/O, ADC, Timer, UART, SPI, TWI chạy; chỉ CPU + Flash dừng</td><td>Mọi ngắt trong và ngoài (Timer, UART, ADC, INTx, WDT)</td></tr>
<tr><td><code>001</code></td><td><strong>ADC Noise Reduction</strong></td><td>BẬT</td><td>ADC, Timer2 bất đồng bộ</td><td>ADC xong, ngắt ngoài INT/PCINT, khớp địa chỉ TWI, Timer2, WDT</td></tr>
<tr><td><code>010</code></td><td><strong>Power-down</strong></td><td><strong>TẮT</strong></td><td>Không (tuỳ chọn WDT 128 kHz)</td><td><code>INT0/INT1</code> (<strong>chỉ mức LOW</strong>), <code>PCINT</code>, TWI match, ngắt WDT</td></tr>
<tr><td><code>011</code></td><td><strong>Power-save</strong></td><td><strong>TẮT</strong></td><td>Timer2 bất đồng bộ (32,768 kHz)</td><td>Như Power-down + tràn/so sánh Timer2</td></tr>
<tr><td><code>110</code></td><td><strong>Standby</strong></td><td>BẬT (thức nhanh)</td><td>Chỉ giữ dao động chính</td><td>Như Power-down (tỉnh dậy sau 6 chu kỳ thay vì vài ms)</td></tr>
<tr><td><code>111</code></td><td><strong>Extended Standby</strong></td><td>BẬT (thức nhanh)</td><td>Dao động chính + Timer2 bất đồng bộ</td><td>Như Power-save (tỉnh dậy nhanh sau 6 chu kỳ)</td></tr>
</tbody>
</table>

<h4>1.2 Tắt các khối ăn điện âm thầm: <code>ADCSRA.ADEN</code>, <code>PRR</code> và khoá 4 chu kỳ <code>BODS</code></h4>
<p>Chỉ gọi mỗi lệnh <code>SLEEP</code> ở chế độ Power-down là <em>chưa đủ</em> để đạt mức dòng microamp! Ba khối phần cứng ẩn sau đây vẫn âm thầm tiêu điện trừ khi bạn tắt chúng theo đúng trình tự datasheet:</p>
<ol>
<li><strong>Tắt mạch tương tự ADC (<code>ADCSRA.ADEN = 0</code>) TRƯỚC khi set <code>PRR.PRADC = 1</code>:</strong> thanh ghi <strong><code>PRR</code> (<em>Power Reduction Register</em> — Thanh ghi giảm công suất)</strong> cắt đường xung số tới I2C/TWI (bit 7), Timer2 (bit 6), Timer0 (bit 5), Timer1 (bit 3), SPI (bit 2), USART0 (bit 1) và ADC (bit 0). Tuy nhiên datasheet ATmega328P cảnh báo rất rõ: <strong>bạn BẮT BUỘC phải xóa bit <code>ADEN</code> trong <code>ADCSRA</code> về <code>0</code> TRƯỚC khi ghi <code>PRADC = 1</code>!</strong> Nếu cắt xung số của ADC trong lúc <code>ADEN</code> vẫn bằng <code>1</code>, mạch tương tự bên trong ADC vẫn được cấp nguồn và tiếp tục hút hàng trăm microamp suốt giấc ngủ!</li>
<li><strong>Tắt mạch giám sát sụt áp BOD (<em>Brown-Out Detector</em>) khi ngủ bằng chuỗi khoá 4 chu kỳ <code>BODS/BODSE</code>:</strong> còn nhớ khoá an toàn 4 chu kỳ <code>WDCE</code> ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a> không? Lúc thức, BOD giữ chip ở trạng thái reset nếu <code>VCC</code> sụt dưới ngưỡng an toàn để tránh chạy sai lệnh, nhưng bộ so sánh này ăn cỡ ~20 &mu;A. ATmega328P dùng một trình tự tương tự trong thanh ghi <code>MCUCR</code> để tạm tắt BOD trong lúc ngủ Power-down/Power-save: trước tiên ghi đồng thời <code>BODS = 1</code> và <code>BODSE = 1</code>; trong vòng <strong>4 chu kỳ xung nhịp</strong>, ghi tiếp <code>BODS = 1</code> và <code>BODSE = 0</code>; rồi lệnh <code>SLEEP</code> phải thực thi ngay trong vòng <strong>3 chu kỳ xung nhịp</strong> kế tiếp! Phần cứng sẽ tự động bật lại BOD ngay khi chip tỉnh dậy. Trong code AVR thật, luôn dùng macro <code>sleep_bod_disable()</code> viết sẵn bằng hợp ngữ của <code>avr-libc</code> để cờ tối ưu trình biên dịch không bao giờ phá hỏng cửa sổ 3 chu kỳ.</li>
<li><strong>Không để chân GPIO chưa dùng bị thả nổi (<em>floating</em>):</strong> nhắc lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a> — một chân vào CMOS bị thả nổi có điện áp lơ lửng gần <code>VCC / 2</code> sẽ làm <em>cả</em> transistor PMOS phía trên lẫn NMOS phía dưới cùng hé mở (dòng xuyên thẳng <em>shoot-through</em>), đốt từ vài chục tới hàng trăm microamp mỗi chân! Hãy cấu hình các chân không dùng về một mức xác định (ví dụ <code>INPUT_PULLUP</code> khi để trống không nối dây, hoặc <code>OUTPUT LOW</code> khi an toàn).</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>PRR.PRADC = 1</code> khi quên xóa <code>ADCSRA.ADEN = 0</code> (và ảo tưởng board Arduino UNO ngủ còn 1 &mu;A).</strong> Hai cú sốc kinh điển với người mới học nằm ngay ở đây: (1) viết <code>PRR |= (1 &lt;&lt; PRADC)</code> khi <code>ADCSRA.ADEN</code> vẫn đang bằng <code>1</code> khiến tầng tương tự ADC vẫn ăn ~250 &mu;A xuyên suốt chế độ Power-down — tệ hơn nữa, vì xung ADC đã bị cắt nên bạn không thể xóa <code>ADEN</code> cho tới khi mở lại <code>PRADC = 0</code>! (2) Ngay cả khi bạn tối ưu từng bit thanh ghi ATmega328P xuống còn ~0,2–5 &mu;A, lúc kẹp đồng hồ đo dòng cho cả board <strong>Arduino UNO R3</strong> nguyên bản bạn vẫn thấy <strong>~30–35 mA</strong> — bởi chip giao tiếp USB-UART (ATmega16U2), ổn áp tuyến tính LDO, op-amp so sánh và đèn LED xanh báo nguồn trên board hoàn toàn <em>không hề đi ngủ</em>! Muốn đạt mức microamp thật trên AVR, kỹ sư dùng chip ATmega328P trần (hoặc mạch Pro Mini đã gỡ LED/ổn áp, hay PCB tự thiết kế) đi kèm ổn áp dòng tĩnh siêu thấp.</p></div>

<pre><code class="language-c">// Chuoi tat dien chuan AVR-GCC (ATmega328P, chay tren Wokwi/board that — logic da kiem chung o Demo 01)
#include &lt;avr/io.h&gt;
#include &lt;avr/sleep.h&gt;
#include &lt;avr/power.h&gt;
#include &lt;avr/interrupt.h&gt;

static void enter_power_down_clean(void) {
  uint8_t saved_adcsra = ADCSRA;
  ADCSRA &amp;= (uint8_t)~(1u &lt;&lt; ADEN); // Buoc 1: BAT BUOC tat khoi tuong tu ADC TRUOC khi set PRR!
  power_all_disable();              // Buoc 2: Dat cac bit PRR de cat xung ngoai vi

  set_sleep_mode(SLEEP_MODE_PWR_DOWN);
  cli();
  sleep_enable();                   // Dat SE=1 trong SMCR
  sleep_bod_disable();              // Mo khoa BODS/BODSE 4 chu ky (hieu luc 3 chu ky!)
  sei();                            // Lenh ngay sau SEI (SLEEP) duoc dam bao nguyen tu tren AVR
  sleep_cpu();                      // CPU dung tai day cho toi khi co ngat danh thuc
  sleep_disable();                  // Xoa SE=0 ngay lap tuc khi thuc day

  power_all_enable();               // Bat lai xung ngoai vi can dung sau khi thuc
  ADCSRA = saved_adcsra;            // Khoi phuc trang thai ADC
}</code></pre>
<p><strong>Demo 01 (chạy thật trên máy bạn):</strong> <code>chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr.c</code> mô phỏng chính xác các thanh ghi <code>SMCR</code>, <code>PRR</code>, <code>ADCSRA</code> và cửa sổ 4 chu kỳ / 3 chu kỳ của <code>BODS</code> với mô hình dòng tiêu thụ giả định minh hoạ theo tỷ lệ datasheet, rồi cộng thêm linh kiện phụ của board Arduino UNO R3 ở bước 8 để bạn thấy ngay độ chênh lệch khổng lồ:</p>
<div class="out">=== DEMO 01: THANH GHI SMCR, PRR VA KHOA BODS 4 CHU KY (ATmega328P) ===
Luu y: Cac muc dong (uA/mA) la MO HINH GIA DINH MINH HOA theo ty le datasheet.

-- A. Tung buoc cat dien tren RIENG CHIP ATmega328P (5V, 16 MHz) --
1) Active mac dinh (moi ngoai vi dang bat)   | SMCR=0x00 PRR=0x00 |  12870.0 uA (12.870 mA)
2) Idle (tat CPU, ngoai vi van chay)         | SMCR=0x01 PRR=0x00 |   4370.0 uA ( 4.370 mA)
3) Power-down + PRADC=1 (QUEN ADEN=0!)       | SMCR=0x05 PRR=0x01 |    270.2 uA ( 0.270 mA)  [BAY: PRADC=1 nhung quen tat ADEN!]
4) Power-down + ADEN=0 + PRR=0xEF (con BOD)  | SMCR=0x05 PRR=0xEF |     20.2 uA ( 0.020 mA)
5) Thu tat BOD tre 5 chu ky -&gt; BI TU CHOI    | SMCR=0x05 PRR=0xEF |     20.2 uA ( 0.020 mA)
6) Power-down + BODS dung trinh tu (&lt;=3 ck)  | SMCR=0x05 PRR=0xEF |      0.2 uA ( 0.000 mA)
7) Power-down + BODS + WDT Interrupt Only    | SMCR=0x05 PRR=0xEF |      5.2 uA ( 0.005 mA)

-- B. So sanh voi ca board Arduino UNO R3 (co LDO + ATmega16U2 + LED nguon) --
8) Arduino UNO R3 trong Power-down toi uu!   | SMCR=0x05 PRR=0xEF |  32005.2 uA (32.005 mA)

Che do dang chon trong SMCR=0x05: Power-down (010)
Ket luan: Rieng chip giam tu ~12.87 mA xuong ~0.005 mA (~2475x), nhung
          ca board UNO R3 van ngon ~32.005 mA vi linh kien phu ngoai chip!</div>
<p>Đọc kỹ từ dòng 3 tới dòng 8: chỉ cần quên <code>ADEN = 0</code> (dòng 3) đã đốt oan <code>250 &mu;A</code> — cao gấp hơn 1.000 lần mức nền <code>0,2 &mu;A</code> của riêng chip! Trễ đúng 1 chu kỳ khỏi cửa sổ 4 chu kỳ <code>BODS</code> (dòng 5) khiến mạch BOD <code>20 &mu;A</code> âm thầm không tắt. Còn dòng 8 là bài học phần cứng đắt giá nhất cho người mới: giảm dòng riêng chip từ <code>12,87 mA</code> xuống <code>0,005 mA</code> (gấp ~2.475 lần!) hầu như không giúp board UNO R3 kéo dài pin nếu linh kiện phụ quanh board vẫn ngốn <code>~32 mA</code>.</p>

<h3>2. Thức dậy bằng ngắt và timer — và bẫy “ngủ quên vĩnh viễn” (<em>Sleep Race Condition</em>)</h3>
<p>Cho chip đi ngủ thì rất dễ; đảm bảo chip <em>luôn</em> thức dậy đúng lúc và không bao giờ bỏ lỡ một sự kiện nào mới là chỗ phân biệt mã thực chiến với mã đồ chơi. Ở chế độ Power-down, các timer chính (<code>Timer0</code> / <code>millis()</code>, <code>Timer1</code>) đều đóng băng hoàn toàn, nên bạn dựa vào hai cơ chế đánh thức chủ lực:</p>
<ol>
<li><strong>Ngắt ngoài (<em>External Interrupt</em> <code>INT0/INT1</code>) hoặc Ngắt đổi trạng thái chân (<em>Pin Change Interrupt</em> <code>PCINT</code>):</strong> lý tưởng cho nút bấm, công tắc từ gắn cửa, cảm biến chuyển động PIR (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">bài 9.2</a>) hay chân báo thức của IC đồng hồ RTC ngoài. <strong>Quy tắc phần cứng cực quan trọng trong datasheet ATmega328P (Table 9-1):</strong> vì xung I/O đã dừng trong Power-down, mạch phát hiện cạnh (<code>RISING</code>/<code>FALLING</code>) trên <code>INT0</code>/<code>INT1</code> bị tắt — <strong>chỉ ngắt theo mức <code>LOW</code> trên <code>INT0</code>/<code>INT1</code></strong> (hoặc ngắt bất đồng bộ <strong><code>PCINT</code></strong>) mới được đảm bảo đánh thức chip khỏi Power-down! Khi dùng mức <code>LOW</code> trên <code>INT0</code>, nhớ gọi <code>detachInterrupt()</code> ngay bên trong hàm ISR đánh thức để nếu người dùng đang giữ tay trên nút bấm, ngắt mức <code>LOW</code> không bắn lặp liên tục làm kẹt CPU; sau khi thức dậy xử lý xong và người dùng thả tay, trước lần ngủ kế tiếp mới gắn lại ngắt.</li>
<li><strong>Watchdog Timer ở chế độ Chỉ Ngắt (<em>Interrupt Only</em>: <code>WDE = 0, WDIE = 1</code>):</strong> nối trực tiếp bảng 4 chế độ <code>WDTCSR</code> ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>! Vì bộ dao động WDT 128 kHz chạy độc lập với thạch anh chính đã tắt, cấu hình <code>WDIE = 1, WDE = 0</code> biến Watchdog thành chiếc đồng hồ báo thức siêu tiết kiệm (tối đa ~8 giây mỗi nhịp) đánh thức chip mà <em>không</em> gây reset! Muốn ngủ 5 phút (300 giây)? Chỉ cần lặp giấc ngủ 8 giây khoảng 37–38 lần — mỗi nhịp trung gian CPU thức dậy vài micro giây để cộng biến đếm rồi quay lại ngủ sâu ngay lập tức.</li>
</ol>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Xả đệm</span><span class="lz-t">Hoàn tất truyền UART / sóng</span><span class="lz-d">Gọi <code>Serial.flush()</code> và chờ truyền xong SPI/I2C để việc cắt xung giữa chừng không làm cắt cụt log hay treo bus.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Khóa ngoại vi</span><span class="lz-t">Tắt ADC &amp; chọn chế độ ngủ</span><span class="lz-d">Xóa <code>ADCSRA.ADEN = 0</code> trước <code>PRR</code>, bật nguồn đánh thức (<code>INT0 LOW</code> và/hoặc <code>WDT WDIE</code>) và chọn <code>SLEEP_MODE_PWR_DOWN</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Vùng găng</span><span class="lz-t"><code>cli()</code> &amp; kiểm tra cờ thức</span><span class="lz-d">Tắt ngắt toàn cục trước rồi mới đọc cờ <code>volatile</code> trong vùng găng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>) để không có sự kiện nào lọt khe.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Nguyên tử</span><span class="lz-t"><code>BODS</code> + <code>sei(); sleep_cpu();</code></span><span class="lz-d">Phần cứng AVR đảm bảo lệnh ngay sau <code>SEI</code> luôn chạy trước mọi ngắt đang chờ — biến cặp <code>SEI + SLEEP</code> thành thao tác nguyên tử!</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Tỉnh dậy</span><span class="lz-t">Chạy ISR &amp; quay lại mã chính</span><span class="lz-d">Ngắt ngoài hoặc WDT nổ ra, khởi động lại dao động, chạy hàm ISR siêu ngắn (đặt cờ <code>volatile</code>) rồi quay tiếp ngay dòng sau <code>sleep_cpu()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6 · Khôi phục</span><span class="lz-t"><code>sleep_disable()</code> &amp; xử lý việc</span><span class="lz-d">Xóa <code>SMCR.SE = 0</code> ngay lập tức, bật lại ngoại vi cần dùng, xử lý sự kiện gọn gàng trong <code>loop()</code> rồi chuẩn bị chu kỳ ngủ mới.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lỗi “Ngủ quên vĩnh viễn” do tranh chấp ngắt (<em>Sleep Race Condition</em>).</strong> Hãy nhìn đoạn mã trông cực kỳ vô hại này: <code>if (!g_btn_pressed) { sleep_cpu(); }</code>. Giả sử lúc câu lệnh <code>if</code> chạy thì <code>g_btn_pressed</code> vẫn bằng <code>0</code>, nhưng đúng vào khe hở 1 micro giây <em>giữa</em> lệnh <code>if</code> và lệnh <code>sleep_cpu()</code>, người dùng bấm nút! Vì ngắt đang bật, ISR nhảy vào chạy ngay, đặt <code>g_btn_pressed = 1</code>, xóa cờ ngắt phần cứng, rồi trả về <em>đúng dòng lệnh tiếp theo</em> — chính là <code>sleep_cpu()</code>! Thế là CPU lăn ra ngủ thẳng cẳng dù nút vừa mới được bấm, bỏ lỡ hoàn toàn sự kiện cho tới khi có cú bấm khác (hoặc ngủ mãi mãi!). <strong>Cách sửa chắc chắn 100%:</strong> gọi <code>cli()</code> <em>trước</em> khi kiểm tra <code>if (!g_btn_pressed)</code>. Nếu nút bấm đến đúng lúc đang kiểm tra, phần cứng giữ nguyên cờ ngắt đang chờ mà chưa nhảy vào ISR; ngay khi mã chạy cặp lệnh nguyên tử <code>sei(); sleep_cpu();</code>, phần cứng AVR vào ngủ rồi <em>bật dậy ngay tức thì</em> để xử lý ngắt đang chờ đó:</p>
<pre><code class="language-c">// SAI: ngat co the no giua if() va sleep_cpu() -&gt; ngu quen vinh vien!
if (!g_btn_pressed) { sleep_cpu(); }

// DUNG: cli() -&gt; kiem co -&gt; sleep_enable() -&gt; sleep_bod_disable() -&gt; sei() -&gt; sleep_cpu()
cli();
if (!g_btn_pressed) {
  sleep_enable(); sleep_bod_disable();
  sei(); sleep_cpu(); sleep_disable();
} else { sei(); }</code></pre>
</div>

<p><strong>Nhắc lại cú pháp C (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">bài 7.3</a>):</strong> vì sao phải khai báo <code>volatile bool g_btn_pressed = false;</code>? Vì biến này bị thay đổi bên trong ISR nằm ngoài luồng chạy chính — nếu thiếu từ khóa <code>volatile</code>, trình biên dịch có thể giữ bản sao cũ trong thanh ghi CPU và bỏ qua việc đọc lại SRAM khi kiểm tra trong vùng găng!</p>
<p><strong>Demo 03 (chạy thật trên máy bạn):</strong> <code>chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep.c</code> tái hiện đúng khe hở 1 micro giây đó để so sánh trực tiếp cách viết sai không khóa ngắt (<code>A</code>) với mẫu nguyên tử chuẩn AVR <code>cli() &rarr; kiểm cờ &rarr; sei(); sleep_cpu();</code> (<code>B1</code> và <code>B2</code>):</p>
<div class="out">=== DEMO 03: SLEEP RACE CONDITION VA CAP LENH NGUYEN TU SEI + SLEEP ===

[A - SAI: Kiem tra co khi ngat dang BAT (khong dung cli/sei)]
  1) CPU kiem tra: if (!btn_flag) -&gt; thay btn_flag == 0, quyet dinh di ngu.
  [SU KIEN] Nut bam xay ra GIUA lenh if(!btn_flag) va lenh sleep_cpu()!
  [ISR]     Da chay ngay lap tuc -&gt; dat btn_flag = 1 (xoa co ngat phan cung).
  2) ISR tra ve dung dong ke tiep -&gt; CPU van thuc thi sleep_cpu()!
  =&gt; KET QUA: cpu_sleeping=1, btn_flag=1 -&gt; NGU QUEN VINH VIEN (bo lo nut bam cho toi khi co nut bam khac)!

[B2 - DUNG (cli -&gt; kiem co -&gt; sei+sleep): Nut bam den GIUA lenh if va sei+sleep]
  1) Goi cli() -&gt; tat ngat toan cuc (irq_global_enabled = 0).
  2) Kiem tra if (!btn_flag) trong vung gang (btn_flag=0).
  [SU KIEN] Nut bam xay ra GIUA lenh if va cap lenh sei()+sleep_cpu()!
  [PHAN CUNG] Ngat dang TAT (cli) -&gt; giu co irq_pending = 1 cho xu ly!
  3) Goi sleep_enable(); sei(); sleep_cpu(); (cap lenh nguyen tu).
  [SEI+SLEEP] Co irq_pending=1 -&gt; CPU thuc day TUC THI va chay ISR (btn_flag=1)!
  =&gt; KET QUA: cpu_sleeping=0, btn_flag=1 -&gt; KHONG BAO GIO BO LO SU KIEN!

[B1 - DUNG (cli -&gt; kiem co -&gt; sei+sleep): Nut bam den SAU cli(), TRUOC lenh if]
  1) Goi cli() -&gt; tat ngat toan cuc (irq_global_enabled = 0).
  [SU KIEN] Nut bam xay ra sau cli() va truoc khi kiem tra if!
  [PHAN CUNG] Ngat dang TAT (cli) -&gt; giu co irq_pending = 1 cho xu ly!
  2) Kiem tra if (!btn_flag) trong vung gang (btn_flag=0).
  3) Goi sleep_enable(); sei(); sleep_cpu(); (cap lenh nguyen tu).
  [SEI+SLEEP] Co irq_pending=1 -&gt; CPU thuc day TUC THI va chay ISR (btn_flag=1)!
  =&gt; KET QUA: cpu_sleeping=0, btn_flag=1 -&gt; KHONG BAO GIO BO LO SU KIEN!</div>

<h3>3. Toán tính tuổi thọ pin chuẩn công nghiệp — Chu kỳ nhiệm vụ, dòng tĩnh LDO và tự xả pin</h3>
<p>Ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-nang-cao">IOT102 A.1</a> bạn đã biết công thức dòng trung bình cơ bản. Giờ hãy nâng cấp nó lên <strong>phương trình ngân sách năng lượng thực chiến (<em>Power Budget</em>)</strong> mà kỹ sư phần cứng dùng ngoài công ty (nối tiếp <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a> về dung lượng pin, nội trở và ổn áp LDO):</p>
<pre><code class="language-text">I_avg = (I_active * t_active + (I_sleep + I_q + I_leak_board) * t_sleep) / T_cycle + I_self_discharge
Battery_life_hours = (C_nominal_mAh * Usable_factor) / I_avg</code></pre>
<p>Mỗi số hạng bổ sung trong công thức đều trả lời cho một lý do khiến sản phẩm thực tế hết pin nhanh hơn nhiều so với tính nhẩm trên giấy:</p>
<ul>
<li><strong>Hệ số dung lượng hiệu dụng (<code>Usable_factor</code> — ví dụ minh hoạ ~0,80–0,85):</strong> bạn hiếm khi rút hết 100% con số mAh in trên vỏ pin vì điện áp bị sụt dưới các xung dòng lớn của sóng không dây (nội trở pin, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a>) và chạm ngưỡng cắt của ổn áp trước khi hóa chất trong pin cạn kiệt hoàn toàn.</li>
<li><strong>Dòng tĩnh của ổn áp (<code>I_q</code> — <em>Quiescent current</em>):</strong> là dòng điện mà bản thân IC ổn áp tự tiêu thụ để duy trì hoạt động ngay cả khi không cấp tải. Một IC ổn áp <code>AMS1117</code> rẻ tiền trên các board phát triển thông thường ăn dòng tĩnh cỡ vài miliamp, xóa sổ hoàn toàn công sức đưa chip xuống ngủ <code>10 &mu;A</code> — trong khi các IC LDO hay bộ hạ áp buck chuyên cho IoT có <code>I_q</code> chỉ vài microamp!</li>
<li><strong>Dòng tự xả của pin (<code>I_self_discharge</code> — <em>Battery self-discharge</em>):</strong> dù bạn tháo pin bỏ trong ngăn kéo không nối với mạch nào, pin sạc vẫn tự hao hụt điện tích theo thời gian do rò hóa học nội bộ (ví dụ minh hoạ mức <code>2%/tháng</code> trên viên pin hiệu dụng 1700 mAh tương đương một dòng rò vô hình liên tục cỡ <code>~46,6 &mu;A</code>!). Khi dòng trung bình của mạch tụt xuống dưới <code>20 &mu;A</code>, chính hóa học của viên pin lại trở thành nút thắt lớn nhất — đó là lý do cảm biến công nghiệp chạy 5–10 năm phải dùng pin lithium sơ cấp tự xả siêu thấp (như Li-SOCl<sub>2</sub>) thay vì pin sạc NiMH/Li-ion thông thường.</li>
</ul>

<p><strong>Demo 02 (chạy thật trên máy bạn):</strong> <code>chay/emb-7-5-tiet-kiem-dien/02-chu-ky-nhiem-vu-va-tuoi-tho-pin.mjs</code> so sánh 6 kịch bản thiết kế cụ thể trên cùng một viên pin giả định <code>2000 mAh</code> (hiệu dụng 85% = <code>1700 mAh</code>, tự xả <code>2%/tháng</code> &approx; <code>46,6 &mu;A</code>) và bóc tách rõ tỷ lệ phần trăm điện năng đổ vào lúc thức (<code>Thuc %</code>), lúc ngủ + ổn áp (<code>Ngu+Iq%</code>) và tự xả (<code>TuXa%</code>):</p>
<div class="out">=== DEMO 02: TINH DONG TRUNG BINH &amp; TUOI THO PIN (MO HINH THUC TE) ===
Gia dinh pin: 2000 mAh danh dinh, hieu dung 1700 mAh (85%), tu xa 2%/thang (~46.6 uA)

Kich ban                                     | I_tb (mA) | Thuc % | Ngu+Iq% | TuXa% | Tuoi tho
--------------------------------------------------------------------------------------------------
1) UNO R3 thuc suot (khong ngu)              |   45.0466 |   99.9 |     0.0 |   0.1 | 1.6 ngay
2) UNO R3 Power-down (con LED+LDO+16U2)      |   32.0899 |    0.5 |    99.4 |   0.1 | 2.2 ngay
3) ATmega328P tran + LDO Iq=2uA (WDT 60s)    |    0.0638 |   15.7 |    11.3 |  73.0 | 1111 ngay (~36.5 thang)
4) ESP32 DevKit + Wi-Fi 6s moi 5 phut        |   13.0466 |   24.5 |    75.1 |   0.4 | 5.4 ngay
5) ESP32 mach toi uu + Wi-Fi 4s moi 15 phut  |    0.7756 |   91.7 |     2.3 |   6.0 | 91 ngay (~3.0 thang)
6) ESP32 gom mau (Static IP, 1.5s moi 60p)   |    0.1312 |   50.8 |    13.7 |  35.5 | 540 ngay (~17.8 thang)

Nhan xet ky thuat:
- Kich ban 2 va 4: du chip da Deep Sleep, phan cung phu ngoai board (LDO/LED/USB-UART) an &gt;75%-99% dien!
- Kich ban 3: khi dong he thong xuong ~17 uA, chinh TU XA PIN (~46.6 uA) tro thanh nut that lon nhat (~73%)!
- Kich ban 5 vs 6: rut thoi gian thuc Wi-Fi (4s -&gt; 1.5s) va gom mau (15p -&gt; 60p) keo tuoi tho tang hon 5 lan!</div>
<p>Hãy đọc ba cột phần trăm như một tấm phim chụp X-quang! Ở kịch bản 5 (mạch ESP32 đã tối ưu phần cứng, thức 4 giây mỗi 15 phút), <strong>91,7% toàn bộ năng lượng pin nằm ở lúc bật Wi-Fi</strong> và chỉ 2,3% nằm ở lúc ngủ! Nếu bạn mất cả tuần để ép dòng ngủ từ <code>15 &mu;A</code> xuống <code>5 &mu;A</code> thì tuổi thọ pin gần như không nhúc nhích — nhưng khi rút thời gian thức Wi-Fi từ <code>4 giây</code> xuống <code>1,5 giây</code> và gom 4 mẫu gửi mỗi giờ (kịch bản 6), tuổi thọ pin nhảy vọt từ <strong>3,0 tháng lên 17,8 tháng</strong> (gần gấp 6 lần!). Quy tắc vàng: luôn tối ưu cột nào chiếm phần trăm lớn nhất trước.</p>

<h4>3.1 Săn “dòng rò ma cà rồng” (<em>Vampire Draw</em>) ẩn trên bo mạch</h4>
<p>Ngay cả khi datasheet hứa hẹn dòng ngủ <code>10 &mu;A</code>, vài chi tiết nối dây bất cẩn quanh bo mạch đủ biến sản phẩm thành cái máy hút pin thầm lặng. Luôn kiểm tra 4 “con ma cà rồng” kinh điển này trước khi chốt mạch chạy pin (con số định lượng ở Demo 04 phía dưới):</p>
<ul>
<li><strong>Cầu chia áp đo pin nối trực tiếp:</strong> mắc cặp điện trở <code>10 k&Omega; + 10 k&Omega;</code> thẳng qua hai cực viên pin Li-ion 3,7 V (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>) gây rò liên tục <code>3,7 V / 20 k&Omega; = 185 &mu;A</code> suốt 24/7 — lớn gấp hơn 12 lần dòng ngủ sâu của ESP32! Cách sửa: dùng một MOSFET nhỏ (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>) chỉ đóng cầu chia áp trong đúng 1 ms lúc đọc ADC rồi ngắt, hoặc nâng điện trở lên cỡ megaohm kèm tụ lọc 100 nF.</li>
<li><strong>Điện trở kéo lên (<em>pull-up</em>) đấu với công tắc thường đóng:</strong> một công tắc từ gắn cửa ở trạng thái ĐÓNG 99% thời gian trong ngày nối vào pull-up nội <code>~45 k&Omega;</code> của ESP32 (theo datasheet; với AVR là khoảng 20–50 k&Omega;) sẽ rò liên tục <code>3,3 V / 45 k&Omega; &approx; 73 &mu;A</code> xuống <code>GND</code> — gấp gần 5 lần dòng ngủ sâu của ESP32! Cách sửa: dùng điện trở kéo ngoài giá trị lớn (vd <code>1 M&Omega;</code>) hoặc đổi logic thường hở/tắt pull-up khi cửa đóng.</li>
<li><strong>Đèn LED báo nguồn &amp; ổn áp LDO rẻ tiền:</strong> chỉ một bóng LED nguồn ăn <code>~1,3 mA</code> đã ngốn gấp <code>~87 lần</code> dòng ngủ sâu của ESP32, còn một IC ổn áp <code>AMS1117</code> (dòng tĩnh giả định ~5 mA) ngốn gấp hơn <code>330 lần</code>!</li>
<li><strong>Cấp nguồn ngược qua diode bảo vệ chân GPIO (<em>Back-powering</em>):</strong> chuyện gì xảy ra nếu bạn dùng MOSFET cắt chân <code>VCC</code> của cảm biến I2C khi đi ngủ nhưng vẫn để dây SDA/SCL giữ mức <code>HIGH</code> 3,3 V? Dòng điện sẽ chảy <em>ngược</em> từ chân GPIO đi qua diode bảo vệ tĩnh điện bên trong cảm biến đang mất nguồn, vừa cấp điện lơ lửng cho cảm biến vừa rút cạn pin! Luôn chuyển các chân nối tới cảm biến sắp tắt nguồn về <code>INPUT</code> (không pull-up) hoặc <code>OUTPUT LOW</code> trước khi cắt nguồn cảm biến.</li>
</ul>

<h3>4. Deep Sleep trên ESP32 — miền nguồn RTC, <code>RTC_DATA_ATTR</code> và cắt năng lượng Wi-Fi</h3>
<p>Khác với ATmega328P 8 bit, <strong>ESP32</strong> là chip SoC không dây 32 bit hai lõi (xung tới 240 MHz, 520 KB SRAM, tích hợp Wi-Fi + BLE — học kỹ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chương 11</a>). Khối thu phát Wi-Fi của nó có thể hút trên trăm miliamp (với các đỉnh phát sóng ngắn tới vài trăm miliamp), nên kiến trúc ngủ nhiều tầng của ESP32 là kỹ năng sống còn cho mọi cảm biến Wi-Fi chạy pin. Theo ESP32 Datasheet và tài liệu ESP-IDF <em>Sleep Modes</em> của Espressif, ESP32 có 5 chế độ năng lượng:</p>
<table>
<thead><tr><th>Chế độ ESP32</th><th>CPU &amp; RAM chính (DRAM)</th><th>Sóng Wi-Fi / BT</th><th>Hành vi khi thức dậy</th><th>Vai trò kỹ thuật điển hình</th></tr></thead>
<tbody>
<tr><td><strong>Active</strong></td><td>BẬT</td><td>BẬT</td><td>Đang chạy sẵn</td><td>Nối Wi-Fi, bắt tay TLS/MQTT, tính toán nặng</td></tr>
<tr><td><strong>Modem-sleep</strong></td><td>BẬT</td><td>Tắt xen kẽ theo chu kỳ</td><td>CPU không dừng</td><td>Giữ kết nối Wi-Fi với router trong khi tiết kiệm sóng giữa các gói beacon</td></tr>
<tr><td><strong>Light-sleep (Ngủ nhẹ)</strong></td><td>Dừng xung CPU, <strong>giữ nguyên RAM</strong></td><td>TẮT</td><td>Chạy tiếp ngay dòng lệnh kế sau</td><td>Phản hồi nhanh (dưới vài ms) và giữ nguyên phiên TCP/biến trong RAM</td></tr>
<tr><td><strong>Deep-sleep (Ngủ sâu)</strong></td><td><strong>Cắt nguồn</strong> (chỉ giữ miền RTC)</td><td>TẮT</td><td><strong>Khởi động lại từ đầu vào <code>setup()</code></strong>; biến <code>RTC_DATA_ATTR</code> sống sót</td><td>Nút cảm biến thức định kỳ sau vài phút/giờ (khoảng 10 &mu;A riêng chip với RTC timer + RTC memory theo datasheet)</td></tr>
<tr><td><strong>Hibernation (Ngủ đông)</strong></td><td><strong>Cắt nguồn</strong> (tắt cả RTC RAM &amp; dao động 8 MHz)</td><td>TẮT</td><td>Khởi động lại từ đầu; chỉ giữ RTC timer / chân RTC</td><td>Dòng riêng chip thấp nhất (vài &mu;A, vd ~5 &mu;A theo datasheet); không giữ dữ liệu RTC RAM</td></tr>
</tbody>
</table>

<h4>4.1 Bên trong Deep Sleep ESP32: bộ nhớ RTC Slow Memory &amp; thuộc tính <code>RTC_DATA_ATTR</code></h4>
<p>Ngay khi bạn gọi <code>esp_deep_sleep_start()</code>, ESP32 cắt nguồn khỏi cả hai lõi CPU lẫn toàn bộ 520 KB SRAM chính! Mọi biến toàn cục bình thường (<code>int count = 0;</code>) đều bị xóa sạch khi chip tỉnh dậy và chạy lại <code>setup()</code> từ dòng 1. Để ghi nhớ trạng thái qua nhiều giấc ngủ sâu mà không làm chai bộ nhớ Flash, ESP32 chừa sẵn <strong>8 KB bộ nhớ <em>RTC Slow Memory</em></strong> nằm ngay trong miền nguồn RTC luôn được nuôi điện.</p>
<p><strong>Giải thích cú pháp C/C++ — <code>RTC_DATA_ATTR</code> là gì?</strong> Trong ESP-IDF và Arduino-ESP32, <code>RTC_DATA_ATTR</code> là một macro mở rộng thành thuộc tính linker của GCC (tương tự <code>__attribute__((section(".rtc.data")))</code>, giống hệt <code>.noinit</code> bạn đã gặp ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>). Đặt <code>RTC_DATA_ATTR</code> trước một biến toàn cục sẽ bảo trình liên kết cất biến đó vào RTC Slow Memory thay vì DRAM chính. Giá trị biến sẽ <strong>sống sót nguyên vẹn qua mọi chu kỳ Deep Sleep</strong> (và chỉ về giá trị khởi tạo ban đầu khi bạn rút hẳn pin cấp nguồn lạnh):</p>
<pre><code class="language-cpp">// Cac API cot loi cua ESP32 Deep Sleep (chay tren Wokwi ESP32 — xem muc 🔌 ben duoi)
#include "esp_sleep.h"
#include "driver/rtc_io.h"

RTC_DATA_ATTR uint32_t g_boot_count = 0; // Nam trong 8 KB RTC Slow Memory (song sot qua Deep Sleep!)

void go_to_deep_sleep(uint64_t seconds) {
  // 1) Hen gio thuc sau N giay bang phep nhan 64-bit khong dau micro-giay (KHONG bao gio quen ULL!)
  esp_sleep_enable_timer_wakeup(seconds * 1000000ULL);

  // 2) Dong thoi thuc day ngay neu chan RTC GPIO 33 bi nut bam/cam bien keo xuong LOW
  rtc_gpio_pullup_en(GPIO_NUM_33);
  rtc_gpio_pulldown_dis(GPIO_NUM_33);
  esp_sleep_enable_ext0_wakeup(GPIO_NUM_33, 0); // 0 = thuc khi LOW, 1 = thuc khi HIGH

  Serial.flush();         // Day het byte UART truoc khi cat nguon!
  esp_deep_sleep_start(); // Khong bao gio tra ve — khi thuc day chip chay lai setup()!
}</code></pre>
<p><strong>Tóm gọn các nguồn đánh thức chính trên ESP32:</strong></p>
<ul>
<li><strong>RTC Timer (<code>esp_sleep_enable_timer_wakeup(us)</code>):</strong> đánh thức định kỳ theo đơn vị micro giây (<code>uint64_t</code>).</li>
<li><strong><code>ext0</code> (<code>esp_sleep_enable_ext0_wakeup(gpio, level)</code>):</strong> đánh thức khi <em>một</em> chân RTC GPIO đạt mức <code>LOW</code> (0) hoặc <code>HIGH</code> (1).</li>
<li><strong><code>ext1</code> (<code>esp_sleep_enable_ext1_wakeup(bitmask, mode)</code>):</strong> đánh thức từ <em>nhiều</em> chân RTC GPIO cùng lúc bằng mặt nạ bit (vd <code>ESP_EXT1_WAKEUP_ANY_HIGH</code> hoặc <code>ESP_EXT1_WAKEUP_ALL_LOW</code>), thậm chí tiêu thụ ít điện ngoại vi RTC hơn <code>ext0</code> khi cấu hình gọn.</li>
<li><strong>Giữ trạng thái chân khi ngủ (<code>gpio_hold_en()</code> + <code>gpio_deep_sleep_hold_en()</code> / <code>rtc_gpio_hold_en()</code>):</strong> mặc định khi cắt nguồn miền số, chân GPIO số sẽ mất trạng thái xuất. Trên ESP32, để giữ mức <strong>chân GPIO số</strong> xuyên suốt Deep Sleep, phải gọi <code>gpio_hold_en(pin)</code> rồi <code>gpio_deep_sleep_hold_en()</code> trước <code>esp_deep_sleep_start()</code> (với <strong>chân RTC GPIO</strong> thì dùng <code>rtc_gpio_hold_en(pin)</code>). Sau khi thức dậy, nhớ gọi <code>gpio_hold_dis(pin)</code> và <code>gpio_deep_sleep_hold_dis()</code> (hoặc <code>rtc_gpio_hold_dis(pin)</code>) nếu muốn đổi mức chân đó — và vẫn cần điện trở kéo xuống/kéo lên ngoài cho các tải quan trọng.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tràn số nguyên 32 bit <code>int</code> ở hàm hẹn giờ micro giây của ESP32 (và chọn nhầm chân không phải RTC GPIO).</strong> Hai lỗi này đánh gục gần như mọi người mới đụng ESP32: (1) Viết <code>esp_sleep_enable_timer_wakeup(3600 * 1000000);</code> (muốn ngủ 1 giờ) sẽ nhân hai hằng số <code>int</code> 32 bit có dấu trên ESP32! Vì <code>3.600.000.000</code> vượt quá <code>INT32_MAX</code> (<code>2.147.483.647</code>), kết quả tràn thành số âm <code>-694.967.296</code>, rồi khi ép mở rộng dấu sang <code>uint64_t</code> biến thành con số khổng lồ <code>18.446.744.073.014.584.320 &mu;s</code> (hơn 584.000 năm!). <strong>Luôn viết hậu tố <code>3600ULL * 1000000ULL</code></strong> (số nguyên không dấu 64 bit). (2) Chỉ các chân <strong>RTC GPIO</strong> (trên ESP32 bản chuẩn: GPIO 0, 2, 4, 12–15, 25–27, 32–39; xem datasheet từng dòng và tránh chân strapping 0/2/12/15 nếu ảnh hưởng lúc boot, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">bài 11.1</a>) mới đánh thức được qua <code>ext0</code>/<code>ext1</code>, và luôn gọi <code>Serial.flush()</code> trước <code>esp_deep_sleep_start()</code> kẻo dòng log cuối bị cắt cụt giữa chừng.</p></div>

<h4>4.2 Cắt mạnh năng lượng Wi-Fi: Gom mẫu (<em>Batching</em>) trong <code>RTC_DATA_ATTR</code> + IP tĩnh</h4>
<p>Nhớ lại Demo 02: trên nút cảm biến Wi-Fi, <strong>bật sóng Wi-Fi rồi hoàn tất DHCP + DNS + bắt tay TCP/MQTT tốn khoảng ~3–6 giây ở mức ~160 mA</strong>, làm lu mờ hoàn toàn 0,25 giây đọc cảm biến! Hai chiêu thực chiến giúp nhân tuổi thọ pin lên nhiều lần ngay lập tức:</p>
<ol>
<li><strong>Gom mẫu (<em>Batching</em>) trong <code>RTC_DATA_ATTR</code>:</strong> mỗi 15 phút thức dậy <em>không bật Wi-Fi</em>, chỉ đọc cảm biến trong ~250 ms ở dòng CPU thấp, cất mẫu vào mảng <code>RTC_DATA_ATTR</code> rồi đi ngủ sâu lại ngay. Chỉ tới lần thức thứ 4 (mỗi giờ một lần) mới bật Wi-Fi và đẩy cả 4 mẫu lên server trong duy nhất một đợt truyền!</li>
<li><strong>IP tĩnh (<em>Static IP</em>) + lưu sẵn kênh/BSSID router (xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-2-wifi-http">bài 11.2</a>):</strong> bỏ qua bước quét toàn bộ kênh Wi-Fi và thương lượng DHCP giúp giảm thời gian nối mạng từ ~4–6 giây xuống chỉ còn ~1–1,5 giây. (Còn với bài toán truyền xa nhiều km mà Wi-Fi vẫn quá tốn pin, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">bài 13.4</a> so sánh MQTT, CoAP và LoRaWAN.)</li>
</ol>
<p><strong>Demo 05 (chạy thật trên máy bạn):</strong> <code>chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit.c</code> tái hiện tận mắt lỗi tràn số 32 bit micro giây và so sánh gửi Wi-Fi từng mẫu lẻ với chiến lược gom 4 mẫu trong <code>RTC_DATA_ATTR</code>:</p>
<div class="out">=== DEMO 05: ESP32 DEEP SLEEP — BAY TRAN 32-BIT &amp; GOM MAU RTC_DATA_ATTR ===

-- 1) Bay kinh dien: quen hau to ULL khi tinh micro-giay (sleep 3600 giay = 1 gio) --
  SAI  (int32_t 3600 * 1000000) -&gt; int32_t = -694967296 -&gt; ep uint64_t = 18446744073014584320 us (SAI HANG TRAM NGHIN NAM!)
  DUNG (3600ULL * 1000000ULL)   -&gt; uint64_t = 3600000000 us (dung 3600.0 giay = 1 gio)

-- 2) Mo phong 4 chu ky 15 phut (tong 1 gio) voi RTC_DATA_ATTR Batching --
  Boot #1 | temp=28.1 C | RTC_DATA_ATTR batch=1/4 | KHONG WI-FI (cat RTC)  | Q= 22.25 mAs
  Boot #2 | temp=28.4 C | RTC_DATA_ATTR batch=2/4 | KHONG WI-FI (cat RTC)  | Q= 22.25 mAs
  Boot #3 | temp=28.6 C | RTC_DATA_ATTR batch=3/4 | KHONG WI-FI (cat RTC)  | Q= 22.25 mAs
  Boot #4 | temp=28.3 C | RTC_DATA_ATTR batch=4/4 | BAT WI-FI GUI CA 4 MAU | Q=582.25 mAs

So sanh trong 1 gio (4 lan do, pin hieu dung 1700 mAh, bo qua tu xa de so rieng che do):
  Gui Wi-Fi moi lan (4 lan/gio) : 2329.00 mAs -&gt; I_tb = 0.6469 mA -&gt; ~109 ngay
  Gom 4 mau RTC_DATA_ATTR       :  649.00 mAs -&gt; I_tb = 0.1803 mA -&gt; ~393 ngay (tang 3.59x!)</div>
<p>So sánh 3 lần thức đầu với lần thứ 4: đọc cảm biến rồi ngủ 15 phút chỉ tốn <code>22,25 mAs</code>, còn bật Wi-Fi tốn tới <code>582,25 mAs</code> (gấp hơn 26 lần!). Gom 4 lần đo vào một lần phát Wi-Fi cắt điện lượng mỗi giờ từ <code>2.329 mAs</code> xuống <code>649 mAs</code> — tăng tuổi thọ chế độ lên <strong>3,59 lần</strong> mà không cần sửa dù chỉ một con điện trở trên mạch.</p>

<h3>5. Góc kẻ xấu, an toàn điện/pin và bản đồ tiết kiệm điện đa chip</h3>

<h4>5.1 Góc kẻ xấu &amp; sự cố thực tế: Tấn công rút cạn pin (<em>Sleep Deprivation Attack</em>) và bão thử lại Wi-Fi</h4>
<p>Trong bảo mật IoT, kẻ xấu không nhất thiết phải bẻ khóa mật mã mới vô hiệu hóa được thiết bị của bạn. Với kiểu <strong>tấn công rút cạn pin (<em>Sleep Deprivation / Vampire Attack</em>)</strong>, kẻ tấn công chỉ cần liên tục gửi khung đánh thức giả, kích thích cảm biến đánh thức lộ thiên, hoặc phá sóng (jamming) điểm phát Wi-Fi khiến cảm biến chạy pin cứ thức dậy thử nối mạng liên tục ở công suất phát cao. Thậm chí chẳng cần hacker: chỉ một sự cố mất điện làm tắt router Wi-Fi trong nhà suốt một ngày cũng tạo ra đúng một <strong>cơn bão thử lại Wi-Fi (<em>Retry Storm</em>)</strong> nếu firmware viết ngây thơ!</p>
<p><strong>Cách phòng thủ chuẩn công nghiệp:</strong></p>
<ul>
<li><strong>Giới hạn thời gian chờ cứng (<em>Hard Timeout</em>):</strong> cắt ngay nỗ lực nối Wi-Fi/MQTT sau một trần ngắn cố định (vd 5 giây), tuyệt đối không chờ vô hạn trong vòng lặp <code>while (WiFi.status() != WL_CONNECTED)</code>.</li>
<li><strong>Lùi thời gian theo cấp số nhân (<em>Exponential Backoff</em>) lưu trong <code>RTC_DATA_ATTR</code>:</strong> đếm số lần mất mạng liên tiếp qua các giấc ngủ sâu và nhân đôi thời gian ngủ mỗi lần lỗi (<code>1 phút &rarr; 2 &rarr; 4 &rarr; 8 &rarr; 16 &rarr; 32 &rarr; tối đa 60 phút</code>); khi gửi thành công thì đặt lại chu kỳ bình thường.</li>
<li><strong>Giới hạn tần suất đánh thức ngoài (<em>Wakeup Rate-limit</em>):</strong> nếu chân cảm biến/nút bấm ngoài kích hoạt thức dậy liên tục bất thường (do kẹt cơ khí hoặc bị phá hoại), tạm chuyển sang ngủ hẹn giờ làm mát (cooldown) để một chân bị kẹt không thể rút sạch pin trong vài giờ.</li>
</ul>
<p><strong>Demo 04 (chạy thật trên máy bạn):</strong> <code>chay/emb-7-5-tiet-kiem-dien/04-dong-ro-ma-ca-rong-va-tan-cong-rut-pin.mjs</code> kiểm toán 4 nguồn rò ma cà rồng ở mục 3.1 và mô phỏng sự cố mất Wi-Fi / tấn công Sleep Deprivation suốt 24 giờ, so sánh cách thử lại ngây thơ mỗi 60 giây với Hard Timeout + Exponential Backoff:</p>
<div class="out">=== DEMO 04: KIEM TOAN DONG RO "MA CA RONG" &amp; PHONG THU RUT PIN ===

-- A. Kiem toan "dong ro ma ca rong" (so voi muc ngu chip 15 uA) --
- Chip ESP32 dang Deep Sleep (muc chuan muc tieu)      |    15.0 uA (  1.0x chip)
    Cach sua: Giu nguyen (muc nen mong muon)
- Cau chia ap do pin Li-ion 10k + 10k noi thang 3.7V   |   185.0 uA ( 12.3x chip)
    Cach sua: Dung 1M + 1M kem tu 100nF hoac cat bang MOSFET
- 1 chan pull-up noi ~45k (ESP32) keo cong tac DONG    |    73.3 uA (  4.9x chip)
    Cach sua: Tat pull-up noi truoc khi ngu hoac doi logic NO/NC
- 1 den LED bao nguon (3.3V, LED 2.0V, R=1k)           |  1300.0 uA ( 86.7x chip)
    Cach sua: Bo LED nguon tren ban san pham hoac nhay bang GPIO
- On ap LDO AMS1117 dong tinh (gia dinh Iq ~ 5 mA)     |  5000.0 uA (333.3x chip)
    Cach sua: Thay bang LDO sieu tinh (Iq ~ 1-5 uA)

-- B. Su co mat Wi-Fi / Tan cong Sleep Deprivation suot 24 gio (1440 phut) --
Gia dinh: Dong luc thu ket noi Wi-Fi = 160 mA | Dong ngu = 0.015 mA | Pin hieu dung = 1700 mAh

[1] NGAY THO (thu lai moi 60s, cho 15s moi lan):
    So lan thu trong 24h : 1440 lan | Tong thoi gian phat Wi-Fi: 21600 s (6.0 gio)
    Dien nang bi rut     : 960.27 mAh/ngay (~56.5% ca vien pin chi trong 24 gio!)

[2] CHUYEN NGHIEP (Hard Timeout 5s + Exponential Backoff 1p -&gt; 60p):
    So lan thu trong 24h : 29 lan   | Tong thoi gian phat Wi-Fi: 145 s (2.42 phut)
    Dien nang bi rut     : 6.80 mAh/ngay (~0.40% pin)

=&gt; Hieu qua phong thu: Giam luong pin bi rut xuong 141.1 lan khi mat mang/bi tan cong!</div>
<p>Con số này xứng đáng khắc sâu trong đầu mọi kỹ sư IoT: chỉ một sự cố mất Wi-Fi kéo dài 24 giờ rút bay <strong>56,5% cả viên pin</strong> nếu code thử lại ngây thơ (giết chết cảm biến thiết kế 1 năm chỉ trong ~48 giờ!), trong khi Hard Timeout + Exponential Backoff kéo tổn thất xuống còn <strong>0,40%</strong> — giảm tới <strong>141,1 lần</strong>!</p>

<h4>5.2 An toàn điện &amp; pin Li-ion / LiPo khi dùng chế độ ngủ</h4>
<div class="callout danger"><p><strong>An toàn pin &amp; điện — xả quá sâu, mất kiểm soát nhiệt và trạng thái chân GPIO lúc ngủ.</strong> Nhớ lại các sự cố pin lithium-ion có thật đã nêu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a> (sự cố cháy pin Li-ion trên Boeing 787 năm 2013 theo báo cáo NTSB AIR-14/01 và đợt thu hồi Samsung Galaxy Note 7 năm 2016): pin Li-ion và LiPo chứa mật độ năng lượng rất cao và đòi hỏi bảo vệ nghiêm ngặt. (1) <strong>Tuyệt đối không xả cạn pin Li-ion/LiPo xuống dưới ~3,0 V</strong> — xả quá sâu làm hỏng vĩnh viễn hóa chất bên trong và có thể gây chập nội bộ khi sạc lại; luôn dùng cell có mạch bảo vệ (BMS) và viết thêm ngưỡng cắt phần mềm đưa chip vào ngủ sâu vĩnh viễn cho tới khi được sạc lại. (2) <strong>Không làm chập hai cực pin</strong> và luôn dùng IC sạc lithium đúng chuẩn CC/CV. (3) <strong>Kiểm soát trạng thái chân GPIO khi ngủ sâu:</strong> khi ESP32 vào Deep Sleep, các chân GPIO số mất mức xuất trừ khi bạn gọi <code>gpio_hold_en(pin)</code> rồi <code>gpio_deep_sleep_hold_en()</code> trước <code>esp_deep_sleep_start()</code> (hoặc <code>rtc_gpio_hold_en(pin)</code> với chân RTC GPIO), rồi sau khi thức dậy gọi <code>gpio_hold_dis(pin)</code> và <code>gpio_deep_sleep_hold_dis()</code> (hoặc <code>rtc_gpio_hold_dis(pin)</code>). Dù vậy, mọi chân điều khiển cổng MOSFET hay relay BẮT BUỘC vẫn phải có điện trở pull-down/pull-up phần cứng bên ngoài (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>) để động cơ, máy bơm hay điện trở nhiệt luôn TẮT an toàn suốt lúc ngủ và khi khởi động lại. (4) <strong>Không tự ý đấu điện lưới 220 V AC</strong> khi chưa có người có chuyên môn hướng dẫn — thực hành trên mạch DC điện áp thấp hoặc mô phỏng trình duyệt.</p></div>

<h4>5.3 Bản đồ tiết kiệm điện đa chip: AVR vs. ESP32 vs. STM32</h4>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AVR — ATmega328P (Arduino UNO)</div><div class="lz-nsub">6 chế độ trong <code>SMCR</code> (từ Idle tới Power-down &lt; 1 &mu;A riêng chip), cắt xung ngoại vi qua <code>PRR</code>, khoá 4 chu kỳ <code>BODS</code>, và <strong>SRAM giữ nguyên vẹn</strong> qua Power-down (tỉnh dậy chạy tiếp ngay sau <code>sleep_cpu()</code>). Đánh thức bằng <code>INT0/INT1 LOW</code>, <code>PCINT</code> hoặc WDT Interrupt Only.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ESP32 — SoC Wi-Fi/BLE (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chương 11</a>)</div><div class="lz-nsub">Modem-sleep, Light-sleep (giữ RAM, chạy tiếp dòng sau), <strong>Deep-sleep</strong> (tắt RAM chính, khởi động lại vào <code>setup()</code>, lưu biến trong <code>RTC_DATA_ATTR</code>, tuỳ chọn đồng xử lý ULP) và Hibernation. Đánh thức bằng RTC Timer (nhớ <code>ULL</code> &mu;s!), <code>ext0</code>/<code>ext1</code> trên RTC GPIO hoặc cảm ứng/ULP.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STM32 — ARM Cortex-M (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">Chương 12</a>)</div><div class="lz-nsub">Ba tầng kinh điển của ARM/STM32: <strong>Sleep</strong> (lệnh <code>WFI</code>/<code>WFE</code> dừng xung CPU, ngoại vi chạy), <strong>Stop</strong> (tắt dao động chính, giữ nguyên SRAM/thanh ghi, thức nhanh từ EXTI/RTC) và <strong>Standby/Shutdown</strong> (cắt nguồn lõi giống ESP32 Deep Sleep, thức qua chân WKUP/RTC/Reset, chỉ giữ vài thanh ghi dự phòng).</div></div></div>
</div>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal trong thư mục làm việc (macOS/Linux/Windows có sẵn <code>cc</code> và Node.js 22+) và tự tay chạy cả 5 chương trình demo để kiểm chứng từng con số và trạng thái thanh ghi:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr.c -lm
./chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr

node chay/emb-7-5-tiet-kiem-dien/02-chu-ky-nhiem-vu-va-tuoi-tho-pin.mjs

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep.c
./chay/emb-7-5-tiet-kiem-dien/03-tranh-race-condition-truoc-lenh-sleep

node chay/emb-7-5-tiet-kiem-dien/04-dong-ro-ma-ca-rong-va-tan-cong-rut-pin.mjs

cc -std=c11 -Wall -Wextra -O2 -o chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit.c
./chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>

<h4>A. Wokwi ESP32 — Deep Sleep + Gom mẫu <code>RTC_DATA_ATTR</code> + Đánh thức bằng Timer &amp; Nút <code>ext0</code> (không cần đăng nhập)</h4>
<p>Mở một dự án ESP32 mới tại <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> (chạy trực tiếp trên trình duyệt không cần tạo tài khoản). Nhấn dấu <code>+</code> thêm 1 <strong>Pushbutton</strong> (nút bấm), 1 <strong>Green LED</strong> (LED xanh lá) và 1 <strong>Resistor 220 &Omega;</strong>, rồi nối dây theo bảng sau:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>&rArr; Nối tới</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td>Pushbutton (Nút đánh thức)</td><td>Chân trái (<code>1.l</code>)</td><td>ESP32 <code>GPIO 33</code> (RTC GPIO)</td><td>Kích hoạt đánh thức khẩn <code>ext0</code> ở mức <code>LOW</code></td></tr>
<tr><td>Pushbutton (Nút đánh thức)</td><td>Chân phải (<code>2.l</code>)</td><td>ESP32 <code>GND</code></td><td>Kéo <code>GPIO 33</code> xuống <code>LOW</code> khi nhấn</td></tr>
<tr><td>Green LED (Báo trạng thái thức)</td><td>Anode (chân dài)</td><td>ESP32 <code>GPIO 2</code> qua điện trở <code>220 &Omega;</code></td><td>Sáng ngắn trong lúc ESP32 thức, tắt hoàn toàn khi Deep Sleep</td></tr>
<tr><td>Green LED (Báo trạng thái thức)</td><td>Cathode (chân ngắn)</td><td>ESP32 <code>GND</code></td><td>Nối mass chung</td></tr>
</tbody>
</table>
<p>Dán đoạn mã hoàn chỉnh sau vào <code>sketch.ino</code> (cài đặt đúng logic gom 4 mẫu <code>RTC_DATA_ATTR</code> và phép tính micro giây <code>ULL</code> an toàn từ Demo 05, rút ngắn chu kỳ ngủ xuống 10 giây để bạn quan sát nhiều lượt thức ngay trên màn hình):</p>
<pre><code class="language-cpp">// Wokwi ESP32: Deep Sleep + gom 4 mau RTC_DATA_ATTR + danh thuc bang Timer (10s) &amp; EXT0 (GPIO33)
#include &lt;Arduino.h&gt;
#include "esp_sleep.h"
#include "driver/rtc_io.h"

#define PIN_LED_AWAKE  2
#define PIN_BTN_WAKE   GPIO_NUM_33
#define BATCH_SIZE     4
#define SLEEP_SEC      10ULL   // 10s de quan sat nhanh tren mo phong (thuc te dung 900ULL = 15 phut)

// Song sot trong 8 KB RTC Slow Memory qua moi lan khoi dong lai tu Deep Sleep!
RTC_DATA_ATTR uint32_t g_boot_count = 0;
RTC_DATA_ATTR uint8_t  g_batch_idx  = 0;
RTC_DATA_ATTR int16_t  g_temps_x10[BATCH_SIZE] = {0};

static void print_wakeup_reason(esp_sleep_wakeup_cause_t cause) {
  switch (cause) {
    case ESP_SLEEP_WAKEUP_TIMER:
      Serial.println("Wake cause: RTC TIMER (scheduled reading)");
      break;
    case ESP_SLEEP_WAKEUP_EXT0:
      Serial.println("Wake cause: EXT0 BUTTON on GPIO 33 (urgent event!)");
      break;
    default:
      Serial.println("Wake cause: Cold power-on / reset");
      break;
  }
}

void setup() {
  Serial.begin(115200);
  delay(100);
  pinMode(PIN_LED_AWAKE, OUTPUT);
  digitalWrite(PIN_LED_AWAKE, HIGH); // LED SANG = CPU dang thuc

  g_boot_count++;
  esp_sleep_wakeup_cause_t cause = esp_sleep_get_wakeup_cause();

  Serial.println();
  Serial.print("=== ESP32 BOOT #");
  Serial.print(g_boot_count);
  Serial.println(" ===");
  print_wakeup_reason(cause);

  // Gia lap doc cam bien nhiet do (28.0 C + bien thien theo so lan boot)
  int16_t sample_x10 = (int16_t)(280 + (g_boot_count % 7) * 2);
  g_temps_x10[g_batch_idx++] = sample_x10;
  Serial.print("Stored sample in RTC_DATA_ATTR [");
  Serial.print(g_batch_idx);
  Serial.print("/");
  Serial.print(BATCH_SIZE);
  Serial.print("]: ");
  Serial.print(sample_x10 / 10.0, 1);
  Serial.println(" C");

  // Chi bat Wi-Fi gui lo khi gom du 4 mau HOAC bi danh thuc khan bang nut bam
  if (g_batch_idx &gt;= BATCH_SIZE || cause == ESP_SLEEP_WAKEUP_EXT0) {
    Serial.print("&gt;&gt; [SIMULATED WI-FI TX] Uploading ");
    Serial.print(g_batch_idx);
    Serial.print(" buffered samples: ");
    for (uint8_t i = 0; i &lt; g_batch_idx; i++) {
      Serial.print(g_temps_x10[i] / 10.0, 1);
      Serial.print(i + 1 &lt; g_batch_idx ? " C, " : " C");
    }
    Serial.println();
    delay(600); // Gia lap dot phat Wi-Fi ngan trong khi LED van sang
    g_batch_idx = 0;
  } else {
    Serial.println("&gt;&gt; Skipping Wi-Fi this cycle to save battery!");
    delay(250);
  }

  // Bat pull-up cua mien RTC de GPIO 33 giu muc HIGH suot luc Deep Sleep
  rtc_gpio_pullup_en(PIN_BTN_WAKE);
  rtc_gpio_pulldown_dis(PIN_BTN_WAKE);
  esp_sleep_enable_ext0_wakeup(PIN_BTN_WAKE, 0);          // Thuc khi keo GPIO 33 xuong LOW
  esp_sleep_enable_timer_wakeup(SLEEP_SEC * 1000000ULL);  // Phep nhan 64-bit ULL micro-giay!

  Serial.println("Entering Deep Sleep for 10s (or press GPIO 33 button to wake now)...");
  Serial.flush(); // BAT BUOC xa het dem UART truoc khi cat nguon!
  digitalWrite(PIN_LED_AWAKE, LOW); // LED TAT = dang Deep Sleep
  esp_deep_sleep_start();
}

void loop() {
  // Khong bao gio chay toi day vi setup() dua chip vao Deep Sleep o moi chu ky!
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> ngay sau khi nhấn Play, Serial Monitor in ra <code>=== ESP32 BOOT #1 ===</code> cùng <code>Wake cause: Cold power-on / reset</code>, đèn LED xanh ở <code>GPIO 2</code> nháy sáng ngắn (~250 ms) rồi tắt hẳn khi ESP32 vào Deep Sleep. Hãy ngồi chờ 10 giây không chạm gì: chip tự khởi động lại vào <code>BOOT #2</code> với <code>Wake cause: RTC TIMER</code>, đồng thời <code>g_boot_count</code> và mảng <code>g_temps_x10[]</code> vẫn giữ nguyên vẹn nhờ <code>RTC_DATA_ATTR</code>! Tới <code>BOOT #4</code>, màn hình in <code>[SIMULATED WI-FI TX] Uploading 4 buffered samples</code> và xóa bộ đệm. Bây giờ thử nhấn nút ở <code>GPIO 33</code> ngay trong lúc đèn LED đang tắt: ESP32 bật dậy <em>ngay lập tức</em> với <code>Wake cause: EXT0 BUTTON on GPIO 33</code> mà không cần đợi hết 10 giây! <strong>Nhả nút trước khi chip ngủ lại (sau khoảng ~0,7–0,85 giây)</strong> — vì <code>ext0</code> mức <code>LOW</code> sẽ đánh thức lại ngay nếu nút còn đang giữ, khiến chip boot lặp liên tục. <em>(Lưu ý: Wokwi mô phỏng rất chuẩn thời gian Deep Sleep, quá trình reboot, vùng nhớ RTC và nguyên nhân thức dậy, chỉ không hiển thị đồng hồ đo dòng microamp trực tiếp.)</em></p>

<h4>B. Wokwi Arduino UNO — Power-down + WDT Chỉ Ngắt (~4 giây) + Nút <code>INT0</code> mức <code>LOW</code> (không cần đăng nhập)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (không cần tạo tài khoản). Thêm 1 <strong>Pushbutton</strong> nối giữa chân <code>D2</code> (<code>INT0</code>) và <code>GND</code> (LED có sẵn trên board ở <code>D13</code> dùng làm đèn báo thức):</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>&rArr; Nối tới</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td>Pushbutton (Nút đánh thức)</td><td>Chân trái (<code>1.l</code>)</td><td>UNO <code>D2</code> (<code>INT0</code>, <code>INPUT_PULLUP</code>)</td><td>Đánh thức ATmega328P khỏi Power-down bằng ngắt mức <code>LOW</code></td></tr>
<tr><td>Pushbutton (Nút đánh thức)</td><td>Chân phải (<code>2.l</code>)</td><td>UNO <code>GND</code></td><td>Kéo <code>D2</code> xuống <code>LOW</code> khi nhấn</td></tr>
<tr><td>LED có sẵn trên UNO</td><td><code>D13</code></td><td>Tích hợp sẵn trên board</td><td>Nháy ngắn khi thức dậy; TẮT suốt lúc ở <code>SLEEP_MODE_PWR_DOWN</code></td></tr>
</tbody>
</table>
<p>Dán đoạn mã sau vào <code>sketch.ino</code> — để ý nó kết hợp trọn vẹn mọi mảnh ghép AVR của cả chương 7: chế độ WDT Chỉ Ngắt từ bài 7.4, tắt <code>ADCSRA.ADEN = 0</code> từ Demo 01, ngắt mức <code>LOW</code> kèm <code>detachInterrupt()</code> tức thì, và cặp lệnh nguyên tử <code>cli() &rarr; sleep_bod_disable() &rarr; sei() &rarr; sleep_cpu()</code> từ Demo 03:</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: SLEEP_MODE_PWR_DOWN + WDT Chi Ngat (~4s) + INT0 LOW (nguyen tu SEI+SLEEP)
#include &lt;avr/sleep.h&gt;
#include &lt;avr/wdt.h&gt;
#include &lt;avr/interrupt.h&gt;

#define PIN_BTN_WAKE  2
#define PIN_LED_AWAKE 13

volatile bool g_wdt_fired = false;
volatile bool g_btn_fired = false;
static uint32_t g_wake_cycles = 0;

ISR(WDT_vect) {
  g_wdt_fired = true;
}

void wakeButtonIsr() {
  // Go ngat ngay lap tuc de viec giu tay tren nut khong lap vo han ngat muc LOW!
  detachInterrupt(digitalPinToInterrupt(PIN_BTN_WAKE));
  g_btn_fired = true;
}

static void arm_wdt_interrupt_4s(void) {
  uint8_t sreg = SREG;
  cli();
  wdt_reset();
  WDTCSR |= (1u &lt;&lt; WDCE) | (1u &lt;&lt; WDE);
  WDTCSR  = (1u &lt;&lt; WDIE) | (1u &lt;&lt; WDP3); // WDIE=1, WDE=0 (Chi Ngat), WDP3=1 (~4s)
  SREG = sreg;
}

static void sleep_power_down_safe(void) {
  // Cho nguoi dung tha nut truoc khi gan lai ngat muc LOW
  while (digitalRead(PIN_BTN_WAKE) == LOW) {
    delay(10);
  }

  Serial.flush(); // Khong cat xung giua chung khi UART dang truyen!
  uint8_t saved_adcsra = ADCSRA;
  ADCSRA &amp;= (uint8_t)~(1u &lt;&lt; ADEN); // Tat khoi tuong tu ADC truoc khi ngu

  set_sleep_mode(SLEEP_MODE_PWR_DOWN);
  cli();
  attachInterrupt(digitalPinToInterrupt(PIN_BTN_WAKE), wakeButtonIsr, LOW);
  if (!g_wdt_fired &amp;&amp; !g_btn_fired) {
    sleep_enable();
    sleep_bod_disable();
    sei();       // Cap lenh nguyen tu: SLEEP chay truoc moi ngat dang cho!
    sleep_cpu();
    sleep_disable();
  } else {
    sei();
  }

  detachInterrupt(digitalPinToInterrupt(PIN_BTN_WAKE));
  ADCSRA = saved_adcsra;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_WAKE, INPUT_PULLUP);
  pinMode(PIN_LED_AWAKE, OUTPUT);
  arm_wdt_interrupt_4s();
  Serial.println(F("=== ATmega328P Power-down + WDT Interrupt (4s) + INT0 LOW ==="));
}

void loop() {
  digitalWrite(PIN_LED_AWAKE, LOW);
  sleep_power_down_safe();

  // Chay tiep NGAY TAI DAY (KHONG reboot, SRAM con nguyen!)
  digitalWrite(PIN_LED_AWAKE, HIGH);
  g_wake_cycles++;

  bool by_btn = false;
  bool by_wdt = false;
  cli();
  by_btn = g_btn_fired; g_btn_fired = false;
  by_wdt = g_wdt_fired; g_wdt_fired = false;
  sei();

  Serial.print(F("Wake #"));
  Serial.print(g_wake_cycles);
  Serial.print(F(" | source="));
  if (by_btn)      Serial.println(F("BUTTON INT0 (LOW)"));
  else if (by_wdt) Serial.println(F("WDT INTERRUPT (~4s)"));
  else             Serial.println(F("OTHER"));

  delay(250); // Nhay LED ngan de thay ro luc thuc truoc khi ngu tiep
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> hãy so sánh ngay với ESP32 phía trên! Cứ mỗi ~4 giây, Serial Monitor in <code>Wake #1 | source=WDT INTERRUPT (~4s)</code>, <code>Wake #2</code>, … và LED <code>D13</code> nháy ngắn 250 ms — để ý <code>setup()</code> <strong>không hề chạy lại</strong> vì ATmega328P giữ nguyên toàn bộ SRAM xuyên qua Power-down và đi tiếp ngay sau <code>sleep_cpu()</code>! Nhấn nút trên <code>D2</code> bất kỳ lúc nào khi LED đang tắt, mạch thức dậy tức thì và in <code>source=BUTTON INT0 (LOW)</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Lập bảng ngân sách năng lượng (<em>Power Budget</em>) từ ngày đầu.</strong> Trước khi chọn viên pin hay vẽ vỏ nhựa, nhóm phần cứng và firmware cùng lập bảng tính (hệt như Demo 02) liệt kê từng trạng thái: ngủ, làm nóng cảm biến, quét sóng, bắt tay TLS, tải OTA và tự xả pin. Nếu phép tính trên giấy đã không đạt mục tiêu tháng/năm thì không mẹo tối ưu code phút chót nào cứu nổi.</li>
<li><strong>Đo dòng xung bằng máy đo chuyên dụng (vì sao đồng hồ vạn năng thường nói dối!).</strong> Một nút IoT nhảy dòng từ <code>10 &mu;A</code> lên <code>250 mA</code> (dải động gấp 25.000 lần!) chỉ trong vài micro giây. Đồng hồ vạn năng rẻ tiền có điện áp rơi (<em>burden voltage</em>) lớn ở thang &mu;A và tốc độ lấy mẫu quá chậm — vừa bỏ lỡ các gai dòng Wi-Fi, vừa có thể làm sụt áp reset luôn mạch đang đo! Phòng lab firmware chuyên nghiệp dùng thiết bị vẽ đồ thị dòng chuyên dụng như <strong>Nordic Power Profiler Kit II (PPK2)</strong>, <strong>Joulescope</strong> hay <strong>Otii Arc</strong>, lấy mẫu hàng chục nghìn lần mỗi giây xuyên suốt từ microamp tới hàng trăm miliamp.</li>
<li><strong>Dùng công tắc nguồn (<em>Load Switch</em>) cắt hẳn điện cho cảm biến ăn dòng.</strong> Nhiều mô-đun (cảm biến khí có sợi đốt, GPS, thẻ SD, cảm biến siêu âm) vẫn ngốn hàng miliamp ngay cả lúc không đo. PCB thương mại đặt một MOSFET kênh P hoặc IC load-switch nhỏ trên đường <code>VCC</code> của từng cảm biến (và luôn nhớ đưa chân tín hiệu về <code>INPUT</code>/<code>LOW</code> trước khi ngắt nguồn để tránh cấp ngược qua diode bảo vệ!).</li>
<li><strong>Thử nghiệm ngâm 72 giờ mất mạng &amp; sóng yếu.</strong> Bộ phận QA cố tình rút dây router Wi-Fi hoặc bỏ thiết bị vào hộp chắn sóng suốt 72 giờ kèm máy đo năng lượng — kiểm chứng Hard Timeout + Exponential Backoff thật sự bảo vệ được viên pin trước khi sản xuất hàng loạt.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Chip ATmega328P trần ngủ Power-down chỉ ăn ~5 &mu;A, nhưng lúc kẹp máy đo cả board mẫu bạn thấy tới 6 mA. Bạn sẽ lần tìm theo thứ tự nào?”</strong><br><em>Cách trả lời ngắn:</em> Kiểm tra từng nguồn “dòng rò ma cà rồng” theo thứ tự từ lớn đến nhỏ: (1) dòng tĩnh <code>I_q</code> của IC ổn áp (vd AMS1117 ăn ~5 mA) và chip USB-UART còn cấp điện; (2) đèn LED báo nguồn; (3) cầu chia áp đo pin hoặc điện trở pull-up nối xuống công tắc đang đóng; (4) lỗi firmware như quên <code>ADCSRA.ADEN = 0</code> trước <code>PRR.PRADC</code>, chưa tắt BOD, chân CMOS thả nổi, hay rò dòng ngược qua dây I2C/UART sang cảm biến đã cắt nguồn.</li>
<li><strong>“Giải thích lỗi Sleep Race Condition khi đánh thức bằng ngắt ngoài, và cơ chế phần cứng của AVR giải quyết nó thế nào?”</strong><br><em>Cách trả lời ngắn:</em> Nếu kiểm tra <code>if (!wake_flag)</code> trong khi ngắt đang bật, ngắt có thể nổ ra ngay khe hở trước lệnh <code>sleep_cpu()</code> — ISR đặt cờ rồi xóa cờ ngắt phần cứng, sau đó CPU vẫn chạy tiếp vào <code>sleep_cpu()</code> và ngủ quên bỏ lỡ sự kiện. Cách sửa là gọi <code>cli()</code> trước khi kiểm tra cờ, rồi chạy <code>sleep_enable(); sei(); sleep_cpu();</code>: silic AVR đảm bảo lệnh kế ngay sau <code>SEI</code> luôn chạy trước mọi ngắt đang chờ, nên cờ ngắt đã chốt sẽ đánh thức CPU ngay tức thì.</li>
<li><strong>“Light Sleep và Deep Sleep của ESP32 khác nhau thế nào? Làm sao giữ dữ liệu qua Deep Sleep mà không làm chai Flash?”</strong><br><em>Cách trả lời ngắn:</em> Ở Light Sleep, CPU tạm dừng nhưng SRAM chính vẫn được cấp điện nên khi tỉnh dậy chương trình chạy tiếp ngay dòng kế sau. Ở Deep Sleep, CPU và DRAM chính bị cắt nguồn hoàn toàn (riêng chip xuống cỡ ~10 &mu;A), khi thức dậy chip khởi động lại vào <code>setup()</code>; dữ liệu cần sống sót qua Deep Sleep mà không ghi mòn Flash được gắn thuộc tính <code>RTC_DATA_ATTR</code> để cất trong 8 KB RTC Slow Memory luôn có điện.</li>
<li><strong>“Cảm biến Wi-Fi chạy pin chỉ trụ được 2 tuần thay vì 6 tháng, đo dòng thấy 90% điện nằm ở lúc thức. Bạn đổi gì trong firmware để tăng tuổi thọ mạnh nhất?”</strong><br><em>Cách trả lời ngắn:</em> Đánh thẳng vào thời gian thức và tần suất bật sóng thay vì cố ép thêm 1 &mu;A lúc ngủ: gom nhiều mẫu đo trong <code>RTC_DATA_ATTR</code> mà không bật Wi-Fi ở các nhịp trung gian, dùng Static IP kèm kênh/BSSID lưu sẵn để cắt thời gian kết nối Wi-Fi, áp Hard Timeout + Exponential Backoff khi mất router, và cân nhắc giao thức nhẹ hơn (MQTT/CoAP/LoRaWAN, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">bài 13.4</a>).</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Kiến thức nền đã ôn trong bài:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4 Pin, ổn áp LDO/buck &amp; nguồn điện</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET đóng ngắt tải</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5 Cổng logic CMOS &amp; công suất chuyển mạch</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Chân thả nổi &amp; điện trở kéo</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 Giới hạn điện GPIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-3-ngat-isr">7.3 Ngắt, volatile &amp; vùng găng</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4 Watchdog Timer (chế độ WDT Chỉ Ngắt)</a>.</li>
<li><strong>Đọc tiếp phía trước:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-6-lab">7.6 Lab chương 7 &amp; Mốc dự án 7</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 Họ ESP32 &amp; chân strapping</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-2-wifi-http">11.2 Nối Wi-Fi nhanh &amp; Static IP</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-1-stm32-cortex-m">12.1 Chế độ ngủ thấp trên STM32 Cortex-M</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">13.4 Chọn giao thức MQTT, CoAP hay LoRaWAN</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-4-tram-thoi-tiet">15.4 Dự án trạm thời tiết chạy pin</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thử phá vỡ cửa sổ 3 chu kỳ <code>BODS</code> trong Demo 01:</strong> mở <code>chay/emb-7-5-tiet-kiem-dien/01-thanh-ghi-ngu-avr-va-prr.c</code>. Ở bước 6 (chỗ gọi <code>hw_tick_cycles(&amp;hw, 1u)</code> ngay sau khi ghi <code>MCUCR_BODS</code>), sửa số <code>1u</code> thứ hai đó thành <code>3u</code>, biên dịch lại rồi chạy. Kiểm chứng rằng trễ khỏi cửa sổ 3 chu kỳ <code>SLEEP</code> làm dòng ngủ nhảy ngược từ <code>0.2 uA</code> lên <code>20.2 uA</code>.</li>
<li><strong>Tìm nút thắt trên viên pin nhỏ hơn trong Demo 02:</strong> mở <code>chay/emb-7-5-tiet-kiem-dien/02-chu-ky-nhiem-vu-va-tuoi-tho-pin.mjs</code>. Đổi <code>BATTERY_NOMINAL_MAH</code> thành <code>500</code> và thêm kịch bản số 7: một mạch ESP32 thức <code>2.0 s</code> ở <code>160 mA</code> mỗi <code>1800 s</code> (30 phút) với <code>iSleep_mA = 0.015</code> và <code>ldoIq_mA = 0.003</code>. Chạy bằng <code>node</code> rồi ghi lại <code>I_tb</code>, <code>Thuc %</code> và tuổi thọ tính theo ngày.</li>
<li><strong>Tăng gấp đôi kích thước lô gom mẫu trong Demo 05:</strong> mở <code>chay/emb-7-5-tiet-kiem-dien/05-esp32-deep-sleep-va-bay-tran-32bit.c</code>. Đổi <code>BATCH_SIZE</code> thành <code>8u</code>, mở rộng mảng <code>temps</code> thành 8 giá trị (mô phỏng 2 giờ = <code>7200.0 s</code>), và kiểm tra xem gửi Wi-Fi 1 lần mỗi 2 giờ giúp tuổi thọ tăng gấp bao nhiêu lần so với gửi mỗi 15 phút.</li>
<li><strong>Tự kiểm chứng cả hai mô phỏng Wokwi:</strong> chạy Sketch A trên <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> và Sketch B trên <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Thử cả đánh thức bằng timer lẫn đánh thức bằng nút bấm trên từng board, rồi đối chiếu khác biệt cốt lõi: ESP32 chạy lại <code>setup()</code> mỗi lần thức (giữ <code>g_boot_count</code> chỉ nhờ <code>RTC_DATA_ATTR</code>), còn ATmega328P đi tiếp ngay trong <code>loop()</code> với toàn bộ SRAM còn nguyên.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 01 nhảy lên <code>20.2 uA</code> khi trễ <code>3u</code> chu kỳ sau <code>BODS</code>; Demo 02 in ra <code>I_tb = 0.2074 mA</code> và <code>~85 ngay</code> (~2,8 tháng) cho kịch bản ESP32 pin 500 mAh / 30 phút (với <code>Thuc %</code> &approx; <code>85.7%</code>); Demo 05 với <code>BATCH_SIZE = 8</code> tăng tuổi thọ gấp <code>6.31x</code>; và cả hai mạch Wokwi đều thức dậy trơn tru bằng cả timer lẫn nút bấm.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Clock Gating &amp; Power Gating (Cắt xung &amp; cắt nguồn)</span><span class="v">Ngắt xung nhịp (<code>f = 0</code>) hoặc cắt hẳn đường nguồn (<code>V = 0</code>) tới các khối silic đang rảnh để cổng CMOS ngừng đốt công suất chuyển mạch và rò tĩnh.</span></div>
<div class="kv"><span class="k"><code>SMCR</code> &amp; <code>PRR</code> (Thanh ghi ngủ &amp; giảm công suất AVR)</span><span class="v">Cặp thanh ghi trên ATmega328P chọn 1 trong 6 chế độ ngủ (<code>SM2:0</code>, <code>SE</code>) và khóa xung từng ngoại vi (luôn tắt <code>ADCSRA.ADEN</code> trước <code>PRADC</code>).</span></div>
<div class="kv"><span class="k"><code>BODS</code> / <code>BODSE</code> (Khoá tắt dò sụt áp 4 chu kỳ)</span><span class="v">Trình tự mở khóa 4 chu kỳ + cửa sổ ngủ 3 chu kỳ trong <code>MCUCR</code> của ATmega328P giúp tắt tạm bộ dò sụt áp ~20 &mu;A khi ở Power-down.</span></div>
<div class="kv"><span class="k">Sleep Race Condition (Tranh chấp trước khi ngủ)</span><span class="v">Lỗi tinh vi khi ngắt đánh thức nổ đúng khe hở giữa lúc kiểm tra cờ và lệnh <code>SLEEP</code> khiến CPU ngủ quên; triệt tiêu bằng <code>cli()</code> + cặp nguyên tử <code>sei(); sleep_cpu();</code>.</span></div>
<div class="kv"><span class="k">Duty Cycle &amp; <code>I_avg</code> (Chu kỳ nhiệm vụ &amp; dòng trung bình)</span><span class="v">Trung bình theo thời gian của dòng lúc thức, dòng lúc ngủ + dòng tĩnh ổn áp <code>I_q</code>, cộng với dòng tự xả hóa học của viên pin.</span></div>
<div class="kv"><span class="k">Vampire Draw (Dòng rò ma cà rồng)</span><span class="v">Các nguồn hao pin âm thầm nằm ngoài vi điều khiển — ổn áp LDO dòng tĩnh lớn, LED nguồn, cầu chia áp thường trực, pull-up đấu công tắc đóng và rò ngược GPIO.</span></div>
<div class="kv"><span class="k">ESP32 Deep Sleep &amp; <code>RTC_DATA_ATTR</code> (Ngủ sâu &amp; biến vùng RTC)</span><span class="v">Chế độ cắt nguồn CPU + DRAM chính (khởi động lại vào <code>setup()</code> khi thức), chỉ giữ miền RTC và 8 KB RTC Slow Memory để lưu biến gom mẫu.</span></div>
<div class="kv"><span class="k">Sleep Deprivation / Retry Storm (Tấn công rút pin / Bão thử lại)</span><span class="v">Tình trạng bị đánh thức hoặc thử nối Wi-Fi liên tục làm cạn pin trong vài ngày — phòng thủ bằng Hard Timeout, Exponential Backoff và giới hạn tần suất thức.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cổng CMOS tiêu thụ công suất động tỷ lệ với <code>C &times; V&sup2; &times; f</code>: các chế độ ngủ cắt mạnh dòng điện bằng cách khóa xung (Idle / Light-sleep) hoặc cắt cả miền nguồn (Power-down / Deep-sleep) để thiết bị dành trên 99% thời gian ở mức microamp.</li>
<li>Trên ATmega328P, muốn đạt Power-down dưới 1 &mu;A phải xóa <code>ADCSRA.ADEN = 0</code> <em>trước</em> khi bật <code>PRR.PRADC = 1</code>, dùng chuỗi <code>sleep_bod_disable()</code> đúng cửa sổ chu kỳ và không để chân GPIO thả nổi — nhưng cả board Arduino UNO R3 nguyên bản vẫn ăn ~32 mA do LDO, chip USB và đèn LED nguồn.</li>
<li>Đánh thức khỏi AVR Power-down bằng WDT Chỉ Ngắt (<code>WDIE = 1, WDE = 0</code>) hoặc ngắt ngoài mức <code>LOW</code> (<code>INT0/INT1</code>) / <code>PCINT</code>, và luôn bọc lối vào ngủ bằng <code>cli() &rarr; kiểm cờ &rarr; sei(); sleep_cpu();</code> để triệt tiêu lỗi ngủ quên vĩnh viễn.</li>
<li>Tính tuổi thọ pin sát thực tế phải kể tới dung lượng hiệu dụng (~80–85%), dòng tĩnh ổn áp <code>I_q</code>, dòng rò ngoại vi (“ma cà rồng”) và tự xả pin — nhìn tỷ lệ % để tối ưu đúng nút thắt lớn nhất trước.</li>
<li>ESP32 Deep Sleep cắt nguồn CPU cùng DRAM chính và chạy lại <code>setup()</code> khi tỉnh dậy: giữ biến gom mẫu bằng <code>RTC_DATA_ATTR</code>, luôn dùng hằng 64 bit <code>ULL</code> cho hàm hẹn giờ micro giây và gọi <code>Serial.flush()</code> trước khi ngủ.</li>
<li>Bảo vệ viên pin trước sự cố mất router và tấn công Sleep Deprivation bằng Hard Timeout + Exponential Backoff, đồng thời bảo vệ pin Li-ion/LiPo bằng mạch BMS chống xả sâu và điện trở pull-down/pull-up Fail-Safe ở các chân điều khiển tải.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chương 9 (Power Management and Sleep Modes): tài liệu chính thức về SMCR, PRR, MCUCR, bảng 6 chế độ ngủ, quy tắc tắt ADEN trước PRADC và khoá 4 chu kỳ BODS.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức dòng ESP32 (Espressif)</span><span class="lc-sub">Thông số điện năng chính thức của các chế độ Active, Modem-sleep, Light-sleep, Deep-sleep, Hibernation và sơ đồ chân RTC GPIO trên ESP32.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu lập trình ESP-IDF (Espressif ESP32)</span><span class="lc-sub">Hướng dẫn API Sleep Modes chính thức: esp_sleep_enable_timer_wakeup(), đánh thức ext0/ext1, bộ nhớ RTC_DATA_ATTR và giữ chân gpio_hold_en() / gpio_deep_sleep_hold_en().</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi ESP32 (không cần đăng nhập)</span><span class="lc-sub">Chạy trực tiếp Sketch A trên trình duyệt để quan sát ESP32 khởi động lại từ Deep Sleep, gom mẫu RTC_DATA_ATTR và thức dậy bằng Timer hay nút GPIO 33.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Chạy trực tiếp Sketch B trên trình duyệt để thử ATmega328P Power-down đánh thức bằng WDT Chỉ Ngắt (~4 s), nút INT0 mức LOW và chuỗi nguyên tử SEI + SLEEP.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Lab 7: A battery door sensor, from GPIO to sleep + 🛠 Project milestone 7|||7.6 — 🧪 Lab 7: Cảm biến cửa chạy pin, từ GPIO tới ngủ tiết kiệm + 🛠 Mốc dự án 7",
      slug: "emb-7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Năm thử thách ĐỎ rồi XANH ôn cả chương 7 (dòng GPIO, timer và PWM, ngắt và bộ đệm vòng, watchdog, chế độ ngủ và tuổi thọ pin), ghép thành một cảm biến cửa chạy pin trên Wokwi, rồi áp vào đề tài dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Lab + Project milestone 7</span>
<h2>You build a battery-powered door sensor: a steady beat, short interrupts, a self-rescuing watchdog and sleep done right</h2>
<p class="lead">Five challenges review the whole of chapter 7: the electrical limits of a GPIO pin (7.1), timers and PWM (7.2), interrupts and ring buffers (7.3), the watchdog (7.4), and sleep modes with battery life (7.5). Each challenge runs RED first and you fix it until GREEN. Then you join the five pieces into one device that runs on your laptop, put it on a simulated Arduino UNO, and do Project milestone 7.</p>
<p>You have already blinked a LED with <code>millis()</code> (↪ Already learned in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a>), caught a button with an external interrupt (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a>) and debounced it (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4</a>). There the device sat on a USB cable, so power was never something to budget. This lab changes the rules: the device runs on a battery and nobody stands next to it to press reset, so every microamp, every hang and every interrupt that cuts in needs a plan. The method is the same as the chapter 6 lab (↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-7-lab">lesson 6.7</a>): logic lives in separate files, tests run on the laptop, and the hardware is a thin replaceable layer.</p>

<h3>🎯 Context and brief: a wireless battery door sensor</h3>
<p>A made-up scenario for learning. You live in a rented room (or a dorm) and want to know whether the door is opened while you are away. You build a small box stuck on the door frame: a switch (a push button in the simulator) reports the door opening, a LED blinks to show the box got the signal, a dim status LED shows the box is alive, and a "radio" (here only a fake task) sends the news out. The box runs on a battery, so it must sleep almost all of the time.</p>
<p><strong>The "customer" requirements</strong> (each line becomes at least one test case):</p>
<ol>
<li><strong>GPIO (7.1):</strong> the indicator LED runs from 5 V, a red LED drops about 2 V, current 10 mA: compute the resistor, then pick a standard value. A 30 mA buzzer must not hang straight on a pin. The total current of each pin group must stay inside the datasheet limit.</li>
<li><strong>Timer and PWM (7.2):</strong> a 100 ms beat produced by hardware Timer1, not by counting in a loop. A dim status LED at 10 %: the pulse width must be right; 0 % must switch off completely, with no tiny pulse left.</li>
<li><strong>Interrupts (7.3):</strong> the ISR (interrupt service routine) does only two very short things: a 50 ms debounce lockout and writing the timestamp into a queue. The main loop prints and processes. When the queue is full, drop the event and count the drops.</li>
<li><strong>Watchdog (7.4):</strong> if nobody feeds it for 2 seconds, the chip resets itself. Feed only when all three tasks (sensor, radio, user interface) report alive. Three resets in a row means safe mode, which no longer requires the radio.</li>
<li><strong>Sleep (7.5):</strong> sleep when idle, but never "oversleep" when a button press has just happened. Compute the shortest reporting period that keeps the battery alive for at least 365 days.</li>
<li>No <code>delay()</code>, no Serial printing inside an ISR, no dynamic allocation.</li>
<li>The logic must run and be testable on a laptop, no board needed.</li>
</ol>
<p><strong>What does the box do at each moment?</strong> Most of the time it sleeps. Two things wake it: the button interrupt (at any moment) and the 100 ms beat of Timer1. Each time it wakes, it handles the queue, reports alive to the watchdog and goes back to sleep.</p>
<div class="callout warn"><p><strong>Which sleep, which number?</strong> The 5 µA used for the battery maths in challenge 5 is <em>Power-down</em> sleep woken by the button interrupt or the WDT (no Timer1, no <code>millis()</code>). The sketch in 🔌 sleeps in IDLE with a 100 ms Timer1 beat only so you can watch the logic; its real current is a few mA (see the 🔌 section), so the Wokwi sketch does <em>not</em> reach the battery figures of challenge 5. Measure the real thing with a current meter.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">SLEEP (idle)</span><span class="lz-d">CPU stopped, peripherals still running. Waiting for an interrupt.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">INTERRUPT wakes it</span><span class="lz-d">Button: the ISR writes the time into the queue. Timer1: the ISR sets a beat flag.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">HANDLE in the loop</span><span class="lz-d">Drain the queue, print, blink the LED. Each task reports alive.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">FEED if complete</span><span class="lz-d">Only when all three bits are set may <code>wdt_reset()</code> run. If one is missing, let the watchdog reset the chip.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">SLEEP again, safely</span><span class="lz-d">Disable interrupts, check for work, then enable interrupts and sleep back to back.</span></div>
</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">sketch.ino</span><span class="lz-v">Knows which pin is which, the Timer1 registers, <code>wdt_enable</code>, the sleep instruction (🔌 simulator).</span></div>
  <div class="lz-layer"><span class="lz-k">c2.h · c3.h · c4.h</span><span class="lz-v">Pure C logic: timer and PWM maths, the interrupt queue, watchdog attendance and the boot decision (challenges 2, 3, 4).</span></div>
  <div class="lz-layer"><span class="lz-k">c1.h · c5.h</span><span class="lz-v">Design maths: resistors, pin groups, average current, battery life, the going-to-sleep rule (challenges 1, 5).</span></div>
  <div class="lz-layer"><span class="lz-k">check.h · 0N-test.c</span><span class="lz-v">The test suite that runs on the laptop. Do not touch.</span></div>
</div>
<p>The first diagram is <em>behaviour</em> (what the device does over time); the second is <em>structure</em> (where the code lives). Any function that can live outside <code>sketch.ino</code> can be tested on a laptop: that is what chapter 6 taught (↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>).</p>

<p>Picture a desk model: a small cardboard door frame, a tiny switch in the gap, a microcontroller board on a breadboard, two LEDs and a battery holder. In this lab you buy nothing: the simulator button replaces the door switch and LEDs replace the indicators.</p>
<div class="callout danger"><strong>Electrical and battery safety.</strong> This lab uses only low voltage or simulation. Buzzers, relays and motors are NOT wired straight to microcontroller pins: a pin tolerates only a small current, so large loads must go through a transistor or MOSFET with a flyback diode (lesson 7.1). If you later add a lamp or fan on 220 V mains, use only an enclosed, isolated relay module and have someone qualified guide you; wiring into a wall socket on your own can kill. Lithium cells (LiPo, Li-ion) can catch fire if shorted, charged wrongly or crushed: a real battery device needs a protection circuit and must never let the two terminals touch. Before touching a real board, touch a grounded metal object to discharge static electricity.</div>

<h3>🛠 Setup: folder, how to run, a few C notes</h3>
<p>You need a C compiler (the <code>cc</code> command; on macOS install the Xcode command-line tools, on Windows use WSL or MinGW). Create the folder <code>chay/emb-7-6-lab/</code> and save each piece of code below as a file named in its first comment line. The <code>0N-test.c</code> files are the test suites: <strong>do not edit</strong> them; you only fill in the <code>TODO</code> spots in the <code>cN.h</code> files. The first file is the shared test kit:</p>
<pre><code class="language-c">// check.h - tiny test kit shared by all challenges
#include &lt;stdio.h&gt;
static int n_pass = 0, n_all = 0;
#define CHECK(name, cond) do { int ok_ = (cond); n_all++; n_pass += ok_; &#92;
    printf("  %s  %s&#92;n", ok_ ? "XANH" : "ĐỎ  ", name); } while (0)
#define REPORT() (printf("KẾT QUẢ: %d/%d XANH&#92;n", n_pass, n_all), n_pass == n_all ? 0 : 1)</code></pre>
<p><code>#define</code> makes a macro: a piece of text pasted in before compiling. <code>CHECK(name, condition)</code> evaluates the condition, counts it, then prints GREEN (pass) or RED (fail) in Vietnamese as XANH or ĐỎ. <code>REPORT()</code> prints the summary and returns exit code 0 when every case passes and 1 otherwise; CI (Continuous Integration — a system that runs the tests on every push) relies on that exit code, as in lesson 6.6.</p>
<p>Run step by step, for example with challenge 1:</p>
<pre><code class="language-bash">cd chay/emb-7-6-lab
cc -std=c11 -Wall -O2 -o t1 01-test.c -lm &amp;&amp; ./t1                # run your code
cc -std=c11 -Wall -O2 -DLOI_GIAI -o t1 01-test.c -lm &amp;&amp; ./t1   # run the reference solution</code></pre>
<p>The flag <code>-DLOI_GIAI</code> turns on the <code>#ifdef LOI_GIAI</code> branch in the test file so it uses <code>c1-giai.h</code> instead of <code>c1.h</code>. The solution files are in the ✅ section at the end; do not open them before you try.</p>
<p>C syntax used in this lab, explained on the spot:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>static inline</code></span><span class="v">A small function written in a <code>.h</code> file: <code>inline</code> lets the compiler paste the body into the call site, and <code>static</code> stops duplicate-name errors when several files include it.</span></div>
  <div class="kv"><span class="k"><code>uint8_t</code>, <code>uint32_t</code></span><span class="v">Unsigned integers of fixed width: 8 bits (0..255), 32 bits (0..4294967295). On AVR a plain <code>int</code> is only 16 bits, so say the width (lesson 6.1).</span></div>
  <div class="kv"><span class="k"><code>x &amp; (RB_SIZE - 1u)</code></span><span class="v">With <code>RB_SIZE</code> = 8, <code>RB_SIZE - 1</code> = 7 = binary 111. ANDing with 7 keeps the low three bits, so <code>(7 + 1) &amp; 7</code> = 0: an index that wraps around without a division.</span></div>
  <div class="kv"><span class="k">unsigned difference <code>(uint32_t)(now - last)</code></span><span class="v">A 32-bit unsigned number "wraps around" at 2<sup>32</sup>. For example <code>30 - 4294967280</code> gives 46, not a negative number, so time comparisons stay right when <code>millis()</code> returns to 0.</span></div>
  <div class="kv"><span class="k"><code>volatile</code></span><span class="v">Tells the compiler a value can change out of sight (interrupts, hardware), so every use must re-read it from memory (lessons 6.1, 7.3).</span></div>
  <div class="kv"><span class="k">function pointer <code>typedef void (*Hook)(Cpu *)</code></span><span class="v"><code>Hook</code> is a type meaning "the address of a function taking <code>Cpu *</code>". A real function or a fake one can be assigned and called; challenge 5 uses it to inject an event at exactly the right moment.</span></div>
  <div class="kv"><span class="k"><code>_BV(b)</code></span><span class="v">A macro that ships with AVR, meaning <code>(1 &lt;&lt; b)</code>: the number with only bit <code>b</code> set.</span></div>
  <div class="kv"><span class="k"><code>__attribute__((section(".noinit")))</code></span><span class="v">Places a variable in a RAM area the start-up code does NOT clear to zero, so the value survives a watchdog reset (lesson 7.4).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "all GREEN means done".</strong> Look at the output of the empty code in the challenges: a few cases are still GREEN because an empty function happens to be right (for example the case where Vcc is not above Vf and the result must be 0). A test suite only proves the cases it tries. Run it once while the functions are empty to learn which cases truly catch a bug, then add cases of your own.</p></div>

<h3>1️⃣ Challenge 1 — GPIO electrically: resistor, how to drive a load, pin-group limits (lesson 7.1)</h3>
<p>Analogy: a microcontroller pin is a small tap on a big water main. The tap handles a small flow; to supply a whole garden you use that small tap to <em>open a big valve</em> (a transistor or MOSFET). A pin group is like the main breaker for a row of rooms: each room draws little, but add them up and the breaker still trips.</p>
<p><strong>Requirements</strong> — fill in four functions in <code>c1.h</code>:</p>
<ol>
<li><code>led_resistor_ohm</code>: R = (Vcc − Vf) / I. Inputs are in mV and µA, the result is in Ω, <em>rounded up</em> (rounding down would give more current than intended).</li>
<li><code>e12_ceil</code>: find the smallest standard <strong>E12</strong> resistor value (a series of 12 values per decade: 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820 Ω, then times 10) that is not smaller than the computed one. Parts shops sell only the standard values.</li>
<li><code>drive_for_load</code>: a load of at most 20 mA may connect straight to the pin; larger needs a transistor or MOSFET. The 20 mA is this course's safe rule (lesson 7.1); the 40 mA per pin in the datasheet is an <em>absolute maximum rating</em>, not a level to run at for long.</li>
<li><code>group_within</code>: is the total current of a pin group inside the group limit (ATmega328P datasheet: at most 100 mA sink per group, at most 150 mA source per group)?</li>
</ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Level 1 — each pin</div><div class="lz-nsub">Course rule: ≤ 20 mA. Datasheet: absolute maximum 40 mA. Compute with <code>led_resistor_ohm</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Level 2 — each pin group</div><div class="lz-nsub">Sink ≤ 100 mA; source ≤ 150 mA per group (see lesson 7.1). Check with <code>group_within</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Level 3 — the whole chip</div><div class="lz-nsub">The VCC and GND pins carry a total of 200 mA. For big loads use <code>drive_for_load</code> to move to a transistor.</div></div></div>
</div>
<pre><code class="language-c">// c1.h - CHALLENGE 1: fill the function bodies (empty now)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// LED current-limiting resistor (ohm), rounded UP: R = (Vcc - Vf) / I
static inline uint32_t led_resistor_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
    return 0;       // TODO
}

// Smallest standard E12 resistor value that is &gt;= ohm (from 100 Ω to 10 kΩ)
static inline uint32_t e12_ceil(uint32_t ohm) {
    return 0;       // TODO
}

typedef enum { DRIVE_DIRECT, DRIVE_TRANSISTOR } Drive;
// A load &lt;= 20 mA may connect straight to the pin; larger must go through a transistor or MOSFET
static inline Drive drive_for_load(uint16_t load_ma) {
    return DRIVE_DIRECT;    // TODO
}

// Is the total current of a pin group (array ma[n], in mA) within the limit?
static inline bool group_within(const uint8_t *ma, uint8_t n, uint16_t limit_ma) {
    return true;    // TODO
}</code></pre>
<pre><code class="language-c">// 01-test.c - test suite for challenge 1 (do not edit this file)
#include "check.h"
#ifdef LOI_GIAI
#include "c1-giai.h"
#else
#include "c1.h"
#endif

int main(void) {
    puts("== Thử thách 1: GPIO về mặt điện (bài 7.1) ==");
    CHECK("LED đỏ 5 V, Vf 2 V, 10 mA -&gt; 300 Ω", led_resistor_ohm(5000, 2000, 10000) == 300);
    CHECK("LED 3,3 V, Vf 2 V, 5 mA -&gt; 260 Ω", led_resistor_ohm(3300, 2000, 5000) == 260);
    CHECK("chia không hết thì làm tròn LÊN (7 mA -&gt; 429 Ω)", led_resistor_ohm(5000, 2000, 7000) == 429);
    CHECK("Vcc không lớn hơn Vf thì trả 0", led_resistor_ohm(1800, 2000, 10000) == 0);
    CHECK("E12 của 300 Ω là 330 Ω", e12_ceil(300) == 330);
    CHECK("E12 của đúng 330 Ω vẫn là 330 Ω", e12_ceil(330) == 330);
    CHECK("E12 của 331 Ω là 390 Ω", e12_ceil(331) == 390);
    CHECK("E12 của 429 Ω là 470 Ω; của 50 Ω là 100 Ω", e12_ceil(429) == 470 &amp;&amp; e12_ceil(50) == 100);
    CHECK("LED 10 mA, còi 30 mA, relay 70 mA chọn cách lái",
          drive_for_load(10) == DRIVE_DIRECT &amp;&amp; drive_for_load(20) == DRIVE_DIRECT &amp;&amp;
          drive_for_load(30) == DRIVE_TRANSISTOR &amp;&amp; drive_for_load(70) == DRIVE_TRANSISTOR);
    const uint8_t leds4[] = { 15, 15, 15, 15 };
    const uint8_t leds8[] = { 20, 20, 20, 20, 20, 20, 20, 20 };
    const uint8_t leds6[] = { 18, 18, 18, 18, 18, 18 };
    CHECK("4 LED x 15 mA = 60 mA nằm trong nhóm 100 mA", group_within(leds4, 4, 100));
    CHECK("8 LED x 20 mA = 160 mA vượt nhóm cấp dòng 150 mA", !group_within(leds8, 8, 150));
    CHECK("6 LED x 18 mA = 108 mA vượt nhóm hút dòng 100 mA", !group_within(leds6, 6, 100));

    uint32_t r = e12_ceil(led_resistor_ohm(5000, 2000, 10000));
    printf("minh hoạ: R chuẩn = %u Ω -&gt; dòng thật = %.2f mA&#92;n", (unsigned)r, r ? (5.0 - 2.0) / r * 1000.0 : 0.0);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 1: GPIO về mặt điện (bài 7.1) ==
  ĐỎ    LED đỏ 5 V, Vf 2 V, 10 mA -&gt; 300 Ω
  ĐỎ    LED 3,3 V, Vf 2 V, 5 mA -&gt; 260 Ω
  ĐỎ    chia không hết thì làm tròn LÊN (7 mA -&gt; 429 Ω)
  XANH  Vcc không lớn hơn Vf thì trả 0
  ĐỎ    E12 của 300 Ω là 330 Ω
  ĐỎ    E12 của đúng 330 Ω vẫn là 330 Ω
  ĐỎ    E12 của 331 Ω là 390 Ω
  ĐỎ    E12 của 429 Ω là 470 Ω; của 50 Ω là 100 Ω
  ĐỎ    LED 10 mA, còi 30 mA, relay 70 mA chọn cách lái
  XANH  4 LED x 15 mA = 60 mA nằm trong nhóm 100 mA
  ĐỎ    8 LED x 20 mA = 160 mA vượt nhóm cấp dòng 150 mA
  ĐỎ    6 LED x 18 mA = 108 mA vượt nhóm hút dòng 100 mA
minh hoạ: R chuẩn = 0 Ω -&gt; dòng thật = 0.00 mA
KẾT QUẢ: 2/12 XANH</div>
<p>The example in the code uses assumptions: a red LED drops about 2 V, a 5 V supply, a 10 mA current. With 3 V across the resistor and 10 mA, R = 3 V / 10 mA = 300 Ω, which is not in the E12 series, so pick 330 Ω. If you picked 270 Ω (smaller), the real current would be a bit above 10 mA; with a LED that is often acceptable, but the safe rule is to round <em>up</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pin groups add up.</strong> Eight LEDs at 20 mA each: every pin is "valid" at level 1, yet the total of 160 mA exceeds the 150 mA source limit of the group. Six LEDs sinking 18 mA each also exceed the 100 mA sink limit. The result is not instant smoke: exceeding a group limit means out-of-spec operation: pin voltages sag, the chip runs hotter and its lifetime and reliability drop; the outcome cannot be predicted. How to avoid it: spread the LEDs over two port groups, lower the current per LED, or use a transistor or a dedicated LED-driver IC.</p></div>

<h3>2️⃣ Challenge 2 — Timer and PWM: compute prescaler, TOP and pulse width (lesson 7.2)</h3>
<p>Analogy: a timer is a self-flipping hourglass. The <strong>prescaler</strong> trades small grains for big grains: divide by 64 means wait 64 clock ticks before counting up by 1. <strong>TOP</strong> is the "full" mark of the hourglass: when the count reaches it the glass flips and reports once.</p>
<p><strong>Requirements</strong> — fill in three functions in <code>c2.h</code>:</p>
<ol>
<li><code>ctc_top</code>: in CTC mode (Clear Timer on Compare match) TOP = f_cpu / (prescaler × target frequency) − 1. Return −1 if it does not divide evenly (the real frequency would be off) or if TOP exceeds <code>top_max</code> (255 for an 8-bit timer, 65535 for a 16-bit timer).</li>
<li><code>pick_prescaler</code>: try the prescalers {1, 8, 64, 256, 1024} from small to large and return the first that gives a valid TOP. A smaller prescaler gives finer resolution.</li>
<li><code>pwm8_fast</code>: 8-bit Fast PWM, non-inverting. <strong>OCR</strong> (Output Compare Register) is the number the counter is compared with; the real duty = (OCR + 1) / 256. So <strong>OCR = 0 still leaves one high tick</strong> (0.39 %); to switch off completely you must disconnect PWM and force the pin low; for 100 % force it high.</li>
</ol>
<pre><code class="language-c">// c2.h - CHALLENGE 2: fill the function bodies (empty now)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// CTC mode: TOP = f_cpu / (presc * f_hz) - 1. Return -1 if it does not divide evenly
// or TOP &gt; top_max (255 for an 8-bit timer, 65535 for a 16-bit timer).
static inline int32_t ctc_top(uint32_t f_cpu, uint16_t presc, uint32_t f_hz, uint32_t top_max) {
    return -1;      // TODO
}

// Pick the SMALLEST prescaler in {1, 8, 64, 256, 1024} that gives a valid TOP. Return 0 if none.
static inline uint16_t pick_prescaler(uint32_t f_cpu, uint32_t f_hz, uint32_t top_max) {
    return 0;       // TODO
}

// Non-inverting 8-bit Fast PWM setup for a duty cycle given in percent.
typedef struct { bool pwm_on; bool level; uint8_t ocr; } PwmCfg;
static inline PwmCfg pwm8_fast(uint8_t percent) {
    PwmCfg c = { false, false, 0 };
    return c;       // TODO
}</code></pre>
<pre><code class="language-c">// 02-test.c - test suite for challenge 2 (do not edit this file)
#include "check.h"
#ifdef LOI_GIAI
#include "c2-giai.h"
#else
#include "c2.h"
#endif

int main(void) {
    puts("== Thử thách 2: timer và PWM (bài 7.2) ==");
    const uint32_t F = 16000000u;
    CHECK("CTC 1 kHz, bộ chia 64: TOP = 249", ctc_top(F, 64, 1000, 255) == 249);
    CHECK("CTC 1 Hz, bộ chia 8: TOP quá lớn cho 16 bit", ctc_top(F, 8, 1, 65535) == -1);
    CHECK("CTC 1 Hz, bộ chia 256: TOP = 62499", ctc_top(F, 256, 1, 65535) == 62499);
    CHECK("3 kHz với bộ chia 64 không chia hết", ctc_top(F, 64, 3000, 255) == -1);
    CHECK("timer 8 bit, 1 kHz chọn bộ chia 64", pick_prescaler(F, 1000, 255) == 64);
    CHECK("timer 16 bit, 10 Hz chọn bộ chia 64 (TOP 24999)",
          pick_prescaler(F, 10, 65535) == 64 &amp;&amp; ctc_top(F, 64, 10, 65535) == 24999);
    CHECK("timer 8 bit, 100 Hz không có bộ chia chính xác", pick_prescaler(F, 100, 255) == 0);
    CHECK("timer 16 bit, 100 Hz chọn bộ chia 8", pick_prescaler(F, 100, 65535) == 8);
    PwmCfg z = pwm8_fast(0), h = pwm8_fast(100), m = pwm8_fast(50);
    CHECK("0 % tắt hẳn PWM, ép mức thấp", !z.pwm_on &amp;&amp; !z.level);
    CHECK("100 % tắt PWM, ép mức cao", !h.pwm_on &amp;&amp; h.level);
    CHECK("50 % -&gt; OCR = 127", m.pwm_on &amp;&amp; m.ocr == 127);
    CHECK("25 % -&gt; OCR = 63; 1 % -&gt; OCR = 2",
          pwm8_fast(25).pwm_on &amp;&amp; pwm8_fast(25).ocr == 63 &amp;&amp; pwm8_fast(1).ocr == 2);
    CHECK("percent &gt; 100 kẹp về 100 %", pwm8_fast(200).level &amp;&amp; !pwm8_fast(200).pwm_on);

    puts("minh hoạ: phần trăm -&gt; OCR -&gt; duty thật = (OCR+1)/256");
    const uint8_t ps[] = { 1, 10, 25, 50, 75, 99 };
    for (int i = 0; i &lt; 6; i++) {
        PwmCfg c = pwm8_fast(ps[i]);
        printf("  %3u %% -&gt; OCR=%3u -&gt; %.2f %%&#92;n", ps[i], c.ocr, (c.ocr + 1) * 100.0 / 256.0);
    }
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 2: timer và PWM (bài 7.2) ==
  ĐỎ    CTC 1 kHz, bộ chia 64: TOP = 249
  XANH  CTC 1 Hz, bộ chia 8: TOP quá lớn cho 16 bit
  ĐỎ    CTC 1 Hz, bộ chia 256: TOP = 62499
  XANH  3 kHz với bộ chia 64 không chia hết
  ĐỎ    timer 8 bit, 1 kHz chọn bộ chia 64
  ĐỎ    timer 16 bit, 10 Hz chọn bộ chia 64 (TOP 24999)
  XANH  timer 8 bit, 100 Hz không có bộ chia chính xác
  ĐỎ    timer 16 bit, 100 Hz chọn bộ chia 8
  XANH  0 % tắt hẳn PWM, ép mức thấp
  ĐỎ    100 % tắt PWM, ép mức cao
  ĐỎ    50 % -&gt; OCR = 127
  ĐỎ    25 % -&gt; OCR = 63; 1 % -&gt; OCR = 2
  ĐỎ    percent &gt; 100 kẹp về 100 %
minh hoạ: phần trăm -&gt; OCR -&gt; duty thật = (OCR+1)/256
    1 % -&gt; OCR=  0 -&gt; 0.39 %
   10 % -&gt; OCR=  0 -&gt; 0.39 %
   25 % -&gt; OCR=  0 -&gt; 0.39 %
   50 % -&gt; OCR=  0 -&gt; 0.39 %
   75 % -&gt; OCR=  0 -&gt; 0.39 %
   99 % -&gt; OCR=  0 -&gt; 0.39 %
KẾT QUẢ: 4/13 XANH</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "0 % but the LED still glows".</strong> With 8-bit Fast PWM, writing OCR = 0 still produces a pulse 1/256 of the period wide. A LED shows that faint light in a dark room, or a motor creeps slightly. Your <code>pwm8_fast</code> must return <code>pwm_on = false</code> at 0 % and 100 %. The details are in lesson 7.2.</p></div>

<h3>3️⃣ Challenge 3 — A short ISR and a ring buffer (lesson 7.3)</h3>
<p>Analogy: an ISR is a doorbell. When someone rings, the doorman does <em>one thing</em>: writes the time in a notebook and goes back to his post. The landlady (the main loop) reads the notebook later and deals with each visitor. A <strong>ring buffer</strong> is a notebook with 8 lines: after the last line you start again at the first, as long as you do not overwrite what the landlady has not read.</p>
<p><strong>Requirements</strong> — fill in four functions in <code>c3.h</code>:</p>
<ol>
<li><code>rb_push</code> (called by the ISR): write into slot <code>head</code>, and only then move <code>head</code>. If full, increment <code>dropped</code> and return <code>false</code>. One slot is kept empty to tell "full" (<code>head + 1 == tail</code>) from "empty" (<code>head == tail</code>), so the real capacity is 7.</li>
<li><code>rb_pop</code> (called by the loop): read slot <code>tail</code>, and only then move <code>tail</code>.</li>
<li><code>rb_count</code>: the number of waiting items, correct even after the indexes have wrapped.</li>
<li><code>isr_on_press</code>: drop an edge that comes less than 50 ms after the last valid one; otherwise queue the timestamp. The time subtraction must be an <em>unsigned</em> difference.</li>
</ol>
<p>Why is <code>head</code> written only by the ISR and <code>tail</code> only by the loop? Each variable has <em>one writer</em>, so no interrupts need to be disabled while pushing and popping (this is the "lock-free" queue of lesson 7.3). It is also why we write the data <em>first</em> and only then "publish" it with the index.</p>
<pre><code class="language-c">// c3.h - CHALLENGE 3: fill the function bodies (empty now)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define RB_SIZE 8u                     // a power of 2: indexes wrap with an AND
#define LOCKOUT_MS 50u                 // after a valid press, ignore every edge for 50 ms

// Ring buffer: the ISR writes only head, the main loop writes only tail
typedef struct {
    volatile uint8_t head, tail;
    volatile uint32_t buf[RB_SIZE];
    uint16_t dropped;                  // counts events dropped because the queue was full
} Ring;

// Called by the ISR: put v in the queue. If full, increment dropped and return false.
static inline bool rb_push(Ring *r, uint32_t v) {
    return false;   // TODO
}

// Called by the loop: take the oldest item into *v. If empty, return false.
static inline bool rb_pop(Ring *r, uint32_t *v) {
    return false;   // TODO
}

// Number of items waiting in the queue
static inline uint8_t rb_count(const Ring *r) {
    return 0;       // TODO
}

// Button: the ISR debounces with a 50 ms lockout, then queues the timestamp
typedef struct { Ring q; uint32_t last_ms; bool seen; } PressQ;
static inline bool isr_on_press(PressQ *p, uint32_t now_ms) {
    return false;   // TODO: drop edges &lt; 50 ms after the previous valid one; the time difference MUST be unsigned
}</code></pre>
<pre><code class="language-c">// 03-test.c - test suite for challenge 3 (do not edit this file)
#include "check.h"
#ifdef LOI_GIAI
#include "c3-giai.h"
#else
#include "c3.h"
#endif

int main(void) {
    puts("== Thử thách 3: ISR ngắn và bộ đệm vòng (bài 7.3) ==");
    Ring r = {0};
    uint32_t v = 0;
    CHECK("hàng đợi rỗng: pop trả false", !rb_pop(&amp;r, &amp;v) &amp;&amp; rb_count(&amp;r) == 0);
    int pushed = 0;
    for (uint32_t i = 1; i &lt;= 7; i++) pushed += rb_push(&amp;r, i * 10);
    CHECK("nhận đúng 7 phần tử (sức chứa = RB_SIZE - 1)", pushed == 7 &amp;&amp; rb_count(&amp;r) == 7);
    CHECK("phần tử thứ 8 bị bỏ, dropped = 1", !rb_push(&amp;r, 80) &amp;&amp; r.dropped == 1 &amp;&amp; rb_count(&amp;r) == 7);
    bool fifo = true;
    for (uint32_t i = 1; i &lt;= 3; i++) fifo = fifo &amp;&amp; rb_pop(&amp;r, &amp;v) &amp;&amp; v == i * 10;
    CHECK("lấy ra đúng thứ tự vào trước ra trước", fifo &amp;&amp; rb_count(&amp;r) == 4);
    for (uint32_t i = 100; i &lt; 103; i++) rb_push(&amp;r, i);        // indexes wrap around the boundary
    uint32_t seq[8]; int n = 0;
    while (rb_pop(&amp;r, &amp;v) &amp;&amp; n &lt; 8) seq[n++] = v;
    CHECK("sau khi quay vòng chỉ số, thứ tự vẫn đúng",
          n == 7 &amp;&amp; seq[0] == 40 &amp;&amp; seq[3] == 70 &amp;&amp; seq[4] == 100 &amp;&amp; seq[6] == 102);

    PressQ p = {{0}, 0, false};
    const uint32_t bounce[] = { 1000, 1002, 1005, 1011, 1019, 1300, 1304 };
    int acc = 0;
    for (int i = 0; i &lt; 7; i++) acc += isr_on_press(&amp;p, bounce[i]);
    CHECK("7 cạnh dội của 2 lần nhấn -&gt; 2 sự kiện", acc == 2 &amp;&amp; rb_count(&amp;p.q) == 2);
    CHECK("thời điểm trong hàng đợi là 1000 và 1300",
          rb_pop(&amp;p.q, &amp;v) &amp;&amp; v == 1000 &amp;&amp; rb_pop(&amp;p.q, &amp;v) &amp;&amp; v == 1300);

    PressQ w = {{0}, 0, false};
    const uint32_t wrap[] = { 4294967280u, 4294967290u, 30u, 40u };   // millis() wrapping past 2^32
    int accw = 0;
    for (int i = 0; i &lt; 4; i++) accw += isr_on_press(&amp;w, wrap[i]);
    CHECK("millis quay vòng: 10 ms và 46 ms bị khóa, 56 ms được nhận", accw == 2);

    PressQ f = {{0}, 0, false};
    int accf = 0;
    for (uint32_t i = 0; i &lt; 12; i++) accf += isr_on_press(&amp;f, i * 60u);
    CHECK("12 lần nhấn hợp lệ khi vòng lặp chưa lấy: 7 vào, 5 rơi", accf == 7 &amp;&amp; f.q.dropped == 5);
    printf("minh hoạ: sau cơn dồn, hàng đợi giữ %u mục, đã bỏ %u mục&#92;n", (unsigned)rb_count(&amp;f.q), (unsigned)f.q.dropped);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 3: ISR ngắn và bộ đệm vòng (bài 7.3) ==
  XANH  hàng đợi rỗng: pop trả false
  ĐỎ    nhận đúng 7 phần tử (sức chứa = RB_SIZE - 1)
  ĐỎ    phần tử thứ 8 bị bỏ, dropped = 1
  ĐỎ    lấy ra đúng thứ tự vào trước ra trước
  ĐỎ    sau khi quay vòng chỉ số, thứ tự vẫn đúng
  ĐỎ    7 cạnh dội của 2 lần nhấn -&gt; 2 sự kiện
  ĐỎ    thời điểm trong hàng đợi là 1000 và 1300
  ĐỎ    millis quay vòng: 10 ms và 46 ms bị khóa, 56 ms được nhận
  ĐỎ    12 lần nhấn hợp lệ khi vòng lặp chưa lấy: 7 vào, 5 rơi
minh hoạ: sau cơn dồn, hàng đợi giữ 0 mục, đã bỏ 0 mục
KẾT QUẢ: 1/9 XANH</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing times with a plain comparison.</strong> Writing <code>now &gt; last + 50</code> is right until the day <code>millis()</code> returns to 0 (about 49.7 days). Then <code>last + 50</code> may overflow or <code>now</code> is smaller than <code>last</code>, the device misses the first press after the boundary, and the bug is almost impossible to reproduce at your desk. The millis wrap-around case in <code>03-test.c</code> was written to catch exactly that.</p></div>

<h3>4️⃣ Challenge 4 — Watchdog: task attendance and safe mode (lesson 7.4)</h3>
<p>Analogy: the watchdog barks — that is, resets the chip — if nobody feeds it within 2 seconds. Feeding at random makes the dog useless: if anyone in the house may put a hand out to feed it, then when one person is stuck in a room the dog is still full and the house still looks "quiet". The right way is an <strong>attendance sheet</strong>: the teacher lets the class go only when all three students have called out "present".</p>
<p><strong>Requirements</strong> — fill in five functions in <code>c4.h</code>:</p>
<ol>
<li><code>hb_alive</code>: a task reports alive by setting its own bit.</li>
<li><code>hb_try_feed</code>: return <code>true</code> only when every required bit is set, and clear the sheet so the next round counts from scratch.</li>
<li><code>hb_missing</code>: which required bit is not set — so you can write "who died" in the log.</li>
<li><code>boot_decide</code>: after each boot, look at the reset cause. Three WDT resets in a row return <code>BOOT_SAFE</code>. Power-on or the reset button sets the counter to 0. A brown-out (supply voltage dip) is not a software fault, so it neither increments nor clears the counter. The 8-bit counter must not overflow.</li>
<li><code>boot_stable</code>: after running stably long enough, clear the counter.</li>
</ol>
<pre><code class="language-c">// c4.h - CHALLENGE 4: fill the function bodies (empty now)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define TASK_SENSE 0x01u
#define TASK_RADIO 0x02u
#define TASK_UI    0x04u
#define TASK_ALL   0x07u

// "Attendance sheet": each task reports alive by setting its own bit
typedef struct { uint8_t seen; uint8_t required; } Heartbeat;

// A task reports alive
static inline void hb_alive(Heartbeat *h, uint8_t task_bit) {
    // TODO
}

// Return true only when EVERY required task has reported alive (only then may the dog be fed),
// and clear the sheet so the next round starts counting from zero.
static inline bool hb_try_feed(Heartbeat *h) {
    return true;    // TODO
}

// Which task is still missing? (bits that are required but not seen)
static inline uint8_t hb_missing(const Heartbeat *h) {
    return 0;       // TODO
}

typedef enum { RC_POWER_ON, RC_EXTERNAL, RC_BROWNOUT, RC_WDT } ResetCause;
typedef enum { BOOT_NORMAL, BOOT_SAFE } BootMode;
typedef struct { uint8_t streak; } BootRec;     // number of CONSECUTIVE WDT resets (kept across reset)

// After every boot: decide the mode. Three WDT resets in a row means safe mode.
// Power-on / reset button: counter back to 0. Brown-out keeps the counter (see the brief).
static inline BootMode boot_decide(BootRec *r, ResetCause c) {
    return BOOT_NORMAL;     // TODO
}

// Ran stably for long enough: clear the counter
static inline void boot_stable(BootRec *r) {
    // TODO
}</code></pre>
<pre><code class="language-c">// 04-test.c - test suite for challenge 4 (do not edit this file)
#include "check.h"
#ifdef LOI_GIAI
#include "c4-giai.h"
#else
#include "c4.h"
#endif

int main(void) {
    puts("== Thử thách 4: watchdog và hồi phục (bài 7.4) ==");
    Heartbeat h = { 0, TASK_ALL };
    hb_alive(&amp;h, TASK_SENSE); hb_alive(&amp;h, TASK_UI);
    CHECK("thiếu RADIO: chưa được cho chó ăn", !hb_try_feed(&amp;h));
    CHECK("hb_missing chỉ ra đúng RADIO", hb_missing(&amp;h) == TASK_RADIO);
    hb_alive(&amp;h, TASK_RADIO);
    CHECK("đủ 3 tác vụ: được cho ăn", hb_try_feed(&amp;h));
    CHECK("sau khi ăn, bảng điểm danh được xóa", h.seen == 0 &amp;&amp; !hb_try_feed(&amp;h));
    hb_alive(&amp;h, TASK_SENSE); hb_alive(&amp;h, TASK_SENSE); hb_alive(&amp;h, TASK_SENSE);
    CHECK("báo sống một tác vụ nhiều lần vẫn chỉ là một bit", h.seen == TASK_SENSE);
    Heartbeat safe = { TASK_SENSE | TASK_UI, TASK_SENSE | TASK_UI };
    hb_alive(&amp;safe, TASK_SENSE); hb_alive(&amp;safe, TASK_UI);
    CHECK("chế độ an toàn không đòi RADIO", hb_try_feed(&amp;safe));

    BootRec r = { 0 };
    CHECK("cấp điện: bình thường, đếm 0", boot_decide(&amp;r, RC_POWER_ON) == BOOT_NORMAL &amp;&amp; r.streak == 0);
    BootMode m1 = boot_decide(&amp;r, RC_WDT), m2 = boot_decide(&amp;r, RC_WDT);
    CHECK("WDT lần 1 và 2: vẫn bình thường", m1 == BOOT_NORMAL &amp;&amp; m2 == BOOT_NORMAL &amp;&amp; r.streak == 2);
    CHECK("WDT lần 3: vào chế độ an toàn", boot_decide(&amp;r, RC_WDT) == BOOT_SAFE &amp;&amp; r.streak == 3);
    CHECK("WDT lần 4 vẫn an toàn, đếm không tràn", boot_decide(&amp;r, RC_WDT) == BOOT_SAFE);
    CHECK("brown-out không xóa, không tăng đếm", boot_decide(&amp;r, RC_BROWNOUT) == BOOT_SAFE &amp;&amp; r.streak == 4);
    CHECK("cấp điện lại: về bình thường", boot_decide(&amp;r, RC_POWER_ON) == BOOT_NORMAL &amp;&amp; r.streak == 0);
    boot_decide(&amp;r, RC_WDT); boot_stable(&amp;r);
    CHECK("chạy ổn định xóa đếm, WDT kế tiếp là lần 1", r.streak == 0 &amp;&amp; boot_decide(&amp;r, RC_WDT) == BOOT_NORMAL &amp;&amp; r.streak == 1);
    BootRec big = { 255 };
    boot_decide(&amp;big, RC_WDT);
    CHECK("đếm 255 không tràn về 0", big.streak == 255);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 4: watchdog và hồi phục (bài 7.4) ==
  ĐỎ    thiếu RADIO: chưa được cho chó ăn
  ĐỎ    hb_missing chỉ ra đúng RADIO
  XANH  đủ 3 tác vụ: được cho ăn
  ĐỎ    sau khi ăn, bảng điểm danh được xóa
  ĐỎ    báo sống một tác vụ nhiều lần vẫn chỉ là một bit
  XANH  chế độ an toàn không đòi RADIO
  XANH  cấp điện: bình thường, đếm 0
  ĐỎ    WDT lần 1 và 2: vẫn bình thường
  ĐỎ    WDT lần 3: vào chế độ an toàn
  ĐỎ    WDT lần 4 vẫn an toàn, đếm không tràn
  ĐỎ    brown-out không xóa, không tăng đếm
  XANH  cấp điện lại: về bình thường
  ĐỎ    chạy ổn định xóa đếm, WDT kế tiếp là lần 1
  XANH  đếm 255 không tràn về 0
KẾT QUẢ: 5/14 XANH</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — feeding the dog inside the timer ISR.</strong> The timer ISR keeps running even when the main loop is frozen solid; if <code>wdt_reset()</code> lives there, the dog is always full and the device hangs forever with nobody noticing (demo 02 of lesson 7.4 ran exactly this situation). Feeding must happen in the main loop, only when every task reports alive, as your <code>hb_try_feed</code> does.</p></div>

<h3>5️⃣ Challenge 5 — Sleeping correctly and battery life (lesson 7.5)</h3>
<p>Analogy: the battery is a water tank; the average current is the leak rate. A device that sleeps almost all the time leaks very slowly, but each wake-up uses a lot of water, so the <em>wake-up period</em> decides when the tank runs dry. "Oversleeping" is like setting an alarm after the bell has already rung: the event arrives just as you are getting ready for bed, and you fall asleep and miss it.</p>
<p><strong>Requirements</strong> — fill in four functions in <code>c5.h</code> (the CPU model at the end of the file is given; do not edit it):</p>
<ol>
<li><code>avg_current_ua</code>: average current = (awake current × awake time + sleep current × sleep time) / period. If the awake time is longer than the period, clamp it to the period.</li>
<li><code>battery_days</code>: days = capacity (mAh) × 1000 / (average current + self-discharge current, µA) / 24. If the total current is 0, return 0 instead of dividing by zero.</li>
<li><code>min_period_s</code>: try periods of 1, 2, 3 … seconds and return the first period whose battery life reaches the target number of days; return 0 if there is none.</li>
<li><code>try_sleep</code>: go to sleep without "oversleeping". The right order: <code>cli</code> (disable interrupts) → check the flag → if there is no work yet, <code>cpu_sei_sleep</code> (enable interrupts and sleep back to back); otherwise re-enable interrupts without sleeping. The sample code in the file is the <em>wrong</em> way: it checks the flag while interrupts are on and only then sleeps.</li>
</ol>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">WRONG</span><span class="lz-t">Check flag → (button press happens!) → sleep</span><span class="lz-d">The ISR has already run and set the flag, but the sleep instruction still executes. The CPU sleeps with the flag set and nobody reads it.</span></div>
  <div class="lz-step"><span class="lz-k">RIGHT</span><span class="lz-t">cli → check flag → (press happens: only REMEMBERED) → sei + sleep</span><span class="lz-d">The interrupt cannot run yet because interrupts are off. The moment they are re-enabled the pending interrupt runs and the CPU wakes. Nothing is missed.</span></div>
</div>
<pre><code class="language-c">// c5.h - CHALLENGE 5: fill the function bodies (empty now)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Average current (µA) of a device that wakes for active_ms every period_ms and sleeps the rest
static inline double avg_current_ua(double sleep_ua, double active_ua, double active_ms, double period_ms) {
    return 0.0;     // TODO
}

// Battery life in DAYS: capacity (mAh) / (average current + self-discharge current) (µA)
static inline double battery_days(double cap_mah, double avg_ua, double self_ua) {
    return 0.0;     // TODO
}

// SHORTEST reporting period (seconds, try 1 to 86400) so the battery lasts &gt;= target_days. Return 0 if none.
static inline uint32_t min_period_s(double cap_mah, double sleep_ua, double active_ua, double active_ms,
                                    double self_ua, double target_days) {
    return 0;       // TODO
}

// ---- Simple CPU model for the "oversleeping" part (do NOT edit this part) ----
typedef struct { bool irq_en, pending, asleep, flag; } Cpu;
typedef void (*Hook)(Cpu *);
static inline void cpu_event(Cpu *c) {          // a button press can happen at any moment
    if (c-&gt;irq_en) { c-&gt;flag = true; c-&gt;asleep = false; }   // interrupts on: the ISR runs at once and sets the flag
    else c-&gt;pending = true;                     // interrupts off: the hardware holds a pending flag
}
static inline void cpu_sleep(Cpu *c) { c-&gt;asleep = true; }  // a lone SLEEP instruction
static inline void cpu_sei_sleep(Cpu *c) {      // the SEI + SLEEP pair, back to back
    c-&gt;irq_en = true;
    if (c-&gt;pending) { c-&gt;flag = true; c-&gt;pending = false; c-&gt;asleep = false; }  // a flag is pending: wake up at once
    else c-&gt;asleep = true;
}

// Go to sleep safely. 'giua' simulates an event arriving RIGHT AFTER the flag check. Return true if the CPU is still asleep.
static inline bool try_sleep(Cpu *c, Hook giua) {
    // TODO: use cli -&gt; check c-&gt;flag -&gt; (if not set) cpu_sei_sleep; otherwise re-enable interrupts
    if (!c-&gt;flag) { if (giua) giua(c); cpu_sleep(c); }     // WRONG PATTERN: goes to sleep with interrupts still enabled
    return c-&gt;asleep;
}</code></pre>
<pre><code class="language-c">// 05-test.c - test suite for challenge 5 (do not edit this file)
#include "check.h"
#include &lt;math.h&gt;
#ifdef LOI_GIAI
#include "c5-giai.h"
#else
#include "c5.h"
#endif

static void nut_den_giua(Cpu *c) { cpu_event(c); }

int main(void) {
    puts("== Thử thách 5: ngủ và tuổi thọ pin (bài 7.5) ==");
    // Assumptions: sleep 5 µA, awake 15 mA (15000 µA) for 40 ms, 1000 mAh battery, self-discharge 1 µA
    double avg60 = avg_current_ua(5.0, 15000.0, 40.0, 60000.0);
    CHECK("dòng trung bình, chu kỳ 60 s ≈ 15,00 µA", fabs(avg60 - 15.0) &lt; 0.01);
    CHECK("không ngủ (thức cả chu kỳ) = dòng thức", fabs(avg_current_ua(5.0, 15000.0, 60000.0, 60000.0) - 15000.0) &lt; 0.01);
    CHECK("thức lâu hơn chu kỳ thì kẹp về dòng thức", fabs(avg_current_ua(5.0, 15000.0, 90.0, 60.0) - 15000.0) &lt; 0.01);
    CHECK("1000 mAh, 99 µA + 1 µA = 416,67 ngày", fabs(battery_days(1000.0, 99.0, 1.0) - 416.6667) &lt; 0.01);
    CHECK("dòng tổng bằng 0 thì trả 0, không chia cho 0", battery_days(1000.0, 0.0, 0.0) == 0.0);
    CHECK("tuổi thọ giảm khi dòng tự xả tăng", battery_days(1000.0, 15.0, 1.0) &gt; battery_days(1000.0, 15.0, 20.0));
    uint32_t p = min_period_s(1000.0, 5.0, 15000.0, 40.0, 1.0, 365.0);
    CHECK("chu kỳ ngắn nhất để sống 365 ngày: p đạt, p-1 chưa đạt",
          p &gt; 1 &amp;&amp; battery_days(1000.0, avg_current_ua(5.0, 15000.0, 40.0, p * 1000.0), 1.0) &gt;= 365.0 &amp;&amp;
          battery_days(1000.0, avg_current_ua(5.0, 15000.0, 40.0, (p - 1) * 1000.0), 1.0) &lt; 365.0);
    CHECK("pin quá nhỏ thì không có đáp án (trả 0)", min_period_s(1.0, 5.0, 15000.0, 40.0, 1.0, 3650.0) == 0);

    Cpu a = {0};
    CHECK("không có sự kiện: ngủ thật, ngắt được bật lại", try_sleep(&amp;a, 0) &amp;&amp; a.irq_en &amp;&amp; !a.flag);
    Cpu b = {0};
    bool ngu = try_sleep(&amp;b, nut_den_giua);
    CHECK("nút bấm giữa lúc kiểm cờ và ngủ: KHÔNG ngủ quên", !ngu &amp;&amp; b.flag &amp;&amp; b.irq_en);
    Cpu c = {0}; c.flag = true; c.irq_en = true;
    CHECK("đã có cờ sẵn: không ngủ, ngắt vẫn bật", !try_sleep(&amp;c, 0) &amp;&amp; c.irq_en);

    printf("minh hoạ: chu kỳ ngắn nhất để pin sống &gt;= 365 ngày = %u s&#92;n", (unsigned)p);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 5: ngủ và tuổi thọ pin (bài 7.5) ==
  ĐỎ    dòng trung bình, chu kỳ 60 s ≈ 15,00 µA
  ĐỎ    không ngủ (thức cả chu kỳ) = dòng thức
  ĐỎ    thức lâu hơn chu kỳ thì kẹp về dòng thức
  ĐỎ    1000 mAh, 99 µA + 1 µA = 416,67 ngày
  XANH  dòng tổng bằng 0 thì trả 0, không chia cho 0
  ĐỎ    tuổi thọ giảm khi dòng tự xả tăng
  ĐỎ    chu kỳ ngắn nhất để sống 365 ngày: p đạt, p-1 chưa đạt
  XANH  pin quá nhỏ thì không có đáp án (trả 0)
  ĐỎ    không có sự kiện: ngủ thật, ngắt được bật lại
  ĐỎ    nút bấm giữa lúc kiểm cờ và ngủ: KHÔNG ngủ quên
  XANH  đã có cờ sẵn: không ngủ, ngắt vẫn bật
minh hoạ: chu kỳ ngắn nhất để pin sống &gt;= 365 ngày = 0 s
KẾT QUẢ: 3/11 XANH</div>
<p>The numbers in the challenge are <em>assumptions</em> for practice: sleep 5 µA, awake 15 mA for 40 ms, a 1000 mAh battery, self-discharge 1 µA. Note: 5 µA is only reachable in Power-down sleep woken by the button interrupt or the WDT (no Timer1, no <code>millis()</code>); IDLE sleep with a running timer, as in the 🔌 sketch, draws a few mA, so the same battery would last days, not a year. The real numbers for your board must be measured, not guessed (lesson 7.5 showed that a real UNO board still wastes a lot of current in the support parts outside the chip).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — oversleeping because the order cli → check → sei + sleep was forgotten.</strong> On AVR, the instruction right after <code>sei</code> always executes before a pending interrupt runs, so the pair <code>sei(); sleep_cpu();</code> cannot let an event slip through. If you insert any other instruction between <code>sei</code> and <code>sleep</code>, the failure window opens again. This bug is so rare that a week of testing may never hit it, then one day the button "does not respond". It is one of the hardest embedded bugs to find because it happens only when the event lands within a few instruction cycles.</p></div>

<h3>💡 Hints — open one level at a time</h3>
<p>Try first. Read level 1 only when stuck, try again, then move on to level 2, level 3. Level 3 is almost the solution.</p>
<table>
<thead><tr><th>Challenge</th><th>Level 1 (way of thinking)</th><th>Level 2</th><th>Level 3 (near the solution)</th></tr></thead>
<tbody>
<tr><td>1. GPIO</td><td>The resistor is voltage difference divided by current. Watch the units mV and µA.</td><td>Round-up division: add (divisor − 1) before dividing. Write the E12 series as an array and scan from small to large.</td><td>Add the group currents into a 16-bit variable and compare with the limit. Scan E12 until you meet a value &gt;= ohm.</td></tr>
<tr><td>2. Timer</td><td>Ticks per period = f_cpu / (prescaler × f_hz).</td><td>TOP = ticks − 1. Test for a remainder with <code>%</code>. Use 64 bits to multiply prescaler by frequency.</td><td>PWM: high ticks = round(percent × 256 / 100); OCR = high ticks − 1. Return early for 0 % and 100 %.</td></tr>
<tr><td>3. ISR</td><td>Draw the 8-slot array on paper and mark <code>head</code> and <code>tail</code> when full and when empty.</td><td>Next index = (index + 1) &amp; (RB_SIZE − 1). Full when the next index of head equals tail.</td><td>Item count = (head − tail) &amp; (RB_SIZE − 1). Debounce lockout: <code>(uint32_t)(now − last) &lt; 50</code> means drop.</td></tr>
<tr><td>4. Watchdog</td><td>The attendance sheet is one byte; one bit per task.</td><td><code>(seen &amp; required) == required</code> means complete. Missing = <code>required &amp; ~seen</code>.</td><td><code>switch</code> on the reset cause. WDT: increment with a clamp at 255 and compare with 3. A brown-out does not touch the counter.</td></tr>
<tr><td>5. Sleep</td><td>The average current is a time-weighted average.</td><td>Days = mAh × 1000 / µA / 24. A <code>for</code> loop over periods from 1 to 86400 seconds.</td><td><code>try_sleep</code>: set <code>irq_en = false</code>; if the flag is not set, call <code>giua</code> (if non-null) then <code>cpu_sei_sleep</code>; otherwise <code>irq_en = true</code>.</td></tr>
</tbody>
</table>

<h3>📋 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Checkable criterion</th><th>Points</th></tr></thead>
<tbody>
<tr><td>Challenge 1: 12/12 GREEN, resistor rounded up and the right E12 value picked</td><td>1.5</td></tr>
<tr><td>Challenge 2: 13/13 GREEN, PWM 0 % and 100 % disconnect PWM completely</td><td>1.5</td></tr>
<tr><td>Challenge 3: 9/9 GREEN, no plain <code>&gt;</code> comparison of times, the ISR calls nothing slow</td><td>2</td></tr>
<tr><td>Challenge 4: 14/14 GREEN, <code>wdt_reset()</code> only in the main loop</td><td>1.5</td></tr>
<tr><td>Challenge 5: 11/11 GREEN, correct order cli → check → sei + sleep</td><td>1.5</td></tr>
<tr><td>Wokwi: see the Serial line for a button press, try <code>r</code> or <code>h</code> to trigger a watchdog reset, with a Serial Monitor screenshot</td><td>1</td></tr>
<tr><td>Add at least 2 test cases of your own and say what bug each one catches</td><td>1</td></tr>
</tbody>
</table>
<p><em>Rubric note:</em> the Wokwi row is graded on Wokwi only. Do not run the watchdog sketch on a real UNO unless its bootloader is Optiboot (see the warning in the next section), and expect the real-board reset cause to differ because of the bootloader.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (a new project runs without signing in). Add a push button, two LEDs (red and yellow) and two 330 Ω resistors, exactly the E12 value you computed in challenge 1.</p>
<table>
<thead><tr><th>Part · pin</th><th>⇒ UNO pin</th></tr></thead>
<tbody>
<tr><td>Push button · pin <code>1.l</code>; pin <code>2.l</code> (the two pins with the same number are already connected, so take one pin 1 and one pin 2)</td><td>D2; GND</td></tr>
<tr><td>Red LED (event indicator) · anode through a 330 Ω resistor; cathode</td><td>D8; GND</td></tr>
<tr><td>Yellow LED (status light, PWM) · anode through a 330 Ω resistor; cathode</td><td>D6; GND</td></tr>
</tbody>
</table>
<div class="callout danger"><p><strong>Before trying <code>wdt_enable(WDTO_2S)</code> on a real UNO or clone:</strong> check the bootloader is Optiboot (it supports a watchdog timeout of 1–2 s or more). An old bootloader without WDT support can fall into an endless reset loop (a "bricked" board) until you re-flash it with an ISP programmer. If you are not sure, try the watchdog only on Wokwi.</p></div>
<p>In the Wokwi project, create three more files <code>c2.h</code>, <code>c3.h</code>, <code>c4.h</code> and paste in your <strong>GREEN</strong> versions (for a quick try use the versions in the ✅ section). Then paste the following into <code>sketch.ino</code>. This code runs on Wokwi/a real board; its logic is the same as <code>06-mo-phong-tong-hop.c</code> in the ✅ section below.</p>
<pre><code class="language-cpp">// sketch.ino - battery door sensor for Arduino UNO: INT0 + Timer1 + watchdog + IDLE sleep
// The logic lives in c2.h, c3.h, c4.h (your GREEN versions); this file is only a thin layer to the chip
#include &lt;avr/interrupt.h&gt;
#include &lt;avr/sleep.h&gt;
#include &lt;avr/wdt.h&gt;
#include &lt;util/atomic.h&gt;
#include "c2.h"
#include "c3.h"
#include "c4.h"

const uint8_t PIN_BTN = 2;       // INT0
const uint8_t PIN_LED = 8;       // event LED (PB0)
const uint8_t PIN_STATUS = 6;    // status LED, Timer0 PWM (OC0A)

// Read the reset cause and disable the watchdog BEFORE setup() (avr-libc pattern, see lesson 7.4)
uint8_t g_mcusr __attribute__((section(".noinit")));
void early_init(void) __attribute__((naked)) __attribute__((section(".init3")));
void early_init(void) { g_mcusr = MCUSR; MCUSR = 0; wdt_disable(); }

// Data that survives reset: the .noinit area, with a "magic" value to know the RAM is still valid
static const uint32_t MAGIC = 0xC0FFEE42UL;
uint32_t g_magic __attribute__((section(".noinit")));
BootRec g_boot __attribute__((section(".noinit")));

PressQ presses;                  // the ISR writes, the loop reads
Heartbeat hb;
volatile bool g_tick;            // Timer1 sets it every 100 ms
bool radio_hung = false;         // inject a fault via Serial: type the letter r

void on_press() { isr_on_press(&amp;presses, millis()); }     // a very short ISR
ISR(TIMER1_COMPA_vect) { g_tick = true; }                 // a very short ISR

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_STATUS, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.begin(115200);

  ResetCause cause = RC_POWER_ON;                          // an MCUSR of 0 also counts as power-on
  if (g_mcusr &amp; _BV(WDRF)) cause = RC_WDT;
  else if (g_mcusr &amp; _BV(BORF)) cause = RC_BROWNOUT;
  else if (g_mcusr &amp; _BV(EXTRF)) cause = RC_EXTERNAL;
  if (g_magic != MAGIC) { g_boot.streak = 0; g_magic = MAGIC; cause = RC_POWER_ON; }
  BootMode mode = boot_decide(&amp;g_boot, cause);
  hb.seen = 0;
  hb.required = (mode == BOOT_SAFE) ? (TASK_SENSE | TASK_UI) : TASK_ALL;

  Serial.print(F("reset: "));
  Serial.print(cause == RC_WDT ? F("WATCHDOG") : cause == RC_BROWNOUT ? F("BROWN-OUT")
             : cause == RC_EXTERNAL ? F("NUT RESET") : F("CAP DIEN"));
  Serial.print(F(" | WDT lien tiep="));  Serial.print(g_boot.streak);
  Serial.println(mode == BOOT_SAFE ? F(" | CHE DO AN TOAN") : F(" | binh thuong"));

  PwmCfg dim = pwm8_fast(mode == BOOT_SAFE ? 50 : 10);    // status LED: 10 % normal, 50 % safe
  if (dim.pwm_on) analogWrite(PIN_STATUS, dim.ocr); else digitalWrite(PIN_STATUS, dim.level);

  uint16_t n = pick_prescaler(F_CPU, 10, 65535);          // 64
  int32_t top = ctc_top(F_CPU, n, 10, 65535);             // 24999
  TCCR1A = 0;
  TCCR1B = _BV(WGM12) | _BV(CS11) | _BV(CS10);            // CTC, divide by 64 (CS12:CS10 = 011)
  OCR1A = (uint16_t)top;
  TIMSK1 = _BV(OCIE1A);                                   // compare-match A interrupt
  Serial.print(F("timer1: chia ")); Serial.print(n);
  Serial.print(F(", TOP=")); Serial.println(top);

  attachInterrupt(digitalPinToInterrupt(PIN_BTN), on_press, FALLING);
  wdt_enable(WDTO_2S);                                    // enable the 2-second watchdog at the END of setup
}

void loop() {
  static uint32_t led_start = 0;
  static bool led_on = false;
  static uint8_t starve = 0;
  static uint16_t ok_ticks = 0, alive_ticks = 0;

  if (Serial.available()) {
    char ch = Serial.read();
    if (ch == 'h') { Serial.println(F("TREO TOAN HE THONG")); Serial.flush(); for (;;) {} }
    if (ch == 'r') { radio_hung = true; Serial.println(F("RADIO ngung bao song")); }
  }

  uint32_t when;
  while (rb_pop(&amp;presses.q, &amp;when)) {                     // take every event the ISR left behind
    Serial.print(F("nhan nut luc ")); Serial.print(when); Serial.println(F(" ms"));
    digitalWrite(PIN_LED, HIGH); led_on = true; led_start = millis();
  }
  if (led_on &amp;&amp; millis() - led_start &gt;= 200) { digitalWrite(PIN_LED, LOW); led_on = false; }

  bool tick;
  ATOMIC_BLOCK(ATOMIC_RESTORESTATE) { tick = g_tick; g_tick = false; }   // snapshot-and-clear the flag
  if (tick) {
    hb_alive(&amp;hb, TASK_SENSE);
    hb_alive(&amp;hb, TASK_UI);
    if (!radio_hung) hb_alive(&amp;hb, TASK_RADIO);
    if (hb_try_feed(&amp;hb)) {
      wdt_reset(); starve = 0;
      if (++ok_ticks == 600) { boot_stable(&amp;g_boot); Serial.println(F("on dinh 60 s: xoa bo dem WDT")); }
    } else if (++starve == 10) {
      Serial.print(F("thieu tac vu, mat na 0x")); Serial.println(hb_missing(&amp;hb), HEX);
    }
    if (++alive_ticks == 100) { alive_ticks = 0; Serial.println(F("song them 10 s")); }
  }

  // Safe IDLE sleep: disable interrupts -&gt; check for work -&gt; enable interrupts + sleep back to back (lesson 7.5)
  set_sleep_mode(SLEEP_MODE_IDLE);
  cli();
  if (!g_tick &amp;&amp; presses.q.head == presses.q.tail &amp;&amp; Serial.available() == 0) {
    sleep_enable();
    sei();
    sleep_cpu();
    sleep_disable();
  } else {
    sei();
  }
}</code></pre>
<p>A few things in the sketch deserve a careful read. The button interrupt uses <code>attachInterrupt</code> as in IOT102 8.2, but the function <code>on_press</code> only calls <code>isr_on_press</code>. Timer1 runs in CTC mode, divide by 64, with <code>OCR1A</code> = 24999 (the pair of numbers computed by your <code>pick_prescaler</code> and <code>ctc_top</code>), so every 100 ms it sets a flag. The flag <code>g_tick</code> is snapshot-and-cleared inside <code>ATOMIC_BLOCK</code> (a block that interrupts cannot cut into) so the ISR cannot cut in between the read and the clear. While the UNO sleeps in IDLE mode, Timer0 keeps running for <code>millis()</code>, so its overflow interrupt wakes the CPU about every 1 ms; that is why IDLE saves only a moderate amount. Rough orders of magnitude for an ATmega328P at 5 V / 16 MHz (typical datasheet-class figures, they vary by chip and board): running about 10–15 mA, IDLE a few mA (about 2–6 mA), Power-down a few µA with the WDT off (more with the WDT on). A full UNO board draws far more than the bare chip because of the regulator, the power LED and the USB-UART chip. So the 5 µA of challenge 5 is a Power-down figure, not what this IDLE sketch does; always measure with a current meter. The deeper sleep (Power-down) of lesson 7.5 also stops <code>millis()</code> and Timer1, so it needs a button or WDT wake-up instead of the 100 ms beat.</p>
<p><strong>You will see</strong> (in the Serial Monitor):</p>
<ul>
<li>At the start: <code>reset: CAP DIEN | WDT lien tiep=0 | binh thuong</code> then <code>timer1: chia 64, TOP=24999</code>. The yellow LED glows dim (10 %).</li>
<li>Every 10 seconds a line <code>song them 10 s</code>.</li>
<li>Press the button: a line <code>nhan nut luc … ms</code> appears once, and the red LED lights for about 200 ms and turns off.</li>
<li>Type the letter <code>r</code> in the Serial Monitor input box: the line <code>RADIO ngung bao song</code>. About one second later the line <code>thieu tac vu, mat na 0x2</code> appears, and about two seconds after the last feeding the board restarts.</li>
<li>After the restart, if the simulator records the watchdog flag: <code>reset: WATCHDOG | WDT lien tiep=1 | binh thuong</code>. Repeat three times (each less than 60 seconds apart) and the last field becomes <code>CHE DO AN TOAN</code> and the yellow LED gets brighter (50 %). In this mode typing <code>r</code> no longer resets the board because the radio is no longer required.</li>
<li>Type the letter <code>h</code>: the line <code>TREO TOAN HE THONG</code>, then about two seconds later the board restarts.</li>
</ul>
<p>(These Serial messages are printed in ASCII Vietnamese on purpose: they are program output, so they are the same in both languages. Roughly: "power-on", "normal", "safe mode", "radio stopped reporting", "missing task", "whole system frozen".) If the reset line is always <code>CAP DIEN</code> and the counter is always 0, the simulator did not set the <code>WDRF</code> flag (Watchdog Reset Flag — says the last reset came from the watchdog) or cleared RAM on reset; a bare chip without a bootloader (and Wokwi) keeps both (lesson 7.4), so the <code>early_init</code> pattern that reads <code>MCUSR</code> in <code>.init3</code> is correct there. <strong>On a real UNO R3 it is different:</strong> the Optiboot bootloader reads and then clears <code>MCUSR</code> (older versions only save it in register r2) before jumping to your sketch, so <code>g_mcusr</code> is always 0, the cause always reads <code>CAP DIEN</code>, <code>streak</code> stays 0 and safe mode would never trigger. On a real UNO you must read the copy the bootloader keeps (<code>mcusr_copy</code> in r2) or flash with an ISP programmer and no bootloader. This is exactly why you must test on real hardware. That is one difference between simulator and chip, and the reason a simulator cannot replace testing on real hardware. If the simulated button does not bounce you will see one line per press: normal, because the debounce part was already tested by <code>03-test.c</code>.</p>
<p><strong>What if the button is wired to D3 instead of D2?</strong> D3 is INT1, not INT0 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a>). <code>attachInterrupt(digitalPinToInterrupt(PIN_BTN), …)</code> is still right as long as you change <code>PIN_BTN</code>. But on the UNO only D2 and D3 have external interrupts; wire it to any other pin and the interrupt never runs.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Save under the exact file names and run: for challenges 1–5 add the flag <code>-DLOI_GIAI</code> so the test file uses <code>cN-giai.h</code>. Challenge 5 also needs <code>-lm</code> because <code>05-test.c</code> uses <code>fabs</code>.</p>
<p><strong>Challenge 1.</strong> The multiplication by 1000 converts mV/µA to Ω; the expression <code>(num + i_ua − 1) / i_ua</code> is integer division that rounds up.</p>
<pre><code class="language-c">// c1-giai.h - solution of challenge 1
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// LED current-limiting resistor (ohm), rounded UP: R = (Vcc - Vf) / I
static inline uint32_t led_resistor_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
    if (vcc_mv &lt;= vf_mv || i_ua == 0) return 0;                  // no voltage difference, nothing to compute
    uint64_t num = (uint64_t)(vcc_mv - vf_mv) * 1000u;           // mV / µA = kΩ, times 1000 gives Ω
    return (uint32_t)((num + i_ua - 1) / i_ua);                  // divide, rounding up
}

// Smallest standard E12 resistor value that is &gt;= ohm (from 100 Ω to 10 kΩ)
static inline uint32_t e12_ceil(uint32_t ohm) {
    static const uint16_t e12[] = { 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820,
                                    1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900, 4700, 5600,
                                    6800, 8200, 10000 };
    for (uint8_t i = 0; i &lt; sizeof e12 / sizeof e12[0]; i++)
        if (e12[i] &gt;= ohm) return e12[i];
    return 10000;                                                // beyond the table: use the largest value
}

typedef enum { DRIVE_DIRECT, DRIVE_TRANSISTOR } Drive;
// A load &lt;= 20 mA may connect straight to the pin; larger must go through a transistor or MOSFET
static inline Drive drive_for_load(uint16_t load_ma) {
    return load_ma &lt;= 20 ? DRIVE_DIRECT : DRIVE_TRANSISTOR;
}

// Is the total current of a pin group (array ma[n], in mA) within the limit?
static inline bool group_within(const uint8_t *ma, uint8_t n, uint16_t limit_ma) {
    uint16_t sum = 0;                                            // 16 bits: 255 * 255 still does not overflow
    for (uint8_t i = 0; i &lt; n; i++) sum += ma[i];
    return sum &lt;= limit_ma;
}</code></pre>
<div class="out">== Thử thách 1: GPIO về mặt điện (bài 7.1) ==
  XANH  LED đỏ 5 V, Vf 2 V, 10 mA -&gt; 300 Ω
  XANH  LED 3,3 V, Vf 2 V, 5 mA -&gt; 260 Ω
  XANH  chia không hết thì làm tròn LÊN (7 mA -&gt; 429 Ω)
  XANH  Vcc không lớn hơn Vf thì trả 0
  XANH  E12 của 300 Ω là 330 Ω
  XANH  E12 của đúng 330 Ω vẫn là 330 Ω
  XANH  E12 của 331 Ω là 390 Ω
  XANH  E12 của 429 Ω là 470 Ω; của 50 Ω là 100 Ω
  XANH  LED 10 mA, còi 30 mA, relay 70 mA chọn cách lái
  XANH  4 LED x 15 mA = 60 mA nằm trong nhóm 100 mA
  XANH  8 LED x 20 mA = 160 mA vượt nhóm cấp dòng 150 mA
  XANH  6 LED x 18 mA = 108 mA vượt nhóm hút dòng 100 mA
minh hoạ: R chuẩn = 330 Ω -&gt; dòng thật = 9.09 mA
KẾT QUẢ: 12/12 XANH</div>
<p><strong>Challenge 2.</strong> It uses 64 bits so <code>presc * f_hz</code> cannot overflow; the <code>%</code> catches frequencies that do not divide evenly.</p>
<pre><code class="language-c">// c2-giai.h - solution of challenge 2
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// CTC mode: TOP = f_cpu / (presc * f_hz) - 1. Return -1 if it does not divide evenly
// or TOP &gt; top_max (255 for an 8-bit timer, 65535 for a 16-bit timer).
static inline int32_t ctc_top(uint32_t f_cpu, uint16_t presc, uint32_t f_hz, uint32_t top_max) {
    uint64_t div = (uint64_t)presc * f_hz;                       // 64 bits to avoid overflow
    if (div == 0 || f_cpu % div != 0) return -1;                 // not divisible: the real frequency would be off
    uint64_t counts = f_cpu / div;                               // number of ticks in one period
    if (counts == 0 || counts - 1 &gt; top_max) return -1;
    return (int32_t)(counts - 1);
}

// Pick the SMALLEST prescaler in {1, 8, 64, 256, 1024} that gives a valid TOP. Return 0 if none.
static inline uint16_t pick_prescaler(uint32_t f_cpu, uint32_t f_hz, uint32_t top_max) {
    static const uint16_t list[] = { 1, 8, 64, 256, 1024 };
    for (uint8_t i = 0; i &lt; 5; i++)
        if (ctc_top(f_cpu, list[i], f_hz, top_max) &gt;= 0) return list[i];
    return 0;
}

// Non-inverting 8-bit Fast PWM setup for a duty cycle given in percent.
typedef struct { bool pwm_on; bool level; uint8_t ocr; } PwmCfg;
static inline PwmCfg pwm8_fast(uint8_t percent) {
    PwmCfg c = { false, false, 0 };
    if (percent == 0) return c;                                  // OCR = 0 still leaves one high tick: disconnect PWM and force low
    if (percent &gt;= 100) { c.level = true; return c; }            // force a solid high level
    uint16_t ticks = (uint16_t)(((uint32_t)percent * 256u + 50u) / 100u);   // round to the number of high ticks
    c.pwm_on = true;
    c.ocr = (uint8_t)(ticks - 1);                                // real duty = (OCR + 1) / 256
    return c;
}</code></pre>
<div class="out">== Thử thách 2: timer và PWM (bài 7.2) ==
  XANH  CTC 1 kHz, bộ chia 64: TOP = 249
  XANH  CTC 1 Hz, bộ chia 8: TOP quá lớn cho 16 bit
  XANH  CTC 1 Hz, bộ chia 256: TOP = 62499
  XANH  3 kHz với bộ chia 64 không chia hết
  XANH  timer 8 bit, 1 kHz chọn bộ chia 64
  XANH  timer 16 bit, 10 Hz chọn bộ chia 64 (TOP 24999)
  XANH  timer 8 bit, 100 Hz không có bộ chia chính xác
  XANH  timer 16 bit, 100 Hz chọn bộ chia 8
  XANH  0 % tắt hẳn PWM, ép mức thấp
  XANH  100 % tắt PWM, ép mức cao
  XANH  50 % -&gt; OCR = 127
  XANH  25 % -&gt; OCR = 63; 1 % -&gt; OCR = 2
  XANH  percent &gt; 100 kẹp về 100 %
minh hoạ: phần trăm -&gt; OCR -&gt; duty thật = (OCR+1)/256
    1 % -&gt; OCR=  2 -&gt; 1.17 %
   10 % -&gt; OCR= 25 -&gt; 10.16 %
   25 % -&gt; OCR= 63 -&gt; 25.00 %
   50 % -&gt; OCR=127 -&gt; 50.00 %
   75 % -&gt; OCR=191 -&gt; 75.00 %
   99 % -&gt; OCR=252 -&gt; 98.83 %
KẾT QUẢ: 13/13 XANH</div>
<p><strong>Challenge 3.</strong> Write the data and only then advance <code>head</code>; read the data and only then advance <code>tail</code>. The time difference is cast to <code>uint32_t</code> so it is correct across the wrap.</p>
<pre><code class="language-c">// c3-giai.h - solution of challenge 3
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define RB_SIZE 8u                     // a power of 2: indexes wrap with an AND
#define LOCKOUT_MS 50u                 // after a valid press, ignore every edge for 50 ms

// Ring buffer: the ISR writes only head, the main loop writes only tail
typedef struct {
    volatile uint8_t head, tail;
    volatile uint32_t buf[RB_SIZE];
    uint16_t dropped;                  // counts events dropped because the queue was full
} Ring;

// Called by the ISR: put v in the queue. If full, increment dropped and return false.
static inline bool rb_push(Ring *r, uint32_t v) {
    uint8_t next = (uint8_t)((r-&gt;head + 1u) &amp; (RB_SIZE - 1u));
    if (next == r-&gt;tail) { r-&gt;dropped++; return false; }         // full: keep one slot empty to tell full from empty
    r-&gt;buf[r-&gt;head] = v;                                         // write the data FIRST
    r-&gt;head = next;                                              // only then "publish" with head
    return true;
}

// Called by the loop: take the oldest item into *v. If empty, return false.
static inline bool rb_pop(Ring *r, uint32_t *v) {
    if (r-&gt;tail == r-&gt;head) return false;
    *v = r-&gt;buf[r-&gt;tail];                                        // read the data FIRST
    r-&gt;tail = (uint8_t)((r-&gt;tail + 1u) &amp; (RB_SIZE - 1u));        // only then give the slot back
    return true;
}

// Number of items waiting in the queue
static inline uint8_t rb_count(const Ring *r) {
    return (uint8_t)((r-&gt;head - r-&gt;tail) &amp; (RB_SIZE - 1u));
}

// Button: the ISR debounces with a 50 ms lockout, then queues the timestamp
typedef struct { Ring q; uint32_t last_ms; bool seen; } PressQ;
static inline bool isr_on_press(PressQ *p, uint32_t now_ms) {
    if (p-&gt;seen &amp;&amp; (uint32_t)(now_ms - p-&gt;last_ms) &lt; LOCKOUT_MS) return false;   // unsigned difference: correct even across the wrap
    p-&gt;seen = true;
    p-&gt;last_ms = now_ms;
    return rb_push(&amp;p-&gt;q, now_ms);
}</code></pre>
<div class="out">== Thử thách 3: ISR ngắn và bộ đệm vòng (bài 7.3) ==
  XANH  hàng đợi rỗng: pop trả false
  XANH  nhận đúng 7 phần tử (sức chứa = RB_SIZE - 1)
  XANH  phần tử thứ 8 bị bỏ, dropped = 1
  XANH  lấy ra đúng thứ tự vào trước ra trước
  XANH  sau khi quay vòng chỉ số, thứ tự vẫn đúng
  XANH  7 cạnh dội của 2 lần nhấn -&gt; 2 sự kiện
  XANH  thời điểm trong hàng đợi là 1000 và 1300
  XANH  millis quay vòng: 10 ms và 46 ms bị khóa, 56 ms được nhận
  XANH  12 lần nhấn hợp lệ khi vòng lặp chưa lấy: 7 vào, 5 rơi
minh hoạ: sau cơn dồn, hàng đợi giữ 7 mục, đã bỏ 5 mục
KẾT QUẢ: 9/9 XANH</div>
<p><strong>Challenge 4.</strong> The brown-out decision is simple: keep the counter, do not treat it as a software fault.</p>
<pre><code class="language-c">// c4-giai.h - solution of challenge 4
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define TASK_SENSE 0x01u
#define TASK_RADIO 0x02u
#define TASK_UI    0x04u
#define TASK_ALL   0x07u

// "Attendance sheet": each task reports alive by setting its own bit
typedef struct { uint8_t seen; uint8_t required; } Heartbeat;

// A task reports alive
static inline void hb_alive(Heartbeat *h, uint8_t task_bit) {
    h-&gt;seen |= task_bit;
}

// Return true only when EVERY required task has reported alive (only then may the dog be fed),
// and clear the sheet so the next round starts counting from zero.
static inline bool hb_try_feed(Heartbeat *h) {
    if ((h-&gt;seen &amp; h-&gt;required) != h-&gt;required) return false;
    h-&gt;seen = 0;
    return true;
}

// Which task is still missing? (bits that are required but not seen)
static inline uint8_t hb_missing(const Heartbeat *h) {
    return (uint8_t)(h-&gt;required &amp; ~h-&gt;seen);
}

typedef enum { RC_POWER_ON, RC_EXTERNAL, RC_BROWNOUT, RC_WDT } ResetCause;
typedef enum { BOOT_NORMAL, BOOT_SAFE } BootMode;
typedef struct { uint8_t streak; } BootRec;     // number of CONSECUTIVE WDT resets (kept across reset)

// After every boot: decide the mode. Three WDT resets in a row means safe mode.
// Power-on / reset button: counter back to 0. Brown-out keeps the counter (see the brief).
static inline BootMode boot_decide(BootRec *r, ResetCause c) {
    switch (c) {
    case RC_WDT:
        if (r-&gt;streak &lt; 255) r-&gt;streak++;                        // do not overflow 8 bits
        return r-&gt;streak &gt;= 3 ? BOOT_SAFE : BOOT_NORMAL;
    case RC_BROWNOUT:                                            // a weak supply is not a software fault: do not count, do not clear
        return r-&gt;streak &gt;= 3 ? BOOT_SAFE : BOOT_NORMAL;
    case RC_POWER_ON:
    case RC_EXTERNAL:
    default:
        r-&gt;streak = 0;
        return BOOT_NORMAL;
    }
}

// Ran stably for long enough: clear the counter
static inline void boot_stable(BootRec *r) {
    r-&gt;streak = 0;
}</code></pre>
<div class="out">== Thử thách 4: watchdog và hồi phục (bài 7.4) ==
  XANH  thiếu RADIO: chưa được cho chó ăn
  XANH  hb_missing chỉ ra đúng RADIO
  XANH  đủ 3 tác vụ: được cho ăn
  XANH  sau khi ăn, bảng điểm danh được xóa
  XANH  báo sống một tác vụ nhiều lần vẫn chỉ là một bit
  XANH  chế độ an toàn không đòi RADIO
  XANH  cấp điện: bình thường, đếm 0
  XANH  WDT lần 1 và 2: vẫn bình thường
  XANH  WDT lần 3: vào chế độ an toàn
  XANH  WDT lần 4 vẫn an toàn, đếm không tràn
  XANH  brown-out không xóa, không tăng đếm
  XANH  cấp điện lại: về bình thường
  XANH  chạy ổn định xóa đếm, WDT kế tiếp là lần 1
  XANH  đếm 255 không tràn về 0
KẾT QUẢ: 14/14 XANH</div>
<p><strong>Challenge 5.</strong> Only <code>avg_current_ua</code>, <code>battery_days</code>, <code>min_period_s</code> and <code>try_sleep</code> are your job; the CPU model at the end stays as it is.</p>
<pre><code class="language-c">// c5-giai.h - solution of challenge 5
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Average current (µA) of a device that wakes for active_ms every period_ms and sleeps the rest
static inline double avg_current_ua(double sleep_ua, double active_ua, double active_ms, double period_ms) {
    if (period_ms &lt;= 0.0) return active_ua;
    if (active_ms &gt; period_ms) active_ms = period_ms;            // cannot stay awake longer than the whole period
    return (active_ua * active_ms + sleep_ua * (period_ms - active_ms)) / period_ms;
}

// Battery life in DAYS: capacity (mAh) / (average current + self-discharge current) (µA)
static inline double battery_days(double cap_mah, double avg_ua, double self_ua) {
    double total_ua = avg_ua + self_ua;
    if (total_ua &lt;= 0.0) return 0.0;
    return cap_mah * 1000.0 / total_ua / 24.0;                   // mAh -&gt; µAh, hours -&gt; days
}

// SHORTEST reporting period (seconds, try 1 to 86400) so the battery lasts &gt;= target_days. Return 0 if none.
static inline uint32_t min_period_s(double cap_mah, double sleep_ua, double active_ua, double active_ms,
                                    double self_ua, double target_days) {
    for (uint32_t p = 1; p &lt;= 86400u; p++) {
        double avg = avg_current_ua(sleep_ua, active_ua, active_ms, p * 1000.0);
        if (battery_days(cap_mah, avg, self_ua) &gt;= target_days) return p;
    }
    return 0;
}

// ---- Simple CPU model for the "oversleeping" part (do NOT edit this part) ----
typedef struct { bool irq_en, pending, asleep, flag; } Cpu;
typedef void (*Hook)(Cpu *);
static inline void cpu_event(Cpu *c) {          // a button press can happen at any moment
    if (c-&gt;irq_en) { c-&gt;flag = true; c-&gt;asleep = false; }   // interrupts on: the ISR runs at once and sets the flag
    else c-&gt;pending = true;                     // interrupts off: the hardware holds a pending flag
}
static inline void cpu_sleep(Cpu *c) { c-&gt;asleep = true; }  // a lone SLEEP instruction
static inline void cpu_sei_sleep(Cpu *c) {      // the SEI + SLEEP pair, back to back
    c-&gt;irq_en = true;
    if (c-&gt;pending) { c-&gt;flag = true; c-&gt;pending = false; c-&gt;asleep = false; }  // a flag is pending: wake up at once
    else c-&gt;asleep = true;
}

// Go to sleep safely. 'giua' simulates an event arriving RIGHT AFTER the flag check. Return true if the CPU is still asleep.
static inline bool try_sleep(Cpu *c, Hook giua) {
    c-&gt;irq_en = false;                                           // cli: from here no interrupt can cut in
    if (!c-&gt;flag) {
        if (giua) giua(c);                                       // an event arriving now is only REMEMBERED (pending)
        cpu_sei_sleep(c);                                        // sei + sleep back to back: nothing is missed
    } else {
        c-&gt;irq_en = true;                                        // work is already waiting: do not sleep, re-enable interrupts
    }
    return c-&gt;asleep;
}</code></pre>
<div class="out">== Thử thách 5: ngủ và tuổi thọ pin (bài 7.5) ==
  XANH  dòng trung bình, chu kỳ 60 s ≈ 15,00 µA
  XANH  không ngủ (thức cả chu kỳ) = dòng thức
  XANH  thức lâu hơn chu kỳ thì kẹp về dòng thức
  XANH  1000 mAh, 99 µA + 1 µA = 416,67 ngày
  XANH  dòng tổng bằng 0 thì trả 0, không chia cho 0
  XANH  tuổi thọ giảm khi dòng tự xả tăng
  XANH  chu kỳ ngắn nhất để sống 365 ngày: p đạt, p-1 chưa đạt
  XANH  pin quá nhỏ thì không có đáp án (trả 0)
  XANH  không có sự kiện: ngủ thật, ngắt được bật lại
  XANH  nút bấm giữa lúc kiểm cờ và ngủ: KHÔNG ngủ quên
  XANH  đã có cờ sẵn: không ngủ, ngắt vẫn bật
minh hoạ: chu kỳ ngắn nhất để pin sống &gt;= 365 ngày = 6 s
KẾT QUẢ: 11/11 XANH</div>
<p><strong>Joining all five pieces.</strong> The program below runs 40 "fake" seconds in 1 ms steps on the laptop, using exactly the solution functions: a bouncing button, a storm of 20 edges in 20 ms, a main loop blocked for 600 ms (simulating a flash write) while the button is pressed repeatedly, and a radio task that hangs after 12 seconds. This is how professional firmware people test: the same code, a different place to run it.</p>
<pre><code class="language-c">// 06-mo-phong-tong-hop.c - joins the 5 challenges into ONE "fake" device running 40 seconds
// The same c3, c4, c5 code will run on the chip: only the place differs (laptop, 1 ms steps)
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include "c1-giai.h"
#include "c2-giai.h"
#include "c3-giai.h"
#include "c4-giai.h"
#include "c5-giai.h"

#define T_END 40000u
#define WDT_MS 2000u
#define BLOCK_FROM 25000u
#define BLOCK_TO   25600u
static uint8_t edge[T_END + 1];                 // edge[t] = 1: a falling edge on the button pin at t ms

static void add(uint32_t t) { if (t &lt;= T_END) edge[t] = 1; }

int main(void) {
    // ---- button script (simulated) ----
    const uint32_t a[] = { 1200, 1202, 1205, 1211 }, b[] = { 5000, 5003 }, c[] = { 9000, 9001, 9002, 9004, 9009 };
    for (int i = 0; i &lt; 4; i++) add(a[i]);
    for (int i = 0; i &lt; 2; i++) add(b[i]);
    for (int i = 0; i &lt; 5; i++) add(c[i]);
    for (uint32_t t = 20000; t &lt; 20020; t++) add(t);            // noise storm: 20 edges in 20 ms
    for (uint32_t i = 0; i &lt; 8; i++) add(25010 + 60 * i);       // 8 presses while the loop is blocked for 600 ms

    printf("== Thiết bị giả chạy %u giây, bước 1 ms ==&#92;n", T_END / 1000);
    int32_t top = ctc_top(16000000u, 64, 10, 65535);
    printf("Timer1: bộ chia %u, TOP=%d -&gt; nhịp 100 ms&#92;n", (unsigned)pick_prescaler(16000000u, 10, 65535), (int)top);
    PwmCfg st = pwm8_fast(10);
    printf("Đèn trạng thái 10 %%: OCR=%u (duty thật %.2f %%)&#92;n", st.ocr, (st.ocr + 1) * 100.0 / 256.0);

    PressQ q; memset(&amp;q, 0, sizeof q);
    Heartbeat hb = { 0, TASK_ALL };
    BootRec rec = { 0 };                        // survives reset (like the .noinit area)
    BootMode mode = boot_decide(&amp;rec, RC_POWER_ON);
    uint32_t radio_hang_from = 12001u, last_feed = 0, ok_since = 0;   // RADIO hangs from 12001 ms; the fault repeats after every boot
    unsigned feeds = 0, raw = 0, accepted = 0, handled = 0, awake_ms = 0, resets = 0, dropped = 0;
    bool tick_flag = false, stable_done = false;

    for (uint32_t t = 0; t &lt;= T_END; t++) {
        // 1. hardware: did the watchdog expire?
        if (t - last_feed &gt;= WDT_MS) {
            resets++;
            printf("t=%5u ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x%02X (1=SENSE 2=RADIO 4=UI)&#92;n",
                   (unsigned)t, hb_missing(&amp;hb));
            mode = boot_decide(&amp;rec, RC_WDT);
            printf("t=%5u ms  khởi động lại: WDT liên tiếp = %u -&gt; %s&#92;n", (unsigned)t, rec.streak,
                   mode == BOOT_SAFE ? "CHẾ ĐỘ AN TOÀN (bỏ RADIO)" : "bình thường");
            dropped += q.q.dropped;
            memset(&amp;q, 0, sizeof q); memset(&amp;hb, 0, sizeof hb);
            hb.required = mode == BOOT_SAFE ? (TASK_SENSE | TASK_UI) : TASK_ALL;
            radio_hang_from = t + 700u; last_feed = t; ok_since = t; tick_flag = false; stable_done = false;
            awake_ms += 50;                      // boot time (assumed)
        }
        // 2. hardware: button edge -&gt; ISR (runs at once, very short)
        if (edge[t]) {
            raw++;
            if (isr_on_press(&amp;q, t)) { accepted++; printf("t=%5u ms  ISR nhận lần nhấn (hàng đợi: %u)&#92;n", (unsigned)t, rb_count(&amp;q.q)); }
            else if (t &lt; 1300) printf("t=%5u ms  ISR bỏ cạnh dội (cách lần nhận trước dưới %u ms)&#92;n", (unsigned)t, LOCKOUT_MS);
        }
        // 3. hardware: Timer1 CTC sets a flag every 100 ms
        if (t % 100 == 0) tick_flag = true;
        // 4. main loop (blocked during the "flash write" window)
        bool blocked = t &gt;= BLOCK_FROM &amp;&amp; t &lt; BLOCK_TO;
        if (blocked) { if (t == BLOCK_FROM) printf("t=%5u ms  vòng lặp bị chặn 600 ms (giả lập ghi flash)&#92;n", (unsigned)t); continue; }
        if (t == BLOCK_TO) printf("t=%5u ms  vòng lặp chạy lại: hàng đợi có %u mục, đã bỏ %u&#92;n", (unsigned)t, rb_count(&amp;q.q), q.q.dropped);
        uint32_t when;
        while (rb_pop(&amp;q.q, &amp;when)) { handled++; awake_ms += 2; }
        if (tick_flag) {
            tick_flag = false; awake_ms += 3;
            hb_alive(&amp;hb, TASK_SENSE); hb_alive(&amp;hb, TASK_UI);
            if (t % 500 == 0 &amp;&amp; t &lt; radio_hang_from) hb_alive(&amp;hb, TASK_RADIO);   // RADIO reports alive every 500 ms unless hung
            if (hb_try_feed(&amp;hb)) { last_feed = t; feeds++; }
        }
        if (!stable_done &amp;&amp; mode == BOOT_SAFE &amp;&amp; t - ok_since &gt;= 15000u) {
            boot_stable(&amp;rec); stable_done = true;
            printf("t=%5u ms  chạy ổn định 15 s: xóa bộ đếm WDT = %u (chế độ vẫn an toàn tới lần khởi động sau)&#92;n", (unsigned)t, rec.streak);
        }
    }
    printf("== Tổng kết ==&#92;n");
    printf("cạnh vật lý %u, ISR nhận %u, vòng lặp xử lý %u, khóa chống dội %u, rơi vì đầy %u&#92;n",
           raw, accepted, handled, raw - accepted - dropped - q.q.dropped, dropped + q.q.dropped);
    printf("WDT reset %u lần, lần cho ăn %u, chế độ cuối: %s&#92;n", resets, feeds, mode == BOOT_SAFE ? "AN TOÀN" : "bình thường");
    double sleep_ms = (double)T_END - awake_ms;
    double avg = avg_current_ua(5.0, 15000.0, awake_ms, T_END);
    printf("thức %u ms, ngủ %.0f ms -&gt; dòng trung bình %.1f µA&#92;n", awake_ms, sleep_ms, avg);
    printf("pin 1000 mAh, tự xả 1 µA -&gt; khoảng %.0f ngày (ví dụ với giả định: ngủ 5 µA, thức 15 mA)&#92;n", battery_days(1000.0, avg, 1.0));
    puts("== Nhịp tick đắt đến đâu? (mỗi tick thức 3 ms, giả định như trên) ==");
    const double tick_ms[] = { 100.0, 500.0, 1000.0, 5000.0 };
    for (int i = 0; i &lt; 4; i++) {
        double d = avg_current_ua(5.0, 15000.0, 3.0, tick_ms[i]);
        printf("tick %6.0f ms -&gt; %7.1f µA -&gt; %5.0f ngày&#92;n", tick_ms[i], d, battery_days(1000.0, d, 1.0));
    }
    return 0;
}</code></pre>
<div class="out">== Thiết bị giả chạy 40 giây, bước 1 ms ==
Timer1: bộ chia 64, TOP=24999 -&gt; nhịp 100 ms
Đèn trạng thái 10 %: OCR=25 (duty thật 10.16 %)
t= 1200 ms  ISR nhận lần nhấn (hàng đợi: 1)
t= 1202 ms  ISR bỏ cạnh dội (cách lần nhận trước dưới 50 ms)
t= 1205 ms  ISR bỏ cạnh dội (cách lần nhận trước dưới 50 ms)
t= 1211 ms  ISR bỏ cạnh dội (cách lần nhận trước dưới 50 ms)
t= 5000 ms  ISR nhận lần nhấn (hàng đợi: 1)
t= 9000 ms  ISR nhận lần nhấn (hàng đợi: 1)
t=14000 ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x02 (1=SENSE 2=RADIO 4=UI)
t=14000 ms  khởi động lại: WDT liên tiếp = 1 -&gt; bình thường
t=16500 ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x02 (1=SENSE 2=RADIO 4=UI)
t=16500 ms  khởi động lại: WDT liên tiếp = 2 -&gt; bình thường
t=19000 ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x02 (1=SENSE 2=RADIO 4=UI)
t=19000 ms  khởi động lại: WDT liên tiếp = 3 -&gt; CHẾ ĐỘ AN TOÀN (bỏ RADIO)
t=20000 ms  ISR nhận lần nhấn (hàng đợi: 1)
t=25000 ms  vòng lặp bị chặn 600 ms (giả lập ghi flash)
t=25010 ms  ISR nhận lần nhấn (hàng đợi: 1)
t=25070 ms  ISR nhận lần nhấn (hàng đợi: 2)
t=25130 ms  ISR nhận lần nhấn (hàng đợi: 3)
t=25190 ms  ISR nhận lần nhấn (hàng đợi: 4)
t=25250 ms  ISR nhận lần nhấn (hàng đợi: 5)
t=25310 ms  ISR nhận lần nhấn (hàng đợi: 6)
t=25370 ms  ISR nhận lần nhấn (hàng đợi: 7)
t=25600 ms  vòng lặp chạy lại: hàng đợi có 7 mục, đã bỏ 1
t=34000 ms  chạy ổn định 15 s: xóa bộ đếm WDT = 0 (chế độ vẫn an toàn tới lần khởi động sau)
== Tổng kết ==
cạnh vật lý 39, ISR nhận 11, vòng lặp xử lý 11, khóa chống dội 27, rơi vì đầy 1
WDT reset 3 lần, lần cho ăn 234, chế độ cuối: AN TOÀN
thức 1357 ms, ngủ 38643 ms -&gt; dòng trung bình 513.7 µA
pin 1000 mAh, tự xả 1 µA -&gt; khoảng 81 ngày (ví dụ với giả định: ngủ 5 µA, thức 15 mA)
== Nhịp tick đắt đến đâu? (mỗi tick thức 3 ms, giả định như trên) ==
tick    100 ms -&gt;   454.9 µA -&gt;    91 ngày
tick    500 ms -&gt;    95.0 µA -&gt;   434 ngày
tick   1000 ms -&gt;    50.0 µA -&gt;   817 ngày
tick   5000 ms -&gt;    14.0 µA -&gt;  2778 ngày</div>
<p>Read the output story by story:</p>
<ul>
<li><strong>Debounce:</strong> the press at 1200 ms has three bounce edges at 1202, 1205 and 1211 ms, all locked out. The storm at 20000 ms gets exactly one acceptance into the ISR; the other 19 edges are locked out. The three counts at the end — locked out (27), accepted (11) and dropped (1) — add up to exactly the 39 physical edges.</li>
<li><strong>Queue:</strong> while the loop is blocked for 600 ms, 8 presses 60 ms apart all pass the lockout; the queue accepts 7, the 8th is dropped and counted (dropped: 1). Nothing stops the ISR from running: that is why an ISR must be short and the queue must have room.</li>
<li><strong>Watchdog:</strong> the radio stops reporting alive from 12001 ms; the last feeding was at 12000 ms, so the watchdog expires at 14000 ms. The missing mask <code>0x02</code> means exactly RADIO. The fault repeats after every boot (simulating a persistent defect); at the third time the device enters safe mode and keeps living.</li>
<li><strong>Power:</strong> the device is awake for 1357 ms out of 40 seconds. The average current is 513.7 µA and about 81 days on a 1000 mAh battery — <em>an example under the assumptions</em> sleep 5 µA, awake 15 mA, 3 ms awake per beat. The last table shows the 100 ms beat is the culprit: with a 1-second beat it comes out to about 817 days. (Both figures rest on the 5 µA Power-down assumption; an IDLE sketch drawing mA would give far fewer days.) How to reduce it: deeper sleep and waking only when needed (lesson 7.5, and the 🚀 section).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — a "just to be safe" beat.</strong> A 100 ms beat only so the watchdog can take attendance sounds harmless, but 10 wake-ups per second are most of the energy the device uses. When designing for a battery, ask for every wake-up: <em>is this worth waking the CPU?</em> The numbers in the table are an assumed model; before trusting them, measure the real current with a current meter or a dedicated power analyser.</p></div>

<h3>🏢 How it is done at a company</h3>
<p>A company that builds battery or safety-related devices does not write firmware first and think about power and safety later; it follows a fixed chain of work:</p>
<ol>
<li><strong>Schematic review</strong> (design review): the hardware and software engineers sit together and read the current table of every pin from the datasheet — exactly table A in Project milestone 7 below — before the PCB is drawn.</li>
<li><strong>Resource budgets</strong>: write down in advance the maximum ISR time, which timer does what, the target sleep current and the target battery life. Later measure the real thing and compare with the budget; if it differs, fix the design instead of guessing.</li>
<li><strong>Coding rules</strong>: automotive and industrial teams often follow the MISRA C rule set (a set of safe-C coding rules written by the MISRA organisation) and use static-analysis tools to check automatically. ISR code often has its own rules: short, no blocking calls, shared variables <code>volatile</code> and protected in a clearly stated way.</li>
<li><strong>Testing before the board</strong>: pure C logic runs on a computer (as you just did) in a CI system; only then is it tried on hardware, sometimes in a "hardware-in-the-loop" rig that presses buttons and switches power on and off automatically.</li>
<li><strong>Measuring real current</strong>: use a current meter with a wide range (from µA to mA) because sleep and awake currents differ enormously.</li>
<li><strong>Reset log</strong>: a device in the field must record <em>why</em> it restarted (like your <code>boot_decide</code> and <code>hb_missing</code>). The Mars Pathfinder incident (1997) is an example: the system reset itself several times because of a priority inversion in VxWorks (a real-time operating system), and the engineers fixed it remotely by enabling priority inheritance (see lesson 7.4). The lesson for you: the watchdog rescues the device, while the reset-reason log helps the engineer find the root cause instead of letting the device reset forever.</li>
</ol>

<h3>🎤 Interviewers will ask</h3>
<ul>
<li><strong>"Why must an ISR be short? How do you move work out of the ISR?"</strong> — While an ISR runs, other interrupts of the same or lower priority are blocked (on AVR every other interrupt is blocked by default), so a long ISR delays the whole system. The ISR only records the event (sets a flag or pushes into a ring buffer) and lets the main loop do the work; no Serial printing, no <code>delay</code>.</li>
<li><strong>"Where do you feed the watchdog, and why not in the timer ISR?"</strong> — In the main loop, and only when every important task reports alive (attendance by bits). A timer ISR keeps running after the main loop has hung, so feeding there hides the hang.</li>
<li><strong>"A device is labelled 'sleep 5 µA' but the battery dies after a few weeks. What do you look for?"</strong> — Measure the real current in each state; check the support parts outside the chip (the regulator, the power LED, the USB-UART chip, the battery-sensing divider), the number of wake-ups per hour, the awake time of each, the battery's self-discharge, and buttons or pull-ups that leak current.</li>
</ul>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Store the <code>streak</code> of <code>BootRec</code> in EEPROM so it survives power loss, writing only when the value <em>changes</em> (the ATmega328P EEPROM is guaranteed for only a limited number of writes per cell). Write a fake EEPROM so you can test on the laptop.</li>
<li>Change the Timer1 beat from 100 ms to 1 s in <code>sketch.ino</code> (you need to call <code>pick_prescaler</code> and <code>ctc_top</code> again for 1 Hz on a 16-bit timer) and re-run <code>06-mo-phong-tong-hop.c</code> with the matching <code>tick_ms</code>; compare the battery life.</li>
<li>Add a test case for <code>isr_on_press</code>: a press exactly 50 ms after the previous one — accepted or dropped? Write the case, then adjust the code if needed to match the rule "less than 50 means drop".</li>
<li>Add a fourth task (for example battery measurement) to the attendance sheet. Which changes to <code>TASK_ALL</code> and to the tests are needed?</li>
</ul>

<h3>🛠 Project milestone 7: the electricity, time and battery budget for your own project</h3>
<p>Take the project you registered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Section 0</a>. <strong>Deliverables:</strong></p>
<ol>
<li><strong>Table A — GPIO:</strong> every load (LED, buzzer, relay, servo, motor) with its current, how it is driven (directly or through a transistor/MOSFET), the resistor (for a LED), and the total current of each pin group against the datasheet limit.</li>
<li><strong>Table B — Timers:</strong> which timer does what, the prescaler, TOP or ICR, the real frequency; state which timer Arduino already uses for <code>millis()</code>.</li>
<li><strong>Table C — ISRs:</strong> each interrupt with its source, maximum rate, ISR time (estimated or measured), CPU load, how it hands work to the loop (flag or queue), and, if there is a button, how it is debounced.</li>
<li><strong>Table D — Watchdog:</strong> the timeout (with a reason based on the longest blocking job), the list of tasks and bits, the safe-mode rule, and <em>the safe state of every output at reset</em>.</li>
<li><strong>Table E — Battery or supply:</strong> if battery powered, the life computed from sleep and awake currents; if mains/USB powered, write "not applicable" and compute the supply current needed.</li>
<li>At least 10 test cases running on the laptop, including a bouncing input, a full queue, <code>millis()</code> wrap-around and an "oversleep" case.</li>
<li>It runs on Wokwi (or the simulator you chose), with a Serial Monitor screenshot.</li>
</ol>
<p>The template below <em>generates</em> all five tables from the functions you wrote, so the document cannot drift from the code. The sample topic is an automatic fish feeder (deliberately not in the suggested list). Change the numbers to your own topic; the numbers in the sample are assumptions for illustration.</p>
<pre><code class="language-c">// 07-mau-moc.c - project milestone 7 template: an electricity - time - battery "budget sheet" for your topic
// Sample topic (NOT in the suggested list): an automatic fish feeder. CHANGE tables A..E to your own topic.
#include &lt;stdio.h&gt;
#include "c1-giai.h"
#include "c2-giai.h"
#include "c3-giai.h"
#include "c4-giai.h"
#include "c5-giai.h"

typedef struct { const char *name; const char *pin; char group; uint16_t load_ma; } Load;   // group: A or B

int main(void) {
    puts("PHIẾU NGÂN SÁCH CHƯƠNG 7 - đề tài mẫu: máy cho cá ăn (giả định, UNO 5 V, 16 MHz)");

    puts("A. GPIO: mỗi tải lái thế nào, điện trở nào, nhóm chân có vượt giới hạn không (bài 7.1)");
    const Load loads[] = {
        { "LED trạng thái", "D8", 'B', 10 }, { "LED lỗi", "D13", 'B', 10 },
        { "còi 5 V", "D7", 'B', 30 }, { "tín hiệu servo", "D9", 'B', 1 },
    };
    uint8_t group_b[4]; uint8_t nb = 0;
    for (int i = 0; i &lt; 4; i++) {
        const Load *l = &amp;loads[i];
        Drive d = drive_for_load(l-&gt;load_ma);
        // a load driven through a transistor leaves only a small control current (assumed 2 mA per pin)
        uint8_t from_pin = d == DRIVE_DIRECT ? (uint8_t)l-&gt;load_ma : 2;
        group_b[nb++] = from_pin;
        if (i &lt; 2) printf("  %s, chân %s: tải %u mA, trực tiếp, R = %u Ω (E12 %u Ω)&#92;n", l-&gt;name, l-&gt;pin, l-&gt;load_ma,
                          (unsigned)led_resistor_ohm(5000, 2000, l-&gt;load_ma * 1000u), (unsigned)e12_ceil(led_resistor_ohm(5000, 2000, l-&gt;load_ma * 1000u)));
        else printf("  %s, chân %s: tải %u mA, %s, chân chỉ gánh %u mA&#92;n", l-&gt;name, l-&gt;pin, l-&gt;load_ma,
                    d == DRIVE_DIRECT ? "trực tiếp" : "QUA TRANSISTOR", from_pin);
    }
    printf("  nhóm cấp dòng {B0-B5, D5-D7}: tổng %u mA &lt;= 150 mA -&gt; %s&#92;n", group_b[0] + group_b[1] + group_b[2] + group_b[3],
           group_within(group_b, 4, 150) ? "ĐẠT" : "VƯỢT");

    puts("B. Timer: dùng timer nào cho việc gì (bài 7.2)");
    printf("  Timer0: dành cho millis() của Arduino, không đụng vào&#92;n");
    printf("  Timer1: servo 50 Hz, bộ chia %u, ICR1 = %d&#92;n", (unsigned)pick_prescaler(16000000u, 50, 65535), (int)ctc_top(16000000u, pick_prescaler(16000000u, 50, 65535), 50, 65535));
    PwmCfg dim = pwm8_fast(10);
    printf("  Đèn nền 10 %%: OCR = %u -&gt; duty thật %.2f %%&#92;n", dim.ocr, (dim.ocr + 1) * 100.0 / 256.0);

    puts("C. ISR: tải CPU của ngắt (bài 7.3)");
    const double rate_hz = 20.0, isr_us = 4.0;       // assumption: a person presses at most 20 times/s, ISR 4 µs
    printf("  nút bấm %.0f lần/s x %.0f µs = %.0f µs mỗi giây -&gt; %.3f %% CPU&#92;n", rate_hz, isr_us, rate_hz * isr_us, rate_hz * isr_us / 1e6 * 100.0);
    printf("  hàng đợi %u mục, sức chứa thật %u, khóa chống dội %u ms&#92;n", (unsigned)RB_SIZE, (unsigned)(RB_SIZE - 1), (unsigned)LOCKOUT_MS);

    puts("D. Watchdog: chọn timeout (bài 7.4)");
    const uint16_t wdt_ms[] = { 15, 30, 60, 120, 250, 500, 1000, 2000, 4000, 8000 };
    const uint16_t worst_ms = 600;                   // assumption: a 600 ms servo move is the longest blocking job
    uint16_t pick = 8000;
    for (int i = 0; i &lt; 10; i++) if (wdt_ms[i] &gt;= 2u * worst_ms) { pick = wdt_ms[i]; break; }
    printf("  việc chặn lâu nhất %u ms, nhân 2 = %u ms -&gt; chọn %u ms&#92;n", worst_ms, 2u * worst_ms, pick);
    Heartbeat hb = { 0, TASK_SENSE | TASK_UI };
    hb_alive(&amp;hb, TASK_SENSE);
    printf("  tác vụ bắt buộc 0x%02X, mới báo sống 0x%02X, còn thiếu 0x%02X -&gt; %s&#92;n", hb.required, hb.seen, hb_missing(&amp;hb), hb_try_feed(&amp;hb) ? "cho ăn" : "KHÔNG cho ăn");

    puts("E. Pin: chu kỳ đo ngắn nhất để sống &gt;= 365 ngày (bài 7.5)");
    uint32_t p = min_period_s(2000.0, 8.0, 12000.0, 25.0, 20.0, 365.0);
    double avg = avg_current_ua(8.0, 12000.0, 25.0, p * 1000.0);
    printf("  pin 2000 mAh, ngủ 8 µA, thức 12 mA x 25 ms, tự xả 20 µA&#92;n");
    printf("  chu kỳ ngắn nhất = %u s -&gt; dòng trung bình %.1f µA -&gt; %.0f ngày&#92;n", (unsigned)p, avg, battery_days(2000.0, avg, 20.0));
    return 0;
}</code></pre>
<div class="out">PHIẾU NGÂN SÁCH CHƯƠNG 7 - đề tài mẫu: máy cho cá ăn (giả định, UNO 5 V, 16 MHz)
A. GPIO: mỗi tải lái thế nào, điện trở nào, nhóm chân có vượt giới hạn không (bài 7.1)
  LED trạng thái, chân D8: tải 10 mA, trực tiếp, R = 300 Ω (E12 330 Ω)
  LED lỗi, chân D13: tải 10 mA, trực tiếp, R = 300 Ω (E12 330 Ω)
  còi 5 V, chân D7: tải 30 mA, QUA TRANSISTOR, chân chỉ gánh 2 mA
  tín hiệu servo, chân D9: tải 1 mA, trực tiếp, chân chỉ gánh 1 mA
  nhóm cấp dòng {B0-B5, D5-D7}: tổng 23 mA &lt;= 150 mA -&gt; ĐẠT
B. Timer: dùng timer nào cho việc gì (bài 7.2)
  Timer0: dành cho millis() của Arduino, không đụng vào
  Timer1: servo 50 Hz, bộ chia 8, ICR1 = 39999
  Đèn nền 10 %: OCR = 25 -&gt; duty thật 10.16 %
C. ISR: tải CPU của ngắt (bài 7.3)
  nút bấm 20 lần/s x 4 µs = 80 µs mỗi giây -&gt; 0.008 % CPU
  hàng đợi 8 mục, sức chứa thật 7, khóa chống dội 50 ms
D. Watchdog: chọn timeout (bài 7.4)
  việc chặn lâu nhất 600 ms, nhân 2 = 1200 ms -&gt; chọn 2000 ms
  tác vụ bắt buộc 0x05, mới báo sống 0x01, còn thiếu 0x04 -&gt; KHÔNG cho ăn
E. Pin: chu kỳ đo ngắn nhất để sống &gt;= 365 ngày (bài 7.5)
  pin 2000 mAh, ngủ 8 µA, thức 12 mA x 25 ms, tự xả 20 µA
  chu kỳ ngắn nhất = 2 s -&gt; dòng trung bình 157.9 µA -&gt; 468 ngày</div>
<p>Look back at the lines of the output: the "pin only carries" part of the buzzer shows what the transistor means (the pin carries only a small control current, not 30 mA); table D shows that the watchdog is not an arbitrary number. A line you cannot explain is a question to take back to the brief.</p>
<h3>🧭 What this milestone means for each topic</h3>
<table>
<thead><tr><th>Topic</th><th>What you build now</th></tr></thead>
<tbody>
<tr><td>Smart traffic light</td><td>Pedestrian button through ISR + queue, a 1-second beat from a timer; PWM to dim the lights at night; a watchdog that catches a stuck state machine</td></tr>
<tr><td>Mini elevator</td><td>Floor-call buttons and limit switches through interrupts, so no request is lost; stepper pulses from a timer; on reset the door and motor go to a safe state</td></tr>
<tr><td>Code + card door lock</td><td>Keypad/card through interrupts; sleep between uses; decide lock or unlock on reset (and write why); the wrong-attempt count survives a reset</td></tr>
<tr><td>Weather station</td><td>A battery budget per measurement period; deep sleep between measurements; batch samples before sending</td></tr>
<tr><td>Smart home</td><td>Loads through an isolated relay module (or simulation only); a pin-group current table; the watchdog; schedules from a timer</td></tr>
<tr><td>Line-following car</td><td>Motor PWM through a MOSFET/H-bridge at a sensible frequency; a fixed control-loop beat from a timer; a watchdog that cuts the motors when the control loop hangs</td></tr>
<tr><td>Obstacle-avoiding car</td><td>Ultrasonic trigger and echo timing with a timer; a sweeping servo on Timer1; stop the car safely when the sensor signal is lost</td></tr>
<tr><td>Self-balancing two-wheel robot</td><td>A fixed control period set by a timer; an ISR time budget; a watchdog that cuts the motors when the control loop is late</td></tr>
<tr><td>IoT device fleet with OTA</td><td>Deep sleep and batching; safe mode after repeated boot failures; the reset-reason log sent to the server</td></tr>
<tr><td>Custom topic</td><td>Do all five tables A–E; for a table that does not apply, write why and replace it with an equivalent part of your topic</td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> (a) all five tables A–E have numbers and a one-sentence explanation; (b) table A has no pin group above the datasheet limit; (c) the test suite has at least 10 cases and the "queue full" case proves <code>dropped</code> increases; (d) table D states the output state at reset; (e) there is a Serial Monitor screenshot from the simulator.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>check.h</code>, <code>c1.h</code>, <code>01-test.c</code>; run it to see 2/12 GREEN.</li>
<li>Fill in the four functions of <code>c1.h</code> until 12/12 GREEN.</li>
<li>Deliberately change the comparison in <code>e12_ceil</code> to <code>e12[i] &gt; ohm</code>, run again, note which case turns RED, then fix it back.</li>
<li>Continue with challenges 2 to 5, taking each from RED to GREEN.</li>
<li>Run <code>06-mo-phong-tong-hop.c</code> (it needs the <code>cN-giai.h</code> files, or your GREEN versions renamed). Change <code>BLOCK_TO</code> to 28000 so the loop is blocked for 3000 ms and observe: does the watchdog expire (<code>WDT_MS</code> is 2000)?</li>
<li>Put the code on Wokwi and type <code>r</code> three times to reach safe mode.</li>
</ol>
<p><strong>Done when:</strong> (a) every <code>./tN</code> prints the result line with the numerator equal to the denominator (12/12, 13/13, 9/9, 14/14, 11/11); (b) step 3 has exactly one RED case, the one for exactly 330 Ω staying 330 Ω; (c) step 5 prints one more watchdog-expired line at 26900 ms with missing mask <code>0x05</code>, and you can explain why SENSE and UI are both missing (the whole loop was blocked, so no task reported alive); (d) the Wokwi Serial Monitor shows a <code>nhan nut luc … ms</code> line after you press the button.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">prescaler</span><span class="v">A circuit that divides the clock before it enters the timer counter, so the timer counts more slowly.</span></div>
  <div class="kv"><span class="k">CTC (clear timer on compare match)</span><span class="v">A timer mode that counts up to TOP, returns to 0 and reports once, producing an even beat.</span></div>
  <div class="kv"><span class="k">ISR (interrupt service routine)</span><span class="v">A short function that runs the moment an interrupt occurs, only records the event and hands control back.</span></div>
  <div class="kv"><span class="k">ring buffer</span><span class="v">A fixed array used round and round with two indexes, head and tail; one writer and one reader.</span></div>
  <div class="kv"><span class="k">watchdog</span><span class="v">An independent counter that resets the chip if it is not "fed" on time.</span></div>
  <div class="kv"><span class="k">heartbeat</span><span class="v">The signal each task sends to prove it is still running, often gathered as bits in one byte.</span></div>
  <div class="kv"><span class="k">safe mode</span><span class="v">A minimal operating mode when the system fails repeatedly, keeping the device usable and safe.</span></div>
  <div class="kv"><span class="k">duty cycle</span><span class="v">The share of time at the high level in one PWM period, or the share of time a device is awake.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>LED resistor = voltage difference / current, rounded up, then a standard value; loads above 20 mA go through a transistor; always add currents per pin group.</li>
<li>Timers: TOP = f_cpu / (prescaler × f) − 1 and it must divide evenly; PWM 0 % and 100 % must disconnect PWM because OCR = 0 still leaves one high tick.</li>
<li>An ISR only records the event; a one-writer one-reader ring queue needs no interrupt disabling; compare times with an unsigned difference.</li>
<li>Feed the watchdog only in the main loop and only when every task reports alive; three resets in a row means safe mode; remember the reset reason.</li>
<li>Sleep correctly: cli → check for work → sei + sleep back to back; battery life is decided by the wake-up period, not by the sleep current alone.</li>
<li>Pure C logic behind a hardware layer runs on a laptop and on the chip; a simulator helps you see, but you must still measure on real hardware when you have it.</li>
</ul>

<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to add parts, add files and read the Serial Monitor in the simulator.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">Look up the current limits (section 28), timers, watchdog and sleep modes this lab uses.</span></span>
</a>
<a class="link-card" href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">avr8js (Wokwi)</span><span class="lc-sub">The open-source AVR core simulator that runs in the browser: learn what a simulation can and cannot do.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun: LEDs</span><span class="lc-sub">More on LED current, forward voltage drop and current-limiting resistors.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Lab + Mốc dự án 7</span>
<h2>Bạn làm cảm biến cửa chạy pin: nhịp chuẩn, ngắt gọn, watchdog tự cứu và biết ngủ đúng cách</h2>
<p class="lead">Năm thử thách ôn trọn chương 7: dòng điện của chân GPIO (General Purpose Input/Output — chân vào/ra đa dụng) (7.1), timer (bộ định thời) và PWM (Pulse Width Modulation — điều chế độ rộng xung) (7.2), ngắt (interrupt) và bộ đệm vòng (7.3), watchdog (chó giữ nhà — bộ đếm độc lập tự reset chip khi treo) (7.4), chế độ ngủ (sleep mode) và tuổi thọ pin (7.5). Mỗi thử thách chạy ra ĐỎ trước, bạn sửa tới XANH. Sau đó ghép cả năm mảnh thành một thiết bị chạy thử trên máy tính, đưa lên Arduino UNO mô phỏng, rồi làm Mốc dự án 7.</p>
<p>Bạn đã làm đèn nhấp nháy bằng <code>millis()</code> (↪ Đã học ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a>), bắt nút bấm bằng ngắt ngoài (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a>) và chống dội nút (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4</a>). Ở đó thiết bị cắm cáp USB nên điện là thứ không bao giờ phải tính. Lab này đổi luật chơi: thiết bị chạy bằng pin, không ai đứng cạnh để bấm reset, nên mỗi micro-ampe, mỗi lần treo, mỗi lần ngắt chen ngang đều phải có kế hoạch. Cách làm giống bài lab chương 6 (↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-7-lab">bài 6.7</a>): logic nằm trong tệp riêng, có bộ kiểm thử chạy trên laptop, phần cứng chỉ là lớp mỏng thay được.</p>

<h3>🎯 Bối cảnh và đề bài: cảm biến cửa không dây chạy pin</h3>
<p>Tình huống giả định để học. Bạn ở phòng trọ (hoặc ký túc xá) và muốn biết cửa có bị mở khi mình vắng. Bạn làm một hộp nhỏ dán ở khung cửa: một công tắc (trên mô phỏng là nút bấm) báo cửa mở, một LED nháy cho thấy hộp đã nhận tín hiệu, một đèn trạng thái mờ mờ cho biết hộp còn sống, và một "bộ phận vô tuyến" (ở đây chỉ là một tác vụ giả) báo tin ra ngoài. Hộp chạy bằng pin nên phải ngủ gần hết thời gian.</p>
<p><strong>Yêu cầu của "khách hàng"</strong> (mỗi dòng sẽ thành ít nhất một ca kiểm thử):</p>
<ol>
<li><strong>GPIO (7.1):</strong> LED báo chạy từ 5 V, đèn LED đỏ rơi khoảng 2 V, dòng 10 mA: tính điện trở rồi chọn giá trị chuẩn. Còi 30 mA không được nối thẳng vào chân. Tổng dòng của mỗi nhóm chân không vượt giới hạn datasheet.</li>
<li><strong>Timer và PWM (7.2):</strong> nhịp 100 ms do Timer1 phần cứng tạo ra, không đếm bằng vòng lặp. Đèn trạng thái mờ 10 %: độ rộng xung đúng; 0 % phải tắt hẳn, không còn xung tí hon nào.</li>
<li><strong>Ngắt (7.3):</strong> ISR (Interrupt Service Routine — hàm phục vụ ngắt) chỉ làm hai việc rất ngắn: khoá chống dội 50 ms và ghi thời điểm vào hàng đợi. Vòng lặp chính mới in và xử lý. Hàng đợi đầy thì bỏ và đếm số bị bỏ.</li>
<li><strong>Watchdog (7.4):</strong> hết 2 giây không được cho ăn thì chip tự reset. Chỉ cho ăn khi cả ba tác vụ (cảm biến, vô tuyến, giao diện) đều báo sống. Ba lần reset liên tiếp thì vào chế độ an toàn, không đòi vô tuyến nữa.</li>
<li><strong>Ngủ (7.5):</strong> hết việc thì ngủ, nhưng không được "ngủ quên" khi nút bấm vừa xảy ra. Tính chu kỳ báo cáo ngắn nhất để pin sống ít nhất 365 ngày.</li>
<li>Không dùng <code>delay()</code>, không in Serial trong ISR, không cấp phát động.</li>
<li>Logic chạy được và kiểm được trên laptop, không cần board.</li>
</ol>
<p><strong>Hộp này làm gì mỗi lúc?</strong> Phần lớn thời gian nó ngủ. Hai thứ đánh thức nó: ngắt của nút bấm (bất kỳ lúc nào) và nhịp 100 ms của Timer1. Mỗi lần thức, nó xử lý hàng đợi, báo sống cho watchdog rồi ngủ tiếp.</p>
<div class="callout warn"><p><strong>Ngủ kiểu nào, con số nào?</strong> Số 5 µA dùng để tính pin ở thử thách 5 là ngủ <em>Power-down</em>, đánh thức bằng ngắt nút hoặc WDT (không dùng Timer1, không dùng <code>millis()</code>). Sketch ở mục 🔌 ngủ IDLE với nhịp Timer1 100 ms chỉ để bạn quan sát logic; dòng thật cỡ vài mA (xem mục 🔌), nên sketch Wokwi <em>không</em> đạt các con số pin của thử thách 5. Hãy đo thật bằng đồng hồ đo dòng.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">NGỦ (idle)</span><span class="lz-d">CPU dừng, ngoại vi vẫn chạy. Chờ ngắt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">NGẮT đánh thức</span><span class="lz-d">Nút bấm: ISR ghi giờ vào hàng đợi. Timer1: ISR đặt cờ nhịp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">XỬ LÝ trong vòng lặp</span><span class="lz-d">Rút hàng đợi, in, nháy LED. Mỗi tác vụ báo sống.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">CHO ĂN nếu đủ</span><span class="lz-d">Cả ba bit đã bật mới được <code>wdt_reset()</code>. Thiếu thì để watchdog tự reset.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">NGỦ lại an toàn</span><span class="lz-d">Tắt ngắt, kiểm còn việc không, rồi bật ngắt và ngủ liền nhau.</span></div>
</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">sketch.ino</span><span class="lz-v">Biết chân nào là gì, thanh ghi Timer1, <code>wdt_enable</code>, lệnh ngủ (🔌 mô phỏng).</span></div>
  <div class="lz-layer"><span class="lz-k">c2.h · c3.h · c4.h</span><span class="lz-v">Logic thuần C: tính timer và PWM, hàng đợi ngắt, điểm danh watchdog và quyết định khởi động (thử thách 2, 3, 4).</span></div>
  <div class="lz-layer"><span class="lz-k">c1.h · c5.h</span><span class="lz-v">Tính toán thiết kế: điện trở, nhóm chân, dòng trung bình, tuổi thọ pin, quy tắc đi ngủ (thử thách 1, 5).</span></div>
  <div class="lz-layer"><span class="lz-k">check.h · 0N-test.c</span><span class="lz-v">Bộ kiểm thử chạy trên laptop. Không đụng vào.</span></div>
</div>
<p>Sơ đồ đầu là <em>hành vi</em> (thiết bị làm gì theo thời gian), sơ đồ sau là <em>cấu trúc</em> (mã nằm ở đâu). Hàm nào cũng nằm ngoài <code>sketch.ino</code> được thì chạy kiểm thử trên laptop được: đó là điều chương 6 đã dạy (↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>).</p>

<p>Hình dung mô hình để bàn: một khung cửa nhỏ làm bằng bìa, một công tắc nhỏ ở khe cửa, một board vi điều khiển trên breadboard, hai LED và một đế pin. Trong lab bạn không cần mua gì: nút bấm trên mô phỏng thay công tắc cửa, LED thay đèn báo.</p>
<div class="callout danger"><strong>An toàn điện và pin.</strong> Lab này chỉ dùng điện áp thấp hoặc mô phỏng. Còi, relay, động cơ KHÔNG nối thẳng vào chân vi điều khiển: chân chỉ chịu được dòng nhỏ, tải lớn phải qua transistor hoặc MOSFET và có diode chặn xung ngược (bài 7.1). Nếu sau này bạn gắn thêm đèn hay quạt chạy điện lưới 220 V thì chỉ dùng module relay cách ly đã đóng vỏ và có người có chuyên môn hướng dẫn; tự đấu dây vào ổ cắm có thể gây chết người. Pin lithium (LiPo, Li-ion) có thể cháy nếu bị đoản mạch, sạc sai hoặc dập: thiết bị chạy pin thật cần mạch bảo vệ và không để hai cực chạm nhau. Trước khi sờ vào board thật, chạm vào vật kim loại nối đất để xả tĩnh điện.</div>

<h3>🛠 Chuẩn bị: thư mục, cách chạy, vài mẹo C</h3>
<p>Cần một trình biên dịch C (lệnh <code>cc</code>; macOS cài Xcode command-line tools, Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-7-6-lab/</code> và lưu từng đoạn mã dưới đây thành tệp có tên ghi ở dòng chú thích đầu tiên. Tệp <code>0N-test.c</code> là bộ kiểm thử, <strong>không sửa</strong>; bạn chỉ điền các chỗ <code>TODO</code> (việc cần làm) trong tệp <code>cN.h</code>. Tệp đầu tiên là bộ khung kiểm thử dùng chung:</p>
<pre><code class="language-c">// check.h - bộ kiểm thử tí hon dùng chung cho mọi thử thách
#include &lt;stdio.h&gt;
static int n_pass = 0, n_all = 0;
#define CHECK(name, cond) do { int ok_ = (cond); n_all++; n_pass += ok_; &#92;
    printf("  %s  %s&#92;n", ok_ ? "XANH" : "ĐỎ  ", name); } while (0)
#define REPORT() (printf("KẾT QUẢ: %d/%d XANH&#92;n", n_pass, n_all), n_pass == n_all ? 0 : 1)</code></pre>
<p><code>#define</code> là macro: đoạn chữ được thay vào trước khi biên dịch. <code>CHECK(tên, điều kiện)</code> tính điều kiện, đếm, rồi in XANH (đạt) hoặc ĐỎ (trượt). <code>REPORT()</code> in tổng kết và trả mã thoát 0 khi mọi ca đạt, 1 khi còn trượt; hệ thống CI (Continuous Integration — tự chạy kiểm thử mỗi lần đẩy mã) dựa vào mã thoát này, như bài 6.6.</p>
<p>Chạy thử từng bước, ví dụ với thử thách 1:</p>
<pre><code class="language-bash">cd chay/emb-7-6-lab
cc -std=c11 -Wall -O2 -o t1 01-test.c -lm &amp;&amp; ./t1                # chạy mã của bạn
cc -std=c11 -Wall -O2 -DLOI_GIAI -o t1 01-test.c -lm &amp;&amp; ./t1   # chạy lời giải tham khảo</code></pre>
<p>Cờ <code>-DLOI_GIAI</code> bật nhánh <code>#ifdef LOI_GIAI</code> trong tệp kiểm thử, để nó dùng <code>c1-giai.h</code> thay vì <code>c1.h</code>. Tệp lời giải nằm ở mục ✅ cuối bài; đừng mở trước khi tự làm.</p>
<p>Cú pháp C dùng trong lab, giải thích tại chỗ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>static inline</code></span><span class="v">Hàm nhỏ viết trong tệp <code>.h</code>: <code>inline</code> cho trình biên dịch dán thân hàm vào chỗ gọi, <code>static</code> để nhiều tệp cùng include không báo trùng tên.</span></div>
  <div class="kv"><span class="k"><code>uint8_t</code>, <code>uint32_t</code></span><span class="v">Số nguyên không dấu có độ rộng cố định: 8 bit (0..255), 32 bit (0..4294967295). Trên AVR, <code>int</code> chỉ có 16 bit nên phải ghi rõ (bài 6.1).</span></div>
  <div class="kv"><span class="k"><code>x &amp; (RB_SIZE - 1u)</code></span><span class="v">Với <code>RB_SIZE</code> = 8, <code>RB_SIZE - 1</code> = 7 = nhị phân 111. Phép AND với 7 giữ ba bit thấp, nên <code>(7 + 1) &amp; 7</code> = 0: chỉ số quay vòng mà không cần chia.</span></div>
  <div class="kv"><span class="k">hiệu không dấu <code>(uint32_t)(now - last)</code></span><span class="v">Số không dấu 32 bit "quay vòng" ở 2<sup>32</sup>. Ví dụ <code>30 - 4294967280</code> ra 46 chứ không âm, nên so sánh thời gian vẫn đúng khi <code>millis()</code> quay về 0.</span></div>
  <div class="kv"><span class="k"><code>volatile</code></span><span class="v">Báo trình biên dịch: giá trị có thể đổi ngoài tầm mắt (ngắt, phần cứng), mỗi lần dùng phải đọc lại từ bộ nhớ (bài 6.1, 7.3).</span></div>
  <div class="kv"><span class="k">con trỏ hàm <code>typedef void (*Hook)(Cpu *)</code></span><span class="v"><code>Hook</code> là kiểu "địa chỉ của một hàm nhận <code>Cpu *</code>". Gán hàm thật hay hàm giả vào đều gọi được; thử thách 5 dùng nó để chèn sự kiện đúng lúc.</span></div>
  <div class="kv"><span class="k"><code>_BV(b)</code></span><span class="v">Macro có sẵn của AVR, nghĩa là <code>(1 &lt;&lt; b)</code>: số chỉ có bit <code>b</code> bằng 1.</span></div>
  <div class="kv"><span class="k"><code>__attribute__((section(".noinit")))</code></span><span class="v">Đặt biến vào vùng RAM mà đoạn khởi động KHÔNG xoá về 0, nên giá trị còn sau khi watchdog reset (bài 7.4).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "XANH hết là xong".</strong> Hãy nhìn output mã rỗng ở các thử thách: vài ca vẫn XANH vì hàm rỗng tình cờ đúng (ví dụ "Vcc không lớn hơn Vf thì trả 0"). Bộ kiểm thử chỉ chứng minh những ca nó thử. Hãy chạy một lần khi hàm còn rỗng để biết ca nào thật sự bắt được lỗi, rồi tự thêm ca của bạn.</p></div>

<h3>1️⃣ Thử thách 1 — GPIO về mặt điện: điện trở, cách lái tải, giới hạn nhóm chân (bài 7.1)</h3>
<p>Liên tưởng: chân vi điều khiển giống một vòi nhỏ trên đường ống lớn. Vòi chịu được dòng nhỏ; muốn cấp nước cho cả vườn thì phải dùng vòi nhỏ ấy để <em>mở van to</em> (transistor, MOSFET). Còn mỗi nhóm chân giống một cầu dao tổng cho cả dãy phòng: từng phòng đều dùng ít, nhưng cộng lại cầu dao vẫn nhảy.</p>
<p><strong>Yêu cầu</strong> — điền bốn hàm trong <code>c1.h</code>:</p>
<ol>
<li><code>led_resistor_ohm</code>: R = (Vcc − Vf) / I. Đơn vị đầu vào là mV và µA, kết quả là Ω, <em>làm tròn lên</em> (làm tròn xuống thì dòng thật sẽ lớn hơn dòng mong muốn).</li>
<li><code>e12_ceil</code>: tìm giá trị điện trở chuẩn <strong>E12</strong> (dãy 12 giá trị mỗi thập phân: 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820 Ω, rồi nhân 10) nhỏ nhất mà không nhỏ hơn giá trị tính được. Cửa hàng linh kiện chỉ bán các giá trị chuẩn.</li>
<li><code>drive_for_load</code>: tải không quá 20 mA thì nối thẳng chân; lớn hơn thì phải qua transistor hoặc MOSFET. Con số 20 mA là quy tắc an toàn của khoá này (bài 7.1); mức 40 mA mỗi chân trong datasheet là <em>giới hạn tối đa tuyệt đối</em>, không phải mức để chạy lâu dài.</li>
<li><code>group_within</code>: tổng dòng của một nhóm chân có nằm trong giới hạn của nhóm không (datasheet ATmega328P: hút dòng tối đa 100 mA mỗi nhóm, cấp dòng tối đa 150 mA mỗi nhóm).</li>
</ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 1 — mỗi chân</div><div class="lz-nsub">Quy tắc khoá: ≤ 20 mA. Datasheet: tối đa tuyệt đối 40 mA. Tính bằng <code>led_resistor_ohm</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 2 — mỗi nhóm chân</div><div class="lz-nsub">Hút ≤ 100 mA; cấp ≤ 150 mA mỗi nhóm (xem bài 7.1). Kiểm bằng <code>group_within</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 3 — cả chip</div><div class="lz-nsub">Chân VCC và GND chịu tổng 200 mA. Tải lớn: dùng <code>drive_for_load</code> để chuyển sang transistor.</div></div></div>
</div>
<pre><code class="language-c">// c1.h - THỬ THÁCH 1: điền thân hàm (hiện đang rỗng)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Điện trở hạn dòng LED (ohm), làm tròn LÊN: R = (Vcc - Vf) / I
static inline uint32_t led_resistor_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
    return 0;       // TODO
}

// Giá trị điện trở chuẩn E12 nhỏ nhất mà &gt;= ohm (từ 100 Ω tới 10 kΩ)
static inline uint32_t e12_ceil(uint32_t ohm) {
    return 0;       // TODO
}

typedef enum { DRIVE_DIRECT, DRIVE_TRANSISTOR } Drive;
// Tải &lt;= 20 mA nối thẳng vào chân; lớn hơn phải qua transistor hoặc MOSFET
static inline Drive drive_for_load(uint16_t load_ma) {
    return DRIVE_DIRECT;    // TODO
}

// Tổng dòng của một nhóm chân (mảng ma[n], đơn vị mA) có nằm trong giới hạn không?
static inline bool group_within(const uint8_t *ma, uint8_t n, uint16_t limit_ma) {
    return true;    // TODO
}</code></pre>
<pre><code class="language-c">// 01-test.c - bộ kiểm thử thử thách 1 (không sửa tệp này)
#include "check.h"
#ifdef LOI_GIAI
#include "c1-giai.h"
#else
#include "c1.h"
#endif

int main(void) {
    puts("== Thử thách 1: GPIO về mặt điện (bài 7.1) ==");
    CHECK("LED đỏ 5 V, Vf 2 V, 10 mA -&gt; 300 Ω", led_resistor_ohm(5000, 2000, 10000) == 300);
    CHECK("LED 3,3 V, Vf 2 V, 5 mA -&gt; 260 Ω", led_resistor_ohm(3300, 2000, 5000) == 260);
    CHECK("chia không hết thì làm tròn LÊN (7 mA -&gt; 429 Ω)", led_resistor_ohm(5000, 2000, 7000) == 429);
    CHECK("Vcc không lớn hơn Vf thì trả 0", led_resistor_ohm(1800, 2000, 10000) == 0);
    CHECK("E12 của 300 Ω là 330 Ω", e12_ceil(300) == 330);
    CHECK("E12 của đúng 330 Ω vẫn là 330 Ω", e12_ceil(330) == 330);
    CHECK("E12 của 331 Ω là 390 Ω", e12_ceil(331) == 390);
    CHECK("E12 của 429 Ω là 470 Ω; của 50 Ω là 100 Ω", e12_ceil(429) == 470 &amp;&amp; e12_ceil(50) == 100);
    CHECK("LED 10 mA, còi 30 mA, relay 70 mA chọn cách lái",
          drive_for_load(10) == DRIVE_DIRECT &amp;&amp; drive_for_load(20) == DRIVE_DIRECT &amp;&amp;
          drive_for_load(30) == DRIVE_TRANSISTOR &amp;&amp; drive_for_load(70) == DRIVE_TRANSISTOR);
    const uint8_t leds4[] = { 15, 15, 15, 15 };
    const uint8_t leds8[] = { 20, 20, 20, 20, 20, 20, 20, 20 };
    const uint8_t leds6[] = { 18, 18, 18, 18, 18, 18 };
    CHECK("4 LED x 15 mA = 60 mA nằm trong nhóm 100 mA", group_within(leds4, 4, 100));
    CHECK("8 LED x 20 mA = 160 mA vượt nhóm cấp dòng 150 mA", !group_within(leds8, 8, 150));
    CHECK("6 LED x 18 mA = 108 mA vượt nhóm hút dòng 100 mA", !group_within(leds6, 6, 100));

    uint32_t r = e12_ceil(led_resistor_ohm(5000, 2000, 10000));
    printf("minh hoạ: R chuẩn = %u Ω -&gt; dòng thật = %.2f mA&#92;n", (unsigned)r, r ? (5.0 - 2.0) / r * 1000.0 : 0.0);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 1: GPIO về mặt điện (bài 7.1) ==
  ĐỎ    LED đỏ 5 V, Vf 2 V, 10 mA -&gt; 300 Ω
  ĐỎ    LED 3,3 V, Vf 2 V, 5 mA -&gt; 260 Ω
  ĐỎ    chia không hết thì làm tròn LÊN (7 mA -&gt; 429 Ω)
  XANH  Vcc không lớn hơn Vf thì trả 0
  ĐỎ    E12 của 300 Ω là 330 Ω
  ĐỎ    E12 của đúng 330 Ω vẫn là 330 Ω
  ĐỎ    E12 của 331 Ω là 390 Ω
  ĐỎ    E12 của 429 Ω là 470 Ω; của 50 Ω là 100 Ω
  ĐỎ    LED 10 mA, còi 30 mA, relay 70 mA chọn cách lái
  XANH  4 LED x 15 mA = 60 mA nằm trong nhóm 100 mA
  ĐỎ    8 LED x 20 mA = 160 mA vượt nhóm cấp dòng 150 mA
  ĐỎ    6 LED x 18 mA = 108 mA vượt nhóm hút dòng 100 mA
minh hoạ: R chuẩn = 0 Ω -&gt; dòng thật = 0.00 mA
KẾT QUẢ: 2/12 XANH</div>
<p>Ví dụ trong mã dùng giả định: LED đỏ rơi khoảng 2 V, nguồn 5 V, dòng 10 mA. Với 3 V chênh áp và 10 mA, R = 3 V / 10 mA = 300 Ω, không có trong dãy E12, nên chọn 330 Ω. Nếu chọn 270 Ω (nhỏ hơn) thì dòng thật hơn 10 mA một chút; thường vẫn chấp nhận được với LED, nhưng quy tắc an toàn là làm tròn <em>lên</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhóm chân cộng lại.</strong> Tám LED, mỗi LED 20 mA, mỗi chân đều "hợp lệ" ở tầng 1 mà cộng lại 160 mA vượt nhóm cấp dòng 150 mA. Trường hợp sáu LED hút 18 mA mỗi cái cũng vượt 100 mA của nhóm hút dòng. Hậu quả không phải khói bốc lên ngay: vượt giới hạn nhóm là chạy ngoài thông số: điện áp chân sụt, chip nóng hơn, tuổi thọ và độ tin cậy giảm; hậu quả không dự đoán được. Cách tránh: chia LED sang hai nhóm cổng, hạ dòng mỗi LED, hoặc dùng transistor/IC chuyên lái LED.</p></div>

<h3>2️⃣ Thử thách 2 — Timer và PWM: tính bộ chia, TOP và độ rộng xung (bài 7.2)</h3>
<p>Liên tưởng: timer là đồng hồ cát tự lật. <strong>Bộ chia</strong> (prescaler) là việc đổi hạt cát nhỏ thành hạt to: chia 64 nghĩa là chờ 64 nhịp xung đồng hồ mới đếm lên 1. <strong>TOP</strong> là vạch "đầy" của đồng hồ cát: đếm tới đó thì lật lại và báo một lần.</p>
<p><strong>Yêu cầu</strong> — điền ba hàm trong <code>c2.h</code>:</p>
<ol>
<li><code>ctc_top</code>: chế độ CTC (Clear Timer on Compare match — xoá bộ đếm khi so khớp) có TOP = f_cpu / (bộ chia × f_mong_muốn) − 1. Trả −1 nếu không chia hết (tần số thật sẽ lệch) hoặc TOP vượt <code>top_max</code> (255 với timer 8 bit, 65535 với timer 16 bit).</li>
<li><code>pick_prescaler</code>: thử các bộ chia {1, 8, 64, 256, 1024} từ nhỏ tới lớn, trả bộ chia đầu tiên cho TOP hợp lệ. Bộ chia nhỏ cho độ phân giải mịn hơn.</li>
<li><code>pwm8_fast</code>: PWM nhanh (Fast PWM) 8 bit, không đảo. <strong>OCR</strong> (Output Compare Register — thanh ghi so sánh ngõ ra) là con số mà bộ đếm được đem so; độ rộng xung thật = (OCR + 1) / 256. Vì thế <strong>OCR = 0 vẫn còn một nhịp cao</strong> (0,39 %), muốn tắt hẳn phải ngắt PWM và ép chân xuống mức thấp; 100 % thì ép lên mức cao.</li>
</ol>
<pre><code class="language-c">// c2.h - THỬ THÁCH 2: điền thân hàm (hiện đang rỗng)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Chế độ CTC: TOP = f_cpu / (presc * f_hz) - 1. Trả -1 nếu không chia hết
// hoặc TOP &gt; top_max (255 cho timer 8 bit, 65535 cho timer 16 bit).
static inline int32_t ctc_top(uint32_t f_cpu, uint16_t presc, uint32_t f_hz, uint32_t top_max) {
    return -1;      // TODO
}

// Chọn bộ chia NHỎ NHẤT trong {1, 8, 64, 256, 1024} cho TOP hợp lệ. Không có thì trả 0.
static inline uint16_t pick_prescaler(uint32_t f_cpu, uint32_t f_hz, uint32_t top_max) {
    return 0;       // TODO
}

// Cấu hình Fast PWM 8 bit không đảo cho độ rộng xung theo phần trăm.
typedef struct { bool pwm_on; bool level; uint8_t ocr; } PwmCfg;
static inline PwmCfg pwm8_fast(uint8_t percent) {
    PwmCfg c = { false, false, 0 };
    return c;       // TODO
}</code></pre>
<pre><code class="language-c">// 02-test.c - bộ kiểm thử thử thách 2 (không sửa tệp này)
#include "check.h"
#ifdef LOI_GIAI
#include "c2-giai.h"
#else
#include "c2.h"
#endif

int main(void) {
    puts("== Thử thách 2: timer và PWM (bài 7.2) ==");
    const uint32_t F = 16000000u;
    CHECK("CTC 1 kHz, bộ chia 64: TOP = 249", ctc_top(F, 64, 1000, 255) == 249);
    CHECK("CTC 1 Hz, bộ chia 8: TOP quá lớn cho 16 bit", ctc_top(F, 8, 1, 65535) == -1);
    CHECK("CTC 1 Hz, bộ chia 256: TOP = 62499", ctc_top(F, 256, 1, 65535) == 62499);
    CHECK("3 kHz với bộ chia 64 không chia hết", ctc_top(F, 64, 3000, 255) == -1);
    CHECK("timer 8 bit, 1 kHz chọn bộ chia 64", pick_prescaler(F, 1000, 255) == 64);
    CHECK("timer 16 bit, 10 Hz chọn bộ chia 64 (TOP 24999)",
          pick_prescaler(F, 10, 65535) == 64 &amp;&amp; ctc_top(F, 64, 10, 65535) == 24999);
    CHECK("timer 8 bit, 100 Hz không có bộ chia chính xác", pick_prescaler(F, 100, 255) == 0);
    CHECK("timer 16 bit, 100 Hz chọn bộ chia 8", pick_prescaler(F, 100, 65535) == 8);
    PwmCfg z = pwm8_fast(0), h = pwm8_fast(100), m = pwm8_fast(50);
    CHECK("0 % tắt hẳn PWM, ép mức thấp", !z.pwm_on &amp;&amp; !z.level);
    CHECK("100 % tắt PWM, ép mức cao", !h.pwm_on &amp;&amp; h.level);
    CHECK("50 % -&gt; OCR = 127", m.pwm_on &amp;&amp; m.ocr == 127);
    CHECK("25 % -&gt; OCR = 63; 1 % -&gt; OCR = 2",
          pwm8_fast(25).pwm_on &amp;&amp; pwm8_fast(25).ocr == 63 &amp;&amp; pwm8_fast(1).ocr == 2);
    CHECK("percent &gt; 100 kẹp về 100 %", pwm8_fast(200).level &amp;&amp; !pwm8_fast(200).pwm_on);

    puts("minh hoạ: phần trăm -&gt; OCR -&gt; duty thật = (OCR+1)/256");
    const uint8_t ps[] = { 1, 10, 25, 50, 75, 99 };
    for (int i = 0; i &lt; 6; i++) {
        PwmCfg c = pwm8_fast(ps[i]);
        printf("  %3u %% -&gt; OCR=%3u -&gt; %.2f %%&#92;n", ps[i], c.ocr, (c.ocr + 1) * 100.0 / 256.0);
    }
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 2: timer và PWM (bài 7.2) ==
  ĐỎ    CTC 1 kHz, bộ chia 64: TOP = 249
  XANH  CTC 1 Hz, bộ chia 8: TOP quá lớn cho 16 bit
  ĐỎ    CTC 1 Hz, bộ chia 256: TOP = 62499
  XANH  3 kHz với bộ chia 64 không chia hết
  ĐỎ    timer 8 bit, 1 kHz chọn bộ chia 64
  ĐỎ    timer 16 bit, 10 Hz chọn bộ chia 64 (TOP 24999)
  XANH  timer 8 bit, 100 Hz không có bộ chia chính xác
  ĐỎ    timer 16 bit, 100 Hz chọn bộ chia 8
  XANH  0 % tắt hẳn PWM, ép mức thấp
  ĐỎ    100 % tắt PWM, ép mức cao
  ĐỎ    50 % -&gt; OCR = 127
  ĐỎ    25 % -&gt; OCR = 63; 1 % -&gt; OCR = 2
  ĐỎ    percent &gt; 100 kẹp về 100 %
minh hoạ: phần trăm -&gt; OCR -&gt; duty thật = (OCR+1)/256
    1 % -&gt; OCR=  0 -&gt; 0.39 %
   10 % -&gt; OCR=  0 -&gt; 0.39 %
   25 % -&gt; OCR=  0 -&gt; 0.39 %
   50 % -&gt; OCR=  0 -&gt; 0.39 %
   75 % -&gt; OCR=  0 -&gt; 0.39 %
   99 % -&gt; OCR=  0 -&gt; 0.39 %
KẾT QUẢ: 4/13 XANH</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "0 % mà đèn vẫn le lói".</strong> Với Fast PWM 8 bit, ghi OCR = 0 vẫn tạo một xung rộng 1/256 chu kỳ. Đèn LED nhìn thấy được ánh sáng mờ đó trong phòng tối, hoặc động cơ nhích nhẹ. Hàm <code>pwm8_fast</code> của bạn phải trả <code>pwm_on = false</code> ở 0 % và 100 %. Chi tiết nằm ở bài 7.2.</p></div>

<h3>3️⃣ Thử thách 3 — ISR ngắn và bộ đệm vòng (bài 7.3)</h3>
<p>Liên tưởng: ISR giống chuông cửa. Có người bấm chuông thì người trực chỉ làm <em>một việc</em>: ghi giờ vào sổ rồi quay lại chỗ cũ. Bà chủ nhà (vòng lặp chính) đọc sổ sau và xử lý từng khách. <strong>Bộ đệm vòng</strong> (ring buffer) là cuốn sổ có 8 dòng: ghi hết dòng cuối thì quay lại dòng đầu, miễn là chưa ghi đè chỗ bà chủ chưa đọc.</p>
<p><strong>Yêu cầu</strong> — điền bốn hàm trong <code>c3.h</code>:</p>
<ol>
<li><code>rb_push</code> (ISR gọi): ghi vào ô <code>head</code>, rồi mới dịch <code>head</code>. Đầy thì tăng <code>dropped</code> và trả <code>false</code>. Ta chừa một ô trống để phân biệt "đầy" (<code>head + 1 == tail</code>) với "rỗng" (<code>head == tail</code>), nên sức chứa thật là 7.</li>
<li><code>rb_pop</code> (vòng lặp gọi): đọc ô <code>tail</code>, rồi mới dịch <code>tail</code>.</li>
<li><code>rb_count</code>: số phần tử đang chờ, đúng cả khi chỉ số đã quay vòng.</li>
<li><code>isr_on_press</code>: bỏ cạnh xuất hiện chưa đủ 50 ms sau lần nhận hợp lệ trước; ngược lại đẩy thời điểm vào hàng đợi. Phép trừ thời gian phải là hiệu <em>không dấu</em>.</li>
</ol>
<p>Vì sao <code>head</code> chỉ do ISR ghi và <code>tail</code> chỉ do vòng lặp ghi? Mỗi biến chỉ có <em>một người ghi</em> nên không cần tắt ngắt khi đẩy và rút (đây là hàng đợi "không khoá" ở bài 7.3). Đó cũng là lý do ta ghi dữ liệu <em>trước</em> rồi mới "công bố" bằng chỉ số.</p>
<pre><code class="language-c">// c3.h - THỬ THÁCH 3: điền thân hàm (hiện đang rỗng)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define RB_SIZE 8u                     // lũy thừa của 2: chỉ số quay vòng bằng phép AND
#define LOCKOUT_MS 50u                 // sau một lần nhấn hợp lệ, bỏ qua mọi cạnh trong 50 ms

// Bộ đệm vòng: ISR chỉ ghi head, vòng lặp chính chỉ ghi tail
typedef struct {
    volatile uint8_t head, tail;
    volatile uint32_t buf[RB_SIZE];
    uint16_t dropped;                  // đếm sự kiện bị bỏ vì đầy
} Ring;

// ISR gọi: đặt v vào hàng đợi. Đầy thì tăng dropped và trả false.
static inline bool rb_push(Ring *r, uint32_t v) {
    return false;   // TODO
}

// Vòng lặp gọi: lấy phần tử cũ nhất ra *v. Rỗng thì trả false.
static inline bool rb_pop(Ring *r, uint32_t *v) {
    return false;   // TODO
}

// Số phần tử đang chờ trong hàng đợi
static inline uint8_t rb_count(const Ring *r) {
    return 0;       // TODO
}

// Nút bấm: ISR chống dội bằng khóa 50 ms rồi đưa thời điểm vào hàng đợi
typedef struct { Ring q; uint32_t last_ms; bool seen; } PressQ;
static inline bool isr_on_press(PressQ *p, uint32_t now_ms) {
    return false;   // TODO: bỏ cạnh cách lần hợp lệ trước &lt; 50 ms; hiệu thời gian PHẢI không dấu
}</code></pre>
<pre><code class="language-c">// 03-test.c - bộ kiểm thử thử thách 3 (không sửa tệp này)
#include "check.h"
#ifdef LOI_GIAI
#include "c3-giai.h"
#else
#include "c3.h"
#endif

int main(void) {
    puts("== Thử thách 3: ISR ngắn và bộ đệm vòng (bài 7.3) ==");
    Ring r = {0};
    uint32_t v = 0;
    CHECK("hàng đợi rỗng: pop trả false", !rb_pop(&amp;r, &amp;v) &amp;&amp; rb_count(&amp;r) == 0);
    int pushed = 0;
    for (uint32_t i = 1; i &lt;= 7; i++) pushed += rb_push(&amp;r, i * 10);
    CHECK("nhận đúng 7 phần tử (sức chứa = RB_SIZE - 1)", pushed == 7 &amp;&amp; rb_count(&amp;r) == 7);
    CHECK("phần tử thứ 8 bị bỏ, dropped = 1", !rb_push(&amp;r, 80) &amp;&amp; r.dropped == 1 &amp;&amp; rb_count(&amp;r) == 7);
    bool fifo = true;
    for (uint32_t i = 1; i &lt;= 3; i++) fifo = fifo &amp;&amp; rb_pop(&amp;r, &amp;v) &amp;&amp; v == i * 10;
    CHECK("lấy ra đúng thứ tự vào trước ra trước", fifo &amp;&amp; rb_count(&amp;r) == 4);
    for (uint32_t i = 100; i &lt; 103; i++) rb_push(&amp;r, i);        // chỉ số quay vòng qua ranh giới
    uint32_t seq[8]; int n = 0;
    while (rb_pop(&amp;r, &amp;v) &amp;&amp; n &lt; 8) seq[n++] = v;
    CHECK("sau khi quay vòng chỉ số, thứ tự vẫn đúng",
          n == 7 &amp;&amp; seq[0] == 40 &amp;&amp; seq[3] == 70 &amp;&amp; seq[4] == 100 &amp;&amp; seq[6] == 102);

    PressQ p = {{0}, 0, false};
    const uint32_t bounce[] = { 1000, 1002, 1005, 1011, 1019, 1300, 1304 };
    int acc = 0;
    for (int i = 0; i &lt; 7; i++) acc += isr_on_press(&amp;p, bounce[i]);
    CHECK("7 cạnh dội của 2 lần nhấn -&gt; 2 sự kiện", acc == 2 &amp;&amp; rb_count(&amp;p.q) == 2);
    CHECK("thời điểm trong hàng đợi là 1000 và 1300",
          rb_pop(&amp;p.q, &amp;v) &amp;&amp; v == 1000 &amp;&amp; rb_pop(&amp;p.q, &amp;v) &amp;&amp; v == 1300);

    PressQ w = {{0}, 0, false};
    const uint32_t wrap[] = { 4294967280u, 4294967290u, 30u, 40u };   // millis() quay vòng qua 2^32
    int accw = 0;
    for (int i = 0; i &lt; 4; i++) accw += isr_on_press(&amp;w, wrap[i]);
    CHECK("millis quay vòng: 10 ms và 46 ms bị khóa, 56 ms được nhận", accw == 2);

    PressQ f = {{0}, 0, false};
    int accf = 0;
    for (uint32_t i = 0; i &lt; 12; i++) accf += isr_on_press(&amp;f, i * 60u);
    CHECK("12 lần nhấn hợp lệ khi vòng lặp chưa lấy: 7 vào, 5 rơi", accf == 7 &amp;&amp; f.q.dropped == 5);
    printf("minh hoạ: sau cơn dồn, hàng đợi giữ %u mục, đã bỏ %u mục&#92;n", (unsigned)rb_count(&amp;f.q), (unsigned)f.q.dropped);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 3: ISR ngắn và bộ đệm vòng (bài 7.3) ==
  XANH  hàng đợi rỗng: pop trả false
  ĐỎ    nhận đúng 7 phần tử (sức chứa = RB_SIZE - 1)
  ĐỎ    phần tử thứ 8 bị bỏ, dropped = 1
  ĐỎ    lấy ra đúng thứ tự vào trước ra trước
  ĐỎ    sau khi quay vòng chỉ số, thứ tự vẫn đúng
  ĐỎ    7 cạnh dội của 2 lần nhấn -&gt; 2 sự kiện
  ĐỎ    thời điểm trong hàng đợi là 1000 và 1300
  ĐỎ    millis quay vòng: 10 ms và 46 ms bị khóa, 56 ms được nhận
  ĐỎ    12 lần nhấn hợp lệ khi vòng lặp chưa lấy: 7 vào, 5 rơi
minh hoạ: sau cơn dồn, hàng đợi giữ 0 mục, đã bỏ 0 mục
KẾT QUẢ: 1/9 XANH</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so thời gian bằng phép so sánh thường.</strong> Viết <code>now &gt; last + 50</code> đúng cho tới ngày <code>millis()</code> quay về 0 (khoảng 49,7 ngày). Lúc đó <code>last + 50</code> có thể tràn hoặc <code>now</code> nhỏ hơn <code>last</code>, thiết bị bỏ mất lần nhấn đầu tiên sau mốc, và lỗi này gần như không thể tái hiện khi thử bàn. Ca "millis quay vòng" trong <code>03-test.c</code> được viết để bắt đúng lỗi đó.</p></div>

<h3>4️⃣ Thử thách 4 — Watchdog: điểm danh tác vụ và chế độ an toàn (bài 7.4)</h3>
<p>Liên tưởng: watchdog (chó giữ nhà) sủa — tức là reset chip — nếu quá 2 giây không ai cho ăn. Cho ăn bừa thì chó vô dụng: nếu chỉ cần ai đó trong nhà thò tay ra cho ăn, thì khi một người bị kẹt trong phòng, chó vẫn no và nhà vẫn "yên". Cách đúng là <strong>bảng điểm danh</strong>: cô giáo chỉ cho cả lớp nghỉ khi cả ba bạn đều đã hô "có mặt".</p>
<p><strong>Yêu cầu</strong> — điền năm hàm trong <code>c4.h</code>:</p>
<ol>
<li><code>hb_alive</code>: tác vụ báo sống bằng cách bật bit của mình.</li>
<li><code>hb_try_feed</code>: trả <code>true</code> chỉ khi mọi bit bắt buộc đã bật, và xoá bảng điểm danh để vòng sau điểm danh lại từ đầu.</li>
<li><code>hb_missing</code>: bit nào bắt buộc mà chưa bật — để ghi "ai chết" vào nhật ký.</li>
<li><code>boot_decide</code>: sau mỗi lần khởi động, xem nguyên nhân reset. WDT ba lần liên tiếp thì trả <code>BOOT_SAFE</code>. Cấp điện hoặc nút reset thì đếm về 0. Brown-out (điện áp nguồn tụt) không phải lỗi phần mềm, nên không tăng cũng không xoá bộ đếm. Bộ đếm 8 bit không được tràn.</li>
<li><code>boot_stable</code>: chạy ổn định đủ lâu thì xoá bộ đếm.</li>
</ol>
<pre><code class="language-c">// c4.h - THỬ THÁCH 4: điền thân hàm (hiện đang rỗng)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define TASK_SENSE 0x01u
#define TASK_RADIO 0x02u
#define TASK_UI    0x04u
#define TASK_ALL   0x07u

// "Bảng điểm danh": mỗi tác vụ báo sống bằng cách bật bit của mình
typedef struct { uint8_t seen; uint8_t required; } Heartbeat;

// Tác vụ báo sống
static inline void hb_alive(Heartbeat *h, uint8_t task_bit) {
    // TODO
}

// Chỉ khi MỌI tác vụ bắt buộc đã báo sống mới trả true (lúc đó mới được cho chó ăn),
// và xóa bảng điểm danh để vòng sau điểm danh lại từ đầu.
static inline bool hb_try_feed(Heartbeat *h) {
    return true;    // TODO
}

// Tác vụ nào còn thiếu? (bit nào required mà chưa seen)
static inline uint8_t hb_missing(const Heartbeat *h) {
    return 0;       // TODO
}

typedef enum { RC_POWER_ON, RC_EXTERNAL, RC_BROWNOUT, RC_WDT } ResetCause;
typedef enum { BOOT_NORMAL, BOOT_SAFE } BootMode;
typedef struct { uint8_t streak; } BootRec;     // số lần WDT reset LIÊN TIẾP (giữ qua reset)

// Sau mỗi lần khởi động: tính chế độ. WDT 3 lần liên tiếp thì vào chế độ an toàn.
// Cấp điện / nút reset: đếm về 0. Brown-out giữ nguyên bộ đếm (xem đề bài).
static inline BootMode boot_decide(BootRec *r, ResetCause c) {
    return BOOT_NORMAL;     // TODO
}

// Chạy ổn định đủ lâu thì xóa bộ đếm
static inline void boot_stable(BootRec *r) {
    // TODO
}</code></pre>
<pre><code class="language-c">// 04-test.c - bộ kiểm thử thử thách 4 (không sửa tệp này)
#include "check.h"
#ifdef LOI_GIAI
#include "c4-giai.h"
#else
#include "c4.h"
#endif

int main(void) {
    puts("== Thử thách 4: watchdog và hồi phục (bài 7.4) ==");
    Heartbeat h = { 0, TASK_ALL };
    hb_alive(&amp;h, TASK_SENSE); hb_alive(&amp;h, TASK_UI);
    CHECK("thiếu RADIO: chưa được cho chó ăn", !hb_try_feed(&amp;h));
    CHECK("hb_missing chỉ ra đúng RADIO", hb_missing(&amp;h) == TASK_RADIO);
    hb_alive(&amp;h, TASK_RADIO);
    CHECK("đủ 3 tác vụ: được cho ăn", hb_try_feed(&amp;h));
    CHECK("sau khi ăn, bảng điểm danh được xóa", h.seen == 0 &amp;&amp; !hb_try_feed(&amp;h));
    hb_alive(&amp;h, TASK_SENSE); hb_alive(&amp;h, TASK_SENSE); hb_alive(&amp;h, TASK_SENSE);
    CHECK("báo sống một tác vụ nhiều lần vẫn chỉ là một bit", h.seen == TASK_SENSE);
    Heartbeat safe = { TASK_SENSE | TASK_UI, TASK_SENSE | TASK_UI };
    hb_alive(&amp;safe, TASK_SENSE); hb_alive(&amp;safe, TASK_UI);
    CHECK("chế độ an toàn không đòi RADIO", hb_try_feed(&amp;safe));

    BootRec r = { 0 };
    CHECK("cấp điện: bình thường, đếm 0", boot_decide(&amp;r, RC_POWER_ON) == BOOT_NORMAL &amp;&amp; r.streak == 0);
    BootMode m1 = boot_decide(&amp;r, RC_WDT), m2 = boot_decide(&amp;r, RC_WDT);
    CHECK("WDT lần 1 và 2: vẫn bình thường", m1 == BOOT_NORMAL &amp;&amp; m2 == BOOT_NORMAL &amp;&amp; r.streak == 2);
    CHECK("WDT lần 3: vào chế độ an toàn", boot_decide(&amp;r, RC_WDT) == BOOT_SAFE &amp;&amp; r.streak == 3);
    CHECK("WDT lần 4 vẫn an toàn, đếm không tràn", boot_decide(&amp;r, RC_WDT) == BOOT_SAFE);
    CHECK("brown-out không xóa, không tăng đếm", boot_decide(&amp;r, RC_BROWNOUT) == BOOT_SAFE &amp;&amp; r.streak == 4);
    CHECK("cấp điện lại: về bình thường", boot_decide(&amp;r, RC_POWER_ON) == BOOT_NORMAL &amp;&amp; r.streak == 0);
    boot_decide(&amp;r, RC_WDT); boot_stable(&amp;r);
    CHECK("chạy ổn định xóa đếm, WDT kế tiếp là lần 1", r.streak == 0 &amp;&amp; boot_decide(&amp;r, RC_WDT) == BOOT_NORMAL &amp;&amp; r.streak == 1);
    BootRec big = { 255 };
    boot_decide(&amp;big, RC_WDT);
    CHECK("đếm 255 không tràn về 0", big.streak == 255);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 4: watchdog và hồi phục (bài 7.4) ==
  ĐỎ    thiếu RADIO: chưa được cho chó ăn
  ĐỎ    hb_missing chỉ ra đúng RADIO
  XANH  đủ 3 tác vụ: được cho ăn
  ĐỎ    sau khi ăn, bảng điểm danh được xóa
  ĐỎ    báo sống một tác vụ nhiều lần vẫn chỉ là một bit
  XANH  chế độ an toàn không đòi RADIO
  XANH  cấp điện: bình thường, đếm 0
  ĐỎ    WDT lần 1 và 2: vẫn bình thường
  ĐỎ    WDT lần 3: vào chế độ an toàn
  ĐỎ    WDT lần 4 vẫn an toàn, đếm không tràn
  ĐỎ    brown-out không xóa, không tăng đếm
  XANH  cấp điện lại: về bình thường
  ĐỎ    chạy ổn định xóa đếm, WDT kế tiếp là lần 1
  XANH  đếm 255 không tràn về 0
KẾT QUẢ: 5/14 XANH</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cho chó ăn trong ISR của timer.</strong> ISR của timer vẫn chạy khi vòng lặp chính đã treo cứng; nếu <code>wdt_reset()</code> nằm trong đó, chó luôn no, thiết bị treo vĩnh viễn mà không ai biết (demo 02 của bài 7.4 đã chạy thật tình huống này). Việc cho ăn phải nằm ở vòng lặp chính và chỉ khi mọi tác vụ đều báo sống, như hàm <code>hb_try_feed</code> của bạn.</p></div>

<h3>5️⃣ Thử thách 5 — Ngủ đúng cách và tuổi thọ pin (bài 7.5)</h3>
<p>Liên tưởng: pin là bể nước; dòng trung bình là tốc độ rò. Thiết bị ngủ gần hết thời gian thì rò rất chậm, nhưng mỗi lần thức dậy dùng nhiều nước, nên <em>chu kỳ thức</em> quyết định bể cạn sau bao lâu. "Ngủ quên" giống đặt báo thức sau khi chuông đã reo: sự kiện đến đúng lúc bạn đang chuẩn bị đi ngủ, và bạn ngủ luôn, bỏ lỡ nó.</p>
<p><strong>Yêu cầu</strong> — điền bốn hàm trong <code>c5.h</code> (phần mô hình CPU ở cuối tệp đã có sẵn, không sửa):</p>
<ol>
<li><code>avg_current_ua</code>: dòng trung bình = (dòng thức × thời gian thức + dòng ngủ × thời gian ngủ) / chu kỳ. Thời gian thức dài hơn chu kỳ thì kẹp bằng chu kỳ.</li>
<li><code>battery_days</code>: ngày = dung lượng (mAh) × 1000 / (dòng trung bình + dòng tự xả, µA) / 24. Dòng tổng bằng 0 thì trả 0, không chia cho 0.</li>
<li><code>min_period_s</code>: thử chu kỳ 1, 2, 3 … giây, trả chu kỳ đầu tiên cho pin sống đủ số ngày mục tiêu; không có thì trả 0.</li>
<li><code>try_sleep</code>: đi ngủ mà không "ngủ quên". Trình tự đúng: <code>cli</code> (tắt ngắt) → kiểm cờ → nếu chưa có việc thì <code>cpu_sei_sleep</code> (bật ngắt rồi ngủ liền nhau); ngược lại bật ngắt lại mà không ngủ. Mã mẫu trong tệp chính là cách làm <em>sai</em>: nó kiểm cờ khi ngắt đang bật rồi mới ngủ.</li>
</ol>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">SAI</span><span class="lz-t">Kiểm cờ → (nút bấm xảy ra!) → ngủ</span><span class="lz-d">ISR đã chạy xong và đặt cờ, nhưng lệnh ngủ vẫn thực hiện. CPU ngủ, cờ đã có mà không ai đọc.</span></div>
  <div class="lz-step"><span class="lz-k">ĐÚNG</span><span class="lz-t">cli → kiểm cờ → (nút bấm xảy ra: chỉ được GHI NHỚ) → sei + sleep</span><span class="lz-d">Ngắt chưa chạy được vì đang tắt. Ngay khi bật lại, ngắt đang chờ chạy và CPU thức dậy. Không bỏ lỡ.</span></div>
</div>
<pre><code class="language-c">// c5.h - THỬ THÁCH 5: điền thân hàm (hiện đang rỗng)
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Dòng trung bình (µA) của thiết bị thức dậy active_ms mỗi period_ms, còn lại ngủ
static inline double avg_current_ua(double sleep_ua, double active_ua, double active_ms, double period_ms) {
    return 0.0;     // TODO
}

// Tuổi thọ pin theo NGÀY: dung lượng (mAh) / (dòng trung bình + dòng tự xả) (µA)
static inline double battery_days(double cap_mah, double avg_ua, double self_ua) {
    return 0.0;     // TODO
}

// Chu kỳ báo cáo NGẮN NHẤT (giây, thử từ 1 tới 86400) để pin sống &gt;= target_days. Không có thì trả 0.
static inline uint32_t min_period_s(double cap_mah, double sleep_ua, double active_ua, double active_ms,
                                    double self_ua, double target_days) {
    return 0;       // TODO
}

// ---- Mô hình CPU đơn giản cho phần "ngủ quên" (KHÔNG sửa phần này) ----
typedef struct { bool irq_en, pending, asleep, flag; } Cpu;
typedef void (*Hook)(Cpu *);
static inline void cpu_event(Cpu *c) {          // nút bấm xảy ra ở bất kỳ lúc nào
    if (c-&gt;irq_en) { c-&gt;flag = true; c-&gt;asleep = false; }   // ngắt bật: ISR chạy ngay, đặt cờ
    else c-&gt;pending = true;                     // ngắt tắt: phần cứng giữ cờ chờ
}
static inline void cpu_sleep(Cpu *c) { c-&gt;asleep = true; }  // lệnh SLEEP đơn lẻ
static inline void cpu_sei_sleep(Cpu *c) {      // cặp lệnh SEI + SLEEP liền nhau
    c-&gt;irq_en = true;
    if (c-&gt;pending) { c-&gt;flag = true; c-&gt;pending = false; c-&gt;asleep = false; }  // có cờ đang chờ: thức dậy ngay
    else c-&gt;asleep = true;
}

// Đi ngủ an toàn. 'giua' mô phỏng sự kiện đến NGAY SAU bước kiểm cờ. Trả true nếu CPU còn ngủ.
static inline bool try_sleep(Cpu *c, Hook giua) {
    // TODO: dùng cli -&gt; kiểm c-&gt;flag -&gt; (nếu chưa có) cpu_sei_sleep; ngược lại bật ngắt
    if (!c-&gt;flag) { if (giua) giua(c); cpu_sleep(c); }     // MẪU SAI: đang để ngắt bật mà đi ngủ
    return c-&gt;asleep;
}</code></pre>
<pre><code class="language-c">// 05-test.c - bộ kiểm thử thử thách 5 (không sửa tệp này)
#include "check.h"
#include &lt;math.h&gt;
#ifdef LOI_GIAI
#include "c5-giai.h"
#else
#include "c5.h"
#endif

static void nut_den_giua(Cpu *c) { cpu_event(c); }

int main(void) {
    puts("== Thử thách 5: ngủ và tuổi thọ pin (bài 7.5) ==");
    // Giả định: ngủ 5 µA, thức 15 mA (15000 µA) trong 40 ms, pin 1000 mAh, tự xả 1 µA
    double avg60 = avg_current_ua(5.0, 15000.0, 40.0, 60000.0);
    CHECK("dòng trung bình, chu kỳ 60 s ≈ 15,00 µA", fabs(avg60 - 15.0) &lt; 0.01);
    CHECK("không ngủ (thức cả chu kỳ) = dòng thức", fabs(avg_current_ua(5.0, 15000.0, 60000.0, 60000.0) - 15000.0) &lt; 0.01);
    CHECK("thức lâu hơn chu kỳ thì kẹp về dòng thức", fabs(avg_current_ua(5.0, 15000.0, 90.0, 60.0) - 15000.0) &lt; 0.01);
    CHECK("1000 mAh, 99 µA + 1 µA = 416,67 ngày", fabs(battery_days(1000.0, 99.0, 1.0) - 416.6667) &lt; 0.01);
    CHECK("dòng tổng bằng 0 thì trả 0, không chia cho 0", battery_days(1000.0, 0.0, 0.0) == 0.0);
    CHECK("tuổi thọ giảm khi dòng tự xả tăng", battery_days(1000.0, 15.0, 1.0) &gt; battery_days(1000.0, 15.0, 20.0));
    uint32_t p = min_period_s(1000.0, 5.0, 15000.0, 40.0, 1.0, 365.0);
    CHECK("chu kỳ ngắn nhất để sống 365 ngày: p đạt, p-1 chưa đạt",
          p &gt; 1 &amp;&amp; battery_days(1000.0, avg_current_ua(5.0, 15000.0, 40.0, p * 1000.0), 1.0) &gt;= 365.0 &amp;&amp;
          battery_days(1000.0, avg_current_ua(5.0, 15000.0, 40.0, (p - 1) * 1000.0), 1.0) &lt; 365.0);
    CHECK("pin quá nhỏ thì không có đáp án (trả 0)", min_period_s(1.0, 5.0, 15000.0, 40.0, 1.0, 3650.0) == 0);

    Cpu a = {0};
    CHECK("không có sự kiện: ngủ thật, ngắt được bật lại", try_sleep(&amp;a, 0) &amp;&amp; a.irq_en &amp;&amp; !a.flag);
    Cpu b = {0};
    bool ngu = try_sleep(&amp;b, nut_den_giua);
    CHECK("nút bấm giữa lúc kiểm cờ và ngủ: KHÔNG ngủ quên", !ngu &amp;&amp; b.flag &amp;&amp; b.irq_en);
    Cpu c = {0}; c.flag = true; c.irq_en = true;
    CHECK("đã có cờ sẵn: không ngủ, ngắt vẫn bật", !try_sleep(&amp;c, 0) &amp;&amp; c.irq_en);

    printf("minh hoạ: chu kỳ ngắn nhất để pin sống &gt;= 365 ngày = %u s&#92;n", (unsigned)p);
    return REPORT();
}</code></pre>
<div class="out">== Thử thách 5: ngủ và tuổi thọ pin (bài 7.5) ==
  ĐỎ    dòng trung bình, chu kỳ 60 s ≈ 15,00 µA
  ĐỎ    không ngủ (thức cả chu kỳ) = dòng thức
  ĐỎ    thức lâu hơn chu kỳ thì kẹp về dòng thức
  ĐỎ    1000 mAh, 99 µA + 1 µA = 416,67 ngày
  XANH  dòng tổng bằng 0 thì trả 0, không chia cho 0
  ĐỎ    tuổi thọ giảm khi dòng tự xả tăng
  ĐỎ    chu kỳ ngắn nhất để sống 365 ngày: p đạt, p-1 chưa đạt
  XANH  pin quá nhỏ thì không có đáp án (trả 0)
  ĐỎ    không có sự kiện: ngủ thật, ngắt được bật lại
  ĐỎ    nút bấm giữa lúc kiểm cờ và ngủ: KHÔNG ngủ quên
  XANH  đã có cờ sẵn: không ngủ, ngắt vẫn bật
minh hoạ: chu kỳ ngắn nhất để pin sống &gt;= 365 ngày = 0 s
KẾT QUẢ: 3/11 XANH</div>
<p>Các số trong thử thách là <em>giả định</em> để tập tính: ngủ 5 µA, thức 15 mA trong 40 ms, pin 1000 mAh, tự xả 1 µA. Lưu ý: 5 µA chỉ đạt ở ngủ Power-down, đánh thức bằng ngắt nút hoặc WDT (không dùng Timer1, không dùng <code>millis()</code>); ngủ IDLE với timer đang chạy như sketch ở mục 🔌 tốn cỡ vài mA, cùng viên pin ấy sống vài ngày chứ không phải một năm. Số thật của board bạn phải đo, không đoán (bài 7.5 đã chỉ ra board UNO thật còn tốn nhiều dòng ở các linh kiện phụ ngoài chip).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ngủ quên vì quên thứ tự cli → kiểm → sei + sleep.</strong> Trên AVR, lệnh ngay sau <code>sei</code> luôn được thực hiện trước khi ngắt đang chờ chạy, nên cặp <code>sei(); sleep_cpu();</code> không để lọt sự kiện. Nếu chèn bất kỳ lệnh nào khác giữa <code>sei</code> và <code>sleep</code>, cửa sổ lỗi mở lại. Sự cố này hiếm đến mức chạy thử cả tuần không gặp, rồi một hôm nút bấm "không ăn". Đây là một trong những lỗi nhúng khó tìm nhất vì chỉ xảy ra khi sự kiện rơi đúng vào khoảng vài chu kỳ lệnh.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Thử trước. Chỉ đọc bậc 1 khi bí, thử lại, rồi mới sang bậc 2, bậc 3. Bậc 3 gần như lời giải.</p>
<table>
<thead><tr><th>Thử thách</th><th>Bậc 1 (hướng nghĩ)</th><th>Bậc 2</th><th>Bậc 3 (gần lời giải)</th></tr></thead>
<tbody>
<tr><td>1. GPIO</td><td>Điện trở là chênh áp chia cho dòng. Chú ý đơn vị mV, µA.</td><td>Chia làm tròn lên: cộng (mẫu số − 1) trước khi chia. Dãy E12 viết thành mảng, duyệt từ nhỏ tới lớn.</td><td>Tổng dòng nhóm cộng vào biến 16 bit rồi so với giới hạn. Mỗi giá trị E12 duyệt cho tới khi gặp giá trị &gt;= ohm.</td></tr>
<tr><td>2. Timer</td><td>Số nhịp trong một chu kỳ = f_cpu / (bộ chia × f_hz).</td><td>TOP = số nhịp − 1. Kiểm phép chia có dư không bằng <code>%</code>. Dùng 64 bit để nhân bộ chia với tần số.</td><td>PWM: số nhịp cao = làm tròn(percent × 256 / 100); OCR = số nhịp cao − 1. Trường hợp 0 % và 100 % trả sớm.</td></tr>
<tr><td>3. ISR</td><td>Vẽ mảng 8 ô trên giấy, đánh dấu <code>head</code> và <code>tail</code> khi đầy và khi rỗng.</td><td>Chỉ số kế tiếp = (chỉ số + 1) &amp; (RB_SIZE − 1). Đầy khi chỉ số kế tiếp của head bằng tail.</td><td>Số phần tử = (head − tail) &amp; (RB_SIZE − 1). Khoá chống dội: <code>(uint32_t)(now − last) &lt; 50</code> thì bỏ.</td></tr>
<tr><td>4. Watchdog</td><td>Bảng điểm danh là một byte; mỗi tác vụ một bit.</td><td><code>(seen &amp; required) == required</code> nghĩa là đủ. Thiếu = <code>required &amp; ~seen</code>.</td><td><code>switch</code> trên nguyên nhân reset. WDT: tăng đếm có kẹp 255, so với 3. Brown-out không đụng bộ đếm.</td></tr>
<tr><td>5. Ngủ</td><td>Dòng trung bình là bình quân gia quyền theo thời gian.</td><td>Ngày = mAh × 1000 / µA / 24. Vòng <code>for</code> chu kỳ từ 1 tới 86400 giây.</td><td><code>try_sleep</code>: đặt <code>irq_en = false</code>; nếu chưa có cờ thì gọi <code>giua</code> (nếu khác rỗng) rồi <code>cpu_sei_sleep</code>; ngược lại <code>irq_en = true</code>.</td></tr>
</tbody>
</table>

<h3>📋 Rubric chấm (tổng 10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí kiểm được</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td>Thử thách 1: 12/12 XANH, điện trở làm tròn lên và chọn đúng giá trị E12</td><td>1,5</td></tr>
<tr><td>Thử thách 2: 13/13 XANH, PWM 0 % và 100 % tắt hẳn PWM</td><td>1,5</td></tr>
<tr><td>Thử thách 3: 9/9 XANH, không có phép so sánh thời gian bằng <code>&gt;</code> thường, ISR không gọi hàm nào chậm</td><td>2</td></tr>
<tr><td>Thử thách 4: 14/14 XANH, <code>wdt_reset()</code> chỉ nằm ở vòng lặp chính</td><td>1,5</td></tr>
<tr><td>Thử thách 5: 11/11 XANH, đúng thứ tự cli → kiểm → sei + sleep</td><td>1,5</td></tr>
<tr><td>Wokwi: thấy dòng Serial nhận nút, thử <code>r</code> hoặc <code>h</code> làm watchdog reset, có ảnh chụp Serial Monitor</td><td>1</td></tr>
<tr><td>Thêm ít nhất 2 ca kiểm thử do bạn nghĩ ra, nói được mỗi ca bắt lỗi gì</td><td>1</td></tr>
</tbody>
</table>
<p><em>Ghi chú rubric:</em> dòng Wokwi chỉ chấm trên Wokwi. Đừng chạy sketch watchdog trên UNO thật nếu bootloader không phải Optiboot (xem cảnh báo ở mục sau), và nhớ nguyên nhân reset trên board thật có thể khác vì bootloader.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (dự án mới chạy được không cần đăng nhập). Thêm một nút bấm, hai LED (đỏ và vàng) và hai điện trở 330 Ω, đúng giá trị E12 bạn vừa tính ở thử thách 1.</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>⇒ Chân UNO</th></tr></thead>
<tbody>
<tr><td>Nút bấm · chân <code>1.l</code>; chân <code>2.l</code> (hai chân cùng số 1 vốn đã thông nhau, nên phải lấy một chân số 1 và một chân số 2)</td><td>D2; GND</td></tr>
<tr><td>LED đỏ (báo sự kiện) · anode qua điện trở 330 Ω; cathode</td><td>D8; GND</td></tr>
<tr><td>LED vàng (đèn trạng thái, PWM) · anode qua điện trở 330 Ω; cathode</td><td>D6; GND</td></tr>
</tbody>
</table>
<div class="callout danger"><p><strong>Trước khi thử <code>wdt_enable(WDTO_2S)</code> trên UNO hoặc bản clone thật:</strong> kiểm tra bootloader là Optiboot (hỗ trợ watchdog từ 1–2 s trở lên). Bootloader cũ không hỗ trợ WDT có thể rơi vào vòng reset liên tục (board "chết cứng") cho tới khi nạp lại bằng bộ nạp ISP. Nếu không chắc, chỉ thử watchdog trên Wokwi.</p></div>
<p>Trong dự án Wokwi, tạo thêm ba tệp <code>c2.h</code>, <code>c3.h</code>, <code>c4.h</code> và dán bản <strong>đã XANH</strong> của bạn vào (muốn thử nhanh thì dùng bản trong mục ✅). Sau đó dán đoạn sau vào <code>sketch.ino</code>. Đoạn này chạy trên Wokwi/board thật; logic giống hệt <code>06-mo-phong-tong-hop.c</code> ở mục ✅ bên dưới.</p>
<pre><code class="language-cpp">// sketch.ino - cảm biến cửa chạy pin cho Arduino UNO: INT0 + Timer1 + watchdog + ngủ IDLE
// Logic nằm trong c2.h, c3.h, c4.h (bản XANH của bạn); tệp này chỉ là lớp mỏng nối với chip
#include &lt;avr/interrupt.h&gt;
#include &lt;avr/sleep.h&gt;
#include &lt;avr/wdt.h&gt;
#include &lt;util/atomic.h&gt;
#include "c2.h"
#include "c3.h"
#include "c4.h"

const uint8_t PIN_BTN = 2;       // INT0
const uint8_t PIN_LED = 8;       // LED báo sự kiện (PB0)
const uint8_t PIN_STATUS = 6;    // LED trạng thái, PWM Timer0 (OC0A)

// Đọc nguyên nhân reset và tắt watchdog TRƯỚC setup() (mẫu avr-libc, xem bài 7.4)
uint8_t g_mcusr __attribute__((section(".noinit")));
void early_init(void) __attribute__((naked)) __attribute__((section(".init3")));
void early_init(void) { g_mcusr = MCUSR; MCUSR = 0; wdt_disable(); }

// Dữ liệu sống qua reset: vùng .noinit, có "mã" để biết RAM còn hợp lệ
static const uint32_t MAGIC = 0xC0FFEE42UL;
uint32_t g_magic __attribute__((section(".noinit")));
BootRec g_boot __attribute__((section(".noinit")));

PressQ presses;                  // ISR ghi, vòng lặp đọc
Heartbeat hb;
volatile bool g_tick;            // Timer1 đặt mỗi 100 ms
bool radio_hung = false;         // gây lỗi bằng Serial: gõ chữ r

void on_press() { isr_on_press(&amp;presses, millis()); }     // ISR cực ngắn
ISR(TIMER1_COMPA_vect) { g_tick = true; }                 // ISR cực ngắn

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_STATUS, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.begin(115200);

  ResetCause cause = RC_POWER_ON;                          // MCUSR bằng 0 cũng coi là cấp điện
  if (g_mcusr &amp; _BV(WDRF)) cause = RC_WDT;
  else if (g_mcusr &amp; _BV(BORF)) cause = RC_BROWNOUT;
  else if (g_mcusr &amp; _BV(EXTRF)) cause = RC_EXTERNAL;
  if (g_magic != MAGIC) { g_boot.streak = 0; g_magic = MAGIC; cause = RC_POWER_ON; }
  BootMode mode = boot_decide(&amp;g_boot, cause);
  hb.seen = 0;
  hb.required = (mode == BOOT_SAFE) ? (TASK_SENSE | TASK_UI) : TASK_ALL;

  Serial.print(F("reset: "));
  Serial.print(cause == RC_WDT ? F("WATCHDOG") : cause == RC_BROWNOUT ? F("BROWN-OUT")
             : cause == RC_EXTERNAL ? F("NUT RESET") : F("CAP DIEN"));
  Serial.print(F(" | WDT lien tiep="));  Serial.print(g_boot.streak);
  Serial.println(mode == BOOT_SAFE ? F(" | CHE DO AN TOAN") : F(" | binh thuong"));

  PwmCfg dim = pwm8_fast(mode == BOOT_SAFE ? 50 : 10);    // đèn trạng thái: 10 % thường, 50 % an toàn
  if (dim.pwm_on) analogWrite(PIN_STATUS, dim.ocr); else digitalWrite(PIN_STATUS, dim.level);

  uint16_t n = pick_prescaler(F_CPU, 10, 65535);          // 64
  int32_t top = ctc_top(F_CPU, n, 10, 65535);             // 24999
  TCCR1A = 0;
  TCCR1B = _BV(WGM12) | _BV(CS11) | _BV(CS10);            // CTC, chia 64 (CS12:CS10 = 011)
  OCR1A = (uint16_t)top;
  TIMSK1 = _BV(OCIE1A);                                   // ngắt so khớp A
  Serial.print(F("timer1: chia ")); Serial.print(n);
  Serial.print(F(", TOP=")); Serial.println(top);

  attachInterrupt(digitalPinToInterrupt(PIN_BTN), on_press, FALLING);
  wdt_enable(WDTO_2S);                                    // bật watchdog 2 giây ở CUỐI setup
}

void loop() {
  static uint32_t led_start = 0;
  static bool led_on = false;
  static uint8_t starve = 0;
  static uint16_t ok_ticks = 0, alive_ticks = 0;

  if (Serial.available()) {
    char ch = Serial.read();
    if (ch == 'h') { Serial.println(F("TREO TOAN HE THONG")); Serial.flush(); for (;;) {} }
    if (ch == 'r') { radio_hung = true; Serial.println(F("RADIO ngung bao song")); }
  }

  uint32_t when;
  while (rb_pop(&amp;presses.q, &amp;when)) {                     // lấy hết sự kiện ISR để lại
    Serial.print(F("nhan nut luc ")); Serial.print(when); Serial.println(F(" ms"));
    digitalWrite(PIN_LED, HIGH); led_on = true; led_start = millis();
  }
  if (led_on &amp;&amp; millis() - led_start &gt;= 200) { digitalWrite(PIN_LED, LOW); led_on = false; }

  bool tick;
  ATOMIC_BLOCK(ATOMIC_RESTORESTATE) { tick = g_tick; g_tick = false; }   // chụp-và-xóa cờ
  if (tick) {
    hb_alive(&amp;hb, TASK_SENSE);
    hb_alive(&amp;hb, TASK_UI);
    if (!radio_hung) hb_alive(&amp;hb, TASK_RADIO);
    if (hb_try_feed(&amp;hb)) {
      wdt_reset(); starve = 0;
      if (++ok_ticks == 600) { boot_stable(&amp;g_boot); Serial.println(F("on dinh 60 s: xoa bo dem WDT")); }
    } else if (++starve == 10) {
      Serial.print(F("thieu tac vu, mat na 0x")); Serial.println(hb_missing(&amp;hb), HEX);
    }
    if (++alive_ticks == 100) { alive_ticks = 0; Serial.println(F("song them 10 s")); }
  }

  // Ngủ IDLE an toàn: tắt ngắt -&gt; kiểm việc -&gt; bật ngắt + ngủ liền nhau (bài 7.5)
  set_sleep_mode(SLEEP_MODE_IDLE);
  cli();
  if (!g_tick &amp;&amp; presses.q.head == presses.q.tail &amp;&amp; Serial.available() == 0) {
    sleep_enable();
    sei();
    sleep_cpu();
    sleep_disable();
  } else {
    sei();
  }
}</code></pre>
<p>Vài điểm đáng đọc kỹ trong sketch. Ngắt nút bấm dùng <code>attachInterrupt</code> như ở IOT102 8.2, nhưng hàm <code>on_press</code> chỉ gọi <code>isr_on_press</code>. Timer1 chạy chế độ CTC chia 64 với <code>OCR1A</code> = 24999 (cặp số do <code>pick_prescaler</code> và <code>ctc_top</code> của bạn tính ra), nên cứ 100 ms đặt cờ một lần. Cờ <code>g_tick</code> được chụp-và-xoá trong <code>ATOMIC_BLOCK</code> (khối lệnh không cho ngắt chen vào) để ISR không chen vào giữa lúc đọc và xoá. Khi UNO ngủ ở chế độ IDLE, Timer0 vẫn chạy cho <code>millis()</code> nên ngắt tràn của nó đánh thức CPU khoảng mỗi 1 ms; vì vậy tiết kiệm của IDLE chỉ ở mức vừa phải. Cỡ số cho ATmega328P ở 5 V / 16 MHz (con số điển hình kiểu datasheet, thay đổi theo chip và board): chạy khoảng 10–15 mA, IDLE vài mA (khoảng 2–6 mA), Power-down vài µA khi tắt WDT (bật WDT thì cao hơn). Cả board UNO tốn nhiều hơn chip trần rất nhiều vì bộ ổn áp, LED nguồn và chip USB-UART. Vậy 5 µA của thử thách 5 là số của Power-down, không phải của sketch IDLE này; luôn đo thật bằng đồng hồ đo dòng. Chế độ ngủ sâu hơn (Power-down) ở bài 7.5 dừng cả <code>millis()</code> và Timer1, nên phải đánh thức bằng nút hoặc WDT thay cho nhịp 100 ms.</p>
<p><strong>Bạn sẽ thấy</strong> (trên Serial Monitor):</p>
<ul>
<li>Lúc bắt đầu: <code>reset: CAP DIEN | WDT lien tiep=0 | binh thuong</code> rồi <code>timer1: chia 64, TOP=24999</code>. Đèn vàng sáng mờ (10 %).</li>
<li>Cứ 10 giây một dòng <code>song them 10 s</code>.</li>
<li>Bấm nút: dòng <code>nhan nut luc … ms</code> hiện một lần, LED đỏ sáng khoảng 200 ms rồi tắt.</li>
<li>Gõ chữ <code>r</code> vào ô nhập của Serial Monitor: dòng <code>RADIO ngung bao song</code>. Khoảng một giây sau có dòng <code>thieu tac vu, mat na 0x2</code>, và khoảng hai giây sau lần cho ăn cuối thì board khởi động lại.</li>
<li>Sau khởi động lại, nếu mô phỏng ghi cờ watchdog: <code>reset: WATCHDOG | WDT lien tiep=1 | binh thuong</code>. Làm lại ba lần (mỗi lần cách nhau dưới 60 giây) thì dòng cuối thành <code>CHE DO AN TOAN</code> và đèn vàng sáng hơn (50 %). Ở chế độ này gõ <code>r</code> không còn làm board reset vì vô tuyến không còn bắt buộc.</li>
<li>Gõ chữ <code>h</code>: dòng <code>TREO TOAN HE THONG</code> rồi khoảng hai giây sau board khởi động lại.</li>
</ul>
<p>Nếu dòng reset luôn là <code>CAP DIEN</code> và bộ đếm luôn 0, mô phỏng chưa ghi cờ <code>WDRF</code> (Watchdog Reset Flag — cờ báo lần reset vừa rồi do watchdog) hoặc xoá RAM lúc reset; chip trần không bootloader (và Wokwi) giữ cả hai (bài 7.4), nên mẫu <code>early_init</code> đọc <code>MCUSR</code> trong <code>.init3</code> chạy đúng ở đó. <strong>Trên UNO R3 thật thì khác:</strong> bootloader Optiboot đọc rồi xoá <code>MCUSR</code> (bản cũ chỉ lưu vào thanh ghi r2) trước khi nhảy vào sketch, nên <code>g_mcusr</code> luôn bằng 0, nguyên nhân luôn là <code>CAP DIEN</code>, <code>streak</code> luôn 0 và chế độ an toàn không bao giờ kích hoạt. Trên UNO thật bạn phải đọc bản sao bootloader giữ (<code>mcusr_copy</code> trong r2) hoặc nạp bằng bộ nạp ISP không bootloader. Đó chính là lý do phải thử trên phần cứng thật. Đây là một khác biệt giữa mô phỏng và chip, là lý do mô phỏng không thay thế được việc thử trên phần cứng thật. Nếu nút bấm của mô phỏng không tạo dội thì bạn chỉ thấy một dòng cho mỗi lần bấm: bình thường, vì phần chống dội đã được kiểm bằng <code>03-test.c</code>.</p>
<p><strong>Nếu nối nút vào chân D3 thay vì D2 thì sao?</strong> D3 là INT1, không phải INT0 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a>). <code>attachInterrupt(digitalPinToInterrupt(PIN_BTN), …)</code> vẫn đúng, miễn bạn đổi <code>PIN_BTN</code>. Nhưng trên UNO chỉ D2 và D3 có ngắt ngoài; nối vào chân khác thì ngắt không bao giờ chạy.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lưu thành đúng tên tệp rồi chạy: thử thách 1–5 thêm cờ <code>-DLOI_GIAI</code> để tệp kiểm thử dùng <code>cN-giai.h</code>. Thử thách 5 cần thêm <code>-lm</code> vì <code>05-test.c</code> dùng <code>fabs</code>.</p>
<p><strong>Thử thách 1.</strong> Dòng nhân 1000 đổi mV/µA ra Ω; phép <code>(num + i_ua − 1) / i_ua</code> là chia làm tròn lên cho số nguyên.</p>
<pre><code class="language-c">// c1-giai.h - lời giải thử thách 1
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Điện trở hạn dòng LED (ohm), làm tròn LÊN: R = (Vcc - Vf) / I
static inline uint32_t led_resistor_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
    if (vcc_mv &lt;= vf_mv || i_ua == 0) return 0;                  // không có chênh áp thì không tính
    uint64_t num = (uint64_t)(vcc_mv - vf_mv) * 1000u;           // mV / µA = kΩ, nhân 1000 ra Ω
    return (uint32_t)((num + i_ua - 1) / i_ua);                  // chia làm tròn lên
}

// Giá trị điện trở chuẩn E12 nhỏ nhất mà &gt;= ohm (từ 100 Ω tới 10 kΩ)
static inline uint32_t e12_ceil(uint32_t ohm) {
    static const uint16_t e12[] = { 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820,
                                    1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900, 4700, 5600,
                                    6800, 8200, 10000 };
    for (uint8_t i = 0; i &lt; sizeof e12 / sizeof e12[0]; i++)
        if (e12[i] &gt;= ohm) return e12[i];
    return 10000;                                                // vượt bảng: dùng giá trị lớn nhất
}

typedef enum { DRIVE_DIRECT, DRIVE_TRANSISTOR } Drive;
// Tải &lt;= 20 mA nối thẳng vào chân; lớn hơn phải qua transistor hoặc MOSFET
static inline Drive drive_for_load(uint16_t load_ma) {
    return load_ma &lt;= 20 ? DRIVE_DIRECT : DRIVE_TRANSISTOR;
}

// Tổng dòng của một nhóm chân (mảng ma[n], đơn vị mA) có nằm trong giới hạn không?
static inline bool group_within(const uint8_t *ma, uint8_t n, uint16_t limit_ma) {
    uint16_t sum = 0;                                            // 16 bit: 255 * 255 vẫn chưa tràn
    for (uint8_t i = 0; i &lt; n; i++) sum += ma[i];
    return sum &lt;= limit_ma;
}</code></pre>
<div class="out">== Thử thách 1: GPIO về mặt điện (bài 7.1) ==
  XANH  LED đỏ 5 V, Vf 2 V, 10 mA -&gt; 300 Ω
  XANH  LED 3,3 V, Vf 2 V, 5 mA -&gt; 260 Ω
  XANH  chia không hết thì làm tròn LÊN (7 mA -&gt; 429 Ω)
  XANH  Vcc không lớn hơn Vf thì trả 0
  XANH  E12 của 300 Ω là 330 Ω
  XANH  E12 của đúng 330 Ω vẫn là 330 Ω
  XANH  E12 của 331 Ω là 390 Ω
  XANH  E12 của 429 Ω là 470 Ω; của 50 Ω là 100 Ω
  XANH  LED 10 mA, còi 30 mA, relay 70 mA chọn cách lái
  XANH  4 LED x 15 mA = 60 mA nằm trong nhóm 100 mA
  XANH  8 LED x 20 mA = 160 mA vượt nhóm cấp dòng 150 mA
  XANH  6 LED x 18 mA = 108 mA vượt nhóm hút dòng 100 mA
minh hoạ: R chuẩn = 330 Ω -&gt; dòng thật = 9.09 mA
KẾT QUẢ: 12/12 XANH</div>
<p><strong>Thử thách 2.</strong> Dùng 64 bit để <code>presc * f_hz</code> không tràn; phép <code>%</code> bắt các tần số không chia hết.</p>
<pre><code class="language-c">// c2-giai.h - lời giải thử thách 2
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Chế độ CTC: TOP = f_cpu / (presc * f_hz) - 1. Trả -1 nếu không chia hết
// hoặc TOP &gt; top_max (255 cho timer 8 bit, 65535 cho timer 16 bit).
static inline int32_t ctc_top(uint32_t f_cpu, uint16_t presc, uint32_t f_hz, uint32_t top_max) {
    uint64_t div = (uint64_t)presc * f_hz;                       // 64 bit để không tràn
    if (div == 0 || f_cpu % div != 0) return -1;                 // không chia hết: tần số thật sẽ lệch
    uint64_t counts = f_cpu / div;                               // số nhịp trong một chu kỳ
    if (counts == 0 || counts - 1 &gt; top_max) return -1;
    return (int32_t)(counts - 1);
}

// Chọn bộ chia NHỎ NHẤT trong {1, 8, 64, 256, 1024} cho TOP hợp lệ. Không có thì trả 0.
static inline uint16_t pick_prescaler(uint32_t f_cpu, uint32_t f_hz, uint32_t top_max) {
    static const uint16_t list[] = { 1, 8, 64, 256, 1024 };
    for (uint8_t i = 0; i &lt; 5; i++)
        if (ctc_top(f_cpu, list[i], f_hz, top_max) &gt;= 0) return list[i];
    return 0;
}

// Cấu hình Fast PWM 8 bit không đảo cho độ rộng xung theo phần trăm.
typedef struct { bool pwm_on; bool level; uint8_t ocr; } PwmCfg;
static inline PwmCfg pwm8_fast(uint8_t percent) {
    PwmCfg c = { false, false, 0 };
    if (percent == 0) return c;                                  // OCR = 0 vẫn còn 1 nhịp cao: ngắt PWM, ép mức thấp
    if (percent &gt;= 100) { c.level = true; return c; }            // ép mức cao hẳn
    uint16_t ticks = (uint16_t)(((uint32_t)percent * 256u + 50u) / 100u);   // làm tròn tới số nhịp cao
    c.pwm_on = true;
    c.ocr = (uint8_t)(ticks - 1);                                // duty thật = (OCR + 1) / 256
    return c;
}</code></pre>
<div class="out">== Thử thách 2: timer và PWM (bài 7.2) ==
  XANH  CTC 1 kHz, bộ chia 64: TOP = 249
  XANH  CTC 1 Hz, bộ chia 8: TOP quá lớn cho 16 bit
  XANH  CTC 1 Hz, bộ chia 256: TOP = 62499
  XANH  3 kHz với bộ chia 64 không chia hết
  XANH  timer 8 bit, 1 kHz chọn bộ chia 64
  XANH  timer 16 bit, 10 Hz chọn bộ chia 64 (TOP 24999)
  XANH  timer 8 bit, 100 Hz không có bộ chia chính xác
  XANH  timer 16 bit, 100 Hz chọn bộ chia 8
  XANH  0 % tắt hẳn PWM, ép mức thấp
  XANH  100 % tắt PWM, ép mức cao
  XANH  50 % -&gt; OCR = 127
  XANH  25 % -&gt; OCR = 63; 1 % -&gt; OCR = 2
  XANH  percent &gt; 100 kẹp về 100 %
minh hoạ: phần trăm -&gt; OCR -&gt; duty thật = (OCR+1)/256
    1 % -&gt; OCR=  2 -&gt; 1.17 %
   10 % -&gt; OCR= 25 -&gt; 10.16 %
   25 % -&gt; OCR= 63 -&gt; 25.00 %
   50 % -&gt; OCR=127 -&gt; 50.00 %
   75 % -&gt; OCR=191 -&gt; 75.00 %
   99 % -&gt; OCR=252 -&gt; 98.83 %
KẾT QUẢ: 13/13 XANH</div>
<p><strong>Thử thách 3.</strong> Ghi dữ liệu rồi mới đẩy <code>head</code>; đọc dữ liệu rồi mới đẩy <code>tail</code>. Hiệu thời gian ép sang <code>uint32_t</code> nên đúng cả khi quay vòng.</p>
<pre><code class="language-c">// c3-giai.h - lời giải thử thách 3
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define RB_SIZE 8u                     // lũy thừa của 2: chỉ số quay vòng bằng phép AND
#define LOCKOUT_MS 50u                 // sau một lần nhấn hợp lệ, bỏ qua mọi cạnh trong 50 ms

// Bộ đệm vòng: ISR chỉ ghi head, vòng lặp chính chỉ ghi tail
typedef struct {
    volatile uint8_t head, tail;
    volatile uint32_t buf[RB_SIZE];
    uint16_t dropped;                  // đếm sự kiện bị bỏ vì đầy
} Ring;

// ISR gọi: đặt v vào hàng đợi. Đầy thì tăng dropped và trả false.
static inline bool rb_push(Ring *r, uint32_t v) {
    uint8_t next = (uint8_t)((r-&gt;head + 1u) &amp; (RB_SIZE - 1u));
    if (next == r-&gt;tail) { r-&gt;dropped++; return false; }         // đầy: chừa 1 ô trống để phân biệt đầy với rỗng
    r-&gt;buf[r-&gt;head] = v;                                         // ghi dữ liệu TRƯỚC
    r-&gt;head = next;                                              // rồi mới "công bố" bằng head
    return true;
}

// Vòng lặp gọi: lấy phần tử cũ nhất ra *v. Rỗng thì trả false.
static inline bool rb_pop(Ring *r, uint32_t *v) {
    if (r-&gt;tail == r-&gt;head) return false;
    *v = r-&gt;buf[r-&gt;tail];                                        // đọc dữ liệu TRƯỚC
    r-&gt;tail = (uint8_t)((r-&gt;tail + 1u) &amp; (RB_SIZE - 1u));        // rồi mới trả ô lại
    return true;
}

// Số phần tử đang chờ trong hàng đợi
static inline uint8_t rb_count(const Ring *r) {
    return (uint8_t)((r-&gt;head - r-&gt;tail) &amp; (RB_SIZE - 1u));
}

// Nút bấm: ISR chống dội bằng khóa 50 ms rồi đưa thời điểm vào hàng đợi
typedef struct { Ring q; uint32_t last_ms; bool seen; } PressQ;
static inline bool isr_on_press(PressQ *p, uint32_t now_ms) {
    if (p-&gt;seen &amp;&amp; (uint32_t)(now_ms - p-&gt;last_ms) &lt; LOCKOUT_MS) return false;   // hiệu không dấu: đúng cả khi quay vòng
    p-&gt;seen = true;
    p-&gt;last_ms = now_ms;
    return rb_push(&amp;p-&gt;q, now_ms);
}</code></pre>
<div class="out">== Thử thách 3: ISR ngắn và bộ đệm vòng (bài 7.3) ==
  XANH  hàng đợi rỗng: pop trả false
  XANH  nhận đúng 7 phần tử (sức chứa = RB_SIZE - 1)
  XANH  phần tử thứ 8 bị bỏ, dropped = 1
  XANH  lấy ra đúng thứ tự vào trước ra trước
  XANH  sau khi quay vòng chỉ số, thứ tự vẫn đúng
  XANH  7 cạnh dội của 2 lần nhấn -&gt; 2 sự kiện
  XANH  thời điểm trong hàng đợi là 1000 và 1300
  XANH  millis quay vòng: 10 ms và 46 ms bị khóa, 56 ms được nhận
  XANH  12 lần nhấn hợp lệ khi vòng lặp chưa lấy: 7 vào, 5 rơi
minh hoạ: sau cơn dồn, hàng đợi giữ 7 mục, đã bỏ 5 mục
KẾT QUẢ: 9/9 XANH</div>
<p><strong>Thử thách 4.</strong> Quyết định brown-out gọn: giữ nguyên bộ đếm, không coi là lỗi phần mềm.</p>
<pre><code class="language-c">// c4-giai.h - lời giải thử thách 4
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

#define TASK_SENSE 0x01u
#define TASK_RADIO 0x02u
#define TASK_UI    0x04u
#define TASK_ALL   0x07u

// "Bảng điểm danh": mỗi tác vụ báo sống bằng cách bật bit của mình
typedef struct { uint8_t seen; uint8_t required; } Heartbeat;

// Tác vụ báo sống
static inline void hb_alive(Heartbeat *h, uint8_t task_bit) {
    h-&gt;seen |= task_bit;
}

// Chỉ khi MỌI tác vụ bắt buộc đã báo sống mới trả true (lúc đó mới được cho chó ăn),
// và xóa bảng điểm danh để vòng sau điểm danh lại từ đầu.
static inline bool hb_try_feed(Heartbeat *h) {
    if ((h-&gt;seen &amp; h-&gt;required) != h-&gt;required) return false;
    h-&gt;seen = 0;
    return true;
}

// Tác vụ nào còn thiếu? (bit nào required mà chưa seen)
static inline uint8_t hb_missing(const Heartbeat *h) {
    return (uint8_t)(h-&gt;required &amp; ~h-&gt;seen);
}

typedef enum { RC_POWER_ON, RC_EXTERNAL, RC_BROWNOUT, RC_WDT } ResetCause;
typedef enum { BOOT_NORMAL, BOOT_SAFE } BootMode;
typedef struct { uint8_t streak; } BootRec;     // số lần WDT reset LIÊN TIẾP (giữ qua reset)

// Sau mỗi lần khởi động: tính chế độ. WDT 3 lần liên tiếp thì vào chế độ an toàn.
// Cấp điện / nút reset: đếm về 0. Brown-out giữ nguyên bộ đếm (xem đề bài).
static inline BootMode boot_decide(BootRec *r, ResetCause c) {
    switch (c) {
    case RC_WDT:
        if (r-&gt;streak &lt; 255) r-&gt;streak++;                        // không để tràn 8 bit
        return r-&gt;streak &gt;= 3 ? BOOT_SAFE : BOOT_NORMAL;
    case RC_BROWNOUT:                                            // nguồn yếu không phải lỗi phần mềm: không đếm, không xóa
        return r-&gt;streak &gt;= 3 ? BOOT_SAFE : BOOT_NORMAL;
    case RC_POWER_ON:
    case RC_EXTERNAL:
    default:
        r-&gt;streak = 0;
        return BOOT_NORMAL;
    }
}

// Chạy ổn định đủ lâu thì xóa bộ đếm
static inline void boot_stable(BootRec *r) {
    r-&gt;streak = 0;
}</code></pre>
<div class="out">== Thử thách 4: watchdog và hồi phục (bài 7.4) ==
  XANH  thiếu RADIO: chưa được cho chó ăn
  XANH  hb_missing chỉ ra đúng RADIO
  XANH  đủ 3 tác vụ: được cho ăn
  XANH  sau khi ăn, bảng điểm danh được xóa
  XANH  báo sống một tác vụ nhiều lần vẫn chỉ là một bit
  XANH  chế độ an toàn không đòi RADIO
  XANH  cấp điện: bình thường, đếm 0
  XANH  WDT lần 1 và 2: vẫn bình thường
  XANH  WDT lần 3: vào chế độ an toàn
  XANH  WDT lần 4 vẫn an toàn, đếm không tràn
  XANH  brown-out không xóa, không tăng đếm
  XANH  cấp điện lại: về bình thường
  XANH  chạy ổn định xóa đếm, WDT kế tiếp là lần 1
  XANH  đếm 255 không tràn về 0
KẾT QUẢ: 14/14 XANH</div>
<p><strong>Thử thách 5.</strong> Chỉ phần <code>avg_current_ua</code>, <code>battery_days</code>, <code>min_period_s</code> và <code>try_sleep</code> là việc của bạn; mô hình CPU ở cuối giữ nguyên.</p>
<pre><code class="language-c">// c5-giai.h - lời giải thử thách 5
#include &lt;stdint.h&gt;
#include &lt;stdbool.h&gt;

// Dòng trung bình (µA) của thiết bị thức dậy active_ms mỗi period_ms, còn lại ngủ
static inline double avg_current_ua(double sleep_ua, double active_ua, double active_ms, double period_ms) {
    if (period_ms &lt;= 0.0) return active_ua;
    if (active_ms &gt; period_ms) active_ms = period_ms;            // không thể thức lâu hơn cả chu kỳ
    return (active_ua * active_ms + sleep_ua * (period_ms - active_ms)) / period_ms;
}

// Tuổi thọ pin theo NGÀY: dung lượng (mAh) / (dòng trung bình + dòng tự xả) (µA)
static inline double battery_days(double cap_mah, double avg_ua, double self_ua) {
    double total_ua = avg_ua + self_ua;
    if (total_ua &lt;= 0.0) return 0.0;
    return cap_mah * 1000.0 / total_ua / 24.0;                   // mAh -&gt; µAh, giờ -&gt; ngày
}

// Chu kỳ báo cáo NGẮN NHẤT (giây, thử từ 1 tới 86400) để pin sống &gt;= target_days. Không có thì trả 0.
static inline uint32_t min_period_s(double cap_mah, double sleep_ua, double active_ua, double active_ms,
                                    double self_ua, double target_days) {
    for (uint32_t p = 1; p &lt;= 86400u; p++) {
        double avg = avg_current_ua(sleep_ua, active_ua, active_ms, p * 1000.0);
        if (battery_days(cap_mah, avg, self_ua) &gt;= target_days) return p;
    }
    return 0;
}

// ---- Mô hình CPU đơn giản cho phần "ngủ quên" (KHÔNG sửa phần này) ----
typedef struct { bool irq_en, pending, asleep, flag; } Cpu;
typedef void (*Hook)(Cpu *);
static inline void cpu_event(Cpu *c) {          // nút bấm xảy ra ở bất kỳ lúc nào
    if (c-&gt;irq_en) { c-&gt;flag = true; c-&gt;asleep = false; }   // ngắt bật: ISR chạy ngay, đặt cờ
    else c-&gt;pending = true;                     // ngắt tắt: phần cứng giữ cờ chờ
}
static inline void cpu_sleep(Cpu *c) { c-&gt;asleep = true; }  // lệnh SLEEP đơn lẻ
static inline void cpu_sei_sleep(Cpu *c) {      // cặp lệnh SEI + SLEEP liền nhau
    c-&gt;irq_en = true;
    if (c-&gt;pending) { c-&gt;flag = true; c-&gt;pending = false; c-&gt;asleep = false; }  // có cờ đang chờ: thức dậy ngay
    else c-&gt;asleep = true;
}

// Đi ngủ an toàn. 'giua' mô phỏng sự kiện đến NGAY SAU bước kiểm cờ. Trả true nếu CPU còn ngủ.
static inline bool try_sleep(Cpu *c, Hook giua) {
    c-&gt;irq_en = false;                                           // cli: từ đây ngắt không chen vào được
    if (!c-&gt;flag) {
        if (giua) giua(c);                                       // sự kiện đến lúc này chỉ được GHI NHỚ (pending)
        cpu_sei_sleep(c);                                        // sei + sleep liền nhau: không bỏ lỡ
    } else {
        c-&gt;irq_en = true;                                        // có sẵn việc: không ngủ, bật ngắt lại
    }
    return c-&gt;asleep;
}</code></pre>
<div class="out">== Thử thách 5: ngủ và tuổi thọ pin (bài 7.5) ==
  XANH  dòng trung bình, chu kỳ 60 s ≈ 15,00 µA
  XANH  không ngủ (thức cả chu kỳ) = dòng thức
  XANH  thức lâu hơn chu kỳ thì kẹp về dòng thức
  XANH  1000 mAh, 99 µA + 1 µA = 416,67 ngày
  XANH  dòng tổng bằng 0 thì trả 0, không chia cho 0
  XANH  tuổi thọ giảm khi dòng tự xả tăng
  XANH  chu kỳ ngắn nhất để sống 365 ngày: p đạt, p-1 chưa đạt
  XANH  pin quá nhỏ thì không có đáp án (trả 0)
  XANH  không có sự kiện: ngủ thật, ngắt được bật lại
  XANH  nút bấm giữa lúc kiểm cờ và ngủ: KHÔNG ngủ quên
  XANH  đã có cờ sẵn: không ngủ, ngắt vẫn bật
minh hoạ: chu kỳ ngắn nhất để pin sống &gt;= 365 ngày = 6 s
KẾT QUẢ: 11/11 XANH</div>
<p><strong>Ghép cả năm mảnh.</strong> Chương trình dưới đây chạy 40 giây "giả" theo bước 1 ms trên laptop, dùng đúng các hàm trong lời giải: nút bấm có dội, một cơn bão 20 cạnh trong 20 ms, vòng lặp bị chặn 600 ms (giả lập ghi flash) trong lúc nút bị bấm dồn, và tác vụ vô tuyến treo sau 12 giây. Đây chính là cách người làm firmware chuyên nghiệp kiểm thử: cùng mã, khác chỗ chạy.</p>
<pre><code class="language-c">// 06-mo-phong-tong-hop.c - ghép 5 thử thách thành MỘT thiết bị chạy 40 giây "giả"
// Cùng mã c3, c4, c5 sẽ chạy trên chip: ở đây chỉ khác chỗ chạy (laptop, bước 1 ms)
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include "c1-giai.h"
#include "c2-giai.h"
#include "c3-giai.h"
#include "c4-giai.h"
#include "c5-giai.h"

#define T_END 40000u
#define WDT_MS 2000u
#define BLOCK_FROM 25000u
#define BLOCK_TO   25600u
static uint8_t edge[T_END + 1];                 // edge[t] = 1: có một cạnh xuống trên chân nút lúc t ms

static void add(uint32_t t) { if (t &lt;= T_END) edge[t] = 1; }

int main(void) {
    // ---- kịch bản nút bấm (giả lập) ----
    const uint32_t a[] = { 1200, 1202, 1205, 1211 }, b[] = { 5000, 5003 }, c[] = { 9000, 9001, 9002, 9004, 9009 };
    for (int i = 0; i &lt; 4; i++) add(a[i]);
    for (int i = 0; i &lt; 2; i++) add(b[i]);
    for (int i = 0; i &lt; 5; i++) add(c[i]);
    for (uint32_t t = 20000; t &lt; 20020; t++) add(t);            // bão nhiễu: 20 cạnh trong 20 ms
    for (uint32_t i = 0; i &lt; 8; i++) add(25010 + 60 * i);       // 8 lần nhấn khi vòng lặp bị chặn 600 ms

    printf("== Thiết bị giả chạy %u giây, bước 1 ms ==&#92;n", T_END / 1000);
    int32_t top = ctc_top(16000000u, 64, 10, 65535);
    printf("Timer1: bộ chia %u, TOP=%d -&gt; nhịp 100 ms&#92;n", (unsigned)pick_prescaler(16000000u, 10, 65535), (int)top);
    PwmCfg st = pwm8_fast(10);
    printf("Đèn trạng thái 10 %%: OCR=%u (duty thật %.2f %%)&#92;n", st.ocr, (st.ocr + 1) * 100.0 / 256.0);

    PressQ q; memset(&amp;q, 0, sizeof q);
    Heartbeat hb = { 0, TASK_ALL };
    BootRec rec = { 0 };                        // sống qua reset (như vùng .noinit)
    BootMode mode = boot_decide(&amp;rec, RC_POWER_ON);
    uint32_t radio_hang_from = 12001u, last_feed = 0, ok_since = 0;   // RADIO treo từ 12001 ms, lỗi này lặp lại sau mỗi lần khởi động
    unsigned feeds = 0, raw = 0, accepted = 0, handled = 0, awake_ms = 0, resets = 0, dropped = 0;
    bool tick_flag = false, stable_done = false;

    for (uint32_t t = 0; t &lt;= T_END; t++) {
        // 1. phần cứng: watchdog hết giờ?
        if (t - last_feed &gt;= WDT_MS) {
            resets++;
            printf("t=%5u ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x%02X (1=SENSE 2=RADIO 4=UI)&#92;n",
                   (unsigned)t, hb_missing(&amp;hb));
            mode = boot_decide(&amp;rec, RC_WDT);
            printf("t=%5u ms  khởi động lại: WDT liên tiếp = %u -&gt; %s&#92;n", (unsigned)t, rec.streak,
                   mode == BOOT_SAFE ? "CHẾ ĐỘ AN TOÀN (bỏ RADIO)" : "bình thường");
            dropped += q.q.dropped;
            memset(&amp;q, 0, sizeof q); memset(&amp;hb, 0, sizeof hb);
            hb.required = mode == BOOT_SAFE ? (TASK_SENSE | TASK_UI) : TASK_ALL;
            radio_hang_from = t + 700u; last_feed = t; ok_since = t; tick_flag = false; stable_done = false;
            awake_ms += 50;                      // thời gian khởi động (giả định)
        }
        // 2. phần cứng: cạnh nút -&gt; ISR (chạy ngay, rất ngắn)
        if (edge[t]) {
            raw++;
            if (isr_on_press(&amp;q, t)) { accepted++; printf("t=%5u ms  ISR nhận lần nhấn (hàng đợi: %u)&#92;n", (unsigned)t, rb_count(&amp;q.q)); }
            else if (t &lt; 1300) printf("t=%5u ms  ISR bỏ cạnh dội (cách lần nhận trước dưới %u ms)&#92;n", (unsigned)t, LOCKOUT_MS);
        }
        // 3. phần cứng: Timer1 CTC đặt cờ mỗi 100 ms
        if (t % 100 == 0) tick_flag = true;
        // 4. vòng lặp chính (bị chặn trong khoảng "ghi flash")
        bool blocked = t &gt;= BLOCK_FROM &amp;&amp; t &lt; BLOCK_TO;
        if (blocked) { if (t == BLOCK_FROM) printf("t=%5u ms  vòng lặp bị chặn 600 ms (giả lập ghi flash)&#92;n", (unsigned)t); continue; }
        if (t == BLOCK_TO) printf("t=%5u ms  vòng lặp chạy lại: hàng đợi có %u mục, đã bỏ %u&#92;n", (unsigned)t, rb_count(&amp;q.q), q.q.dropped);
        uint32_t when;
        while (rb_pop(&amp;q.q, &amp;when)) { handled++; awake_ms += 2; }
        if (tick_flag) {
            tick_flag = false; awake_ms += 3;
            hb_alive(&amp;hb, TASK_SENSE); hb_alive(&amp;hb, TASK_UI);
            if (t % 500 == 0 &amp;&amp; t &lt; radio_hang_from) hb_alive(&amp;hb, TASK_RADIO);   // RADIO báo sống mỗi 500 ms, trừ khi treo
            if (hb_try_feed(&amp;hb)) { last_feed = t; feeds++; }
        }
        if (!stable_done &amp;&amp; mode == BOOT_SAFE &amp;&amp; t - ok_since &gt;= 15000u) {
            boot_stable(&amp;rec); stable_done = true;
            printf("t=%5u ms  chạy ổn định 15 s: xóa bộ đếm WDT = %u (chế độ vẫn an toàn tới lần khởi động sau)&#92;n", (unsigned)t, rec.streak);
        }
    }
    printf("== Tổng kết ==&#92;n");
    printf("cạnh vật lý %u, ISR nhận %u, vòng lặp xử lý %u, khóa chống dội %u, rơi vì đầy %u&#92;n",
           raw, accepted, handled, raw - accepted - dropped - q.q.dropped, dropped + q.q.dropped);
    printf("WDT reset %u lần, lần cho ăn %u, chế độ cuối: %s&#92;n", resets, feeds, mode == BOOT_SAFE ? "AN TOÀN" : "bình thường");
    double sleep_ms = (double)T_END - awake_ms;
    double avg = avg_current_ua(5.0, 15000.0, awake_ms, T_END);
    printf("thức %u ms, ngủ %.0f ms -&gt; dòng trung bình %.1f µA&#92;n", awake_ms, sleep_ms, avg);
    printf("pin 1000 mAh, tự xả 1 µA -&gt; khoảng %.0f ngày (ví dụ với giả định: ngủ 5 µA, thức 15 mA)&#92;n", battery_days(1000.0, avg, 1.0));
    puts("== Nhịp tick đắt đến đâu? (mỗi tick thức 3 ms, giả định như trên) ==");
    const double tick_ms[] = { 100.0, 500.0, 1000.0, 5000.0 };
    for (int i = 0; i &lt; 4; i++) {
        double d = avg_current_ua(5.0, 15000.0, 3.0, tick_ms[i]);
        printf("tick %6.0f ms -&gt; %7.1f µA -&gt; %5.0f ngày&#92;n", tick_ms[i], d, battery_days(1000.0, d, 1.0));
    }
    return 0;
}</code></pre>
<div class="out">== Thiết bị giả chạy 40 giây, bước 1 ms ==
Timer1: bộ chia 64, TOP=24999 -&gt; nhịp 100 ms
Đèn trạng thái 10 %: OCR=25 (duty thật 10.16 %)
t= 1200 ms  ISR nhận lần nhấn (hàng đợi: 1)
t= 1202 ms  ISR bỏ cạnh dội (cách lần nhận trước dưới 50 ms)
t= 1205 ms  ISR bỏ cạnh dội (cách lần nhận trước dưới 50 ms)
t= 1211 ms  ISR bỏ cạnh dội (cách lần nhận trước dưới 50 ms)
t= 5000 ms  ISR nhận lần nhấn (hàng đợi: 1)
t= 9000 ms  ISR nhận lần nhấn (hàng đợi: 1)
t=14000 ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x02 (1=SENSE 2=RADIO 4=UI)
t=14000 ms  khởi động lại: WDT liên tiếp = 1 -&gt; bình thường
t=16500 ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x02 (1=SENSE 2=RADIO 4=UI)
t=16500 ms  khởi động lại: WDT liên tiếp = 2 -&gt; bình thường
t=19000 ms  WATCHDOG hết giờ, thiếu mặt nạ tác vụ 0x02 (1=SENSE 2=RADIO 4=UI)
t=19000 ms  khởi động lại: WDT liên tiếp = 3 -&gt; CHẾ ĐỘ AN TOÀN (bỏ RADIO)
t=20000 ms  ISR nhận lần nhấn (hàng đợi: 1)
t=25000 ms  vòng lặp bị chặn 600 ms (giả lập ghi flash)
t=25010 ms  ISR nhận lần nhấn (hàng đợi: 1)
t=25070 ms  ISR nhận lần nhấn (hàng đợi: 2)
t=25130 ms  ISR nhận lần nhấn (hàng đợi: 3)
t=25190 ms  ISR nhận lần nhấn (hàng đợi: 4)
t=25250 ms  ISR nhận lần nhấn (hàng đợi: 5)
t=25310 ms  ISR nhận lần nhấn (hàng đợi: 6)
t=25370 ms  ISR nhận lần nhấn (hàng đợi: 7)
t=25600 ms  vòng lặp chạy lại: hàng đợi có 7 mục, đã bỏ 1
t=34000 ms  chạy ổn định 15 s: xóa bộ đếm WDT = 0 (chế độ vẫn an toàn tới lần khởi động sau)
== Tổng kết ==
cạnh vật lý 39, ISR nhận 11, vòng lặp xử lý 11, khóa chống dội 27, rơi vì đầy 1
WDT reset 3 lần, lần cho ăn 234, chế độ cuối: AN TOÀN
thức 1357 ms, ngủ 38643 ms -&gt; dòng trung bình 513.7 µA
pin 1000 mAh, tự xả 1 µA -&gt; khoảng 81 ngày (ví dụ với giả định: ngủ 5 µA, thức 15 mA)
== Nhịp tick đắt đến đâu? (mỗi tick thức 3 ms, giả định như trên) ==
tick    100 ms -&gt;   454.9 µA -&gt;    91 ngày
tick    500 ms -&gt;    95.0 µA -&gt;   434 ngày
tick   1000 ms -&gt;    50.0 µA -&gt;   817 ngày
tick   5000 ms -&gt;    14.0 µA -&gt;  2778 ngày</div>
<p>Đọc output theo từng chuyện:</p>
<ul>
<li><strong>Chống dội:</strong> lần nhấn lúc 1200 ms có ba cạnh dội ở 1202, 1205, 1211 ms đều bị khoá. Cơn bão ở 20000 ms chỉ vào ISR một lần nhận, 19 cạnh còn lại bị khoá. Số "khóa chống dội" cuối bài (27) cộng với số nhận (11) và số rơi (1) bằng đúng 39 cạnh vật lý.</li>
<li><strong>Hàng đợi:</strong> khi vòng lặp bị chặn 600 ms, 8 lần nhấn cách nhau 60 ms đều qua khoá; hàng đợi nhận 7 lần, lần thứ 8 bị bỏ và đếm (<code>rơi vì đầy 1</code>). Không có gì ngăn ISR chạy: đó là lý do ISR phải ngắn và hàng đợi phải có chỗ.</li>
<li><strong>Watchdog:</strong> vô tuyến ngừng báo sống từ 12001 ms; lần cho ăn cuối lúc 12000 ms, nên watchdog hết giờ lúc 14000 ms. Thiếu mặt nạ <code>0x02</code> nghĩa là đúng RADIO. Lỗi lặp lại sau mỗi lần khởi động (giả lập một lỗi cố hữu), đến lần thứ ba thiết bị vào chế độ an toàn và sống tiếp.</li>
<li><strong>Điện:</strong> thiết bị thức 1357 ms trong 40 giây. Dòng trung bình 513,7 µA và khoảng 81 ngày với pin 1000 mAh — <em>ví dụ với giả định</em> ngủ 5 µA, thức 15 mA, mỗi nhịp thức 3 ms. Bảng cuối cho thấy nhịp 100 ms là thủ phạm: nếu nhịp là 1 giây thì ra khoảng 817 ngày. (Cả hai con số đều dựa trên giả định 5 µA của Power-down; sketch IDLE tốn mA sẽ cho số ngày ít hơn nhiều.) Cách làm giảm: ngủ sâu hơn và chỉ thức khi cần (bài 7.5, mục 🚀).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhịp tick "cho chắc ăn".</strong> Nhịp 100 ms chỉ để cho watchdog điểm danh nghe rất vô hại, nhưng 10 lần thức mỗi giây chính là phần lớn điện năng của thiết bị. Khi thiết kế chạy pin, hãy hỏi cho từng lần thức: <em>việc này có đáng một lần đánh thức CPU không?</em> Con số trong bảng là mô hình giả định; trước khi tin, đo dòng thật bằng đồng hồ đo dòng hoặc máy đo năng lượng chuyên dụng.</p></div>

<h3>🏢 Ở công ty làm thế nào</h3>
<p>Công ty làm thiết bị chạy pin hoặc thiết bị cần an toàn không viết firmware rồi mới nghĩ tới điện và an toàn; họ đi theo một chuỗi việc cố định:</p>
<ol>
<li><strong>Review sơ đồ nguyên lý</strong> (design review): kỹ sư phần cứng và phần mềm ngồi cùng, đọc bảng dòng của từng chân theo datasheet — chính là bảng A ở Mốc dự án 7 bên dưới — trước khi vẽ mạch in.</li>
<li><strong>Ngân sách tài nguyên</strong>: ghi sẵn thời gian ISR tối đa, số timer dùng cho việc gì, dòng ngủ mục tiêu và tuổi thọ pin mục tiêu. Sau này đo thật, so với ngân sách; lệch thì sửa thiết kế chứ không đoán.</li>
<li><strong>Quy tắc viết mã</strong>: nhóm ô tô và công nghiệp thường theo bộ quy tắc MISRA C (bộ quy tắc viết C an toàn do tổ chức MISRA soạn) và dùng công cụ phân tích tĩnh kiểm tự động. Phần ISR thường có luật riêng: ngắn, không gọi hàm chặn, biến dùng chung phải <code>volatile</code> và có cách bảo vệ rõ ràng.</li>
<li><strong>Kiểm thử trước khi lên board</strong>: logic thuần C chạy trên máy (như bạn vừa làm) trong hệ thống CI; sau đó mới thử trên phần cứng, có khi trong giá thử "phần cứng trong vòng" (hardware-in-the-loop) để bấm nút, cấp nguồn, cắt nguồn tự động.</li>
<li><strong>Đo dòng thật</strong>: dùng thiết bị đo dòng có dải rộng (từ µA tới mA) vì dòng ngủ và dòng thức chênh nhau rất nhiều.</li>
<li><strong>Nhật ký reset</strong>: thiết bị ngoài thực địa phải ghi lại <em>vì sao</em> mình khởi động lại (như <code>boot_decide</code> và <code>hb_missing</code> của bạn). Sự cố Mars Pathfinder (1997) là ví dụ: hệ thống tự reset nhiều lần do đảo ngược ưu tiên trong VxWorks (hệ điều hành thời gian thực), và đội kỹ sư sửa từ xa bằng cách bật cơ chế thừa kế ưu tiên (xem bài 7.4). Bài học cho bạn: watchdog cứu thiết bị, còn nhật ký lý do reset giúp kỹ sư tìm ra nguyên nhân gốc thay vì để thiết bị tự reset mãi.</li>
</ol>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao ISR phải ngắn? Bạn chuyển việc ra khỏi ISR thế nào?"</strong> — Trong lúc ISR chạy, các ngắt cùng hoặc thấp ưu tiên bị chặn (trên AVR mặc định mọi ngắt khác bị chặn), nên ISR dài làm trễ cả hệ. ISR chỉ ghi nhận sự kiện (đặt cờ hoặc đẩy vào bộ đệm vòng) rồi để vòng lặp chính xử lý; không in Serial, không <code>delay</code>.</li>
<li><strong>"Bạn cho watchdog ăn ở đâu, và vì sao không trong ISR của timer?"</strong> — Ở vòng lặp chính, và chỉ khi mọi tác vụ quan trọng đều báo sống (điểm danh bằng bit). ISR của timer vẫn chạy khi vòng chính đã treo, nên cho ăn ở đó che mất lỗi treo.</li>
<li><strong>"Thiết bị ghi 'ngủ 5 µA' mà pin chết sau vài tuần. Bạn tìm gì?"</strong> — Đo dòng thật từng trạng thái; kiểm các linh kiện phụ ngoài chip (bộ ổn áp, LED nguồn, chip USB-UART, chia áp đọc pin), số lần thức dậy mỗi giờ, thời gian thức mỗi lần, dòng tự xả của pin, và nút bấm hoặc chân kéo lên làm rò dòng.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Lưu <code>streak</code> của <code>BootRec</code> vào EEPROM để sống qua mất điện, chỉ ghi khi giá trị <em>đổi</em> (EEPROM của ATmega328P chỉ được đảm bảo một số lượt ghi giới hạn mỗi ô). Viết bản EEPROM giả để kiểm thử trên laptop.</li>
<li>Đổi nhịp Timer1 từ 100 ms thành 1 s trong <code>sketch.ino</code> (bạn cần gọi lại <code>pick_prescaler</code> và <code>ctc_top</code> cho 1 Hz trên timer 16 bit) và chạy lại <code>06-mo-phong-tong-hop.c</code> với <code>tick_ms</code> tương ứng; so tuổi thọ pin.</li>
<li>Thêm ca kiểm thử cho <code>isr_on_press</code>: nhấn đúng 50 ms sau lần trước thì nhận hay bỏ? Viết ca rồi sửa mã nếu cần cho khớp quy ước "nhỏ hơn 50 thì bỏ".</li>
<li>Thêm tác vụ thứ tư (ví dụ đo pin) vào bảng điểm danh. Thay đổi nào của <code>TASK_ALL</code> và của kiểm thử là cần thiết?</li>
</ul>

<h3>🛠 Mốc dự án 7: ngân sách điện, thời gian và pin cho đề tài của bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">Mục 0</a>. <strong>Đầu ra phải nộp:</strong></p>
<ol>
<li><strong>Bảng A — GPIO:</strong> mỗi tải (LED, còi, relay, servo, động cơ) có dòng, cách lái (trực tiếp hay qua transistor/MOSFET), điện trở (nếu là LED), và tổng dòng của từng nhóm chân so với giới hạn datasheet.</li>
<li><strong>Bảng B — Timer:</strong> timer nào làm việc gì, bộ chia, TOP hoặc ICR, tần số thật; ghi rõ timer nào mà Arduino đã dùng cho <code>millis()</code>.</li>
<li><strong>Bảng C — ISR:</strong> mỗi ngắt có nguồn, tần suất tối đa, thời gian ISR (ước hoặc đo), tải CPU, cách giao việc cho vòng lặp (cờ hay hàng đợi), và nếu có nút bấm thì cách chống dội.</li>
<li><strong>Bảng D — Watchdog:</strong> timeout (có lý do dựa trên việc chặn lâu nhất), danh sách tác vụ và bit, quy tắc chế độ an toàn, và <em>trạng thái an toàn của từng ngõ ra khi reset</em>.</li>
<li><strong>Bảng E — Pin hoặc nguồn:</strong> nếu chạy pin, tuổi thọ tính từ dòng ngủ và dòng thức; nếu cắm điện, ghi "không áp dụng" và tính dòng nguồn cần cấp.</li>
<li>Ít nhất 10 ca kiểm thử chạy trên laptop, trong đó có ca đầu vào dội, hàng đợi đầy, <code>millis()</code> quay vòng, và ca "ngủ quên".</li>
<li>Chạy được trên Wokwi (hoặc mô phỏng bạn chọn), có ảnh chụp Serial Monitor.</li>
</ol>
<p>Chương trình mẫu dưới đây <em>sinh</em> cả năm bảng từ các hàm bạn đã viết, nên tài liệu không lệch khỏi mã. Đề tài mẫu là máy cho cá ăn tự động (cố ý không nằm trong danh sách gợi ý). Đổi các con số theo đề tài của bạn; các con số trong mẫu là giả định để minh hoạ.</p>
<pre><code class="language-c">// 07-mau-moc.c - mẫu Mốc dự án 7: "phiếu ngân sách" điện - thời gian - pin cho đề tài của bạn
// Đề tài mẫu (KHÔNG nằm trong danh sách gợi ý): máy cho cá ăn tự động. ĐỔI các bảng A..E theo đề tài của bạn.
#include &lt;stdio.h&gt;
#include "c1-giai.h"
#include "c2-giai.h"
#include "c3-giai.h"
#include "c4-giai.h"
#include "c5-giai.h"

typedef struct { const char *name; const char *pin; char group; uint16_t load_ma; } Load;   // group: A hoặc B

int main(void) {
    puts("PHIẾU NGÂN SÁCH CHƯƠNG 7 - đề tài mẫu: máy cho cá ăn (giả định, UNO 5 V, 16 MHz)");

    puts("A. GPIO: mỗi tải lái thế nào, điện trở nào, nhóm chân có vượt giới hạn không (bài 7.1)");
    const Load loads[] = {
        { "LED trạng thái", "D8", 'B', 10 }, { "LED lỗi", "D13", 'B', 10 },
        { "còi 5 V", "D7", 'B', 30 }, { "tín hiệu servo", "D9", 'B', 1 },
    };
    uint8_t group_b[4]; uint8_t nb = 0;
    for (int i = 0; i &lt; 4; i++) {
        const Load *l = &amp;loads[i];
        Drive d = drive_for_load(l-&gt;load_ma);
        // tải lái qua transistor chỉ còn dòng điều khiển nhỏ (giả định 2 mA mỗi chân)
        uint8_t from_pin = d == DRIVE_DIRECT ? (uint8_t)l-&gt;load_ma : 2;
        group_b[nb++] = from_pin;
        if (i &lt; 2) printf("  %s, chân %s: tải %u mA, trực tiếp, R = %u Ω (E12 %u Ω)&#92;n", l-&gt;name, l-&gt;pin, l-&gt;load_ma,
                          (unsigned)led_resistor_ohm(5000, 2000, l-&gt;load_ma * 1000u), (unsigned)e12_ceil(led_resistor_ohm(5000, 2000, l-&gt;load_ma * 1000u)));
        else printf("  %s, chân %s: tải %u mA, %s, chân chỉ gánh %u mA&#92;n", l-&gt;name, l-&gt;pin, l-&gt;load_ma,
                    d == DRIVE_DIRECT ? "trực tiếp" : "QUA TRANSISTOR", from_pin);
    }
    printf("  nhóm cấp dòng {B0-B5, D5-D7}: tổng %u mA &lt;= 150 mA -&gt; %s&#92;n", group_b[0] + group_b[1] + group_b[2] + group_b[3],
           group_within(group_b, 4, 150) ? "ĐẠT" : "VƯỢT");

    puts("B. Timer: dùng timer nào cho việc gì (bài 7.2)");
    printf("  Timer0: dành cho millis() của Arduino, không đụng vào&#92;n");
    printf("  Timer1: servo 50 Hz, bộ chia %u, ICR1 = %d&#92;n", (unsigned)pick_prescaler(16000000u, 50, 65535), (int)ctc_top(16000000u, pick_prescaler(16000000u, 50, 65535), 50, 65535));
    PwmCfg dim = pwm8_fast(10);
    printf("  Đèn nền 10 %%: OCR = %u -&gt; duty thật %.2f %%&#92;n", dim.ocr, (dim.ocr + 1) * 100.0 / 256.0);

    puts("C. ISR: tải CPU của ngắt (bài 7.3)");
    const double rate_hz = 20.0, isr_us = 4.0;       // giả định: người bấm tối đa 20 lần/s, ISR 4 µs
    printf("  nút bấm %.0f lần/s x %.0f µs = %.0f µs mỗi giây -&gt; %.3f %% CPU&#92;n", rate_hz, isr_us, rate_hz * isr_us, rate_hz * isr_us / 1e6 * 100.0);
    printf("  hàng đợi %u mục, sức chứa thật %u, khóa chống dội %u ms&#92;n", (unsigned)RB_SIZE, (unsigned)(RB_SIZE - 1), (unsigned)LOCKOUT_MS);

    puts("D. Watchdog: chọn timeout (bài 7.4)");
    const uint16_t wdt_ms[] = { 15, 30, 60, 120, 250, 500, 1000, 2000, 4000, 8000 };
    const uint16_t worst_ms = 600;                   // giả định: servo quay 600 ms là việc chặn lâu nhất
    uint16_t pick = 8000;
    for (int i = 0; i &lt; 10; i++) if (wdt_ms[i] &gt;= 2u * worst_ms) { pick = wdt_ms[i]; break; }
    printf("  việc chặn lâu nhất %u ms, nhân 2 = %u ms -&gt; chọn %u ms&#92;n", worst_ms, 2u * worst_ms, pick);
    Heartbeat hb = { 0, TASK_SENSE | TASK_UI };
    hb_alive(&amp;hb, TASK_SENSE);
    printf("  tác vụ bắt buộc 0x%02X, mới báo sống 0x%02X, còn thiếu 0x%02X -&gt; %s&#92;n", hb.required, hb.seen, hb_missing(&amp;hb), hb_try_feed(&amp;hb) ? "cho ăn" : "KHÔNG cho ăn");

    puts("E. Pin: chu kỳ đo ngắn nhất để sống &gt;= 365 ngày (bài 7.5)");
    uint32_t p = min_period_s(2000.0, 8.0, 12000.0, 25.0, 20.0, 365.0);
    double avg = avg_current_ua(8.0, 12000.0, 25.0, p * 1000.0);
    printf("  pin 2000 mAh, ngủ 8 µA, thức 12 mA x 25 ms, tự xả 20 µA&#92;n");
    printf("  chu kỳ ngắn nhất = %u s -&gt; dòng trung bình %.1f µA -&gt; %.0f ngày&#92;n", (unsigned)p, avg, battery_days(2000.0, avg, 20.0));
    return 0;
}</code></pre>
<div class="out">PHIẾU NGÂN SÁCH CHƯƠNG 7 - đề tài mẫu: máy cho cá ăn (giả định, UNO 5 V, 16 MHz)
A. GPIO: mỗi tải lái thế nào, điện trở nào, nhóm chân có vượt giới hạn không (bài 7.1)
  LED trạng thái, chân D8: tải 10 mA, trực tiếp, R = 300 Ω (E12 330 Ω)
  LED lỗi, chân D13: tải 10 mA, trực tiếp, R = 300 Ω (E12 330 Ω)
  còi 5 V, chân D7: tải 30 mA, QUA TRANSISTOR, chân chỉ gánh 2 mA
  tín hiệu servo, chân D9: tải 1 mA, trực tiếp, chân chỉ gánh 1 mA
  nhóm cấp dòng {B0-B5, D5-D7}: tổng 23 mA &lt;= 150 mA -&gt; ĐẠT
B. Timer: dùng timer nào cho việc gì (bài 7.2)
  Timer0: dành cho millis() của Arduino, không đụng vào
  Timer1: servo 50 Hz, bộ chia 8, ICR1 = 39999
  Đèn nền 10 %: OCR = 25 -&gt; duty thật 10.16 %
C. ISR: tải CPU của ngắt (bài 7.3)
  nút bấm 20 lần/s x 4 µs = 80 µs mỗi giây -&gt; 0.008 % CPU
  hàng đợi 8 mục, sức chứa thật 7, khóa chống dội 50 ms
D. Watchdog: chọn timeout (bài 7.4)
  việc chặn lâu nhất 600 ms, nhân 2 = 1200 ms -&gt; chọn 2000 ms
  tác vụ bắt buộc 0x05, mới báo sống 0x01, còn thiếu 0x04 -&gt; KHÔNG cho ăn
E. Pin: chu kỳ đo ngắn nhất để sống &gt;= 365 ngày (bài 7.5)
  pin 2000 mAh, ngủ 8 µA, thức 12 mA x 25 ms, tự xả 20 µA
  chu kỳ ngắn nhất = 2 s -&gt; dòng trung bình 157.9 µA -&gt; 468 ngày</div>
<p>Xem lại các dòng trong output: cột "chân chỉ gánh" của còi cho thấy ý nghĩa của transistor (chân chỉ gánh dòng điều khiển nhỏ chứ không phải 30 mA); bảng D cho thấy watchdog không phải là con số tuỳ ý. Dòng nào bạn không giải thích được là câu hỏi cần quay lại hỏi đề bài.</p>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table>
<thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead>
<tbody>
<tr><td>Đèn giao thông thông minh</td><td>Nút người đi bộ qua ISR + hàng đợi, nhịp 1 giây do Timer; PWM làm đèn mờ ban đêm; watchdog bắt máy trạng thái bị kẹt</td></tr>
<tr><td>Thang máy mini</td><td>Nút gọi tầng và công tắc hành trình qua ngắt, không để mất yêu cầu; xung động cơ bước từ timer; reset thì cửa và động cơ về trạng thái an toàn</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Bàn phím/thẻ qua ngắt; ngủ giữa hai lần dùng; quyết định khoá hay mở khi reset (và ghi vì sao); đếm lần nhập sai không mất khi reset</td></tr>
<tr><td>Trạm thời tiết</td><td>Ngân sách pin theo chu kỳ đo; ngủ sâu giữa hai lần đo; gom mẫu trước khi truyền</td></tr>
<tr><td>Nhà thông minh</td><td>Tải qua module relay cách ly (hoặc chỉ mô phỏng); bảng dòng nhóm chân; watchdog; lịch hẹn giờ bằng timer</td></tr>
<tr><td>Xe dò line</td><td>PWM động cơ qua MOSFET/cầu H với tần số hợp lý; nhịp vòng điều khiển cố định bằng timer; watchdog cắt động cơ khi vòng điều khiển treo</td></tr>
<tr><td>Xe tránh vật cản</td><td>Xung kích siêu âm và đo thời gian bằng timer; servo quét bằng Timer1; dừng xe an toàn khi cảm biến mất tín hiệu</td></tr>
<tr><td>Robot hai bánh tự cân bằng</td><td>Chu kỳ điều khiển cố định do timer đặt; thời gian ISR có ngân sách; watchdog cắt động cơ khi vòng điều khiển trễ</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Ngủ sâu và gom mẫu; chế độ an toàn khi khởi động lỗi nhiều lần; nhật ký lý do reset gửi lên server</td></tr>
<tr><td>Đề tài tự chọn</td><td>Làm đủ năm bảng A–E; bảng nào không áp dụng thì viết rõ vì sao và thay bằng một phần tương đương của đề tài</td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> (a) năm bảng A–E đều có số và có giải thích bằng một câu; (b) bảng A không có nhóm chân nào vượt giới hạn datasheet; (c) bộ kiểm thử có ít nhất 10 ca và ca "hàng đợi đầy" chứng minh <code>dropped</code> tăng; (d) bảng D nêu được trạng thái ngõ ra khi reset; (e) có ảnh chụp Serial Monitor trên mô phỏng.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>check.h</code>, <code>c1.h</code>, <code>01-test.c</code>; chạy để thấy 2/12 XANH.</li>
<li>Điền bốn hàm của <code>c1.h</code> cho tới 12/12 XANH.</li>
<li>Cố ý đổi phép so trong <code>e12_ceil</code> thành <code>e12[i] &gt; ohm</code>, chạy lại, ghi ca nào ĐỎ rồi sửa lại.</li>
<li>Làm tiếp thử thách 2 tới 5, mỗi thử thách đi từ ĐỎ tới XANH.</li>
<li>Chạy <code>06-mo-phong-tong-hop.c</code> (cần các tệp <code>cN-giai.h</code> hoặc bản XANH của bạn đổi tên). Đổi <code>BLOCK_TO</code> thành 28000 để vòng lặp bị chặn 3000 ms và quan sát: watchdog có hết giờ không (<code>WDT_MS</code> là 2000)?</li>
<li>Đưa mã lên Wokwi, gõ <code>r</code> ba lần để thấy chế độ an toàn.</li>
</ol>
<p><strong>Đạt khi:</strong> (a) mọi <code>./tN</code> in "KẾT QUẢ: … XANH" với tử số bằng mẫu số (12/12, 13/13, 9/9, 14/14, 11/11); (b) bước 3 có đúng một ca ĐỎ là "E12 của đúng 330 Ω vẫn là 330 Ω"; (c) bước 5 in thêm một dòng WATCHDOG hết giờ lúc 26900 ms với mặt nạ thiếu <code>0x05</code>, và bạn giải thích được vì sao SENSE và UI cùng thiếu (cả vòng lặp bị chặn, không tác vụ nào báo sống); (d) Serial Monitor Wokwi hiện dòng <code>nhan nut luc … ms</code> sau khi bấm nút.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">prescaler (bộ chia tần)</span><span class="v">Mạch chia xung đồng hồ trước khi vào bộ đếm timer, để timer đếm chậm hơn.</span></div>
  <div class="kv"><span class="k">CTC (xoá khi so khớp)</span><span class="v">Chế độ timer đếm tới TOP rồi về 0 và báo một lần, tạo nhịp đều.</span></div>
  <div class="kv"><span class="k">ISR (hàm phục vụ ngắt)</span><span class="v">Hàm ngắn chạy ngay khi có ngắt, chỉ ghi nhận sự kiện rồi trả quyền cho chương trình.</span></div>
  <div class="kv"><span class="k">ring buffer (bộ đệm vòng)</span><span class="v">Mảng cố định dùng xoay vòng với hai chỉ số head và tail; một người ghi, một người đọc.</span></div>
  <div class="kv"><span class="k">watchdog (chó giữ nhà)</span><span class="v">Bộ đếm độc lập tự reset chip nếu không được "cho ăn" đúng hạn.</span></div>
  <div class="kv"><span class="k">heartbeat (nhịp sống)</span><span class="v">Tín hiệu mỗi tác vụ gửi để chứng tỏ mình còn chạy, thường gom bằng một byte bit.</span></div>
  <div class="kv"><span class="k">safe mode (chế độ an toàn)</span><span class="v">Chế độ chạy tối thiểu khi hệ thống lỗi lặp lại, để giữ thiết bị còn dùng được và an toàn.</span></div>
  <div class="kv"><span class="k">duty cycle (chu kỳ nhiệm vụ)</span><span class="v">Tỉ lệ thời gian ở mức cao trong một chu kỳ PWM, hoặc tỉ lệ thời gian thức của thiết bị.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Điện trở LED = chênh áp / dòng, làm tròn lên rồi chọn giá trị chuẩn; tải trên 20 mA đi qua transistor; luôn cộng dòng theo nhóm chân.</li>
<li>Timer: TOP = f_cpu / (bộ chia × f) − 1, phải chia hết; PWM 0 % và 100 % phải tắt hẳn PWM vì OCR = 0 vẫn còn một nhịp cao.</li>
<li>ISR chỉ ghi nhận sự kiện; hàng đợi vòng một-người-ghi một-người-đọc không cần tắt ngắt; so thời gian bằng hiệu không dấu.</li>
<li>Watchdog chỉ được cho ăn ở vòng chính khi mọi tác vụ báo sống; reset ba lần liên tiếp thì vào chế độ an toàn; nhớ lý do reset.</li>
<li>Ngủ đúng cách: cli → kiểm việc → sei + sleep liền nhau; tuổi thọ pin do chu kỳ thức quyết định, không chỉ dòng ngủ.</li>
<li>Logic thuần C sau lớp phần cứng chạy được cả trên laptop lẫn chip; mô phỏng giúp nhìn thấy, nhưng vẫn phải đo trên phần cứng thật khi có.</li>
</ul>

<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách thêm linh kiện, thêm tệp và đọc Serial Monitor trên mô phỏng.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Tra giới hạn dòng (mục 28), timer, watchdog và các chế độ ngủ mà lab này dùng.</span></span>
</a>
<a class="link-card" href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">avr8js (Wokwi)</span><span class="lc-sub">Mã nguồn mở của bộ mô phỏng lõi AVR dùng trong trình duyệt: biết mô phỏng làm được gì và không làm được gì.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun: LED</span><span class="lc-sub">Đọc thêm về dòng, điện áp rơi và điện trở hạn dòng của LED.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7",
      slug: "emb-7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 7: giới hạn dòng theo nhóm chân, timer tràn, PWM động cơ, đọc xé đôi, mất xung, watchdog, ngân sách pin và điều kiện đua trước khi ngủ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.7 · Quiz</span>
<h2>Check what stuck: from pin limits to a forever-asleep chip, in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 7: pin-group current, a timer that overflows, motor PWM noise, a torn read, a lost pulse, a watchdog fed in the wrong place, the biggest leak in a battery budget and a race before sleep. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can check a pin design on three layers: per pin, per pin group and whole chip (lesson 7.1).</li>
<li>I can compute the TOP value of a timer from the clock, the prescaler (clock divider) and the target frequency, and see when it overflows the register (lesson 7.2).</li>
<li>I know why PWM (pulse-width modulation) frequency decides motor noise and switching loss (lesson 7.2).</li>
<li>I can explain why volatile does not make a multi-byte read atomic, and I can write a critical section (lesson 7.3).</li>
<li>I know where to feed the watchdog so that a dead task is really caught (lesson 7.4).</li>
<li>I can find the biggest term in an average-current budget and I know the safe order cli, test, sei, sleep (lesson 7.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "volatile makes it safe".</strong> volatile only tells the compiler to really read or write memory every time. It does not make a 16-bit or 32-bit access on an 8-bit chip indivisible, and it does not make read-modify-write or check-then-clear sequences safe. Questions 4 and 5 both come from this belief. Safe sharing between an ISR and the loop needs a short critical section, or a design where only one side writes.</p></div>
<div class="callout danger">Mains electricity (220 V) is never a practice target. Do not touch it without a qualified person next to you; use an isolated relay module or only simulate it. Never connect a motor or a relay coil straight to a microcontroller pin, and keep LiPo cells away from shorts. Every question here stays at 5 V or 12 V on paper.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">GPIO electrically</span><span class="lz-d">Pin, group and chip current limits; transistors for loads.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Timers and PWM</span><span class="lz-d">TOP, prescaler, overflow, PWM frequency.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Interrupts</span><span class="lz-d">ISR, volatile, critical sections, torn reads.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Watchdog</span><span class="lz-d">Feed from the loop, heartbeat bitmap, reset reason.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Sleep and battery</span><span class="lz-d">Average current, leaks, race before sleep.</span></div>
</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read the scenario</div><div class="lz-nsub">Write down the numbers and the limits given before looking at the options.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Compute or simulate</div><div class="lz-nsub">Do the arithmetic by hand, or run 01-dap-an.c, and compare with each option.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kill the tempting option</div><div class="lz-nsub">Ask which layer or which assumption the tempting answer ignores.</div></div></div>
</div>
<p>To check the numbers behind the questions, compile and run <code>chay/emb-7-7-quiz/01-dap-an.c</code> (a plain C program: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). A few real lines from its output (the program is a model with the assumptions written in each question, not a measurement on a board):</p>
<div class="out">== Q1: 8 LED keo tu D5..D12 (cap dong), moi LED 20 mA, ATmega328P ==
moi chan = 20 mA (&lt;= 40 mA tuyet doi toi da, &lt;= 20 mA khuyen dung)
tong nhom {B0-B5, D5-D7} = 160 mA so voi gioi han 150 mA -&gt; VUOT
tong ca chip (+15 mA loi) = 175 mA so voi gioi han 200 mA -&gt; dat
== Q2: Timer1 16 bit, CTC, muc tieu 1 Hz, f_CPU = 16 MHz ==
N = 8   : TOP = 1999999 (toi da 16 bit = 65535) -&gt; TRAN
          ghi vao thanh ghi 16 bit -&gt; 33919 -&gt; tan so thuc = 58.96 Hz
…
== Q4: bien 16 bit = 0x00FF, ISR tang len 0x0100, doc bang hai lenh 8 bit ==
  ISR chay TRUOC khi doc       -&gt; doc duoc 0x0100 (256)
  ISR chen GIUA hai lenh doc   -&gt; doc duoc 0x01FF (511)
…
== Q7: node ESP32 day moi 15 phut, Wi-Fi 4 s @ 160 mA, ngu 15 uA, pin huu dung 1700 mAh ==
(gia dinh: den bao nguon luon sang = (3.3 - 2.0) V / 1 kOhm = 1.3 mA; bo qua tu xa pin)
goc                          : I_tb = 2.026 mA -&gt; 35.0 ngay
A ngu 15 -&gt; 5 uA             : I_tb = 2.016 mA -&gt; 35.1 ngay
B Wi-Fi 4 s -&gt; 2 s           : I_tb = 1.671 mA -&gt; 42.4 ngay
C gui moi 60 phut            : I_tb = 1.493 mA -&gt; 47.5 ngay
D bo den bao nguon           : I_tb = 0.726 mA -&gt; 97.6 ngay</div>
<p>The firmware ideas in the questions (<code>cli()</code>, <code>sleep_cpu()</code>, timer registers) run on Wokwi or a real board; the logic is the same as in this program. Review tools: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-6-lab">lab 7.6</a> for the code, and the Wokwi link below for the circuits. Chapter 8 starts with <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1 — ADC in depth</a>.</p>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Try the cli, test, sei, sleep pattern and the timer registers. It runs without signing in.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P product page and datasheet</span><span class="lc-sub">Re-read the I/O current limits, the timer chapters and the sleep modes before the questions.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 documentation</span><span class="lc-sub">Board-level facts: which pins, which timers, and what else on the board draws current.</span></span>
</a>
<p><strong>Interviewers often ask:</strong> is volatile enough to share a variable with an ISR? Where do you put wdt_reset()? Real-world link: a device that hung in the field because the watchdog was fed from an ISR, so the reset never came while the main task was dead.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ giới hạn chân tới con chip ngủ quên, trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 7: dòng theo nhóm chân, timer bị tràn, tiếng rít của PWM động cơ, đọc xé đôi, mất xung, watchdog được cho ăn sai chỗ, khoản rò lớn nhất trong ngân sách pin và điều kiện đua trước khi ngủ. Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi kiểm được một thiết kế chân theo ba tầng: từng chân, từng nhóm chân và cả chip (bài 7.1).</li>
<li>Tôi tính được giá trị TOP của timer từ xung nhịp, prescaler (bộ chia xung) và tần số mong muốn, và thấy được khi nào nó tràn thanh ghi (bài 7.2).</li>
<li>Tôi biết vì sao tần số PWM (điều chế độ rộng xung) quyết định tiếng ồn động cơ và tổn hao đóng cắt (bài 7.2).</li>
<li>Tôi giải thích được vì sao volatile không làm phép đọc nhiều byte thành nguyên tử, và tôi viết được một vùng găng (bài 7.3).</li>
<li>Tôi biết cho watchdog ăn ở đâu để một tác vụ đã chết thật sự bị bắt (bài 7.4).</li>
<li>Tôi tìm được số hạng lớn nhất trong ngân sách dòng trung bình và biết thứ tự an toàn cli, kiểm, sei, ngủ (bài 7.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "có volatile là an toàn".</strong> volatile chỉ bảo trình biên dịch phải đọc hoặc ghi bộ nhớ thật ở mỗi lần. Nó không làm phép truy cập 16 bit hay 32 bit trên chip 8 bit trở nên không thể chia cắt, và không làm các chuỗi đọc-sửa-ghi hay kiểm-rồi-xoá trở nên an toàn. Câu 4 và câu 5 đều đến từ niềm tin này. Chia sẻ an toàn giữa ISR và vòng lặp cần một vùng găng ngắn, hoặc một thiết kế mà chỉ một phía được ghi.</p></div>
<div class="callout danger">Điện lưới 220 V không bao giờ là đối tượng để tập. Không tự đụng khi chưa có người có chuyên môn đứng cạnh; dùng module relay cách ly hoặc chỉ mô phỏng. Không bao giờ nối thẳng động cơ hay cuộn relay vào chân vi điều khiển, và giữ pin LiPo tránh xa chỗ chập. Mọi câu hỏi ở đây chỉ dùng 5 V hoặc 12 V trên giấy.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">GPIO về mặt điện</span><span class="lz-d">Giới hạn dòng chân, nhóm và chip; transistor kéo tải.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Timer và PWM</span><span class="lz-d">TOP, prescaler, tràn, tần số PWM.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Ngắt</span><span class="lz-d">ISR, volatile, vùng găng, đọc xé đôi.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Watchdog</span><span class="lz-d">Cho ăn từ vòng lặp, bitmap nhịp tim, lý do reset.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Ngủ và pin</span><span class="lz-d">Dòng trung bình, dòng rò, điều kiện đua trước khi ngủ.</span></div>
</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc kỹ tình huống</div><div class="lz-nsub">Ghi ra các con số và giới hạn đã cho trước khi nhìn các phương án.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tính hoặc mô phỏng</div><div class="lz-nsub">Tự tính tay, hoặc chạy 01-dap-an.c, rồi so với từng phương án.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Loại phương án hấp dẫn</div><div class="lz-nsub">Hỏi: phương án hấp dẫn bỏ qua tầng nào hoặc giả định nào?</div></div></div>
</div>
<p>Muốn kiểm các con số đằng sau câu hỏi, hãy biên dịch và chạy <code>chay/emb-7-7-quiz/01-dap-an.c</code> (chương trình C thuần: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). Vài dòng thật trong output của nó (chương trình là một mô hình với các giả định ghi trong từng câu, không phải phép đo trên board):</p>
<div class="out">== Q1: 8 LED keo tu D5..D12 (cap dong), moi LED 20 mA, ATmega328P ==
moi chan = 20 mA (&lt;= 40 mA tuyet doi toi da, &lt;= 20 mA khuyen dung)
tong nhom {B0-B5, D5-D7} = 160 mA so voi gioi han 150 mA -&gt; VUOT
tong ca chip (+15 mA loi) = 175 mA so voi gioi han 200 mA -&gt; dat
== Q2: Timer1 16 bit, CTC, muc tieu 1 Hz, f_CPU = 16 MHz ==
N = 8   : TOP = 1999999 (toi da 16 bit = 65535) -&gt; TRAN
          ghi vao thanh ghi 16 bit -&gt; 33919 -&gt; tan so thuc = 58.96 Hz
…
== Q4: bien 16 bit = 0x00FF, ISR tang len 0x0100, doc bang hai lenh 8 bit ==
  ISR chay TRUOC khi doc       -&gt; doc duoc 0x0100 (256)
  ISR chen GIUA hai lenh doc   -&gt; doc duoc 0x01FF (511)
…
== Q7: node ESP32 day moi 15 phut, Wi-Fi 4 s @ 160 mA, ngu 15 uA, pin huu dung 1700 mAh ==
(gia dinh: den bao nguon luon sang = (3.3 - 2.0) V / 1 kOhm = 1.3 mA; bo qua tu xa pin)
goc                          : I_tb = 2.026 mA -&gt; 35.0 ngay
A ngu 15 -&gt; 5 uA             : I_tb = 2.016 mA -&gt; 35.1 ngay
B Wi-Fi 4 s -&gt; 2 s           : I_tb = 1.671 mA -&gt; 42.4 ngay
C gui moi 60 phut            : I_tb = 1.493 mA -&gt; 47.5 ngay
D bo den bao nguon           : I_tb = 0.726 mA -&gt; 97.6 ngay</div>
<p>Các ý firmware trong câu hỏi (<code>cli()</code>, <code>sleep_cpu()</code>, thanh ghi timer) chạy trên Wokwi hoặc board thật; logic giống chương trình này. Công cụ ôn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-6-lab">lab 7.6</a> cho phần mã, và liên kết Wokwi bên dưới cho mạch. Chương 8 mở đầu bằng <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1 — ADC chuyên sâu</a>.</p>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Thử mẫu cli, kiểm, sei, ngủ và các thanh ghi timer. Chạy không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — trang sản phẩm và datasheet ATmega328P</span><span class="lc-sub">Đọc lại giới hạn dòng I/O, các chương timer và chế độ ngủ trước khi làm câu hỏi.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Arduino UNO Rev3</span><span class="lc-sub">Thông tin mức board: chân nào, timer nào, và thứ gì khác trên board cũng hút dòng.</span></span>
</a>
<p><strong>Phỏng vấn thường hỏi:</strong> volatile có đủ để chia sẻ biến với ISR không? Đặt wdt_reset() ở đâu? Nối với lỗi thực tế: thiết bị treo ngoài hiện trường vì watchdog bị nuôi trong ISR, nên reset không bao giờ tới dù tác vụ chính đã chết.</p>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "Lesson 7.1. An ATmega328P board drives 8 LEDs directly from pins D5 to D12 (source mode), each through a resistor set for 20 mA. All 8 are lit at once. The datasheet limits are: 40 mA absolute maximum per pin, 150 mA total source current for the pin group {B0-B5, D5-D7}, 200 mA for the whole chip. What is the real problem?|||Bài 7.1. Một board ATmega328P nuôi trực tiếp 8 đèn LED từ chân D5 đến D12 (chế độ cấp dòng), mỗi đèn qua điện trở chỉnh cho 20 mA. Cả 8 đèn sáng cùng lúc. Giới hạn trong datasheet: 40 mA tuyệt đối tối đa mỗi chân, tổng 150 mA cấp dòng cho nhóm chân {B0-B5, D5-D7}, 200 mA cho cả chip. Vấn đề thật sự là gì?",
            "options": [
              "Each pin carries 20 mA, which is below 40 mA, so nothing is exceeded|||Mỗi chân chịu 20 mA, thấp hơn 40 mA, nên không có gì bị vượt",
              "The chip total of 160 mA plus the core current is above the 200 mA limit|||Tổng cả chip 160 mA cộng dòng lõi vượt giới hạn 200 mA",
              "The pin group {B0-B5, D5-D7} sources 160 mA, above its 150 mA limit, even though every single pin is fine|||Nhóm chân {B0-B5, D5-D7} cấp tổng 160 mA, vượt giới hạn 150 mA của nhóm, dù từng chân riêng lẻ đều ổn",
              "LEDs must never be driven in source mode, only in sink mode|||LED không bao giờ được nuôi ở chế độ cấp dòng, chỉ được ở chế độ hút dòng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 7.1). The eight pins are all in the group {B0-B5, D5-D7} (D5-D7 and D8-D12 = PB0-PB4): 8 x 20 = 160 mA, above 150 mA (run 01-dap-an: the group line says VUOT = exceeded). Per pin (A) is fine, which is exactly why it is tempting: the limits are layered, and a design must pass every layer. B is wrong: 160 + 15 mA of core current = 175 mA, still below 200 mA. D is wrong: source and sink are both legal; sink current is checked per group too (on the ATmega328P the sink limit for this group is also 150 mA). Fix: spread the LEDs over two groups and lower the current, or use a driver chip or transistors.|||VI: C đúng (bài 7.1). Cả tám chân cùng nằm trong nhóm {B0-B5, D5-D7} (D5-D7 và D8-D12 = PB0-PB4): 8 x 20 = 160 mA, vượt 150 mA (chạy 01-dap-an: dòng nhóm ghi VUOT = vượt). Mỗi chân riêng (A) thì ổn, và đó chính là chỗ gây nhầm: các giới hạn xếp theo tầng, thiết kế phải qua MỌI tầng. B sai: 160 + 15 mA dòng lõi = 175 mA, vẫn dưới 200 mA. D sai: cấp dòng và hút dòng đều hợp lệ; hút dòng cũng bị giới hạn theo nhóm (trên ATmega328P giới hạn hút của nhóm này cũng là 150 mA). Cách sửa: chia LED ra hai nhóm và giảm dòng, hoặc dùng chip đệm hay transistor."
          },
          {
            "question": "Lesson 7.2. You want Timer1 (16 bit, 16 MHz clock, prescaler 8) to fire an interrupt exactly once per second in CTC mode. A friend writes OCR1A = 16000000 / (8 * 1) - 1 and stores it in the 16-bit register. What happens?|||Bài 7.2. Bạn muốn Timer1 (16 bit, xung nhịp 16 MHz, prescaler 8) phát ngắt đúng mỗi giây ở chế độ CTC. Một bạn viết OCR1A = 16000000 / (8 * 1) - 1 rồi nạp vào thanh ghi 16 bit. Chuyện gì xảy ra?",
            "options": [
              "The value 1999999 does not fit in 16 bits; only 33919 is stored, so the interrupt fires about 58.96 times per second; use prescaler 256 and OCR1A = 62499|||Giá trị 1999999 không vừa 16 bit; chỉ 33919 được lưu, nên ngắt xảy ra khoảng 58,96 lần mỗi giây; hãy dùng prescaler 256 và OCR1A = 62499",
              "It works: the 16-bit register silently stretches to 21 bits when needed|||Chạy đúng: thanh ghi 16 bit tự mở rộng lên 21 bit khi cần",
              "The timer counts to 65535 and then stops, so the interrupt fires once and never again|||Timer đếm tới 65535 rồi dừng, nên ngắt chỉ xảy ra một lần rồi thôi",
              "The interrupt fires every 2 s because the prescaler of 8 halves the frequency|||Ngắt xảy ra mỗi 2 giây vì prescaler 8 làm tần số giảm một nửa"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 7.2). TOP = 16 000 000 / 8 - 1 = 1 999 999, but a 16-bit register holds at most 65535. The cut value is 1999999 mod 65536 = 33919, giving 16 MHz / (8 x 33920) = 58.96 Hz (run 01-dap-an). With prescaler 256: TOP = 62499 and exactly 1.000 Hz. B is the tempting wrong idea: registers have a fixed width, and the compiler may only warn, or not even that. C and D invent behaviour that does not exist.|||VI: A đúng (bài 7.2). TOP = 16 000 000 / 8 - 1 = 1 999 999, nhưng thanh ghi 16 bit chứa tối đa 65535. Giá trị bị cắt là 1999999 mod 65536 = 33919, cho 16 MHz / (8 x 33920) = 58,96 Hz (chạy 01-dap-an). Với prescaler 256: TOP = 62499 và đúng 1,000 Hz. B là ý sai hấp dẫn: thanh ghi có độ rộng cố định, trình biên dịch có thể chỉ cảnh báo, thậm chí không cảnh báo. C và D bịa ra những hành vi không có thật."
          },
          {
            "question": "Lesson 7.2. A 12 V DC motor is switched by a MOSFET from pin D5 with analogWrite (Timer0, about 976 Hz). The motor makes an annoying whine (assume the usual flyback diode across the motor, a gate resistor and a gate pull-down to GND are already in the circuit). Which change fixes the noise with the least side effects?|||Bài 7.2. Một động cơ DC 12 V được đóng ngắt bằng MOSFET từ chân D5 qua analogWrite (Timer0, khoảng 976 Hz). Động cơ kêu rít khó chịu (giả định mạch đã có diode flyback song song động cơ, điện trở gate và điện trở kéo gate xuống GND). Thay đổi nào hết ồn mà ít tác dụng phụ nhất?",
            "options": [
              "Lower the PWM frequency to 50 Hz so the motor has time to settle|||Hạ tần số PWM xuống 50 Hz để động cơ có thời gian ổn định",
              "Raise the PWM frequency to several hundred kHz so no sound is possible|||Nâng tần số PWM lên vài trăm kHz để không thể có âm thanh",
              "Change the duty cycle to 100 % and slow the motor with a resistor|||Đổi độ rộng xung lên 100 % và làm chậm động cơ bằng một điện trở",
              "Move the MOSFET gate from D5 to D9 or D10 (OC1A/OC1B, the only Timer1 PWM pins on the UNO) and run Timer1 in mode 14 at about 25 kHz (ICR1 = 639 with prescaler 1): above the hearing range but still low in switching loss|||Chuyển gate MOSFET từ D5 sang D9 hoặc D10 (OC1A/OC1B, hai chân PWM của Timer1 trên UNO) và chạy Timer1 chế độ 14 ở khoảng 25 kHz (ICR1 = 639 với prescaler 1): trên dải nghe được mà tổn hao đóng cắt vẫn thấp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 7.2). 976 Hz is inside the hearing range (about 20 Hz to 20 kHz), and the coil and the iron vibrate at the PWM frequency. Timer1 mode 14, prescaler 1, ICR1 = 639 gives 16 MHz / 640 = 25 kHz (run 01-dap-an). A makes it worse: 50 Hz is audible and the current becomes jerky. B is tempting but each switching edge costs energy, so loss and heat grow with frequency (see the motor-frequency demo of lesson 7.2). C is not PWM control any more and wastes power in the resistor. Wiring note: D5 is OC0B (Timer0), and Timer1 outputs only on D9/D10, so the gate wire must really move. The circuit assumes a flyback diode across the motor, a gate resistor and a gate pull-down to GND; without the diode, the voltage spike when the motor current is cut can destroy the MOSFET.|||VI: D đúng (bài 7.2). 976 Hz nằm trong dải nghe được (khoảng 20 Hz đến 20 kHz), cuộn dây và lõi sắt rung theo đúng tần số PWM. Timer1 chế độ 14, prescaler 1, ICR1 = 639 cho 16 MHz / 640 = 25 kHz (chạy 01-dap-an). A tệ hơn: 50 Hz vẫn nghe được và dòng bị giật. B hấp dẫn nhưng mỗi cạnh đóng cắt tốn năng lượng, nên tổn hao và nhiệt tăng theo tần số (xem demo tần số động cơ của bài 7.2). C không còn là điều khiển PWM nữa và đốt điện trên điện trở. Lưu ý nối dây: D5 là OC0B (Timer0), Timer1 chỉ xuất ra D9/D10, nên dây gate phải được nối lại thật. Mạch giả định đã có diode flyback song song động cơ, điện trở gate và điện trở kéo gate xuống GND; thiếu diode thì xung điện áp cảm ứng khi ngắt dòng có thể phá MOSFET."
          },
          {
            "question": "Lesson 7.3. On an 8-bit AVR, the main loop reads a 16-bit counter that an ISR increments, declared volatile uint16_t. Sometimes the main loop sees a value like 511 when the counter goes from 255 to 256. What is the cause and the correct fix?|||Bài 7.3. Trên AVR 8 bit, vòng lặp chính đọc một bộ đếm 16 bit mà ISR tăng dần, khai báo volatile uint16_t. Thỉnh thoảng vòng lặp chính thấy giá trị 511 khi bộ đếm đi từ 255 lên 256. Nguyên nhân và cách sửa đúng là gì?",
            "options": [
              "volatile is missing on the ISR side; add a second volatile in the ISR|||Phía ISR thiếu volatile; thêm một volatile nữa trong ISR",
              "A torn read: the 16-bit read is two 8-bit loads and the ISR slipped between them; copy the counter inside a critical section (save SREG, cli, copy, restore SREG)|||Đọc xé đôi (torn read): đọc 16 bit là hai lệnh đọc 8 bit và ISR chen vào giữa; hãy sao chép bộ đếm trong vùng găng (lưu SREG, cli, sao chép, khôi phục SREG)",
              "The compiler reordered the reads; add delay(1) before the read|||Trình biên dịch đảo thứ tự lệnh đọc; thêm delay(1) trước khi đọc",
              "The counter must be changed to float so the CPU reads it in one step|||Phải đổi bộ đếm sang float để CPU đọc trong một bước"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 7.3). With the low byte 0xFF read first, then the ISR makes the counter 0x0100, the high byte read afterwards is 0x01, giving 0x01FF = 511 (run 01-dap-an; the valid values are only 255 or 256). volatile only forces a real memory access each time; it does NOT make a two-instruction read atomic, which is why A is wrong. C: a delay does not remove the window, it only makes the bug rarer. D: a float is 4 bytes, which takes even more loads.|||VI: B đúng (bài 7.3). Đọc byte thấp 0xFF trước, rồi ISR làm bộ đếm thành 0x0100, byte cao đọc sau là 0x01, ra 0x01FF = 511 (chạy 01-dap-an; giá trị hợp lệ chỉ là 255 hoặc 256). volatile chỉ ép truy cập bộ nhớ thật ở mỗi lần đọc; nó KHÔNG làm cho phép đọc hai lệnh trở nên nguyên tử, nên A sai. C: delay không xoá cửa sổ lỗi, chỉ làm lỗi hiếm đi. D: float dài 4 byte, cần còn nhiều lệnh đọc hơn."
          },
          {
            "question": "Lesson 7.3. An ISR sets the flag (volatile bool pulse) to true for each sensor pulse. The loop does: if (pulse) { process(); pulse = false; } and process() takes a few milliseconds. Pulses are sometimes lost. Which redesign guarantees that no pulse is lost?|||Bài 7.3. Một ISR đặt cờ (volatile bool pulse) bằng true cho mỗi xung cảm biến. Vòng lặp làm: if (pulse) { process(); pulse = false; } và process() mất vài mili giây. Thỉnh thoảng bị mất xung. Thiết kế lại thế nào để chắc chắn không mất xung?",
            "options": [
              "Turn off all interrupts during process() so nothing can interfere|||Tắt mọi ngắt trong lúc chạy process() để không gì xen vào được",
              "Clear the flag before process() instead of after it|||Xoá cờ trước khi chạy process() thay vì sau",
              "Let the ISR count pulses in a counter; the loop takes a snapshot and clears the counter inside a short critical section, then processes the snapshot|||Để ISR đếm xung vào một bộ đếm; vòng lặp chụp giá trị và xoá bộ đếm trong một vùng găng ngắn, rồi mới xử lý giá trị đã chụp",
              "Keep a single flag but make it a 16-bit volatile variable|||Giữ một cờ duy nhất nhưng đổi thành biến volatile 16 bit"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 7.3). A bool can hold only one pulse. In the model of run 01-dap-an (pulses at 0, 2, 3 and 9 ms, 3 ms of processing), clear-after counts 2 of 4, clear-before counts 3 of 4 because two pulses merge into one flag, and the counter with snapshot-and-clear counts 4 of 4. A is wrong: while interrupts are off, the hardware remembers at most one pending interrupt per source, so pulses are still lost, and the whole system also freezes for that time. D changes nothing: the flag is already volatile in the faulty version, and volatile cannot fix lost pulses, because a single flag (bool or wider) holds one pulse at a time, volatile or not. volatile only forces real memory reads and writes; it does not count.|||VI: C đúng (bài 7.3). Một biến bool chỉ chứa được MỘT xung. Trong mô hình của chạy 01-dap-an (xung ở 0, 2, 3 và 9 ms, xử lý mất 3 ms), xoá-sau tính được 2/4, xoá-trước tính được 3/4 vì hai xung gộp thành một cờ, còn bộ đếm với chụp-và-xoá tính đủ 4/4. A sai: trong lúc ngắt bị khoá, phần cứng chỉ nhớ tối đa một ngắt đang chờ cho mỗi nguồn, nên vẫn mất xung, và cả hệ thống còn bị đứng trong thời gian đó. D không đổi gì: cờ vốn đã volatile ở bản lỗi, và volatile không sửa được lỗi mất xung, vì một cờ duy nhất (bool hay rộng hơn) chỉ chứa được một xung tại một thời điểm, dù có volatile hay không. volatile chỉ bắt đọc ghi bộ nhớ thật, không biết đếm."
          },
          {
            "question": "Lesson 7.4. A controller has three tasks (SENSOR, CONTROL, COMM). To keep the watchdog happy, the programmer calls wdt_reset() inside a 200 ms Timer ISR. The watchdog timeout is 1 s and the main loop runs every 300 ms, reporting each task alive once per pass. At t = 950 ms the CONTROL task hangs in an endless loop. What happens, and what is the better design?|||Bài 7.4. Một bộ điều khiển có ba tác vụ (SENSOR, CONTROL, COMM). Để watchdog yên, lập trình viên gọi wdt_reset() trong một Timer ISR chạy mỗi 200 ms. Watchdog đặt 1 s, vòng lặp chính chạy mỗi 300 ms và mỗi vòng ghi nhận từng tác vụ còn sống. Đến t = 950 ms tác vụ CONTROL treo trong vòng lặp vô tận. Chuyện gì xảy ra và thiết kế tốt hơn là gì?",
            "options": [
              "The watchdog never resets, because the timer interrupt keeps feeding it; feed it from the main loop only when every task has reported alive (heartbeat bitmap)|||Watchdog không bao giờ reset, vì ngắt timer vẫn cho nó ăn; hãy cho ăn từ vòng lặp chính và chỉ khi mọi tác vụ đã báo còn sống (bitmap nhịp tim)",
              "The watchdog resets the chip after about 200 ms, which is the right behaviour|||Watchdog reset chip sau khoảng 200 ms, đó là hành vi đúng",
              "The watchdog resets only the CONTROL task, not the whole chip|||Watchdog chỉ reset riêng tác vụ CONTROL, không reset cả chip",
              "The Timer ISR stops running, so the watchdog times out after its period|||Timer ISR ngừng chạy, nên watchdog hết giờ sau chu kỳ của nó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 7.4). An interrupt keeps firing while the main program is stuck in a loop, so the ISR feeds the watchdog for ever: in run 01-dap-an the 1000 ms watchdog gets 20 feeds in 4 s and 0 resets, while the controller has been dead since 950 ms. With the bitmap in the main loop (passes at 300, 600, 900 ms; the pass at 1200 ms finds CONTROL silent and does not feed), the last feed is at 900 ms and the watchdog expires at 1900 ms, so the chip restarts. B and D assume the interrupt dies together with the task, which it does not. C is wrong: a hardware watchdog resets the whole chip.|||VI: A đúng (bài 7.4). Ngắt vẫn chạy khi chương trình chính kẹt trong vòng lặp, nên ISR cho watchdog ăn mãi: trong chạy 01-dap-an, watchdog 1000 ms được cho ăn 20 lần trong 4 s và 0 lần reset, trong khi bộ điều khiển đã chết từ 950 ms. Với bitmap ở vòng lặp chính (các vòng ở 300, 600, 900 ms; vòng 1200 ms thấy CONTROL im lặng nên không cho ăn), lần cho ăn cuối ở 900 ms và watchdog hết hạn lúc 1900 ms, nên chip khởi động lại. B và D cho rằng ngắt chết cùng tác vụ, mà thực tế không vậy. C sai: watchdog phần cứng reset cả chip."
          },
          {
            "question": "Lesson 7.5. A battery node (ESP32, 1700 mAh usable) wakes every 15 minutes, runs Wi-Fi for 4 s at 160 mA, and deep-sleeps at 15 microamps. The board also has an always-on power LED (3.3 V supply, 2.0 V LED, 1 kilo-ohm resistor). Which SINGLE change adds the most battery life?|||Bài 7.5. Một nút chạy pin (ESP32, 1700 mAh hữu dụng) thức dậy mỗi 15 phút, chạy Wi-Fi 4 s ở 160 mA, rồi ngủ sâu ở 15 micro-ampe. Board còn một đèn LED báo nguồn luôn sáng (nguồn 3,3 V, LED 2,0 V, điện trở 1 kilo-ohm). Thay đổi DUY NHẤT nào kéo dài pin nhiều nhất?",
            "options": [
              "Reduce the chip deep-sleep current from 15 to 5 microamps|||Giảm dòng ngủ sâu của chip từ 15 xuống 5 micro-ampe",
              "Cut the Wi-Fi time from 4 s to 2 s|||Cắt thời gian Wi-Fi từ 4 s xuống 2 s",
              "Send every 60 minutes instead of every 15 minutes|||Gửi mỗi 60 phút thay vì mỗi 15 phút",
              "Remove the always-on power LED (it draws about 1.3 mA all the time)|||Bỏ đèn LED báo nguồn luôn sáng (nó hút khoảng 1,3 mA liên tục)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 7.5). The LED draws (3.3 - 2.0) / 1000 = 1.3 mA forever, more than the average of everything else (0.726 mA). Run 01-dap-an (an example with the stated assumptions, self-discharge ignored): base 2.026 mA = 35.0 days; A 35.1 days; B 42.4 days; C 47.5 days; D 97.6 days. A is tempting because deep sleep sounds like the main factor, but 15 microamps is tiny next to a leak of 1300 microamps. Caveat: 15 microamps is the deep-sleep current of the bare ESP32 chip; a dev board is usually much higher (hundreds of microamps to a few mA) because of the USB-UART chip and the LDO, so measure with an ammeter before trusting this number. Always find the biggest term of the average current first.|||VI: D đúng (bài 7.5). Đèn LED hút (3,3 - 2,0) / 1000 = 1,3 mA liên tục, lớn hơn dòng trung bình của mọi thứ còn lại (0,726 mA). Chạy 01-dap-an (ví dụ với giả định đã nêu, bỏ qua tự xả): gốc 2,026 mA = 35,0 ngày; A 35,1 ngày; B 42,4 ngày; C 47,5 ngày; D 97,6 ngày. A hấp dẫn vì ngủ sâu nghe như yếu tố chính, nhưng 15 micro-ampe quá nhỏ so với một rò 1300 micro-ampe. Lưu ý: 15 µA là dòng ngủ sâu của riêng chip ESP32; board dev thường cao hơn nhiều (vài trăm µA đến vài mA) vì chip USB-UART và LDO, nên hãy đo bằng ampe kế trước khi tin con số này. Luôn tìm số hạng lớn nhất trong dòng trung bình trước."
          },
          {
            "question": "Lesson 7.5. AVR code: if (!g_btn_pressed) { sleep_cpu(); } with the sleep mode and sleep_enable() already set, and the button ISR sets g_btn_pressed = true. Now and then the device ignores a press until a second press comes. Why, and what is the correct pattern?|||Bài 7.5. Mã AVR: if (!g_btn_pressed) { sleep_cpu(); } với chế độ ngủ và sleep_enable() đã đặt sẵn, còn ISR của nút đặt g_btn_pressed = true. Thỉnh thoảng thiết bị bỏ qua một lần bấm cho tới khi có lần bấm thứ hai. Vì sao và mẫu đúng là gì?",
            "options": [
              "The button bounces; add a 50 ms delay before sleep_cpu()|||Nút bị dội; thêm delay 50 ms trước sleep_cpu()",
              "Race condition: the press can arrive between the if and sleep_cpu(); do cli(), test the flag, then sei() immediately followed by sleep_cpu(), because the instruction after sei runs before any interrupt|||Điều kiện đua: lần bấm có thể đến giữa lệnh if và sleep_cpu(); hãy cli(), kiểm cờ, rồi sei() ngay trước sleep_cpu(), vì lệnh ngay sau sei chạy xong trước khi ngắt nào được xử lý",
              "The flag must be a local variable so the ISR cannot change it|||Cờ phải là biến cục bộ để ISR không thay đổi được nó",
              "Power-down mode cannot be woken by a button; use Idle mode instead|||Chế độ Power-down không thể được đánh thức bằng nút; hãy dùng chế độ Idle"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 7.5). If the press arrives after the test and before the sleep, the ISR runs and sets the flag, then the CPU goes to sleep anyway and nobody wakes it until the next event (run 01-dap-an: NGU QUEN appears only for the unprotected code at position 1). With cli() first, a press in the window is held pending and the sei()+sleep pair wakes the CPU at once (all three positions are fine). A treats a symptom of another problem. C would break the way the ISR passes information. D is false: a low-level or pin-change interrupt can wake Power-down.|||VI: B đúng (bài 7.5). Nếu lần bấm đến sau phép kiểm và trước lệnh ngủ, ISR chạy và đặt cờ, rồi CPU vẫn đi ngủ và không ai đánh thức cho tới sự kiện sau (chạy 01-dap-an: chỉ mã không bảo vệ ở vị trí 1 mới NGU QUEN). Có cli() trước thì lần bấm trong cửa sổ được giữ chờ và cặp sei()+sleep đánh thức CPU ngay (cả ba vị trí đều ổn). A chữa triệu chứng của một vấn đề khác. C phá cách ISR chuyển thông tin. D sai: ngắt mức thấp hoặc đổi trạng thái chân đánh thức được Power-down."
          }
        ]
      },
    },
  ],
};
