/**
 * nhung-iot-chuyen-sau — Chapter 4 — Reading and building circuits / Chương 4 — Đọc và lắp mạch
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T12:05. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — Reading and building circuits|||Chương 4 — Đọc và lắp mạch",
  description: "Sơ đồ nguyên lý, breadboard, mô phỏng, mức logic và PCB.",
  lessons: [
    {
      title: "4.1 — Schematics: symbols and how to read them|||4.1 — Sơ đồ nguyên lý: ký hiệu và cách đọc",
      slug: "emb-4-1-so-do-nguyen-ly",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc ký hiệu linh kiện, lưới, nhãn lưới, nguồn và mass, giá trị kiểu 4k7/100n, rồi tự đọc lõi một board Arduino; kèm demo C chạy thật (netlist, ERC, BOM) và mạch thử trên Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Schematics</span>
<h2>A schematic is the subway map of a circuit: it does not show where parts sit, only which pin connects to which pin — once you can read it, you can check, calculate and fix a circuit before plugging in a single wire</h2>
<p class="lead">The first three chapters gave you voltage, components and semiconductors. Chapter 4 begins by giving you <em>the common language</em> of every electronics engineer: the <strong>schematic</strong>. This lesson teaches you to read component symbols, understand nets, net labels, power and ground, read values such as <code>4k7</code> and <code>100n</code>, and then read the core of an Arduino board yourself. You will run a few small C programs — a mini "schematic checker" — to see that a schematic is really just <em>a list of which pin sits on which net</em>.</p>

<h3>0. Why we need it: the subway map of a circuit</h3>
<p><strong>Everyday picture.</strong> Look at the subway map of a big city. It does <em>not</em> draw the real distances or curves; it only tells you which station connects to which, and where to change lines. A schematic works the same way: on the real board a resistor may sit ten centimetres away from the LED, but on the schematic they stand next to each other if they are connected. The only thing a schematic promises is <strong>connections</strong>, not positions.</p>
<p>You have already met it without naming it:</p>
<ul>
<li><strong>The IOT102 lab at school:</strong> the picture in Tinkercad is a <em>breadboard view</em> (a photo of wires). A teammate sends a tangled breadboard photo asking "why does it not work" — very hard to read. The schematic of the same circuit usually fits in a small frame and shows the mistake at once.</li>
<li><strong>Group project:</strong> the report asks for a "schematic" and a "block diagram". They are different: a block diagram says <em>who talks to whom</em> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-so-do-luu-do">Already covered in IOT102 lesson 11.2</a>); a schematic says <em>which pin connects to which pin</em>.</li>
<li><strong>Datasheets (lesson 2.5):</strong> the "sample application circuit" section is a schematic. If you cannot read it, you cannot use a new sensor.</li>
<li><strong>Drawing tools:</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Already covered in IOT102 lesson 2.3</a>, you used Fritzing, which outputs both a breadboard picture and a schematic. This lesson helps you read the second one systematically instead of just "looking until it feels right".</li>
</ul>
<div class="callout warn"><p><strong>Safety.</strong> The whole lesson runs on your computer and in simulators, so nothing here is dangerous. But remember the rule for later: a schematic containing <em>220 V mains</em> symbols (a wall socket, a mains fuse, a mains transformer) describes a circuit that can kill — reading it to understand is fine, touching or building it without a qualified person guiding you is not. To switch large loads, use an isolated relay module, and at first only simulate.</p></div>

<h3>1. Three drawings of the same circuit</h3>
<p>A circuit usually has three "drawings", each answering a different question. Mixing them up is the source of many beginner mistakes.</p>
<table>
<thead><tr><th>Drawing</th><th>Answers the question</th><th>Taught in</th></tr></thead>
<tbody>
<tr><td><strong>Schematic</strong></td><td>Which pin connects to which pin? What values? (position does not matter)</td><td>This lesson</td></tr>
<tr><td><strong>Breadboard view</strong> (assembly drawing)</td><td>Which hole of the breadboard does each wire go into?</td><td>Lesson 4.2</td></tr>
<tr><td><strong>PCB layout</strong> (printed circuit board)</td><td>Where do the copper tracks run on the real board?</td><td>Lesson 4.5</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Idea + calculation</span><span class="lz-d">Choose parts, compute resistors (chapters 1–2).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Schematic</span><span class="lz-d">Draw who connects to whom. This is the "source of truth" of the circuit.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Simulate</span><span class="lz-d">Try it on Falstad / Wokwi first (lesson 4.3).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Breadboard or PCB</span><span class="lz-d">Turn the schematic into a real circuit; every wire must appear in the schematic.</span></div>
</div>
<p>Golden rule: <strong>a correct schematic is what gives the real circuit a chance to be correct</strong>. If the breadboard wires differ from the schematic, the fault is on the breadboard; if the schematic is wrong, no amount of tidy wiring will save it.</p>

<h3>2. Component symbols: read the prefix first, the shape second</h3>
<p>Every component on a schematic carries three pieces of information: its <strong>symbol shape</strong>, its <strong>reference designator</strong> (letters + number, e.g. <code>R1</code>) and its <strong>value or part name</strong> (e.g. <code>220</code> or <code>ATmega328P</code>). Beginners look at the shape first. Experienced people look at the <em>first letter</em> first, because it almost certainly tells the type of part.</p>
<table>
<thead><tr><th>Prefix</th><th>Component</th><th>Symbol (description)</th><th>What to read from it</th></tr></thead>
<tbody>
<tr><td><code>R</code></td><td>Resistor (lesson 2.1)</td><td>A zigzag line (US style) or a rectangle (IEC style)</td><td>The value, e.g. <code>220</code>, <code>4k7</code>. No direction.</td></tr>
<tr><td><code>C</code></td><td>Capacitor (lesson 2.2)</td><td>Two parallel bars; an electrolytic one has a <code>+</code> on one plate</td><td>The value <code>100n</code>, <code>10u</code>. With a <code>+</code> it has <em>polarity</em>; reversing it can destroy it.</td></tr>
<tr><td><code>L</code></td><td>Inductor (lesson 2.3)</td><td>A chain of half-circles (a coil)</td><td>The value <code>10u</code>, <code>100u</code>…</td></tr>
<tr><td><code>D</code></td><td>Diode, LED (lesson 2.4)</td><td>A triangle pointing at a bar; an LED adds two arrows going out (light emitted)</td><td>Current flows from the <strong>anode</strong> (triangle side) to the <strong>cathode</strong> (bar side).</td></tr>
<tr><td><code>Q</code></td><td>Transistor BJT/MOSFET (lessons 3.3, 3.4)</td><td>BJT: three pins B, C, E with an arrow on the emitter. MOSFET: three pins G, D, S.</td><td>Read the <em>part name</em> (e.g. N-channel or P-channel) and the pin labels.</td></tr>
<tr><td><code>U</code></td><td>Integrated circuit (IC), microcontroller, op-amp</td><td>A rectangle with pin numbers and pin names; an op-amp is a triangle with <code>+</code>, <code>−</code></td><td>Part name, pin count. The datasheet is the pin map (lesson 2.5).</td></tr>
<tr><td><code>SW</code> / <code>S</code></td><td>Push button, switch</td><td>Two contacts that can close/open</td><td>Which pin goes to which net when closed.</td></tr>
<tr><td><code>K</code></td><td>Relay (lesson 2.3)</td><td>A coil and a contact drawn apart</td><td>The coil is the control circuit, the contact is the load circuit; the two are <em>isolated</em>.</td></tr>
<tr><td><code>Y</code> / <code>X</code></td><td>Crystal, oscillator</td><td>A small rectangle between two plates</td><td>The frequency, e.g. 16 MHz. Usually with two capacitors to ground (lesson 2.5).</td></tr>
<tr><td><code>J</code> / <code>P</code></td><td>Connector, header, USB port</td><td>A box with numbered pins</td><td>Which pin is power, which is signal.</td></tr>
<tr><td><code>F</code></td><td>Fuse</td><td>A rectangle with a line through it</td><td>The trip current.</td></tr>
<tr><td><code>TP</code></td><td>Test point</td><td>A small dot or ring</td><td>Where to put the multimeter probe (lesson 1.5).</td></tr>
</tbody>
</table>
<p>Three tips about direction, the places beginners read things backwards:</p>
<ul>
<li><strong>Diode and LED:</strong> the triangle is the arrow of <em>conventional current</em> (lesson 1.1: from positive to negative). Current only flows the way the triangle points and stops at the bar. On a real part, the band printed on a diode body usually marks the cathode; an LED usually has the longer leg as anode, but do not trust that blindly — a trimmed LED loses the clue, so look at the LED body or test it.</li>
<li><strong>BJT transistor:</strong> the arrow sits on the emitter pin. A memory trick: NPN = <em>Not Pointing iN</em> (the arrow does not point inward), a PNP arrow points inward. But do not bet on tricks; read the part name and the labels B, C, E.</li>
<li><strong>Electrolytic capacitor:</strong> the plate marked <code>+</code> must go toward the higher voltage. Reversing it is a very reliable way to make it bulge or burst.</li>
</ul>
<div class="callout ok"><p><strong>Do not memorise the whole table.</strong> On any decent schematic every symbol has a prefix + a value or part name beside it. When you forget the shape, the first letter and the part name still save you. Two symbol families (US/IEEE zigzag and IEC rectangle) coexist in the real world; you can read either because they differ only in <em>shape</em>, not in <em>meaning</em>.</p></div>

<h3>3. Wires, junctions and two lines that cross</h3>
<p>A line on a schematic is a <strong>wire</strong> (treated as an ideal wire: no resistance, so every point on it has the <em>same voltage</em> — lesson 1.1). The hardest part for beginners is when two lines meet:</p>
<table>
<thead><tr><th>Drawing</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>One line touches the middle of another (a T shape)</td><td><strong>Connected</strong> (many tools place a dot here automatically).</td></tr>
<tr><td>Two lines cross as a plus sign <strong>with a filled dot</strong> in the middle</td><td><strong>Connected.</strong></td></tr>
<tr><td>Two lines cross as a plus sign <strong>without a dot</strong></td><td><strong>NOT connected</strong> — just two wires passing over each other on paper.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — a tiny or faded junction dot makes you read "connected" as "not connected" (or the reverse).</strong> On a small print or a re-photographed schematic the dot is easily lost. Some older documents use another convention (a half-circle hop where a wire jumps over another). The reliable way: do not trust the dot, trust the <em>net name</em>, or use the "highlight net" function of the drawing tool; and when you draw your own, always use T junctions (a junction of exactly 3 lines) instead of plus signs so nobody has to guess.</p></div>

<h3>4. Nets, net labels, power and ground</h3>
<p>This is where schematics become compact. A <strong>net</strong> is <em>the set of all pins connected together</em> by wire — because the wire is ideal, every pin in a net has the same voltage. A schematic has two ways to put pins in the same net: draw a real wire, or use a <strong>net label</strong>: two places written with the same name <em>are the same net</em> even if no wire is drawn between them.</p>
<p><strong>Everyday picture.</strong> A net label is like a phone number: two places that write the same number call the same phone, no need to string a real phone wire between two sheets of paper. In return a big schematic stays airy, because you do not have to run a long line from one corner to another.</p>
<p>Some special net names are called <strong>power symbols</strong>:</p>
<ul>
<li><strong>Positive supply:</strong> <code>+5V</code>, <code>3V3</code>, <code>VCC</code>, <code>VDD</code> — placed at the <em>top</em>, usually an arrow or a horizontal bar. Every place with the same name is the same supply line, no wire needed.</li>
<li><strong>Ground:</strong> <code>GND</code> — placed at the <em>bottom</em>, usually three shortening bars or a downward triangle. Every GND symbol with the same name is one single net (↪ lesson 1.4: common ground).</li>
<li>Some circuits use several grounds: <code>AGND</code> (analog ground), <code>DGND</code> (digital ground), chassis/earth. They are one net only when the schematic <em>deliberately</em> joins them (often at a single point); with different names and no joining part, they are different nets.</li>
</ul>
<p>A layout convention helps the eye: <strong>power at the top, ground at the bottom, signals flowing left to right</strong>. The voltage at a net is always measured <em>relative to</em> ground (lesson 1.1: voltage is a difference), so when someone says "pin D13 is at 5 V" it means "D13 is 5 V above GND".</p>

<h4>A schematic is just a list of pins and nets</h4>
<p>A schematic tool turns the drawing into a <strong>netlist</strong>: each line is one pin of one component and the name of the net it belongs to. This is <em>all the electrical information</em> in the schematic — the rest is drawing to make it readable. Below is the circuit we will build on Wokwi (section 🔌): an LED on pin D13 through resistor <code>R1</code>, and a push button between pin D2 and GND. We write that netlist as C data and let the machine group it by net:</p>
<pre><code class="language-c">typedef struct { const char *ref, *pin, *net; } Conn;  // part, pin, net name</code></pre>
<pre><code class="language-c">static void report(const char *title, const Conn *c, int n) {
  const char *seen[32]; int ns = 0;                       // net names seen so far
  printf("== %s ==&#92;n", title);
  for (int i = 0; i &lt; n; i++) {
    int dup = 0;
    for (int k = 0; k &lt; ns; k++) if (strcmp(seen[k], c[i].net) == 0) dup = 1;
    if (dup) continue;
    seen[ns++] = c[i].net;
    int cnt = 0;
    printf("net %-6s:", c[i].net);
    for (int j = 0; j &lt; n; j++)
      if (strcmp(c[j].net, c[i].net) == 0) { printf(" %s.%s", c[j].ref, c[j].pin); cnt++; }
    if (cnt &lt; 2) printf("   &lt;-- only %d pin: floating? (typo in the net name?)", cnt);  // a net with a single pin is suspicious
    printf("&#92;n");
  }
}</code></pre>
<p>Run the program (it lives in <code>chay/emb-4-1-so-do-nguyen-ly/01-netlist.c</code>):</p>
<div class="out">== Circuit A (as drawn) ==
net D13   : J1.D13 R1.1
net N_LED : R1.2 D1.A
net GND   : D1.K J1.GND SW1.2
net BTN   : J1.D2 SW1.1
== Circuit B (one typo) ==
net D13   : J1.D13 R1.1
net N_LED : R1.2 D1.A
net GND   : D1.K J1.GND
net BTN   : J1.D2 SW1.1
net Gnd   : SW1.2   &lt;-- only 1 pin: floating? (typo in the net name?)</div>
<p>Read the result as you would read the schematic: net <code>D13</code> contains the D13 pin of header <code>J1</code> and pin 1 of <code>R1</code>; net <code>GND</code> gathers three pins (the LED cathode, the header's GND, and the other end of the button). <strong>Circuit B</strong> differs by exactly one letter: someone typed <code>Gnd</code> instead of <code>GND</code>. The program produces a new net <code>Gnd</code> with a single pin. Real drawing tools treat two different names as two different nets, so in circuit B the button <em>can never connect to ground</em> — pin D2 reads HIGH forever, pressing does nothing, and to the naked eye the schematic looks perfectly normal.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a net label with one wrong character creates a "ghost" net with a single pin.</strong> <code>+5V</code> is not <code>5V</code>, <code>GND</code> is not <code>Gnd</code> (in many tools), <code>SDA</code> is not <code>SDA1</code>. The tell-tale: a net with only <em>one</em> pin. A good tool reports this when you run the ERC (section 6). When reading someone else's schematic, scan every label: a label that appears only once in the whole schematic is suspicious.</p></div>

<h3>5. Values on schematics: <code>4k7</code>, <code>100n</code>, <code>2R2</code>, <code>0R</code></h3>
<p>Schematics are printed small, so the decimal point is easily lost (<code>2.2</code> becomes <code>22</code> after a photocopy). Engineers therefore <strong>write the unit letter in place of the decimal point</strong>: <code>4k7</code> = 4.7 kΩ = 4700 Ω; <code>2R2</code> = 2.2 Ω; <code>100n</code> = 100 nF. The unit letters:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>R</code> (×1)</span><span class="v">Ω. <code>220</code> or <code>220R</code> = 220 Ω; <code>2R2</code> = 2.2 Ω; <code>0R</code> = a 0 Ω resistor.</span></div>
<div class="kv"><span class="k"><code>k</code> (×1000)</span><span class="v">kΩ. <code>4k7</code> = 4700 Ω; <code>10k</code> = 10000 Ω.</span></div>
<div class="kv"><span class="k"><code>M</code> (×1,000,000)</span><span class="v">MΩ. <code>1M</code> = 1 MΩ. Note: capital <code>M</code> is mega, lowercase <code>m</code> is milli.</span></div>
<div class="kv"><span class="k"><code>p</code> / <code>n</code> / <code>u</code></span><span class="v">pico (10⁻¹²), nano (10⁻⁹), micro (10⁻⁶; written <code>u</code> instead of <code>µ</code>). <code>27p</code> = 27 pF; <code>100n</code> = 100 nF; <code>10u</code> = 10 µF.</span></div>
</div>
<p><code>0R</code> looks odd but is common: a 0 Ω "resistor" is really <strong>a piece of wire</strong> the designer placed on purpose so it can be <em>removed or moved</em> during experiments (for example to select a power source). Seeing <code>0R</code> on a schematic means "this spot can be cut".</p>
<p>The next program turns value text into numbers, then groups parts with the same value into a <strong>BOM</strong> (<strong>Bill of Materials</strong> — the shopping list):</p>
<pre><code class="language-c">// the letter inside the number is both the multiplier and the decimal point: 4k7 = 4.7 kOhm
static double mult(char c) {
  switch (c) {
    case 'R': return 1;    case 'k': return 1e3;  case 'M': return 1e6;
    case 'p': return 1e-12; case 'n': return 1e-9; case 'u': return 1e-6;
    default:  return 0;
  }
}
static double parse_value(const char *s) {
  char head[16] = {0}, tail[16] = {0}; int i = 0, h = 0, t = 0;
  while (isdigit((unsigned char)s[i]) || s[i] == '.') head[h++] = s[i++];
  double m = 1;
  if (s[i] &amp;&amp; mult(s[i]) != 0) {                 // letter in the middle
    m = mult(s[i++]);
    while (isdigit((unsigned char)s[i])) tail[t++] = s[i++];
  }
  char buf[40]; snprintf(buf, sizeof buf, "%s%s%s", head, t ? "." : "", tail);
  return atof(buf) * m;
}</code></pre>
<div class="out">== value text -&gt; number ==
R1  10k   -&gt; 10000      = 10 kohm
R2  220   -&gt; 220        = 220 ohm
R3  4k7   -&gt; 4700       = 4.7 kohm
R4  2R2   -&gt; 2.2        = 2.2 ohm
R5  0R    -&gt; 0          = 0 ohm
R6  1M    -&gt; 1e+06      = 1 Mohm
C1  100n  -&gt; 1e-07      = 100 nF
C2  100n  -&gt; 1e-07      = 100 nF
C3  27p   -&gt; 2.7e-11    = 27 pF
C4  27p   -&gt; 2.7e-11    = 27 pF
C5  10u   -&gt; 1e-05      = 10 uF
== BOM: group identical values ==
1 x 10k  : R1
1 x 220  : R2
1 x 4k7  : R3
1 x 2R2  : R4
1 x 0R   : R5
1 x 1M   : R6
2 x 100n : C1 C2
2 x 27p  : C3 C4
1 x 10u  : C5
== why the dot is avoided ==
"2.2k" smudged into "22k": 2200 vs 22000 ohm, ratio 10x</div>
<p>The two <code>100n</code> parts group into "2 × 100n: C1 C2" — exactly how a company orders capacitors. The last line shows why the dot is avoided: if <code>2.2k</code> is smudged into <code>22k</code>, the resistor is off by <strong>10 times</strong>.</p>

<h3>6. Reading a schematic systematically: five steps and one "read aloud"</h3>
<p>When you open an unfamiliar schematic, do not scan from the top-left corner downward. Follow this order (it is also how engineers review each other's schematics):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Find power and ground</div><div class="lz-nsub">Which rails exist: 5 V, 3.3 V, GND? Where does power come in (USB, battery, regulator)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Find the main IC</div><div class="lz-nsub">Usually the biggest rectangle with the part name inside; open its datasheet (lesson 2.5) to know each pin's function.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Split into functional blocks</div><div class="lz-nsub">Power · microcontroller · clock · reset · sensors/LEDs · communication. Each block is usually only a few parts.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Follow each signal net</div><div class="lz-nsub">From one IC pin follow the net name through the parts to the destination. Read aloud: "D13 → R1 → LED → GND".</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Calculate the critical points</div><div class="lz-nsub">LED current, button current, logic level, bypass capacitors… using Ohm's law (chapter 1).</div></div></div>
</div>
<p><strong>Reading circuit A aloud.</strong> When pin D13 is HIGH (voltage near 5 V), current flows from D13 through <code>R1</code>, through LED <code>D1</code> from anode to cathode, then down to <code>GND</code>. When D13 is LOW there is no voltage difference, so no current, and the LED is off. Button <code>SW1</code> connects D2 to GND: when pressed, D2 is pulled down to 0 V. The careful reader asks: <em>where is the pull-up resistor of D2?</em> The schematic does not draw it because the sketch turns on <code>INPUT_PULLUP</code> — the pull-up resistor sits <strong>inside the chip</strong> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 lesson 4.1</a>). This is something a schematic <em>cannot</em> say: some things live in firmware and in the chip, not on paper. Lesson 4.4 covers pull-up/pull-down in depth.</p>
<p>Now <em>calculate</em> with numbers. The next program uses example assumptions (5.0 V supply; a red LED dropping 2.0 V — real values depend on the LED, see its datasheet) to compute the LED current if <code>R1</code> is read correctly as 220 Ω, if it is misread as 22 Ω or 2k2, and classifies logic levels with the ATmega328P thresholds:</p>
<pre><code class="language-c">// EXAMPLE assumptions: 5.0 V supply, a red LED dropping Vf = 2.0 V
static const double VCC = 5.0, VF = 2.0;
static double led_ma(double r_ohm) { return (VCC - VF) / r_ohm * 1000.0; }
static double r_mw(double r_ohm) { double i = (VCC - VF) / r_ohm; return i * i * r_ohm * 1000.0; }</code></pre>
<pre><code class="language-c">// ATmega328P thresholds (datasheet, DC Characteristics): VIL max = 0.3*VCC; VIH min = 0.6*VCC
static const char *level(double v) {
  if (v &lt;= 0.3 * VCC) return "LOW";
  if (v &gt;= 0.6 * VCC) return "HIGH";
  return "UNDEFINED";
}</code></pre>
<p><strong>Note on the button example.</strong> The calculation uses an <em>external</em> 10 kΩ pull-up only because it makes the numbers easy to see. Circuit A in this lesson uses <code>INPUT_PULLUP</code>, the resistor <em>inside</em> the chip (roughly 20–50 kΩ on a real ATmega328P), so there is no 10k part on that board.</p>
<div class="out">== LED branch D13 -&gt; R1 -&gt; D1 -&gt; GND (VCC 5.0 V, Vf 2.0 V assumed) ==
R1 = 220   ohm as drawn (220)   -&gt; I =  13.64 mA, R1 heats   40.9 mW
R1 = 22    ohm misread as 22    -&gt; I = 136.36 mA, R1 heats  409.1 mW
R1 = 2200  ohm misread as 2k2   -&gt; I =   1.36 mA, R1 heats    4.1 mW
== button net BTN with a 10k pull-up to +5V ==
released: no current in the resistor, BTN = 5.0 V -&gt; HIGH
pressed : I = 0.50 mA through 10k, BTN = 0.0 V -&gt; LOW
== which voltages can a net have? ==
0.0 V -&gt; LOW
1.0 V -&gt; LOW
1.5 V -&gt; LOW
2.2 V -&gt; UNDEFINED
3.0 V -&gt; HIGH
5.0 V -&gt; HIGH</div>
<p>If <code>220</code> is misread as <code>22</code> (a zero dropped in a photocopy), the current jumps to about <strong>136 mA</strong> in this example: far above the normal LED current and above the 40 mA per-pin absolute maximum of the ATmega328P (datasheet, section "Absolute Maximum Ratings": DC current per I/O pin 40 mA — lesson 2.5). For scale: an ordinary LED runs at about 5–20 mA, and Arduino recommends staying at or below 20 mA per pin, so the 13.64 mA of the correct 220 Ω is in the safe zone while 136 mA is not. The LED may burn and the microcontroller pin may be damaged. Misread as <code>2k2</code> and the LED is just dim. The last table shows the "UNDEFINED" zone: around 2.2 V the pin is not sure whether it reads 0 or 1 — which is why a floating pin reads random values (lesson 3.5; lesson 4.4 fixes it).</p>
<div class="callout ok"><p><strong>Check it with ERC.</strong> Schematic tools have an <strong>ERC</strong> (<strong>Electrical Rule Check</strong>). It does not know whether your circuit "does what you meant", but it catches errors such as: a net with a single pin, a power pin not connected to a supply, two supplies tied to the same net. Section 7 writes a miniature ERC.</p></div>

<h3>7. Reading a real Arduino board</h3>
<p>Now put everything together: read the core of the Arduino UNO. First look at the layout of the real board before reading the schematic:</p>
<p>On the illustration (if present) you see: a boxy USB connector and a round power jack at one end (where energy comes in); the large square chip is the microcontroller, and a smaller chip near the USB connector does the job of "USB interpreter"; a small metal part (a crystal or resonator) provides the clock; two rows of black sockets on the edges are the headers that bring pins out. <em>Each of those regions matches a functional block on the schematic</em>; this paragraph still makes sense without the picture.</p>

<h4>7.1. Chip pins, pin names and net labels</h4>
<p>On the UNO schematic you will see net labels like <code>D13</code>, <code>D2</code>, <code>A0</code> running from the headers to the chip. These are Arduino names; the real chip has its own names (<code>PB5</code>…) and physical pin numbers. The next program is the translation table, valid for the 28-pin ATmega328P (same content as lesson 2.5, section 5):</p>
<pre><code class="language-c">typedef struct { const char *arduino; int chip_pin; char port; int bit; } PinMap;  // ATmega328P, 28-pin DIP, as on the UNO
static const PinMap MAP[] = {
  {"D0",2,'D',0}, {"D1",3,'D',1}, {"D2",4,'D',2}, {"D3",5,'D',3}, {"D4",6,'D',4}, {"D5",11,'D',5}, {"D6",12,'D',6}, {"D7",13,'D',7},
  {"D8",14,'B',0}, {"D9",15,'B',1}, {"D10",16,'B',2}, {"D11",17,'B',3}, {"D12",18,'B',4}, {"D13",19,'B',5},
  {"A0",23,'C',0}, {"A1",24,'C',1}, {"A2",25,'C',2}, {"A3",26,'C',3}, {"A4",27,'C',4}, {"A5",28,'C',5},
};</code></pre>
<p>And here is the "inside the chip" part: the net label <code>D13</code> on the schematic means <strong>pin 19 = PB5 = bit 5 of port B</strong>. Two port-B registers decide what that pin does: <code>DDRB</code> (direction: bit 1 = output) and <code>PORTB</code> (level: bit 1 = HIGH). In the program below, <code>1u &lt;&lt; 5</code> means "the number 1 shifted left 5 places" = binary <code>00100000</code> (a bit mask); <code>|=</code> sets that bit without touching the others; <code>^=</code> flips that bit. The "fake registers" below are two ordinary <code>uint8_t</code> variables, but the lines of code are identical to real AVR code (real registers are in lesson 5.2, bit masks in lesson 5.3):</p>
<pre><code class="language-c">// "fake registers": plain variables, bit code identical to real AVR code
static uint8_t DDRB, PORTB;
#define LED_BIT 5                       // PB5 = pin 19 = D13
static void led_init(void)   { DDRB  |=  (uint8_t)(1u &lt;&lt; LED_BIT); }   // make it an output
static void led_toggle(void) { PORTB ^=  (uint8_t)(1u &lt;&lt; LED_BIT); }   // flip the level</code></pre>
<div class="out">== net label on the schematic -&gt; chip pin -&gt; port bit ==
D13 = chip pin 19 = PB5 -&gt; bit mask 0x20 in DDRB/PORTB/PINB
D2  = chip pin  4 = PD2 -&gt; bit mask 0x04 in DDRD/PORTD/PIND
A0  = chip pin 23 = PC0 -&gt; bit mask 0x01 in DDRC/PORTC/PINC
D8  = chip pin 14 = PB0 -&gt; bit mask 0x01 in DDRB/PORTB/PINB
== blink D13 with fake registers ==
DDRB  = 00100000 (bit 5 = 1: output)
PORTB = 00100000  -&gt; pin 19 is HIGH (LED on)
PORTB = 00000000  -&gt; pin 19 is LOW (LED off)
PORTB = 00100000  -&gt; pin 19 is HIGH (LED on)
PORTB = 00000000  -&gt; pin 19 is LOW (LED off)</div>
<p>In the datasheet, <code>PORTB</code> is at I/O address <code>0x05</code> (data-memory address <code>0x25</code>); the schematic gives you the <em>pin name</em>, the datasheet gives you the <em>address</em>, and the C code joins the two.</p>

<h4>7.2. The minimal ATmega328P core — read it and check it with ERC</h4>
<p>To make the chip run you need only a few blocks. The real UNO schematic is more complex but <em>contains</em> these blocks:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Power (block 1)</span><span class="lz-v">+5V and GND to the VCC (7), AVCC (20) and GND (8, 22) pins. Each supply pin has a 100 nF capacitor to ground placed next to the chip (lesson 2.2). AVCC must be connected even if the ADC is unused (datasheet).</span></div>
<div class="lz-layer"><span class="lz-k">Reset (block 2)</span><span class="lz-v">The RESET pin (1) has a pull-up resistor to +5V (for example 10 kΩ) and a push button to GND: pressing it pulls RESET to 0 V = the chip restarts.</span></div>
<div class="lz-layer"><span class="lz-k">Clock (block 3)</span><span class="lz-v">A crystal between XTAL1 (9) and XTAL2 (10), each pin with a small capacitor to ground (load capacitors, lesson 2.5).</span></div>
<div class="lz-layer"><span class="lz-k">Peripheral (block 4)</span><span class="lz-v">An I/O pin out to the world, for example D13 → R2 → LED D1 → GND.</span></div>
</div>
<p>The data version of this schematic lives in the lesson's ERC program. Every pin has a <strong>type</strong> (power input, power output, I/O, passive) so the machine knows a power pin needs a supply:</p>
<pre><code class="language-c">typedef enum { PASSIVE, IO, PWR_IN, PWR_OUT } PinType;   // pin type
typedef struct { const char *ref, *pin; PinType type; const char *net; } Conn;</code></pre>
<pre><code class="language-c">static int pins_on(const Conn *c, int n, const char *net) {
  int k = 0; for (int i = 0; i &lt; n; i++) if (!strcmp(c[i].net, net)) k++; return k;
}
static int has_type(const Conn *c, int n, const char *net, PinType t) {
  int k = 0; for (int i = 0; i &lt; n; i++) if (!strcmp(c[i].net, net) &amp;&amp; c[i].type == t) k++; return k;
}
static int caps_to_gnd(const Conn *c, int n, const char *net) {   // capacitors with one end on this net, the other on GND
  int k = 0;
  for (int i = 0; i &lt; n; i++) {
    if (c[i].ref[0] != 'C' || strcmp(c[i].net, net)) continue;
    for (int j = 0; j &lt; n; j++)
      if (j != i &amp;&amp; !strcmp(c[j].ref, c[i].ref) &amp;&amp; !strcmp(c[j].net, "GND")) k++;
  }
  return k;
}</code></pre>
<p>Run the ERC on a good board and a faulty one (faulty: <code>5V</code> typed instead of <code>+5V</code> on <code>R1</code>, capacitor <code>C2</code> removed, and a second 5 V source added to the same net):</p>
<div class="out">== ERC: good board ==
result: 0 error(s), 0 warning(s)
== ERC: faulty board ==
ERROR   net '+5V' has 2 sources fighting each other
WARNING net '+5V': 2 power pin(s) but only 1 capacitor(s) to GND
ERROR   net '5V' has only 1 pin
result: 2 error(s), 1 warning(s)</div>
<p>Two errors and one warning caught, exactly the kind of mistakes people really make. Items (1) and (2) are <strong>ERROR</strong>s; item (3), the missing bypass capacitor, is only a <strong>WARNING</strong> (it breaks a team convention, not a hard rule). (1) the <em>ghost net</em> <code>5V</code> has only one pin (section 4); (2) two supplies "fighting" on <code>+5V</code> — in real life two power sources wired in parallel without isolating diodes, which can get hot and fail; (3) only one bypass capacitor for two supply pins. The rule "one capacitor per supply pin" here is a <em>team convention for this lesson</em>, not a law of the chip.</p>

<h4>7.3. Open the real UNO R3 schematic: what to look for</h4>
<p>Arduino publishes the UNO Rev3 schematic for everyone to download (open the board's documentation page below and look for the schematic resource). Do not read top to bottom; use the five steps of section 6 and look for the blocks below. You <em>will</em> find them, just with more parts:</p>
<table>
<thead><tr><th>Find the block</th><th>Clue on the schematic</th><th>Self-check question</th></tr></thead>
<tbody>
<tr><td>Power inputs</td><td>The USB connector (<code>J</code>/<code>P</code>) and the power jack; nets <code>VIN</code>, <code>+5V</code>, <code>3V3</code></td><td>How many supplies come in? Where do they meet?</td></tr>
<tr><td>Regulator</td><td>An IC <code>U</code> with three or more pins, with capacitors on both sides (lesson 1.4)</td><td>What is the input voltage, what is the output?</td></tr>
<tr><td>Protection</td><td>A diode <code>D</code> in series with the power path, a resettable fuse <code>F</code> (if present)</td><td>If the polarity is reversed or there is a short, which part takes it?</td></tr>
<tr><td>Microcontroller</td><td>A rectangle named ATmega328P</td><td>Which nets are pins 7, 8, 20, 22 on? Are the bypass capacitors there?</td></tr>
<tr><td>Clock</td><td>A part <code>Y</code> (or an equivalent) + capacitors on XTAL1/XTAL2</td><td>How many MHz? (The UNO runs at 16 MHz — datasheet and board documentation)</td></tr>
<tr><td>Reset</td><td>A button, a resistor and a small capacitor tied to the RESET pin</td><td>Which net does the button pull to GND?</td></tr>
<tr><td>USB ↔ serial bridge</td><td>A helper IC that handles USB (on the UNO R3 it is a separate ATmega chip); connected to pins 0 (RX) and 1 (TX)</td><td>Why can you upload a program over USB without wiring anything else?</td></tr>
<tr><td>On-board LED</td><td>An LED <code>D</code> with a resistor, tied to a net named <code>D13</code> or similar</td><td>Is it the same LED that <code>digitalWrite(13, …)</code> lights?</td></tr>
<tr><td>Headers</td><td>The <code>J</code> rows with numbered pins, each labelled <code>D0…D13</code>, <code>A0…A5</code></td><td>Use the table of program 05 to translate each label to a chip pin.</td></tr>
</tbody>
</table>
<p>How to work: print it or open two windows, colour each block, and for <em>every net</em> ask "who is at the other end?". Do not trust the table above blindly — for example the exact parts can differ between board revisions (R3, other makers, clones). <strong>The schematic in your hands is the source of truth for the board in your hands.</strong></p>

<h3>8. A true story: two CC pins sharing one resistor</h3>
<p>In 2019 the Raspberry Pi 4 board launched with a USB-C power port. Users soon reported that some USB-C chargers/cables with an "identification chip" (e-marker cables) <em>could not power</em> the board. The cause was traced to the schematic itself: according to the USB Type-C specification, each of the port's <code>CC1</code> and <code>CC2</code> pins needs <strong>its own 5.1 kΩ resistor</strong> to ground to say "I am a device that wants power"; the early board used <em>one</em> shared resistor for both pins, so cables with an identification chip misunderstood it. Raspberry Pi publicly acknowledged it and later board revisions fixed it.</p>
<p><strong>Lesson and prevention.</strong> This is an error <em>visible on the schematic</em>, not a software bug — no amount of firmware can rescue it. The prevention is a <strong>schematic review against the specification</strong>: for each interface (USB-C, I²C, power), open the standard and check every pin and every resistor, then let another person read it again (section "How it is done at a company"). You do not need to be a USB-C expert to take the lesson: <em>a sample application circuit from a document must be copied pin by pin, exactly</em>.</p>
<div class="note-ct">Same spirit as cuongthai.com: one wrong character in an nginx config line can take the whole site down. The difference is that fixing a config line takes seconds; fixing a printed circuit board that has already been manufactured means redoing the whole batch.</div>

<h3>🔌 Try it in a simulator</h3>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO</a> (a new project runs at once, no sign-in needed). You will <em>build exactly the schematic of circuit A</em>:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>Resistor R1 (220 Ω)</td><td>one end</td><td>⇒ UNO pin <code>13</code></td></tr>
<tr><td>Resistor R1</td><td>other end</td><td>⇒ LED anode (A)</td></tr>
<tr><td>LED (red)</td><td>cathode (K)</td><td>⇒ UNO <code>GND</code></td></tr>
<tr><td>Push button SW1</td><td>one pin of pair 1</td><td>⇒ UNO pin <code>2</code></td></tr>
<tr><td>Push button SW1</td><td>one pin of pair 2</td><td>⇒ UNO <code>GND</code></td></tr>
</tbody>
</table>
<p>Paste this sketch into <code>sketch.ino</code> and press Start. Every line corresponds to a net label on the schematic:</p>
<pre><code class="language-cpp">const uint8_t PIN_LED = 13;   // net label D13 on the schematic
const uint8_t PIN_BTN = 2;    // net label BTN: D2 &lt;-&gt; SW1 &lt;-&gt; GND

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);   // the pull-up resistor is INSIDE the chip, the schematic does not draw it
  Serial.begin(9600);
}

void loop() {
  bool pressed = (digitalRead(PIN_BTN) == LOW);   // pressed = D2 shorted to GND
  digitalWrite(PIN_LED, pressed ? HIGH : LOW);
  Serial.println(pressed ? "BTN=LOW  LED=on" : "BTN=HIGH LED=off");
  delay(200);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic <code>pressed → LED</code> is the same idea as section 6 above.)</p>
<div class="callout ok"><p><strong>You will see:</strong> in the Serial Monitor a line <code>BTN=HIGH LED=off</code> every 200 ms, with the LED off. Click and hold the push button in the simulation: the line changes to <code>BTN=LOW  LED=on</code> and the LED lights; the on-board LED (also tied to D13) lights with it. Try the "circuit B" fault: remove the wire from the button to GND (leaving that pin floating) — however much you press, D2 reads HIGH, exactly as the ERC warned about net <code>Gnd</code>.</p></div>
<p>Two more places to try: (1) <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> — draw a 5 V source, a 220 Ω resistor and an LED in series; the displayed current should be about 13–14 mA (the exact number depends on the LED's forward voltage in Falstad, so it may differ slightly from the 2.0 V assumption in program 04). (2) If you use <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> as in the IOT102 lab and your interface has a schematic view, switch it on and compare with the breadboard picture: the same circuit, two ways of looking.</p>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a C compiler (<code>cc</code> or <code>gcc</code>); Mac/Linux usually have one, on Windows use MSYS2/MinGW or WSL. From the project root:</p>
<pre><code class="language-bash">cd chay/emb-4-1-so-do-nguyen-ly
cc -std=c11 -Wall -O2 -o 01-netlist 01-netlist.c -lm &amp;&amp; ./01-netlist
cc -std=c11 -Wall -O2 -o 02-erc 02-erc.c -lm &amp;&amp; ./02-erc
cc -std=c11 -Wall -O2 -o 03-gia-tri 03-gia-tri.c -lm &amp;&amp; ./03-gia-tri
cc -std=c11 -Wall -O2 -o 04-doc-ra-tinh 04-doc-ra-tinh.c -lm &amp;&amp; ./04-doc-ra-tinh
cc -std=c11 -Wall -O2 -o 05-ten-chan 05-ten-chan.c -lm &amp;&amp; ./05-ten-chan</code></pre>
<p>The results match the dark blocks above (they are real output, copied from the <code>.txt</code> files in the same folder). Tip: changing the data and running again is the fastest way to learn; the 🧪 section below has concrete experiments.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Schematic review is a mandatory step before ordering a PCB.</strong> The designer presents, a few others read it against a checklist: is power complete, does every supply pin have a bypass capacitor, reset/boot pins, pull-up/pull-down resistors, do the logic levels at both ends match (lesson 4.4), pin 1 and part orientation, test points. Fixing an error at this stage costs little more than editing a drawing; fixing it after manufacturing costs the money and time of a whole batch.</li>
<li><strong>Run ERC before sending it for review</strong> (KiCad and other tools all have it) — do not make other people catch "single-pin net" errors.</li>
<li><strong>Give nets meaningful names</strong> (<code>I2C_SDA</code>, <code>MOTOR_PWM</code>) instead of letting the tool pick names; a name you can read aloud explains the circuit.</li>
<li><strong>Multi-sheet, hierarchical schematics:</strong> one sheet per block (power, MCU, sensors), joined with global labels. Note that "a local label connects only within its sheet, a global label connects across sheets" — pick the right kind.</li>
<li><strong>The BOM is generated from the schematic</strong>, and parts that are not fitted are marked <code>DNP</code> (do not populate — not soldered). Values are written like <code>4k7</code>, not <code>4.7k</code>, as in section 5.</li>
<li><strong>Version control:</strong> KiCad schematic files are text so they go into git and their differences can be viewed; lesson 4.5 does this on KiCad. Standard symbols are defined in standards such as IEC 60617 and IEEE 315.</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>"Two lines cross on a schematic with no dot. What does it mean?"</strong> — Not connected. They connect only with a dot at the crossing or at a T; the safest check is by net name.</li>
<li><strong>"Why does the ATmega328P have both VCC and AVCC pins, and must AVCC be connected when the ADC is unused?"</strong> — VCC powers the digital part, AVCC powers the ADC separately. The datasheet requires AVCC to be connected to the supply even when the ADC is not used; if the ADC is used it should go through a low-pass filter to reduce noise. Each supply pin gets a bypass capacitor.</li>
<li><strong>"You receive an unfamiliar schematic. In what order do you read it?"</strong> — Power and ground first, the main IC, split into functional blocks, follow each signal net, then calculate the critical points (LED current, logic levels); run ERC if the tool is available.</li>
</ol>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li><strong>Lesson 2.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">Reading a datasheet</a>): the sample application circuit in a datasheet is a schematic.</li>
<li><strong>Lesson 4.2</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">Breadboard and soldering</a>): turning a schematic into a real circuit; <strong>lesson 4.3</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">Simulating circuits</a>); <strong>lesson 4.4</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Logic levels</a>); <strong>lesson 4.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">PCB with KiCad</a>) will draw real schematics with a professional tool.</li>
<li><strong>Lesson 5.2</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Registers</a>): <code>DDRB</code>/<code>PORTB</code> from section 7.1 are covered in depth there.</li>
<li><strong>IOT102:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">lesson 3.1 (first circuit)</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">lesson 3.2 (components in the KIT)</a> — this lesson is a closer reading of those two.</li>
<li><a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization</a>: why a pin is one bit of an I/O port.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-netlist</code>. Open <code>01-netlist.c</code>, in array <code>B</code> change <code>"Gnd"</code> to <code>"GND"</code> and rebuild: the "only 1 pin" line disappears. Then deliberately change <code>"BTN"</code> on the line <code>{"SW1","1","BTN"}</code> to <code>"BTN1"</code> and see which net is flagged.</li>
<li>In <code>02-erc.c</code> remove a connection from array <code>GOOD</code> to create a new problem (for example delete <code>C1</code>: <code>+5V</code> then has 2 supply pins but only 1 capacitor, so the ERC reports a WARNING), run again and read how the ERC describes it.</li>
<li>In <code>03-gia-tri.c</code> add the values <code>"1k5"</code>, <code>"47k"</code>, <code>"330"</code> (resistors) and <code>"1u"</code> (capacitor) to array <code>bom</code>; predict the results, then run to check. In <code>04-doc-ra-tinh.c</code> add one element to array <code>r</code> (for example 330) and a name to array <code>what</code> to compare currents.</li>
<li>Build circuit A on Wokwi following the 🔌 table, then change <code>nets[]</code> in <code>05-ten-chan.c</code> to <code>{"D13","D2","A5","D9"}</code> to translate two more labels.</li>
<li>Open the official Arduino UNO Rev3 schematic (link card below) and fill in the table of section 7.3: the IC name for each block, and how many power nets you can find.</li>
</ol>
<p><strong>Done when:</strong> you (a) can explain why <code>Gnd</code> and <code>GND</code> give two nets, (b) see the output of <code>03-gia-tri</code> match your prediction for at least three new values, (c) see the line <code>BTN=LOW  LED=on</code> in the Serial Monitor on Wokwi when you press the button, and (d) can list at least five functional blocks of the UNO schematic.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Schematic</span><span class="v">A drawing showing which pin connects to which pin and the component values, regardless of physical position.</span></div>
<div class="kv"><span class="k">Net</span><span class="v">The set of all pins connected together; one voltage (relative to ground).</span></div>
<div class="kv"><span class="k">Net label</span><span class="v">A name given to a net; two places with the same name are the same net even with no wire drawn between them.</span></div>
<div class="kv"><span class="k">Power symbol</span><span class="v">A symbol like +5V or GND placed around the schematic; the same name means the same net.</span></div>
<div class="kv"><span class="k">Reference designator</span><span class="v">Letters + a number identifying each component, like R1, C3, U1.</span></div>
<div class="kv"><span class="k">Netlist</span><span class="v">Data listing which net each pin belongs to; all the electrical information of a schematic.</span></div>
<div class="kv"><span class="k">ERC (Electrical Rule Check)</span><span class="v">The automatic step that catches errors such as a one-pin net or a power pin with no supply.</span></div>
<div class="kv"><span class="k">BOM (Bill of Materials)</span><span class="v">The list of components grouped by value, with quantities and reference designators.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A schematic promises only <strong>connections</strong> (who connects to whom), not positions; the breadboard view and the PCB layout are two other drawings of the same circuit.</li>
<li>Reading symbols: look at the prefix (R, C, D, Q, U…) first, the shape second; watch the direction of diodes/LEDs, the polarity of electrolytic capacitors and the pin labels of transistors.</li>
<li>Two crossing lines connect only with a dot; a net is all pins joined together, and same-name labels are the same net — so one wrong character creates a "ghost" net with a single pin.</li>
<li>Values are written <code>4k7</code>, <code>100n</code>, <code>2R2</code>, <code>0R</code> so the decimal point cannot be lost; misreading one digit can be off by 10 times and burn an LED or a chip pin.</li>
<li>Read in order: power/ground → main IC → functional blocks → each signal net → calculate critical points; ERC catches what a machine can catch.</li>
<li>The net label <code>D13</code> on an Arduino board means pin 19 = PB5 = bit 5 of <code>DDRB</code>/<code>PORTB</code>; the real UNO schematic contains the power, reset, clock, USB and LED blocks you have read at minimum level.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-read-a-schematic" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Read a Schematic</span><span class="lc-sub">A guide to symbols, net labels and power with many pictures; read it for extra practice.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">The official board documentation page; look for the schematic resource to download and practise section 7.3.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">The 28-pin pinout, the VCC/AVCC pin descriptions and the DC Characteristics table used in sections 6 and 7.</span></span>
</a>
<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">KiCad Documentation</span><span class="lc-sub">Docs for the free schematic and PCB tool; preparation for lesson 4.5, including ERC and net labels.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Redraw circuit A (source, resistor, LED) and watch the current in real time.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Sơ đồ nguyên lý</span>
<h2>Sơ đồ nguyên lý là bản đồ tàu điện của mạch: nó không vẽ linh kiện nằm ở đâu, mà chỉ cho biết chân nào nối với chân nào — đọc được nó nghĩa là bạn kiểm tra, tính và sửa được mạch trước khi cắm một sợi dây</h2>
<p class="lead">Ba chương đầu cho bạn điện áp, linh kiện và bán dẫn. Chương 4 bắt đầu bằng việc <em>nói chung một ngôn ngữ</em> với mọi kỹ sư điện tử: sơ đồ nguyên lý (<strong>schematic</strong>). Bài này dạy bạn đọc ký hiệu linh kiện, hiểu "lưới" (net), nhãn lưới, nguồn và mass, đọc giá trị kiểu <code>4k7</code>, <code>100n</code>, rồi tự đọc lõi của một board Arduino. Bạn sẽ chạy thật vài chương trình C nhỏ — một "công cụ kiểm tra sơ đồ" mini — để thấy sơ đồ thực chất chỉ là <em>một danh sách chân nối lưới nào</em>.</p>

<h3>0. Vì sao cần: bản đồ tàu điện của mạch</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy nhìn bản đồ tàu điện ngầm của một thành phố lớn. Nó <em>không</em> vẽ đúng khoảng cách hay đường cong ngoài đời; nó chỉ cho bạn biết ga nào nối ga nào, đổi tuyến ở đâu. Sơ đồ nguyên lý cũng vậy: điện trở có thể nằm xa LED cả chục centimet trên mạch thật, nhưng trên sơ đồ chúng đứng cạnh nhau nếu chúng nối với nhau. Điều duy nhất sơ đồ cam kết là <strong>kết nối</strong>, không phải vị trí.</p>
<p>Bạn đã gặp nó mà chưa gọi tên:</p>
<ul>
<li><strong>Lab IOT102 ở trường:</strong> hình trong Tinkercad là <em>hình breadboard</em> (ảnh dây cắm). Bạn bè gửi ảnh breadboard rối như tơ hỏi "sao không chạy" — rất khó đọc. Còn sơ đồ nguyên lý của chính mạch đó thường gọn trong một khung nhỏ và chỉ ra lỗi ngay.</li>
<li><strong>Đồ án nhóm:</strong> báo cáo yêu cầu "sơ đồ nguyên lý" kèm "sơ đồ khối". Hai thứ này khác nhau: sơ đồ khối nói <em>ai nói chuyện với ai</em> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-so-do-luu-do">Đã học ở IOT102 bài 11.2</a>); sơ đồ nguyên lý nói <em>chân nào nối chân nào</em>.</li>
<li><strong>Datasheet (bài 2.5):</strong> mục "mạch ứng dụng mẫu" của hãng chính là một sơ đồ nguyên lý. Không đọc được nó thì không dùng được cảm biến mới.</li>
<li><strong>Công cụ vẽ:</strong> ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Đã học ở IOT102 bài 2.3</a> bạn dùng Fritzing, nó xuất ra cả hình breadboard lẫn sơ đồ nguyên lý. Bài này giúp bạn đọc cái thứ hai một cách có hệ thống thay vì chỉ "nhìn cho giống".</li>
</ul>
<div class="callout warn"><p><strong>An toàn.</strong> Cả bài chạy trên máy tính và mô phỏng nên không có gì nguy hiểm. Nhưng nhớ quy tắc cho sau này: sơ đồ có ký hiệu <em>điện lưới 220 V</em> (ổ cắm, cầu chì, biến áp lưới) là mạch có thể gây chết người — đọc để hiểu thì được, tự đụng hay tự lắp khi chưa có người có chuyên môn hướng dẫn thì không. Muốn điều khiển tải lớn thì dùng module relay có cách ly, và ban đầu chỉ mô phỏng.</p></div>

<h3>1. Ba bản vẽ của cùng một mạch</h3>
<p>Một mạch điện tử thường có ba "bản vẽ", mỗi bản trả lời một câu hỏi khác nhau. Gộp chúng lại là nguồn gốc của rất nhiều nhầm lẫn của người mới.</p>
<table>
<thead><tr><th>Bản vẽ</th><th>Trả lời câu hỏi</th><th>Dạy ở bài</th></tr></thead>
<tbody>
<tr><td><strong>Sơ đồ nguyên lý</strong> (schematic)</td><td>Chân nào nối chân nào? Giá trị bao nhiêu? (không quan tâm vị trí)</td><td>Bài này</td></tr>
<tr><td><strong>Hình breadboard</strong> (bản vẽ lắp)</td><td>Cắm dây vào lỗ nào của bảng cắm?</td><td>Bài 4.2</td></tr>
<tr><td><strong>Layout mạch in</strong> (PCB layout)</td><td>Đường đồng chạy ở đâu trên tấm mạch thật?</td><td>Bài 4.5</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ý tưởng + tính</span><span class="lz-d">Chọn linh kiện, tính điện trở (chương 1–2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sơ đồ nguyên lý</span><span class="lz-d">Vẽ ai nối ai. Đây là "nguồn sự thật" của mạch.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Mô phỏng</span><span class="lz-d">Thử trên Falstad / Wokwi trước (bài 4.3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Breadboard hoặc PCB</span><span class="lz-d">Biến sơ đồ thành mạch thật; mỗi dây phải có trong sơ đồ.</span></div>
</div>
<p>Quy tắc vàng: <strong>sơ đồ nguyên lý đúng thì mạch thật mới có cơ sở để đúng</strong>. Nếu dây trên breadboard khác sơ đồ thì lỗi nằm ở breadboard; nếu sơ đồ sai thì lắp khéo đến đâu cũng sai.</p>

<h3>2. Ký hiệu linh kiện: nhìn tiền tố trước, hình dạng sau</h3>
<p>Mỗi linh kiện trên sơ đồ có ba thông tin: <strong>hình ký hiệu</strong>, <strong>ký hiệu tham chiếu</strong> (<strong>reference designator</strong> — chữ cái + số, ví dụ <code>R1</code>) và <strong>giá trị hoặc tên part</strong> (ví dụ <code>220</code> hay <code>ATmega328P</code>). Người mới hay nhìn hình trước. Người có kinh nghiệm nhìn <em>chữ cái đầu</em> trước, vì nó gần như chắc chắn cho biết loại linh kiện.</p>
<table>
<thead><tr><th>Tiền tố</th><th>Linh kiện</th><th>Hình ký hiệu (mô tả)</th><th>Điều cần đọc ra</th></tr></thead>
<tbody>
<tr><td><code>R</code></td><td>Điện trở (bài 2.1)</td><td>Đường zigzag (kiểu Mỹ) hoặc hình chữ nhật (kiểu IEC)</td><td>Giá trị, ví dụ <code>220</code>, <code>4k7</code>. Không có chiều.</td></tr>
<tr><td><code>C</code></td><td>Tụ điện (bài 2.2)</td><td>Hai vạch song song; tụ hoá có thêm dấu <code>+</code> ở một bản</td><td>Giá trị <code>100n</code>, <code>10u</code>. Tụ có dấu <code>+</code> thì có <em>cực</em>, cắm ngược có thể hỏng.</td></tr>
<tr><td><code>L</code></td><td>Cuộn cảm (bài 2.3)</td><td>Chuỗi nửa vòng tròn (vòng xoắn)</td><td>Giá trị <code>10u</code>, <code>100u</code>…</td></tr>
<tr><td><code>D</code></td><td>Diode, LED (bài 2.4)</td><td>Tam giác chỉ vào một vạch; LED thêm hai mũi tên đi ra (phát sáng)</td><td>Dòng đi từ <strong>anode</strong> (phía tam giác) sang <strong>cathode</strong> (phía vạch).</td></tr>
<tr><td><code>Q</code></td><td>Transistor BJT/MOSFET (bài 3.3, 3.4)</td><td>BJT: ba chân B, C, E với một mũi tên ở emitter. MOSFET: ba chân G, D, S.</td><td>Phải đọc <em>tên part</em> (ví dụ loại kênh N hay P) và nhãn chân.</td></tr>
<tr><td><code>U</code></td><td>Mạch tích hợp (IC), vi điều khiển, op-amp</td><td>Hình chữ nhật có số chân và tên chân; op-amp là hình tam giác có <code>+</code>, <code>−</code></td><td>Tên part, số chân. Datasheet là bản đồ chân (bài 2.5).</td></tr>
<tr><td><code>SW</code> / <code>S</code></td><td>Nút bấm, công tắc</td><td>Hai điểm tiếp xúc có thể đóng/mở</td><td>Chân nào nối vào lưới nào khi đóng.</td></tr>
<tr><td><code>K</code></td><td>Relay (bài 2.3)</td><td>Một cuộn dây và một tiếp điểm tách rời nhau</td><td>Cuộn dây là mạch điều khiển, tiếp điểm là mạch tải; hai mạch này <em>cách ly</em>.</td></tr>
<tr><td><code>Y</code> / <code>X</code></td><td>Thạch anh, bộ dao động</td><td>Hình chữ nhật nhỏ kẹp giữa hai bản</td><td>Tần số, ví dụ 16 MHz. Thường kèm hai tụ xuống mass (bài 2.5).</td></tr>
<tr><td><code>J</code> / <code>P</code></td><td>Đầu nối, header, cổng USB</td><td>Hộp có nhiều chân đánh số</td><td>Chân nào là nguồn, chân nào là tín hiệu.</td></tr>
<tr><td><code>F</code></td><td>Cầu chì</td><td>Hình chữ nhật có đường xuyên qua</td><td>Dòng cắt.</td></tr>
<tr><td><code>TP</code></td><td>Điểm đo (test point)</td><td>Một chấm tròn hoặc vòng nhỏ</td><td>Chỗ đặt que đo đồng hồ (bài 1.5).</td></tr>
</tbody>
</table>
<p>Ba mẹo đọc hướng, những chỗ người mới hay đọc ngược:</p>
<ul>
<li><strong>Diode và LED:</strong> tam giác là mũi tên của <em>chiều dòng điện quy ước</em> (bài 1.1: từ cực dương sang cực âm). Dòng chỉ đi theo chiều tam giác chỉ, và dừng ở vạch. Trên linh kiện thật, vạch in trên thân diode thường ứng với cathode; LED thường có chân dài hơn là anode, nhưng đừng tin tuyệt đối — LED mới cắt chân thì mất dấu hiệu, hãy nhìn thân LED hoặc đo thử.</li>
<li><strong>Transistor BJT:</strong> mũi tên nằm ở chân emitter. Mẹo nhớ: NPN = <em>Not Pointing iN</em> (mũi tên không chỉ vào), PNP có mũi tên chỉ vào. Nhưng đừng đặt cược vào mẹo; hãy đọc tên part và nhãn B, C, E.</li>
<li><strong>Tụ hoá:</strong> bản có dấu <code>+</code> phải nối về phía điện áp cao hơn. Đảo cực là cách rất hay để tụ phồng hoặc nổ.</li>
</ul>
<div class="callout ok"><p><strong>Đừng học thuộc cả bảng.</strong> Mọi ký hiệu trên sơ đồ tử tế đều có tiền tố + giá trị hoặc tên part đi kèm. Khi bạn quên hình, chữ cái đầu và tên part vẫn cứu được bạn. Hai họ ký hiệu (zigzag kiểu Mỹ/IEEE và chữ nhật kiểu IEC) cùng tồn tại ngoài đời; gặp họ nào cũng đọc được vì chúng chỉ khác <em>hình</em>, không khác <em>ý nghĩa</em>.</p></div>

<h3>3. Dây, điểm nối và hai đường cắt nhau</h3>
<p>Đường kẻ trên sơ đồ là <strong>dây</strong> (coi như dây lý tưởng: không điện trở, nên mọi điểm trên một dây có <em>cùng điện áp</em> — bài 1.1). Chỗ khó nhất với người mới là khi hai đường gặp nhau:</p>
<table>
<thead><tr><th>Hình vẽ</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td>Một đường chạm vào giữa một đường khác (chữ T)</td><td><strong>Nối</strong> (nhiều công cụ tự đặt chấm ở chỗ này).</td></tr>
<tr><td>Hai đường cắt nhau thành chữ thập <strong>có chấm đen</strong> ở giữa</td><td><strong>Nối.</strong></td></tr>
<tr><td>Hai đường cắt nhau thành chữ thập <strong>không có chấm</strong></td><td><strong>KHÔNG nối</strong> — chỉ là hai dây bắt chéo nhau trên giấy.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chấm nối nhỏ xíu hoặc mờ, đọc nhầm "nối" thành "không nối" (hoặc ngược lại).</strong> Trên sơ đồ in nhỏ hay ảnh chụp lại, chấm rất dễ mất. Một số tài liệu cũ dùng quy ước khác (vẽ chỗ bắc cầu bằng một nửa vòng). Cách chắc chắn: đừng tin chấm, hãy tin <em>tên lưới</em> hoặc dùng chức năng "highlight net" của công cụ vẽ; và khi tự vẽ, luôn dùng chữ T (một chỗ nối chỉ gồm 3 đường) thay vì chữ thập để không ai phải đoán.</p></div>

<h3>4. Lưới, nhãn lưới, nguồn và mass</h3>
<p>Ở đây là chỗ sơ đồ trở nên gọn. Một <strong>lưới</strong> (<strong>net</strong>) là <em>tập hợp mọi chân nối với nhau</em> bằng dây — vì dây lý tưởng, mọi chân trong một lưới có cùng điện áp. Trong sơ đồ có hai cách để các chân vào cùng một lưới: vẽ dây nối thật, hoặc dùng <strong>nhãn lưới</strong> (<strong>net label</strong>): hai chỗ cùng viết một cái tên thì <em>là cùng một lưới</em> dù không có dây nào vẽ giữa chúng.</p>
<p><strong>Liên tưởng đời thường.</strong> Nhãn lưới giống số điện thoại: hai chỗ ghi cùng một số thì cùng gọi vào một máy, không cần kéo một sợi dây điện thoại thật giữa hai tờ giấy. Đổi lại, sơ đồ lớn trở nên thoáng, vì bạn không phải kéo một đường dây dài từ góc này sang góc kia.</p>
<p>Một số tên lưới đặc biệt gọi là <strong>ký hiệu nguồn</strong> (<strong>power symbol</strong>):</p>
<ul>
<li><strong>Nguồn dương:</strong> <code>+5V</code>, <code>3V3</code>, <code>VCC</code>, <code>VDD</code> — đứng ở <em>trên</em>, thường là một mũi tên hoặc thanh ngang. Mọi chỗ ghi cùng tên là cùng một đường nguồn, không cần dây.</li>
<li><strong>Mass (đất, ground):</strong> <code>GND</code> — đứng ở <em>dưới</em>, thường là ba vạch ngắn dần hoặc hình tam giác ngược. Mọi ký hiệu GND cùng tên là một lưới duy nhất (↪ bài 1.4: mass chung).</li>
<li>Có mạch dùng nhiều loại mass: <code>AGND</code> (mass tương tự), <code>DGND</code> (mass số), vỏ máy (chassis/earth). Chúng chỉ là một lưới khi sơ đồ <em>cố ý</em> nối chúng lại (thường ở một điểm); nếu tên khác nhau và không có chỗ nối thì chúng là các lưới khác nhau.</li>
</ul>
<p>Quy ước bố cục giúp mắt đọc nhanh: <strong>nguồn ở trên, mass ở dưới, tín hiệu chạy từ trái sang phải</strong>. Điện áp tại một lưới luôn được đo <em>so với</em> mass (bài 1.1: điện áp là chênh lệch), nên khi ai đó nói "chân D13 đang 5 V" nghĩa là "D13 cao hơn GND 5 V".</p>

<h4>Sơ đồ chỉ là danh sách chân và lưới</h4>
<p>Công cụ vẽ sơ đồ chuyển hình vẽ thành một <strong>netlist</strong> (<strong>danh sách lưới</strong>): mỗi dòng là một chân của một linh kiện và tên lưới nó thuộc về. Đây là <em>toàn bộ thông tin điện</em> của sơ đồ — phần còn lại là vẽ cho dễ đọc. Dưới đây là mạch chúng ta sẽ làm trên Wokwi (mục 🔌): đèn LED nối chân D13 qua điện trở <code>R1</code>, và một nút bấm nối chân D2 xuống GND. Tự tay viết netlist đó thành dữ liệu C và để máy gom theo lưới:</p>
<pre><code class="language-c">typedef struct { const char *ref, *pin, *net; } Conn;  // linh kiện, chân, tên lưới</code></pre>
<pre><code class="language-c">static void report(const char *title, const Conn *c, int n) {
  const char *seen[32]; int ns = 0;                       // các tên lưới đã gặp
  printf("== %s ==&#92;n", title);
  for (int i = 0; i &lt; n; i++) {
    int dup = 0;
    for (int k = 0; k &lt; ns; k++) if (strcmp(seen[k], c[i].net) == 0) dup = 1;
    if (dup) continue;
    seen[ns++] = c[i].net;
    int cnt = 0;
    printf("net %-6s:", c[i].net);
    for (int j = 0; j &lt; n; j++)
      if (strcmp(c[j].net, c[i].net) == 0) { printf(" %s.%s", c[j].ref, c[j].pin); cnt++; }
    if (cnt &lt; 2) printf("   &lt;-- only %d pin: floating? (typo in the net name?)", cnt);  // lưới chỉ có 1 chân là đáng ngờ
    printf("&#92;n");
  }
}</code></pre>
<p>Chạy chương trình (nó nằm ở <code>chay/emb-4-1-so-do-nguyen-ly/01-netlist.c</code>):</p>
<div class="out">== Circuit A (as drawn) ==
net D13   : J1.D13 R1.1
net N_LED : R1.2 D1.A
net GND   : D1.K J1.GND SW1.2
net BTN   : J1.D2 SW1.1
== Circuit B (one typo) ==
net D13   : J1.D13 R1.1
net N_LED : R1.2 D1.A
net GND   : D1.K J1.GND
net BTN   : J1.D2 SW1.1
net Gnd   : SW1.2   &lt;-- only 1 pin: floating? (typo in the net name?)</div>
<p>Đọc kết quả như đọc sơ đồ: lưới <code>D13</code> gồm chân D13 của header <code>J1</code> và chân 1 của <code>R1</code>; lưới <code>GND</code> gom ba chân (cathode LED, GND của header, và đầu kia nút bấm). <strong>Mạch B</strong> chỉ khác đúng một chữ: ai đó gõ <code>Gnd</code> thay vì <code>GND</code>. Chương trình cho ra một lưới mới <code>Gnd</code> chỉ có một chân. Công cụ vẽ thật coi hai tên khác nhau là hai lưới khác nhau, nên ở mạch B nút bấm <em>không bao giờ nối được xuống mass</em> — chân D2 sẽ đọc HIGH mãi, bạn bấm gì cũng vô ích, và mắt thường nhìn sơ đồ không thấy gì khác lạ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhãn lưới gõ sai một ký tự tạo ra một lưới "ma" chỉ có một chân.</strong> <code>+5V</code> khác <code>5V</code>, <code>GND</code> khác <code>Gnd</code> (với nhiều công cụ), <code>SDA</code> khác <code>SDA1</code>. Dấu hiệu nhận biết: một lưới chỉ có <em>một</em> chân. Công cụ tốt báo lỗi này khi chạy ERC (mục 6). Khi đọc sơ đồ của người khác, hãy dò mọi nhãn: nhãn nào chỉ xuất hiện một lần trong toàn bộ sơ đồ thì đáng nghi.</p></div>

<h3>5. Giá trị trên sơ đồ: <code>4k7</code>, <code>100n</code>, <code>2R2</code>, <code>0R</code></h3>
<p>Sơ đồ in nhỏ nên dấu thập phân rất dễ bị mất (<code>2.2</code> thành <code>22</code> khi photo). Vì vậy kỹ sư viết <strong>chữ cái đơn vị thay luôn chỗ dấu phẩy</strong>: <code>4k7</code> = 4,7 kΩ = 4700 Ω; <code>2R2</code> = 2,2 Ω; <code>100n</code> = 100 nF. Bảng chữ cái đơn vị:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>R</code> (×1)</span><span class="v">Ω. <code>220</code> hoặc <code>220R</code> = 220 Ω; <code>2R2</code> = 2,2 Ω; <code>0R</code> = điện trở 0 Ω.</span></div>
<div class="kv"><span class="k"><code>k</code> (×1000)</span><span class="v">kΩ. <code>4k7</code> = 4700 Ω; <code>10k</code> = 10000 Ω.</span></div>
<div class="kv"><span class="k"><code>M</code> (×1.000.000)</span><span class="v">MΩ. <code>1M</code> = 1 MΩ. Chú ý: <code>M</code> viết hoa là mega, <code>m</code> thường là mili.</span></div>
<div class="kv"><span class="k"><code>p</code> / <code>n</code> / <code>u</code></span><span class="v">pico (10⁻¹²), nano (10⁻⁹), micro (10⁻⁶; viết <code>u</code> thay <code>µ</code>). <code>27p</code> = 27 pF; <code>100n</code> = 100 nF; <code>10u</code> = 10 µF.</span></div>
</div>
<p><code>0R</code> lạ nhưng hay gặp: một "điện trở" 0 Ω thực chất là <strong>một sợi dây</strong> mà nhà thiết kế cố ý đặt vào để có thể <em>hàn bỏ đi hoặc đổi chỗ</em> khi thử nghiệm (ví dụ chọn nguồn cấp). Nhìn thấy <code>0R</code> trên sơ đồ nghĩa là "chỗ này có thể cắt".</p>
<p>Chương trình tiếp theo biến văn bản giá trị thành số, rồi gom các linh kiện cùng giá trị thành <strong>BOM</strong> (<strong>Bill of Materials</strong> — bảng kê vật tư để đi mua hàng):</p>
<pre><code class="language-c">// Chữ cái trong số vừa là đơn vị nhân vừa thay dấu phẩy: 4k7 = 4,7 kΩ
static double mult(char c) {
  switch (c) {
    case 'R': return 1;    case 'k': return 1e3;  case 'M': return 1e6;
    case 'p': return 1e-12; case 'n': return 1e-9; case 'u': return 1e-6;
    default:  return 0;
  }
}
static double parse_value(const char *s) {
  char head[16] = {0}, tail[16] = {0}; int i = 0, h = 0, t = 0;
  while (isdigit((unsigned char)s[i]) || s[i] == '.') head[h++] = s[i++];
  double m = 1;
  if (s[i] &amp;&amp; mult(s[i]) != 0) {                 // chữ cái giữa số
    m = mult(s[i++]);
    while (isdigit((unsigned char)s[i])) tail[t++] = s[i++];
  }
  char buf[40]; snprintf(buf, sizeof buf, "%s%s%s", head, t ? "." : "", tail);
  return atof(buf) * m;
}</code></pre>
<div class="out">== value text -&gt; number ==
R1  10k   -&gt; 10000      = 10 kohm
R2  220   -&gt; 220        = 220 ohm
R3  4k7   -&gt; 4700       = 4.7 kohm
R4  2R2   -&gt; 2.2        = 2.2 ohm
R5  0R    -&gt; 0          = 0 ohm
R6  1M    -&gt; 1e+06      = 1 Mohm
C1  100n  -&gt; 1e-07      = 100 nF
C2  100n  -&gt; 1e-07      = 100 nF
C3  27p   -&gt; 2.7e-11    = 27 pF
C4  27p   -&gt; 2.7e-11    = 27 pF
C5  10u   -&gt; 1e-05      = 10 uF
== BOM: group identical values ==
1 x 10k  : R1
1 x 220  : R2
1 x 4k7  : R3
1 x 2R2  : R4
1 x 0R   : R5
1 x 1M   : R6
2 x 100n : C1 C2
2 x 27p  : C3 C4
1 x 10u  : C5
== why the dot is avoided ==
"2.2k" smudged into "22k": 2200 vs 22000 ohm, ratio 10x</div>
<p>Hai chữ <code>100n</code> nên gom thành "2 × 100n: C1 C2" — đó chính là cách công ty đặt mua tụ. Dòng cuối cho thấy vì sao không viết dấu chấm: nếu <code>2.2k</code> bị lem thành <code>22k</code> thì điện trở lệch <strong>10 lần</strong>.</p>

<h3>6. Đọc sơ đồ có hệ thống: năm bước và một lần "đọc to"</h3>
<p>Mở một sơ đồ lạ, đừng nhìn từ góc trên bên trái xuống. Làm theo trình tự này (nó cũng là cách các kỹ sư xem xét sơ đồ của nhau):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm nguồn và mass</div><div class="lz-nsub">Có những đường nào: 5 V, 3,3 V, GND? Nguồn từ đâu vào (USB, pin, ổn áp)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm IC chính</div><div class="lz-nsub">Thường là hình chữ nhật to nhất, tên part ghi bên trong; mở datasheet (bài 2.5) để biết chức năng từng chân.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chia thành khối chức năng</div><div class="lz-nsub">Nguồn · vi điều khiển · xung nhịp · reset · cảm biến/LED · giao tiếp. Mỗi khối thường chỉ vài linh kiện.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đi theo từng lưới tín hiệu</div><div class="lz-nsub">Từ một chân IC lần theo tên lưới qua các linh kiện tới đích. Đọc to: "D13 → R1 → LED → GND".</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tính các điểm tới hạn</div><div class="lz-nsub">Dòng qua LED, dòng nút bấm, mức logic, tụ bypass… bằng định luật Ohm (chương 1).</div></div></div>
</div>
<p><strong>Đọc to mạch A.</strong> Khi chân D13 ở mức HIGH (điện áp gần 5 V), dòng đi từ D13 qua <code>R1</code>, qua LED <code>D1</code> từ anode sang cathode, rồi xuống <code>GND</code>. Khi D13 ở LOW thì không có chênh lệch điện áp nên không có dòng, LED tắt. Nút bấm <code>SW1</code> nối D2 với GND: khi nhấn, D2 bị kéo xuống 0 V. Câu hỏi của người đọc kỹ: <em>điện trở kéo lên của D2 đâu?</em> Sơ đồ không vẽ nó vì trong sketch ta bật <code>INPUT_PULLUP</code> — điện trở kéo lên nằm <strong>bên trong chip</strong> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 bài 4.1</a>). Đây là điều sơ đồ <em>không</em> nói được: có những phần nằm trong firmware và trong chip, không có trên giấy. Bài 4.4 sẽ nói kỹ về pull-up/pull-down.</p>
<p>Giờ <em>tính</em> bằng số. Chương trình sau dùng giả định ví dụ (nguồn 5,0 V; LED đỏ rơi 2,0 V — giá trị thật tuỳ LED, xem datasheet) để tính dòng qua LED nếu <code>R1</code> đọc đúng 220 Ω, nếu đọc nhầm thành 22 Ω hoặc 2k2, và phân loại mức logic theo ngưỡng của ATmega328P:</p>
<pre><code class="language-c">// Giả định VÍ DỤ: nguồn 5,0 V, LED đỏ rơi Vf = 2,0 V
static const double VCC = 5.0, VF = 2.0;
static double led_ma(double r_ohm) { return (VCC - VF) / r_ohm * 1000.0; }
static double r_mw(double r_ohm) { double i = (VCC - VF) / r_ohm; return i * i * r_ohm * 1000.0; }</code></pre>
<pre><code class="language-c">// Ngưỡng của ATmega328P (datasheet, bảng DC Characteristics): VIL max = 0,3·VCC; VIH min = 0,6·VCC
static const char *level(double v) {
  if (v &lt;= 0.3 * VCC) return "LOW";
  if (v &gt;= 0.6 * VCC) return "HIGH";
  return "UNDEFINED";
}</code></pre>
<p><strong>Lưu ý về ví dụ nút nhấn.</strong> Phép tính dùng điện trở kéo lên 10 kΩ <em>ngoài</em> cho dễ thấy số. Mạch A của bài dùng <code>INPUT_PULLUP</code>, tức điện trở <em>bên trong</em> chip (ATmega328P thật cỡ 20–50 kΩ), nên trên mạch đó không có điện trở 10k nào.</p>
<div class="out">== LED branch D13 -&gt; R1 -&gt; D1 -&gt; GND (VCC 5.0 V, Vf 2.0 V assumed) ==
R1 = 220   ohm as drawn (220)   -&gt; I =  13.64 mA, R1 heats   40.9 mW
R1 = 22    ohm misread as 22    -&gt; I = 136.36 mA, R1 heats  409.1 mW
R1 = 2200  ohm misread as 2k2   -&gt; I =   1.36 mA, R1 heats    4.1 mW
== button net BTN with a 10k pull-up to +5V ==
released: no current in the resistor, BTN = 5.0 V -&gt; HIGH
pressed : I = 0.50 mA through 10k, BTN = 0.0 V -&gt; LOW
== which voltages can a net have? ==
0.0 V -&gt; LOW
1.0 V -&gt; LOW
1.5 V -&gt; LOW
2.2 V -&gt; UNDEFINED
3.0 V -&gt; HIGH
5.0 V -&gt; HIGH</div>
<p>Nếu đọc nhầm <code>220</code> thành <code>22</code> (rơi một số 0 khi photo), dòng nhảy lên cỡ <strong>136 mA</strong> trong ví dụ này: vượt xa dòng thường dùng cho LED và cả mức tối đa 40 mA mỗi chân của ATmega328P (datasheet, mục "Absolute Maximum Ratings": DC current per I/O pin 40 mA — bài 2.5). Để so sánh: LED thường chạy ở 5–20 mA, Arduino khuyến nghị ≤ 20 mA mỗi chân, nên 13,64 mA của điện trở 220 Ω đúng nằm trong vùng an toàn còn 136 mA thì không. LED có thể cháy, chân vi điều khiển có thể hỏng. Ngược lại đọc nhầm thành <code>2k2</code> thì LED chỉ mờ. Bảng cuối cho thấy mức "UNDEFINED" (vùng không xác định): ở khoảng 2,2 V chân không chắc là 0 hay 1 — đó là lý do chân thả nổi đọc lung tung (bài 3.5; bài 4.4 sẽ giải quyết).</p>
<div class="callout ok"><p><strong>Kiểm tra bằng ERC.</strong> Công cụ vẽ sơ đồ có chức năng <strong>ERC</strong> (<strong>Electrical Rule Check</strong> — kiểm tra luật điện). Nó không biết mạch của bạn "đúng ý" hay không, nhưng bắt được các lỗi kiểu: lưới chỉ có một chân, chân nguồn không nối nguồn, hai nguồn đấu vào cùng một lưới. Phần 7 tự viết một ERC thu nhỏ.</p></div>

<h3>7. Đọc mạch một board Arduino thật</h3>
<p>Bây giờ ráp mọi thứ: đọc phần lõi của Arduino UNO. Hãy nhìn bố cục trên board thật trước khi đọc sơ đồ:</p>
<p>Trên ảnh minh hoạ (nếu có), bạn thấy: một cổng USB hình hộp vuông và một giắc nguồn tròn ở một đầu (đường vào của năng lượng); con chip vuông lớn là vi điều khiển, một con chip nhỏ hơn cạnh cổng USB làm việc "phiên dịch USB"; một linh kiện kim loại nhỏ (thạch anh hoặc bộ cộng hưởng) cho xung nhịp; hai dãy ổ cắm đen ở hai mép là các header đưa chân ra ngoài. <em>Mỗi vùng ấy tương ứng với một khối chức năng trên sơ đồ</em>; đoạn văn này vẫn đủ nghĩa dù không có ảnh.</p>

<h4>7.1. Chân chip, tên chân và nhãn lưới</h4>
<p>Trên sơ đồ UNO bạn sẽ thấy nhãn lưới như <code>D13</code>, <code>D2</code>, <code>A0</code> chạy từ header tới chip. Chúng là tên Arduino; chip thật có tên riêng (<code>PB5</code>…) và số chân vật lý. Chương trình sau là bảng dịch, đúng với ATmega328P dạng 28 chân (cùng nội dung bài 2.5 mục 5):</p>
<pre><code class="language-c">typedef struct { const char *arduino; int chip_pin; char port; int bit; } PinMap;  // ATmega328P dạng PDIP-28 trên UNO
static const PinMap MAP[] = {
  {"D0",2,'D',0}, {"D1",3,'D',1}, {"D2",4,'D',2}, {"D3",5,'D',3}, {"D4",6,'D',4}, {"D5",11,'D',5}, {"D6",12,'D',6}, {"D7",13,'D',7},
  {"D8",14,'B',0}, {"D9",15,'B',1}, {"D10",16,'B',2}, {"D11",17,'B',3}, {"D12",18,'B',4}, {"D13",19,'B',5},
  {"A0",23,'C',0}, {"A1",24,'C',1}, {"A2",25,'C',2}, {"A3",26,'C',3}, {"A4",27,'C',4}, {"A5",28,'C',5},
};</code></pre>
<p>Và đây là phần "bên trong chip": nhãn lưới <code>D13</code> trên sơ đồ nghĩa là <strong>chân 19 = PB5 = bit 5 của cổng B</strong>. Hai thanh ghi của cổng B quyết định chân đó làm gì: <code>DDRB</code> (hướng: bit 1 = ra) và <code>PORTB</code> (mức: bit 1 = HIGH). Trong chương trình dưới đây, <code>1u &lt;&lt; 5</code> nghĩa là "con số 1 dịch sang trái 5 vị trí" = <code>00100000</code> nhị phân (mặt nạ bit); <code>|=</code> bật bit đó mà không đụng các bit khác; <code>^=</code> đảo bit đó. "Thanh ghi giả" bên dưới là hai biến <code>uint8_t</code> thường, nhưng dòng mã giống hệt mã AVR thật (chi tiết thanh ghi thật học ở bài 5.2, mặt nạ bit ở bài 5.3):</p>
<pre><code class="language-c">// "Thanh ghi giả": biến thường, mã bit giống hệt mã AVR thật
static uint8_t DDRB, PORTB;
#define LED_BIT 5                       // PB5 = chân 19 = D13
static void led_init(void)   { DDRB  |=  (uint8_t)(1u &lt;&lt; LED_BIT); }   // chiều ra
static void led_toggle(void) { PORTB ^=  (uint8_t)(1u &lt;&lt; LED_BIT); }   // đảo mức</code></pre>
<div class="out">== net label on the schematic -&gt; chip pin -&gt; port bit ==
D13 = chip pin 19 = PB5 -&gt; bit mask 0x20 in DDRB/PORTB/PINB
D2  = chip pin  4 = PD2 -&gt; bit mask 0x04 in DDRD/PORTD/PIND
A0  = chip pin 23 = PC0 -&gt; bit mask 0x01 in DDRC/PORTC/PINC
D8  = chip pin 14 = PB0 -&gt; bit mask 0x01 in DDRB/PORTB/PINB
== blink D13 with fake registers ==
DDRB  = 00100000 (bit 5 = 1: output)
PORTB = 00100000  -&gt; pin 19 is HIGH (LED on)
PORTB = 00000000  -&gt; pin 19 is LOW (LED off)
PORTB = 00100000  -&gt; pin 19 is HIGH (LED on)
PORTB = 00000000  -&gt; pin 19 is LOW (LED off)</div>
<p>Trong datasheet, <code>PORTB</code> ở địa chỉ I/O <code>0x05</code> (địa chỉ bộ nhớ dữ liệu <code>0x25</code>); sơ đồ cho bạn <em>tên chân</em>, datasheet cho bạn <em>địa chỉ</em>, mã C ghép hai thứ đó.</p>

<h4>7.2. Lõi tối thiểu của ATmega328P — đọc và kiểm bằng ERC</h4>
<p>Muốn chip chạy, bạn cần đúng vài khối. Sơ đồ UNO thật phức tạp hơn nhưng <em>chứa</em> các khối này:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nguồn (khối 1)</span><span class="lz-v">+5V và GND tới các chân VCC (7), AVCC (20) và GND (8, 22). Mỗi chân nguồn có một tụ 100 nF xuống mass đặt sát chip (bài 2.2). AVCC cần nối dù không dùng ADC (datasheet).</span></div>
<div class="lz-layer"><span class="lz-k">Reset (khối 2)</span><span class="lz-v">Chân RESET (1) có điện trở kéo lên +5V (ví dụ 10 kΩ), nút bấm xuống GND: nhấn nút = kéo RESET xuống 0 V = chip khởi động lại.</span></div>
<div class="lz-layer"><span class="lz-k">Xung nhịp (khối 3)</span><span class="lz-v">Thạch anh nối XTAL1 (9) và XTAL2 (10), mỗi chân thêm một tụ nhỏ xuống mass (tụ tải, bài 2.5).</span></div>
<div class="lz-layer"><span class="lz-k">Ngoại vi (khối 4)</span><span class="lz-v">Chân I/O ra thế giới, ví dụ D13 → R2 → LED D1 → GND.</span></div>
</div>
<p>Phiên bản dữ liệu của sơ đồ này nằm trong chương trình ERC của bài. Mỗi chân có <strong>loại</strong> (nguồn vào, nguồn ra, I/O, thụ động) để máy biết chân nguồn cần có nguồn cấp:</p>
<pre><code class="language-c">typedef enum { PASSIVE, IO, PWR_IN, PWR_OUT } PinType;   // loại chân
typedef struct { const char *ref, *pin; PinType type; const char *net; } Conn;</code></pre>
<pre><code class="language-c">static int pins_on(const Conn *c, int n, const char *net) {
  int k = 0; for (int i = 0; i &lt; n; i++) if (!strcmp(c[i].net, net)) k++; return k;
}
static int has_type(const Conn *c, int n, const char *net, PinType t) {
  int k = 0; for (int i = 0; i &lt; n; i++) if (!strcmp(c[i].net, net) &amp;&amp; c[i].type == t) k++; return k;
}
static int caps_to_gnd(const Conn *c, int n, const char *net) {   // tụ có một đầu trên lưới này, đầu kia trên GND
  int k = 0;
  for (int i = 0; i &lt; n; i++) {
    if (c[i].ref[0] != 'C' || strcmp(c[i].net, net)) continue;
    for (int j = 0; j &lt; n; j++)
      if (j != i &amp;&amp; !strcmp(c[j].ref, c[i].ref) &amp;&amp; !strcmp(c[j].net, "GND")) k++;
  }
  return k;
}</code></pre>
<p>Chạy ERC trên bản đúng và bản lỗi (bản lỗi: gõ <code>5V</code> thay <code>+5V</code> ở <code>R1</code>, bỏ tụ <code>C2</code>, và đấu thêm một nguồn 5 V thứ hai vào cùng lưới):</p>
<div class="out">== ERC: good board ==
result: 0 error(s), 0 warning(s)
== ERC: faulty board ==
ERROR   net '+5V' has 2 sources fighting each other
WARNING net '+5V': 2 power pin(s) but only 1 capacitor(s) to GND
ERROR   net '5V' has only 1 pin
result: 2 error(s), 1 warning(s)</div>
<p>Hai lỗi và một cảnh báo bị bắt, đúng kiểu sai sót người ta hay mắc. Mục (1) và (2) là <strong>ERROR</strong> (lỗi); mục (3), thiếu tụ bypass, chỉ là <strong>WARNING</strong> (cảnh báo: vi phạm quy ước nhóm chứ không phải luật cứng). (1) <em>lưới ma</em> <code>5V</code> chỉ có một chân (mục 4); (2) hai nguồn "đánh nhau" trên <code>+5V</code> — ngoài đời đó là hai bộ nguồn đấu song song không có diode cách ly, có thể nóng và hỏng; (3) chỉ một tụ bypass cho hai chân nguồn. Quy tắc "mỗi chân nguồn một tụ" ở đây là <em>quy ước nhóm cho bài này</em>, không phải luật của chip.</p>

<h4>7.3. Mở sơ đồ UNO R3 thật: tìm gì?</h4>
<p>Arduino công bố sơ đồ UNO Rev3 cho mọi người tải (mở trang tài liệu board ở dưới, tìm mục tài liệu/sơ đồ — schematic). Đừng đọc từ trên xuống; dùng năm bước ở mục 6 và tìm các khối sau. Bạn <em>sẽ</em> thấy chúng, chỉ khác ở số linh kiện:</p>
<table>
<thead><tr><th>Tìm khối</th><th>Dấu hiệu trên sơ đồ</th><th>Câu hỏi tự kiểm</th></tr></thead>
<tbody>
<tr><td>Đường vào nguồn</td><td>Cổng USB (<code>J</code>/<code>P</code>) và giắc nguồn; lưới <code>VIN</code>, <code>+5V</code>, <code>3V3</code></td><td>Có bao nhiêu nguồn vào? Chúng gặp nhau ở đâu?</td></tr>
<tr><td>Ổn áp</td><td>Một IC <code>U</code> ba chân hoặc nhiều chân, kèm tụ hai bên (bài 1.4)</td><td>Điện áp vào bao nhiêu, ra bao nhiêu?</td></tr>
<tr><td>Bảo vệ</td><td>Diode <code>D</code> nối tiếp đường nguồn, cầu chì tự phục hồi <code>F</code> (nếu có)</td><td>Cắm nhầm cực hay chập thì cái nào chịu?</td></tr>
<tr><td>Vi điều khiển</td><td>Hình chữ nhật có tên ATmega328P</td><td>Chân 7, 8, 20, 22 nối lưới nào? Có tụ bypass chưa?</td></tr>
<tr><td>Xung nhịp</td><td>Linh kiện <code>Y</code> (hoặc loại tương đương) + tụ ở XTAL1/XTAL2</td><td>Bao nhiêu MHz? (UNO chạy 16 MHz — datasheet và tài liệu board)</td></tr>
<tr><td>Reset</td><td>Nút bấm, điện trở, tụ nhỏ nối tới chân RESET</td><td>Nút nhấn kéo lưới nào xuống GND?</td></tr>
<tr><td>Cầu nối USB ↔ serial</td><td>Một IC phụ lo chuyện USB (trên UNO R3 là một chip ATmega riêng); nối tới chân 0 (RX) và 1 (TX)</td><td>Vì sao nạp chương trình được qua USB mà không cần nối gì thêm?</td></tr>
<tr><td>LED trên board</td><td>Một LED <code>D</code> kèm điện trở, nối tới lưới tên <code>D13</code> hoặc tên tương tự</td><td>Trùng với LED mà <code>digitalWrite(13, …)</code> làm sáng chứ?</td></tr>
<tr><td>Header</td><td>Các dãy <code>J</code> đánh số chân, mỗi chân mang nhãn <code>D0…D13</code>, <code>A0…A5</code></td><td>Dùng bảng chương trình 05 để dịch từng nhãn sang chân chip.</td></tr>
</tbody>
</table>
<p>Cách làm: in hoặc mở hai cửa sổ, tô màu từng khối, và với <em>mỗi lưới</em> bạn hỏi "ai ở đầu kia?". Đừng tin bảng trên một cách mù quáng — ví dụ cấu hình linh kiện cụ thể có thể khác giữa các lần cải tiến board (R3, bản của hãng khác, clone). <strong>Sơ đồ bạn đang cầm mới là nguồn sự thật cho board bạn đang cầm.</strong></p>

<h3>8. Chuyện thật: hai chân CC dùng chung một điện trở</h3>
<p>Năm 2019 board Raspberry Pi 4 ra mắt với cổng nguồn USB-C. Người dùng nhanh chóng báo rằng một số bộ sạc/cáp USB-C có "chip nhận dạng" (cáp loại e-marker) <em>không cấp điện được</em> cho board. Nguyên nhân được chỉ ra từ chính sơ đồ: theo đặc tả USB Type-C, mỗi chân <code>CC1</code> và <code>CC2</code> của cổng cần <strong>điện trở 5,1 kΩ riêng</strong> của nó xuống mass để báo "tôi là thiết bị cần nguồn"; board đời đầu dùng chung <em>một</em> điện trở cho cả hai chân, nên cáp có chip nhận dạng hiểu sai. Raspberry Pi công khai thừa nhận và các bản board sau đã sửa.</p>
<p><strong>Bài học và cách phòng.</strong> Đây là lỗi <em>nhìn thấy được trên sơ đồ</em>, không phải lỗi phần mềm — viết firmware tới đâu cũng không cứu được. Cách phòng là <strong>review sơ đồ đối chiếu đặc tả</strong>: với mỗi giao tiếp (USB-C, I²C, nguồn), mở tài liệu chuẩn và kiểm từng chân, từng điện trở, rồi để người khác đọc lại (mục "Ở công ty"). Bạn không cần là chuyên gia USB-C để rút bài học: <em>mạch ứng dụng mẫu trong tài liệu phải được chép đúng từng chân</em>.</p>
<div class="note-ct">Cùng một tinh thần với cuongthai.com: một dòng cấu hình nginx sai một ký tự cũng làm cả trang không lên. Khác ở chỗ sửa dòng cấu hình mất vài giây; sửa một mạch in đã sản xuất thì phải làm lại cả lô.</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO</a> (dự án mới chạy được ngay, không cần đăng nhập). Bạn sẽ <em>lắp đúng sơ đồ mạch A</em>:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Điện trở R1 (220 Ω)</td><td>một đầu</td><td>⇒ chân <code>13</code> của UNO</td></tr>
<tr><td>Điện trở R1</td><td>đầu kia</td><td>⇒ chân anode (A) của LED</td></tr>
<tr><td>LED (đỏ)</td><td>cathode (K)</td><td>⇒ <code>GND</code> của UNO</td></tr>
<tr><td>Nút bấm SW1</td><td>một chân của cặp 1</td><td>⇒ chân <code>2</code> của UNO</td></tr>
<tr><td>Nút bấm SW1</td><td>một chân của cặp 2</td><td>⇒ <code>GND</code> của UNO</td></tr>
</tbody>
</table>
<p>Dán sketch sau vào tệp <code>sketch.ino</code>, bấm Start. Mỗi dòng ứng với một nhãn lưới trên sơ đồ:</p>
<pre><code class="language-cpp">const uint8_t PIN_LED = 13;   // nhãn lưới D13 trên sơ đồ
const uint8_t PIN_BTN = 2;    // nhãn lưới BTN: D2 &lt;-&gt; SW1 &lt;-&gt; GND

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);   // điện trở kéo lên nằm TRONG chip, sơ đồ không vẽ
  Serial.begin(9600);
}

void loop() {
  bool pressed = (digitalRead(PIN_BTN) == LOW);   // nhấn = nối D2 xuống GND
  digitalWrite(PIN_LED, pressed ? HIGH : LOW);
  Serial.println(pressed ? "BTN=LOW  LED=on" : "BTN=HIGH LED=off");
  delay(200);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic <code>pressed → LED</code> cùng ý với mục 6 ở trên.)</p>
<div class="callout ok"><p><strong>Bạn sẽ thấy:</strong> trong Serial Monitor cứ 200 ms hiện một dòng <code>BTN=HIGH LED=off</code> và LED tắt. Click giữ nút bấm trong mô phỏng: dòng đổi thành <code>BTN=LOW  LED=on</code> và LED sáng; LED gắn sẵn trên board (cũng nối D13) sáng theo. Thử thêm lỗi "mạch B": rút dây từ nút bấm tới GND (để chân đó lơ lửng) — bấm bao nhiêu D2 cũng đọc HIGH, đúng như ERC đã cảnh báo về lưới <code>Gnd</code>.</p></div>
<p>Thử thêm hai chỗ khác: (1) <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> — vẽ nguồn 5 V, điện trở 220 Ω và một LED nối tiếp; xem dòng điện hiển thị ở khoảng 13–14 mA (số chính xác phụ thuộc điện áp thuận của LED trong Falstad nên có thể lệch chút so với giả định 2,0 V ở chương trình 04). (2) Nếu bạn dùng <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> như ở lab IOT102 và giao diện của bạn có chế độ xem sơ đồ nguyên lý, hãy bật nó và so với hình breadboard: cùng mạch, hai cách nhìn.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>); máy Mac/Linux thường có sẵn, Windows dùng MSYS2/MinGW hoặc WSL. Đứng ở thư mục gốc dự án:</p>
<pre><code class="language-bash">cd chay/emb-4-1-so-do-nguyen-ly
cc -std=c11 -Wall -O2 -o 01-netlist 01-netlist.c -lm &amp;&amp; ./01-netlist
cc -std=c11 -Wall -O2 -o 02-erc 02-erc.c -lm &amp;&amp; ./02-erc
cc -std=c11 -Wall -O2 -o 03-gia-tri 03-gia-tri.c -lm &amp;&amp; ./03-gia-tri
cc -std=c11 -Wall -O2 -o 04-doc-ra-tinh 04-doc-ra-tinh.c -lm &amp;&amp; ./04-doc-ra-tinh
cc -std=c11 -Wall -O2 -o 05-ten-chan 05-ten-chan.c -lm &amp;&amp; ./05-ten-chan</code></pre>
<p>Kết quả khớp các khối đen ở trên (đó là output thật, chép từ tệp <code>.txt</code> cùng thư mục). Gợi ý: đổi dữ liệu rồi chạy lại là cách học nhanh nhất; mục 🧪 bên dưới có các thí nghiệm cụ thể.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review sơ đồ (schematic review) là bước bắt buộc trước khi đặt làm PCB.</strong> Người thiết kế trình bày, vài người khác đọc theo danh sách kiểm: nguồn đủ chưa, mỗi chân nguồn có tụ bypass chưa, chân reset/boot, điện trở kéo lên/xuống, mức logic hai đầu có khớp không (bài 4.4), chân 1 và hướng linh kiện, điểm đo. Sửa lỗi ở giai đoạn này gần như chỉ tốn công chỉnh bản vẽ; sửa sau khi đã sản xuất tốn tiền và thời gian của cả lô.</li>
<li><strong>Chạy ERC trước khi gửi review</strong> (KiCad và các công cụ khác đều có) — không để người khác phải bắt những lỗi "lưới một chân".</li>
<li><strong>Đặt tên lưới có nghĩa</strong> (<code>I2C_SDA</code>, <code>MOTOR_PWM</code>) thay vì để công cụ tự đặt tên; tên đọc lên là hiểu mạch.</li>
<li><strong>Sơ đồ nhiều trang, phân cấp:</strong> mỗi khối (nguồn, MCU, cảm biến) một trang, nối với nhau bằng nhãn toàn cục. Có điều "nhãn cục bộ chỉ nối trong trang, nhãn toàn cục nối mọi trang" — chọn đúng loại.</li>
<li><strong>BOM sinh từ sơ đồ</strong>, linh kiện không lắp ghi <code>DNP</code> (do not populate — không hàn). Giá trị ghi bằng cách <code>4k7</code>, không ghi <code>4.7k</code> như mục 5.</li>
<li><strong>Quản lý phiên bản:</strong> tệp sơ đồ KiCad là dạng văn bản nên đưa vào git được và xem được khác biệt; bài 4.5 sẽ làm trên KiCad. Các biểu tượng chuẩn nằm trong các tiêu chuẩn như IEC 60617 và IEEE 315.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Hai đường cắt nhau trên sơ đồ, không có chấm, nghĩa là gì?"</strong> — Không nối. Chỉ nối khi có chấm tại chỗ gặp nhau hoặc chữ T; an toàn nhất là kiểm bằng tên lưới.</li>
<li><strong>"Vì sao ATmega328P có hai chân VCC và AVCC, và AVCC có cần nối khi không dùng ADC?"</strong> — VCC cấp cho phần số, AVCC cấp riêng cho bộ ADC. Datasheet yêu cầu nối AVCC với nguồn ngay cả khi không dùng ADC; nếu dùng ADC thì nên qua bộ lọc thông thấp để giảm nhiễu. Mỗi chân nguồn có tụ bypass.</li>
<li><strong>"Nhận một sơ đồ lạ, bạn đọc theo thứ tự nào?"</strong> — Nguồn và mass trước, IC chính, chia khối chức năng, theo từng lưới tín hiệu, rồi tính các điểm tới hạn (dòng LED, mức logic); chạy ERC nếu có công cụ.</li>
</ol>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li><strong>Bài 2.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">Đọc datasheet</a>): mạch ứng dụng mẫu trong datasheet chính là sơ đồ nguyên lý.</li>
<li><strong>Bài 4.2</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">Breadboard và hàn</a>): đổi sơ đồ thành mạch thật; <strong>bài 4.3</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">Mô phỏng mạch</a>); <strong>bài 4.4</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Mức logic</a>); <strong>bài 4.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">PCB với KiCad</a>) sẽ vẽ sơ đồ thật bằng công cụ chuyên nghiệp.</li>
<li><strong>Bài 5.2</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Thanh ghi</a>): <code>DDRB</code>/<code>PORTB</code> ở mục 7.1 đi sâu ở đó.</li>
<li><strong>IOT102:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">bài 3.1 (mạch đầu tiên)</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">bài 3.2 (linh kiện trong KIT)</a> — bài này là bản đọc kỹ hơn của hai bài đó.</li>
<li><a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a>: vì sao chân là một bit của cổng I/O.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-netlist</code>. Mở <code>01-netlist.c</code>, trong mảng <code>B</code> đổi chữ <code>"Gnd"</code> thành <code>"GND"</code> rồi biên dịch lại: dòng "only 1 pin" biến mất. Rồi cố tình đổi <code>"BTN"</code> ở dòng <code>{"SW1","1","BTN"}</code> thành <code>"BTN1"</code> và xem lưới nào bị cảnh báo.</li>
<li>Trong <code>02-erc.c</code> bớt/xoá một kết nối khỏi mảng <code>GOOD</code> để tạo thêm một vấn đề mới (ví dụ xoá <code>C1</code>: lúc đó <code>+5V</code> có 2 chân nguồn nhưng chỉ 1 tụ, nên ERC báo WARNING), chạy lại và đọc xem ERC mô tả lỗi thế nào.</li>
<li>Trong <code>03-gia-tri.c</code> thêm vào mảng <code>bom</code> các giá trị <code>"1k5"</code>, <code>"47k"</code>, <code>"330"</code> (điện trở) và <code>"1u"</code> (tụ); đoán trước kết quả rồi chạy kiểm tra. Trong <code>04-doc-ra-tinh.c</code> thêm một phần tử vào mảng <code>r</code> (ví dụ 330) và thêm tên vào mảng <code>what</code> để so dòng điện.</li>
<li>Dựng mạch A trên Wokwi theo bảng 🔌, rồi đổi <code>nets[]</code> trong <code>05-ten-chan.c</code> thành <code>{"D13","D2","A5","D9"}</code> để dịch thêm hai nhãn nữa.</li>
<li>Mở sơ đồ Arduino UNO Rev3 chính thức (link-card bên dưới) và điền bảng ở mục 7.3: tên IC của từng khối, số lưới nguồn bạn tìm được.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn (a) giải thích được vì sao <code>Gnd</code> và <code>GND</code> cho ra hai lưới, (b) thấy output của <code>03-gia-tri</code> khớp dự đoán cho ít nhất ba giá trị mới, (c) nhìn thấy dòng <code>BTN=LOW  LED=on</code> trong Serial Monitor trên Wokwi khi bấm nút, và (d) liệt kê đủ ít nhất năm khối chức năng của sơ đồ UNO.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Schematic (sơ đồ nguyên lý)</span><span class="v">Bản vẽ chỉ chân nào nối chân nào và giá trị linh kiện, không quan tâm vị trí vật lý.</span></div>
<div class="kv"><span class="k">Net (lưới)</span><span class="v">Tập hợp mọi chân nối với nhau; cùng một điện áp (so với mass).</span></div>
<div class="kv"><span class="k">Net label (nhãn lưới)</span><span class="v">Tên đặt cho một lưới; hai chỗ cùng tên là cùng một lưới dù không có dây vẽ giữa chúng.</span></div>
<div class="kv"><span class="k">Power symbol (ký hiệu nguồn)</span><span class="v">Ký hiệu như +5V, GND đặt rải trên sơ đồ; cùng tên thì cùng một lưới.</span></div>
<div class="kv"><span class="k">Reference designator (ký hiệu tham chiếu)</span><span class="v">Chữ cái + số định danh từng linh kiện, như R1, C3, U1.</span></div>
<div class="kv"><span class="k">Netlist (danh sách lưới)</span><span class="v">Dữ liệu liệt kê mỗi chân thuộc lưới nào; toàn bộ thông tin điện của sơ đồ.</span></div>
<div class="kv"><span class="k">ERC (Electrical Rule Check — kiểm tra luật điện)</span><span class="v">Bước tự động bắt lỗi như lưới một chân, chân nguồn không có nguồn.</span></div>
<div class="kv"><span class="k">BOM (Bill of Materials — bảng kê vật tư)</span><span class="v">Danh sách linh kiện gom theo giá trị, kèm số lượng và ký hiệu tham chiếu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sơ đồ nguyên lý chỉ cam kết <strong>kết nối</strong> (ai nối ai), không cam kết vị trí; hình breadboard và layout PCB là hai bản vẽ khác của cùng mạch.</li>
<li>Đọc ký hiệu: nhìn tiền tố (R, C, D, Q, U…) trước, hình sau; chú ý chiều của diode/LED, cực của tụ hoá và nhãn chân của transistor.</li>
<li>Hai đường cắt nhau chỉ nối khi có chấm; một lưới là mọi chân nối nhau, và nhãn cùng tên là cùng một lưới — nên gõ sai một ký tự tạo ra lưới "ma" chỉ có một chân.</li>
<li>Giá trị viết <code>4k7</code>, <code>100n</code>, <code>2R2</code>, <code>0R</code> để dấu phẩy không bị mất; đọc nhầm một chữ số có thể lệch 10 lần và làm cháy LED hoặc chân chip.</li>
<li>Đọc theo trình tự: nguồn/mass → IC chính → khối chức năng → từng lưới tín hiệu → tính điểm tới hạn; ERC giúp bắt lỗi máy bắt được.</li>
<li>Nhãn lưới <code>D13</code> trên board Arduino nghĩa là chân 19 = PB5 = bit 5 của <code>DDRB</code>/<code>PORTB</code>; sơ đồ UNO thật chứa các khối nguồn, reset, xung nhịp, USB và LED mà bạn đã đọc ở mức tối thiểu.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-read-a-schematic" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Read a Schematic</span><span class="lc-sub">Hướng dẫn đọc ký hiệu, nhãn lưới và nguồn bằng nhiều hình minh hoạ; đọc để luyện thêm.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Trang tài liệu chính thức của board; tìm mục sơ đồ (schematic) để tải về và thực hành mục 7.3.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Sơ đồ chân 28 chân, mô tả chân VCC/AVCC và bảng DC Characteristics dùng ở mục 6 và 7.</span></span>
</a>
<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">KiCad Documentation</span><span class="lc-sub">Tài liệu công cụ vẽ sơ đồ và PCB miễn phí; chuẩn bị cho bài 4.5, có phần ERC và nhãn lưới.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Vẽ lại mạch A (nguồn, điện trở, LED) và xem dòng điện theo thời gian thực.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Breadboard, jumper wires and soldering|||4.2 — Breadboard, dây cắm và hàn mạch",
      slug: "emb-4-2-breadboard-han",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bên trong breadboard nối thế nào, bắt các lỗi cắm hay gặp, hàn chân và phân biệt mối hàn tốt/xấu, an toàn với mỏ hàn; kèm 5 demo C chạy thật và mạch thử trên Tinkercad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Breadboard and soldering</span>
<h2>A breadboard joins its holes with metal clips hidden underneath, and a solder joint joins metal with tin that soaks into copper — knowing which holes are connected and which joints can be trusted clears most "the circuit matches the schematic but does not work" moments</h2>
<p class="lead">Lesson 4.1 taught you to read a schematic: which pin connects to which. This lesson turns a schematic into a real circuit. You will learn <strong>what is inside a breadboard</strong> (the solderless plug-in board) and how it connects holes, why a loose wire makes a circuit flaky, the <strong>wiring mistakes</strong> every beginner makes, then <strong>soldering</strong>: what a good joint looks like, how bad joints fail, and <strong>soldering-iron safety</strong>. Everything can be practised on your computer: you run five small C programs (a breadboard model, contact resistance, DIP pins, solder-joint diagnosis, a continuity scan) and try things in a simulator — no kit needed yet.</p>

<h3>0. Why this matters: from schematic to a real circuit</h3>
<p><strong>Everyday picture.</strong> A schematic is like the blueprint of a house. A breadboard is like a Lego set: quick to assemble, easy to take apart, not meant to live in for long. A soldered circuit is like a house built from concrete: strong and durable, but to change it you have to chisel the wall. Electronics people always go from Lego to concrete: test first, commit later.</p>
<p>You have met the breadboard in IOT102: ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Already covered in IOT102 lesson 3.1</a> said to put legs in the same five-hole strip to connect them (this lesson calls such a strip one <em>column</em>, one half) and showed the two power rails. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Lesson 2.3</a> gave you virtual circuits in Tinkercad. Here we go deeper: <em>why</em> it connects that way, <em>what is inside</em>, real faults, and the next step (soldering) that IOT102 does not teach.</p>
<ul>
<li><strong>IOT102 lab:</strong> the KIT you borrow from the library has a breadboard that many people have used — holes may be loose, wires may be broken inside. A friend's photo asking "why does it not work?" is often just one wire off by one hole.</li>
<li><strong>Group project:</strong> your team builds a circuit on a breadboard and carries it to the defence session — a vibrating wire is a broken circuit. A few tips for firm plugging, and knowing how to solder onto a perfboard (a board with a grid of holes), is a plus at demo time.</li>
<li><strong>At work (including an internship):</strong> if you ever step into a hardware lab and someone hands you a board and says "check whether it has a short", this lesson keeps you from freezing.</li>
</ul>
<p>There are three ways to build a circuit, each for a purpose:</p>
<table>
<thead><tr><th>Method</th><th>Pro</th><th>Con</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><strong>Breadboard</strong></td><td>No soldering, fix in seconds</td><td>Loose contacts, small currents only, poor for very fast signals</td><td>Trying ideas, learning, temporary circuits</td></tr>
<tr><td><strong>Perfboard / stripboard</strong></td><td>Soldered means solid, cheap, good for a one-off</td><td>Hand wiring, easy to slip; slow to modify</td><td>A durable demo, a simple circuit, a few copies</td></tr>
<tr><td><strong>PCB</strong> (printed circuit board)</td><td>Neat, strong, scales to volume</td><td>Needs design and ordering (lesson 4.5)</td><td>A real product</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Schematic + simulation</span><span class="lz-d">Lessons 4.1 and 4.3: the circuit is right on paper and on screen.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Breadboard</span><span class="lz-d">Plug, measure, fix — this lesson, sections 1 to 4.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Perfboard / soldering</span><span class="lz-d">Freeze the design, solder it to last — sections 5 to 8.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">PCB</span><span class="lz-d">Draw it in KiCad and order it — lesson 4.5.</span></div>
</div>
<p>The name "breadboard" comes from the days of amateur radio, when people fixed parts onto a real wooden bread-cutting board to test circuits. The name survived; the wood became plastic.</p>

<h3>1. Inside a breadboard: five-hole strips, the centre channel and the power rails</h3>
<p>The top shows only a grid of holes. The secret is <strong>underneath</strong>: each group of holes shares a springy metal clip beneath the plastic. When you push a component leg in, the clip grips it and connects every hole that shares that clip. The distance between two holes is <strong>2.54 mm</strong> (0.1 inch) — exactly the pin spacing of most through-hole parts and headers.</p>
<p><strong>Naming used in the whole lesson:</strong> the <em>number</em> (1–30) is the <strong>column</strong>; the <em>letter</em> (a–j) is the <strong>row</strong>. Every column has <strong>two groups of five holes</strong>: a–e (upper half) and f–j (lower half). So "column 8, upper half" means the five holes a8, b8, c8, d8, e8 — one metal clip joins them. Holes of the same row (say a8 and a9) are in different columns and are <em>not</em> connected.</p>
<p>The picture above is a generic illustration (not one specific breadboard model): under each group of five holes (one column, one half) there is one metal clip; two long strips along the edges are the power rails; the centre channel has no metal. This paragraph makes sense on its own without the picture.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Rails T+ and T− (top edge)</span><span class="lz-v">Each rail is one long strip joining all its holes — usually printed red (+) and blue/black (−). Use them for 5 V/3.3 V and GND.</span></div>
<div class="lz-layer"><span class="lz-k">Upper half: a, b, c, d, e</span><span class="lz-v">Each column has five holes a–e sharing one clip. Column 8, upper half: a8 = b8 = c8 = d8 = e8.</span></div>
<div class="lz-layer"><span class="lz-k">Centre channel (row e and row f are 7.62 mm apart)</span><span class="lz-v">No metal underneath: the upper and lower halves are NOT connected. It fits a DIP chip straddling it.</span></div>
<div class="lz-layer"><span class="lz-k">Lower half: f, g, h, i, j</span><span class="lz-v">Each column has five holes f–j sharing one clip, separate from the upper half of the same column number.</span></div>
<div class="lz-layer"><span class="lz-k">Rails B+ and B− (bottom edge)</span><span class="lz-v">Two more rails. On some large boards the rail is split in the middle — see the trap below.</span></div>
</div>
<p><strong>Three rules to remember:</strong></p>
<ol>
<li><strong>Same column, same half ⇒ connected.</strong> Column 8 upper half (a8 to e8) is one <em>net</em>. This is exactly the "net" idea from lesson 4.1: the breadboard is where you create nets by plugging into the same strip.</li>
<li><strong>The channel blocks.</strong> e8 and f8 sit side by side but are <em>not</em> connected. Row e and row f are 7.62 mm (0.3 inch) apart so that the two lines of legs of a DIP chip that is 0.3 inch wide fall into different halves — otherwise opposite pins of the chip would be shorted.</li>
<li><strong>Rails run lengthwise.</strong> A rail does not follow columns but the whole length; any hole in a rail connects to every other hole of that rail (unless the rail is split).</li>
</ol>
<div class="note-ct">Like the metro map in lesson 4.1: the red/blue printed on the rails is only a <em>hint</em>. Electricity does not know colours. If you connect the "red" rail to GND, it is GND. Keep the convention (red = positive, blue/black = GND) because whoever reads your circuit next will need it.</div>
<p>Look at a breadboard the way a program does: an array of nets, plus a list of wires and parts. Program 01 below uses the same grouping algorithm as lesson 4.1: every five-hole strip and every half of a rail is a "node", every jumper wire joins two nodes, and the centre channel is simply <em>no join</em> between the left half and the right half. The model:</p>
<pre><code class="language-c">#define COLS 30                      // 30 columns, each with a left half a-e and a right half f-j
#define N_STRIP (COLS * 2)           // every 5-hole strip is one node
#define N_RAIL 8                     // T+ T- B+ B-, each rail has a left and a right half
#define N_EXT 3                      // external pins: D13, GND, 5V (jumpers to the Arduino)
#define N_NODE (N_STRIP + N_RAIL + N_EXT)

static int parent[N_NODE];
static int find(int x) { while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
static void join(int a, int b) { parent[find(a)] = find(b); }

// "c8" -&gt; strip of column 8 left half; "h8" -&gt; right half; "B-:22" -&gt; bottom rail, minus, column 22
static int hole(const char *s) {
    if (!strcmp(s, "D13")) return N_STRIP + N_RAIL + 0;
    if (!strcmp(s, "GND")) return N_STRIP + N_RAIL + 1;
    if (!strcmp(s, "5V"))  return N_STRIP + N_RAIL + 2;
    if (s[1] == '+' || s[1] == '-') {                 // rail
        int r = (s[0] == 'T' ? 0 : 2) + (s[1] == '-' ? 1 : 0);
        int col = atoi(s + 3);
        return N_STRIP + r * 2 + (col &gt; COLS / 2 ? 1 : 0);   // left/right half of the rail
    }
    int col = atoi(s + 1);
    int right = (s[0] &gt;= 'f');                        // a-e left, f-j right; the channel does NOT join halves
    return (col - 1) * 2 + right;
}
static void reset(int rail_split) {
    for (int i = 0; i &lt; N_NODE; i++) parent[i] = i;
    if (!rail_split)                                  // continuous rail: halves joined
        for (int r = 0; r &lt; 4; r++) join(N_STRIP + r * 2, N_STRIP + r * 2 + 1);
}</code></pre>
<p>The function <code>hole("c8")</code> returns an integer: the node of that five-hole strip. <code>join(a, b)</code> merges two nodes into one net. A jumper wire is a <code>join</code>; a part (resistor, LED) does <em>not</em> merge nets, it sits between two nets. Now the checking part:</p>
<pre><code class="language-c">static int count_members(int root, const Part *p, int np, int *ext_seen) {
    int n = 0; *ext_seen = 0;
    for (int i = 0; i &lt; np; i++) {
        if (find(hole(p[i].a)) == root) n++;
        if (find(hole(p[i].b)) == root) n++;
    }
    for (int e = 0; e &lt; N_EXT; e++) if (find(N_STRIP + N_RAIL + e) == root) { n++; (*ext_seen)++; }
    return n;
}
static void check(const char *title, int rail_split, const char *wires[][2], int nw, const Part *p, int np) {
    reset(rail_split);
    for (int i = 0; i &lt; nw; i++) join(hole(wires[i][0]), hole(wires[i][1]));
    printf("== %s (ray %s) ==&#92;n", title, rail_split ? "bị ngắt đôi" : "liền");
    int bad = 0;
    for (int i = 0; i &lt; np; i++) {
        int ra = find(hole(p[i].a)), rb = find(hole(p[i].b));
        int ea, eb, na = count_members(ra, p, np, &amp;ea), nb = count_members(rb, p, np, &amp;eb);
        printf("  %-4s chân %-5s -&gt; lưới %-2d (%d đầu) | chân %-5s -&gt; lưới %-2d (%d đầu)&#92;n",
               p[i].name, p[i].a, ra, na, p[i].b, rb, nb);
        if (ra == rb) { printf("  !! %s bị CHẬP: hai chân cùng một lưới&#92;n", p[i].name); bad++; }
        else if (na == 1 || nb == 1) { printf("  !! %s có chân bị HỞ: lưới chỉ có 1 đầu&#92;n", p[i].name); bad++; }
    }
    // current only flows D13 -&gt; GND through R1 then LED, each linking two DIFFERENT nets
    int d13 = find(hole("D13")), gnd = find(hole("GND"));
    int r1a = find(hole(p[0].a)), r1b = find(hole(p[0].b));
    int lea = find(hole(p[1].a)), leb = find(hole(p[1].b));
    int ok = (r1a == d13 &amp;&amp; r1b == lea &amp;&amp; leb == gnd &amp;&amp; r1a != r1b &amp;&amp; lea != leb);
    printf("  =&gt; %s&#92;n&#92;n", ok &amp;&amp; !bad ? "mạch kín D13 -&gt; R1 -&gt; LED -&gt; GND: LED SÁNG khi D13 = HIGH" : "KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường");
}</code></pre>
<p>Run it on five ways of building the same circuit (D13 → R1 220 Ω → LED → GND, like circuit A in lesson 4.1):</p>
<div class="out">== A: lắp đúng (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (2 đầu)
  LED  chân d8    -&gt; lưới 14 (2 đầu) | chân d12   -&gt; lưới 67 (2 đầu)
  =&gt; mạch kín D13 -&gt; R1 -&gt; LED -&gt; GND: LED SÁNG khi D13 = HIGH

== B: hai chân LED cắm CÙNG hàng (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (3 đầu)
  LED  chân d8    -&gt; lưới 14 (3 đầu) | chân e8    -&gt; lưới 14 (3 đầu)
  !! LED bị CHẬP: hai chân cùng một lưới
  =&gt; KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường

== C: R1 cắm lệch một cột (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c9    -&gt; lưới 16 (1 đầu)
  !! R1 có chân bị HỞ: lưới chỉ có 1 đầu
  LED  chân d8    -&gt; lưới 14 (1 đầu) | chân d12   -&gt; lưới 67 (2 đầu)
  !! LED có chân bị HỞ: lưới chỉ có 1 đầu
  =&gt; KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường

== D: ray GND dài, nửa phải (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (2 đầu)
  LED  chân d8    -&gt; lưới 14 (2 đầu) | chân d24   -&gt; lưới 67 (2 đầu)
  =&gt; mạch kín D13 -&gt; R1 -&gt; LED -&gt; GND: LED SÁNG khi D13 = HIGH

== D': cùng cách lắp nhưng ray bị ngắt đôi (ray bị ngắt đôi) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (2 đầu)
  LED  chân d8    -&gt; lưới 14 (2 đầu) | chân d24   -&gt; lưới 67 (1 đầu)
  !! LED có chân bị HỞ: lưới chỉ có 1 đầu
  =&gt; KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường</div>
<p>Reading the result: circuit A is right; in circuit B both LED legs sit in column 8, so they are <em>one net</em> — the LED is "shorted" (current goes around it through the metal clip), and it stays dark although <em>nothing is damaged</em>; in circuit C the column is off by one, so the resistor and the LED each have only one connected end — open; circuit D is like A, but when the GND rail is split (D'), the LED leg plugged into the right half has no GND.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a power rail split in the middle of the board.</strong> Many large breadboards have a continuous rail, but some are split halfway (the left and right halves are two separate rails). You connect GND at the left end, plug the LED at the right end, and the circuit "matches the schematic" yet does not work — exactly circuit D' above. How to avoid it: check with the multimeter continuity mode (lesson 1.5) between the two ends of the rail <em>with power off</em>, or add one bridging wire between the two halves of the rail.</p></div>

<h3>2. Jumper wires and the limits of a breadboard</h3>
<p>There are two familiar kinds of wire. <strong>Solid-core wire</strong> comes pre-cut, with both ends stripped just enough to plug straight into a hole; the size usually used for breadboards is around 22 AWG (core diameter about 0.64 mm) — stiff enough to plug firmly, thin enough not to spread the clips. <strong>Dupont wire</strong> (jumper with connector ends) uses a soft stranded core finished with a metal pin or a socket; there are three types: male–male (M–M) for breadboard to breadboard, male–female (M–F) from a board with a header to the breadboard, female–female (F–F) joining two headers. Soft wire is handy, but pins loosen if crimped badly.</p>
<p>Three habits for neat and firm plugging:</p>
<ul>
<li><strong>Push legs all the way in</strong>, straight into the board. A half-inserted leg is the origin of the "works, then does not" fault.</li>
<li><strong>Short wires, running along and across</strong> the board, not crossing wildly: easier to debug and less likely to be pulled out.</li>
<li><strong>Colour convention</strong>: red for positive supply, black/blue for GND, other colours for signals. Colour is for <em>people</em>; the chip does not know it.</li>
</ul>
<p><strong>A breadboard does not take everything.</strong> Three limits to remember (qualitative — the exact figures depend on the maker, see the documents of the board you hold):</p>
<table>
<thead><tr><th>Limit</th><th>Why</th><th>Consequence for you</th></tr></thead>
<tbody>
<tr><td><strong>Small current</strong></td><td>A clip grips the leg only by spring force, with a small contact area; large current heats the contact and softens the plastic around the clip.</td><td>LEDs, sensors, signal pins: fine. Motors, relays, powerful LED strips: separate supply, thick wire, soldering or screw terminals.</td></tr>
<tr><td><strong>Unstable contact</strong></td><td>Legs oxidise, clips wear after many insertions, vibration.</td><td>Intermittent faults: the circuit worked, then stops. If shaking the board gently breaks the circuit, that is a clear sign.</td></tr>
<tr><td><strong>Very fast signals</strong></td><td>The parallel metal strips add unwanted capacitance and inductance (parasitic).</td><td>For slow signals (a button, low-speed UART) it is negligible; for very fast signals the board distorts the pulses. Then you need a PCB.</td></tr>
</tbody>
</table>
<p>Program 02 computes three things so you can see the orders of magnitude. <em>Every value below is an assumed example, not a specification of any board.</em></p>
<pre><code class="language-c">// copper at about 20 C: rho ~ 1.68e-8 ohm*m (standard table value)
static double wire_ohm(double length_m, double diameter_mm) {
    const double rho = 1.68e-8;
    double r = diameter_mm / 2.0 / 1000.0;          // radius in metres
    double area = 3.14159265358979 * r * r;          // cross-section in m^2
    return rho * length_m / area;
}</code></pre>
<pre><code class="language-c">// LED in series with R: I = (Vcc - Vf) / (R + Rc), Rc = extra contact resistance
static double led_mA(double vcc, double vf, double r, double rc) { return (vcc - vf) / (r + rc) * 1000.0; }</code></pre>
<pre><code class="language-c">// power load through one contact: load voltage = Vcc - I*Rc; heat at the contact = I^2*Rc
static void load_row(double vcc, double amps, double rc) {
    double drop = amps * rc, heat = amps * amps * rc;
    printf("  Rc = %5.2f ohm: sụt %.3f V -&gt; tải còn %.3f V, nhiệt tại tiếp xúc %.3f W&#92;n", rc, drop, vcc - drop, heat);
}</code></pre>
<div class="out">== 1. Điện trở của một sợi jumper (ví dụ: đồng, giả định dài 0,15 m) ==
  lõi 0,64 mm (cỡ ~22 AWG): 0.0078 ohm
  lõi 0,25 mm (dây mảnh):   0.0513 ohm

== 2. LED qua điện trở 220 ohm, giả định Vcc = 5,0 V, Vf = 2,0 V ==
  Rc =    0.0 ohm -&gt; I = 13.64 mA
  Rc =    1.0 ohm -&gt; I = 13.57 mA
  Rc =   10.0 ohm -&gt; I = 13.04 mA
  Rc =  100.0 ohm -&gt; I =  9.38 mA
  Rc = 1000.0 ohm -&gt; I =  2.46 mA

== 3. Tải 0,5 A cấp 5,0 V (giả định) qua MỘT tiếp xúc ==
  Rc =  0.02 ohm: sụt 0.010 V -&gt; tải còn 4.990 V, nhiệt tại tiếp xúc 0.005 W
  Rc =  0.20 ohm: sụt 0.100 V -&gt; tải còn 4.900 V, nhiệt tại tiếp xúc 0.050 W
  Rc =  1.00 ohm: sụt 0.500 V -&gt; tải còn 4.500 V, nhiệt tại tiếp xúc 0.250 W

== 4. Tín hiệu vào chân INPUT (dòng gần 0) qua tiếp xúc 1000 ohm ==
  I = 1 uA, Rc = 1000 ohm -&gt; sụt 0.001000 V</div>
<p>Lessons from the numbers (with the assumptions stated in each part): (1) the copper wire itself has almost no resistance, so <em>the wire is not the culprit</em>; the culprit is the <strong>contact</strong>. (2) For an LED through 220 Ω, a poor contact of a few ohms hardly matters — but a very poor contact (hundreds of ohms) dims the LED a lot. (3) With a 0.5 A load, just 1 Ω in the contact makes the load lose half a volt and puts out a quarter of a watt right at the clip — a small piece of metal inside a block of plastic. (4) An input pin draws almost no current so it tolerates a poor contact — but that pin <em>floats</em> when the wire falls out (lesson 4.4 teaches how to handle that).</p>
<div class="callout warn"><p><strong>Careful — powerful loads.</strong> Do not power motors, relays or big LED strips from a breadboard rail or straight from a microcontroller pin (as lesson 3.4 said: use a transistor/MOSFET and a separate supply with a common ground — lesson 1.4). Large current through a loose contact gives heat and flakiness; an Arduino pin also has an absolute maximum per pin (ATmega328P: 40 mA per I/O pin, Microchip datasheet, Absolute Maximum Ratings).</p></div>

<h3>3. Common plugging mistakes (and how to catch them)</h3>
<p>Program 01 already showed you three mistakes. Here is the fuller list; you will meet several in the IOT102 lab or in a project:</p>
<table>
<thead><tr><th>Mistake</th><th>Symptom</th><th>How to check</th></tr></thead>
<tbody>
<tr><td>Plugged one column (or one hole) off</td><td>A part "floats": open circuit, no current</td><td>Compare each pin with the picture/schematic; continuity between two pins that should connect</td></tr>
<tr><td>Both legs of a part in the same five-hole strip</td><td>The part is shorted: LED dark, resistor as if absent</td><td>Count the columns of both legs; program 01 circuit B</td></tr>
<tr><td>Split rail</td><td>Half the circuit has no supply/GND</td><td>Continuity between the two ends of the rail (circuit D')</td></tr>
<tr><td>Forgot a common GND between two supplies</td><td>Signals read randomly, circuit "works sometimes"</td><td>Redraw the supplies; lesson 1.4 explains common ground</td></tr>
<tr><td>LED, electrolytic capacitor, diode in backwards</td><td>LED dark, capacitor hot/bulging, diode blocks current</td><td>Read polarity: LED long leg is the anode; the stripe on an electrolytic is the negative leg; the stripe on a diode is the cathode</td></tr>
<tr><td>IC backwards or one pin off</td><td>IC hot, circuit dead, sometimes IC damaged</td><td>The notch/dot marks pin 1; count from pin 1 (program 03)</td></tr>
<tr><td>Leg too thick or bent, forced in</td><td>The clip is spread, that hole stays loose from then on</td><td>Never force a leg bigger than the hole; straighten bent legs or trim the tip</td></tr>
<tr><td>Jumper broken inside</td><td>Insulation intact but no conduction, especially old wires</td><td>Continuity across the wire; try another wire</td></tr>
<tr><td>5 V applied to a 3.3 V pin</td><td>Chip/sensor gets hot or fails instantly</td><td>Read the module label; lesson 4.4 covers logic levels</td></tr>
<tr><td>Plugging/unplugging wires with power on</td><td>Momentary short, board resets, sometimes a damaged pin</td><td>Switch the power off before changing wires</td></tr>
</tbody>
</table>
<h4>3.1. Straddling the centre channel</h4>
<p>A DIP chip (dual in-line package — a case with two straight lines of pins) has two parallel lines of pins 0.3 inch apart. Pushed across the channel, each line falls into one half; each pin takes its own five-hole strip, so the other four holes of that strip are free to wire to that pin. Program 03 computes where each pin of the ATmega328P goes (28 pins; pin names from the PDIP pin table in the Microchip datasheet).</p>
<pre><code class="language-c">// pin names from the 28-pin PDIP table of the ATmega328P datasheet
static const char *PIN_NAME[29] = {"", "PC6/RESET", "PD0/RXD", "PD1/TXD", "PD2/INT0", "PD3/INT1", "PD4", "VCC", "GND",
    "PB6/XTAL1", "PB7/XTAL2", "PD5", "PD6", "PD7", "PB0", "PB1", "PB2", "PB3/MOSI", "PB4/MISO", "PB5/SCK",
    "AVCC", "AREF", "GND", "PC0/ADC0", "PC1/ADC1", "PC2/ADC2", "PC3/ADC3", "PC4/SDA", "PC5/SCL"};

// numbered counter-clockwise from the notch: pins 1..14 down the left side, 15..28 up the right side
static int pin_row(int pin) { return pin &lt;= 14 ? pin : 29 - pin; }      // row 1..14
static char pin_side(int pin) { return pin &lt;= 14 ? 'L' : 'R'; }</code></pre>
<pre><code class="language-c">// place the chip with pin 1 at column c0: left pins go into half a-e, right pins into half f-j
static void place(int c0, int pin, char *hole, int n) {
    int col = c0 + pin_row(pin) - 1;
    snprintf(hole, (size_t)n, "%c%d", pin_side(pin) == 'L' ? 'e' : 'f', col);
}</code></pre>
<div class="out">== ATmega328P PDIP-28, chân 1 cắm ở cột 5 ==
chân  tên          lỗ    cột
  1   PC6/RESET    e5     5
  7   VCC          e11   11
  8   GND          e12   12
  9   PB6/XTAL1    e13   13
 10   PB7/XTAL2    e14   14
 19   PB5/SCK      f14   14
 20   AVCC         f13   13
 21   AREF         f12   12
 22   GND          f11   11
 28   PC5/SCL      f5     5
 15   PB1          f18   18
 14   PB0          e18   18

== Hai chân ĐỐI DIỆN nhau qua rãnh có cùng cột nhưng KHÁC hàng 5 lỗ ==
  chân  1 (PC6/RESET) ở e5  |  chân 28 (PC5/SCL) ở f5  -&gt; khác nửa, KHÔNG thông nhau
  chân  2 (PD0/RXD) ở e6  |  chân 27 (PC4/SDA) ở f6  -&gt; khác nửa, KHÔNG thông nhau
  chân  3 (PD1/TXD) ở e7  |  chân 26 (PC3/ADC3) ở f7  -&gt; khác nửa, KHÔNG thông nhau

== Nếu cắm sai: cả hai hàng chân vào CÙNG một nửa (không vắt rãnh) ==
  chân  1 (PC6/RESET) và chân 28 (PC5/SCL) cùng hàng chỉ số 1 -&gt; cùng một hàng 5 lỗ -&gt; CHẬP
  chân  2 (PD0/RXD) và chân 27 (PC4/SDA) cùng hàng chỉ số 2 -&gt; cùng một hàng 5 lỗ -&gt; CHẬP</div>
<p>The VCC (7) and GND (8) pins sit side by side, and AVCC (20) and GND (22) are on the opposite side. A DIP chip plugged the wrong way (not across the channel) would put pin 1 and pin 28 in the same five-hole strip — RESET shorted to SCL — exactly as the last lines show. That is also why the channel is exactly 0.3 inch wide.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it matches the schematic but the LED stays dark" does not mean the code is wrong.</strong> Beginners often fix code for hours while a wire is one hole off. Rule: plugging faults come before code faults in the order of suspicion. If the circuit has never worked, check the wiring (power, continuity) first, then read the code.</p></div>
<h4>3.2. Debugging a circuit in five steps</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Power off, look</span><span class="lz-d">Compare the breadboard with the schematic wire by wire; look for off-by-one pins, reversed polarity, loose wires.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Continuity</span><span class="lz-d">In continuity mode: every net on the schematic must beep; two different nets must not.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Power on, measure voltage</span><span class="lz-d">Measure VCC to GND right at the chip pins: is it really 5 V or 3.3 V?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Bisect</span><span class="lz-d">Split the circuit in halves: which half works, which not? Narrow it down.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Only then the code</span><span class="lz-d">Once the hardware is right, suspect the software; try a minimal blink program first.</span></div>
</div>
<p>Step 2 is where beginners usually skip. A multimeter in continuity mode (lesson 1.5) beeps when two points are connected — do it on a circuit with <em>power off</em>. If you do not have a multimeter yet, you can build one out of the Arduino itself, right below.</p>

<h3>4. Build a continuity scanner from microcontroller pins</h3>
<p>The idea: drive one pin LOW, then see whether the other pins (with their pull-up resistors on) fall to LOW as well. A pin that follows is connected to it. This is how cheap cable testers work, and how a matrix keypad scans keys (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ir-keypad">IOT102 lesson 6.5, the 4×4 keypad</a>).</p>
<p><strong>Inside the chip.</strong> Each port pin of the ATmega328P has three main control bits: <code>DDRx</code> (direction: 1 = output, 0 = input), <code>PORTx</code> (writes the output level when the pin is an OUTPUT; when it is an INPUT, this bit switches the pull-up on/off), <code>PINx</code> (reads the level at the pin). According to the port-pin configuration table in the datasheet: <code>DDR=0, PORT=1</code> ⇒ input with the pull-up on (roughly 20–50 kΩ inside the chip); <code>DDR=1, PORT=0</code> ⇒ output low. That is why the sketch writes <code>digitalWrite(pin, LOW)</code> <em>before</em> <code>pinMode(pin, OUTPUT)</code>: while the pin is still an INPUT, <code>digitalWrite</code> clears the PORT bit (pull-up off), so switching to OUTPUT gives LOW immediately, with no short HIGH blip.</p>
<div class="callout danger"><p><strong>Use only on circuits with NO external power.</strong> A pin driven LOW is connected straight to GND through the chip: if that net happens to be tied to 5 V (a mistaken supply line), a short-circuit current flows through the pin and can damage it (absolute maximum 40 mA per pin, ATmega328P datasheet). The simulation in program 05 also catches this case. On a real circuit, unplug the external supply before scanning.</p></div>
<p>The core logic is written as a plain C function, with the hardware hidden behind three functions — so the same code runs on a computer (for testing) and on an Arduino. This is the habit of professional firmware writers:</p>
<pre><code class="language-c">// hardware layer: on Arduino these three call pinMode/digitalWrite/digitalRead; here a fake board
typedef struct {
    void (*drive_low)(int pin);   // pin becomes OUTPUT LOW
    void (*release)(int pin);     // pin back to INPUT_PULLUP
    int  (*read)(int pin);        // 0 = LOW, 1 = HIGH
} Hw;

// for each pin i: drive LOW, then see which other pin (with pull-up) follows it down to LOW
static int scan_pairs(const Hw *hw, const int *pins, int n, int out[][2]) {
    int found = 0;
    for (int i = 0; i &lt; n; i++) {
        hw-&gt;drive_low(pins[i]);
        for (int j = i + 1; j &lt; n; j++)
            if (hw-&gt;read(pins[j]) == 0) { out[found][0] = pins[i]; out[found][1] = pins[j]; found++; }
        hw-&gt;release(pins[i]);
    }
    return found;
}</code></pre>
<p>The <code>Hw</code> struct holds three <em>function pointers</em>: <code>hw->drive_low(5)</code> calls whatever function <code>Hw</code> points to. A two-line example: <code>void (*f)(int) = func_a; f(3);</code> calls <code>func_a(3)</code>; point it at <code>func_b</code> and the same line <code>f(3)</code> does something else. On Arduino we point at <code>digitalWrite</code> and friends; on the computer we point at a fake board:</p>
<pre><code class="language-c">// fake board: link[a][b] = 1 means pins a and b are connected (wire/button/bridge). Connections are transitive
#define NP 8
static int link_[NP][NP], driven = -1, tied5v[NP];
static int same_net(int a, int b) {
    int seen[NP] = {0}, stack[NP], sp = 0; stack[sp++] = a; seen[a] = 1;
    while (sp) { int x = stack[--sp]; if (x == b) return 1;
        for (int y = 0; y &lt; NP; y++) if (link_[x][y] &amp;&amp; !seen[y]) { seen[y] = 1; stack[sp++] = y; } }
    return 0;
}
static void f_low(int p) {
    driven = p;
    for (int q = 0; q &lt; NP; q++) if (tied5v[q] &amp;&amp; same_net(p, q)) printf("  !! chân %d bị kéo LOW trong khi lưới nối với 5V: NGẮN MẠCH qua chân vi điều khiển&#92;n", p);
}
static void f_rel(int p) { (void)p; driven = -1; }
static int  f_read(int p) { return (driven &gt;= 0 &amp;&amp; same_net(driven, p)) ? 0 : 1; }   // pull-up gives 1 if not connected</code></pre>
<div class="out">== Không nối gì ==
  không có cặp chân nào thông nhau

== Nút bấm giữ giữa chân 2 và 3 ==
  chân 2 &lt;-&gt; chân 3 thông nhau

== Thêm cầu thiếc 3-4 (bắc cầu 2-3-4) ==
  chân 2 &lt;-&gt; chân 3 thông nhau
  chân 2 &lt;-&gt; chân 4 thông nhau
  chân 3 &lt;-&gt; chân 4 thông nhau

== Chân 3 nối nhầm với đường 5V (chân 4 = 5V) ==
  !! chân 3 bị kéo LOW trong khi lưới nối với 5V: NGẮN MẠCH qua chân vi điều khiển
  !! chân 4 bị kéo LOW trong khi lưới nối với 5V: NGẮN MẠCH qua chân vi điều khiển
  chân 3 &lt;-&gt; chân 4 thông nhau</div>
<p>Four scenarios: nothing connected; a button between pins 2 and 3; a solder bridge added between 3 and 4 (a chain: 2–3–4 all connected, all three pairs reported); and pin 3 mistakenly tied to the 5 V line (the program warns of a short-circuit). The Arduino version (the 🔌 section below) does exactly the same on real hardware.</p>
<div class="note-ct">The same spirit as "test before deploying" in web work: write the logic as a pure function, test it with fake data, then run it in the "real environment". The difference is that a hardware fault has no stack trace — you have to build the tool that shows it.</div>

<h3>5. When you need to solder, and soldering-iron safety first</h3>
<p>You need to solder when: the circuit must survive vibration or large current (a breadboard is not firm enough), when a module ships with loose header strips that you must solder on yourself, or when you move a demo from a breadboard to a perfboard. This course does not make you solder right away; but you should know it, because once you have a real kit, sooner or later you will meet it. <strong>Safety is learned first, technique second.</strong></p>
<p>Generic illustration: iron resting in its stand, solder spool, tip cleaner, fume extractor, safety glasses, cutters, a board held in a clamp. You do not need everything at once, but you need at least an iron stand, safety glasses and ventilation.</p>
<div class="callout danger"><p><strong>The iron is very hot — and plugged into 220 V mains.</strong> The tip is hot enough to melt metal, burns in an instant, and <em>looks cool</em> right after switching off. The iron's cable plugs into the mains: a frayed cable, a cracked plug or damp conditions are all dangerous. If you have never soldered, do your first sessions <strong>with someone experienced</strong> (a teacher in the lab, a club), not alone.</p></div>
<table>
<thead><tr><th>Hazard</th><th>Why</th><th>Prevention</th></tr></thead>
<tbody>
<tr><td>Burns from the tip</td><td>The tip is hot; a hand brushes it or a cable snags</td><td>Always put the iron in its stand when not holding it; never at the table edge; keep the cable tidy; do not steady a hot board with your other hand — use a clamp</td></tr>
<tr><td>Flux fumes</td><td>The rosin in the solder core smokes when heated and irritates eyes and lungs</td><td>Work somewhere ventilated; a fume extractor or at least a fan blowing fumes away from your face; do not lean over the joint</td></tr>
<tr><td>Lead (leaded solder)</td><td>Lead is a toxic metal if swallowed or inhaled</td><td>No eating, drinking or smoking while soldering; wash hands thoroughly afterwards; prefer lead-free solder when you have the choice</td></tr>
<tr><td>Solder splashes and flying leg clippings (cut component legs)</td><td>Hot solder spits on contact with moisture; clipped legs fly off the cutters</td><td>Wear safety glasses; cover the clipping with your hand; never solder a wet board</td></tr>
<tr><td>Fire</td><td>A hot iron touches paper, plastic, cloth</td><td>Clear desk; keep a damp cloth or a water bottle well away from the socket and the iron&#39;s cable — never spray water on an iron that is plugged in; if something catches fire, unplug the iron first, then put it out; unplug when you finish or leave</td></tr>
<tr><td>220 V mains</td><td>Frayed iron cable, damaged plug, damp socket</td><td>Check the cable before plugging in; dry socket; never open the iron while plugged in</td></tr>
<tr><td>Static electricity (ESD)</td><td>Sensitive chips are quietly damaged by static charge you cannot see</td><td>Touch a grounded metal object before handling chips; keep chips in anti-static bags until you fit them</td></tr>
</tbody>
</table>
<p><strong>If you get a minor burn:</strong> cool the burn under cool running water for several minutes (no ice, no toothpaste, no oil), remove rings/bracelets near it, and see a medical facility if the burn is wide, deep, has big blisters, or is on the face or hands. This is general first aid, not a substitute for a doctor.</p>
<div class="callout warn"><p><strong>Two kinds of solder.</strong> Leaded solder of the Sn63/Pb37 kind (63% tin, 37% lead by weight) melts at about 183 °C and is easier to work; set the iron to roughly 300–350 °C. Lead-free solder of the SAC305 kind (tin–silver–copper) melts at about 217–220 °C, so it needs more heat (iron set to roughly 350–380 °C) and wets a little less willingly; many products sold today must use lead-free solder because lead is restricted (the EU RoHS directive applies from 1 July 2006, with some exemptions). For a beginner teaching themselves at home, leaded is easier to solder but more toxic to handle; weigh it, and always wash your hands.</p></div>

<h3>6. Soldering step by step, and what is inside a joint</h3>
<p>The core principle: <strong>heat goes into both parts to be joined (the component leg and the copper pad), then solder flows into the hot spot.</strong> You do <em>not</em> melt solder and paint it on like paint.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Prepare</span><span class="lz-d">Iron in its stand, tip clean (wipe on brass wool or a damp sponge) and <strong>tinned</strong> (see the box below), temperature set (300–350 °C leaded, 350–380 °C lead-free), board clamped, component seated.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Heat both</span><span class="lz-d">Touch the tip where the leg and the pad meet, for around one to a few seconds. The thin film of solder on the tip carries heat across.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Feed solder to the joint</span><span class="lz-d">Bring the solder wire to the leg–pad junction (not to the tip); the solder flows around the leg.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Remove solder, then the iron</span><span class="lz-d">Just enough: solder covers the pad and hugs the leg. Pull the iron away along the leg.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Hold still while it cools</span><span class="lz-d">Do not blow on it or shake the board while the solder sets; then clip the extra leg with cutters, wearing glasses.</span></div>
</div>
<div class="callout warn"><p><strong>Temperature and tinning.</strong> Set the iron to about <strong>300–350 °C for leaded solder</strong> and about <strong>350–380 °C for lead-free</strong> (many irons have a dial or a display; a fixed-power iron without control is usually fine for leaded solder but runs hot). <strong>Too cool</strong>: the solder turns pasty and freezes before it wets the metal — a cold joint. <strong>Too hot</strong>: the flux burns away and smokes, the copper pad can lift off the board, and the component can be damaged. <strong>Tinning the tip</strong> means melting a thin shiny layer of fresh solder onto the clean tip before you start (and re-tinning after wiping): the liquid film carries heat from the tip into the joint much better than a dry tip, which touches only at a few points. Do not leave a hot iron sitting idle for long — a tip with no solder on it oxidises (turns black and stops accepting solder); when you pause, put solder on the tip and set the iron in its stand, and switch it off or turn the temperature down if you leave for more than a few minutes.</p></div>
<p><strong>Why exactly this way?</strong> Solder sticks only to metal that is <em>clean and hot enough</em>. The flux (usually inside the solder wire core) cleans the thin oxide film from the copper and the leg so the solder can wet them. If you just smear solder on a spot that is not hot enough, it freezes on the surface without bonding to the metal — that is a cold joint.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Component leg</span><span class="lz-v">Metal (often tin-plated) passing through the hole of the board.</span></div>
<div class="lz-layer"><span class="lz-k">Solder (the joint)</span><span class="lz-v">Molten alloy that hugs the leg in a concave cone (like the foot of Mount Fuji) and spreads over the pad.</span></div>
<div class="lz-layer"><span class="lz-k">Thin alloy layer at the boundary</span><span class="lz-v">Where solder meets copper, a very thin alloy layer forms — the "real bond", not glue. It forms only when hot enough.</span></div>
<div class="lz-layer"><span class="lz-k">Copper pad</span><span class="lz-v">The copper ring around the hole on the board; connected to a track.</span></div>
<div class="lz-layer"><span class="lz-k">Board (substrate)</span><span class="lz-v">Heat-resistant insulating material; too hot or too long can make the pad lift.</span></div>
</div>
<p><strong>Inside a joint.</strong> Solder does not "stick" like glue: when hot enough, it soaks into the surface of the copper and forms a very thin alloy layer between the two metals. That layer is the conducting, load-bearing bond. Solder too briefly and this layer does not form (a cold joint); solder too long and the board, the pad or the component itself gets overheated.</p>
<h4>6.1. Undoing a bad joint</h4>
<p>Soldered wrong? Do not keep piling on more solder. Use a <strong>desoldering pump</strong> or <strong>desoldering braid</strong> (wick): heat the joint and pull the excess solder away, then solder again. The component leg comes out when no solder holds it.</p>
<h4>6.2. Order of soldering on a perfboard</h4>
<p>Solder low parts first (resistors, diodes), then taller ones (capacitors, headers, IC sockets). Flip the board, solder from the underside, clip the extra legs. Use a <strong>socket</strong> for big ICs: if the IC fails you swap it without resoldering — and you avoid heating the chip while soldering.</p>

<h3>7. Good joints and bad joints</h3>
<table>
<thead><tr><th>Joint</th><th>What it looks like</th><th>Cause and consequence</th></tr></thead>
<tbody>
<tr><td><strong>Good</strong></td><td>Shiny (with leaded solder; lead-free may look slightly duller), concave cone, covers the pad, the leg outline visible</td><td>Enough heat, enough solder: a stable electrical connection that survives vibration</td></tr>
<tr><td><strong>Cold / dry joint</strong></td><td>Dull, grainy, cracked; or solder in a round ball that does not hug the leg</td><td>Not enough heat or disturbed while setting: a poor connection, an <em>intermittent</em> fault that is hard to find</td></tr>
<tr><td><strong>Solder bridge</strong></td><td>Solder joins two nearby pads/pins</td><td>Too much solder or pins too close: shorts the two pins (a 2.54 mm header is already at risk)</td></tr>
<tr><td><strong>Too much solder</strong></td><td>A round blob hiding the leg</td><td>You cannot inspect underneath; easily hides faults</td></tr>
<tr><td><strong>Too little solder</strong></td><td>Does not cover the pad, leg outline exposed</td><td>A weak joint that cracks under vibration</td></tr>
<tr><td><strong>Lifted pad</strong></td><td>The copper ring is raised off the board</td><td>Soldered too hot/too long, or pulled hard; very difficult to repair</td></tr>
</tbody>
</table>
<p>Program 04 turns the table above into a rule table in C (no measurements, only observations) and adds a continuity check of an 8-pin strip to find bridges:</p>
<pre><code class="language-c">// visual observation -&gt; verdict. No measurements: this is a RULE TABLE, like visual inspection
typedef struct {
    int shiny;        // surface shiny
    int concave;      // solder forms a concave cone around the lead
    int wets_pad;     // solder spreads over the pad
    int wets_lead;    // solder climbs the component lead
    int blob;         // round blob, too much solder, lead hidden
    int touches_next; // touches the neighbouring pad/lead
} Joint;

static const char *judge(const Joint *j) {
    if (j-&gt;touches_next)                    return "XẤU: cầu thiếc (bridge) -&gt; chập hai chân";
    if (!j-&gt;wets_pad || !j-&gt;wets_lead)      return "XẤU: thiếc không dính một bên (dry joint) -&gt; hở hoặc chập chờn";
    if (!j-&gt;shiny)                          return "NGHI: bề mặt xỉn, sần (cold joint) -&gt; làm lại";
    if (j-&gt;blob)                            return "XẤU: thừa thiếc, che mất chân -&gt; không kiểm được, dễ ẩn lỗi";
    if (!j-&gt;concave)                        return "NGHI: thiếu thiếc hoặc hình không lõm -&gt; bổ sung/ làm lại";
    return "TỐT: bóng, lõm, dính cả pad lẫn chân";
}</code></pre>
<pre><code class="language-c">// an 8-pin header soldered into pads; a bridge joins two adjacent pins. Test continuity of each pair
static int parent[8];
static int find(int x) { while (parent[x] != x) x = parent[x]; return x; }
static void bridge_scan(const int *bridges, int nb) {
    for (int i = 0; i &lt; 8; i++) parent[i] = i;
    for (int i = 0; i &lt; nb; i++) parent[find(bridges[i])] = find(bridges[i] + 1);   // bridges[i] joins pin i and i+1
    int hits = 0;
    for (int a = 0; a &lt; 8; a++)
        for (int b = a + 1; b &lt; 8; b++)
            if (find(a) == find(b)) { printf("  thông mạch giữa chân %d và chân %d -&gt; BÁO LỖI (hai chân này không được nối)&#92;n", a + 1, b + 1); hits++; }
    if (!hits) printf("  không cặp chân nào thông nhau: đạt&#92;n");
}</code></pre>
<div class="out">== Chẩn đoán mối hàn từ quan sát ==
  1 mối hàn đẹp =&gt; TỐT: bóng, lõm, dính cả pad lẫn chân
  2 xỉn, sần (nghi nguội) =&gt; NGHI: bề mặt xỉn, sần (cold joint) -&gt; làm lại
  3 thiếc vón cục =&gt; XẤU: thiếc không dính một bên (dry joint) -&gt; hở hoặc chập chờn
  4 chỉ dính pad =&gt; XẤU: thiếc không dính một bên (dry joint) -&gt; hở hoặc chập chờn
  5 thừa thiếc =&gt; XẤU: thừa thiếc, che mất chân -&gt; không kiểm được, dễ ẩn lỗi
  6 chạm pad bên cạnh =&gt; XẤU: cầu thiếc (bridge) -&gt; chập hai chân

== Kiểm thông mạch dãy 8 chân, không có cầu thiếc ==
  không cặp chân nào thông nhau: đạt

== Có cầu thiếc giữa chân 3-4 và chân 4-5 ==
  thông mạch giữa chân 3 và chân 4 -&gt; BÁO LỖI (hai chân này không được nối)
  thông mạch giữa chân 3 và chân 5 -&gt; BÁO LỖI (hai chân này không được nối)
  thông mạch giữa chân 4 và chân 5 -&gt; BÁO LỖI (hai chân này không được nối)</div>
<p>Two takeaways: (1) when a joint touches the neighbouring pad, a short follows; (2) bridges chain: bridges at 3–4 and 4–5 make pins 3, 4 and 5 all connected — three pairs flagged. For 2.54 mm headers, use the multimeter's continuity mode to check each neighbouring pair.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a joint that looks "stuck" but does not conduct.</strong> A round ball of solder sits on the pad, touching the leg but not soaked into either: it looks finished, but a light touch opens it. How to avoid it: see that the solder hugs the leg and covers the pad (a concave cone), then test continuity; once it is cold and unpowered, nudge the part with tweezers to see whether it moves.</p></div>

<h3>8. A real story: tin whiskers and why lead-free worries people</h3>
<p>When the EU began applying the RoHS directive (in force from 1 July 2006), the electronics industry moved heavily to lead-free soldering. A technical worry came with it: <strong>tin whiskers</strong> — extremely thin metal filaments that can grow from the surface of pure tin over time and short two nearby points. NASA keeps a page collecting failures attributed to tin whiskers. A frequently cited example is the Galaxy IV satellite (control lost on 19 May 1998): the operator blamed tin whiskers, while some scientists proposed another cause (high-energy electrons), so the exact cause is <em>still debated</em>. The lesson does not depend on who is right: <strong>a circuit can fail because of its joint materials long after you have left the soldering bench.</strong></p>
<p><strong>Prevention (at manufacturer level):</strong> choose suitable plating and alloys, apply protective conformal coating correctly, and inspect under a microscope. For you building a project: you need not worry about tin whiskers, but remember that "works today" is not "works in five years". Reference: <a href="https://nepp.nasa.gov/whisker/failures/" target="_blank" rel="noopener">NASA NEPP — Tin Whisker failures</a>.</p>

<h3>🔌 Try it in a simulator</h3>
<p><strong>(a) Tinkercad Circuits — a real breadboard like the IOT102 lab.</strong> Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> (needs a free Autodesk account — you may already have one from IOT102). Create a new circuit, drag in an Arduino UNO, a small breadboard, an LED and a 220 Ω resistor. Build circuit A of program 01 exactly:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>Wire 1</td><td>UNO pin 13</td><td>⇒ breadboard hole a3</td></tr>
<tr><td>Resistor 220 Ω</td><td>one end</td><td>⇒ hole c3</td></tr>
<tr><td>Resistor 220 Ω</td><td>other end</td><td>⇒ hole c8</td></tr>
<tr><td>Red LED</td><td>anode (long leg)</td><td>⇒ hole d8</td></tr>
<tr><td>Red LED</td><td>cathode</td><td>⇒ hole d12</td></tr>
<tr><td>Wire 2</td><td>hole a12</td><td>⇒ GND rail (bottom)</td></tr>
<tr><td>Wire 3</td><td>UNO GND</td><td>⇒ GND rail (bottom)</td></tr>
</tbody>
</table>
<p>Paste a minimal blink sketch (<code>pinMode(13, OUTPUT); digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500);</code> in <code>loop</code>) and press Start Simulation. (Count columns by the numbers printed along the board edge and rows by the letters a–j if the board shows them; otherwise count from the corner.) <strong>You will see:</strong> the LED blinks with a one-second period. Then create the fault of circuit B: move the LED cathode to e8 (the same column as the anode d8) — the LED stops lighting although the code did not change. Create the fault of circuit C: move one resistor leg to column 9 — the circuit is open and the LED stays off. (Tinkercad's display may differ between versions; what never changes is the five-hole column rule.)</p>
<p><strong>(b) Wokwi — a continuity scanner with an Arduino.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO</a> (a new project runs immediately, no login needed). Add two pushbuttons and wire them <em>diagonally</em> to be sure (the two legs on one side of a button are always connected inside; the diagonal leg is the one that goes through the button):</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>Pushbutton SW1</td><td>upper-left leg</td><td>⇒ UNO pin <code>2</code></td></tr>
<tr><td>Pushbutton SW1</td><td>lower-right leg (diagonal)</td><td>⇒ UNO pin <code>3</code></td></tr>
<tr><td>Pushbutton SW2</td><td>upper-left leg</td><td>⇒ UNO pin <code>3</code></td></tr>
<tr><td>Pushbutton SW2</td><td>lower-right leg (diagonal)</td><td>⇒ UNO pin <code>4</code></td></tr>
</tbody>
</table>
<p><strong>Holding two buttons at once.</strong> The mouse can hold only one button at a time, so give each button a keyboard shortcut: in the <code>diagram.json</code> tab, add a <code>key</code> attribute to each pushbutton (Wokwi documents this attribute for <code>wokwi-pushbutton</code>):</p>
<pre><code class="language-json">{ "type": "wokwi-pushbutton", "id": "btn1", "attrs": { "key": "1" } }
{ "type": "wokwi-pushbutton", "id": "btn2", "attrs": { "key": "2" } }</code></pre>
<p>Start the simulation, click once on the circuit area so it has keyboard focus, then hold <code>1</code> and <code>2</code> together — both buttons stay pressed while the keys are down. <em>Fallback if the shortcut does not work in your browser:</em> hold SW1 with the mouse and add one extra jumper wire from UNO pin <code>3</code> to pin <code>4</code> (a hand-made "solder bridge"); the result is the same three pairs. Delete the extra wire afterwards.</p>
<p>Paste this sketch into <code>sketch.ino</code>, press Start, and open the Serial Monitor:</p>
<pre><code class="language-cpp">const uint8_t PINS[] = {2, 3, 4, 5};
const uint8_t N = sizeof(PINS) / sizeof(PINS[0]);

void setup() {
  Serial.begin(9600);
  for (uint8_t i = 0; i &lt; N; i++) pinMode(PINS[i], INPUT_PULLUP);   // on-chip pull-up ~20-50 kOhm
}

void loop() {
  uint8_t found = 0;
  for (uint8_t i = 0; i &lt; N; i++) {
    digitalWrite(PINS[i], LOW);        // pin is INPUT: writing LOW disables the pull-up, avoids a HIGH blip
    pinMode(PINS[i], OUTPUT);          // now actually drive it LOW
    for (uint8_t j = i + 1; j &lt; N; j++) {
      if (digitalRead(PINS[j]) == LOW) {   // the other pin follows -&gt; a path exists
        Serial.print("THONG: D"); Serial.print(PINS[i]);
        Serial.print(" &lt;-&gt; D"); Serial.println(PINS[j]);
        found++;
      }
    }
    pinMode(PINS[i], INPUT_PULLUP);
  }
  if (!found) Serial.println("khong co cap nao thong");
  delay(500);
}</code></pre>
<p>(This part runs on Wokwi/real board — see 🔌; the logic is the same as program 05 above, the same scanning algorithm.)</p>
<div class="callout ok"><p><strong>You will see:</strong> the Serial Monitor prints the line <code>khong co cap nao thong</code> every half second. Click and hold SW1: <code>THONG: D2 &lt;-&gt; D3</code> appears. Hold both SW1 and SW2 (keys <code>1</code> + <code>2</code>, or SW1 plus the extra wire D3–D4): three lines <code>D2 &lt;-&gt; D3</code>, <code>D2 &lt;-&gt; D4</code>, <code>D3 &lt;-&gt; D4</code> — exactly like the "solder bridge chain" scenario of program 05. (If Wokwi's button looks different from the description, read the pin labels in the properties box; what matters is to press a button that links two pins.)</p></div>
<p>Also try <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>: draw a 5 V source, a 220 Ω resistor and an LED in series; then insert an extra 100 Ω resistor in series (simulating a poor contact) and watch the current drop. Compare with the table of program 02 (the current differs a little because Falstad uses its own LED forward voltage).</p>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a C compiler (<code>cc</code> or <code>gcc</code>); Mac/Linux usually have one, on Windows use MSYS2/MinGW or WSL. From the project root:</p>
<pre><code class="language-bash">cd chay/emb-4-2-breadboard-han
cc -std=c11 -Wall -O2 -o 01-breadboard-luoi 01-breadboard-luoi.c -lm &amp;&amp; ./01-breadboard-luoi
cc -std=c11 -Wall -O2 -o 02-tiep-xuc 02-tiep-xuc.c -lm &amp;&amp; ./02-tiep-xuc
cc -std=c11 -Wall -O2 -o 03-chan-dip 03-chan-dip.c -lm &amp;&amp; ./03-chan-dip
cc -std=c11 -Wall -O2 -o 04-moi-han 04-moi-han.c -lm &amp;&amp; ./04-moi-han
cc -std=c11 -Wall -O2 -o 05-quet-thong-mach 05-quet-thong-mach.c -lm &amp;&amp; ./05-quet-thong-mach</code></pre>
<p>The results match the black boxes above (they are real output copied from the <code>.txt</code> files in the same folder). Changing the data and running again is the fastest way to learn; the 🧪 section below has concrete experiments.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Breadboard for ideas, PCB for products.</strong> Engineers build a quick proof of concept on a breadboard or a development board, then move to a PCB for the real version. Nobody ships a product on a breadboard.</li>
<li><strong>Bring-up (starting a new board for the first time).</strong> When a new PCB arrives, people switch on with a <em>current limit</em>, measure the supply rails with a multimeter/oscilloscope before letting the chip run, check continuity where a short is suspected, and only then load firmware. Many faults are caught at that rail-measuring step.</li>
<li><strong>Soldering to standards.</strong> Production joint quality is judged by IPC standards (such as IPC-A-610 on acceptability criteria and J-STD-001 on soldering requirements). Factories use reflow ovens for surface-mount (SMD) parts, wave soldering for through-hole parts, and inspect by eye, microscope or automated optical inspection machines; BGAs are checked by X-ray. Hand soldering is for repair and prototypes.</li>
<li><strong>Static (ESD) control.</strong> Work areas have mats, grounded wrist straps and anti-static bags; there is a standard of its own for ESD control programmes.</li>
<li><strong>Versions and documentation.</strong> Each board has a revision (Rev A, B…), an assembly guide and a bill of materials (BOM, lesson 4.1). When a board is fixed with bodge wires (rework), the fault is recorded so the next PCB revision fixes it properly.</li>
<li><strong>Safety procedures.</strong> Soldering areas have fume extraction, glasses and training before you may use them; mains work is done only by qualified people.</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>"On a breadboard, why are e8 and f8 not connected although they are next to each other?"</strong> — The centre channel has no metal: the a–e half and the f–j half of the same column are two separate clips. The channel is designed so a DIP chip can straddle it without shorting opposite pins.</li>
<li><strong>"A circuit worked, then suddenly stopped; tapping it makes it work again — what do you suspect?"</strong> — A loose contact (worn clip, shallow leg, a wire broken inside) or a cold solder joint. Check continuity net by net, swap wires, reseat legs, and look at the joints under a magnifier.</li>
<li><strong>"Can you power a motor from a breadboard rail?"</strong> — Better not: large current through spring contacts gives voltage drop, heat and flakiness; use a separate supply, drive the motor with a transistor/MOSFET and share the ground (lessons 3.4, 1.4). Also mention that a breadboard is not suitable for very fast signals.</li>
</ol>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li><strong>Lesson 4.1</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">Schematics</a>): "net" and netlist — the breadboard is where you create nets by hand.</li>
<li><strong>Lesson 1.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">Measuring safely</a>): the multimeter continuity mode.</li>
<li><strong>Lesson 2.4</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">Diodes and LEDs</a>): polarity when plugging in.</li>
<li><strong>Lesson 4.3</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">Simulating circuits</a>) teaches checking a circuit before plugging; <strong>lesson 4.4</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Logic levels</a>) explains floating pins and pull-ups; <strong>lesson 4.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">PCB with KiCad</a>) is the next step after perfboard.</li>
<li><strong>Lesson 5.2</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Registers</a>): <code>DDRx/PORTx/PINx</code> from section 4 go deeper there.</li>
<li><strong>IOT102:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">lesson 3.1</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">lesson 3.2</a>; <a href="/courses/computer-organization-and-architecture">CEA201</a> for why an I/O port is a set of bits.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-breadboard-luoi</code>. Open <code>01-breadboard-luoi.c</code>; in the <code>pg</code> array change the LED leg <code>"d12"</code> to <code>"d13"</code>, predict which line reports OPEN, then run. Afterwards change the call <code>check("D'…", 1, …)</code> to parameter <code>0</code> and confirm the LED lights again.</li>
<li>In <code>02-tiep-xuc.c</code> add the values <code>0.5</code> and <code>5.0</code> to the <code>rcs</code> array, predict the LED current, then run; find the Rc that leaves about half the current of Rc = 0 (hint: the current is inversely proportional to R + Rc).</li>
<li>In <code>03-chan-dip.c</code> change <code>c0</code> to 1 and then 20; look at the largest column printed and compare it with the model's 30 columns (the largest column is <code>c0 + 13</code>).</li>
<li>In <code>04-moi-han.c</code> add an element to <code>cases</code> describing a joint that is "shiny, concave, wets pad and lead but has too much solder" and predict the verdict before running; change the <code>br</code> array to <code>{0}</code> with <code>nb = 1</code> for a single bridge between pins 1 and 2 (indices start at 0).</li>
<li>Build circuit A in Tinkercad (table 🔌 a) and create faults B and C; then build the continuity scanner in Wokwi (table 🔌 b) and press both buttons.</li>
</ol>
<p><strong>Done when:</strong> (a) you can explain why circuit B in program 01 has a "shorted" LED although no wire is wrong in the circuit sense; (b) the Wokwi Serial Monitor shows exactly three pairs when both buttons are held (keys 1 + 2, or SW1 plus the extra D3–D4 wire); (c) you can write the five debugging steps in order without looking; (d) you can name at least four soldering hazards and how to prevent each.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Breadboard</span><span class="v">A plastic board with a 2.54 mm hole grid, with metal clips underneath joining groups of holes.</span></div>
<div class="kv"><span class="k">Power rail</span><span class="v">A strip of holes along the board edge, used for supply and GND; some boards split it halfway.</span></div>
<div class="kv"><span class="k">Jumper wire</span><span class="v">A short wire joining two holes; solid-core for breadboards, Dupont with connectors for headers.</span></div>
<div class="kv"><span class="k">DIP (dual in-line package)</span><span class="v">A chip case with two parallel lines of through-hole pins; straddles the centre channel of a breadboard.</span></div>
<div class="kv"><span class="k">Solder</span><span class="v">A low-melting alloy that joins a component leg to a pad; also the verb "to solder".</span></div>
<div class="kv"><span class="k">Flux</span><span class="v">A compound that cleans oxide so solder can wet the metal; usually inside the solder wire core.</span></div>
<div class="kv"><span class="k">Cold joint</span><span class="v">A joint with too little heat or disturbed while setting: dull, grainy, conducts intermittently.</span></div>
<div class="kv"><span class="k">Bridge</span><span class="v">Solder joining two nearby pads/pins by mistake, causing a short.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A breadboard connects by five-hole columns (upper half a–e, lower half f–j) and by lengthwise rails; the centre channel does not join the halves, so a DIP chip straddling it does not short.</li>
<li>Common plugging mistakes: off-by-one column, both legs in one strip, split rail, forgotten common ground, reversed polarity, IC backwards; check by eye, continuity, voltage, and only then suspect code.</li>
<li>A wire's resistance is nearly zero; the resistance of a contact is the problem — so a breadboard suits only small currents and slow signals.</li>
<li>Soldering: heat both leg and pad, feed solder into the hot spot, remove solder then the iron, hold still while it cools; a good joint is shiny, concave and hugs the leg.</li>
<li>Iron safety: a stand, glasses, ventilation, avoid lead, wash hands, static, and 220 V mains is not touched without supervision.</li>
<li>The same "pull one pin down and see which pin follows" algorithm runs both on a computer (testing) and on an Arduino (continuity scanning).</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Use a Breadboard</span><span class="lc-sub">Illustrated guide to strips, rails and common mistakes; read it for extra practice.</span></span>
</a>
<a class="link-card" href="https://learn.adafruit.com/adafruit-guide-excellent-soldering" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Adafruit — Guide to Excellent Soldering</span><span class="lc-sub">Step-by-step soldering guide with photos: choosing tools, soldering well, good and bad joints.</span></span>
</a>
<a class="link-card" href="https://nepp.nasa.gov/whisker/failures/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NASA NEPP — Tin whisker failures</span><span class="lc-sub">A collection of failures attributed to tin whiskers; read it to see bad joints in the real world.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">A virtual breadboard like the IOT102 KIT; create plugging faults and find them to train your eye.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Documentation for the Arduino/ESP32 simulator: how to add parts and wire them for the 🔌 section.</span></span>
</a>
<div class="callout warn"><p><strong>Safety.</strong> The whole lesson runs on your computer and in simulators, so nothing here is dangerous. When you have a real kit and iron: work with someone used to soldering, wear glasses, ventilate, rest the iron in its stand. 220 V mains is not touched without supervision; mains circuits go through an isolated relay module or are simulated only. LiPo batteries are never shorted or soldered directly onto their terminals; protect chips from static.</p></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Breadboard và hàn mạch</span>
<h2>Breadboard nối các lỗ bằng những kẹp kim loại giấu bên dưới, còn mối hàn nối bằng thiếc ngấm vào đồng — biết lỗ nào thông với lỗ nào và mối hàn nào đáng tin là gỡ được phần lớn các lần "mạch đúng sơ đồ mà không chạy"</h2>
<p class="lead">Bài 4.1 dạy bạn đọc sơ đồ nguyên lý: chân nào nối chân nào. Bài này biến sơ đồ thành mạch thật. Bạn sẽ hiểu <strong>bên trong breadboard</strong> (bảng cắm không cần hàn) nối các lỗ ra sao, vì sao dây cắm lỏng làm mạch chập chờn, những <strong>lỗi cắm</strong> người mới nào cũng gặp, rồi tới <strong>hàn</strong> (solder): mối hàn tốt trông thế nào, mối hàn xấu hỏng ra sao và <strong>an toàn với mỏ hàn</strong>. Mọi thứ có thể luyện trên máy tính: bạn chạy thật năm chương trình C nhỏ (mô hình breadboard, điện trở tiếp xúc, chân DIP, chẩn đoán mối hàn, quét thông mạch) và thử trên mô phỏng — chưa cần kit.</p>

<h3>0. Vì sao cần: từ sơ đồ ra mạch thật</h3>
<p><strong>Liên tưởng đời thường.</strong> Sơ đồ nguyên lý như bản vẽ ngôi nhà. Breadboard giống bộ Lego: ghép nhanh, tháo ra làm lại được, nhưng không dùng để ở lâu. Mạch hàn giống nhà xây xi măng: chắc, bền, nhưng muốn sửa phải "đục tường". Người làm điện tử luôn đi từ Lego sang xi măng: thử trước, chốt rồi mới hàn.</p>
<p>Bạn đã gặp breadboard ở IOT102: ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Đã học ở IOT102 bài 3.1</a> nói cắm chân vào cùng một dải năm lỗ để nối (bài này gọi dải đó là một <em>cột</em>, một nửa) và hai ray nguồn. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Bài 2.3</a> cho bạn dựng mạch ảo trên Tinkercad. Ở đây ta đi sâu: <em>vì sao</em> nó nối như vậy, <em>bên trong</em> có gì, lỗi thật thế nào, và bước tiếp theo (hàn) mà IOT102 không dạy.</p>
<ul>
<li><strong>Lab IOT102:</strong> bạn mượn KIT Arduino ở thư viện — breadboard trong KIT đã qua tay nhiều người, lỗ có thể lỏng, dây có thể đứt ngầm. Ảnh mạch bạn bè gửi hỏi "sao không chạy" thường chỉ là một dây lệch một lỗ.</li>
<li><strong>Đồ án nhóm:</strong> cả nhóm dựng một mạch trên breadboard rồi vận chuyển tới buổi bảo vệ — dây rung là mạch ngắt. Biết vài mẹo cắm chắc và biết hàn lên perfboard (bảng mạch đục lỗ) là điểm cộng khi demo.</li>
<li><strong>Đi làm (kể cả OJT):</strong> nếu có lúc bạn vào phòng thí nghiệm phần cứng, người ta đưa board và bảo "kiểm tra xem có chập không" — bài này giúp bạn không lúng túng.</li>
</ul>
<p>Có ba cách dựng mạch, mỗi cách một mục đích:</p>
<table>
<thead><tr><th>Cách dựng</th><th>Ưu</th><th>Nhược</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><strong>Breadboard</strong> (bảng cắm)</td><td>Không hàn, sửa trong vài giây</td><td>Tiếp xúc lỏng, dòng nhỏ, không hợp tín hiệu rất nhanh</td><td>Thử ý tưởng, học, mạch tạm</td></tr>
<tr><td><strong>Perfboard / stripboard</strong> (bảng đục lỗ)</td><td>Hàn là chắc, rẻ, làm một cái duy nhất</td><td>Đi dây tay, dễ nhầm; sửa mất công</td><td>Bản demo bền, mạch đơn giản làm vài cái</td></tr>
<tr><td><strong>PCB</strong> (mạch in)</td><td>Đẹp, chắc, làm số lượng lớn</td><td>Phải thiết kế, đặt làm (bài 4.5)</td><td>Sản phẩm thật</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sơ đồ + mô phỏng</span><span class="lz-d">Bài 4.1 và 4.3: mạch đúng trên giấy và trên máy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Breadboard</span><span class="lz-d">Cắm thử, đo, sửa — bài này, mục 1 đến 4.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Perfboard / hàn</span><span class="lz-d">Chốt thiết kế, hàn cho bền — mục 5 đến 8.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">PCB</span><span class="lz-d">Tự vẽ bằng KiCad rồi đặt làm — bài 4.5.</span></div>
</div>
<p>Tên "breadboard" (bảng bánh mì) đến từ thời radio nghiệp dư: người ta bắt linh kiện lên tấm gỗ cắt bánh mì thật để thử mạch. Tên cũ còn lại, tấm gỗ thì đã thành nhựa.</p>

<h3>1. Bên trong breadboard: cột năm lỗ, rãnh giữa và ray nguồn</h3>
<p>Nhìn mặt trên chỉ thấy lưới lỗ. Bí mật nằm <strong>bên dưới</strong>: mỗi nhóm lỗ có một thanh kim loại đàn hồi (kẹp) nằm dưới mặt nhựa. Khi bạn cắm chân linh kiện vào, kẹp ôm lấy chân và nối điện cho mọi lỗ dùng chung kẹp đó. Khoảng cách giữa hai lỗ là <strong>2,54 mm</strong> (0,1 inch) — đúng bằng khoảng cách chân của hầu hết linh kiện xuyên lỗ và header.</p>
<p><strong>Cách gọi dùng xuyên suốt bài:</strong> <em>số</em> (1–30) là <strong>cột</strong>; <em>chữ</em> (a–j) là <strong>hàng</strong>. Mỗi cột có <strong>hai nhóm năm lỗ</strong>: a–e (nửa trên) và f–j (nửa dưới). Vậy "cột 8 nửa trên" là năm lỗ a8, b8, c8, d8, e8 — một kẹp kim loại nối chúng. Các lỗ cùng hàng (ví dụ a8 và a9) nằm ở hai cột khác nhau và <em>không</em> nối với nhau.</p>
<p>Ảnh trên là minh hoạ chung (không phải một mẫu breadboard cụ thể): dưới mỗi nhóm năm lỗ (một cột, một nửa) có một kẹp kim loại; hai dải dài chạy dọc mép là ray nguồn; rãnh giữa không có kim loại. Đoạn văn này đứng riêng cũng đủ nghĩa.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ray T+ và T− (mép trên)</span><span class="lz-v">Mỗi ray là một dải dài nối hết các lỗ trong dải — thường in vạch đỏ (+) và xanh/đen (−). Dùng cho 5 V/3,3 V và GND.</span></div>
<div class="lz-layer"><span class="lz-k">Nửa trên: a, b, c, d, e</span><span class="lz-v">Mỗi cột có năm lỗ a–e nối chung một kẹp. Cột 8 nửa trên: a8 = b8 = c8 = d8 = e8.</span></div>
<div class="lz-layer"><span class="lz-k">Rãnh giữa (hàng e và hàng f cách nhau 7,62 mm)</span><span class="lz-v">Không có kim loại bên dưới: nửa trên và nửa dưới KHÔNG thông nhau. Vừa khít vi mạch DIP vắt ngang.</span></div>
<div class="lz-layer"><span class="lz-k">Nửa dưới: f, g, h, i, j</span><span class="lz-v">Mỗi cột năm lỗ f–j nối chung một kẹp, tách biệt với nửa trên cùng số cột.</span></div>
<div class="lz-layer"><span class="lz-k">Ray B+ và B− (mép dưới)</span><span class="lz-v">Hai ray nữa. Trên một số bảng lớn, ray bị ngắt đôi ở giữa — xem bẫy bên dưới.</span></div>
</div>
<p><strong>Ba quy tắc cần thuộc:</strong></p>
<ol>
<li><strong>Cùng cột, cùng nửa ⇒ thông.</strong> Cột 8 nửa trên (a8 đến e8) là một <em>lưới</em> (net). Đây chính là khái niệm "lưới" ở bài 4.1: breadboard là nơi bạn tạo lưới bằng cách cắm chung một cột (một nửa).</li>
<li><strong>Rãnh giữa chặn.</strong> e8 và f8 nằm cạnh nhau nhưng <em>không</em> nối. Hàng e và hàng f cách nhau 7,62 mm (0,3 inch) để hai dãy chân của của vi mạch DIP rộng 0,3 inch rơi vào hai nửa khác nhau — nếu không, các chân đối diện của chip sẽ chập.</li>
<li><strong>Ray chạy dọc.</strong> Ray không theo cột mà theo cả chiều dài; lỗ nào trong ray cũng thông với mọi lỗ khác của ray đó (trừ khi ray bị ngắt đôi).</li>
</ol>
<div class="note-ct">Giống bản đồ tàu điện ở bài 4.1: màu đỏ/xanh in trên ray chỉ là <em>gợi ý</em>. Điện không biết màu. Nếu bạn nối ray "đỏ" với GND thì nó là GND. Giữ quy ước (đỏ = nguồn dương, xanh/đen = GND) vì người đọc mạch sau bạn sẽ cần nó.</div>
<p>Hãy xem breadboard đúng như một chương trình xem: một mảng lưới, kèm danh sách dây và linh kiện. Chương trình 01 dưới đây dùng đúng thuật toán gom nhóm ở bài 4.1: mỗi nhóm năm lỗ (một cột, một nửa) và mỗi nửa ray là một "nút", mỗi dây jumper nối hai nút lại, và rãnh giữa đơn giản là <em>không có</em> phép nối nào giữa nửa trái và nửa phải. Mô hình:</p>
<pre><code class="language-c">#define COLS 30                      // 30 cột, mỗi cột có nửa trái a-e và nửa phải f-j
#define N_STRIP (COLS * 2)           // mỗi "hàng 5 lỗ" là một nút
#define N_RAIL 8                     // T+ T- B+ B-, mỗi ray có nửa trái/nửa phải
#define N_EXT 3                      // chân ngoài: D13, GND, 5V (dây jumper tới board Arduino)
#define N_NODE (N_STRIP + N_RAIL + N_EXT)

static int parent[N_NODE];
static int find(int x) { while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
static void join(int a, int b) { parent[find(a)] = find(b); }

// "c8" -&gt; hàng 5 lỗ cột 8 nửa trái; "h8" -&gt; nửa phải; "B-:22" -&gt; ray dưới, cực -, cột 22
static int hole(const char *s) {
    if (!strcmp(s, "D13")) return N_STRIP + N_RAIL + 0;
    if (!strcmp(s, "GND")) return N_STRIP + N_RAIL + 1;
    if (!strcmp(s, "5V"))  return N_STRIP + N_RAIL + 2;
    if (s[1] == '+' || s[1] == '-') {                 // ray: T+ T- B+ B-
        int r = (s[0] == 'T' ? 0 : 2) + (s[1] == '-' ? 1 : 0);
        int col = atoi(s + 3);
        return N_STRIP + r * 2 + (col &gt; COLS / 2 ? 1 : 0);   // nửa trái/phải của ray
    }
    int col = atoi(s + 1);
    int right = (s[0] &gt;= 'f');                        // a-e trái, f-j phải; rãnh giữa KHÔNG nối hai nửa
    return (col - 1) * 2 + right;
}
static void reset(int rail_split) {
    for (int i = 0; i &lt; N_NODE; i++) parent[i] = i;
    if (!rail_split)                                  // ray liền: nửa trái nối nửa phải
        for (int r = 0; r &lt; 4; r++) join(N_STRIP + r * 2, N_STRIP + r * 2 + 1);
}</code></pre>
<p>Hàm <code>hole("c8")</code> trả về một số nguyên: nút của nhóm năm lỗ đó. <code>join(a, b)</code> gộp hai nút thành một lưới. Dây jumper chính là phép <code>join</code>; linh kiện (điện trở, LED) <em>không</em> gộp lưới mà chỉ nằm giữa hai lưới. Giờ phần kiểm tra:</p>
<pre><code class="language-c">static int count_members(int root, const Part *p, int np, int *ext_seen) {
    int n = 0; *ext_seen = 0;
    for (int i = 0; i &lt; np; i++) {
        if (find(hole(p[i].a)) == root) n++;
        if (find(hole(p[i].b)) == root) n++;
    }
    for (int e = 0; e &lt; N_EXT; e++) if (find(N_STRIP + N_RAIL + e) == root) { n++; (*ext_seen)++; }
    return n;
}
static void check(const char *title, int rail_split, const char *wires[][2], int nw, const Part *p, int np) {
    reset(rail_split);
    for (int i = 0; i &lt; nw; i++) join(hole(wires[i][0]), hole(wires[i][1]));
    printf("== %s (ray %s) ==&#92;n", title, rail_split ? "bị ngắt đôi" : "liền");
    int bad = 0;
    for (int i = 0; i &lt; np; i++) {
        int ra = find(hole(p[i].a)), rb = find(hole(p[i].b));
        int ea, eb, na = count_members(ra, p, np, &amp;ea), nb = count_members(rb, p, np, &amp;eb);
        printf("  %-4s chân %-5s -&gt; lưới %-2d (%d đầu) | chân %-5s -&gt; lưới %-2d (%d đầu)&#92;n",
               p[i].name, p[i].a, ra, na, p[i].b, rb, nb);
        if (ra == rb) { printf("  !! %s bị CHẬP: hai chân cùng một lưới&#92;n", p[i].name); bad++; }
        else if (na == 1 || nb == 1) { printf("  !! %s có chân bị HỞ: lưới chỉ có 1 đầu&#92;n", p[i].name); bad++; }
    }
    // dòng điện chỉ đi được từ D13 tới GND nếu có đường qua R1 rồi LED, mỗi cái nối hai lưới KHÁC nhau
    int d13 = find(hole("D13")), gnd = find(hole("GND"));
    int r1a = find(hole(p[0].a)), r1b = find(hole(p[0].b));
    int lea = find(hole(p[1].a)), leb = find(hole(p[1].b));
    int ok = (r1a == d13 &amp;&amp; r1b == lea &amp;&amp; leb == gnd &amp;&amp; r1a != r1b &amp;&amp; lea != leb);
    printf("  =&gt; %s&#92;n&#92;n", ok &amp;&amp; !bad ? "mạch kín D13 -&gt; R1 -&gt; LED -&gt; GND: LED SÁNG khi D13 = HIGH" : "KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường");
}</code></pre>
<p>Chạy với năm cách lắp của cùng một mạch (D13 → R1 220 Ω → LED → GND, như mạch A ở bài 4.1):</p>
<div class="out">== A: lắp đúng (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (2 đầu)
  LED  chân d8    -&gt; lưới 14 (2 đầu) | chân d12   -&gt; lưới 67 (2 đầu)
  =&gt; mạch kín D13 -&gt; R1 -&gt; LED -&gt; GND: LED SÁNG khi D13 = HIGH

== B: hai chân LED cắm CÙNG hàng (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (3 đầu)
  LED  chân d8    -&gt; lưới 14 (3 đầu) | chân e8    -&gt; lưới 14 (3 đầu)
  !! LED bị CHẬP: hai chân cùng một lưới
  =&gt; KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường

== C: R1 cắm lệch một cột (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c9    -&gt; lưới 16 (1 đầu)
  !! R1 có chân bị HỞ: lưới chỉ có 1 đầu
  LED  chân d8    -&gt; lưới 14 (1 đầu) | chân d12   -&gt; lưới 67 (2 đầu)
  !! LED có chân bị HỞ: lưới chỉ có 1 đầu
  =&gt; KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường

== D: ray GND dài, nửa phải (ray liền) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (2 đầu)
  LED  chân d8    -&gt; lưới 14 (2 đầu) | chân d24   -&gt; lưới 67 (2 đầu)
  =&gt; mạch kín D13 -&gt; R1 -&gt; LED -&gt; GND: LED SÁNG khi D13 = HIGH

== D': cùng cách lắp nhưng ray bị ngắt đôi (ray bị ngắt đôi) ==
  R1   chân c3    -&gt; lưới 4  (2 đầu) | chân c8    -&gt; lưới 14 (2 đầu)
  LED  chân d8    -&gt; lưới 14 (2 đầu) | chân d24   -&gt; lưới 67 (1 đầu)
  !! LED có chân bị HỞ: lưới chỉ có 1 đầu
  =&gt; KHÔNG có đường D13 -&gt; R1 -&gt; LED -&gt; GND đúng: LED không sáng bình thường</div>
<p>Đọc kết quả: mạch A đúng; mạch B hai chân LED cắm cùng cột 8 nên <em>cùng một lưới</em> — LED bị "chập" (dòng đi vòng qua kẹp kim loại mà không qua LED), đèn không sáng mà <em>không có gì hỏng</em>; mạch C lệch một cột nên điện trở và LED chỉ có một đầu nối — hở; mạch D giống A, nhưng khi ray GND bị ngắt đôi (D'), chân LED cắm vào nửa phải không còn GND.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ray nguồn bị ngắt đôi ở giữa bảng.</strong> Nhiều breadboard lớn có ray liền suốt, nhưng một số loại bị ngắt ở giữa (nửa trái và nửa phải là hai ray riêng). Bạn nối GND vào đầu trái, cắm LED ở đầu phải, và mạch "đúng sơ đồ" mà không chạy — đúng như mạch D' ở trên. Cách tránh: kiểm bằng chế độ thông mạch của đồng hồ vạn năng (bài 1.5) giữa hai đầu ray <em>khi chưa cấp nguồn</em>, hoặc nối thêm một dây bắc cầu giữa hai nửa ray.</p></div>

<h3>2. Dây cắm (jumper) và giới hạn của breadboard</h3>
<p>Có hai loại dây quen thuộc. <strong>Dây lõi đặc</strong> (solid-core) cắt sẵn, hai đầu đã tước vỏ vừa đủ để cắm thẳng vào lỗ; cỡ thường dùng cho breadboard khoảng 22 AWG (đường kính lõi khoảng 0,64 mm) — đủ cứng để cắm chắc, đủ mảnh để không làm lỏng kẹp. <strong>Dây Dupont</strong> (jumper có đầu cắm) dùng lõi bện mềm kết thúc bằng chân đồng hoặc ổ cắm; có ba kiểu: đực–đực (M–M) cắm breadboard–breadboard, đực–cái (M–F) từ board có header ra breadboard, cái–cái (F–F) nối hai header. Dây mềm tiện, nhưng chân hay lỏng nếu bấm kém.</p>
<p>Ba thói quen cắm gọn mà chắc:</p>
<ul>
<li><strong>Cắm chân sâu hết cỡ</strong>, thẳng góc với mặt bảng. Chân cắm lấp lửng là nguồn gốc của lỗi chập chờn lúc chạm lúc không.</li>
<li><strong>Dây ngắn, đi ngang và dọc</strong>, không vắt chéo lung tung: gỡ lỗi dễ hơn và ít bị kéo tuột.</li>
<li><strong>Quy ước màu</strong>: đỏ cho nguồn dương, đen/xanh cho GND, màu khác cho tín hiệu. Màu là để <em>người</em> đọc, chip không biết.</li>
</ul>
<p><strong>Breadboard không chịu mọi thứ.</strong> Ba giới hạn bạn nên nhớ (định tính — thông số cụ thể tuỳ nhà sản xuất, xem tài liệu của bảng bạn cầm):</p>
<table>
<thead><tr><th>Giới hạn</th><th>Vì sao</th><th>Hệ quả cho bạn</th></tr></thead>
<tbody>
<tr><td><strong>Dòng nhỏ</strong></td><td>Kẹp chỉ ôm chân bằng lực lò xo, diện tích tiếp xúc nhỏ; dòng lớn làm tiếp xúc nóng, chảy nhựa quanh kẹp.</td><td>LED, cảm biến, chân tín hiệu: được. Động cơ, relay, dải LED công suất: cấp nguồn riêng, dây to, hàn hoặc dùng đầu nối vít.</td></tr>
<tr><td><strong>Tiếp xúc không ổn định</strong></td><td>Chân oxy hoá, kẹp mòn sau nhiều lần cắm, rung động.</td><td>Lỗi chập chờn: mạch chạy được rồi tự dưng ngừng. Lắc nhẹ bảng thấy mạch ngắt là dấu hiệu rõ.</td></tr>
<tr><td><strong>Tín hiệu rất nhanh</strong></td><td>Các thanh kim loại song song tạo thêm điện dung và điện cảm không mong muốn (parasitic).</td><td>Với tín hiệu chậm (nút bấm, UART tốc độ thấp) không đáng kể; với tín hiệu rất nhanh thì bảng làm méo xung. Lúc đó cần PCB.</td></tr>
</tbody>
</table>
<p>Chương trình 02 tính ba thứ để bạn thấy bậc độ lớn. <em>Mọi giá trị dưới đây là giả định ví dụ, không phải thông số của bảng nào.</em></p>
<pre><code class="language-c">// R = rho * L / A. Đồng ở khoảng 20 °C: rho ≈ 1,68e-8 ohm·m (giá trị tra cứu chuẩn).
static double wire_ohm(double length_m, double diameter_mm) {
    const double rho = 1.68e-8;
    double r = diameter_mm / 2.0 / 1000.0;          // bán kính (m)
    double area = 3.14159265358979 * r * r;          // tiết diện (m^2)
    return rho * length_m / area;
}</code></pre>
<pre><code class="language-c">// LED nối tiếp R: I = (Vcc - Vf) / (R + Rc), Rc là điện trở tiếp xúc cộng thêm
static double led_mA(double vcc, double vf, double r, double rc) { return (vcc - vf) / (r + rc) * 1000.0; }</code></pre>
<pre><code class="language-c">// Tải công suất qua một tiếp xúc: điện áp tới tải = Vcc - I*Rc; nhiệt toả ở tiếp xúc = I^2*Rc
static void load_row(double vcc, double amps, double rc) {
    double drop = amps * rc, heat = amps * amps * rc;
    printf("  Rc = %5.2f ohm: sụt %.3f V -&gt; tải còn %.3f V, nhiệt tại tiếp xúc %.3f W&#92;n", rc, drop, vcc - drop, heat);
}</code></pre>
<div class="out">== 1. Điện trở của một sợi jumper (ví dụ: đồng, giả định dài 0,15 m) ==
  lõi 0,64 mm (cỡ ~22 AWG): 0.0078 ohm
  lõi 0,25 mm (dây mảnh):   0.0513 ohm

== 2. LED qua điện trở 220 ohm, giả định Vcc = 5,0 V, Vf = 2,0 V ==
  Rc =    0.0 ohm -&gt; I = 13.64 mA
  Rc =    1.0 ohm -&gt; I = 13.57 mA
  Rc =   10.0 ohm -&gt; I = 13.04 mA
  Rc =  100.0 ohm -&gt; I =  9.38 mA
  Rc = 1000.0 ohm -&gt; I =  2.46 mA

== 3. Tải 0,5 A cấp 5,0 V (giả định) qua MỘT tiếp xúc ==
  Rc =  0.02 ohm: sụt 0.010 V -&gt; tải còn 4.990 V, nhiệt tại tiếp xúc 0.005 W
  Rc =  0.20 ohm: sụt 0.100 V -&gt; tải còn 4.900 V, nhiệt tại tiếp xúc 0.050 W
  Rc =  1.00 ohm: sụt 0.500 V -&gt; tải còn 4.500 V, nhiệt tại tiếp xúc 0.250 W

== 4. Tín hiệu vào chân INPUT (dòng gần 0) qua tiếp xúc 1000 ohm ==
  I = 1 uA, Rc = 1000 ohm -&gt; sụt 0.001000 V</div>
<p>Bài học từ các con số (với giả định ghi trong từng mục): (1) bản thân sợi dây đồng gần như không có điện trở, nên <em>dây không phải thủ phạm</em>; thủ phạm là <strong>chỗ tiếp xúc</strong>. (2) Với LED qua 220 Ω, tiếp xúc xấu cỡ vài ohm gần như không ảnh hưởng — nhưng tiếp xúc rất xấu (hàng trăm ohm) làm LED mờ hẳn. (3) Với tải 0,5 A, chỉ 1 Ω ở tiếp xúc đã làm tải mất nửa vôn và toả một phần tư oát ngay tại kẹp — một mảnh kim loại nhỏ nằm trong khối nhựa. (4) Chân đầu vào gần như không có dòng nên chịu được tiếp xúc xấu — nhưng chân đó <em>thả nổi</em> khi dây rơi (bài 4.4 sẽ dạy xử lý).</p>
<div class="callout warn"><p><strong>Cẩn thận — nguồn mạnh.</strong> Đừng cấp động cơ, relay, dải LED lớn từ ray breadboard hay trực tiếp từ chân vi điều khiển (đã nói ở bài 3.4: dùng transistor/MOSFET và nguồn riêng, mass chung — bài 1.4). Dòng lớn qua tiếp xúc lỏng gây nóng và chập chờn; chân Arduino còn có giới hạn tối đa mỗi chân (ATmega328P: 40 mA mỗi chân I/O, datasheet Microchip mục Absolute Maximum Ratings).</p></div>

<h3>3. Lỗi cắm hay gặp (và cách bắt chúng)</h3>
<p>Chương trình 01 đã cho bạn thấy ba lỗi. Đây là danh sách đầy đủ hơn; bạn sẽ gặp ít nhất vài cái trong lab IOT102 hoặc đồ án:</p>
<table>
<thead><tr><th>Lỗi</th><th>Triệu chứng</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td>Cắm lệch một cột (hoặc một lỗ)</td><td>Linh kiện "lơ lửng": mạch hở, không có dòng</td><td>So từng chân với hình/sơ đồ; thông mạch giữa hai chân đáng ra nối</td></tr>
<tr><td>Hai chân linh kiện cùng một nhóm 5 lỗ (cùng cột, cùng nửa)</td><td>Linh kiện bị chập: LED không sáng, điện trở như không có</td><td>Đếm cột của hai chân; chương trình 01 mạch B</td></tr>
<tr><td>Ray bị ngắt đôi</td><td>Một nửa mạch không có nguồn/GND</td><td>Thông mạch giữa hai đầu ray (mạch D')</td></tr>
<tr><td>Quên nối GND chung giữa hai nguồn</td><td>Tín hiệu đọc ngẫu nhiên, mạch "chạy lúc có lúc không"</td><td>Vẽ lại các nguồn; bài 1.4 giải thích mass chung</td></tr>
<tr><td>LED, tụ hoá, diode cắm ngược cực</td><td>LED không sáng, tụ nóng/phồng, diode chặn dòng</td><td>Đọc cực: chân dài LED là anode; dải trên tụ hoá là chân âm; vạch trên diode là cathode</td></tr>
<tr><td>IC cắm ngược hoặc lệch một chân</td><td>IC nóng, mạch chết, có khi hỏng IC</td><td>Khấc/chấm của IC là chân 1; đếm từ chân 1 (chương trình 03)</td></tr>
<tr><td>Chân quá to hoặc bị bẻ cong cắm cưỡng</td><td>Kẹp bị giãn, từ đó lỗ đó thành lỏng mãi</td><td>Đừng cắm chân to hơn lỗ; chân bị cong thì uốn lại hoặc cắt đầu</td></tr>
<tr><td>Dây jumper đứt ngầm bên trong</td><td>Vỏ còn nguyên mà không dẫn điện, nhất là dây cũ</td><td>Thông mạch hai đầu dây; thay dây khác thử</td></tr>
<tr><td>Cấp nhầm 5 V vào chân 3,3 V</td><td>Chip/cảm biến nóng hoặc hỏng ngay</td><td>Xem nhãn module; bài 4.4 nói về mức logic</td></tr>
<tr><td>Cắm/rút dây khi mạch đang có điện</td><td>Chập thoáng qua, reset board, có khi hỏng chân</td><td>Tắt nguồn rồi mới đổi dây</td></tr>
</tbody>
</table>
<h4>3.1. Vắt chip qua rãnh giữa</h4>
<p>Chip DIP (dual in-line package — vỏ hai dãy chân thẳng) có hai dãy chân song song cách nhau 0,3 inch. Cắm vắt qua rãnh, mỗi dãy chân rơi vào một nửa; mỗi chân chiếm một nhóm 5 lỗ (một cột) riêng, nên bốn lỗ còn lại của nhóm đó dùng để nối dây tới chân ấy. Chương trình 03 tính vị trí các chân ATmega328P (28 chân, tên chân lấy từ bảng chân PDIP trong datasheet Microchip).</p>
<pre><code class="language-c">// Tên chân theo bảng chân PDIP 28 của datasheet ATmega328P
static const char *PIN_NAME[29] = {"", "PC6/RESET", "PD0/RXD", "PD1/TXD", "PD2/INT0", "PD3/INT1", "PD4", "VCC", "GND",
    "PB6/XTAL1", "PB7/XTAL2", "PD5", "PD6", "PD7", "PB0", "PB1", "PB2", "PB3/MOSI", "PB4/MISO", "PB5/SCK",
    "AVCC", "AREF", "GND", "PC0/ADC0", "PC1/ADC1", "PC2/ADC2", "PC3/ADC3", "PC4/SDA", "PC5/SCL"};

// Đánh số ngược chiều kim đồng hồ từ khấc: chân 1..14 bên trái đi xuống, 15..28 bên phải đi lên.
static int pin_row(int pin) { return pin &lt;= 14 ? pin : 29 - pin; }      // hàng 1..14
static char pin_side(int pin) { return pin &lt;= 14 ? 'L' : 'R'; }</code></pre>
<pre><code class="language-c">// Đặt chip với chân 1 ở cột c0: chân trái vào nửa a-e, chân phải vào nửa f-j
static void place(int c0, int pin, char *hole, int n) {
    int col = c0 + pin_row(pin) - 1;
    snprintf(hole, (size_t)n, "%c%d", pin_side(pin) == 'L' ? 'e' : 'f', col);
}</code></pre>
<div class="out">== ATmega328P PDIP-28, chân 1 cắm ở cột 5 ==
chân  tên          lỗ    cột
  1   PC6/RESET    e5     5
  7   VCC          e11   11
  8   GND          e12   12
  9   PB6/XTAL1    e13   13
 10   PB7/XTAL2    e14   14
 19   PB5/SCK      f14   14
 20   AVCC         f13   13
 21   AREF         f12   12
 22   GND          f11   11
 28   PC5/SCL      f5     5
 15   PB1          f18   18
 14   PB0          e18   18

== Hai chân ĐỐI DIỆN nhau qua rãnh có cùng cột nhưng KHÁC hàng 5 lỗ ==
  chân  1 (PC6/RESET) ở e5  |  chân 28 (PC5/SCL) ở f5  -&gt; khác nửa, KHÔNG thông nhau
  chân  2 (PD0/RXD) ở e6  |  chân 27 (PC4/SDA) ở f6  -&gt; khác nửa, KHÔNG thông nhau
  chân  3 (PD1/TXD) ở e7  |  chân 26 (PC3/ADC3) ở f7  -&gt; khác nửa, KHÔNG thông nhau

== Nếu cắm sai: cả hai hàng chân vào CÙNG một nửa (không vắt rãnh) ==
  chân  1 (PC6/RESET) và chân 28 (PC5/SCL) cùng hàng chỉ số 1 -&gt; cùng một hàng 5 lỗ -&gt; CHẬP
  chân  2 (PD0/RXD) và chân 27 (PC4/SDA) cùng hàng chỉ số 2 -&gt; cùng một hàng 5 lỗ -&gt; CHẬP</div>
<p>Hai chân VCC (7) và GND (8) nằm cạnh nhau, và chân AVCC (20), GND (22) ở phía đối diện. Chip DIP cắm sai kiểu (không vắt rãnh) sẽ đặt chân 1 và chân 28 vào cùng một nhóm 5 lỗ — RESET chập với SCL — đúng như dòng cuối cho thấy. Đó cũng là lý do rãnh giữa rộng đúng 0,3 inch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mạch đúng sơ đồ nhưng LED không sáng" không có nghĩa là code sai.</strong> Người mới thường sửa code hàng giờ trong khi dây lệch một lỗ. Quy tắc: lỗi <em>cắm</em> có trước lỗi <em>code</em> trong thứ tự nghi ngờ. Nếu mạch chưa chạy lần đầu, kiểm cắm (điện, thông mạch) trước, đọc code sau.</p></div>
<h4>3.2. Gỡ lỗi mạch theo năm bước</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tắt nguồn, nhìn</span><span class="lz-d">So hình breadboard với sơ đồ từng dây; tìm chân lệch, đảo cực, dây tuột.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo thông mạch</span><span class="lz-d">Chế độ thông mạch: mỗi lưới trên sơ đồ phải thông; hai lưới khác nhau phải không thông.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bật nguồn, đo áp</span><span class="lz-d">Đo VCC tới GND ngay tại chân chip: có đúng 5 V hay 3,3 V không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chia đôi</span><span class="lz-d">Tách mạch thành nửa: nửa nào chạy, nửa nào không? Thu hẹp dần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Mới tới code</span><span class="lz-d">Khi phần cứng đã đúng mới nghi phần mềm; thử chương trình nhấp nháy tối giản trước.</span></div>
</div>
<p>Bước 2 là chỗ người mới hay bỏ. Đồng hồ vạn năng ở chế độ thông mạch (bài 1.5) kêu khi hai điểm nối nhau — làm trên mạch <em>đã tắt nguồn</em>. Nếu chưa có đồng hồ, bạn tự làm được một cái bằng chính Arduino, ngay dưới đây.</p>

<h3>4. Tự làm máy quét thông mạch bằng chân vi điều khiển</h3>
<p>Ý tưởng: kéo một chân xuống LOW, rồi xem các chân khác (đang bật điện trở kéo lên) có tụt theo xuống LOW không. Chân nào tụt theo là chân nối với nó. Đây là cách các thiết bị kiểm tra cáp rẻ tiền hoạt động, và là cách bàn phím ma trận quét phím (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ir-keypad">IOT102 bài 6.5, bàn phím 4×4</a>).</p>
<p><strong>Bên trong chip.</strong> Mỗi chân cổng của ATmega328P có ba bit điều khiển chính: <code>DDRx</code> (hướng: 1 = ra, 0 = vào), <code>PORTx</code> (ghi mức ra khi là OUTPUT; khi là INPUT thì bit này bật/tắt điện trở kéo lên), <code>PINx</code> (đọc mức ở chân). Theo bảng cấu hình chân trong datasheet: <code>DDR=0, PORT=1</code> ⇒ đầu vào có điện trở kéo lên bật (khoảng 20–50 kΩ trong chip); <code>DDR=1, PORT=0</code> ⇒ đầu ra mức thấp. Vì vậy trong sketch ta ghi <code>digitalWrite(pin, LOW)</code> <em>trước</em> khi <code>pinMode(pin, OUTPUT)</code>: khi chân còn là INPUT, <code>digitalWrite</code> xoá bit PORT (tắt kéo lên) nên chuyển sang OUTPUT thì ra LOW luôn, không có xung HIGH ngắn.</p>
<div class="callout danger"><p><strong>Chỉ dùng trên mạch KHÔNG có nguồn ngoài.</strong> Chân bị kéo LOW sẽ nối thẳng xuống GND qua chip: nếu lưới đó đang nối với 5 V (nhầm đường nguồn), dòng ngắn mạch chạy qua chân và có thể làm hỏng nó (giới hạn tối đa mỗi chân 40 mA, datasheet ATmega328P). Mô phỏng ở chương trình 05 cũng bắt được tình huống này. Trên mạch thật, hãy rút nguồn ngoài trước khi quét.</p></div>
<p>Logic cốt lõi viết thành hàm C thuần, tách phần cứng ra sau ba hàm — để cùng đoạn mã chạy trên máy tính (để kiểm thử) lẫn trên Arduino. Cách làm này là thói quen của người viết firmware chuyên nghiệp:</p>
<pre><code class="language-c">// Lớp phần cứng trừu tượng: trên Arduino ba hàm này gọi pinMode/digitalWrite/digitalRead; ở đây là bảng giả.
typedef struct {
    void (*drive_low)(int pin);   // chân thành OUTPUT mức LOW
    void (*release)(int pin);     // chân về INPUT_PULLUP
    int  (*read)(int pin);        // 0 = LOW, 1 = HIGH
} Hw;

// Với mỗi chân i: kéo xuống LOW, rồi xem chân nào khác (đang có pull-up) bị kéo theo xuống LOW.
static int scan_pairs(const Hw *hw, const int *pins, int n, int out[][2]) {
    int found = 0;
    for (int i = 0; i &lt; n; i++) {
        hw-&gt;drive_low(pins[i]);
        for (int j = i + 1; j &lt; n; j++)
            if (hw-&gt;read(pins[j]) == 0) { out[found][0] = pins[i]; out[found][1] = pins[j]; found++; }
        hw-&gt;release(pins[i]);
    }
    return found;
}</code></pre>
<p>Struct <code>Hw</code> chứa ba <em>con trỏ hàm</em> (function pointer): <code>hw->drive_low(5)</code> gọi hàm nào mà <code>Hw</code> đang trỏ tới. Ví dụ 2 dòng: <code>void (*f)(int) = ham_a; f(3);</code> gọi <code>ham_a(3)</code>; đổi con trỏ sang <code>ham_b</code> thì cùng dòng <code>f(3)</code> chạy việc khác. Trên Arduino ta trỏ vào <code>digitalWrite</code>…; trên máy tính trỏ vào bảng giả:</p>
<pre><code class="language-c">// Bảng giả: link[a][b] = 1 nghĩa là hai chân a, b nối với nhau (qua dây/nút/cầu thiếc). Mạng nối bắc cầu được.
#define NP 8
static int link_[NP][NP], driven = -1, tied5v[NP];
static int same_net(int a, int b) {
    int seen[NP] = {0}, stack[NP], sp = 0; stack[sp++] = a; seen[a] = 1;
    while (sp) { int x = stack[--sp]; if (x == b) return 1;
        for (int y = 0; y &lt; NP; y++) if (link_[x][y] &amp;&amp; !seen[y]) { seen[y] = 1; stack[sp++] = y; } }
    return 0;
}
static void f_low(int p) {
    driven = p;
    for (int q = 0; q &lt; NP; q++) if (tied5v[q] &amp;&amp; same_net(p, q)) printf("  !! chân %d bị kéo LOW trong khi lưới nối với 5V: NGẮN MẠCH qua chân vi điều khiển&#92;n", p);
}
static void f_rel(int p) { (void)p; driven = -1; }
static int  f_read(int p) { return (driven &gt;= 0 &amp;&amp; same_net(driven, p)) ? 0 : 1; }   // pull-up kéo lên 1 nếu không nối</code></pre>
<div class="out">== Không nối gì ==
  không có cặp chân nào thông nhau

== Nút bấm giữ giữa chân 2 và 3 ==
  chân 2 &lt;-&gt; chân 3 thông nhau

== Thêm cầu thiếc 3-4 (bắc cầu 2-3-4) ==
  chân 2 &lt;-&gt; chân 3 thông nhau
  chân 2 &lt;-&gt; chân 4 thông nhau
  chân 3 &lt;-&gt; chân 4 thông nhau

== Chân 3 nối nhầm với đường 5V (chân 4 = 5V) ==
  !! chân 3 bị kéo LOW trong khi lưới nối với 5V: NGẮN MẠCH qua chân vi điều khiển
  !! chân 4 bị kéo LOW trong khi lưới nối với 5V: NGẮN MẠCH qua chân vi điều khiển
  chân 3 &lt;-&gt; chân 4 thông nhau</div>
<p>Bốn kịch bản: không nối gì; nút bấm giữa chân 2 và 3; thêm cầu thiếc giữa 3 và 4 (nối bắc cầu: 2–3–4 thông nhau, cả ba cặp đều báo); và chân 3 nối nhầm vào đường 5 V (chương trình cảnh báo ngắn mạch). Phiên bản chạy trên Arduino (mục 🔌 bên dưới) làm đúng như vậy với phần cứng thật.</p>
<div class="note-ct">Cùng tinh thần "kiểm thử trước khi triển khai" mà bạn dùng ở web: viết logic dưới dạng hàm thuần, kiểm bằng dữ liệu giả, rồi mới chạy trên "môi trường thật". Khác ở chỗ lỗi phần cứng không có stack trace — bạn phải tự dựng công cụ để thấy lỗi.</div>

<h3>5. Khi nào cần hàn, và an toàn với mỏ hàn trước tiên</h3>
<p>Bạn cần hàn khi: mạch phải chịu rung động hoặc dòng lớn (breadboard không đủ chắc), khi module bán kèm dãy header rời và bạn phải tự hàn vào, hoặc khi chuyển bản demo từ breadboard sang perfboard. Đề cương của khoá này không bắt bạn hàn ngay; nhưng bạn nên biết, vì khi có kit thật, sớm muộn bạn sẽ gặp. <strong>An toàn học trước, kỹ thuật học sau.</strong></p>
<p>Ảnh minh hoạ chung: mỏ hàn đặt trên đế, cuộn thiếc, bộ làm sạch đầu mỏ, quạt hút khói, kính bảo hộ, kìm cắt, mạch được kẹp cố định. Bạn không cần đủ mọi thứ ngay, nhưng cần ít nhất đế mỏ hàn, kính bảo hộ và thông thoáng.</p>
<div class="callout danger"><p><strong>Mỏ hàn rất nóng — và cắm vào điện lưới 220 V.</strong> Đầu mỏ đủ nóng để làm chảy kim loại, gây bỏng trong tích tắc, và nó <em>trông giống nguội</em> ngay sau khi tắt. Dây mỏ hàn cắm vào ổ điện lưới: dây trầy, phích nứt, ẩm ướt đều nguy hiểm. Nếu bạn chưa từng hàn, làm lần đầu <strong>cùng người đã hàn thạo</strong> (thầy trong phòng lab, câu lạc bộ), không tự mày mò một mình.</p></div>
<table>
<thead><tr><th>Nguy cơ</th><th>Vì sao</th><th>Cách phòng</th></tr></thead>
<tbody>
<tr><td>Bỏng do đầu mỏ</td><td>Đầu mỏ nóng, tay vô tình chạm hoặc để dây vướng</td><td>Luôn đặt mỏ lên đế (stand) khi không cầm; không để mỏ ở mép bàn; để dây gọn; không cầm bằng "tay kia" khi mạch đang nóng — dùng kẹp</td></tr>
<tr><td>Khói chất trợ hàn (flux)</td><td>Nhựa thông trong lõi thiếc bay khói khi nóng, kích ứng mắt/phổi</td><td>Làm nơi thoáng; quạt hút khói hoặc ít nhất quạt thổi khói ra xa mặt; không cúi sát mối hàn</td></tr>
<tr><td>Chì (thiếc có chì)</td><td>Chì là kim loại độc nếu nuốt/hít</td><td>Không ăn/uống/hút thuốc khi hàn; rửa tay kỹ sau khi hàn; ưu tiên thiếc không chì khi có lựa chọn</td></tr>
<tr><td>Bắn thiếc và mẩu chân linh kiện bay</td><td>Thiếc nóng văng khi gặp ẩm; mẩu chân cắt bay khỏi kìm</td><td>Đeo kính bảo hộ; che tay khi cắt chân; không hàn mạch đang ướt</td></tr>
<tr><td>Cháy</td><td>Mỏ nóng chạm giấy, nhựa, vải</td><td>Bàn trống; để khăn ẩm hoặc bình nước cách xa ổ cắm và dây mỏ hàn — tuyệt đối không xịt nước lên mỏ đang cắm điện; nếu bắt lửa thì rút điện mỏ trước rồi mới dập; rút điện khi xong và khi rời chỗ</td></tr>
<tr><td>Điện lưới 220 V</td><td>Dây mỏ trầy, phích hỏng, ổ cắm ẩm</td><td>Kiểm dây trước khi cắm; dùng ổ cắm khô; không tháo mỏ hàn ra sửa khi đang cắm điện</td></tr>
<tr><td>Tĩnh điện (ESD)</td><td>Chip nhạy bị điện tích tĩnh phá nhẹ mà bạn không thấy</td><td>Chạm vào vật kim loại nối đất trước khi cầm chip; cất chip trong túi chống tĩnh điện đến lúc lắp</td></tr>
</tbody>
</table>
<p><strong>Nếu bị bỏng nhẹ:</strong> làm mát vết bỏng dưới vòi nước mát chảy trong nhiều phút (đừng dùng đá lạnh, đừng bôi kem đánh răng hay dầu), tháo nhẫn/vòng nếu gần vết bỏng, và đi cơ sở y tế nếu vết bỏng rộng, sâu, phồng lớn hoặc nằm ở mặt/bàn tay. Đây chỉ là sơ cứu chung, không thay lời bác sĩ.</p>
<div class="callout warn"><p><strong>Hai loại thiếc.</strong> Thiếc có chì kiểu Sn63/Pb37 (63% thiếc, 37% chì theo khối lượng) nóng chảy ở khoảng 183 °C và dễ hàn hơn; đặt mỏ khoảng 300–350 °C. Thiếc không chì kiểu SAC305 (thiếc–bạc–đồng) nóng chảy ở khoảng 217–220 °C nên cần nhiệt cao hơn (đặt mỏ khoảng 350–380 °C) và khó "dính" hơn một chút; nhiều sản phẩm bán ra phải dùng loại không chì vì chì bị hạn chế (chỉ thị RoHS của EU áp dụng từ 1/7/2006, có một số ngoại lệ). Với người mới tự học tại nhà, loại có chì dễ hàn hơn nhưng độc hơn khi xử lý; cân nhắc, và luôn rửa tay.</p></div>

<h3>6. Kỹ thuật hàn từng bước, và bên trong một mối hàn</h3>
<p>Nguyên tắc cốt lõi: <strong>nhiệt đi vào cả hai phần cần nối (chân linh kiện và pad đồng), rồi thiếc chảy vào chỗ nóng nhất.</strong> Bạn <em>không</em> làm chảy thiếc rồi phết lên như quét sơn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chuẩn bị</span><span class="lz-d">Mỏ trên đế, đầu mỏ sạch (lau bằng bông đồng hoặc miếng bọt biển ẩm) và đã <strong>tráng thiếc</strong> (xem hộp bên dưới), đặt nhiệt độ (300–350 °C với thiếc có chì, 350–380 °C với thiếc không chì), kẹp mạch cố định, linh kiện cắm đúng chỗ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Làm nóng cả hai</span><span class="lz-d">Chạm đầu mỏ vào chỗ chân và pad gặp nhau, trong khoảng một đến vài giây. Lớp thiếc mỏng trên đầu mỏ giúp truyền nhiệt sang.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cho thiếc vào mối</span><span class="lz-d">Đưa dây thiếc vào chỗ chân–pad (không phải đầu mỏ); thiếc chảy ôm lấy chân.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Rút thiếc, rồi rút mỏ</span><span class="lz-d">Lượng vừa đủ: thiếc phủ pad, ôm chân. Rút mỏ theo hướng dọc chân.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đứng yên để nguội</span><span class="lz-d">Không thổi, không lay mạch trong lúc thiếc đông; rồi cắt chân dư bằng kìm cắt, đeo kính.</span></div>
</div>
<div class="callout warn"><p><strong>Nhiệt độ và tráng thiếc.</strong> Đặt mỏ khoảng <strong>300–350 °C với thiếc có chì</strong> và khoảng <strong>350–380 °C với thiếc không chì</strong> (nhiều mỏ có núm chỉnh hoặc màn hình; mỏ công suất cố định không chỉnh được thường vẫn hàn được thiếc có chì nhưng chạy khá nóng). <strong>Quá nguội</strong>: thiếc sệt lại và đông trước khi kịp bám vào kim loại — thành mối hàn nguội. <strong>Quá nóng</strong>: chất trợ hàn cháy hết và bốc khói, pad đồng có thể bong khỏi mạch, linh kiện có thể hỏng. <strong>Tráng thiếc đầu mỏ</strong> nghĩa là làm chảy một lớp thiếc mới mỏng, bóng lên đầu mỏ đã lau sạch trước khi hàn (và tráng lại sau mỗi lần lau): lớp thiếc lỏng truyền nhiệt từ đầu mỏ vào mối hàn tốt hơn nhiều so với đầu mỏ khô, vốn chỉ chạm ở vài điểm. Đừng để mỏ nóng nằm không quá lâu — đầu mỏ không có thiếc bảo vệ sẽ bị oxy hoá (đen lại, không ăn thiếc nữa); khi nghỉ, phủ thiếc lên đầu mỏ rồi đặt mỏ vào đế, và tắt hoặc hạ nhiệt nếu rời đi quá vài phút.</p></div>
<p><strong>Vì sao đúng như vậy?</strong> Thiếc chỉ dính vào kim loại <em>sạch và đủ nóng</em>. Chất trợ hàn (flux, thường nằm trong lõi dây thiếc) làm sạch lớp oxit mỏng trên bề mặt đồng và chân để thiếc ướt (wet) được chúng. Nếu chỉ phết thiếc lên chỗ chưa đủ nóng, thiếc đông lại trên bề mặt mà không dính tới kim loại — đó là mối hàn nguội.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chân linh kiện</span><span class="lz-v">Kim loại (thường mạ thiếc) đi xuyên qua lỗ của tấm mạch.</span></div>
<div class="lz-layer"><span class="lz-k">Thiếc (mối hàn)</span><span class="lz-v">Hợp kim chảy, ôm quanh chân thành hình nón lõm (như chân núi Phú Sĩ), phủ lên pad.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp hợp kim mỏng ở biên</span><span class="lz-v">Chỗ thiếc gặp đồng tạo một lớp hợp kim rất mỏng — "mối nối thật" chứ không phải dán keo. Chỉ hình thành khi đủ nóng.</span></div>
<div class="lz-layer"><span class="lz-k">Pad đồng</span><span class="lz-v">Vòng đồng quanh lỗ trên tấm mạch; nối với đường dẫn.</span></div>
<div class="lz-layer"><span class="lz-k">Tấm mạch (nền)</span><span class="lz-v">Vật liệu cách điện chịu nhiệt; quá nóng hoặc quá lâu có thể làm bong pad.</span></div>
</div>
<p><strong>Bên trong mối hàn.</strong> Thiếc không "dán" như keo: khi đủ nóng, thiếc ngấm vào lớp mặt của đồng và tạo một lớp hợp kim rất mỏng giữa hai kim loại. Chính lớp này là mối nối dẫn điện và chịu lực. Hàn quá ngắn thì lớp này không hình thành (mối nguội); hàn quá lâu thì nền mạch, pad hoặc chính linh kiện bị nóng quá mức.</p>
<h4>6.1. Hàn xong, gỡ ra khi hỏng</h4>
<p>Hàn sai? Đừng cố dính thêm thiếc lên. Dùng <strong>bơm hút thiếc</strong> (desoldering pump) hoặc <strong>dây hút thiếc</strong> (braid/wick): làm nóng mối hàn rồi hút phần thiếc thừa đi, sau đó hàn lại. Chân linh kiện rút ra khi không còn thiếc giữ.</p>
<h4>6.2. Thứ tự hàn trên perfboard</h4>
<p>Hàn linh kiện thấp trước (điện trở, diode), rồi cao dần (tụ, header, IC socket). Lật mạch, hàn mặt dưới, cắt chân dư. Dùng <strong>socket</strong> (đế cắm) cho IC lớn: nếu IC hỏng thì thay mà không phải hàn lại — và tránh nhiệt làm hỏng chip lúc hàn.</p>

<h3>7. Mối hàn tốt và mối hàn xấu</h3>
<table>
<thead><tr><th>Mối hàn</th><th>Trông như thế nào</th><th>Nguyên nhân và hậu quả</th></tr></thead>
<tbody>
<tr><td><strong>Tốt</strong></td><td>Bóng (với thiếc có chì; thiếc không chì có thể hơi xỉn hơn), hình nón lõm, phủ cả pad, thấy rõ đường chân</td><td>Đủ nhiệt, đủ thiếc: nối điện ổn định, chịu rung</td></tr>
<tr><td><strong>Nguội / khô</strong> (cold / dry joint)</td><td>Xỉn, sần, nứt; hoặc thiếc nằm thành cục tròn, không ôm chân</td><td>Chưa đủ nhiệt hoặc bị lay khi đông: mối nối kém, lỗi <em>chập chờn</em> khó tìm</td></tr>
<tr><td><strong>Cầu thiếc</strong> (bridge)</td><td>Thiếc nối hai pad/chân gần nhau</td><td>Quá nhiều thiếc hoặc chân quá sát: chập hai chân (dãy header 2,54 mm đã dễ bị)</td></tr>
<tr><td><strong>Thừa thiếc</strong></td><td>Cục tròn che mất chân</td><td>Không kiểm tra được bên dưới, dễ che lỗi</td></tr>
<tr><td><strong>Thiếu thiếc</strong></td><td>Không phủ hết pad, đường chân hở</td><td>Mối yếu, dễ gãy khi rung</td></tr>
<tr><td><strong>Bong pad</strong></td><td>Vòng đồng nhấc khỏi mạch</td><td>Hàn quá nóng/quá lâu hoặc kéo mạnh; sửa rất khó</td></tr>
</tbody>
</table>
<p>Chương trình 04 biến bảng trên thành bảng quy tắc bằng C (không có số đo, chỉ quan sát) và thêm một bài kiểm thông mạch dãy chân 8 để tìm cầu thiếc:</p>
<pre><code class="language-c">// Quan sát bằng mắt thường/kính lúp -&gt; kết luận. Không có số đo: đây là BẢNG QUY TẮC, kiểu kiểm tra bằng mắt.
typedef struct {
    int shiny;        // bề mặt bóng/sáng
    int concave;      // thiếc ôm chân thành hình nón lõm
    int wets_pad;     // thiếc trải ra phủ mặt pad
    int wets_lead;    // thiếc leo lên chân linh kiện
    int blob;         // cục tròn, thừa thiếc, che mất chân
    int touches_next; // chạm sang pad/chân bên cạnh
} Joint;

static const char *judge(const Joint *j) {
    if (j-&gt;touches_next)                    return "XẤU: cầu thiếc (bridge) -&gt; chập hai chân";
    if (!j-&gt;wets_pad || !j-&gt;wets_lead)      return "XẤU: thiếc không dính một bên (dry joint) -&gt; hở hoặc chập chờn";
    if (!j-&gt;shiny)                          return "NGHI: bề mặt xỉn, sần (cold joint) -&gt; làm lại";
    if (j-&gt;blob)                            return "XẤU: thừa thiếc, che mất chân -&gt; không kiểm được, dễ ẩn lỗi";
    if (!j-&gt;concave)                        return "NGHI: thiếu thiếc hoặc hình không lõm -&gt; bổ sung/ làm lại";
    return "TỐT: bóng, lõm, dính cả pad lẫn chân";
}</code></pre>
<pre><code class="language-c">// Header 8 chân hàn vào lỗ pad; cầu thiếc nối hai chân kề nhau. Đo thông mạch từng cặp.
static int parent[8];
static int find(int x) { while (parent[x] != x) x = parent[x]; return x; }
static void bridge_scan(const int *bridges, int nb) {
    for (int i = 0; i &lt; 8; i++) parent[i] = i;
    for (int i = 0; i &lt; nb; i++) parent[find(bridges[i])] = find(bridges[i] + 1);   // bridges[i] nối chân i và i+1
    int hits = 0;
    for (int a = 0; a &lt; 8; a++)
        for (int b = a + 1; b &lt; 8; b++)
            if (find(a) == find(b)) { printf("  thông mạch giữa chân %d và chân %d -&gt; BÁO LỖI (hai chân này không được nối)&#92;n", a + 1, b + 1); hits++; }
    if (!hits) printf("  không cặp chân nào thông nhau: đạt&#92;n");
}</code></pre>
<div class="out">== Chẩn đoán mối hàn từ quan sát ==
  1 mối hàn đẹp =&gt; TỐT: bóng, lõm, dính cả pad lẫn chân
  2 xỉn, sần (nghi nguội) =&gt; NGHI: bề mặt xỉn, sần (cold joint) -&gt; làm lại
  3 thiếc vón cục =&gt; XẤU: thiếc không dính một bên (dry joint) -&gt; hở hoặc chập chờn
  4 chỉ dính pad =&gt; XẤU: thiếc không dính một bên (dry joint) -&gt; hở hoặc chập chờn
  5 thừa thiếc =&gt; XẤU: thừa thiếc, che mất chân -&gt; không kiểm được, dễ ẩn lỗi
  6 chạm pad bên cạnh =&gt; XẤU: cầu thiếc (bridge) -&gt; chập hai chân

== Kiểm thông mạch dãy 8 chân, không có cầu thiếc ==
  không cặp chân nào thông nhau: đạt

== Có cầu thiếc giữa chân 3-4 và chân 4-5 ==
  thông mạch giữa chân 3 và chân 4 -&gt; BÁO LỖI (hai chân này không được nối)
  thông mạch giữa chân 3 và chân 5 -&gt; BÁO LỖI (hai chân này không được nối)
  thông mạch giữa chân 4 và chân 5 -&gt; BÁO LỖI (hai chân này không được nối)</div>
<p>Hai điều rút ra: (1) khi một mối chạm pad bên cạnh, nó kéo theo chập; (2) bắc cầu lan truyền: cầu giữa 3–4 và 4–5 làm cả ba chân 3, 4, 5 thông nhau — ba cặp báo lỗi. Với chân dãy 2,54 mm thì bạn dùng chế độ thông mạch của đồng hồ để kiểm tra từng cặp kề nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mối hàn trông "dính" nhưng không thông.</strong> Thiếc cục tròn đậu trên pad, chạm chân nhưng không ngấm vào cả hai: nhìn qua thì như xong, nhưng chạm khẽ là hở. Cách tránh: nhìn cho thấy thiếc ôm chân và phủ pad (hình nón lõm), rồi đo thông mạch; lay nhẹ linh kiện bằng nhíp xem có xê dịch không (khi đã nguội, mạch đã ngắt điện).</p></div>

<h3>8. Chuyện thật: râu thiếc và vì sao thiếc không chì khiến người ta lo</h3>
<p>Khi EU bắt đầu áp dụng chỉ thị RoHS (có hiệu lực từ 1/7/2006), ngành điện tử chuyển mạnh sang hàn không chì. Một lo ngại kỹ thuật đi kèm: <strong>râu thiếc</strong> (tin whiskers) — những sợi kim loại cực mảnh có thể mọc từ bề mặt thiếc nguyên chất theo thời gian và gây chập giữa hai điểm gần nhau. NASA có hẳn một trang tổng hợp các sự cố được cho là do râu thiếc. Một ví dụ hay được nhắc là vệ tinh Galaxy IV (mất điều khiển ngày 19/5/1998): chủ vận hành cho rằng do râu thiếc; một số nhà khoa học lại đưa nguyên nhân khác (electron năng lượng cao), nên nguyên nhân chính xác <em>vẫn có tranh luận</em>. Bài học không phụ thuộc vào ai đúng: <strong>mạch vẫn có thể hỏng vì vật liệu mối hàn rất lâu sau khi bạn rời bàn hàn.</strong></p>
<p><strong>Cách phòng (ở mức nhà sản xuất):</strong> chọn vật liệu mạ và hợp kim phù hợp, phủ lớp bảo vệ (conformal coating) đúng cách, và kiểm tra bằng kính hiển vi. Với bạn làm đồ án: không cần lo râu thiếc, nhưng nên nhớ rằng "chạy được hôm nay" chưa phải "chạy được năm năm". Nguồn tham khảo: trang <a href="https://nepp.nasa.gov/whisker/failures/" target="_blank" rel="noopener">NASA NEPP — Tin Whisker failures</a>.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p><strong>(a) Tinkercad Circuits — breadboard thật như ở lab IOT102.</strong> Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> (cần tài khoản Autodesk miễn phí — bạn có thể đã có từ môn IOT102). Tạo mạch mới, kéo Arduino UNO, một breadboard cỡ nhỏ, một LED và một điện trở 220 Ω. Lắp đúng như mạch A ở chương trình 01:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Dây 1</td><td>chân 13 của UNO</td><td>⇒ lỗ a3 của breadboard</td></tr>
<tr><td>Điện trở 220 Ω</td><td>một đầu</td><td>⇒ lỗ c3</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu kia</td><td>⇒ lỗ c8</td></tr>
<tr><td>LED đỏ</td><td>anode (chân dài)</td><td>⇒ lỗ d8</td></tr>
<tr><td>LED đỏ</td><td>cathode</td><td>⇒ lỗ d12</td></tr>
<tr><td>Dây 2</td><td>lỗ a12</td><td>⇒ ray GND (dưới)</td></tr>
<tr><td>Dây 3</td><td>GND của UNO</td><td>⇒ ray GND (dưới)</td></tr>
</tbody>
</table>
<p>Dán sketch nhấp nháy tối giản (<code>pinMode(13, OUTPUT); digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500);</code> trong <code>loop</code>) rồi bấm Start Simulation. (Đếm cột theo số in dọc mép bảng và hàng theo chữ a–j nếu bảng có in; nếu không, đếm từ góc.) <strong>Bạn sẽ thấy:</strong> LED nhấp nháy chu kỳ một giây. Rồi gây lỗi như mạch B: dời cathode LED sang e8 (cùng cột với anode d8) — LED ngừng sáng dù code không đổi. Gây lỗi như mạch C: dời một chân điện trở sang cột 9 — mạch hở, LED tắt hẳn. (Tinkercad có thể hiển thị khác nhau giữa các phiên bản; điều không đổi là quy tắc cột 5 lỗ.)</p>
<p><strong>(b) Wokwi — quét thông mạch bằng Arduino.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO</a> (dự án mới chạy ngay, không cần đăng nhập). Thêm hai nút bấm (pushbutton), và nối <em>chéo góc</em> để chắc chắn (hai chân cùng một bên nút luôn thông nhau bên trong; chéo góc là chân qua nút bấm):</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Nút bấm SW1</td><td>chân trái phía trên</td><td>⇒ chân <code>2</code> của UNO</td></tr>
<tr><td>Nút bấm SW1</td><td>chân phải phía dưới (chéo góc)</td><td>⇒ chân <code>3</code> của UNO</td></tr>
<tr><td>Nút bấm SW2</td><td>chân trái phía trên</td><td>⇒ chân <code>3</code> của UNO</td></tr>
<tr><td>Nút bấm SW2</td><td>chân phải phía dưới (chéo góc)</td><td>⇒ chân <code>4</code> của UNO</td></tr>
</tbody>
</table>
<p><strong>Giữ hai nút cùng lúc.</strong> Chuột chỉ giữ được một nút tại một thời điểm, nên hãy gán cho mỗi nút một phím tắt: trong thẻ <code>diagram.json</code>, thêm thuộc tính <code>key</code> cho từng pushbutton (Wokwi có ghi thuộc tính này cho <code>wokwi-pushbutton</code>):</p>
<pre><code class="language-json">{ "type": "wokwi-pushbutton", "id": "btn1", "attrs": { "key": "1" } }
{ "type": "wokwi-pushbutton", "id": "btn2", "attrs": { "key": "2" } }</code></pre>
<p>Bấm Start, click một lần vào vùng mạch để nó nhận bàn phím, rồi giữ cùng lúc phím <code>1</code> và <code>2</code> — cả hai nút ở trạng thái bấm chừng nào phím còn giữ. <em>Phương án dự phòng nếu phím tắt không chạy trên trình duyệt của bạn:</em> giữ SW1 bằng chuột và thêm một dây jumper nối tay từ chân <code>3</code> sang chân <code>4</code> của UNO (một "cầu thiếc" làm bằng tay); kết quả vẫn là ba cặp. Xong thì xoá dây đó.</p>
<p>Dán sketch sau vào <code>sketch.ino</code>, bấm Start, mở Serial Monitor:</p>
<pre><code class="language-cpp">const uint8_t PINS[] = {2, 3, 4, 5};
const uint8_t N = sizeof(PINS) / sizeof(PINS[0]);

void setup() {
  Serial.begin(9600);
  for (uint8_t i = 0; i &lt; N; i++) pinMode(PINS[i], INPUT_PULLUP);   // pull-up trong chip ~20-50 kΩ
}

void loop() {
  uint8_t found = 0;
  for (uint8_t i = 0; i &lt; N; i++) {
    digitalWrite(PINS[i], LOW);        // đang là INPUT: ghi LOW tắt pull-up, tránh xung HIGH
    pinMode(PINS[i], OUTPUT);          // giờ mới kéo xuống LOW
    for (uint8_t j = i + 1; j &lt; N; j++) {
      if (digitalRead(PINS[j]) == LOW) {   // chân kia bị kéo theo -&gt; có đường nối
        Serial.print("THONG: D"); Serial.print(PINS[i]);
        Serial.print(" &lt;-&gt; D"); Serial.println(PINS[j]);
        found++;
      }
    }
    pinMode(PINS[i], INPUT_PULLUP);
  }
  if (!found) Serial.println("khong co cap nao thong");
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 05 ở trên, cùng thuật toán quét.)</p>
<div class="callout ok"><p><strong>Bạn sẽ thấy:</strong> Serial Monitor in mỗi nửa giây dòng <code>khong co cap nao thong</code>. Click giữ SW1: xuất hiện <code>THONG: D2 &lt;-&gt; D3</code>. Giữ cả SW1 và SW2 (phím <code>1</code> + <code>2</code>, hoặc SW1 cùng dây nối tay D3–D4): ba dòng <code>D2 &lt;-&gt; D3</code>, <code>D2 &lt;-&gt; D4</code>, <code>D3 &lt;-&gt; D4</code> — đúng như kịch bản "cầu thiếc bắc cầu" của chương trình 05. (Nếu giao diện nút bấm Wokwi khác mô tả, hãy đọc nhãn chân trong hộp thuộc tính; điều quan trọng là bấm nút nối hai chân.)</p></div>
<p>Thử thêm trên <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>: vẽ nguồn 5 V, điện trở 220 Ω và LED nối tiếp; rồi chèn thêm một điện trở 100 Ω nối tiếp (tiếp xúc xấu mô phỏng) và xem dòng điện giảm. Đối chiếu với bảng ở chương trình 02 (dòng chỉ lệch chút vì Falstad dùng điện áp thuận LED riêng).</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>); máy Mac/Linux thường có sẵn, Windows dùng MSYS2/MinGW hoặc WSL. Đứng ở thư mục gốc dự án:</p>
<pre><code class="language-bash">cd chay/emb-4-2-breadboard-han
cc -std=c11 -Wall -O2 -o 01-breadboard-luoi 01-breadboard-luoi.c -lm &amp;&amp; ./01-breadboard-luoi
cc -std=c11 -Wall -O2 -o 02-tiep-xuc 02-tiep-xuc.c -lm &amp;&amp; ./02-tiep-xuc
cc -std=c11 -Wall -O2 -o 03-chan-dip 03-chan-dip.c -lm &amp;&amp; ./03-chan-dip
cc -std=c11 -Wall -O2 -o 04-moi-han 04-moi-han.c -lm &amp;&amp; ./04-moi-han
cc -std=c11 -Wall -O2 -o 05-quet-thong-mach 05-quet-thong-mach.c -lm &amp;&amp; ./05-quet-thong-mach</code></pre>
<p>Kết quả khớp các khối đen ở trên (đó là output thật, chép từ tệp <code>.txt</code> cùng thư mục). Đổi dữ liệu rồi chạy lại là cách học nhanh nhất; mục 🧪 bên dưới có các thí nghiệm cụ thể.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Breadboard cho ý tưởng, PCB cho sản phẩm.</strong> Kỹ sư dựng nhanh một "bản chứng minh ý tưởng" (proof of concept) trên breadboard hoặc board phát triển, rồi chuyển sang PCB cho bản thật. Không ai giao một sản phẩm bán ra trên breadboard.</li>
<li><strong>Bring-up (khởi động board mới).</strong> Khi nhận PCB mới về, người ta bật nguồn có <em>giới hạn dòng</em>, đo các đường nguồn bằng đồng hồ/oscilloscope trước khi cho chip chạy, kiểm thông mạch những nơi nghi chập, rồi mới nạp firmware. Nhiều lỗi bị bắt ở bước đo nguồn này.</li>
<li><strong>Hàn theo tiêu chuẩn.</strong> Chất lượng mối hàn trong sản xuất được đánh giá theo các tiêu chuẩn của IPC (như IPC-A-610 về tiêu chí chấp nhận, J-STD-001 về yêu cầu hàn). Nhà máy dùng lò hàn reflow cho linh kiện dán (SMD), hàn sóng cho linh kiện xuyên lỗ, và kiểm tra bằng mắt, kính hiển vi hoặc máy kiểm quang tự động; BGA kiểm bằng tia X. Hàn tay dành cho sửa chữa, mẫu thử.</li>
<li><strong>Kiểm soát tĩnh điện (ESD).</strong> Khu làm việc có thảm, vòng tay nối đất, túi chống tĩnh điện; có tiêu chuẩn riêng cho chương trình kiểm soát ESD.</li>
<li><strong>Phiên bản và tài liệu.</strong> Mỗi board có phiên bản (Rev A, B…), có hướng dẫn lắp và bảng vật tư (BOM, bài 4.1). Khi sửa nóng bằng dây bắc cầu (rework), lỗi được ghi lại để bản PCB sau sửa hẳn.</li>
<li><strong>Quy trình an toàn.</strong> Khu hàn có hút khói, kính, đào tạo trước khi được dùng; điện lưới chỉ do người có chứng chỉ xử lý.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Trên breadboard, vì sao e8 và f8 không thông nhau dù nằm cạnh nhau?"</strong> — Rãnh giữa không có kim loại: nửa a–e và nửa f–j của cùng một cột là hai kẹp riêng. Rãnh được thiết kế để chip DIP vắt qua mà các chân đối diện không chập.</li>
<li><strong>"Mạch chạy được rồi tự nhiên ngừng, lắc nhẹ lại chạy — bạn nghi gì?"</strong> — Tiếp xúc lỏng (kẹp mòn, chân cắm nông, dây đứt ngầm) hoặc mối hàn nguội. Kiểm bằng thông mạch từng lưới, thay dây, cắm lại chân, và nhìn mối hàn dưới kính lúp.</li>
<li><strong>"Cấp động cơ từ ray breadboard có được không?"</strong> — Không nên: dòng lớn qua tiếp xúc lò xo gây sụt áp, nóng và chập chờn; cấp nguồn riêng, dùng transistor/MOSFET để điều khiển, nối mass chung (bài 3.4, 1.4). Nhắc thêm: breadboard cũng không hợp tín hiệu rất nhanh.</li>
</ol>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li><strong>Bài 4.1</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">Sơ đồ nguyên lý</a>): "lưới" và netlist — breadboard là nơi bạn tạo lưới bằng tay.</li>
<li><strong>Bài 1.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">Đo đạc an toàn</a>): chế độ thông mạch của đồng hồ vạn năng.</li>
<li><strong>Bài 2.4</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">Diode và LED</a>): cực tính khi cắm.</li>
<li><strong>Bài 4.3</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">Mô phỏng mạch</a>) dạy kiểm mạch trước khi cắm; <strong>bài 4.4</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">Mức logic</a>) giải thích chân thả nổi và điện trở kéo; <strong>bài 4.5</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">PCB với KiCad</a>) là bước tiếp theo sau perfboard.</li>
<li><strong>Bài 5.2</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Thanh ghi</a>): <code>DDRx/PORTx/PINx</code> ở mục 4 đi sâu ở đó.</li>
<li><strong>IOT102:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">bài 3.1</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">bài 3.2</a>; <a href="/courses/computer-organization-and-architecture">CEA201</a> cho chuyện cổng I/O là các bit.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-breadboard-luoi</code>. Mở <code>01-breadboard-luoi.c</code>, trong <code>main</code> trong mảng <code>pg</code> đổi chân LED <code>"d12"</code> thành <code>"d13"</code>, đoán trước dòng nào báo HỞ rồi chạy. Sau đó đổi lần gọi <code>check("D'…", 1, …)</code> thành tham số <code>0</code> và xác nhận LED lại sáng.</li>
<li>Trong <code>02-tiep-xuc.c</code> thêm các giá trị <code>0.5</code> và <code>5.0</code> vào mảng <code>rcs</code>, đoán dòng LED rồi chạy; tìm Rc làm dòng còn khoảng một nửa so với Rc = 0 (gợi ý: dòng tỉ lệ nghịch với R + Rc).</li>
<li>Trong <code>03-chan-dip.c</code> đổi <code>c0</code> thành 1 và 20; xem cột lớn nhất in ra và so với 30 cột của mô hình (cột lớn nhất bằng <code>c0 + 13</code>).</li>
<li>Trong <code>04-moi-han.c</code> thêm một phần tử vào <code>cases</code> mô tả mối hàn "bóng, lõm, ướt cả pad và chân nhưng thừa thiếc" và đoán kết luận trước khi chạy; đổi mảng <code>br</code> thành <code>{0}</code> với <code>nb = 1</code> để có một cầu duy nhất giữa chân 1 và 2 (chỉ số từ 0).</li>
<li>Dựng mạch A trên Tinkercad (bảng 🔌 a) và gây lỗi B và C; rồi dựng bộ quét thông mạch trên Wokwi (bảng 🔌 b) và bấm cả hai nút.</li>
</ol>
<p><strong>Đạt khi:</strong> (a) bạn giải thích được vì sao mạch B ở chương trình 01 có LED "chập" dù không có dây nào sai về mặt mạch; (b) Serial Monitor trên Wokwi hiện đúng ba cặp khi giữ cả hai nút (phím 1 + 2, hoặc SW1 cùng dây nối tay D3–D4); (c) bạn viết được năm bước gỡ lỗi mạch theo thứ tự mà không nhìn bài; (d) bạn kể được ít nhất bốn nguy cơ khi hàn và cách phòng từng cái.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Breadboard (bảng cắm không cần hàn)</span><span class="v">Bảng nhựa có lưới lỗ 2,54 mm, dưới là các kẹp kim loại nối từng nhóm lỗ.</span></div>
<div class="kv"><span class="k">Power rail (ray nguồn)</span><span class="v">Dải lỗ chạy dọc mép breadboard, dùng cho nguồn và GND; có bảng ngắt đôi giữa chừng.</span></div>
<div class="kv"><span class="k">Jumper wire (dây cắm)</span><span class="v">Dây ngắn để nối hai lỗ; loại lõi đặc cho breadboard, loại Dupont có đầu cắm cho header.</span></div>
<div class="kv"><span class="k">DIP (vỏ hai dãy chân thẳng)</span><span class="v">Kiểu vỏ chip có hai dãy chân xuyên lỗ; vắt qua rãnh giữa breadboard.</span></div>
<div class="kv"><span class="k">Solder (thiếc hàn / hàn)</span><span class="v">Hợp kim nóng chảy thấp dùng nối chân linh kiện với pad; cũng là động từ "hàn".</span></div>
<div class="kv"><span class="k">Flux (chất trợ hàn)</span><span class="v">Hợp chất làm sạch oxit để thiếc ướt kim loại; thường nằm trong lõi dây thiếc.</span></div>
<div class="kv"><span class="k">Cold joint (mối hàn nguội)</span><span class="v">Mối hàn đủ nhiệt hoặc bị lay khi đông: xỉn, sần, dẫn điện chập chờn.</span></div>
<div class="kv"><span class="k">Bridge (cầu thiếc)</span><span class="v">Thiếc nối nhầm hai pad/chân gần nhau, gây chập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Breadboard nối theo cột năm lỗ (nửa trên a–e, nửa dưới f–j) và theo ray dọc; rãnh giữa không nối hai nửa nên chip DIP vắt ngang không chập.</li>
<li>Lỗi cắm hay gặp: lệch cột, hai chân cùng một nhóm 5 lỗ, ray ngắt đôi, quên mass chung, đảo cực, IC ngược; kiểm bằng nhìn, thông mạch, đo áp rồi mới nghi code.</li>
<li>Điện trở của dây gần như bằng không; điện trở của chỗ tiếp xúc mới là vấn đề — nên breadboard chỉ hợp dòng nhỏ và tín hiệu chậm.</li>
<li>Hàn: làm nóng cả chân lẫn pad, cho thiếc vào chỗ nóng, rút thiếc rồi rút mỏ, để nguội đứng yên; mối tốt bóng, lõm, ôm chân.</li>
<li>An toàn mỏ hàn: đế mỏ, kính, thông thoáng, tránh chì, rửa tay, tĩnh điện, và điện lưới 220 V không tự đụng khi chưa có người hướng dẫn.</li>
<li>Cùng thuật toán "kéo một chân xuống, xem chân nào tụt theo" chạy được cả trên máy tính (kiểm thử) lẫn Arduino (quét thông mạch).</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Use a Breadboard</span><span class="lc-sub">Hướng dẫn có hình về hàng nối, ray nguồn và lỗi hay gặp; đọc để luyện thêm.</span></span>
</a>
<a class="link-card" href="https://learn.adafruit.com/adafruit-guide-excellent-soldering" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Adafruit — Guide to Excellent Soldering</span><span class="lc-sub">Hướng dẫn hàn từng bước có ảnh: chọn dụng cụ, hàn đúng, mối tốt/xấu.</span></span>
</a>
<a class="link-card" href="https://nepp.nasa.gov/whisker/failures/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NASA NEPP — Tin whisker failures</span><span class="lc-sub">Trang tổng hợp các sự cố được cho là do râu thiếc; đọc để thấy mối hàn hỏng ngoài đời.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">Breadboard ảo giống bộ KIT IOT102; gây lỗi cắm rồi tìm lỗi để luyện mắt.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Tài liệu mô phỏng Arduino/ESP32: cách thêm linh kiện và nối dây cho mục 🔌.</span></span>
</a>
<div class="callout warn"><p><strong>An toàn.</strong> Cả bài chạy trên máy tính và mô phỏng nên không có gì nguy hiểm. Khi có kit và mỏ hàn thật: làm cùng người đã quen hàn, đeo kính, thông thoáng, đặt mỏ lên đế. Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn; mạch dùng lưới phải qua module relay cách ly hoặc chỉ mô phỏng. Pin LiPo không đoản mạch, không hàn trực tiếp vào cực pin; chống tĩnh điện cho chip.</p></div>
</div>
`,
    },
    {
      title: "4.3 — Simulating before building: Falstad, Tinkercad, Wokwi|||4.3 — Mô phỏng trước khi lắp: Falstad, Tinkercad, Wokwi",
      slug: "emb-4-3-mo-phong-mach",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng Falstad, Tinkercad và Wokwi để thử mạch và firmware trước khi lắp, hiểu bên trong bộ mô phỏng (6 demo C chạy thật) và biết mô phỏng quên những gì.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Circuit simulation</span>
<h2>Simulation lets you try a circuit and its firmware before you plug in a single wire — but it is only right about what it knows, so you must know what it forgets</h2>
<p class="lead">Lesson 4.2 taught you to build a real circuit. This lesson covers the step <em>before</em> that, and the one you will use most while you have no kit: <strong>simulation</strong> (letting the computer "run" the circuit in software). You will use three tools that run in the browser: <strong>Falstad</strong> to watch current and voltage flow through a circuit, <strong>Tinkercad Circuits</strong> to wire an Arduino like in the IOT102 lab, and <strong>Wokwi</strong> to run real firmware on a virtual microcontroller. You will also look <em>inside</em> a simulator (which equations it solves, why the time step matters) with six C programs that really run, and learn the most important part: <strong>what simulation forgets</strong>, so a circuit that works on screen does not surprise you on the bench.</p>

<h3>0. Why this matters: try first, build second</h3>
<p><strong>Everyday picture.</strong> A pilot learns on a flight simulator before sitting in a real cockpit: a crash happens on screen and nobody is hurt. Circuit simulation is the electronics flight simulator: wrong wiring, wrong resistor, wrong code — a virtual part does not burn and costs nothing. But every simulator differs from real life somewhere, and a good pilot knows where. This lesson makes you that kind of person.</p>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Already covered in IOT102 lesson 2.3</a>: you know that Arduino IDE, Tinkercad and Fritzing do three different jobs, and the line "simulators lie — politely". Here we go deeper: <em>why</em> they lie, <em>where</em>, and how two new tools (Falstad, Wokwi) fill the gaps Tinkercad cannot reach.</p>
<ul>
<li><strong>IOT102 lab:</strong> the KIT you borrow from the library is time-limited; simulation lets you do the exercise at home late at night without the KIT in your hands.</li>
<li><strong>No hardware of your own yet:</strong> this whole course can be studied on the three tools in this lesson. A real kit is only a bonus.</li>
<li><strong>Group project / internship:</strong> before the whole team waits for someone to bring a board, the person writing the code can already run the logic on Wokwi and send everyone a link.</li>
</ul>
<p>Three tools, three jobs — picking the wrong one wastes hours:</p>
<table>
<thead><tr><th>Tool</th><th>What it simulates</th><th>Strong at</th><th>Cannot do</th></tr></thead>
<tbody>
<tr><td><strong>Falstad</strong> (circuit simulator)</td><td>Current and voltage in simple analog/digital circuits, over time</td><td>Seeing current flow, voltage graphs, capacitor charging, dividers, LEDs, transistors</td><td>Does not run Arduino/ESP32 code</td></tr>
<tr><td><strong>Tinkercad Circuits</strong></td><td>Arduino UNO + breadboard + common parts, runs a sketch</td><td>Matches the school lab; has virtual meters; easy to screenshot for reports</td><td>Few board types; not every library works</td></tr>
<tr><td><strong>Wokwi</strong></td><td>A virtual microcontroller CPU running really compiled firmware: UNO, ESP32, Pico, some STM32</td><td>Runs the exact code, registers, interrupts, many peripherals, Serial Monitor</td><td>Does not model electrical detail (voltage sag, noise) the way Falstad does</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Falstad</span><span class="lz-d">Is the circuit right? How much current and voltage? Any limit exceeded?</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Tinkercad / Wokwi</span><span class="lz-d">Does the code do the right thing? Are the pins wired right?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Real breadboard</span><span class="lz-d">Lesson 4.2: build, measure, see what the simulation missed.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">PCB</span><span class="lz-d">Lesson 4.5: draw the printed circuit board and order it.</span></div>
</div>
<p>The picture above carries the idea of the whole lesson: on the left, a virtual circuit on a laptop screen; on the right, the very same circuit built on a breadboard. The two agree in <em>logic</em> and differ in <em>physics</em> — those differences are the content of section 5. This paragraph makes sense on its own without the picture.</p>

<h3>1. Falstad: seeing current and voltage</h3>
<p>Open the <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> — it runs in the browser, no account needed. A running circuit shows dots moving along the wires (that is current — the dots move faster or slower with larger or smaller current) and colours wires by voltage (green is positive voltage, red is negative, grey is zero — the ground level). Hover over a component and the lower-right corner of the circuit area shows its voltage and current. Right-click a component for <em>View in Scope</em> (view on a virtual oscilloscope) to graph voltage over time. Menu names may differ a little between versions; if you cannot find an item, right-click on an empty area to open the draw-component menu.</p>
<p><strong>Picture it.</strong> Falstad is like a transparent water pipe with gauges attached: you see where the water (current) flows, the water level (voltage) in each section, and when you change one valve (a resistor) every gauge jumps at once.</p>

<h3>2. Inside Falstad: what a simulator really computes</h3>
<p>A circuit simulator has no magic. It does four things again and again:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Write equations</span><span class="lz-v">Every "node" (a spot where wires meet) has an unknown voltage. Kirchhoff's current law (lesson 1.3): the current flowing into a node equals the current flowing out. Each node gives one equation.</span></div>
<div class="lz-layer"><span class="lz-k">2. Solve the system</span><span class="lz-v">The machine solves all equations at once (Gaussian elimination on a matrix). Out come the node voltages, and from them each component's current.</span></div>
<div class="lz-layer"><span class="lz-k">3. Nonlinear parts: iterate</span><span class="lz-v">LEDs, diodes and transistors do not obey Ohm. The machine guesses a voltage, computes the error, corrects, and repeats until the error is about zero (convergence).</span></div>
<div class="lz-layer"><span class="lz-k">4. Capacitors and inductors: time steps</span><span class="lz-v">Cut time into tiny slices dt. In each slice replace the capacitor with an equivalent "resistor + current source" and solve again. Repeat thousands of times per second.</span></div>
</div>
<p>See it yourself in small program 01. It solves a loaded voltage divider (a system of 3 equations) and then an LED + resistor circuit by iteration. The solver function is only a few lines:</p>
<pre><code class="language-c">// Solve n equations (n &lt;= 4) by Gaussian elimination: each row is an equation, the last column is the right-hand side
static void giai(int n, double a[4][5]) {
  for (int c = 0; c &lt; n; c++) {
    int p = c;
    for (int r = c + 1; r &lt; n; r++) if (fabs(a[r][c]) &gt; fabs(a[p][c])) p = r;
    for (int k = 0; k &lt;= n; k++) { double t = a[c][k]; a[c][k] = a[p][k]; a[p][k] = t; }
    for (int r = 0; r &lt; n; r++) {
      if (r == c) continue;
      double f = a[r][c] / a[c][c];
      for (int k = c; k &lt;= n; k++) a[r][k] -= f * a[c][k];
    }
  }
  for (int i = 0; i &lt; n; i++) a[i][n] /= a[i][i];
}</code></pre>
<p>The circuit: a 5 V source, two 10 kΩ resistors in series, and a 10 kΩ load in parallel with R2 (for example, the input of another circuit). Each row of the matrix is one equation. There are three unknowns: v1 (voltage of the source node), v2 (the middle node) and i_s (the current through the source). Row 1 says "the currents leaving node 1 sum to zero" (the current through R1 plus the source current). Row 2 is the same law for node 2 (current arriving through R1 equals current going down through R2 and the load). Row 3 just states "the ideal source holds v1 = Vs = 5 V". Three unknowns need three equations. In this lesson you only need to follow the idea; you do not need to build the matrix yourself.</p>
<pre><code class="language-c">  printf("=== A. Cau chia ap co tai (gia dinh: Vs=5 V, R1=10k, R2=10k, RL=10k) ===&#92;n");
  double Vs = 5.0, R1 = 10e3, R2 = 10e3, RL = 10e3;
  // Unknowns: v1 (source node), v2 (middle node), i_s (current through the source)
  double g1 = 1 / R1, g2 = 1 / R2, gl = 1 / RL;   // g = 1/R, conductance
  double a[4][5] = {
    { g1, -g1, 1, 0 },           // node 1: g1*(v1-v2) + i_s = 0
    { -g1, g1 + g2 + gl, 0, 0 }, // node 2: g1*(v2-v1) + g2*v2 + gl*v2 = 0
    { 1, 0, 0, Vs },             // ideal source: v1 = Vs
  };
  giai(3, a);</code></pre>
<p>The LED part: the diode model has an exponential formula — current rises extremely fast with voltage — so it cannot be solved in one shot. The machine guesses, corrects, repeats (Newton's method). The circuit: a 5 V source → resistor R → LED → ground; the same current flows through both R and the LED. Let <code>f</code> be "current through R minus current through the LED": the right answer is the LED voltage that makes <code>f = 0</code>. <code>df</code> is the slope of <code>f</code>; Newton "follows the slope" to make a new guess: new guess = old guess − f/df. Is, n, Vt are three numbers that shape the LED's current–voltage curve (Is: a tiny leakage current; n: the ideality factor; Vt: the thermal voltage, about 25.85 mV at room temperature). One real detail of every simulator: it must <em>limit the step</em>, because one bad guess can make the exponential explode:</p>
<pre><code class="language-c">  printf("&#92;n=== B. LED + dien tro, lap Newton co kim buoc (gia dinh: Vs=5 V, R=330 ohm, Is=1e-19 A, n=2, Vt=25.85 mV) ===&#92;n");
  double R = 330, Is = 1e-19, n = 2, Vt = 0.02585, vd = 0.6;   // vd: initial guess of the LED voltage
  for (int it = 1; it &lt;= 40; it++) {
    double id = Is * (exp(vd / (n * Vt)) - 1);                   // LED current from the diode equation
    double f = (Vs - vd) / R - id;                               // current through R minus current through the LED, must be 0
    double df = -1 / R - Is * exp(vd / (n * Vt)) / (n * Vt);     // derivative of f
    double moi = vd - f / df;                                    // Newton step
    if (moi &gt; vd + 0.1) moi = vd + 0.1;                          // limit the step: at most +0.1 V per iteration
    printf("lan %2d: Vled = %.5f V, sai lech dong = %+.3e A&#92;n", it, vd, f);
    if (fabs(moi - vd) &lt; 1e-9) { vd = moi; break; }
    vd = moi;
  }</code></pre>
<p>(The values Is, n, Vt are an example model chosen to give about 2 V across the LED; a real LED has its own characteristics — see lesson 2.4 and the datasheet.) The real run:</p>
<div class="out">=== A. Cau chia ap co tai (gia dinh: Vs=5 V, R1=10k, R2=10k, RL=10k) ===
ma tran G (dong = nut 1, nut 2, nguon): [1.0e-04 -1.0e-04 1 | 0] [-1.0e-04 3.0e-04 0 | 0] [1 0 0 | 5]
v1 = 5.0000 V, v2 = 1.6667 V, dong nguon = 0.3333 mA
khong tai (cong thuc Vs*R2/(R1+R2)) = 2.5000 V
co tai    (cong thuc, R2//RL)       = 1.6667 V

=== B. LED + dien tro, lap Newton co kim buoc (gia dinh: Vs=5 V, R=330 ohm, Is=1e-19 A, n=2, Vt=25.85 mV) ===
lan  1: Vled = 0.60000 V, sai lech dong = +1.333e-02 A
lan  2: Vled = 0.70000 V, sai lech dong = +1.303e-02 A
lan  3: Vled = 0.80000 V, sai lech dong = +1.273e-02 A
lan  4: Vled = 0.90000 V, sai lech dong = +1.242e-02 A
lan  5: Vled = 1.00000 V, sai lech dong = +1.212e-02 A
lan  6: Vled = 1.10000 V, sai lech dong = +1.182e-02 A
lan  7: Vled = 1.20000 V, sai lech dong = +1.152e-02 A
lan  8: Vled = 1.30000 V, sai lech dong = +1.121e-02 A
lan  9: Vled = 1.40000 V, sai lech dong = +1.091e-02 A
lan 10: Vled = 1.50000 V, sai lech dong = +1.061e-02 A
lan 11: Vled = 1.60000 V, sai lech dong = +1.030e-02 A
lan 12: Vled = 1.70000 V, sai lech dong = +9.981e-03 A
lan 13: Vled = 1.80000 V, sai lech dong = +9.565e-03 A
lan 14: Vled = 1.90000 V, sai lech dong = +8.481e-03 A
lan 15: Vled = 2.00000 V, sai lech dong = +2.773e-03 A
lan 16: Vled = 2.02214 V, sai lech dong = -6.720e-04 A
lan 17: Vled = 2.01862 V, sai lech dong = -2.205e-05 A
lan 18: Vled = 2.01849 V, sai lech dong = -2.591e-08 A
lan 19: Vled = 2.01849 V, sai lech dong = -3.594e-14 A
ket qua: Vled = 2.018 V, dong = 9.03 mA</div>
<p>Three things to read. One: without the load the divider gives 2.5 V; with a 10 kΩ load it drops to 1.6667 V — exactly the "load skews the divider" of lesson 1.3, and the simulator sees it without being told, because it solves the true equations. Two: the LED settles at about 2.018 V and 9.03 mA in this example model — matching the LED resistor calculation of lesson 2.4. Three: from step 1 to step 15 the simulator only creeps up 0.1 V per step (the step limit); once near the answer it converges in a few more steps (step 19).</p>
<p>Now time. Program 02 simulates a capacitor charging through a resistor (lesson 2.2), cutting time into slices dt. The core function, copied from the file:</p>
<pre><code class="language-c">static double mo_phong(double R, double C, double Vs, double dt, double T) {
  double v = 0.0, G = C / dt, gR = 1.0 / R;   // v: capacitor voltage; G: the capacitor's stand-in conductance
  int buoc = (int)(T / dt + 0.5);              // number of time steps
  for (int i = 0; i &lt; buoc; i++) {
    // At the capacitor node: gR*(v_new - Vs) + G*(v_new - v_old) = 0
    v = (gR * Vs + G * v) / (gR + G);
  }
  return v;
}</code></pre>
<p>With the example R = 10 kΩ, C = 100 µF, the time constant τ = R × C = 1 second. Try four step sizes:</p>
<div class="out">=== RC: tau = R*C = 1.000 s (R=10000 ohm, C=100 uF, Vs=5.0 V) ===
dt (s)     V(t=1tau)    V(t=5tau)    sai lech 1tau
1.000      2.5000       4.8438       -0.6606 V
0.100      3.0723       4.9574       -0.0883 V
0.010      3.1514       4.9655       -0.0092 V
0.001      3.1597       4.9662       -0.0009 V
dung (cong thuc): V(1tau) = 3.1606 V, V(5tau) = 4.9663 V

Dien ap tu theo thoi gian (dt = 0.01 s):
t = 0 tau: 0.000 V
t = 1 tau: 3.151 V
t = 2 tau: 4.317 V
t = 3 tau: 4.747 V
t = 4 tau: 4.907 V
t = 5 tau: 4.965 V</div>
<p>The exact formula gives V(1τ) = 3.1606 V. A step dt = 1 s (as big as τ) gives 2.5 V — off by more than 0.66 V; dt = 0.001 s is off by under a thousandth of a volt. The smaller the step the more accurate, but the more work. This is why Falstad has a simulation-speed slider and a place to adjust the time step: the faster the signals in the circuit, the smaller the step must be.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the graph and forgetting the time step.</strong> If the circuit has very short pulses (high-frequency PWM, edge times of only a few microseconds) and the simulation step is too large, the simulator "jumps over" the pulse: the graph looks neat and is wrong. How to avoid it: when a graph looks odd, reduce the time step and run again; if the graph changes, the earlier result was not trustworthy. (Button bounce is different: it lasts milliseconds, so a step of about 0.1 ms is enough to see it.)</p></div>

<h3>3. Tinkercad Circuits: wiring an Arduino like the IOT102 lab</h3>
<p>Tinkercad Circuits (by Autodesk) is the tool IOT102 uses: drag an Arduino UNO, breadboard, LED, resistor and button onto the workspace, wire them, paste a sketch, press Start Simulation. Go to <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a> (it needs a free Autodesk account; you often already have one from IOT102). A workflow worth remembering:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Build from the schematic</div><div class="lz-nsub">Have the schematic (lesson 4.1) first, then drag parts. Write the pins on paper: LED on pin 8, button on pin 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Check with the virtual meter</div><div class="lz-nsub">Drag in a multimeter, measure the voltage across the LED and the current through it; compare with your calculation.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Paste the code, Start Simulation</div><div class="lz-nsub">The Code button opens the editor; choose Text mode to write a C++ sketch as in Arduino IDE.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Screenshot + save</div><div class="lz-nsub">Capture the circuit and the Serial Monitor for the project report.</div></div></div>
</div>
<p><strong>A typical scenario (reconstructed, not a sourced incident).</strong> A team building an IOT102 project made an ultrasonic distance alarm in Tinkercad and everything ran smoothly; with the real KIT the LED flickered wildly. A common reason: a GND wire loose in the breadboard (lesson 4.2) or a weak USB supply — two things simulation does not have. So simulation answers "is the <em>logic</em> right?", not "does the <em>real circuit</em> run steadily?".</p>
<p>Practical limits of Tinkercad: few board types, and not every Arduino library works in its code editor. When you need an ESP32, Pico, STM32 or an unusual sensor library, switch to Wokwi.</p>

<h3>4. Wokwi: running real firmware on a virtual microcontroller</h3>
<p>In Falstad you see electricity; in Tinkercad you see an Arduino circuit; in <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi</a> you run <strong>the exact program that would be loaded into the chip</strong>. A new project runs immediately with no login (saving and sharing need an account). Wokwi has new-project pages for the <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Arduino UNO</a>, <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">ESP32</a> and <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Raspberry Pi Pico</a>.</p>
<p>The core difference: Wokwi does not "act out" what the sketch means. It compiles your code with a real compiler toolchain, produces machine code (for the UNO, a <code>.hex</code> file), and then a <strong>CPU simulator</strong> executes each machine instruction of the AVR chip (ATmega328P). For the UNO, the AVR core simulation is the open-source <a href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">avr8js</a> from Wokwi itself.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">.ino sketch</span><span class="lz-d">The C++ code you write.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Compile</span><span class="lz-d">Produces real AVR machine code (.hex).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Virtual CPU</span><span class="lz-d">Executes each instruction, updating virtual registers and memory.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Virtual pin → virtual part</span><span class="lz-d">A PORT register bit changes → the pin changes level → the virtual LED lights.</span></div>
</div>
<h4>Inside the chip: what one line really does</h4>
<p>You have used <code>digitalWrite(13, HIGH)</code>. Underneath, it writes to a <strong>register</strong> (a special memory cell where each bit is a switch controlling hardware; picture a panel of wall switches, each turning on a device). For pin 13 of the UNO, that is bit number 5 of two registers: <code>DDRB</code> (direction: 1 = output) and <code>PORTB</code> (level: 1 = HIGH). The chip's own name for the pin is PB5. Changing exactly one bit uses <strong>bitwise operators</strong>:</p>
<ul>
<li><code>(1 &lt;&lt; 5)</code> builds the mask 00100000 (the number 1 shifted left 5 places) = 0x20.</li>
<li><code>x |= mask</code> turns on the mask's bits and leaves the others. Example x = 00000001, mask = 00100000 → x = 00100001.</li>
<li><code>x &amp;= ~mask</code> turns off the mask's bits (<code>~</code> flips every bit). <code>x ^= mask</code> flips the mask's bits.</li>
</ul>
<p>Program 06 uses two <code>uint8_t</code> variables (8-bit unsigned integers) as fake registers so you can watch each step:</p>
<pre><code class="language-c">  DDRB |= (1 &lt;&lt; PB5);          // set bit 5 = 1: pin 13 becomes an output, other bits unchanged
  in_bit("DDRB |= (1 &lt;&lt; PB5)");
  PORTB |= (1 &lt;&lt; PB5);         // pin 13 high: the L LED lights
  in_bit("PORTB |= (1 &lt;&lt; PB5)");
  PORTB &amp;= ~(1 &lt;&lt; PB5);        // pin 13 low
  in_bit("PORTB &amp;= ~(1 &lt;&lt; PB5)");
  for (int i = 0; i &lt; 3; i++) {
    PORTB ^= (1 &lt;&lt; PB5);       // flip bit 5
    in_bit("PORTB ^= (1 &lt;&lt; PB5)");
  }</code></pre>
<div class="out">=== Thanh ghi gia: bit 5 = chan 13 ===
sau reset                      DDRB=00000000  PORTB=00000000
DDRB |= (1 &lt;&lt; PB5)             DDRB=00100000  PORTB=00000000
PORTB |= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00100000
PORTB &amp;= ~(1 &lt;&lt; PB5)           DDRB=00100000  PORTB=00000000
PORTB ^= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00100000
PORTB ^= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00000000
PORTB ^= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00100000
mat na (1 &lt;&lt; PB5) = 0x20, ~(1 &lt;&lt; PB5) = 0xDF</div>
<p>The second and third columns print the 8 bits of <code>DDRB</code> and <code>PORTB</code>. The third bit from the left (bit 5) is the only one that changes; the other seven stay put — that is the whole purpose of a mask. (Registers and memory-mapped I/O are taught properly in lesson 5.2; controlling pins through registers in lesson 6.2.)</p>
<p>Now the same code runs in Wokwi. A sketch that blinks the board's L LED with real registers:</p>
<pre><code class="language-cpp">// Blink the L LED (pin 13 = PB5) with real registers, no pinMode/digitalWrite
void setup() {
  DDRB |= (1 &lt;&lt; DDB5);       // PB5 as output
}

void loop() {
  PORTB ^= (1 &lt;&lt; PORTB5);    // flip PB5
  delay(500);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as program 06 above: the same <code>|=</code> and <code>^=</code>, the same mask.) Because the virtual CPU performs the real register-write instructions, you can learn register level right in the browser — something Tinkercad (where you rarely see register-level code) is less suited to.</p>
<h4>The professional firmware way: test the logic on the computer</h4>
<p>Simulation is not the only place to try code. Most firmware can be split into <strong>pure functions</strong> — functions that take numbers and return numbers and touch no pins. Such a function runs identically on the computer and on the chip. Program 05 is traffic-light logic (a time-based state machine):</p>
<pre><code class="language-c">enum Den { XANH = 0, VANG = 1, DO_ = 2 };
#define T_XANH 5000UL
#define T_VANG 2000UL
#define T_DO   4000UL

// t_ms: time since power-on (ms); returns which light is on
static enum Den den_tai(unsigned long t_ms) {
  unsigned long p = t_ms % (T_XANH + T_VANG + T_DO);   // position inside one cycle
  if (p &lt; T_XANH) return XANH;
  if (p &lt; T_XANH + T_VANG) return VANG;
  return DO_;
}</code></pre>
<p>And boundary tests — the values right at the moment the light changes, where "off by one" errors live:</p>
<pre><code class="language-c">  int loi = 0;   // automatic tests of the boundary points
  loi += den_tai(0) != XANH;
  loi += den_tai(4999) != XANH;
  loi += den_tai(5000) != VANG;
  loi += den_tai(7000) != DO_;
  loi += den_tai(10999) != DO_;
  loi += den_tai(11000) != XANH;
  printf("kiem thu bien: %s&#92;n", loi == 0 ? "6/6 dat" : "CO LOI");</code></pre>
<div class="out">=== Den giao thong: XANH 5000 ms, VANG 2000 ms, DO 4000 ms ===
t =     0 ms -&gt; XANH
t =  5000 ms -&gt; VANG
t =  7000 ms -&gt; DO
t = 11000 ms -&gt; XANH
t = 16000 ms -&gt; VANG
t = 18000 ms -&gt; DO
t = 22000 ms -&gt; XANH
kiem thu bien: 6/6 dat</div>
<p>The <code>den_tai()</code> function is pasted unchanged into the Wokwi sketch in section 🔌. So: the logic is checked on the computer (fast, automatic), then tried with virtual lights (visible), then on a real board. Each layer catches a different kind of bug. (Testing firmware on the computer goes deeper in lesson 6.6; state machines in lesson 6.4.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the virtual LED stays dark so you assume the code is wrong.</strong> Most "code is right but the LED does not light" cases in simulation come from the <em>wiring</em>, not the code: the LED plugged in backwards (the anode — positive leg — must face the signal pin, the cathode — negative leg — goes to GND), a missing GND wire, or the resistor on the wrong pin. How to avoid it: add a <code>Serial.println</code> to prove the code reaches that line, then check the LED polarity before changing the code.</p></div>

<h3>5. Limits of simulation: what it forgets</h3>
<p>A simulation runs exactly the <em>model</em> its authors put in. Whatever the model lacks, the simulator silently ignores — no error message. This table is a list worth remembering:</p>
<table>
<thead><tr><th>Simulation usually assumes…</th><th>In real life</th><th>How to check</th></tr></thead>
<tbody>
<tr><td>An ideal source, always exactly 5.00 V</td><td>A source has internal resistance and sags when the load grows (motor start)</td><td>Measure with a meter/oscilloscope while the load runs (lessons 1.4, 1.5)</td></tr>
<tr><td>Wires with no resistance and no noise</td><td>Long wires pick up noise; breadboard contacts can be loose (lesson 4.2)</td><td>Short wires, add filter capacitors (lesson 2.2), test continuity</td></tr>
<tr><td>A button that closes/opens once, cleanly</td><td>A button bounces several times in a few milliseconds</td><td>Software or hardware debouncing (↪ IOT102 lesson 4.4)</td></tr>
<tr><td>A sensor that returns neat values</td><td>Sensors have noise, error, and drift with temperature</td><td>Digital filtering (lesson 8.2), calibration (lesson 8.3)</td></tr>
<tr><td>A pin that "tolerates" anything; an LED wired straight to a pin still runs</td><td>With no resistor the LED draws a very large current: beyond the recommended 20 mA, and at the 40 mA per-pin maximum of the ATmega328P the chip is damaged. A simulator may still run, or only warn mildly</td><td>Always use a series resistor (lesson 2.4). Try it: in Falstad remove the 330 Ω resistor from the LED circuit and watch the current shoot up</td></tr>
<tr><td>Parts exactly at their printed value</td><td>Resistors have a tolerance, and so do capacitors (lesson 2.1)</td><td>Compute the worst case, read the datasheet (lesson 2.5)</td></tr>
<tr><td>No static, heat or vibration</td><td>Static can destroy a chip pin; heat changes part behaviour</td><td>Real handling precautions (lessons 4.2, 14.4)</td></tr>
</tbody>
</table>
<p>The first three rows can be seen in numbers. Program 03: a supply with 0.5 Ω internal resistance (an example assumption for a USB supply through a cable), a base circuit drawing 0.05 A, and a motor that adds 1.2 A at start. The UNO's ADC uses the supply voltage VCC itself as its default reference, so when VCC sags the <em>reading</em> of a fixed 2.50 V changes too:</p>
<pre><code class="language-c">  double E = 5.0, r = 0.5, nen = 0.05, motor = 1.2, vref = 2.5;   // E: supply EMF; r: internal resistance
  double dong[2] = { nen, nen + motor };
  const char *ten[2] = { "motor dung yen  ", "motor vua khoi dong" };
  printf("=== Nguon ly tuong (simulator) vs nguon that (r_trong = %.1f ohm) ===&#92;n", r);
  for (int i = 0; i &lt; 2; i++) {
    double vcc = E - r * dong[i];                         // VCC sags with current: V = E - r*I
    int adc = (int)(vref / vcc * 1023.0 + 0.5);           // ADC code = Vin / VCC * 1023
    printf("%s: dong %.2f A -&gt; VCC = %.2f V -&gt; analogRead(2.50 V co dinh) = %d&#92;n", ten[i], dong[i], vcc, adc);
  }
  printf("Simulator ly tuong: VCC = %.2f V luon luon -&gt; analogRead = %d&#92;n", E, (int)(vref / E * 1023.0 + 0.5));</code></pre>
<div class="out">=== Nguon ly tuong (simulator) vs nguon that (r_trong = 0.5 ohm) ===
motor dung yen  : dong 0.05 A -&gt; VCC = 4.97 V -&gt; analogRead(2.50 V co dinh) = 514
motor vua khoi dong: dong 1.25 A -&gt; VCC = 4.38 V -&gt; analogRead(2.50 V co dinh) = 585
Simulator ly tuong: VCC = 5.00 V luon luon -&gt; analogRead = 512</div>
<p>The ideal simulation always returns 512. The real circuit as the motor starts returns 585 — the sensor "appears" to rise though nothing outside changed. The fixes (a separate supply for the motor, capacitors, a stable reference voltage) are in lesson 1.4 and chapter 8.</p>
<p>Program 04 simulates button bounce with an example model (the bounce counts and gaps come from a pseudo-random generator with a fixed seed — an illustration, not a measurement of any particular button). Each real press produces several falling edges within a few milliseconds:</p>
<pre><code class="language-c">    for (int k = 0; k &lt;= dm; k++) {
      printf(" %u", (unsigned)(t - t_tuyet_doi));
      naive++;                                           // naive code: every falling edge counts
      if (t - t_cuoi_chap_nhan &gt;= 20) {                  // debounce: ignore edges within 20 ms of the accepted one
        debounce++; t_cuoi_chap_nhan = t;
      }
      t += 1 + rnd(3);                                   // next bounce 1..3 ms later
    }</code></pre>
<div class="out"><div class="out">=== 10 lan nhan nut (mo hinh vi du: seed co dinh) ===
lan    so_canh_xuong (canh dau o t=0, cac canh sau trong ms)
1      3          t(ms) = 0 1 2
2      2          t(ms) = 0 1
3      6          t(ms) = 0 2 3 6 7 8
…
10     4          t(ms) = 0 1 4 6
so lan nhan that: 10
simulator ly tuong dem duoc : 10
firmware ngay tho dem duoc  : 33
firmware chong doi 20 ms dem: 10</div></div>
<p>Ten real presses. The ideal simulator counts exactly 10. Naive code on a bouncing button counts 33. Code with a 20 ms debounce counts 10 again. If you only run the clean simulation you never see this bug, and then the real board counts "one press as three".</p>
<div class="callout warn"><p><strong>A real incident: Ariane 5, flight 501 (4 June 1996).</strong> The rocket destroyed itself only some tens of seconds after leaving the pad, because of an overflow when converting a 64-bit floating-point number to a 16-bit integer in the guidance software. That software was reused from the previous rocket, where the value had never exceeded the limit. The inquiry report drew a lesson about testing: reused parts must also be checked against <em>the new rocket's real flight conditions</em>, not just the old ones. The lesson for you: simulation is only worth as much as its input data reflects real life. (Source: report of the Ariane 501 inquiry board, ESA, 1996.)</p></div>
<div class="callout danger"><p><strong>Safety: simulation does not protect you.</strong> Simulation knows nothing about mains power. Circuits using 220 V mains are not to be touched without a qualified person guiding you; in this course use only an isolated relay module, or simulate only. A short-circuited LiPo (lithium-polymer) battery can catch fire — simulation never warns you. Touching chip pins while you carry static charge can damage the chip, a case simulation never meets. And do not connect a motor or relay directly to a microcontroller pin: the ATmega328P datasheet (section 28.1) gives an absolute maximum of 40 mA per I/O pin; simulations often keep "working" when you exceed that, a real chip does not.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it runs in the simulator so it will surely run on the board".</strong> A successful simulation only proves the logic and wiring are right <em>under the ideal model</em>. How to avoid it: when the simulation is done, read the table above and ask which rows apply to your project (a motor? a button? an analog sensor?) and plan to check those rows when you build it for real.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Simulation passes</span><span class="lz-d">Logic and pin wiring are right.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Review the "what it forgets" table</span><span class="lz-d">Does the project have a motor, a button, a sensor, a weak supply?</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Build for real, measure</span><span class="lz-d">Meter, oscilloscope, logic analyzer (lesson 10.4).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Fix, write it down</span><span class="lz-d">Record what the simulation missed so you remember next time.</span></div>
</div>

<h3>🔌 Try it in a simulator</h3>
<p>Wokwi runs a new project with no login; Falstad needs no account; Tinkercad needs a free Autodesk account (creating one is not covered here).</p>
<p><strong>(a) Falstad — loaded divider and RC.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>. Draw a 5 V source feeding R1 = 10 kΩ then R2 = 10 kΩ to ground. Hover over the middle point to see its voltage: <strong>you will see</strong> about 2.5 V. Add one more 10 kΩ resistor in parallel with R2: the middle voltage drops to about 1.67 V — matching program 01. Then try RC: a 5 V source, R = 10 kΩ, a 100 µF capacitor to ground, right-click the capacitor and choose View in Scope: <strong>you will see</strong> a rising curve reaching about 3.16 V after 1 second (depending on the simulation speed the circuit may run faster or slower than a real clock, but the curve's shape stays the same).</p>
<p><strong>(b) Tinkercad Circuits — button + LED like the IOT102 lab.</strong> Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> and create a new circuit. Wire:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>UNO pin 8</td><td>—</td><td>⇒ one end of a 330 Ω resistor</td></tr>
<tr><td>330 Ω resistor</td><td>other end</td><td>⇒ LED anode (long leg)</td></tr>
<tr><td>LED</td><td>cathode (short leg)</td><td>⇒ GND</td></tr>
<tr><td>Pushbutton</td><td>one leg</td><td>⇒ UNO pin 2</td></tr>
<tr><td>Pushbutton</td><td>the leg diagonally across from the first</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Paste sketch 07 below (shared with Wokwi; <code>INPUT_PULLUP</code> turns on the pull-up resistor inside the chip, so the button only needs to go down to GND), press Start Simulation, open the Serial Monitor (the window showing text the board sends to the computer). <strong>You will see:</strong> each button press toggles the LED and a line <code>tho=… chong_doi=…</code> appears.</p>
<p><strong>(c) Wokwi — real firmware.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO</a>. Use the plus button to add an LED, a 330 Ω resistor and a pushbutton; wire them as in the table in (b). Paste sketch 07 into <code>sketch.ino</code> and press the green Start button:</p>
<pre><code class="language-cpp">// Button + LED + press counter: runs on Wokwi (Arduino UNO)
const int PIN_LED = 8;      // LED through a 330 ohm resistor
const int PIN_NUT = 2;      // button between pin 2 and GND, using the internal pull-up

int dem_tho = 0;            // counts every falling edge
int dem_chong_doi = 0;      // counts with a 20 ms debounce
int nut_truoc = HIGH;       // button state at the previous read
unsigned long t_chap_nhan = 0;

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_NUT, INPUT_PULLUP);   // released = HIGH, pressed = LOW
  Serial.begin(9600);
  Serial.println("San sang: nhan nut");
}

void loop() {
  int nut = digitalRead(PIN_NUT);
  if (nut == LOW &amp;&amp; nut_truoc == HIGH) {            // falling edge = just pressed
    dem_tho++;
    if (millis() - t_chap_nhan &gt;= 20) {             // accept only if &gt;= 20 ms after the previous one
      dem_chong_doi++;
      t_chap_nhan = millis();
      digitalWrite(PIN_LED, !digitalRead(PIN_LED)); // toggle the LED
    }
    Serial.print("tho=");
    Serial.print(dem_tho);
    Serial.print(" chong_doi=");
    Serial.println(dem_chong_doi);
  }
  nut_truoc = nut;
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as program 04 above: the same 20 ms condition.) <strong>You will see:</strong> each click of the button adds a line in the Serial Monitor, and the LED toggles. On an ideal virtual button the two numbers <code>tho</code> and <code>chong_doi</code> normally rise together — there is no bounce to filter. If they differ, the virtual button is simulating bounce — and the debounce code is doing its job.</p>
<p><strong>(d) Wokwi — traffic light.</strong> Same project or a new one. Add three LEDs (red, yellow, green) and three 330 Ω resistors:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>UNO pin 10</td><td>—</td><td>⇒ resistor → red LED anode</td></tr>
<tr><td>UNO pin 9</td><td>—</td><td>⇒ resistor → yellow LED anode</td></tr>
<tr><td>UNO pin 8</td><td>—</td><td>⇒ resistor → green LED anode</td></tr>
<tr><td>All three LEDs</td><td>cathode</td><td>⇒ GND</td></tr>
</tbody>
</table>
<pre><code class="language-cpp">// Traffic light: pastes the exact den_tai() function tested in demo 05
enum Den { XANH = 0, VANG = 1, DO_ = 2 };
#define T_XANH 5000UL
#define T_VANG 2000UL
#define T_DO   4000UL

static enum Den den_tai(unsigned long t_ms) {
  unsigned long p = t_ms % (T_XANH + T_VANG + T_DO);
  if (p &lt; T_XANH) return XANH;
  if (p &lt; T_XANH + T_VANG) return VANG;
  return DO_;
}

const int PIN_DO = 10, PIN_VANG = 9, PIN_XANH = 8;   // each LED through a 330 ohm resistor

void setup() {
  pinMode(PIN_DO, OUTPUT);
  pinMode(PIN_VANG, OUTPUT);
  pinMode(PIN_XANH, OUTPUT);
}

void loop() {
  enum Den d = den_tai(millis());                    // just ask "which light is on now"
  digitalWrite(PIN_XANH, d == XANH);
  digitalWrite(PIN_VANG, d == VANG);
  digitalWrite(PIN_DO, d == DO_);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as program 05 above: the same <code>den_tai</code> function.) <strong>You will see:</strong> green for 5 seconds, yellow for 2, red for 4, repeating — matching the time table of program 05 (changes at 5000, 7000, 11000 ms).</p>
<p><strong>(e)</strong> Paste sketch 09 (register blink) into Wokwi: <strong>you will see</strong> the L LED on the virtual UNO blink every half second, exactly as with <code>digitalWrite</code>.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>). From the project root:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-4-3-mo-phong-mach/01-mna chay/emb-4-3-mo-phong-mach/01-mna.c -lm
./chay/emb-4-3-mo-phong-mach/01-mna
cc -std=c11 -Wall -O2 -o chay/emb-4-3-mo-phong-mach/02-rc chay/emb-4-3-mo-phong-mach/02-rc-buoc-thoi-gian.c -lm
./chay/emb-4-3-mo-phong-mach/02-rc</code></pre>
<p>Repeat for <code>03-nguon-sut</code>, <code>04-nut-doi</code>, <code>05-den-giao-thong</code>, <code>06-thanh-ghi-gia</code> (same commands, change the file name). The results must match the output blocks above (04 and 05 use a fixed pseudo-random seed and fixed times, so a re-run gives the same output).</p>

<h3>How it is done at a company</h3>
<p>Hardware and firmware teams use simulation at several layers. Analog circuits are usually simulated with SPICE-family tools (professional circuit simulators) before the printed board is drawn. Firmware has unit tests that run on the computer; many places apply a safe-coding rule set such as MISRA C plus static-analysis tools; the code that touches hardware is kept in a thin layer so it can be replaced by a "fake" during tests. Some places use full-system emulators (such as QEMU or Renode) or a test bench with real hardware wired to a computer (called hardware-in-the-loop). At any layer the principle is the same: simulation catches bugs early and cheaply, but it does not replace testing on real hardware, especially the edge conditions (weak supply, temperature, noise). A habit worth starting now: keep a note beside the project saying "what simulation checked, and what it did not".</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"How does simulating Arduino on Tinkercad differ from Wokwi?"</strong> Short answer: both run a sketch on a virtual board; the point worth making is that Wokwi runs really compiled firmware on a virtual CPU (many boards, visible registers, Serial) while Tinkercad follows the course and suits breadboard wiring with virtual meters. Add that both idealise the electrical side.</li>
<li><strong>"A circuit works in simulation but is wrong on the real board. What do you check?"</strong> The supply (measure VCC while the load runs), contacts/wires, button bounce, sensor noise, then compare with the datasheet. Start with the supply because it causes the strangest faults.</li>
<li><strong>"How do you test firmware before the hardware exists?"</strong> Split the logic into pure functions, test on the computer, then simulate the chip, then real hardware — exactly the chain in this lesson.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Next lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 — Logic levels</a>: why wiring a 3.3 V ESP32 to a 5 V module can damage a pin — something simulation rarely warns about.</li>
<li>After that: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5 — From breadboard to PCB</a>.</li>
<li>Registers and bitwise operators: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2</a>.</li>
<li>Testing firmware on the computer: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>. Seeing real signals: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>.</li>
<li>Another course: <a href="/courses/debug-co-phuong-phap">Debugging with a method</a> — how to find the cause when simulation and reality disagree.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run program <code>02-rc-buoc-thoi-gian</code>. Open the file, change <code>R</code> to <code>20e3</code> in <code>main</code>, run again: what does τ become, and does the V(1τ) printed on the smallest-dt line change?</li>
<li>Run <code>05-den-giao-thong</code>. Change <code>T_DO</code> to <code>6000UL</code>, run again and read: at what moment does green return (how long is the new cycle)? Does the test report an error? Why?</li>
<li>Open Wokwi, paste sketch <code>08-wokwi-giao-thong.ino</code> and wire the three LEDs from the table; then change <code>T_XANH</code> to <code>3000UL</code> in both the sketch and program 05 and match the change moments (3000, 5000, 9000 ms).</li>
<li>In Falstad, build the loaded divider from section 🔌 (a). Record the middle voltage with and without the load and compare with program 01.</li>
</ol>
<p><strong>Done when:</strong> you state the new τ (2 s) from a real run, and V(1τ) on the smallest-dt line is still about 3.16 V (only the time mark changes to 2 s; note that dt in the program is an absolute value 1; 0.1; 0.01; 0.001 s, so the dt = 1 s line will differ from the table in the lesson: 2.78 V); green returns at 13000 ms with <code>T_DO = 6000UL</code> and the test line prints <code>CO LOI</code> (because the old boundary points such as 11000 ms have moved); and the Falstad voltages match 2.5 V / about 1.67 V.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Simulation</span><span class="v">Letting the computer run a model of the circuit to predict what happens, without real parts.</span></div>
<div class="kv"><span class="k">Node</span><span class="v">A spot where several wires meet; each node has a voltage, the unknown in the equations.</span></div>
<div class="kv"><span class="k">Time step</span><span class="v">The small slice of time dt the simulator computes at once; smaller is more accurate and slower.</span></div>
<div class="kv"><span class="k">Convergence</span><span class="v">Repeating a calculation until the error is about zero — how LEDs and transistors are handled.</span></div>
<div class="kv"><span class="k">Register</span><span class="v">A special memory cell in the chip; each bit controls a piece of hardware like a switch.</span></div>
<div class="kv"><span class="k">Bitmask</span><span class="v">A binary number used to set/clear/flip just a few bits without touching the others.</span></div>
<div class="kv"><span class="k">Pure function</span><span class="v">A function that takes numbers and returns numbers and touches no hardware; easy to test on a computer.</span></div>
<div class="kv"><span class="k">Debounce</span><span class="v">Filtering the false closings/openings of a button in the first few milliseconds after a press.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Falstad lets you <em>see</em> current and voltage; Tinkercad follows the IOT102 lab; Wokwi runs really compiled firmware on a virtual CPU — pick the right tool for the question.</li>
<li>A simulator solves equations at the nodes, iterates for nonlinear parts, and cuts time into steps dt; the larger the step, the likelier the error.</li>
<li>Write firmware logic as pure functions so you can test it on the computer, then in simulation, then on real hardware.</li>
<li>Simulations usually idealise the supply, wires, buttons, sensors and part tolerances — working on screen does not prove working on a real circuit.</li>
<li>Simulation will not warn you about 220 V mains, LiPo batteries, static, or exceeding a pin's current limit — you must hold the safety yourself.</li>
<li>After simulating, review the "what it forgets" table for your project, then build it for real and measure.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Opens in the browser; see current, voltage and graphs of an analog circuit.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">Official guides: boards, virtual parts, Serial Monitor and running firmware.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">The Arduino simulation tool the IOT102 course uses.</span></span>
</a>
<a class="link-card" href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">avr8js (Wokwi's AVR simulator source)</span><span class="lc-sub">Read how a virtual CPU simulates AVR registers and instructions.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">Section 28.1 lists the absolute maximum per pin — what simulation does not protect you from.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Mô phỏng mạch</span>
<h2>Mô phỏng cho bạn thử mạch và firmware trước khi cắm một sợi dây — nhưng nó chỉ đúng với những gì nó biết, nên bạn phải biết nó quên điều gì</h2>
<p class="lead">Bài 4.2 dạy bạn lắp mạch thật. Bài này dạy bước đứng <em>trước</em> đó, và là bước bạn sẽ dùng nhiều nhất khi chưa có kit: <strong>mô phỏng</strong> (simulation — cho máy tính "chạy thử" mạch trong phần mềm). Bạn sẽ dùng ba công cụ chạy ngay trên trình duyệt: <strong>Falstad</strong> để nhìn dòng điện và điện áp chảy trong mạch, <strong>Tinkercad Circuits</strong> để lắp Arduino giống lab IOT102, và <strong>Wokwi</strong> để chạy mã firmware (phần mềm nằm trong chip) thật trên vi điều khiển ảo. Bạn cũng sẽ nhìn <em>bên trong</em> một bộ mô phỏng (nó giải phương trình gì, vì sao bước thời gian quan trọng) bằng sáu chương trình C chạy thật, và học phần quan trọng nhất: <strong>mô phỏng quên những gì</strong> để mạch chạy được trên màn hình vẫn không làm bạn bất ngờ khi lắp thật.</p>

<h3>0. Vì sao cần: thử trước, lắp sau</h3>
<p><strong>Liên tưởng đời thường.</strong> Phi công học lái trên máy bay giả lập (flight simulator) trước khi ngồi vào buồng lái thật: sai thì "rơi" trên màn hình, không ai bị thương. Mô phỏng mạch là máy bay giả lập của người làm điện tử: nối sai, chọn sai điện trở, viết sai mã — linh kiện ảo không cháy, không tốn tiền. Nhưng giả lập nào cũng có chỗ khác đời thật, và phi công giỏi biết chỗ đó ở đâu. Bài này giúp bạn thành người như vậy.</p>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-cong-cu">Đã học ở IOT102 bài 2.3</a>: bạn đã biết Tinkercad, Arduino IDE và Fritzing làm ba việc khác nhau, và dòng "mô phỏng nói dối một cách lịch sự". Ở đây ta đi sâu: <em>vì sao</em> nó nói dối, nó dối ở đâu, và hai công cụ mới (Falstad, Wokwi) lấp những chỗ Tinkercad không với tới.</p>
<ul>
<li><strong>Lab IOT102:</strong> bộ KIT mượn ở thư viện có hạn thời gian; mô phỏng giúp bạn làm bài ở nhà đêm khuya mà không cần KIT trong tay.</li>
<li><strong>Chưa có phần cứng riêng:</strong> toàn bộ khoá này có thể học trên ba công cụ trong bài. Kit thật chỉ là phần thưởng thêm.</li>
<li><strong>Đồ án nhóm / OJT:</strong> trước khi cả nhóm chờ một người mang board tới, người viết mã đã chạy được logic trên Wokwi và gửi link cho cả nhóm xem.</li>
</ul>
<p>Ba công cụ, ba việc — chọn sai công cụ là mất hàng giờ:</p>
<table>
<thead><tr><th>Công cụ</th><th>Mô phỏng cái gì</th><th>Mạnh ở</th><th>Không làm được</th></tr></thead>
<tbody>
<tr><td><strong>Falstad</strong> (trình mô phỏng mạch điện)</td><td>Dòng và áp trong mạch tương tự/số đơn giản, theo thời gian</td><td>Thấy dòng chảy, đồ thị điện áp, tụ nạp xả, chia áp, LED, transistor</td><td>Không chạy mã Arduino/ESP32</td></tr>
<tr><td><strong>Tinkercad Circuits</strong></td><td>Arduino UNO + breadboard + linh kiện thông dụng, chạy sketch</td><td>Giống lab trường; có đồng hồ đo ảo; dễ chụp hình báo cáo</td><td>Ít loại board; không phải thư viện nào cũng dùng được</td></tr>
<tr><td><strong>Wokwi</strong></td><td>CPU vi điều khiển ảo chạy firmware biên dịch thật: UNO, ESP32, Pico, một số STM32</td><td>Chạy đúng mã, thanh ghi, ngắt, nhiều ngoại vi, Serial Monitor</td><td>Không mô phỏng chi tiết điện (sụt áp, nhiễu) như Falstad</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Falstad</span><span class="lz-d">Mạch điện có đúng không? Dòng bao nhiêu, điện áp bao nhiêu, có quá giới hạn không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tinkercad / Wokwi</span><span class="lz-d">Mã chạy đúng logic không? Nối chân đúng chưa?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Breadboard thật</span><span class="lz-d">Bài 4.2: lắp, đo, thấy những gì mô phỏng bỏ sót.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">PCB</span><span class="lz-d">Bài 4.5: vẽ mạch in và đặt làm.</span></div>
</div>
<p>Ảnh trên minh hoạ ý của cả bài: bên trái, mạch ảo trên màn hình laptop; bên phải, đúng mạch đó lắp thật trên breadboard. Hai bên giống nhau về <em>logic</em> và khác nhau về <em>vật lý</em> — những chỗ khác ấy là nội dung của mục 5. Đoạn văn này đứng riêng cũng đủ nghĩa.</p>

<h3>1. Falstad: nhìn thấy dòng và áp</h3>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> — chạy ngay trên trình duyệt, không cần tài khoản. Mạch đang chạy sẽ cho bạn thấy các chấm chạy dọc dây (đó là dòng điện — chấm chạy nhanh hay chậm theo dòng lớn hay nhỏ) và dây được tô màu theo điện áp (màu xanh lá là điện áp dương, đỏ là âm, xám là bằng không — mức mass). Đưa chuột lên một linh kiện, góc dưới bên phải khung mạch hiện điện áp và dòng của nó. Chuột phải vào linh kiện có mục <em>View in Scope</em> (xem trên máy hiện sóng ảo) để vẽ đồ thị điện áp theo thời gian. Tên menu có thể hơi khác giữa các phiên bản; nếu không thấy mục nào, chuột phải vào vùng trống để mở menu vẽ linh kiện.</p>
<p><strong>Liên tưởng.</strong> Falstad giống một ống nước trong suốt có gắn đồng hồ: bạn thấy nước (dòng điện) chảy đâu, mực nước (điện áp) ở từng đoạn ra sao, và đổi một cái van (điện trở) thì mọi đồng hồ nhảy theo ngay.</p>

<h3>2. Bên trong Falstad: một bộ mô phỏng thật sự tính gì</h3>
<p>Một bộ mô phỏng mạch không có phép màu. Nó làm bốn việc lặp đi lặp lại:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Lập phương trình</span><span class="lz-v">Mỗi "nút" (chỗ nhiều dây gặp nhau) có một điện áp chưa biết. Định luật dòng Kirchhoff (bài 1.3): tổng dòng vào một nút bằng tổng dòng ra. Mỗi nút cho một phương trình.</span></div>
<div class="lz-layer"><span class="lz-k">2. Giải hệ phương trình</span><span class="lz-v">Máy giải cả hệ cùng lúc (khử Gauss trên một ma trận). Ra điện áp từng nút, từ đó ra dòng từng linh kiện.</span></div>
<div class="lz-layer"><span class="lz-k">3. Linh kiện phi tuyến: lặp</span><span class="lz-v">LED, diode, transistor không tuân Ohm. Máy đoán một điện áp, tính sai lệch, sửa, lặp tới khi sai lệch coi như bằng 0 (hội tụ).</span></div>
<div class="lz-layer"><span class="lz-k">4. Tụ và cuộn cảm: bước thời gian</span><span class="lz-v">Chia thời gian thành lát rất nhỏ dt. Mỗi lát, thay tụ bằng một "điện trở + nguồn dòng" tương đương, giải lại hệ. Lặp hàng nghìn lần mỗi giây.</span></div>
</div>
<p>Hãy thấy tận mắt ở chương trình nhỏ 01. Nó giải cầu chia áp có tải (hệ 3 phương trình) rồi giải mạch LED + điện trở bằng lặp. Hàm giải hệ chỉ vài dòng:</p>
<pre><code class="language-c">// Giải n phương trình (n &lt;= 4) bằng khử Gauss: mỗi dòng là một phương trình, cột cuối là vế phải
static void giai(int n, double a[4][5]) {
  for (int c = 0; c &lt; n; c++) {
    int p = c;
    for (int r = c + 1; r &lt; n; r++) if (fabs(a[r][c]) &gt; fabs(a[p][c])) p = r;
    for (int k = 0; k &lt;= n; k++) { double t = a[c][k]; a[c][k] = a[p][k]; a[p][k] = t; }
    for (int r = 0; r &lt; n; r++) {
      if (r == c) continue;
      double f = a[r][c] / a[c][c];
      for (int k = c; k &lt;= n; k++) a[r][k] -= f * a[c][k];
    }
  }
  for (int i = 0; i &lt; n; i++) a[i][n] /= a[i][i];
}</code></pre>
<p>Phần mạch: nguồn 5 V, hai điện trở 10 kΩ nối tiếp, và một tải 10 kΩ mắc song song với R2 (ví dụ: chân đọc của một mạch khác). Mỗi dòng của ma trận là một phương trình. Có ba ẩn: v1 (điện áp nút nguồn), v2 (nút giữa) và i_s (dòng chạy qua nguồn). Dòng 1 là "tổng dòng ra khỏi nút 1 bằng 0" (dòng qua R1 cộng dòng qua nguồn). Dòng 2 là cùng luật cho nút 2 (dòng vào từ R1 bằng dòng xuống R2 và tải). Dòng 3 chỉ nói "nguồn lý tưởng giữ v1 = Vs = 5 V". Ba ẩn thì cần ba phương trình. Ở bài này bạn chỉ cần đọc ý, chưa cần tự lập ma trận.</p>
<pre><code class="language-c">  printf("=== A. Cau chia ap co tai (gia dinh: Vs=5 V, R1=10k, R2=10k, RL=10k) ===&#92;n");
  double Vs = 5.0, R1 = 10e3, R2 = 10e3, RL = 10e3;
  // Ẩn số: v1 (nút nguồn), v2 (nút giữa), i_s (dòng qua nguồn)
  double g1 = 1 / R1, g2 = 1 / R2, gl = 1 / RL;   // g = 1/R, độ dẫn
  double a[4][5] = {
    { g1, -g1, 1, 0 },           // nút 1: g1*(v1-v2) + i_s = 0
    { -g1, g1 + g2 + gl, 0, 0 }, // nút 2: g1*(v2-v1) + g2*v2 + gl*v2 = 0
    { 1, 0, 0, Vs },             // nguồn lý tưởng: v1 = Vs
  };
  giai(3, a);</code></pre>
<p>Phần LED: mô hình diode có công thức mũ — dòng tăng cực nhanh theo điện áp — nên không giải một phát được. Máy đoán, sửa, lặp (phương pháp Newton). Sơ đồ mạch: nguồn 5 V → điện trở R → LED → mass; cùng một dòng đi qua cả R lẫn LED. Gọi <code>f</code> là "dòng qua R trừ dòng qua LED": nghiệm đúng là điện áp LED làm <code>f = 0</code>. <code>df</code> là độ dốc của <code>f</code>; Newton "lần theo độ dốc" để đoán lại: đoán mới = đoán cũ − f/df. Is, n, Vt là ba số định hình đường cong dòng–áp của LED (Is: dòng rò cực nhỏ; n: hệ số lý tưởng; Vt: điện áp nhiệt, khoảng 25,85 mV ở nhiệt độ phòng). Có một chi tiết thật của mọi bộ mô phỏng: phải <em>kìm bước</em>, vì đoán sai một bước có thể làm số mũ bùng nổ:</p>
<pre><code class="language-c">  printf("&#92;n=== B. LED + dien tro, lap Newton co kim buoc (gia dinh: Vs=5 V, R=330 ohm, Is=1e-19 A, n=2, Vt=25.85 mV) ===&#92;n");
  double R = 330, Is = 1e-19, n = 2, Vt = 0.02585, vd = 0.6;   // vd: điện áp đoán ban đầu trên LED
  for (int it = 1; it &lt;= 40; it++) {
    double id = Is * (exp(vd / (n * Vt)) - 1);                   // dòng qua LED theo công thức diode
    double f = (Vs - vd) / R - id;                               // dòng qua R trừ dòng qua LED, phải bằng 0
    double df = -1 / R - Is * exp(vd / (n * Vt)) / (n * Vt);     // đạo hàm của f
    double moi = vd - f / df;                                    // bước Newton
    if (moi &gt; vd + 0.1) moi = vd + 0.1;                          // kìm bước: mỗi lần chỉ được tăng tối đa 0,1 V
    printf("lan %2d: Vled = %.5f V, sai lech dong = %+.3e A&#92;n", it, vd, f);
    if (fabs(moi - vd) &lt; 1e-9) { vd = moi; break; }
    vd = moi;
  }</code></pre>
<p>(Giá trị Is, n, Vt là mô hình ví dụ, đủ để LED ra khoảng 2 V; LED thật có đặc tính riêng — xem bài 2.4 và bảng dữ liệu.) Kết quả chạy thật:</p>
<div class="out">=== A. Cau chia ap co tai (gia dinh: Vs=5 V, R1=10k, R2=10k, RL=10k) ===
ma tran G (dong = nut 1, nut 2, nguon): [1.0e-04 -1.0e-04 1 | 0] [-1.0e-04 3.0e-04 0 | 0] [1 0 0 | 5]
v1 = 5.0000 V, v2 = 1.6667 V, dong nguon = 0.3333 mA
khong tai (cong thuc Vs*R2/(R1+R2)) = 2.5000 V
co tai    (cong thuc, R2//RL)       = 1.6667 V

=== B. LED + dien tro, lap Newton co kim buoc (gia dinh: Vs=5 V, R=330 ohm, Is=1e-19 A, n=2, Vt=25.85 mV) ===
lan  1: Vled = 0.60000 V, sai lech dong = +1.333e-02 A
lan  2: Vled = 0.70000 V, sai lech dong = +1.303e-02 A
lan  3: Vled = 0.80000 V, sai lech dong = +1.273e-02 A
lan  4: Vled = 0.90000 V, sai lech dong = +1.242e-02 A
lan  5: Vled = 1.00000 V, sai lech dong = +1.212e-02 A
lan  6: Vled = 1.10000 V, sai lech dong = +1.182e-02 A
lan  7: Vled = 1.20000 V, sai lech dong = +1.152e-02 A
lan  8: Vled = 1.30000 V, sai lech dong = +1.121e-02 A
lan  9: Vled = 1.40000 V, sai lech dong = +1.091e-02 A
lan 10: Vled = 1.50000 V, sai lech dong = +1.061e-02 A
lan 11: Vled = 1.60000 V, sai lech dong = +1.030e-02 A
lan 12: Vled = 1.70000 V, sai lech dong = +9.981e-03 A
lan 13: Vled = 1.80000 V, sai lech dong = +9.565e-03 A
lan 14: Vled = 1.90000 V, sai lech dong = +8.481e-03 A
lan 15: Vled = 2.00000 V, sai lech dong = +2.773e-03 A
lan 16: Vled = 2.02214 V, sai lech dong = -6.720e-04 A
lan 17: Vled = 2.01862 V, sai lech dong = -2.205e-05 A
lan 18: Vled = 2.01849 V, sai lech dong = -2.591e-08 A
lan 19: Vled = 2.01849 V, sai lech dong = -3.594e-14 A
ket qua: Vled = 2.018 V, dong = 9.03 mA</div>
<p>Ba điều đọc ra được. Một: không tải thì chia áp cho 2,5 V, có tải 10 kΩ thì chỉ còn 1,6667 V — chính là "tải làm lệch cầu chia áp" ở bài 1.3, và bộ mô phỏng thấy nó mà không cần ai dạy, vì nó giải đúng phương trình. Hai: LED ổn định ở khoảng 2,018 V và 9,03 mA theo mô hình ví dụ — khớp cách tính điện trở LED ở bài 2.4. Ba: từ lần 1 đến lần 15 bộ mô phỏng chỉ nhích 0,1 V mỗi lần (bị kìm bước); tới gần đáp số, nó hội tụ chỉ sau thêm vài lần (lần 19).</p>
<p>Giờ tới thời gian. Chương trình 02 mô phỏng tụ nạp qua điện trở (bài 2.2), chia thời gian thành lát dt. Hàm chính, chép từ tệp:</p>
<pre><code class="language-c">static double mo_phong(double R, double C, double Vs, double dt, double T) {
  double v = 0.0, G = C / dt, gR = 1.0 / R;   // v: điện áp tụ; G: độ dẫn thay thế của tụ
  int buoc = (int)(T / dt + 0.5);              // số bước thời gian
  for (int i = 0; i &lt; buoc; i++) {
    // Tại nút tụ: gR*(v_moi - Vs) + G*(v_moi - v_cu) = 0
    v = (gR * Vs + G * v) / (gR + G);
  }
  return v;
}</code></pre>
<p>Với ví dụ R = 10 kΩ, C = 100 µF, hằng số thời gian τ = R × C = 1 giây. Thử bốn cỡ bước:</p>
<div class="out">=== RC: tau = R*C = 1.000 s (R=10000 ohm, C=100 uF, Vs=5.0 V) ===
dt (s)     V(t=1tau)    V(t=5tau)    sai lech 1tau
1.000      2.5000       4.8438       -0.6606 V
0.100      3.0723       4.9574       -0.0883 V
0.010      3.1514       4.9655       -0.0092 V
0.001      3.1597       4.9662       -0.0009 V
dung (cong thuc): V(1tau) = 3.1606 V, V(5tau) = 4.9663 V

Dien ap tu theo thoi gian (dt = 0.01 s):
t = 0 tau: 0.000 V
t = 1 tau: 3.151 V
t = 2 tau: 4.317 V
t = 3 tau: 4.747 V
t = 4 tau: 4.907 V
t = 5 tau: 4.965 V</div>
<p>Công thức đúng cho V(1τ) = 3,1606 V. Bước dt = 1 s (bằng cả τ) cho 2,5 V — lệch hơn 0,66 V; dt = 0,001 s lệch dưới một phần nghìn volt. Bước càng nhỏ càng đúng, nhưng càng tốn công tính. Đây là lý do Falstad có thanh trượt tốc độ mô phỏng và có chỗ chỉnh bước thời gian: mạch càng có tín hiệu nhanh, bước phải càng nhỏ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin đồ thị mà quên bước thời gian.</strong> Mạch có xung rất ngắn (PWM tần số cao, xung cạnh chỉ vài micro-giây) mà bước mô phỏng quá lớn thì bộ mô phỏng "nhảy qua" xung, đồ thị đẹp nhưng sai. Cách tránh: khi thấy đồ thị lạ, thử giảm bước thời gian rồi chạy lại; nếu đồ thị đổi, kết quả trước đó chưa đáng tin. (Nút dội thì khác: dội kéo dài cỡ mili-giây nên bước khoảng 0,1 ms là đủ thấy.)</p></div>

<h3>3. Tinkercad Circuits: lắp Arduino như ở lab IOT102</h3>
<p>Tinkercad Circuits (của Autodesk) là công cụ môn IOT102 dùng: kéo Arduino UNO, breadboard, LED, điện trở, nút bấm vào bàn làm việc, nối dây, dán sketch, bấm Start Simulation. Truy cập <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a> (cần tài khoản Autodesk miễn phí; bạn thường đã có từ môn IOT102). Quy trình đáng nhớ:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dựng mạch từ sơ đồ</div><div class="lz-nsub">Có sơ đồ nguyên lý (bài 4.1) trước, rồi mới kéo linh kiện. Đặt tên chân trên giấy: LED ở chân 8, nút ở chân 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm bằng đồng hồ ảo</div><div class="lz-nsub">Kéo đồng hồ vạn năng (multimeter) vào, đo điện áp trên LED và dòng qua nó; so với phép tính của bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dán mã, Start Simulation</div><div class="lz-nsub">Nút Code mở trình soạn mã; chọn dạng chữ (Text) để viết sketch C++ như trong Arduino IDE.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chụp hình + lưu</div><div class="lz-nsub">Chụp màn hình mạch và Serial Monitor cho báo cáo đồ án.</div></div></div>
</div>
<p><strong>Tình huống minh hoạ (dựng lại, không phải vụ việc có nguồn).</strong> Một nhóm làm đồ án IOT102 dựng cảm biến siêu âm báo khoảng cách trong Tinkercad, mọi thứ chạy mượt; mang KIT thật về thì LED nhấp nháy loạn. Lý do hay gặp: dây GND cắm lỏng ở breadboard (bài 4.2) hoặc nguồn USB yếu — hai thứ mô phỏng không có. Vì vậy mô phỏng chỉ trả lời "<em>logic</em> đúng chưa", không trả lời "<em>mạch thật</em> chạy ổn chưa".</p>
<p>Giới hạn thực dụng của Tinkercad: số loại board ít, và không phải thư viện Arduino nào cũng dùng được trong trình soạn mã của nó. Khi bạn cần ESP32, Pico, STM32 hoặc một thư viện cảm biến lạ, hãy chuyển sang Wokwi.</p>

<h3>4. Wokwi: chạy firmware thật trên vi điều khiển ảo</h3>
<p>Ở Falstad bạn thấy điện; ở Tinkercad bạn thấy mạch Arduino; ở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi</a> bạn chạy <strong>đúng chương trình sẽ nạp vào chip</strong>. Dự án mới chạy ngay không cần đăng nhập (lưu và chia sẻ thì cần tài khoản). Wokwi có dự án mới cho <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Arduino UNO</a>, <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">ESP32</a> và <a href="https://wokwi.com/projects/new/pi-pico" target="_blank" rel="noopener">Raspberry Pi Pico</a>.</p>
<p>Khác biệt cốt lõi: Wokwi không "diễn" hành vi của sketch. Nó biên dịch mã của bạn bằng bộ công cụ biên dịch thật, tạo ra tệp máy (với UNO là tệp <code>.hex</code>), rồi một <strong>bộ mô phỏng CPU</strong> thực thi từng lệnh máy của chip AVR (ATmega328P). Với UNO, phần mô phỏng lõi AVR là mã nguồn mở <a href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">avr8js</a> của chính Wokwi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sketch .ino</span><span class="lz-d">Mã C++ bạn viết.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Biên dịch</span><span class="lz-d">Ra mã máy AVR thật (.hex).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">CPU ảo</span><span class="lz-d">Thực thi từng lệnh, cập nhật thanh ghi ảo, bộ nhớ ảo.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chân ảo → linh kiện ảo</span><span class="lz-d">Thanh ghi PORT đổi bit → chân đổi mức → LED ảo sáng.</span></div>
</div>
<h4>Bên trong chip: một dòng lệnh thật sự làm gì</h4>
<p>Bạn đã dùng <code>digitalWrite(13, HIGH)</code>. Bên dưới, nó ghi vào một <strong>thanh ghi</strong> (register — ô nhớ đặc biệt mà mỗi bit là một công tắc điều khiển phần cứng; hình dung một bảng công tắc trên tường, mỗi công tắc bật một thiết bị). Với chân 13 của UNO, đó là bit số 5 của hai thanh ghi: <code>DDRB</code> (hướng: 1 = ngõ ra) và <code>PORTB</code> (mức: 1 = HIGH). Tên chân trên chip là PB5. Thao tác chỉnh đúng một bit dùng <strong>toán tử bit</strong> (bitwise operator):</p>
<ul>
<li><code>(1 &lt;&lt; 5)</code> tạo mặt nạ 00100000 (số 1 dịch trái 5 vị trí) = 0x20.</li>
<li><code>x |= mask</code> bật các bit của mặt nạ, giữ nguyên bit khác. Ví dụ x = 00000001, mask = 00100000 → x = 00100001.</li>
<li><code>x &amp;= ~mask</code> tắt các bit của mặt nạ (<code>~</code> đảo từng bit). <code>x ^= mask</code> đảo các bit của mặt nạ.</li>
</ul>
<p>Chương trình 06 dùng hai biến <code>uint8_t</code> (số nguyên 8 bit không dấu) đóng vai thanh ghi giả để bạn xem từng bước:</p>
<pre><code class="language-c">  DDRB |= (1 &lt;&lt; PB5);          // đặt bit 5 = 1: chân 13 thành ngõ ra, bit khác giữ nguyên
  in_bit("DDRB |= (1 &lt;&lt; PB5)");
  PORTB |= (1 &lt;&lt; PB5);         // chân 13 mức cao: đèn L sáng
  in_bit("PORTB |= (1 &lt;&lt; PB5)");
  PORTB &amp;= ~(1 &lt;&lt; PB5);        // chân 13 mức thấp
  in_bit("PORTB &amp;= ~(1 &lt;&lt; PB5)");
  for (int i = 0; i &lt; 3; i++) {
    PORTB ^= (1 &lt;&lt; PB5);       // đảo bit 5
    in_bit("PORTB ^= (1 &lt;&lt; PB5)");
  }</code></pre>
<div class="out">=== Thanh ghi gia: bit 5 = chan 13 ===
sau reset                      DDRB=00000000  PORTB=00000000
DDRB |= (1 &lt;&lt; PB5)             DDRB=00100000  PORTB=00000000
PORTB |= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00100000
PORTB &amp;= ~(1 &lt;&lt; PB5)           DDRB=00100000  PORTB=00000000
PORTB ^= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00100000
PORTB ^= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00000000
PORTB ^= (1 &lt;&lt; PB5)            DDRB=00100000  PORTB=00100000
mat na (1 &lt;&lt; PB5) = 0x20, ~(1 &lt;&lt; PB5) = 0xDF</div>
<p>Cột hai và ba in ra 8 bit của <code>DDRB</code> và <code>PORTB</code>. Bit thứ ba từ trái (bit 5) là bit duy nhất đổi; bảy bit còn lại giữ nguyên — đó chính là mục đích của mặt nạ. (Thanh ghi và vào/ra ánh xạ bộ nhớ sẽ học kỹ ở bài 5.2; điều khiển chân bằng thanh ghi ở bài 6.2.)</p>
<p>Giờ cùng mã đó chạy trong Wokwi. Sketch nhấp nháy đèn L trên board bằng thanh ghi thật:</p>
<pre><code class="language-cpp">// Nhấp nháy đèn L (chân 13 = PB5) bằng thanh ghi thật, không dùng pinMode/digitalWrite
void setup() {
  DDRB |= (1 &lt;&lt; DDB5);       // PB5 làm ngõ ra
}

void loop() {
  PORTB ^= (1 &lt;&lt; PORTB5);    // đảo mức PB5
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 06 ở trên: cùng ba phép <code>|=</code>, <code>^=</code>, cùng mặt nạ.) Vì CPU ảo thực hiện đúng các lệnh ghi thanh ghi, bạn có thể học mức thanh ghi ngay trong trình duyệt — điều Tinkercad (nơi bạn ít khi thấy mã mức thanh ghi) khó làm tốt bằng.</p>
<h4>Cách của người làm firmware chuyên nghiệp: kiểm thử logic trên máy tính</h4>
<p>Mô phỏng không phải nơi duy nhất để thử mã. Phần lớn firmware có thể tách thành <strong>hàm thuần</strong> — hàm chỉ nhận số và trả số, không đụng chân. Hàm như vậy chạy giống hệt trên máy tính và trên chip. Chương trình 05 là logic đèn giao thông (máy trạng thái theo thời gian):</p>
<pre><code class="language-c">enum Den { XANH = 0, VANG = 1, DO_ = 2 };
#define T_XANH 5000UL
#define T_VANG 2000UL
#define T_DO   4000UL

// t_ms: thời gian từ lúc bật (ms); trả về đèn đang sáng
static enum Den den_tai(unsigned long t_ms) {
  unsigned long p = t_ms % (T_XANH + T_VANG + T_DO);   // vị trí trong một chu kỳ
  if (p &lt; T_XANH) return XANH;
  if (p &lt; T_XANH + T_VANG) return VANG;
  return DO_;
}</code></pre>
<p>Và các phép kiểm thử điểm biên — những giá trị ngay sát lúc đèn đổi, nơi lỗi "lệch một" hay nằm:</p>
<pre><code class="language-c">  int loi = 0;   // kiểm thử tự động các điểm biên
  loi += den_tai(0) != XANH;
  loi += den_tai(4999) != XANH;
  loi += den_tai(5000) != VANG;
  loi += den_tai(7000) != DO_;
  loi += den_tai(10999) != DO_;
  loi += den_tai(11000) != XANH;
  printf("kiem thu bien: %s&#92;n", loi == 0 ? "6/6 dat" : "CO LOI");</code></pre>
<div class="out">=== Den giao thong: XANH 5000 ms, VANG 2000 ms, DO 4000 ms ===
t =     0 ms -&gt; XANH
t =  5000 ms -&gt; VANG
t =  7000 ms -&gt; DO
t = 11000 ms -&gt; XANH
t = 16000 ms -&gt; VANG
t = 18000 ms -&gt; DO
t = 22000 ms -&gt; XANH
kiem thu bien: 6/6 dat</div>
<p>Hàm <code>den_tai()</code> được dán nguyên vào sketch Wokwi ở mục 🔌. Nghĩa là: logic đã được kiểm trên máy tính (nhanh, tự động), rồi mới thử với đèn ảo (thấy được), rồi mới tới board thật. Mỗi tầng bắt một loại lỗi khác nhau. (Kiểm thử firmware trên máy tính sẽ đào sâu ở bài 6.6; máy trạng thái ở bài 6.4.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — LED ảo không sáng nên tưởng mã sai.</strong> Phần lớn lần "mã đúng mà đèn không sáng" trên mô phỏng là do <em>nối</em> sai, không phải mã: LED cắm ngược cực (anode — chân dương — phải về phía chân số, cathode — chân âm — về GND), thiếu dây GND, hoặc điện trở nối sai chân. Cách tránh: thêm <code>Serial.println</code> để chắc mã chạy tới dòng đó, rồi kiểm cực LED trước khi đổi mã.</p></div>

<h3>5. Giới hạn của mô phỏng: nó quên gì</h3>
<p>Mô phỏng chạy đúng <em>mô hình</em> mà người viết phần mềm đã đưa vào. Phần nào mô hình không có thì mô phỏng im lặng bỏ qua — không báo lỗi. Bảng này là danh sách bạn nên nhớ:</p>
<table>
<thead><tr><th>Mô phỏng thường coi là…</th><th>Ngoài đời xảy ra</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td>Nguồn lý tưởng, luôn đúng 5,00 V</td><td>Nguồn có điện trở trong, sụt khi tải tăng (động cơ khởi động)</td><td>Đo bằng đồng hồ/máy hiện sóng khi tải chạy (bài 1.4, 1.5)</td></tr>
<tr><td>Dây nối không điện trở, không nhiễu</td><td>Dây dài thu nhiễu; tiếp xúc breadboard lỏng (bài 4.2)</td><td>Dây ngắn, thêm tụ lọc (bài 2.2), đo thông mạch</td></tr>
<tr><td>Nút bấm đóng/mở một lần sạch</td><td>Nút dội vài lần trong vài mili-giây</td><td>Chống dội phần mềm hoặc phần cứng (↪ IOT102 bài 4.4)</td></tr>
<tr><td>Cảm biến trả giá trị đẹp</td><td>Cảm biến có nhiễu, sai số, trôi theo nhiệt độ</td><td>Lọc số (bài 8.2), hiệu chuẩn (bài 8.3)</td></tr>
<tr><td>Chân vi điều khiển "chịu" mọi dòng; LED mắc thẳng vào chân vẫn chạy</td><td>Không có điện trở, LED rút dòng rất lớn: vượt mức khuyến nghị 20 mA, chạm giới hạn tối đa 40 mA mỗi chân của ATmega328P là chip hỏng. Mô phỏng có thể vẫn chạy hoặc chỉ cảnh báo nhẹ</td><td>Luôn có điện trở nối tiếp (bài 2.4). Thử: trong Falstad bỏ điện trở 330 Ω ra khỏi mạch LED và xem dòng vọt lên</td></tr>
<tr><td>Linh kiện đúng giá trị ghi</td><td>Điện trở có sai số, tụ có dung sai (bài 2.1)</td><td>Tính trường hợp xấu nhất, đọc datasheet (bài 2.5)</td></tr>
<tr><td>Không có tĩnh điện, nhiệt, rung</td><td>Tĩnh điện có thể phá chân chip; nóng làm linh kiện đổi thông số</td><td>Biện pháp xử lý thật (bài 4.2, 14.4)</td></tr>
</tbody>
</table>
<p>Ba dòng đầu tiên có thể thấy bằng số. Chương trình 03: nguồn có điện trở trong 0,5 Ω (ví dụ giả định cho nguồn USB qua cáp), mạch nền hút 0,05 A, động cơ khởi động hút thêm 1,2 A. ADC của UNO dùng chính điện áp nguồn VCC làm tham chiếu mặc định, nên khi VCC sụt, <em>mã đọc</em> của một điện áp cố định 2,50 V cũng đổi:</p>
<pre><code class="language-c">  double E = 5.0, r = 0.5, nen = 0.05, motor = 1.2, vref = 2.5;   // E: sức điện động nguồn; r: điện trở trong
  double dong[2] = { nen, nen + motor };
  const char *ten[2] = { "motor dung yen  ", "motor vua khoi dong" };
  printf("=== Nguon ly tuong (simulator) vs nguon that (r_trong = %.1f ohm) ===&#92;n", r);
  for (int i = 0; i &lt; 2; i++) {
    double vcc = E - r * dong[i];                         // VCC sụt theo dòng: V = E - r*I
    int adc = (int)(vref / vcc * 1023.0 + 0.5);           // mã ADC = Vin / VCC * 1023
    printf("%s: dong %.2f A -&gt; VCC = %.2f V -&gt; analogRead(2.50 V co dinh) = %d&#92;n", ten[i], dong[i], vcc, adc);
  }
  printf("Simulator ly tuong: VCC = %.2f V luon luon -&gt; analogRead = %d&#92;n", E, (int)(vref / E * 1023.0 + 0.5));</code></pre>
<div class="out">=== Nguon ly tuong (simulator) vs nguon that (r_trong = 0.5 ohm) ===
motor dung yen  : dong 0.05 A -&gt; VCC = 4.97 V -&gt; analogRead(2.50 V co dinh) = 514
motor vua khoi dong: dong 1.25 A -&gt; VCC = 4.38 V -&gt; analogRead(2.50 V co dinh) = 585
Simulator ly tuong: VCC = 5.00 V luon luon -&gt; analogRead = 512</div>
<p>Mô phỏng lý tưởng luôn trả 512. Mạch thật khi động cơ khởi động trả 585 — cảm biến "tự nhiên" như tăng lên mà không có gì thay đổi bên ngoài. Cách xử lý (cấp nguồn riêng cho động cơ, tụ, điện áp tham chiếu ổn định) học ở bài 1.4 và chương 8.</p>
<p>Chương trình 04 mô phỏng nút dội bằng mô hình ví dụ (số lần dội và khoảng cách sinh từ bộ số giả ngẫu nhiên hạt giống cố định — đây là mô hình minh hoạ, không phải đo từ một nút cụ thể). Mỗi lần nhấn thật sinh vài cạnh xuống trong vài mili-giây:</p>
<pre><code class="language-c">    for (int k = 0; k &lt;= dm; k++) {
      printf(" %u", (unsigned)(t - t_tuyet_doi));
      naive++;                                           // mã ngây thơ: mỗi cạnh xuống đếm một lần
      if (t - t_cuoi_chap_nhan &gt;= 20) {                  // chống dội: bỏ qua cạnh trong 20 ms sau lần đã nhận
        debounce++; t_cuoi_chap_nhan = t;
      }
      t += 1 + rnd(3);                                   // lần dội sau cách 1..3 ms
    }</code></pre>
<div class="out"><div class="out">=== 10 lan nhan nut (mo hinh vi du: seed co dinh) ===
lan    so_canh_xuong (canh dau o t=0, cac canh sau trong ms)
1      3          t(ms) = 0 1 2
2      2          t(ms) = 0 1
3      6          t(ms) = 0 2 3 6 7 8
…
10     4          t(ms) = 0 1 4 6
so lan nhan that: 10
simulator ly tuong dem duoc : 10
firmware ngay tho dem duoc  : 33
firmware chong doi 20 ms dem: 10</div></div>
<p>Mười lần nhấn thật. Simulator lý tưởng đếm đúng 10. Mã ngây thơ trên nút có dội đếm 33. Mã chống dội 20 ms đếm lại 10. Nếu bạn chỉ chạy mô phỏng sạch, bạn không bao giờ thấy lỗi này, rồi board thật đếm "một lần nhấn thành ba".</p>
<div class="callout warn"><p><strong>Chuyện thật: Ariane 5, chuyến bay 501 (4/6/1996).</strong> Tên lửa tự huỷ chỉ ít chục giây sau khi rời bệ phóng, vì lỗi tràn số khi đổi số thực 64 bit sang số nguyên 16 bit trong phần mềm dẫn đường. Phần mềm này được tái sử dụng từ tên lửa đời trước, nơi giá trị đó chưa từng vượt giới hạn. Báo cáo điều tra rút ra bài học về thử nghiệm: phải kiểm cả phần tái sử dụng với <em>điều kiện bay thật của tên lửa mới</em>, không chỉ trong điều kiện cũ. Bài học cho bạn: mô phỏng chỉ có giá trị khi dữ liệu đầu vào mô phỏng phản ánh đời thật. (Nguồn: báo cáo của ủy ban điều tra Ariane 501, ESA, 1996.)</p></div>
<div class="callout danger"><p><strong>An toàn: mô phỏng không bảo vệ bạn.</strong> Mô phỏng không biết gì về điện lưới. Mạch dùng điện 220 V không tự đụng vào khi chưa có người có chuyên môn hướng dẫn; trong khoá này chỉ dùng module relay cách ly hoặc chỉ mô phỏng. Pin LiPo (lithium-polymer) bị đoản mạch có thể cháy — mô phỏng sẽ không hề báo. Chạm tay vào chân chip khi người đang tích tĩnh điện có thể làm hỏng nó mà mô phỏng không bao giờ gặp. Và đừng nối động cơ hay relay trực tiếp vào chân vi điều khiển: datasheet ATmega328P (mục 28.1) ghi giới hạn tuyệt đối 40 mA cho mỗi chân I/O; mô phỏng nhiều khi vẫn "chạy" khi bạn vượt giới hạn đó, chip thật thì không.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy được trên mô phỏng nên chắc chắn chạy được trên board".</strong> Mô phỏng thành công chỉ chứng minh logic và cách nối đúng <em>theo mô hình lý tưởng</em>. Cách tránh: khi mô phỏng xong, tự hỏi bảng ở trên, hàng nào áp dụng cho dự án của bạn (có động cơ? có nút? có cảm biến analog?) và lên kế hoạch kiểm hàng đó khi lắp thật.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mô phỏng chạy đúng</span><span class="lz-d">Logic và cách nối chân đúng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Soát bảng "quên gì"</span><span class="lz-d">Dự án có động cơ, nút, cảm biến, nguồn yếu không?</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Lắp thật, đo</span><span class="lz-d">Đồng hồ, máy hiện sóng, logic analyzer (bài 10.4).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sửa, ghi lại</span><span class="lz-d">Ghi lại điều mô phỏng bỏ sót để lần sau nhớ.</span></div>
</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Wokwi chạy dự án mới không cần đăng nhập; Falstad không cần tài khoản; Tinkercad cần tài khoản Autodesk miễn phí (không hướng dẫn tạo ở đây).</p>
<p><strong>(a) Falstad — chia áp có tải và RC.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>. Vẽ nguồn 5 V nối R1 = 10 kΩ rồi R2 = 10 kΩ xuống mass. Nhấp vào điểm giữa xem điện áp: <strong>bạn sẽ thấy</strong> khoảng 2,5 V. Mắc thêm một điện trở 10 kΩ song song với R2: điện áp giữa tụt xuống khoảng 1,67 V — khớp chương trình 01. Rồi thử RC: nguồn 5 V, R = 10 kΩ, tụ 100 µF xuống mass, chuột phải vào tụ chọn View in Scope: <strong>bạn sẽ thấy</strong> đường cong tăng dần, chạm khoảng 3,16 V sau 1 giây (tuỳ tốc độ mô phỏng, mạch chạy nhanh hơn hoặc chậm hơn đồng hồ thật nhưng hình dáng đường cong giữ nguyên).</p>
<p><strong>(b) Tinkercad Circuits — nút + LED giống lab IOT102.</strong> Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>, tạo mạch mới. Nối:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Chân số 8 của UNO</td><td>—</td><td>⇒ một đầu điện trở 330 Ω</td></tr>
<tr><td>Điện trở 330 Ω</td><td>đầu kia</td><td>⇒ anode (chân dài) LED</td></tr>
<tr><td>LED</td><td>cathode (chân ngắn)</td><td>⇒ GND</td></tr>
<tr><td>Nút bấm</td><td>một chân</td><td>⇒ chân số 2 của UNO</td></tr>
<tr><td>Nút bấm</td><td>chân chéo góc với chân kia</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Dán sketch 07 bên dưới (dùng chung với Wokwi; <code>INPUT_PULLUP</code> bật điện trở kéo lên bên trong chip, nên chỉ cần nút nối xuống GND), bấm Start Simulation, mở Serial Monitor (cửa sổ hiện chữ board gửi lên máy). <strong>Bạn sẽ thấy:</strong> mỗi lần bấm nút, LED đổi trạng thái và dòng <code>tho=… chong_doi=…</code> xuất hiện.</p>
<p><strong>(c) Wokwi — firmware thật.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — Arduino UNO</a>. Dùng dấu cộng để thêm một LED, một điện trở 330 Ω, một nút bấm; nối như bảng ở (b). Dán sketch 07 vào tệp <code>sketch.ino</code> rồi bấm nút Start màu xanh:</p>
<pre><code class="language-cpp">// Nút + LED + đếm số lần nhấn: chạy trên Wokwi (Arduino UNO)
const int PIN_LED = 8;      // LED qua điện trở 330 Ω
const int PIN_NUT = 2;      // nút nối chân 2 với GND, dùng điện trở kéo lên trong

int dem_tho = 0;            // đếm mọi cạnh xuống
int dem_chong_doi = 0;      // đếm có chống dội 20 ms
int nut_truoc = HIGH;       // trạng thái nút lần đọc trước
unsigned long t_chap_nhan = 0;

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_NUT, INPUT_PULLUP);   // nhả nút = HIGH, nhấn = LOW
  Serial.begin(9600);
  Serial.println("San sang: nhan nut");
}

void loop() {
  int nut = digitalRead(PIN_NUT);
  if (nut == LOW &amp;&amp; nut_truoc == HIGH) {            // cạnh xuống = vừa nhấn
    dem_tho++;
    if (millis() - t_chap_nhan &gt;= 20) {             // chỉ nhận nếu cách lần trước &gt;= 20 ms
      dem_chong_doi++;
      t_chap_nhan = millis();
      digitalWrite(PIN_LED, !digitalRead(PIN_LED)); // đảo đèn
    }
    Serial.print("tho=");
    Serial.print(dem_tho);
    Serial.print(" chong_doi=");
    Serial.println(dem_chong_doi);
  }
  nut_truoc = nut;
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 04 ở trên: cùng điều kiện 20 ms.) <strong>Bạn sẽ thấy:</strong> mỗi lần nhấp nút, một dòng mới ở Serial Monitor, và LED đổi trạng thái. Trên nút ảo lý tưởng, hai số <code>tho</code> và <code>chong_doi</code> thường tăng đều nhau — vì không có dội để lọc. Nếu chúng khác nhau thì nút ảo đang mô phỏng dội — và mã chống dội đang làm đúng việc của nó.</p>
<p><strong>(d) Wokwi — đèn giao thông.</strong> Cùng dự án hoặc dự án mới. Thêm ba LED đỏ, vàng, xanh và ba điện trở 330 Ω:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Chân 10 của UNO</td><td>—</td><td>⇒ điện trở → anode LED đỏ</td></tr>
<tr><td>Chân 9 của UNO</td><td>—</td><td>⇒ điện trở → anode LED vàng</td></tr>
<tr><td>Chân 8 của UNO</td><td>—</td><td>⇒ điện trở → anode LED xanh</td></tr>
<tr><td>Cả ba LED</td><td>cathode</td><td>⇒ GND</td></tr>
</tbody>
</table>
<pre><code class="language-cpp">// Đèn giao thông: dán đúng hàm den_tai() đã kiểm thử ở demo 05
enum Den { XANH = 0, VANG = 1, DO_ = 2 };
#define T_XANH 5000UL
#define T_VANG 2000UL
#define T_DO   4000UL

static enum Den den_tai(unsigned long t_ms) {
  unsigned long p = t_ms % (T_XANH + T_VANG + T_DO);
  if (p &lt; T_XANH) return XANH;
  if (p &lt; T_XANH + T_VANG) return VANG;
  return DO_;
}

const int PIN_DO = 10, PIN_VANG = 9, PIN_XANH = 8;   // mỗi LED qua điện trở 330 Ω

void setup() {
  pinMode(PIN_DO, OUTPUT);
  pinMode(PIN_VANG, OUTPUT);
  pinMode(PIN_XANH, OUTPUT);
}

void loop() {
  enum Den d = den_tai(millis());                    // chỉ hỏi "lúc này đèn nào sáng"
  digitalWrite(PIN_XANH, d == XANH);
  digitalWrite(PIN_VANG, d == VANG);
  digitalWrite(PIN_DO, d == DO_);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 05 ở trên: cùng hàm <code>den_tai</code>.) <strong>Bạn sẽ thấy:</strong> đèn xanh sáng 5 giây, vàng 2 giây, đỏ 4 giây, lặp lại — khớp bảng thời điểm của chương trình 05 (đổi ở 5000, 7000, 11000 ms).</p>
<p><strong>(e)</strong> Dán sketch 09 (nhấp nháy bằng thanh ghi) vào Wokwi: <strong>bạn sẽ thấy</strong> đèn L trên board UNO ảo nhấp nháy mỗi nửa giây, giống hệt khi dùng <code>digitalWrite</code>.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần một máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>). Đứng ở thư mục gốc dự án:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-4-3-mo-phong-mach/01-mna chay/emb-4-3-mo-phong-mach/01-mna.c -lm
./chay/emb-4-3-mo-phong-mach/01-mna
cc -std=c11 -Wall -O2 -o chay/emb-4-3-mo-phong-mach/02-rc chay/emb-4-3-mo-phong-mach/02-rc-buoc-thoi-gian.c -lm
./chay/emb-4-3-mo-phong-mach/02-rc</code></pre>
<p>Lặp lại cho <code>03-nguon-sut</code>, <code>04-nut-doi</code>, <code>05-den-giao-thong</code>, <code>06-thanh-ghi-gia</code> (cùng lệnh, đổi tên tệp). Kết quả phải giống các khối output ở trên (04 và 05 dùng số giả ngẫu nhiên và thời gian cố định, nên chạy lại ra y hệt).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Nhóm phần cứng và firmware thường dùng mô phỏng ở nhiều tầng. Phần mạch tương tự thường mô phỏng bằng các công cụ họ SPICE (trình mô phỏng mạch điện chuyên nghiệp) trước khi vẽ mạch in. Firmware có kiểm thử đơn vị (unit test) chạy trên máy tính, nhiều nơi áp dụng bộ quy tắc mã hoá an toàn như MISRA C và công cụ phân tích tĩnh; phần chạm phần cứng thì tách ra lớp mỏng để thay bằng bản "giả" khi kiểm thử. Có nơi dùng bộ mô phỏng toàn hệ thống (như QEMU, Renode) hoặc bàn thử có phần cứng thật nối máy tính (gọi là hardware-in-the-loop). Dù tầng nào, nguyên tắc giống nhau: mô phỏng bắt lỗi sớm và rẻ, nhưng không thay được bước thử trên phần cứng thật, nhất là các điều kiện biên (nguồn yếu, nhiệt độ, nhiễu). Một thói quen đáng học từ giờ: lưu cùng dự án một ghi chú "mô phỏng đã kiểm gì, chưa kiểm gì".</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Mô phỏng Arduino trên Tinkercad khác gì mô phỏng trên Wokwi?"</strong> Trả lời ngắn: cả hai chạy sketch trên board ảo; điểm đáng nhắc là Wokwi chạy firmware biên dịch thật trên CPU ảo (nhiều board, thấy thanh ghi, Serial) còn Tinkercad bám môn học, hợp lắp mạch với breadboard và đồng hồ đo ảo. Nên nói thêm: cả hai đều là mô hình lý tưởng hoá phần điện.</li>
<li><strong>"Mạch chạy tốt trên mô phỏng nhưng sai trên board thật. Em kiểm gì?"</strong> Nguồn (đo VCC khi tải chạy), tiếp xúc/dây, nút dội, nhiễu cảm biến, rồi so với datasheet. Đi từ nguồn trước vì nó gây nhiều lỗi lạ nhất.</li>
<li><strong>"Làm sao kiểm thử firmware khi chưa có phần cứng?"</strong> Tách logic thành hàm thuần, chạy kiểm thử trên máy tính, rồi mô phỏng chip, rồi phần cứng thật — đúng chuỗi trong bài này.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài tiếp theo: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 — Mức logic</a>: vì sao nối ESP32 3,3 V với module 5 V có thể hỏng chân — điều mô phỏng ít cảnh báo.</li>
<li>Sau đó: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5 — Từ breadboard tới PCB</a>.</li>
<li>Thanh ghi và toán tử bit: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2</a>.</li>
<li>Kiểm thử firmware trên máy tính: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>. Nhìn tín hiệu thật: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>.</li>
<li>Khoá khác: <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> — cách tìm nguyên nhân khi mô phỏng và thật lệch nhau.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy chương trình <code>02-rc-buoc-thoi-gian</code>. Mở tệp, đổi <code>R</code> thành <code>20e3</code> trong <code>main</code>, chạy lại: τ đổi thành bao nhiêu, và V(1τ) in ra ở dòng dt nhỏ nhất có đổi không?</li>
<li>Chạy <code>05-den-giao-thong</code>. Đổi <code>T_DO</code> thành <code>6000UL</code>, chạy lại và đọc: đèn xanh trở lại ở mốc nào (chu kỳ mới dài bao nhiêu)? Phép kiểm thử có báo lỗi không? Vì sao?</li>
<li>Mở Wokwi, dán sketch <code>08-wokwi-giao-thong.ino</code> và lắp ba LED theo bảng; sau đó chỉnh <code>T_XANH</code> thành <code>3000UL</code> trong cả sketch và chương trình 05, so khớp mốc đổi đèn (3000, 5000, 9000 ms).</li>
<li>Trong Falstad, dựng chia áp có tải như mục 🔌 (a). Ghi lại điện áp giữa khi có và không có tải và so với chương trình 01.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nêu đúng τ mới (2 s) từ chạy thật, và V(1τ) ở dt nhỏ nhất vẫn xấp xỉ 3,16 V (chỉ mốc thời gian đổi thành 2 s; lưu ý dt trong chương trình là giá trị tuyệt đối 1; 0,1; 0,01; 0,001 s nên dòng dt = 1 s sẽ khác bảng trong bài: 2,78 V); đèn xanh trở lại ở 13000 ms với <code>T_DO = 6000UL</code> và dòng kiểm thử báo <code>CO LOI</code> (vì các điểm biên cũ như 11000 ms đã đổi); và điện áp Falstad khớp 2,5 V / khoảng 1,67 V.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Simulation (mô phỏng)</span><span class="v">Cho máy tính chạy mô hình của mạch để dự đoán điều gì xảy ra, không cần linh kiện thật.</span></div>
<div class="kv"><span class="k">Node (nút)</span><span class="v">Chỗ nhiều dây gặp nhau; mỗi nút có một điện áp, là ẩn số trong phương trình.</span></div>
<div class="kv"><span class="k">Time step (bước thời gian)</span><span class="v">Lát thời gian nhỏ dt mà bộ mô phỏng tính từng lần; càng nhỏ càng đúng, càng chậm.</span></div>
<div class="kv"><span class="k">Convergence (hội tụ)</span><span class="v">Lặp tính cho tới khi sai lệch coi như bằng 0 — cách xử lý LED, transistor.</span></div>
<div class="kv"><span class="k">Register (thanh ghi)</span><span class="v">Ô nhớ đặc biệt trong chip, mỗi bit điều khiển một phần cứng như một công tắc.</span></div>
<div class="kv"><span class="k">Bitmask (mặt nạ bit)</span><span class="v">Số nhị phân dùng để bật/tắt/đảo đúng vài bit mà không đụng bit khác.</span></div>
<div class="kv"><span class="k">Pure function (hàm thuần)</span><span class="v">Hàm chỉ nhận số và trả số, không đụng phần cứng; dễ kiểm thử trên máy tính.</span></div>
<div class="kv"><span class="k">Debounce (chống dội)</span><span class="v">Lọc những lần đóng/mở giả của nút trong vài mili-giây đầu sau khi nhấn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Falstad cho bạn <em>thấy</em> dòng và áp; Tinkercad bám lab IOT102; Wokwi chạy firmware biên dịch thật trên CPU ảo — chọn đúng công cụ cho đúng câu hỏi.</li>
<li>Bộ mô phỏng giải hệ phương trình tại các nút, lặp cho linh kiện phi tuyến và chia thời gian thành bước dt; bước càng lớn càng dễ sai.</li>
<li>Logic firmware nên viết thành hàm thuần để kiểm thử trên máy tính, rồi mới thử trên mô phỏng, rồi phần cứng thật.</li>
<li>Mô phỏng thường lý tưởng hoá nguồn, dây, nút bấm, cảm biến, sai số linh kiện — chạy tốt trên màn hình chưa chứng minh chạy tốt trên mạch thật.</li>
<li>Mô phỏng không cảnh báo về điện 220 V, pin LiPo, tĩnh điện hay vượt giới hạn dòng chân — an toàn phải do bạn giữ.</li>
<li>Sau mô phỏng, hãy soát bảng "nó quên gì" cho dự án của mình rồi lắp thật và đo.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mở ngay trên trình duyệt để thấy dòng, áp và đồ thị của mạch tương tự.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Hướng dẫn chính thức: các board, linh kiện ảo, Serial Monitor và cách chạy firmware.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">Công cụ mô phỏng Arduino mà môn IOT102 sử dụng.</span></span>
</a>
<a class="link-card" href="https://github.com/wokwi/avr8js" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">avr8js (mã nguồn bộ mô phỏng AVR của Wokwi)</span><span class="lc-sub">Đọc để thấy một CPU ảo mô phỏng thanh ghi và lệnh AVR như thế nào.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Mục 28.1 ghi giới hạn tuyệt đối mỗi chân — điều mô phỏng không bảo vệ bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Logic levels: 5 V vs 3.3 V, pull-ups and level shifting|||4.4 — Mức logic: 5 V và 3,3 V, điện trở kéo và chuyển mức",
      slug: "emb-4-4-muc-logic",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu ngưỡng HIGH/LOW từ datasheet, vì sao chân thả nổi đọc loạn, chọn điện trở kéo lên/xuống và nối ESP32 3,3 V với module 5 V an toàn, kèm 5 demo C chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Logic levels, pull resistors and level shifting</span>
<h2>“0” and “1” are really two voltage bands: a receiving chip understands a signal only inside its own band — so an unused pin must be pulled to a defined level, and a 5 V chip talking to a 3.3 V chip needs level shifting in the right direction</h2>
<p class="lead">Lesson 3.5 showed the inside of a CMOS gate: “0” and “1” are two voltage bands separated by a forbidden zone. This lesson takes that onto a real board. You will read the four threshold numbers in a datasheet (the chip's specification sheet), <em>compute</em> whether two chips can be wired together directly, see how a pin left unconnected reads randomly (a model that really ran), learn to choose pull-up and pull-down resistors and why two of them stacked is a trap, and then connect an ESP32 (3.3 V) to a 5 V module without burning a pin. Everything can be done in a simulator.</p>

<h3>0. Why we need it: the UNO is 5 V and familiar, the ESP32 is 3.3 V and different</h3>
<p><strong>Everyday picture.</strong> Think of a <em>door step</em>. Saying “yes” means stepping over the step; saying “no” means standing still inside. But your step is 20 cm high and the neighbour's is 50 cm. A stride that clears your own step still catches your foot on the neighbour's. In the other direction, the neighbour used to a big stride overshoots yours and trips. Logic levels are the same: each chip family has its own “step height”, and if two sides do not match, the signal is misread (caught foot) or, worse, the chip is damaged (the fall).</p>
<p>You meet this in very familiar places:</p>
<ul>
<li><strong>The IOT102 lab at school.</strong> Most of the KIT runs on 5 V (the Arduino UNO, the HC-SR04 ultrasonic sensor, the 1602 LCD…) so their “0” and “1” match and you never had to think about thresholds. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 4.1</a> (<code>pinMode</code>, <code>digitalRead</code>, <code>INPUT_PULLUP</code>) and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-sieu-am">6.2</a> (HC-SR04): there you called functions; this lesson lifts the lid on the pin to see the voltage inside.</li>
<li><strong>A group project.</strong> Your team wants to replace the UNO with an ESP32 because you need Wi-Fi, but keep the 5 V sensors you already have. The ESP32 runs on 3.3 V. Wiring it exactly like the old diagram is the situation this lesson solves.</li>
<li><strong>Borrowing library KITs, buying cheap modules.</strong> Relay modules, sensor modules, LED strips… each states a different supply level (3.3 V, 5 V, or “3.3–5 V”), and you must read it before plugging in.</li>
<li><strong>A smart home.</strong> A 3.3 V microcontroller switches things and reads door sensors that use another voltage: a button pin left open with no pull resistor makes lights switch on and off “by ghosts”.</li>
</ul>
<p>The four ideas of this lesson, in order: (1) HIGH/LOW thresholds and the noise-margin calculation, (2) floating pins, (3) pull-up and pull-down resistors, (4) connecting an ESP32 to a 5 V module. At the end come the Wokwi/Falstad simulation, how it is done at a company, and interview questions.</p>
<div class="callout warn"><p><strong>Safety.</strong> The simulation part of this lesson is not dangerous. If you have a real kit: (1) putting <em>5 V on an ESP32 signal pin</em> can damage that pin immediately or weaken the chip over time — measuring after plugging in is too late; (2) never put 5 V on the 3V3 supply pin; (3) touching chip pins while you carry static charge can also damage them (first discharge onto a grounded metal object); (4) power loads such as relays and motors are never wired straight to a microcontroller pin (see 3.4); (5) 220 V mains is not something to touch without someone guiding you — this lesson does not need it.</p></div>

<h3>1. HIGH/LOW thresholds: four numbers decide whether two chips understand each other</h3>
<p>Every datasheet states logic levels with four numbers. They are the <em>manufacturer's promise</em>, not a measurement of the particular chip in your hand:</p>
<div class="kv-grid">
<div class="kv"><span class="k">VIL (input low voltage)</span><span class="v">The highest voltage the receiving pin will <em>certainly</em> read as LOW. Below it: LOW.</span></div>
<div class="kv"><span class="k">VIH (input high voltage)</span><span class="v">The lowest voltage the receiving pin will <em>certainly</em> read as HIGH. Above it: HIGH.</span></div>
<div class="kv"><span class="k">VOL (output low voltage)</span><span class="v">The highest voltage the driving pin puts out when it “says” LOW (not exactly 0 V because of the load).</span></div>
<div class="kv"><span class="k">VOH (output high voltage)</span><span class="v">The lowest voltage the driving pin puts out when it “says” HIGH (not fully VCC because of the load).</span></div>
<div class="kv"><span class="k">Noise margin</span><span class="v">The “safety cushion” between what the driver promises and what the receiver accepts: NMH = VOH − VIH (high side), NML = VIL − VOL (low side). Positive is guaranteed; negative is not.</span></div>
</div>
<p>Between VIL and VIH lies the <strong>forbidden zone</strong> (lesson 3.5 explained why: both the P and N transistors partly conduct). A receiving pin inside this zone has <em>no promised reading</em>: it may read 0, 1, or flip back and forth. The thresholds of modern microcontrollers are given as fractions of the supply voltage (VCC or VDD — the chip's positive supply pin), so when the supply drops from 5 V to 3.3 V the thresholds move down with it:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">UNO @ 5 V: 5.0 V (VCC)</span><span class="lz-v">typical HIGH output; the guaranteed minimum VOH is 4.1 V</span></div>
<div class="lz-layer"><span class="lz-k">UNO: 3.0 V and above (0.6 × VCC)</span><span class="lz-v">certainly read as HIGH (VIH)</span></div>
<div class="lz-layer"><span class="lz-k">UNO: 1.5 V → 3.0 V</span><span class="lz-v">FORBIDDEN ZONE — no guarantee</span></div>
<div class="lz-layer"><span class="lz-k">UNO: below 1.5 V (0.3 × VCC)</span><span class="lz-v">certainly read as LOW (VIL)</span></div>
<div class="lz-layer"><span class="lz-k">ESP32 @ 3.3 V: from 2.475 V (0.75 × VDD)</span><span class="lz-v">certainly read as HIGH; a HIGH output is guaranteed ≥ 2.64 V (0.8 × VDD)</span></div>
<div class="lz-layer"><span class="lz-k">ESP32: 0.825 V → 2.475 V</span><span class="lz-v">FORBIDDEN ZONE — wider than the UNO's when measured as a fraction of the supply</span></div>
<div class="lz-layer"><span class="lz-k">ESP32: below 0.825 V (0.25 × VDD)</span><span class="lz-v">certainly read as LOW; a LOW output is guaranteed ≤ 0.33 V (0.1 × VDD)</span></div>
</div>
<p>These factors come from two specific datasheets: the <strong>ATmega328P</strong> (the UNO's chip), document Atmel-7810 rev. D, section 28.2 “DC Characteristics”: VIL max 0.3·VCC, VIH min 0.6·VCC (for VCC from 2.7 to 5.5 V), VOL max 0.8 V and VOH min 4.1 V at 20 mA with VCC = 5 V; and the <strong>ESP32 Series Datasheet v5.3</strong>, table 5-3 “DC Characteristics (3.3 V, 25 °C)”: VIH min 0.75·VDD, VIL max 0.25·VDD, VOH min 0.8·VDD, VOL max 0.1·VDD, and a maximum high-level input voltage of VDD + 0.3 V. Your datasheet may be a different revision — lesson 2.5 teaches how to read one, and always open the right table for the right chip.</p>
<p>The program <code>01-nguong.c</code> puts those numbers into a structure and computes the noise margins for each “driving pin → receiving pin” pair. The core:</p>
<pre><code class="language-c">typedef struct {
  double vil_max, vih_min;   // input thresholds (V)
  double vol_max, voh_min;   // guaranteed output levels (V)
} Chip;

// Noise margins when chip tx drives chip rx directly
double nmh = tx-&gt;voh_min - rx-&gt;vih_min;   // high side: must be positive to be guaranteed
double nml = rx-&gt;vil_max - tx-&gt;vol_max;   // low side</code></pre>
<p>(A <code>struct</code> is how C bundles a few related numbers into one variable — here, the four thresholds of one chip. The <code>-&gt;</code> in <code>tx-&gt;voh_min</code> means “take the member <code>voh_min</code> of the structure that <code>tx</code> points to”; you need no more than that here.) The printed threshold table:</p>
<div class="out">== Bang nguong logic (V) - lay tu datasheet ==
chip                     VCC  VILmax  VIHmin  VOLmax  VOHmin   VIHmax
UNO (ATmega328P @5V)    5.00   1.500   3.000   0.800   4.100     5.50
ESP32 (@3.3V)           3.30   0.825   2.475   0.330   2.640     3.60
ATmega328P @3.3V        3.30   0.990   1.980   0.500   2.300     3.80
(ATmega328P @3.3V: VIL/VIH tinh theo 0,3 / 0,6 VCC; VOL/VOH lay tai dieu kien VCC = 3 V cua datasheet: 0,5 V @5 mA, 2,3 V @-10 mA)</div>
<p>Now each pair wired directly, wire-to-wire:</p>
<div class="out">== Noi thang tu chan phat (TX) sang chan nhan (RX) ==
UNO (ATmega328P @5V) -&gt; ESP32 (@3.3V)
  le nhieu CAO NMH = VOHmin(4.100) - VIHmin(2.475) = +1.625 V  (duoc bao dam)
  le nhieu THAP NML = VILmax(0.825) - VOLmax(0.800) = +0.025 V  (duoc bao dam)
  CANH BAO: muc cao 5.00 V &gt; dien ap vao toi da 3.60 V cua chan nhan =&gt; VUOT gioi han
ESP32 (@3.3V) -&gt; UNO (ATmega328P @5V)
  le nhieu CAO NMH = VOHmin(2.640) - VIHmin(3.000) = -0.360 V  (KHONG duoc bao dam)
  le nhieu THAP NML = VILmax(1.500) - VOLmax(0.330) = +1.170 V  (duoc bao dam)
  dien ap vao toi da: muc cao 3.30 V &lt;= 5.50 V =&gt; khong vuot
ESP32 (@3.3V) -&gt; ATmega328P @3.3V
  le nhieu CAO NMH = VOHmin(2.640) - VIHmin(1.980) = +0.660 V  (duoc bao dam)
  le nhieu THAP NML = VILmax(0.990) - VOLmax(0.330) = +0.660 V  (duoc bao dam)
  dien ap vao toi da: muc cao 3.30 V &lt;= 3.80 V =&gt; khong vuot
ATmega328P @3.3V -&gt; ESP32 (@3.3V)
  le nhieu CAO NMH = VOHmin(2.300) - VIHmin(2.475) = -0.175 V  (KHONG duoc bao dam)
  le nhieu THAP NML = VILmax(0.825) - VOLmax(0.500) = +0.325 V  (duoc bao dam)
  dien ap vao toi da: muc cao 3.30 V &lt;= 3.60 V =&gt; khong vuot</div>
<p><strong>Reading pair one:</strong> UNO → ESP32. The high-side margin of +1.625 V is good (the UNO says HIGH ≥ 4.1 V, the ESP32 only needs ≥ 2.475 V to understand). But the warning line is what matters: the UNO drives about 5 V while the ESP32 pin tolerates at most VDD + 0.3 = 3.6 V. The signal is <em>understood but beyond the voltage limit</em> of the pin. The low-side margin of +0.025 V is also very thin (the UNO's VOL is guaranteed at most 0.8 V at a 20 mA test current; with a light load the real value is much lower, but the datasheet promises only that much).</p>
<p><strong>Pair two:</strong> ESP32 → UNO. This direction is electrically safe (3.3 V ≤ 5.5 V) but NMH = <strong>−0.360 V</strong>: the ESP32 only <em>promises</em> HIGH ≥ 2.64 V, while the UNO only <em>certainly</em> understands HIGH from 3.0 V. In practice a lightly loaded ESP32 usually drives close to 3.3 V, so it often works — but “often works” is not “guaranteed”: with a slightly weak chip, a long wire, a sagging supply or a hot day it fails at random, the hardest kind of fault to find. This is where many people “try it, see it work” and relax.</p>
<p><strong>Pairs three and four</strong> show two chips on the same 3.3 V: ESP32 → an ATmega328P running at 3.3 V has positive margins on both sides; the opposite direction, ATmega @3.3 V → ESP32, is <em>negative</em> on the high side (−0.175 V), because the ATmega datasheet only promises a VOH of at least 2.3 V (at 10 mA, condition VCC = 3 V), below the ESP32's VIH minimum of 2.475 V. With a light load the real level is higher, but that is not what is guaranteed. Lesson: there is no rule “same voltage, done”; compute each pair from the datasheet tables.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Look up four numbers</span><span class="lz-d">VOL and VOH of the driving pin; VIL and VIH of the receiving pin — the right DC Characteristics table, at the right supply voltage.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute two margins</span><span class="lz-d">NMH = VOH − VIH, NML = VIL − VOL. Any negative number is not guaranteed.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check the absolute limit</span><span class="lz-d">Does the highest driven level exceed the receiving pin's maximum input voltage (VDD + 0.3 V on the ESP32)?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Choose the connection</span><span class="lz-d">Direct, divider, level-shifter chip… (section 5). Compute again after choosing.</span></div>
</div>
<p><strong>What if… you wire 5 V straight into an ESP32 pin?</strong> Every chip has an electrostatic protection circuit on each pin; for the ATmega328P, the datasheet (section 13.1) says every I/O pin has <em>protection diodes to both VCC and GND</em>. When the pin voltage rises above the chip's supply, the diode towards VCC conducts: a current flows from the pin into the chip's 3.3 V supply line, which it was not designed to carry. The pin may die at once, or “survive at first” and weaken, or the 3.3 V rail may be pushed up. This kind of fault makes no noise and no smoke: the chip works, and a month later one pin is dead. The number to remember: the ESP32 allows a maximum high-level input voltage of VDD + 0.3 V = 3.6 V (table 5-3), while the UNO drives ~5 V.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “I tried it, wiring directly still works.”</strong> Working during a test does not prove safety: the protection diodes may tolerate a small current for a short time, but the datasheet does not promise it. And the reverse direction (3.3 V → a 5 V pin) “works” only thanks to the real margin, not the guaranteed margin (−0.36 V above). <strong>How to avoid it:</strong> always do the calculation of the flow above; one negative margin or one “beyond limit” line means you must add a level-shifting circuit.</p></div>

<h3>2. Floating pins: nobody holds the pin, so it picks up noise</h3>
<p><strong>Everyday picture.</strong> An input pin connected to nothing is like an <em>antenna</em> stuck on the roof: it picks up everything in the air (fluorescent lamps, a neighbouring wire, a hand coming close). Electrically, a chip's input pin is a <em>very small capacitor</em> (the ESP32 datasheet lists a pin capacitance CIN = 2 pF) in front of a circuit with an enormous input resistance (the input leakage current is at most 50 nA on the ESP32, 1 µA on the ATmega328P). Any tiny charge that gets in shifts the voltage on the capacitor, and there is no path to drain it — so the voltage wanders all the way from 0 V to VCC, forbidden zone included.</p>
<p>The program <code>03-troi-noi.c</code> simulates exactly this <em>as an example model</em> (not a measurement): the node has a capacitance of C = 22 pF (2 pF from the chip plus an assumed 20 pF of wire and socket), the noise pulled in is a random current within ±1 µA changing every 10 µs, two protection diodes clamp the voltage within [0 V, 3.3 V], with ESP32-style thresholds. It takes 10,000 readings per case with <em>the same noise sequence</em>. The core voltage update:</p>
<pre><code class="language-c">if (r_ohm &lt;= 0) v += in * dt / c;          // floating: charge just accumulates
else {                                     // with a pull resistor: settles to vs + in*R
  double a = exp(-dt / (r_ohm * c));
  v = vs + in * r_ohm + (v - vs - in * r_ohm) * a;
}
if (v &lt; 0) v = 0;                          // protection diodes clamp to [0, VCC]
if (v &gt; vcc) v = vcc;</code></pre>
<p>The result (column VUNG = number of readings landing in the forbidden zone, <code>doi</code> = number of times the class LOW/HIGH/VUNG changed between consecutive readings):</p>
<div class="out">== Chan vao 3,3 V, 10000 lan doc (moi 10 us) - MO HINH VI DU ==
gia dinh: C=22 pF, nhieu +-1 uA, nguong LOW&lt;=0.825 V, HIGH&gt;=2.475 V

truong hop                      LOW   HIGH   VUNG     doi    V nho..lon
tha noi (khong dien tro)       2628   2845   4527    1227    0.00.. 3.30
pull-up 1 Mohm (qua yeu)          0   9998      2       2    2.42.. 3.30
pull-up 100 kohm                  0  10000      0       0    3.20.. 3.30
pull-up 10 kohm                   0  10000      0       0    3.29.. 3.30
pull-down 10 kohm             10000      0      0       0    0.00.. 0.01</div>
<p>Line by line: the <strong>floating</strong> pin gives 2628 LOW, 2845 HIGH and 4527 forbidden-zone readings; the voltage goes everywhere from 0.00 to 3.30 V and the class changes 1227 times in 10,000 readings. A real chip promises nothing in the forbidden zone. With a 10 kΩ or 100 kΩ pull resistor the voltage is “held tight” near the supply: no reading falls in the forbidden zone. With a 1 MΩ pull resistor (too weak), noise of 1 µA × 1 MΩ = 1 V drags the voltage down to 2.42 V and 2 readings fall in the forbidden zone: not many failures yet, but the margin is nearly gone.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cause</span><span class="lz-t">Noise gets into an open pin</span><span class="lz-d">Electromagnetic fields, a touching hand, a long wire. Charge accumulates because there is no path to drain it.</span></div>
<div class="lz-step"><span class="lz-k">Effect 1</span><span class="lz-t">The voltage drifts into the forbidden zone</span><span class="lz-d">The chip reads 0 or 1 at random; <code>digitalRead</code> returns jumping values.</span></div>
<div class="lz-step"><span class="lz-k">Effect 2</span><span class="lz-t">The CMOS input wastes current</span><span class="lz-d">In the middle zone both P and N conduct (lesson 3.5) ⇒ current flows straight from supply to ground.</span></div>
<div class="lz-step"><span class="lz-k">Cure</span><span class="lz-t">Pull it to a defined level</span><span class="lz-d">A pull-up or pull-down resistor: section 3.</span></div>
</div>
<p><strong>A real situation:</strong> in the IOT102 lab you may once have written <code>pinMode(2, INPUT)</code> for a button, forgotten the resistor, and seen the LED blink by itself when your hand came near. That is a floating pin. In a smart home it is the reason a “ghost switch” turns a light on at midnight. The same holds for chip pins you <em>do not use</em>: in serious designs they are placed in a defined state (tied to supply, to ground, or set as outputs).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “digitalRead returned 0, so the pin is low.”</strong> For a floating pin, a result of 0 may merely be noise sitting below the threshold, and a few microseconds later it is 1. Simulators can also fool you: they have no real electromagnetic noise, so a floating pin usually reads one fixed, “nice” value — that is a limit of simulation (see lesson 4.3), not proof the pin is safe. <strong>How to avoid it:</strong> every input pin must have a path pulling it to a level, in the schematic, not rely on “it reads 0”.</p></div>

<h3>3. Pull-up and pull-down: a rubber band that pulls the pin to one level</h3>
<p><strong>Everyday picture.</strong> A self-closing door has a <em>spring</em> pulling the leaf to the closed position. With nobody pushing, the door is always closed; whoever pushes harder than the spring opens it. A pull resistor is that spring: a <strong>pull-up</strong> connects the pin to the positive supply through a resistor, pulling the pin to HIGH when nobody else holds it; a <strong>pull-down</strong> connects it to ground, pulling to LOW. The button is the “pusher”: when pressed, it connects the pin directly to the other side and beats the spring.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">VCC (3.3 V or 5 V)</span><span class="lz-v">top end of the pull-up resistor</span></div>
<div class="lz-layer"><span class="lz-k">Pull-up resistor R</span><span class="lz-v">passes a tiny current; when nobody pulls down, everything at its lower end rises to VCC</span></div>
<div class="lz-layer"><span class="lz-k">NODE / the chip's INPUT PIN</span><span class="lz-v">the measuring point: button released = VCC (HIGH); button pressed = 0 V (LOW) because the button connects it to ground</span></div>
<div class="lz-layer"><span class="lz-k">Pushbutton</span><span class="lz-v">one end on the pin, the other to GND; when pressed, current flows through R to ground</span></div>
<div class="lz-layer"><span class="lz-k">GND (0 V)</span><span class="lz-v">the shared ground of the circuit</span></div>
</div>
<table>
<thead><tr><th>Type</th><th>Resistor connects</th><th>Button connects</th><th>Released</th><th>Pressed</th></tr></thead>
<tbody>
<tr><td>Pull-up</td><td>pin ↔ VCC</td><td>pin ↔ GND</td><td>HIGH (1)</td><td>LOW (0) — <em>inverted</em> logic</td></tr>
<tr><td>Pull-down</td><td>pin ↔ GND</td><td>pin ↔ VCC</td><td>LOW (0)</td><td>HIGH (1)</td></tr>
</tbody>
</table>
<p>Why is the pull-up more common? A button to ground is convenient (ground is already everywhere on the board) and many chips have a pull-up built in. The price is inverted logic: “pressed” = 0. The software only needs to remember it (<code>pressed = !digitalRead(...)</code>).</p>
<p><strong>How to choose R?</strong> Three forces pull against each other: a small R wastes current when pressed (VCC/R flows to ground as long as you hold the button); a large R is weak, so leakage and noise shift the voltage, and wire capacitance together with R makes the edge rise slowly (the RC time constant, lesson 2.2). <code>04-chon-tro.c</code> calculates all three for several values of R, under the example assumptions VCC = 3.3 V, an extra C = 100 pF of wire, and a maximum leakage of 1 µA (a figure from the ATmega328P, section 28.2). The core is Ohm's-law arithmetic: pressed current = VCC/R, leakage drop = I<sub>leak</sub> × R, 10→90% rise time = ln 9 × R × C (≈ 2.2·RC):</p>
<div class="out">== Pull-up ngoai noi len 3.3 V, nut nhan xuong GND (gia dinh: C=100 pF, dong ro 1 uA) ==
        R | dong luc nhan |   sut ap do ro |  tang 10-90% | nhan xet
     1000 |     3.300 mA |       0.001 V |      0.22 us | phi dong khi nhan
     4700 |     0.702 mA |       0.005 V |      1.03 us | can bang
    10000 |     0.330 mA |       0.010 V |      2.20 us | can bang
    47000 |     0.070 mA |       0.047 V |     10.33 us | can bang
   100000 |     0.033 mA |       0.100 V |     21.97 us | can bang
  1000000 |     0.003 mA |       1.000 V |    219.72 us | yeu: ro + nhieu keo lech</div>
<p>Reading it: at 10 kΩ the current is only 0.33 mA while the button is held, leakage shifts the level by just 10 mV, and the edge rises in 2.2 µs — reasonable for a button, slow I2C and most jobs. At 1 kΩ it costs 3.3 mA per press: enough to drain a battery if the device sits in the pressed state for long. At 1 MΩ, a 1 µA leakage already shifts the level by 1.000 V — a pin leaking exactly the maximum 1 µA would sit at only 2.3 V in the HIGH state, below the 2.475 V that is the ESP32's VIH. (The ESP32's maximum leakage is just 50 nA, so it suffers much less; but a design margin must be computed for the worst case.) A practical rule: for a button, the pull resistor typically lies between a few kΩ and a few tens of kΩ; fast lines (I2C — lesson 10.2) are chosen more carefully using the RC calculation.</p>
<p><strong>The pull resistors inside the chip.</strong> Microcontrollers usually have built-in pull resistors you can switch on in software — one component fewer. Their values are in the datasheet: the ATmega328P has 20 to 50 kΩ per pin (RPU, section 28.2), the ESP32 typically 45 kΩ for both pull-up and pull-down (RPU, RPD, table 5-3). They are weaker than an external few-kΩ resistor, so they suit only slow signals such as buttons. One important ESP32 detail: GPIO34 to GPIO39 are input-only and have <em>no</em> internal pull resistor (ESP32 datasheet, IO_MUX description) — those pins need an external resistor. Two more groups of ESP32 pins to avoid when you wire buttons or pull resistors: the <em>strapping pins</em> (GPIO0, 2, 12, 15) are read at reset and their default level selects the boot mode, so a hard pull-up/pull-down or a load on them (for example GPIO12 tied to 3V3 at power-up) can make the chip fail to boot; and GPIO6–GPIO11 are wired to the on-module flash and must not be used at all. This is why the lesson uses <strong>GPIO18 and GPIO19</strong>: they are ordinary pins with internal pull-up/pull-down, not strapping and not flash. Pin-level electrical limits continue in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>; check your exact board's pinout.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling the internal pull-up and then adding an external pull-down.</strong> The two resistors form a <em>voltage divider</em> (lesson 1.3), no longer “pulling to one level”. The program <code>04-chon-tro.c</code> computes it: INPUT_PULLUP enabled (20–50 kΩ) with an extra 10 kΩ to ground:</p></div>
<div class="out">== BAY: bat pull-up TRONG nhung lai noi them dien tro 10 kohm xuong GND ==
ATmega328P @5V, Rpu=20k (min)    V = 1.667 V (VILmax 1.500, VIHmin 3.000) -&gt; nha nut: VUNG CAM - khong bao dam
ATmega328P @5V, Rpu=50k (max)    V = 0.833 V (VILmax 1.500, VIHmin 3.000) -&gt; nha nut: doc LOW
ESP32 @3.3V, Rpu=45k (typ)       V = 0.600 V (VILmax 0.825, VIHmin 2.475) -&gt; nha nut: doc LOW</div>
<p>For the ATmega328P @5 V, the internal pull-up at 20 kΩ (the datasheet's lowest value) gives 1.667 V when the button is released: exactly in the forbidden zone (VIL max 1.5 V, VIH min 3.0 V), so no reading is guaranteed; if the internal pull-up is 50 kΩ, then 0.833 V reads LOW: the button is released yet still looks “pressed”. Different chips, different batches and different temperatures give different results — very hard to debug. How to avoid it: each pin gets exactly <em>one</em> pulling path; choose either the internal pull-up, or an external pull-up/pull-down, never opposite kinds together.</p>

<h3>4. Inside the chip: an input pin is more than “a wire”</h3>
<p>A microcontroller GPIO pin has a small circuit behind it. According to section 13 of the ATmega328P datasheet (rev. 7810D), each pin includes: <em>protection diodes to VCC and to GND</em>; a <em>pull-up resistor</em> that can be switched per pin; and on the read path a <em>synchronizer</em> (a latch placed before the PINxn bit) that avoids an unstable state when the signal changes close to a clock edge — the datasheet states plainly that it “introduces a delay”.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The outside pin (pad)</div><div class="lz-nsub">Where your wire touches the chip. Next to it sits a small pin capacitance (CIN = 2 pF on the ESP32).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Two protection diodes</div><div class="lz-nsub">One to VCC, one to GND: they clamp noise spikes and static. The same diodes carry current when you put 5 V on a 3.3 V pin.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A switchable pull-up resistor</div><div class="lz-nsub">On when DDxn = 0 and PORTxn = 1 (table 13-1 of the ATmega328P); the PUD bit in the MCUCR register turns all pull-ups off at once.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Read circuit + synchronizer</div><div class="lz-nsub">The pin is compared with the 0.3·VCC / 0.6·VCC thresholds and passes through the synchronizing latch; the result appears in the PINxn bit.</div></div></div>
</div>
<p>The “register” part is where you take control. Each pin has three bits: <strong>DDxn</strong> (direction: 0 = input, 1 = output), <strong>PORTxn</strong> (as an output: the driven level; as an input: switches the pull-up on if 1) and <strong>PINxn</strong> (read-only: the actual level on the pin). Table 13-1 of the datasheet summarises:</p>
<table>
<thead><tr><th>DDxn</th><th>PORTxn</th><th>Mode</th><th>Internal pull resistor</th><th>Note (datasheet)</th></tr></thead>
<tbody>
<tr><td>0</td><td>0</td><td>Input</td><td>No</td><td>Tri-state (Hi-Z, “high impedance”): the pin floats if nothing outside is connected</td></tr>
<tr><td>0</td><td>1</td><td>Input</td><td>Yes (when PUD = 0)</td><td>The pin will source current if pulled low externally</td></tr>
<tr><td>1</td><td>0</td><td>Output</td><td>No</td><td>Drives LOW (sinks current)</td></tr>
<tr><td>1</td><td>1</td><td>Output</td><td>No</td><td>Drives HIGH (sources current)</td></tr>
</tbody>
</table>
<p>After a reset every pin is Hi-Z (DDxn = PORTxn = 0): that means <em>floating</em> until the firmware configures it. That is why real circuits often need a pull resistor even on output pins that drive something sensitive, like a MOSFET or relay (do not let a MOSFET gate float while the chip boots — see 3.4).</p>
<p>The program <code>05-chan-avr.c</code> uses two <code>uint8_t</code> variables, <code>DDRB</code> and <code>PORTB</code>, as “fake registers”, with bit operations exactly like real AVR code. The syntax you need: <code>1 &lt;&lt; PB0</code> builds a number whose bit 0 alone is 1 (0b00000001); <code>|=</code> switches that bit on and <code>&amp;= ~(...)</code> switches it off, without touching the other bits. Three lines equivalent to <code>pinMode(8, INPUT_PULLUP)</code> and turning it off again:</p>
<pre><code class="language-c">DDRB &amp;= ~(1 &lt;&lt; PB0);   // DDxn = 0: input
PORTB |= (1 &lt;&lt; PB0);   // PORTxn = 1 on an input: internal pull-up ON
PORTB &amp;= ~(1 &lt;&lt; PB0);  // internal pull-up OFF</code></pre>
<p>The same program has the classification function <code>read_level()</code> and the divider by conductance — plain C, so it can go unchanged into real firmware or a test suite on the computer (lesson 6.6):</p>
<pre><code class="language-c">// Classify voltage v with AVR thresholds: LOW &lt;= 0.3 VCC, HIGH &gt;= 0.6 VCC
static Level read_level(double v, double vcc) {
  if (v &lt;= 0.3 * vcc) return LV_LOW;
  if (v &gt;= 0.6 * vcc) return LV_HIGH;
  return LV_UNDEF;                          // forbidden zone
}
// Pin with pull-up (gu) and pull-down (gd) paths: divider by conductance
double v = vcc * gu / (gu + gd);</code></pre>
<p>It runs five situations (PB0 = UNO pin 8, VCC = 5 V, internal pull resistor assumed 20 kΩ or 50 kΩ, a pressed button treated as 0.1 Ω):</p>
<div class="out">== Thanh ghi gia sau reset: DDRB=0x00 PORTB=0x00 (chan Hi-Z) ==
== Chan PB0 (so 8), VCC = 5 V, Rpu trong = 20 kohm ==
INPUT tron, khong dien tro                   | DDRB=0 PORTB=0 | nha    | tha noi   | KHONG XAC DINH
INPUT tron, khong dien tro                   | DDRB=0 PORTB=0 | nhan   | V=0.000 V | LOW
-- sau PORTB |= (1 &lt;&lt; PB0): DDRB=0x00 PORTB=0x01 =&gt; keo len trong BAT --
INPUT_PULLUP                                 | DDRB=0 PORTB=1 | nha    | V=5.000 V | HIGH
INPUT_PULLUP                                 | DDRB=0 PORTB=1 | nhan   | V=0.000 V | LOW
INPUT_PULLUP + keo xuong 10k, Rpu=20k        | DDRB=0 PORTB=1 | nha    | V=1.667 V | VUNG CAM
INPUT_PULLUP + keo xuong 10k, Rpu=50k        | DDRB=0 PORTB=1 | nha    | V=0.833 V | LOW
-- sau PORTB &amp;= ~(1 &lt;&lt; PB0): DDRB=0x00 PORTB=0x00 =&gt; keo len trong TAT --
INPUT + R keo len ngoai 10k                  | DDRB=0 PORTB=0 | nha    | V=5.000 V | HIGH
INPUT + R keo len ngoai 10k                  | DDRB=0 PORTB=0 | nhan   | V=0.000 V | LOW
-- sau DDRB |= (1 &lt;&lt; PB0): chan la NGO RA, pull-up trong khong con tac dung (bang 13-1) --</div>
<p>First line: a bare <code>INPUT</code>, button released: <em>KHONG XAC DINH</em> (“undetermined”), because the pin floats. After <code>PORTB |= (1 &lt;&lt; PB0)</code>, released gives 5.000 V (HIGH) and pressed gives 0.000 V (LOW). The two “INPUT_PULLUP + keo xuong 10k” lines are the trap of section 3: 1.667 V (forbidden zone) or 0.833 V (LOW). Finally, with an <em>external</em> 10 kΩ pull-up and no internal pull-up, released = 5.000 V and pressed = 0.000 V: the correct way. The last line reminds you that if you set bit 0 of DDRB to 1 the pin is an output and the internal pull resistor no longer matters (table 13-1).</p>

<h3>5. Connecting an ESP32 to a 5 V module: four ways and when to use which</h3>
<p>From the calculations above come three facts: the ESP32 pin tolerates a high level of at most 3.6 V; the ESP32 → 5 V direction usually “works” but is not guaranteed; and bidirectional signals (such as I2C) need something smarter than a divider. First, three rules for every method:</p>
<ul>
<li><strong>Common ground (GND).</strong> “HIGH” and “LOW” are voltages <em>relative to ground</em>. Two circuits without a shared ground make “3.3 V” or “5 V” meaningless. Every level-shifting problem starts by joining the grounds of both sides.</li>
<li><strong>Power each part from the right place.</strong> A 5 V module takes power from the 5 V pin (through USB); the ESP32 and its signal pins are at 3.3 V. Never put 5 V on the ESP32's 3V3 pin.</li>
<li><strong>Read the <em>module's</em> datasheet,</strong> don't guess: many modules say “3.3–5 V” yet their signal output equals the voltage you power them with. The HC-SR04 (IOT102 6.2) is powered at 5 V and, per the manufacturer's specification, usually drives its ECHO pin high at about 5 V — check against the datasheet of the version you bought.</li>
</ul>
<p>The picture above illustrates an ESP32 board, an Arduino-style board and a small level-shifter module between them, joined with many-coloured jumper wires. Even without the picture, the key idea stands: the signal passes through an intermediate stage rather than going straight from one pin to the other.</p>
<table>
<thead><tr><th>Situation</th><th>Direction</th><th>Method to use</th><th>Note</th></tr></thead>
<tbody>
<tr><td>HC-SR04 ECHO into the ESP32</td><td>5 V → 3.3 V, one way</td><td>A 2-resistor divider, or a level-shifter chip</td><td>Compute both 4.1 V and 5.5 V (table below)</td></tr>
<tr><td>UART: UNO TX into ESP32 RX</td><td>5 V → 3.3 V, one way</td><td>Divider or a level-shifter chip</td><td>ESP32 TX → UNO RX can usually be wired directly, but the margin is negative (−0.36 V): better to shift up</td></tr>
<tr><td>I2C between the ESP32 and a 5 V sensor</td><td>bidirectional, open-drain</td><td>A bidirectional MOSFET level-shifter module with a pull resistor on each side</td><td>A divider <em>cannot be used</em> (see below)</td></tr>
<tr><td>Wide data (SPI, parallel LCD)</td><td>several channels, one way</td><td>A multi-channel buffer/level-shifter IC</td><td>Pick the part number for the right direction and supply range</td></tr>
<tr><td>Driving a relay or motor</td><td>ESP32 → power load</td><td>Transistor/MOSFET (3.3, 3.4) or an opto-isolated relay module</td><td>Never wire the pin straight to a coil</td></tr>
</tbody>
</table>
<p><strong>Method 1 — a voltage divider (5 V → 3.3 V, one way).</strong> Two resistors R1 (top) and R2 (bottom) in series from the 5 V signal to ground; the ESP32 pin is taken from the middle point. Output voltage = Vin × R2 / (R1 + R2) (lesson 1.3). But you must compute <em>both ends</em>: the UNO's minimum high level (4.1 V) must still be ≥ the ESP32's VIH (2.475 V), and the maximum high level (5.5 V, the highest supply the ATmega datasheet allows) must be ≤ 3.6 V. The program <code>02-chia-ap.c</code> tests five resistor pairs, assuming a ~22 pF load:</p>
<pre><code class="language-c">double k    = r2 / (r1 + r2);            // divider ratio
double vout = vin * k;                   // voltage at the receiving pin
double rth  = r1 * r2 / (r1 + r2);       // resistance seen from the receiving pin
double t    = log(9.0) * rth * c;        // rise time 10% -&gt; 90%</code></pre>
<div class="out">== Chia ap R1 (tren) / R2 (duoi): 5 V -&gt; chan ESP32 (gia dinh: C tai = 22 pF) ==
Nguong ESP32: VIHmin = 2.475 V, VIHmax = 3.60 V, VILmax = 0.825 V

     R1      R2 |  V@4.1  V@5.0  V@5.5 | dong(mA)  Rth(ohm) tang10-90% | ket luan
   1000    2000 |  2.733  3.333  3.667 |    1.667       667     32.2 ns | VUOT nhe: V@5.5 &gt; VIHmax
   2200    3300 |  2.460  3.000  3.300 |    0.909      1320     63.8 ns | THIEU: V@4.1 &lt; VIHmin
   2000    3300 |  2.553  3.113  3.425 |    0.943      1245     60.2 ns | DUNG ca 3 diem
  10000   20000 |  2.733  3.333  3.667 |    0.167      6667    322.3 ns | VUOT nhe: V@5.5 &gt; VIHmax
 100000  200000 |  2.733  3.333  3.667 |    0.017     66667   3222.6 ns | VUOT nhe: V@5.5 &gt; VIHmax

Tan so toi da ~ 1 / (2 x thoi gian tang) voi R1=1000, R2=2000 : 15.5 MHz
Tan so toi da ~ 1 / (2 x thoi gian tang) voi R1=100000, R2=200000 : 0.16 MHz</div>
<p>Reading the result: the “classic” pair 1 kΩ / 2 kΩ gives 3.333 V from 5 V — very nice — but at 5.5 V it reaches 3.667 V, slightly above 3.6 V; with a UNO powered at 5 V from USB that is fine, but to be right at the worst-case limit you choose another pair. 2.2 kΩ / 3.3 kΩ gives 3.000 V at 5 V but only 2.460 V at 4.1 V — short of the 2.475 V VIH by exactly 15 mV, the kind of fault that “works sometimes”. The pair 2 kΩ / 3.3 kΩ meets all three points (2.553 / 3.113 / 3.425 V). The pair 100 kΩ / 200 kΩ has the right ratio but a 3.2 µs rise time (under the 22 pF assumption), a maximum frequency of only about 0.16 MHz by the rule of thumb 1/(2 × rise time): fine for a button, not for a fast UART. Note: the times above are an <em>example with the assumption C = 22 pF</em>, not measurements.</p>
<p>A divider works only <em>one way</em>, and only when the signal source is a “strong” output (push-pull: it pulls up and pulls down itself). I2C lines use <strong>open-drain</strong> outputs: a device only knows how to pull to ground, and going “HIGH” is done by a <em>pull-up resistor</em>. Both directions share one wire, so a single divider cannot shift both ways. (The I2C bus details come in lesson 10.2.)</p>
<p><strong>Method 2 — a pin that tolerates a higher level: the 74HCT and 74LVC chip families.</strong> The <em>74HCT</em> family runs on 5 V but has TTL-style input thresholds (low, about 2 V in many datasheets), so a 3.3 V signal is understood as HIGH: usable for the 3.3 V → 5 V direction. The <em>74LVC</em> family runs on 3.3 V and often has inputs that tolerate 5 V (stated in each part's datasheet), used for 5 V → 3.3 V. Both families include multi-channel ICs. Always check the datasheet of the specific part number: a “family” only tells you a tendency.</p>
<p><strong>Method 3 — bidirectional shifting with one MOSFET.</strong> Many four-channel level-shifter modules used for I2C are built from one N-channel MOSFET per line (the BSS138 type), with a pull-up resistor on <em>both sides</em> (one to 3.3 V, one to 5 V). The principle in brief: the gate is tied to 3.3 V, the source is on the 3.3 V side, the drain on the 5 V side. Both sides released HIGH: Vgs ≈ 0 so the MOSFET is off, and each pull-up takes its own side to its own level (3.3 V and 5 V). The 3.3 V side pulls LOW: the source goes to 0 V, Vgs ≈ 3.3 V so the MOSFET conducts and pulls the 5 V side LOW too. The 5 V side pulls LOW: the MOSFET's body diode conducts and drags the source low, Vgs rises, the MOSFET turns on fully and the 3.3 V side goes LOW as well. So LOW travels in both directions and each side's pull-up takes care of HIGH. All you need to remember: this module needs a pull resistor on each side, works for open-drain-type lines, and a faster channel needs a smaller resistor.</p>
<p><strong>Method 4 — boards with compatible pins.</strong> Many development boards mark which pins are “5 V tolerant” and which are “3.3 V only”. The ESP32 is not 5 V tolerant according to the datasheet above; some other chips (such as a few STM32 families — see the datasheet's “FT” pins) have some pins that tolerate 5 V. Do not infer from the chip family: every pin of every chip needs a datasheet check.</p>
<div class="callout ok"><p><strong>Process tip.</strong> When drawing a schematic, give each supply net a name and write its voltage beside it: “+5V”, “+3V3”. Every signal wire that crosses the boundary between two supply nets is a “level-shifting point” — mark them all before building. Lesson 4.1 taught how to read supply-net labels on a schematic.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using a voltage divider on a bidirectional or open-drain line.</strong> A divider on SDA (the I2C data line) both weakens the signal coming back from the other side and adds an unintended pull-down resistor: the bus misbehaves or never reaches HIGH. <strong>How to avoid it:</strong> I2C and every bidirectional line use a bidirectional level-shifter module; a divider is only for one-way signals with a strong driver (such as ECHO or TX).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — wiring a button or a level-shifter to an ESP32 pin that decides booting.</strong> GPIO0, 2, 12 and 15 are strapping pins: whatever level they hold at reset picks the boot mode, so a shifter output or a pull resistor holding GPIO12 HIGH at power-up can stop the chip booting; GPIO6–11 go to the flash. <strong>How to avoid it:</strong> put signals on ordinary pins such as GPIO18/19 (see section 3 and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>).</p></div>

<h3>6. Firmware: pulling levels on the ESP32 and the UNO</h3>
<p>The two listings below go into Wokwi (section 🔌). They do just what the C models above calculated: a button pulling to ground, the pin reading 1 when released and 0 when pressed. The first is for the ESP32: one button using the internal pull-up, one button using an external 10 kΩ resistor, printing on a change. The function <code>Serial.printf</code> prints a formatted string, like <code>printf</code> in C:</p>
<pre><code class="language-cpp">const int PIN_TRONG = 18;   // button to GND, INTERNAL pull-up
const int PIN_NGOAI = 19;   // button to GND + EXTERNAL 10 kohm resistor up to 3V3

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRONG, INPUT_PULLUP);   // turn on the pull-up inside the chip
  pinMode(PIN_NGOAI, INPUT);          // nothing enabled: rely on the external resistor
}

void loop() {
  static int last_a = -1, last_b = -1;
  int a = digitalRead(PIN_TRONG);
  int b = digitalRead(PIN_NGOAI);
  if (a != last_a || b != last_b) {   // print only on change
    Serial.printf("GPIO18 (pull-up trong) = %d   GPIO19 (pull-up ngoai 10k) = %d&#92;n", a, b);
    last_a = a;
    last_b = b;
  }
  delay(20);
}</code></pre>
<p>(This listing runs on Wokwi/a real board — see 🔌; its logic matches demos 04 and 05 above.) The second is for the Arduino UNO, reading the button on pin 8 through registers as in program 05:</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(9600);
  DDRB  &amp;= ~(1 &lt;&lt; PB0);   // DDxn = 0: PB0 (pin 8) is an input
  PORTB |=  (1 &lt;&lt; PB0);   // PORTxn = 1: internal pull-up ON
}

void loop() {
  static int last = -1;
  int nhan = (PINB &amp; (1 &lt;&lt; PB0)) == 0;   // pressed = pulled to GND = reads 0
  if (nhan != last) {
    Serial.println(nhan ? "NHAN (chan = LOW)" : "NHA (chan = HIGH)");
    last = nhan;
  }
}</code></pre>
<p>(This listing runs on Wokwi/a real board — see 🔌; its logic matches demo 05.) <code>PINB &amp; (1 &lt;&lt; PB0)</code> keeps only bit 0 of PINB and clears the rest: a result of 0 means the pin is at a low level.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Wokwi runs a new project with no login; Falstad needs no account. (Falstad menu names may differ by version.)</p>
<p><strong>(a) Wokwi — two buttons, two kinds of pull on the ESP32.</strong> Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, click “+” to add two pushbuttons and one 10 kΩ resistor, then wire:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>Button 1</td><td>a left-hand pin, top row (1.l)</td><td>⇒ ESP32 pin 18 (label D18)</td></tr>
<tr><td>Button 1</td><td>left-hand pin, bottom row (2.l)</td><td>⇒ GND</td></tr>
<tr><td>Button 2</td><td>left-hand pin, top row (1.l)</td><td>⇒ ESP32 pin 19 (label D19)</td></tr>
<tr><td>Button 2</td><td>left-hand pin, bottom row (2.l)</td><td>⇒ GND</td></tr>
<tr><td>10 kΩ resistor</td><td>one end</td><td>⇒ ESP32 pin 19</td></tr>
<tr><td>10 kΩ resistor</td><td>other end</td><td>⇒ the ESP32's 3V3 pin</td></tr>
</tbody>
</table>
<p>Paste sketch <code>06-esp32-nut.ino</code> from section 6, press Start, open the Serial Monitor (the window showing text the board sends). <strong>You will see:</strong> at once a line <code>GPIO18 (pull-up trong) = 1   GPIO19 (pull-up ngoai 10k) = 1</code> (both pins pulled HIGH when released). Hold button 1: the first number becomes 0; hold button 2: the second number becomes 0. Try deleting the 10 kΩ resistor while keeping <code>pinMode(PIN_NGOAI, INPUT)</code>: that pin loses its pull path — on a real board it would read erratically when the button is released, while the simulation may show a fixed value because there is no electromagnetic noise (see the trap in section 2). On Wokwi UNO (<a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">create a UNO project</a>) try sketch <code>07-uno-thanh-ghi.ino</code> with a button between pin 8 and GND: <strong>you will see</strong> “NHA” at first and “NHAN” while the button is held.</p>
<p><strong>(b) Falstad — see the divider and the trap with your own eyes.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>. Draw a 5 V voltage source feeding R1 = 1 kΩ, then R2 = 2 kΩ to ground. Hover over the middle point between the resistors: <strong>you will see</strong> about 3.33 V (matching program 02). Change R1 to 2 kΩ and R2 to 3.3 kΩ: the middle point is 3.11 V. Then try “the trap”: 5 V source → 20 kΩ → the middle point → 10 kΩ → ground: <strong>you will see</strong> about 1.67 V (matching program 05, the “Rpu=20k” line).</p>
<p><strong>(c) Falstad — a pull-up with a switch.</strong> 3.3 V source → 10 kΩ resistor → point A → switch → ground. Click the switch to close and open it. <strong>You will see:</strong> with the switch open, A = 3.3 V (HIGH); closed, A = 0 V (LOW) and about 0.33 mA flows (matching the table of section 3, the row for R = 10 kΩ).</p>
<div class="callout warn"><p><strong>The limits of simulation, again.</strong> Wokwi/Falstad have no real electromagnetic noise and will not “burn” a pin when you wire 5 V into a simulated ESP32. The threshold and maximum-voltage calculation of section 1 is what protects you when you have a kit — not the simulator.</p></div>

<h3>Step-by-step run (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>). From the project root:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-4-4-muc-logic/01-nguong chay/emb-4-4-muc-logic/01-nguong.c -lm
./chay/emb-4-4-muc-logic/01-nguong
cc -std=c11 -Wall -O2 -o chay/emb-4-4-muc-logic/02-chia-ap chay/emb-4-4-muc-logic/02-chia-ap.c -lm
./chay/emb-4-4-muc-logic/02-chia-ap</code></pre>
<p>Do the same for <code>03-troi-noi</code>, <code>04-chon-tro</code>, <code>05-chan-avr</code> (change the file name). The results must match the output blocks above (03 uses a fixed pseudo-random sequence, so a re-run gives the same numbers). Try “what if…”: in <code>01-nguong.c</code> change the voltage of the ESP32 chip; in <code>02-chia-ap.c</code> change a resistor pair; in <code>03-troi-noi.c</code> change <code>inoise</code>; in <code>04-chon-tro.c</code> change <code>rext</code>.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>A hardware/firmware/IoT company:</strong> a <em>schematic review</em> (a meeting that checks the circuit diagram before the board is ordered) has a standing list of questions: does every input pin have a defined level (pull-up/pull-down)? does every wire crossing between two supply nets have level shifting? do driver and receiver levels match in the <em>worst case</em> (lowest/highest supply voltage, highest temperature), not just typically? People often keep a “voltage-domain table” listing every supply net and every chip on it.</li>
<li><strong>Testing:</strong> use an oscilloscope/logic analyzer (lesson 10.4) to measure the rising/falling edges of a line with a pull resistor; measure the real high and low voltages and compare with the datasheet table; test at extreme temperature and supply voltage when a product is about to ship.</li>
<li><strong>Choosing parts:</strong> a level-shifter chip or MOSFET is chosen by direction, speed, channel count and supply range; read “absolute maximum ratings” (limits where exceeding means damage) as distinct from “recommended operating conditions”.</li>
<li><strong>At your level:</strong> make a “logic-level table” for your group project: columns for chip, supply, VIL/VIH/VOL/VOH, absolute limits — then mark every connection that needs handling.</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>“Why not wire a 5 V UNO pin straight to an ESP32 pin?”</strong> — Because the ESP32 pin tolerates at most VDD + 0.3 = 3.6 V; 5 V is beyond the limit, current flows through the protection diode into the 3.3 V supply and may damage the pin or the chip. The reverse direction (3.3 V → UNO) may work but the high-side noise margin is negative (VOH min 2.64 V against VIH min 3.0 V), so it is not guaranteed. The fix: a divider for one-way signals, a level-shifter chip/module for bidirectional ones.</li>
<li><strong>“What is the difference between pull-up and pull-down, and what value do you pick?”</strong> — A pull-up pulls to VCC (released = HIGH, pressed = LOW), a pull-down pulls to ground. Value: small wastes current when pressed, large is weak against leakage/noise and slow because of RC; a button is usually a few kΩ to a few tens of kΩ, I2C is chosen from the bus capacitance and speed. A good answer adds: one pulling path per pin.</li>
<li><strong>“How do you connect a 5 V I2C sensor to an ESP32?”</strong> — Use a bidirectional (MOSFET) level-shifter module with a pull-up on each side; not a divider, because I2C is bidirectional and open-drain. Or choose a sensor that runs on 3.3 V.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Previous: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5 — CMOS logic gates</a> (the forbidden zone and noise margin from inside the gate); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3 — Simulating circuits</a> (why a simulator does not warn you about a wrong level).</li>
<li>Next: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5 — From breadboard to PCB</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 — GPIO electrically</a> (maximum current per pin, open-drain); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 — I2C</a> (pull resistors on the bus); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4 — Logic analyzer</a> (seeing signals for real).</li>
<li>Registers and bit operations: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2</a>.</li>
<li>Reading a datasheet from scratch: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5</a>; dividers: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>; resistors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1</a>.</li>
<li>Another course: <a href="/courses/debug-co-phuong-phap">Debugging with a method</a> — when a pin reads erratically, measure first and guess later.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-nguong.c</code>. Write down the two noise margins of the “ESP32 → UNO” pair (NMH and NML) and say in words why a negative NMH is a problem even if “in practice it still works”.</li>
<li>Open <code>02-chia-ap.c</code>. In the two arrays <code>r1[]</code> and <code>r2[]</code>, change the first pair to 1800 and 3300 (edit both arrays) and run again. Does this pair meet all three points (4.1 V / 5.0 V / 5.5 V)?</li>
<li>Open <code>03-troi-noi.c</code>, set <code>inoise</code> to <code>0.0</code> and run again. What does the floating pin read, and what does it tell you about trusting a simulator when a pin is left open?</li>
<li>Open <code>04-chon-tro.c</code>, change <code>rext</code> to <code>100e3</code> and run again. Which chip reads HIGH and which falls in the forbidden zone?</li>
<li>On Wokwi, wire the circuit from the table in 🔌 (a) and watch the Serial Monitor while pressing each button.</li>
</ol>
<p><strong>Done when:</strong> (a) step 1: the NMH line of the ESP32 → UNO pair prints <code>-0.360 V</code> and is NOT guaranteed; (b) step 2: the line for the 1800 / 3300 pair prints <code>2.653  3.235  3.559</code> and the verdict “DUNG ca 3 diem”; (c) step 3: the “tha noi” line has the LOW, HIGH and VUNG columns equal to <code>0</code>, <code>0</code> and <code>10000</code> with a fixed voltage of 1.65 V (all 10,000 readings fall in the forbidden zone; the floating pin is only “quiet” because the model no longer has noise); (d) step 4: the ATmega328P at 20 kΩ reads HIGH (4.167 V) and the ESP32 at 45 kΩ falls in the forbidden zone (2.276 V); (e) step 5: the Serial Monitor prints <code>GPIO18 … = 1   GPIO19 … = 1</code> at first, and the matching number drops to 0 while each button is held.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VIL / VIH</span><span class="v">The highest voltage a pin certainly reads as 0 / the lowest it certainly reads as 1.</span></div>
<div class="kv"><span class="k">VOL / VOH</span><span class="v">The highest voltage a driving pin outputs when it says 0 / the lowest when it says 1, as promised by the datasheet.</span></div>
<div class="kv"><span class="k">Noise margin</span><span class="v">The safety cushion: NMH = VOH − VIH, NML = VIL − VOL; only positive is guaranteed.</span></div>
<div class="kv"><span class="k">Floating pin</span><span class="v">An input pin tied to no level; its voltage drifts with noise and it reads randomly.</span></div>
<div class="kv"><span class="k">Pull-up / pull-down</span><span class="v">A resistor from the pin to the positive supply / to ground that gives a default level when nobody drives the pin.</span></div>
<div class="kv"><span class="k">Level shifter</span><span class="v">A circuit or chip that translates a signal between two different logic voltage levels.</span></div>
<div class="kv"><span class="k">Open-drain</span><span class="v">An output that only pulls to ground; the high level comes from an external pull-up resistor (as in I2C).</span></div>
<div class="kv"><span class="k">Tri-state / Hi-Z</span><span class="v">An input pin that neither pushes nor pulls anything onto the line; it floats if nothing outside is connected.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>“0” and “1” are two voltage bands separated by a forbidden zone; the four numbers VIL, VIH, VOL, VOH in the datasheet are the manufacturer's promise.</li>
<li>When connecting two chips, compute NMH = VOH − VIH and NML = VIL − VOL, then check the highest driven level against the receiving pin's maximum input voltage. A negative number or a beyond-limit warning means you must add a level-shifting circuit.</li>
<li>The ESP32 has VIH min 0.75·VDD and allows a high-level input of at most VDD + 0.3 V (3.6 V at 3.3 V): 5 V directly is beyond the limit.</li>
<li>A floating pin drifts with noise and reads randomly; every input pin needs a pull-up or pull-down path, and only one path per pin.</li>
<li>Pull resistors: small wastes current, large is weak and slow; a chip's internal pull-up (20–50 kΩ on the ATmega328P, ~45 kΩ on the ESP32) is enough for a button.</li>
<li>Shift 5 V → 3.3 V one way with a divider (compute both 4.1 V and 5.5 V); bidirectional/open-drain lines (I2C) use a MOSFET level-shifter module; always join the grounds.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">Section 13 (I/O ports, table 13-1) and section 28.2 (DC Characteristics: VIL, VIH, VOL, VOH, RPU).</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESP32 Series Datasheet</span><span class="lc-sub">Table 5-3 “DC Characteristics”: thresholds, currents and internal pull resistors of the ESP32.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/logic-levels" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Logic Levels</span><span class="lc-sub">An easy read on logic levels, why 3.3 V and 5 V cannot always be wired directly, and ways to shift levels.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Pull-up Resistors</span><span class="lc-sub">What a pull-up resistor is, how to choose its value, and why I2C needs them.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — GPIO</span><span class="lc-sub">Official documentation on GPIO configuration, pull resistors and the special pins of the ESP32.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build the divider and the pull-up with a switch to see the voltage at the middle point.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Mức logic, điện trở kéo và chuyển mức</span>
<h2>“0” và “1” thật ra là hai dải điện áp: chip nhận chỉ hiểu đúng khi tín hiệu nằm trong dải của nó — nên chân bỏ trống phải được kéo về một mức xác định, và chip 5 V nói chuyện với chip 3,3 V phải dịch mức đúng chiều</h2>
<p class="lead">Bài 3.5 cho bạn thấy bên trong một cổng CMOS: “0” và “1” là hai dải điện áp ngăn cách bởi vùng cấm. Bài này đem điều đó ra bàn mạch thật. Bạn sẽ đọc bốn con số ngưỡng trong datasheet (bảng thông số chip), <em>tính</em> xem hai chip nối thẳng với nhau có an toàn không, thấy một chân bỏ trống đọc loạn thế nào (mô hình chạy thật), biết chọn điện trở kéo lên/kéo xuống và vì sao hai cái chồng nhau là bẫy, rồi nối ESP32 (3,3 V) với module 5 V mà không đốt chân nào. Tất cả làm được trên mô phỏng.</p>

<h3>0. Vì sao cần: UNO 5 V đã quen, ESP32 3,3 V thì khác</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy nghĩ tới một <em>bậc thềm cửa</em>. Người nói “có” là bước qua thềm, người nói “không” là đứng yên phía trong. Nhưng thềm nhà bạn cao 20 cm còn thềm nhà hàng xóm cao 50 cm. Bạn bước một bước vừa đủ qua thềm nhà mình, sang nhà hàng xóm vẫn kẹt chân. Ngược lại, người nhà hàng xóm quen bước cao, sang nhà bạn thì bước cao quá, vấp ngã. Mức logic cũng vậy: mỗi họ chip có “độ cao thềm” riêng, và nếu hai bên không khớp thì tín hiệu bị hiểu sai (kẹt chân) hoặc tệ hơn là hỏng chip (vấp ngã).</p>
<p>Bạn gặp chuyện này ở những chỗ rất quen:</p>
<ul>
<li><strong>Lab IOT102 ở trường.</strong> Phần lớn linh kiện trong bộ KIT chạy 5 V (Arduino UNO, cảm biến siêu âm HC-SR04, LCD 1602…) nên “0” và “1” của chúng khớp nhau và bạn chưa bao giờ phải nghĩ tới ngưỡng. ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 4.1</a> (<code>pinMode</code>, <code>digitalRead</code>, <code>INPUT_PULLUP</code>) và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-sieu-am">6.2</a> (HC-SR04): ở đó bạn gọi hàm; bài này mở nắp chân ra xem điện áp bên trong.</li>
<li><strong>Đồ án nhóm.</strong> Nhóm bạn muốn thay UNO bằng ESP32 vì cần Wi-Fi, nhưng vẫn giữ cảm biến 5 V đang có. ESP32 chạy 3,3 V. Nối dây y nguyên sơ đồ cũ là tình huống bài này giải quyết.</li>
<li><strong>Mượn KIT thư viện, mua module rẻ.</strong> Module relay, module cảm biến, dải LED… mỗi cái ghi một mức nguồn khác nhau (3,3 V, 5 V hoặc “3,3–5 V”), và bạn phải đọc ra điều đó trước khi cắm.</li>
<li><strong>Nhà thông minh.</strong> Vi điều khiển 3,3 V điều khiển công tắc, đọc cảm biến cửa dùng điện áp khác: chân đọc nút bấm bỏ trống mà không có điện trở kéo thì đèn tự bật/tắt “ma”.</li>
</ul>
<p>Bốn ý của bài, theo thứ tự: (1) ngưỡng HIGH/LOW và phép tính lề nhiễu, (2) chân thả nổi, (3) điện trở kéo lên/kéo xuống, (4) nối ESP32 với module 5 V. Cuối bài là mô phỏng Wokwi/Falstad, quy trình ở công ty và câu hỏi phỏng vấn.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Phần mô phỏng của bài không nguy hiểm. Nếu có kit thật: (1) nối <em>5 V vào chân tín hiệu ESP32</em> có thể làm hỏng chân đó ngay hoặc làm chip yếu dần — cắm xong mới đo là đã muộn; (2) đừng bao giờ đưa 5 V vào chân nguồn 3V3; (3) chạm tay vào chân chip khi người đang tĩnh điện cũng có thể làm hỏng (xả điện vào vật kim loại nối đất trước); (4) tải công suất như relay, động cơ không nối thẳng vào chân vi điều khiển (xem 3.4); (5) điện lưới 220 V không tự đụng khi chưa có người hướng dẫn — bài này không cần tới nó.</p></div>

<h3>1. Ngưỡng HIGH/LOW: bốn con số quyết định hai chip hiểu nhau hay không</h3>
<p>Mọi datasheet ghi mức logic bằng bốn con số. Chúng là <em>cam kết của nhà sản xuất</em>, không phải số đo thực tế của riêng con chip bạn cầm:</p>
<div class="kv-grid">
<div class="kv"><span class="k">VIL (điện áp vào mức thấp, “Input Low”)</span><span class="v">Điện áp cao nhất mà chân nhận <em>chắc chắn</em> đọc là LOW. Dưới mức này: LOW.</span></div>
<div class="kv"><span class="k">VIH (điện áp vào mức cao, “Input High”)</span><span class="v">Điện áp thấp nhất mà chân nhận <em>chắc chắn</em> đọc là HIGH. Trên mức này: HIGH.</span></div>
<div class="kv"><span class="k">VOL (điện áp ra mức thấp, “Output Low”)</span><span class="v">Điện áp cao nhất chân phát đưa ra khi nó “nói” LOW (không về đúng 0 V vì có tải).</span></div>
<div class="kv"><span class="k">VOH (điện áp ra mức cao, “Output High”)</span><span class="v">Điện áp thấp nhất chân phát đưa ra khi nó “nói” HIGH (không lên đủ VCC vì có tải).</span></div>
<div class="kv"><span class="k">Lề nhiễu (noise margin)</span><span class="v">“Đệm an toàn” giữa mức chân phát cam kết và mức chân nhận chấp nhận: NMH = VOH − VIH (phía cao), NML = VIL − VOL (phía thấp). Dương thì được bảo đảm; âm thì không.</span></div>
</div>
<p>Giữa VIL và VIH là <strong>vùng cấm</strong> (bài 3.5 đã giải thích vì sao: cả hai transistor P/N cùng dẫn một phần). Chân nhận nằm trong vùng này thì datasheet <em>không hứa</em> đọc ra gì: có thể 0, có thể 1, có thể đổi qua lại. Ngưỡng của vi điều khiển hiện đại tính theo tỉ lệ so với điện áp nguồn (VCC hoặc VDD — chân cấp nguồn dương của chip), nên khi nguồn đổi từ 5 V xuống 3,3 V thì ngưỡng cũng dịch xuống theo:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">UNO @ 5 V: 5,0 V (VCC)</span><span class="lz-v">đầu ra HIGH điển hình; VOH tối thiểu được cam kết là 4,1 V</span></div>
<div class="lz-layer"><span class="lz-k">UNO: từ 3,0 V trở lên (0,6 × VCC)</span><span class="lz-v">vùng đọc chắc chắn là HIGH (VIH)</span></div>
<div class="lz-layer"><span class="lz-k">UNO: 1,5 V → 3,0 V</span><span class="lz-v">VÙNG CẤM — không bảo đảm</span></div>
<div class="lz-layer"><span class="lz-k">UNO: dưới 1,5 V (0,3 × VCC)</span><span class="lz-v">vùng đọc chắc chắn là LOW (VIL)</span></div>
<div class="lz-layer"><span class="lz-k">ESP32 @ 3,3 V: từ 2,475 V (0,75 × VDD)</span><span class="lz-v">đọc chắc chắn là HIGH; đầu ra HIGH được cam kết ≥ 2,64 V (0,8 × VDD)</span></div>
<div class="lz-layer"><span class="lz-k">ESP32: 0,825 V → 2,475 V</span><span class="lz-v">VÙNG CẤM — rộng hơn ở UNO nếu tính theo tỉ lệ nguồn</span></div>
<div class="lz-layer"><span class="lz-k">ESP32: dưới 0,825 V (0,25 × VDD)</span><span class="lz-v">đọc chắc chắn là LOW; đầu ra LOW được cam kết ≤ 0,33 V (0,1 × VDD)</span></div>
</div>
<p>Các hệ số này lấy từ hai datasheet cụ thể: <strong>ATmega328P</strong> (chip của UNO), bản Atmel-7810 rev. D, mục 28.2 “DC Characteristics”: VIL tối đa 0,3·VCC, VIH tối thiểu 0,6·VCC (khi VCC từ 2,7 đến 5,5 V), VOL tối đa 0,8 V và VOH tối thiểu 4,1 V ở dòng 20 mA với VCC = 5 V; và <strong>ESP32 Series Datasheet v5.3</strong>, bảng 5-3 “DC Characteristics (3.3 V, 25 °C)”: VIH tối thiểu 0,75·VDD, VIL tối đa 0,25·VDD, VOH tối thiểu 0,8·VDD, VOL tối đa 0,1·VDD, và điện áp vào mức cao tối đa VDD + 0,3 V. Datasheet của bạn có thể khác phiên bản — bài 2.5 dạy cách đọc, và luôn mở đúng bảng cho đúng chip bạn có.</p>
<p>Chương trình <code>01-nguong.c</code> đặt các con số đó vào một cấu trúc rồi tính lề nhiễu cho từng cặp “chân phát → chân nhận”. Phần lõi:</p>
<pre><code class="language-c">typedef struct {
  double vil_max, vih_min;   // ngưỡng đầu vào (V)
  double vol_max, voh_min;   // mức đầu ra được bảo đảm (V)
} Chip;

// Lề nhiễu khi chip tx nối thẳng sang chip rx
double nmh = tx-&gt;voh_min - rx-&gt;vih_min;   // mức cao: dương mới được bảo đảm
double nml = rx-&gt;vil_max - tx-&gt;vol_max;   // mức thấp</code></pre>
<p>(<code>struct</code> là cách C gói vài số liên quan vào một biến, ở đây là bốn ngưỡng của một chip. Cú pháp <code>-&gt;</code> trong <code>tx-&gt;voh_min</code> nghĩa là “lấy thành viên <code>voh_min</code> của cấu trúc mà <code>tx</code> trỏ tới”; bạn không cần hơn thế ở bài này.) Bảng ngưỡng in ra:</p>
<div class="out">== Bang nguong logic (V) - lay tu datasheet ==
chip                     VCC  VILmax  VIHmin  VOLmax  VOHmin   VIHmax
UNO (ATmega328P @5V)    5.00   1.500   3.000   0.800   4.100     5.50
ESP32 (@3.3V)           3.30   0.825   2.475   0.330   2.640     3.60
ATmega328P @3.3V        3.30   0.990   1.980   0.500   2.300     3.80
(ATmega328P @3.3V: VIL/VIH tinh theo 0,3 / 0,6 VCC; VOL/VOH lay tai dieu kien VCC = 3 V cua datasheet: 0,5 V @5 mA, 2,3 V @-10 mA)</div>
<p>Bây giờ cho từng cặp nối thẳng dây-với-dây:</p>
<div class="out">== Noi thang tu chan phat (TX) sang chan nhan (RX) ==
UNO (ATmega328P @5V) -&gt; ESP32 (@3.3V)
  le nhieu CAO NMH = VOHmin(4.100) - VIHmin(2.475) = +1.625 V  (duoc bao dam)
  le nhieu THAP NML = VILmax(0.825) - VOLmax(0.800) = +0.025 V  (duoc bao dam)
  CANH BAO: muc cao 5.00 V &gt; dien ap vao toi da 3.60 V cua chan nhan =&gt; VUOT gioi han
ESP32 (@3.3V) -&gt; UNO (ATmega328P @5V)
  le nhieu CAO NMH = VOHmin(2.640) - VIHmin(3.000) = -0.360 V  (KHONG duoc bao dam)
  le nhieu THAP NML = VILmax(1.500) - VOLmax(0.330) = +1.170 V  (duoc bao dam)
  dien ap vao toi da: muc cao 3.30 V &lt;= 5.50 V =&gt; khong vuot
ESP32 (@3.3V) -&gt; ATmega328P @3.3V
  le nhieu CAO NMH = VOHmin(2.640) - VIHmin(1.980) = +0.660 V  (duoc bao dam)
  le nhieu THAP NML = VILmax(0.990) - VOLmax(0.330) = +0.660 V  (duoc bao dam)
  dien ap vao toi da: muc cao 3.30 V &lt;= 3.80 V =&gt; khong vuot
ATmega328P @3.3V -&gt; ESP32 (@3.3V)
  le nhieu CAO NMH = VOHmin(2.300) - VIHmin(2.475) = -0.175 V  (KHONG duoc bao dam)
  le nhieu THAP NML = VILmax(0.825) - VOLmax(0.500) = +0.325 V  (duoc bao dam)
  dien ap vao toi da: muc cao 3.30 V &lt;= 3.60 V =&gt; khong vuot</div>
<p><strong>Đọc kết quả cặp một:</strong> UNO → ESP32. Lề nhiễu mức cao +1,625 V là tốt (UNO nói HIGH ≥ 4,1 V, ESP32 chỉ cần ≥ 2,475 V để hiểu). Nhưng dòng cảnh báo mới là điều quan trọng: UNO phát khoảng 5 V trong khi chân ESP32 chỉ chịu tối đa VDD + 0,3 = 3,6 V. Tín hiệu <em>hiểu được nhưng vượt giới hạn điện áp</em> của chân. Lề nhiễu mức thấp +0,025 V cũng rất mỏng (VOL của UNO được cam kết tối đa 0,8 V ở dòng thử 20 mA; ở tải nhẹ thực tế thấp hơn nhiều, nhưng datasheet chỉ cam kết đến vậy).</p>
<p><strong>Cặp hai:</strong> ESP32 → UNO. Chiều này an toàn về điện (3,3 V ≤ 5,5 V) nhưng NMH = <strong>−0,360 V</strong>: ESP32 chỉ <em>cam kết</em> HIGH ≥ 2,64 V, mà UNO chỉ <em>chắc chắn</em> hiểu HIGH từ 3,0 V. Trong thực tế một con ESP32 ít tải thường phát gần 3,3 V nên hay chạy được — nhưng “hay chạy được” không phải “được bảo đảm”: gặp con chip hơi yếu, dây dài, nguồn tụt, nhiệt độ cao thì hỏng ngẫu nhiên, đúng loại lỗi khó tìm nhất. Đây là chỗ nhiều người “thử thấy chạy” rồi yên tâm.</p>
<p><strong>Cặp ba và bốn</strong> cho thấy hai chip cùng 3,3 V: ESP32 → ATmega328P chạy 3,3 V có lề dương cả hai phía; chiều ngược lại ATmega @3,3 V → ESP32 lại <em>âm</em> ở mức cao (−0,175 V), vì datasheet ATmega chỉ cam kết VOH tối thiểu 2,3 V (ở dòng 10 mA, điều kiện VCC = 3 V), thấp hơn VIH tối thiểu 2,475 V của ESP32. Ở tải nhẹ, mức thật cao hơn, nhưng đó không phải điều được bảo đảm. Bài học: không có quy tắc “cùng điện áp là xong”; phải tính cho từng cặp từ bảng datasheet.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tra bốn số</span><span class="lz-d">VOL, VOH của chân phát; VIL, VIH của chân nhận — đúng mục DC Characteristics, đúng điện áp nguồn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính hai lề nhiễu</span><span class="lz-d">NMH = VOH − VIH, NML = VIL − VOL. Số nào âm là chưa được bảo đảm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm giới hạn tuyệt đối</span><span class="lz-d">Mức phát cao nhất có vượt điện áp vào tối đa của chân nhận (VDD + 0,3 V ở ESP32) không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn cách nối</span><span class="lz-d">Nối thẳng, chia áp, chip dịch mức… (mục 5). Tính lại sau khi chọn.</span></div>
</div>
<p><strong>Nếu… thì sao: nối thẳng 5 V vào chân ESP32?</strong> Chip nào cũng có mạch bảo vệ tĩnh điện ở mỗi chân; với ATmega328P, datasheet (mục 13.1) nói mọi chân I/O có <em>diode bảo vệ nối tới cả VCC lẫn GND</em>. Khi điện áp ở chân vượt nguồn của chip, diode phía VCC dẫn: một dòng điện chạy từ chân vào đường nguồn 3,3 V của chip, thứ nó không được thiết kế để chịu. Chân có thể hỏng ngay, hoặc “chịu được lúc đầu” rồi yếu dần, hoặc đường nguồn 3,3 V bị nâng lên. Lỗi kiểu này không kêu, không bốc khói: chip chạy, nhưng một tháng sau một chân chết. Con số cần nhớ: ESP32 cho phép điện áp vào mức cao tối đa VDD + 0,3 V = 3,6 V (bảng 5-3), còn UNO phát ~5 V.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Tôi thử rồi, nối thẳng vẫn chạy.”</strong> Chạy được lúc thử không chứng minh an toàn: diode bảo vệ có thể chịu được dòng nhỏ trong thời gian ngắn, nhưng datasheet không cam kết điều đó. Và chiều ngược lại (3,3 V → chân 5 V) “chạy được” chỉ nhờ lề nhiễu thực tế, không phải lề được bảo đảm (−0,36 V ở trên). <strong>Cách tránh:</strong> luôn làm phép tính của hình trên; chỉ cần một lề âm hoặc một dòng “vượt giới hạn” là phải thêm mạch dịch mức.</p></div>

<h3>2. Chân thả nổi: không ai giữ chân, nó tự bắt nhiễu</h3>
<p><strong>Liên tưởng.</strong> Một chân vào mà không nối với gì giống một <em>cái ăng-ten</em> cắm lên nóc nhà: nó bắt mọi thứ trong không khí (đèn huỳnh quang, dây điện cạnh bên, tay người đưa lại gần). Về điện, chân vào của chip là một <em>tụ rất nhỏ</em> (datasheet ESP32 ghi điện dung chân CIN = 2 pF) đặt trước một mạch có điện trở vào cực lớn (dòng rò vào tối đa chỉ 50 nA ở ESP32, 1 µA ở ATmega328P). Điện tích nhỏ xíu nào lọt vào cũng làm điện áp trên tụ trôi đi, và không có đường nào để xả đi — nên điện áp lang thang khắp từ 0 V đến VCC, kể cả vùng cấm.</p>
<p>Chương trình <code>03-troi-noi.c</code> mô phỏng đúng điều đó <em>như một mô hình ví dụ</em> (không phải phép đo): nút có điện dung C = 22 pF (2 pF của chip + giả định 20 pF dây và đế cắm), nhiễu hút vào là dòng ngẫu nhiên trong ±1 µA đổi mỗi 10 µs, hai diode bảo vệ kẹp điện áp trong [0 V, 3,3 V], ngưỡng kiểu ESP32. Chạy 10.000 lần đọc cho từng trường hợp với <em>cùng một dãy nhiễu</em>. Lõi cập nhật điện áp:</p>
<pre><code class="language-c">if (r_ohm &lt;= 0) v += in * dt / c;          // thả nổi: điện tích chỉ cộng dồn
else {                                     // có điện trở kéo: tiến về vs + in*R
  double a = exp(-dt / (r_ohm * c));
  v = vs + in * r_ohm + (v - vs - in * r_ohm) * a;
}
if (v &lt; 0) v = 0;                          // diode bảo vệ kẹp trong [0, VCC]
if (v &gt; vcc) v = vcc;</code></pre>
<p>Kết quả (cột VUNG = số lần đọc rơi vào vùng cấm, <code>doi</code> = số lần đổi loại LOW/HIGH/VUNG giữa hai lần đọc liền nhau):</p>
<div class="out">== Chan vao 3,3 V, 10000 lan doc (moi 10 us) - MO HINH VI DU ==
gia dinh: C=22 pF, nhieu +-1 uA, nguong LOW&lt;=0.825 V, HIGH&gt;=2.475 V

truong hop                      LOW   HIGH   VUNG     doi    V nho..lon
tha noi (khong dien tro)       2628   2845   4527    1227    0.00.. 3.30
pull-up 1 Mohm (qua yeu)          0   9998      2       2    2.42.. 3.30
pull-up 100 kohm                  0  10000      0       0    3.20.. 3.30
pull-up 10 kohm                   0  10000      0       0    3.29.. 3.30
pull-down 10 kohm             10000      0      0       0    0.00.. 0.01</div>
<p>Đọc từng dòng: chân <strong>thả nổi</strong> cho 2628 lần LOW, 2845 lần HIGH và 4527 lần vùng cấm; điện áp đi khắp từ 0,00 đến 3,30 V và loại đọc đổi 1227 lần trong 10.000 lần đọc. Một chip thật không bảo đảm gì ở vùng cấm. Với điện trở kéo 10 kΩ hay 100 kΩ, điện áp bị “giữ chặt” gần nguồn: không đọc nào lọt vào vùng cấm. Với điện trở kéo 1 MΩ (quá yếu), nhiễu 1 µA × 1 MΩ = 1 V kéo điện áp tụt xuống 2,42 V, và có 2 lần đọc rơi vào vùng cấm: ngay lúc này chưa lỗi nhiều, nhưng lề đã gần hết.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nguyên nhân</span><span class="lz-t">Nhiễu lọt vào chân hở</span><span class="lz-d">Điện từ trường, tay chạm, dây dài. Điện tích cộng dồn vì không có đường xả.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả 1</span><span class="lz-t">Điện áp trôi vào vùng cấm</span><span class="lz-d">Chip đọc ngẫu nhiên 0 hoặc 1; <code>digitalRead</code> trả giá trị nhảy loạn.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả 2</span><span class="lz-t">Hao điện ở cổng CMOS</span><span class="lz-d">Ở vùng giữa cả P và N cùng dẫn (bài 3.5) ⇒ dòng chảy thẳng từ nguồn xuống đất.</span></div>
<div class="lz-step"><span class="lz-k">Cách chữa</span><span class="lz-t">Kéo về một mức xác định</span><span class="lz-d">Điện trở kéo lên (pull-up) hoặc kéo xuống (pull-down): mục 3.</span></div>
</div>
<p><strong>Tình huống thật:</strong> trong lab IOT102 bạn có thể từng viết <code>pinMode(2, INPUT)</code> cho một nút, quên điện trở, và thấy đèn tự nhấp nháy khi đưa tay lại gần. Đó chính là chân thả nổi. Ở nhà thông minh, đây là lý do công tắc “ma” làm đèn tự bật lúc nửa đêm. Với những chân chip bạn <em>không dùng</em> cũng vậy: trong thiết kế nghiêm túc người ta đặt chúng ở trạng thái xác định (kéo nguồn, kéo đất hoặc đặt làm ngõ ra).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “digitalRead ra 0 nghĩa là chân đang ở mức thấp.”</strong> Với một chân thả nổi, kết quả 0 có thể chỉ là nhiễu đang nằm ở dưới ngưỡng, và vài micro-giây sau là 1. Mô phỏng cũng dễ lừa bạn: các bộ mô phỏng không có nhiễu điện từ thật nên chân thả nổi thường đọc ra một giá trị cố định, “đẹp” — đó là giới hạn của mô phỏng (xem bài 4.3), không phải bằng chứng chân an toàn. <strong>Cách tránh:</strong> mọi chân ngõ vào đều phải có đường kéo về một mức, trong sơ đồ chứ không dựa vào “nó đọc ra 0”.</p></div>

<h3>3. Pull-up và pull-down: sợi dây thun kéo chân về một mức</h3>
<p><strong>Liên tưởng.</strong> Một cái cửa tự đóng có <em>lò xo</em> kéo cánh cửa về vị trí đóng. Khi không ai đẩy, cửa luôn đóng; ai đẩy mạnh hơn lò xo thì cửa mở. Điện trở kéo là lò xo đó: <strong>pull-up</strong> (điện trở kéo lên) nối chân với nguồn dương qua một điện trở, kéo chân về HIGH khi không ai khác giữ nó; <strong>pull-down</strong> (điện trở kéo xuống) nối chân với đất, kéo về LOW. Nút bấm là “người đẩy”: khi nhấn, nút nối chân thẳng tới đầu bên kia và thắng cái lò xo.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">VCC (3,3 V hoặc 5 V)</span><span class="lz-v">đầu trên của điện trở kéo lên</span></div>
<div class="lz-layer"><span class="lz-k">Điện trở kéo lên R</span><span class="lz-v">cho dòng đi rất nhỏ; khi không ai kéo xuống, mọi thứ ở đầu dưới lên tới VCC</span></div>
<div class="lz-layer"><span class="lz-k">NÚT / CHÂN VÀO của chip</span><span class="lz-v">điểm đo: nhả nút = VCC (HIGH); nhấn nút = 0 V (LOW) vì nút nối xuống đất</span></div>
<div class="lz-layer"><span class="lz-k">Nút bấm</span><span class="lz-v">một đầu nối chân, đầu kia xuống GND; khi nhấn dòng chạy qua R xuống đất</span></div>
<div class="lz-layer"><span class="lz-k">GND (0 V)</span><span class="lz-v">đất chung của mạch</span></div>
</div>
<table>
<thead><tr><th>Kiểu</th><th>Điện trở nối</th><th>Nút nối</th><th>Nhả nút</th><th>Nhấn nút</th></tr></thead>
<tbody>
<tr><td>Pull-up</td><td>chân ↔ VCC</td><td>chân ↔ GND</td><td>HIGH (1)</td><td>LOW (0) — logic <em>đảo</em></td></tr>
<tr><td>Pull-down</td><td>chân ↔ GND</td><td>chân ↔ VCC</td><td>LOW (0)</td><td>HIGH (1)</td></tr>
</tbody>
</table>
<p>Vì sao pull-up phổ biến hơn? Nút nối xuống đất tiện (đất đã có sẵn khắp bảng mạch) và nhiều chip có sẵn pull-up bên trong. Cái giá là logic đảo: “nhấn” = 0. Phần mềm chỉ cần nhớ điều đó (<code>nhan = !digitalRead(...)</code>).</p>
<p><strong>Chọn giá trị R thế nào?</strong> Có ba lực kéo ngược nhau: R nhỏ thì tốn dòng khi nhấn (VCC/R chảy xuống đất liên tục lúc giữ nút); R lớn thì yếu, dòng rò và nhiễu kéo lệch điện áp, và tụ dây cộng với R làm cạnh tín hiệu lên chậm (hằng số thời gian RC, bài 2.2). <code>04-chon-tro.c</code> tính cả ba cho nhiều giá trị R, với giả định ví dụ VCC = 3,3 V, dây dài thêm C = 100 pF, dòng rò tối đa 1 µA (con số lấy từ ATmega328P, mục 28.2). Phần lõi tính bằng công thức Ohm: dòng nhấn = VCC/R, sụt do rò = I<sub>rò</sub> × R, thời gian tăng 10→90% = ln 9 × R × C (≈ 2,2·RC):</p>
<div class="out">== Pull-up ngoai noi len 3.3 V, nut nhan xuong GND (gia dinh: C=100 pF, dong ro 1 uA) ==
        R | dong luc nhan |   sut ap do ro |  tang 10-90% | nhan xet
     1000 |     3.300 mA |       0.001 V |      0.22 us | phi dong khi nhan
     4700 |     0.702 mA |       0.005 V |      1.03 us | can bang
    10000 |     0.330 mA |       0.010 V |      2.20 us | can bang
    47000 |     0.070 mA |       0.047 V |     10.33 us | can bang
   100000 |     0.033 mA |       0.100 V |     21.97 us | can bang
  1000000 |     0.003 mA |       1.000 V |    219.72 us | yeu: ro + nhieu keo lech</div>
<p>Đọc ra: ở 10 kΩ, dòng chỉ 0,33 mA khi giữ nút, rò chỉ làm lệch 10 mV, cạnh tăng 2,2 µs — hợp lý cho nút bấm, I2C chậm và hầu hết việc. Ở 1 kΩ, tốn 3,3 mA mỗi lần nhấn: đủ làm hao pin nếu thiết bị cứ nằm ở trạng thái nhấn lâu. Ở 1 MΩ, dòng rò 1 µA đã làm lệch tới 1,000 V — một chân có rò đúng mức tối đa 1 µA sẽ chỉ còn 2,3 V ở mức HIGH — thấp hơn 2,475 V là VIH của ESP32. (ESP32 có dòng rò tối đa chỉ 50 nA nên ít bị hơn; nhưng lề thiết kế phải tính theo trường hợp xấu nhất.) Quy tắc thực dụng: với nút bấm, điện trở kéo thường nằm từ vài kΩ đến vài chục kΩ; đường tốc độ cao (I2C — bài 10.2) chọn kỹ hơn nhờ tính RC.</p>
<p><strong>Điện trở kéo bên trong chip.</strong> Vi điều khiển thường có sẵn điện trở kéo có thể bật bằng phần mềm — đỡ phải thêm linh kiện. Giá trị của chúng được ghi trong datasheet: ATmega328P có 20 đến 50 kΩ cho mỗi chân (RPU, mục 28.2), ESP32 điển hình 45 kΩ cho cả kéo lên lẫn kéo xuống (RPU, RPD, bảng 5-3). Chúng yếu hơn điện trở ngoài vài kΩ nên chỉ hợp với tín hiệu chậm như nút bấm. Một chi tiết quan trọng của ESP32: các chân GPIO34 đến GPIO39 chỉ là ngõ vào và <em>không có</em> điện trở kéo trong (datasheet ESP32, phần mô tả IO_MUX) — với những chân này phải thêm điện trở ngoài. Còn hai nhóm chân ESP32 nên tránh khi gắn nút hoặc điện trở kéo: các <em>chân strapping</em> (GPIO0, 2, 12, 15) được chip đọc lúc reset và mức mặc định của chúng quyết định chế độ khởi động, nên gắn pull cứng lên/xuống hoặc một tải vào chúng (ví dụ kéo GPIO12 lên 3V3 lúc cấp nguồn) có thể làm chip không boot; còn GPIO6–GPIO11 nối với flash trên module nên tuyệt đối không dùng. Vì vậy bài chọn <strong>GPIO18 và GPIO19</strong>: đây là chân thường, có pull-up/pull-down trong, không phải strapping và không nối flash. Giới hạn điện của từng chân học tiếp ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>; hãy kiểm sơ đồ chân của đúng board bạn dùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật pull-up trong rồi lại nối thêm pull-down ngoài.</strong> Hai điện trở này tạo thành một <em>cầu chia áp</em> (bài 1.3), không còn là “kéo về một mức”. Chương trình <code>04-chon-tro.c</code> tính tiếp: bật INPUT_PULLUP (20–50 kΩ) và nối thêm 10 kΩ xuống đất:</p></div>
<div class="out">== BAY: bat pull-up TRONG nhung lai noi them dien tro 10 kohm xuong GND ==
ATmega328P @5V, Rpu=20k (min)    V = 1.667 V (VILmax 1.500, VIHmin 3.000) -&gt; nha nut: VUNG CAM - khong bao dam
ATmega328P @5V, Rpu=50k (max)    V = 0.833 V (VILmax 1.500, VIHmin 3.000) -&gt; nha nut: doc LOW
ESP32 @3.3V, Rpu=45k (typ)       V = 0.600 V (VILmax 0.825, VIHmin 2.475) -&gt; nha nut: doc LOW</div>
<p>Với ATmega328P @5 V, điện trở kéo trong 20 kΩ (mức thấp nhất của datasheet) cho 1,667 V khi nhả nút: rơi đúng vùng cấm (VIL tối đa 1,5 V, VIH tối thiểu 3,0 V), nghĩa là không bảo đảm đọc ra gì; nếu điện trở kéo trong là 50 kΩ thì 0,833 V đọc ra LOW: nhả nút mà vẫn thấy “đang nhấn”. Chip khác nhau, mẻ khác nhau, nhiệt độ khác nhau cho kết quả khác nhau — rất khó tìm lỗi. Cách tránh: mỗi chân chỉ có <em>một</em> đường kéo; chọn hoặc pull-up trong, hoặc pull-up/pull-down ngoài, không cả hai kiểu ngược nhau.</p>

<h3>4. Bên trong chip: chân vào không chỉ là “một sợi dây”</h3>
<p>Một chân GPIO của vi điều khiển có cả một mạch nhỏ phía sau. Theo mục 13 của datasheet ATmega328P (rev. 7810D), mỗi chân gồm: <em>diode bảo vệ nối tới VCC và tới GND</em>; <em>điện trở kéo lên</em> có thể bật tắt riêng từng chân; và ở đường đọc là một <em>bộ đồng bộ</em> (một chốt đứng trước bit PINxn) để tránh trạng thái bất ổn khi tín hiệu đổi gần đúng cạnh xung nhịp — datasheet nói rõ nó “đưa thêm một độ trễ”.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chân ngoài (pad)</div><div class="lz-nsub">Chỗ dây của bạn chạm vào chip. Bên cạnh có điện dung chân nhỏ (CIN = 2 pF ở ESP32).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hai diode bảo vệ</div><div class="lz-nsub">Một về VCC, một về GND: kẹp xung nhiễu và tĩnh điện. Cũng chính chúng dẫn dòng khi bạn đưa 5 V vào chân 3,3 V.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Điện trở kéo lên bật/tắt được</div><div class="lz-nsub">Bật khi DDxn = 0 và PORTxn = 1 (bảng 13-1 của ATmega328P); bit PUD trong thanh ghi MCUCR tắt hết mọi pull-up cùng lúc.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mạch đọc + bộ đồng bộ</div><div class="lz-nsub">Chân so với ngưỡng 0,3·VCC / 0,6·VCC rồi qua chốt đồng bộ; kết quả hiện ở bit PINxn.</div></div></div>
</div>
<p>Phần “thanh ghi” là chỗ bạn điều khiển được. Mỗi chân có ba bit: <strong>DDxn</strong> (hướng: 0 = ngõ vào, 1 = ngõ ra), <strong>PORTxn</strong> (khi ngõ ra: mức phát; khi ngõ vào: bật pull-up nếu bằng 1) và <strong>PINxn</strong> (chỉ đọc: mức thật trên chân). Bảng 13-1 của datasheet tóm tắt:</p>
<table>
<thead><tr><th>DDxn</th><th>PORTxn</th><th>Chế độ</th><th>Điện trở kéo trong</th><th>Ghi chú (datasheet)</th></tr></thead>
<tbody>
<tr><td>0</td><td>0</td><td>Ngõ vào</td><td>Không</td><td>Tri-state (Hi-Z, “trở kháng cao”): chân thả nổi nếu ngoài không nối gì</td></tr>
<tr><td>0</td><td>1</td><td>Ngõ vào</td><td>Có (khi PUD = 0)</td><td>Chân đưa dòng ra nếu bị kéo xuống ngoài</td></tr>
<tr><td>1</td><td>0</td><td>Ngõ ra</td><td>Không</td><td>Phát LOW (hút dòng)</td></tr>
<tr><td>1</td><td>1</td><td>Ngõ ra</td><td>Không</td><td>Phát HIGH (cấp dòng)</td></tr>
</tbody>
</table>
<p>Sau khi reset, mọi chân ở trạng thái Hi-Z (DDxn = PORTxn = 0): tức <em>thả nổi</em> cho tới khi firmware cấu hình. Vì thế mạch thật hay cần điện trở kéo cả cho chân ngõ ra điều khiển thứ nhạy, như một MOSFET hay relay (đừng để cổng MOSFET thả nổi trong lúc chip khởi động — xem 3.4).</p>
<p>Chương trình <code>05-chan-avr.c</code> dùng hai biến <code>uint8_t DDRB</code>, <code>PORTB</code> làm “thanh ghi giả”, thao tác bit đúng như mã AVR thật. Cú pháp bạn cần: <code>1 &lt;&lt; PB0</code> tạo một số có đúng bit 0 bằng 1 (0b00000001); <code>|=</code> bật bit đó, <code>&amp;= ~(...)</code> tắt bit đó, không đụng các bit khác. Ba dòng tương đương <code>pinMode(8, INPUT_PULLUP)</code> và tắt lại:</p>
<pre><code class="language-c">DDRB &amp;= ~(1 &lt;&lt; PB0);   // DDxn = 0: ngõ vào
PORTB |= (1 &lt;&lt; PB0);   // PORTxn = 1 khi là ngõ vào: bật pull-up trong
PORTB &amp;= ~(1 &lt;&lt; PB0);  // tắt pull-up trong</code></pre>
<p>Cùng chương trình có hàm phân loại <code>read_level()</code> và phép chia áp theo độ dẫn — là C thuần nên có thể đưa y nguyên vào firmware thật hoặc bộ kiểm thử trên máy tính (bài 6.6):</p>
<pre><code class="language-c">// Phân loại điện áp v theo ngưỡng AVR: LOW &lt;= 0,3 VCC, HIGH &gt;= 0,6 VCC
static Level read_level(double v, double vcc) {
  if (v &lt;= 0.3 * vcc) return LV_LOW;
  if (v &gt;= 0.6 * vcc) return LV_HIGH;
  return LV_UNDEF;                          // vùng cấm
}
// Chân có điện trở kéo lên (gu) và kéo xuống (gd): chia áp theo độ dẫn
double v = vcc * gu / (gu + gd);</code></pre>
<p>Chạy 5 tình huống (PB0 = chân số 8 của UNO, VCC = 5 V, điện trở kéo trong giả định 20 kΩ hoặc 50 kΩ, nút nhấn coi như 0,1 Ω):</p>
<div class="out">== Thanh ghi gia sau reset: DDRB=0x00 PORTB=0x00 (chan Hi-Z) ==
== Chan PB0 (so 8), VCC = 5 V, Rpu trong = 20 kohm ==
INPUT tron, khong dien tro                   | DDRB=0 PORTB=0 | nha    | tha noi   | KHONG XAC DINH
INPUT tron, khong dien tro                   | DDRB=0 PORTB=0 | nhan   | V=0.000 V | LOW
-- sau PORTB |= (1 &lt;&lt; PB0): DDRB=0x00 PORTB=0x01 =&gt; keo len trong BAT --
INPUT_PULLUP                                 | DDRB=0 PORTB=1 | nha    | V=5.000 V | HIGH
INPUT_PULLUP                                 | DDRB=0 PORTB=1 | nhan   | V=0.000 V | LOW
INPUT_PULLUP + keo xuong 10k, Rpu=20k        | DDRB=0 PORTB=1 | nha    | V=1.667 V | VUNG CAM
INPUT_PULLUP + keo xuong 10k, Rpu=50k        | DDRB=0 PORTB=1 | nha    | V=0.833 V | LOW
-- sau PORTB &amp;= ~(1 &lt;&lt; PB0): DDRB=0x00 PORTB=0x00 =&gt; keo len trong TAT --
INPUT + R keo len ngoai 10k                  | DDRB=0 PORTB=0 | nha    | V=5.000 V | HIGH
INPUT + R keo len ngoai 10k                  | DDRB=0 PORTB=0 | nhan   | V=0.000 V | LOW
-- sau DDRB |= (1 &lt;&lt; PB0): chan la NGO RA, pull-up trong khong con tac dung (bang 13-1) --</div>
<p>Dòng đầu: <code>INPUT</code> trơn, nhả nút: <em>KHÔNG XÁC ĐỊNH</em>, vì chân thả nổi. Sau khi <code>PORTB |= (1 &lt;&lt; PB0)</code>, nhả nút cho 5,000 V (HIGH) và nhấn nút cho 0,000 V (LOW). Hai dòng “INPUT_PULLUP + keo xuong 10k” là cái bẫy của mục 3: 1,667 V (vùng cấm) hoặc 0,833 V (LOW). Cuối cùng, với điện trở kéo lên <em>ngoài</em> 10 kΩ và không bật pull-up trong, nhả nút = 5,000 V, nhấn nút = 0,000 V: kiểu kéo đúng. Dòng cuối cùng nhắc rằng nếu bạn đặt DDRB bit 0 thành 1 thì chân là ngõ ra và điện trở kéo trong không còn tác dụng (bảng 13-1).</p>

<h3>5. Nối ESP32 với module 5 V: bốn cách và khi nào dùng cách nào</h3>
<p>Từ các phép tính trên có ba sự thật: chân vào ESP32 chỉ chịu điện áp mức cao tối đa 3,6 V; chiều ESP32 → 5 V thường “chạy được” nhưng không được bảo đảm; còn tín hiệu hai chiều (như I2C) cần mạch thông minh hơn một cái chia áp. Trước hết, ba quy tắc chung cho mọi cách:</p>
<ul>
<li><strong>Nối đất chung (GND).</strong> “HIGH” và “LOW” là điện áp <em>so với đất</em>. Hai mạch không chung đất thì chuyện “3,3 V” hay “5 V” không có nghĩa. Mọi bài toán dịch mức đều bắt đầu từ việc nối GND của hai bên.</li>
<li><strong>Cấp nguồn đúng chỗ.</strong> Module 5 V lấy nguồn từ chân 5 V (qua USB), ESP32 và các chân tín hiệu của nó ở 3,3 V. Không đưa 5 V vào chân 3V3 của ESP32.</li>
<li><strong>Đọc datasheet của <em>module</em>,</strong> không đoán: nhiều module ghi “3,3–5 V” nhưng chân tín hiệu ra lại bằng điện áp cấp cho module. HC-SR04 (IOT102 6.2) cấp 5 V và theo thông số hãng thường phát mức cao khoảng 5 V ở chân ECHO — hãy đối chiếu với datasheet của bản bạn mua.</li>
</ul>
<p>Hình trên minh hoạ một bo ESP32, một bo kiểu Arduino và một module dịch mức nhỏ ở giữa, nối bằng dây cắm nhiều màu. Dù không có hình, ý chính vẫn là: tín hiệu đi qua một bộ trung gian chứ không đi thẳng từ chân này sang chân kia.</p>
<table>
<thead><tr><th>Tình huống</th><th>Hướng</th><th>Cách nên dùng</th><th>Lưu ý</th></tr></thead>
<tbody>
<tr><td>ECHO của HC-SR04 vào ESP32</td><td>5 V → 3,3 V, một chiều</td><td>Chia áp 2 điện trở, hoặc chip dịch mức</td><td>Tính cả 4,1 V và 5,5 V (bảng dưới)</td></tr>
<tr><td>UART: TX của UNO vào RX của ESP32</td><td>5 V → 3,3 V, một chiều</td><td>Chia áp hoặc chip dịch mức</td><td>TX của ESP32 → RX của UNO thường nối được, nhưng lề âm (−0,36 V): nên dịch lên</td></tr>
<tr><td>I2C giữa ESP32 và cảm biến 5 V</td><td>hai chiều, open-drain</td><td>Module dịch mức hai chiều dạng MOSFET, có điện trở kéo mỗi phía</td><td>Chia áp <em>không dùng được</em> (xem dưới)</td></tr>
<tr><td>Dữ liệu nhiều dây (SPI, LCD song song)</td><td>nhiều kênh, một chiều</td><td>IC đệm/dịch mức nhiều kênh</td><td>Chọn mã linh kiện đúng chiều, đúng dải nguồn</td></tr>
<tr><td>Điều khiển relay, động cơ</td><td>ESP32 → tải công suất</td><td>Transistor/MOSFET (3.3, 3.4) hoặc module relay có cách ly quang</td><td>Không nối thẳng chân vào cuộn dây</td></tr>
</tbody>
</table>
<p><strong>Cách 1 — cầu chia áp (5 V → 3,3 V, một chiều).</strong> Hai điện trở R1 (trên) và R2 (dưới) nối nối tiếp từ tín hiệu 5 V xuống đất; chân ESP32 lấy ở điểm giữa. Điện áp ra = Vvào × R2 / (R1 + R2) (bài 1.3). Nhưng phải tính <em>cả hai đầu</em>: mức cao tối thiểu của UNO (4,1 V) còn phải ≥ VIH của ESP32 (2,475 V), còn mức cao tối đa (5,5 V, mức nguồn cao nhất datasheet ATmega cho phép) phải ≤ 3,6 V. Chương trình <code>02-chia-ap.c</code> thử năm cặp điện trở, giả định tải ~22 pF:</p>
<pre><code class="language-c">double k    = r2 / (r1 + r2);            // hệ số chia áp
double vout = vin * k;                   // điện áp tại chân nhận
double rth  = r1 * r2 / (r1 + r2);       // điện trở nhìn từ chân nhận
double t    = log(9.0) * rth * c;        // thời gian tăng 10% -&gt; 90%</code></pre>
<div class="out">== Chia ap R1 (tren) / R2 (duoi): 5 V -&gt; chan ESP32 (gia dinh: C tai = 22 pF) ==
Nguong ESP32: VIHmin = 2.475 V, VIHmax = 3.60 V, VILmax = 0.825 V

     R1      R2 |  V@4.1  V@5.0  V@5.5 | dong(mA)  Rth(ohm) tang10-90% | ket luan
   1000    2000 |  2.733  3.333  3.667 |    1.667       667     32.2 ns | VUOT nhe: V@5.5 &gt; VIHmax
   2200    3300 |  2.460  3.000  3.300 |    0.909      1320     63.8 ns | THIEU: V@4.1 &lt; VIHmin
   2000    3300 |  2.553  3.113  3.425 |    0.943      1245     60.2 ns | DUNG ca 3 diem
  10000   20000 |  2.733  3.333  3.667 |    0.167      6667    322.3 ns | VUOT nhe: V@5.5 &gt; VIHmax
 100000  200000 |  2.733  3.333  3.667 |    0.017     66667   3222.6 ns | VUOT nhe: V@5.5 &gt; VIHmax

Tan so toi da ~ 1 / (2 x thoi gian tang) voi R1=1000, R2=2000 : 15.5 MHz
Tan so toi da ~ 1 / (2 x thoi gian tang) voi R1=100000, R2=200000 : 0.16 MHz</div>
<p>Đọc kết quả: cặp “kinh điển” 1 kΩ / 2 kΩ cho 3,333 V ở 5 V — rất đẹp — nhưng ở 5,5 V lên 3,667 V, vượt 3,6 V một chút; với UNO cấp nguồn 5 V từ USB thì ổn, nhưng nếu muốn đúng ở cả giới hạn xấu nhất bạn chọn cặp khác. 2,2 kΩ / 3,3 kΩ cho 3,000 V ở 5 V nhưng ở 4,1 V chỉ 2,460 V — thiếu so với VIH 2,475 V: đúng 15 mV, và đó là loại lỗi “lúc chạy lúc không”. Cặp 2 kΩ / 3,3 kΩ đạt cả ba điểm (2,553 / 3,113 / 3,425 V). Cặp 100 kΩ / 200 kΩ đúng tỉ lệ nhưng thời gian tăng 3,2 µs (theo giả định 22 pF), tần số tối đa chỉ khoảng 0,16 MHz theo quy tắc ước lượng 1/(2 × thời gian tăng): hợp với nút bấm, không hợp UART tốc độ cao. Lưu ý: các thời gian trên là <em>ví dụ với giả định C = 22 pF</em>, không phải số đo.</p>
<p>Chia áp chỉ hoạt động <em>một chiều</em> và chỉ khi nguồn tín hiệu là ngõ ra “mạnh” (push-pull: tự kéo lên và kéo xuống). Với I2C, đường dây dùng ngõ ra <strong>open-drain</strong> (cực máng hở): thiết bị chỉ biết kéo xuống đất, còn việc “lên HIGH” là do <em>điện trở kéo lên</em> làm. Hai chiều cùng dùng chung một dây, nên một cầu chia áp không thể dịch cho cả hai hướng. (Chi tiết bus I2C ở bài 10.2.)</p>
<p><strong>Cách 2 — chân vào chịu được mức cao hơn: dòng chip 74HCT, 74LVC.</strong> Họ <em>74HCT</em> chạy 5 V nhưng có ngưỡng đầu vào kiểu TTL (thấp, khoảng 2 V theo nhiều datasheet), nên một tín hiệu 3,3 V được hiểu là HIGH: dùng được cho hướng 3,3 V → 5 V. Họ <em>74LVC</em> chạy 3,3 V và thường có đầu vào chịu được 5 V (ghi trong datasheet từng mã), dùng cho hướng 5 V → 3,3 V. Hai họ này có cả IC nhiều kênh. Luôn kiểm datasheet mã cụ thể: “họ” chỉ cho biết xu hướng.</p>
<p><strong>Cách 3 — dịch mức hai chiều bằng một MOSFET.</strong> Nhiều module dịch mức bốn kênh dùng cho I2C xây từ một MOSFET kênh N cho mỗi đường (kiểu BSS138), có điện trở kéo lên ở <em>cả hai phía</em> (một lên 3,3 V, một lên 5 V). Nguyên lý ngắn gọn: cổng (gate) nối 3,3 V, nguồn (source) ở phía 3,3 V, máng (drain) ở phía 5 V. Cả hai phía thả HIGH: Vgs ≈ 0 nên MOSFET tắt, mỗi điện trở kéo đưa phía của mình lên mức riêng (3,3 V và 5 V). Phía 3,3 V kéo xuống LOW: nguồn về 0 V, Vgs ≈ 3,3 V nên MOSFET dẫn và kéo luôn phía 5 V xuống LOW. Phía 5 V kéo xuống LOW: diode thân của MOSFET dẫn và kéo nguồn xuống thấp, Vgs tăng lên, MOSFET dẫn nốt và phía 3,3 V cũng xuống LOW. Vậy LOW truyền được theo cả hai hướng và HIGH do điện trở kéo mỗi phía tự lo. Bạn chỉ cần nhớ kết luận: module này cần điện trở kéo ở mỗi phía, hoạt động cho đường kiểu open-drain, và kênh càng nhanh càng cần điện trở nhỏ.</p>
<p><strong>Cách 4 — bo mạch có sẵn chân tương thích.</strong> Nhiều bo phát triển chỉ rõ chân “chịu 5 V” (5 V tolerant) hay “chỉ 3,3 V”. ESP32 không thuộc loại chịu 5 V theo datasheet ở trên; một số chip khác (như vài dòng STM32, xem datasheet từng chân “FT”) có một số chân chịu 5 V. Đừng suy ra từ họ chip: mỗi chân, mỗi chip, đều phải tra datasheet.</p>
<div class="callout ok"><p><strong>Mẹo quy trình.</strong> Khi vẽ sơ đồ, đặt cho mỗi mạng nguồn một cái tên và ghi cạnh nó điện áp: “+5V”, “+3V3”. Mỗi dây tín hiệu băng qua ranh giới hai mạng nguồn là một “điểm cần dịch mức” — đánh dấu tất cả trước khi lắp. Bài 4.1 đã dạy cách đọc nhãn mạng nguồn trên sơ đồ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng cầu chia áp cho đường hai chiều hoặc đường open-drain.</strong> Một cầu chia áp trên SDA (đường dữ liệu I2C) vừa làm yếu tín hiệu từ phía kia ngược lại, vừa tạo thêm điện trở kéo xuống ngoài ý muốn: bus hoạt động chập chờn hoặc không bao giờ lên HIGH. <strong>Cách tránh:</strong> I2C và mọi đường hai chiều dùng module dịch mức hai chiều; chia áp chỉ cho tín hiệu một chiều có nguồn phát mạnh (như ECHO, TX).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn nút hoặc mạch chuyển mức vào chân ESP32 quyết định việc boot.</strong> GPIO0, 2, 12, 15 là chân strapping: mức chúng giữ lúc reset chọn chế độ khởi động, nên đầu ra của mạch chuyển mức hoặc điện trở kéo giữ GPIO12 ở HIGH lúc cấp nguồn có thể làm chip không boot; GPIO6–11 nối với flash. <strong>Cách tránh:</strong> đặt tín hiệu lên chân thường như GPIO18/19 (xem mục 3 và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>).</p></div>

<h3>6. Mã firmware: kéo mức trên ESP32 và UNO</h3>
<p>Hai đoạn dưới đây đặt vào Wokwi (mục 🔌). Chúng làm đúng điều các mô hình C ở trên tính: một nút kéo xuống đất, chân đọc ra 1 khi nhả và 0 khi nhấn. Đoạn thứ nhất cho ESP32: một nút dùng pull-up trong, một nút dùng điện trở 10 kΩ ngoài, in ra khi có thay đổi. Hàm <code>Serial.printf</code> in chuỗi có định dạng, như <code>printf</code> trong C:</p>
<pre><code class="language-cpp">const int PIN_TRONG = 18;   // nút nối xuống GND, pull-up TRONG chip
const int PIN_NGOAI = 19;   // nút nối xuống GND + điện trở 10 kohm NGOÀI lên 3V3

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRONG, INPUT_PULLUP);   // bật điện trở kéo lên trong chip
  pinMode(PIN_NGOAI, INPUT);          // không bật gì: dựa vào điện trở ngoài
}

void loop() {
  static int last_a = -1, last_b = -1;
  int a = digitalRead(PIN_TRONG);
  int b = digitalRead(PIN_NGOAI);
  if (a != last_a || b != last_b) {   // chỉ in khi có thay đổi
    Serial.printf("GPIO18 (pull-up trong) = %d   GPIO19 (pull-up ngoai 10k) = %d&#92;n", a, b);
    last_a = a;
    last_b = b;
  }
  delay(20);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 04 và 05 ở trên.) Đoạn thứ hai cho Arduino UNO, đọc nút ở chân 8 bằng thanh ghi giống chương trình 05:</p>
<pre><code class="language-cpp">void setup() {
  Serial.begin(9600);
  DDRB  &amp;= ~(1 &lt;&lt; PB0);   // DDxn = 0: PB0 (chân 8) là ngõ vào
  PORTB |=  (1 &lt;&lt; PB0);   // PORTxn = 1: bật pull-up trong
}

void loop() {
  static int last = -1;
  int nhan = (PINB &amp; (1 &lt;&lt; PB0)) == 0;   // nhấn = kéo xuống GND = đọc ra 0
  if (nhan != last) {
    Serial.println(nhan ? "NHAN (chan = LOW)" : "NHA (chan = HIGH)");
    last = nhan;
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 05.) <code>PINB &amp; (1 &lt;&lt; PB0)</code> giữ lại đúng bit 0 của PINB và xoá các bit còn lại: kết quả bằng 0 nghĩa là chân đang ở mức thấp.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Wokwi chạy dự án mới không cần đăng nhập; Falstad không cần tài khoản. (Tên menu của Falstad có thể khác tuỳ phiên bản.)</p>
<p><strong>(a) Wokwi — hai nút, hai kiểu kéo trên ESP32.</strong> Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, bấm “+” thêm hai nút nhấn (pushbutton) và một điện trở (resistor) 10 kΩ, rồi nối:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Nút 1</td><td>một chân bên trái, hàng trên (1.l)</td><td>⇒ ESP32 chân 18 (nhãn D18)</td></tr>
<tr><td>Nút 1</td><td>chân bên trái, hàng dưới (2.l)</td><td>⇒ GND</td></tr>
<tr><td>Nút 2</td><td>chân bên trái, hàng trên (1.l)</td><td>⇒ ESP32 chân 19 (nhãn D19)</td></tr>
<tr><td>Nút 2</td><td>chân bên trái, hàng dưới (2.l)</td><td>⇒ GND</td></tr>
<tr><td>Điện trở 10 kΩ</td><td>một đầu</td><td>⇒ ESP32 chân 19</td></tr>
<tr><td>Điện trở 10 kΩ</td><td>đầu còn lại</td><td>⇒ chân 3V3 của ESP32</td></tr>
</tbody>
</table>
<p>Dán sketch <code>06-esp32-nut.ino</code> ở mục 6, bấm Start, mở Serial Monitor (cửa sổ hiện chữ bo gửi lên). <strong>Bạn sẽ thấy:</strong> ngay lúc đầu một dòng <code>GPIO18 (pull-up trong) = 1   GPIO19 (pull-up ngoai 10k) = 1</code> (cả hai chân bị kéo lên HIGH khi nhả). Giữ nút 1: số đầu thành 0; giữ nút 2: số sau thành 0. Thử xoá điện trở 10 kΩ và đổi <code>pinMode(PIN_NGOAI, INPUT)</code>: chân đó mất đường kéo — trên bo thật nó sẽ đọc loạn khi nhả nút, còn mô phỏng có thể chỉ cho giá trị cố định vì không có nhiễu điện từ (xem bẫy ở mục 2). Wokwi UNO (<a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">tạo dự án UNO</a>) cho thử sketch <code>07-uno-thanh-ghi.ino</code> với một nút nối chân 8 và GND: <strong>bạn sẽ thấy</strong> “NHA” lúc đầu, “NHAN” khi giữ nút.</p>
<p><strong>(b) Falstad — thấy tận mắt cầu chia áp và cái bẫy.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>. Vẽ nguồn điện áp 5 V nối R1 = 1 kΩ, rồi R2 = 2 kΩ xuống đất. Đưa chuột lên điểm giữa hai điện trở: <strong>bạn sẽ thấy</strong> khoảng 3,33 V (khớp chương trình 02). Sửa R1 thành 2 kΩ và R2 thành 3,3 kΩ: điểm giữa là 3,11 V. Sau đó thử “cái bẫy”: nguồn 5 V → 20 kΩ → điểm giữa → 10 kΩ → đất: <strong>bạn sẽ thấy</strong> khoảng 1,67 V (khớp chương trình 05, dòng “Rpu=20k”).</p>
<p><strong>(c) Falstad — pull-up với công tắc.</strong> Nguồn 3,3 V → điện trở 10 kΩ → điểm A → công tắc (switch) → đất. Bấm vào công tắc để đóng/mở. <strong>Bạn sẽ thấy:</strong> công tắc mở thì A = 3,3 V (HIGH), đóng thì A = 0 V (LOW) và dòng chảy khoảng 0,33 mA (khớp bảng ở mục 3, dòng của R = 10 kΩ).</p>
<div class="callout warn"><p><strong>Nhắc lại giới hạn mô phỏng.</strong> Wokwi/Falstad không có nhiễu điện từ thật và không “đốt” chân khi bạn nối 5 V vào ESP32 mô phỏng. Phép tính ngưỡng và điện áp tối đa ở mục 1 là thứ bảo vệ bạn khi có kit — không phải mô phỏng.</p></div>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>). Từ thư mục gốc dự án:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-4-4-muc-logic/01-nguong chay/emb-4-4-muc-logic/01-nguong.c -lm
./chay/emb-4-4-muc-logic/01-nguong
cc -std=c11 -Wall -O2 -o chay/emb-4-4-muc-logic/02-chia-ap chay/emb-4-4-muc-logic/02-chia-ap.c -lm
./chay/emb-4-4-muc-logic/02-chia-ap</code></pre>
<p>Làm tương tự với <code>03-troi-noi</code>, <code>04-chon-tro</code>, <code>05-chan-avr</code> (đổi tên tệp). Kết quả phải khớp các khối output ở trên (03 dùng dãy giả ngẫu nhiên cố định nên chạy lại cho đúng cùng số). Thử “nếu… thì sao”: trong <code>01-nguong.c</code> thay điện áp của chip ESP32; trong <code>02-chia-ap.c</code> đổi một cặp điện trở; trong <code>03-troi-noi.c</code> đổi <code>inoise</code>; trong <code>04-chon-tro.c</code> đổi <code>rext</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Công ty phần cứng/firmware/IoT:</strong> trong buổi <em>schematic review</em> (họp soát sơ đồ nguyên lý trước khi đặt làm mạch) có sẵn danh sách câu hỏi: mỗi chân ngõ vào có mức xác định không (kéo lên/xuống)? mỗi dây băng qua ranh giới hai mạng nguồn có dịch mức không? mức phát và mức nhận có khớp trong <em>trường hợp xấu nhất</em> (điện áp nguồn thấp nhất/cao nhất, nhiệt độ cao nhất) chứ không chỉ điển hình? Người ta thường lập một bảng “miền điện áp” liệt kê mọi mạng nguồn và mọi chip trên mỗi mạng.</li>
<li><strong>Thử nghiệm:</strong> dùng máy hiện sóng/logic analyzer (bài 10.4) đo cạnh lên/xuống của đường có điện trở kéo; đo điện áp thật ở mức cao và thấp rồi đối chiếu bảng datasheet; thử ở nhiệt độ và điện áp nguồn cực trị khi sản phẩm sắp ra thị trường.</li>
<li><strong>Chọn linh kiện:</strong> chip dịch mức hay MOSFET được chọn theo hướng, tốc độ, số kênh và dải nguồn; đọc kỹ “absolute maximum ratings” (giới hạn tuyệt đối, vượt là hỏng) khác với “recommended operating conditions” (điều kiện hoạt động khuyến nghị).</li>
<li><strong>Ở mức học:</strong> làm một “bảng mức logic” cho đồ án nhóm: cột chip, nguồn, VIL/VIH/VOL/VOH, giới hạn tối đa — rồi đánh dấu mọi cặp nối cần xử lý.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>“Vì sao không nối thẳng chân UNO 5 V vào chân ESP32?”</strong> — Vì chân ESP32 chỉ chịu tối đa VDD + 0,3 = 3,6 V; 5 V vượt giới hạn, dòng chạy qua diode bảo vệ vào nguồn 3,3 V và có thể hỏng chân hoặc chip. Chiều ngược lại (3,3 V → UNO) có thể chạy được nhưng lề nhiễu mức cao âm (VOH tối thiểu 2,64 V so với VIH tối thiểu 3,0 V) nên không được bảo đảm. Giải pháp: chia áp cho tín hiệu một chiều, chip/module dịch mức cho hai chiều.</li>
<li><strong>“Pull-up khác pull-down thế nào, chọn giá trị bao nhiêu?”</strong> — Pull-up kéo về VCC (nhả = HIGH, nhấn = LOW), pull-down kéo về đất. Giá trị: nhỏ thì tốn dòng khi nhấn, lớn thì yếu trước rò/nhiễu và chậm do RC; nút bấm thường vài kΩ đến vài chục kΩ, I2C chọn theo điện dung bus và tốc độ. Trả lời tốt thì nêu thêm: mỗi chân chỉ một đường kéo.</li>
<li><strong>“Làm sao nối cảm biến I2C 5 V với ESP32?”</strong> — Dùng module dịch mức hai chiều (MOSFET), có điện trở kéo lên mỗi phía; không dùng chia áp vì I2C hai chiều và open-drain. Hoặc chọn cảm biến chạy 3,3 V.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5 — Cổng logic CMOS</a> (vùng cấm và lề nhiễu từ bên trong cổng); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3 — Mô phỏng mạch</a> (vì sao mô phỏng không báo bạn nối sai mức).</li>
<li>Bài sau: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5 — Từ breadboard tới PCB</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 — GPIO về mặt điện</a> (dòng tối đa mỗi chân, open-drain); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 — I2C</a> (điện trở kéo trên bus); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4 — Logic analyzer</a> (nhìn tận mắt tín hiệu).</li>
<li>Thanh ghi và thao tác bit: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-2-thanh-ghi-truc-tiep">6.2</a>.</li>
<li>Đọc datasheet từ đầu: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5</a>; chia áp: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>; điện trở: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1</a>.</li>
<li>Khoá khác: <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> — khi chân đọc loạn, đo trước rồi mới đoán.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-nguong.c</code>. Ghi lại hai lề nhiễu của cặp “ESP32 → UNO” (NMH và NML) và nói bằng lời vì sao NMH âm là vấn đề dù “thực tế vẫn chạy”.</li>
<li>Mở <code>02-chia-ap.c</code>. Trong hai mảng <code>r1[]</code> và <code>r2[]</code>, đổi cặp đầu tiên thành 1800 và 3300 (sửa cả hai mảng), chạy lại. Cặp này có đạt cả ba điểm (4,1 V / 5,0 V / 5,5 V) không?</li>
<li>Mở <code>03-troi-noi.c</code>, đặt <code>inoise</code> bằng <code>0.0</code> rồi chạy lại. Chân thả nổi đọc ra gì, và điều đó nói gì về việc tin vào mô phỏng khi chân bỏ hở?</li>
<li>Mở <code>04-chon-tro.c</code>, đổi <code>rext</code> thành <code>100e3</code> và chạy lại. Chip nào đọc HIGH, chip nào rơi vào vùng cấm?</li>
<li>Trên Wokwi, lắp theo bảng ở 🔌 (a) và quan sát Serial Monitor khi nhấn từng nút.</li>
</ol>
<p><strong>Đạt khi:</strong> (a) bước 1: dòng NMH của cặp ESP32 → UNO in <code>-0.360 V</code> và KHÔNG được bảo đảm; (b) bước 2: dòng của cặp 1800 / 3300 in <code>2.653  3.235  3.559</code> và kết luận “DUNG ca 3 diem”; (c) bước 3: dòng “tha noi” có ba cột LOW, HIGH, VUNG lần lượt là <code>0</code>, <code>0</code>, <code>10000</code> và điện áp cố định 1,65 V (toàn bộ 10.000 lần đọc nằm trong vùng cấm; chân thả nổi chỉ “yên” vì mô hình không còn nhiễu); (d) bước 4: ATmega328P ở 20 kΩ đọc HIGH (4,167 V) và ESP32 ở 45 kΩ là vùng cấm (2,276 V); (e) bước 5: Serial Monitor in <code>GPIO18 … = 1   GPIO19 … = 1</code> lúc đầu và số tương ứng xuống 0 khi giữ từng nút.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">VIL / VIH (ngưỡng vào thấp / cao)</span><span class="v">Điện áp cao nhất đọc chắc là 0 / thấp nhất đọc chắc là 1 của một chân ngõ vào.</span></div>
<div class="kv"><span class="k">VOL / VOH (mức ra thấp / cao)</span><span class="v">Điện áp cao nhất khi chân phát nói 0 / thấp nhất khi chân phát nói 1, theo cam kết datasheet.</span></div>
<div class="kv"><span class="k">Noise margin (lề nhiễu)</span><span class="v">Đệm an toàn: NMH = VOH − VIH, NML = VIL − VOL; dương mới được bảo đảm.</span></div>
<div class="kv"><span class="k">Floating pin (chân thả nổi)</span><span class="v">Chân ngõ vào không nối với mức nào; điện áp trôi theo nhiễu, đọc ngẫu nhiên.</span></div>
<div class="kv"><span class="k">Pull-up / pull-down (kéo lên / kéo xuống)</span><span class="v">Điện trở nối chân tới nguồn dương / tới đất để có mức mặc định khi không ai điều khiển.</span></div>
<div class="kv"><span class="k">Level shifter (chuyển mức)</span><span class="v">Mạch hoặc chip dịch tín hiệu giữa hai mức điện áp logic khác nhau.</span></div>
<div class="kv"><span class="k">Open-drain (cực máng hở)</span><span class="v">Ngõ ra chỉ biết kéo xuống đất; mức cao do điện trở kéo lên ngoài tạo ra (như I2C).</span></div>
<div class="kv"><span class="k">Tri-state / Hi-Z (trở kháng cao)</span><span class="v">Chân ngõ vào không đẩy cũng không kéo gì lên đường dây; thả nổi nếu ngoài không nối gì.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>“0” và “1” là hai dải điện áp ngăn cách bởi vùng cấm; bốn số VIL, VIH, VOL, VOH trong datasheet là cam kết của nhà sản xuất.</li>
<li>Nối hai chip: tính NMH = VOH − VIH và NML = VIL − VOL, rồi kiểm mức phát cao nhất so với điện áp vào tối đa của chân nhận. Số âm hoặc vượt giới hạn là phải thêm mạch dịch mức.</li>
<li>ESP32 có VIH tối thiểu 0,75·VDD và chỉ cho điện áp vào mức cao tối đa VDD + 0,3 V (3,6 V ở 3,3 V): 5 V trực tiếp là vượt giới hạn.</li>
<li>Chân thả nổi trôi theo nhiễu và đọc ngẫu nhiên; mọi chân ngõ vào cần một đường kéo lên hoặc xuống, mỗi chân chỉ một đường.</li>
<li>Điện trở kéo: nhỏ thì tốn dòng, lớn thì yếu và chậm; pull-up trong của chip (20–50 kΩ ở ATmega328P, ~45 kΩ ở ESP32) đủ cho nút bấm.</li>
<li>Dịch 5 V → 3,3 V một chiều bằng chia áp (tính cả 4,1 V và 5,5 V); hai chiều/open-drain (I2C) dùng module dịch mức MOSFET; luôn nối đất chung.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Mục 13 (cổng I/O, bảng 13-1) và mục 28.2 (DC Characteristics: VIL, VIH, VOL, VOH, RPU).</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESP32 Series Datasheet</span><span class="lc-sub">Bảng 5-3 “DC Characteristics”: ngưỡng, dòng, điện trở kéo trong của ESP32.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/logic-levels" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Logic Levels</span><span class="lc-sub">Bài đọc dễ hiểu về mức logic, vì sao 3,3 V và 5 V không nối thẳng được, và các cách dịch mức.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Pull-up Resistors</span><span class="lc-sub">Điện trở kéo lên là gì, chọn giá trị nào, vì sao I2C cần chúng.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — GPIO</span><span class="lc-sub">Tài liệu chính thức về cấu hình GPIO, điện trở kéo và các chân đặc biệt của ESP32.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng cầu chia áp và mạch pull-up với công tắc để xem điện áp tại điểm giữa.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — From breadboard to PCB with KiCad|||4.5 — Từ breadboard tới mạch in PCB với KiCad",
      slug: "emb-4-5-pcb-kicad",
      type: "LESSON",
      isFreePreview: true,
      description: "Đi từ mạch breadboard tới tệp gửi nhà làm mạch: vẽ sơ đồ và ERC, gán footprint, bố trí, đi dây và mặt phẳng mass, kiểm DRC, xuất Gerber — kèm 7 chương trình C chạy thật và bring-up trên Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · From breadboard to a printed circuit board with KiCad</span>
<h2>A printed circuit board (PCB) is a breadboard “frozen” into real copper: you draw the schematic, assign footprints, place, route, pour a ground plane, run DRC and export Gerber — and the factory will build exactly what you drew, mistakes included</h2>
<p class="lead">The last three lessons gave you schematics, breadboards and simulation. This lesson joins them into one complete flow: from a circuit that already works on a breadboard to files you can send to a board maker. You will understand each step in KiCad (free software for designing PCBs) and run C programs that mimic its jobs: checking footprints, computing track widths, running DRC, checking connectivity, and even writing a tiny Gerber file and drawing it in text. Everything works on your computer, with no hardware.</p>

<h3>0. Why we need it: breadboard to try, PCB to live</h3>
<p><strong>Everyday picture.</strong> A breadboard is a <em>pencil draft</em>: easy to change, easy to erase, but nobody hands in a draft as the final copy. A PCB is the <em>printed final copy</em>: every wire has been “printed” as a fixed copper track on a plastic board, dozens of identical copies, and no wire ever slips out halfway through.</p>
<p>You meet this in very familiar places:</p>
<ul>
<li><strong>Your IOT102 project at school:</strong> the breadboard circuit works at home, but at the defence one loose jumper makes the LED flicker. The whole team spends ten minutes staring at tangled wires looking for the loose one. On a PCB there is no loose wire.</li>
<li><strong>Borrowing a KIT from the library:</strong> the KIT has to go back. If you want to keep your circuit to hand in, photograph, or show at an interview, you need a fixed version. Soldering onto a PCB is the way.</li>
<li><strong>OJT at a company:</strong> real products are never breadboards. People send you a KiCad (or similar) design file to review; reading and fixing such a file is a skill hardware/firmware interns are often tested on.</li>
</ul>
<p><strong>What if…?</strong> If you keep a product on a breadboard: contacts oxidise over time (lesson 4.2), long wires pick up noise (lesson 4.4), it cannot be copied, and nobody else can assemble it. If you jump straight to a PCB and skip simulation and the breadboard: a schematic error gets “cast” into copper and fixed with a knife and patch wires. So the right order is: <strong>simulate → breadboard → PCB</strong>.</p>
<p>The whole flow in one picture. Every box is a section of this lesson:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Draw the schematic</span><span class="lz-d">Symbols, wires, labels, ground. Run ERC to catch electrical mistakes.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Assign footprints</span><span class="lz-d">Tie every symbol to the real copper shape of its part.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Place</span><span class="lz-d">Draw the board outline and arrange parts so they are tidy and easy to solder.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Route + ground</span><span class="lz-d">Tracks, vias, and a ground plane on the bottom layer.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Run DRC</span><span class="lz-d">The machine checks gaps, widths, unconnected pins and shorts.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Export and order</span><span class="lz-d">Gerber + drill + parts list go to the board maker.</span></div>
</div>
<p>In this lesson we follow <strong>one small board called TL-1</strong>: a traffic-light board that plugs into an Arduino UNO, with three LEDs (red, yellow, green) each with its own 330 Ω resistor, one push button, and a 5-pin header. It is also the first rung of the course project ladder (traffic light — see lesson 4.3 and Project Milestone 4). All coordinates in the programs are an <em>illustrative layout we made up</em> for TL-1, not a real KiCad drawing.</p>

<h3>1. What KiCad is and what it contains</h3>
<p>KiCad is <em>free, open-source</em> software for designing PCBs (site kicad.org, documentation at docs.kicad.org) that runs on Windows, macOS and Linux. It is a set of small tools opened from one project-manager window. Remember these five tools and you are set:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Project Manager</span><span class="lz-v">The main window: create a project, open the tools below, keep all files in one folder.</span></div>
<div class="lz-layer"><span class="lz-k">Schematic Editor</span><span class="lz-v">Where you draw schematics as in lesson 4.1. Has Annotate (numbering R1, R2…) and ERC (electrical rules check).</span></div>
<div class="lz-layer"><span class="lz-k">Symbol / Footprint Editor</span><span class="lz-v">Draw a new part when the library lacks it: a symbol for the schematic, a footprint for the PCB.</span></div>
<div class="lz-layer"><span class="lz-k">PCB Editor</span><span class="lz-v">Board outline, placement, routing, ground pour, DRC, 3D view.</span></div>
<div class="lz-layer"><span class="lz-k">Gerber Viewer</span><span class="lz-v">Re-open the files you will send to the factory and look at exactly what they will receive.</span></div>
</div>
<p>A KiCad project (version 6 and later) is a few text files in one folder: a project file <code>.kicad_pro</code>, a schematic file <code>.kicad_sch</code>, a board file <code>.kicad_pcb</code>. Because they are text you can put them in git like your Node.js source code — review changes, go back to an older version (see “How it is done at a company”).</p>
<p>The most important point: <strong>the schematic is the source of truth, the PCB is the mechanical drawing of the same circuit</strong>. From the schematic KiCad produces a <em>netlist</em> (a list of nets: which pins must be joined). The PCB Editor reads the netlist and draws a <em>ratsnest</em> (thin straight lines joining pins that must be connected — not real wires yet). Your job is to turn each ratsnest line into a real copper track.</p>

<h3>2. Drawing the TL-1 schematic and running ERC</h3>
<p>↪ Already learned in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">lesson 4.1 — Schematics</a>: symbols, net labels, ground. Here we do it in the order you really work in the Schematic Editor:</p>
<ol>
<li><strong>Place symbols</strong>: R (resistor), LED, push button (switch), 1×5 pin header (connector). KiCad’s default hotkeys are usually <code>A</code> to add a symbol, <code>W</code> to draw a wire, <code>L</code> for a net label, <code>P</code> for a power/ground symbol, <code>E</code> to edit properties (they can differ slightly by version — see Preferences, Hotkeys).</li>
<li><strong>Wire</strong> according to the table below, label each net (R_IN, R_A, GND…) and add ground symbols.</li>
<li><strong>Annotate</strong> (number the parts): the tool assigns R1, R2, R3, D1… so each part has its own name.</li>
<li><strong>ERC</strong> (Electrical Rules Check): the tool scans the schematic for unconnected pins, two power outputs tied together, and power pins nobody supplies.</li>
</ol>
<p>The TL-1 circuit as a connection table (this is also a short netlist):</p>
<table>
<thead><tr><th>Net</th><th>Pins joined together</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>GND</td><td>J1.1 · D1.K · D2.K · D3.K · SW1.2</td><td>Common ground of the whole board</td></tr>
<tr><td>R_IN → R_A</td><td>J1.2 · R1.1 &nbsp;|&nbsp; R1.2 · D1.A</td><td>UNO D2 → R1 → red LED</td></tr>
<tr><td>Y_IN → Y_A</td><td>J1.3 · R2.1 &nbsp;|&nbsp; R2.2 · D2.A</td><td>UNO D3 → R2 → yellow LED</td></tr>
<tr><td>G_IN → G_A</td><td>J1.4 · R3.1 &nbsp;|&nbsp; R3.2 · D3.A</td><td>UNO D4 → R3 → green LED</td></tr>
<tr><td>BTN</td><td>J1.5 · SW1.1</td><td>UNO D5 ↔ button ↔ GND (internal pull-up, lesson 4.4)</td></tr>
</tbody>
</table>
<p>The 330 Ω resistor did not appear from nowhere. Program 01 recomputes it as in lesson 2.4 (assuming a 5 V supply, a 2.0 V LED forward voltage and a wanted current of 10 mA) and picks the nearest standard E12 value that is not smaller. See the output in section 3.</p>
<p><strong>Two classic ERC errors.</strong> (1) “Pin not connected”: you forgot a wire, or the pin is meant to stay empty and then needs a “no connect” flag. (2) “Power input pin not driven by any Power output pins”: a power symbol sits on a net but no pin in the schematic <em>outputs</em> power (the real supply comes from an external connector). The right fix is to attach a PWR_FLAG symbol (a flag saying “this net is supplied”) to that net. Do not switch ERC off to get peace: every warning is a real question.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a clean ERC does not mean a correct circuit.</strong> ERC only checks general electrical rules. It does not know that you wanted the red LED on D2 rather than D3, and it does not know that you wired an LED backwards. After ERC you still read the schematic with the five steps from lesson 4.1 and, ideally, simulate it (lesson 4.3) before moving to the PCB.</p></div>

<h3>3. Assigning footprints: the symbol is a name, the footprint is a real address</h3>
<p><strong>Everyday picture.</strong> A symbol is like a <em>name in your phone’s contacts</em>: it says “who” and “who is connected to whom”. A footprint is like a <em>house address and size</em>: where on the map, where the door is. The contact says “Mr A” but if you put the wrong address the letter goes to the wrong house. On a PCB, if the footprint is wrong the real part will <em>not fit</em> the holes.</p>
<p>A footprint is the shape of copper and holes a part will stand on: the <em>pads</em> (copper patches to solder a pin to), the drill holes, the silkscreen outline and the keep-out area around the part. Footprints are named like <code>Library:Name</code>, for example <code>LED_THT:LED_D5.0mm</code>. Two kinds you meet most:</p>
<div class="kv-grid">
<div class="kv"><span class="k">THT (through-hole)</span><span class="v">Pins go through holes and are soldered on the back. Easy to hand-solder, good for learning: “long-leg” resistors, 5 mm LEDs, 2.54 mm headers.</span></div>
<div class="kv"><span class="k">SMD (surface-mount)</span><span class="v">Tiny parts soldered onto pads, no drilling. Metric size code: 1608 means 1.6 × 0.8 mm. Common in real products.</span></div>
</div>
<p>Program 01 does the job of the “assign footprints” step: it checks that every part has a footprint and that <em>the number of symbol pins matches the number of footprint pads</em>. The first run deliberately has two mistakes — D3 was forgotten and the 5-pin header got a 4-pad footprint. The second run is fixed, then prints the BOM (Bill of Materials — which parts and how many) and computes the LED resistor:</p>
<pre><code class="language-c">typedef struct {
  const char *ref;        // reference designator on the schematic
  int sym_pins;           // pins of the symbol
  const char *footprint;  // assigned footprint name
  int fp_pads;            // pads of the footprint
} Part;
if (p-&gt;footprint[0] == '&#92;0')   // not assigned yet
  return 0;
if (p-&gt;sym_pins &gt; p-&gt;fp_pads)  // symbol has a pin the footprint lacks
  return 0;</code></pre>
<div class="out">== Lan 1: gan footprint co sai sot
ref  value  pins  pads  footprint
R1   330    2     2     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
R2   330    2     2     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
R3   330    2     2     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
D1   RED    2     2     LED_THT:LED_D5.0mm
D2   YELLOW 2     2     LED_THT:LED_D5.0mm
D3   GREEN  2     0     (trong)   &lt;-- LOI: CHUA gan footprint
J1   HDR5   5     4     Connector_PinHeader_2.54mm:PinHeader_1x04_P2.54mm_Vertical   &lt;-- LOI: symbol co pin 5 nhung footprint chi co 4 pad
-&gt; 2 loi
…
== BOM (gom theo value + footprint)
3 x 330    R1,R2,R3     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
1 x RED    D1           LED_THT:LED_D5.0mm
1 x YELLOW D2           LED_THT:LED_D5.0mm
1 x GREEN  D3           LED_THT:LED_D5.0mm
1 x HDR5   J1           Connector_PinHeader_2.54mm:PinHeader_1x05_P2.54mm_Vertical

== Dien tro LED (gia dinh: Vcc=5.0 V, Vf=2.0 V, I=10 mA)
R tinh duoc = 300 ohm; chon E12 gan nhat khong nho hon = 330 ohm
Dong thuc te = 9.09 mA; cong suat tren dien tro = 27.3 mW</div>
<div class="callout ok"><p><strong>Reading the output labels.</strong> The programs print their messages in Vietnamese without diacritics on purpose (the same strings a Vietnamese user of the tool would see), and they stay identical in the English and Vietnamese versions of this lesson. Short glossary used by programs 01, 05, 06, 07 and the Wokwi sketch: <code>loi</code> = error (<code>-&gt; 2 loi</code> = 2 errors); <code>CHUA gan footprint</code> = footprint NOT assigned yet; <code>(trong)</code> = empty; <code>ho</code> = clearance (the gap between two things); <code>rong</code> = width; <code>vong dong</code> = annular ring; <code>mep</code> = board edge; <code>quy tac gia dinh</code> = assumed rules; <code>MISSING … dao roi nhau</code> = pins of that net still sit on separate “islands”, so <code>con N ket noi chua di day</code> = N connections still not routed; <code>chua noi</code> = not routed (open); <code>chap</code> = short (two nets touching); <code>(sach)</code> = clean; <code>NUT: NHAN</code>/<code>NHA</code> = button pressed/released.</p></div>
<p>The model is simpler than real KiCad (KiCad also matches pin names), but the idea is the same. Read the last line: the real current is about 9 mA, bright enough and below the 20 mA limit you read in lessons 2.4/2.5. The numbers 300 Ω → 330 Ω and 9.09 mA are an <em>example with assumptions</em> from the header line, not the data of one specific LED: real LEDs have different forward voltages by colour and part number.</p>

<h3>3b. The biggest footprint trap: units and pin pitch</h3>
<p>Most pin-header boards use a <strong>2.54 mm pin pitch</strong>, which is exactly 100 mil (1 mil = one thousandth of an inch; 1 inch = exactly 25.4 mm). If someone types a footprint with a 2.5 mm pitch “to be close enough”, each step is off by only 0.04 mm — sounds like nothing, but it <em>adds up</em> along the row. Program 02 computes it for a DIP-28 chip (two rows of 14 pins, like a through-hole ATmega328P):</p>
<div class="out">== Ma kich thuoc SMD kieu metric: 4 chu so = dai x rong, don vi 0.1 mm
metric 1005 -&gt; 1.0 mm x 0.5 mm
metric 1608 -&gt; 1.6 mm x 0.8 mm
metric 3216 -&gt; 3.2 mm x 1.6 mm

== DIP-28 hai hang chan, lap vao footprint co buoc chan SAI
(gia dinh vi du: lo khoan 1.0 mm, chan linh kien 0.5 mm =&gt; du 0.25 mm moi phia)
buoc footprint 2.54 mm: chan thu 14 lech 0.00 mm -&gt; CAM DUOC
buoc footprint 2.50 mm: chan thu 14 lech 0.52 mm -&gt; KHONG CAM DUOC
buoc footprint 2.00 mm: chan thu 14 lech 7.02 mm -&gt; KHONG CAM DUOC</div>
<p>Pin 14 is 0.52 mm off from the hole on the board, more than the 0.25 mm slack of our example assumption (1.0 mm hole, 0.5 mm part pin), so the chip cannot be pushed in. You only find out once the boards are in your hands.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a footprint that looks right but has the wrong pitch or pin order.</strong> How to avoid it: (1) always take footprints from KiCad’s official libraries or from the part maker; (2) open the mechanical drawing in the datasheet (lesson 2.5) and re-measure pitch and pin diameter; (3) the same package type with a different part number can still have a different pin order (for example the TO-92 package of two different transistors), so always check the pinout of <em>the exact part you bought</em>; (4) <strong>print the footprint on paper at 1:1</strong> and lay the real part on it before ordering.</p></div>
<p><strong>A named real case: Mars Climate Orbiter (1999).</strong> NASA lost this probe when it reached Mars. NASA’s investigation named the root cause as one team using imperial units (pound-force seconds) for thruster impulse data while other software expected metric units (newton seconds). Both sides computed correctly — they just used <em>different units</em>. A 2.5 mm versus 2.54 mm footprint is the same kind of error in small: each place looks right, assembled together it fails. Lesson: write the unit in every table and every rule, and cross-check before “casting” anything you cannot change. (Source: NASA’s Mars Climate Orbiter mission overview page.)</p>

<h3>4. Placement: board outline, layers and where parts go</h3>
<p>Once footprints are chosen you press “Update PCB from Schematic” (the default hotkey is usually F8) and KiCad drops all parts into the PCB Editor with the ratsnest. The first job is to draw the <strong>board outline</strong> on the Edge.Cuts layer: a 40 × 24 mm rectangle for TL-1. Then place the parts.</p>
<p>A two-layer board is a “layer cake”. Understanding the cake explains the names F.Cu and B.Cu:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">F.Silkscreen (front silkscreen)</span><span class="lz-v">White print: part names, outlines, polarity marks. For humans only.</span></div>
<div class="lz-layer"><span class="lz-k">F.Mask (solder mask)</span><span class="lz-v">Usually green paint covering copper, open only at the pads so solder sticks there.</span></div>
<div class="lz-layer"><span class="lz-k">F.Cu (front copper)</span><span class="lz-v">Tracks and pads on the top side.</span></div>
<div class="lz-layer"><span class="lz-k">FR-4 core (insulating board)</span><span class="lz-v">Glass fibre soaked in epoxy resin; a common total thickness is 1.6 mm.</span></div>
<div class="lz-layer"><span class="lz-k">B.Cu (back copper)</span><span class="lz-v">For TL-1: the ground plane (section 6) and a few detours when needed.</span></div>
<div class="lz-layer"><span class="lz-k">B.Mask, B.Silkscreen</span><span class="lz-v">Solder mask and silkscreen on the back.</span></div>
</div>
<p>Recall lesson 0.1: chips are made with photolithography — project an image through a stencil onto a resist layer, then etch. PCBs follow the same spirit at a much larger scale: a fully copper-clad board is coated with a light-sensitive layer, the track image is projected, and the extra copper is etched away, leaving only the tracks you drew. And since the machine will follow your file <em>to the micrometre</em>, the design has to be right first.</p>
<p>A few placement rules that are easy to remember:</p>
<ul>
<li><strong>Connectors at the board edge</strong> (J1 on the left edge of TL-1) so cables do not get in the way.</li>
<li><strong>Parts of one function close together</strong>: an LED and its resistor in one row, to keep tracks short.</li>
<li><strong>A 100 nF bypass capacitor right at the chip’s power pin</strong> (section 6b). TL-1 has no chip yet, but on a board with an ATmega328P or ESP32 this is rule number one.</li>
<li><strong>Leave room for the person soldering</strong> (the iron must reach every pin), for mounting holes and for plugging connectors.</li>
<li><strong>Place on a grid</strong> (for example 1.27 mm or 2.54 mm) so pins line up and routing is easier.</li>
</ul>

<h3>5. Routing: tracks, vias and width</h3>
<p>Routing means turning each ratsnest line into a copper track. In the PCB Editor press <code>X</code> (default) and click from one pad to the next; press <code>V</code> while routing to switch to the other layer through a <strong>via</strong> (a small plated hole that joins the copper layers). While you route, KiCad’s interactive router steers around anything on a different net.</p>
<p>Basic rules:</p>
<ul>
<li><strong>Short, straight, few vias.</strong> Every via is one more place to fail and one more stub of wire.</li>
<li><strong>Turn at 45°</strong> instead of 90° when routing by hand: tidier and easier to check. (For a slow circuit like TL-1 a right angle does no electrical harm, but 45° is the common habit.)</li>
<li><strong>Power and ground tracks wider than signal tracks</strong> because they carry more current.</li>
<li><strong>Avoid long parallel runs</strong> between a sensitive signal (ADC) and a fast-changing current (motor, relay): or it “picks up noise” like the floating pin in lesson 4.4.</li>
</ul>
<p><strong>How wide is wide enough?</strong> A copper track is a very thin, flat wire. Its resistance is R = ρ·L / (w·t) (ρ: resistivity of copper; L, w, t: length, width, thickness), and it warms up when current flows. A rule of thumb often quoted from the IPC-2221 standard for outer copper is I = 0.048 · ΔT^0.44 · A^0.725 (A is the cross-section in square mils, ΔT the allowed temperature rise in °C). Program 03 computes both for 35 µm copper (the common “1 oz” type) allowing a 10 °C rise:</p>
<pre><code class="language-c">// I = 0.048 * dT^0.44 * A^0.725 (A in square mils, outer layer)
double a_mil2 = (w_mm / MIL) * (t_um / 1000.0 / MIL);
return 0.048 * pow(dT, 0.44) * pow(a_mil2, 0.725);
// R = rho * L / (w * t)
return RHO * (l_mm * 1e-3) / ((w_mm * 1e-3) * (t_um * 1e-6));</code></pre>
<div class="out">== Duong mach dong 35 um (1 oz), lop ngoai, cho phep nong len 10 do C
rong(mm)   I toi da (A)   R tren 100 mm (mohm)
0.15       0.60           320.0             
0.25       0.88           192.0             
0.50       1.45           96.0              
1.00       2.39           48.0              
2.00       3.95           24.0              </div>
<p>Read this table as a sense of proportion, not absolute numbers: a 0.25 mm track is comfortable for a few hundred mA of signal; for an ampere or more you need roughly half a millimetre or wider. The formula is an approximation; the real result also depends on inner/outer layer, airflow, thicker or thinner copper; for important boards use the board maker’s calculator and leave margin.</p>
<p>One more consequence: a track also has resistance, so <em>it drops voltage</em>. A 200 mA current (say a small relay switching on) flowing through a 100 mm, 0.25 mm-wide ground track drops 38.4 mV — not much, but enough to see in the next section.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the default width for every track.</strong> KiCad’s default width is small and safe for signals, not for power. Create a “net class” (a group of nets with its own rules) for power nets and give it a larger width, so each time you route KiCad picks the right width by itself. Do not wait until a power track gets hot to find out.</p></div>

<h3>6. The ground plane: one sheet of copper instead of dozens of wires</h3>
<p><strong>Everyday picture.</strong> Think of the way home for a whole neighbourhood. Option one: each house has its own small footpath, and they all merge into one narrow alley — at rush hour it jams. Option two: the whole area has one <em>wide square</em> and everybody walks straight across it. A ground plane is that square: a wide area of copper tied to GND, covering most of the bottom side of the board.</p>
<p>Why it is worth it:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Very low resistance</div><div class="lz-nsub">Wide copper ⇒ large cross-section ⇒ ground voltage drop is almost zero (numbers below).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ground is everywhere</div><div class="lz-nsub">A part’s ground pin just needs a via or a through-hole pad touching the copper; no wiring pin by pin.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Short return path</div><div class="lz-nsub">Every signal current has its return path directly underneath, so current loops are small and pick up little noise.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Shielding and heat spreading</div><div class="lz-nsub">The copper acts like a shield over signals and helps spread heat.</div></div></div>
</div>
<p>Compare with numbers (same program 03, same 200 mA assumption, 100 mm run):</p>
<div class="out">== Day mass 100 mm: dong hoi 200 mA (vi du: dong co/relay nho bat len)
day 0.25 mm      : R =  192.0 mohm -&gt; sut ap  38.40 mV
day 1.00 mm      : R =   48.0 mohm -&gt; sut ap   9.60 mV
mat phang ~30 mm : R =   1.60 mohm -&gt; sut ap  0.320 mV  (mo hinh: dai dong rong 30 mm)

== Neu ADC 10 bit tham chieu 5 V: 1 LSB = 4.88 mV
sut ap mass 0.25 mm / 1 LSB = 7.9 LSB</div>
<p>The 0.25 mm ground wire drops almost 8 steps of a 10-bit ADC (1 LSB ≈ 4.88 mV at a 5 V reference — lesson 3.6): your sensor <em>drifts 8 steps</em> just because a relay switched on. A ground plane (crudely modelled as a 30 mm-wide copper strip) cuts the drop to a level you cannot measure. That is why many boards with sensitive sensors dedicate a whole layer to ground.</p>
<p><strong>How to do it in KiCad.</strong> Pick the “Add filled zone” tool, choose layer B.Cu and net GND, draw a frame around the whole board, then “Fill all zones” (default hotkey usually <code>B</code>). KiCad leaves gaps around every track and pad on other nets by itself. For GND pads KiCad joins the pad to the pour with a few thin “spokes” called <strong>thermal relief</strong>: if a pad were fused to the whole sheet of copper, the sheet would suck away all the heat and the iron could not warm the solder — the thin spokes limit that.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a poured copper area is not necessarily connected.</strong> Tracks can cut the copper into “islands” joined to nothing (islands). A GND pad on such an island looks connected but actually floats. How to avoid it: after pouring, run DRC (section 7) to check “unconnected items”; avoid a long row of tracks cutting across the whole plane; and look by eye for isolated GND pads.</p></div>

<h3>6b. The bypass capacitor must sit close: wires have inductance</h3>
<p>Recall lesson 2.2: a 100 nF capacitor beside a chip’s power pin keeps the supply steady when the chip suddenly draws a large current. But “beside” must really mean <em>close</em>. Every millimetre of track has a little inductance L (about 1 nH — nanohenry — per mm is a common rule of thumb, treated here as an assumption), and inductance causes a voltage drop V = L·di/dt when current changes fast. Program 04 tries an example assumption: the chip draws an extra 50 mA in 5 ns:</p>
<div class="out">== Gia dinh: 1.0 nH/mm, di = 50 mA trong 5 ns (vong di + ve = 2 x chieu dai)
tu cach chan   L vong (nH)  sut ap (V)  
2              4.0          0.040       
5              10.0         0.100       
10             20.0         0.200       
25             50.0         0.500       
50             100.0        1.000       </div>
<p>A capacitor 50 mm from the pin drops 1 V — close to browning out the chip, which can reset in strange ways. At 2 mm the drop is about 0.04 V. Lesson: <strong>place the bypass capacitor next to the power pin first, then worry about everything else</strong>; the track from the capacitor to the power pin and to ground must be as short as possible. (The numbers above are assumed examples, not measured on a real board.)</p>

<h3>7. Running DRC: the machine checks geometry, and what it does not know</h3>
<p>There are two different checks; do not mix them up:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">ERC</span><span class="lz-t">On the schematic</span><span class="lz-d">Open pins? Two power outputs tied? A power pin nobody supplies?</span></div>
<div class="lz-step"><span class="lz-k">DRC</span><span class="lz-t">On the PCB</span><span class="lz-d">Gaps, widths, annular ring, edge distance, unconnected pins, shorts.</span></div>
<div class="lz-step"><span class="lz-k">Human eyes</span><span class="lz-t">Manual review</span><span class="lz-d">LED polarity, pin order, units, 1:1 paper print, 3D view, ask someone else.</span></div>
</div>
<p><strong>DRC</strong> (Design Rules Check) compares the drawing against a rule set: minimum gap between two things on different nets, minimum track width, annular ring (the copper left around a drilled hole), distance to the board edge, unconnected pins, two nets touching, overlapping parts. <strong>The rules come from the capabilities of the board maker you choose</strong>: they publish the narrowest track, the smallest gap and the smallest hole they can make. Program 05 below uses an <em>assumed example</em> rule set (width ≥ 0.20 mm, gap ≥ 0.20 mm, annular ring ≥ 0.15 mm, edge distance ≥ 0.30 mm) and runs on TL-1 twice: the correct board, then a copy with four kinds of mistakes planted on purpose:</p>
<pre><code class="language-c">// real gap between two tracks of different nets
double g = seg_seg(&amp;T[i], &amp;T[j]) - T[i].w / 2 - T[j].w / 2;
if (g &lt; MIN_CLR) loi++;   // smaller than the rule =&gt; report</code></pre>
<div class="out">== DRC: ban dung (TL-1)
-&gt; 0 loi (quy tac gia dinh: rong&gt;=0.20, ho&gt;=0.20, vong dong&gt;=0.15, mep&gt;=0.30 mm)

== DRC: ban co loi co y
[WIDTH]     T0 (R_IN): rong 0.100 mm &lt; toi thieu 0.200 mm
[RING]      D1.A: vong dong 0.050 mm &lt; 0.150 mm
[CLEARANCE] T1 (R_A) &lt;-&gt; T11 (Y_A): ho 0.050 mm &lt; 0.200 mm
[CLEARANCE] T11 (Y_A) &lt;-&gt; R1.2 (R_A): ho -0.133 mm &lt; 0.200 mm
[CLEARANCE] T11 (Y_A) &lt;-&gt; D1.A (R_A): ho 0.019 mm &lt; 0.200 mm
[EDGE]      J1.1: cach mep board 0.150 mm &lt; 0.300 mm
-&gt; 6 loi (quy tac gia dinh: rong&gt;=0.20, ho&gt;=0.20, vong dong&gt;=0.15, mep&gt;=0.30 mm)
</div>
<p>Read the error lines: a track that is too thin; an annular ring at D1.A of only 0.05 mm (the drill is almost as big as the pad). The ring is computed as <strong>ring = (pad Ø − drill Ø) / 2</strong>: the sample board’s D1.A pad has Ø 1.8 mm and the hole was drilled at Ø 1.7 mm, so (1.8 − 1.7) / 2 = 0.05 mm, well under the 0.15 mm rule (the healthy pads use a 1.0 mm drill: (1.8 − 1.0) / 2 = 0.40 mm); a stray track running close to a different net (nearly touching, even overlapping pad R1.2: a <em>negative</em> gap means the two things overlap); and pad J1.1 so close to the edge that the router can break it off.</p>
<p>The most dangerous errors are <strong>connection</strong> errors: a missing connection or two nets shorted. Program 06 mimics how KiCad checks this using a “group the islands” algorithm (union-find): give each pad and each track a node, join whatever touches, and then see whether pins of one net all sit in the same “island”:</p>
<pre><code class="language-c">static int tim(int a) { while (cha[a] != a) a = cha[a] = cha[cha[a]]; return a; }   // find the "island"
static void hop(int a, int b) { cha[tim(a)] = tim(b); }                               // join two islands</code></pre>
<div class="out">== 1) Vua 'Update PCB from Schematic': chua co duong mach
MISSING  net GND  : 5 chan, 5 dao roi nhau -&gt; con 4 ket noi chua di day
MISSING  net R_IN : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net R_A  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net Y_IN : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net Y_A  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net G_IN : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net G_A  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net BTN  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
-&gt; chua noi: 11, chap: 0

== 2) Da di day tin hieu, chua do mat phang mass
MISSING  net GND  : 5 chan, 5 dao roi nhau -&gt; con 4 ket noi chua di day
-&gt; chua noi: 4, chap: 0

== 3) Da do mat phang mass GND (zone fill)
-&gt; chua noi: 0, chap: 0   (sach)

== 4) Lo tay ve them mot duong doc giua hai dong LED
SHORT    R1.2 (R_A) cham R2.2 (Y_A)
SHORT    R1.2 (R_A) cham D2.A (Y_A)
SHORT    R2.2 (Y_A) cham D1.A (R_A)
SHORT    D1.A (R_A) cham D2.A (Y_A)
-&gt; chua noi: 0, chap: 4
</div>
<p>The four states are four real moments when making a PCB: just updated from the schematic (11 connections not routed), signal tracks routed but GND still has 4 connections waiting for the ground plane, clean after the pour, and finally a stray track accidentally joins two LED rows — the tool flags the short at once.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a “green DRC” is not “a working circuit”.</strong> DRC only checks geometry against rules. It does not know that you put the LED in backwards, that you assigned a footprint with the wrong pitch, or that the 330 Ω resistor should have been 3.3 kΩ. The rule before ordering: <em>clean DRC + clean ERC + someone else reviews the schematic + a 1:1 print + re-read the logic-level table (lesson 4.4)</em>.</p></div>
<div class="callout warn"><p><strong>Safety before ordering a board with unusual power.</strong> TL-1 only uses 5 V from USB, so it is safe. But if one day you design a board with 220 V mains (relay, switch-mode supply): <strong>do not design it and plug it in by yourself without a qualified person guiding you.</strong> The spacing between the 220 V part and the low-voltage part has its own safety standards, which an ordinary DRC does not know. Use a ready-made isolated relay module or only simulate. A LiPo-powered board needs a protection circuit; a bare board needs care with static (touch a grounded metal case before handling chips).</p></div>

<h3>8. Exporting Gerber and ordering the board</h3>
<p>When DRC is clean you export a set of files to send to the board maker (usually a website that takes online orders; for example services like JLCPCB, PCBWay, OSH Park). A set consists of:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gerber — one file per layer</div><div class="lz-nsub">Top copper, bottom copper, solder mask, silkscreen, board outline. Format name RS-274X: a text file of drawing commands.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Drill file</div><div class="lz-nsub">Position and diameter of every hole, usually Excellon style.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">BOM (bill of materials)</div><div class="lz-nsub">Needed only if the maker also solders parts for you, or for you to buy parts yourself.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pick-and-place (component position) file</div><div class="lz-nsub">Coordinates and rotation of each part so a machine can place it, if there is an SMD assembly service.</div></div></div>
</div>
<p>Gerber sounds mysterious but it is really <em>a text file of drawing commands</em>: “pick a pen 0.25 mm thick; lift the pen to here; lower it and draw to there; stamp a round dot at this place”. Program 07 writes a Gerber for TL-1’s top copper and board outline, then <em>reads the same file back</em> and draws it in text (O = pad, dashes = tracks, # = outline):</p>
<div class="out">== Tep lop dong tren (F.Cu): 12 dong dau
G04 TL-1 lop dong tren (F.Cu), demo*
%FSLAX46Y46*%
%MOMM*%
%ADD10C,0.250000*%
%ADD11C,1.800000*%
%ADD12C,1.700000*%
G01*
%LPD*%
D10*
X3000000Y6540000D02*
X9000000Y6540000D01*
X19160000Y6540000D02*
...
== Tep Edge.Cuts
G04 Edge.Cuts, demo*
%FSLAX46Y46*%
%MOMM*%
%ADD10C,0.050000*%
G01*
D10*
X0Y0D02*
X40000000Y0D01*
X40000000Y24000000D01*
X0Y24000000D01*
X0Y0D01*
M02*

== Doc lai 2 tep va ve bang chu (1 ky tu = 0.5 mm ngang x 1 mm doc; O = pad, - | / &#92; = duong mach, # = vien)
#################################################################################
#                                                                               #
#                                                                               #
#    OO                                                                         #
#    OO                                                                         #
#                                                                               #
#   OOOO--------OOOO                 OOO--------OOOO OOOO                       #
#                                                                               #
#    OO                                                                         #
#    OO----&#92;&#92;                                                                   #
#           &#92;&#92;&#92;                                                                 #
#   OOOO--|   &#92;&#92;&#92;                                                               #
#         |     OOOO                 OOO--------OOOO OOOO                       #
#    OO   |                                                                     #
#   OOOO  |                                                                     #
#     |   |                                                                     #
#     |   |                                                                     #
#     |   |                                                                     #
#     |   ------OOOO                 OOO--------OOOO OOOO                       #
#     |                                                                         #
#     |        OO          OO                                                   #
#     ---------OO          OO                                                   #
#                                                                               #
#                                                                               #
#################################################################################
so duong mach: 11, so pad: 19</div>
<p>Look at the top of the file. <code>%FSLAX46Y46*%</code> declares the number format (coordinates as integers with 6 decimal digits); <code>%MOMM*%</code>: units are mm; <code>%ADD10C,0.250000*%</code>: defines “pen” number D10, round, 0.25 mm in diameter; <code>D02</code> lifts the pen and moves, <code>D01</code> lowers it and draws a line, <code>D03</code> stamps one dot (used for pads); <code>M02*</code> ends the file. Note the coordinates: 3 mm is written <code>3000000</code> because the integer is mm times one million. A real file from KiCad carries many more attributes, but the core is exactly this.</p>
<p>The last step before sending: open the exported Gerber set in KiCad’s <strong>Gerber Viewer</strong> (or another Gerber viewer) and look at each layer. This checks “what the factory will receive”, not “what I think I sent”. The board maker also runs a manufacturability check (DFM — Design for Manufacturing) on your files and usually reports anything they cannot build; minimum order size, lead time and price differ from place to place and from time to time, so look at their page and do not trust any article’s fixed figure.</p>
<p><strong>When the boards arrive:</strong> (1) look by eye for scratches or broken tracks; (2) use a multimeter to check continuity between a few known points (lessons 1.5, 4.2) and check that GND is not shorted to 5 V <em>before</em> soldering anything; (3) solder low parts first, tall parts last (resistors, then LEDs, then connectors) — soldering-iron safety as in lesson 4.2; (4) power up and run a program that tests everything (<em>bring-up</em>, see 🔌 below).</p>
<p><strong>And if it is wrong?</strong> Real products always have “revisions” (versions of the drawing): rev A, rev B… because the first try is rarely perfect. A small fault on a printed board can be patched with a knife that cuts a track or a <em>bodge wire</em> (one extra soldered wire), but that is a temporary way to live. Lesson 4.1 told a story about the Raspberry Pi 4 where two configuration pins shared one resistor — a schematic mistake that had to be fixed on a later board. In other words: careful review before ordering is always cheaper.</p>
<div class="callout ok"><p><strong>No hardware yet? You can still learn this whole lesson.</strong> KiCad is free, installs on a Mac or Windows PC, and needs no account (download from the official site kicad.org). Draw TL-1 up to exporting Gerber and look at it in the Gerber Viewer — no need to order. Ordering a real board is just an extra step when you are ready. You can simulate the TL-1 circuit on Wokwi (section 🔌).</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>A PCB is a physical thing, so there is no “copper simulator” in the browser; we check it three ways: programs 05–07 above (DRC, connectivity, Gerber), KiCad on your own computer, and a simulation of TL-1’s <em>circuit + firmware</em> on Wokwi. Wokwi runs a new project without logging in.</p>
<p><strong>(a) Wokwi — TL-1 bring-up.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, add three LEDs (red, yellow, green), three 330 Ω resistors and one push button, and wire them exactly as the PCB connection table says:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>R1 (330 Ω)</td><td>end 1</td><td>⇒ UNO pin 2</td></tr>
<tr><td>R1</td><td>end 2</td><td>⇒ red LED, pin A (anode)</td></tr>
<tr><td>Red LED</td><td>pin C (cathode)</td><td>⇒ GND</td></tr>
<tr><td>R2 (330 Ω) → yellow LED</td><td>end 1 / A / C</td><td>⇒ UNO pin 3 / R2 end 2 / GND</td></tr>
<tr><td>R3 (330 Ω) → green LED</td><td>end 1 / A / C</td><td>⇒ UNO pin 4 / R3 end 2 / GND</td></tr>
<tr><td>Push button</td><td>one left-hand pin (1.l)</td><td>⇒ UNO pin 5</td></tr>
<tr><td>Push button</td><td>the other left-hand pin (2.l)</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Paste the sketch below into Wokwi (it is also the file <code>08-wokwi-bringup.ino</code> in the run folder), press Start and open the Serial Monitor:</p>
<pre><code class="language-cpp">const int PIN_LED[3] = {2, 3, 4};   // red, yellow, green LEDs
const int PIN_NUT = 5;              // button between D5 and GND

void setup() {
  Serial.begin(9600);
  for (int i = 0; i &lt; 3; i++) pinMode(PIN_LED[i], OUTPUT);
  pinMode(PIN_NUT, INPUT_PULLUP);   // internal pull-up: released = 1, pressed = 0
  for (int i = 0; i &lt; 3; i++) {     // test each LED: wiring/solder faults show up here
    digitalWrite(PIN_LED[i], HIGH); delay(300);
    digitalWrite(PIN_LED[i], LOW);
  }
  Serial.println("TL-1 bring-up: 3 LED OK?");
}

int truoc = HIGH;
void loop() {
  int nay = digitalRead(PIN_NUT);
  if (nay != truoc) {               // report only on change
    Serial.println(nay == LOW ? "NUT: NHAN" : "NUT: NHA");
    for (int i = 0; i &lt; 3; i++) digitalWrite(PIN_LED[i], nay == LOW ? HIGH : LOW);
    truoc = nay;
  }
  delay(20);
}</code></pre>
<p><strong>You will see:</strong> at first the three LEDs light one by one for 0.3 s (red, yellow, green) then go off; the Serial Monitor prints <code>TL-1 bring-up: 3 LED OK?</code>. Hold the button: all three LEDs light together and it prints <code>NUT: NHAN</code>; release: the LEDs go off and it prints <code>NUT: NHA</code>. (Pin names such as “1.l” and “A/C” may differ a little by Wokwi version — hover over a pin in the part to see its name.) This program mimics what <em>bring-up</em> is in real life: switch on one thing at a time when a new board arrives, so soldering or wiring faults show up one place at a time. The logic matches the button/LED demo in lesson 4.3 and the internal pull-up of lesson 4.4; (this part runs on Wokwi/a real board — see 🔌).</p>
<p><strong>(b) Falstad — LED resistor.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>, build a 5 V source feeding a 330 Ω resistor then an LED to ground. <strong>You will see</strong> a current near 9 mA (matching the 9.09 mA of program 01, but possibly a little different because Falstad’s LED model differs from our assumed Vf = 2.0 V). Change the resistor to 33 Ω and watch: the current rises almost tenfold, beyond the LED’s limit — that is “what if I drop the current-limiting resistor”.</p>
<p><strong>(c) KiCad — make the real TL-1.</strong> Install KiCad from <a href="https://www.kicad.org/" target="_blank" rel="noopener">kicad.org</a>, create a new project called TL-1, then follow the order: draw the schematic from the table in section 2 → Annotate → ERC → assign footprints as in the BOM table of section 3 → Update PCB from Schematic → draw a 40 × 24 mm outline on Edge.Cuts → place parts → route → pour a GND zone on B.Cu → DRC → export Gerber and open it in the Gerber Viewer. Menu names may differ by version; step-by-step documentation is at docs.kicad.org.</p>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>). From the project root folder:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-4-5-pcb-kicad/05-drc chay/emb-4-5-pcb-kicad/05-drc.c -lm
./chay/emb-4-5-pcb-kicad/05-drc</code></pre>
<p>Do the same for <code>01-gan-footprint</code>, <code>02-don-vi-buoc-chan</code>, <code>03-day-dan</code>, <code>04-tu-bypass</code>, <code>06-noi-thong</code>, <code>07-gerber</code> (change the file name). The results must match the output blocks above. Try “what if…”: in <code>05-drc.c</code> set <code>MIN_CLR</code> to 0.10 and see which errors disappear; in <code>04-tu-bypass.c</code> change <code>nh_moi_mm</code> or <code>dt</code>; in <code>06-noi-thong.c</code> change the stray track’s coordinates so it joins two other nets.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Process:</strong> schematic → schematic review (lessons 4.1/4.4) → placement → layout review → routing → DRC → final review → export → order prototypes. Every review is done by someone <em>other than</em> the person who drew it, because we are poor at seeing our own mistakes.</li>
<li><strong>Rules from the board maker:</strong> the DRC rule set is taken from the capability table of the maker who will build the board; the same design with a different maker may need different rules.</li>
<li><strong>Version control:</strong> KiCad files are text, so they go into git, with a tag for each revision sent out; the drawing that was sent and the one being edited must never get mixed up.</li>
<li><strong>Standards:</strong> companies often use IPC standards (for example IPC-2221 is the generic standard for PCB design) as a reference for widths and gaps; mass production adds DFM/DFT checks (design for manufacturing / for test) and leaves test points for the test fixture.</li>
<li><strong>Testing:</strong> bring-up goes in order: continuity checks, measure the supply with no chips fitted, then power on with a current limit, and only then load firmware (lesson 5.4). Bring-up firmware exercises one peripheral at a time.</li>
<li><strong>At student level:</strong> every group project has a shared “pre-order checklist”: ERC/DRC clean, BOM matches footprints, 1:1 print tried, units written down, someone else reviewed, looked at in the Gerber Viewer.</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>“Why does a board have a ground plane?”</strong> — Very low resistance so the ground drop is small (it does not shift the ADC), short return paths so less noise, and tidy routing because a ground pin just touches the copper. A good answer adds: check for unconnected islands, and avoid cutting the plane with long tracks.</li>
<li><strong>“Is a clean DRC enough to send the board to be made?”</strong> — No. DRC only checks geometry against rules. You still need ERC, someone else reviewing the schematic, checking footprints against datasheets (pitch, pin order, polarity), looking at it in a Gerber viewer, and often a 1:1 print.</li>
<li><strong>“Where do you put the bypass capacitor, and why?”</strong> — Right next to the chip’s power pin, with the tracks to the power pin and to ground as short as possible, because a wire has inductance so V = L·di/dt drops when the chip draws fast-changing current; the further the capacitor, the less it helps.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Earlier lessons: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1 — Schematics</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">4.2 — Breadboard and soldering</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3 — Simulating before building</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 — Logic levels</a>.</li>
<li>Next: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-6-lab">4.6 — Chapter 4 lab + Project Milestone 4</a> (bring this flow into your own project); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 — From source code to silicon</a> (loading firmware onto a new board).</li>
<li>Needed background: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 — Capacitors</a> (bypass), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4 — LEDs and current-limiting resistors</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5 — Reading a datasheet</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4 — Common ground</a>.</li>
<li>↪ Already learned in IOT102 3.1 and 11.3: <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">breadboard and the first circuit</a>; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">build, test and defend the project</a> — this lesson goes further: turning a project circuit into a fixed board.</li>
<li>Other course: <a href="/courses/debug-co-phuong-phap">Methodical debugging</a> — when a new board does not work, measure first, guess later.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-gan-footprint.c</code>. Find the two LOI lines in the first run and say in words why each error would ruin a real board.</li>
<li>Open <code>05-drc.c</code>, change <code>MIN_CLR</code> to <code>0.04</code> and run again. Which errors stay and which vanish? Explain why loosening the rule removes errors without making the board any safer.</li>
<li>Open <code>06-noi-thong.c</code>, put <code>//</code> in front of the line that adds the “stray track” (the line containing <code>T[nt++]</code>) and run again. What does state 4 report?</li>
<li>Open <code>layout.h</code>, change <code>BOARD_W</code> to <code>26.0</code>, run <code>07-gerber</code> again and look at the outline. Which pads spill outside it?</li>
<li>On Wokwi, build the table in 🔌 (a), paste the sketch and watch the Serial Monitor while pressing the button.</li>
</ol>
<p><strong>Done when:</strong> (a) step 1: the first run prints <code>-&gt; 2 loi</code> and the second prints <code>-&gt; 0 loi</code>; (b) step 2: the faulty board now shows only <code>-&gt; 5 loi</code> (the “T1 &lt;-&gt; T11” line is gone; the R1.2 and D1.A lines remain); (c) step 3: state 4 prints <code>-&gt; chua noi: 0, chap: 0   (sach)</code> and no SHORT line remains; (d) step 4: the three pads D1.K, D2.K, D3.K (x = 27.54 mm) lie outside the new outline, just right of the <code>#</code> character; (e) step 5: the Serial Monitor prints <code>TL-1 bring-up: 3 LED OK?</code> at the start, then <code>NUT: NHAN</code>/<code>NUT: NHA</code> as you press/release.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PCB (printed circuit board)</span><span class="v">An insulating board with copper tracks instead of wires, parts soldered on top.</span></div>
<div class="kv"><span class="k">Footprint</span><span class="v">The shape of pads, holes and outline for one part on the PCB; must match the real part.</span></div>
<div class="kv"><span class="k">Netlist / ratsnest</span><span class="v">The list of pins that must be joined; thin lines showing where routing is still missing.</span></div>
<div class="kv"><span class="k">ERC / DRC</span><span class="v">ERC checks the schematic; DRC checks the PCB geometry against the board maker’s rules.</span></div>
<div class="kv"><span class="k">Via</span><span class="v">A small plated hole joining a track between two layers.</span></div>
<div class="kv"><span class="k">Ground plane</span><span class="v">A wide copper area tied to GND: low resistance, short signal return paths.</span></div>
<div class="kv"><span class="k">Gerber</span><span class="v">Text files of drawing commands for each layer (copper, mask, silkscreen, outline) sent to the factory.</span></div>
<div class="kv"><span class="k">Bring-up</span><span class="v">Switching on and checking a new board part by part, from power to each peripheral.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A PCB comes after simulation and the breadboard: the right order is simulate → breadboard → PCB; schematic mistakes get “cast” into copper, so review them first.</li>
<li>The schematic is the source of truth: ERC catches electrical mistakes, but a clean ERC is not yet a correct circuit.</li>
<li>A footprint is the part’s real footprint: check pad count, pitch (2.54 mm = 100 mil) and pin order against the datasheet, and try a 1:1 print.</li>
<li>Track width follows current, a ground plane gives low voltage drop and short return paths, and the bypass capacitor sits close to the power pin because wires have inductance.</li>
<li>DRC checks geometry against the board maker’s rules; missing connections and shorts are the most dangerous errors; a green DRC does not mean the circuit works.</li>
<li>Export Gerber + drill, re-check in the Gerber Viewer, then bring up part by part when the board arrives; TL-1 can be fully drawn on your computer without hardware.</li>
</ul>

<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">KiCad — official documentation</span><span class="lc-sub">Getting started, Schematic Editor, PCB Editor, Gerber Viewer; read the Getting Started part first.</span></span>
</a>
<a class="link-card" href="https://www.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">KiCad — main site</span><span class="lc-sub">Download the free software for Windows, macOS, Linux.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-read-a-schematic" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Read a Schematic</span><span class="lc-sub">A refresher on reading schematics before you draw your own.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">How to add parts, wire them and open the Serial Monitor in the simulator.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter</span><span class="lc-sub">Mission overview page for the probe lost in 1999 — a lesson about units.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Quickly build an LED + resistor circuit to check the current before drawing the PCB.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Từ breadboard tới mạch in PCB với KiCad</span>
<h2>Mạch in (PCB) là breadboard được “đóng băng” thành đồng thật: bạn vẽ sơ đồ, gán footprint, bố trí, đi dây, đổ mặt phẳng mass, kiểm DRC rồi xuất Gerber — và nhà máy sẽ làm đúng thứ bạn vẽ, kể cả lỗi</h2>
<p class="lead">Ba bài trước cho bạn sơ đồ nguyên lý, breadboard và mô phỏng. Bài này nối chúng thành một quy trình hoàn chỉnh: từ một mạch đã chạy trên breadboard tới một tệp để gửi nhà làm mạch. Bạn sẽ hiểu từng bước trong KiCad (phần mềm thiết kế mạch in miễn phí) và tự tay chạy các chương trình C mô phỏng đúng phần việc của nó: kiểm footprint, tính độ rộng đường mạch, kiểm DRC, kiểm kết nối, và viết thử một tệp Gerber rồi vẽ nó ra bằng chữ. Tất cả làm được trên máy tính, không cần phần cứng.</p>

<h3>0. Vì sao cần: breadboard để thử, PCB để sống</h3>
<p><strong>Liên tưởng đời thường.</strong> Breadboard giống <em>bản nháp bằng chì</em>: sửa dễ, tẩy được, nhưng không ai nộp bản nháp làm bản chính. PCB giống <em>bản in chính thức</em>: mọi dây đã được “in” thành đường đồng cố định trên một tấm nhựa, hàng chục bản giống hệt nhau, không bao giờ tuột dây giữa chừng.</p>
<p>Bạn gặp chuyện này ở những chỗ rất quen:</p>
<ul>
<li><strong>Đồ án IOT102 ở trường:</strong> mạch trên breadboard chạy ổn ở nhà, mang lên lớp bảo vệ thì một sợi jumper lỏng làm đèn chập chờn. Cả nhóm mất mười phút nhìn một đám dây rối để tìm sợi lỏng. Trên PCB không có sợi nào để lỏng.</li>
<li><strong>Mượn KIT ở thư viện:</strong> KIT phải trả. Nếu muốn giữ mạch của mình để nộp, chụp ảnh, mang đi phỏng vấn, bạn cần một bản cố định. Hàn lên PCB là cách.</li>
<li><strong>OJT ở công ty:</strong> sản phẩm thật không bao giờ là breadboard. Người ta gửi bạn tệp thiết kế KiCad (hoặc phần mềm tương tự) để soát; biết đọc và sửa tệp ấy là kỹ năng thực tập sinh phần cứng/firmware hay được thử.</li>
</ul>
<p><strong>Nếu… thì sao?</strong> Nếu bạn cứ làm sản phẩm trên breadboard: tiếp xúc oxi hoá dần (bài 4.2), dây dài thu nhiễu (bài 4.4), không nhân bản được, không giao cho người khác lắp được. Nếu bạn nhảy thẳng vào PCB mà bỏ bước mô phỏng và breadboard: lỗi sơ đồ bị “đúc” vào đồng, sửa bằng dao và dây vá. Vì vậy thứ tự đúng là: <strong>mô phỏng → breadboard → PCB</strong>.</p>
<p>Quy trình toàn bộ trong một hình. Mỗi ô là một mục của bài này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Vẽ sơ đồ</span><span class="lz-d">Symbol, dây, nhãn, mass. Chạy ERC để bắt lỗi điện.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gán footprint</span><span class="lz-d">Mỗi symbol gắn với hình dạng chân đồng thật của linh kiện.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bố trí</span><span class="lz-d">Vẽ viền board, đặt linh kiện sao cho gọn và dễ hàn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đi dây + mass</span><span class="lz-d">Đường mạch, via, và mặt phẳng mass ở lớp dưới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm DRC</span><span class="lz-d">Máy kiểm khoảng hở, độ rộng, chân chưa nối, chập mạch.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Xuất và đặt làm</span><span class="lz-d">Gerber + khoan + danh sách linh kiện gửi nhà làm mạch.</span></div>
</div>
<p>Trong bài này ta làm xuyên suốt <strong>một board nhỏ tên TL-1</strong>: bảng đèn giao thông cắm vào Arduino UNO, gồm ba LED (đỏ, vàng, xanh) mỗi LED một điện trở 330 Ω, một nút nhấn, và một hàng chân cắm 5 chân. Đây cũng là thang dự án bậc đầu của khoá (đèn giao thông, xem bài 4.3 và Mốc dự án 4). Mọi toạ độ trong các chương trình là <em>bố trí minh hoạ tự đặt</em> cho TL-1, không phải bản vẽ KiCad thật.</p>

<h3>1. KiCad là gì và gồm những phần nào</h3>
<p>KiCad là phần mềm thiết kế mạch in <em>mã nguồn mở và miễn phí</em> (trang kicad.org, tài liệu ở docs.kicad.org), chạy trên Windows, macOS và Linux. Nó là một bộ nhiều công cụ nhỏ, mở từ một cửa sổ quản lý dự án. Nhớ năm công cụ này là đủ:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Project Manager (quản lý dự án)</span><span class="lz-v">Cửa sổ chính: tạo dự án, mở các công cụ bên dưới, giữ các tệp cùng một thư mục.</span></div>
<div class="lz-layer"><span class="lz-k">Schematic Editor (soạn sơ đồ nguyên lý)</span><span class="lz-v">Nơi vẽ sơ đồ như bài 4.1. Có Annotate (đánh số R1, R2…) và ERC (kiểm luật điện).</span></div>
<div class="lz-layer"><span class="lz-k">Symbol / Footprint Editor (soạn ký hiệu / dấu chân)</span><span class="lz-v">Vẽ linh kiện mới khi thư viện chưa có: symbol cho sơ đồ, footprint cho PCB.</span></div>
<div class="lz-layer"><span class="lz-k">PCB Editor (soạn mạch in)</span><span class="lz-v">Viền board, bố trí, đi dây, đổ mass, DRC, xem 3D.</span></div>
<div class="lz-layer"><span class="lz-k">Gerber Viewer (xem tệp Gerber)</span><span class="lz-v">Mở lại các tệp sẽ gửi nhà máy để nhìn lần cuối đúng thứ họ sẽ nhận.</span></div>
</div>
<p>Một dự án KiCad (từ bản 6 trở lên) là vài tệp văn bản trong một thư mục: một tệp dự án <code>.kicad_pro</code>, một tệp sơ đồ <code>.kicad_sch</code>, một tệp mạch in <code>.kicad_pcb</code>. Vì là văn bản nên bạn đưa được vào git như mã nguồn Node.js của bạn — soát thay đổi, quay về bản cũ (xem mục “Ở công ty”).</p>
<p>Điểm quan trọng nhất: <strong>sơ đồ là nguồn sự thật, PCB là bản vẽ cơ khí của cùng mạch</strong>. Từ sơ đồ, KiCad sinh ra <em>netlist</em> (danh sách mạng: chân nào phải nối với chân nào). PCB Editor đọc netlist và vẽ “đường cao su” (ratsnest: các đường mảnh thẳng nối những chân phải được nối, chưa phải dây thật). Việc của bạn là biến mỗi đường cao su thành đường đồng thật.</p>

<h3>2. Vẽ sơ đồ cho TL-1 và chạy ERC</h3>
<p>↪ Đã học ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1 — Sơ đồ nguyên lý</a>: ký hiệu, nhãn lưới, mass. Ở đây ta làm theo thứ tự thực tế trong Schematic Editor:</p>
<ol>
<li><strong>Đặt symbol</strong>: R (điện trở), LED, nút nhấn (switch), hàng chân cắm 1×5 (connector). Phím tắt mặc định của KiCad thường là <code>A</code> để thêm symbol, <code>W</code> để kéo dây, <code>L</code> để đặt nhãn, <code>P</code> để đặt ký hiệu nguồn/mass, <code>E</code> để sửa thuộc tính (có thể khác chút tuỳ phiên bản — xem Preferences, mục Hotkeys).</li>
<li><strong>Nối dây</strong> theo bảng bên dưới, đặt nhãn cho từng mạng (R_IN, R_A, GND…) và ký hiệu mass.</li>
<li><strong>Annotate</strong> (đánh số linh kiện): máy gán R1, R2, R3, D1… để mỗi linh kiện có tên riêng.</li>
<li><strong>ERC</strong> (Electrical Rules Check — kiểm luật điện): máy soi sơ đồ tìm chân bỏ hở, hai nguồn đấu vào nhau, chân nguồn không có ai cấp.</li>
</ol>
<p>Mạch của TL-1 mô tả bằng bảng nối (đây cũng chính là netlist rút gọn):</p>
<table>
<thead><tr><th>Mạng (net)</th><th>Các chân nối với nhau</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td>GND</td><td>J1.1 · D1.K · D2.K · D3.K · SW1.2</td><td>Mass chung của cả board</td></tr>
<tr><td>R_IN → R_A</td><td>J1.2 · R1.1 &nbsp;|&nbsp; R1.2 · D1.A</td><td>D2 của UNO → R1 → LED đỏ</td></tr>
<tr><td>Y_IN → Y_A</td><td>J1.3 · R2.1 &nbsp;|&nbsp; R2.2 · D2.A</td><td>D3 của UNO → R2 → LED vàng</td></tr>
<tr><td>G_IN → G_A</td><td>J1.4 · R3.1 &nbsp;|&nbsp; R3.2 · D3.A</td><td>D4 của UNO → R3 → LED xanh</td></tr>
<tr><td>BTN</td><td>J1.5 · SW1.1</td><td>D5 của UNO ↔ nút ↔ GND (dùng pull-up trong, bài 4.4)</td></tr>
</tbody>
</table>
<p>Điện trở 330 Ω không tự nhiên mà có. Chương trình 01 tính lại theo bài 2.4 (với giả định nguồn 5 V, điện áp thuận LED 2,0 V, dòng muốn 10 mA) và chọn giá trị chuẩn E12 gần nhất không nhỏ hơn. Xem output ở mục 3.</p>
<p><strong>Hai lỗi ERC kinh điển.</strong> (1) “Pin not connected” (chân chưa nối): bạn quên một dây, hoặc chân đó cố ý bỏ trống thì phải đặt cờ “no connect”. (2) “Power input pin not driven by any Power output pins”: ký hiệu nguồn đặt trên mạng nhưng không có chân nào trong sơ đồ <em>xuất</em> nguồn (vì nguồn thật đến từ đầu nối bên ngoài). Cách xử lý đúng là gắn một ký hiệu PWR_FLAG (cờ báo “mạng này có nguồn cấp”) vào mạng đó. Đừng tắt ERC cho yên: mỗi cảnh báo là một câu hỏi có thật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ERC sạch không có nghĩa là mạch đúng.</strong> ERC chỉ kiểm luật điện chung chung. Nó không biết bạn muốn LED đỏ nối D2 chứ không phải D3, và không biết bạn đã nối LED ngược cực. Sau ERC vẫn phải đọc sơ đồ theo năm bước ở bài 4.1 và, tốt nhất, chạy mô phỏng (bài 4.3) trước khi sang PCB.</p></div>

<h3>3. Gán footprint: symbol là tên, footprint là địa chỉ nhà thật</h3>
<p><strong>Liên tưởng đời thường.</strong> Symbol như <em>tên người trong danh bạ điện thoại</em>: cho biết “ai” và nối với “ai”. Footprint như <em>địa chỉ và kích thước căn nhà</em>: chỗ nào trên bản đồ, cửa vào ở đâu. Danh bạ ghi “Nguyễn Văn A” nhưng nếu bạn đặt nhầm địa chỉ thì thư tới sai nhà. Trong PCB, nếu footprint sai thì linh kiện thật <em>không cắm vừa</em> vào lỗ.</p>
<p>Footprint (dấu chân linh kiện) là hình dạng đồng và lỗ mà linh kiện sẽ đứng lên: các <em>pad</em> (miếng đồng để hàn chân), lỗ khoan, viền in lụa và vùng cấm quanh linh kiện. Footprint có tên kiểu <code>Thư_viện:Tên</code>, ví dụ <code>LED_THT:LED_D5.0mm</code>. Hai loại hay gặp:</p>
<div class="kv-grid">
<div class="kv"><span class="k">THT (through-hole — chân xuyên lỗ)</span><span class="v">Chân cắm qua lỗ rồi hàn mặt sau. Dễ hàn bằng tay, hợp học tập: điện trở “chân dài”, LED 5 mm, hàng chân 2,54 mm.</span></div>
<div class="kv"><span class="k">SMD (surface-mount — dán bề mặt)</span><span class="v">Linh kiện nhỏ dán lên pad, không khoan. Mã kích thước kiểu metric: 1608 nghĩa là 1,6 × 0,8 mm. Phổ biến trong sản phẩm thật.</span></div>
</div>
<p>Chương trình 01 làm đúng việc của bước “gán footprint”: kiểm mỗi linh kiện đã có footprint chưa, và <em>số chân symbol có khớp số pad footprint không</em>. Lần chạy đầu cố ý có hai lỗi — quên gán D3 và gán nhầm hàng chân 4 pad cho đầu nối 5 chân. Lần hai đã sửa, rồi in BOM (Bill of Materials — bảng kê vật liệu: linh kiện nào, bao nhiêu cái) và tính điện trở LED:</p>
<pre><code class="language-c">typedef struct {
  const char *ref;        // ký hiệu trên sơ đồ
  int sym_pins;           // số chân của symbol
  const char *footprint;  // tên footprint đã gán
  int fp_pads;            // số pad của footprint
} Part;
if (p-&gt;footprint[0] == '&#92;0')   // chưa gán
  return 0;
if (p-&gt;sym_pins &gt; p-&gt;fp_pads)  // symbol có chân mà footprint không có pad
  return 0;</code></pre>
<div class="out">== Lan 1: gan footprint co sai sot
ref  value  pins  pads  footprint
R1   330    2     2     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
R2   330    2     2     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
R3   330    2     2     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
D1   RED    2     2     LED_THT:LED_D5.0mm
D2   YELLOW 2     2     LED_THT:LED_D5.0mm
D3   GREEN  2     0     (trong)   &lt;-- LOI: CHUA gan footprint
J1   HDR5   5     4     Connector_PinHeader_2.54mm:PinHeader_1x04_P2.54mm_Vertical   &lt;-- LOI: symbol co pin 5 nhung footprint chi co 4 pad
-&gt; 2 loi
…
== BOM (gom theo value + footprint)
3 x 330    R1,R2,R3     Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal
1 x RED    D1           LED_THT:LED_D5.0mm
1 x YELLOW D2           LED_THT:LED_D5.0mm
1 x GREEN  D3           LED_THT:LED_D5.0mm
1 x HDR5   J1           Connector_PinHeader_2.54mm:PinHeader_1x05_P2.54mm_Vertical

== Dien tro LED (gia dinh: Vcc=5.0 V, Vf=2.0 V, I=10 mA)
R tinh duoc = 300 ohm; chon E12 gan nhat khong nho hon = 330 ohm
Dong thuc te = 9.09 mA; cong suat tren dien tro = 27.3 mW</div>
<div class="callout ok"><p><strong>Đọc nhãn trong output.</strong> Các chương trình in thông báo bằng tiếng Việt không dấu (chuỗi hiển thị cho người dùng giữ tiếng Việt), và giữ y nguyên ở bản EN lẫn VI của bài. Bảng tra nhanh cho chương trình 01, 05, 06, 07 và sketch Wokwi: <code>loi</code> = lỗi; <code>CHUA gan footprint</code> = chưa gán footprint; <code>(trong)</code> = trống; <code>ho</code> = khoảng hở; <code>rong</code> = độ rộng; <code>vong dong</code> = vòng đồng (annular ring); <code>mep</code> = mép board; <code>dao roi nhau</code> = các chân còn nằm trên những “đảo” rời nhau, <code>con N ket noi chua di day</code> = còn N kết nối chưa đi dây; <code>chua noi</code> = chưa nối (hở); <code>chap</code> = chập (hai mạng dính nhau); <code>(sach)</code> = sạch; <code>NUT: NHAN</code>/<code>NHA</code> = nút nhấn/nhả.</p></div>
<p>Mô hình trên đơn giản hơn KiCad thật (KiCad còn so khớp tên chân), nhưng ý tưởng giống nhau. Bạn đọc dòng cuối: dòng thực tế khoảng 9 mA, đủ sáng và dưới giới hạn 20 mA bạn đã đọc ở bài 2.4/2.5. Con số 300 Ω → 330 Ω và 9,09 mA là <em>ví dụ với giả định</em> ở dòng tiêu đề, không phải thông số của một LED cụ thể: LED thật có điện áp thuận khác nhau theo màu và mã linh kiện.</p>

<h3>3b. Bẫy lớn nhất của footprint: đơn vị và bước chân</h3>
<p>Phần lớn board chân cắm dùng <strong>bước chân 2,54 mm</strong>, chính là 100 mil (1 mil = một phần nghìn inch; 1 inch = 25,4 mm đúng chính xác). Nếu ai đó nhập footprint với bước 2,5 mm cho “gần đúng”, sai số mỗi bước chỉ 0,04 mm — nghe chẳng đáng gì, nhưng nó <em>cộng dồn</em> qua hàng chân. Chương trình 02 tính cho chip DIP-28 (hai hàng 14 chân, như ATmega328P bản chân cắm):</p>
<div class="out">== Ma kich thuoc SMD kieu metric: 4 chu so = dai x rong, don vi 0.1 mm
metric 1005 -&gt; 1.0 mm x 0.5 mm
metric 1608 -&gt; 1.6 mm x 0.8 mm
metric 3216 -&gt; 3.2 mm x 1.6 mm

== DIP-28 hai hang chan, lap vao footprint co buoc chan SAI
(gia dinh vi du: lo khoan 1.0 mm, chan linh kien 0.5 mm =&gt; du 0.25 mm moi phia)
buoc footprint 2.54 mm: chan thu 14 lech 0.00 mm -&gt; CAM DUOC
buoc footprint 2.50 mm: chan thu 14 lech 0.52 mm -&gt; KHONG CAM DUOC
buoc footprint 2.00 mm: chan thu 14 lech 7.02 mm -&gt; KHONG CAM DUOC</div>
<p>Chân thứ 14 lệch 0,52 mm so với lỗ trên board, lớn hơn phần dư 0,25 mm của giả định ví dụ (lỗ khoan 1,0 mm, chân linh kiện 0,5 mm), nên chip không cắm xuống được. Bạn chỉ phát hiện khi tấm mạch đã về tay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — footprint trông đúng mà sai bước chân hoặc sai thứ tự chân.</strong> Cách phòng: (1) luôn lấy footprint từ thư viện chính thức của KiCad hoặc của nhà sản xuất linh kiện; (2) mở bản vẽ cơ khí trong datasheet (bài 2.5) và đo lại bước chân, đường kính chân; (3) cùng một kiểu vỏ nhưng khác mã linh kiện vẫn có thể có thứ tự chân khác nhau (ví dụ vỏ TO-92 của hai loại transistor khác nhau), nên luôn đối chiếu bảng chân của <em>đúng mã bạn mua</em>; (4) <strong>in footprint ra giấy 1:1</strong> rồi đặt linh kiện thật lên thử trước khi đặt làm.</p></div>
<p><strong>Chuyện thật có tên: Mars Climate Orbiter (1999).</strong> NASA mất tàu thăm dò này khi nó vào quỹ đạo sao Hoả. Báo cáo điều tra của NASA nêu nguyên nhân gốc là một nhóm dùng đơn vị Anh (pound-force giây) cho dữ liệu xung lực của động cơ trong khi phần mềm khác mong đợi đơn vị mét (newton giây). Hai bên đều tính đúng — chỉ là <em>khác đơn vị</em>. Footprint 2,5 mm so với 2,54 mm là cùng kiểu lỗi nhỏ: mỗi chỗ trông đúng, ghép lại thì hỏng. Bài học: ghi đơn vị trong mọi bảng, mọi quy tắc, và soát chéo trước khi “đúc” vào thứ không sửa được. (Nguồn: trang tổng quan sứ mệnh Mars Climate Orbiter của NASA.)</p>

<h3>4. Bố trí: viền board, lớp và nơi đặt linh kiện</h3>
<p>Sau khi chọn footprint, bạn bấm “Update PCB from Schematic” (cập nhật PCB từ sơ đồ; phím mặc định thường là F8) và KiCad ném tất cả linh kiện vào PCB Editor, kèm đường cao su. Việc đầu tiên là vẽ <strong>viền board</strong> trên lớp Edge.Cuts (lớp “cắt viền”): một hình chữ nhật 40 × 24 mm cho TL-1. Rồi đặt linh kiện.</p>
<p>Mỗi tấm mạch hai lớp là một “chiếc bánh” nhiều tầng. Hiểu chiếc bánh này là hiểu vì sao có tên lớp F.Cu, B.Cu:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">F.Silkscreen (in lụa mặt trước)</span><span class="lz-v">Chữ trắng: tên linh kiện, hình viền, dấu cực. Chỉ để người đọc.</span></div>
<div class="lz-layer"><span class="lz-k">F.Mask (lớp phủ chống hàn)</span><span class="lz-v">Lớp sơn thường màu xanh lá, che đồng, chỉ hở ra tại các pad để thiếc bám.</span></div>
<div class="lz-layer"><span class="lz-k">F.Cu (đồng mặt trước)</span><span class="lz-v">Đường mạch và pad ở mặt trên.</span></div>
<div class="lz-layer"><span class="lz-k">Lõi FR-4 (tấm cách điện)</span><span class="lz-v">Sợi thuỷ tinh tẩm nhựa epoxy; độ dày thường gặp của cả tấm là 1,6 mm.</span></div>
<div class="lz-layer"><span class="lz-k">B.Cu (đồng mặt sau)</span><span class="lz-v">Với TL-1: dành cho mặt phẳng mass (mục 6) và vài đường vòng khi cần.</span></div>
<div class="lz-layer"><span class="lz-k">B.Mask, B.Silkscreen</span><span class="lz-v">Lớp phủ chống hàn và in lụa mặt sau.</span></div>
</div>
<p>Nhớ lại bài 0.1: chip được tạo bằng quang khắc — chiếu ảnh qua khuôn lên lớp keo rồi ăn mòn. Mạch in cũng theo tinh thần ấy nhưng ở cỡ lớn hơn nhiều: tấm đồng phủ kín, phủ lớp cảm quang, chiếu ảnh đường mạch, rồi ăn mòn phần đồng thừa, chỉ để lại những đường bạn vẽ. Và vì máy sẽ <em>đúng từng micromet</em> theo tệp của bạn, thiết kế phải đúng trước.</p>
<p>Vài quy tắc đặt linh kiện dễ nhớ:</p>
<ul>
<li><strong>Đầu nối ở mép board</strong> (J1 ở mép trái TL-1) để cắm dây không vướng.</li>
<li><strong>Linh kiện cùng chức năng đặt gần nhau</strong>: LED với điện trở của nó thành một hàng, để đường mạch ngắn.</li>
<li><strong>Tụ bypass 100 nF sát chân nguồn của chip</strong> (mục 6b). TL-1 chưa có chip nên chưa cần, nhưng board có ATmega328P hay ESP32 thì đây là quy tắc số một.</li>
<li><strong>Chừa chỗ cho người hàn</strong> (mỏ hàn phải chạm được từng chân), cho lỗ bắt vít và cho cắm đầu nối.</li>
<li><strong>Đặt theo lưới</strong> (grid, ví dụ 1,27 mm hoặc 2,54 mm) để các chân thẳng hàng, dễ đi dây.</li>
</ul>

<h3>5. Đi dây: đường mạch, via và độ rộng</h3>
<p>Đi dây (routing) là biến mỗi đường cao su thành đường đồng. Trong PCB Editor bạn bấm phím <code>X</code> (mặc định) rồi nhấp từ pad này sang pad kia; bấm <code>V</code> khi đang đi dây để chuyển sang lớp kia qua một <strong>via</strong> (lỗ nhỏ được mạ đồng, nối các lớp đồng với nhau). Sau khi đi dây, bộ định tuyến tương tác của KiCad tự né những thứ khác mạng.</p>
<p>Mấy quy tắc cơ bản:</p>
<ul>
<li><strong>Ngắn, thẳng, ít via.</strong> Mỗi via thêm một điểm có thể hỏng và một đoạn dây phụ.</li>
<li><strong>Rẽ góc 45°</strong> thay vì góc vuông khi đi dây tay: gọn và dễ kiểm. (Với mạch tốc độ thấp như TL-1, góc vuông không gây hại điện, nhưng chuẩn chung của người làm mạch là 45°.)</li>
<li><strong>Đường nguồn và mass rộng hơn đường tín hiệu</strong> vì chúng mang dòng lớn hơn.</li>
<li><strong>Tránh chạy song song dài</strong> giữa tín hiệu nhạy (ADC) và đường có dòng đổi nhanh (động cơ, relay): kẻo “bắt nhiễu” như chân thả nổi ở bài 4.4.</li>
</ul>
<p><strong>Rộng bao nhiêu là đủ?</strong> Đường đồng là một dây rất mỏng và dẹt. Nó có điện trở R = ρ·L / (w·t) (ρ: điện trở suất đồng; L, w, t: dài, rộng, dày), và khi có dòng chạy nó nóng lên. Một công thức kinh nghiệm hay được dẫn từ chuẩn IPC-2221 cho lớp đồng ngoài là I = 0,048 · ΔT^0,44 · A^0,725 (A là tiết diện tính bằng mil vuông, ΔT là độ nóng lên cho phép tính bằng °C). Chương trình 03 tính cả hai với đồng dày 35 µm (loại “1 oz” phổ biến), cho phép nóng lên 10 °C:</p>
<pre><code class="language-c">// I = 0,048 * dT^0,44 * A^0,725 (A: mil vuông, lớp ngoài)
double a_mil2 = (w_mm / MIL) * (t_um / 1000.0 / MIL);
return 0.048 * pow(dT, 0.44) * pow(a_mil2, 0.725);
// R = rho * L / (w * t)
return RHO * (l_mm * 1e-3) / ((w_mm * 1e-3) * (t_um * 1e-6));</code></pre>
<div class="out">== Duong mach dong 35 um (1 oz), lop ngoai, cho phep nong len 10 do C
rong(mm)   I toi da (A)   R tren 100 mm (mohm)
0.15       0.60           320.0             
0.25       0.88           192.0             
0.50       1.45           96.0              
1.00       2.39           48.0              
2.00       3.95           24.0              </div>
<p>Hãy đọc bảng này như một cảm giác tỉ lệ, không phải số tuyệt đối: đường 0,25 mm cho vài trăm mA tín hiệu thì thoải mái; muốn cho một ampe trở lên thì cần đường rộng cỡ nửa milimét trở lên hoặc nhiều hơn. Công thức là xấp xỉ, kết quả thực còn phụ thuộc lớp trong/ngoài, thông gió, đồng dày hơn hay mỏng hơn; mạch quan trọng thì dùng công cụ tính của nhà sản xuất và để dư.</p>
<p>Một hệ quả nữa: đường mạch cũng có điện trở, nên <em>có sụt áp</em>. Dòng 200 mA (ví dụ một relay nhỏ bật lên) chạy trên đoạn dây mass dài 100 mm, rộng 0,25 mm sụt 38,4 mV — chưa nhiều, nhưng đủ để thấy ở mục tiếp theo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng độ rộng mặc định cho mọi đường.</strong> Độ rộng mặc định của KiCad nhỏ và an toàn cho tín hiệu, không phải cho nguồn. Hãy tạo “net class” (nhóm mạng có quy tắc riêng) cho đường nguồn, đặt độ rộng lớn hơn, để mỗi lần đi dây KiCad tự lấy đúng độ rộng. Đừng chờ tới lúc đường nguồn nóng mới phát hiện.</p></div>

<h3>6. Mặt phẳng mass: một tấm đồng thay cho hàng chục dây</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy nghĩ tới đường về nhà của cả một khu phố. Cách một: mỗi nhà một lối mòn nhỏ rồi gom vào một ngõ hẹp — giờ tan tầm ùn tắc. Cách hai: cả khu có một <em>quảng trường rộng</em>, ai về nhà cũng đi thẳng qua. Mặt phẳng mass (ground plane) là quảng trường đó: một vùng đồng rộng, nối với GND, phủ gần hết mặt dưới của board.</p>
<p>Vì sao đáng làm:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Điện trở rất thấp</div><div class="lz-nsub">Vùng đồng rộng ⇒ tiết diện lớn ⇒ sụt áp mass gần như bằng 0 (xem số ở bên dưới).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mass ở đâu cũng có</div><div class="lz-nsub">Chân mass của linh kiện chỉ cần một via hoặc pad xuyên lỗ chạm vào vùng đồng, khỏi đi dây từng chân.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đường về ngắn</div><div class="lz-nsub">Dòng tín hiệu nào cũng có đường về nằm sát ngay bên dưới nó, nên vòng dòng nhỏ và ít bắt nhiễu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Che chắn và tản nhiệt</div><div class="lz-nsub">Vùng đồng như tấm khiên che tín hiệu và giúp phân tán nhiệt.</div></div></div>
</div>
<p>So sánh bằng số (cùng chương trình 03, cùng giả định dòng 200 mA, đoạn 100 mm):</p>
<div class="out">== Day mass 100 mm: dong hoi 200 mA (vi du: dong co/relay nho bat len)
day 0.25 mm      : R =  192.0 mohm -&gt; sut ap  38.40 mV
day 1.00 mm      : R =   48.0 mohm -&gt; sut ap   9.60 mV
mat phang ~30 mm : R =   1.60 mohm -&gt; sut ap  0.320 mV  (mo hinh: dai dong rong 30 mm)

== Neu ADC 10 bit tham chieu 5 V: 1 LSB = 4.88 mV
sut ap mass 0.25 mm / 1 LSB = 7.9 LSB</div>
<p>Dây mass 0,25 mm sụt gần 8 mức của ADC 10 bit (ngưỡng 1 LSB ≈ 4,88 mV ở tham chiếu 5 V — bài 3.6): cảm biến của bạn <em>trôi 8 mức</em> chỉ vì relay bật. Mặt phẳng mass (mô hình hoá thô bằng dải đồng rộng 30 mm) giảm sụt áp xuống mức đo không ra. Đây là lý do nhiều board có cảm biến nhạy đều dành hẳn một lớp cho mass.</p>
<p><strong>Cách làm trong KiCad.</strong> Chọn công cụ “Add filled zone” (thêm vùng đồng phủ), chọn lớp B.Cu, chọn mạng GND, vẽ khung quanh toàn board, rồi “Fill all zones” (đổ đồng; phím mặc định thường là <code>B</code>). KiCad tự chừa khoảng hở quanh mọi đường và pad khác mạng. Với pad GND, KiCad nối vào vùng đồng bằng vài “nan hoa” mảnh gọi là <strong>thermal relief</strong> (nối nhiệt): nếu pad dính liền cả mảng đồng thì mảng đồng hút hết nhiệt, mỏ hàn khó nóng thiếc — nan hoa mảnh chặn bớt chuyện đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vùng đồng đổ rồi chưa chắc đã nối.</strong> Đồng có thể bị đường mạch cắt thành những “đảo” không nối với đâu cả (island). Pad GND nằm trên đảo ấy trông như đã nối mà thực ra trôi nổi. Cách tránh: sau khi đổ, chạy DRC (mục 7) để kiểm “unconnected items” (chưa nối); tránh vẽ một hàng đường mạch dài cắt ngang cả mặt phẳng; và nhìn mắt xem pad GND nào bị cô lập.</p></div>

<h3>6b. Tụ bypass phải sát chân: dây có điện cảm</h3>
<p>Nhớ lại bài 2.2: tụ 100 nF cạnh chân nguồn của chip giữ điện áp nguồn ổn khi chip bất chợt kéo dòng lớn. Nhưng “cạnh” phải là <em>sát</em>. Mỗi mm đường mạch có một chút điện cảm L (khoảng 1 nH — nano-henry — mỗi mm là quy tắc ngón tay hay dùng, ở đây coi là giả định), và điện cảm sinh ra sụt áp V = L·di/dt khi dòng đổi nhanh. Chương trình 04 thử với giả định ví dụ: chip kéo thêm 50 mA trong 5 ns:</p>
<div class="out">== Gia dinh: 1.0 nH/mm, di = 50 mA trong 5 ns (vong di + ve = 2 x chieu dai)
tu cach chan   L vong (nH)  sut ap (V)  
2              4.0          0.040       
5              10.0         0.100       
10             20.0         0.200       
25             50.0         0.500       
50             100.0        1.000       </div>
<p>Tụ cách chân 50 mm thì sụt tới 1 V — gần bằng lúc chip bị “hạ nguồn”, chip có thể reset lạ lùng. Tụ cách chân 2 mm thì sụt khoảng 0,04 V. Bài học: <strong>đặt tụ bypass sát chân nguồn trước, rồi mới nghĩ tới chỗ còn lại</strong>; đường nối tụ tới chân nguồn và tới mass phải ngắn nhất có thể. (Các số trên là ví dụ giả định, không phải đo từ một board thật.)</p>

<h3>7. Kiểm DRC: máy soi hình học, và những gì máy không biết</h3>
<p>Có hai cuộc kiểm khác nhau, đừng nhầm:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">ERC</span><span class="lz-t">Trên sơ đồ</span><span class="lz-d">Chân bỏ hở? Hai nguồn đấu vào nhau? Chân nguồn không có ai cấp?</span></div>
<div class="lz-step"><span class="lz-k">DRC</span><span class="lz-t">Trên PCB</span><span class="lz-d">Khoảng hở, độ rộng, vòng đồng, khoảng cách mép, chân chưa nối, chập mạch.</span></div>
<div class="lz-step"><span class="lz-k">Mắt người</span><span class="lz-t">Soát tay</span><span class="lz-d">Cực LED, thứ tự chân, đơn vị, giấy in 1:1, xem 3D, hỏi người khác.</span></div>
</div>
<p><strong>DRC</strong> (Design Rules Check — kiểm quy tắc thiết kế) so bản vẽ với bộ quy tắc: khoảng hở tối thiểu giữa hai thứ khác mạng, độ rộng đường tối thiểu, vòng đồng quanh lỗ (annular ring: phần đồng còn lại quanh lỗ khoan), khoảng cách tới mép board, chân chưa nối, hai mạng dính nhau, linh kiện chồng nhau. <strong>Quy tắc lấy từ khả năng của nhà làm mạch bạn chọn</strong>: họ công bố độ rộng đường tối thiểu, khoảng hở, đường kính lỗ nhỏ nhất họ làm được. Chương trình 05 dưới đây dùng bộ quy tắc <em>giả định ví dụ</em> (rộng ≥ 0,20 mm, khoảng hở ≥ 0,20 mm, vòng đồng ≥ 0,15 mm, cách mép ≥ 0,30 mm), chạy trên TL-1 hai lần: bản đúng, rồi bản cố ý nhét bốn loại lỗi:</p>
<pre><code class="language-c">// khoảng hở thật giữa hai đường khác mạng
double g = seg_seg(&amp;T[i], &amp;T[j]) - T[i].w / 2 - T[j].w / 2;
if (g &lt; MIN_CLR) loi++;   // nhỏ hơn quy tắc ⇒ báo lỗi</code></pre>
<div class="out">== DRC: ban dung (TL-1)
-&gt; 0 loi (quy tac gia dinh: rong&gt;=0.20, ho&gt;=0.20, vong dong&gt;=0.15, mep&gt;=0.30 mm)

== DRC: ban co loi co y
[WIDTH]     T0 (R_IN): rong 0.100 mm &lt; toi thieu 0.200 mm
[RING]      D1.A: vong dong 0.050 mm &lt; 0.150 mm
[CLEARANCE] T1 (R_A) &lt;-&gt; T11 (Y_A): ho 0.050 mm &lt; 0.200 mm
[CLEARANCE] T11 (Y_A) &lt;-&gt; R1.2 (R_A): ho -0.133 mm &lt; 0.200 mm
[CLEARANCE] T11 (Y_A) &lt;-&gt; D1.A (R_A): ho 0.019 mm &lt; 0.200 mm
[EDGE]      J1.1: cach mep board 0.150 mm &lt; 0.300 mm
-&gt; 6 loi (quy tac gia dinh: rong&gt;=0.20, ho&gt;=0.20, vong dong&gt;=0.15, mep&gt;=0.30 mm)
</div>
<p>Đọc các dòng lỗi: đường quá mảnh; vòng đồng quanh lỗ D1.A chỉ còn 0,05 mm (lỗ khoan gần bằng pad). Vòng đồng tính bằng <strong>vòng = (Ø pad − Ø lỗ khoan) / 2</strong>: pad D1.A của board mẫu có Ø 1,8 mm còn lỗ bị khoan Ø 1,7 mm, nên (1,8 − 1,7) / 2 = 0,05 mm, thấp xa quy tắc 0,15 mm (các pad lành dùng lỗ 1,0 mm: (1,8 − 1,0) / 2 = 0,40 mm); đường lạ chạy sát đường khác mạng (gần chạm, thậm chí gối lên pad R1.2: khoảng hở <em>âm</em> nghĩa là hai thứ chồng lên nhau); pad J1.1 sát mép đến mức máy cắt viền có thể bẻ hỏng.</p>
<p>Lỗi nguy hiểm nhất là <strong>kết nối</strong>: chân chưa nối (missing connection) hoặc hai mạng bị chập (short). Chương trình 06 mô phỏng cách KiCad kiểm bằng thuật toán “nhóm đảo” (union-find): cho mỗi pad và mỗi đường mạch một nút, nối những thứ chạm nhau, rồi xem các chân cùng một mạng có nằm trong cùng một “đảo” không:</p>
<pre><code class="language-c">static int tim(int a) { while (cha[a] != a) a = cha[a] = cha[cha[a]]; return a; }   // tìm "đảo"
static void hop(int a, int b) { cha[tim(a)] = tim(b); }                               // nối hai đảo</code></pre>
<div class="out">== 1) Vua 'Update PCB from Schematic': chua co duong mach
MISSING  net GND  : 5 chan, 5 dao roi nhau -&gt; con 4 ket noi chua di day
MISSING  net R_IN : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net R_A  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net Y_IN : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net Y_A  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net G_IN : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net G_A  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
MISSING  net BTN  : 2 chan, 2 dao roi nhau -&gt; con 1 ket noi chua di day
-&gt; chua noi: 11, chap: 0

== 2) Da di day tin hieu, chua do mat phang mass
MISSING  net GND  : 5 chan, 5 dao roi nhau -&gt; con 4 ket noi chua di day
-&gt; chua noi: 4, chap: 0

== 3) Da do mat phang mass GND (zone fill)
-&gt; chua noi: 0, chap: 0   (sach)

== 4) Lo tay ve them mot duong doc giua hai dong LED
SHORT    R1.2 (R_A) cham R2.2 (Y_A)
SHORT    R1.2 (R_A) cham D2.A (Y_A)
SHORT    R2.2 (Y_A) cham D1.A (R_A)
SHORT    D1.A (R_A) cham D2.A (Y_A)
-&gt; chua noi: 0, chap: 4
</div>
<p>Bốn trạng thái là bốn khoảnh khắc thật khi làm PCB: vừa cập nhật từ sơ đồ (11 kết nối chưa đi), đã đi dây tín hiệu nhưng GND còn 4 kết nối chờ mặt phẳng mass, đổ mass xong là sạch, và cuối cùng một đường lạ vô tình nối hai dòng LED với nhau — máy báo chập ngay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “DRC xanh” không phải “mạch chạy được”.</strong> DRC chỉ kiểm hình học theo quy tắc. Nó không biết LED bạn đặt ngược cực, không biết bạn gán footprint nhầm bước chân, không biết điện trở 330 Ω đáng lẽ phải là 3,3 kΩ. Quy tắc đặt làm: <em>DRC sạch + ERC sạch + một người khác soát sơ đồ + in 1:1 + đọc lại bảng mức logic (bài 4.4)</em>.</p></div>
<div class="callout warn"><p><strong>An toàn trước khi đặt mạch có nguồn lạ.</strong> TL-1 chỉ dùng 5 V từ USB nên an toàn. Nhưng nếu một ngày bạn thiết kế board có điện lưới 220 V (relay, nguồn xung): <strong>không tự thiết kế rồi tự cắm điện khi chưa có người có chuyên môn hướng dẫn.</strong> Chỉ riêng khoảng cách giữa phần 220 V và phần điện áp thấp đã có chuẩn an toàn riêng, DRC thông thường không biết. Hãy dùng relay module cách ly có sẵn hoặc chỉ mô phỏng. Board dùng pin LiPo cần mạch bảo vệ; mạch trần cần chú ý tĩnh điện (chạm vào vỏ kim loại nối đất trước khi cầm chip).</p></div>

<h3>8. Xuất Gerber và đặt làm mạch</h3>
<p>Khi DRC sạch, bạn xuất bộ tệp để gửi nhà làm mạch (thường là trang web nhận đơn trực tuyến; ví dụ các dịch vụ như JLCPCB, PCBWay, OSH Park). Một bộ gồm:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gerber — mỗi lớp một tệp</div><div class="lz-nsub">Đồng trên, đồng dưới, phủ chống hàn, in lụa, viền board. Định dạng tên RS-274X: tệp văn bản chứa lệnh vẽ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tệp khoan (drill)</div><div class="lz-nsub">Vị trí và đường kính mọi lỗ, thường kiểu Excellon.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">BOM (bảng kê vật liệu)</div><div class="lz-nsub">Chỉ cần nếu nhà làm mạch hàn linh kiện giúp, hoặc để bạn tự mua.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tệp vị trí linh kiện (pick-and-place)</div><div class="lz-nsub">Toạ độ và hướng từng linh kiện để máy gắp đặt, nếu có dịch vụ lắp ráp SMD.</div></div></div>
</div>
<p>Gerber nghe bí ẩn nhưng thực ra là <em>một tệp văn bản chứa lệnh vẽ</em>: “chọn cây bút dày 0,25 mm; nhấc bút tới đây; hạ bút kéo tới kia; chấm một điểm tròn ở chỗ này”. Chương trình 07 tự viết Gerber cho lớp đồng trên và viền board của TL-1, rồi <em>đọc lại chính tệp đó</em> và vẽ bằng chữ (O = pad, nét gạch = đường mạch, # = viền):</p>
<div class="out">== Tep lop dong tren (F.Cu): 12 dong dau
G04 TL-1 lop dong tren (F.Cu), demo*
%FSLAX46Y46*%
%MOMM*%
%ADD10C,0.250000*%
%ADD11C,1.800000*%
%ADD12C,1.700000*%
G01*
%LPD*%
D10*
X3000000Y6540000D02*
X9000000Y6540000D01*
X19160000Y6540000D02*
...
== Tep Edge.Cuts
G04 Edge.Cuts, demo*
%FSLAX46Y46*%
%MOMM*%
%ADD10C,0.050000*%
G01*
D10*
X0Y0D02*
X40000000Y0D01*
X40000000Y24000000D01*
X0Y24000000D01*
X0Y0D01*
M02*

== Doc lai 2 tep va ve bang chu (1 ky tu = 0.5 mm ngang x 1 mm doc; O = pad, - | / &#92; = duong mach, # = vien)
#################################################################################
#                                                                               #
#                                                                               #
#    OO                                                                         #
#    OO                                                                         #
#                                                                               #
#   OOOO--------OOOO                 OOO--------OOOO OOOO                       #
#                                                                               #
#    OO                                                                         #
#    OO----&#92;&#92;                                                                   #
#           &#92;&#92;&#92;                                                                 #
#   OOOO--|   &#92;&#92;&#92;                                                               #
#         |     OOOO                 OOO--------OOOO OOOO                       #
#    OO   |                                                                     #
#   OOOO  |                                                                     #
#     |   |                                                                     #
#     |   |                                                                     #
#     |   |                                                                     #
#     |   ------OOOO                 OOO--------OOOO OOOO                       #
#     |                                                                         #
#     |        OO          OO                                                   #
#     ---------OO          OO                                                   #
#                                                                               #
#                                                                               #
#################################################################################
so duong mach: 11, so pad: 19</div>
<p>Hãy nhìn nhanh phần đầu tệp. <code>%FSLAX46Y46*%</code> khai báo định dạng số (toạ độ dạng số nguyên, 6 chữ số sau dấu phẩy); <code>%MOMM*%</code>: đơn vị mm; <code>%ADD10C,0.250000*%</code>: khai báo “cây bút” số D10 hình tròn đường kính 0,25 mm; <code>D02</code> là nhấc bút di chuyển, <code>D01</code> là hạ bút kéo đường, <code>D03</code> là chấm một điểm (dùng cho pad); <code>M02*</code> là hết tệp. Chú ý toạ độ: 3 mm viết thành <code>3000000</code> vì số nguyên bằng mm nhân một triệu. Tệp thật do KiCad sinh ra có thêm nhiều thuộc tính, nhưng cốt lõi y như vậy.</p>
<p>Bước cuối trước khi gửi: mở bộ Gerber vừa xuất bằng <strong>Gerber Viewer</strong> của KiCad (hoặc một trình xem Gerber khác) và nhìn từng lớp một. Đây là cách kiểm “thứ nhà máy sẽ nhận” chứ không phải “thứ tôi nghĩ mình gửi”. Nhà làm mạch còn chạy một vòng kiểm khả năng sản xuất (DFM — Design for Manufacturing: thiết kế sao cho sản xuất được) trên tệp bạn gửi và thường báo lại nếu có thứ họ không làm được; số lượng đặt tối thiểu, thời gian chờ và giá thì khác nhau theo từng nơi và từng thời điểm, hãy xem trên trang của họ, đừng tin bài viết nào cố định.</p>
<p><strong>Khi mạch về tay:</strong> (1) nhìn bằng mắt xem có xước/đứt đường; (2) dùng đồng hồ vạn năng đo thông mạch giữa vài điểm đã biết (bài 1.5, 4.2) và đo xem GND không chập với 5 V <em>trước khi</em> hàn gì cả; (3) hàn theo thứ tự thấp trước, cao sau (điện trở, rồi LED, rồi đầu nối) — an toàn mỏ hàn theo bài 4.2; (4) cấp nguồn và chạy một chương trình thử tất cả (<em>bring-up</em>, mục 🔌 dưới).</p>
<p><strong>Còn sai thì sao?</strong> Sản phẩm thật luôn có “revision” (phiên bản bản vẽ): rev A, rev B… vì lần đầu hiếm khi hoàn hảo. Lỗi nhỏ trên bản đã in được sửa tạm bằng dao cắt đường hoặc <em>dây vá</em> (bodge wire: một sợi dây hàn thêm), nhưng đó là cách sống tạm. Bài 4.1 kể một chuyện về Raspberry Pi 4 vì hai chân cấu hình dùng chung một điện trở — một lỗi sơ đồ phải sửa ở bản board sau. Nói cách khác: soát kỹ trước khi đặt luôn rẻ hơn.</p>
<div class="callout ok"><p><strong>Bạn chưa có phần cứng? Vẫn học được trọn bài này.</strong> KiCad miễn phí, cài trên máy Mac hoặc Windows, không cần tài khoản (tải ở trang chính thức kicad.org). Hãy vẽ TL-1 đến bước xuất Gerber rồi xem bằng Gerber Viewer — chưa cần đặt làm. Đặt mạch thật chỉ là bước thêm khi bạn đã sẵn sàng. Mô phỏng mạch TL-1 thì làm trên Wokwi (mục 🔌).</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>PCB là thứ vật lý nên không có “mô phỏng đồng” trong trình duyệt; ta kiểm bằng ba cách: chương trình 05–07 ở trên (DRC, nối thông, Gerber), KiCad trên máy bạn, và mô phỏng <em>mạch điện + firmware</em> của TL-1 trên Wokwi. Wokwi chạy dự án mới không cần đăng nhập.</p>
<p><strong>(a) Wokwi — bring-up TL-1.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, thêm ba LED (đỏ, vàng, xanh), ba điện trở 330 Ω và một nút nhấn, rồi nối như đúng bảng nối của PCB:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>R1 (330 Ω)</td><td>đầu 1</td><td>⇒ UNO chân 2</td></tr>
<tr><td>R1</td><td>đầu 2</td><td>⇒ LED đỏ, chân A (anode)</td></tr>
<tr><td>LED đỏ</td><td>chân C (cathode)</td><td>⇒ GND</td></tr>
<tr><td>R2 (330 Ω) → LED vàng</td><td>đầu 1 / A / C</td><td>⇒ UNO chân 3 / R2 đầu 2 / GND</td></tr>
<tr><td>R3 (330 Ω) → LED xanh</td><td>đầu 1 / A / C</td><td>⇒ UNO chân 4 / R3 đầu 2 / GND</td></tr>
<tr><td>Nút nhấn</td><td>một chân bên trái (1.l)</td><td>⇒ UNO chân 5</td></tr>
<tr><td>Nút nhấn</td><td>chân bên trái còn lại (2.l)</td><td>⇒ GND</td></tr>
</tbody>
</table>
<p>Dán sketch dưới đây vào Wokwi (cũng là tệp <code>08-wokwi-bringup.ino</code> trong thư mục chạy thử), bấm Start rồi mở Serial Monitor:</p>
<pre><code class="language-cpp">const int PIN_LED[3] = {2, 3, 4};   // LED đỏ, vàng, xanh
const int PIN_NUT = 5;              // nút nối D5 và GND

void setup() {
  Serial.begin(9600);
  for (int i = 0; i &lt; 3; i++) pinMode(PIN_LED[i], OUTPUT);
  pinMode(PIN_NUT, INPUT_PULLUP);   // kéo lên trong chip: nhả = 1, nhấn = 0
  for (int i = 0; i &lt; 3; i++) {     // thử từng LED: lỗi lắp/hàn lộ ra ở đây
    digitalWrite(PIN_LED[i], HIGH); delay(300);
    digitalWrite(PIN_LED[i], LOW);
  }
  Serial.println("TL-1 bring-up: 3 LED OK?");
}

int truoc = HIGH;
void loop() {
  int nay = digitalRead(PIN_NUT);
  if (nay != truoc) {               // chỉ báo khi đổi trạng thái
    Serial.println(nay == LOW ? "NUT: NHAN" : "NUT: NHA");
    for (int i = 0; i &lt; 3; i++) digitalWrite(PIN_LED[i], nay == LOW ? HIGH : LOW);
    truoc = nay;
  }
  delay(20);
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> lúc đầu ba LED lần lượt sáng 0,3 giây (đỏ, vàng, xanh) rồi tắt; Serial Monitor in dòng <code>TL-1 bring-up: 3 LED OK?</code>. Giữ nút: ba LED sáng cùng lúc và in <code>NUT: NHAN</code>; nhả nút: ba LED tắt và in <code>NUT: NHA</code>. (Tên chân như “1.l” và “A/C” có thể khác chút tuỳ phiên bản Wokwi — trong cửa sổ chọn linh kiện hãy rê chuột lên chân để xem tên.) Chương trình này mô phỏng đúng việc <em>bring-up</em> ngoài đời: bật từng thứ một khi nhận board mới, để lỗi hàn hay lỗi nối lộ ra từng chỗ. Phần logic giống demo nút/LED trong bài 4.3 và pull-up trong của bài 4.4; (đoạn này chạy trên Wokwi/board thật — xem 🔌).</p>
<p><strong>(b) Falstad — điện trở LED.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a>, dựng nguồn 5 V nối điện trở 330 Ω rồi LED xuống đất. <strong>Bạn sẽ thấy</strong> dòng gần 9 mA (khớp con số 9,09 mA của chương trình 01, nhưng có thể lệch chút vì mô hình LED của Falstad khác giả định Vf = 2,0 V của ta). Đổi điện trở thành 33 Ω rồi quan sát: dòng tăng gần mười lần, quá giới hạn LED — đó là “nếu bỏ điện trở hạn dòng thì sao”.</p>
<p><strong>(c) KiCad — làm TL-1 thật.</strong> Cài KiCad từ <a href="https://www.kicad.org/" target="_blank" rel="noopener">kicad.org</a>, tạo dự án mới tên TL-1, rồi làm theo thứ tự: vẽ sơ đồ theo bảng nối ở mục 2 → Annotate → ERC → gán footprint như bảng BOM ở mục 3 → Update PCB from Schematic → vẽ viền 40 × 24 mm trên Edge.Cuts → đặt linh kiện → đi dây → đổ vùng GND ở B.Cu → DRC → xuất Gerber và mở bằng Gerber Viewer. Tên menu có thể khác theo phiên bản; tài liệu từng bước nằm ở docs.kicad.org.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>). Từ thư mục gốc dự án:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-4-5-pcb-kicad/05-drc chay/emb-4-5-pcb-kicad/05-drc.c -lm
./chay/emb-4-5-pcb-kicad/05-drc</code></pre>
<p>Làm tương tự với <code>01-gan-footprint</code>, <code>02-don-vi-buoc-chan</code>, <code>03-day-dan</code>, <code>04-tu-bypass</code>, <code>06-noi-thong</code>, <code>07-gerber</code> (đổi tên tệp). Kết quả phải khớp các khối output ở trên. Thử “nếu… thì sao”: trong <code>05-drc.c</code> đổi <code>MIN_CLR</code> thành 0,10 rồi chạy lại xem lỗi nào biến mất; trong <code>04-tu-bypass.c</code> đổi <code>nh_moi_mm</code> hay <code>dt</code>; trong <code>06-noi-thong.c</code> đổi toạ độ đường lạ để nó nối hai mạng khác.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Quy trình:</strong> sơ đồ → soát sơ đồ (schematic review, bài 4.1/4.4) → bố trí → soát bố trí (layout review) → đi dây → DRC → soát lần cuối → xuất → đặt mẫu thử. Mỗi lần soát có một người <em>khác</em> người vẽ đọc, vì người vẽ nhìn lỗi của chính mình rất kém.</li>
<li><strong>Quy tắc theo nhà làm mạch:</strong> bộ quy tắc DRC được lấy từ bảng khả năng của chính nhà sản xuất sẽ làm mạch; cùng một thiết kế đổi nhà làm có thể phải đổi quy tắc.</li>
<li><strong>Quản lý phiên bản:</strong> tệp KiCad là văn bản nên đưa vào git, gắn tag cho từng revision gửi đi làm; bản vẽ gửi đi và bản đang sửa không được lẫn.</li>
<li><strong>Chuẩn:</strong> các công ty hay dùng chuẩn IPC (ví dụ IPC-2221 là chuẩn chung về thiết kế mạch in) làm tham chiếu cho độ rộng, khoảng hở; sản xuất hàng loạt thêm kiểm DFM/DFT (thiết kế để sản xuất/để kiểm thử), để lại điểm đo (test point) cho máy kiểm.</li>
<li><strong>Thử nghiệm:</strong> bring-up theo trình tự: đo thông mạch, đo nguồn khi chưa gắn chip, rồi cấp nguồn có giới hạn dòng, rồi mới nạp firmware (bài 5.4). Firmware bring-up chạy từng ngoại vi một.</li>
<li><strong>Ở mức học:</strong> mỗi đồ án nhóm có một “checklist trước khi đặt mạch” chung: ERC/DRC sạch, BOM khớp footprint, in 1:1 đã thử, đơn vị đã ghi, người khác soát, đã xem bằng Gerber Viewer.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>“Vì sao board có mặt phẳng mass?”</strong> — Điện trở rất thấp nên sụt áp mass nhỏ (không làm lệch ADC), đường về của tín hiệu ngắn nên ít nhiễu, và đi dây gọn vì chân mass chỉ cần chạm vào vùng đồng. Trả lời tốt nhắc thêm: phải kiểm đảo đồng không nối, và tránh cắt mặt phẳng bằng đường mạch dài.</li>
<li><strong>“DRC sạch thì có gửi đi làm ngay được chưa?”</strong> — Chưa. DRC chỉ kiểm hình học theo quy tắc. Còn phải ERC, soát sơ đồ bởi người khác, kiểm footprint với datasheet (bước chân, thứ tự chân, cực tính), xem bằng Gerber Viewer, và thường là in 1:1 thử.</li>
<li><strong>“Tụ bypass đặt ở đâu và vì sao?”</strong> — Sát chân nguồn của chip, đường tới chân nguồn và mass ngắn nhất, vì dây có điện cảm nên V = L·di/dt sụt áp khi chip kéo dòng đổi nhanh; tụ càng xa càng ít tác dụng.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1 — Sơ đồ nguyên lý</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">4.2 — Breadboard và hàn</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3 — Mô phỏng trước khi lắp</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 — Mức logic</a>.</li>
<li>Bài sau: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-6-lab">4.6 — Lab chương 4 + Mốc dự án 4</a> (đem quy trình này vào dự án của bạn); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-4-build-nap">5.4 — Từ mã nguồn tới silic</a> (nạp firmware vào board mới về).</li>
<li>Nền cần: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 — Tụ điện</a> (bypass), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4 — LED và điện trở hạn dòng</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5 — Đọc datasheet</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4 — Mass chung</a>.</li>
<li>↪ Đã học ở IOT102 3.1 và 11.3: <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">breadboard và mạch đầu tiên</a>; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-do-an-bao-ve">dựng, kiểm thử và bảo vệ đồ án</a> — bài này đi tiếp: biến mạch đồ án thành bản cố định.</li>
<li>Khoá khác: <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> — khi board mới về không chạy, đo trước rồi mới đoán.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-gan-footprint.c</code>. Tìm hai dòng LOI ở lần chạy đầu và nói bằng lời vì sao mỗi lỗi sẽ làm hỏng board thật.</li>
<li>Mở <code>05-drc.c</code>, đổi <code>MIN_CLR</code> thành <code>0.04</code> và chạy lại. Lỗi nào còn, lỗi nào biến mất? Giải thích vì sao nới quy tắc làm bớt lỗi mà board không an toàn hơn.</li>
<li>Mở <code>06-noi-thong.c</code>, đặt <code>//</code> trước dòng thêm “đường lạ” (dòng có <code>T[nt++]</code>) và chạy lại. Trạng thái 4 báo gì?</li>
<li>Mở <code>layout.h</code>, đổi <code>BOARD_W</code> thành <code>26.0</code>, chạy lại <code>07-gerber</code> và nhìn hình viền. Pad nào tràn ra ngoài viền?</li>
<li>Trên Wokwi, lắp theo bảng ở 🔌 (a), dán sketch và quan sát Serial Monitor khi nhấn nút.</li>
</ol>
<p><strong>Đạt khi:</strong> (a) bước 1: lần chạy đầu in <code>-&gt; 2 loi</code> và lần hai in <code>-&gt; 0 loi</code>; (b) bước 2: ở bản có lỗi chỉ còn <code>-&gt; 5 loi</code> (dòng “T1 &lt;-&gt; T11” biến mất; dòng R1.2 và D1.A vẫn còn); (c) bước 3: trạng thái 4 in <code>-&gt; chua noi: 0, chap: 0   (sach)</code> và không còn dòng SHORT; (d) bước 4: ba pad D1.K, D2.K, D3.K (x = 27,54 mm) nằm ngoài viền mới, ngay bên phải ký tự <code>#</code>; (e) bước 5: Serial Monitor in <code>TL-1 bring-up: 3 LED OK?</code> lúc đầu rồi <code>NUT: NHAN</code>/<code>NUT: NHA</code> khi nhấn/nhả.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PCB (printed circuit board — mạch in)</span><span class="v">Tấm cách điện có đường đồng thay dây, linh kiện hàn lên.</span></div>
<div class="kv"><span class="k">Footprint (dấu chân linh kiện)</span><span class="v">Hình dạng pad, lỗ và viền của một linh kiện trên PCB; phải khớp linh kiện thật.</span></div>
<div class="kv"><span class="k">Netlist / ratsnest (danh sách mạng / đường cao su)</span><span class="v">Danh sách chân phải nối với nhau; đường mảnh cho thấy chỗ chưa đi dây.</span></div>
<div class="kv"><span class="k">ERC / DRC (kiểm luật điện / kiểm quy tắc thiết kế)</span><span class="v">ERC kiểm sơ đồ; DRC kiểm hình học PCB so với quy tắc của nhà làm mạch.</span></div>
<div class="kv"><span class="k">Via (lỗ nối lớp)</span><span class="v">Lỗ nhỏ mạ đồng nối đường mạch giữa hai lớp.</span></div>
<div class="kv"><span class="k">Ground plane (mặt phẳng mass)</span><span class="v">Vùng đồng rộng nối GND, điện trở thấp, đường về tín hiệu ngắn.</span></div>
<div class="kv"><span class="k">Gerber (tệp Gerber)</span><span class="v">Tệp văn bản lệnh vẽ cho từng lớp (đồng, chống hàn, lụa, viền) gửi nhà máy.</span></div>
<div class="kv"><span class="k">Bring-up (khởi động board mới)</span><span class="v">Bật và kiểm từng phần của board mới về, từ nguồn tới từng ngoại vi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>PCB là bước sau mô phỏng và breadboard: thứ tự đúng là mô phỏng → breadboard → PCB; lỗi sơ đồ bị “đúc” vào đồng nên phải soát trước.</li>
<li>Sơ đồ là nguồn sự thật: ERC bắt lỗi điện, nhưng ERC sạch chưa phải mạch đúng.</li>
<li>Footprint là dấu chân thật của linh kiện: kiểm số pad, bước chân (2,54 mm = 100 mil), thứ tự chân với datasheet, và in 1:1 thử.</li>
<li>Độ rộng đường theo dòng, mặt phẳng mass cho sụt áp thấp và đường về ngắn, tụ bypass sát chân nguồn vì dây có điện cảm.</li>
<li>DRC kiểm hình học theo quy tắc của nhà làm mạch; kết nối chưa nối hay chập là lỗi nguy hiểm nhất; DRC xanh chưa nghĩa mạch chạy được.</li>
<li>Xuất Gerber + khoan, xem lại bằng Gerber Viewer, rồi bring-up từng phần khi board về; TL-1 vẽ được trọn trên máy mà không cần phần cứng.</li>
</ul>

<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">KiCad — tài liệu chính thức</span><span class="lc-sub">Hướng dẫn nhập môn, Schematic Editor, PCB Editor, Gerber Viewer; đọc phần Getting Started trước.</span></span>
</a>
<a class="link-card" href="https://www.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">KiCad — trang chính</span><span class="lc-sub">Tải phần mềm miễn phí cho Windows, macOS, Linux.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-read-a-schematic" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Read a Schematic</span><span class="lc-sub">Nhắc lại cách đọc sơ đồ trước khi vẽ sơ đồ của riêng bạn.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Cách thêm linh kiện, nối dây và mở Serial Monitor trong mô phỏng.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter</span><span class="lc-sub">Trang tổng quan sứ mệnh bị mất năm 1999 — bài học về đơn vị đo.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng nhanh mạch LED + điện trở để kiểm dòng trước khi vẽ PCB.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — 🧪 Lab 4: Read, test, simulate and check a circuit + 🛠 Project milestone 4|||4.6 — 🧪 Lab 4: Đọc, kiểm, mô phỏng và soát mạch + 🛠 Mốc dự án 4",
      slug: "emb-4-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Năm thử thách bằng mã C chạy thật (giá trị sơ đồ, thông mạch, mô phỏng RC, mức logic, kiểm PCB) ôn cả chương 4, rồi áp vào đề tài dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Lab + Project milestone 4</span>
<h2>You read schematics, check continuity, simulate an RC, check logic levels and check a PCB in code — then apply it to your own topic</h2>
<p class="lead">Five challenges written as C functions with a test harness (they run RED first; fix them until GREEN) revise the whole of chapter 4: values on a schematic, continuity on a schematic and on a breadboard, RC simulation, 5 V and 3.3 V logic levels, and PCB checks. Then you do Project milestone 4: a "from schematic to circuit board" dossier for your own topic.</p>
<p>In IOT102 you built circuits on a breadboard and in Tinkercad, then debounced a button in software (↪ Already covered in IOT102 3.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Ohm's law, breadboard and the first circuit</a>; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4 — Debouncing a push button properly</a>). It all worked there because the KIT had already chosen the voltages, parts and wiring for you. Chapter 4 teaches the work <em>before and around</em> plugging in wires: reading schematics, building, simulating, choosing logic levels, drawing a PCB. This lesson makes you <strong>calculate, predict and only then check</strong>, and lets the machine tell you whether you were right. All five challenges run on your computer, no hardware needed; the simulator section 🔌 uses Wokwi and Falstad in the browser.</p>

<h3>🎯 Scenario: a group project team building a soil-moisture station hits five problems at once</h3>
<p>A made-up situation for learning (not about any particular team). A team of four builds a "soil-moisture station": an ESP32 board (3.3 V logic), a sensor module that runs on 5 V, a configuration button and a status LED. They borrow a KIT from the library, build a trial on a breadboard, then want to order a printed circuit board. Along the way they run into:</p>
<ol>
<li>The schematic is finished and looks complete, but the real circuit gets no signal: <strong>one forgotten wire</strong>, or two pins whose net names differ slightly. How can a machine find what human eyes missed? (lesson 4.1)</li>
<li>On the breadboard a resistor has <strong>both legs in the same column</strong>, so it is no longer a resistor; a 5 V wire grazes ground. How can you <em>calculate</em> whether two holes are connected? (lesson 4.2)</li>
<li>The button makes the program read one press as many. They need a debounce capacitor: <strong>how long</strong> until it reaches the threshold, and how wrong is step-by-step simulation compared with the formula? (lesson 4.3)</li>
<li>The sensor module outputs 5 V and the ESP32 pin only tolerates 3.3 V. <strong>Can they be wired directly</strong>, which voltage divider is right, and what range should the pull-up resistor be chosen from? (lesson 4.4)</li>
<li>When drawing the PCB, a footprint is entered with the wrong pitch unit, a trace is too narrow for the big current, and two pads sit too close. How do you <strong>check before paying for boards</strong>? (lesson 4.5)</li>
</ol>
<p>All five problems have names and methods in chapter 4. Each challenge below is one of them: you write the right function, and the test harness runs on your machine and reports GREEN or RED for each line.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Challenge 1</span><span class="lz-t">Reading values on a schematic</span><span class="lz-d">Lesson 4.1: turn "4k7", "100n", "2R2" into numbers to calculate with.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 2</span><span class="lz-t">Continuity</span><span class="lz-d">Lessons 4.1 and 4.2: nets, breadboard holes, detecting a short.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 3</span><span class="lz-t">RC simulation</span><span class="lz-d">Lesson 4.3: formula, Euler step, debounce time.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 4</span><span class="lz-t">Logic levels</span><span class="lz-d">Lesson 4.4: noise margin, divider, pull-up resistor.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 5</span><span class="lz-t">PCB checks</span><span class="lz-d">Lesson 4.5: mm and mil, trace current, gap, annular ring.</span></div>
</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Schematic (4.1)</div><div class="lz-nsub">The drawing of intent: symbols, nets, values. A machine can read it as a connection list.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Building it (4.2)</div><div class="lz-nsub">Breadboard then soldering: the same schematic, but assembly mistakes belong to REALITY, not to the schematic.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Simulation (4.3)</div><div class="lz-nsub">Try before you build; understand what a simulator really computes and what it forgets.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Logic levels (4.4)</div><div class="lz-nsub">Two chips only "understand" each other when the datasheet numbers allow it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">PCB (4.5)</div><div class="lz-nsub">The drawing for manufacturing: footprints, traces, DRC, Gerber.</div></div></div>
</div>
<p>The two diagrams above tell one story: chapter 4 goes from <em>intent</em> (the schematic) to the <em>physical thing</em> (breadboard, PCB), with <em>simulation</em> as the bridge in between, and <em>logic levels</em> as the condition for the chips to talk at all. This lab runs in exactly that order.</p>
<p>The picture above is the team's lab bench: an ESP32 board, a sensor module, a push button and an LED plugged into a breadboard with a tangle of wires. This is the scene where the five problems above happen: a human looking at tangled wires easily misses a fault, while a machine reads net after net. If the picture does not show, no problem — the lesson is complete without it.</p>

<h3>🛠 Preparation and method: RED test first, then GREEN</h3>
<p>Every challenge runs on your machine. You need a terminal and a C compiler (the <code>cc</code> command; on a Mac install the Xcode command-line tools, Linux has the <code>gcc</code> package, Windows can use WSL or MinGW). Create the folder <code>chay/emb-4-6-lab/</code> and save each piece of code below as a file with exactly the name written on its first line. Each challenge has two files: <code>0N-khoi-dau.c</code> (the functions are empty, the test harness is complete) and <code>0Nb-loi-giai.c</code> (filled in). The lesson prints only the function part; the harness at the end of each file is the <code>CHECK(…)</code> lines you already see in the output. The project milestone and the extra challenge also need the file <code>lab4.h</code>: it merges the five solutions so other programs can reuse them. To merge without errors: at the top write exactly once <code>#ifndef LAB4_H</code>, <code>#define LAB4_H</code> and the lines <code>#include &lt;ctype.h&gt;</code>, <code>&lt;math.h&gt;</code>, <code>&lt;stdio.h&gt;</code>, <code>&lt;stdlib.h&gt;</code>; then paste the functions of the five solutions verbatim (only the functions, not <code>main</code> or the harness); at the end write <code>#endif</code>.</p>
<pre><code class="language-bash">mkdir -p chay/emb-4-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-4-6-lab/01-khoi-dau chay/emb-4-6-lab/01-khoi-dau.c -lm
./chay/emb-4-6-lab/01-khoi-dau
# Project milestone and extra challenge: lab4.h must sit in the same folder as 06-mau-moc.c
cc -std=c11 -Wall -O2 -o chay/emb-4-6-lab/06-mau-moc chay/emb-4-6-lab/06-mau-moc.c -lm
./chay/emb-4-6-lab/06-mau-moc</code></pre>
<p>The <code>-lm</code> flag links the math library (needed for <code>exp</code>, <code>log</code>, <code>pow</code>, <code>hypot</code>). The method of the professional firmware engineer: <strong>run the test harness while the functions are still empty and see it RED; fix one function at a time; run again until nothing is red</strong> (called "red–green"). Seeing red first proves the harness can catch real mistakes. Five C tips used throughout, a few lines each:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>struct</code> and <code>typedef</code> (bundling several numbers into one "record")</span><span class="v">Challenge 4 bundles a chip's six numbers into <code>Chip</code>: <code>Chip esp = {3.3, 0.825, …};</code>, then access them as <code>esp.vcc</code>, or <code>tx-&gt;vcc</code> when you hold a pointer <code>tx</code> to the record.</span></div>
  <div class="kv"><span class="k"><code>const Chip *tx</code> (a pointer to a record, read-only)</span><span class="v">Pass the address of the record instead of copying all of it; <code>const</code> promises the function will not change it. Call it as <code>nmh(&amp;uno, &amp;esp)</code>: the <code>&amp;</code> takes an address.</span></div>
  <div class="kv"><span class="k">Bit flags <code>f |= 4</code>, <code>f &amp; 4</code> (several errors in one integer)</span><span class="v">One bit per error: 1, 2, 4. <code>f |= 4</code> turns on bit "4" without touching the others; <code>(f &amp; 4) != 0</code> asks "is bit 4 on?". Two errors at once give <code>f = 5</code> (1 + 4). This is exactly the style of status flags in a chip register (lesson 5.3).</span></div>
  <div class="kv"><span class="k">An array <code>int p[10]</code> as a "who represents whom" table</span><span class="v"><code>p[i]</code> records the parent node of node i. An array passed to a function is always an address, so <code>join(p, a, b)</code> changes the caller's own array.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code>, <code>CHECKF</code>, <code>CHECKT</code> (quick-check macros)</span><span class="v"><code>CHECK</code> compares integers, <code>CHECKT(name, got, expected, tolerance)</code> compares real numbers within a tolerance; they print GREEN or RED. Write once, use on many lines. A macro is text that is substituted before compilation.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the starter code</span><span class="lz-d">See RED, know exactly what is missing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Fix one function</span><span class="lz-d">One formula, a few lines.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run again</span><span class="lz-d">The red count goes down.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nothing red</span><span class="lz-d">Only now read the solution to compare approaches.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "GREEN so it is correct".</strong> A test harness proves only the cases it tries. When a function is empty and returns 0, some lines still come out GREEN (for example "0R = 0 ohm", "two pins not yet wired are not connected") because the right answer is also 0. A GREEN line while the function is empty means <em>that check is weak</em>, not that the function is right. When you write tests for your own topic, always include a case where an empty function is certain to go RED.</p></div>

<h3>1️⃣ Challenge 1 — Reading the values written on a schematic: "4k7", "100n", "2R2", "0R"</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1</a> you learned that schematics write values with letters: the letter in the middle of the number is both the <strong>multiplier</strong> and the decimal point, so <code>4k7</code> is 4.7 kΩ, <code>2R2</code> is 2.2 Ω, <code>100n</code> is 100 nF, and <code>0R</code> is a 0 Ω resistor (a "wire" shaped like a resistor). The reason for dropping the dot: a small print or a blurry photo smears "2.2k" into "22k" — ten times off.</p>
<table><thead><tr><th>Letter on the schematic</th><th>Multiplier</th><th>Example</th><th>Value</th></tr></thead><tbody>
<tr><td><code>R</code></td><td>×1</td><td><code>2R2</code>, <code>R47</code></td><td>2.2 Ω; 0.47 Ω</td></tr>
<tr><td><code>k</code> (kilo)</td><td>×10³</td><td><code>4k7</code></td><td>4700 Ω</td></tr>
<tr><td><code>M</code> (mega)</td><td>×10⁶</td><td><code>1M</code></td><td>1,000,000 Ω</td></tr>
<tr><td><code>p</code> (pico)</td><td>×10⁻¹²</td><td><code>27p</code></td><td>27 pF</td></tr>
<tr><td><code>n</code> (nano)</td><td>×10⁻⁹</td><td><code>100n</code></td><td>100 nF = 0.1 µF</td></tr>
<tr><td><code>u</code> (micro, written <code>u</code> instead of <code>µ</code>)</td><td>×10⁻⁶</td><td><code>10u</code></td><td>10 µF</td></tr>
</tbody></table>
<p><strong>Task.</strong> Write four functions: (1) <code>mult_of</code> — the multiplier of one letter; (2) <code>parse_value</code> — turn the whole string into a number; (3) <code>r_series</code> — two resistors written as text in series; (4) <code>r_parallel</code> — in parallel, remembering the special case of two 0 Ω resistors, which must not divide 0/0.</p>
<p class="note-ct">Starter code of challenge 1 — save as <code>01-khoi-dau.c</code> (the function part; the test harness is at the end of the file). The functions currently return 0: your job is to fill the bodies in place of the <code>return 0;</code> line.</p>
<pre><code class="language-c">// Multiplier of the letter inside a number: R=1, k=1e3, M=1e6, p=1e-12, n=1e-9, u=1e-6; any other letter returns 0
double mult_of(char c) {
  return 0;   // one switch on the letter
}

// Turn the text on a schematic into a number (ohm or farad): "4k7" -&gt; 4700, "2R2" -&gt; 2.2, "R47" -&gt; 0.47, "0R" -&gt; 0, "330" -&gt; 330
double parse_value(const char *s) {
  return 0;   // collect the leading digits; at a multiplier letter, collect the rest as the decimal part
}

// Two resistors in series, written as text: a + b
double r_series(const char *a, const char *b) {
  return 0;   // add the two parsed values
}

// Two resistors in parallel: a·b/(a+b); if both are 0 return 0 (never divide 0/0)
double r_parallel(const char *a, const char *b) {
  return 0;   // guard a zero sum first
}</code></pre>
<p>First run (shortened). The program prints in Vietnamese: <code>ĐỎ</code> = RED, <code>XANH</code> = GREEN, <code>KẾT QUẢ</code> = RESULT, <code>lưới</code> = net, <code>thông</code> = connected. (The output is not translated because it must match the real program run.) Most lines are red, but some lines are "falsely" green — exactly as the trap above warns:</p>
<div class="out">== Thử thách 1: đọc giá trị trên sơ đồ — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    4k7 = 4700 ohm: được 0, cần 4700
  ĐỎ    2R2 = 2,2 ohm: được 0, cần 2.2
  ĐỎ    R47 = 0,47 ohm: được 0, cần 0.47
  ĐỎ    1M = 1e6 ohm: được 0, cần 1e+06
  ĐỎ    330 = 330 ohm (không chữ): được 0, cần 330
…
KẾT QUẢ: 3/14 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Everyday picture.</strong> Like writing a price as "4m7" (four million seven): the letter is both the unit and the decimal point, so there is no need to write "4.7 million". Electronics does the same with "4k7". Misreading one letter makes the whole number wrong. <strong>What if…?</strong> If you read <code>2k2</code> as 22 kΩ and build it: an LED behind a resistor ten times bigger barely glows; in the opposite case, reading 22 kΩ as 2.2 kΩ where a current limit is needed gives ten times the current — enough to damage an LED.</p></div>

<h3>2️⃣ Challenge 2 — Continuity: nets (union-find) and breadboard holes</h3>
<p>In lesson 4.1 you saw that a schematic is really a <strong>list of nets</strong> (a net is a set of pins joined by wires). In lesson 4.2 you learned that a breadboard hides wires in its five-hole columns. Both are the same problem: <em>are these two points in the same net?</em> The data structure for it is called <strong>union-find</strong> ("union" merges, "find" looks up the representative).</p>
<p><strong>Everyday picture.</strong> Each group of friends has a "representative". When two groups decide to meet as one, the representative of one group simply accepts the other's representative as boss. To know whether two people are in the same group, ask each one's representative and see whether they are the same. The array <code>p[i]</code> records node i's "boss"; whoever has <code>p[i] == i</code> is the representative (root) of its net.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">One net per node</span><span class="lz-d">p[i] = i for every i; the number of nets equals the number of nodes.</span></div>
  <div class="lz-step"><span class="lz-k">Each wire</span><span class="lz-t">join(a, b)</span><span class="lz-d">Find the roots of a and b; if different, hang one root under the other: two nets become one.</span></div>
  <div class="lz-step"><span class="lz-k">Ask</span><span class="lz-t">connected(a, b)</span><span class="lz-d">Compare the root of a with the root of b: equal means continuity.</span></div>
  <div class="lz-step"><span class="lz-k">Report</span><span class="lz-t">count_nets</span><span class="lz-d">Count the nodes that are still roots: that is the number of nets.</span></div>
</div>
<p>And this is how your breadboard becomes numbers. In the sample model a column has ten holes <code>a</code> to <code>j</code>; rows <code>a–e</code> are joined underneath, rows <code>f–j</code> are joined, but the two halves are separated by the centre gap. So each column has only two "nodes", and the function <code>hole_node</code> turns (column, row) into a node number:</p>
<table><thead><tr><th>Hole</th><th>(10,a)</th><th>(10,b)</th><th>(10,e)</th><th>(10,f)</th><th>(10,j)</th><th>(11,a)</th></tr></thead><tbody>
<tr><td>Node (hole_node)</td><td>18</td><td>18</td><td>18</td><td>19</td><td>19</td><td>20</td></tr>
<tr><td>Meaning</td><td colspan="3">same upper half of column 10: connected</td><td colspan="2">lower half of column 10: connected, NOT connected to the upper half</td><td>another column: not connected</td></tr>
</tbody></table>
<p>(The numbers 18, 19, 20 come from the formula <code>(column − 1) × 2 + 0 or 1</code>: column 10 → 9 × 2 = 18.) The model has 30 columns; change it to match your breadboard. The function must also reject holes that do not exist (column 31, row <code>k</code>) by returning −1.</p>
<p><strong>Task.</strong> Write five functions: <code>find_root</code>, <code>join</code> (returns 1 if it just merged two different nets, 0 if they were already one net — that "0" is how you detect a <em>redundant wire</em>), <code>connected</code>, <code>count_nets</code>, <code>hole_node</code>. The harness rebuilds the LED + button circuit of lesson 4.1 (10 nodes, 5 wires), then simulates a fault: a wire from +5 V to GND.</p>
<pre><code class="language-c">// Find the "root" of the net holding node x: p[x] is the parent node, a root has p[x] == x
int find_root(const int *p, int x) {
  return 0;   // walk up the parents until p[x] == x
}

// Join two nodes with a wire. Return 1 if they were in TWO different nets (just merged), 0 if already in the same net
int join(int *p, int a, int b) {
  return 0;   // find the roots of a and b; if different, hang a's root under b's root
}

// 1 if the two nodes are in the same net (continuity), else 0
int connected(const int *p, int a, int b) {
  return 0;   // compare the two roots
}

// Count the nets among n nodes (each net has exactly one root)
int count_nets(const int *p, int n) {
  return 0;   // count the nodes with p[i] == i
}

// The node number of a breadboard hole. Columns 1..30, rows 'a'..'j'; rows a–e of a column are joined, rows f–j are joined, the two halves SEPARATED by the centre gap. Out of range returns -1
int hole_node(int col, char row) {
  return 0;   // (col−1)·2 plus 0 for the a–e half or 1 for the f–j half
}</code></pre>
<div class="out">== Thử thách 2: thông mạch — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    trước khi nối: 10 lưới: được 0, cần 10
  ĐỎ    nối D13–R1.1 lần đầu trả 1: được 0, cần 1
  ĐỎ    nối R1.2–D1.A trả 1: được 0, cần 1
  ĐỎ    nối D1.K–GND trả 1: được 0, cần 1
  ĐỎ    nối GND–SW1.2 trả 1: được 0, cần 1
…
KẾT QUẢ: 5/21 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Inside the breadboard.</strong> Each five-hole column is a small U-shaped metal clip holding the part legs, hidden under the plastic (lesson 4.2). The function <code>hole_node</code> simply records that physical fact as a number: "holes in the same half of a column = one electrical node". <strong>What if…?</strong> Plug a resistor with its two legs into <code>(10,b)</code> and <code>(10,d)</code>: both legs are the same node, the current goes straight through the metal clip, and the resistor is shorted while the circuit still looks "fully populated". This is the most common mistake the first time you use a library KIT.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — testing "is connected" but forgetting "must NOT be connected".</strong> It is easy to write only "A connects to B" cases and forget the opposite: "+5 V must <em>not</em> connect to GND", "GPIO18 must <em>not</em> connect to GPIO19". Most serious faults are shorts — two things that must NOT be joined being joined. The harness above has both kinds; when you write yours for your topic, you need both too.</p></div>

<h3>3️⃣ Challenge 3 — RC simulation: the exact formula, the Euler step and the debounce time</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3</a> you saw Falstad compute currents and voltages in small time steps. Here you build a tiny simulator for an RC circuit (a resistor in series with a capacitor) yourself and compare it with the exact formula. When an empty capacitor is charged through a resistor R from a source Vs, the capacitor voltage at time t is <code>V = Vs · (1 − e^(−t/RC))</code>; the product <code>R·C</code> is the time constant <strong>τ (tau)</strong>, the time for the capacitor to reach about 63% of the source.</p>
<p><strong>The Euler method (simulating with small steps).</strong> Instead of using the formula, cut time into steps of <code>dt</code> and loop: in each step the current through R is <code>i = (Vs − V) / R</code>; this current adds <code>i · dt / C</code> volts to the capacitor. Accumulate over many steps and you are done. This is how a circuit simulator works at its simplest, and it also shows its limit: <strong>the bigger the step, the more the error</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">V = 0</span><span class="lz-d">The capacitor is empty; the difference from the source is largest.</span></div>
  <div class="lz-step"><span class="lz-k">Every step</span><span class="lz-t">i = (Vs − V) / R</span><span class="lz-d">The smaller the difference, the smaller the current.</span></div>
  <div class="lz-step"><span class="lz-k">Update</span><span class="lz-t">V += i · dt / C</span><span class="lz-d">The capacitor receives more charge; the voltage creeps up.</span></div>
  <div class="lz-step"><span class="lz-k">Repeat</span><span class="lz-t">steps times</span><span class="lz-d">The curve bends over, approaching the source but never touching it.</span></div>
</div>
<p><strong>Task.</strong> Write four functions: <code>rc_exact</code> (the formula), <code>rc_euler</code> (step simulation), <code>t_cross</code> (the time for the capacitor to reach a level <code>vth</code>, i.e. the inverted formula: <code>t = −R·C·ln(1 − vth/Vs)</code>; return −1 if the level can never be reached) and <code>r_for_time</code> (solve backwards for the R that reaches a level after exactly t seconds). Application: a button is released, the signal line is pulled up to 5 V through 10 kΩ with a capacitor in parallel; a microcontroller pin counts it as HIGH only when the voltage is ≥ 0.6 · 5 V = 3 V (the ATmega328P threshold from lesson 4.4). The time for the capacitor to reach 3 V is the "filter window": bounce faster than that is swallowed.</p>
<pre><code class="language-c">// Capacitor voltage after t seconds charging from 0 V through R toward the source vs: vs·(1 − e^(−t/RC))
double rc_exact(double vs, double r, double c, double t) {
  return 0;   // one formula, using exp
}

// The same job done like a simulator: loop steps times with step dt, each step v += (vs − v)/R · dt / C, starting at v = 0
double rc_euler(double vs, double r, double c, double dt, int steps) {
  return 0;   // current i = (vs − v)/R; the voltage rises by i·dt/C
}

// Time (seconds) for the capacitor to charge from 0 V up to vth: −R·C·ln(1 − vth/vs). Return −1 if vth &lt; 0 or vth ≥ vs (never reached)
double t_cross(double vs, double vth, double r, double c) {
  return 0;   // guard an invalid vth, then invert the charging formula
}

// The resistor R that lets capacitor c reach vth after exactly t seconds: R = t / (−C·ln(1 − vth/vs)). Return −1 if vth ≤ 0 or vth ≥ vs
double r_for_time(double vs, double vth, double c, double t) {
  return 0;   // invert t_cross to solve for R
}</code></pre>
<div class="out">== Thử thách 3: mô phỏng RC — mã khởi đầu, chạy bộ kiểm tra ==
  XANH  rc_exact: t = 0 thì 0 V
  ĐỎ    rc_exact: sau 1 tau = 3,1606 V: được 0, cần 3.1606 (±0.0001)
  ĐỎ    rc_exact: sau 5 tau = 4,9663 V: được 0, cần 4.9663 (±0.0001)
  ĐỎ    rc_euler: dt = 1 ms, 1000 bước ≈ 3,16 V: được 0, cần 3.1606 (±0.002)
  ĐỎ    rc_euler: dt = 1 s, 1 bước = 5 V (bước thô): được 0, cần 5 (±1e-09)
…
KẾT QUẢ: 1/12 XANH — còn ĐỎ, sửa tiếp</div>
<p>Once it is green, also run <code>09-rc-bang.c</code> (needs <code>lab4.h</code>). The two tables below are real output; every number is an <strong>example under the assumptions</strong> printed at the head of each line:</p>
<div class="out">== Bảng 1: Euler so với công thức (R = 10 kohm, C = 100 uF, nguồn 5 V, đo tại t = 1 s = 1 tau) ==
công thức đúng: 3.1606 V
dt (s)     bước  Euler (V)  lệch (V)
1          1        5.0000     +1.8394   
0.1        10       3.2566     +0.0960   
0.01       100      3.1698     +0.0092   
0.001      1000     3.1615     +0.0009   

== Bảng 2: pull-up 10 kohm lên 5 V, ngưỡng HIGH của UNO = 3,0 V (0,6 x 5 V) ==
C        tau (ms)   tới 3 V (ms)
10n      0.100      0.092       
100n     1.000      0.916       
220n     2.200      2.016       
470n     4.700      4.307       
1u       10.000     9.163       

Giả định: nút nảy khoảng 5 ms (đo trên nút của bạn mới biết). Cần tụ lên tới ngưỡng sau ít nhất 5 ms:
R cho C = 100n để đạt 5 ms: 54568 ohm
R cho C = 470n để đạt 5 ms: 11610 ohm</div>
<p>Reading table 1: a coarse step (dt = 1 s, one step) gives 5 V — completely wrong (the right value is 3.16 V). Cutting the step ten times cuts the error about ten times (0.096 → 0.0092 → 0.0009 V). Professional circuit simulators use cleverer algorithms than Euler, but the lesson stays: <em>a simulation result depends on the time step</em>. Reading table 2: a 100 nF capacitor with 10 kΩ filters only about 0.9 ms; to filter a 5 ms bounce (assumed) you need a 1 µF capacitor or a bigger resistor — the result of <code>r_for_time</code> in the last two lines.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing a simulation is "exact" because it prints many digits.</strong> Table 1 shows that the same circuit with the same physical formula changes its answer from 5.0000 down to 3.1615 just by changing <code>dt</code>. The number of decimals says nothing about correctness. Before trusting a simulation: change the step, and compare against the formula or a measurement.</p></div>
<div class="callout warn"><p><strong>What if…? The other half of the debounce capacitor.</strong> This challenge only computed the <em>charging</em> side through R. When the button closes, the charged capacitor discharges straight through the contacts with <em>no series resistance</em>, so the peak current is large and the contacts wear out. The real design adds a small series resistor (about 100 Ω–1 kΩ) between the button and the capacitor, or uses a Schmitt-trigger input or software debounce. And a capacitor alone is only half of a solution: a microcontroller input threshold is not a perfect Schmitt trigger, so a slowly rising edge can still be read as several transitions near the threshold.</p></div>

<h3>4️⃣ Challenge 4 — Logic levels: noise margin, "can I wire it directly", the divider and the pull-up</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4</a> you learned the four numbers that decide whether two chips understand each other: the listening chip needs an input of at least <strong>VIH min</strong> to count it as HIGH and at most <strong>VIL max</strong> to count it as LOW; the talking chip guarantees an output of at least <strong>VOH min</strong> when HIGH and at most <strong>VOL max</strong> when LOW. The <strong>noise margin</strong> (spare room so that noise does not cause a misread) for the high level is <code>NMH = VOH min (talker) − VIH min (listener)</code>, for the low level <code>NML = VIL max (listener) − VOL max (talker)</code>. A negative margin means the datasheet does not guarantee it. The four numbers come from datasheets (ATmega328P rev. 7810D section 28.2; ESP32 Series Datasheet table 5-3), already used in lesson 4.4:</p>
<table><thead><tr><th>Chip</th><th>VCC</th><th>VIL max</th><th>VIH min</th><th>VOL max</th><th>VOH min</th><th>Max input</th></tr></thead><tbody>
<tr><td>UNO (ATmega328P at 5 V)</td><td>5.0 V</td><td>1.5 V</td><td>3.0 V</td><td>0.8 V</td><td>4.1 V</td><td>5.5 V</td></tr>
<tr><td>ESP32 (3.3 V)</td><td>3.3 V</td><td>0.825 V</td><td>2.475 V</td><td>0.33 V</td><td>2.64 V</td><td>3.6 V</td></tr>
<tr><td>ATmega328P at 3.3 V</td><td>3.3 V</td><td>0.99 V</td><td>1.98 V</td><td>0.5 V</td><td>2.3 V</td><td>3.8 V</td></tr>
</tbody></table>
<p class="note-ct"><strong>Reading the table honestly.</strong> VOL/VOH are <em>guaranteed</em> figures at the load current written in the datasheet, and the rows do not use the same load: the UNO row is at IOL/IOH = 20 mA, the ATmega328P 3.3 V row is taken at VCC = 3 V and about 5–10 mA. With a light load (a few hundred µA) the real levels are better than these figures, but a design still relies on the guaranteed numbers.</p>
<p><strong>Task.</strong> Write the functions: <code>nmh</code>, <code>nml</code>; <code>link_flags</code> (three error flags: bit 1 high margin negative, bit 2 low margin negative, bit 4 the talker's high level exceeds the listener's maximum input voltage; return 0 if a direct link is fine); <code>divider_out</code> and <code>divider_ok</code> (does the voltage divider pass at both 4.1 V and 5.5 V); <code>rise_ns</code> (rise time); and three pull-up functions — <code>pullup_rmin</code> (large enough that the current when pressed stays under <code>i_max</code>), <code>pullup_rmax</code> (small enough that the line rises within <code>t_max</code>), <code>pullup_pick</code> (choose an E12 value between the two ends, or return 0 if the two requirements contradict).</p>
<pre><code class="language-c">typedef struct { double vcc, vil_max, vih_min, vol_max, voh_min, vin_abs_max; } Chip;

// HIGH noise margin when tx talks and rx listens: tx's VOHmin minus rx's VIHmin
double nmh(const Chip *tx, const Chip *rx) {
  return 0;   // one subtraction
}

// LOW noise margin: rx's VILmax minus tx's VOLmax
double nml(const Chip *tx, const Chip *rx) {
  return 0;   // one subtraction, the other way round
}

// Error flags when wiring tx → rx directly: bit 1 if HIGH margin &lt; 0; bit 2 if LOW margin &lt; 0; bit 4 if tx's high level (= tx's vcc) exceeds rx's absolute maximum input voltage. Return 0 if the direct link is fine
int link_flags(const Chip *tx, const Chip *rx) {
  return 0;   // three comparisons, combined with the | operator
}

// Output of a voltage divider: vin · r2 / (r1 + r2)
double divider_out(double vin, double r1, double r2) {
  return 0;   // the divider formula
}

// 1 if the divider (r1 on top, r2 at the bottom) gives rx a high-enough level at vin_min (≥ VIHmin) AND not too high at vin_max (≤ vin_abs_max)
int divider_ok(double r1, double r2, double vin_min, double vin_max, const Chip *rx) {
  return 0;   // compute the two extreme points and compare with the two limits
}

// 10% → 90% rise time (ns) of a line with resistance r (ohm) and capacitance c (pF): ln(9)·R·C
double rise_ns(double r_ohm, double c_pf) {
  return 0;   // remember pF → F and seconds → ns
}

// The SMALLEST pull-up (ohm) so that the current when the button is pressed stays under i_max_ma: vcc / i_max
double pullup_rmin(double vcc, double i_max_ma) {
  return 0;   // Ohm's law, mA to A
}

// The LARGEST pull-up (ohm) so that the 10→90% rise time stays under t_max_ns with capacitance c_pf: R = t / (ln9 · C)
double pullup_rmax(double t_max_ns, double c_pf) {
  return 0;   // invert rise_ns
}

// The LARGEST E12 value not above rmax that is still ≥ rmin; if none, return 0. E12 = 10 12 15 18 22 27 33 39 47 56 68 82, times 10, 100…
double pullup_pick(double rmin, double rmax) {
  return 0;   // walk the decades and the rising E12 list; the last value still ≤ rmax wins
}</code></pre>
<div class="out">== Thử thách 4: mức logic — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    nmh UNO → ESP32 = +1,625 V: được 0, cần 1.625 (±1e-09)
  ĐỎ    nmh ESP32 → UNO = −0,36 V: được 0, cần -0.36 (±1e-09)
  ĐỎ    nml UNO → ESP32 = +0,025 V: được 0, cần 0.025 (±1e-09)
  ĐỎ    UNO → ESP32: chỉ lỗi bit 4 (quá áp): được 0, cần 4
  ĐỎ    ESP32 → UNO: chỉ lỗi bit 1 (mức cao không đủ): được 0, cần 1
…
KẾT QUẢ: 4/17 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Everyday picture.</strong> Two chips are like two people talking through a thin wall. The talker guarantees "at least this loud" (VOH min); the listener only hears clearly when it is "at least that loud" (VIH min). The noise margin is the spare room between those two levels: noise that arrives inside the spare room still lets you hear correctly. If the guaranteed loudness is below the minimum the listener needs, hearing it is a matter of luck. <strong>What if…?</strong> Wire the UNO's 5 V pin straight into an ESP32 pin: the 5 V high level is above the 3.6 V input limit in the table, so the flag has bit 4 — the chip may be damaged at once or have its life shortened. In the opposite direction, ESP32 → UNO has only bit 1: the datasheet does not <em>guarantee</em> a high level that is enough for the UNO, although many real boards still work; "works on my desk" is not "guaranteed".</p></div>
<div class="callout ok"><p><strong>Inside the chip.</strong> Every pin of the ATmega328P has protection diodes to VCC and to GND (datasheet section 13.1). Put a voltage clearly above VCC on the input and the diode on the VCC side opens, so a current flows into the chip's supply — small enough and the chip tolerates it briefly, large and it heats up and fails. The divider in this challenge pushes the voltage down before it reaches that diode.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking the divider only at 5.0 V.</strong> A 5 V supply is not exactly 5.00 V: in the table above the chip even runs up to 5.5 V, and the talker's high level may be only 4.1 V. A divider that looks right at 5.0 V can fall short at 4.1 V (not enough VIH) or overshoot at 5.5 V (over the input limit). The function <code>divider_ok</code> checks both ends — a designer's habit must be to check <em>every boundary point</em>, not just the middle one.</p></div>
<div class="callout warn"><p><strong>Warning — ESP32 strapping pins.</strong> Passing the level check is not enough on the ESP32: a few pins (on the classic ESP32, for example GPIO0, 2, 5, 12 and 15) are <em>strapping pins</em> — the chip reads their voltage at the moment of reset to choose the boot mode (GPIO0 low = download mode; GPIO12 sets the flash voltage). A divider, pull-up, button or module output hanging on such a pin can hold it at the wrong level and the board will not boot, although every margin above is positive. Look up your exact board's strapping table, avoid these pins for the sample circuits, and see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> (ESP32 family: pins to avoid).</p></div>

<h3>5️⃣ Challenge 5 — PCB checks: mm and mil, trace current, gap, annular ring</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5</a> you saw that a PCB has two worlds of units: <strong>mm</strong> (metric) and <strong>mil</strong> (a thousandth of an inch, 1 mil = 0.0254 mm). Through-hole part legs are usually 100 mil apart, exactly 2.54 mm. Mixing the two systems is a classic mistake; below is an example on the scale of a spacecraft. This challenge turns the checks you did by hand in lesson 4.5 into functions:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Footprint</span><span class="lz-v"><code>pitch_match</code>: does the pitch in the library (mm) match the pitch of the real part (mil).</span></div>
  <div class="lz-layer"><span class="lz-k">Trace</span><span class="lz-v"><code>trace_imax</code>, <code>trace_r_mohm</code>: which width carries the current, and what is its resistance.</span></div>
  <div class="lz-layer"><span class="lz-k">Pad and hole</span><span class="lz-v"><code>pad_gap_mm</code>, <code>ring_mm</code>: the gap between two pads and the annular ring around a drilled hole.</span></div>
  <div class="lz-layer"><span class="lz-k">Rules</span><span class="lz-v"><code>drc_flags</code>: compare those three numbers with the board house's rules (here ASSUMED rules: gap ≥ 0.20; ring ≥ 0.15; trace width ≥ 0.20 mm).</span></div>
</div>
<p><strong>Task.</strong> Write the functions: <code>mil_to_mm</code>, <code>mm_to_mil</code>, <code>trace_imax</code> (an IPC-2221-style formula as in lesson 4.5: <code>I = 0.048 · ΔT^0.44 · A^0.725</code> with A the cross-section in square mil, outer layer; this is an <strong>approximate</strong> formula — the board house gives the official figure), <code>trace_r_mohm</code> (copper wire resistance <code>R = ρ·L/(w·t)</code>), <code>pad_gap_mm</code>, <code>ring_mm</code>, <code>drc_flags</code> and <code>pitch_match</code>.</p>
<pre><code class="language-c">// Convert mil to mm (1 mil = 0.0254 mm, exact)
double mil_to_mm(double mil) {
  return 0;   // multiply by 0.0254
}

// Convert mm to mil
double mm_to_mil(double mm) {
  return 0;   // divide by 0.0254
}

// Maximum current (A) for an outer-layer trace, IPC-2221-style formula (approximate): I = 0.048 · dT^0.44 · A^0.725, A = cross-section in square mil = (w/0.0254)·(t/1000/0.0254), w in mm, t in µm, dT the allowed temperature rise (°C)
double trace_imax(double w_mm, double t_um, double dT) {
  return 0;   // convert the cross-section to square mil, then apply the formula
}

// Resistance (mΩ) of a trace segment of length l_mm, width w_mm, copper thickness t_um: R = ρ·L/(w·t), ρ = 1.68e-8 ohm·metre
double trace_r_mohm(double l_mm, double w_mm, double t_um) {
  return 0;   // convert mm/µm to metres; the result in ohm times 1000
}

// Copper gap between two round pads (centre, diameter): centre distance minus both radii
double pad_gap_mm(double x1, double y1, double d1, double x2, double y2, double d2) {
  return 0;   // hypot for the centre distance
}

// Annular ring around a drilled hole: (pad diameter − hole diameter) / 2
double ring_mm(double pad_d, double drill) {
  return 0;   // one calculation
}

// Mini DRC with ASSUMED rules: gap ≥ 0.20; ring ≥ 0.15; trace width ≥ 0.20 (mm). Flags: bit 1 gap, bit 2 ring, bit 4 trace width. 0 = pass
int drc_flags(double gap, double ring, double width) {
  return 0;   // three comparisons against the rule constants
}

// 1 if the footprint pitch (mm) matches the part's pitch (mil) within 0.01 mm
int pitch_match(double fp_mm, double part_mil) {
  return 0;   // convert mil to mm and compare with the tolerance
}</code></pre>
<div class="out">== Thử thách 5: PCB — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    100 mil = 2,54 mm: được 0, cần 2.54 (±1e-09)
  ĐỎ    2,54 mm = 100 mil: được 0, cần 100 (±1e-09)
  ĐỎ    khứ hồi mil → mm → mil: được 0, cần 37 (±1e-09)
  ĐỎ    đường 0,25 mm, đồng 35 µm, dT 10 °C: ~0,88 A: được 0, cần 0.88 (±0.01)
  ĐỎ    đường 1,0 mm: ~2,39 A: được 0, cần 2.39 (±0.01)
…
KẾT QUẢ: 3/20 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout danger"><p><strong>A real incident: Mars Climate Orbiter (1999).</strong> NASA's Mars probe was lost when entering Mars orbit in 1999. The root cause according to NASA's investigation: one piece of software produced engine impulse data in English units (pound-force seconds) while another expected metric units (newton-seconds). No hardware failed; two unit systems simply went unchecked at the boundary. The lesson for you: at <em>every point where data moves from one system to another</em> — footprint library (mm) and part (mil), mV and V, mA and µA — there must be an automatic check, and the function <code>pitch_match</code> is exactly that kind of check. (Source: NASA's Mars Climate Orbiter mission page, see the card at the end of the lesson.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "DRC is green so the board is right".</strong> The function <code>drc_flags</code> only compares three numbers with the rules; it does not know whether pin 3 of the footprint is the LED's positive pin, or whether the pitch of a whole row matches the real part. Lesson 4.5 called this a "geometry scanner": it checks shapes, not intent. Checking intent is your job: compare the datasheet with the footprint, print at 1:1 on paper and lay the real part on it.</p></div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try it yourself first. Read tier 1 only when stuck, then tier 2, then tier 3. Tier 3 is almost the solution — reading it ends your chance to think it through yourself.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 — a direction</th><th>Tier 2 — closer</th><th>Tier 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · Values</td><td>Three parts: the leading digits, the multiplier letter, the trailing digits. The multiplier letter replaces the decimal point.</td><td>Collect digits into <code>head</code>; if the next character is a multiplier take its factor and collect more digits into <code>tail</code>. Join <code>head</code> + "." + <code>tail</code> and call <code>atof</code>.</td><td><code>mult_of</code> is a <code>switch</code>; <code>snprintf(buf, …, "%s%s%s", head, t ? "." : "", tail)</code> then <code>atof(buf) * m</code>. Parallel: guard <code>x + y == 0</code> before dividing.</td></tr>
<tr><td>2 · Continuity</td><td>Each node points up to a "boss" until you reach a node pointing at itself.</td><td><code>join</code> only compares two roots; if different, hang one root under the other. <code>hole_node</code>: check the range first, then compute from column and half.</td><td><code>while (p[x] != x) x = p[x];</code> · <code>p[ra] = rb;</code> · <code>(col - 1) * 2 + (row &lt;= 'e' ? 0 : 1)</code>.</td></tr>
<tr><td>3 · RC</td><td>Invert the formula: from <code>vth = vs(1 − e^(−t/RC))</code> solve for t with the natural logarithm (<code>log</code> in C).</td><td>Guard <code>vth &lt; 0</code> or <code>vth &gt;= vs</code> before calling <code>log</code> (the logarithm of a number ≤ 0 is meaningless). Euler: one line inside the loop.</td><td><code>v += (vs - v) / r * dt / c;</code> · <code>-r * c * log(1.0 - vth / vs)</code> · <code>t / (-c * log(1.0 - vth / vs))</code>.</td></tr>
<tr><td>4 · Logic levels</td><td>The noise margins are two subtractions; the flags are three comparisons combined.</td><td><code>f |= 1</code> when <code>nmh &lt; 0</code>, <code>f |= 2</code> when <code>nml &lt; 0</code>, <code>f |= 4</code> when <code>tx-&gt;vcc &gt; rx-&gt;vin_abs_max</code>. <code>divider_ok</code> checks two boundary points.</td><td>Convert units: pF × 10⁻¹², mA × 10⁻³, seconds to ns × 10⁹. <code>pullup_pick</code>: outer loop <code>scale</code> ×10, inner loop 12 rising E12 values; the last one still ≤ rmax wins, then compare with rmin.</td></tr>
<tr><td>5 · PCB</td><td>One multiplication or division by 0.0254; every other function is one formula.</td><td>Cross-section A (mil²) = width (mil) × thickness (mil): convert both from mm and µm first. <code>pad_gap_mm</code> uses <code>hypot</code> for the centre distance.</td><td><code>0.048 * pow(dT, 0.44) * pow(a, 0.725)</code> · <code>1.68e-8 * (l*1e-3) / ((w*1e-3) * (t*1e-6)) * 1000.0</code> · <code>fabs(fp_mm - mil_to_mm(part_mil)) &lt; 0.01</code>.</td></tr>
</tbody></table>

<h3>📊 Grading rubric (10 points total)</h3>
<p>Mark yourself before submitting; the reviewer (or a study partner) uses exactly this table.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: 14/14 green (0.75); explain why schematics write "4k7" instead of "4.7k" (0.25)</td><td>1.0</td></tr>
<tr><td>Challenge 2: 21/21 green (1.0); explain why checking "must NOT be connected" matters as much as "must be connected", and why the centre gap splits each breadboard column into two nodes (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 3: 12/12 green (0.75); read table 1 and say why a large step dt makes Euler wrong (0.25)</td><td>1.0</td></tr>
<tr><td>Challenge 4: 17/17 green (1.0); explain why <code>divider_ok</code> checks two boundary points instead of only 5.0 V, and why ESP32 → UNO is not "guaranteed" although it often works (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 5: 20/20 green (0.75); explain why a green DRC is not enough (0.25)</td><td>1.0</td></tr>
<tr><td>🛠 Project milestone 4: schematic + BOM with letter-style values (0.75); netlist + short/ERC check by function (0.75); logic-level table for every chip pair with flags (0.75); debounce/pull-up with calculation (0.5); PCB plan with footprints, trace current, DRC (0.75); one number compared on a simulator (0.5)</td><td>4.0</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>These are the function bodies after filling in; the test harness does not change. Run again: you see 14/14, 21/21, 12/12, 17/17 and 20/20 green.</p>
<h4>Challenge 1</h4>
<pre><code class="language-c">// Multiplier of the letter inside a number: R=1, k=1e3, M=1e6, p=1e-12, n=1e-9, u=1e-6; any other letter returns 0
double mult_of(char c) {
  switch (c) {
    case 'R': return 1.0;
    case 'k': return 1e3;
    case 'M': return 1e6;
    case 'p': return 1e-12;
    case 'n': return 1e-9;
    case 'u': return 1e-6;
    default:  return 0.0;
  }
}

// Turn the text on a schematic into a number (ohm or farad): "4k7" -&gt; 4700, "2R2" -&gt; 2.2, "R47" -&gt; 0.47, "0R" -&gt; 0, "330" -&gt; 330
double parse_value(const char *s) {
  char head[16] = {0}, tail[16] = {0};
  int i = 0, h = 0, t = 0;
  while ((isdigit((unsigned char)s[i]) || s[i] == '.') &amp;&amp; h &lt; 15) head[h++] = s[i++];
  double m = 1.0;
  if (s[i] != '&#92;0' &amp;&amp; mult_of(s[i]) != 0.0) {
    m = mult_of(s[i++]);
    while (isdigit((unsigned char)s[i]) &amp;&amp; t &lt; 15) tail[t++] = s[i++];
  }
  char buf[40];
  snprintf(buf, sizeof buf, "%s%s%s", head, t ? "." : "", tail);
  return atof(buf) * m;
}

// Two resistors in series, written as text: a + b
double r_series(const char *a, const char *b) {
  return parse_value(a) + parse_value(b);
}

// Two resistors in parallel: a·b/(a+b); if both are 0 return 0 (never divide 0/0)
double r_parallel(const char *a, const char *b) {
  double x = parse_value(a), y = parse_value(b);
  if (x + y == 0.0) return 0.0;
  return x * y / (x + y);
}</code></pre>
<div class="out">== Thử thách 1: đọc giá trị trên sơ đồ — lời giải, chạy bộ kiểm tra ==
  XANH  4k7 = 4700 ohm
  XANH  2R2 = 2,2 ohm
  XANH  R47 = 0,47 ohm
  XANH  1M = 1e6 ohm
  XANH  330 = 330 ohm (không chữ)
  XANH  100n = 1e-7 F
  XANH  10u = 1e-5 F
  XANH  27p = 2,7e-11 F
  XANH  0R = 0 ohm (điện trở 0 Ω)
  XANH  22k gấp 10 lần 2k2
  XANH  nối tiếp 4k7 + 2k2 = 6900
  XANH  song song 10k // 10k = 5000
  XANH  song song 4k7 // 0R = 0 (dây chập)
  XANH  song song 0R // 0R = 0 (không chia 0/0)
KẾT QUẢ: 14/14 XANH — xong thử thách 1</div>
<p>Note the <code>0R</code> line: the result 0 is correct, so even an empty function "passes" this line — that is why the harness has many other lines. <code>22k / 2k2 = 10</code> catches exactly the smudged-dot mistake described above.</p>
<h4>Challenge 2</h4>
<pre><code class="language-c">// Find the "root" of the net holding node x: p[x] is the parent node, a root has p[x] == x
int find_root(const int *p, int x) {
  while (p[x] != x) x = p[x];
  return x;
}

// Join two nodes with a wire. Return 1 if they were in TWO different nets (just merged), 0 if already in the same net
int join(int *p, int a, int b) {
  int ra = find_root(p, a), rb = find_root(p, b);
  if (ra == rb) return 0;
  p[ra] = rb;
  return 1;
}

// 1 if the two nodes are in the same net (continuity), else 0
int connected(const int *p, int a, int b) {
  return find_root(p, a) == find_root(p, b);
}

// Count the nets among n nodes (each net has exactly one root)
int count_nets(const int *p, int n) {
  int c = 0;
  for (int i = 0; i &lt; n; i++) if (find_root(p, i) == i) c++;
  return c;
}

// The node number of a breadboard hole. Columns 1..30, rows 'a'..'j'; rows a–e of a column are joined, rows f–j are joined, the two halves SEPARATED by the centre gap. Out of range returns -1
int hole_node(int col, char row) {
  if (col &lt; 1 || col &gt; 30 || row &lt; 'a' || row &gt; 'j') return -1;
  return (col - 1) * 2 + (row &lt;= 'e' ? 0 : 1);
}</code></pre>
<div class="out">== Thử thách 2: thông mạch — lời giải, chạy bộ kiểm tra ==
  XANH  trước khi nối: 10 lưới
  XANH  nối D13–R1.1 lần đầu trả 1
  XANH  nối R1.2–D1.A trả 1
  XANH  nối D1.K–GND trả 1
  XANH  nối GND–SW1.2 trả 1
  XANH  nối SW1.1–D2 trả 1
  XANH  sau 5 dây: còn 5 lưới
  XANH  D13 thông R1.1
  XANH  D13 KHÔNG thông D1.A (R1 ngăn giữa)
  XANH  D1.K thông SW1.2 (cùng GND)
  XANH  nối lại D1.K–SW1.2 trả 0 (đã cùng lưới)
  XANH  +5V chưa thông GND
  XANH  lỗi: kéo dây +5V–GND trả 1
  XANH  lỗi: +5V giờ thông D1.K (CHẬP NGUỒN)
  XANH  hole (10,a) cùng nửa (10,e)
  XANH  hole (10,e) KHÁC (10,f) — rãnh giữa
  XANH  hole (10,a) KHÁC (11,a) — cột khác
  XANH  hole cột 31 ngoài phạm vi = -1
  XANH  hole hàng k ngoài phạm vi = -1
  XANH  chân R cắm (10,b) và (10,d) chập
  XANH  chân R cắm (10,b) và (11,b) không chập
KẾT QUẢ: 21/21 XANH — xong thử thách 2</div>
<p>The line "joining D1.K–SW1.2 again returns 0" is a <strong>redundant wire</strong>: the two pins already share the GND net. In a real schematic a redundant wire is harmless; but on a breadboard, a "redundant" wire joining two things you thought were in different nets is a sign you misunderstand the circuit.</p>
<h4>Challenge 3</h4>
<pre><code class="language-c">// Capacitor voltage after t seconds charging from 0 V through R toward the source vs: vs·(1 − e^(−t/RC))
double rc_exact(double vs, double r, double c, double t) {
  return vs * (1.0 - exp(-t / (r * c)));
}

// The same job done like a simulator: loop steps times with step dt, each step v += (vs − v)/R · dt / C, starting at v = 0
double rc_euler(double vs, double r, double c, double dt, int steps) {
  double v = 0.0;
  for (int i = 0; i &lt; steps; i++) v += (vs - v) / r * dt / c;
  return v;
}

// Time (seconds) for the capacitor to charge from 0 V up to vth: −R·C·ln(1 − vth/vs). Return −1 if vth &lt; 0 or vth ≥ vs (never reached)
double t_cross(double vs, double vth, double r, double c) {
  if (vth &lt; 0.0 || vth &gt;= vs) return -1.0;
  return -r * c * log(1.0 - vth / vs);
}

// The resistor R that lets capacitor c reach vth after exactly t seconds: R = t / (−C·ln(1 − vth/vs)). Return −1 if vth ≤ 0 or vth ≥ vs
double r_for_time(double vs, double vth, double c, double t) {
  if (vth &lt;= 0.0 || vth &gt;= vs) return -1.0;
  return t / (-c * log(1.0 - vth / vs));
}</code></pre>
<div class="out">== Thử thách 3: mô phỏng RC — lời giải, chạy bộ kiểm tra ==
  XANH  rc_exact: t = 0 thì 0 V
  XANH  rc_exact: sau 1 tau = 3,1606 V
  XANH  rc_exact: sau 5 tau = 4,9663 V
  XANH  rc_euler: dt = 1 ms, 1000 bước ≈ 3,16 V
  XANH  rc_euler: dt = 1 s, 1 bước = 5 V (bước thô)
  XANH  rc_euler: dt = 0,1 s, 10 bước sai &gt; 0,05 V so với đúng
  XANH  t_cross 5 V → 3 V với 10k, 100n = 0,9163 ms
  XANH  t_cross: ngưỡng bằng nguồn = −1 (không tới)
  XANH  t_cross: ngưỡng âm = −1
  XANH  r_for_time: 5 ms tới 3 V với 100 nF = 54,57 kΩ
  XANH  khứ hồi: t_cross(r_for_time(...)) = 5 ms
  XANH  r_for_time: ngưỡng 0 = −1
KẾT QUẢ: 12/12 XANH — xong thử thách 3</div>
<p>The case "threshold equal to the source = −1": in the formula the capacitor approaches the source but never reaches it exactly, so "how long" has no finite answer. The function returns −1 rather than letting <code>log(0)</code> produce infinity that then spreads into later calculations.</p>
<h4>Challenge 4</h4>
<pre><code class="language-c">typedef struct { double vcc, vil_max, vih_min, vol_max, voh_min, vin_abs_max; } Chip;

// HIGH noise margin when tx talks and rx listens: tx's VOHmin minus rx's VIHmin
double nmh(const Chip *tx, const Chip *rx) {
  return tx-&gt;voh_min - rx-&gt;vih_min;
}

// LOW noise margin: rx's VILmax minus tx's VOLmax
double nml(const Chip *tx, const Chip *rx) {
  return rx-&gt;vil_max - tx-&gt;vol_max;
}

// Error flags when wiring tx → rx directly: bit 1 if HIGH margin &lt; 0; bit 2 if LOW margin &lt; 0; bit 4 if tx's high level (= tx's vcc) exceeds rx's absolute maximum input voltage. Return 0 if the direct link is fine
int link_flags(const Chip *tx, const Chip *rx) {
  int f = 0;
  if (nmh(tx, rx) &lt; 0.0) f |= 1;
  if (nml(tx, rx) &lt; 0.0) f |= 2;
  if (tx-&gt;vcc &gt; rx-&gt;vin_abs_max) f |= 4;
  return f;
}

// Output of a voltage divider: vin · r2 / (r1 + r2)
double divider_out(double vin, double r1, double r2) {
  return vin * r2 / (r1 + r2);
}

// 1 if the divider (r1 on top, r2 at the bottom) gives rx a high-enough level at vin_min (≥ VIHmin) AND not too high at vin_max (≤ vin_abs_max)
int divider_ok(double r1, double r2, double vin_min, double vin_max, const Chip *rx) {
  return divider_out(vin_min, r1, r2) &gt;= rx-&gt;vih_min &amp;&amp; divider_out(vin_max, r1, r2) &lt;= rx-&gt;vin_abs_max;
}

// 10% → 90% rise time (ns) of a line with resistance r (ohm) and capacitance c (pF): ln(9)·R·C
double rise_ns(double r_ohm, double c_pf) {
  return log(9.0) * r_ohm * (c_pf * 1e-12) * 1e9;
}

// The SMALLEST pull-up (ohm) so that the current when the button is pressed stays under i_max_ma: vcc / i_max
double pullup_rmin(double vcc, double i_max_ma) {
  return vcc / (i_max_ma * 1e-3);
}

// The LARGEST pull-up (ohm) so that the 10→90% rise time stays under t_max_ns with capacitance c_pf: R = t / (ln9 · C)
double pullup_rmax(double t_max_ns, double c_pf) {
  return (t_max_ns * 1e-9) / (log(9.0) * (c_pf * 1e-12));
}

// The LARGEST E12 value not above rmax that is still ≥ rmin; if none, return 0. E12 = 10 12 15 18 22 27 33 39 47 56 68 82, times 10, 100…
double pullup_pick(double rmin, double rmax) {
  static const long e12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  double best = 0.0;
  for (long scale = 1; scale &lt;= 1000000L; scale *= 10)
    for (int i = 0; i &lt; 12; i++)
      if ((double)(e12[i] * scale) &lt;= rmax) best = (double)(e12[i] * scale);
  return best &gt;= rmin ? best : 0.0;
}</code></pre>
<div class="out">== Thử thách 4: mức logic — lời giải, chạy bộ kiểm tra ==
  XANH  nmh UNO → ESP32 = +1,625 V
  XANH  nmh ESP32 → UNO = −0,36 V
  XANH  nml UNO → ESP32 = +0,025 V
  XANH  UNO → ESP32: chỉ lỗi bit 4 (quá áp)
  XANH  ESP32 → UNO: chỉ lỗi bit 1 (mức cao không đủ)
  XANH  ESP32 → ATmega328P 3,3 V: nối thẳng được (0)
  XANH  ATmega328P 3,3 V → ESP32: lỗi bit 1
  XANH  chia áp 5 V qua 2k / 3k3 = 3,113 V
  XANH  2k / 3k3 đúng cả hai điểm (4,1 V và 5,5 V)
  XANH  2k2 / 3k3 THIẾU ở 4,1 V
  XANH  1k / 2k VƯỢT ở 5,5 V
  XANH  rise_ns: 1245 ohm, 22 pF = 60,2 ns
  XANH  pullup_rmin: 5 V, 0,5 mA = 10 kΩ
  XANH  pullup_rmax: 1000 ns, 100 pF = 4,55 kΩ
  XANH  pullup_rmax: 1000 ns, 20 pF = 22,76 kΩ
  XANH  pick(10k..22,7k) = 22 kΩ (E12)
  XANH  pick(10k..4,55k) = 0 (mâu thuẫn, không có đáp án)
KẾT QUẢ: 17/17 XANH — xong thử thách 4</div>
<p>The last two <code>pullup_pick</code> lines show that a design can be <strong>self-contradictory</strong>: a current ≤ 0.5 mA demands R ≥ 10 kΩ, while a rise time ≤ 1 µs with 100 pF demands R ≤ about 4.55 kΩ — no R satisfies both (this is an example with the assumptions 5 V, 0.5 mA, 1000 ns, 100 pF). The function returns 0 instead of "trying to find some number". With 20 pF there is an answer: 22 kΩ. When a designer meets a contradiction, one requirement must go (reduce the wire capacitance, accept slower…), not pick a resistor at random.</p>
<h4>Challenge 5</h4>
<pre><code class="language-c">// Convert mil to mm (1 mil = 0.0254 mm, exact)
double mil_to_mm(double mil) {
  return mil * 0.0254;
}

// Convert mm to mil
double mm_to_mil(double mm) {
  return mm / 0.0254;
}

// Maximum current (A) for an outer-layer trace, IPC-2221-style formula (approximate): I = 0.048 · dT^0.44 · A^0.725, A = cross-section in square mil = (w/0.0254)·(t/1000/0.0254), w in mm, t in µm, dT the allowed temperature rise (°C)
double trace_imax(double w_mm, double t_um, double dT) {
  double a_mil2 = (w_mm / 0.0254) * (t_um / 1000.0 / 0.0254);
  return 0.048 * pow(dT, 0.44) * pow(a_mil2, 0.725);
}

// Resistance (mΩ) of a trace segment of length l_mm, width w_mm, copper thickness t_um: R = ρ·L/(w·t), ρ = 1.68e-8 ohm·metre
double trace_r_mohm(double l_mm, double w_mm, double t_um) {
  return 1.68e-8 * (l_mm * 1e-3) / ((w_mm * 1e-3) * (t_um * 1e-6)) * 1000.0;
}

// Copper gap between two round pads (centre, diameter): centre distance minus both radii
double pad_gap_mm(double x1, double y1, double d1, double x2, double y2, double d2) {
  return hypot(x2 - x1, y2 - y1) - d1 / 2.0 - d2 / 2.0;
}

// Annular ring around a drilled hole: (pad diameter − hole diameter) / 2
double ring_mm(double pad_d, double drill) {
  return (pad_d - drill) / 2.0;
}

// Mini DRC with ASSUMED rules: gap ≥ 0.20; ring ≥ 0.15; trace width ≥ 0.20 (mm). Flags: bit 1 gap, bit 2 ring, bit 4 trace width. 0 = pass
int drc_flags(double gap, double ring, double width) {
  int f = 0;
  if (gap &lt; 0.20) f |= 1;
  if (ring &lt; 0.15) f |= 2;
  if (width &lt; 0.20) f |= 4;
  return f;
}

// 1 if the footprint pitch (mm) matches the part's pitch (mil) within 0.01 mm
int pitch_match(double fp_mm, double part_mil) {
  return fabs(fp_mm - mil_to_mm(part_mil)) &lt; 0.01;
}</code></pre>
<div class="out">== Thử thách 5: PCB — lời giải, chạy bộ kiểm tra ==
  XANH  100 mil = 2,54 mm
  XANH  2,54 mm = 100 mil
  XANH  khứ hồi mil → mm → mil
  XANH  đường 0,25 mm, đồng 35 µm, dT 10 °C: ~0,88 A
  XANH  đường 1,0 mm: ~2,39 A
  XANH  đường rộng hơn chịu dòng lớn hơn
  XANH  100 mm, 0,25 mm, 35 µm: 192 mΩ
  XANH  100 mm, 1 mm, 35 µm: 48 mΩ
  XANH  hai pad Ø1,8 mm cách tâm 2,54 mm: hở 0,74
  XANH  hai pad Ø1,8 mm cách tâm 1,9 mm: hở 0,10
  XANH  pad chéo (0,0) và (3,4): tâm cách 5 mm
  XANH  vòng đồng Ø1,8 lỗ Ø1,0 = 0,4 mm
  XANH  vòng đồng Ø1,8 lỗ Ø1,7 = 0,05 mm
  XANH  DRC đạt: hở 0,74, vòng 0,4, đường 0,25 → 0
  XANH  DRC lỗi hở (0,10) → bit 1
  XANH  DRC lỗi vòng đồng (0,05) → bit 2
  XANH  DRC lỗi cả ba → 7
  XANH  bước chân 2,54 mm khớp 100 mil
  XANH  bước chân 2,0 mm KHÔNG khớp 100 mil
  XANH  nhầm đơn vị: 2,54 mm so với '100' mm → không khớp (0,1 mil)
KẾT QUẢ: 20/20 XANH — xong thử thách 5</div>
<p>The last line is the "wrong unit" case: 2.54 against the number 0.1 (mil) does not match, so the function reports 0. If someone enters a footprint pitch of 0.1 (thinking "inch") while the library reads mm, <code>pitch_match</code> blocks it before the order goes out.</p>

<h3>🚀 Stretch challenges (for those who want to go further)</h3>
<ol>
<li><strong>Mini ERC.</strong> Schematic software has an "ERC" (Electrical Rules Check). Write <code>erc_single_pin</code>: walk through every net and report which net has only <strong>one</strong> pin (usually a forgotten wire). The suggested version below uses <code>find_root</code> from challenge 2.</li>
<li><strong>Add the rule "two power sources on one net".</strong> Mark a few nodes as "power outputs" and report if two sources share a net (lesson 4.1 calls this two sources fighting).</li>
</ol>
<p class="note-ct">Suggested solution for item 1 — file <code>07-them.c</code>, needs <code>lab4.h</code>. It builds exactly the sample circuit of the project milestone below, once with all wires and once with the SEN_OUT–R2.1 wire deliberately missing.</p>
<pre><code class="language-c">// Count the nets with exactly one pin and print that pin's name; pin[i] = 1 if node i is a component pin
int erc_single_pin(const int *p, int n, const char *const *name) {
  int found = 0;
  for (int r = 0; r &lt; n; r++) {
    if (find_root(p, r) != r) continue;             // visit each net once, at its root
    int count = 0, last = -1;
    for (int i = 0; i &lt; n; i++) if (find_root(p, i) == r) { count++; last = i; }
    if (count == 1) { printf("  CẢNH BÁO  lưới chỉ có 1 chân: %s&#92;n", name[last]); found++; }
  }
  return found;
}</code></pre>
<div class="out">== ERC mini, bản đúng ==
kết quả: 0 cảnh báo

== ERC mini, bản quên dây SEN_OUT–R2.1 ==
  CẢNH BÁO  lưới chỉ có 1 chân: SEN_OUT
  CẢNH BÁO  lưới chỉ có 1 chân: R2.1
kết quả: 2 cảnh báo</div>

<h3>🛠 Project milestone 4 — The schematic-to-PCB dossier for your topic</h3>
<p class="note-ct">This milestone applies the knowledge of chapter 4 to <strong>the topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, continuing Milestone 1 (power budget, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">lesson 1.6</a>), Milestone 2 (parts table, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-6-lab">lesson 2.6</a>) and Milestone 3 (power stage, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-7-lab">lesson 3.7</a>). If you have not registered yet, pick one of the topics in the table below or invent your own. A self-chosen topic follows the same general requirements — if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h4>✅ Required</h4>
<ol>
<li><strong>Schematic and BOM:</strong> the schematic of your topic (drawn in KiCad, or exported as PDF from the tool you use, or hand-drawn clearly) in <code>docs/so-do.pdf</code>; <code>docs/bom.md</code> lists every part with <strong>letter-style values</strong> (<code>4k7</code>, <code>100n</code>…) and you use <code>parse_value</code> to print them as numbers. Every net has a readable name.</li>
<li><strong>Netlist + checks in code:</strong> <code>firmware/lab4.h</code> (your functions) and <code>test_lab4.c</code> have <strong>at least 8 green tests</strong>, including at least one boundary case of <em>your own topic</em>. The program rebuilds your topic's nets with <code>join</code>, counts the nets, checks that <strong>power is not shorted to ground</strong> and that <strong>different signals do not touch</strong>, then runs the mini ERC (stretch challenge) on a version with a deliberately missing wire. Paste the output into <code>docs/ket-qua-kiem-thu-4.txt</code>.</li>
<li><strong>Logic-level table</strong> in <code>docs/muc-logic.md</code>: every chip/module pair that talks to each other in your topic, with numbers from datasheets (write the <strong>datasheet name and section</strong>); the <code>link_flags</code> value in each direction; how you handle a non-zero flag (a divider checked with <code>divider_ok</code>, a buffer/level-shifter chip, or a different part). If there is a button or a pulled-up line: the pull-up range from <code>pullup_rmin</code> to <code>pullup_rmax</code> with stated assumptions, and the E12 value you chose.</li>
<li><strong>Debounce/RC filter</strong> (if your topic has a button or switch): use <code>t_cross</code> and <code>r_for_time</code> to choose R and C; write your bounce-time assumption and say how you will <em>measure</em> it with hardware or in a simulator.</li>
<li><strong>PCB plan</strong> in <code>docs/pcb-ke-hoach.md</code>: a footprint for every part, each checked for pitch with <code>pitch_match</code>; a trace for the largest current of your topic (use <code>trace_imax</code>, and say it is an approximate estimate); <code>drc_flags</code> for the closest pair of pads; the real rules of the board house you plan to choose (taken from their site, with the source). If you have already drawn it in KiCad: attach the ERC and DRC results.</li>
<li><strong>Run it in a simulator:</strong> build a part of your topic's circuit on Falstad or Wokwi and compare <em>one number</em> with the program on your computer (for example the voltage after a divider, or an RC time); save a screenshot or the sketch in the repo.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Add a second ERC rule (two power sources on one net) and prove it catches a deliberate fault.</li><li>Measure for real (if you have a kit) the bounce time of a button with an interrupt pin or a logic analyzer (see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>) and then choose the capacitor again.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you do in Milestone 4</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>Schematic of three LEDs + pedestrian button; the button has an RC debounce or a calculated pull-up; mini ERC over every wire; PCB plan for the LED header row.</td></tr>
<tr><td>Mini elevator</td><td>Nets of the limit switches and floor buttons; logic levels of the stepper driver against the main chip; trace for the motor current.</td></tr>
<tr><td>Code + card door lock</td><td>Logic levels between keypad, card reader and main chip (every pair, both directions); debounce for the key rows; reader footprint.</td></tr>
<tr><td>Weather / air-quality station</td><td>Logic levels of each I2C sensor (bus pull-up resistors computed with <code>pullup_rmin/rmax</code>); PCB plan separating sensitive traces from power traces.</td></tr>
<tr><td>Smart home</td><td>Logic levels between the ESP32 and a relay module (an isolated relay module); 220 V loads ONLY simulated or with a supervisor; PCB plan keeping safe distances for the high-voltage part.</td></tr>
<tr><td>Line-following car</td><td>Reflective sensors and the motor driver against the chip's logic levels; sensor footprint; shared ground and motor-current trace.</td></tr>
<tr><td>Obstacle-avoiding car</td><td>An ultrasonic sensor with a 5 V output → a 3.3 V chip if you use one (a divider checked with <code>divider_ok</code>); ground and motor current.</td></tr>
<tr><td>Self-balancing two-wheel robot (hard — cut it down)</td><td>Only logic levels and the supply trace of the inertial sensor + motor driver; check the I2C bus.</td></tr>
<tr><td>Mini self-driving car with a camera (hard — cut it down)</td><td>Logic levels between the embedded computer (3.3 V) and the motor-control board; isolating the motor supply from the computer supply.</td></tr>
<tr><td>IoT device fleet with OTA</td><td>Schematic of one sensing node; the flashing port (UART/USB) and boot button per lesson 4.5; a PCB plan with test points.</td></tr>
<tr><td>Self-chosen</td><td>List every chip pair, every button and every large-current path of your topic; follow the general requirements.</td></tr>
</tbody></table>
<h4>▶️ Minimal working example — sample topic “Drawer-open alarm box”</h4>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. Every number is an <strong>example under assumptions</strong>: an ESP32 (3.3 V logic) reads a reed switch pulled up to 3.3 V through R1 = 10k, with a capacitor C1 = 470n for debounce; a vibration module running on 5 V, its output assumed to behave like a UNO pin (VOH min 4.1 V), connected through a divider R2 = 2k and R3 = 3k3; the bounce is assumed to last about 5 ms; header 2.54 mm, pads Ø1.8 mm, holes Ø1.0 mm, 35 µm copper. The file <code>06-mau-moc.c</code> below uses <code>lab4.h</code> (the five solutions merged) and really runs:</p>
<pre><code class="language-c">int main(void) {
  // ---- A. Values on the schematic
  printf("== A. Giá trị trên sơ đồ (đổi chữ ra số) ==&#92;n");
  const char *bom[][2] = {{"R1", "10k"}, {"R2", "2k"}, {"R3", "3k3"}, {"C1", "470n"}};
  for (int i = 0; i &lt; 4; i++) printf("%-3s %-5s = %g %s&#92;n", bom[i][0], bom[i][1], parse_value(bom[i][1]), bom[i][0][0] == 'R' ? "ohm" : "F");
  double rtot = r_series("2k", "3k3");
  printf("R2 + R3 nối tiếp = %.0f ohm; dòng từ chân tín hiệu của module qua cầu chia áp ≈ %.3f mA ở 5 V&#92;n", rtot, 5.0 / rtot * 1000.0);

  // ---- B. The nets of the schematic
  printf("&#92;n== B. Lưới nối (union-find) ==&#92;n");
  enum { V33, G18, R1A, R1B, C1A, C1B, GND, SW1A, SW1B, SOUT, R2A, R2B, R3A, R3B, G19, N };
  const char *tn[N] = {"3V3", "GPIO18", "R1.1", "R1.2", "C1.1", "C1.2", "GND", "SW1.1", "SW1.2", "SEN_OUT", "R2.1", "R2.2", "R3.1", "R3.2", "GPIO19"};
  int wire[][2] = {{R1A, V33}, {R1B, G18}, {C1A, G18}, {C1B, GND}, {SW1A, G18}, {SW1B, GND}, {SOUT, R2A}, {R2B, G19}, {R3A, G19}, {R3B, GND}};
  int nw = (int)(sizeof wire / sizeof wire[0]);
  int p[N];
  for (int i = 0; i &lt; N; i++) p[i] = i;
  for (int k = 0; k &lt; nw; k++) join(p, wire[k][0], wire[k][1]);
  printf("%d nút, %d dây -&gt; %d lưới&#92;n", N, nw, count_nets(p, N));
  printf("%s thông %s? %s&#92;n", tn[V33], tn[GND], connected(p, V33, GND) ? "CÓ (chập nguồn!)" : "không (đúng)");
  printf("%s thông %s? %s&#92;n", tn[G18], tn[G19], connected(p, G18, G19) ? "CÓ (hai tín hiệu dính nhau!)" : "không (đúng)");
  printf("%s thông %s? %s&#92;n", tn[C1B], tn[SW1B], connected(p, C1B, SW1B) ? "có (cùng GND, đúng)" : "KHÔNG (mất mass?)");
  int fault = join(p, SW1B, V33);
  printf("lỗi giả lập: kéo thêm dây %s–%s (trả %d) -&gt; %s thông %s? %s&#92;n", tn[SW1B], tn[V33], fault, tn[V33], tn[GND], connected(p, V33, GND) ? "CÓ =&gt; CHẬP NGUỒN" : "không");

  // ---- C. Debounce for the reed switch: R1 = 10k pull-up to 3.3 V, capacitor C1
  printf("&#92;n== C. Chống dội bằng RC (giả định: nảy kéo dài ~5 ms) ==&#92;n");
  double vih = 0.75 * 3.3;
  double t100 = t_cross(3.3, vih, 1e4, 100e-9), t470 = t_cross(3.3, vih, 1e4, 470e-9);
  printf("VIHmin ESP32 = %.3f V&#92;n", vih);
  printf("C1 = 100n: tụ lên tới VIHmin sau %.3f ms -&gt; %s 5 ms&#92;n", t100 * 1e3, t100 * 1e3 &gt;= 5.0 ? "đủ lọc" : "KHÔNG đủ lọc, ngắn hơn");
  printf("C1 = 470n: tụ lên tới VIHmin sau %.3f ms -&gt; %s 5 ms&#92;n", t470 * 1e3, t470 * 1e3 &gt;= 5.0 ? "đủ lọc, dài hơn" : "KHÔNG đủ lọc");
  printf("kiểm bằng mô phỏng Euler dt = 10 us: V sau %.3f ms = %.4f V; công thức: %.4f V&#92;n", t470 * 1e3, rc_euler(3.3, 1e4, 470e-9, 1e-5, (int)(t470 / 1e-5 + 0.5)), rc_exact(3.3, 1e4, 470e-9, t470));

  // ---- D. Logic levels: 5 V vibration module -&gt; ESP32
  printf("&#92;n== D. Mức logic ==&#92;n");
  Chip esp = {3.3, 0.25 * 3.3, 0.75 * 3.3, 0.1 * 3.3, 0.8 * 3.3, 3.3 + 0.3};
  Chip mod = {5.0, 0.3 * 5.0, 0.6 * 5.0, 0.8, 4.1, 5.0 + 0.5};   // assumption: the module output behaves like a UNO pin
  printf("module (giả định) -&gt; ESP32 nối thẳng: cờ = %d (bit 4 = quá áp)&#92;n", link_flags(&amp;mod, &amp;esp));
  printf("chia áp 2k/3k3: 4,1 V -&gt; %.3f V; 5,0 V -&gt; %.3f V; 5,5 V -&gt; %.3f V; đạt = %d&#92;n", divider_out(4.1, 2000, 3300), divider_out(5.0, 2000, 3300), divider_out(5.5, 2000, 3300), divider_ok(2000, 3300, 4.1, 5.5, &amp;esp));
  printf("thời gian tăng với C = 22 pF: %.1f ns&#92;n", rise_ns(2000.0 * 3300.0 / 5300.0, 22.0));
  printf("điện trở kéo R1: tối thiểu để dòng &lt;= 0,5 mA = %.0f ohm; R1 = 10k là %s&#92;n", pullup_rmin(3.3, 0.5), 1e4 &gt;= pullup_rmin(3.3, 0.5) ? "hợp lệ" : "QUÁ NHỎ");

  // ---- E. PCB
  printf("&#92;n== E. PCB ==&#92;n");
  printf("header 2,54 mm khớp 100 mil: %d; header 2,0 mm khớp 100 mil: %d&#92;n", pitch_match(2.54, 100.0), pitch_match(2.0, 100.0));
  double gap = pad_gap_mm(0, 0, 1.8, 2.54, 0, 1.8), ring = ring_mm(1.8, 1.0);
  printf("pad Ø1,8 / lỗ Ø1,0 bước 2,54: hở %.2f mm, vòng đồng %.2f mm, đường 0,25 mm -&gt; cờ DRC = %d&#92;n", gap, ring, drc_flags(gap, ring, 0.25));
  printf("đường 0,25 mm chịu ~%.2f A (dT 10 °C); tải lớn nhất của hộp ~30 mA -&gt; %s&#92;n", trace_imax(0.25, 35.0, 10.0), trace_imax(0.25, 35.0, 10.0) &gt; 0.030 ? "dư rất nhiều" : "THIẾU");
  return 0;
}</code></pre>
<div class="out">== A. Giá trị trên sơ đồ (đổi chữ ra số) ==
R1  10k   = 10000 ohm
R2  2k    = 2000 ohm
R3  3k3   = 3300 ohm
C1  470n  = 4.7e-07 F
R2 + R3 nối tiếp = 5300 ohm; dòng từ chân tín hiệu của module qua cầu chia áp ≈ 0.943 mA ở 5 V

== B. Lưới nối (union-find) ==
15 nút, 10 dây -&gt; 5 lưới
3V3 thông GND? không (đúng)
GPIO18 thông GPIO19? không (đúng)
C1.2 thông SW1.2? có (cùng GND, đúng)
lỗi giả lập: kéo thêm dây SW1.2–3V3 (trả 1) -&gt; 3V3 thông GND? CÓ =&gt; CHẬP NGUỒN

== C. Chống dội bằng RC (giả định: nảy kéo dài ~5 ms) ==
VIHmin ESP32 = 2.475 V
C1 = 100n: tụ lên tới VIHmin sau 1.386 ms -&gt; KHÔNG đủ lọc, ngắn hơn 5 ms
C1 = 470n: tụ lên tới VIHmin sau 6.516 ms -&gt; đủ lọc, dài hơn 5 ms
kiểm bằng mô phỏng Euler dt = 10 us: V sau 6.516 ms = 2.4770 V; công thức: 2.4750 V

== D. Mức logic ==
module (giả định) -&gt; ESP32 nối thẳng: cờ = 4 (bit 4 = quá áp)
chia áp 2k/3k3: 4,1 V -&gt; 2.553 V; 5,0 V -&gt; 3.113 V; 5,5 V -&gt; 3.425 V; đạt = 1
thời gian tăng với C = 22 pF: 60.2 ns
điện trở kéo R1: tối thiểu để dòng &lt;= 0,5 mA = 6600 ohm; R1 = 10k là hợp lệ

== E. PCB ==
header 2,54 mm khớp 100 mil: 1; header 2,0 mm khớp 100 mil: 0
pad Ø1,8 / lỗ Ø1,0 bước 2,54: hở 0.74 mm, vòng đồng 0.40 mm, đường 0,25 mm -&gt; cờ DRC = 0
đường 0,25 mm chịu ~0.88 A (dT 10 °C); tải lớn nhất của hộp ~30 mA -&gt; dư rất nhiều</div>
<p>Read the output like a designer. (A) <code>470n</code> prints as <code>4.7e-07</code> F — exactly 470 nF; the current flowing out of the module's signal (OUTPUT) pin through the divider (not from its 5 V supply pin) is about 0.94 mA at 5.0 V, and only about 0.77 mA at the 4.1 V high level. (B) 15 nodes and 10 wires merge into 5 nets; 3V3 is not connected to GND, the two GPIO pins do not touch, and the two ground pins share a net. The "simulated fault" line shows that a single extra wire from SW1.2 to 3V3 shorts the supply, and the machine reports it at once. (C) A 100 nF capacitor filters only 1.386 ms (shorter than the assumed 5 ms) so it is not enough; 470 nF filters 6.516 ms so it is enough. The Euler line gives 2.4770 V against the formula's 2.4750 V: a small difference because the 10 µs step is very fine. (D) Wiring the module directly gives flag 4 (over-voltage); after the 2k/3k3 divider all three boundary points fall inside what the ESP32 accepts (2.553 V to 3.425 V); R1 = 10k is valid because it is ≥ 6600 Ω. (E) Pitch 2.54 mm matches 100 mil, 2.0 mm does not; the pad and trace pass the assumed mini DRC (flag 0); a 0.25 mm trace carries about 0.88 A, far more than the roughly 30 mA load. A note on (C): the debounce capacitor also needs a series resistor on the button side to limit the discharge current — see the "What if…?" box in challenge 3.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li>The schematic and BOM have all values in letter form; every number in the <code>docs/</code> files can be traced to a program output line or a named datasheet section</li>
<li><code>test_lab4.c</code> has ≥ 8 green tests, and you have tried making one function return 0 to make sure your tests go RED when the function is wrong</li>
<li>The logic-level table has a flag for every pair and every direction; at least one pair has a non-zero flag with a fix checked by a function</li>
<li>The PCB plan checks pitch, trace current and mini DRC; one number is compared between the computer and a simulator, with a screenshot or sketch in the repo</li>
</ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshot of the result (test output or a simulation screenshot)</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>

<h3>🔌 Try it in a simulator</h3>
<p>The program on your computer gives you the number; a simulator lets you <em>see</em> the same number on a circuit. No hardware, nothing to install. Wokwi runs a new project without signing in (saving and sharing need an account); Falstad needs no account; Tinkercad needs a free Autodesk account — register yourself if you want to use it, this lesson does not cover creating accounts.</p>
<h4>A. Falstad — the RC circuit of challenge 3</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Build: a 5 V voltage source, in series a 10 kΩ resistor, then a 100 nF capacitor to ground. Menu names may differ by version. Right-click the capacitor and choose to view the scope of the capacitor voltage.</p>
<p><strong>You will see</strong> (the expected result, not output you ran): the capacitor voltage rising along a curve from 0 V toward 5 V; at about 0.92 ms it passes 3 V — matching the "100n" row of table 2 in challenge 3. Falstad's simulation speed may be faster or slower than a real clock, but the shape of the curve stays the same. Try changing the capacitor to 470 nF: the time to pass 3 V becomes about 4.7 times longer.</p>
<h4>B. Wokwi — a button, an LED and the logic-level function on a virtual UNO</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add parts with the "+" button (LED, resistor, push button), wire them as in the table, paste the sketch into <code>sketch.ino</code>, and press run.</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead><tbody>
<tr><td>UNO pin D13</td><td>—</td><td>⇒ one end of a 330 Ω resistor</td></tr>
<tr><td>330 Ω resistor</td><td>other end</td><td>⇒ the LED anode (long leg)</td></tr>
<tr><td>LED</td><td>cathode (short leg)</td><td>⇒ GND</td></tr>
<tr><td>Push button</td><td>one pin</td><td>⇒ D2</td></tr>
<tr><td>Push button</td><td>the pin diagonal to the other</td><td>⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Arduino UNO on Wokwi: check "can I wire it directly" and the RC time, then button D2 lights LED D13
// Same logic as challenges 3 and 4 (run on your computer above); here it runs on a virtual microcontroller
#include &lt;math.h&gt;

const uint8_t PIN_LED = 13;   // LED + 330 ohm resistor to GND
const uint8_t PIN_BTN = 2;    // button to GND, using the internal pull-up

struct Chip { float vcc, vil_max, vih_min, vol_max, voh_min, vin_abs_max; };

float nmh(const Chip &amp;tx, const Chip &amp;rx) { return tx.voh_min - rx.vih_min; }
float nml(const Chip &amp;tx, const Chip &amp;rx) { return rx.vil_max - tx.vol_max; }
int link_flags(const Chip &amp;tx, const Chip &amp;rx) {
  int f = 0;
  if (nmh(tx, rx) &lt; 0.0f) f |= 1;
  if (nml(tx, rx) &lt; 0.0f) f |= 2;
  if (tx.vcc &gt; rx.vin_abs_max) f |= 4;
  return f;
}
float t_cross(float vs, float vth, float r, float c) {
  if (vth &lt; 0.0f || vth &gt;= vs) return -1.0f;
  return -r * c * log(1.0f - vth / vs);
}

const Chip UNO = {5.0f, 1.5f, 3.0f, 0.8f, 4.1f, 5.5f};
const Chip ESP = {3.3f, 0.825f, 2.475f, 0.33f, 2.64f, 3.6f};

void report(const char *name, const Chip &amp;tx, const Chip &amp;rx) {
  Serial.print(name);
  Serial.print(F("  NMH="));
  Serial.print(nmh(tx, rx), 3);
  Serial.print(F("  NML="));
  Serial.print(nml(tx, rx), 3);
  Serial.print(F("  flags="));
  Serial.println(link_flags(tx, rx));
}

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println(F("== Logic levels =="));
  report("UNO -&gt; ESP32", UNO, ESP);
  report("ESP32 -&gt; UNO", ESP, UNO);
  Serial.println(F("== RC: 10k, 100n, 5 V -&gt; 3 V =="));
  Serial.print(F("t = "));
  Serial.print(t_cross(5.0f, 3.0f, 10000.0f, 100e-9f) * 1000.0f, 4);
  Serial.println(F(" ms"));
}

void loop() {
  bool pressed = (digitalRead(PIN_BTN) == LOW);   // pressed = LOW because of the pull-up
  digitalWrite(PIN_LED, pressed ? HIGH : LOW);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as challenges 3 and 4 above, rewritten with <code>float</code> for a microcontroller.) <strong>You will see</strong> (expected): the Serial Monitor prints a few lines at start-up: <code>UNO -&gt; ESP32</code> with <code>NMH=1.625</code>, <code>NML=0.025</code>, <code>flags=4</code>; <code>ESP32 -&gt; UNO</code> with <code>NMH=-0.360</code>, <code>NML=1.170</code>, <code>flags=1</code>; and <code>t = 0.9163 ms</code> for an RC of 10k, 100n from 5 V to 3 V — the same numbers the program on your computer gave (the last digit may differ because the UNO computes with 32-bit real numbers). Hold the button and the LED lights, release and it goes off, because <code>INPUT_PULLUP</code> turns on the chip's internal pull-up, so a press reads LOW.</p>
<h4>C. Tinkercad — following the IOT102 lab</h4>
<p>On Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>), build the same button + LED circuit as in the table of part B with the lab's UNO board, and paste the same sketch. Compare with the Wokwi result; write any difference into the README as a "simulation result".</p>
<div class="callout danger"><p><strong>Safety when moving to real hardware.</strong> Never touch 220 V mains without a supervisor; for a smart home only simulate, or use an isolated relay module. Never reverse or short a LiPo battery. Never wire a motor, relay or big LED strip straight to a microcontroller pin: always go through a BJT/MOSFET/driver. Static-sensitive parts: touch a grounded metal object before handling them. When soldering: the iron is very hot, solder in a ventilated place and keep the iron away from cables.</p></div>
<div class="callout warn"><p><strong>The limits of simulation.</strong> Wokwi and Falstad do not model real noise, real switch bounce, wire capacitance, part tolerance or heat. Every bounce-time number in this lab is an ASSUMPTION; the real number exists only when you measure your own button.</p></div>

<h3>How it is done at a company</h3>
<p>The process below is a general description, common in teams that build hardware and firmware; each company has its own names and procedures.</p>
<ul>
<li><strong>Review a schematic like code.</strong> Someone other than the author reads the schematic against a checklist: are power and ground complete, is every pin right per the datasheet, the logic level of each pair, pull-ups, bypass capacitors. A mistake found at this stage costs almost nothing; found after the boards are made it costs money and time.</li>
<li><strong>ERC and DRC are necessary, not sufficient.</strong> The tools run automatically before every review; nobody accepts a board with remaining errors without an explanation. But a green ERC/DRC does not prove the board does the right job.</li>
<li><strong>Check the BOM and footprints against the real parts.</strong> Compare part numbers, pitch and pin order with the datasheet; many teams print the drawing 1:1 on paper and lay the parts on it before ordering boards.</li>
<li><strong>Bring-up (first power-on) step by step.</strong> Measure the supply before fitting any chip, then fit block by block; lesson 4.5 explained why.</li>
<li><strong>Boot-time pins.</strong> Reviewers check every net on an ESP32's strapping pins (GPIO0, 2, 5, 12, 15 on the classic chip): nothing may hold them at the wrong level during reset; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> lists them.</li>
<li><strong>Test in code.</strong> Calculation functions (dividers, RC, current limits) are written as pure functions with tests that run on a computer before being flashed to the chip — exactly what you just did.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the simulation ran, so no need to measure".</strong> A simulation forgets noise, bounce, wire inductance and tolerances. At a company, simulation helps you remove logic mistakes early, but a product counts as right only when it has been measured on a real board.</p></div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"ERC and DRC are both green but the board does not work. What do you check?"</strong> The tools only check general rules, not your intent. I check the netlist against the intent (is every pin on the right net, is a net label mistyped), compare footprints with the datasheet and the real part, measure power and ground with a multimeter, then power the board up block by block.</li>
<li><strong>"How does a 3.3 V ESP32 read a 5 V module's output?"</strong> Not directly: the 5 V high level exceeds the ESP32 pin's maximum input voltage. For a one-way, not-too-fast signal, use a voltage divider and check both boundary points (lowest and highest supply) against VIH min and the input limit; for a bidirectional or fast signal, use a level-shifter chip or module.</li>
<li><strong>"Why does the simulation run correctly but the real circuit is wrong?"</strong> A simulation has no real noise, switch bounce, part tolerance, wire inductance and capacitance, source resistance or heat. Simulation removes logic mistakes; only measurement confirms real behaviour.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li><strong>Next lessons in this course:</strong> registers and bit flags (lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a>): the <code>f |= 4</code> style of flag you used in challenge 4 is exactly how a chip records status.</li>
<li><strong>Pull-up resistors for an I2C bus:</strong> lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2</a> uses exactly the <code>pullup_rmin</code>/<code>pullup_rmax</code> pair from challenge 4.</li>
<li><strong>Seeing real signals:</strong> lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a> teaches measuring the bounce time that this lab only assumes.</li>
<li><strong>ESP32 pins and boot:</strong> lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> explains strapping pins, the other half of "can I wire this pin" after the logic levels of challenge 4.</li>
<li><strong>Systematic debugging:</strong> the <a href="/courses/debug-co-phuong-phap">methodical debugging course</a> — how to narrow a "the board does not work" fault block by block.</li>
<li><strong>Computer architecture:</strong> <a href="/courses/computer-organization-and-architecture">CEA201</a> — the basis for the logic gates and binary used in later lessons.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>09-rc-bang.c</code> (needs <code>lab4.h</code>) and read table 2. In the code change the resistor from <code>1e4</code> to <code>4.7e3</code> (4.7 kΩ), recompile and run again.</li>
<li>Look at the new table and answer: with R = 4.7 kΩ, does any capacitor in the table filter 5 ms? Explain with the formula <code>t ≈ 0.916 · R · C</code> (for a threshold of 0.6 · Vcc).</li>
<li>Open <code>06-mau-moc.c</code> and add a fault wire <code>join(p, G19, G18);</code> right after the <code>for</code> loop that joins the wires in section B (<code>G18</code> is GPIO18, <code>G19</code> is GPIO19 in the code's <code>enum</code>). Predict first: how many nets remain, and what the line "GPIO18 connected to GPIO19?" prints. Run and compare.</li>
<li>Change the declaration line of chip <code>mod</code> in section D to <code>Chip mod = esp;</code> (the assumed module runs at 3.3 V like the ESP32) and predict the <code>link_flags</code> value before running.</li>
</ol>
<p><strong>Done when:</strong> you can write the conclusion for step 2 (yes or no, and why), and in steps 3–4 your prediction matches the program's output, or you can explain why it differs.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Net</span><span class="v">A set of pins joined by wires; every pin in the net has the same voltage.</span></div>
  <div class="kv"><span class="k">Union-find</span><span class="v">A way to record "who is in the same group as whom" with a parent array, so continuity can be asked quickly.</span></div>
  <div class="kv"><span class="k">Noise margin</span><span class="v">The spare room between the level the talking chip guarantees and the level the listening chip demands.</span></div>
  <div class="kv"><span class="k">Voltage divider</span><span class="v">Two resistors in series giving a middle voltage equal to the source times R2/(R1+R2).</span></div>
  <div class="kv"><span class="k">Pull-up resistor</span><span class="v">A resistor from a pin to the supply so the pin reads HIGH when nothing pulls it down.</span></div>
  <div class="kv"><span class="k">Euler method</span><span class="v">Simulation in small time steps; a big step gives a big error.</span></div>
  <div class="kv"><span class="k">ERC / DRC</span><span class="v">ERC checks the schematic; DRC checks the PCB geometry. Both check rules, not intent.</span></div>
  <div class="kv"><span class="k">Annular ring</span><span class="v">The copper around a pad's drilled hole; too thin and it tears when drilled.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Text on a schematic such as "4k7" is a real number: the middle letter both multiplies and replaces the decimal point, and a machine can turn it into a number to calculate with.</li>
<li>Continuity is a union-find problem; a breadboard splits each column into two nodes, and the worst mistake is usually two things that must NOT be joined being joined.</li>
<li>Step-by-step simulation (Euler) gets closer as the step shrinks; the number of decimals is not the same as correctness.</li>
<li>Two chips can be wired directly when the noise margins are not negative and the high level does not exceed the maximum input voltage; every check must cover both boundaries of the supply.</li>
<li>A pull-up resistor has a valid range between current and speed, and there may be no answer if two requirements contradict.</li>
<li>A green ERC/DRC is not a correct board: check units, footprints and intent with separate checks, then measure on a real board.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Circuit simulator in the browser, no account needed: build the RC circuit of challenge 3 and watch the capacitor voltage pass 3 V.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the sketch 08-wokwi-lab4.ino and watch the Serial Monitor; a new project runs without signing in.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/logic-levels" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Logic Levels</span><span class="lc-sub">Logic levels, 5 V versus 3.3 V and how to connect them: a refresher for challenge 4.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Pull-up Resistors</span><span class="lc-sub">Why a pull-up is needed and how to choose its value: the basis of pullup_rmin/pullup_rmax.</span></span>
</a>
<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">KiCad documentation</span><span class="lc-sub">Official documentation: drawing schematics, ERC, assigning footprints, DRC and exporting Gerber — the basis of Project milestone 4.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter</span><span class="lc-sub">The official page of the mission lost to a mix of unit systems: why units must be checked at the boundary.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Lab + Mốc dự án 4</span>
<h2>Bạn tự đọc sơ đồ, kiểm thông mạch, mô phỏng RC, kiểm mức logic và kiểm PCB bằng mã — rồi áp vào đề tài của bạn</h2>
<p class="lead">Năm thử thách viết thành hàm C có bộ kiểm thử (chạy ra ĐỎ trước, sửa tới XANH) ôn lại cả chương 4: giá trị trên sơ đồ, thông mạch trên sơ đồ và breadboard, mô phỏng RC, mức logic 5 V và 3,3 V, và kiểm PCB. Xong bạn làm Mốc dự án 4: bộ hồ sơ "từ sơ đồ tới bản vẽ mạch in" cho đề tài của chính bạn.</p>
<p>Ở IOT102 bạn đã dựng mạch trên breadboard và Tinkercad, rồi chống dội nút bằng phần mềm (↪ Đã học ở IOT102 3.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Định luật Ohm, breadboard và mạch đầu tiên</a>; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4 — Chống dội nút bấm cho đúng</a>). Ở đó mọi thứ chạy vì bộ KIT đã chọn sẵn điện áp, linh kiện và cách nối cho bạn. Chương 4 dạy bạn làm những việc <em>trước và quanh</em> lúc cắm dây: đọc sơ đồ, lắp, mô phỏng, chọn mức logic, vẽ PCB. Bài này bắt bạn <strong>tự tính, tự dự đoán rồi mới kiểm</strong>, và để máy tự báo bạn tính đúng chưa. Cả năm thử thách chạy trên máy tính của bạn, không cần phần cứng; phần mô phỏng ở mục 🔌 dùng Wokwi và Falstad trên trình duyệt.</p>

<h3>🎯 Bối cảnh: nhóm đồ án làm trạm đo độ ẩm đất và gặp năm chuyện cùng lúc</h3>
<p>Tình huống giả định để học (không phải chuyện của một nhóm cụ thể nào). Một nhóm bốn bạn làm đồ án "trạm đo độ ẩm đất": một board ESP32 (mức logic 3,3 V), một module cảm biến chạy 5 V, một nút bấm cấu hình và một LED báo trạng thái. Họ mượn bộ KIT ở thư viện, dựng thử trên breadboard, rồi muốn đặt làm một tấm mạch in. Trên đường đi họ gặp:</p>
<ol>
<li>Sơ đồ vẽ xong, nhìn đủ cả, nhưng mạch thật không có tín hiệu: <strong>một dây quên nối</strong>, hoặc hai chân ghi tên lưới hơi khác nhau. Làm sao máy tìm ra điều mắt người bỏ sót? (bài 4.1)</li>
<li>Trên breadboard, một điện trở cắm <strong>hai chân vào cùng một cột</strong> nên không còn là điện trở; một dây 5 V quệt vào mass. Làm sao <em>tính</em> được hai lỗ có thông nhau hay không? (bài 4.2)</li>
<li>Nút bấm làm chương trình đọc một lần bấm thành nhiều lần. Cần một tụ chống dội: <strong>bao lâu</strong> thì tụ lên tới ngưỡng, và mô phỏng bước-bước sai bao nhiêu so với công thức? (bài 4.3)</li>
<li>Module cảm biến xuất ra 5 V, chân ESP32 chỉ chịu 3,3 V. <strong>Nối thẳng được không</strong>, cầu chia áp nào đúng, điện trở kéo chọn khoảng nào? (bài 4.4)</li>
<li>Khi vẽ PCB, footprint nhập bước chân sai đơn vị, đường mạch quá hẹp cho dòng lớn, hai pad quá sát nhau. Làm sao <strong>kiểm trước khi trả tiền làm mạch</strong>? (bài 4.5)</li>
</ol>
<p>Cả năm chuyện đều có tên và có cách tính trong chương 4. Mỗi thử thách dưới đây là một chuyện: bạn viết hàm đúng, bộ kiểm thử chạy ngay trên máy và báo XANH hoặc ĐỎ cho từng dòng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử thách 1</span><span class="lz-t">Đọc giá trị trên sơ đồ</span><span class="lz-d">Bài 4.1: "4k7", "100n", "2R2" thành số để tính.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 2</span><span class="lz-t">Thông mạch</span><span class="lz-d">Bài 4.1 và 4.2: lưới nối, lỗ breadboard, phát hiện chập.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 3</span><span class="lz-t">Mô phỏng RC</span><span class="lz-d">Bài 4.3: công thức, bước Euler, thời gian chống dội.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 4</span><span class="lz-t">Mức logic</span><span class="lz-d">Bài 4.4: lề nhiễu, chia áp, điện trở kéo.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 5</span><span class="lz-t">Kiểm PCB</span><span class="lz-d">Bài 4.5: mm và mil, dòng đường mạch, hở, vòng đồng.</span></div>
</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sơ đồ nguyên lý (4.1)</div><div class="lz-nsub">Bản vẽ ý định: ký hiệu, lưới, giá trị. Máy đọc được như một danh sách nối.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lắp thật (4.2)</div><div class="lz-nsub">Breadboard rồi hàn: cùng sơ đồ, nhưng lỗi cắm là lỗi của THỰC TẾ, không nằm trong sơ đồ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mô phỏng (4.3)</div><div class="lz-nsub">Thử trước khi lắp; hiểu bộ mô phỏng thật sự tính gì và quên gì.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mức logic (4.4)</div><div class="lz-nsub">Hai chip chỉ "hiểu nhau" khi các con số datasheet cho phép.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">PCB (4.5)</div><div class="lz-nsub">Bản vẽ để sản xuất: footprint, đường mạch, DRC, Gerber.</div></div></div>
</div>
<p>Hai sơ đồ trên cùng kể một chuyện: chương 4 đi từ <em>ý định</em> (sơ đồ) tới <em>vật thật</em> (breadboard, PCB), có <em>mô phỏng</em> làm cầu ở giữa, và có <em>mức logic</em> là điều kiện để các chip nói chuyện được. Lab này chạy đúng chiều đó.</p>

<p>Hình trên là cảnh bàn lab của nhóm: một board ESP32, một module cảm biến, một nút bấm và một LED cắm trên breadboard, dây nối chằng chịt. Chính cảnh này là nơi năm chuyện ở trên xảy ra: mắt người nhìn dây rối thì dễ sót lỗi, còn máy đọc từng lưới thì không. Nếu hình chưa hiện, không sao — bài vẫn đầy đủ.</p>

<h3>🛠 Chuẩn bị và cách làm: test ĐỎ trước, rồi XANH</h3>
<p>Mọi thử thách chạy trên máy của bạn. Bạn cần một cửa sổ dòng lệnh và trình biên dịch C (lệnh <code>cc</code>; máy Mac cài Xcode command-line tools, Linux có gói <code>gcc</code>, Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-4-6-lab/</code>, lưu mỗi đoạn mã dưới đây thành tệp có đúng tên ghi ở dòng đầu của nó. Mỗi thử thách có hai tệp: <code>0N-khoi-dau.c</code> (hàm đang rỗng, bộ kiểm thử đầy đủ) và <code>0Nb-loi-giai.c</code> (đã điền). Bài chỉ in phần hàm; bộ kiểm thử ở cuối tệp là các dòng <code>CHECK(…)</code> bạn đã thấy trong output. Riêng Mốc dự án và Thử thách thêm cần tệp <code>lab4.h</code>: tệp này gộp năm lời giải để chương trình khác dùng lại. Cách gộp để khỏi lỗi: đầu tệp viết đúng một lần <code>#ifndef LAB4_H</code>, <code>#define LAB4_H</code> và các dòng <code>#include &lt;ctype.h&gt;</code>, <code>&lt;math.h&gt;</code>, <code>&lt;stdio.h&gt;</code>, <code>&lt;stdlib.h&gt;</code>; sau đó dán nguyên các hàm của năm lời giải (chỉ phần hàm, không dán <code>main</code> và bộ kiểm thử); cuối tệp viết <code>#endif</code>.</p>
<pre><code class="language-bash">mkdir -p chay/emb-4-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-4-6-lab/01-khoi-dau chay/emb-4-6-lab/01-khoi-dau.c -lm
./chay/emb-4-6-lab/01-khoi-dau
# Mốc dự án và Thử thách thêm: lab4.h phải nằm cùng thư mục với 06-mau-moc.c
cc -std=c11 -Wall -O2 -o chay/emb-4-6-lab/06-mau-moc chay/emb-4-6-lab/06-mau-moc.c -lm
./chay/emb-4-6-lab/06-mau-moc</code></pre>
<p>Cờ <code>-lm</code> nối thư viện toán (cần cho <code>exp</code>, <code>log</code>, <code>pow</code>, <code>hypot</code>). Phương pháp của người làm firmware chuyên nghiệp: <strong>chạy bộ kiểm thử khi các hàm còn rỗng và thấy ĐỎ; sửa từng hàm một; chạy lại tới khi hết đỏ</strong> (tiếng Anh gọi là "red–green", "đỏ rồi xanh"). Thấy đỏ trước chứng minh bộ kiểm thử có khả năng bắt lỗi thật. Năm mẹo C dùng xuyên suốt, mỗi mẹo vài dòng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>struct</code> và <code>typedef</code> (gói nhiều số thành một "hồ sơ")</span><span class="v">Thử thách 4 gói sáu số của một chip thành <code>Chip</code>: <code>Chip esp = {3.3, 0.825, …};</code> rồi truy cập bằng <code>esp.vcc</code>, hoặc <code>tx-&gt;vcc</code> khi có con trỏ <code>tx</code> tới hồ sơ.</span></div>
  <div class="kv"><span class="k"><code>const Chip *tx</code> (con trỏ tới hồ sơ, chỉ đọc)</span><span class="v">Truyền địa chỉ hồ sơ thay vì sao chép cả nó; <code>const</code> hứa hàm không sửa hồ sơ. Gọi bằng <code>nmh(&amp;uno, &amp;esp)</code>: dấu <code>&amp;</code> lấy địa chỉ.</span></div>
  <div class="kv"><span class="k">Cờ bit <code>f |= 4</code>, <code>f &amp; 4</code> (nhiều lỗi trong một số nguyên)</span><span class="v">Mỗi lỗi một bit: 1, 2, 4. <code>f |= 4</code> bật bit "4" mà không đụng bit khác; <code>(f &amp; 4) != 0</code> hỏi "bit 4 có đang bật không". Hai lỗi cùng lúc cho <code>f = 5</code> (1 + 4). Đây chính là kiểu cờ lỗi trong thanh ghi chip (bài 5.3).</span></div>
  <div class="kv"><span class="k">Mảng <code>int p[10]</code> làm "bảng người đại diện"</span><span class="v"><code>p[i]</code> ghi nút cha của nút i. Mảng truyền vào hàm luôn là địa chỉ, nên <code>join(p, a, b)</code> sửa được chính mảng của người gọi.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code>, <code>CHECKF</code>, <code>CHECKT</code> (macro kiểm nhanh)</span><span class="v"><code>CHECK</code> so số nguyên, <code>CHECKT(tên, kết quả, mong đợi, sai số)</code> so số thực có sai số cho phép; in XANH hoặc ĐỎ. Viết một lần, dùng nhiều dòng. Macro là đoạn chữ được thay vào trước khi biên dịch.</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy mã khởi đầu</span><span class="lz-d">Thấy ĐỎ, biết chính xác thiếu gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sửa một hàm</span><span class="lz-d">Một công thức, vài dòng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy lại</span><span class="lz-d">Số đỏ giảm dần.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hết đỏ</span><span class="lz-d">Chỉ lúc này mới đọc lời giải để so cách làm.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "XANH rồi nên đúng".</strong> Bộ kiểm thử chỉ chứng minh những ca nó thử. Khi hàm còn rỗng và trả 0, vài dòng vẫn ra XANH (ví dụ "0R = 0 ohm", "hai chân chưa nối thì không thông mạch") vì đáp án đúng cũng là 0. Một dòng XANH khi hàm rỗng nghĩa là <em>ca kiểm đó yếu</em>, không phải hàm đúng. Khi viết bộ kiểm thử cho đề tài của bạn, luôn có ca mà hàm rỗng chắc chắn ĐỎ.</p></div>

<h3>1️⃣ Thử thách 1 — Đọc giá trị ghi trên sơ đồ: "4k7", "100n", "2R2", "0R"</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1</a> bạn biết sơ đồ ghi giá trị bằng chữ: chữ cái đứng giữa số vừa là <strong>hệ số nhân</strong> vừa thay dấu phẩy, nên <code>4k7</code> là 4,7 kΩ, <code>2R2</code> là 2,2 Ω, <code>100n</code> là 100 nF, <code>0R</code> là điện trở 0 Ω (một "dây" có hình dạng điện trở). Lý do bỏ dấu chấm: bản in nhỏ hoặc ảnh chụp mờ làm "2.2k" lem thành "22k" — lệch mười lần.</p>
<table><thead><tr><th>Chữ trên sơ đồ</th><th>Hệ số nhân</th><th>Ví dụ</th><th>Giá trị</th></tr></thead><tbody>
<tr><td><code>R</code></td><td>×1</td><td><code>2R2</code>, <code>R47</code></td><td>2,2 Ω; 0,47 Ω</td></tr>
<tr><td><code>k</code> (kilo)</td><td>×10³</td><td><code>4k7</code></td><td>4700 Ω</td></tr>
<tr><td><code>M</code> (mega)</td><td>×10⁶</td><td><code>1M</code></td><td>1 000 000 Ω</td></tr>
<tr><td><code>p</code> (pico)</td><td>×10⁻¹²</td><td><code>27p</code></td><td>27 pF</td></tr>
<tr><td><code>n</code> (nano)</td><td>×10⁻⁹</td><td><code>100n</code></td><td>100 nF = 0,1 µF</td></tr>
<tr><td><code>u</code> (micro, viết <code>u</code> thay <code>µ</code>)</td><td>×10⁻⁶</td><td><code>10u</code></td><td>10 µF</td></tr>
</tbody></table>
<p><strong>Đề.</strong> Viết bốn hàm: (1) <code>mult_of</code> — hệ số nhân của một chữ; (2) <code>parse_value</code> — đổi cả chuỗi ra số; (3) <code>r_series</code> — hai điện trở ghi bằng chữ nối tiếp; (4) <code>r_parallel</code> — song song, nhớ ca đặc biệt hai điện trở 0 Ω không được chia 0/0.</p>
<p class="note-ct">Mã khởi đầu của thử thách 1 — lưu thành <code>01-khoi-dau.c</code> (phần hàm; bộ kiểm thử nằm cuối tệp). Các hàm đang trả 0: nhiệm vụ của bạn là điền thân hàm thay dòng <code>return 0;</code>.</p>
<pre><code class="language-c">// Hệ số nhân của chữ đứng giữa số: R=1, k=1e3, M=1e6, p=1e-12, n=1e-9, u=1e-6; chữ lạ trả 0
double mult_of(char c) {
  return 0;   // TODO: một switch trên chữ cái
}

// Đổi chữ trên sơ đồ ra số (ohm hoặc farad): "4k7" -&gt; 4700, "2R2" -&gt; 2.2, "R47" -&gt; 0.47, "0R" -&gt; 0, "330" -&gt; 330
double parse_value(const char *s) {
  return 0;   // TODO: gom chữ số đầu, gặp chữ nhân thì gom tiếp phần sau làm phần thập phân
}

// Hai điện trở nối tiếp, ghi bằng chữ: a + b
double r_series(const char *a, const char *b) {
  return 0;   // TODO: cộng hai giá trị đã đổi ra số
}

// Hai điện trở song song: a·b/(a+b); nếu cả hai là 0 thì trả 0 (đừng chia 0/0)
double r_parallel(const char *a, const char *b) {
  return 0;   // TODO: chặn tổng bằng 0 trước
}</code></pre>
<p>Chạy lần đầu (rút gọn). Chương trình in tiếng Việt nên các nhãn ĐỎ/XANH/KẾT QUẢ hiện nguyên như vậy. Phần lớn dòng ĐỎ, nhưng có dòng XANH "giả" — đúng như cảnh báo ở bẫy trên:</p>
<div class="out">== Thử thách 1: đọc giá trị trên sơ đồ — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    4k7 = 4700 ohm: được 0, cần 4700
  ĐỎ    2R2 = 2,2 ohm: được 0, cần 2.2
  ĐỎ    R47 = 0,47 ohm: được 0, cần 0.47
  ĐỎ    1M = 1e6 ohm: được 0, cần 1e+06
  ĐỎ    330 = 330 ohm (không chữ): được 0, cần 330
…
KẾT QUẢ: 3/14 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Liên tưởng.</strong> Giống cách ghi giá "4tr7" (bốn triệu bảy): chữ "tr" vừa là đơn vị vừa thay dấu phẩy, nên không cần viết "4,7 triệu". Điện tử làm y như vậy với "4k7". Đọc nhầm một chữ là sai cả con số. <strong>Nếu… thì sao?</strong> Đọc nhầm <code>2k2</code> thành 22 kΩ rồi lắp: LED qua điện trở lớn gấp mười thì chỉ le lói; ngược lại đọc 22 kΩ thành 2,2 kΩ ở chỗ cần hạn dòng thì dòng gấp mười — với LED là đủ để làm hỏng nó.</p></div>

<h3>2️⃣ Thử thách 2 — Thông mạch: lưới nối (union-find) và lỗ breadboard</h3>
<p>Ở bài 4.1 bạn thấy một sơ đồ thực chất là <strong>danh sách các lưới</strong> (net — tập hợp các chân nối với nhau bằng dây). Ở bài 4.2 bạn biết breadboard giấu sẵn dây trong các cột năm lỗ. Cả hai việc là cùng một bài toán: <em>hai điểm có cùng lưới không?</em> Cấu trúc dữ liệu cho bài toán này tên là <strong>union-find</strong> (gộp-tìm — "union" là gộp, "find" là tìm người đại diện).</p>
<p><strong>Liên tưởng.</strong> Mỗi nhóm bạn có một "đại diện". Khi hai nhóm quyết định họp làm một, chỉ cần đại diện của nhóm này nhận đại diện nhóm kia làm cấp trên. Muốn biết hai người có cùng nhóm không, hỏi đại diện của mỗi người rồi so xem có trùng không. Mảng <code>p[i]</code> ghi "cấp trên" của nút i; ai có <code>p[i] == i</code> là đại diện (gốc) của lưới.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ban đầu</span><span class="lz-t">Mỗi nút một lưới</span><span class="lz-d">p[i] = i cho mọi i; số lưới = số nút.</span></div>
  <div class="lz-step"><span class="lz-k">Mỗi dây</span><span class="lz-t">join(a, b)</span><span class="lz-d">Tìm gốc của a và b; khác nhau thì gắn gốc này dưới gốc kia: hai lưới thành một.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">connected(a, b)</span><span class="lz-d">So gốc của a với gốc của b: trùng nhau là thông mạch.</span></div>
  <div class="lz-step"><span class="lz-k">Báo cáo</span><span class="lz-t">count_nets</span><span class="lz-d">Đếm số nút còn là gốc: đó là số lưới.</span></div>
</div>
<p>Và đây là cách breadboard của bạn biến thành số. Trong mô hình mẫu, một cột có mười lỗ <code>a</code> đến <code>j</code>; hàng <code>a–e</code> nối với nhau bên dưới, hàng <code>f–j</code> nối với nhau, nhưng hai nửa bị rãnh giữa ngăn cách. Vậy mỗi cột chỉ có hai "nút", và hàm <code>hole_node</code> đổi (cột, hàng) thành số nút:</p>
<table><thead><tr><th>Lỗ</th><th>(10,a)</th><th>(10,b)</th><th>(10,e)</th><th>(10,f)</th><th>(10,j)</th><th>(11,a)</th></tr></thead><tbody>
<tr><td>Nút (hole_node)</td><td>18</td><td>18</td><td>18</td><td>19</td><td>19</td><td>20</td></tr>
<tr><td>Ý nghĩa</td><td colspan="3">cùng nửa trên của cột 10: thông nhau</td><td colspan="2">nửa dưới cột 10: thông nhau, KHÔNG thông nửa trên</td><td>cột khác: không thông</td></tr>
</tbody></table>
<p>(Số 18, 19, 20 ra từ công thức <code>(cột − 1) × 2 + 0 hoặc 1</code>: cột 10 → 9 × 2 = 18.) Mô hình có 30 cột; bạn đổi cho khớp breadboard của mình. Hàm cũng phải từ chối lỗ không có thật (cột 31, hàng <code>k</code>) bằng cách trả −1.</p>
<p><strong>Đề.</strong> Viết năm hàm: <code>find_root</code>, <code>join</code> (trả 1 nếu vừa gộp hai lưới khác nhau, 0 nếu đã cùng lưới — dòng "0" này là cách phát hiện <em>dây thừa</em>), <code>connected</code>, <code>count_nets</code>, <code>hole_node</code>. Bộ kiểm thử dựng lại đúng mạch LED + nút của bài 4.1 (10 nút, 5 dây), rồi giả lập một lỗi: kéo dây từ +5 V xuống GND.</p>
<pre><code class="language-c">// Tìm "gốc" của lưới chứa nút x: p[x] là nút cha, nút gốc có p[x] == x
int find_root(const int *p, int x) {
  return 0;   // TODO: đi lên theo cha tới khi p[x] == x
}

// Nối hai nút bằng một dây. Trả 1 nếu trước đó hai nút ở HAI lưới khác nhau (vừa gộp), trả 0 nếu đã cùng lưới
int join(int *p, int a, int b) {
  return 0;   // TODO: tìm gốc của a và b; khác nhau thì gắn gốc a vào gốc b
}

// 1 nếu hai nút đang cùng một lưới (thông mạch), ngược lại 0
int connected(const int *p, int a, int b) {
  return 0;   // TODO: so hai gốc
}

// Đếm số lưới trong n nút (mỗi lưới có đúng một gốc)
int count_nets(const int *p, int n) {
  return 0;   // TODO: đếm nút mà p[i] == i
}

// Số nút của một lỗ breadboard. Cột 1..30, hàng 'a'..'j'; hàng a–e của một cột nối với nhau, hàng f–j nối với nhau, hai nửa NGĂN CÁCH bởi rãnh giữa. Ngoài phạm vi trả -1
int hole_node(int col, char row) {
  return 0;   // TODO: (col−1)·2 cộng 0 cho nửa a–e hoặc 1 cho nửa f–j
}</code></pre>
<div class="out">== Thử thách 2: thông mạch — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    trước khi nối: 10 lưới: được 0, cần 10
  ĐỎ    nối D13–R1.1 lần đầu trả 1: được 0, cần 1
  ĐỎ    nối R1.2–D1.A trả 1: được 0, cần 1
  ĐỎ    nối D1.K–GND trả 1: được 0, cần 1
  ĐỎ    nối GND–SW1.2 trả 1: được 0, cần 1
…
KẾT QUẢ: 5/21 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Bên trong breadboard.</strong> Mỗi cột năm lỗ là một lá kim loại nhỏ hình chữ U kẹp chân linh kiện, nằm dưới nhựa (bài 4.2). Hàm <code>hole_node</code> chỉ là cách ghi lại sự thật vật lý đó thành con số: "các lỗ cùng nửa của một cột = một nút điện". <strong>Nếu… thì sao?</strong> Cắm một điện trở có hai chân vào <code>(10,b)</code> và <code>(10,d)</code>: hai chân cùng nút, dòng đi thẳng qua lá kim loại, điện trở bị chập mà mạch vẫn trông "đủ linh kiện". Đây là lỗi hay gặp nhất khi mượn KIT ở thư viện lần đầu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm "có thông" mà quên kiểm "không được thông".</strong> Dễ viết toàn ca "A thông B" mà quên ca ngược: "+5 V <em>không</em> được thông GND", "GPIO18 <em>không</em> được thông GPIO19". Phần lớn lỗi nặng là chập — hai thứ KHÔNG được nối mà lại nối. Bộ kiểm thử ở trên có cả hai loại; tự bạn khi viết cho đề tài cũng phải có cả hai.</p></div>

<h3>3️⃣ Thử thách 3 — Mô phỏng RC: công thức đúng, bước Euler và thời gian chống dội</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3</a> bạn thấy Falstad tính dòng và áp theo từng bước thời gian nhỏ. Ở đây bạn tự làm một bộ mô phỏng rất nhỏ cho mạch RC (điện trở nối tiếp tụ điện) và so nó với công thức đúng. Khi tụ điện (rỗng ban đầu) được nạp qua điện trở R từ nguồn Vs, điện áp tụ theo thời gian t là <code>V = Vs · (1 − e^(−t/RC))</code>; tích <code>R·C</code> gọi là hằng số thời gian <strong>τ (tau)</strong>, bằng thời gian để tụ lên khoảng 63% nguồn.</p>
<p><strong>Phương pháp Euler (Euler method — mô phỏng bằng các bước nhỏ).</strong> Thay vì dùng công thức, chia thời gian thành các bước <code>dt</code> và lặp: ở mỗi bước, dòng qua R là <code>i = (Vs − V) / R</code>; dòng này nạp thêm cho tụ <code>i · dt / C</code> volt. Cộng dồn qua nhiều bước là xong. Đây chính là cách một bộ mô phỏng mạch hoạt động ở mức đơn giản nhất, và cũng cho thấy giới hạn của nó: <strong>bước càng to, sai càng nhiều</strong>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">V = 0</span><span class="lz-d">Tụ rỗng; chênh lệch với nguồn lớn nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Mỗi bước</span><span class="lz-t">i = (Vs − V) / R</span><span class="lz-d">Chênh lệch càng nhỏ, dòng càng nhỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Cập nhật</span><span class="lz-t">V += i · dt / C</span><span class="lz-d">Tụ nhận thêm điện tích; điện áp nhích lên.</span></div>
  <div class="lz-step"><span class="lz-k">Lặp</span><span class="lz-t">steps lần</span><span class="lz-d">Đường cong cong dần, tiến sát nguồn nhưng không bao giờ chạm.</span></div>
</div>
<p><strong>Đề.</strong> Viết bốn hàm: <code>rc_exact</code> (công thức), <code>rc_euler</code> (mô phỏng bước), <code>t_cross</code> (thời gian để tụ chạm một mức <code>vth</code>, tức đảo công thức: <code>t = −R·C·ln(1 − vth/Vs)</code>; trả −1 nếu mức không bao giờ tới được) và <code>r_for_time</code> (giải ngược ra R để chạm mức đúng sau t giây). Ứng dụng: nút bấm nhả ra, đường tín hiệu được kéo lên 5 V qua 10 kΩ, có tụ song song; chân vi điều khiển chỉ coi là HIGH khi điện áp ≥ 0,6 · 5 V = 3 V (ngưỡng ATmega328P ở bài 4.4). Thời gian tụ lên tới 3 V chính là "khoảng lọc" mà nảy nhanh hơn thế sẽ bị nuốt.</p>
<pre><code class="language-c">// Điện áp tụ sau thời gian t (giây) khi nạp từ 0 V qua R tới nguồn vs: vs·(1 − e^(−t/RC))
double rc_exact(double vs, double r, double c, double t) {
  return 0;   // TODO: một công thức, dùng exp
}

// Cùng việc ấy, nhưng như một bộ mô phỏng: lặp steps bước dt, mỗi bước v += (vs − v)/R · dt / C, bắt đầu từ v = 0
double rc_euler(double vs, double r, double c, double dt, int steps) {
  return 0;   // TODO: dòng i = (vs − v)/R; điện áp tăng i·dt/C
}

// Thời gian (giây) để tụ nạp từ 0 V lên mức vth: −R·C·ln(1 − vth/vs). Trả −1 nếu vth &lt; 0 hoặc vth ≥ vs (không bao giờ tới)
double t_cross(double vs, double vth, double r, double c) {
  return 0;   // TODO: chặn vth không hợp lệ rồi đảo công thức nạp
}

// Điện trở R để tụ c chạm mức vth đúng sau t giây: R = t / (−C·ln(1 − vth/vs)). Trả −1 nếu vth ≤ 0 hoặc vth ≥ vs
double r_for_time(double vs, double vth, double c, double t) {
  return 0;   // TODO: đảo t_cross để giải R
}</code></pre>
<div class="out">== Thử thách 3: mô phỏng RC — mã khởi đầu, chạy bộ kiểm tra ==
  XANH  rc_exact: t = 0 thì 0 V
  ĐỎ    rc_exact: sau 1 tau = 3,1606 V: được 0, cần 3.1606 (±0.0001)
  ĐỎ    rc_exact: sau 5 tau = 4,9663 V: được 0, cần 4.9663 (±0.0001)
  ĐỎ    rc_euler: dt = 1 ms, 1000 bước ≈ 3,16 V: được 0, cần 3.1606 (±0.002)
  ĐỎ    rc_euler: dt = 1 s, 1 bước = 5 V (bước thô): được 0, cần 5 (±1e-09)
…
KẾT QUẢ: 1/12 XANH — còn ĐỎ, sửa tiếp</div>
<p>Khi đã xanh, chạy thêm <code>09-rc-bang.c</code> (cần <code>lab4.h</code>). Hai bảng dưới là output thật; mọi số là <strong>ví dụ với giả định</strong> ghi ngay đầu dòng:</p>
<div class="out">== Bảng 1: Euler so với công thức (R = 10 kohm, C = 100 uF, nguồn 5 V, đo tại t = 1 s = 1 tau) ==
công thức đúng: 3.1606 V
dt (s)     bước  Euler (V)  lệch (V)
1          1        5.0000     +1.8394   
0.1        10       3.2566     +0.0960   
0.01       100      3.1698     +0.0092   
0.001      1000     3.1615     +0.0009   

== Bảng 2: pull-up 10 kohm lên 5 V, ngưỡng HIGH của UNO = 3,0 V (0,6 x 5 V) ==
C        tau (ms)   tới 3 V (ms)
10n      0.100      0.092       
100n     1.000      0.916       
220n     2.200      2.016       
470n     4.700      4.307       
1u       10.000     9.163       

Giả định: nút nảy khoảng 5 ms (đo trên nút của bạn mới biết). Cần tụ lên tới ngưỡng sau ít nhất 5 ms:
R cho C = 100n để đạt 5 ms: 54568 ohm
R cho C = 470n để đạt 5 ms: 11610 ohm</div>
<p>Đọc bảng 1: bước thô (dt = 1 s, một bước) cho ra 5 V — hoàn toàn sai (đúng là 3,16 V). Giảm bước mười lần thì sai giảm khoảng mười lần (0,096 → 0,0092 → 0,0009 V). Mô phỏng mạch chuyên nghiệp dùng thuật toán tinh vi hơn Euler, nhưng bài học giữ nguyên: <em>kết quả mô phỏng phụ thuộc bước thời gian</em>. Đọc bảng 2: tụ 100 nF với 10 kΩ chỉ lọc được khoảng 0,9 ms; muốn lọc nảy kéo dài 5 ms (giả định) thì cần tụ 1 µF hoặc điện trở lớn hơn — kết quả hàm <code>r_for_time</code> ở hai dòng cuối.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng mô phỏng "chính xác" vì ra nhiều chữ số.</strong> Bảng 1 cho thấy cùng một mạch, cùng một công thức vật lý mà đáp án đổi từ 5,0000 xuống 3,1615 chỉ vì đổi <code>dt</code>. Số chữ số sau dấu phẩy không nói gì về độ đúng. Trước khi tin một mô phỏng: thử đổi bước, và đối chiếu với công thức hoặc phép đo.</p></div>
<div class="callout warn"><p><strong>Nếu… thì sao? Nửa còn lại của tụ chống dội.</strong> Thử thách này chỉ tính phía <em>nạp</em> qua R. Khi nút đóng, tụ đã nạp xả thẳng qua tiếp điểm mà <em>không có điện trở nối tiếp</em>, nên dòng xả đỉnh lớn và tiếp điểm bị mòn. Cách làm thật là thêm một điện trở nối tiếp nhỏ (khoảng 100 Ω–1 kΩ) giữa nút và tụ, hoặc dùng ngõ vào schmitt-trigger hay chống dội bằng phần mềm. Và chỉ riêng tụ mới là một nửa giải pháp: ngưỡng vào của vi điều khiển không phải schmitt hoàn hảo, nên sườn lên chậm vẫn có thể bị đọc thành nhiều chuyển mức quanh ngưỡng.</p></div>

<h3>4️⃣ Thử thách 4 — Mức logic: lề nhiễu, "nối thẳng được không", chia áp và điện trở kéo</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4</a> bạn biết bốn con số quyết định hai chip có hiểu nhau không: chip nghe cần điện áp vào ≥ <strong>VIH min</strong> mới tính là HIGH và ≤ <strong>VIL max</strong> mới tính là LOW; chip nói bảo đảm ra ≥ <strong>VOH min</strong> khi HIGH và ≤ <strong>VOL max</strong> khi LOW. <strong>Lề nhiễu</strong> (noise margin — độ dư để nhiễu không làm đọc sai) mức cao là <code>NMH = VOH min (chip nói) − VIH min (chip nghe)</code>, mức thấp là <code>NML = VIL max (chip nghe) − VOL max (chip nói)</code>. Lề âm nghĩa là datasheet không bảo đảm. Bốn con số này lấy từ datasheet (ATmega328P rev. 7810D mục 28.2; ESP32 Series Datasheet bảng 5-3), đã dùng ở bài 4.4:</p>
<table><thead><tr><th>Chip</th><th>VCC</th><th>VIL max</th><th>VIH min</th><th>VOL max</th><th>VOH min</th><th>Vào tối đa</th></tr></thead><tbody>
<tr><td>UNO (ATmega328P ở 5 V)</td><td>5,0 V</td><td>1,5 V</td><td>3,0 V</td><td>0,8 V</td><td>4,1 V</td><td>5,5 V</td></tr>
<tr><td>ESP32 (3,3 V)</td><td>3,3 V</td><td>0,825 V</td><td>2,475 V</td><td>0,33 V</td><td>2,64 V</td><td>3,6 V</td></tr>
<tr><td>ATmega328P ở 3,3 V</td><td>3,3 V</td><td>0,99 V</td><td>1,98 V</td><td>0,5 V</td><td>2,3 V</td><td>3,8 V</td></tr>
</tbody></table>
<p class="note-ct"><strong>Đọc bảng cho trung thực.</strong> VOL/VOH là số <em>bảo đảm</em> ở dòng tải ghi trong datasheet, và các hàng không cùng điều kiện tải: hàng UNO ở IOL/IOH = 20 mA, hàng ATmega328P 3,3 V lấy ở VCC = 3 V và khoảng 5–10 mA. Tải nhẹ (vài trăm µA) thì mức thật tốt hơn các số này, nhưng thiết kế vẫn dựa vào số bảo đảm.</p>
<p><strong>Đề.</strong> Viết các hàm: <code>nmh</code>, <code>nml</code>; <code>link_flags</code> (ba cờ lỗi: bit 1 lề cao âm, bit 2 lề thấp âm, bit 4 mức cao của bên nói vượt điện áp vào tối đa của bên nghe; trả 0 nếu nối thẳng được); <code>divider_out</code> và <code>divider_ok</code> (cầu chia áp có đạt cả ở 4,1 V lẫn 5,5 V); <code>rise_ns</code> (thời gian tăng); và ba hàm chọn điện trở kéo — <code>pullup_rmin</code> (đủ lớn để dòng khi bấm không quá <code>i_max</code>), <code>pullup_rmax</code> (đủ nhỏ để đường lên kịp trong <code>t_max</code>), <code>pullup_pick</code> (chọn giá trị E12 nằm giữa hai đầu, hoặc trả 0 nếu hai yêu cầu mâu thuẫn).</p>
<pre><code class="language-c">typedef struct { double vcc, vil_max, vih_min, vol_max, voh_min, vin_abs_max; } Chip;

// Lề nhiễu mức CAO khi tx nói, rx nghe: VOHmin của tx trừ VIHmin của rx
double nmh(const Chip *tx, const Chip *rx) {
  return 0;   // TODO: một phép trừ
}

// Lề nhiễu mức THẤP: VILmax của rx trừ VOLmax của tx
double nml(const Chip *tx, const Chip *rx) {
  return 0;   // TODO: một phép trừ ngược chiều
}

// Cờ lỗi khi nối thẳng tx → rx: bit 1 nếu lề CAO &lt; 0; bit 2 nếu lề THẤP &lt; 0; bit 4 nếu mức cao của tx (= vcc của tx) vượt điện áp vào tối đa của rx. Trả 0 nếu nối thẳng được
int link_flags(const Chip *tx, const Chip *rx) {
  return 0;   // TODO: ba phép so sánh, gộp bằng toán tử |
}

// Điện áp ra của cầu chia áp: vin · r2 / (r1 + r2)
double divider_out(double vin, double r1, double r2) {
  return 0;   // TODO: công thức chia áp
}

// 1 nếu cầu chia áp (r1 trên, r2 dưới) cho chân rx đủ cao ở vin_min (≥ VIHmin) VÀ không quá cao ở vin_max (≤ vin_abs_max)
int divider_ok(double r1, double r2, double vin_min, double vin_max, const Chip *rx) {
  return 0;   // TODO: tính hai điểm ngoài cùng rồi so với hai giới hạn
}

// Thời gian tăng 10% → 90% (ns) của đường có điện trở r (ohm) và điện dung c (pF): ln(9)·R·C
double rise_ns(double r_ohm, double c_pf) {
  return 0;   // TODO: nhớ đổi pF sang F và giây sang ns
}

// Điện trở kéo NHỎ NHẤT (ohm) để dòng khi nút bấm không vượt i_max_ma: vcc / i_max
double pullup_rmin(double vcc, double i_max_ma) {
  return 0;   // TODO: định luật Ohm, mA sang A
}

// Điện trở kéo LỚN NHẤT (ohm) để thời gian tăng 10→90% không quá t_max_ns với điện dung c_pf: R = t / (ln9 · C)
double pullup_rmax(double t_max_ns, double c_pf) {
  return 0;   // TODO: đảo rise_ns
}

// Giá trị E12 LỚN NHẤT không vượt rmax mà vẫn ≥ rmin; không có thì trả 0. E12 = 10 12 15 18 22 27 33 39 47 56 68 82, nhân 10, 100…
double pullup_pick(double rmin, double rmax) {
  return 0;   // TODO: duyệt các thập phân và dãy E12 tăng dần; giá trị cuối còn ≤ rmax thắng
}</code></pre>
<div class="out">== Thử thách 4: mức logic — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    nmh UNO → ESP32 = +1,625 V: được 0, cần 1.625 (±1e-09)
  ĐỎ    nmh ESP32 → UNO = −0,36 V: được 0, cần -0.36 (±1e-09)
  ĐỎ    nml UNO → ESP32 = +0,025 V: được 0, cần 0.025 (±1e-09)
  ĐỎ    UNO → ESP32: chỉ lỗi bit 4 (quá áp): được 0, cần 4
  ĐỎ    ESP32 → UNO: chỉ lỗi bit 1 (mức cao không đủ): được 0, cần 1
…
KẾT QUẢ: 4/17 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Liên tưởng.</strong> Hai chip như hai người nói chuyện qua tường mỏng. Người nói bảo đảm "ít nhất lớn thế này" (VOH min); người nghe chỉ chịu nghe rõ khi "ít nhất lớn thế kia" (VIH min). Lề nhiễu là khoảng dư giữa hai mức đó: tiếng ồn xen vào trong khoảng dư thì vẫn nghe đúng. Âm lượng bảo đảm thấp hơn ngưỡng nghe tối thiểu thì chuyện nghe được hay không là do may. <strong>Nếu… thì sao?</strong> Nối thẳng chân 5 V của UNO vào chân ESP32: mức cao 5 V vượt giới hạn vào 3,6 V trong bảng, nên cờ có bit 4 — chip có thể hỏng ngay hoặc giảm tuổi thọ. Ngược lại, ESP32 → UNO chỉ lỗi bit 1: datasheet không <em>bảo đảm</em> mức cao đủ cho UNO, dù nhiều board thực tế vẫn chạy được; "chạy được trên bàn" chưa phải "bảo đảm".</p></div>
<div class="callout ok"><p><strong>Bên trong chip.</strong> Mỗi chân của ATmega328P có diode bảo vệ nối tới VCC và tới GND (datasheet mục 13.1). Đưa điện áp vào cao hơn VCC khá nhiều thì diode phía VCC mở và một dòng chảy vào nguồn của chip — nhỏ thì chip chịu được tạm thời, lớn thì nóng và hỏng. Cầu chia áp ở thử thách này ép điện áp xuống trước khi nó tới diode đó.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia áp chỉ kiểm ở 5,0 V.</strong> Nguồn 5 V không đúng 5,00 V: ở bảng trên chip còn chạy tới 5,5 V, và mức cao của bên nói có thể chỉ 4,1 V. Một cầu chia áp trông đúng ở 5,0 V có thể thiếu ở 4,1 V (không đủ VIH) hoặc thừa ở 5,5 V (vượt giới hạn vào). Hàm <code>divider_ok</code> kiểm cả hai đầu — thói quen của người thiết kế phải kiểm <em>mọi điểm biên</em>, không chỉ điểm giữa.</p></div>
<div class="callout warn"><p><strong>Cảnh báo — chân strapping của ESP32.</strong> Qua được phép kiểm mức logic vẫn chưa đủ với ESP32: một số chân (trên ESP32 đời đầu, ví dụ GPIO0, 2, 5, 12 và 15) là <em>chân strapping</em> — chip đọc điện áp của chúng đúng lúc reset để chọn chế độ khởi động (GPIO0 thấp = chế độ nạp; GPIO12 quyết định điện áp flash). Một cầu chia áp, điện trở kéo, nút bấm hay ngõ ra của module treo trên chân loại này có thể giữ nó sai mức và board không khởi động, dù mọi lề ở trên đều dương. Hãy tra bảng strapping của đúng board bạn dùng, tránh các chân này cho mạch ví dụ, và xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> (họ ESP32: chân nên tránh).</p></div>

<h3>5️⃣ Thử thách 5 — Kiểm PCB: mm và mil, dòng của đường mạch, khoảng hở, vòng đồng</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5</a> bạn thấy PCB có hai thế giới đơn vị: <strong>mm</strong> (hệ mét) và <strong>mil</strong> (một phần nghìn inch, 1 mil = 0,0254 mm). Chân linh kiện xuyên lỗ thường cách nhau 100 mil, tức đúng 2,54 mm. Lẫn hai hệ là lỗi kinh điển; bên dưới là một ví dụ trên quy mô tàu vũ trụ. Thử thách này gom các phép kiểm bạn đã làm tay ở bài 4.5 thành hàm:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Footprint</span><span class="lz-v"><code>pitch_match</code>: bước chân trong thư viện (mm) có khớp bước chân của linh kiện thật (mil) không.</span></div>
  <div class="lz-layer"><span class="lz-k">Đường mạch</span><span class="lz-v"><code>trace_imax</code>, <code>trace_r_mohm</code>: bề rộng nào chịu đủ dòng, và điện trở của nó là bao nhiêu.</span></div>
  <div class="lz-layer"><span class="lz-k">Pad và lỗ</span><span class="lz-v"><code>pad_gap_mm</code>, <code>ring_mm</code>: khoảng hở giữa hai pad và vòng đồng quanh lỗ khoan.</span></div>
  <div class="lz-layer"><span class="lz-k">Quy tắc</span><span class="lz-v"><code>drc_flags</code>: so ba con số trên với quy tắc nhà làm mạch (ở đây là quy tắc GIẢ ĐỊNH: hở ≥ 0,20; vòng đồng ≥ 0,15; đường rộng ≥ 0,20 mm).</span></div>
</div>
<p><strong>Đề.</strong> Viết các hàm: <code>mil_to_mm</code>, <code>mm_to_mil</code>, <code>trace_imax</code> (công thức kiểu IPC-2221 như bài 4.5: <code>I = 0,048 · ΔT^0,44 · A^0,725</code> với A là tiết diện tính bằng mil vuông, lớp ngoài; đây là công thức <strong>xấp xỉ</strong> — nhà làm mạch cho con số chính thức), <code>trace_r_mohm</code> (điện trở dây đồng <code>R = ρ·L/(w·t)</code>), <code>pad_gap_mm</code>, <code>ring_mm</code>, <code>drc_flags</code> và <code>pitch_match</code>.</p>
<pre><code class="language-c">// Đổi mil sang mm (1 mil = 0,0254 mm, chính xác)
double mil_to_mm(double mil) {
  return 0;   // TODO: nhân với 0,0254
}

// Đổi mm sang mil
double mm_to_mil(double mm) {
  return 0;   // TODO: chia cho 0,0254
}

// Dòng tối đa (A) cho đường mạch lớp ngoài, công thức kiểu IPC-2221 (xấp xỉ): I = 0,048 · dT^0,44 · A^0,725, A = tiết diện tính bằng mil vuông = (w/0,0254)·(t/1000/0,0254), w mm, t µm, dT là độ nóng lên cho phép (°C)
double trace_imax(double w_mm, double t_um, double dT) {
  return 0;   // TODO: đổi tiết diện ra mil vuông rồi áp công thức
}

// Điện trở (mΩ) của đoạn đường mạch dài l_mm, rộng w_mm, đồng dày t_um: R = ρ·L/(w·t), ρ = 1,68e-8 ohm·mét
double trace_r_mohm(double l_mm, double w_mm, double t_um) {
  return 0;   // TODO: đổi mm/µm sang mét; kết quả ohm nhân 1000
}

// Khoảng hở đồng giữa hai pad tròn (tâm, đường kính): khoảng cách tâm trừ hai bán kính
double pad_gap_mm(double x1, double y1, double d1, double x2, double y2, double d2) {
  return 0;   // TODO: hypot cho khoảng cách tâm
}

// Vòng đồng quanh lỗ khoan: (đường kính pad − đường kính lỗ) / 2
double ring_mm(double pad_d, double drill) {
  return 0;   // TODO: một phép tính
}

// DRC mini với quy tắc GIẢ ĐỊNH: hở ≥ 0,20; vòng đồng ≥ 0,15; đường rộng ≥ 0,20 (mm). Cờ lỗi: bit 1 hở, bit 2 vòng đồng, bit 4 đường rộng. 0 = đạt
int drc_flags(double gap, double ring, double width) {
  return 0;   // TODO: ba phép so sánh với hằng quy tắc
}

// 1 nếu bước chân của footprint (mm) khớp bước chân của linh kiện (mil) với sai số dưới 0,01 mm
int pitch_match(double fp_mm, double part_mil) {
  return 0;   // TODO: đổi mil sang mm rồi so với dung sai
}</code></pre>
<div class="out">== Thử thách 5: PCB — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    100 mil = 2,54 mm: được 0, cần 2.54 (±1e-09)
  ĐỎ    2,54 mm = 100 mil: được 0, cần 100 (±1e-09)
  ĐỎ    khứ hồi mil → mm → mil: được 0, cần 37 (±1e-09)
  ĐỎ    đường 0,25 mm, đồng 35 µm, dT 10 °C: ~0,88 A: được 0, cần 0.88 (±0.01)
  ĐỎ    đường 1,0 mm: ~2,39 A: được 0, cần 2.39 (±0.01)
…
KẾT QUẢ: 3/20 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout danger"><p><strong>Vụ việc thật: Mars Climate Orbiter (1999).</strong> Tàu thăm dò sao Hoả của NASA bị mất khi tiến vào quỹ đạo năm 1999. Nguyên nhân gốc theo điều tra của NASA: một phần mềm xuất dữ liệu xung lực động cơ theo đơn vị Anh (pound-lực·giây) trong khi phần mềm khác mong đợi đơn vị mét (niutơn·giây). Không có phần cứng hỏng; chỉ có hai hệ đơn vị không ai kiểm ở ranh giới. Bài học cho bạn: ở <em>mọi chỗ dữ liệu đi từ hệ này sang hệ khác</em> — thư viện footprint (mm) và linh kiện (mil), đơn vị mV và V, mA và µA — phải có một phép kiểm tự động, và hàm <code>pitch_match</code> chính là loại phép kiểm đó. (Nguồn: trang sứ mệnh Mars Climate Orbiter của NASA, xem thẻ ở cuối bài.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "DRC xanh nên mạch đúng".</strong> Hàm <code>drc_flags</code> chỉ so ba con số với quy tắc; nó không biết chân 3 của footprint có phải chân dương của LED không, hay bước chân của cả hàng đã khớp linh kiện thật chưa. Bài 4.5 gọi đây là "máy soi hình học": nó kiểm hình dạng, không kiểm ý định. Phép kiểm ý định là việc của bạn: đối chiếu datasheet với footprint, in giấy 1:1 và đặt linh kiện thật lên thử.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, rồi bậc 3. Bậc 3 gần như lời giải — đọc xong là mất cơ hội tự nghĩ.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1 · Giá trị</td><td>Có ba phần: chữ số đầu, chữ nhân, chữ số sau. Chữ nhân thay dấu phẩy.</td><td>Gom chữ số vào <code>head</code>; nếu ký tự kế là chữ nhân thì lấy hệ số và gom tiếp vào <code>tail</code>. Ghép <code>head</code> + "." + <code>tail</code> rồi <code>atof</code>.</td><td><code>mult_of</code> là một <code>switch</code>; <code>snprintf(buf, …, "%s%s%s", head, t ? "." : "", tail)</code> rồi <code>atof(buf) * m</code>. Song song: chặn <code>x + y == 0</code> trước khi chia.</td></tr>
<tr><td>2 · Thông mạch</td><td>Mỗi nút trỏ lên "cấp trên" tới khi gặp nút trỏ vào chính nó.</td><td><code>join</code> chỉ cần so hai gốc; khác nhau thì gắn một gốc dưới gốc kia. <code>hole_node</code>: kiểm phạm vi trước, rồi tính theo cột và nửa.</td><td><code>while (p[x] != x) x = p[x];</code> · <code>p[ra] = rb;</code> · <code>(col - 1) * 2 + (row &lt;= 'e' ? 0 : 1)</code>.</td></tr>
<tr><td>3 · RC</td><td>Đảo công thức: từ <code>vth = vs(1 − e^(−t/RC))</code> giải ra t bằng logarit tự nhiên (<code>log</code> trong C).</td><td>Chặn <code>vth &lt; 0</code> hoặc <code>vth &gt;= vs</code> trước khi gọi <code>log</code> (logarit của số ≤ 0 vô nghĩa). Euler: một dòng trong vòng lặp.</td><td><code>v += (vs - v) / r * dt / c;</code> · <code>-r * c * log(1.0 - vth / vs)</code> · <code>t / (-c * log(1.0 - vth / vs))</code>.</td></tr>
<tr><td>4 · Mức logic</td><td>Lề nhiễu là hai phép trừ; cờ là ba phép so sánh gộp lại.</td><td><code>f |= 1</code> khi <code>nmh &lt; 0</code>, <code>f |= 2</code> khi <code>nml &lt; 0</code>, <code>f |= 4</code> khi <code>tx-&gt;vcc &gt; rx-&gt;vin_abs_max</code>. <code>divider_ok</code> kiểm hai điểm biên.</td><td>Đổi đơn vị: pF × 10⁻¹², mA × 10⁻³, giây ra ns × 10⁹. <code>pullup_pick</code>: vòng ngoài <code>scale</code> ×10, vòng trong 12 giá trị E12 tăng dần; giá trị cuối còn ≤ rmax thắng, rồi so với rmin.</td></tr>
<tr><td>5 · PCB</td><td>Một phép nhân hoặc chia cho 0,0254; mọi hàm còn lại là một công thức.</td><td>Tiết diện A (mil²) = rộng (mil) × dày (mil): đổi cả hai từ mm và µm trước. <code>pad_gap_mm</code> dùng <code>hypot</code> cho khoảng cách tâm.</td><td><code>0.048 * pow(dT, 0.44) * pow(a, 0.725)</code> · <code>1.68e-8 * (l*1e-3) / ((w*1e-3) * (t*1e-6)) * 1000.0</code> · <code>fabs(fp_mm - mil_to_mm(part_mil)) &lt; 0.01</code>.</td></tr>
</tbody></table>

<h3>📊 Rubric chấm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; người chấm (hoặc bạn học cùng) dùng đúng bảng này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: 14/14 xanh (0,75); giải thích vì sao sơ đồ dùng "4k7" thay "4.7k" (0,25)</td><td>1,0</td></tr>
<tr><td>Thử thách 2: 21/21 xanh (1,0); giải thích vì sao kiểm "không được thông" quan trọng như "phải thông", và vì sao rãnh giữa breadboard chia mỗi cột thành hai nút (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 3: 12/12 xanh (0,75); đọc bảng 1 và nói được vì sao bước dt lớn làm Euler sai (0,25)</td><td>1,0</td></tr>
<tr><td>Thử thách 4: 17/17 xanh (1,0); giải thích vì sao <code>divider_ok</code> kiểm hai điểm biên chứ không chỉ 5,0 V và vì sao ESP32 → UNO không được "bảo đảm" dù thường chạy được (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 5: 20/20 xanh (0,75); giải thích vì sao DRC xanh chưa đủ (0,25)</td><td>1,0</td></tr>
<tr><td>🛠 Mốc dự án 4: sơ đồ + BOM với giá trị dạng chữ (0,75); netlist + kiểm chập/ERC bằng hàm (0,75); bảng mức logic mọi cặp chip kèm cờ (0,75); chống dội/pull-up có tính (0,5); kế hoạch PCB có footprint, dòng đường mạch, DRC (0,75); đối chiếu một con số trên mô phỏng (0,5)</td><td>4,0</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là phần thân các hàm sau khi điền; bộ kiểm thử không đổi. Chạy lại: bạn thấy 14/14, 21/21, 12/12, 17/17 và 20/20 XANH.</p>
<h4>Thử thách 1</h4>
<pre><code class="language-c">// Hệ số nhân của chữ đứng giữa số: R=1, k=1e3, M=1e6, p=1e-12, n=1e-9, u=1e-6; chữ lạ trả 0
double mult_of(char c) {
  switch (c) {
    case 'R': return 1.0;
    case 'k': return 1e3;
    case 'M': return 1e6;
    case 'p': return 1e-12;
    case 'n': return 1e-9;
    case 'u': return 1e-6;
    default:  return 0.0;
  }
}

// Đổi chữ trên sơ đồ ra số (ohm hoặc farad): "4k7" -&gt; 4700, "2R2" -&gt; 2.2, "R47" -&gt; 0.47, "0R" -&gt; 0, "330" -&gt; 330
double parse_value(const char *s) {
  char head[16] = {0}, tail[16] = {0};
  int i = 0, h = 0, t = 0;
  while ((isdigit((unsigned char)s[i]) || s[i] == '.') &amp;&amp; h &lt; 15) head[h++] = s[i++];
  double m = 1.0;
  if (s[i] != '&#92;0' &amp;&amp; mult_of(s[i]) != 0.0) {
    m = mult_of(s[i++]);
    while (isdigit((unsigned char)s[i]) &amp;&amp; t &lt; 15) tail[t++] = s[i++];
  }
  char buf[40];
  snprintf(buf, sizeof buf, "%s%s%s", head, t ? "." : "", tail);
  return atof(buf) * m;
}

// Hai điện trở nối tiếp, ghi bằng chữ: a + b
double r_series(const char *a, const char *b) {
  return parse_value(a) + parse_value(b);
}

// Hai điện trở song song: a·b/(a+b); nếu cả hai là 0 thì trả 0 (đừng chia 0/0)
double r_parallel(const char *a, const char *b) {
  double x = parse_value(a), y = parse_value(b);
  if (x + y == 0.0) return 0.0;
  return x * y / (x + y);
}</code></pre>
<div class="out">== Thử thách 1: đọc giá trị trên sơ đồ — lời giải, chạy bộ kiểm tra ==
  XANH  4k7 = 4700 ohm
  XANH  2R2 = 2,2 ohm
  XANH  R47 = 0,47 ohm
  XANH  1M = 1e6 ohm
  XANH  330 = 330 ohm (không chữ)
  XANH  100n = 1e-7 F
  XANH  10u = 1e-5 F
  XANH  27p = 2,7e-11 F
  XANH  0R = 0 ohm (điện trở 0 Ω)
  XANH  22k gấp 10 lần 2k2
  XANH  nối tiếp 4k7 + 2k2 = 6900
  XANH  song song 10k // 10k = 5000
  XANH  song song 4k7 // 0R = 0 (dây chập)
  XANH  song song 0R // 0R = 0 (không chia 0/0)
KẾT QUẢ: 14/14 XANH — xong thử thách 1</div>
<p>Chú ý dòng <code>0R</code>: kết quả 0 là đúng, nên hàm rỗng cũng "qua" dòng này — đó là lý do bộ kiểm thử còn nhiều dòng khác. <code>22k / 2k2 = 10</code> bắt đúng lỗi lem dấu chấm đã nói ở trên.</p>
<h4>Thử thách 2</h4>
<pre><code class="language-c">// Tìm "gốc" của lưới chứa nút x: p[x] là nút cha, nút gốc có p[x] == x
int find_root(const int *p, int x) {
  while (p[x] != x) x = p[x];
  return x;
}

// Nối hai nút bằng một dây. Trả 1 nếu trước đó hai nút ở HAI lưới khác nhau (vừa gộp), trả 0 nếu đã cùng lưới
int join(int *p, int a, int b) {
  int ra = find_root(p, a), rb = find_root(p, b);
  if (ra == rb) return 0;
  p[ra] = rb;
  return 1;
}

// 1 nếu hai nút đang cùng một lưới (thông mạch), ngược lại 0
int connected(const int *p, int a, int b) {
  return find_root(p, a) == find_root(p, b);
}

// Đếm số lưới trong n nút (mỗi lưới có đúng một gốc)
int count_nets(const int *p, int n) {
  int c = 0;
  for (int i = 0; i &lt; n; i++) if (find_root(p, i) == i) c++;
  return c;
}

// Số nút của một lỗ breadboard. Cột 1..30, hàng 'a'..'j'; hàng a–e của một cột nối với nhau, hàng f–j nối với nhau, hai nửa NGĂN CÁCH bởi rãnh giữa. Ngoài phạm vi trả -1
int hole_node(int col, char row) {
  if (col &lt; 1 || col &gt; 30 || row &lt; 'a' || row &gt; 'j') return -1;
  return (col - 1) * 2 + (row &lt;= 'e' ? 0 : 1);
}</code></pre>
<div class="out">== Thử thách 2: thông mạch — lời giải, chạy bộ kiểm tra ==
  XANH  trước khi nối: 10 lưới
  XANH  nối D13–R1.1 lần đầu trả 1
  XANH  nối R1.2–D1.A trả 1
  XANH  nối D1.K–GND trả 1
  XANH  nối GND–SW1.2 trả 1
  XANH  nối SW1.1–D2 trả 1
  XANH  sau 5 dây: còn 5 lưới
  XANH  D13 thông R1.1
  XANH  D13 KHÔNG thông D1.A (R1 ngăn giữa)
  XANH  D1.K thông SW1.2 (cùng GND)
  XANH  nối lại D1.K–SW1.2 trả 0 (đã cùng lưới)
  XANH  +5V chưa thông GND
  XANH  lỗi: kéo dây +5V–GND trả 1
  XANH  lỗi: +5V giờ thông D1.K (CHẬP NGUỒN)
  XANH  hole (10,a) cùng nửa (10,e)
  XANH  hole (10,e) KHÁC (10,f) — rãnh giữa
  XANH  hole (10,a) KHÁC (11,a) — cột khác
  XANH  hole cột 31 ngoài phạm vi = -1
  XANH  hole hàng k ngoài phạm vi = -1
  XANH  chân R cắm (10,b) và (10,d) chập
  XANH  chân R cắm (10,b) và (11,b) không chập
KẾT QUẢ: 21/21 XANH — xong thử thách 2</div>
<p>Dòng "nối lại D1.K–SW1.2 trả 0" là một <strong>dây thừa</strong>: hai chân đã chung lưới qua GND. Trong sơ đồ thật, dây thừa vô hại; nhưng trên breadboard, một dây "thừa" nối hai thứ bạn tưởng khác lưới là dấu hiệu bạn hiểu sai mạch.</p>
<h4>Thử thách 3</h4>
<pre><code class="language-c">// Điện áp tụ sau thời gian t (giây) khi nạp từ 0 V qua R tới nguồn vs: vs·(1 − e^(−t/RC))
double rc_exact(double vs, double r, double c, double t) {
  return vs * (1.0 - exp(-t / (r * c)));
}

// Cùng việc ấy, nhưng như một bộ mô phỏng: lặp steps bước dt, mỗi bước v += (vs − v)/R · dt / C, bắt đầu từ v = 0
double rc_euler(double vs, double r, double c, double dt, int steps) {
  double v = 0.0;
  for (int i = 0; i &lt; steps; i++) v += (vs - v) / r * dt / c;
  return v;
}

// Thời gian (giây) để tụ nạp từ 0 V lên mức vth: −R·C·ln(1 − vth/vs). Trả −1 nếu vth &lt; 0 hoặc vth ≥ vs (không bao giờ tới)
double t_cross(double vs, double vth, double r, double c) {
  if (vth &lt; 0.0 || vth &gt;= vs) return -1.0;
  return -r * c * log(1.0 - vth / vs);
}

// Điện trở R để tụ c chạm mức vth đúng sau t giây: R = t / (−C·ln(1 − vth/vs)). Trả −1 nếu vth ≤ 0 hoặc vth ≥ vs
double r_for_time(double vs, double vth, double c, double t) {
  if (vth &lt;= 0.0 || vth &gt;= vs) return -1.0;
  return t / (-c * log(1.0 - vth / vs));
}</code></pre>
<div class="out">== Thử thách 3: mô phỏng RC — lời giải, chạy bộ kiểm tra ==
  XANH  rc_exact: t = 0 thì 0 V
  XANH  rc_exact: sau 1 tau = 3,1606 V
  XANH  rc_exact: sau 5 tau = 4,9663 V
  XANH  rc_euler: dt = 1 ms, 1000 bước ≈ 3,16 V
  XANH  rc_euler: dt = 1 s, 1 bước = 5 V (bước thô)
  XANH  rc_euler: dt = 0,1 s, 10 bước sai &gt; 0,05 V so với đúng
  XANH  t_cross 5 V → 3 V với 10k, 100n = 0,9163 ms
  XANH  t_cross: ngưỡng bằng nguồn = −1 (không tới)
  XANH  t_cross: ngưỡng âm = −1
  XANH  r_for_time: 5 ms tới 3 V với 100 nF = 54,57 kΩ
  XANH  khứ hồi: t_cross(r_for_time(...)) = 5 ms
  XANH  r_for_time: ngưỡng 0 = −1
KẾT QUẢ: 12/12 XANH — xong thử thách 3</div>
<p>Ca "ngưỡng bằng nguồn = −1": tụ tiến sát nguồn nhưng không bao giờ chạm đúng bằng nguồn trong công thức, nên "bao lâu" không có đáp án hữu hạn. Hàm trả −1 thay vì để <code>log(0)</code> ra vô cực rồi lan sang phép tính sau.</p>
<h4>Thử thách 4</h4>
<pre><code class="language-c">typedef struct { double vcc, vil_max, vih_min, vol_max, voh_min, vin_abs_max; } Chip;

// Lề nhiễu mức CAO khi tx nói, rx nghe: VOHmin của tx trừ VIHmin của rx
double nmh(const Chip *tx, const Chip *rx) {
  return tx-&gt;voh_min - rx-&gt;vih_min;
}

// Lề nhiễu mức THẤP: VILmax của rx trừ VOLmax của tx
double nml(const Chip *tx, const Chip *rx) {
  return rx-&gt;vil_max - tx-&gt;vol_max;
}

// Cờ lỗi khi nối thẳng tx → rx: bit 1 nếu lề CAO &lt; 0; bit 2 nếu lề THẤP &lt; 0; bit 4 nếu mức cao của tx (= vcc của tx) vượt điện áp vào tối đa của rx. Trả 0 nếu nối thẳng được
int link_flags(const Chip *tx, const Chip *rx) {
  int f = 0;
  if (nmh(tx, rx) &lt; 0.0) f |= 1;
  if (nml(tx, rx) &lt; 0.0) f |= 2;
  if (tx-&gt;vcc &gt; rx-&gt;vin_abs_max) f |= 4;
  return f;
}

// Điện áp ra của cầu chia áp: vin · r2 / (r1 + r2)
double divider_out(double vin, double r1, double r2) {
  return vin * r2 / (r1 + r2);
}

// 1 nếu cầu chia áp (r1 trên, r2 dưới) cho chân rx đủ cao ở vin_min (≥ VIHmin) VÀ không quá cao ở vin_max (≤ vin_abs_max)
int divider_ok(double r1, double r2, double vin_min, double vin_max, const Chip *rx) {
  return divider_out(vin_min, r1, r2) &gt;= rx-&gt;vih_min &amp;&amp; divider_out(vin_max, r1, r2) &lt;= rx-&gt;vin_abs_max;
}

// Thời gian tăng 10% → 90% (ns) của đường có điện trở r (ohm) và điện dung c (pF): ln(9)·R·C
double rise_ns(double r_ohm, double c_pf) {
  return log(9.0) * r_ohm * (c_pf * 1e-12) * 1e9;
}

// Điện trở kéo NHỎ NHẤT (ohm) để dòng khi nút bấm không vượt i_max_ma: vcc / i_max
double pullup_rmin(double vcc, double i_max_ma) {
  return vcc / (i_max_ma * 1e-3);
}

// Điện trở kéo LỚN NHẤT (ohm) để thời gian tăng 10→90% không quá t_max_ns với điện dung c_pf: R = t / (ln9 · C)
double pullup_rmax(double t_max_ns, double c_pf) {
  return (t_max_ns * 1e-9) / (log(9.0) * (c_pf * 1e-12));
}

// Giá trị E12 LỚN NHẤT không vượt rmax mà vẫn ≥ rmin; không có thì trả 0. E12 = 10 12 15 18 22 27 33 39 47 56 68 82, nhân 10, 100…
double pullup_pick(double rmin, double rmax) {
  static const long e12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  double best = 0.0;
  for (long scale = 1; scale &lt;= 1000000L; scale *= 10)
    for (int i = 0; i &lt; 12; i++)
      if ((double)(e12[i] * scale) &lt;= rmax) best = (double)(e12[i] * scale);
  return best &gt;= rmin ? best : 0.0;
}</code></pre>
<div class="out">== Thử thách 4: mức logic — lời giải, chạy bộ kiểm tra ==
  XANH  nmh UNO → ESP32 = +1,625 V
  XANH  nmh ESP32 → UNO = −0,36 V
  XANH  nml UNO → ESP32 = +0,025 V
  XANH  UNO → ESP32: chỉ lỗi bit 4 (quá áp)
  XANH  ESP32 → UNO: chỉ lỗi bit 1 (mức cao không đủ)
  XANH  ESP32 → ATmega328P 3,3 V: nối thẳng được (0)
  XANH  ATmega328P 3,3 V → ESP32: lỗi bit 1
  XANH  chia áp 5 V qua 2k / 3k3 = 3,113 V
  XANH  2k / 3k3 đúng cả hai điểm (4,1 V và 5,5 V)
  XANH  2k2 / 3k3 THIẾU ở 4,1 V
  XANH  1k / 2k VƯỢT ở 5,5 V
  XANH  rise_ns: 1245 ohm, 22 pF = 60,2 ns
  XANH  pullup_rmin: 5 V, 0,5 mA = 10 kΩ
  XANH  pullup_rmax: 1000 ns, 100 pF = 4,55 kΩ
  XANH  pullup_rmax: 1000 ns, 20 pF = 22,76 kΩ
  XANH  pick(10k..22,7k) = 22 kΩ (E12)
  XANH  pick(10k..4,55k) = 0 (mâu thuẫn, không có đáp án)
KẾT QUẢ: 17/17 XANH — xong thử thách 4</div>
<p>Hai dòng cuối <code>pullup_pick</code> cho thấy một thiết kế có thể <strong>mâu thuẫn</strong>: yêu cầu dòng ≤ 0,5 mA đòi R ≥ 10 kΩ, còn yêu cầu thời gian tăng ≤ 1 µs với 100 pF đòi R ≤ khoảng 4,55 kΩ — không có R nào thoả cả hai (đây là ví dụ với giả định 5 V, 0,5 mA, 1000 ns, 100 pF). Hàm trả 0 thay vì "cố tìm một số". Với 20 pF thì có đáp án 22 kΩ. Người thiết kế khi gặp mâu thuẫn phải bỏ bớt một yêu cầu (giảm điện dung dây, chấp nhận chậm hơn…), không phải chọn đại một điện trở.</p>
<h4>Thử thách 5</h4>
<pre><code class="language-c">// Đổi mil sang mm (1 mil = 0,0254 mm, chính xác)
double mil_to_mm(double mil) {
  return mil * 0.0254;
}

// Đổi mm sang mil
double mm_to_mil(double mm) {
  return mm / 0.0254;
}

// Dòng tối đa (A) cho đường mạch lớp ngoài, công thức kiểu IPC-2221 (xấp xỉ): I = 0,048 · dT^0,44 · A^0,725, A = tiết diện tính bằng mil vuông = (w/0,0254)·(t/1000/0,0254), w mm, t µm, dT là độ nóng lên cho phép (°C)
double trace_imax(double w_mm, double t_um, double dT) {
  double a_mil2 = (w_mm / 0.0254) * (t_um / 1000.0 / 0.0254);
  return 0.048 * pow(dT, 0.44) * pow(a_mil2, 0.725);
}

// Điện trở (mΩ) của đoạn đường mạch dài l_mm, rộng w_mm, đồng dày t_um: R = ρ·L/(w·t), ρ = 1,68e-8 ohm·mét
double trace_r_mohm(double l_mm, double w_mm, double t_um) {
  return 1.68e-8 * (l_mm * 1e-3) / ((w_mm * 1e-3) * (t_um * 1e-6)) * 1000.0;
}

// Khoảng hở đồng giữa hai pad tròn (tâm, đường kính): khoảng cách tâm trừ hai bán kính
double pad_gap_mm(double x1, double y1, double d1, double x2, double y2, double d2) {
  return hypot(x2 - x1, y2 - y1) - d1 / 2.0 - d2 / 2.0;
}

// Vòng đồng quanh lỗ khoan: (đường kính pad − đường kính lỗ) / 2
double ring_mm(double pad_d, double drill) {
  return (pad_d - drill) / 2.0;
}

// DRC mini với quy tắc GIẢ ĐỊNH: hở ≥ 0,20; vòng đồng ≥ 0,15; đường rộng ≥ 0,20 (mm). Cờ lỗi: bit 1 hở, bit 2 vòng đồng, bit 4 đường rộng. 0 = đạt
int drc_flags(double gap, double ring, double width) {
  int f = 0;
  if (gap &lt; 0.20) f |= 1;
  if (ring &lt; 0.15) f |= 2;
  if (width &lt; 0.20) f |= 4;
  return f;
}

// 1 nếu bước chân của footprint (mm) khớp bước chân của linh kiện (mil) với sai số dưới 0,01 mm
int pitch_match(double fp_mm, double part_mil) {
  return fabs(fp_mm - mil_to_mm(part_mil)) &lt; 0.01;
}</code></pre>
<div class="out">== Thử thách 5: PCB — lời giải, chạy bộ kiểm tra ==
  XANH  100 mil = 2,54 mm
  XANH  2,54 mm = 100 mil
  XANH  khứ hồi mil → mm → mil
  XANH  đường 0,25 mm, đồng 35 µm, dT 10 °C: ~0,88 A
  XANH  đường 1,0 mm: ~2,39 A
  XANH  đường rộng hơn chịu dòng lớn hơn
  XANH  100 mm, 0,25 mm, 35 µm: 192 mΩ
  XANH  100 mm, 1 mm, 35 µm: 48 mΩ
  XANH  hai pad Ø1,8 mm cách tâm 2,54 mm: hở 0,74
  XANH  hai pad Ø1,8 mm cách tâm 1,9 mm: hở 0,10
  XANH  pad chéo (0,0) và (3,4): tâm cách 5 mm
  XANH  vòng đồng Ø1,8 lỗ Ø1,0 = 0,4 mm
  XANH  vòng đồng Ø1,8 lỗ Ø1,7 = 0,05 mm
  XANH  DRC đạt: hở 0,74, vòng 0,4, đường 0,25 → 0
  XANH  DRC lỗi hở (0,10) → bit 1
  XANH  DRC lỗi vòng đồng (0,05) → bit 2
  XANH  DRC lỗi cả ba → 7
  XANH  bước chân 2,54 mm khớp 100 mil
  XANH  bước chân 2,0 mm KHÔNG khớp 100 mil
  XANH  nhầm đơn vị: 2,54 mm so với '100' mm → không khớp (0,1 mil)
KẾT QUẢ: 20/20 XANH — xong thử thách 5</div>
<p>Dòng cuối là ca "nhầm đơn vị": 2,54 so với số 0,1 (mil) không khớp, nên hàm báo 0. Nếu người nhập footprint ghi bước chân 0,1 (thinking "inch") mà thư viện hiểu mm, <code>pitch_match</code> sẽ chặn trước khi đơn đặt hàng đi.</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ol>
<li><strong>ERC mini.</strong> Phần mềm vẽ sơ đồ có "ERC" (Electrical Rules Check — kiểm quy tắc điện). Viết <code>erc_single_pin</code>: đi qua mọi lưới và báo lưới nào chỉ có <strong>một</strong> chân (thường là dây quên nối). Bản gợi ý dưới dùng <code>find_root</code> của thử thách 2.</li>
<li><strong>Thêm quy tắc "hai nguồn đấu một lưới".</strong> Đánh dấu vài nút là "ngõ ra nguồn" và báo nếu hai nguồn nằm chung một lưới (bài 4.1 gọi đây là hai nguồn đánh nhau).</li>
</ol>
<p class="note-ct">Lời giải gợi ý cho ý 1 — tệp <code>07-them.c</code>, cần <code>lab4.h</code>. Nó dựng đúng sơ đồ mạch mẫu ở Mốc dự án bên dưới, một bản đủ dây, một bản cố ý bỏ dây SEN_OUT–R2.1.</p>
<pre><code class="language-c">// Đếm số lưới chỉ có đúng một chân và in tên chân đó; pin[i] = 1 nếu nút i là chân linh kiện
int erc_single_pin(const int *p, int n, const char *const *name) {
  int found = 0;
  for (int r = 0; r &lt; n; r++) {
    if (find_root(p, r) != r) continue;             // chỉ xét mỗi lưới một lần, ở gốc
    int count = 0, last = -1;
    for (int i = 0; i &lt; n; i++) if (find_root(p, i) == r) { count++; last = i; }
    if (count == 1) { printf("  CẢNH BÁO  lưới chỉ có 1 chân: %s&#92;n", name[last]); found++; }
  }
  return found;
}</code></pre>
<div class="out">== ERC mini, bản đúng ==
kết quả: 0 cảnh báo

== ERC mini, bản quên dây SEN_OUT–R2.1 ==
  CẢNH BÁO  lưới chỉ có 1 chân: SEN_OUT
  CẢNH BÁO  lưới chỉ có 1 chân: R2.1
kết quả: 2 cảnh báo</div>

<h3>🛠 Mốc dự án 4 — Hồ sơ từ sơ đồ tới PCB cho đề tài của bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 4 vào <strong>đề tài bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, tiếp nối Mốc 1 (ngân sách điện, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">bài 1.6</a>), Mốc 2 (bảng linh kiện, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-6-lab">bài 2.6</a>) và Mốc 3 (tầng công suất, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-7-lab">bài 3.7</a>). Nếu bạn chưa đăng ký, hãy chọn ngay một trong các đề tài ở bảng dưới hoặc tự đặt. Đề tài tự chọn làm theo đúng các yêu cầu chung — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Sơ đồ và BOM:</strong> sơ đồ nguyên lý của đề tài (vẽ bằng KiCad, hoặc xuất PDF từ công cụ bạn dùng, hoặc vẽ tay rõ ràng) trong <code>docs/so-do.pdf</code>; <code>docs/bom.md</code> liệt kê mọi linh kiện với <strong>giá trị viết dạng chữ</strong> (<code>4k7</code>, <code>100n</code>…) và bạn dùng <code>parse_value</code> để in ra số. Mọi lưới có tên dễ hiểu.</li>
<li><strong>Netlist + kiểm bằng mã:</strong> <code>firmware/lab4.h</code> (hàm của bạn) và <code>test_lab4.c</code> có <strong>ít nhất 8 test xanh</strong>, gồm ít nhất một ca biên của <em>đề tài của bạn</em>. Chương trình dựng lại các lưới của đề tài bằng <code>join</code>, đếm số lưới, kiểm <strong>nguồn không chập mass</strong> và <strong>các tín hiệu khác nhau không dính nhau</strong>, rồi chạy ERC mini (thử thách thêm) trên bản cố ý thiếu dây. Dán output vào <code>docs/ket-qua-kiem-thu-4.txt</code>.</li>
<li><strong>Bảng mức logic</strong> trong <code>docs/muc-logic.md</code>: mọi cặp chip/module nói chuyện với nhau trong đề tài, với số từ datasheet (ghi <strong>tên datasheet và mục</strong>); cờ <code>link_flags</code> của từng chiều; cách xử lý nếu cờ khác 0 (chia áp kiểm bằng <code>divider_ok</code>, chip đệm/dịch mức, hoặc đổi linh kiện). Nếu có nút bấm hoặc đường kéo lên: dải điện trở kéo từ <code>pullup_rmin</code> tới <code>pullup_rmax</code> với giả định ghi rõ, và giá trị E12 bạn chọn.</li>
<li><strong>Chống dội/lọc RC</strong> (nếu đề tài có nút hoặc công tắc): dùng <code>t_cross</code> và <code>r_for_time</code> để chọn R và C; ghi giả định thời gian nảy của bạn và nói bạn sẽ <em>đo</em> nó thế nào khi có phần cứng hoặc trên mô phỏng.</li>
<li><strong>Kế hoạch PCB</strong> trong <code>docs/pcb-ke-hoach.md</code>: footprint cho mọi linh kiện, mỗi cái kiểm bước chân bằng <code>pitch_match</code>; đường mạch cho dòng lớn nhất của đề tài (dùng <code>trace_imax</code>, ghi đó là ước lượng xấp xỉ); <code>drc_flags</code> cho cặp pad gần nhau nhất; ghi quy tắc thật của nhà làm mạch bạn dự định chọn (lấy từ trang của họ, ghi nguồn). Nếu đã vẽ trong KiCad: đính kèm kết quả ERC và DRC.</li>
<li><strong>Chạy trên mô phỏng:</strong> dựng một phần mạch của đề tài trên Falstad hoặc Wokwi và đối chiếu <em>một con số</em> với chương trình trên máy (ví dụ điện áp sau cầu chia áp, thời gian RC); lưu ảnh chụp hoặc sketch vào repo.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Thêm một quy tắc ERC thứ hai (hai nguồn chung lưới) và chứng minh nó bắt được lỗi cố ý.</li><li>Đo thật (nếu có kit) thời gian nảy của một nút bằng chân ngắt hoặc logic analyzer (xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>) rồi chọn lại tụ.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở Mốc 4</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Sơ đồ ba LED + nút người đi bộ; nút có chống dội RC hoặc pull-up đã tính; ERC mini cho mọi dây; kế hoạch PCB cho hàng header LED.</td></tr>
<tr><td>Thang máy mini</td><td>Lưới công tắc hành trình và nút tầng; mức logic động cơ bước/driver so với chip chính; đường mạch cho dòng động cơ.</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Mức logic giữa bàn phím, đầu đọc thẻ và chip chính (mọi cặp, mọi chiều); chống dội hàng phím; footprint đầu đọc.</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>Mức logic từng cảm biến I2C (điện trở kéo cho bus tính bằng <code>pullup_rmin/rmax</code>); kế hoạch PCB tách đường nhạy cảm khỏi đường nguồn.</td></tr>
<tr><td>Nhà thông minh</td><td>Mức logic ESP32 với module relay (module relay cách ly); tải 220 V CHỈ mô phỏng hoặc có người hướng dẫn; kế hoạch PCB giữ khoảng cách an toàn cho phần điện áp cao.</td></tr>
<tr><td>Xe dò line</td><td>Cảm biến phản xạ và driver động cơ so với mức logic của chip; footprint cảm biến; mass chung và đường dòng động cơ.</td></tr>
<tr><td>Xe tránh vật cản</td><td>Cảm biến siêu âm ngõ ra 5 V → chip 3,3 V nếu có (chia áp kiểm bằng <code>divider_ok</code>); mass và dòng động cơ.</td></tr>
<tr><td>Robot hai bánh tự cân bằng (khó — cắt nhỏ)</td><td>Chỉ làm mức logic và đường nguồn của cảm biến quán tính + driver động cơ; kiểm bus I2C.</td></tr>
<tr><td>Ô tô tự lái mini có camera (khó — cắt nhỏ)</td><td>Mức logic giữa máy tính nhúng (3,3 V) và board điều khiển động cơ; thiết kế cách ly nguồn động cơ và nguồn máy tính.</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Sơ đồ một nút đo; cổng nạp (UART/USB) và nút boot theo bài 4.5; kế hoạch PCB có điểm đo (test point).</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê mọi cặp chip, mọi nút, mọi đường dòng lớn của đề tài; làm đúng các yêu cầu chung.</td></tr>
</tbody></table>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Hộp báo mở ngăn kéo”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong các đề tài gợi ý: nó chỉ cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Mọi số liệu là <strong>ví dụ với giả định</strong>: ESP32 (mức logic 3,3 V) đọc một công tắc từ (reed switch) kéo lên 3,3 V qua R1 = 10k, có tụ C1 = 470n chống dội; một module rung chạy 5 V, ngõ ra giả định giống một chân UNO (VOH min 4,1 V), nối qua cầu chia áp R2 = 2k và R3 = 3k3; nút nảy giả định khoảng 5 ms; header 2,54 mm, pad Ø1,8 mm, lỗ Ø1,0 mm, đồng 35 µm. Tệp <code>06-mau-moc.c</code> dưới đây dùng <code>lab4.h</code> (năm lời giải gộp lại) và chạy thật:</p>
<pre><code class="language-c">int main(void) {
  // ---- A. Giá trị trên sơ đồ
  printf("== A. Giá trị trên sơ đồ (đổi chữ ra số) ==&#92;n");
  const char *bom[][2] = {{"R1", "10k"}, {"R2", "2k"}, {"R3", "3k3"}, {"C1", "470n"}};
  for (int i = 0; i &lt; 4; i++) printf("%-3s %-5s = %g %s&#92;n", bom[i][0], bom[i][1], parse_value(bom[i][1]), bom[i][0][0] == 'R' ? "ohm" : "F");
  double rtot = r_series("2k", "3k3");
  printf("R2 + R3 nối tiếp = %.0f ohm; dòng từ chân tín hiệu của module qua cầu chia áp ≈ %.3f mA ở 5 V&#92;n", rtot, 5.0 / rtot * 1000.0);

  // ---- B. Lưới nối của sơ đồ
  printf("&#92;n== B. Lưới nối (union-find) ==&#92;n");
  enum { V33, G18, R1A, R1B, C1A, C1B, GND, SW1A, SW1B, SOUT, R2A, R2B, R3A, R3B, G19, N };
  const char *tn[N] = {"3V3", "GPIO18", "R1.1", "R1.2", "C1.1", "C1.2", "GND", "SW1.1", "SW1.2", "SEN_OUT", "R2.1", "R2.2", "R3.1", "R3.2", "GPIO19"};
  int wire[][2] = {{R1A, V33}, {R1B, G18}, {C1A, G18}, {C1B, GND}, {SW1A, G18}, {SW1B, GND}, {SOUT, R2A}, {R2B, G19}, {R3A, G19}, {R3B, GND}};
  int nw = (int)(sizeof wire / sizeof wire[0]);
  int p[N];
  for (int i = 0; i &lt; N; i++) p[i] = i;
  for (int k = 0; k &lt; nw; k++) join(p, wire[k][0], wire[k][1]);
  printf("%d nút, %d dây -&gt; %d lưới&#92;n", N, nw, count_nets(p, N));
  printf("%s thông %s? %s&#92;n", tn[V33], tn[GND], connected(p, V33, GND) ? "CÓ (chập nguồn!)" : "không (đúng)");
  printf("%s thông %s? %s&#92;n", tn[G18], tn[G19], connected(p, G18, G19) ? "CÓ (hai tín hiệu dính nhau!)" : "không (đúng)");
  printf("%s thông %s? %s&#92;n", tn[C1B], tn[SW1B], connected(p, C1B, SW1B) ? "có (cùng GND, đúng)" : "KHÔNG (mất mass?)");
  int fault = join(p, SW1B, V33);
  printf("lỗi giả lập: kéo thêm dây %s–%s (trả %d) -&gt; %s thông %s? %s&#92;n", tn[SW1B], tn[V33], fault, tn[V33], tn[GND], connected(p, V33, GND) ? "CÓ =&gt; CHẬP NGUỒN" : "không");

  // ---- C. Chống dội cho công tắc từ: R1 = 10k kéo lên 3,3 V, tụ C1
  printf("&#92;n== C. Chống dội bằng RC (giả định: nảy kéo dài ~5 ms) ==&#92;n");
  double vih = 0.75 * 3.3;
  double t100 = t_cross(3.3, vih, 1e4, 100e-9), t470 = t_cross(3.3, vih, 1e4, 470e-9);
  printf("VIHmin ESP32 = %.3f V&#92;n", vih);
  printf("C1 = 100n: tụ lên tới VIHmin sau %.3f ms -&gt; %s 5 ms&#92;n", t100 * 1e3, t100 * 1e3 &gt;= 5.0 ? "đủ lọc" : "KHÔNG đủ lọc, ngắn hơn");
  printf("C1 = 470n: tụ lên tới VIHmin sau %.3f ms -&gt; %s 5 ms&#92;n", t470 * 1e3, t470 * 1e3 &gt;= 5.0 ? "đủ lọc, dài hơn" : "KHÔNG đủ lọc");
  printf("kiểm bằng mô phỏng Euler dt = 10 us: V sau %.3f ms = %.4f V; công thức: %.4f V&#92;n", t470 * 1e3, rc_euler(3.3, 1e4, 470e-9, 1e-5, (int)(t470 / 1e-5 + 0.5)), rc_exact(3.3, 1e4, 470e-9, t470));

  // ---- D. Mức logic: module rung 5 V -&gt; ESP32
  printf("&#92;n== D. Mức logic ==&#92;n");
  Chip esp = {3.3, 0.25 * 3.3, 0.75 * 3.3, 0.1 * 3.3, 0.8 * 3.3, 3.3 + 0.3};
  Chip mod = {5.0, 0.3 * 5.0, 0.6 * 5.0, 0.8, 4.1, 5.0 + 0.5};   // giả định: ngõ ra module giống mức UNO
  printf("module (giả định) -&gt; ESP32 nối thẳng: cờ = %d (bit 4 = quá áp)&#92;n", link_flags(&amp;mod, &amp;esp));
  printf("chia áp 2k/3k3: 4,1 V -&gt; %.3f V; 5,0 V -&gt; %.3f V; 5,5 V -&gt; %.3f V; đạt = %d&#92;n", divider_out(4.1, 2000, 3300), divider_out(5.0, 2000, 3300), divider_out(5.5, 2000, 3300), divider_ok(2000, 3300, 4.1, 5.5, &amp;esp));
  printf("thời gian tăng với C = 22 pF: %.1f ns&#92;n", rise_ns(2000.0 * 3300.0 / 5300.0, 22.0));
  printf("điện trở kéo R1: tối thiểu để dòng &lt;= 0,5 mA = %.0f ohm; R1 = 10k là %s&#92;n", pullup_rmin(3.3, 0.5), 1e4 &gt;= pullup_rmin(3.3, 0.5) ? "hợp lệ" : "QUÁ NHỎ");

  // ---- E. PCB
  printf("&#92;n== E. PCB ==&#92;n");
  printf("header 2,54 mm khớp 100 mil: %d; header 2,0 mm khớp 100 mil: %d&#92;n", pitch_match(2.54, 100.0), pitch_match(2.0, 100.0));
  double gap = pad_gap_mm(0, 0, 1.8, 2.54, 0, 1.8), ring = ring_mm(1.8, 1.0);
  printf("pad Ø1,8 / lỗ Ø1,0 bước 2,54: hở %.2f mm, vòng đồng %.2f mm, đường 0,25 mm -&gt; cờ DRC = %d&#92;n", gap, ring, drc_flags(gap, ring, 0.25));
  printf("đường 0,25 mm chịu ~%.2f A (dT 10 °C); tải lớn nhất của hộp ~30 mA -&gt; %s&#92;n", trace_imax(0.25, 35.0, 10.0), trace_imax(0.25, 35.0, 10.0) &gt; 0.030 ? "dư rất nhiều" : "THIẾU");
  return 0;
}</code></pre>
<div class="out">== A. Giá trị trên sơ đồ (đổi chữ ra số) ==
R1  10k   = 10000 ohm
R2  2k    = 2000 ohm
R3  3k3   = 3300 ohm
C1  470n  = 4.7e-07 F
R2 + R3 nối tiếp = 5300 ohm; dòng từ chân tín hiệu của module qua cầu chia áp ≈ 0.943 mA ở 5 V

== B. Lưới nối (union-find) ==
15 nút, 10 dây -&gt; 5 lưới
3V3 thông GND? không (đúng)
GPIO18 thông GPIO19? không (đúng)
C1.2 thông SW1.2? có (cùng GND, đúng)
lỗi giả lập: kéo thêm dây SW1.2–3V3 (trả 1) -&gt; 3V3 thông GND? CÓ =&gt; CHẬP NGUỒN

== C. Chống dội bằng RC (giả định: nảy kéo dài ~5 ms) ==
VIHmin ESP32 = 2.475 V
C1 = 100n: tụ lên tới VIHmin sau 1.386 ms -&gt; KHÔNG đủ lọc, ngắn hơn 5 ms
C1 = 470n: tụ lên tới VIHmin sau 6.516 ms -&gt; đủ lọc, dài hơn 5 ms
kiểm bằng mô phỏng Euler dt = 10 us: V sau 6.516 ms = 2.4770 V; công thức: 2.4750 V

== D. Mức logic ==
module (giả định) -&gt; ESP32 nối thẳng: cờ = 4 (bit 4 = quá áp)
chia áp 2k/3k3: 4,1 V -&gt; 2.553 V; 5,0 V -&gt; 3.113 V; 5,5 V -&gt; 3.425 V; đạt = 1
thời gian tăng với C = 22 pF: 60.2 ns
điện trở kéo R1: tối thiểu để dòng &lt;= 0,5 mA = 6600 ohm; R1 = 10k là hợp lệ

== E. PCB ==
header 2,54 mm khớp 100 mil: 1; header 2,0 mm khớp 100 mil: 0
pad Ø1,8 / lỗ Ø1,0 bước 2,54: hở 0.74 mm, vòng đồng 0.40 mm, đường 0,25 mm -&gt; cờ DRC = 0
đường 0,25 mm chịu ~0.88 A (dT 10 °C); tải lớn nhất của hộp ~30 mA -&gt; dư rất nhiều</div>
<p>Đọc output như người làm thiết kế. (A) <code>470n</code> in ra <code>4.7e-07</code> F — đúng 470 nF; dòng đi ra từ chân tín hiệu (OUTPUT) của module qua cầu chia áp (không phải từ chân nguồn 5 V) khoảng 0,94 mA ở 5,0 V, và chỉ khoảng 0,77 mA ở mức cao 4,1 V. (B) 15 nút và 10 dây gộp thành 5 lưới; 3V3 không thông GND, hai chân GPIO không dính nhau, hai chân mass chung lưới. Dòng "lỗi giả lập" cho thấy chỉ một dây thừa kéo từ SW1.2 lên 3V3 là chập nguồn, và máy báo được ngay. (C) Tụ 100 nF chỉ lọc 1,386 ms (ngắn hơn 5 ms giả định) nên không đủ; 470 nF lọc 6,516 ms nên đủ. Dòng Euler cho 2,4770 V so với 2,4750 V của công thức: lệch nhỏ vì bước 10 µs rất mịn. (D) Module nối thẳng cho cờ 4 (quá áp); sau chia áp 2k/3k3 cả ba điểm biên đều nằm trong khoảng ESP32 chấp nhận (2,553 V tới 3,425 V); R1 = 10k hợp lệ vì ≥ 6600 Ω. (E) Bước chân 2,54 mm khớp 100 mil, 2,0 mm không; pad và đường mạch qua DRC mini giả định (cờ 0); đường 0,25 mm chịu khoảng 0,88 A, dư rất nhiều cho tải ước chừng 30 mA. Lưu ý (C): tụ chống dội còn cần điện trở nối tiếp phía nút để hạn dòng xả — xem khung "Nếu… thì sao?" ở thử thách 3.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li>Sơ đồ và BOM có đủ giá trị dạng chữ; mỗi con số trong các tệp <code>docs/</code> truy được về một dòng output chương trình hoặc một mục datasheet có tên</li>
<li><code>test_lab4.c</code> ≥ 8 test xanh, và bạn đã thử làm một hàm trả 0 để chắc rằng test của bạn ĐỎ khi hàm sai</li>
<li>Bảng mức logic có cờ cho mọi cặp, mọi chiều; ít nhất một cặp có cờ khác 0 và có cách xử lý đã kiểm bằng hàm</li>
<li>Kế hoạch PCB kiểm đủ bước chân, dòng đường mạch và DRC mini; một con số đã đối chiếu giữa máy tính và mô phỏng, có ảnh chụp hoặc sketch trong repo</li>
</ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp kết quả (output kiểm thử hoặc ảnh mô phỏng)</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chương trình trên máy tính cho bạn con số; mô phỏng cho bạn <em>thấy</em> cùng con số trên mạch. Không cần phần cứng, không cần cài gì. Wokwi chạy dự án mới không cần đăng nhập (lưu và chia sẻ thì cần tài khoản); Falstad không cần tài khoản; Tinkercad cần tài khoản Autodesk miễn phí — bạn tự đăng ký nếu muốn dùng, bài này không hướng dẫn tạo tài khoản.</p>
<h4>A. Falstad — mạch RC của thử thách 3</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Dựng: nguồn điện áp 5 V, nối tiếp một điện trở 10 kΩ, rồi một tụ điện 100 nF xuống mass. Tên menu có thể khác tuỳ phiên bản. Chuột phải vào tụ, chọn xem đồ thị (scope) của điện áp tụ.</p>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output đã chạy): điện áp tụ tăng theo đường cong từ 0 V tiến sát 5 V; ở khoảng 0,92 ms nó đi qua 3 V — khớp dòng "100n" của bảng 2 ở thử thách 3. Tốc độ mô phỏng của Falstad có thể nhanh hoặc chậm hơn đồng hồ thật, nhưng hình dáng đường cong giữ nguyên. Thử đổi tụ thành 470 nF: thời gian qua 3 V dài ra khoảng 4,7 lần.</p>
<h4>B. Wokwi — nút, LED và hàm kiểm mức logic chạy trên UNO ảo</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm linh kiện bằng nút "+" (LED, điện trở, nút bấm), nối dây theo bảng, dán sketch vào tệp <code>sketch.ino</code>, bấm nút chạy.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối với</th></tr></thead><tbody>
<tr><td>Chân D13 của UNO</td><td>—</td><td>⇒ một đầu điện trở 330 Ω</td></tr>
<tr><td>Điện trở 330 Ω</td><td>đầu kia</td><td>⇒ anode (chân dài) của LED</td></tr>
<tr><td>LED</td><td>cathode (chân ngắn)</td><td>⇒ GND</td></tr>
<tr><td>Nút bấm</td><td>một chân</td><td>⇒ D2</td></tr>
<tr><td>Nút bấm</td><td>chân chéo góc với chân kia</td><td>⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// 08-wokwi-lab4.ino — Arduino UNO trên Wokwi: kiểm "nối thẳng được không" và thời gian RC, rồi nút D2 bật LED D13
// Cùng logic với thử thách 3 và 4 (chạy trên máy tính ở trên); ở đây chạy trên vi điều khiển ảo
#include &lt;math.h&gt;

const uint8_t PIN_LED = 13;   // LED + điện trở 330 ohm nối xuống GND
const uint8_t PIN_BTN = 2;    // nút bấm nối xuống GND, dùng kéo lên bên trong

struct Chip { float vcc, vil_max, vih_min, vol_max, voh_min, vin_abs_max; };

float nmh(const Chip &amp;tx, const Chip &amp;rx) { return tx.voh_min - rx.vih_min; }
float nml(const Chip &amp;tx, const Chip &amp;rx) { return rx.vil_max - tx.vol_max; }
int link_flags(const Chip &amp;tx, const Chip &amp;rx) {
  int f = 0;
  if (nmh(tx, rx) &lt; 0.0f) f |= 1;
  if (nml(tx, rx) &lt; 0.0f) f |= 2;
  if (tx.vcc &gt; rx.vin_abs_max) f |= 4;
  return f;
}
float t_cross(float vs, float vth, float r, float c) {
  if (vth &lt; 0.0f || vth &gt;= vs) return -1.0f;
  return -r * c * log(1.0f - vth / vs);
}

const Chip UNO = {5.0f, 1.5f, 3.0f, 0.8f, 4.1f, 5.5f};
const Chip ESP = {3.3f, 0.825f, 2.475f, 0.33f, 2.64f, 3.6f};

void report(const char *name, const Chip &amp;tx, const Chip &amp;rx) {
  Serial.print(name);
  Serial.print(F("  NMH="));
  Serial.print(nmh(tx, rx), 3);
  Serial.print(F("  NML="));
  Serial.print(nml(tx, rx), 3);
  Serial.print(F("  flags="));
  Serial.println(link_flags(tx, rx));
}

void setup() {
  pinMode(PIN_LED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println(F("== Logic levels =="));
  report("UNO -&gt; ESP32", UNO, ESP);
  report("ESP32 -&gt; UNO", ESP, UNO);
  Serial.println(F("== RC: 10k, 100n, 5 V -&gt; 3 V =="));
  Serial.print(F("t = "));
  Serial.print(t_cross(5.0f, 3.0f, 10000.0f, 100e-9f) * 1000.0f, 4);
  Serial.println(F(" ms"));
}

void loop() {
  bool pressed = (digitalRead(PIN_BTN) == LOW);   // nhấn = LOW vì dùng kéo lên
  digitalWrite(PIN_LED, pressed ? HIGH : LOW);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống thử thách 3 và 4 ở trên, viết lại bằng <code>float</code> cho vi điều khiển.) <strong>Bạn sẽ thấy</strong> (mong đợi): Serial Monitor in vài dòng khi khởi động: <code>UNO -&gt; ESP32</code> với <code>NMH=1.625</code>, <code>NML=0.025</code>, <code>flags=4</code>; <code>ESP32 -&gt; UNO</code> với <code>NMH=-0.360</code>, <code>NML=1.170</code>, <code>flags=1</code>; và <code>t = 0.9163 ms</code> cho RC 10k, 100n từ 5 V tới 3 V — cùng các con số chương trình trên máy đã cho (có thể lệch ở chữ số cuối vì UNO tính bằng số thực 32 bit). Nhấn giữ nút thì LED sáng, nhả thì tắt, vì <code>INPUT_PULLUP</code> bật điện trở kéo lên trong chip nên nhấn = LOW.</p>
<h4>C. Tinkercad — bám lab IOT102</h4>
<p>Trên Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>), dựng cùng mạch nút + LED như bảng ở mục B với board UNO của lab, dán cùng sketch. Đối chiếu với kết quả Wokwi; ghi lại điểm khác (nếu có) vào README như một "kết quả mô phỏng".</p>
<div class="callout danger"><p><strong>An toàn khi chuyển sang phần cứng thật.</strong> Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn; nhà thông minh chỉ mô phỏng hoặc dùng module relay cách ly. Pin LiPo không cắm ngược, không đoản mạch. Không nối thẳng động cơ, relay hay dải LED lớn vào chân vi điều khiển: luôn qua BJT/MOSFET/mạch lái. Linh kiện nhạy tĩnh điện: chạm vật kim loại nối đất trước khi cầm. Khi hàn: mỏ hàn rất nóng, hàn ở nơi thoáng và không để mỏ gần dây điện.</p></div>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi và Falstad không tính nhiễu thật, độ nảy thật của nút, điện dung dây, dung sai linh kiện hay nhiệt. Mọi con số thời gian nảy trong lab này là GIẢ ĐỊNH; con số thật chỉ có khi đo trên nút của bạn.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Quy trình dưới đây là mô tả chung, thường gặp ở các nhóm làm phần cứng và firmware; mỗi công ty có tên gọi và thủ tục riêng.</p>
<ul>
<li><strong>Review sơ đồ như review mã.</strong> Người khác (không phải tác giả) đọc sơ đồ theo danh sách kiểm: nguồn và mass có đủ không, từng chân có đúng datasheet không, mức logic từng cặp, điện trở kéo, tụ bypass. Lỗi phát hiện ở bước này gần như không tốn tiền; phát hiện sau khi làm mạch thì tốn tiền và thời gian.</li>
<li><strong>ERC và DRC là điều kiện cần, chưa đủ.</strong> Công cụ chạy tự động trước mỗi lần review; người ta không chấp nhận mạch còn lỗi mà chưa có lời giải thích. Nhưng ERC/DRC xanh chưa chứng minh mạch làm đúng việc.</li>
<li><strong>Rà BOM và footprint với linh kiện thật.</strong> Đối chiếu mã linh kiện, bước chân, chiều chân với datasheet; nhiều nhóm in bản vẽ 1:1 ra giấy và đặt linh kiện lên trước khi đặt mạch.</li>
<li><strong>Bring-up (bật mạch lần đầu) từng bước.</strong> Đo nguồn khi chưa gắn chip, rồi gắn từng khối; bài 4.5 đã nói vì sao.</li>
<li><strong>Chân lúc khởi động.</strong> Người review rà mọi lưới nối vào chân strapping của ESP32 (GPIO0, 2, 5, 12, 15 trên chip đời đầu): không được giữ chúng sai mức lúc reset; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> liệt kê các chân này.</li>
<li><strong>Kiểm thử bằng mã.</strong> Hàm tính (chia áp, RC, giới hạn dòng) viết thành hàm thuần có test chạy trên máy trước khi nạp xuống chip — chính cách bạn vừa làm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mô phỏng chạy rồi nên khỏi đo".</strong> Mô phỏng quên nhiễu, dội nút, điện cảm dây, dung sai. Ở công ty, mô phỏng giúp bạn loại bỏ lỗi logic sớm, nhưng sản phẩm chỉ được coi là đúng khi có phép đo trên mạch thật.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"ERC và DRC đều xanh mà mạch không chạy. Bạn kiểm gì?"</strong> Máy chỉ kiểm quy tắc chung, không biết ý định của bạn. Tôi kiểm lại netlist so với ý định (chân đúng lưới chưa, nhãn lưới có gõ sai không), đối chiếu footprint với datasheet và linh kiện thật, đo nguồn và mass bằng đồng hồ, rồi bật mạch từng khối.</li>
<li><strong>"ESP32 3,3 V đọc ngõ ra 5 V của một module thế nào?"</strong> Không nối thẳng: mức cao 5 V vượt điện áp vào tối đa của chân ESP32. Với tín hiệu một chiều và không quá nhanh, dùng cầu chia áp và kiểm cả hai điểm biên (nguồn thấp nhất và cao nhất) so với VIH min và giới hạn vào; với tín hiệu hai chiều hoặc nhanh, dùng chip hoặc module dịch mức.</li>
<li><strong>"Vì sao mô phỏng chạy đúng mà mạch thật sai?"</strong> Mô phỏng không có nhiễu thật, nảy của công tắc, dung sai linh kiện, điện cảm và điện dung của dây, nội trở nguồn, nhiệt. Mô phỏng loại bỏ lỗi logic; phép đo mới xác nhận hành vi thật.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li><strong>Bài tiếp theo trong khoá:</strong> thanh ghi và cờ bit (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a>): kiểu cờ <code>f |= 4</code> bạn dùng ở thử thách 4 chính là cách chip ghi trạng thái.</li>
<li><strong>Điện trở kéo cho bus I2C:</strong> bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2</a> dùng đúng cặp <code>pullup_rmin</code>/<code>pullup_rmax</code> của thử thách 4.</li>
<li><strong>Nhìn tín hiệu thật:</strong> bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a> dạy đo thời gian nảy mà lab này mới giả định.</li>
<li><strong>Chân ESP32 và khởi động:</strong> bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1</a> giải thích chân strapping — nửa còn lại của câu "nối được chân này không" sau mức logic của thử thách 4.</li>
<li><strong>Debug có phương pháp:</strong> <a href="/courses/debug-co-phuong-phap">khoá gỡ lỗi có phương pháp</a> — cách thu hẹp lỗi "mạch không chạy" từng khối.</li>
<li><strong>Kiến trúc máy tính:</strong> <a href="/courses/computer-organization-and-architecture">CEA201</a> — nền cho cổng logic và nhị phân dùng ở các bài sau.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>09-rc-bang.c</code> (cần <code>lab4.h</code>) và đọc bảng 2. Sửa trong mã điện trở từ <code>1e4</code> thành <code>4.7e3</code> (4,7 kΩ), biên dịch lại và chạy lại.</li>
<li>Nhìn bảng mới và trả lời: với R = 4,7 kΩ, có tụ nào trong bảng lọc được 5 ms không? Giải thích bằng công thức <code>t ≈ 0,916 · R · C</code> (cho ngưỡng 0,6 · Vcc).</li>
<li>Mở <code>06-mau-moc.c</code>, thêm một dây lỗi <code>join(p, G19, G18);</code> ngay sau vòng <code>for</code> nối dây ở mục B (<code>G18</code> là GPIO18, <code>G19</code> là GPIO19 trong <code>enum</code> của mã). Dự đoán trước: số lưới còn mấy, và dòng "GPIO18 thông GPIO19?" in gì. Chạy và đối chiếu.</li>
<li>Đổi dòng khai báo chip <code>mod</code> trong mục D thành <code>Chip mod = esp;</code> (module giả định chạy 3,3 V như ESP32) và dự đoán cờ <code>link_flags</code> trước khi chạy.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn viết ra được kết luận cho bước 2 (có hay không và vì sao), và ở bước 3–4 dự đoán của bạn khớp output của chương trình, hoặc bạn giải thích được vì sao lệch.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Net (lưới nối)</span><span class="v">Tập hợp các chân nối với nhau bằng dây; mọi chân trong lưới có cùng điện áp.</span></div>
  <div class="kv"><span class="k">Union-find (gộp–tìm)</span><span class="v">Cách ghi "ai cùng nhóm với ai" bằng mảng cha–con để hỏi thông mạch nhanh.</span></div>
  <div class="kv"><span class="k">Noise margin (lề nhiễu)</span><span class="v">Độ dư giữa mức chip nói bảo đảm và mức chip nghe đòi hỏi.</span></div>
  <div class="kv"><span class="k">Voltage divider (cầu chia áp)</span><span class="v">Hai điện trở nối tiếp cho điện áp giữa bằng nguồn nhân R2/(R1+R2).</span></div>
  <div class="kv"><span class="k">Pull-up resistor (điện trở kéo lên)</span><span class="v">Điện trở nối từ chân tới nguồn để chân có mức HIGH khi không ai kéo xuống.</span></div>
  <div class="kv"><span class="k">Euler method (phương pháp Euler)</span><span class="v">Mô phỏng bằng các bước thời gian nhỏ; bước to thì sai nhiều.</span></div>
  <div class="kv"><span class="k">ERC / DRC (kiểm quy tắc điện / thiết kế)</span><span class="v">ERC kiểm sơ đồ; DRC kiểm hình học PCB. Cả hai chỉ kiểm quy tắc, không kiểm ý định.</span></div>
  <div class="kv"><span class="k">Annular ring (vòng đồng)</span><span class="v">Phần đồng bao quanh lỗ khoan của pad; quá mỏng thì dễ đứt khi khoan.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chữ trên sơ đồ như "4k7" là số thật: chữ giữa vừa nhân vừa thay dấu phẩy, và máy đổi được ra số để tính.</li>
<li>Thông mạch là bài toán union-find; breadboard chia mỗi cột thành hai nút, và lỗi nặng nhất thường là hai thứ KHÔNG được nối mà lại nối.</li>
<li>Mô phỏng từng bước (Euler) đúng dần khi bước nhỏ dần; chữ số thập phân không bằng độ đúng.</li>
<li>Hai chip nối thẳng được khi lề nhiễu không âm và mức cao không vượt điện áp vào tối đa; mọi kiểm tra phải ở cả hai điểm biên của nguồn.</li>
<li>Điện trở kéo có một dải hợp lệ giữa dòng và tốc độ, và có thể không có đáp án nếu hai yêu cầu mâu thuẫn.</li>
<li>ERC/DRC xanh chưa phải mạch đúng: kiểm đơn vị, footprint và ý định bằng phép kiểm riêng, rồi đo trên mạch thật.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch trên trình duyệt, không cần tài khoản: dựng mạch RC của thử thách 3 và xem điện áp tụ đi qua 3 V.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch 08-wokwi-lab4.ino và xem Serial Monitor; chạy dự án mới không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/logic-levels" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Logic Levels</span><span class="lc-sub">Giải thích mức logic, 5 V và 3,3 V, và cách nối chúng: ôn thử thách 4.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/pull-up-resistors" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Pull-up Resistors</span><span class="lc-sub">Vì sao cần điện trở kéo và chọn giá trị thế nào: nền cho phần pullup_rmin/pullup_rmax.</span></span>
</a>
<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KiCad</span><span class="lc-sub">Tài liệu chính thức: vẽ sơ đồ, ERC, gán footprint, DRC và xuất Gerber — nền cho Mốc dự án 4.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter</span><span class="lc-sub">Trang chính thức về sứ mệnh bị mất vì lẫn hệ đơn vị: vì sao phải kiểm đơn vị ở ranh giới.</span></span>
</a>

</div>
`,
    },
    {
      title: "4.7 — Chapter 4 quiz|||4.7 — Kiểm tra Chương 4",
      slug: "emb-4-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 4: giá trị đọc nhầm trên sơ đồ, breadboard, bước mô phỏng RC, nút dội, mức logic 5 V/3,3 V, cầu chia áp, tụ bypass và footprint PCB.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.7 · Quiz</span>
<h2>Check what stuck: from a "4k7" value on a schematic to a Gerber file, in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 4 (they sample the chapter, they do not cover all of it; see the box under the checklist): a resistor misread on a schematic, an LED plugged into one breadboard column, the time step of an RC simulator, a bouncing button, a 5 V UART wired to an ESP32, a divider that fails at the lowest level, a bypass capacitor placed too far, and a footprint with the wrong pin pitch. Answer from memory first, then read EVERY explanation, including those of the answers you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read values like <code>4k7</code>, <code>100n</code>, <code>2R2</code> and I know a misreading can change an LED current ten times (lesson 4.1).</li>
<li>I know the five holes of one breadboard column (a–e or f–j) are joined inside, so two legs of one part in the same column are shorted (lesson 4.2).</li>
<li>I understand a simulator cuts time into small steps, that a step too large gives a wrong result, and that it forgets real things such as button bounce (lesson 4.3).</li>
<li>I can compare the four numbers VIL, VIH, VOL, VOH of two chips to tell whether a direct wire is guaranteed, and I check a divider at both the lowest and the highest input (lesson 4.4).</li>
<li>I know a bypass capacitor must sit right at the supply pin because wire has inductance (lesson 4.5).</li>
<li>I know DRC (Design Rule Check) only looks at geometry and cannot tell whether a real part fits its footprint (lesson 4.5).</li>
</ul>
<div class="callout warn"><strong>Not tested here.</strong> These eight questions do not ask about pull-up/pull-down resistors and floating pins (lesson 4.4), good versus bad solder joints (lesson 4.2), or reading the schematic of a real Arduino board (lessons 4.1–4.2). Re-read those lessons separately: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">4.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1</a>. A good score here does not prove you know them.</div>
<div class="callout ok"><strong>Quick review — four formulas.</strong> LED current: I = (VCC − Vf) ÷ R. Capacitor charging through a resistor: V(t) = Vs × (1 − e^(−t ÷ RC)); after one time constant τ = R × C it reaches about 63 %, not full. Divider: Vout = Vin × R2 ÷ (R1 + R2). High noise margin: NMH = VOH(min of the sender) − VIH(min of the receiver), positive means guaranteed. All of them ran for real in lessons 4.1–4.5 and lab 4.6.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the simulation works, so the real circuit works".</strong> Question 4 aims at exactly this trap. A simulator gives an ideal button, an ideal supply and wires without inductance. A real circuit has contact bounce, a supply that sags under load, and wires with inductance. Simulation helps you catch logic and wiring mistakes before you build; it does not replace a test on the real circuit or a datasheet check. How to avoid it: every time a simulation passes, ask "what did this simulation forget?".</p></div>
<div class="callout danger">Safety: this chapter touches two things that can hurt. A soldering iron is hot, around three hundred degrees Celsius or more: keep it on its stand, solder in a ventilated place, never touch the tip. Mains electricity (220 V) is not a practice target: do not touch it without a qualified person next to you (use an isolated relay module, or only simulate). The questions here only use 5 V and 3.3 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Schematics</span><span class="lz-d">Symbols, nets, labels, values 4k7/100n/2R2.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Breadboard and soldering</span><span class="lz-d">Five-hole columns, wiring mistakes, good and bad joints.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Simulation</span><span class="lz-d">Falstad, Tinkercad, Wokwi and what they forget.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Logic levels</span><span class="lz-d">Thresholds, floating pins, pull resistors, level shifting.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">PCB with KiCad</span><span class="lz-d">Footprints, routing, ground plane, DRC, Gerber.</span></div>
<div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Lab</span><span class="lz-d">Five challenges and project milestone 4.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 5 — leaving home</span><span class="lz-v">PCB, DRC, Gerber (4.5)</span></div>
<div class="lz-layer"><span class="lz-k">Level 4 — two chips talk</span><span class="lz-v">logic levels, pull resistors (4.4)</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 — try first</span><span class="lz-v">simulation and its limits (4.3)</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 — build for real</span><span class="lz-v">breadboard, solder joints (4.2)</span></div>
<div class="lz-layer"><span class="lz-k">Level 1 — the drawing</span><span class="lz-v">schematic (4.1)</span></div>
</div>
<h3>🔌 Try it in a simulator</h3>
<p>Try question 4 right in the browser. No sign-in is needed: Wokwi runs a new project straight away (<code>https://wokwi.com/projects/new/arduino-uno</code>); Falstad (<code>https://www.falstad.com/circuit/</code>) runs in the browser.</p>
<table><thead><tr><th>Part</th><th>Pin ⇒ pin</th></tr></thead><tbody>
<tr><td>Pushbutton</td><td>one leg ⇒ Arduino pin 2</td></tr>
<tr><td>Pushbutton</td><td>opposite leg ⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp"><span class="tok-comment">// count presses: raw count and a 20 ms debounced count</span>
const int pinButton = 2;           <span class="tok-comment">// button between pin 2 and GND</span>
int prev = HIGH;                   <span class="tok-comment">// previous level; released = HIGH (internal pull-up)</span>
unsigned long lastTime = 0;
int rawCount = 0, cleanCount = 0;

void setup() {
  Serial.begin(9600);
  pinMode(pinButton, INPUT_PULLUP);
}

void loop() {
  int now = digitalRead(pinButton);
  if (prev == HIGH &amp;&amp; now == LOW) {     <span class="tok-comment">// a falling edge just happened</span>
    rawCount++;
    if (millis() - lastTime &gt;= 20) {      <span class="tok-comment">// accept only if 20 ms or more since the last accepted one</span>
      cleanCount++;
      lastTime = millis();
    }
    Serial.print("raw=");   Serial.print(rawCount);
    Serial.print(" clean="); Serial.println(cleanCount);
  }
  prev = now;
}</code></pre>
<p>(This part runs on Wokwi or a real board; the debounce logic is the same as the counting in the <code>01-dap-an</code> demo of this lesson.)</p>
<p><strong>You will see (Wokwi):</strong> press the button ten times, slowly (about one press per second), and you will usually see <code>raw</code> and <code>clean</code> equal, both 10, because the virtual button does not bounce by default. That is the point of question 4: the simulator does not show the fault a real button causes. If your numbers differ (for example a press made twice by hand, or a bounce option switched on in the part), the gap between <code>raw</code> and <code>clean</code> is exactly what the debounce removes. This text was not run in a browser by the author, so trust your own screen over this sentence.</p>
<p><strong>You will see (Falstad):</strong> build the RC charge circuit step by step. (1) Draw → Inputs and Sources → DC Voltage Source (or Voltage Source, 2-terminal), then right-click → Edit and set 5 V. (2) Add a Switch (menu Draw → Inputs and Sources, or Passive Components in some versions), then a resistor and a capacitor in series: source → switch → resistor → capacitor → back to the source's other terminal and a ground symbol. Right-click each part → Edit to set R = 10 kΩ and C = 100 µF. (3) Right-click the capacitor → View in Scope (or Scope Voltage) so you get a graph. (4) Lower the Simulation Speed slider (right-hand panel) so one second of circuit time takes a few seconds on screen, then click the switch to close it. Instead of watching a clock, read the voltage on the scope or by hovering over the capacitor: after one time constant τ = R × C = 1 s the curve should be near 3.16 V (63 % of 5 V), and near 5 V only after about five τ. Menu names differ between Falstad versions.</p>
<h3>🏭 At the company</h3>
<p>Before a board is sent to be made, a hardware team usually runs a checklist: ERC (Electrical Rules Check), a second person re-reads the schematic (design review), the footprint is compared with the mechanical drawing in the datasheet, DRC runs, and only then the Gerber files are exported. After the board arrives, bring-up (running a new board for the first time) goes step by step: measure the supply before plugging in the chip. The lesson of the chapter: each check catches a different kind of mistake, and no check replaces another.</p>
<h3>🎤 The interviewer will ask</h3>
<ul>
<li><strong>Why does a button work in simulation but count wrongly on a real circuit?</strong> A mechanical contact bounces for a few milliseconds, so one press makes several edges; the simulator uses an ideal button. Fix it with software debounce (ignore new edges for a short time, for example 20 ms) or with an RC filter.</li>
<li><strong>How do you connect a 3.3 V ESP32 to a 5 V module correctly?</strong> Check the four numbers VOH, VIH, VIL, VOL and the input maximum; for 5 V → 3.3 V use a divider checked at both ends of the range <em>including resistor tolerance</em> (1 % parts, ratio centred in the allowed window), or better a level shifter chip; for 3.3 V → 5 V check the high noise margin. For fast UART a divider's edges get slow because of the input capacitance, so a bidirectional level-shifter module or chip is the practical choice; ESP32 TX straight into UNO RX is common but only after you check the datasheet (the high margin is −0.36 V here, so it is not guaranteed).</li>
<li><strong>Does a clean DRC mean the board is right?</strong> No. DRC only checks geometry against the rules you typed; a footprint with the wrong pin pitch is still a valid shape. Compare with the datasheet and print it at 1:1.</li>
</ul>
<p>📌 Read more before chapter 5:</p>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/logic-levels" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Logic Levels</span><span class="lc-sub">5 V and 3.3 V logic, thresholds and level shifting; review questions 5 and 6.</span></span>
</a>
<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">KiCad — official documentation</span><span class="lc-sub">Guides for schematics, footprints, DRC and Gerber export; review questions 7 and 8.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 4.6 — Chapter 4 lab</span><span class="lc-sub">Redo the five challenges with real C code if you missed a question.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.7 · Kiểm tra</span>
<h2>Kiểm tra điều đọng lại: từ giá trị "4k7" trên sơ đồ tới tệp Gerber, trong tám câu</h2>
<p class="lead">Tám câu tình huống đi theo thứ tự chương 4 (chỉ lấy mẫu, không phủ hết chương; xem hộp dưới danh sách tự kiểm): điện trở đọc nhầm trên sơ đồ, LED cắm cùng cột breadboard, bước thời gian của bộ mô phỏng RC, nút nhấn dội, UART 5 V nối ESP32, cầu chia áp sai ở mức thấp nhất, tụ bypass đặt xa và footprint lệch bước chân. Trả lời bằng trí nhớ trước, rồi đọc MỌI lời giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được giá trị kiểu <code>4k7</code>, <code>100n</code>, <code>2R2</code> và biết đọc nhầm chúng làm dòng LED đổi gấp mười lần (bài 4.1).</li>
<li>Tôi biết năm lỗ cùng một cột (a–e hoặc f–j) trên breadboard được nối sẵn với nhau, và hai chân một linh kiện cắm cùng cột thì bị chập (bài 4.2).</li>
<li>Tôi hiểu bộ mô phỏng (simulator) chia thời gian thành các bước nhỏ, bước quá lớn cho kết quả lệch, và nó quên nhiều thứ thật như nút dội (bài 4.3).</li>
<li>Tôi so được bốn con số VIL, VIH, VOL, VOH của hai chip để biết nối thẳng có được bảo đảm không, và kiểm cầu chia áp ở cả mức vào thấp nhất lẫn cao nhất (bài 4.4).</li>
<li>Tôi biết tụ bypass phải đặt sát chân nguồn vì dây có điện cảm (bài 4.5).</li>
<li>Tôi biết DRC (Design Rule Check, kiểm quy tắc thiết kế) chỉ soi hình học, không biết linh kiện thật có vừa footprint không (bài 4.5).</li>
</ul>
<div class="callout warn"><strong>Chưa kiểm ở đây.</strong> Tám câu này không hỏi về điện trở kéo lên/kéo xuống và chân thả nổi (bài 4.4), mối hàn tốt/xấu (bài 4.2), hay cách đọc sơ đồ của một board Arduino thật (bài 4.1–4.2). Hãy ôn riêng các bài đó: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-2-breadboard-han">4.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">4.1</a>. Điểm cao ở đây chưa chứng tỏ bạn nắm các phần ấy.</div>
<div class="callout ok"><strong>Ôn nhanh — bốn công thức của chương.</strong> Dòng LED: I = (VCC − Vf) ÷ R. Tụ nạp qua điện trở: V(t) = Vs × (1 − e^(−t ÷ RC)), sau một hằng số thời gian τ = R × C thì được khoảng 63 % chứ chưa đầy. Chia áp: Vout = Vin × R2 ÷ (R1 + R2). Lề nhiễu mức cao: NMH = VOH(min của bên phát) − VIH(min của bên nhận), phải dương mới được bảo đảm. Tất cả đã chạy thật trong bài 4.1–4.5 và lab 4.6.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mô phỏng chạy đúng nghĩa là mạch thật chạy đúng".</strong> Câu 4 nhắm vào đúng bẫy này. Bộ mô phỏng cho nút lý tưởng, nguồn lý tưởng, dây không có điện cảm. Mạch thật có tiếp điểm dội, nguồn tụt khi tải nặng, dây có điện cảm. Mô phỏng giúp bạn bắt lỗi logic và lỗi nối dây trước khi lắp; nó không thay được bài kiểm trên mạch thật hay bài soát datasheet. Cách tránh: mỗi khi mô phỏng "đạt", hỏi thêm "mô phỏng này đã quên điều gì?".</p></div>
<div class="callout danger">An toàn: chương này nhắc hai thứ dễ gây thương tích. Mỏ hàn nóng khoảng ba trăm độ C trở lên, luôn đặt trên giá, hàn nơi thoáng và không chạm đầu mỏ; điện lưới 220 V không phải đề tài thực hành, không tự đụng khi chưa có người có chuyên môn bên cạnh (chỉ dùng module relay cách ly, hoặc chỉ mô phỏng). Câu hỏi trong bài chỉ dùng 5 V và 3,3 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Sơ đồ nguyên lý</span><span class="lz-d">Ký hiệu, lưới, nhãn, giá trị 4k7/100n/2R2.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Breadboard và hàn</span><span class="lz-d">Cột năm lỗ, lỗi cắm, mối hàn tốt/xấu.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Mô phỏng</span><span class="lz-d">Falstad, Tinkercad, Wokwi và những gì chúng quên.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Mức logic</span><span class="lz-d">Ngưỡng, chân thả nổi, điện trở kéo, chuyển mức.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">PCB với KiCad</span><span class="lz-d">Footprint, đi dây, mặt phẳng mass, DRC, Gerber.</span></div>
<div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Lab</span><span class="lz-d">Năm thử thách và mốc dự án 4.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 5 — ra khỏi nhà</span><span class="lz-v">PCB, DRC, Gerber (4.5)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 — hai chip nói chuyện</span><span class="lz-v">mức logic, điện trở kéo (4.4)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — thử trước</span><span class="lz-v">mô phỏng và giới hạn của nó (4.3)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — lắp thật</span><span class="lz-v">breadboard, mối hàn (4.2)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 — bản vẽ</span><span class="lz-v">sơ đồ nguyên lý (4.1)</span></div>
</div>
<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Làm thử câu 4 ngay trong trình duyệt. Không cần đăng nhập: Wokwi chạy dự án mới liền (<code>https://wokwi.com/projects/new/arduino-uno</code>); Falstad (<code>https://www.falstad.com/circuit/</code>) chạy ngay trong trình duyệt.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân ⇒ chân</th></tr></thead><tbody>
<tr><td>Nút nhấn (pushbutton)</td><td>một chân ⇒ Arduino chân 2</td></tr>
<tr><td>Nút nhấn</td><td>chân đối diện ⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp"><span class="tok-comment">// đếm nhấn nút: đếm thô và đếm có chống dội 20 ms</span>
const int pinButton = 2;           <span class="tok-comment">// nút nối chân 2 và GND</span>
int prev = HIGH;                   <span class="tok-comment">// mức trước đó; thả nút = HIGH (kéo lên trong chip)</span>
unsigned long lastTime = 0;
int rawCount = 0, cleanCount = 0;

void setup() {
  Serial.begin(9600);
  pinMode(pinButton, INPUT_PULLUP);
}

void loop() {
  int now = digitalRead(pinButton);
  if (prev == HIGH &amp;&amp; now == LOW) {     <span class="tok-comment">// vừa có một cạnh xuống</span>
    rawCount++;
    if (millis() - lastTime &gt;= 20) {      <span class="tok-comment">// chỉ nhận nếu cách lần nhận trước ≥ 20 ms</span>
      cleanCount++;
      lastTime = millis();
    }
    Serial.print("raw=");   Serial.print(rawCount);
    Serial.print(" clean="); Serial.println(cleanCount);
  }
  prev = now;
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật; logic chống dội giống phép đếm trong demo <code>01-dap-an</code> của bài này.)</p>
<p><strong>Bạn sẽ thấy (Wokwi):</strong> nhấn nút mười lần, nhấn chậm (khoảng một lần mỗi giây), thường sẽ thấy <code>raw</code> và <code>clean</code> bằng nhau, cùng 10, vì nút ảo mặc định không dội. Đó chính là ý của câu 4: mô phỏng không cho bạn thấy lỗi mà nút thật sẽ gây ra. Nếu số của bạn khác (ví dụ tay nhấn đôi một lần, hoặc linh kiện có bật tuỳ chọn dội), thì phần chênh giữa <code>raw</code> và <code>clean</code> chính là cái mà chống dội loại bỏ. Người soạn chưa chạy đoạn này trên trình duyệt, nên hãy tin màn hình của bạn hơn câu này.</p>
<p><strong>Bạn sẽ thấy (Falstad):</strong> dựng mạch nạp RC từng bước. (1) Draw → Inputs and Sources → DC Voltage Source (hoặc Voltage Source, 2-terminal), rồi bấm chuột phải → Edit đặt 5 V. (2) Thêm một công tắc Switch (menu Draw → Inputs and Sources, hoặc Passive Components ở một số phiên bản), rồi một điện trở và một tụ mắc nối tiếp: nguồn → công tắc → điện trở → tụ → về cực còn lại của nguồn và một ký hiệu đất (ground). Chuột phải từng linh kiện → Edit đặt R = 10 kΩ, C = 100 µF. (3) Chuột phải vào tụ → View in Scope (hoặc Scope Voltage) để có đồ thị. (4) Hạ thanh Simulation Speed (bảng bên phải) để một giây của mạch kéo dài vài giây trên màn hình, rồi bấm công tắc cho đóng. Thay vì nhìn đồng hồ, hãy đọc điện áp trên đồ thị scope hoặc rê chuột lên tụ: sau một hằng số thời gian τ = R × C = 1 s đường cong phải gần 3,16 V (63 % của 5 V), và chỉ gần 5 V sau khoảng năm τ. Tên menu khác nhau giữa các phiên bản Falstad.</p>
<h3>🏭 Ở công ty làm thế nào</h3>
<p>Trước khi gửi board đi làm, nhóm phần cứng thường chạy qua một danh sách soát: kiểm sơ đồ bằng ERC (Electrical Rules Check, kiểm quy tắc điện), một người khác đọc lại sơ đồ (design review), so footprint với bản vẽ cơ khí trong datasheet, chạy DRC, rồi mới xuất Gerber. Sau khi nhận board, bring-up (đưa board mới lên chạy lần đầu) làm từng bước: đo nguồn trước khi cắm chip. Bài học của chương: mỗi tầng kiểm bắt một loại lỗi khác nhau, không tầng nào thay được tầng khác.</p>
<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Vì sao nút chạy trên mô phỏng mà trên mạch thật đếm sai?</strong> Tiếp điểm cơ khí dội vài mili giây nên một lần nhấn sinh nhiều cạnh; mô phỏng dùng nút lý tưởng. Sửa bằng chống dội phần mềm (bỏ qua cạnh mới trong khoảng ngắn, ví dụ 20 ms) hoặc bằng RC.</li>
<li><strong>Nối ESP32 3,3 V với module 5 V thế nào cho đúng?</strong> Kiểm bốn con số VOH, VIH, VIL, VOL và mức vào tối đa; chiều 5 V → 3,3 V dùng chia áp tính ở cả hai đầu dải <em>và cả dung sai điện trở</em> (điện trở 1 %, tỉ lệ nằm giữa cửa sổ cho phép), hoặc tốt hơn là chip chuyển mức; chiều 3,3 V → 5 V kiểm lề nhiễu mức cao. Với UART tốc độ cao, cầu chia áp làm cạnh bị chậm vì điện dung ngõ vào, nên thực tế dùng module/chip chuyển mức hai chiều; nối ESP32 TX thẳng sang UNO RX là việc nhiều người làm nhưng chỉ sau khi kiểm datasheet (ở đây lề mức cao là −0,36 V nên không được bảo đảm).</li>
<li><strong>DRC sạch có nghĩa board đúng không?</strong> Không. DRC chỉ kiểm hình học theo quy tắc nhập vào; footprint sai bước chân vẫn là hình hợp lệ. Cần đối chiếu datasheet và in thử 1:1.</li>
</ul>
<p>📌 Đọc thêm trước khi sang chương 5:</p>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/logic-levels" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Logic Levels</span><span class="lc-sub">Mức logic 5 V và 3,3 V, ngưỡng và chuyển mức; ôn câu 5 và 6.</span></span>
</a>
<a class="link-card" href="https://docs.kicad.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">KiCad — tài liệu chính thức</span><span class="lc-sub">Hướng dẫn vẽ sơ đồ, footprint, DRC và xuất Gerber; ôn câu 7 và 8.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 4.6 — Lab chương 4</span><span class="lc-sub">Làm lại năm thử thách bằng mã C chạy thật nếu có câu sai.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Lesson 4.1. You read a schematic where R1 sits between pin D13 and an LED to GND. The BOM says R1 = 220, but the technician solders a 22 Ω part. Assume VCC = 5.0 V and an LED forward voltage of 2.0 V. What happens?|||Bài 4.1. Bạn đọc sơ đồ có R1 nằm giữa chân D13 và một LED xuống GND. BOM ghi R1 = 220 nhưng người lắp hàn nhầm điện trở 22 Ω. Giả định VCC = 5,0 V, điện áp thuận LED 2,0 V. Chuyện gì xảy ra?",
            "options": [
              "The current is about 13.6 mA, the same as before, because the LED fixes the current|||Dòng khoảng 13,6 mA, như cũ, vì LED tự quyết định dòng",
              "The current falls to about 1.4 mA and the LED is dim|||Dòng giảm còn khoảng 1,4 mA và LED sáng mờ",
              "The current rises ten times to about 136 mA, about 3.4 times the 40 mA pin limit|||Dòng tăng gấp mười lên khoảng 136 mA, gấp khoảng 3,4 lần giới hạn 40 mA của chân",
              "The current is about 136 mA but the pin limits it by itself, so nothing is at risk|||Dòng khoảng 136 mA nhưng chân tự giới hạn nên không có rủi ro"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 4.1). I = (5.0 − 2.0) ÷ R: 13.64 mA with 220 Ω, 136.36 mA with 22 Ω, ten times more, and 3.4 times the 40 mA absolute maximum of an ATmega328P pin (run 01-dap-an, Q1). This is a simple model (real pin voltage sags a little under load), but the current stays far above the limit. D is the tempting wrong answer: the datasheet gives a maximum rating, it does not promise a built-in limiter. B is the opposite misreading, 2200 Ω (\"2k2\"), not 22 Ω.|||VI: C đúng (bài 4.1). I = (5,0 − 2,0) ÷ R: 13,64 mA với 220 Ω, 136,36 mA với 22 Ω, gấp mười, và gấp 3,4 lần mức tối đa tuyệt đối 40 mA của một chân ATmega328P (chạy 01-dap-an, Q1). Đây là mô hình đơn giản (điện áp chân thật sẽ tụt nhẹ khi tải nặng) nhưng dòng vẫn vượt xa giới hạn. D hấp dẫn nhất nhưng SAI: datasheet chỉ cho mức tối đa, không hứa chân có mạch tự giới hạn dòng. B là kiểu đọc nhầm ngược lại, thành 2200 Ω (\"2k2\"), không phải 22 Ω."
          },
          {
            "question": "Lesson 4.2. On a breadboard, D13 goes to column 3, R1 runs from column 3 to column 8, and the LED is plugged with one leg in d8 and the other in e8. Column 12 is wired to GND. The code sets D13 HIGH. What do you see?|||Bài 4.2. Trên breadboard, D13 cắm vào cột 3, R1 nối từ cột 3 sang cột 8, còn LED cắm một chân ở d8 và chân kia ở e8. Cột 12 nối GND. Mã đặt D13 lên HIGH. Bạn thấy gì?",
            "options": [
              "The LED stays off and almost no current flows: both LED legs share column 8, which has no path to GND|||LED không sáng và gần như không có dòng: hai chân LED cùng cột 8, mà cột 8 không có đường về GND",
              "The LED glows normally, because the five holes of a column are only a mechanical support|||LED sáng bình thường, vì năm lỗ của một cột chỉ là chỗ đỡ cơ khí",
              "The LED is shorted, so D13 is shorted to GND and the chip is damaged|||LED bị chập nên D13 bị nối tắt xuống GND và chip hỏng",
              "The LED glows dimly, because the current splits between the two legs|||LED sáng mờ, vì dòng chia đôi giữa hai chân"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 4.2). The five holes a-e of one column are joined inside, so d8 and e8 are the same net: the LED is shorted by itself, but net 8 only meets R1 and the LED, and nothing there reaches GND, so no loop exists and I = 0 (run 01-dap-an, Q2). The tempting answer C confuses \"LED bypassed\" with \"pin bypassed to GND\": the short is across the LED, not from D13 to GND. B ignores the internal strips; D invents a current split.|||VI: A đúng (bài 4.2). Năm lỗ a–e của một cột được nối với nhau bên trong, nên d8 và e8 là cùng một lưới: LED tự bị chập, nhưng lưới 8 chỉ gặp R1 và LED, không có gì dẫn tới GND, nên không có vòng kín và I = 0 (chạy 01-dap-an, Q2). Phương án C hấp dẫn nhất nhưng SAI: nhầm \"LED bị chập\" với \"chân bị nối tắt xuống GND\"; chỗ chập nằm ngang hai chân LED, không phải từ D13 xuống GND. B quên các dải nối bên trong; D bịa ra chuyện chia dòng."
          },
          {
            "question": "Lesson 4.3. In a simulator you model an RC charge (R = 10 kΩ, C = 100 µF, source 5 V, τ = 1 s) and choose a time step of 1 s. The result after one τ is 2.5 V. What is the exact value, and why do the two differ?|||Bài 4.3. Trong một bộ mô phỏng bạn mô hình sự nạp của mạch RC (R = 10 kΩ, C = 100 µF, nguồn 5 V, τ = 1 s) và chọn bước thời gian 1 s. Kết quả sau một τ là 2,5 V. Giá trị đúng là bao nhiêu, và vì sao hai số lệch nhau?",
            "options": [
              "5.00 V; the capacitor is full after one τ, so 2.5 V is a rounding error|||5,00 V; tụ đã đầy sau một τ, nên 2,5 V chỉ là sai số làm tròn",
              "2.50 V; the simulator is exact and the formula is the approximation|||2,50 V; bộ mô phỏng chính xác còn công thức mới là gần đúng",
              "3.50 V; the step is too long, and the value is always 70 % of the source|||3,50 V; bước quá dài và giá trị luôn bằng 70 % nguồn",
              "3.16 V from 5 × (1 − e^−1); one step as long as τ is too coarse, and shrinking it to 0.01 s gives 3.15 V|||3,16 V theo 5 × (1 − e^−1); một bước dài bằng τ là quá thô, thu xuống 0,01 s thì ra 3,15 V"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 4.3). Exact value: 5 × (1 − e^−1) = 3.1606 V. The simulator uses an implicit step (backward Euler): it computes the voltage at the end of the step from the end-of-step value itself, which is stable but coarse when the step is long; with one 1 s step the curve is cut short and gives 2.5 V; with 0.01 s steps the same method gives 3.1514 V, close to the exact value (run 01-dap-an, Q3). The tempting answer A mixes up \"63 % after one τ\" with \"full\": a capacitor never fully charges in finite time. B reverses the roles; C invents a fixed fraction.|||VI: D đúng (bài 4.3). Giá trị đúng: 5 × (1 − e^−1) = 3,1606 V. Bộ mô phỏng dùng bước kiểu implicit (ngầm, Euler lui): nó tính điện áp ở cuối bước dựa trên chính giá trị cuối bước, nên ổn định nhưng thô khi bước dài; bước 1 s quá dài nên đường cong bị cắt ngắn và cho 2,5 V; với bước 0,01 s cùng phương pháp ra 3,1514 V, gần giá trị đúng (chạy 01-dap-an, Q3). Phương án A hấp dẫn nhất nhưng SAI: nhầm \"gần 63 % sau một τ\" với \"đã đầy\": tụ không bao giờ đầy hẳn trong thời gian hữu hạn. B đảo vai trò; C bịa ra một tỉ lệ cố định."
          },
          {
            "question": "Lesson 4.3. A push-button counter works perfectly in Wokwi: 10 presses, count 10. On a real button the same code shows 33 for ten presses. A log of the falling edges shows the last edge of each press arriving within 11 ms of the first. What is the best fix?|||Bài 4.3. Bộ đếm nhấn nút chạy hoàn hảo trên Wokwi: nhấn 10 lần, đếm 10. Trên nút thật cùng mã hiện 33 cho mười lần nhấn. Nhật ký các cạnh xuống cho thấy cạnh cuối của mỗi lần nhấn đến trong vòng 11 ms sau cạnh đầu. Cách sửa tốt nhất là gì?",
            "options": [
              "Replace the button, because a button should give exactly one edge per press|||Thay nút khác, vì nút bấm phải cho đúng một cạnh mỗi lần nhấn",
              "Ignore any new falling edge for 20 ms after an accepted one; the simulator never showed it because its button has no contact bounce|||Bỏ qua mọi cạnh xuống mới trong 20 ms sau cạnh đã nhận; mô phỏng không thấy vì nút ảo không có dội tiếp điểm",
              "Raise the clock speed so the loop reads the button faster|||Tăng tốc độ xung nhịp để vòng lặp đọc nút nhanh hơn",
              "Count presses on the rising edge instead, since the falling edge is the noisy one|||Đếm theo cạnh lên thay vì cạnh xuống vì cạnh xuống mới là cạnh nhiễu"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 4.3). A mechanical contact bounces for a few milliseconds, so one press makes several falling edges: the raw count is 33, the 20 ms rule gives 10 (run 01-dap-an, Q4; the edge times are the example model of lesson 4.3). Wokwi's ideal button hides this: simulators forget real contacts. The tempting answer C makes it worse, a faster loop sees more bounces. D fails too, the rising edge bounces as well. A blames the part; every mechanical button does this.|||VI: B đúng (bài 4.3). Tiếp điểm cơ khí dội trong vài mili giây nên một lần nhấn sinh nhiều cạnh xuống: đếm thô ra 33, quy tắc 20 ms ra 10 (chạy 01-dap-an, Q4; thời điểm các cạnh là mô hình ví dụ của bài 4.3). Nút ảo của Wokwi giấu chuyện này: mô phỏng quên tiếp điểm thật. Phương án C hấp dẫn nhất nhưng SAI: vòng lặp nhanh hơn còn thấy nhiều lần dội hơn. D cũng hỏng vì cạnh lên cũng dội. A đổ lỗi cho linh kiện; nút cơ khí nào cũng vậy."
          },
          {
            "question": "Lesson 4.4. You join an Arduino UNO (5 V) and an ESP32 (3.3 V) with direct UART wires. Using datasheet levels (UNO VOH ≥ 4.1 V, VIH ≥ 3.0 V; ESP32 VOH ≥ 2.64 V, input maximum 3.6 V), which statement is correct?|||Bài 4.4. Bạn nối Arduino UNO (5 V) với ESP32 (3,3 V) bằng dây UART trực tiếp. Theo mức trong datasheet (UNO VOH ≥ 4,1 V, VIH ≥ 3,0 V; ESP32 VOH ≥ 2,64 V, điện áp vào tối đa 3,6 V), phát biểu nào đúng?",
            "options": [
              "Both directions are safe, because 3.3 V is high enough for the UNO and 5 V is low enough for the ESP32|||Cả hai chiều đều an toàn, vì 3,3 V đủ cao cho UNO và 5 V đủ thấp cho ESP32",
              "UNO to ESP32 is fine; ESP32 to UNO can destroy the UNO pin|||UNO sang ESP32 ổn; ESP32 sang UNO có thể làm hỏng chân UNO",
              "Both directions are guaranteed to work, only the speed is limited|||Cả hai chiều đều được bảo đảm chạy, chỉ giới hạn tốc độ",
              "UNO to ESP32 can damage the ESP32 pin (5 V above 3.6 V); ESP32 to UNO is electrically safe but the high margin is −0.36 V, so not guaranteed|||UNO sang ESP32 có thể hỏng chân ESP32 (5 V vượt 3,6 V); ESP32 sang UNO an toàn về điện nhưng lề nhiễu mức cao là −0,36 V nên không được bảo đảm"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 4.4). UNO to ESP32: the 5 V high level is above the 3.6 V input maximum, so the pin can be damaged (its low margin is only +0.025 V as well). ESP32 to UNO: 3.3 V is below the 5.5 V maximum, but the guaranteed high 2.64 V is below the 3.0 V the UNO needs: margin −0.36 V (run 01-dap-an, Q5). It often works on the bench, but the datasheets do not promise it. The tempting answer B swaps the two dangers: low level is never the problem here, the high level is. A and C ignore the numbers.|||VI: D đúng (bài 4.4). UNO sang ESP32: mức cao 5 V lớn hơn mức vào tối đa 3,6 V nên chân có thể hỏng (lề nhiễu mức thấp cũng chỉ +0,025 V). ESP32 sang UNO: 3,3 V thấp hơn mức tối đa 5,5 V, nhưng mức cao được bảo đảm 2,64 V thấp hơn 3,0 V mà UNO cần: lề −0,36 V (chạy 01-dap-an, Q5). Trên bàn thí nghiệm thường vẫn chạy nhưng datasheet không hứa. Phương án B hấp dẫn nhất nhưng SAI: đảo hai mối nguy; ở đây mức thấp không phải vấn đề, mức cao mới là vấn đề. A và C bỏ qua các con số."
          },
          {
            "question": "Lesson 4.4. To bring a 5 V UNO output down to an ESP32 input you use a divider with R1 = 2.2 kΩ (top) and R2 = 3.3 kΩ (bottom). At 5.0 V the output is 3.0 V, which looks fine. The UNO high level may be as low as 4.1 V. What is wrong?|||Bài 4.4. Để hạ ngõ ra 5 V của UNO xuống ngõ vào ESP32, bạn dùng cầu chia áp R1 = 2,2 kΩ (trên) và R2 = 3,3 kΩ (dưới). Ở 5,0 V ngõ ra là 3,0 V, trông ổn. Mức cao của UNO có thể thấp tới 4,1 V. Vấn đề ở đâu?",
            "options": [
              "At 4.1 V the output is 2.46 V, below the 2.475 V the ESP32 needs for a guaranteed HIGH|||Ở 4,1 V ngõ ra là 2,46 V, thấp hơn 2,475 V mà ESP32 cần để bảo đảm HIGH",
              "At 5.5 V the output is 3.7 V, above the 3.6 V input maximum|||Ở 5,5 V ngõ ra là 3,7 V, vượt mức vào tối đa 3,6 V",
              "Nothing: any divider that gives 3.0 V at 5.0 V is correct|||Không có gì sai: cầu chia nào cho 3,0 V ở 5,0 V đều đúng",
              "The divider draws too much current, so the resistors must be 10 times larger|||Cầu chia hút quá nhiều dòng nên điện trở phải lớn gấp mười"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 4.4). The divider ratio is 3.3 ÷ (2.2 + 3.3) = 0.6, so 4.1 V gives 2.460 V, 15 mV under 2.475 V: the HIGH is not guaranteed. At 5.5 V it gives 3.300 V, within the 3.6 V maximum, so B is wrong. Using R1 = 2 kΩ gives 2.553 V at 4.1 V and 3.425 V at 5.5 V: both limits met with ideal resistors, but the margin is only about 78 mV. With 5 % resistors the worst case at 4.1 V falls to about 2.455 V, below 2.475 V again; with 1 % resistors it is 2.534 V and 3.450 V at 5.5 V, which passes (run 01-dap-an, Q6). Use 1 % parts and a ratio of 0.61 to 0.65 (the real window is about 0.604 … 0.655, middle about 0.63), or better a level-shifter chip. Two more limits of any divider: it makes the edges slow because of the input capacitance (with an assumed 20 pF the edge takes about 58 ns, 0.7 % of a bit at 115200 baud but 11.6 % at 2 Mbaud), and it only works in one direction. For fast or two-way links use a bidirectional level-shifter module or chip; for ESP32 TX to UNO RX a direct wire is common but only after you check the datasheet margin (−0.36 V, question 5). C is the tempting wrong answer: a divider must be checked at the lowest AND the highest input. D trades one problem for slower edges.|||VI: A đúng (bài 4.4). Tỉ lệ chia là 3,3 ÷ (2,2 + 3,3) = 0,6, nên 4,1 V cho 2,460 V, thấp hơn 2,475 V đúng 15 mV: mức HIGH không được bảo đảm. Ở 5,5 V ra 3,300 V, trong giới hạn 3,6 V nên B sai. Dùng R1 = 2 kΩ thì ra 2,553 V ở 4,1 V và 3,425 V ở 5,5 V: đạt cả hai giới hạn với điện trở lý tưởng, nhưng biên chỉ khoảng 78 mV. Với điện trở 5 %, trường hợp xấu nhất ở 4,1 V rơi xuống khoảng 2,455 V, lại thấp hơn 2,475 V; với điện trở 1 % thì ra 2,534 V và 3,450 V ở 5,5 V, đạt (chạy 01-dap-an, Q6). Hãy dùng điện trở 1 % và chọn tỉ lệ 0,61 đến 0,65 (cửa sổ thật là khoảng 0,604 … 0,655, giữa khoảng 0,63), hoặc chắc nhất là chip chuyển mức. Cầu chia áp còn hai hạn chế: cạnh bị chậm vì điện dung ngõ vào (giả định 20 pF thì cạnh mất khoảng 58 ns, chiếm 0,7 % một bit ở 115200 baud nhưng 11,6 % ở 2 Mbaud), và chỉ chạy một chiều. Với đường nối nhanh hoặc hai chiều, dùng module/chip chuyển mức hai chiều; còn ESP32 TX sang UNO RX thì nối thẳng là việc phổ biến nhưng chỉ sau khi kiểm biên trong datasheet (−0,36 V, câu 5). C hấp dẫn nhất nhưng SAI: cầu chia phải được kiểm ở mức vào thấp nhất VÀ cao nhất. D đổi một vấn đề lấy cạnh chậm hơn."
          },
          {
            "question": "Lesson 4.5. On a PCB the 100 nF bypass capacitor of a microcontroller sits 25 mm from the VCC pin, instead of 2 mm. Assume 1 nH per mm of wire and a current step of 50 mA in 5 ns. Which statement fits?|||Bài 4.5. Trên PCB, tụ bypass 100 nF của vi điều khiển đặt cách chân VCC 25 mm thay vì 2 mm. Giả định 1 nH mỗi mm dây và một bước dòng 50 mA trong 5 ns. Phát biểu nào đúng?",
            "options": [
              "The distance does not matter, a capacitor works the same wherever it is|||Khoảng cách không quan trọng, tụ làm việc như nhau ở bất cứ đâu",
              "The loop inductance is about 50 nH and the supply dips about 0.5 V at the chip, 12.5 times more than at 2 mm|||Điện cảm vòng khoảng 50 nH và nguồn tại chip sụt khoảng 0,5 V, gấp 12,5 lần so với 2 mm",
              "The dip is only 2.5 mV, because the capacitor supplies the charge|||Độ sụt chỉ 2,5 mV, vì tụ cấp điện tích",
              "The dip is 0.04 V and harmless, the long trace even helps filter noise|||Độ sụt 0,04 V và vô hại, đường dài còn giúp lọc nhiễu"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 4.5). Out and back make the loop twice the distance: 2 × 25 mm × 1 nH/mm = 50 nH, and V = L × di/dt = 50 nH × 50 mA ÷ 5 ns = 0.5 V; at 2 mm it is 4 nH and 0.04 V (run 01-dap-an, Q7). The tempting answer C is the capacitor's own charge effect, 2.5 mV, which is true but ignores the wire between capacitor and pin. D uses the 2 mm number for the 25 mm case. The numbers are an example model with the stated assumptions: loose wire, no ground plane. Do not memorise \"25 mm always costs 0.5 V\". With a real ground plane right under the trace the return current flows close underneath, so the loop inductance and the dip are many times smaller; the rule \"put the capacitor right at the pin\" stays true all the same.|||VI: B đúng (bài 4.5). Đi và về làm vòng dài gấp đôi khoảng cách: 2 × 25 mm × 1 nH/mm = 50 nH, và V = L × di/dt = 50 nH × 50 mA ÷ 5 ns = 0,5 V; ở 2 mm là 4 nH và 0,04 V (chạy 01-dap-an, Q7). Phương án C hấp dẫn nhất nhưng SAI: 2,5 mV là hiệu ứng điện tích của chính tụ, đúng nhưng bỏ qua đoạn dây giữa tụ và chân. D lấy số của 2 mm áp cho 25 mm. Các số là mô hình ví dụ với giả định đã nêu: dây rời, không có mặt phẳng mass. Đừng nhớ thành \"25 mm luôn sụt 0,5 V\". Với mặt phẳng mass thật ngay dưới đường dẫn, dòng về đi sát phía dưới nên điện cảm vòng và độ sụt nhỏ hơn nhiều lần; quy tắc \"đặt tụ sát chân\" vẫn đúng."
          },
          {
            "question": "Lesson 4.5. You send a KiCad board to a manufacturer. ERC and DRC are both clean, but the DIP-28 chips do not fit the holes. Checking the footprint, the pin pitch along each row (between neighbouring pins, not the 7.62 mm between the two rows) is 2.50 mm instead of 2.54 mm. With 1.0 mm holes and 0.5 mm pins, pin 14 sits 0.52 mm off pin 1's position (13 steps × 0.04 mm). Why did the checks stay green?|||Bài 4.5. Bạn gửi board KiCad cho nhà làm mạch. ERC và DRC đều sạch, nhưng chip DIP-28 không cắm vừa lỗ. Kiểm footprint thì bước chân trong mỗi hàng (giữa hai chân kề nhau, không phải khoảng cách 7,62 mm giữa hai hàng) là 2,50 mm thay vì 2,54 mm. Với lỗ 1,0 mm và chân 0,5 mm, chân 14 lệch 0,52 mm so với vị trí tính từ chân 1 (13 bước × 0,04 mm). Vì sao các phép kiểm vẫn xanh?",
            "options": [
              "The error is only 0.04 mm per pin, below what any rule can see|||Sai số chỉ 0,04 mm mỗi chân, nhỏ hơn mọi quy tắc có thể thấy",
              "DRC was not run on the copper layer, otherwise it would have flagged the pitch|||DRC chưa chạy trên lớp đồng, nếu chạy thì đã báo bước chân",
              "DRC compares copper to the rules you typed, not to the real part; a wrong footprint is a valid shape, so only a datasheet or a print-out check catches it|||DRC so đồng với quy tắc bạn nhập, không so với linh kiện thật; footprint sai vẫn là hình hợp lệ nên chỉ kiểm theo datasheet hay in giấy 1:1 mới bắt được",
              "Gerber export rounds the pitch, so the error appeared after the checks|||Xuất Gerber làm tròn bước chân nên lỗi chỉ xuất hiện sau khi kiểm"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 4.5). A 0.04 mm error in the pin pitch (along the row) adds up over the 13 steps between pin 1 and pin 14 to 0.52 mm, more than the 0.25 mm slack on each side of the pin, so the chip cannot be plugged in (run 01-dap-an, Q8). DRC only checks geometry against the rules (width, clearance, ring, edge); ERC only checks the electrical logic. Neither knows the real chip. The tempting answer A blames the size of the error, but the errors accumulate along the row. B and D describe things that did not happen.|||VI: C đúng (bài 4.5). Sai 0,04 mm ở bước chân trong hàng cộng dồn qua 13 bước giữa chân 1 và chân 14 thành 0,52 mm, lớn hơn độ dư 0,25 mm mỗi phía của chân, nên chip không cắm vào được (chạy 01-dap-an, Q8). DRC chỉ kiểm hình học theo quy tắc (độ rộng, khoảng hở, vòng đồng, mép); ERC chỉ kiểm logic điện. Cả hai không biết chip thật. Phương án A hấp dẫn nhất nhưng SAI: đổ cho độ nhỏ của sai số, trong khi sai số cộng dồn dọc hàng chân. B và D mô tả chuyện không xảy ra."
          }
        ]
      },
    },
  ],
};
