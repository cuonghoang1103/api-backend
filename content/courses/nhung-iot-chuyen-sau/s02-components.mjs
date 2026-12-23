/**
 * nhung-iot-chuyen-sau — Chapter 2 — Components / Chương 2 — Linh kiện
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T08:37. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Components|||Chương 2 — Linh kiện",
  description: "Đọc hiểu, chọn và tính từng loại linh kiện trong kit.",
  lessons: [
    {
      title: "2.1 — Resistors: colour codes, tolerance, power rating|||2.1 — Điện trở: vạch màu, sai số, công suất",
      slug: "emb-2-1-dien-tro",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc vạch màu 4/5 vạch và mã điện trở dán SMD, hiểu dãy E12 và sai số làm lệch phép đo ADC bao nhiêu, chọn công suất định mức, dùng biến trở/chiết áp và điện trở kéo lên nội của ATmega328P, kèm bảy chương trình chạy thật và mạch thử trên Falstad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Resistors</span>
<h2>Resistors: read the right value, understand tolerance, and pick enough power</h2>
<p class="lead">The resistor is the part you will use most in every circuit, and also the part that is easiest to read and choose wrongly. This lesson teaches four things: how to read colour bands and the codes on surface-mount (SMD) resistors; why values come only from a short list of "odd" numbers such as 2.2 k or 4.7 k (the E12 series); how tolerance shifts a measurement taken by an ADC pin; how to pick a power rating that is enough; and how to use variable resistors and potentiometers as a knob that feeds a voltage into a chip. Every computed number comes from a program that was really run.</p>

<h3>0. Where the resistor sits in every circuit you have built</h3>
<p>In lesson 1.1 you met the <strong>resistor</strong> as a narrow section of pipe in a water line: the narrower the pipe, the less water the same pressure can push through. Lesson 1.2 gave you <code>V = I × R</code> and <code>P = V × I</code>; lesson 1.3 gave you the voltage divider. This lesson goes from "formulas" to the <em>real part in your hand</em>: a tiny component with coloured stripes, a tiny printed number, and a few facts you must look up before plugging it into a circuit.</p>
<p>↪ <strong>Already covered in IOT102 3.2</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Know what you are holding</a>): the short colour table, for example red-red-brown-gold = 220 Ω. Here we go deeper: 5 bands, SMD codes, why values come from a short list, how much tolerance moves an ADC reading in LSB steps, power rating by package size, and resistors inside a chip.</p>
<p><strong>Real situation.</strong> You borrow the Arduino KIT from the FPTU library and pour the box of parts onto the desk: dozens of resistors that look alike and differ only in their stripes. Pick a 22 kΩ instead of a 220 Ω and the LED glows dimly, and you go hunting for the bug... in your code. Reading correctly from the start saves a whole lab session.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">What is the value?</span><span class="lz-d">Read the colour bands (through-hole) or the printed number (SMD), then confirm with a multimeter (lesson 1.5).</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">What is the tolerance?</span><span class="lz-d">±5 % or ±1 %: this decides whether a measuring circuit is accurate enough.</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">How much power can it take?</span><span class="lz-d">Compute P in the worst case, then choose a rating with margin.</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Fixed or adjustable?</span><span class="lz-d">Fixed resistor, variable resistor, potentiometer: one nature, different uses.</span></div>
</div>

<h3>1. Reading colour bands: four bands, five bands</h3>
<p>A through-hole resistor (long leads that go through the board or breadboard) is too small to print numbers on, so the maker paints <strong>colour bands</strong> around the body. The encoding is an international convention (standard IEC 60062): each colour stands for a digit, a multiplier or a tolerance level.</p>
<table>
  <thead><tr><th>Colour</th><th>Digit</th><th>Multiplier</th><th>Tolerance</th></tr></thead>
  <tbody>
    <tr><td>Black</td><td>0</td><td>× 1</td><td>—</td></tr>
    <tr><td>Brown</td><td>1</td><td>× 10</td><td>± 1 %</td></tr>
    <tr><td>Red</td><td>2</td><td>× 100</td><td>± 2 %</td></tr>
    <tr><td>Orange</td><td>3</td><td>× 1 k</td><td>—</td></tr>
    <tr><td>Yellow</td><td>4</td><td>× 10 k</td><td>—</td></tr>
    <tr><td>Green</td><td>5</td><td>× 100 k</td><td>± 0.5 %</td></tr>
    <tr><td>Blue</td><td>6</td><td>× 1 M</td><td>± 0.25 %</td></tr>
    <tr><td>Violet</td><td>7</td><td>× 10 M</td><td>± 0.1 %</td></tr>
    <tr><td>Grey</td><td>8</td><td>× 100 M (rare)</td><td>± 0.05 %</td></tr>
    <tr><td>White</td><td>9</td><td>× 1 G (rare)</td><td>—</td></tr>
    <tr><td>Gold</td><td>—</td><td>× 0.1</td><td>± 5 %</td></tr>
    <tr><td>Silver</td><td>—</td><td>× 0.01</td><td>± 10 %</td></tr>
  </tbody>
</table>
<p>The order to memorise: <strong>black, brown, red, orange, yellow, green, blue, violet, grey, white</strong> stand for 0, 1, 2… 9. Learn it once and use it for life (say it aloud a few times until it has a rhythm).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">4 bands · band 1</span><span class="lz-t">First digit</span><span class="lz-d">For example red = 2.</span></div>
  <div class="lz-step"><span class="lz-k">4 bands · band 2</span><span class="lz-t">Second digit</span><span class="lz-d">For example red = 2, together 22.</span></div>
  <div class="lz-step"><span class="lz-k">4 bands · band 3</span><span class="lz-t">Multiplier</span><span class="lz-d">Brown = × 10, so 22 × 10 = 220 Ω.</span></div>
  <div class="lz-step"><span class="lz-k">4 bands · band 4</span><span class="lz-t">Tolerance</span><span class="lz-d">Gold = ± 5 %.</span></div>
</div>
<p>A <strong>5-band</strong> resistor (common among precision ± 1 % types) adds one digit: <em>three digits, multiplier, tolerance</em>. There are also <strong>6-band</strong> parts whose last band is the <em>temperature coefficient</em> (how much the value moves when the temperature changes); that is covered in section 2. To be sure, look at the program <code>01-vach-mau.c</code>: it contains exactly the table above as C code (spelled without accents for easy typing: <code>luc</code> is green, <code>lam</code> is blue, <code>kim</code> is gold, <code>bac</code> is silver).</p>
<pre><code class="language-c">/* Bảng màu theo quy ước IEC 60062: chỉ số = chữ số */
static const char *COLOR[10] = {"den","nau","do","cam","vang","luc","lam","tim","xam","trang"};

/* mã màu -&gt; chữ số (0..9), hoặc -1 nếu không phải màu chữ số */
static int digit_of(const char *c) {
  for (int i = 0; i &lt; 10; i++) if (strcmp(COLOR[i], c) == 0) return i;
  return -1;
}
/* hệ số nhân: chữ số 0..9 là 10^n; vàng kim = 0.1; bạc = 0.01 */
static double mult_of(const char *c) {
  int d = digit_of(c);
  if (d &gt;= 0) return pow(10.0, d);
  if (strcmp(c, "kim") == 0)  return 0.1;
  if (strcmp(c, "bac") == 0)  return 0.01;
  return -1;
}
/* sai số (%) theo màu */
static double tol_of(const char *c) {
  if (!strcmp(c,"nau"))  return 1.0;
  if (!strcmp(c,"do"))   return 2.0;
  if (!strcmp(c,"luc"))  return 0.5;
  if (!strcmp(c,"lam"))  return 0.25;
  if (!strcmp(c,"tim"))  return 0.1;
  if (!strcmp(c,"xam"))  return 0.05;
  if (!strcmp(c,"kim"))  return 5.0;
  if (!strcmp(c,"bac"))  return 10.0;
  return -1;
}</code></pre>
<p>Read the three functions carefully. <code>digit_of</code> finds the digit from a colour name by comparing it with the array <code>COLOR</code> (the array index is the digit). <code>mult_of</code> returns <code>10^digit</code> (10 to the power of the digit) for ordinary colours and has two exceptions, gold (0.1) and silver (0.01). <code>tol_of</code> returns the tolerance from the table. The call <code>pow(10.0, d)</code> computes the power of 10 (it needs <code>-lm</code> when compiling). Run it on six 4-band and three 5-band resistors:</p>
<div class="out">== Giải mã vạch màu: 4 vạch (chữ số, chữ số, hệ số nhân, sai số) ==
do-do-nau-kim  =&gt;  220 ohm  +/-5%  (khoang 209.0 .. 231.0 ohm)
nau-den-cam-kim  =&gt;  10 kohm  +/-5%  (khoang 9500.0 .. 10500.0 ohm)
vang-tim-do-kim  =&gt;  4.7 kohm  +/-5%  (khoang 4465.0 .. 4935.0 ohm)
nau-den-luc-bac  =&gt;  1 Mohm  +/-10%  (khoang 900000.0 .. 1100000.0 ohm)
cam-cam-kim-kim  =&gt;  3.3 ohm  +/-5%  (khoang 3.1 .. 3.5 ohm)
xam-do-den-kim  =&gt;  82 ohm  +/-5%  (khoang 77.9 .. 86.1 ohm)

== Giải mã 5 vạch (ba chữ số, hệ số nhân, sai số) ==
do-do-den-den-nau  =&gt;  220 ohm  +/-1%  (khoang 217.8 .. 222.2 ohm)
nau-den-den-do-nau  =&gt;  10 kohm  +/-1%  (khoang 9900.0 .. 10100.0 ohm)
vang-tim-den-nau-nau  =&gt;  4.7 kohm  +/-1%  (khoang 4653.0 .. 4747.0 ohm)</div>
<p>The first two lines are familiar: red-red-brown-gold = 220 Ω ± 5 % (about 209 to 231 Ω), and brown-black-orange-gold = 10 kΩ. Look at the <strong>third row of the 5-band group</strong>: yellow-violet-black-brown-brown gives 4.7 kΩ ± 1 % but the range is only 4653 to 4747 Ω, much narrower than the matching ± 5 % 4-band part (4465 to 4935 Ω).</p>
<h4>Finding the right reading direction</h4>
<p>Which band is the first one? Three clues, in order of reliability: (1) <strong>gold or silver is always the tolerance band, at the end</strong>, so if you see gold or silver at one end, the opposite end is band 1; (2) the first band usually sits <strong>closer to the edge</strong> of the body than the last, and the tolerance band is often spaced slightly wider from the others; (3) when you are still unsure, <strong>measure with a multimeter</strong> (lesson 1.5; remember to measure with the resistor out of the circuit and the power off). A 1 % resistor often has no gold at the end, so clue (1) does not apply: reading forwards and backwards gives two different values, and only a measurement answers for sure.</p>
<div class="out">== Nhầm chiều đọc: cùng một điện trở, đọc ngược thành giá trị khác ==
Điện trở 5 vạch thật: nâu-đen-đen-nâu-nâu (1 kohm, 1%). Đọc đúng chiều:
nau-den-den-nau-nau  =&gt;  1 kohm  +/-1%  (khoang 990.0 .. 1010.0 ohm)
Đọc ngược từ đầu bên kia (nâu-nâu-đen-đen-nâu): ra giá trị hoàn toàn khác:
nau-nau-den-den-nau  =&gt;  110 ohm  +/-1%  (khoang 108.9 .. 111.1 ohm)
Điện trở 4 vạch thật: nâu-đen-cam-nhũ vàng (10 kohm). Đọc ngược bắt đầu bằng nhũ vàng:
nhũ vàng KHÔNG phải màu chữ số =&gt; biết ngay đang cầm ngược (vạch sai số luôn ở một đầu).</div>
<p>The example shows a 1 kΩ 5-band resistor read backwards as 110 Ω: if you misread it, the LED in your 5 V circuit gets about nine times the current it should (because 1000 ÷ 110 is about 9). With a 4-band resistor mistakes are rarer, because gold is not a digit colour and tells you at once that you are holding it backwards.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Reading backwards and mixing up colours in weak light.</strong> Brown, red and orange are easy to confuse under a yellow lamp; violet, grey and blue likewise; a colour-blind person may not tell red from brown or green. How to avoid it: (1) read under white light, away from shadow; (2) find the direction with the gold/silver band; (3) <strong>always check with a multimeter</strong> before soldering or plugging in the important resistors (voltage dividers, LED current-limiting resistors); (4) if the whole box is mixed up, measure each one and label it.</p></div>

<h3>2. Tolerance: the value on the label is a range, not a point</h3>
<p><strong>Tolerance</strong> says how far the real value of a resistor may differ from the stated value. Example: a bag of rice labelled "1 kg ± 5 %" may weigh anywhere from 0.95 to 1.05 kg and still be valid. A 220 Ω ± 5 % resistor may really be 209 Ω or 231 Ω (see the output above). If your multimeter reads 218 Ω it is <em>not broken</em>: that is inside the allowed range. Only a reading outside the range (say 250 Ω on a ± 5 % part) should make you suspicious (or check whether you measured in the circuit and picked up another resistor).</p>
<p>The practical question: <strong>does tolerance matter?</strong> It depends on the circuit. Three scenarios in <code>02-sai-so.c</code>. Scenario A: LED current-limiting resistor, 5.0 V supply, assuming the LED drops exactly 2.0 V (an example; real LEDs differ, lesson 2.4 will compute it properly):</p>
<div class="out">== A. Điện trở hạn dòng LED, nguồn 5.0 V, áp LED giả định 2.0 V ==
(giả định ví dụ: LED chỉ sụt đúng 2.0 V; LED thật khác nhau, xem bài 2.4)
R = 220 ohm +/-10%: R trong khoảng 198.0 .. 242.0 ohm  =&gt;  dòng LED 12.40 .. 15.15 mA (danh định 13.64 mA)
R = 220 ohm +/- 5%: R trong khoảng 209.0 .. 231.0 ohm  =&gt;  dòng LED 12.99 .. 14.35 mA (danh định 13.64 mA)
R = 220 ohm +/- 1%: R trong khoảng 217.8 .. 222.2 ohm  =&gt;  dòng LED 13.50 .. 13.77 mA (danh định 13.64 mA)</div>
<p>For an LED, ± 5 % makes the current vary from about 13.0 to 14.4 mA: the brightness is practically indistinguishable to the eye. Even ± 10 % is fine. So buying ± 1 % resistors for an LED is wasted money. Scenario B is completely different: a 10 kΩ + 10 kΩ divider from 5 V, read at a 10-bit ADC pin (lesson 1.3: 1 LSB is one step of the ADC, equal to 5000 ÷ 1024 mV). The worst case is the upper resistor off high and the lower one off low:</p>
<div class="out">== B. Cầu chia áp 10 kohm + 10 kohm từ 5.0 V, đọc bằng ADC 10 bit (1 LSB = 5000/1024 mV) ==
Trường hợp xấu nhất: R_trên lệch lên, R_dưới lệch xuống (và ngược lại).
1 LSB = 4.883 mV; điểm giữa lý tưởng = 2500.0 mV (raw 512.0)
Sai số  5.0%: Vout 2375.0 .. 2625.0 mV  (lệch +/-125.0 mV = khoảng +/-25.6 LSB)
Sai số  1.0%: Vout 2475.0 .. 2525.0 mV  (lệch +/-25.0 mV = khoảng +/-5.1 LSB)
Sai số  0.1%: Vout 2497.5 .. 2502.5 mV  (lệch +/-2.5 mV = khoảng +/-0.5 LSB)</div>
<p>With ± 5 %, your midpoint is off by as much as ± 125 mV, about ± 25 ADC steps, even though the chip itself reads perfectly. With ± 1 % it is about ± 5 steps, and a 0.1 % part leaves half a step. Meaning: <strong>a 10-bit ADC does not give a 10-bit-accurate measurement</strong>; the resistors in the divider eat accuracy. That is why battery-measuring, voltage-measuring and sensor-reading circuits often use ± 1 % resistors or better (and sometimes calibrate in software: measure once with a known value and store the correction in EEPROM, see IOT102 lesson 9.1).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Which circuits need accuracy?</div><div class="lz-nsub">Measuring voltage, dividers into an ADC, making a voltage reference, frequency filters: need ± 1 % or better.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which circuits are forgiving?</div><div class="lz-nsub">Status LEDs, pull-ups for buttons, buffer resistors: ± 5 % is enough, cheap and easy to buy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What about the temperature coefficient?</div><div class="lz-nsub">Besides the initial tolerance, the value drifts as the part warms or cools; scenario C below shows how much.</div></div></div>
</div>
<p>Scenario C: the <strong>temperature coefficient</strong> (TCR) in ppm/K, "parts per million of the value per degree". Example with a 10 kΩ resistor warming from 25 °C to 75 °C (50 degrees more), for three assumed coefficients:</p>
<div class="out">== C. Hệ số nhiệt (ppm/K): giá trị đổi theo nhiệt độ ==
(ví dụ: điện trở 10 kohm; ppm/K là phần triệu mỗi độ; từ 25 C lên 75 C, tức +50 K)
TCR   200 ppm/K: thêm 100.0 ohm (1.00% giá trị)
TCR   100 ppm/K: thêm 50.0 ohm (0.50% giá trị)
TCR    25 ppm/K: thêm 12.5 ohm (0.12% giá trị)</div>
<p>Temperature changes the value by less than the initial ± 5 % tolerance, but in a precision measuring circuit or a device placed outdoors (the weather-station box later in this course), it can matter. The datasheet of each resistor family states the exact coefficient.</p>
<div class="callout warn"><strong>Two different things: initial tolerance and drift.</strong> Tolerance is how far the value is off when new, at the standard temperature; the temperature coefficient is the change due to heat or cold; on top of that the value also changes over time (ageing). In a measuring design these deviations stack up; engineers call the analysis <em>worst-case analysis</em>, exactly what scenario B above does.</div>

<h4>What the resistor is made of: carbon film, metal film, wirewound, thick film</h4>
<p>Tolerance and temperature coefficient depend largely on the <em>material</em> of the resistive element. This is a common interview question, and it explains why ± 1 % parts are usually metal film while ± 5 % parts are usually carbon film.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Carbon film</span><span class="lz-v">cheap, typically ± 5 %, large TCR (hundreds of ppm/K), more noise: the "default" 1/4 W resistor in a hobby kit</span></div>
  <div class="lz-layer"><span class="lz-k">Metal film</span><span class="lz-v">± 1 % or better, TCR about 25–100 ppm/K, low noise and good stability: the choice for dividers into an ADC and measuring circuits</span></div>
  <div class="lz-layer"><span class="lz-k">Wirewound</span><span class="lz-v">resistance wire wound on a core: handles large power, but the coil has inductance, so avoid it at high frequency</span></div>
  <div class="lz-layer"><span class="lz-k">Thick film (SMD)</span><span class="lz-v">film printed on a ceramic base and laser-trimmed (section 7): the usual chip resistor, ± 1 % to ± 5 %</span></div>
</div>
<p>Typical figures only; the datasheet of each series gives the exact values.</p>

<h3>3. The E12 series: why resistors come only in 1.0 · 1.2 · 1.5 · 1.8 · 2.2 · 2.7 · 3.3…</h3>
<p>Look in the resistor box and you will see 100, 220, 330, 470, 1 k, 2.2 k, 4.7 k, 10 k, 47 k, 100 k: why is there no 150 or 2 k in every set? Because resistors are made in <strong>standard value series</strong> (preferred values) defined by the IEC 60063 standard, called the <strong>E series</strong>. Each series splits one "decade" (from 1.0 to 10) into a number of steps spaced by a constant ratio: E6 has 6 values, E12 has 12, E24 has 24, E96 has 96.</p>
<p>The idea: if a resistor has ± 10 % tolerance, there is no point making both 100 Ω and 101 Ω; they would overlap completely. Instead the values are spaced so that the tolerance ranges of two neighbours nearly touch. So each series is paired with a commonly used tolerance: <strong>E6 with ± 20 %, E12 with ± 10 %, E24 with ± 5 %, E96 with ± 1 %</strong> (some ± 1 % lines also use E24; E96 gives a finer ± 1 % grid). The program <code>03-day-e.c</code> tests the idea. Part A tries the formula <code>10^(i/12)</code> and rounds to two digits:</p>
<div class="out">== A. Công thức 10^(i/12) làm tròn so với bảng E12 chuẩn ==
i | công thức (2 chữ số) | bảng chuẩn E12 | giống nhau?
 0 | 1.00 -&gt; 1.0 | 1.0 | có
 1 | 1.21 -&gt; 1.2 | 1.2 | có
 2 | 1.47 -&gt; 1.5 | 1.5 | có
 3 | 1.78 -&gt; 1.8 | 1.8 | có
 4 | 2.15 -&gt; 2.2 | 2.2 | có
 5 | 2.61 -&gt; 2.6 | 2.7 | KHÔNG
 6 | 3.16 -&gt; 3.2 | 3.3 | KHÔNG
 7 | 3.83 -&gt; 3.8 | 3.9 | KHÔNG
 8 | 4.64 -&gt; 4.6 | 4.7 | KHÔNG
 9 | 5.62 -&gt; 5.6 | 5.6 | có
10 | 6.81 -&gt; 6.8 | 6.8 | có
11 | 8.25 -&gt; 8.3 | 8.2 | KHÔNG
Có 5/12 giá trị công thức làm tròn khác bảng chuẩn: dãy E là bảng đã thống nhất, không phải công thức.</div>
<p>Surprise: 5 of the 12 values are off (for example the formula gives 2.6 but the standard table says <strong>2.7</strong>; the formula gives 3.2 but the standard is <strong>3.3</strong>). Lesson: the E series is not a neat formula but an <em>agreed table</em> (values were rounded again for tidiness and to match manufacturing history). Do not "calculate" E12 values yourself, use the table. Part B checks whether the ± 10 % ranges of two neighbours touch:</p>
<div class="out">== B. Khoảng cách giữa hai giá trị kề nhau của bảng chuẩn ==
E12: tỉ lệ kề nhau lớn nhất = 1.250 (1.2/1.0 = 1.200)
E24: tỉ lệ kề nhau lớn nhất = 1.154
Hai giá trị E12 kề nhau, mỗi cái sai số +/-10%: miền của chúng có chồng lên nhau không?
  1.0 (max 1.10) và 1.2 (min 1.08): chồng lên nhau
  2.2 (max 2.42) và 2.7 (min 2.43): hở
  6.8 (max 7.48) và 8.2 (min 7.38): chồng lên nhau</div>
<p>For most pairs the ranges overlap (1.0 and 1.2; 6.8 and 8.2), but the pair 2.2 and 2.7 leaves a small gap (2.42 versus 2.43). Honest conclusion: E12 makes the ± 10 % ranges <em>almost continuous</em>, not guaranteed gap-free, and that is good enough in practice. Part C: you need an arbitrary value; which standard value can you buy?</p>
<div class="out">== C. Cần giá trị bất kỳ, mua được giá trị chuẩn gần nhất ==
cần (ohm) | E12 gần nhất (lệch %) | E24 gần nhất (lệch %)
     3000 |     3300 (+10.0%) |     3000 ( +0.0%)
      680 |      680 ( +0.0%) |      680 ( +0.0%)
     2500 |     2700 ( +8.0%) |     2400 ( -4.0%)
    47000 |    47000 ( +0.0%) |    47000 ( +0.0%)
      150 |      150 ( +0.0%) |      150 ( +0.0%)
     1300 |     1200 ( -7.7%) |     1300 ( +0.0%)</div>
<p>Need 3 kΩ: E12 only has 3.3 k (+ 10 % off), while E24 has exactly 3 k. Need 2.5 kΩ: E12 gives 2.7 k (+ 8 %), E24 gives 2.4 k (− 4 %). You can combine several E12 resistors in series or parallel to get closer (lesson 1.3 taught that). Practical rule: <strong>design with common E12 (or E24) values</strong> so parts are easy and cheap to buy; use E96 only when you need accuracy.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">E6 · 6 values per decade</span><span class="lz-v">usual tolerance: ± 20 %; rare in new KITs</span></div>
  <div class="lz-layer"><span class="lz-k">E12 · 12 values</span><span class="lz-v">± 10 %; 1.0 · 1.2 · 1.5 · 1.8 · 2.2 · 2.7 · 3.3 · 3.9 · 4.7 · 5.6 · 6.8 · 8.2</span></div>
  <div class="lz-layer"><span class="lz-k">E24 · 24 values</span><span class="lz-v">± 5 %; adds 1.1 · 1.3 · 1.6 · 2.0 · 2.4 · 3.0 · 3.6 · 4.3 · 5.1 · 6.2 · 7.5 · 9.1</span></div>
  <div class="lz-layer"><span class="lz-k">E96 · 96 values</span><span class="lz-v">± 1 %; so fine that SMD resistors need the EIA-96 code (section 4)</span></div>
</div>
<p>The values you will meet again and again in this course: <strong>220 Ω to 1 kΩ</strong> for LEDs; <strong>4.7 kΩ to 10 kΩ</strong> as pull-up/pull-down resistors for buttons (lesson 4.4 of this course, and IOT102 4.4 on debouncing); <strong>10 kΩ</strong> for voltage dividers and potentiometers; <strong>1 kΩ to 10 kΩ</strong> into a transistor control pin (lesson 3.3). That is why your KIT mostly contains those values.</p>


<h3>4. Surface-mount resistors (SMD): sizes and printed codes</h3>
<p>Turn over an Arduino UNO or an ESP32 board and you will see hundreds of tiny black "grains of rice" soldered straight onto the board: those are <strong>SMD</strong> parts (surface-mount devices). They have no through-hole leads; a pick-and-place machine sets each one on copper pads and the solder is melted. You learn electronics with through-hole KIT parts, but <em>real products</em> are almost all SMD, so you need to read both.</p>
<p>The picture above is a hand-drawn illustration: a through-hole resistor with long leads placed next to a few SMD resistors as small as grains of rice and sand, on the same board. It is only meant to show relative size, not to read a value from.</p>
<h4>Size: the 4-digit code</h4>
<p>SMD resistors are named by size, for example <strong>0402, 0603, 0805, 1206</strong>. The code is usually the size in <strong>inches</strong> in hundredths of an inch: 0603 means 0.06 inch long and 0.03 inch wide. The table below (the sizes and the powers printed in the output are common values, not those of one specific manufacturer) shows typical sizes and powers:</p>
<div class="out">== D. Kích thước SMD thường gặp: mã inch, kích thước mm, công suất thường gặp ==
(công suất là giá trị phổ biến của dòng màng dày phổ thông; mỗi hãng khác nhau, LUÔN tra datasheet)
mã inch | dài x rộng (mm) | diện tích (mm2) | công suất thường gặp (W) | W trên mm2
0402    | 1.0 x 0.50      |  0.50           | 0.0625                   | 0.125
0603    | 1.6 x 0.80      |  1.28           | 0.1000                   | 0.078
0805    | 2.0 x 1.25      |  2.50           | 0.1250                   | 0.050
1206    | 3.2 x 1.60      |  5.12           | 0.2500                   | 0.049</div>
<p>Two conclusions: (1) <strong>small means low power</strong>: 0603 is typically only 1/10 W, while 1206 takes about 1/4 W, at most the rating of the through-hole resistors usually found in a KIT; (2) the last column shows that a smaller part must shed its heat from a smaller area. The exact numbers vary by manufacturer and series: <strong>always open the datasheet of the exact part number you buy</strong>. The 220 Ω circuit at 5 V from lesson 1.2 dissipates 113.6 mW (see 05-chon-cong-suat.txt below): a typical 0402 or 0603 (62.5 mW and 100 mW in the table above) would be overloaded; a 0805 (125 mW) only just fits with no margin; for a 2× margin you need about a 1206.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Inch codes and metric codes are easy to confuse.</strong> There is also a millimetre naming: the 4-digit code "0603" in the metric system means 0.6 × 0.3 mm, which is exactly the "0201" size of the inch system, far smaller than the "0603" inch part (1.6 × 0.8 mm). When buying, check which system the listing uses; if you buy the wrong one, it will not fit the copper pads on your board. Most electronics shops default to inch codes.</p></div>
<h4>The number printed on the body</h4>
<p>Parts large enough (0603 and up) usually carry a number on the black face; smaller parts such as 0402 often carry <em>nothing</em>, so you must look it up on the schematic or measure it. There are three code styles, and the program <code>04-ma-smd.c</code> decodes all of them:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">3 digits: ab c</span><span class="lz-v">the first two are digits, the third is the power of 10: <code>103</code> = 10 × 10³ = 10 kΩ</span></div>
  <div class="lz-layer"><span class="lz-k">4 digits: abc d</span><span class="lz-v">used for ± 1 % parts (three digits + power): <code>1002</code> = 100 × 10² = 10 kΩ</span></div>
  <div class="lz-layer"><span class="lz-k">The letter R = decimal point</span><span class="lz-v">for values below a few tens of ohms: <code>4R7</code> = 4.7 Ω; <code>R10</code> = 0.1 Ω; <code>000</code> or <code>0R0</code> = a 0 Ω resistor (a wire link)</span></div>
  <div class="lz-layer"><span class="lz-k">EIA-96: two digits + one letter</span><span class="lz-v">the digits are an index 01–96 into the E96 table, the letter is the multiplier: <code>01C</code> = 100 × 100 = 10 kΩ</span></div>
</div>
<div class="out">== A. Giải mã mã in trên điện trở SMD ==
103   =&gt; 10 kohm   [3 số: 2 chữ số + số mũ 10]
220   =&gt; 22 ohm   [3 số: 2 chữ số + số mũ 10]
221   =&gt; 220 ohm   [3 số: 2 chữ số + số mũ 10]
472   =&gt; 4.7 kohm   [3 số: 2 chữ số + số mũ 10]
1002  =&gt; 10 kohm   [4 số: 3 chữ số + số mũ 10]
4701  =&gt; 4.7 kohm   [4 số: 3 chữ số + số mũ 10]
4R7   =&gt; 4.7 ohm   [R = dấu thập phân]
R10   =&gt; 0.1 ohm   [R = dấu thập phân]
000   =&gt; 0 ohm   [3 số: 2 chữ số + số mũ 10]
01C   =&gt; 10 kohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]
68X   =&gt; 49.9 ohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]
01B   =&gt; 1 kohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]
49D   =&gt; 316 kohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]</div>
<p>Read three special rows. <code>220</code> = 22 × 10⁰ = <strong>22 Ω</strong> (not 220 Ω!), while <code>221</code> is the real 220 Ω. <code>68X</code> looks up index 68 in the E96 table, gets 499, and multiplies by X (0.1) to give <strong>49.9 Ω</strong>, a value often used in RF circuits and ± 1 % lines. <code>000</code> is a 0 Ω resistor: a "wire" in component form, which lets the pick-and-place machine place it or lets you choose a route on the board. The program also self-checks the E96 table copied into the code:</p>
<div class="out">== B. Bẫy: '220' và '221' khác nhau 10 lần ==
220 =&gt; 22 ohm; 221 =&gt; 220 ohm; tỉ lệ 10 lần

== C. Kiểm bảng E96 chép trong chương trình ==
Số phần tử: 96; lệch lớn nhất so với 100*10^(i/96): 0.43%
Bảng tăng dần chặt: đúng</div>
<p>The table has exactly 96 entries, strictly increasing, and deviates at most 0.43 % from the ideal formula; that fits the "rounded table" spirit of section 3. The EIA-96 multiplier letters: <code>Z</code> = 0.001, <code>Y</code> or <code>R</code> = 0.01, <code>X</code> or <code>S</code> = 0.1, <code>A</code> = 1, <code>B</code> or <code>H</code> = 10, <code>C</code> = 100, <code>D</code> = 1000, <code>E</code> = 10 000, <code>F</code> = 100 000. You need not memorise them; just know that "two digits + one letter" means EIA-96 and look it up.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "220" on an SMD part is 22 Ω, not 220 Ω.</strong> Three digits where the last is the power of 10. A 10× error can burn out an LED or push a chip pin past its current limit (section 5 explains). How to avoid it: check against the schematic, use the decoder above, and measure with a multimeter if it matters.</p></div>

<h3>5. Choosing power: from a calculation to a real part</h3>
<p>Lesson 1.2 taught <code>P = V × I = I² × R = V² ÷ R</code> and that the through-hole resistors in a KIT usually have a 1/4 W (250 mW) rating. Here we turn that into a <strong>part-selection procedure</strong>. Review it at <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">lesson 1.2</a> if needed. A four-step procedure:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find the worst case</span><span class="lz-d">The highest supply voltage you may meet (a freshly charged battery, a varying supply), the highest temperature.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute the power</span><span class="lz-d">Pick the formula that fits your data: <code>V² ÷ R</code> when you know the voltage, <code>I² × R</code> when you know the current.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Multiply by a margin</span><span class="lz-d">Design habit: choose a rating at least twice the computed power.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick a standard rating and size</span><span class="lz-d">The nearest standard rating above (1/8, 1/4, 1/2, 1 W…); for SMD, the matching package code; check the datasheet.</span></div>
</div>
<p>The program <code>05-chon-cong-suat.c</code> runs this procedure. The function <code>pick</code> walks the table of standard ratings (the array <code>RATING</code>) and returns the smallest one that is not below <code>p × margin</code>:</p>
<pre><code class="language-c">/* các mức công suất chuẩn thường gặp (W), tăng dần */
static const double RATING[] = {0.0625, 0.1, 0.125, 0.25, 0.5, 1.0, 2.0, 3.0, 5.0};
#define NR (int)(sizeof RATING / sizeof RATING[0])

/* chọn mức nhỏ nhất &gt;= p * margin; trả -1 nếu vượt mức lớn nhất */
static double pick(double p, double margin) {
  for (int i = 0; i &lt; NR; i++) if (RATING[i] &gt;= p * margin) return RATING[i];
  return -1;
}</code></pre>
<p>Part A tries five circuits. Note the first line: the 220 Ω LED resistor normally only sees 5 V minus the LED drop, but we compute at the <em>worst case</em>: all 5 V across the resistor (for example when the LED is shorted). The last two lines are "what if": a 47 Ω or 100 Ω resistor plugged in by mistake at 5 V/12 V needs 2 W or 3 W, not the 1/4 W of a KIT.</p>
<div class="out">== A. Chọn công suất cho vài mạch quen thuộc (dự phòng gấp 2) ==
LED 220 ohm, nguồn 5 V (cả 5 V đặt lên R: mức XẤU NHẤT)
   P = V*V/R = 113.6 mW  =&gt;  cần &gt;= 227.3 mW  =&gt;  chọn 0.25 W
Kéo lên 10 kohm, nguồn 5 V, nút bấm nối GND
   P = V*V/R = 2.5 mW  =&gt;  cần &gt;= 5.0 mW  =&gt;  chọn 0.0625 W
Chia áp 1k + 1k từ pin 12 V (mỗi con chịu 6 V)
   P = V*V/R = 36.0 mW  =&gt;  cần &gt;= 72.0 mW  =&gt;  chọn 0.1 W
Điện trở 47 ohm đặt vào 5 V (dùng nhầm)
   P = V*V/R = 531.9 mW  =&gt;  cần &gt;= 1063.8 mW  =&gt;  chọn 2 W
Điện trở 100 ohm vào 12 V
   P = V*V/R = 1440.0 mW  =&gt;  cần &gt;= 2880.0 mW  =&gt;  chọn 3 W</div>
<p>Note that a 10 kΩ pull-up at 5 V dissipates only 2.5 mW: even the smallest size is plenty. Part B: a <strong>current-sense resistor</strong> (shunt, a tiny resistor in series with the load whose voltage drop tells you the current; lesson 1.5 mentioned measuring current with a small resistor):</p>
<div class="out">== B. Điện trở cảm biến dòng (shunt) 0.1 ohm: P = I*I*R tăng rất nhanh theo dòng ==
I (A) | P (W)  | mức chọn khi dự phòng gấp 2
  0.5 |  0.025 | 0.0625 W
  1.0 |  0.100 | 0.25 W
  2.0 |  0.400 | 1 W
  3.0 |  0.900 | 2 W
  5.0 |  2.500 | 5 W</div>
<p>A 0.1 Ω resistor dissipates 0.1 W at 1 A but 2.5 W at 5 A: power grows with the square of the current, so the rating needed rises very fast; at 5 A you need a dedicated power part. Parts C and D add <strong>ambient temperature</strong>: datasheets draw a <strong>derating curve</strong>, the allowed power falls when it is hot. The program uses a common assumed curve: full power up to 70 °C, falling linearly to 0 at 155 °C (an example; each part family has its own curve):</p>
<div class="out">== C. Đường giảm định mức theo nhiệt độ (ví dụ GIẢ ĐỊNH, kiểu thường gặp) ==
Giả định: giữ đủ công suất tới 70 C, giảm tuyến tính về 0 tại 155 C; định mức 0.25 W.
Nhiệt độ môi trường (C) | công suất cho phép (mW)
                     25 | 250.0
                     70 | 250.0
                     85 | 205.9
                    100 | 161.8
                    125 | 88.2
                    155 | 0.0

== D. Điện trở 220 ohm trong hộp đặt ngoài nắng nóng (giả định 100 C) cấp 7.4 V ==
P = 248.9 mW; cho phép ở 100 C = 161.8 mW =&gt; VƯỢT: dù dưới 250 mW vẫn quá tải</div>
<p>Part D: a 220 Ω resistor at 7.4 V (248.9 mW, <em>below</em> 250 mW) sitting in a box in the sun at 100 °C is allowed only 161.8 mW, so it is still overloaded. That is why "enough 1/4 W on the desk" may not be enough in a sealed plastic box on a roof.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Computing power under ideal conditions.</strong> You compute with the nominal voltage (5 V) and forget that a freshly charged battery is higher, that the box gets hot, that the resistor sits next to another heat source, or that the circuit may short. Rule: compute at the worst case, apply a margin, and read the derating curve. The maximum working voltage of the resistor is a second limit (lesson 1.2), independent of power.</p></div>
<div class="callout danger"><strong>Safety:</strong> a resistor run near its rating can get hot enough to burn a finger and melt plastic nearby. When building for real, switch off and wait until it cools before touching. Circuits with 220 V mains: do not touch them without someone who can supervise in person; only simulate, or use an isolated module. Never connect a motor or relay straight to a microcontroller pin (lessons 2.3, 3.3 and 3.4 show the right way).</div>

<h3>6. Variable resistors and potentiometers: a resistor with a knob</h3>
<p>A <strong>variable resistor</strong> is a resistor whose value you can change. The most common form is the <strong>potentiometer</strong> ("pot" for short): three pins, a resistive track with two fixed ends, and a <strong>wiper</strong> that slides along the track as you turn the knob. Think of a ruler with a slider: the slider position splits the ruler into two parts.</p>
<p>The picture above illustrates the inside of a potentiometer: an arc-shaped strip of conductive material with a terminal at each end, and a springy metal blade (the wiper) pressing on the strip and turning with the knob. The middle pin connects to the wiper. The words are in the paragraphs around it, not in the picture.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pin 1 (one end of the track)</span><span class="lz-v">connected to the supply voltage of your own microcontroller (5 V on an UNO, 3.3 V on ESP32/STM32)</span></div>
  <div class="lz-layer"><span class="lz-k">Middle pin = wiper</span><span class="lz-v">takes the output voltage, connect to an ADC pin (for example A0)</span></div>
  <div class="lz-layer"><span class="lz-k">Pin 3 (the other end of the track)</span><span class="lz-v">connected to GND</span></div>
</div>
<div class="callout danger"><strong>Match the pot supply to the chip.</strong> Power the two ends of the pot with exactly the VCC of your microcontroller: 5 V on an Arduino UNO, 3.3 V on an ESP32 or STM32. Never feed 5 V into the ADC pin of a 3.3 V board: the wiper would carry up to 5 V into a pin rated for about 3.3 V and can damage it. One more thing to expect later: an ESP32 ADC does not read the whole range up to 3.3 V unless you adjust its attenuation, so you cannot use the full travel of the knob. The ADC lesson will explain this; here it is only a heads-up.</div>
<p>Used this way, a pot is a <strong>sliding voltage divider</strong> (lesson 1.3): turning the knob changes the ratio of the two halves, so the voltage at the wiper moves smoothly from 0 V to the supply. With a 10 kΩ linear pot on 5 V: the knob in the middle gives 2.5 V, a quarter of the way gives 1.25 V. ↪ <strong>Already covered in IOT102</strong>: <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">lesson 5.1 analogRead</a> and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">lesson 6.3 servo controlled by a knob</a>. Below are real numbers from the program <code>06-chiet-ap.c</code>, including three pure functions that the Wokwi sketch in the 🔌 section reuses with the same logic (the sketch fixes the supply at 5000 mV for brevity):</p>
<pre><code class="language-c">/* ---- Hàm thuần: cùng mã dán vào sketch Wokwi ---- */
/* điện áp (mV) tại con trượt, vcc_mv = 5000 */
static uint32_t wiper_mv(uint16_t raw, uint32_t vcc_mv) { return (uint32_t)raw * vcc_mv / 1024UL; }
/* điện trở từ con trượt tới GND (ohm), suy từ raw 0..1023 và tổng điện trở của biến trở */
static uint32_t wiper_ohm(uint16_t raw, uint32_t r_pot_ohm) { return (uint32_t)((uint64_t)raw * r_pot_ohm / 1023ULL); }
/* vị trí theo phần nghìn (0..1000) */
static uint16_t position_permille(uint16_t raw) { return (uint16_t)((uint32_t)raw * 1000UL / 1023UL); }</code></pre>
<p>The function <code>wiper_mv</code> converts the ADC reading (<code>raw</code>, 0 to 1023) into millivolts; <code>wiper_ohm</code> infers the resistance from the wiper to GND; <code>position_permille</code> gives the position in thousandths. The suffix <code>UL</code> after a number (<code>5000UL</code>) says it is an unsigned long integer, so the multiplication does not overflow 16 bits on the Arduino UNO (lesson 1.2 taught this). Output:</p>
<div class="out">== A. Biến trở 10 kohm cấp 5 V: vị trí núm vặn -&gt; áp -&gt; raw ADC (hàm dùng chung với Wokwi) ==
vị trí | R (con trượt-GND) | Vout (mV) | raw | hàm wiper_mv | hàm wiper_ohm | vị trí suy ngược (‰)
   0%  |       0 ohm      |      0    |    0 |     0 mV      |      0 ohm     | 0
  10%  |    1000 ohm      |    500    |  102 |   498 mV      |    997 ohm     | 99
  25%  |    2500 ohm      |   1250    |  256 |  1250 mV      |   2502 ohm     | 250
  50%  |    5000 ohm      |   2500    |  512 |  2500 mV      |   5004 ohm     | 500
  75%  |    7500 ohm      |   3750    |  767 |  3745 mV      |   7497 ohm     | 749
 100%  |   10000 ohm      |   5000    | 1023 |  4995 mV      |  10000 ohm     | 1000</div>
<p>The values recovered by <code>wiper_mv</code> are slightly off the ideal ones (for example 3745 mV instead of 3750 mV) because the ADC has only 1024 integer steps and integer division drops the fraction. That is fine: the difference is under one step.</p>
<h4>Loading, and why 10 kΩ</h4>
<p>The ADC pin of the chip has a very high input impedance, so it hardly disturbs the pot. But what if you connect a load (an LED or another circuit) to the wiper? Part B computes a 10 kΩ pot with the knob in the middle under load:</p>
<div class="out">== B. Tải làm lệch: biến trở 10 kohm, con trượt ở GIỮA (x = 0.5), nối thêm tải R_load ==
R_load       | Vout (V) | lệch so với 2.500 V
không tải    | 2.500    | +0.000 V
  1000000 ohm | 2.494    | -0.006 V
   100000 ohm | 2.439    | -0.061 V
    10000 ohm | 2.000    | -0.500 V
     1000 ohm | 0.714    | -1.786 V
      100 ohm | 0.096    | -2.404 V</div>
<p>A 1 MΩ load is practically invisible (6 mV off); a 10 kΩ load drops the voltage from 2.5 V to 2.0 V; a 100 Ω load pulls the wiper almost to ground. Rule: the load on the wiper should be many times larger than the pot (at least a few tens of times). Part C compares total resistances:</p>
<div class="out">== C. Chọn tổng điện trở biến trở: dòng tiêu thụ liên tục và trở nguồn nhìn từ ADC ==
Trở nguồn lớn nhất nhìn từ con trượt (ở giữa) = R_pot / 4. Khuyến nghị của datasheet ATmega328P: nguồn tín hiệu ADC khoảng 10 kohm hoặc nhỏ hơn.
R_pot    | dòng qua biến trở (5 V) | công suất | trở nguồn lớn nhất (R/4)
   1000  |    5.000 mA            |  25.00 mW |      250 ohm
  10000  |    0.500 mA            |   2.50 mW |     2500 ohm
  50000  |    0.100 mA            |   0.50 mW |    12500 ohm
 100000  |    0.050 mA            |   0.25 mW |    25000 ohm
1000000  |    0.005 mA            |   0.03 mW |   250000 ohm</div>
<p>A 1 kΩ pot burns 5 mA continuously just sitting there; a 1 MΩ pot saves current but the signal source is too "weak" (largest source resistance 250 kΩ) and the ADC reads poorly: the ATmega328P datasheet recommends a signal source for the ADC of about 10 kΩ or less. <strong>10 kΩ</strong> is the familiar balance point: 0.5 mA current, largest source resistance 2.5 kΩ.</p>
<h4>Relatives of the potentiometer</h4>
<ul>
  <li><strong>Rheostat (two-pin variable resistor)</strong>: uses only the wiper and one end, as an adjustable resistor (for example to set brightness). Tie the wiper to one end so it is never left floating.</li>
  <li><strong>Trimmer (trimpot)</strong>: small, turned with a screwdriver, set once during calibration (for example the contrast of an LCD 1602 in IOT102 lesson 6.6).</li>
  <li><strong>Taper</strong>: <em>linear</em> (resistance changes evenly with angle) versus <em>logarithmic</em> (changes slowly at first and fast near the end, good for volume because the ear is logarithmic). Labels on pots often use a letter (A, B…) with a kΩ number, but the meaning of the letter differs between manufacturers: read the datasheet. For ADC and robotics you usually want linear.</li>
  <li><strong>Digital potentiometer</strong>: a chip whose wiper position is set by a command over SPI/I2C instead of by hand (communication lessons later in the course).</li>
  <li><strong>Resistors that change with the environment</strong>: the light-dependent resistor (LDR) changes with light (IOT102 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-quang-tro">lesson 5.2</a>), the thermistor changes with temperature; both are read with a voltage divider too. Thermistors are not taught in IOT102 5.2 (that lesson covers only the LDR); temperature sensing comes in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">lesson 9.1</a> of this course.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Using a pot as the LED current-limiting resistor with no fixed resistor beside it.</strong> When you turn the knob to nearly 0 Ω, no resistor limits the current through the LED (and the chip pin) any more: the LED or the pin can be destroyed at once. Always add a fixed resistor (for example 220 Ω) in series so that the knob at full travel is still safe. Conversely, if the wiper is open (poor contact, or you pulled the ADC wire), pin A0 floats and the readings jump around.</p></div>
<p>A pot is a <em>mechanical</em> part: the wiper wears with many turns, dust causes poor contact, and you can hear "scratchy noise" in the signal while turning. For a robot's long-lived angle sensor people use a non-contact angle sensor; but for learning and experiments, the pot is the cheapest way to feed an analog value into a chip.</p>

<h3>7. Inside the chip: SMD bodies, resistors on silicon, and the ATmega328P pull-up</h3>
<p><strong>Inside an SMD resistor.</strong> A common SMD resistor (thick-film type) is typically built from a ceramic base, a layer of resistive film printed on it, two metal end terminals for soldering, and a protective coating. The value is brought to the target by cutting a small slot in the film with a laser (laser trimming): the more it is cut, the longer and narrower the current path, and the higher the resistance. This is how the factory squeezes the tolerance to ± 1 % or ± 5 %.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Protective coating</span><span class="lz-v">usually glass or plastic, blocks dust and moisture; the printed code goes on this side</span></div>
  <div class="lz-layer"><span class="lz-k">Resistive film</span><span class="lz-v">laser-cut to the required value</span></div>
  <div class="lz-layer"><span class="lz-k">Ceramic base</span><span class="lz-v">insulates and conducts heat to the copper pad</span></div>
  <div class="lz-layer"><span class="lz-k">Two end terminals</span><span class="lz-v">metal ends for soldering onto the board</span></div>
</div>
<p><strong>On a silicon chip.</strong> Lesson 0.1 showed a chip being built from layers of material; a resistor on a chip is also a <em>strip of material</em>, the same idea as lesson 1.1 ("a long, thin wire has high resistance"). The chip designer's formula: <code>R = Rs × (length ÷ width)</code>, where <code>Rs</code> (sheet resistance) is measured in "ohms per square". Example with an assumed Rs = 100 Ω per square and a strip 1 µm wide (illustrative, not the figures of any chip):</p>
<div class="out">== C. Điện trở trong chip là một dải vật liệu: R = Rs * (dài / rộng) ==
Giả định ví dụ: điện trở bề mặt Rs = 100 ohm/vuông; bề rộng dải W = 1 um (con số minh hoạ, KHÔNG phải thông số của chip nào).
chiều dài (um) | số 'ô vuông' (L/W) | R (ohm) | diện tích dải (um2)
             1 |                  1 |     100 | 1
            10 |                 10 |    1000 | 10
           100 |                100 |   10000 | 100
           500 |                500 |   50000 | 500
          1000 |               1000 |  100000 | 1000
Muốn 100 kohm cần 1000 ô vuông: một dải dài 1000 um mà rộng 1 um. Transistor chiếm chỗ ít hơn nhiều, nên chip thích dùng ít điện trở lớn.</div>
<p>For 100 kΩ you must chain 1000 squares: a strip a thousand times longer than it is wide. A transistor takes far less room, so chip designers avoid large resistors where they can. That is why a chip holds billions of transistors but few resistors; and in many cases a chip uses a transistor to play the part of a resistor.</p>
<p><strong>The internal pull-up resistor.</strong> The ATmega328P has a built-in pull-up resistor on every I/O pin, in the range 20 kΩ to 50 kΩ according to the Electrical Characteristics section of the datasheet. You turn it on with bit operations on two registers. A quick explanation of the syntax: <code>1 &lt;&lt; 2</code> builds a number with only bit 2 set (binary <code>00000100</code>); <code>x |= mask</code> sets the bits in the mask to 1; <code>x &amp;= ~mask</code> clears those bits to 0 (the <code>~</code> flips every bit). <code>DDRD</code> (Data Direction Register D: direction of the port D pins, bit 0 = input, bit 1 = output) and <code>PORTD</code> (when the pin is an input, a 1 turns on the pull-up) work like a <em>panel of switches on a wall</em>, each switch a bit. On a real chip they sit at fixed addresses and are declared <code>volatile</code> (telling the compiler: this value can change outside the program, never skip a read). Here we simulate them with ordinary variables:</p>
<div class="out">== A. Bật điện trở kéo lên nội của D2 bằng hai dòng thao tác bit ==
DDRD  ban đầu = 00000000
PORTD ban đầu = 00000000
Chưa cấu hình, nhả nút: pin D2 = -1 (-1 nghĩa là chân nổi, không xác định)
DDRD  sau    = 00000000
PORTD sau    = 00000100
Nhả nút: pin D2 = 1
Bấm nút: pin D2 = 0

== B. Dòng qua điện trở kéo lên khi nút bị giữ ==
Datasheet ATmega328P ghi điện trở kéo lên nội trong khoảng 20 kohm đến 50 kohm (mục Electrical Characteristics).
Rpu nhỏ nhất = 20000 ohm: dòng = 5/R = 250 uA
Rpu giữa   = 35000 ohm: dòng = 5/R = 143 uA
Rpu lớn nhất = 50000 ohm: dòng = 5/R = 100 uA
So với kéo lên ngoài 10 kohm: dòng = 500 uA (gấp 5.0 lần pull-up nội 50 kohm)</div>
<p>Before configuration, the pin floats (undefined). After the two bit operations the register <code>PORTD</code> becomes <code>00000100</code>: bit 2 is on, the internal pull-up ties pin D2 up to 5 V; with the button released you read 1, with the button pressed (pin tied to GND) you read 0. The current through the resistor while the button is held: 100 to 250 µA, less than the 500 µA of an external 10 kΩ (5 times more than the 50 kΩ case). This is exactly what Arduino's <code>pinMode(2, INPUT_PULLUP)</code> does at register level. Lessons 5.2 and 5.3 will explain registers in more depth.</p>

<h3>8. Two situations to remember: misreading and overload</h3>
<p><strong>Hypothetical situation 1 (team project).</strong> Your group wires 4 status LEDs; one member reads the resistor "red-red-orange" as 220 Ω (it is really 22 kΩ because the third band is orange, × 1 k). The LED glows so dimly that it looks broken. The whole team spends half a session checking the source code. The real current is only 1/100 of the intended one (22 kΩ is exactly 100 times 220 Ω). How to prevent it: read with the table in section 1, cross-check with a multimeter, and label the parts box.</p>
<p><strong>Hypothetical situation 2 (battery device).</strong> On the bench, a 0.1 Ω current-sense resistor handles 1 A fine. After a motor is added, the peak current reaches a few amperes; power grows with the square of the current (the table in section 5) and the resistor gets hot enough to melt the coating on the circuit board. How to prevent it: compute at the peak current, apply a margin, choose a larger size or a dedicated type.</p>
<p><strong>Supply chain.</strong> During the 2020–2023 chip shortage (see lesson 0.1), many design teams had to swap in substitute parts because the original part was out of stock. A design principle that follows: choose common values (E12/E24), common sizes, and list more than one source in the bill of materials. This is general industry practice, not specific to resistors.</p>
<p><strong>Related knowledge.</strong> Capacitors pair with resistors to make the RC time constant (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>); the LED current-limiting resistor is computed in detail in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">lesson 2.4</a>; how to read resistor specs in a datasheet is in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">lesson 2.5</a>; the voltage divider and loading are in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>; measuring resistance with a multimeter is in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">lesson 1.5</a>.</p>

<h3>Run it step by step</h3>
<p>Mac/Linux machines usually have <code>cc</code> already (on a Mac, if not, type <code>cc --version</code> and follow the prompt to install the command-line tools). On Windows use WSL (Ubuntu) or install gcc through MSYS2. From the course root folder:</p>
<pre><code class="language-bash">cd chay/emb-2-1-dien-tro
# compile and run the seven C programs
for n in 01-vach-mau 02-sai-so 03-day-e 04-ma-smd 05-chon-cong-suat 06-chiet-ap 07-ben-trong-chip; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: xong, $(wc -l &lt; "$n.txt") dòng"
done
cat 01-vach-mau.txt</code></pre>
<p>You get seven <code>.txt</code> files matching the outputs in this lesson. Change numbers in the code (colours, values, tolerances) and guess the result before running it again.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments, no hardware needed. <strong>Wokwi</strong> runs a new project without logging in (an account is only needed to save or share). If you want to follow the lab at school, you can rebuild these in Tinkercad Circuits (a free Autodesk account, which you create yourself): the resistor in Tinkercad has a value box, and its drawn colour bands usually change with it (compare with the table in section 1).</p>
<p><strong>A. Falstad — see tolerance shift the midpoint of a divider.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs immediately, no account). Build a 5 V source in series with two resistors to Ground (you did this in lesson 1.3).</p>
<table><thead><tr><th>Part</th><th>Value</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>DC source</td><td>5 V</td><td>⇒</td><td>(+) terminal to R1; (−) terminal to Ground</td></tr>
<tr><td>R1</td><td>10 kΩ</td><td>⇒</td><td>one end to (+); the other end to the middle node</td></tr>
<tr><td>R2</td><td>10 kΩ</td><td>⇒</td><td>one end to the middle node; the other end to Ground</td></tr>
</tbody></table>
<p><strong>You will see:</strong> hover over the middle node, the voltage is about 2.5 V. Now right-click R1, choose Edit, set 10.5 kΩ, then set R2 to 9.5 kΩ (exactly the ± 5 % worst case from section 2): the middle-node voltage drops to about 2.375 V, matching the "5.0 %" line of <code>02-sai-so.txt</code> (2375 mV). Try 10.1 kΩ and 9.9 kΩ (± 1 %): the result is about 2.475 V. Falstad also has a potentiometer (the Draw menu, passive components group; if you cannot find it, use two resistors totalling 10 kΩ and shift the ratio: R1 = 7.5 kΩ on top and R2 = 2.5 kΩ below give 1.25 V at the middle node).</p>
<p><strong>B. Wokwi — read a potentiometer on A0.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add a Potentiometer and wire it:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>VCC</td><td>⇒</td><td>5V of the Arduino UNO</td></tr>
<tr><td>Potentiometer</td><td>GND</td><td>⇒</td><td>GND of the Arduino UNO</td></tr>
<tr><td>Potentiometer</td><td>SIG (wiper)</td><td>⇒</td><td>A0 of the Arduino UNO</td></tr>
</tbody></table>
<p>Delete the sample sketch, paste the code below into <code>sketch.ino</code> and press run (▶). Set <code>R_POT_OHM</code> to the value of the pot you chose (open the part's properties to see it). The first three functions share their logic with the functions in <code>06-chiet-ap.c</code>:</p>
<pre><code class="language-cpp">// Đọc chiết áp trên A0: raw, mV, điện trở con trượt, vị trí
const unsigned long R_POT_OHM = 10000;   // đặt đúng tổng điện trở chiết áp của bạn

static unsigned long wiper_mv(unsigned int raw)  { return (unsigned long)raw * 5000UL / 1024UL; }
static unsigned long wiper_ohm(unsigned int raw) { return (unsigned long)raw * R_POT_OHM / 1023UL; }
static unsigned int  position_permille(unsigned int raw) { return (unsigned int)((unsigned long)raw * 1000UL / 1023UL); }

void setup() {
  Serial.begin(9600);
}

void loop() {
  unsigned int raw = analogRead(A0);   // 0..1023
  Serial.print("raw=");   Serial.print(raw);
  Serial.print("  mV=");  Serial.print(wiper_mv(raw));
  Serial.print("  ohm="); Serial.print(wiper_ohm(raw));
  Serial.print("  pos="); Serial.print(position_permille(raw)); Serial.println(" permille");
  delay(500);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic matches the three functions and the table of the demo <code>06-chiet-ap.c</code> above.) <strong>You will see:</strong> the Serial Monitor prints one line every half second. With the knob in the middle, <code>raw</code> is about 512 and <code>mV</code> about 2500; turn it fully one way and <code>raw</code> heads toward 0 or 1023. Try setting <code>R_POT_OHM</code> wrongly (say 100000 while the real pot is 10 kΩ): the <code>ohm</code> column is off by 10× but <code>mV</code> stays right, because the voltage does not depend on the value you declare in code.</p>
<p><strong>C. Wokwi — turn on the internal pull-up through registers.</strong> A new Arduino UNO project, add a Pushbutton:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Pushbutton</td><td>one pin (for example 1.l)</td><td>⇒</td><td>pin D2 of the Arduino UNO</td></tr>
<tr><td>Pushbutton</td><td>the pin on the opposite side (for example 2.r)</td><td>⇒</td><td>GND of the Arduino UNO</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Điện trở kéo lên nội bật bằng thanh ghi (giống 07-ben-trong-chip.c)
void setup() {
  Serial.begin(9600);
  DDRD  &amp;= ~(1 &lt;&lt; PD2);   // bit PD2 = 0: chân D2 là đầu vào
  PORTD |=  (1 &lt;&lt; PD2);   // bit PD2 = 1: bật điện trở kéo lên nội
}

void loop() {
  uint8_t level = (PIND &gt;&gt; PD2) &amp; 1;   // đọc mức thật của chân D2
  Serial.println(level ? "nha nut (1)" : "bam nut (0)");
  delay(300);
}</code></pre>
<p><code>PIND</code> is the register that holds the voltage level currently present on the port D pins (<code>PORTD</code> is what you <em>write</em>, <code>PIND</code> is what you <em>read</em>). <code>PD2</code> is a ready-made name for bit 2, that is pin D2 (it equals the number 2). So <code>(PIND &gt;&gt; PD2) &amp; 1</code> shifts bit 2 down to position 0, then keeps only that bit: the result is 1 when D2 is high and 0 when it is low.</p>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic matches part A of the demo <code>07-ben-trong-chip.c</code>.) <strong>You will see:</strong> with the button untouched, Serial prints "nha nut (1)"; hold the button and it prints "bam nut (0)". Delete only the line <code>PORTD |= …</code> and run again: with the button untouched the reading is erratic or unstable because the pin floats, just like the "-1" line of the demo.</p>
<div class="callout danger"><strong>Electrical safety:</strong> every circuit above uses only 5 V from USB or the simulator. If you build for real: (1) never touch 220 V mains without someone supervising in person; only simulate, or use an isolated relay module; (2) LiPo batteries: never short the two terminals, use a pack with a protection circuit; (3) static electricity: touch a grounded metal object before handling chips; (4) never connect a motor or relay straight to a microcontroller pin.</div>

<h3>How it is done at a company</h3>
<p>At a hardware/firmware/IoT company, the ideas in this lesson become concrete routines:</p>
<ul>
  <li><strong>Bill of materials (BOM)</strong>: each resistor has a reference (R1, R2…), a value, a tolerance, a power rating, a size and the manufacturer part number. The pick-and-place machine reads the BOM, not the colour bands, so one wrong BOM line means a whole batch of wrong boards.</li>
  <li><strong>Schematic review</strong>: colleagues go through each resistor asking "what is the power at the highest voltage?", "does the tolerance throw the divider into the ADC off too far?". Worst-case analysis, and sometimes a statistical simulation (Monte Carlo: run many times with random values inside the tolerance).</li>
  <li><strong>The company's own derating rules</strong>: many places require parts to be used only up to a fraction of the rating; automotive and industrial work also require passive parts to meet their own qualification standard (for example the AEC-Q200 family for automotive passive components).</li>
  <li><strong>Accurate current measurement</strong>: use a shunt resistor with small tolerance and a low temperature coefficient, and a four-wire (Kelvin) connection so the measured voltage does not include the resistance of the wires.</li>
  <li><strong>The hardware–firmware contract</strong>: constants in code (for example <code>R_POT_OHM</code>, the divider ratio for battery measurement) must match the BOM; changing a resistor on the board and forgetting to update the code is a very common cause of measurement bugs.</li>
  <li><strong>Supply chain</strong>: avoid rare values, record a second source, and check incoming parts by measuring samples.</li>
</ul>
<h3>Interviewers will ask</h3>
<ol>
  <li><strong>"What is a resistor with orange-orange-brown-gold bands, and what is its tolerance?"</strong><br /><em>Short answer:</em> orange = 3, orange = 3, brown = × 10, so 330 Ω; gold = ± 5 %, so the real value lies between about 313.5 and 346.5 Ω.</li>
  <li><strong>"Why do resistors come in values like 2.2 k and 4.7 k and not 2 k and 5 k?"</strong><br /><em>Short answer:</em> because of the E series (IEC 60063): values are spaced by a constant ratio so that the tolerance ranges of two neighbours nearly touch (E12 pairs with ± 10 %, E24 with ± 5 %, E96 with ± 1 %); and the series is an agreed table, not a rounding formula.</li>
  <li><strong>"A 10 k/10 k divider into a 10-bit ADC with ± 5 % resistors: how far off can it be?"</strong><br /><em>Short answer:</em> in the worst case about ± 125 mV (about ± 25 ADC steps); to do better use ± 1 % parts or calibrate in software.</li>
  <li><strong>"What value of potentiometer should you choose for an ADC, and why?"</strong><br /><em>Short answer:</em> about 10 kΩ: the current is small enough (0.5 mA at 5 V) and the largest source resistance is about 2.5 kΩ, under the roughly 10 kΩ that the ATmega328P datasheet recommends for the ADC's signal source.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all seven programs as in "Run it step by step". Open <code>01-vach-mau.txt</code> and find the brown-black-orange-gold resistor: its value and tolerance range?</li>
  <li>Open <code>01-vach-mau.c</code> and add a 4-band green-blue-red-gold resistor (<code>const char *a7[] = {"luc","lam","do","kim"}; decode(4, a7);</code>) right after the line that calls <code>decode(4, a6)</code>, then compile and run again.</li>
  <li>Open <code>04-ma-smd.c</code>, add the code <code>"334"</code> to the array <code>codes</code> and raise the loop count from 13 to 14. Guess the value first, then run it.</li>
  <li>Open <code>02-sai-so.c</code>, change <code>rn = 220.0</code> to <code>330.0</code> in scenario A, run again and read the ± 5 % line.</li>
  <li>On Falstad (🔌 A) build the 10 k/10 k divider, set R1 = 10.5 k and R2 = 9.5 k and read the middle-node voltage. On Wokwi (🔌 B) put the knob in the middle and read <code>raw</code>.</li>
</ol>
<p><strong>Done when:</strong> (1) <code>01-vach-mau.txt</code> shows brown-black-orange-gold as 10 kohm, range 9500.0 to 10500.0 ohm; (2) the new line from step 2 prints 5.6 kohm ± 5 %, range 5320.0 to 5880.0 ohm; (3) the code 334 decodes to 330 kohm; (4) with 330 Ω ± 5 % the LED current lies from about 8.66 to 9.57 mA (nominal 9.09 mA); (5) Falstad gives about 2.375 V and Wokwi gives <code>raw</code> of about 512 with the knob in the middle.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resistor</span><span class="v">a component that resists current flow; unit the ohm (Ω)</span></div>
  <div class="kv"><span class="k">Tolerance</span><span class="v">the allowed deviation of the real value from the stated value, for example ± 5 %</span></div>
  <div class="kv"><span class="k">E series</span><span class="v">the standard value series E6, E12, E24, E96 from IEC 60063</span></div>
  <div class="kv"><span class="k">SMD</span><span class="v">surface-mount device; no through-hole leads, soldered onto the surface of the board</span></div>
  <div class="kv"><span class="k">Power rating</span><span class="v">the largest power allowed continuously; falls when the environment is hot (derating)</span></div>
  <div class="kv"><span class="k">TCR</span><span class="v">temperature coefficient of resistance, measured in ppm/K</span></div>
  <div class="kv"><span class="k">Potentiometer</span><span class="v">a three-pin variable resistor used as a sliding voltage divider; the slider is the wiper</span></div>
  <div class="kv"><span class="k">Pull-up resistor</span><span class="v">a resistor tying a pin to the supply so the default level is 1; the ATmega328P has built-in ones of 20–50 kΩ</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Colour bands: black to white are 0 to 9; 4 bands = two digits + multiplier + tolerance, 5 bands add one digit; gold/silver marks the tolerance end; when in doubt, measure.</li>
  <li>Tolerance is a range: ± 5 % is enough for an LED, but moves a divider midpoint by up to ± 25 ADC steps; measuring circuits need ± 1 % or better.</li>
  <li>The E12/E24/E96 series are agreed tables (not formulas); design with common values so parts are easy to buy.</li>
  <li>SMD: 3/4-digit codes (the last digit is a power of 10), the letter R is the decimal point, EIA-96 is two digits + one letter; "220" is 22 Ω, not 220 Ω; smaller means lower power.</li>
  <li>Choosing power: compute at the worst case, apply a 2× margin, pick a standard rating, and read the temperature derating curve.</li>
  <li>A potentiometer is a sliding voltage divider: choose about 10 kΩ for an ADC, keep the wiper load much larger than the pot, and always keep a fixed current-limiting resistor when feeding an LED.</li>
</ul>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P — product page and datasheet (Microchip)</span><span class="lc-sub">Find the Electrical Characteristics section for the internal pull-up and the ADC section for the source-impedance recommendation.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">An illustrated tutorial on the voltage divider, the basis of the potentiometer and of sensor bridges.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Rebuild the divider and change the resistor values to watch tolerance at work, right in the browser.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Documentation of the simulated parts (potentiometer, pushbutton, resistor) and how to read the Serial Monitor.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Điện trở</span>
<h2>Điện trở: đọc đúng giá trị, hiểu sai số và chọn đủ công suất</h2>
<p class="lead">Điện trở là linh kiện bạn dùng nhiều nhất trong mọi mạch, nhưng cũng là linh kiện dễ đọc sai và chọn sai nhất. Bài này dạy bốn việc: đọc vạch màu và mã trên điện trở dán (SMD); hiểu vì sao giá trị chỉ có những con số "lạ" như 2,2 k hay 4,7 k (dãy E12); biết sai số ảnh hưởng thế nào tới một phép đo bằng chân ADC; chọn công suất đủ dùng; và dùng biến trở, chiết áp như một núm vặn đưa điện áp vào chip. Mọi con số tính ra đều từ chương trình chạy thật.</p>

<h3>0. Điện trở nằm ở đâu trong mọi mạch bạn từng lắp</h3>
<p>Ở bài 1.1 bạn đã gặp <strong>điện trở</strong> (resistor) như một đoạn ống hẹp trong đường nước: ống càng hẹp, cùng một áp lực chỉ đẩy qua được ít nước. Bài 1.2 cho bạn công thức <code>V = I × R</code> và <code>P = V × I</code>; bài 1.3 cho cầu chia áp. Bài này đi từ "công thức" sang <em>vật thật cầm trên tay</em>: chiếc điện trở nhỏ xíu có mấy vạch màu, một con số in li ti, và những con số bạn cần tra trước khi cắm vào mạch.</p>
<p>↪ <strong>Đã học ở IOT102 3.2</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Đọc hiểu linh kiện trong bộ KIT</a>): bảng màu rút gọn, ví dụ đỏ-đỏ-nâu-nhũ vàng = 220 Ω. Ở đây ta đi sâu hơn: 5 vạch, mã SMD, vì sao giá trị chỉ có vài chục con số, sai số làm lệch một phép đo bao nhiêu LSB của ADC, công suất định mức theo kích thước, và điện trở bên trong chip.</p>
<p><strong>Tình huống thật.</strong> Mượn bộ KIT Arduino ở thư viện FPTU, bạn đổ cả hộp linh kiện ra bàn: hàng chục điện trở trông giống nhau, chỉ khác dải màu. Chọn nhầm một con 22 kΩ thay cho 220 Ω thì đèn LED chỉ sáng mờ mờ rồi bạn đi tìm lỗi... trong mã. Biết đọc đúng ngay từ đầu tiết kiệm cả buổi lab.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Giá trị là bao nhiêu?</span><span class="lz-d">Đọc vạch màu (cắm lỗ) hoặc mã số (dán SMD), rồi kiểm lại bằng đồng hồ vạn năng (bài 1.5).</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Sai số bao nhiêu?</span><span class="lz-d">±5 % hay ±1 %: quyết định mạch đo có đủ chính xác không.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Chịu được bao nhiêu công suất?</span><span class="lz-d">Tính P ở trường hợp xấu nhất rồi chọn mức định mức có dư.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Cố định hay vặn được?</span><span class="lz-d">Điện trở cố định, biến trở, chiết áp: cùng một bản chất, khác cách dùng.</span></div>
</div>

<h3>1. Đọc vạch màu: bốn vạch, năm vạch</h3>
<p>Điện trở cắm lỗ (through-hole: chân dài cắm xuyên bảng mạch hoặc breadboard) quá nhỏ để in số, nên nhà sản xuất vẽ <strong>vạch màu</strong> (colour bands) quanh thân. Cách mã hoá là một quy ước quốc tế (chuẩn IEC 60062): mỗi màu ứng với một chữ số, một hệ số nhân hoặc một mức sai số.</p>
<table>
  <thead><tr><th>Màu</th><th>Chữ số</th><th>Hệ số nhân</th><th>Sai số</th></tr></thead>
  <tbody>
    <tr><td>Đen (black)</td><td>0</td><td>× 1</td><td>—</td></tr>
    <tr><td>Nâu (brown)</td><td>1</td><td>× 10</td><td>± 1 %</td></tr>
    <tr><td>Đỏ (red)</td><td>2</td><td>× 100</td><td>± 2 %</td></tr>
    <tr><td>Cam (orange)</td><td>3</td><td>× 1 k</td><td>—</td></tr>
    <tr><td>Vàng (yellow)</td><td>4</td><td>× 10 k</td><td>—</td></tr>
    <tr><td>Xanh lá, "lục" (green)</td><td>5</td><td>× 100 k</td><td>± 0,5 %</td></tr>
    <tr><td>Xanh dương, "lam" (blue)</td><td>6</td><td>× 1 M</td><td>± 0,25 %</td></tr>
    <tr><td>Tím (violet)</td><td>7</td><td>× 10 M</td><td>± 0,1 %</td></tr>
    <tr><td>Xám (grey)</td><td>8</td><td>× 100 M (hiếm)</td><td>± 0,05 %</td></tr>
    <tr><td>Trắng (white)</td><td>9</td><td>× 1 G (hiếm)</td><td>—</td></tr>
    <tr><td>Nhũ vàng (gold)</td><td>—</td><td>× 0,1</td><td>± 5 %</td></tr>
    <tr><td>Nhũ bạc (silver)</td><td>—</td><td>× 0,01</td><td>± 10 %</td></tr>
  </tbody>
</table>
<p>Thứ tự cần thuộc lòng: <strong>đen, nâu, đỏ, cam, vàng, lục, lam, tím, xám, trắng</strong> ứng với 0, 1, 2… 9. Học thuộc một lần, dùng cả đời (đọc to vài lần cho thành nhịp).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">4 vạch · vạch 1</span><span class="lz-t">Chữ số thứ nhất</span><span class="lz-d">Ví dụ đỏ = 2.</span></div>
  <div class="lz-step"><span class="lz-k">4 vạch · vạch 2</span><span class="lz-t">Chữ số thứ hai</span><span class="lz-d">Ví dụ đỏ = 2, ghép lại thành 22.</span></div>
  <div class="lz-step"><span class="lz-k">4 vạch · vạch 3</span><span class="lz-t">Hệ số nhân</span><span class="lz-d">Nâu = × 10, nên 22 × 10 = 220 Ω.</span></div>
  <div class="lz-step"><span class="lz-k">4 vạch · vạch 4</span><span class="lz-t">Sai số</span><span class="lz-d">Nhũ vàng = ± 5 %.</span></div>
</div>
<p>Điện trở <strong>5 vạch</strong> (hay gặp ở loại chính xác ± 1 %) thêm một chữ số: <em>ba chữ số, hệ số nhân, sai số</em>. Có loại <strong>6 vạch</strong> với vạch cuối là <em>hệ số nhiệt</em> (giá trị đổi bao nhiêu khi nhiệt độ đổi); phần đó đọc ở mục 2. Để chắc chắn, hãy xem chương trình <code>01-vach-mau.c</code>: nó chứa đúng bảng trên dưới dạng mã C (không dấu để dễ gõ: <code>luc</code> là xanh lá, <code>lam</code> là xanh dương, <code>kim</code> là nhũ vàng, <code>bac</code> là nhũ bạc).</p>
<pre><code class="language-c">/* Bảng màu theo quy ước IEC 60062: chỉ số = chữ số */
static const char *COLOR[10] = {"den","nau","do","cam","vang","luc","lam","tim","xam","trang"};

/* mã màu -&gt; chữ số (0..9), hoặc -1 nếu không phải màu chữ số */
static int digit_of(const char *c) {
  for (int i = 0; i &lt; 10; i++) if (strcmp(COLOR[i], c) == 0) return i;
  return -1;
}
/* hệ số nhân: chữ số 0..9 là 10^n; vàng kim = 0.1; bạc = 0.01 */
static double mult_of(const char *c) {
  int d = digit_of(c);
  if (d &gt;= 0) return pow(10.0, d);
  if (strcmp(c, "kim") == 0)  return 0.1;
  if (strcmp(c, "bac") == 0)  return 0.01;
  return -1;
}
/* sai số (%) theo màu */
static double tol_of(const char *c) {
  if (!strcmp(c,"nau"))  return 1.0;
  if (!strcmp(c,"do"))   return 2.0;
  if (!strcmp(c,"luc"))  return 0.5;
  if (!strcmp(c,"lam"))  return 0.25;
  if (!strcmp(c,"tim"))  return 0.1;
  if (!strcmp(c,"xam"))  return 0.05;
  if (!strcmp(c,"kim"))  return 5.0;
  if (!strcmp(c,"bac"))  return 10.0;
  return -1;
}</code></pre>
<p>Đọc kỹ ba hàm. <code>digit_of</code> tra chữ số từ tên màu bằng cách so sánh với mảng <code>COLOR</code> (chỉ số mảng chính là chữ số). <code>mult_of</code> lấy <code>10^chữ_số</code> (10 mũ chữ số) với màu thường, và dành hai ngoại lệ cho nhũ vàng (0,1) và nhũ bạc (0,01). <code>tol_of</code> trả sai số theo bảng. Hàm <code>pow(10.0, d)</code> tính luỹ thừa 10 (cần <code>-lm</code> khi biên dịch). Chạy sáu điện trở 4 vạch và ba điện trở 5 vạch:</p>
<div class="out">== Giải mã vạch màu: 4 vạch (chữ số, chữ số, hệ số nhân, sai số) ==
do-do-nau-kim  =&gt;  220 ohm  +/-5%  (khoang 209.0 .. 231.0 ohm)
nau-den-cam-kim  =&gt;  10 kohm  +/-5%  (khoang 9500.0 .. 10500.0 ohm)
vang-tim-do-kim  =&gt;  4.7 kohm  +/-5%  (khoang 4465.0 .. 4935.0 ohm)
nau-den-luc-bac  =&gt;  1 Mohm  +/-10%  (khoang 900000.0 .. 1100000.0 ohm)
cam-cam-kim-kim  =&gt;  3.3 ohm  +/-5%  (khoang 3.1 .. 3.5 ohm)
xam-do-den-kim  =&gt;  82 ohm  +/-5%  (khoang 77.9 .. 86.1 ohm)

== Giải mã 5 vạch (ba chữ số, hệ số nhân, sai số) ==
do-do-den-den-nau  =&gt;  220 ohm  +/-1%  (khoang 217.8 .. 222.2 ohm)
nau-den-den-do-nau  =&gt;  10 kohm  +/-1%  (khoang 9900.0 .. 10100.0 ohm)
vang-tim-den-nau-nau  =&gt;  4.7 kohm  +/-1%  (khoang 4653.0 .. 4747.0 ohm)</div>
<p>Hai dòng đầu đã quen: đỏ-đỏ-nâu-nhũ vàng = 220 Ω ± 5 % (khoảng 209 đến 231 Ω), và nâu-đen-cam-nhũ vàng = 10 kΩ. Hãy chú ý <strong>hàng thứ ba của 5 vạch</strong>: vàng-tím-đen-nâu-nâu cho 4,7 kΩ ± 1 % nhưng khoảng giá trị chỉ còn 4653 đến 4747 Ω, hẹp hơn nhiều so với loại ± 5 % ở dòng 4 vạch tương ứng (4465 đến 4935 Ω).</p>
<h4>Tìm đúng chiều đọc</h4>
<p>Vạch nào là vạch đầu tiên? Ba dấu hiệu, theo thứ tự tin cậy: (1) <strong>nhũ vàng hoặc nhũ bạc luôn là vạch sai số, nằm cuối</strong>, nên nếu thấy nhũ ở một đầu thì đầu đối diện là vạch 1; (2) vạch đầu thường nằm <strong>sát mép thân</strong> hơn vạch cuối, vạch sai số thường cách các vạch kia một khoảng hơi lớn hơn; (3) khi vẫn không chắc, <strong>đo bằng đồng hồ vạn năng</strong> (bài 1.5; nhớ đo khi điện trở đã rút khỏi mạch và tắt nguồn). Điện trở 1 % thường không có nhũ ở cuối, nên dấu hiệu (1) không dùng được: hai phép đọc xuôi và ngược cho hai giá trị khác nhau, và chỉ phép đo mới trả lời chắc chắn.</p>
<div class="out">== Nhầm chiều đọc: cùng một điện trở, đọc ngược thành giá trị khác ==
Điện trở 5 vạch thật: nâu-đen-đen-nâu-nâu (1 kohm, 1%). Đọc đúng chiều:
nau-den-den-nau-nau  =&gt;  1 kohm  +/-1%  (khoang 990.0 .. 1010.0 ohm)
Đọc ngược từ đầu bên kia (nâu-nâu-đen-đen-nâu): ra giá trị hoàn toàn khác:
nau-nau-den-den-nau  =&gt;  110 ohm  +/-1%  (khoang 108.9 .. 111.1 ohm)
Điện trở 4 vạch thật: nâu-đen-cam-nhũ vàng (10 kohm). Đọc ngược bắt đầu bằng nhũ vàng:
nhũ vàng KHÔNG phải màu chữ số =&gt; biết ngay đang cầm ngược (vạch sai số luôn ở một đầu).</div>
<p>Ví dụ trên cho thấy một con 1 kΩ 5 vạch đọc ngược thành 110 Ω: nếu bạn đọc nhầm, LED trong mạch 5 V của bạn nhận dòng gấp khoảng chín lần (so với khi đọc đúng), vì 1000 ÷ 110 xấp xỉ 9. Với điện trở 4 vạch thì ít nhầm hơn, vì nhũ vàng không phải màu chữ số nên người đọc biết ngay mình cầm ngược.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc ngược chiều và nhầm màu trong ánh sáng yếu.</strong> Nâu, đỏ và cam dễ lẫn nhau dưới đèn vàng; tím, xám và xanh dương cũng vậy; người bị mù màu có thể không phân biệt nổi đỏ với nâu hoặc lục. Cách tránh: (1) đọc dưới ánh sáng trắng, đưa điện trở ra khỏi bóng mờ; (2) xác định chiều bằng nhũ vàng/bạc; (3) <strong>luôn kiểm bằng đồng hồ vạn năng</strong> trước khi hàn hoặc cắm các điện trở quan trọng (cầu chia áp, điện trở hạn dòng LED); (4) nếu cả hộp lẫn lộn, đo từng con và dán nhãn.</p></div>

<h3>2. Sai số (tolerance): giá trị trên nhãn là một khoảng, không phải một điểm</h3>
<p><strong>Sai số</strong> (tolerance) cho biết giá trị thật của điện trở có thể lệch bao nhiêu so với giá trị ghi. Ví dụ: một gói gạo ghi "1 kg ± 5 %" có thể nặng từ 0,95 đến 1,05 kg mà vẫn hợp lệ. Điện trở 220 Ω ± 5 % có thể thật sự là 209 Ω hoặc 231 Ω (xem output ở trên). Cầm đồng hồ vạn năng đo thấy 218 Ω thì <em>không phải hỏng</em>: nó nằm trong khoảng cho phép. Chỉ khi đo ra ngoài khoảng (ví dụ 250 Ω với loại ± 5 %) mới nên nghi ngờ (hoặc kiểm lại bạn có đo trong mạch, lẫn với điện trở khác).</p>
<p>Câu hỏi thực dụng: <strong>sai số có quan trọng không?</strong> Tuỳ mạch. Ba kịch bản trong <code>02-sai-so.c</code>. Kịch bản A: điện trở hạn dòng cho LED, nguồn 5,0 V, giả định áp LED đúng 2,0 V (ví dụ, LED thật khác nhau; bài 2.4 sẽ tính kỹ):</p>
<div class="out">== A. Điện trở hạn dòng LED, nguồn 5.0 V, áp LED giả định 2.0 V ==
(giả định ví dụ: LED chỉ sụt đúng 2.0 V; LED thật khác nhau, xem bài 2.4)
R = 220 ohm +/-10%: R trong khoảng 198.0 .. 242.0 ohm  =&gt;  dòng LED 12.40 .. 15.15 mA (danh định 13.64 mA)
R = 220 ohm +/- 5%: R trong khoảng 209.0 .. 231.0 ohm  =&gt;  dòng LED 12.99 .. 14.35 mA (danh định 13.64 mA)
R = 220 ohm +/- 1%: R trong khoảng 217.8 .. 222.2 ohm  =&gt;  dòng LED 13.50 .. 13.77 mA (danh định 13.64 mA)</div>
<p>Với LED, ± 5 % làm dòng dao động khoảng 13,0 đến 14,4 mA: độ sáng gần như không khác nhau bằng mắt thường. Loại ± 10 % cũng chẳng sao. Vậy mua điện trở ± 1 % cho LED là phí tiền. Kịch bản B khác hẳn: cầu chia áp 10 kΩ + 10 kΩ từ 5 V, đọc ở chân ADC 10 bit (bài 1.3: 1 LSB là một bậc của ADC, bằng 5000 ÷ 1024 mV). Trường hợp xấu nhất là con trên lệch lên, con dưới lệch xuống:</p>
<div class="out">== B. Cầu chia áp 10 kohm + 10 kohm từ 5.0 V, đọc bằng ADC 10 bit (1 LSB = 5000/1024 mV) ==
Trường hợp xấu nhất: R_trên lệch lên, R_dưới lệch xuống (và ngược lại).
1 LSB = 4.883 mV; điểm giữa lý tưởng = 2500.0 mV (raw 512.0)
Sai số  5.0%: Vout 2375.0 .. 2625.0 mV  (lệch +/-125.0 mV = khoảng +/-25.6 LSB)
Sai số  1.0%: Vout 2475.0 .. 2525.0 mV  (lệch +/-25.0 mV = khoảng +/-5.1 LSB)
Sai số  0.1%: Vout 2497.5 .. 2502.5 mV  (lệch +/-2.5 mV = khoảng +/-0.5 LSB)</div>
<p>Với ± 5 %, điểm giữa của bạn lệch tới ± 125 mV, tức khoảng ± 25 bậc ADC, dù chip đọc rất chính xác. Với ± 1 % còn khoảng ± 5 bậc, và loại 0,1 % chỉ còn nửa bậc. Nghĩa là: <strong>ADC có độ phân giải 10 bit không có nghĩa là phép đo chính xác 10 bit</strong>; điện trở trong cầu chia áp ăn bớt độ chính xác. Đó là lý do mạch đo pin, đo điện áp, hay đọc cảm biến thường dùng điện trở ± 1 % hoặc tốt hơn (và đôi khi hiệu chỉnh bằng phần mềm: đo một lần với giá trị biết trước, lưu hệ số vào EEPROM, xem IOT102 bài 9.1).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mạch nào cần độ chính xác?</div><div class="lz-nsub">Đo điện áp, cầu chia áp vào ADC, tạo điện áp tham chiếu, mạch lọc tần số: cần ± 1 % hoặc tốt hơn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mạch nào dễ tính?</div><div class="lz-nsub">LED báo trạng thái, điện trở kéo lên cho nút bấm, điện trở đệm: ± 5 % là đủ, rẻ và dễ mua.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Còn hệ số nhiệt?</div><div class="lz-nsub">Ngoài sai số ban đầu, giá trị còn trôi khi nóng lên hoặc lạnh đi; kịch bản C bên dưới cho thấy mức trôi đó.</div></div></div>
</div>
<p>Kịch bản C: <strong>hệ số nhiệt</strong> (temperature coefficient, TCR) tính bằng ppm/K, tức "phần triệu giá trị mỗi độ". Ví dụ với điện trở 10 kΩ từ 25 °C nóng lên 75 °C (thêm 50 độ), với ba mức hệ số nhiệt giả định:</p>
<div class="out">== C. Hệ số nhiệt (ppm/K): giá trị đổi theo nhiệt độ ==
(ví dụ: điện trở 10 kohm; ppm/K là phần triệu mỗi độ; từ 25 C lên 75 C, tức +50 K)
TCR   200 ppm/K: thêm 100.0 ohm (1.00% giá trị)
TCR   100 ppm/K: thêm 50.0 ohm (0.50% giá trị)
TCR    25 ppm/K: thêm 12.5 ohm (0.12% giá trị)</div>
<p>Nhiệt độ làm giá trị thay đổi ít hơn sai số ± 5 % ban đầu, nhưng trong mạch đo chính xác hay thiết bị đặt ngoài trời (hộp trạm thời tiết ở bài sau trong khoá), nó có thể quan trọng. Datasheet của từng dòng điện trở ghi hệ số nhiệt cụ thể.</p>
<div class="callout warn"><strong>Hai thứ khác nhau: sai số ban đầu và độ trôi.</strong> Sai số (tolerance) là mức lệch của giá trị khi mới sản xuất, ở nhiệt độ chuẩn; hệ số nhiệt là thay đổi do nóng/lạnh; ngoài ra giá trị còn thay đổi theo thời gian (lão hoá). Khi thiết kế mạch đo, các lệch này cộng chồng lên nhau; kỹ sư gọi là phân tích <em>trường hợp xấu nhất</em> (worst-case analysis), đúng cách kịch bản B ở trên làm.</div>

<h4>Điện trở làm bằng gì: màng carbon, màng kim loại, dây quấn, màng dày</h4>
<p>Sai số và hệ số nhiệt phụ thuộc nhiều vào <em>vật liệu</em> của phần tử điện trở. Đây là câu phỏng vấn phổ biến, và nó giải thích vì sao loại ± 1 % thường là màng kim loại còn loại ± 5 % thường là màng carbon.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Màng carbon (carbon film)</span><span class="lz-v">rẻ, thường ± 5 %, TCR lớn (hàng trăm ppm/K), nhiễu nhiều: điện trở 1/4 W "mặc định" trong bộ kit</span></div>
  <div class="lz-layer"><span class="lz-k">Màng kim loại (metal film)</span><span class="lz-v">± 1 % trở xuống, TCR khoảng 25–100 ppm/K, nhiễu thấp, ổn định: chọn cho cầu chia áp vào ADC và mạch đo</span></div>
  <div class="lz-layer"><span class="lz-k">Dây quấn (wirewound)</span><span class="lz-v">dây điện trở quấn quanh lõi: chịu công suất lớn, nhưng cuộn dây có điện cảm nên không dùng ở tần số cao</span></div>
  <div class="lz-layer"><span class="lz-k">Màng dày (thick film, SMD)</span><span class="lz-v">màng in trên đế gốm rồi cắt laser (mục 7): điện trở dán thông dụng, ± 1 % đến ± 5 %</span></div>
</div>
<p>Đây chỉ là con số điển hình; datasheet của từng dòng cho giá trị chính xác.</p>

<h3>3. Dãy E12: vì sao điện trở chỉ có các giá trị 1,0 · 1,2 · 1,5 · 1,8 · 2,2 · 2,7 · 3,3…</h3>
<p>Nhìn vào hộp điện trở bạn sẽ thấy 100, 220, 330, 470, 1 k, 2,2 k, 4,7 k, 10 k, 47 k, 100 k: tại sao không có 150 hay 2 k trong mọi bộ? Vì điện trở được sản xuất theo <strong>dãy giá trị chuẩn</strong> (preferred values) của tổ chức IEC 60063, gọi là <strong>dãy E</strong> (E series). Mỗi dãy chia một "thập phân" (từ 1,0 tới 10) thành một số bước đều theo tỉ lệ: E6 có 6 giá trị, E12 có 12, E24 có 24, E96 có 96.</p>
<p>Ý tưởng: nếu điện trở sai số ± 10 %, thì chẳng ích gì sản xuất cả 100 Ω lẫn 101 Ω; hai con đó chồng lên nhau hoàn toàn. Thay vào đó, đặt các giá trị cách nhau sao cho miền sai số của hai giá trị kề nhau gần chạm nhau. Thành thử mỗi dãy gắn với một mức sai số thường dùng: <strong>E6 ứng với ± 20 %, E12 với ± 10 %, E24 với ± 5 %, E96 với ± 1 %</strong> (có dòng ± 1 % cũng dùng E24; E96 mới cho ± 1 % đủ mịn). Chương trình <code>03-day-e.c</code> kiểm thử ý tưởng. Phần A thử công thức <code>10^(i/12)</code> rồi làm tròn hai chữ số:</p>
<div class="out">== A. Công thức 10^(i/12) làm tròn so với bảng E12 chuẩn ==
i | công thức (2 chữ số) | bảng chuẩn E12 | giống nhau?
 0 | 1.00 -&gt; 1.0 | 1.0 | có
 1 | 1.21 -&gt; 1.2 | 1.2 | có
 2 | 1.47 -&gt; 1.5 | 1.5 | có
 3 | 1.78 -&gt; 1.8 | 1.8 | có
 4 | 2.15 -&gt; 2.2 | 2.2 | có
 5 | 2.61 -&gt; 2.6 | 2.7 | KHÔNG
 6 | 3.16 -&gt; 3.2 | 3.3 | KHÔNG
 7 | 3.83 -&gt; 3.8 | 3.9 | KHÔNG
 8 | 4.64 -&gt; 4.6 | 4.7 | KHÔNG
 9 | 5.62 -&gt; 5.6 | 5.6 | có
10 | 6.81 -&gt; 6.8 | 6.8 | có
11 | 8.25 -&gt; 8.3 | 8.2 | KHÔNG
Có 5/12 giá trị công thức làm tròn khác bảng chuẩn: dãy E là bảng đã thống nhất, không phải công thức.</div>
<p>Bất ngờ: 5 trong 12 giá trị bị lệch (ví dụ công thức cho 2,6 nhưng bảng chuẩn ghi <strong>2,7</strong>; công thức cho 3,2 nhưng chuẩn là <strong>3,3</strong>). Bài học: dãy E không phải công thức đẹp mà là <em>bảng đã được thống nhất</em> (người ta làm tròn lại cho gọn và trùng với lịch sử sản xuất). Đừng tự "tính" giá trị E12, hãy dùng bảng. Phần B kiểm xem miền sai số ± 10 % của hai giá trị kề nhau có chạm nhau không:</p>
<div class="out">== B. Khoảng cách giữa hai giá trị kề nhau của bảng chuẩn ==
E12: tỉ lệ kề nhau lớn nhất = 1.250 (1.2/1.0 = 1.200)
E24: tỉ lệ kề nhau lớn nhất = 1.154
Hai giá trị E12 kề nhau, mỗi cái sai số +/-10%: miền của chúng có chồng lên nhau không?
  1.0 (max 1.10) và 1.2 (min 1.08): chồng lên nhau
  2.2 (max 2.42) và 2.7 (min 2.43): hở
  6.8 (max 7.48) và 8.2 (min 7.38): chồng lên nhau</div>
<p>Ở phần lớn các cặp, miền chồng lên nhau (1,0 và 1,2; 6,8 và 8,2), nhưng cặp 2,2 và 2,7 còn hở một chút (2,42 so với 2,43). Kết luận trung thực: dãy E12 làm cho miền ± 10 % <em>gần như liền nhau</em>, không đảm bảo kín tuyệt đối, và đó là đủ dùng thực tế. Phần C: bạn cần giá trị tuỳ ý, mua được giá trị chuẩn nào?</p>
<div class="out">== C. Cần giá trị bất kỳ, mua được giá trị chuẩn gần nhất ==
cần (ohm) | E12 gần nhất (lệch %) | E24 gần nhất (lệch %)
     3000 |     3300 (+10.0%) |     3000 ( +0.0%)
      680 |      680 ( +0.0%) |      680 ( +0.0%)
     2500 |     2700 ( +8.0%) |     2400 ( -4.0%)
    47000 |    47000 ( +0.0%) |    47000 ( +0.0%)
      150 |      150 ( +0.0%) |      150 ( +0.0%)
     1300 |     1200 ( -7.7%) |     1300 ( +0.0%)</div>
<p>Cần 3 kΩ: E12 chỉ có 3,3 k (lệch + 10 %), còn E24 có đúng 3 k. Cần 2,5 kΩ: E12 cho 2,7 k (+ 8 %), E24 cho 2,4 k (− 4 %). Bạn có thể ghép nối tiếp/song song nhiều điện trở E12 để ra giá trị gần hơn (bài 1.3 đã dạy). Quy tắc thực dụng: <strong>thiết kế bằng giá trị E12 (hoặc E24) phổ biến</strong> để mua dễ, rẻ; chỉ dùng E96 khi cần chính xác.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">E6 · 6 giá trị / thập phân</span><span class="lz-v">sai số thường đi kèm: ± 20 %; ít gặp trong KIT mới</span></div>
  <div class="lz-layer"><span class="lz-k">E12 · 12 giá trị</span><span class="lz-v">± 10 %; 1,0 · 1,2 · 1,5 · 1,8 · 2,2 · 2,7 · 3,3 · 3,9 · 4,7 · 5,6 · 6,8 · 8,2</span></div>
  <div class="lz-layer"><span class="lz-k">E24 · 24 giá trị</span><span class="lz-v">± 5 %; thêm 1,1 · 1,3 · 1,6 · 2,0 · 2,4 · 3,0 · 3,6 · 4,3 · 5,1 · 6,2 · 7,5 · 9,1</span></div>
  <div class="lz-layer"><span class="lz-k">E96 · 96 giá trị</span><span class="lz-v">± 1 %; mịn đến nỗi cần mã EIA-96 trên điện trở dán (mục 4)</span></div>
</div>
<p>Giá trị bạn sẽ gặp mãi trong khoá: <strong>220 Ω đến 1 kΩ</strong> cho LED; <strong>4,7 kΩ đến 10 kΩ</strong> làm điện trở kéo lên/kéo xuống cho nút bấm (bài 4.4 của khoá này, và IOT102 4.4 về chống dội); <strong>10 kΩ</strong> cho cầu chia áp và biến trở; <strong>1 kΩ đến 10 kΩ</strong> nối vào chân điều khiển transistor (bài 3.3). Đó là lý do bộ KIT của bạn chủ yếu chứa các giá trị đó.</p>


<h3>4. Điện trở dán (SMD): kích thước và mã in</h3>
<p>Mở mặt dưới Arduino UNO hay một board ESP32 bạn sẽ thấy hàng trăm "hạt gạo" đen nhỏ xíu hàn thẳng lên mặt mạch: đó là linh kiện <strong>SMD</strong> (surface-mount device, linh kiện dán bề mặt). Chúng không có chân xuyên lỗ; máy gắp-đặt (pick-and-place) đặt từng con lên các miếng đồng rồi hàn nóng chảy. Học điện tử bằng KIT cắm lỗ, nhưng <em>sản phẩm thật</em> hầu như toàn SMD, nên bạn cần đọc được cả hai.</p>
<p>Hình trên là minh hoạ vẽ tay: một điện trở cắm lỗ có chân dài đặt cạnh vài điện trở dán nhỏ như hạt gạo và hạt cát trên cùng một tấm bảng. Hình chỉ để bạn hình dung tương quan kích thước, không dùng để đọc giá trị.</p>
<h4>Kích thước: mã 4 chữ số</h4>
<p>Điện trở dán gọi tên theo kích thước, ví dụ <strong>0402, 0603, 0805, 1206</strong>. Mã này thường là kích thước theo <strong>inch</strong> tính bằng phần trăm inch: 0603 nghĩa là dài 0,06 inch và rộng 0,03 inch. Bảng dưới (kích thước và công suất ghi trong output là giá trị phổ biến, không phải của hãng nào cụ thể) cho thấy kích thước và công suất thường gặp:</p>
<div class="out">== D. Kích thước SMD thường gặp: mã inch, kích thước mm, công suất thường gặp ==
(công suất là giá trị phổ biến của dòng màng dày phổ thông; mỗi hãng khác nhau, LUÔN tra datasheet)
mã inch | dài x rộng (mm) | diện tích (mm2) | công suất thường gặp (W) | W trên mm2
0402    | 1.0 x 0.50      |  0.50           | 0.0625                   | 0.125
0603    | 1.6 x 0.80      |  1.28           | 0.1000                   | 0.078
0805    | 2.0 x 1.25      |  2.50           | 0.1250                   | 0.050
1206    | 3.2 x 1.60      |  5.12           | 0.2500                   | 0.049</div>
<p>Hai điều rút ra: (1) <strong>nhỏ thì công suất thấp</strong>: 0603 thường chỉ 1/10 W, còn 1206 chịu khoảng 1/4 W, tức nhiều nhất bằng điện trở cắm lỗ thường dùng trong KIT; (2) cột cuối cho thấy con nhỏ phải toả nhiệt trên diện tích bé hơn. Con số cụ thể thay đổi theo hãng và dòng: <strong>luôn mở datasheet của đúng mã linh kiện bạn mua</strong>. Mạch trong bài 1.2 dùng 220 Ω ở 5 V tiêu 113,6 mW (xem 05-chon-cong-suat.txt bên dưới): một con 0402 hay 0603 thông thường (62,5 mW và 100 mW theo bảng trên) sẽ quá tải; con 0805 (125 mW) chỉ vừa đủ chứ không dư; muốn dư gấp đôi thì cần cỡ 1206.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mã kích thước inch và mét dễ lẫn nhau.</strong> Cũng có cách gọi theo milimét: mã 4 chữ số "0603" trong hệ mét ứng với kích thước 0,6 × 0,3 mm, tức chính là cỡ "0201" của hệ inch, nhỏ hơn rất nhiều so với "0603" inch (1,6 × 0,8 mm). Khi mua linh kiện, kiểm tra tài liệu ghi hệ nào; nếu mua nhầm, nó không vừa miếng đồng trên mạch in. Hầu hết cửa hàng điện tử mặc định dùng mã inch.</p></div>
<h4>Mã số in trên thân</h4>
<p>Loại đủ lớn (0603 trở lên) thường in số lên mặt đen; loại nhỏ như 0402 thường <em>không in gì</em>, bạn phải tra sơ đồ mạch hoặc đo. Có ba kiểu mã, chương trình <code>04-ma-smd.c</code> giải mã cả ba:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">3 chữ số: ab c</span><span class="lz-v">hai số đầu là chữ số, số thứ ba là mũ của 10: <code>103</code> = 10 × 10³ = 10 kΩ</span></div>
  <div class="lz-layer"><span class="lz-k">4 chữ số: abc d</span><span class="lz-v">dùng cho điện trở ± 1 % (ba chữ số + mũ): <code>1002</code> = 100 × 10² = 10 kΩ</span></div>
  <div class="lz-layer"><span class="lz-k">Chữ R = dấu phẩy</span><span class="lz-v">giá trị dưới vài chục ohm: <code>4R7</code> = 4,7 Ω; <code>R10</code> = 0,1 Ω; <code>000</code> hoặc <code>0R0</code> = điện trở 0 Ω (dây nối)</span></div>
  <div class="lz-layer"><span class="lz-k">EIA-96: hai số + một chữ</span><span class="lz-v">hai số là chỉ số 01–96 tra bảng E96, chữ là hệ số nhân: <code>01C</code> = 100 × 100 = 10 kΩ</span></div>
</div>
<div class="out">== A. Giải mã mã in trên điện trở SMD ==
103   =&gt; 10 kohm   [3 số: 2 chữ số + số mũ 10]
220   =&gt; 22 ohm   [3 số: 2 chữ số + số mũ 10]
221   =&gt; 220 ohm   [3 số: 2 chữ số + số mũ 10]
472   =&gt; 4.7 kohm   [3 số: 2 chữ số + số mũ 10]
1002  =&gt; 10 kohm   [4 số: 3 chữ số + số mũ 10]
4701  =&gt; 4.7 kohm   [4 số: 3 chữ số + số mũ 10]
4R7   =&gt; 4.7 ohm   [R = dấu thập phân]
R10   =&gt; 0.1 ohm   [R = dấu thập phân]
000   =&gt; 0 ohm   [3 số: 2 chữ số + số mũ 10]
01C   =&gt; 10 kohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]
68X   =&gt; 49.9 ohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]
01B   =&gt; 1 kohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]
49D   =&gt; 316 kohm   [EIA-96: 2 số tra bảng E96 + chữ nhân]</div>
<p>Đọc ba hàng đặc biệt. <code>220</code> = 22 × 10⁰ = <strong>22 Ω</strong> (không phải 220 Ω!), còn <code>221</code> mới là 220 Ω. <code>68X</code> tra chỉ số 68 trong bảng E96 được 499, nhân hệ số X (0,1) ra <strong>49,9 Ω</strong>, một giá trị thường dùng trong mạch RF và lớp ± 1 %. <code>000</code> là điện trở 0 Ω: một "dây nối" dạng linh kiện, giúp máy gắp-đặt đặt được, hoặc để chọn đường đi trên mạch. Còn chương trình tự kiểm tra bảng E96 chép trong mã:</p>
<div class="out">== B. Bẫy: '220' và '221' khác nhau 10 lần ==
220 =&gt; 22 ohm; 221 =&gt; 220 ohm; tỉ lệ 10 lần

== C. Kiểm bảng E96 chép trong chương trình ==
Số phần tử: 96; lệch lớn nhất so với 100*10^(i/96): 0.43%
Bảng tăng dần chặt: đúng</div>
<p>Bảng có đúng 96 phần tử, tăng dần, và lệch tối đa 0,43 % so với công thức lý tưởng; vừa khớp với tinh thần "bảng làm tròn" ở mục 3. Chữ nhân của EIA-96: <code>Z</code> = 0,001, <code>Y</code> hoặc <code>R</code> = 0,01, <code>X</code> hoặc <code>S</code> = 0,1, <code>A</code> = 1, <code>B</code> hoặc <code>H</code> = 10, <code>C</code> = 100, <code>D</code> = 1000, <code>E</code> = 10 000, <code>F</code> = 100 000. Bạn không cần thuộc, chỉ cần biết khi thấy "hai số + một chữ" thì là EIA-96 và tra bảng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "220" trên linh kiện dán là 22 Ω, không phải 220 Ω.</strong> Ba chữ số mà số cuối là mũ của 10. Kết quả sai lệch tới 10 lần có thể làm LED cháy hoặc làm chân chip quá dòng (mục 5 giải thích). Cách tránh: đối chiếu với sơ đồ mạch, dùng chương trình giải mã ở trên, và nếu quan trọng thì đo bằng đồng hồ.</p></div>

<h3>5. Chọn công suất: từ phép tính tới linh kiện thật</h3>
<p>Bài 1.2 đã dạy <code>P = V × I = I² × R = V² ÷ R</code> và rằng điện trở cắm lỗ trong KIT thường có định mức 1/4 W (250 mW). Ở đây ta biến nó thành <strong>quy trình chọn linh kiện</strong>. Xem lại bài đó tại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">bài 1.2</a> nếu cần. Quy trình bốn bước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm trường hợp xấu nhất</span><span class="lz-d">Điện áp nguồn cao nhất có thể gặp (pin mới đầy, nguồn thay đổi), nhiệt độ cao nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính công suất</span><span class="lz-d">Chọn công thức hợp với dữ kiện: <code>V² ÷ R</code> khi biết áp, <code>I² × R</code> khi biết dòng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nhân dự phòng</span><span class="lz-d">Thói quen thiết kế: chọn mức định mức ít nhất gấp đôi công suất tính ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn mức chuẩn và kích thước</span><span class="lz-d">Mức chuẩn gần nhất phía trên (1/8, 1/4, 1/2, 1 W…); với SMD chọn mã kích thước tương ứng; kiểm datasheet.</span></div>
</div>
<p>Chương trình <code>05-chon-cong-suat.c</code> chạy quy trình này. Hàm <code>pick</code> lặp qua bảng mức chuẩn (mảng <code>RATING</code>) và trả mức nhỏ nhất không thấp hơn <code>p × margin</code>:</p>
<pre><code class="language-c">/* các mức công suất chuẩn thường gặp (W), tăng dần */
static const double RATING[] = {0.0625, 0.1, 0.125, 0.25, 0.5, 1.0, 2.0, 3.0, 5.0};
#define NR (int)(sizeof RATING / sizeof RATING[0])

/* chọn mức nhỏ nhất &gt;= p * margin; trả -1 nếu vượt mức lớn nhất */
static double pick(double p, double margin) {
  for (int i = 0; i &lt; NR; i++) if (RATING[i] &gt;= p * margin) return RATING[i];
  return -1;
}</code></pre>
<p>Phần A thử năm mạch. Chú ý dòng đầu: điện trở LED 220 Ω, bình thường chỉ chịu 5 V trừ áp LED, nhưng ta tính ở mức <em>xấu nhất</em>: toàn bộ 5 V rơi lên điện trở (ví dụ khi LED bị chập). Hai dòng cuối là "nếu… thì sao": điện trở 47 Ω hoặc 100 Ω cắm nhầm vào 5 V/12 V cần tới 2 W hay 3 W, chứ không phải 1/4 W của KIT.</p>
<div class="out">== A. Chọn công suất cho vài mạch quen thuộc (dự phòng gấp 2) ==
LED 220 ohm, nguồn 5 V (cả 5 V đặt lên R: mức XẤU NHẤT)
   P = V*V/R = 113.6 mW  =&gt;  cần &gt;= 227.3 mW  =&gt;  chọn 0.25 W
Kéo lên 10 kohm, nguồn 5 V, nút bấm nối GND
   P = V*V/R = 2.5 mW  =&gt;  cần &gt;= 5.0 mW  =&gt;  chọn 0.0625 W
Chia áp 1k + 1k từ pin 12 V (mỗi con chịu 6 V)
   P = V*V/R = 36.0 mW  =&gt;  cần &gt;= 72.0 mW  =&gt;  chọn 0.1 W
Điện trở 47 ohm đặt vào 5 V (dùng nhầm)
   P = V*V/R = 531.9 mW  =&gt;  cần &gt;= 1063.8 mW  =&gt;  chọn 2 W
Điện trở 100 ohm vào 12 V
   P = V*V/R = 1440.0 mW  =&gt;  cần &gt;= 2880.0 mW  =&gt;  chọn 3 W</div>
<p>Chú ý điện trở kéo lên 10 kΩ ở 5 V chỉ tiêu 2,5 mW: dùng loại nhỏ nhất cũng thừa sức. Phần B: <strong>điện trở cảm biến dòng</strong> (shunt, điện trở nhỏ xíu nối tiếp tải để đo dòng qua áp rơi trên nó, bài 1.5 đã nói đo dòng bằng điện trở nhỏ):</p>
<div class="out">== B. Điện trở cảm biến dòng (shunt) 0.1 ohm: P = I*I*R tăng rất nhanh theo dòng ==
I (A) | P (W)  | mức chọn khi dự phòng gấp 2
  0.5 |  0.025 | 0.0625 W
  1.0 |  0.100 | 0.25 W
  2.0 |  0.400 | 1 W
  3.0 |  0.900 | 2 W
  5.0 |  2.500 | 5 W</div>
<p>Một điện trở 0,1 Ω tiêu 0,1 W ở 1 A nhưng 2,5 W ở 5 A: công suất tăng theo bình phương dòng nên phải chọn mức tăng rất nhanh; ở 5 A phải dùng linh kiện công suất chuyên dụng. Phần C và D thêm yếu tố <strong>nhiệt độ môi trường</strong>: datasheet vẽ <strong>đường giảm định mức</strong> (derating curve), công suất cho phép giảm khi nóng. Chương trình dùng đường giả định phổ biến: đủ công suất tới 70 °C, giảm tuyến tính về 0 tại 155 °C (ví dụ, mỗi dòng linh kiện có đường riêng):</p>
<div class="out">== C. Đường giảm định mức theo nhiệt độ (ví dụ GIẢ ĐỊNH, kiểu thường gặp) ==
Giả định: giữ đủ công suất tới 70 C, giảm tuyến tính về 0 tại 155 C; định mức 0.25 W.
Nhiệt độ môi trường (C) | công suất cho phép (mW)
                     25 | 250.0
                     70 | 250.0
                     85 | 205.9
                    100 | 161.8
                    125 | 88.2
                    155 | 0.0

== D. Điện trở 220 ohm trong hộp đặt ngoài nắng nóng (giả định 100 C) cấp 7.4 V ==
P = 248.9 mW; cho phép ở 100 C = 161.8 mW =&gt; VƯỢT: dù dưới 250 mW vẫn quá tải</div>
<p>Phần D: một điện trở 220 Ω với 7,4 V (công suất 248,9 mW, <em>dưới</em> 250 mW) nằm trong hộp ngoài nắng ở 100 °C chỉ cho phép 161,8 mW, nên vẫn quá tải. Đó là lý do "đủ 1/4 W trên bàn học" chưa chắc đủ trong cái hộp nhựa kín ở sân thượng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tính công suất ở điều kiện lý tưởng.</strong> Tính bằng điện áp danh định (5 V) mà quên pin mới sạc đầy cao hơn, quên hộp nóng, quên điện trở nằm sát linh kiện toả nhiệt khác, hoặc quên mạch có thể bị chập. Quy tắc: tính ở trường hợp xấu nhất, nhân dự phòng, và đọc đường giảm định mức. Điện áp làm việc tối đa của điện trở là giới hạn thứ hai (bài 1.2), độc lập với công suất.</p></div>
<div class="callout danger"><strong>An toàn:</strong> điện trở chạy gần định mức có thể nóng tới mức bỏng tay và làm chảy lớp nhựa gần nó. Khi lắp thật, tắt nguồn rồi đợi nguội trước khi sờ. Mạch có điện lưới 220 V: không đụng nếu chưa có người hướng dẫn tại chỗ; chỉ mô phỏng hoặc dùng module cách ly. Không nối thẳng động cơ hay relay vào chân vi điều khiển (bài 2.3, 3.3 và 3.4 nói cách làm đúng).</div>

<h3>6. Biến trở và chiết áp: điện trở có núm vặn</h3>
<p><strong>Biến trở</strong> (variable resistor) là điện trở thay đổi được giá trị. Dạng thông dụng nhất là <strong>chiết áp</strong> (potentiometer, hay gọi tắt "pot"): ba chân, một dải điện trở hai đầu cố định và một <strong>con trượt</strong> (wiper) chạy trên dải đó khi bạn vặn núm. Liên tưởng: như thước kéo có con chạy; vị trí con chạy chia thước làm hai đoạn.</p>
<p>Hình trên minh hoạ phần ruột của một chiết áp: một dải vật liệu dẫn điện hình cung, hai đầu có chân, và một lưỡi kim loại đàn hồi (con trượt) tì lên dải và quay theo núm vặn. Chân giữa nối với con trượt. Chữ nghĩa nằm ở các đoạn văn xung quanh, không ở trong hình.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chân 1 (một đầu dải)</span><span class="lz-v">nối đúng điện áp cấp của chính vi điều khiển (5 V với UNO, 3,3 V với ESP32/STM32)</span></div>
  <div class="lz-layer"><span class="lz-k">Chân giữa = con trượt (wiper)</span><span class="lz-v">lấy điện áp ra, nối chân ADC (ví dụ A0)</span></div>
  <div class="lz-layer"><span class="lz-k">Chân 3 (đầu kia của dải)</span><span class="lz-v">nối GND</span></div>
</div>
<div class="callout danger"><strong>Cấp chiết áp đúng bằng điện áp của chip.</strong> Hai đầu chiết áp phải cấp đúng VCC của vi điều khiển: 5 V với Arduino UNO, 3,3 V với ESP32 hoặc STM32. Không bao giờ đưa 5 V vào chân ADC của board 3,3 V: con trượt sẽ mang tới 5 V vào chân chỉ chịu khoảng 3,3 V và có thể làm hỏng chân đó. Một điều nữa sẽ gặp sau: ADC của ESP32 không đọc được đến 3,3 V đầy thang nếu không chỉnh suy hao (attenuation), nên không dùng được toàn dải vặn núm. Bài ADC sẽ giải thích; ở đây chỉ nhắc để bạn biết sẽ có chuyện này.</div>
<p>Dùng như vậy, chiết áp chính là <strong>cầu chia áp trượt được</strong> (bài 1.3): vặn núm thì tỉ lệ hai nửa đổi, điện áp ở con trượt chạy liên tục từ 0 V tới nguồn. Với chiết áp tuyến tính 10 kΩ cấp 5 V: núm ở giữa cho 2,5 V, núm ở một phần tư cho 1,25 V. ↪ <strong>Đã học ở IOT102</strong>: <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">bài 5.1 analogRead</a> và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">bài 6.3 servo điều khiển bằng núm vặn</a>. Dưới đây là chuỗi số thật từ chương trình <code>06-chiet-ap.c</code>, gồm ba hàm thuần mà sketch Wokwi ở phần 🔌 dùng lại với cùng logic (sketch cố định áp nguồn 5000 mV cho gọn):</p>
<pre><code class="language-c">/* ---- Hàm thuần: cùng mã dán vào sketch Wokwi ---- */
/* điện áp (mV) tại con trượt, vcc_mv = 5000 */
static uint32_t wiper_mv(uint16_t raw, uint32_t vcc_mv) { return (uint32_t)raw * vcc_mv / 1024UL; }
/* điện trở từ con trượt tới GND (ohm), suy từ raw 0..1023 và tổng điện trở của biến trở */
static uint32_t wiper_ohm(uint16_t raw, uint32_t r_pot_ohm) { return (uint32_t)((uint64_t)raw * r_pot_ohm / 1023ULL); }
/* vị trí theo phần nghìn (0..1000) */
static uint16_t position_permille(uint16_t raw) { return (uint16_t)((uint32_t)raw * 1000UL / 1023UL); }</code></pre>
<p>Hàm <code>wiper_mv</code> đổi số đọc ADC (<code>raw</code>, từ 0 tới 1023) ra mili-volt; <code>wiper_ohm</code> suy ra điện trở từ con trượt tới GND; <code>position_permille</code> cho vị trí theo phần nghìn. Chữ <code>UL</code> sau số (<code>5000UL</code>) báo đó là số nguyên dài không dấu, để phép nhân không tràn 16 bit trên Arduino UNO (bài 1.2 đã dạy). Output:</p>
<div class="out">== A. Biến trở 10 kohm cấp 5 V: vị trí núm vặn -&gt; áp -&gt; raw ADC (hàm dùng chung với Wokwi) ==
vị trí | R (con trượt-GND) | Vout (mV) | raw | hàm wiper_mv | hàm wiper_ohm | vị trí suy ngược (‰)
   0%  |       0 ohm      |      0    |    0 |     0 mV      |      0 ohm     | 0
  10%  |    1000 ohm      |    500    |  102 |   498 mV      |    997 ohm     | 99
  25%  |    2500 ohm      |   1250    |  256 |  1250 mV      |   2502 ohm     | 250
  50%  |    5000 ohm      |   2500    |  512 |  2500 mV      |   5004 ohm     | 500
  75%  |    7500 ohm      |   3750    |  767 |  3745 mV      |   7497 ohm     | 749
 100%  |   10000 ohm      |   5000    | 1023 |  4995 mV      |  10000 ohm     | 1000</div>
<p>Số suy ngược <code>wiper_mv</code> lệch nhẹ so với số lý tưởng (ví dụ 3745 mV thay vì 3750 mV) vì ADC chỉ có 1024 bậc nguyên và phép chia nguyên cắt phần lẻ. Không sao: sai khác nhỏ hơn 1 bậc.</p>
<h4>Tải làm lệch, và vì sao chọn 10 kΩ</h4>
<p>Chân ADC của chip có trở kháng vào rất lớn nên gần như không làm lệch chiết áp. Nhưng nếu bạn nối thêm một tải (ví dụ một LED hay mạch khác) vào con trượt thì sao? Phần B tính chiết áp 10 kΩ với núm ở giữa khi có tải:</p>
<div class="out">== B. Tải làm lệch: biến trở 10 kohm, con trượt ở GIỮA (x = 0.5), nối thêm tải R_load ==
R_load       | Vout (V) | lệch so với 2.500 V
không tải    | 2.500    | +0.000 V
  1000000 ohm | 2.494    | -0.006 V
   100000 ohm | 2.439    | -0.061 V
    10000 ohm | 2.000    | -0.500 V
     1000 ohm | 0.714    | -1.786 V
      100 ohm | 0.096    | -2.404 V</div>
<p>Tải 1 MΩ gần như vô hình (lệch 6 mV); tải 10 kΩ làm áp tụt từ 2,5 V xuống 2,0 V; tải 100 Ω gần như kéo con trượt xuống đất. Quy tắc: tải nối vào con trượt nên lớn hơn chiết áp nhiều lần (ít nhất vài chục lần). Phần C so sánh các tổng điện trở:</p>
<div class="out">== C. Chọn tổng điện trở biến trở: dòng tiêu thụ liên tục và trở nguồn nhìn từ ADC ==
Trở nguồn lớn nhất nhìn từ con trượt (ở giữa) = R_pot / 4. Khuyến nghị của datasheet ATmega328P: nguồn tín hiệu ADC khoảng 10 kohm hoặc nhỏ hơn.
R_pot    | dòng qua biến trở (5 V) | công suất | trở nguồn lớn nhất (R/4)
   1000  |    5.000 mA            |  25.00 mW |      250 ohm
  10000  |    0.500 mA            |   2.50 mW |     2500 ohm
  50000  |    0.100 mA            |   0.50 mW |    12500 ohm
 100000  |    0.050 mA            |   0.25 mW |    25000 ohm
1000000  |    0.005 mA            |   0.03 mW |   250000 ohm</div>
<p>Chiết áp 1 kΩ tốn dòng 5 mA liên tục chỉ để đứng yên; chiết áp 1 MΩ tiết kiệm dòng nhưng nguồn tín hiệu quá "yếu" (trở nguồn lớn nhất 250 kΩ) khiến ADC đọc kém chính xác: datasheet ATmega328P khuyến nghị nguồn tín hiệu cho ADC có trở khoảng 10 kΩ hoặc nhỏ hơn. Giá trị <strong>10 kΩ</strong> là điểm cân bằng quen thuộc: dòng 0,5 mA, trở nguồn lớn nhất 2,5 kΩ.</p>
<h4>Các họ hàng của chiết áp</h4>
<ul>
  <li><strong>Biến trở hai chân (rheostat)</strong>: chỉ dùng con trượt và một đầu, làm điện trở thay đổi được (ví dụ chỉnh độ sáng). Nối chung con trượt với một đầu để không bỏ lửng.</li>
  <li><strong>Biến trở tinh chỉnh (trimmer, trimpot)</strong>: nhỏ, vặn bằng tua vít, chỉnh một lần khi hiệu chuẩn (ví dụ điều chỉnh độ tương phản màn hình LCD 1602 trong IOT102 bài 6.6).</li>
  <li><strong>Đường cong vặn (taper)</strong>: <em>tuyến tính</em> (điện trở đổi đều theo góc vặn) và <em>logarit</em> (đổi chậm lúc đầu, nhanh về cuối, hợp chỉnh âm lượng vì tai nghe theo lôgarit). Nhãn trên chiết áp thường dùng chữ cái (A, B…) kèm số kΩ, nhưng ý nghĩa chữ khác nhau giữa các hãng: xem datasheet. Với ADC và robot, thường chọn loại tuyến tính.</li>
  <li><strong>Chiết áp số (digital potentiometer)</strong>: một chip, vị trí con trượt đặt bằng lệnh qua SPI/I2C thay vì vặn tay (bài giao tiếp ở chương sau).</li>
  <li><strong>Điện trở đổi theo môi trường</strong>: quang trở (LDR) đổi theo ánh sáng (IOT102 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-quang-tro">bài 5.2</a>), nhiệt trở (thermistor) đổi theo nhiệt độ; cả hai cũng đọc bằng cầu chia áp. IOT102 bài 5.2 chỉ dạy quang trở, không dạy nhiệt trở; phần đo nhiệt độ sẽ học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">bài 9.1</a> của khoá này.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng chiết áp làm điện trở hạn dòng LED mà không có điện trở cố định đi kèm.</strong> Khi bạn vặn núm tới sát 0 Ω, dòng qua LED (và chân chip) không còn bị điện trở nào hạn chế nữa: LED hoặc chân chip có thể hỏng ngay. Luôn mắc nối tiếp thêm một điện trở cố định (ví dụ 220 Ω) để vặn hết cỡ vẫn an toàn. Ngược lại, nếu con trượt hở (tiếp xúc kém, hoặc bạn nhổ dây ADC), chân A0 "nổi" và số đọc nhảy lung tung.</p></div>
<p>Chiết áp là linh kiện <em>cơ khí</em>: con trượt mòn dần sau nhiều lần vặn, bụi làm tiếp xúc kém, tín hiệu xuất hiện "nhiễu lách tách" khi vặn. Với bộ cảm biến góc cho robot chạy lâu dài, người ta dùng cảm biến góc không tiếp xúc; nhưng với bài học và thử nghiệm, chiết áp là cách rẻ nhất để đưa một giá trị tương tự vào chip.</p>

<h3>7. Bên trong chip: điện trở dán, điện trở trên silic, và điện trở kéo lên của ATmega328P</h3>
<p><strong>Trong thân điện trở dán.</strong> Điện trở dán phổ thông (loại màng dày, thick film) có cấu tạo điển hình gồm đế gốm, một lớp màng vật liệu điện trở in lên đế, hai đầu điện cực kim loại để hàn, và lớp phủ bảo vệ. Giá trị được đưa về đúng nhờ cắt một khe nhỏ bằng tia laser vào lớp màng (laser trimming): cắt càng nhiều, đường đi của dòng càng dài và hẹp, điện trở càng lớn. Đây là cách nhà máy ép sai số về ± 1 % hay ± 5 %.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp phủ bảo vệ</span><span class="lz-v">thường là thuỷ tinh hoặc nhựa, chắn bụi ẩm; mã số in lên phía này</span></div>
  <div class="lz-layer"><span class="lz-k">Màng điện trở</span><span class="lz-v">được cắt laser tới giá trị cần</span></div>
  <div class="lz-layer"><span class="lz-k">Đế gốm</span><span class="lz-v">cách điện, dẫn nhiệt ra miếng đồng</span></div>
  <div class="lz-layer"><span class="lz-k">Hai đầu điện cực</span><span class="lz-v">kim loại để hàn lên mạch in</span></div>
</div>
<p><strong>Trên chip silic.</strong> Bài 0.1 cho thấy chip dựng từ các lớp vật liệu; điện trở trên chip cũng là một <em>dải vật liệu</em>, giống ý bài 1.1 ("dây dài và mảnh thì điện trở lớn"). Công thức quen thuộc của chip: <code>R = Rs × (dài ÷ rộng)</code>, trong đó <code>Rs</code> (điện trở bề mặt) tính theo "ohm trên mỗi ô vuông". Ví dụ với giả định minh hoạ Rs = 100 Ω/ô vuông và dải rộng 1 µm (không phải thông số chip nào):</p>
<div class="out">== C. Điện trở trong chip là một dải vật liệu: R = Rs * (dài / rộng) ==
Giả định ví dụ: điện trở bề mặt Rs = 100 ohm/vuông; bề rộng dải W = 1 um (con số minh hoạ, KHÔNG phải thông số của chip nào).
chiều dài (um) | số 'ô vuông' (L/W) | R (ohm) | diện tích dải (um2)
             1 |                  1 |     100 | 1
            10 |                 10 |    1000 | 10
           100 |                100 |   10000 | 100
           500 |                500 |   50000 | 500
          1000 |               1000 |  100000 | 1000
Muốn 100 kohm cần 1000 ô vuông: một dải dài 1000 um mà rộng 1 um. Transistor chiếm chỗ ít hơn nhiều, nên chip thích dùng ít điện trở lớn.</div>
<p>Muốn 100 kΩ phải xếp 1000 ô vuông liên tiếp: một dải dài gấp nghìn lần bề rộng. Transistor chiếm ít chỗ hơn nhiều, nên người thiết kế chip tránh điện trở lớn nếu có thể. Đó là lý do chip chứa hàng tỉ transistor nhưng chỉ ít điện trở; và nhiều trường hợp chip dùng một transistor đóng vai điện trở.</p>
<p><strong>Điện trở kéo lên nội.</strong> ATmega328P có sẵn điện trở kéo lên (pull-up) cho mỗi chân vào/ra, nằm trong khoảng 20 kΩ tới 50 kΩ theo mục Electrical Characteristics của datasheet. Bật nó chỉ bằng thao tác bit trên hai thanh ghi. Giải thích nhanh cú pháp: <code>1 &lt;&lt; 2</code> tạo số có đúng bit 2 bằng 1 (nhị phân <code>00000100</code>); <code>x |= mask</code> bật các bit trong mask lên 1; <code>x &amp;= ~mask</code> xoá các bit đó về 0 (dấu <code>~</code> đảo bit). Còn <code>DDRD</code> (Data Direction Register D: hướng của các chân cổng D, bit 0 = đầu vào, bit 1 = đầu ra) và <code>PORTD</code> (khi chân là đầu vào, bit 1 bật điện trở kéo lên) giống như <em>bảng công tắc trên tường</em>, mỗi công tắc là một bit. Ở chip thật chúng nằm ở địa chỉ cố định và khai báo <code>volatile</code> (báo cho trình biên dịch: giá trị có thể đổi ngoài chương trình, đừng bỏ qua phép đọc). Ở đây ta mô phỏng bằng biến thường:</p>
<div class="out">== A. Bật điện trở kéo lên nội của D2 bằng hai dòng thao tác bit ==
DDRD  ban đầu = 00000000
PORTD ban đầu = 00000000
Chưa cấu hình, nhả nút: pin D2 = -1 (-1 nghĩa là chân nổi, không xác định)
DDRD  sau    = 00000000
PORTD sau    = 00000100
Nhả nút: pin D2 = 1
Bấm nút: pin D2 = 0

== B. Dòng qua điện trở kéo lên khi nút bị giữ ==
Datasheet ATmega328P ghi điện trở kéo lên nội trong khoảng 20 kohm đến 50 kohm (mục Electrical Characteristics).
Rpu nhỏ nhất = 20000 ohm: dòng = 5/R = 250 uA
Rpu giữa   = 35000 ohm: dòng = 5/R = 143 uA
Rpu lớn nhất = 50000 ohm: dòng = 5/R = 100 uA
So với kéo lên ngoài 10 kohm: dòng = 500 uA (gấp 5.0 lần pull-up nội 50 kohm)</div>
<p>Chưa cấu hình, chân nổi (không xác định). Sau hai dòng thao tác bit, thanh ghi <code>PORTD</code> thành <code>00000100</code>: bit 2 bật, điện trở kéo lên nội nối chân D2 lên 5 V; nhả nút thì đọc 1, bấm nút (nối chân xuống GND) thì đọc 0. Dòng qua điện trở khi giữ nút: 100 đến 250 µA, nhỏ hơn 500 µA của điện trở ngoài 10 kΩ (chênh 5 lần so với loại 50 kΩ). Đây chính là điều lệnh <code>pinMode(2, INPUT_PULLUP)</code> của Arduino làm ở mức thanh ghi. Bài 5.2 và 5.3 sẽ giải thích thanh ghi kỹ hơn.</p>

<h3>8. Hai tình huống để nhớ: đọc nhầm và quá tải</h3>
<p><strong>Tình huống giả định 1 (đồ án nhóm).</strong> Nhóm bạn lắp 4 LED báo trạng thái; một thành viên đọc con điện trở "đỏ-đỏ-cam" thành 220 Ω (thật ra là 22 kΩ vì vạch thứ ba là cam, ×1 k). LED sáng mờ đến mức tưởng là hỏng. Cả nhóm tốn nửa buổi kiểm tra mã nguồn. Dòng thực tế chỉ bằng 1/100 dòng mong muốn (22 kΩ lớn hơn 220 Ω đúng 100 lần). Cách phòng: đọc bằng bảng ở mục 1, đối chiếu bằng đồng hồ, và dán nhãn hộp linh kiện.</p>
<p><strong>Tình huống giả định 2 (thiết bị chạy pin).</strong> Mạch thử trên bàn dùng điện trở cảm biến dòng 0,1 Ω chịu tốt dòng 1 A. Sau khi thêm động cơ, dòng đỉnh lên vài ampe; công suất tăng theo bình phương dòng (bảng ở mục 5) và điện trở nóng đến mức làm chảy lớp phủ mạch in. Cách phòng: tính ở dòng đỉnh, nhân dự phòng, chọn kích thước hoặc loại chuyên dụng.</p>
<p><strong>Chuỗi cung ứng.</strong> Trong đợt thiếu chip 2020–2023 (xem bài 0.1), nhiều nhóm thiết kế phải đổi linh kiện thay thế vì chính linh kiện đó hết hàng. Một nguyên tắc thiết kế rút ra: chọn giá trị phổ biến (E12/E24), kích thước phổ biến, và ghi sẵn hơn một nguồn mua trong danh sách linh kiện. Đây là cách làm chung của ngành, không riêng điện trở.</p>
<p><strong>Kiến thức liên quan.</strong> Tụ điện đi cùng điện trở để tạo hằng số thời gian RC (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>); điện trở hạn dòng cho LED tính chi tiết ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">bài 2.4</a>; cách đọc thông số điện trở trong datasheet ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">bài 2.5</a>; cầu chia áp và tải làm lệch ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>; đo điện trở bằng đồng hồ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">bài 1.5</a>.</p>

<h3>Chạy thử từng bước</h3>
<p>Máy Mac/Linux thường có sẵn <code>cc</code> (trên Mac, nếu chưa có hãy gõ <code>cc --version</code> rồi làm theo hướng dẫn cài công cụ dòng lệnh). Trên Windows dùng WSL (Ubuntu) hoặc cài gcc qua MSYS2. Từ thư mục gốc của khoá:</p>
<pre><code class="language-bash">cd chay/emb-2-1-dien-tro
# biên dịch và chạy bảy chương trình C
for n in 01-vach-mau 02-sai-so 03-day-e 04-ma-smd 05-chon-cong-suat 06-chiet-ap 07-ben-trong-chip; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: xong, $(wc -l &lt; "$n.txt") dòng"
done
cat 01-vach-mau.txt</code></pre>
<p>Bạn có bảy tệp <code>.txt</code> khớp với các output trong bài. Hãy sửa số trong mã (màu, giá trị, sai số) và đoán kết quả trước khi chạy lại.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thử nghiệm không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ cần tài khoản để lưu hoặc chia sẻ). Nếu muốn bám bài lab ở trường, bạn có thể dựng lại trong Tinkercad Circuits (tài khoản Autodesk miễn phí, bạn tự tạo): điện trở trong Tinkercad có ô nhập giá trị, và hình vẽ vạch màu của nó thường đổi theo (hãy đối chiếu với bảng ở mục 1).</p>
<p><strong>A. Falstad — thấy sai số làm lệch điểm giữa cầu chia áp.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy ngay, không tài khoản). Dựng nguồn 5 V nối tiếp hai điện trở rồi tới Ground (bạn đã làm ở bài 1.3).</p>
<table><thead><tr><th>Linh kiện</th><th>Giá trị</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Nguồn DC</td><td>5 V</td><td>⇒</td><td>cực (+) vào R1; cực (−) vào Ground</td></tr>
<tr><td>R1</td><td>10 kΩ</td><td>⇒</td><td>một đầu vào (+); đầu kia vào nút giữa</td></tr>
<tr><td>R2</td><td>10 kΩ</td><td>⇒</td><td>một đầu vào nút giữa; đầu kia vào Ground</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> rê chuột lên nút giữa, điện áp khoảng 2,5 V. Bây giờ chuột phải lên R1 chọn Edit, đặt 10,5 kΩ, rồi đặt R2 thành 9,5 kΩ (đúng trường hợp xấu nhất ± 5 % ở mục 2): điện áp nút giữa tụt xuống khoảng 2,375 V, trùng với dòng "Sai số 5,0 %" của <code>02-sai-so.txt</code> (2375 mV). Thử thêm cặp 10,1 kΩ và 9,9 kΩ (± 1 %): kết quả khoảng 2,475 V. Falstad cũng có chiết áp (menu Draw, nhóm linh kiện thụ động; nếu bạn không thấy, dùng hai điện trở tổng 10 kΩ và sửa dần tỉ lệ: R1 = 7,5 kΩ ở trên, R2 = 2,5 kΩ ở dưới cho 1,25 V ở nút giữa).</p>
<p><strong>B. Wokwi — đọc chiết áp trên A0.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm một Potentiometer (chiết áp) và nối:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>VCC</td><td>⇒</td><td>5V của Arduino UNO</td></tr>
<tr><td>Potentiometer</td><td>GND</td><td>⇒</td><td>GND của Arduino UNO</td></tr>
<tr><td>Potentiometer</td><td>SIG (con trượt)</td><td>⇒</td><td>A0 của Arduino UNO</td></tr>
</tbody></table>
<p>Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code> và bấm chạy (▶). Nhớ đặt <code>R_POT_OHM</code> bằng giá trị biến trở bạn chọn (mở thuộc tính linh kiện để xem). Ba hàm đầu cùng logic với các hàm trong <code>06-chiet-ap.c</code>:</p>
<pre><code class="language-cpp">// Đọc chiết áp trên A0: raw, mV, điện trở con trượt, vị trí
const unsigned long R_POT_OHM = 10000;   // đặt đúng tổng điện trở chiết áp của bạn

static unsigned long wiper_mv(unsigned int raw)  { return (unsigned long)raw * 5000UL / 1024UL; }
static unsigned long wiper_ohm(unsigned int raw) { return (unsigned long)raw * R_POT_OHM / 1023UL; }
static unsigned int  position_permille(unsigned int raw) { return (unsigned int)((unsigned long)raw * 1000UL / 1023UL); }

void setup() {
  Serial.begin(9600);
}

void loop() {
  unsigned int raw = analogRead(A0);   // 0..1023
  Serial.print("raw=");   Serial.print(raw);
  Serial.print("  mV=");  Serial.print(wiper_mv(raw));
  Serial.print("  ohm="); Serial.print(wiper_ohm(raw));
  Serial.print("  pos="); Serial.print(position_permille(raw)); Serial.println(" permille");
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống ba hàm và bảng của demo <code>06-chiet-ap.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> Serial Monitor in hai lần mỗi giây một dòng. Kéo núm tới giữa thì <code>raw</code> khoảng 512 và <code>mV</code> khoảng 2500; kéo hết về một phía thì <code>raw</code> tiến về 0 hoặc 1023. Thử đổi <code>R_POT_OHM</code> sai (ví dụ 100000 trong khi chiết áp thật 10 kΩ): cột <code>ohm</code> sai theo tỉ lệ 10 lần nhưng <code>mV</code> vẫn đúng, vì điện áp không phụ thuộc vào giá trị bạn khai trong mã.</p>
<p><strong>C. Wokwi — bật điện trở kéo lên nội bằng thanh ghi.</strong> Dự án Arduino UNO mới, thêm một Pushbutton (nút bấm):</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Pushbutton</td><td>một chân (ví dụ 1.l)</td><td>⇒</td><td>chân D2 của Arduino UNO</td></tr>
<tr><td>Pushbutton</td><td>chân ở phía đối diện (ví dụ 2.r)</td><td>⇒</td><td>GND của Arduino UNO</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Điện trở kéo lên nội bật bằng thanh ghi (giống 07-ben-trong-chip.c)
void setup() {
  Serial.begin(9600);
  DDRD  &amp;= ~(1 &lt;&lt; PD2);   // bit PD2 = 0: chân D2 là đầu vào
  PORTD |=  (1 &lt;&lt; PD2);   // bit PD2 = 1: bật điện trở kéo lên nội
}

void loop() {
  uint8_t level = (PIND &gt;&gt; PD2) &amp; 1;   // đọc mức thật của chân D2
  Serial.println(level ? "nha nut (1)" : "bam nut (0)");
  delay(300);
}</code></pre>
<p><code>PIND</code> là thanh ghi chứa mức điện áp hiện tại của các chân cổng D (<code>PORTD</code> là chỗ bạn <em>ghi</em>, <code>PIND</code> là chỗ bạn <em>đọc</em>). <code>PD2</code> là tên có sẵn của bit 2, tức chân D2 (giá trị bằng 2). Vậy <code>(PIND &gt;&gt; PD2) &amp; 1</code> dịch bit 2 về vị trí 0 rồi giữ lại đúng bit đó: kết quả là 1 khi D2 ở mức cao, 0 khi ở mức thấp.</p>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống phần A của demo <code>07-ben-trong-chip.c</code>.) <strong>Bạn sẽ thấy:</strong> khi không bấm, Serial in "nha nut (1)"; bấm giữ nút thì in "bam nut (0)". Xoá riêng dòng <code>PORTD |= …</code> và chạy lại: không bấm thì giá trị đọc lung tung hoặc không ổn định vì chân "nổi", đúng như dòng "-1" của demo.</p>
<div class="callout danger"><strong>An toàn điện:</strong> mọi mạch trên chỉ dùng 5 V từ USB hay trình mô phỏng. Nếu làm thật: (1) điện lưới 220 V không tự đụng khi chưa có người hướng dẫn; chỉ mô phỏng hoặc dùng module relay cách ly; (2) pin LiPo: không chập hai cực, dùng pin có mạch bảo vệ; (3) tĩnh điện: chạm vật kim loại nối đất trước khi cầm chip; (4) không nối thẳng động cơ hay relay vào chân vi điều khiển.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, những điều trong bài biến thành quy trình cụ thể:</p>
<ul>
  <li><strong>Danh sách linh kiện (BOM, bill of materials)</strong>: mỗi điện trở có ký hiệu (R1, R2…), giá trị, sai số, công suất, kích thước và mã linh kiện của nhà sản xuất. Máy gắp-đặt đọc BOM chứ không đọc vạch màu, nên sai một dòng BOM là cả lô mạch sai.</li>
  <li><strong>Review sơ đồ nguyên lý</strong> (schematic review): đồng nghiệp rà từng điện trở, hỏi "công suất bao nhiêu ở điện áp cao nhất?", "sai số có làm cầu chia áp vào ADC lệch quá không?". Phân tích trường hợp xấu nhất (worst-case), đôi khi cả mô phỏng thống kê (Monte Carlo: chạy nhiều lần với giá trị ngẫu nhiên trong khoảng sai số).</li>
  <li><strong>Quy tắc giảm định mức (derating) riêng của công ty</strong>: nhiều nơi yêu cầu chỉ dùng linh kiện tới một phần định mức; lĩnh vực ô tô và công nghiệp còn yêu cầu linh kiện thụ động đạt chuẩn riêng (ví dụ họ chuẩn AEC-Q200 cho linh kiện thụ động ô tô).</li>
  <li><strong>Đo dòng chính xác</strong>: dùng điện trở shunt có sai số nhỏ, hệ số nhiệt thấp, và kiểu nối bốn dây (Kelvin) để áp đo không dính điện trở của dây dẫn.</li>
  <li><strong>Hợp đồng phần cứng–firmware</strong>: hằng số trong mã (ví dụ <code>R_POT_OHM</code>, tỉ lệ cầu chia áp đo pin) phải khớp BOM; đổi điện trở trên mạch mà quên cập nhật mã là nguyên nhân lỗi đo rất hay gặp.</li>
  <li><strong>Chuỗi cung ứng</strong>: tránh giá trị hiếm, ghi nguồn mua thay thế (second source) và kiểm hàng đầu vào bằng đo mẫu.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Điện trở cam-cam-nâu-nhũ vàng là bao nhiêu, sai số bao nhiêu?"</strong><br /><em>Trả lời ngắn:</em> cam = 3, cam = 3, nâu = × 10, tức 330 Ω; nhũ vàng = ± 5 %, tức giá trị thật nằm khoảng 313,5 tới 346,5 Ω.</li>
  <li><strong>"Vì sao điện trở có giá trị như 2,2 k, 4,7 k mà không phải 2 k, 5 k?"</strong><br /><em>Trả lời ngắn:</em> theo dãy E (IEC 60063): các giá trị cách đều theo tỉ lệ sao cho miền sai số của hai giá trị kề nhau gần chạm nhau (E12 ứng với ± 10 %, E24 với ± 5 %, E96 với ± 1 %); và dãy là bảng đã thống nhất chứ không phải công thức làm tròn.</li>
  <li><strong>"Cầu chia áp 10 k/10 k vào ADC 10 bit với điện trở ± 5 % thì lệch bao nhiêu?"</strong><br /><em>Trả lời ngắn:</em> trường hợp xấu nhất lệch khoảng ± 125 mV (khoảng ± 25 bậc ADC); muốn tốt hơn dùng ± 1 % hoặc hiệu chỉnh bằng phần mềm.</li>
  <li><strong>"Chiết áp cho ADC nên chọn bao nhiêu kΩ, vì sao?"</strong><br /><em>Trả lời ngắn:</em> khoảng 10 kΩ: dòng đủ nhỏ (0,5 mA ở 5 V) và trở nguồn lớn nhất khoảng 2,5 kΩ, dưới mức khoảng 10 kΩ mà datasheet ATmega328P khuyến nghị cho nguồn tín hiệu của ADC.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả bảy chương trình như ở "Chạy thử từng bước". Mở <code>01-vach-mau.txt</code> và tìm điện trở nâu-đen-cam-nhũ vàng: giá trị và khoảng sai số?</li>
  <li>Mở <code>01-vach-mau.c</code>, thêm một điện trở 4 vạch lục-lam-đỏ-nhũ vàng (<code>const char *a7[] = {"luc","lam","do","kim"}; decode(4, a7);</code>) ngay sau dòng gọi <code>decode(4, a6)</code>, biên dịch và chạy lại.</li>
  <li>Mở <code>04-ma-smd.c</code>, thêm mã <code>"334"</code> vào mảng <code>codes</code> và tăng số vòng lặp từ 13 lên 14. Đoán trước giá trị rồi chạy.</li>
  <li>Mở <code>02-sai-so.c</code>, đổi <code>rn = 220.0</code> thành <code>330.0</code> ở kịch bản A, chạy lại và đọc dòng ± 5 %.</li>
  <li>Trên Falstad (🔌 A), dựng cầu chia áp 10 k/10 k, đặt R1 = 10,5 k và R2 = 9,5 k, đọc điện áp nút giữa. Trên Wokwi (🔌 B), kéo núm chiết áp tới giữa và đọc <code>raw</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) <code>01-vach-mau.txt</code> cho nâu-đen-cam-nhũ vàng là 10 kohm, khoảng 9500.0 tới 10500.0 ohm; (2) dòng mới ở bước 2 in 5.6 kohm ± 5 %, khoảng 5320.0 tới 5880.0 ohm; (3) mã 334 giải ra 330 kohm; (4) với 330 Ω ± 5 % dòng LED nằm khoảng 8,66 tới 9,57 mA (danh định 9,09 mA); (5) Falstad cho khoảng 2,375 V và Wokwi cho <code>raw</code> khoảng 512 khi núm ở giữa.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resistor (điện trở)</span><span class="v">linh kiện cản dòng điện; đơn vị ohm (Ω)</span></div>
  <div class="kv"><span class="k">Tolerance (sai số)</span><span class="v">mức lệch cho phép của giá trị thật so với giá trị ghi, ví dụ ± 5 %</span></div>
  <div class="kv"><span class="k">E series (dãy E)</span><span class="v">dãy giá trị chuẩn E6, E12, E24, E96 theo IEC 60063</span></div>
  <div class="kv"><span class="k">SMD (linh kiện dán bề mặt)</span><span class="v">surface-mount device; không chân xuyên lỗ, hàn lên mặt mạch</span></div>
  <div class="kv"><span class="k">Power rating (công suất định mức)</span><span class="v">công suất lớn nhất cho phép liên tục; giảm khi môi trường nóng (derating)</span></div>
  <div class="kv"><span class="k">TCR (hệ số nhiệt)</span><span class="v">temperature coefficient of resistance, tính bằng ppm/K</span></div>
  <div class="kv"><span class="k">Potentiometer (chiết áp)</span><span class="v">biến trở ba chân, dùng như cầu chia áp trượt được; con trượt = wiper</span></div>
  <div class="kv"><span class="k">Pull-up (điện trở kéo lên)</span><span class="v">điện trở nối chân với nguồn để mức mặc định là 1; ATmega328P có sẵn loại 20–50 kΩ</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Vạch màu: đen đến trắng là 0 đến 9; 4 vạch = hai chữ số + hệ số nhân + sai số, 5 vạch thêm một chữ số; nhũ vàng/bạc đánh dấu đầu sai số; nghi ngờ thì đo.</li>
  <li>Sai số là một khoảng: ± 5 % đủ cho LED, nhưng làm điểm giữa cầu chia áp lệch tới ± 25 bậc ADC; mạch đo cần ± 1 % hoặc tốt hơn.</li>
  <li>Dãy E12/E24/E96 là bảng chuẩn (không phải công thức); thiết kế bằng giá trị phổ biến để dễ mua.</li>
  <li>SMD: mã 3/4 số (số cuối là mũ của 10), ký hiệu R là dấu phẩy, EIA-96 là hai số + một chữ; "220" là 22 Ω chứ không phải 220 Ω; nhỏ thì công suất thấp.</li>
  <li>Chọn công suất: tính ở trường hợp xấu nhất, nhân dự phòng gấp đôi, chọn mức chuẩn và đọc đường giảm định mức theo nhiệt độ.</li>
  <li>Chiết áp là cầu chia áp trượt được: chọn khoảng 10 kΩ cho ADC, tải nối vào con trượt phải lớn hơn nhiều, và luôn có điện trở cố định hạn dòng khi dùng cho LED.</li>
</ul>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P — trang sản phẩm và datasheet (Microchip)</span><span class="lc-sub">Tìm mục Electrical Characteristics cho điện trở kéo lên nội và mục ADC cho khuyến nghị trở nguồn tín hiệu.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">Bài giảng có hình về cầu chia áp, nền của chiết áp và của cầu đo cảm biến.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng lại cầu chia áp và đổi giá trị điện trở để thấy sai số, ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Tài liệu các linh kiện mô phỏng (chiết áp, nút bấm, điện trở) và cách đọc Serial Monitor.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Capacitors: charging curves, filtering, decoupling|||2.2 — Tụ điện: đường nạp xả, lọc nguồn, tụ bypass",
      slug: "emb-2-2-tu-dien",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tụ điện từ gốc: hằng số thời gian RC, tụ gốm và tụ hoá, tụ 100 nF cạnh chân nguồn chip và lọc nhiễu nút bấm, kèm demo chạy thật và thực hành trên Falstad, Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Capacitors</span>
<h2>Capacitors: a tiny reservoir of charge that remembers voltage and slows everything down</h2>
<p class="lead">A resistor only resists current. A capacitor can <em>store</em> charge and <em>delay</em> changes in voltage, which is why one sits next to almost every chip. This lesson teaches four things: computing charge and discharge curves with the RC time constant; telling ceramic from electrolytic capacitors (and polarity); understanding why a 100 nF capacitor sits right at a chip's power pin; and using a capacitor to filter out button noise. Every number comes from a program that was actually run.</p>

<h3>0. Where capacitors hide around you</h3>
<p>Flip an Arduino UNO over and you will see dozens of tiny brown or grey rectangles beside the chips: most of them are capacitors. They do no "computing", yet remove them and the board becomes flaky, hangs, or reads sensors wrongly. Three real situations you will meet:</p>
<ul>
<li><strong>Lab at university:</strong> you press a button once and the counter jumps by 2 or 3. IOT102 lesson 4.4 fixed that in software; this lesson gives you the fix with one capacitor.</li>
<li><strong>Team project:</strong> an ESP32 board restarts exactly when Wi-Fi turns on, although the code has no bug.</li>
<li><strong>At work (internship):</strong> the schematic reviewer's very first question is "does every power pin of the chip have a bypass capacitor?".</li>
</ul>
<p>↪ <strong>Already learned in IOT102 3.2</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Reading the components in your KIT</a>): you have seen capacitors in the KIT and you know an electrolytic one has a negative leg. And <strong>IOT102 4.4</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">Debouncing buttons properly</a>): debouncing in software. Here we go deeper: what a capacitor really does to voltage over time, what is inside the chip, and measuring it with programs.</p>
<p><strong>Everyday picture.</strong> Recall from lesson 1.1 that voltage is like a difference in water level. A capacitor is like <em>a pipe blocked by a rubber membrane</em>. Water cannot pass through the membrane, but when you push water in on one side the membrane bulges and pushes water out on the other side: from outside it looks as if water flows "through" the capacitor, but only <em>while the membrane is stretching or relaxing</em>. Once the membrane is fully stretched and still, no more flow. The bigger the membrane (the bigger the capacitor), the more water it holds.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Idea 1</span><span class="lz-t">A capacitor stores charge</span><span class="lz-d">Q = C × V: more voltage or a bigger capacitor means more stored charge.</span></div>
  <div class="lz-step"><span class="lz-k">Idea 2</span><span class="lz-t">Current flows only when voltage changes</span><span class="lz-d">Steady (DC) voltage is blocked; fast-changing voltage passes.</span></div>
  <div class="lz-step"><span class="lz-k">Idea 3</span><span class="lz-t">Charging and discharging take time</span><span class="lz-d">Through a resistor R, a capacitor C needs about R × C seconds to change noticeably.</span></div>
  <div class="lz-step"><span class="lz-k">Idea 4</span><span class="lz-t">Two main jobs</span><span class="lz-d">Supply instant current to a chip (bypass) and slow a signal down (filtering).</span></div>
</div>

<h3>1. What a capacitor is: two plates and an insulating layer</h3>
<p>Inside, a capacitor is <strong>two metal plates very close together, separated by an insulating layer</strong> called the dielectric. Put a voltage across the plates: electrons pile onto one plate (it becomes negative) and leave the other (it becomes positive). The insulator stops them jumping across, so the charge is trapped. Remove the source and the capacitor still holds its voltage for a while.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Capacitance C</span><span class="v">How much charge it holds per volt. Unit: farad (F).</span></div>
  <div class="kv"><span class="k">µF, nF, pF</span><span class="v">1 µF = 0.000001 F; 1 nF = 0.001 µF; 1 pF = 0.001 nF. Capacitors in digital circuits range from pF to a few hundred µF.</span></div>
  <div class="kv"><span class="k">Charge Q = C × V</span><span class="v">A 100 nF capacitor at 5 V holds 0.5 µC (micro-coulombs).</span></div>
  <div class="kv"><span class="k">Energy E = ½ × C × V²</span><span class="v">A 470 µF capacitor at 5 V holds about 5.9 mJ. Small, but enough to supply a short current pulse to a chip.</span></div>
</div>
<p>The last two numbers are part E of the program <code>01-hang-so-thoi-gian.c</code> (run in section 2). You do not need to memorise formulas, only this: <em>a bigger capacitor holds more, and higher voltage holds more (with the square of the voltage)</em>.</p>
<h4>Current through a capacitor: only when voltage changes</h4>
<p>The simplest formula for a capacitor is <code>I = C × (how fast voltage changes per second)</code>. "How fast voltage changes" (volts per second, written dV/dt) is just "how steeply the voltage is climbing or falling". A concrete example: a 100 nF capacitor whose voltage rises by 1 V in 1 ms gives <code>I = 100 nF × (1 V / 0.001 s) = 0.1 mA</code>. Steady DC voltage has dV/dt = 0, so I = 0: a capacitor <strong>blocks steady DC</strong>. Fast-changing voltage gives larger current: a capacitor <strong>lets fast-changing signals through</strong>. The table below is the "virtual resistance" of a 100 nF capacitor at different frequencies (called reactance, Xc = 1 / (2π f C)):</p>
<div class="out">== C. Dung kháng Xc = 1/(2 pi f C) của tụ 100 nF, và cả cuộn cảm ký sinh ESL = 1 nH (ví dụ giả định) ==
  f (Hz)        Xc (ohm)      X_ESL (ohm)   |X tổng| (ohm)
  50            31830.9886    0.0000        31830.9886  
  1000          1591.5494     0.0000        1591.5494   
  100000        15.9155       0.0006        15.9149     
  1000000       1.5915        0.0063        1.5853      
  16000000      0.0995        0.1005        0.0011      
  50000000      0.0318        0.3142        0.2823      
tần số tự cộng hưởng của tụ + ESL: f0 = 1/(2 pi sqrt(L C)) = 15.92 MHz</div>
<p>Reading it: at 50 Hz (mains) a 100 nF capacitor resists like 31.8 kΩ; at 1 MHz only 1.6 Ω; at 16 MHz (the UNO's clock rate) about 0.1 Ω. So <em>the higher the frequency, the more a capacitor acts like a plain wire</em>. The "X_ESL" column tells something real: an actual capacitor also has a small parasitic inductor from its legs and body (ESL, assumed 1 nH in this example). Around 16 MHz this effect cancels the reactance, and beyond that the part behaves more like an inductor than a capacitor. This is why people connect several different capacitors in parallel (section 4).</p>
<div class="callout danger"><p><strong>Safety: capacitors keep charge after unplugging.</strong> Large capacitors in power adapters, camera flashes and chargers can hold dangerous voltage (hundreds of volts) long after being unplugged. <strong>Never open mains-powered 220 V equipment and never touch capacitors inside it without someone qualified guiding you.</strong> In this course we only work with low voltage (batteries, USB, 3.3 V/5 V) or simulation.</p></div>

<h3>2. The RC time constant: how fast a capacitor charges</h3>
<p>Connect a source Vs, a series resistor R, then a capacitor C to ground. At first the capacitor is empty, so the whole source voltage drops across R and the charging current is largest: <code>I = Vs / R</code>. The capacitor fills up, its voltage rises, the voltage left on R shrinks, the current falls, and the capacitor charges <em>more and more slowly</em>. Like filling a tank through a narrow inlet: fast when empty, trickling when almost full. The result is an exponential curve, not a straight line.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">At 0</span><span class="lz-t">Capacitor empty, V_C = 0</span><span class="lz-d">All of Vs drops across R; charging current is largest = Vs / R.</span></div>
  <div class="lz-step"><span class="lz-k">After 1 τ</span><span class="lz-t">V_C ≈ 63.2 % of Vs</span><span class="lz-d">τ = R × C (read "tau"), measured in seconds.</span></div>
  <div class="lz-step"><span class="lz-k">After 3 τ</span><span class="lz-t">V_C ≈ 95 %</span><span class="lz-d">Charging current is now a small fraction of the initial one.</span></div>
  <div class="lz-step"><span class="lz-k">After 5 τ</span><span class="lz-t">V_C ≈ 99.3 %</span><span class="lz-d">Considered full: people say "settled".</span></div>
</div>
<p>The three formulas you need (they are in the code below, one function each):</p>
<pre><code class="language-c">// Capacitor voltage while CHARGING through R from source vs, starting at 0 V
static double v_charge(double vs, double r, double c, double t) {
  return vs * (1.0 - exp(-t / (r * c)));
}
// While DISCHARGING: starts at v0, falls toward 0 V
static double v_discharge(double v0, double r, double c, double t) {
  return v0 * exp(-t / (r * c));
}
// Time to charge up to threshold vth (vth must be below vs)
static double t_to_reach(double vs, double vth, double r, double c) {
  return -r * c * log(1.0 - vth / vs);
}</code></pre>
<p><code>exp(x)</code> is e to the power x (needs <code>-lm</code> when compiling). <code>v_charge</code> gives the capacitor voltage while charging: starting at 0, approaching <code>vs</code>. <code>v_discharge</code> covers discharging: starting at <code>v0</code>, falling to 0. <code>t_to_reach</code> answers the reverse question "how long until the capacitor reaches this threshold?" using the natural logarithm <code>log</code>. Running it with a 100 nF capacitor, a 10 kΩ resistor, and a 5 V source (τ = 10 000 × 100 nF = 1 ms):</p>
<div class="out">== A. Hằng số thời gian tau = R x C của vài cặp thường gặp ==
R =    1000 ohm, C =    0.100 uF  =&gt;  tau =    0.1000 ms
R =   10000 ohm, C =    0.100 uF  =&gt;  tau =    1.0000 ms
R =   10000 ohm, C =   10.000 uF  =&gt;  tau =  100.0000 ms
R =    4700 ohm, C =   47.000 uF  =&gt;  tau =  220.9000 ms
R = 1000000 ohm, C =    1.000 uF  =&gt;  tau = 1000.0000 ms
…
== B. NẠP tụ 100 nF qua 10 kohm từ nguồn 5 V (tau = 1.0 ms) ==
  t/tau   t(ms)   V_tu(V)   %cua_5V   dong_nap(mA)
   0.0    0.00    0.000       0.0      0.5000
   0.5    0.50    1.967      39.3      0.3033
   1.0    1.00    3.161      63.2      0.1839
   2.0    2.00    4.323      86.5      0.0677
   3.0    3.00    4.751      95.0      0.0249
   4.0    4.00    4.908      98.2      0.0092
   5.0    5.00    4.966      99.3      0.0034</div>
<p>Read three things carefully. (1) The <code>%cua_5V</code> column is exactly 63.2 % at 1 τ, 86.5 % at 2 τ, 95.0 % at 3 τ, 99.3 % at 5 τ: <em>these percentages do not depend on R, C or the source</em>, only on the number of τ. (2) The charging current falls from 0.5 mA to 0.0034 mA: biggest at the start, just like the tank. (3) The first lines show τ can be as small as 0.1 ms or as large as 1 second depending on the R, C pair; the 4.7 kΩ with 47 µF pair gives 220.9 ms.</p>
<p>Discharging is also an exponential, mirrored: the capacitor starts at its voltage and falls toward 0, leaving 36.8 % after 1 τ. And the question "how long until the threshold" is very common when a microcontroller reads a pin through an RC network:</p>
<div class="out">== C. XẢ tụ từ 5 V qua 10 kohm ==
  t/tau   t(ms)   V_tu(V)   con_lai(%)
   0.0    0.00    5.000     100.0
   0.5    0.50    3.033      60.7
   1.0    1.00    1.839      36.8
   2.0    2.00    0.677      13.5
   3.0    3.00    0.249       5.0
   4.0    4.00    0.092       1.8
   5.0    5.00    0.034       0.7
…
== D. Bao lâu để tụ nạp tới ngưỡng (nguồn 5 V, tau = 1 ms) ==
tới 1.5 V (30% của 5 V): t = 0.357 ms = 0.36 tau
tới 2.5 V (50% của 5 V): t = 0.693 ms = 0.69 tau
tới 3.0 V (60% của 5 V): t = 0.916 ms = 0.92 tau
tới 4.5 V (90% của 5 V): t = 2.303 ms = 2.30 tau</div>
<p>Look at the 3.0 V line: <strong>0.916 ms, that is 0.92 τ</strong>. 3.0 V is 60 % of 5 V, a real threshold of a microcontroller pin (see section 6). And 4.5 V (90 %) takes 2.30 τ. <em>To slow a signal down by some amount, choose τ equal to that amount.</em></p>
<p><strong>"What if…?"</strong> If you raise R tenfold and keep C: τ is ten times larger, the capacitor charges ten times slower, but the starting current is also ten times smaller. If you raise C tenfold: τ is again ten times larger, but the starting current is <em>unchanged</em> and the capacitor stores ten times more. If you connect a capacitor straight to a source with no R: R ≈ 0 so in theory τ ≈ 0 and the charging current is huge for an instant; in practice it is limited by the small resistance of wires and the source, and you hear a "tick" or see a small spark when charging a large capacitor from a battery. That is why real circuits often include a small resistor.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "5 τ" does not mean "completely full".</strong> The exponential only <em>approaches</em> Vs, it never touches it. After 5 τ the capacitor is at 99.3 %, meaning about 0.034 V is still missing in the 5 V example. For the UNO's 10-bit ADC one step is 4.88 mV (computed in program 07), so a 0.034 V shortfall is about 7 steps: enough to skew a reading. Do not write code that waits "exactly 5 τ and then reads" without checking the accuracy you need.</p></div>
<h4>Inside firmware: simulating RC with a loop</h4>
<p>A microcontroller has no fast <code>exp()</code>. When you need "a filter like a capacitor", you compute it in small steps: each step dt, the voltage moves a fraction <code>dt / τ</code> of the remaining distance to the target. The code is a single line:</p>
<pre><code class="language-c">// One time step dt: v moves toward vs by the fraction dt/tau
static double rc_step(double v, double vs, double dt, double tau) {
  return v + (vs - v) * (dt / tau);
}</code></pre>
<p>Try splitting 1 τ into 1, 2, 10 and 100 steps:</p>
<div class="out">== A. Chia nhỏ thời gian: sau 1 tau thì v bao nhiêu? (đúng: 3.1606 V) ==
dt = 1.00 tau (  1 bước):  v(1 tau) = 5.0000 V,  sai lệch +1.8394 V
dt = 0.50 tau (  2 bước):  v(1 tau) = 3.7500 V,  sai lệch +0.5894 V
dt = 0.10 tau ( 10 bước):  v(1 tau) = 3.2566 V,  sai lệch +0.0960 V
dt = 0.01 tau (100 bước):  v(1 tau) = 3.1698 V,  sai lệch +0.0092 V</div>
<p>The finer the steps, the closer to the exact value (3.1606 V): 10 steps are off by 0.096 V, 100 steps by only 0.009 V. This is exactly the exponential moving average (EMA) filter you will meet in lesson 8.2: <code>y += α × (x − y)</code> with α ≈ dt / τ. <em>Note:</em> α = dt / τ is only an approximation, good when α is small (this is the "advance a fraction dt/τ" step above). The exact formula for a discrete filter that matches a real RC is α = dt / (τ + dt), i.e. τ = dt × (1 − α) / α. For example α = 1/4 and dt = 1 ms give τ = 3 ms (not 4 ms); section 6 uses this exact form. Both agree when dt ≪ τ. But do not let α get too big:</p>
<div class="out">== B. dt LỚN HƠN tau: bước nhảy vọt qua đích, rồi dao động tăng dần ==
bước 1 (dt = 2.5 tau): v =    12.500 V
bước 2 (dt = 2.5 tau): v =    -6.250 V
bước 3 (dt = 2.5 tau): v =    21.875 V
bước 4 (dt = 2.5 tau): v =   -20.312 V
bước 5 (dt = 2.5 tau): v =    42.969 V
bước 6 (dt = 2.5 tau): v =   -51.953 V</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a time step larger than 2 τ makes the calculation "explode".</strong> With dt = 2.5 τ (α = 2.5) the voltage jumps past the target and then swings ever wider: 12.5 V, −6.25 V, 21.9 V… while the source is only 5 V. The swing only dies out when α &lt; 2, and the approach is <em>smooth and one-directional</em> only when α ≤ 1. For a firmware filter, keep 0 &lt; α ≤ 1.</p></div>

<h3>3. Kinds of capacitors: ceramic, electrolytic, and polarity</h3>
<p>The same 100 nF comes in several "families", each suited to a job. This lesson teaches the two you meet most often in kits and on boards, ceramic and electrolytic; the other two are only for recognition.</p>
<p>The picture above (if shown) lines up the families side by side: an orange drop-shaped through-hole ceramic disc, a tiny surface-mount ceramic the size of a grain of rice, a cylindrical electrolytic with a light stripe on one side, and a box-shaped film capacitor. The text below stands on its own without the picture.</p>
<table>
  <thead><tr><th>Family</th><th>Polarity</th><th>Typical capacitance</th><th>Used for</th><th>Key point</th></tr></thead>
  <tbody>
    <tr><td>Ceramic (multilayer type called MLCC)</td><td>NO polarity</td><td>pF to a few tens of µF</td><td>100 nF bypass beside a chip, noise filtering, buttons</td><td>Small, cheap, fast; X7R/X5R types change capacitance with voltage and temperature</td></tr>
    <tr><td>Aluminium electrolytic</td><td>Polarised: positive (+) and negative (−) leg</td><td>1 µF to thousands of µF</td><td>Power smoothing, a "reserve" for motors and Wi-Fi</td><td>Big, has series resistance ESR, ages with temperature; wrong polarity can destroy it</td></tr>
    <tr><td>Tantalum</td><td>Polarised</td><td>a few µF to a few hundred µF</td><td>Compact power smoothing on small boards</td><td>Small and stable, but reverse polarity or over-voltage can short and burn</td></tr>
    <tr><td>Film</td><td>No polarity</td><td>nF to a few µF</td><td>Audio, precise filtering, mains circuits</td><td>Stable and durable; usually bigger than a ceramic of equal value</td></tr>
  </tbody>
</table>
<h4>Ceramic: small and fast, but the "label value" is not always what you get</h4>
<p>Class 2 ceramics (marked X7R, X5R and so on) change capacitance with temperature; the codes follow the EIA standard: X7R covers −55 to +125 °C and X5R covers −55 to +85 °C, both with capacitance staying within ±15 % over temperature. Less well known: when you apply DC voltage to a class 2 ceramic, <strong>its real capacitance drops</strong> (the "DC bias" effect), and drops more when the voltage is near the rating and when the part packs large capacitance into a small case. In practice a ceramic labelled 10 µF may keep only a fraction of that at high voltage. Check the DC-bias plot in the maker's datasheet (reading plots is in lesson 2.5) before trusting the label.</p>
<h4>Electrolytic: polarity, voltage rating and ESR</h4>
<p>Finding polarity: the can has a light stripe with a "−" sign running along the negative side, and the positive (+) leg is usually longer on a new part whose legs are uncut. <strong>The (+) leg must go toward the higher voltage.</strong> Two more numbers are printed on the can: capacitance (for example 470 µF) and rated voltage (for example 16 V). The voltage across the capacitor must stay below the rating; the usual rule of thumb is to pick a rating well above the working voltage (for example a 10 V or 16 V part for a 5 V circuit), because running near the rating shortens life. ESR (equivalent series resistance) is a "hidden resistor" in series with the capacitor; electrolytics have larger ESR than ceramics, so they handle slow current pulses well but cannot follow a chip's very fast pulses.</p>
<div class="callout danger"><p><strong>Careful — reversing an electrolytic capacitor.</strong> Applying reverse voltage, or exceeding the rating, can produce gas and heat inside; the can has a scored vent on top to release pressure, and the part can bulge, pop loudly and spray liquid. Wear eye protection when testing circuits with large electrolytics, always observe polarity, and <strong>never connect an electrolytic capacitor to 220 V mains</strong>.</p></div>
<p><strong>A real story:</strong> in the early 2000s, many computer motherboards and electronic products failed in large numbers because electrolytic capacitors bulged and leaked electrolyte. The industry calls it the "capacitor plague", and the cause usually cited is poor-quality electrolyte. Lesson for hardware makers: an electrolytic capacitor has a <em>limited lifetime</em> (depending on operating temperature), it is not forever; pick makers whose datasheets state lifetime clearly, and keep them away from heat sources.</p>
<h4>Reading the code on a small ceramic capacitor</h4>
<p>A through-hole ceramic often has three digits printed on it, in picofarads (pF). The first two digits are the value, the third digit is <em>how many zeros to append</em>, so <code>104</code> is 10 followed by 4 zeros: 100 000 pF = 100 nF. A trailing letter is the tolerance (J = ±5 %, K = ±10 %, M = ±20 %).</p>
<pre><code class="language-c">// 3-digit capacitor code: two digits x 10^(third digit), unit picofarad (pF)
static double code_to_pf(const char *code) {
  int a = code[0] - '0', b = code[1] - '0', m = code[2] - '0';
  return (a * 10 + b) * pow(10.0, m);
}
// Fourth letter: tolerance
static int tol_percent(char letter) {
  if (letter == 'J') return 5;
  if (letter == 'K') return 10;
  if (letter == 'M') return 20;
  return -1;
}</code></pre>
<div class="out">== A. Giải mã số in trên tụ ==
104K =&gt; 100000 pF = 100 nF, sai số +/-10%
103K =&gt; 10000 pF = 10 nF, sai số +/-10%
223K =&gt; 22000 pF = 22 nF, sai số +/-10%
105K =&gt; 1000000 pF = 1 uF, sai số +/-10%
471J =&gt; 470 pF, sai số +/-5%
220J =&gt; 22 pF, sai số +/-5%
473M =&gt; 47000 pF = 47 nF, sai số +/-20%</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing <code>103</code> with <code>104</code>.</strong> The two parts look identical, only the last digit differs: 103 is 10 nF, 104 is 100 nF, exactly 10 times apart. A 10 nF part used as a bypass capacitor is smaller than recommended; a 100 nF part dropped into a button filter calculated for 10 nF gives a τ ten times larger. How to avoid it: keep each type in a labelled compartment and re-read the printed digits before inserting.</p></div>
<h4>Combining capacitors</h4>
<p>Two tanks joined at the bottom hold more: <strong>capacitors in parallel add their capacitance</strong>. Two tanks in a chain, where water must pass through both: <strong>capacitors in series give less than the smallest one</strong>.</p>
<pre><code class="language-c">// Parallel: add. Series: reciprocal of the sum of reciprocals
static double c_parallel(double a, double b) { return a + b; }
static double c_series(double a, double b) { return 1.0 / (1.0 / a + 1.0 / b); }</code></pre>
<div class="out">== B. Ghép tụ ==
100 nF song song 100 nF = 200 nF
100 nF song song 10 uF  = 10.1 uF
100 nF nối tiếp 100 nF = 50 nF
10 uF nối tiếp 100 nF  = 0.0990 uF (gần bằng tụ nhỏ hơn)</div>
<p>Note the last line: 10 µF in series with 100 nF gives 0.099 µF, practically just the small one. And <code>100 nF in parallel with 10 µF = 10.1 µF</code> is the kind of pair you will meet in section 4.</p>

<h3>4. The 100 nF capacitor beside a chip's power pin: a reservoir next to the tap</h3>
<p>Look at any board and you will see a small capacitor every few millimetres next to a chip's power pin. It is a <strong>bypass</strong> capacitor (also called a decoupling capacitor). The reason lies in how a chip draws current.</p>
<h4>Inside the chip: current arrives in pulses, not steadily</h4>
<p>Modern digital chips are built from CMOS gates (lesson 3.5 teaches them properly). Remember two ideas: a CMOS gate draws almost <em>no current while idle</em>; each time it <em>changes state</em> 0 ↔ 1, it charges or discharges the tiny capacitances of the next gates and so draws a very short pulse of current. With an ATmega328P at 16 MHz there is a clock edge every 62.5 ns, and at each edge thousands of gates switch together: the whole chip's current looks like dense pulses a few nanoseconds (ns, billionths of a second) wide.</p>
<p>The problem: supply wires, PCB traces and even the chip's legs have a small <strong>inductance</strong>, meaning they "resist" fast changes in current (lesson 2.3 teaches inductors; here just remember that a longer wire resists fast current changes more). Current wants to jump suddenly but the wire does not let it, so the voltage at the chip pin <strong>sags</strong> and then <strong>rebounds</strong>. A 100 nF capacitor placed right at the pin plays <em>a small reservoir right beside the tap</em>: the chip takes its current pulse from the capacitor almost instantly, while the distant source only has to refill the capacitor slowly.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Source (USB, battery, regulator)</span><span class="lz-v">Refills the capacitor slowly through long wires (with resistance and inductance)</span></div>
  <div class="lz-layer"><span class="lz-k">Large 10 µF capacitor (bulk)</span><span class="lz-v">Shared reserve for the whole board: covers slower swings (microseconds to milliseconds)</span></div>
  <div class="lz-layer"><span class="lz-k">100 nF ceramic at the pin</span><span class="lz-v">Local reservoir: supplies current pulses a few nanoseconds wide</span></div>
  <div class="lz-layer"><span class="lz-k">Chip's VCC and GND pins</span><span class="lz-v">Where thousands of CMOS gates change state on every clock edge</span></div>
</div>
<p>The picture above (if shown) draws a square microcontroller soldered on a green circuit board, a small ceramic capacitor tucked right against its power pin, and a larger electrolytic capacitor further away: a small reservoir close by and a big one far away.</p>
<h4>Try it with a model: with and without the capacitor</h4>
<p>The program <code>05-bypass-100nf.c</code> computes the voltage at a chip's power pin when it draws 20 mA pulses 5 ns wide on every 16 MHz clock edge. The model has a supply wire with resistance and inductance, a 100 nF capacitor, and a trace from the capacitor to the chip pin. Both nodes (node A is the capacitor, node B is the chip pin) are updated in 20 ps steps: the current in an inductor grows with (voltage across it) / L, and a capacitor's voltage changes with (current in − current out) / C.</p>
<pre><code class="language-c">// 5 V supply --(R1, L1: long supply wire)--&gt; [node A: bypass cap cA] --(R2, L2: trace to chip pin)--&gt; [node B: chip, internal capacitance cB]
static Span simulate(int has_cap, double l2) {
  const double VS = 5.0, R1 = 0.1, L1 = 50e-9, R2 = 0.5;
  const double CA = 100e-9, CB = 100e-12, DT = 20e-12;
  double va = VS, vb = VS, i1 = 0.0, i2 = 0.0;
  Span s = {1e9, -1e9};
  long steps = (long)(5e-6 / DT);
  for (long k = 0; k &lt; steps; k++) {
    double t = k * DT;
    if (has_cap) {
      i1 += (VS - va - R1 * i1) / L1 * DT;          // current in supply inductance
      i2 += (va - vb - R2 * i2) / l2 * DT;          // current in trace to chip
      va += (i1 - i2) / CA * DT;
      vb += (i2 - i_load(t)) / CB * DT;
    } else {
      i1 += (VS - vb - R1 * i1) / L1 * DT;          // no cap: chip hangs directly on the supply wire
      vb += (i1 - i_load(t)) / CB * DT;
    }
    if (t &gt; 3e-6) { if (vb &lt; s.vmin) s.vmin = vb; if (vb &gt; s.vmax) s.vmax = vb; }   // measure only after settling
  }
  return s;
}</code></pre>
<div class="out">== Điện áp tại chân nguồn chip (nguồn 5 V), 5 us mô phỏng, đo từ 3 us trở đi ==
giả định: dây nguồn L1 = 50 nH, R1 = 0.1 ohm; xung tải 20 mA x 5 ns mỗi 62.5 ns; điện dung trong chip 100 pF

1) Không có tụ bypass:               min = 4.570 V, max = 5.433 V, dao động = 0.863 V
2) Tụ 100 nF sát chân (L2 = 2 nH):    min = 4.909 V, max = 5.089 V, dao động = 0.180 V
3) Tụ 100 nF để xa chân (L2 = 20 nH): min = 4.118 V, max = 5.931 V, dao động = 1.814 V

xung dòng nhỏ nhưng nhanh: dòng trung bình chỉ 1.6 mA, còn đỉnh là 20 mA</div>
<p>This is a <strong>model example with assumptions</strong> (L1 = 50 nH, R1 = 0.1 Ω, 100 pF inside the chip, 20 mA × 5 ns pulses): real numbers depend on layout and parts. The trend, however, matches reality: a capacitor <strong>at the pin</strong> keeps the swing near 0.18 V; <strong>no capacitor</strong> gives a 0.86 V swing; a capacitor placed <strong>far from the pin</strong> (connection with 10 times more inductance) loses most of its benefit and, in this model, is even worse than no capacitor because the long connection and the chip's capacitance form a resonant circuit. The average current is only 1.6 mA, but the peak is 20 mA: <em>it is the peak that causes the sag</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting the bypass capacitor "somewhere on the board".</strong> A 100 nF capacitor 3–4 cm from the chip at the end of a long trace is almost useless against fast pulses. Rule: the capacitor sits <em>right at</em> the VCC–GND pins it serves, with the shortest path to the pins, and that path comes before joining the shared supply network. On a breadboard, plug the capacitor into the rows right beside the chip's pins, with short legs.</p></div>
<p>A chip often has <strong>several power pin pairs</strong>, each needing its own capacitor. The 28-pin ATmega328P has VCC on pin 7, GND on pin 8, AVCC (supply for the analog part, the ADC) on pin 20, AREF (the ADC reference voltage) on pin 21 and another GND on pin 22 (see the pinout in the Microchip datasheet). The datasheet gives specific recommendations for AVCC and AREF, because noise there goes straight into ADC readings.</p>
<p><strong>Real situation: ESP32 resets when Wi-Fi starts.</strong> When it starts transmitting, an ESP32 draws a sudden and much larger current than while merely computing. If the USB port is weak, the cable thin and long, or the supply lacks capacitors, the voltage sags below the threshold and the chip resets itself; ESP-IDF prints the line <code>Brownout detector was triggered</code>. Prevention: use a good supply and cable, add a large capacitor (tens to a few hundred µF, following Espressif's hardware design guidelines for your circuit) close to the module's power pin, and always keep the 100 nF bypass. Chapter 11 returns to this in more detail.</p>
<h4>Why "100 nF + 10 µF" in parallel</h4>
<p>A capacitor works well only over a band of frequencies. A large capacitor (above all an electrolytic, with its big case) has large ESL and ESR, so it self-resonates at a lower frequency and can only support slow changes; a small ceramic capacitor has small ESL, so it can support fast pulses but stores little. (ESL comes from the case and leads, not directly from the capacitance.) In parallel, the 10 µF handles the slow swings, the 100 nF handles the fast ones, and the total is 10.1 µF (computed in section 3).</p>
<h4>Inside the chip: the ADC's sampling capacitor</h4>
<p>The same "small reservoir" idea appears inside the ATmega328P. When you call <code>analogRead()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a>), the ADC connects the input pin to a small internal sampling capacitor (sample-and-hold), waits for it to charge to the sensor's voltage, and only then measures. If the sensor has a <em>large source resistance</em>, the capacitor cannot charge in time, just like the RC capacitor in section 2. The ATmega328P datasheet gives a sampling capacitor of around ten picofarads, the UNO's ADC runs at 125 kHz and samples for 1.5 ADC cycles (≈ 12 µs); the datasheet also recommends a signal source with impedance of about 10 kΩ or less.</p>
<pre><code class="language-c">// The sample capacitor (cs) is just connected to a sensor with source resistance r_src for t_sample
// Returns the voltage reached by the sample cap, starting from v_start
static double sample_voltage(double v_sensor, double v_start, double r_src, double cs, double t_sample) {
  return v_sensor + (v_start - v_sensor) * exp(-t_sample / (r_src * cs));
}</code></pre>
<div class="out">== A. Thời gian lấy mẫu và hằng số thời gian ==
thời gian lấy mẫu = 1.5 / 125 kHz = 12.0 us; một LSB (5 V / 1024) = 4.88 mV

== B. Cảm biến 2.5 V, tụ lấy mẫu vừa đọc kênh khác ở 0 V (trường hợp xấu) ==
  R nguồn      tau = R x 14 pF   điện áp lấy được   sai lệch (LSB)
      1000 ohm      0.014 us       2.5000 V             0.00
     10000 ohm      0.140 us       2.5000 V             0.00
    100000 ohm      1.400 us       2.4995 V             0.10
   1000000 ohm     14.000 us       1.4391 V           217.28

== C. Thêm tụ 100 nF ngay chân ADC (kho điện tích): chia sẻ điện tích khi nối tụ lấy mẫu ==
điện áp tụ ngoài sau khi chia sẻ: 2.49965 V, lệch 0.072 LSB
nhưng RC lọc ở chân: R = 1 Mohm, C = 100 nF =&gt; tau = 100 ms, mất thời gian nạp lại giữa các lần đọc
với R = 10 kohm: tau = 1.0 ms (tần số cắt 159 Hz)</div>
<p>With a source resistance of 1 kΩ, 10 kΩ or 100 kΩ, the error is below 0.1 LSB (one ADC step): invisible. But at 1 MΩ the sampling capacitor only reaches 1.44 V instead of 2.5 V, an error of over 200 steps: the reading is <em>completely wrong</em>. A common remedy is a 100 nF capacitor right at the ADC pin acting as a charge reservoir: when the sampling capacitor connects, the external capacitor's voltage shifts by only about 0.07 LSB. The price is a low-pass RC filter: with R = 1 MΩ, τ = 100 ms, so signals changing faster than a few hertz are blurred. All the numbers here are <strong>an example with assumptions</strong>, with the parameters above taken from the datasheet; the ADC in detail comes in lesson 8.1.</p>

<h3>5. Power filtering: a capacitor smooths ripple</h3>
<p>"Filtering" means making a voltage <em>flatter</em>. You meet two kinds, and both rely on the reservoir: the capacitor fills the dips when the supply sags and absorbs fast bumps.</p>
<p><strong>Kind 1: a power adapter (ripple).</strong> Mains in Vietnam is 50 Hz. After full-wave rectification (using diodes, lesson 2.4; here you only need the result), the voltage looks like a row of "hills" repeating <strong>100 times per second</strong>, each dropping all the way to 0. The smoothing capacitor charges at the peak of each hill and feeds the load in the valley. With load current I and capacitor C, the voltage sags between two hills by <code>ΔV ≈ I / (f × C)</code> with f = 100 Hz (an approximation, valid when ΔV is small compared with the peak).</p>
<pre><code class="language-c">// The cap follows the peaks of |sin|; when |sin| drops below the cap voltage the cap alone feeds the load
static double ripple_sim(double vpk, double f_mains, double i_load, double c, double *vmin_out) {
  double dt = 1e-6, vc = 0.0, vmin = 1e9, vmax = -1e9;
  long steps = (long)(0.3 / dt);                               // 0.3 s = 30 pulses
  for (long k = 0; k &lt; steps; k++) {
    double t = k * dt;
    double vin = vpk * fabs(sin(2 * PI * f_mains * t));        // full-wave rectified
    vc -= i_load * dt / c;                                     // load drains: dv = I dt / C
    if (vin &gt; vc) vc = vin;                                    // diode conducts when source is above the cap
    if (t &gt; 0.2) { if (vc &lt; vmin) vmin = vc; if (vc &gt; vmax) vmax = vc; }
  }
  *vmin_out = vmin;
  return vmax - vmin;
}</code></pre>
<div class="out">== Gợn sóng sau chỉnh lưu toàn sóng: đỉnh 9 V, tải 100 mA, 100 xung/s ==
  C (uF)    gợn mô phỏng (V)   V_min (V)   công thức I/(f x C) (V)
      100        5.646          3.354        10.000
      470        1.681          7.319         2.128
     2200        0.410          8.590         0.455
    10000        0.095          8.905         0.100

== Cùng C = 470 uF, đổi dòng tải ==
tải    10 mA: gợn 0.198 V, V_min = 8.802 V
tải   100 mA: gợn 1.681 V, V_min = 7.319 V
tải   500 mA: gợn 5.874 V, V_min = 3.126 V</div>
<p>Reading the result: a 10 000 µF capacitor gives a ripple of only 0.095 V, very close to the formula (0.100 V). The 100 µF capacitor gives a simulated ripple of 5.6 V while the formula says 10 V: <em>the formula breaks</em> because the ripple is already nearly as large as the peak. And when the load rises to 500 mA with a 470 µF capacitor, the lowest voltage sags to 3.1 V: the regulator after this supply (lesson 1.4) no longer has enough input voltage, and the board resets at random. The model uses an ideal diode and a 9 V peak source (an <strong>assumed example</strong>), not a measurement of a specific adapter.</p>
<p><strong>Kind 2: filtering signal noise.</strong> A resistor and a capacitor form a <strong>low-pass filter</strong>: slow signals pass, fast ones are blocked. The cut-off frequency is <code>fc = 1 / (2π R C)</code>. With R = 10 kΩ and C = 100 nF, fc ≈ 159 Hz; with 10 kΩ and 10 µF it is only 1.6 Hz (see part D of <code>03-ma-tu-ghep-tro-khang.txt</code>). Fast noise on a sensor wire is weakened while a slowly changing temperature signal still passes. The same principle turns PWM into an analog voltage (lesson 8.4).</p>
<div class="callout ok"><p><strong>Tip:</strong> when a slow sensor (temperature, light) gives jumpy readings, try a 100 nF capacitor from the signal pin to GND, as close to the microcontroller pin as possible. Remember it forms an RC filter together with the sensor's source resistance (the ADC part of section 4).</p></div>

<h3>6. Filtering button noise: the capacitor slows the bounce</h3>
<p>A mechanical button does not close cleanly like an ideal switch: the two metal contacts touch, bounce apart a few times over a few hundred microseconds to a few milliseconds, then finally stick. This is <strong>contact bounce</strong>. A microcontroller reads far faster than that, so it sees one press as a dozen on-off flickers.</p>
<p>↪ <strong>Already learned in IOT102 4.4:</strong> software debouncing (read, wait a few tens of ms, read again). Here is the second way: <strong>hardware debouncing</strong> with a capacitor. The idea: the button has a pull-up resistor to the supply; pressing connects the pin to ground. Add a capacitor C from the pin to ground. While the button bounces closed, the capacitor discharges fast through the contact; while the button bounces open, the capacitor can only charge <em>slowly</em> through the pull-up resistor. If the open gap is shorter than the time the capacitor needs to reach the threshold, the microcontroller pin never sees "high".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Idle: pin at HIGH</span><span class="lz-d">The pull-up resistor connects the pin to the supply, the capacitor is full.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Press: contact closes</span><span class="lz-d">The capacitor discharges very fast to ground through the contact (small resistance): the pin goes LOW.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Bounce: contact briefly opens</span><span class="lz-d">The capacitor recharges slowly through the pull-up (τ = R × C); before it reaches the HIGH threshold the contact closes again.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Settled: pin reads LOW</span><span class="lz-d">The microcontroller sees exactly one change.</span></div>
</div>
<p>A microcontroller pin reads a level using two thresholds. For an ATmega328P at 5 V, the datasheet (in its electrical characteristics section) gives the maximum low-level input voltage as 0.3 × VCC and the minimum high-level as 0.6 × VCC; in between is an undefined region (open the datasheet and re-check it for your own supply conditions; these values differ between datasheet revisions and with supply conditions, so take the real numbers from the DC Characteristics table of the datasheet you use. The model only needs two thresholds to illustrate the idea). With VCC = 5 V that is 1.5 V and 3.0 V. The program <code>04-loc-nut-bam-rc.c</code> simulates a button that bounces for 12 changes (7 on press, 5 on release) with a <strong>model example</strong>: 10 kΩ pull-up, 100 Ω contact resistance when closed, and the convention "in the middle region the pin keeps its old level".</p>
<pre><code class="language-c">// Pin model: reads LOW if v &lt; vil, HIGH if v &gt; vih, in between KEEPS the old state
static int read_pin(double v, int old, double vil, double vih) {
  if (v &lt; vil) return 0;
  if (v &gt; vih) return 1;
  return old;
}</code></pre>
<p>First with no capacitor: the microcontroller sees every bounce.</p>
<div class="out">== B. Không có tụ: vi điều khiển thấy từng lần dội ==
   t =  1.000 ms: chân đọc thành LOW (v = 0.05 V)
   t =  1.200 ms: chân đọc thành HIGH (v = 5.00 V)
   t =  1.500 ms: chân đọc thành LOW (v = 0.05 V)
   t =  1.560 ms: chân đọc thành HIGH (v = 5.00 V)
   t =  2.760 ms: chân đọc thành LOW (v = 0.05 V)
   t =  3.000 ms: chân đọc thành HIGH (v = 5.00 V)
   t =  3.300 ms: chân đọc thành LOW (v = 0.05 V)
   t = 20.000 ms: chân đọc thành HIGH (v = 5.00 V)
   t = 20.100 ms: chân đọc thành LOW (v = 0.05 V)
   t = 20.300 ms: chân đọc thành HIGH (v = 5.00 V)
   t = 20.500 ms: chân đọc thành LOW (v = 0.05 V)
   t = 20.700 ms: chân đọc thành HIGH (v = 5.00 V)</div>
<p>Twelve changes: your single press is counted several times. Now add a 100 nF capacitor (τ = 10 kΩ × 100 nF = 1 ms):</p>
<div class="out">== C. Có tụ 100 nF (tau = 1 ms) với ngưỡng 0.3 Vcc / 0.6 Vcc ==
   t =  1.011 ms: chân đọc thành LOW (v = 1.43 V)
   t =  2.465 ms: chân đọc thành HIGH (v = 3.00 V)
   t =  2.768 ms: chân đọc thành LOW (v = 1.38 V)
   t = 21.605 ms: chân đọc thành HIGH (v = 3.00 V)</div>
<p>From 12 changes down to 4, but still not clean: at t = 2.465 ms the pin still reads HIGH once, because in this example the open gap lasts 1.2 ms (from 1.56 ms to 2.76 ms), longer than τ, so the capacitor has time to charge to 3.0 V. Lesson: <em>τ must exceed the longest open gap</em>, not just the average bounce. Compare several capacitor values:</p>
<div class="out">== D. So sánh theo giá trị tụ (R kéo lên 10 kohm, ngưỡng 1.5 V / 3.0 V) ==
  tụ        tau      số lần chân đổi   thời điểm ổn định cuối
  không có   0.0 ms        12           20.700 ms
  10 nF       0.1 ms        12           20.790 ms
  100 nF      1.0 ms         4           21.605 ms
  1 uF       10.0 ms         2           29.735 ms</div>
<p>A 10 nF capacitor (τ = 0.1 ms) is useless. 100 nF still leaks one. 1 µF (τ = 10 ms) is clean: 2 changes (one press, one release). But at a price: on release the pin only goes HIGH at 29.7 ms, almost 9 ms after the last bounce (20.7 ms). That is the <strong>trade-off</strong> of every filter: the cleaner it is, the later it responds.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — wiring the capacitor straight across the button with no resistor.</strong> If the capacitor is full when the button closes, it dumps all its charge through the contact in an instant with a large current, wearing the contact. Real circuits often add a small series resistor with the button (tens to a few hundred Ω; the model above uses 100 Ω as an <em>assumption</em>). Also remember the ATmega328P's <em>internal</em> pull-up (enabled with <code>INPUT_PULLUP</code>) is only about 20–50 kΩ according to the datasheet, larger than a 10 kΩ external one, so τ is bigger and the button slower than if you calculated with 10 kΩ.</p></div>
<h4>An "RC filter in software"</h4>
<p>The formula from section 2 also runs in code: every 1 ms, read the pin once, let a variable <code>y</code> (0 to 1000) move 1/4 of the way toward the level just read, and use two thresholds (300 and 700) to decide "pressed". That is a virtual capacitor with τ = 3 ms. The code below uses a <code>struct</code> (it groups the two variables <code>y</code> and <code>out</code> into one "box" named <code>Filter</code>) and a pointer <code>Filter *f</code>: <code>f-&gt;y</code> means "the variable y inside the box f points to"; passing a pointer lets the function modify the original box rather than a copy.</p>
<pre><code class="language-c">typedef struct { int y; bool out; } Filter;      // y runs 0..1000, out is the filtered level

// Call every 1 ms with x = pin reading (1 = high, 0 = low). Returns true if out just changed
bool filterStep(Filter *f, int x) {
  f-&gt;y += (x * 1000 - f-&gt;y) / 4;                 // like a capacitor: y moves 1/4 of the remaining distance
  bool before = f-&gt;out;
  if (f-&gt;y &gt;= 700) f-&gt;out = true;                // the 300..700 gap acts like two thresholds
  else if (f-&gt;y &lt;= 300) f-&gt;out = false;
  return f-&gt;out != before;
}</code></pre>
<pre><code class="language-c">// Play one "bouncy press" toward level &#96;to&#96;; return ms from the press until out changed (-1 if never)
static const int GAPS[4] = {1, 2, 1, 3};          // hold times between bounces (ms)
int bounceTo(Filter *f, int to, int verbose) {
  int level = to, ms = 0, detected = -1;
  for (int phase = 0; phase &lt; 5; phase++) {
    int hold = phase &lt; 4 ? GAPS[phase] : 30;       // finally hold steady for 30 ms
    for (int k = 0; k &lt; hold; k++) {
      ms++;                                        // (on Arduino: delay(1); x = digitalRead(PIN_IN);)
      bool ch = filterStep(f, level);
      if (verbose &amp;&amp; ms &lt;= 14) printf("  %2d   %d  %4d   %d%s&#92;n", ms, level, f-&gt;y, f-&gt;out ? 1 : 0, ch ? "   &lt;== out đổi" : "");
      if (ch &amp;&amp; detected &lt; 0) detected = ms;
    }
    level = !level;                                // flip the level: that is one bounce
  }
  return detected;
}</code></pre>
<div class="out">== Bộ lọc số 'RC' cho nút bấm dội: nút nhàn rỗi ở HIGH, rồi nhấn ==
tín hiệu thô đổi mức 5 lần: LOW(1 ms), HIGH(2 ms), LOW(1 ms), HIGH(3 ms), LOW(giữ)
  ms   x     y   out
   1   0   750   1
   2   1   812   1
   3   1   859   1
   4   0   645   1
   5   1   733   1
   6   1   799   1
   7   1   849   1
   8   0   637   1
   9   0   478   1
  10   0   359   1
  11   0   270   0   &lt;== out đổi
  12   0   203   0
  13   0   153   0
  14   0   115   0
NHẤN: 5 lần đổi thô -&gt; out đổi 1 lần, sau 11 ms
NHẢ : 5 lần đổi thô -&gt; out đổi 1 lần, sau 11 ms
…
== Tương đương tụ thật ==
alpha = 1/4 mỗi bước dt = 1 ms  =&gt;  tau = dt x (1 - alpha) / alpha = 3.0 ms
(giống R = 30 kohm, C = 100 nF: tau = 3.0 ms)</div>
<p>Five raw changes within 7 ms become exactly one change after filtering, after 11 ms. The last lines of the program show this filter equals a real capacitor: <code>α = 1/4</code> per step of dt = 1 ms means (using the exact form α = dt / (τ + dt), see section 2) τ = dt × (1 − α) / α = 3 ms, the same as R = 30 kΩ with C = 100 nF. The identical code runs on Arduino in the 🔌 section below.</p>
<table>
  <thead><tr><th>Debounce method</th><th>Pros</th><th>Cons</th></tr></thead>
  <tbody>
    <tr><td>Software: wait then re-read (IOT102 4.4)</td><td>No extra parts, changeable by editing code</td><td>The CPU has to keep watch; easy to get wrong with many buttons</td></tr>
    <tr><td>RC capacitor (this section)</td><td>Works outside the CPU; one 100 nF–1 µF part does it</td><td>Slows the signal; needs a clean threshold or it may still bounce</td></tr>
    <tr><td>RC capacitor + Schmitt trigger gate (for example the 74HC14 chip)</td><td>Separate rising and falling thresholds, clean square edges</td><td>One more chip</td></tr>
    <tr><td>Digital "RC in code" filter</td><td>Tune τ with one constant; testable on a computer</td><td>Needs regular sampling (a timer, lesson 7.2)</td></tr>
  </tbody>
</table>
<p>A Schmitt trigger is a logic gate with <em>two different thresholds</em> (one for rising, one for falling): a slow and slightly noisy signal still gives one clean square edge, with no chattering around the threshold. The model above imitates the same idea with the convention "in the middle region the pin keeps its old level".</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments, all in the browser. <em>Wokwi runs a new project without logging in.</em> Falstad needs no account. Tinkercad needs a free account (account creation is not covered here).</p>
<h4>A. Falstad: see the RC charging curve with your own eyes</h4>
<p>Open the <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Falstad has a library of ready-made example circuits in the Circuits menu (capacitor topics are in the basics section); menu names may differ slightly between versions, and if you cannot find one, build it from the table below.</p>
<table>
  <thead><tr><th>Part</th><th>Value</th><th>Connection</th></tr></thead>
  <tbody>
    <tr><td>Square wave source</td><td>0 ↔ 5 V, 100 Hz: Falstad's default Square Wave swings ± amplitude around 0 V, so set Max Voltage = 2.5 V and DC Offset = 2.5 V (or use a "Logic Input" 0/5 V); frequency 100 Hz. Otherwise VC goes negative and the curve differs from the text</td><td>+ terminal ⇒ left end of the resistor; − terminal ⇒ ground</td></tr>
    <tr><td>Resistor R</td><td>10 kΩ</td><td>left end ⇒ source; right end ⇒ node "VC"</td></tr>
    <tr><td>Capacitor C</td><td>100 nF</td><td>one leg ⇒ node "VC"; other leg ⇒ ground</td></tr>
  </tbody>
</table>
<p>How to build: right-click an empty area ⇒ the add-component menu (source, resistor, capacitor, ground); drag between two dots to connect a wire; right-click a part ⇒ edit its value; right-click the wire at node VC ⇒ "View in Scope" to see the voltage over time.</p>
<p><strong>You will see:</strong> on the graph, the voltage at VC does not jump square like the source but <em>curves upward</em> each time the source goes to 5 V, then curves down when it returns to 0. With τ = 1 ms and a half-period of 5 ms, the charging curve gets close to 5 V (about 5 τ). Change C to 1 µF (τ = 10 ms): the curve cannot reach the top, so it looks like a soft triangle wave. Changing R or C and watching the curve change is the fastest way to remember τ.</p>
<h4>B. Wokwi: "digital RC" debouncing on an Arduino UNO (no external parts)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — new Arduino UNO project</a>. Wokwi focuses on boards and modules; we already looked at the RC network in Falstad (A). Its simulated button is usually treated as ideal, with no bounce (check its attributes in docs.wokwi.com). So we let the Arduino itself <em>pretend to be a bouncy button</em>: pin 8 emits the bouncing signal, pin 2 reads it back.</p>
<table>
  <thead><tr><th>Part · pin</th><th>⇒</th><th>Pin</th></tr></thead>
  <tbody>
    <tr><td>Arduino UNO · pin 8 (bounce generator)</td><td>⇒</td><td>Arduino UNO · pin 2 (reads it back)</td></tr>
  </tbody>
</table>
<p>Just one wire, no extra parts. Paste the code into <code>sketch.ino</code> and press run:</p>
<pre><code class="language-cpp">// Pin 8 pretends to be a bouncy button, pin 2 reads it back over one jumper wire
const uint8_t PIN_OUT = 8;
const uint8_t PIN_IN  = 2;

volatile uint8_t rawEdges = 0;       // volatile: changed by an interrupt, the compiler must not cache it
void onEdge() { rawEdges++; }        // runs every time pin 2 changes level

typedef struct { int y; bool out; } Filter;

bool filterStep(Filter *f, int x) {  // identical to 08-loc-so-nut-bam.c
  f-&gt;y += (x * 1000 - f-&gt;y) / 4;
  bool before = f-&gt;out;
  if (f-&gt;y &gt;= 700) f-&gt;out = true;
  else if (f-&gt;y &lt;= 300) f-&gt;out = false;
  return f-&gt;out != before;
}

Filter btn = {1000, true};
const uint8_t GAPS[] = {1, 2, 1, 3};

int bounceTo(bool to) {              // play a bounce toward level &#96;to&#96;, return ms until out changed
  bool level = to;
  int ms = 0, detected = -1;
  digitalWrite(PIN_OUT, level);
  for (uint8_t phase = 0; phase &lt; 5; phase++) {
    uint8_t hold = phase &lt; 4 ? GAPS[phase] : 30;
    for (uint8_t k = 0; k &lt; hold; k++) {
      delay(1); ms++;
      if (filterStep(&amp;btn, digitalRead(PIN_IN)) &amp;&amp; detected &lt; 0) detected = ms;
    }
    level = !level;
    if (phase &lt; 4) digitalWrite(PIN_OUT, level);
  }
  return detected;
}

void setup() {
  Serial.begin(9600);
  pinMode(PIN_OUT, OUTPUT);
  digitalWrite(PIN_OUT, HIGH);       // idle button sits at HIGH
  pinMode(PIN_IN, INPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_IN), onEdge, CHANGE);
}

void loop() {
  rawEdges = 0;
  int d = bounceTo(false);           // press: go LOW
  Serial.print("press   raw edges = "); Serial.print(rawEdges);
  Serial.print(", filtered change after "); Serial.print(d); Serial.println(" ms");
  delay(1000);
  rawEdges = 0;
  d = bounceTo(true);                // release: go HIGH
  Serial.print("release raw edges = "); Serial.print(rawEdges);
  Serial.print(", filtered change after "); Serial.print(d); Serial.println(" ms");
  delay(2000);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as demo <code>08-loc-so-nut-bam.c</code> above: the same <code>filterStep</code> function, the same <code>GAPS</code>.)</p>
<p><strong>You will see</strong> in the Serial Monitor, repeating every three seconds, two lines: <code>press   raw edges = 5, filtered change after 11 ms</code> then <code>release raw edges = 5, filtered change after 11 ms</code>. The numbers 5 and 11 match the computer demo because it is the same algorithm with the same bounce sequence. Five raw level changes (counted by the interrupt), but the filter reports exactly one change.</p>
<div class="callout ok"><p><strong>Inside the chip:</strong> <code>rawEdges</code> lives in SRAM; the UNO's pin 2 is the external interrupt pin INT0 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a>). On every level change the hardware interrupts the running program, jumps into <code>onEdge</code>, then returns. An 8-bit variable is read/written in one instruction so it is safe; a 16-bit variable on an 8-bit chip needs two instructions and may be interrupted in the middle (lesson 7.3 teaches how to handle that).</p></div>
<h4>C. Tinkercad Circuits (optional, follows the university lab)</h4>
<p>Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Build: a battery or 5 V source ⇒ 1 kΩ resistor ⇒ 100 µF electrolytic capacitor (+ leg toward the resistor, − leg to ground), and put a multimeter in voltage mode across the capacitor. Run: the capacitor voltage rises gradually instead of jumping, because τ = 1 kΩ × 100 µF = 0.1 s. Try connecting the capacitor backwards: if the simulator shows a warning or a damaged-part effect you see the consequence without wasting a real part; if you see nothing, do not conclude it is safe, because in real life a reversed electrolytic can fail badly.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>On a Mac/Windows machine with Node 22 or newer you can run the smallest program that shows the RC charging curve.</p>
<ol>
<li>Create a file <code>10-rc-mini.mjs</code> with the content below.</li>
<li>Run <code>node 10-rc-mini.mjs</code>.</li>
<li>Change <code>c</code> to <code>1e-6</code> (1 µF), run again, and compare.</li>
</ol>
<pre><code class="language-javascript">const vs = 5;            // source voltage (V)
const r = 10000;         // resistor (ohm)
const c = 100e-9;        // capacitor (F) = 100 nF
const tau = r * c;       // time constant (seconds)

for (const k of [0, 1, 2, 3, 5]) {
  const v = vs * (1 - Math.exp(-k));      // V(t) when t = k x tau
  console.log('t = ' + k + ' tau = ' + (k * tau * 1000).toFixed(1) + ' ms  -&gt;  V = ' + v.toFixed(3) + ' V');
}</code></pre>
<p>The result must match these lines (really executed): <code>t = 1 tau = 1.0 ms  -&gt;  V = 3.161 V</code> and <code>t = 5 tau = 5.0 ms  -&gt;  V = 4.966 V</code>:</p>
<div class="out">t = 0 tau = 0.0 ms  -&gt;  V = 0.000 V
t = 1 tau = 1.0 ms  -&gt;  V = 3.161 V
t = 2 tau = 2.0 ms  -&gt;  V = 4.323 V
t = 3 tau = 3.0 ms  -&gt;  V = 4.751 V
t = 5 tau = 5.0 ms  -&gt;  V = 4.966 V</div>
<p>After changing <code>c</code> to <code>1e-6</code>, τ becomes 10 ms and the time marks shift accordingly:</p>
<div class="out">t = 0 tau = 0.0 ms  -&gt;  V = 0.000 V
t = 1 tau = 10.0 ms  -&gt;  V = 3.161 V
t = 2 tau = 20.0 ms  -&gt;  V = 4.323 V
t = 3 tau = 30.0 ms  -&gt;  V = 4.751 V
t = 5 tau = 50.0 ms  -&gt;  V = 4.966 V</div>
<p>The V values stay the same (63.2 % at 1 τ …), only the time changes: that is what "τ" says. If you prefer C, the C version of the same idea is in <code>01-hang-so-thoi-gian.c</code> (compile: <code>cc -std=c11 -Wall -O2 -o rc 01-hang-so-thoi-gian.c -lm</code>, run <code>./rc</code>).</p>
<pre><code class="language-bash"># Node 22+: run the small program
node 10-rc-mini.mjs

# Or C: compile, then run
cc -std=c11 -Wall -O2 -o rc 01-hang-so-thoi-gian.c -lm
./rc</code></pre>

<h3>How it is done at a company</h3>
<p>Capacitors are the part "nobody sees but everybody checks". A typical workflow at a hardware/firmware/IoT company:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Draw the schematic from the datasheet's reference circuit</div><div class="lz-nsub">Each chip has a "Typical application circuit" and "Power supply recommendations" section stating which capacitor goes on which pin, including the input/output capacitors of a regulator IC (many regulators need the right type to stay stable).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Review the schematic with a checklist</div><div class="lz-nsub">Does every power pin have a 100 nF right at it? A bulk capacitor on each supply rail? Is the capacitor voltage rating comfortably above the working voltage? Correct polarity on electrolytics and tantalums? Record it in the review log.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lay out the PCB</div><div class="lz-nsub">Place bypass capacitors first, right at the chip's pins, with short paths to the power and ground pins, usually on the same side as the chip.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Choose BOM parts by specification</div><div class="lz-nsub">The BOM (bill of materials) lists capacitance, voltage, dielectric type and size, not just the maker's part number, so a substitute can be found during shortages (the 2020–2023 chip shortage forced many teams to do this). Automotive equipment usually requires AEC-Q200 qualified parts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Measure the real board</div><div class="lz-nsub">Use an oscilloscope to measure ripple and noise on the supply rails, with the probe's ground lead as short as possible. Too much ripple ⇒ add or change capacitors, then measure again.</div></div></div>
</div>
<p>Two points that often draw review comments: bypass capacitors placed far from the pin; and ceramics chosen by "label value" while forgetting that capacitance drops under DC bias. For a university team project, the best habit is to <strong>always open the plots in the datasheet</strong> before trusting a number.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Why is there a 100 nF capacitor next to a chip's power pin?"</strong> Short answer: a digital chip draws current in very fast pulses on every clock edge; the distant supply wire has inductance and cannot respond in time, so the voltage at the pin sags. A capacitor at the pin is a local reservoir that supplies the pulse instantly, so it must be as close as possible; usually paired with a larger one (for example 10 µF) for slower swings.</li>
<li><strong>"With a 100 nF capacitor and a 10 kΩ resistor, how long until the capacitor reaches about 63 % and over 99 % of the source?"</strong> τ = R × C = 1 ms; 63.2 % at 1 ms, about 99.3 % at 5 ms (this is the real run result of the program in section 2).</li>
<li><strong>"A button bounces; how do you handle it?"</strong> Two directions: software (re-read after a few tens of ms, or a digital filter) or hardware (RC, better with a Schmitt trigger gate). Mention the trade-off: a large τ is clean but slow, and τ must exceed the longest open gap. Interviewers like to hear that you would check it with an oscilloscope.</li>
</ul>

<h3>Related knowledge: pointers to other lessons</h3>
<ul>
<li>Inductors (the inductance of wires) and relays: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3</a>. Diodes used for rectification: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">lesson 2.4</a>. Reading DC-bias plots and reference circuits: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">lesson 2.5</a>.</li>
<li>Why CMOS draws current in pulses: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>. Logic levels and pull-up resistors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>.</li>
<li>The ADC in detail: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>; EMA digital filtering: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a>; PWM plus an RC filter: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">lesson 8.4</a>.</li>
<li>Further reading: computer architecture (clock rate, digital circuits) in <a href="/courses/computer-organization-and-architecture">CEA201</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>10-rc-mini.mjs</code> (section "Step-by-step run"). Change <code>c</code> to <code>1e-6</code> and run it again.</li>
<li>On Falstad, build R = 10 kΩ, C = 100 nF with a 100 Hz square source; watch the VC graph. Then change C to 1 µF and describe how the curve differs.</li>
<li>On Wokwi, paste the sketch from section 6, wire pin 8 ⇒ pin 2, and open the Serial Monitor.</li>
<li>Calculate τ by hand for R = 4.7 kΩ with C = 47 µF; compare with the fourth line of part A in <code>01-hang-so-thoi-gian.txt</code>.</li>
</ol>
<p><strong>Done when:</strong> (1) the t = 1 tau line of the 1 µF version prints <code>t = 1 tau = 10.0 ms  -&gt;  V = 3.161 V</code>; (2) Falstad: with C = 100 nF the VC voltage gets close to 5 V before the square wave flips, with 1 µF it does not; (3) the Serial Monitor prints <code>press   raw edges = 5, filtered change after 11 ms</code>; (4) you calculate τ ≈ 0.221 s (220.9 ms).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Capacitor</span><span class="v">A component storing charge between two insulated plates; blocks steady DC, passes fast-changing signals.</span></div>
  <div class="kv"><span class="k">Time constant τ = R × C</span><span class="v">The time for a capacitor to charge to about 63.2 % of the source; to discharge to 36.8 %.</span></div>
  <div class="kv"><span class="k">Bypass / decoupling capacitor</span><span class="v">A small capacitor (usually 100 nF) right at a chip's power pin, supplying fast current pulses.</span></div>
  <div class="kv"><span class="k">ESR / ESL</span><span class="v">Equivalent series resistance / inductance: the "hidden resistor" and "hidden inductor" of a real capacitor; they make it worse at high frequency.</span></div>
  <div class="kv"><span class="k">Polarity</span><span class="v">Electrolytic and tantalum capacitors have (+) and (−) legs; reversing them can destroy them. Ceramics have no polarity.</span></div>
  <div class="kv"><span class="k">Ripple</span><span class="v">The voltage fluctuation remaining after filtering; roughly I / (f × C).</span></div>
  <div class="kv"><span class="k">Contact bounce</span><span class="v">A button's contacts rebound several times before settling.</span></div>
  <div class="kv"><span class="k">Schmitt trigger</span><span class="v">A logic gate with different rising and falling thresholds, giving clean edges even from slow input.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A capacitor stores charge (Q = C × V) and current flows through it only when the voltage changes.</li>
<li>Through a resistor R, a capacitor C charges/discharges along an exponential with time constant τ = R × C: 63.2 % after 1 τ, 99.3 % after 5 τ.</li>
<li>Ceramics have no polarity, are fast, and serve bypass and filtering; electrolytics are polarised, large in value, and need the right direction and a comfortable voltage rating.</li>
<li>A 100 nF capacitor must sit right at the chip's power pin to supply fast current pulses; placed far away it loses its effect.</li>
<li>A capacitor debounces a button by slowing the signal; τ must exceed the longest open gap, and the price is delay.</li>
<li>The same RC formula runs in code (y += α × (x − y)) with α ≤ 1.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel/Microchip)</span><span class="lc-sub">Pinout (VCC, GND, AVCC, AREF), logic-level thresholds, the ADC: where to re-check every chip figure in this lesson.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Analog circuit simulation in the browser: watch the RC charging curve over time, change R/C and see the result instantly.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the "digital RC" debounce sketch and watch the Serial Monitor, no login needed.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Official documentation for the board you use in the IOT102 lab: power, pins, specifications.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Tụ điện</span>
<h2>Tụ điện: một cái bể chứa điện nhỏ, nhớ được điện áp và làm mọi thứ "chậm lại"</h2>
<p class="lead">Điện trở chỉ cản dòng. Tụ điện thì biết <em>chứa</em> điện và <em>trì hoãn</em> sự thay đổi điện áp, nên nó xuất hiện cạnh gần như mọi con chip. Bài này dạy bốn việc: tính đường nạp/xả bằng hằng số thời gian RC; phân biệt tụ gốm với tụ hoá (và cực tính); hiểu vì sao có tụ 100 nF sát chân nguồn chip; và dùng tụ để lọc nhiễu nút bấm. Mọi con số đều ra từ chương trình chạy thật.</p>

<h3>0. Tụ điện nằm ở đâu quanh bạn</h3>
<p>Lật một board Arduino UNO lên, bạn thấy hàng chục chấm nhỏ xíu màu nâu hoặc xám ngay cạnh các con chip: đó phần lớn là tụ điện. Chúng không "tính toán" gì cả, nhưng gỡ chúng đi thì board chập chờn, treo, hoặc đọc cảm biến loạn. Ba tình huống thật bạn sẽ gặp:</p>
<ul>
<li><strong>Lab ở trường (FPTU):</strong> nhấn nút một lần mà bộ đếm nhảy 2–3 lần. Bài IOT102 4.4 đã sửa bằng phần mềm; bài này cho bạn cách sửa bằng một cái tụ.</li>
<li><strong>Đồ án nhóm:</strong> board ESP32 cứ tự khởi động lại đúng lúc bật Wi-Fi, mà mã không có lỗi.</li>
<li><strong>Đi làm (OJT):</strong> người review sơ đồ mạch hỏi ngay câu đầu tiên: "mỗi chân nguồn của chip có tụ bypass chưa?".</li>
</ul>
<p>↪ <strong>Đã học ở IOT102 3.2</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Đọc hiểu linh kiện trong bộ KIT</a>): bạn đã thấy tụ trong bộ KIT và biết tụ hoá có chân âm. Và <strong>IOT102 4.4</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">Chống dội nút bấm</a>): chống dội bằng phần mềm. Ở đây ta đi sâu: tụ thật sự làm gì với điện áp theo thời gian, bên trong chip có gì, và đo bằng chương trình.</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy nhớ ở bài 1.1 điện áp giống chênh lệch độ cao mực nước. Tụ điện giống một <em>ống nước bị chắn ngang bằng một tấm màng cao su</em>. Nước không xuyên qua màng, nhưng khi bạn đẩy nước vào một phía, màng phồng ra và đẩy nước ở phía kia chảy đi: nhìn từ ngoài, có dòng nước chảy "qua" tụ, nhưng chỉ <em>trong lúc màng đang căng ra hoặc co lại</em>. Khi màng đã căng hết mức và đứng yên thì không còn dòng nào nữa. Cái màng càng lớn (tụ càng lớn) thì chứa được càng nhiều nước.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ý 1</span><span class="lz-t">Tụ chứa điện tích</span><span class="lz-d">Q = C × V: điện áp càng cao hoặc tụ càng lớn thì chứa càng nhiều.</span></div>
  <div class="lz-step"><span class="lz-k">Ý 2</span><span class="lz-t">Chỉ có dòng khi điện áp đổi</span><span class="lz-d">Điện áp đứng yên (một chiều) thì tụ "chặn"; điện áp đổi nhanh thì tụ "cho qua".</span></div>
  <div class="lz-step"><span class="lz-k">Ý 3</span><span class="lz-t">Nạp/xả mất thời gian</span><span class="lz-d">Qua điện trở R, tụ C cần cỡ R × C giây để đổi đáng kể.</span></div>
  <div class="lz-step"><span class="lz-k">Ý 4</span><span class="lz-t">Hai ứng dụng chính</span><span class="lz-d">Cấp dòng tức thời cho chip (bypass) và làm chậm tín hiệu (lọc).</span></div>
</div>

<h3>1. Tụ điện là gì: hai bản, một lớp cách điện</h3>
<p>Bên trong, tụ điện (capacitor) là <strong>hai bản kim loại đặt rất gần nhau, ngăn cách bằng một lớp cách điện</strong> gọi là chất điện môi (dielectric). Đặt một điện áp lên hai bản: electron dồn sang một bản (bản đó tích điện âm), rời khỏi bản kia (bản đó tích điện dương). Lớp cách điện ngăn electron nhảy sang, nên điện tích bị "nhốt" lại. Rút nguồn ra, tụ vẫn giữ điện áp một thời gian.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Điện dung C (capacitance)</span><span class="v">Khả năng chứa: bao nhiêu điện tích cho mỗi vôn. Đơn vị farad (F).</span></div>
  <div class="kv"><span class="k">µF, nF, pF</span><span class="v">1 µF = 0,000001 F; 1 nF = 0,001 µF; 1 pF = 0,001 nF. Tụ trong mạch số hay gặp: pF đến vài trăm µF.</span></div>
  <div class="kv"><span class="k">Điện tích Q = C × V</span><span class="v">Tụ 100 nF ở 5 V chứa 0,5 µC (micro-coulomb).</span></div>
  <div class="kv"><span class="k">Năng lượng E = ½ × C × V²</span><span class="v">Tụ 470 µF ở 5 V chứa khoảng 5,9 mJ. Nhỏ, nhưng đủ cấp một xung dòng ngắn cho chip.</span></div>
</div>
<p>Hai con số cuối là kết quả của phần E trong chương trình <code>01-hang-so-thoi-gian.c</code> (chạy ở mục 2). Bạn không cần nhớ công thức, chỉ cần nhớ <em>tụ lớn hơn chứa nhiều hơn, và điện áp cao chứa nhiều hơn theo bình phương</em>.</p>
<h4>Dòng điện qua tụ: chỉ khi điện áp đổi</h4>
<p>Công thức gọn nhất của tụ là <code>I = C × (độ đổi điện áp mỗi giây)</code>. Độ đổi điện áp mỗi giây (vôn trên giây, ký hiệu dV/dt) chính là "điện áp đang dốc lên hay xuống nhanh cỡ nào". Ví dụ cụ thể: tụ 100 nF mà điện áp tăng thêm 1 V trong 1 ms thì <code>I = 100 nF × (1 V / 0,001 s) = 0,1 mA</code>. Điện áp đứng yên (một chiều ổn định) thì dV/dt = 0, nên I = 0: tụ <strong>chặn dòng một chiều</strong>. Điện áp dao động nhanh thì dòng lớn: tụ <strong>cho tín hiệu thay đổi nhanh đi qua</strong>. Bảng dưới là "điện trở ảo" của tụ 100 nF theo tần số (gọi là dung kháng, Xc = 1 / (2π f C)):</p>
<div class="out">== C. Dung kháng Xc = 1/(2 pi f C) của tụ 100 nF, và cả cuộn cảm ký sinh ESL = 1 nH (ví dụ giả định) ==
  f (Hz)        Xc (ohm)      X_ESL (ohm)   |X tổng| (ohm)
  50            31830.9886    0.0000        31830.9886  
  1000          1591.5494     0.0000        1591.5494   
  100000        15.9155       0.0006        15.9149     
  1000000       1.5915        0.0063        1.5853      
  16000000      0.0995        0.1005        0.0011      
  50000000      0.0318        0.3142        0.2823      
tần số tự cộng hưởng của tụ + ESL: f0 = 1/(2 pi sqrt(L C)) = 15.92 MHz</div>
<p>Đọc bảng: ở 50 Hz (điện lưới), tụ 100 nF cản như một điện trở 31,8 kΩ; ở 1 MHz chỉ còn 1,6 Ω; ở 16 MHz (nhịp xung nhịp của UNO) còn khoảng 0,1 Ω. Tức là <em>tần số càng cao, tụ càng như một sợi dây</em>. Cột "X_ESL" nói một chuyện thật: tụ thật còn có "cuộn cảm ký sinh" nhỏ do chân tụ và thân tụ (ESL, ví dụ giả định 1 nH). Tới khoảng 16 MHz hiệu ứng này triệt tiêu dung kháng, và vượt qua đó tụ bắt đầu giống cuộn cảm hơn là tụ. Đó là lý do người ta ghép nhiều tụ khác nhau song song (mục 4).</p>
<div class="callout danger"><p><strong>An toàn: tụ giữ điện sau khi rút nguồn.</strong> Tụ lớn trong nguồn adapter, đèn flash máy ảnh, bộ sạc có thể còn giữ điện áp nguy hiểm (hàng trăm vôn) rất lâu sau khi rút điện. <strong>Không mổ nguồn lưới 220 V, không đụng vào tụ trong thiết bị cắm lưới khi chưa có người hướng dẫn.</strong> Trong khoá này chỉ làm với điện áp thấp (pin, USB, 3,3 V/5 V) hoặc chỉ mô phỏng.</p></div>

<h3>2. Hằng số thời gian RC: tụ nạp nhanh hay chậm</h3>
<p>Đấu một nguồn Vs, một điện trở R nối tiếp, rồi một tụ C xuống đất. Lúc đầu tụ rỗng, mọi điện áp của nguồn rơi lên R, nên dòng nạp lớn nhất: <code>I = Vs / R</code>. Tụ đầy dần, điện áp trên tụ tăng, điện áp còn lại trên R giảm, dòng nạp giảm, tụ nạp <em>càng lúc càng chậm</em>. Giống đổ nước vào bể có miệng hẹp: lúc bể trống nước chảy mạnh, lúc gần đầy chảy rỉ rả. Kết quả là đường cong dạng mũ chứ không phải đường thẳng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lúc 0</span><span class="lz-t">Tụ rỗng, V_tụ = 0</span><span class="lz-d">Toàn bộ Vs rơi trên R, dòng nạp lớn nhất = Vs / R.</span></div>
  <div class="lz-step"><span class="lz-k">Sau 1 τ</span><span class="lz-t">V_tụ ≈ 63,2 % của Vs</span><span class="lz-d">τ = R × C (đọc "tau"), đơn vị giây.</span></div>
  <div class="lz-step"><span class="lz-k">Sau 3 τ</span><span class="lz-t">V_tụ ≈ 95 %</span><span class="lz-d">Dòng nạp chỉ còn một phần nhỏ so với lúc đầu.</span></div>
  <div class="lz-step"><span class="lz-k">Sau 5 τ</span><span class="lz-t">V_tụ ≈ 99,3 %</span><span class="lz-d">Coi như đầy: người ta nói "đã ổn định".</span></div>
</div>
<p>Ba công thức bạn cần (chúng nằm trong mã dưới đây, mỗi công thức một hàm):</p>
<pre><code class="language-c">// Điện áp trên tụ khi NẠP qua R từ nguồn vs, bắt đầu từ 0 V
static double v_charge(double vs, double r, double c, double t) {
  return vs * (1.0 - exp(-t / (r * c)));
}
// Khi XẢ: bắt đầu ở v0, rơi dần về 0 V
static double v_discharge(double v0, double r, double c, double t) {
  return v0 * exp(-t / (r * c));
}
// Thời gian để nạp tới ngưỡng vth (vth phải nhỏ hơn vs)
static double t_to_reach(double vs, double vth, double r, double c) {
  return -r * c * log(1.0 - vth / vs);
}</code></pre>
<p>Hàm <code>exp(x)</code> là e mũ x (cần <code>-lm</code> khi biên dịch). <code>v_charge</code> cho điện áp tụ lúc nạp: bắt đầu 0, tiến dần tới <code>vs</code>. <code>v_discharge</code> cho lúc xả: bắt đầu <code>v0</code>, rơi về 0. <code>t_to_reach</code> trả lời câu hỏi ngược "bao lâu thì tụ nạp tới ngưỡng này?" bằng logarit tự nhiên <code>log</code>. Chạy với tụ 100 nF, điện trở 10 kΩ, nguồn 5 V (τ = 10 000 × 100 nF = 1 ms):</p>
<div class="out">== A. Hằng số thời gian tau = R x C của vài cặp thường gặp ==
R =    1000 ohm, C =    0.100 uF  =&gt;  tau =    0.1000 ms
R =   10000 ohm, C =    0.100 uF  =&gt;  tau =    1.0000 ms
R =   10000 ohm, C =   10.000 uF  =&gt;  tau =  100.0000 ms
R =    4700 ohm, C =   47.000 uF  =&gt;  tau =  220.9000 ms
R = 1000000 ohm, C =    1.000 uF  =&gt;  tau = 1000.0000 ms
…
== B. NẠP tụ 100 nF qua 10 kohm từ nguồn 5 V (tau = 1.0 ms) ==
  t/tau   t(ms)   V_tu(V)   %cua_5V   dong_nap(mA)
   0.0    0.00    0.000       0.0      0.5000
   0.5    0.50    1.967      39.3      0.3033
   1.0    1.00    3.161      63.2      0.1839
   2.0    2.00    4.323      86.5      0.0677
   3.0    3.00    4.751      95.0      0.0249
   4.0    4.00    4.908      98.2      0.0092
   5.0    5.00    4.966      99.3      0.0034</div>
<p>Đọc kỹ ba chỗ. (1) Cột <code>%cua_5V</code> đúng 63,2 % ở t = 1 τ, 86,5 % ở 2 τ, 95,0 % ở 3 τ, 99,3 % ở 5 τ: <em>các tỉ lệ này không phụ thuộc R, C hay nguồn</em>, chỉ phụ thuộc số τ. (2) Cột dòng nạp giảm từ 0,5 mA xuống 0,0034 mA: dòng lớn nhất ở lúc đầu, đúng như bể nước. (3) Bốn dòng đầu cho thấy τ có thể nhỏ như 0,1 ms hay lớn tới 1 giây tuỳ cặp R, C; cặp 4,7 kΩ với 47 µF cho 220,9 ms.</p>
<p>Xả cũng là đường mũ, nhưng ngược lại: tụ giữ điện áp đầu rồi rơi về 0, còn lại 36,8 % sau 1 τ. Và câu hỏi "bao lâu tới ngưỡng" rất hay gặp khi cho vi điều khiển đọc một chân qua mạch RC:</p>
<div class="out">== C. XẢ tụ từ 5 V qua 10 kohm ==
  t/tau   t(ms)   V_tu(V)   con_lai(%)
   0.0    0.00    5.000     100.0
   0.5    0.50    3.033      60.7
   1.0    1.00    1.839      36.8
   2.0    2.00    0.677      13.5
   3.0    3.00    0.249       5.0
   4.0    4.00    0.092       1.8
   5.0    5.00    0.034       0.7
…
== D. Bao lâu để tụ nạp tới ngưỡng (nguồn 5 V, tau = 1 ms) ==
tới 1.5 V (30% của 5 V): t = 0.357 ms = 0.36 tau
tới 2.5 V (50% của 5 V): t = 0.693 ms = 0.69 tau
tới 3.0 V (60% của 5 V): t = 0.916 ms = 0.92 tau
tới 4.5 V (90% của 5 V): t = 2.303 ms = 2.30 tau</div>
<p>Chú ý dòng 3,0 V: <strong>0,916 ms, tức là 0,92 τ</strong>. 3,0 V là 60 % của 5 V, một ngưỡng có thật của chân vi điều khiển (xem mục 6). Còn 4,5 V (90 %) mất 2,30 τ. <em>Muốn một tín hiệu "chậm đi" bao nhiêu thì chọn τ bằng đó.</em></p>
<p><strong>"Nếu… thì sao?"</strong> Nếu bạn tăng R lên 10 lần mà giữ C: τ tăng 10 lần, tụ nạp chậm gấp 10 lần, nhưng dòng nạp ban đầu cũng nhỏ đi 10 lần. Nếu tăng C lên 10 lần: τ cũng tăng 10 lần, nhưng dòng ban đầu <em>không đổi</em> và tụ chứa nhiều gấp 10 lần. Nếu cắm tụ thẳng vào nguồn mà không có R: R ≈ 0 nên về lý thuyết τ ≈ 0 và dòng nạp rất lớn trong tích tắc; trong thực tế bị giới hạn bởi điện trở bé của dây và của nguồn, và bạn nghe "tách" hoặc thấy tia lửa nhỏ khi nạp tụ lớn bằng pin. Vì vậy mạch thật hay có thêm điện trở nhỏ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "5 τ" không phải "đầy hẳn".</strong> Đường mũ chỉ <em>tiến gần</em> Vs chứ không chạm. Sau 5 τ tụ ở 99,3 %, nghĩa là còn thiếu khoảng 0,034 V trong ví dụ 5 V. Với ADC 10 bit của UNO, một bước đo là 4,88 mV (tính ở chương trình 07), nên mức thiếu 0,034 V tương đương khoảng 7 bước: đã đủ làm số đọc lệch. Đừng viết mã chờ "đúng 5 τ rồi đọc" mà không kiểm tra độ chính xác bạn cần.</p></div>
<h4>Bên trong firmware: mô phỏng RC bằng một vòng lặp</h4>
<p>Vi điều khiển không có hàm <code>exp()</code> nhanh. Khi cần "một bộ lọc như tụ", người ta tính từng bước nhỏ: mỗi bước dt, điện áp tiến một phần <code>dt / τ</code> của quãng còn lại tới đích. Mã chỉ có một dòng:</p>
<pre><code class="language-c">// Một bước thời gian dt: v tiến lại gần vs một phần dt/tau
static double rc_step(double v, double vs, double dt, double tau) {
  return v + (vs - v) * (dt / tau);
}</code></pre>
<p>Thử chia 1 τ thành 1, 2, 10 và 100 bước:</p>
<div class="out">== A. Chia nhỏ thời gian: sau 1 tau thì v bao nhiêu? (đúng: 3.1606 V) ==
dt = 1.00 tau (  1 bước):  v(1 tau) = 5.0000 V,  sai lệch +1.8394 V
dt = 0.50 tau (  2 bước):  v(1 tau) = 3.7500 V,  sai lệch +0.5894 V
dt = 0.10 tau ( 10 bước):  v(1 tau) = 3.2566 V,  sai lệch +0.0960 V
dt = 0.01 tau (100 bước):  v(1 tau) = 3.1698 V,  sai lệch +0.0092 V</div>
<p>Càng chia nhỏ càng sát giá trị đúng (3,1606 V): 10 bước còn lệch 0,096 V, 100 bước chỉ lệch 0,009 V. Đây chính là bộ lọc trung bình trượt lũy thừa (EMA) bạn sẽ gặp ở bài 8.2: <code>y += α × (x − y)</code> với α ≈ dt / τ. <em>Lưu ý:</em> α = dt / τ chỉ là gần đúng, tốt khi α nhỏ (đúng là "tiến một phần dt/τ" ở trên). Công thức chính xác cho bộ lọc rời rạc khớp với RC thật là α = dt / (τ + dt), tức τ = dt × (1 − α) / α. Ví dụ α = 1/4 và dt = 1 ms cho τ = 3 ms (không phải 4 ms); mục 6 dùng dạng chính xác này. Hai công thức gần như trùng nhau khi dt ≪ τ. Nhưng đừng để α quá lớn:</p>
<div class="out">== B. dt LỚN HƠN tau: bước nhảy vọt qua đích, rồi dao động tăng dần ==
bước 1 (dt = 2.5 tau): v =    12.500 V
bước 2 (dt = 2.5 tau): v =    -6.250 V
bước 3 (dt = 2.5 tau): v =    21.875 V
bước 4 (dt = 2.5 tau): v =   -20.312 V
bước 5 (dt = 2.5 tau): v =    42.969 V
bước 6 (dt = 2.5 tau): v =   -51.953 V</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bước thời gian lớn hơn 2 τ làm phép tính "nổ".</strong> Với dt = 2,5 τ (tức α = 2,5), điện áp nhảy vọt qua đích rồi dao động ngày một lớn: 12,5 V, −6,25 V, 21,9 V… trong khi nguồn chỉ có 5 V. Dao động chỉ tắt dần khi α &lt; 2, và chỉ <em>trơn tru đi thẳng tới đích</em> khi α ≤ 1. Với bộ lọc firmware, giữ 0 &lt; α ≤ 1.</p></div>

<h3>3. Các loại tụ: gốm, hoá, và cực tính</h3>
<p>Cùng một dung lượng 100 nF nhưng có nhiều "giống" tụ khác nhau, mỗi giống hợp một việc. Bài này dạy hai giống bạn gặp thường xuyên nhất trong kit và trên board là tụ gốm và tụ hoá; hai giống kia chỉ để bạn nhận ra.</p>
<p>Ảnh trên (nếu hiển thị) minh hoạ các giống tụ nằm cạnh nhau: tụ gốm đĩa hình giọt nước màu cam chân cắm lỗ, tụ gốm dán SMD nhỏ bằng hạt gạo, tụ hoá hình trụ có vạch sáng ở một phía, và tụ màng hình hộp. Phần chữ dưới đây đủ nghĩa kể cả khi không có ảnh.</p>
<table>
  <thead><tr><th>Giống tụ</th><th>Cực tính</th><th>Dung lượng thường gặp</th><th>Dùng để</th><th>Điểm cần nhớ</th></tr></thead>
  <tbody>
    <tr><td>Tụ gốm (ceramic; loại nhiều lớp gọi MLCC)</td><td>KHÔNG có cực</td><td>pF đến vài chục µF</td><td>Bypass 100 nF cạnh chip, lọc nhiễu, nút bấm</td><td>Nhỏ, rẻ, phản ứng nhanh; loại X7R/X5R đổi dung lượng theo điện áp và nhiệt độ</td></tr>
    <tr><td>Tụ hoá nhôm (aluminium electrolytic)</td><td>CÓ cực: chân dương (+) và âm (−)</td><td>1 µF đến hàng nghìn µF</td><td>Lọc nguồn, "kho" điện cho động cơ, Wi-Fi</td><td>To, có điện trở nối tiếp ESR, lão hoá theo nhiệt độ; nối ngược có thể hỏng nặng</td></tr>
    <tr><td>Tụ tantan (tantalum)</td><td>CÓ cực</td><td>vài µF đến vài trăm µF</td><td>Lọc nguồn gọn trên board nhỏ</td><td>Nhỏ, ổn định, nhưng nối ngược hoặc quá áp có thể chập và cháy</td></tr>
    <tr><td>Tụ màng (film)</td><td>Không có cực</td><td>nF đến vài µF</td><td>Âm thanh, lọc chính xác, mạch điện lưới</td><td>Ổn định, bền; thường to hơn tụ gốm cùng dung lượng</td></tr>
  </tbody>
</table>
<h4>Tụ gốm: nhỏ, nhanh, nhưng "dung lượng trên nhãn" không phải lúc nào cũng thật</h4>
<p>Tụ gốm loại 2 (ghi mã như X7R, X5R) có dung lượng thay đổi theo nhiệt độ; mã đọc theo chuẩn EIA: X7R chạy trong khoảng −55 đến +125 °C, X5R từ −55 đến +85 °C, đều với mức đổi dung lượng trong ±15 % theo nhiệt độ. Điều ít người biết hơn: khi đặt điện áp một chiều lên tụ gốm loại 2, <strong>dung lượng thật giảm</strong> (hiện tượng "DC bias"), và giảm nhiều hơn khi điện áp gần định mức và khi tụ có dung lượng lớn trong vỏ nhỏ. Hệ quả thực tế: tụ gốm ghi 10 µF có thể chỉ còn một phần nhỏ khi chạy ở điện áp cao. Tra đồ thị DC bias trong datasheet của hãng (cách đọc đồ thị ở bài 2.5) trước khi dựa vào dung lượng ghi trên nhãn.</p>
<h4>Tụ hoá: cực tính, điện áp định mức và ESR</h4>
<p>Nhận cực: vỏ tụ hoá có một dải sáng với dấu "−" chạy dọc về phía chân âm, và chân dương (+) thường dài hơn khi tụ còn mới chưa cắt chân. <strong>Chân (+) phải nối về phía điện áp cao hơn.</strong> Hai thông số nữa nằm trên vỏ: dung lượng (ví dụ 470 µF) và điện áp định mức (ví dụ 16 V). Điện áp đặt lên tụ phải thấp hơn định mức; quy tắc thông thường là chọn tụ có định mức cao hơn điện áp làm việc khá nhiều (ví dụ mạch 5 V dùng tụ 10 V hoặc 16 V), vì tụ chạy sát định mức thì tuổi thọ giảm. ESR (equivalent series resistance, điện trở nối tiếp tương đương) là điện trở "ẩn" nối tiếp với tụ; tụ hoá có ESR lớn hơn tụ gốm, nên đỡ tốt dòng xung chậm nhưng không đỡ nổi dòng xung rất nhanh của chip.</p>
<div class="callout danger"><p><strong>Cẩn thận — nối ngược cực tụ hoá.</strong> Đặt điện áp ngược lên tụ hoá, hoặc vượt quá định mức, có thể sinh khí và nhiệt bên trong; vỏ tụ có rãnh xẻ ở đỉnh để xì hơi, và tụ có thể phồng, nổ "bụp", bắn chất lỏng. Luôn đeo kính khi thử mạch với tụ hoá lớn, dùng đúng cực, và <strong>không bao giờ nối tụ hoá vào điện lưới 220 V</strong>.</p></div>
<p><strong>Chuyện thật:</strong> khoảng đầu những năm 2000, nhiều bo mạch chủ máy tính và đồ điện tử hỏng hàng loạt vì tụ hoá bị phồng, rò điện dịch. Người trong ngành gọi hiện tượng này là "capacitor plague" (bệnh dịch tụ điện), nguyên nhân thường được nhắc là điện dịch kém chất lượng. Bài học cho người làm thiết bị: tụ hoá là linh kiện <em>có tuổi thọ</em> (phụ thuộc nhiệt độ làm việc), không phải vĩnh cửu; chọn hãng có datasheet rõ tuổi thọ và đặt cách xa nguồn nhiệt.</p>
<h4>Đọc mã trên tụ gốm nhỏ</h4>
<p>Tụ gốm cắm lỗ hay in số: ba chữ số, đơn vị picofarad (pF). Hai chữ số đầu là giá trị, chữ số thứ ba là <em>số lượng số 0 thêm vào</em>, nên <code>104</code> là 10 và thêm 4 số 0: 100 000 pF = 100 nF. Chữ cái đi kèm là sai số (J = ±5 %, K = ±10 %, M = ±20 %).</p>
<pre><code class="language-c">// Mã 3 chữ số trên tụ: hai số đầu + hệ số nhân 10^số thứ ba, đơn vị picofarad (pF)
static double code_to_pf(const char *code) {
  int a = code[0] - '0', b = code[1] - '0', m = code[2] - '0';
  return (a * 10 + b) * pow(10.0, m);
}
// Chữ cái thứ tư: sai số
static int tol_percent(char letter) {
  if (letter == 'J') return 5;
  if (letter == 'K') return 10;
  if (letter == 'M') return 20;
  return -1;
}</code></pre>
<div class="out">== A. Giải mã số in trên tụ ==
104K =&gt; 100000 pF = 100 nF, sai số +/-10%
103K =&gt; 10000 pF = 10 nF, sai số +/-10%
223K =&gt; 22000 pF = 22 nF, sai số +/-10%
105K =&gt; 1000000 pF = 1 uF, sai số +/-10%
471J =&gt; 470 pF, sai số +/-5%
220J =&gt; 22 pF, sai số +/-5%
473M =&gt; 47000 pF = 47 nF, sai số +/-20%</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm <code>103</code> với <code>104</code>.</strong> Hai tụ nhìn y hệt nhau, chỉ khác chữ số cuối: 103 là 10 nF, 104 là 100 nF, lệch đúng 10 lần. Đặt 10 nF làm tụ bypass là tụ nhỏ hơn mức khuyến nghị; đặt 100 nF vào mạch lọc nút bấm tính cho 10 nF là τ lớn gấp 10 lần. Cách tránh: tách từng loại tụ ra ngăn có nhãn, nhìn lại số in rồi mới cắm.</p></div>
<h4>Ghép nhiều tụ</h4>
<p>Hai cái bể nối chung đáy thì chứa nhiều hơn: <strong>tụ song song cộng dung lượng</strong>. Hai cái bể nối tiếp nhau, nước phải qua cả hai: <strong>tụ nối tiếp cho dung lượng nhỏ hơn cả tụ nhỏ nhất</strong>.</p>
<pre><code class="language-c">// Song song: cộng. Nối tiếp: nghịch đảo của tổng nghịch đảo
static double c_parallel(double a, double b) { return a + b; }
static double c_series(double a, double b) { return 1.0 / (1.0 / a + 1.0 / b); }</code></pre>
<div class="out">== B. Ghép tụ ==
100 nF song song 100 nF = 200 nF
100 nF song song 10 uF  = 10.1 uF
100 nF nối tiếp 100 nF = 50 nF
10 uF nối tiếp 100 nF  = 0.0990 uF (gần bằng tụ nhỏ hơn)</div>
<p>Chú ý dòng cuối: 10 µF nối tiếp 100 nF cho 0,099 µF, gần như chỉ còn tụ nhỏ. Còn <code>100 nF song song 10 µF = 10,1 µF</code> là kiểu ghép bạn sẽ gặp ở mục 4.</p>

<h3>4. Tụ 100 nF cạnh chân nguồn chip: kho nước đặt ngay cạnh vòi</h3>
<p>Nhìn bất kỳ board nào, bạn thấy cứ cách vài milimét cạnh một chân nguồn của chip lại có một tụ nhỏ. Đó là tụ <strong>bypass</strong> (tiếng Việt thường gọi "tụ lọc nguồn cục bộ", còn gọi decoupling capacitor, tụ tách). Lý do nằm ở cách một con chip hút điện.</p>
<h4>Bên trong chip: dòng điện đến theo xung, không đều</h4>
<p>Chip số hiện đại làm bằng cổng CMOS (bài 3.5 sẽ dạy kỹ). Chỉ cần nhớ hai ý: một cổng CMOS gần như <em>không hút dòng khi đứng yên</em>; mỗi lần nó <em>đổi trạng thái</em> 0 ↔ 1, nó nạp hoặc xả những tụ nhỏ xíu của các cổng kế tiếp, nên hút một xung dòng rất ngắn. Với ATmega328P chạy 16 MHz, mỗi 62,5 ns có một nhịp xung nhịp, và ở mỗi nhịp hàng nghìn cổng cùng đổi trạng thái: dòng của cả chip có dạng xung dồn dập, nhanh cỡ vài nano giây (ns, một phần tỉ giây).</p>
<p>Vấn đề: dây nguồn, đường mạch in và cả chân chip đều có <strong>độ tự cảm</strong> (inductance) nhỏ, tức là chúng "chống lại" việc dòng đổi nhanh (bài 2.3 dạy cuộn cảm; ở đây bạn chỉ cần nhớ: dây dài thì chống đổi dòng nhanh mạnh hơn). Dòng muốn tăng đột ngột mà dây không cho kịp, nên điện áp tại chân chip bị <strong>tụt</strong> rồi <strong>dội lên</strong>. Tụ 100 nF đặt sát chân đóng vai <em>kho nước nhỏ ngay cạnh vòi</em>: chip lấy dòng xung từ tụ gần như ngay lập tức, còn nguồn ở xa chỉ cần bù từ từ để nạp lại tụ.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nguồn (USB, pin, ổn áp)</span><span class="lz-v">Nạp lại tụ từ từ qua dây dài (có điện trở và độ tự cảm)</span></div>
  <div class="lz-layer"><span class="lz-k">Tụ lớn 10 µF (bulk)</span><span class="lz-v">Kho chung của cả board: đỡ những biến động chậm hơn (từ micro giây tới mili giây)</span></div>
  <div class="lz-layer"><span class="lz-k">Tụ gốm 100 nF sát chân</span><span class="lz-v">Kho ngay cạnh chip: cấp xung dòng nhanh cỡ nano giây</span></div>
  <div class="lz-layer"><span class="lz-k">Chân VCC và GND của chip</span><span class="lz-v">Nơi hàng nghìn cổng CMOS đổi trạng thái mỗi nhịp xung nhịp</span></div>
</div>
<p>Ảnh trên (nếu hiển thị) vẽ một vi điều khiển vuông dán trên bảng mạch xanh, một tụ gốm nhỏ nằm sát cạnh chân nguồn, và một tụ hoá lớn hơn ở xa hơn: kho nhỏ gần và kho lớn xa.</p>
<h4>Thử bằng mô hình: có tụ và không có tụ</h4>
<p>Chương trình <code>05-bypass-100nf.c</code> tính điện áp tại chân nguồn của một chip khi nó hút xung 20 mA dài 5 ns ở mỗi nhịp 16 MHz. Mô hình gồm dây nguồn có điện trở và độ tự cảm, tụ 100 nF, và một đoạn đường mạch từ tụ tới chân chip. Cả hai nút (nút A là tụ, nút B là chân chip) cập nhật theo từng bước 20 ps: dòng qua cuộn cảm tăng theo (hiệu điện thế / L), điện áp trên tụ đổi theo (dòng vào − dòng ra) / C.</p>
<pre><code class="language-c">// Nguồn 5 V --(R1, L1: dây nguồn dài)--&gt; [nút A: tụ bypass cA] --(R2, L2: đường tới chân chip)--&gt; [nút B: chip, điện dung trong cB]
static Span simulate(int has_cap, double l2) {
  const double VS = 5.0, R1 = 0.1, L1 = 50e-9, R2 = 0.5;
  const double CA = 100e-9, CB = 100e-12, DT = 20e-12;
  double va = VS, vb = VS, i1 = 0.0, i2 = 0.0;
  Span s = {1e9, -1e9};
  long steps = (long)(5e-6 / DT);
  for (long k = 0; k &lt; steps; k++) {
    double t = k * DT;
    if (has_cap) {
      i1 += (VS - va - R1 * i1) / L1 * DT;          // dòng qua cuộn dây nguồn
      i2 += (va - vb - R2 * i2) / l2 * DT;          // dòng qua đường tới chip
      va += (i1 - i2) / CA * DT;
      vb += (i2 - i_load(t)) / CB * DT;
    } else {
      i1 += (VS - vb - R1 * i1) / L1 * DT;          // không tụ: chip nối thẳng vào dây nguồn
      vb += (i1 - i_load(t)) / CB * DT;
    }
    if (t &gt; 3e-6) { if (vb &lt; s.vmin) s.vmin = vb; if (vb &gt; s.vmax) s.vmax = vb; }   // chỉ đo sau khi ổn định
  }
  return s;
}</code></pre>
<div class="out">== Điện áp tại chân nguồn chip (nguồn 5 V), 5 us mô phỏng, đo từ 3 us trở đi ==
giả định: dây nguồn L1 = 50 nH, R1 = 0.1 ohm; xung tải 20 mA x 5 ns mỗi 62.5 ns; điện dung trong chip 100 pF

1) Không có tụ bypass:               min = 4.570 V, max = 5.433 V, dao động = 0.863 V
2) Tụ 100 nF sát chân (L2 = 2 nH):    min = 4.909 V, max = 5.089 V, dao động = 0.180 V
3) Tụ 100 nF để xa chân (L2 = 20 nH): min = 4.118 V, max = 5.931 V, dao động = 1.814 V

xung dòng nhỏ nhưng nhanh: dòng trung bình chỉ 1.6 mA, còn đỉnh là 20 mA</div>
<p>Đây là <strong>mô hình ví dụ với giả định</strong> (L1 = 50 nH, R1 = 0,1 Ω, điện dung trong chip 100 pF, xung 20 mA × 5 ns): số thật phụ thuộc cách bố trí mạch và linh kiện. Nhưng xu hướng thì đúng với thực tế: <strong>tụ sát chân</strong> giữ dao động quanh 0,18 V; <strong>không tụ</strong> dao động 0,86 V; còn tụ đặt <strong>xa chân</strong> (đường nối có độ tự cảm lớn hơn 10 lần) làm tụ mất gần hết tác dụng và, trong mô hình này, thậm chí tệ hơn cả không có tụ vì đoạn dây dài cùng điện dung chip tạo thành một mạch dao động. Dòng trung bình chỉ 1,6 mA, nhưng đỉnh 20 mA: <em>chính đỉnh mới gây tụt áp</em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn tụ bypass "ở đâu đó trên board".</strong> Tụ 100 nF để cách chip 3–4 cm trên một đường dây dài thì gần như vô dụng với xung nhanh. Quy tắc: tụ nằm <em>sát</em> chân VCC–GND mà nó phục vụ, đường từ tụ tới chân ngắn nhất có thể, và đường đó đi trước rồi mới nối vào mạng nguồn chung. Trên breadboard, cắm tụ ngay hàng lỗ cạnh chân chip, chân tụ ngắn.</p></div>
<p>Một con chip thường có <strong>nhiều cặp chân nguồn</strong>, mỗi cặp cần tụ riêng. ATmega328P dạng 28 chân có VCC ở chân 7, GND chân 8, AVCC (nguồn cho phần analog, ADC) ở chân 20, AREF (điện áp tham chiếu ADC) ở chân 21 và một GND nữa ở chân 22 (xem sơ đồ chân trong datasheet Microchip). Datasheet có các khuyến nghị riêng cho AVCC và AREF, vì nhiễu ở đó đi thẳng vào số đọc ADC.</p>
<p><strong>Tình huống thật: ESP32 reset khi bật Wi-Fi.</strong> Khi bắt đầu phát sóng, ESP32 hút dòng tăng đột ngột và mạnh hơn nhiều so với lúc chỉ tính toán. Nếu cổng USB yếu, cáp mỏng và dài, hoặc nguồn thiếu tụ, điện áp tụt dưới ngưỡng và chip tự reset; ESP-IDF in dòng <code>Brownout detector was triggered</code> (bộ phát hiện sụt áp đã kích hoạt). Cách phòng: dùng nguồn/cáp tốt, thêm tụ lớn (cỡ vài chục tới vài trăm µF, theo hướng dẫn thiết kế phần cứng của Espressif cho mạch của bạn) gần chân nguồn module, và luôn có tụ 100 nF bypass. Chương 11 sẽ quay lại chi tiết hơn.</p>
<h4>Vì sao lại "100 nF + 10 µF" song song</h4>
<p>Một tụ chỉ tốt trong một dải tần. Tụ lớn (nhất là tụ hoá, vỏ to) có ESL và ESR lớn nên tự cộng hưởng ở tần số thấp hơn, chỉ đỡ được biến động chậm; tụ gốm nhỏ có ESL bé nên đỡ được xung nhanh nhưng chứa ít. (ESL do vỏ và chân tụ sinh ra, không phụ thuộc trực tiếp vào dung lượng.) Ghép song song, tụ 10 µF đỡ phần biến động chậm, tụ 100 nF đỡ phần nhanh, và tổng dung lượng là 10,1 µF (đã tính ở mục 3).</p>
<h4>Bên trong chip: tụ lấy mẫu của ADC</h4>
<p>Cùng ý "kho nhỏ" xuất hiện bên trong ATmega328P. Khi bạn gọi <code>analogRead()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a>), bộ ADC nối chân đọc vào một tụ lấy mẫu nhỏ bên trong (sample-and-hold, "lấy mẫu và giữ"), chờ nó nạp tới điện áp của cảm biến, rồi mới đo. Nếu cảm biến có <em>điện trở nguồn lớn</em>, tụ nạp không kịp, giống tụ RC ở mục 2. Datasheet ATmega328P cho tụ lấy mẫu cỡ chục pF, ADC của UNO chạy 125 kHz và lấy mẫu 1,5 chu kỳ ADC (≈ 12 µs); datasheet cũng khuyên dùng nguồn tín hiệu có trở kháng khoảng 10 kΩ hoặc nhỏ hơn.</p>
<pre><code class="language-c">// Tụ lấy mẫu (cs) vừa được nối vào cảm biến có nội trở r_src trong thời gian t_sample
// Trả về điện áp tụ lấy mẫu đạt được, bắt đầu từ v_start
static double sample_voltage(double v_sensor, double v_start, double r_src, double cs, double t_sample) {
  return v_sensor + (v_start - v_sensor) * exp(-t_sample / (r_src * cs));
}</code></pre>
<div class="out">== A. Thời gian lấy mẫu và hằng số thời gian ==
thời gian lấy mẫu = 1.5 / 125 kHz = 12.0 us; một LSB (5 V / 1024) = 4.88 mV

== B. Cảm biến 2.5 V, tụ lấy mẫu vừa đọc kênh khác ở 0 V (trường hợp xấu) ==
  R nguồn      tau = R x 14 pF   điện áp lấy được   sai lệch (LSB)
      1000 ohm      0.014 us       2.5000 V             0.00
     10000 ohm      0.140 us       2.5000 V             0.00
    100000 ohm      1.400 us       2.4995 V             0.10
   1000000 ohm     14.000 us       1.4391 V           217.28

== C. Thêm tụ 100 nF ngay chân ADC (kho điện tích): chia sẻ điện tích khi nối tụ lấy mẫu ==
điện áp tụ ngoài sau khi chia sẻ: 2.49965 V, lệch 0.072 LSB
nhưng RC lọc ở chân: R = 1 Mohm, C = 100 nF =&gt; tau = 100 ms, mất thời gian nạp lại giữa các lần đọc
với R = 10 kohm: tau = 1.0 ms (tần số cắt 159 Hz)</div>
<p>Với R nguồn 1 kΩ, 10 kΩ hay 100 kΩ, sai lệch dưới 0,1 LSB (một bước của ADC): không thấy được. Nhưng ở 1 MΩ, tụ lấy mẫu chỉ kịp nạp tới 1,44 V thay vì 2,5 V, sai lệch hơn 200 bước: số đọc <em>hoàn toàn sai</em>. Giải pháp thường thấy là đặt một tụ 100 nF ngay chân ADC làm kho điện tích: lúc nối tụ lấy mẫu, điện áp tụ ngoài chỉ lệch khoảng 0,07 LSB. Cái giá phải trả là bộ lọc RC thấp tần: R = 1 MΩ thì τ = 100 ms nên tín hiệu đổi nhanh hơn vài Hz sẽ bị làm mờ. Mọi con số ở đây là <strong>ví dụ với giả định</strong> các thông số trên lấy từ datasheet; chi tiết ADC sẽ học ở bài 8.1.</p>

<h3>5. Lọc nguồn: tụ san phẳng gợn sóng</h3>
<p>"Lọc" nghĩa là làm điện áp <em>phẳng hơn</em>. Có hai kiểu lọc bạn gặp, và cả hai đều dựa vào cái bể chứa: tụ lấp những chỗ trũng khi nguồn tụt, và hấp thụ những cú nhấp nhô nhanh.</p>
<p><strong>Kiểu 1: nguồn adapter (gợn sóng).</strong> Điện lưới ở Việt Nam là 50 Hz. Sau khi chỉnh lưu toàn sóng (dùng diode, sẽ học ở bài 2.4; ở đây bạn chỉ cần biết kết quả), điện áp có dạng những "ngọn núi" lặp lại <strong>100 lần mỗi giây</strong>, mỗi lần xuống tận 0. Tụ lọc nạp ở đỉnh núi, rồi tự cấp điện cho tải ở chỗ trũng. Tải rút dòng I, tụ C thì điện áp tụt trong khoảng thời gian giữa hai ngọn: <code>ΔV ≈ I / (f × C)</code> với f = 100 Hz (công thức xấp xỉ, đúng khi ΔV nhỏ so với đỉnh).</p>
<pre><code class="language-c">// Tụ nạp theo đỉnh của |sin|; khi |sin| thấp hơn điện áp tụ thì tụ tự cấp dòng cho tải
static double ripple_sim(double vpk, double f_mains, double i_load, double c, double *vmin_out) {
  double dt = 1e-6, vc = 0.0, vmin = 1e9, vmax = -1e9;
  long steps = (long)(0.3 / dt);                               // 0,3 s = 30 xung
  for (long k = 0; k &lt; steps; k++) {
    double t = k * dt;
    double vin = vpk * fabs(sin(2 * PI * f_mains * t));        // chỉnh lưu toàn sóng
    vc -= i_load * dt / c;                                     // tải rút điện: dv = I dt / C
    if (vin &gt; vc) vc = vin;                                    // diode dẫn khi nguồn cao hơn tụ
    if (t &gt; 0.2) { if (vc &lt; vmin) vmin = vc; if (vc &gt; vmax) vmax = vc; }
  }
  *vmin_out = vmin;
  return vmax - vmin;
}</code></pre>
<div class="out">== Gợn sóng sau chỉnh lưu toàn sóng: đỉnh 9 V, tải 100 mA, 100 xung/s ==
  C (uF)    gợn mô phỏng (V)   V_min (V)   công thức I/(f x C) (V)
      100        5.646          3.354        10.000
      470        1.681          7.319         2.128
     2200        0.410          8.590         0.455
    10000        0.095          8.905         0.100

== Cùng C = 470 uF, đổi dòng tải ==
tải    10 mA: gợn 0.198 V, V_min = 8.802 V
tải   100 mA: gợn 1.681 V, V_min = 7.319 V
tải   500 mA: gợn 5.874 V, V_min = 3.126 V</div>
<p>Đọc kết quả: tụ 10 000 µF cho gợn chỉ 0,095 V, rất sát công thức (0,100 V). Tụ 100 µF cho gợn mô phỏng 5,6 V trong khi công thức nói 10 V: <em>công thức vỡ</em> vì gợn đã lớn gần bằng đỉnh. Và khi tải tăng lên 500 mA với tụ 470 µF, điện áp thấp nhất tụt xuống 3,1 V: bộ ổn áp đứng sau nguồn này (bài 1.4) sẽ không còn đủ điện áp để làm việc, và board reset ngẫu nhiên. Mô hình dùng diode lý tưởng và nguồn đỉnh 9 V (<strong>ví dụ giả định</strong>), không phải đo từ một adapter cụ thể.</p>
<p><strong>Kiểu 2: lọc nhiễu tín hiệu.</strong> Một điện trở và một tụ tạo thành <strong>bộ lọc thông thấp</strong>: tín hiệu chậm qua được, tín hiệu nhanh bị chặn. Tần số cắt là <code>fc = 1 / (2π R C)</code>. Với R = 10 kΩ và C = 100 nF, fc ≈ 159 Hz; với 10 kΩ và 10 µF chỉ còn 1,6 Hz (xem phần D của <code>03-ma-tu-ghep-tro-khang.txt</code>). Nhiễu nhanh bám trên dây cảm biến bị làm yếu, còn tín hiệu nhiệt độ đổi chậm vẫn qua. Cùng nguyên lý này là cách biến PWM thành điện áp tương tự (bài 8.4).</p>
<div class="callout ok"><p><strong>Mẹo:</strong> khi một cảm biến chậm (nhiệt độ, ánh sáng) cho số đọc nhảy lung tung, thử thêm một tụ 100 nF từ chân tín hiệu xuống GND, càng gần chân vi điều khiển càng tốt. Nhớ nó tạo ra một bộ lọc RC cùng với điện trở nguồn của cảm biến (mục 4 ADC).</p></div>

<h3>6. Lọc nhiễu nút bấm: tụ làm chậm cú dội</h3>
<p>Nút bấm cơ khí không đóng gọn như công tắc lý tưởng: hai tiếp điểm kim loại chạm vào rồi nảy ra vài lần trong vài trăm micro giây đến vài mili giây trước khi dính hẳn. Đó là hiện tượng <strong>dội nút</strong> (contact bounce). Vi điều khiển đọc nhanh hơn rất nhiều, nên nó thấy một cú nhấn như cả chục lần bật tắt.</p>
<p>↪ <strong>Đã học ở IOT102 4.4:</strong> chống dội bằng phần mềm (đọc, chờ vài chục ms, đọc lại). Ở đây là cách thứ hai: <strong>chống dội bằng phần cứng</strong>, bằng tụ. Ý tưởng: nút có điện trở kéo lên (pull-up) nối nguồn; nhấn nút nối chân xuống đất. Thêm tụ C từ chân xuống đất. Lúc nút dội đóng, tụ xả nhanh qua tiếp điểm; lúc nút nảy ra, tụ chỉ nạp <em>chậm</em> qua điện trở kéo lên. Nếu nút nảy ra ngắn hơn thời gian tụ cần để nạp tới ngưỡng, chân vi điều khiển không bao giờ thấy "cao".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhàn rỗi: chân ở HIGH</span><span class="lz-d">Điện trở kéo lên nối chân tới nguồn, tụ đầy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhấn: tiếp điểm đóng</span><span class="lz-d">Tụ xả xuống đất rất nhanh qua tiếp điểm (điện trở nhỏ): chân xuống LOW.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dội: tiếp điểm nảy ra ngắn</span><span class="lz-d">Tụ nạp lại chậm qua R kéo lên (τ = R × C); chưa kịp chạm ngưỡng HIGH thì tiếp điểm đóng lại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ổn định: chân đọc LOW</span><span class="lz-d">Vi điều khiển thấy đúng một lần đổi.</span></div>
</div>
<p>Chân vi điều khiển đọc mức bằng hai ngưỡng. Với ATmega328P chạy 5 V, datasheet (mục đặc tính điện) nêu điện áp vào mức thấp tối đa là 0,3 × VCC và mức cao tối thiểu là 0,6 × VCC; ở giữa là vùng không xác định (hãy mở datasheet kiểm lại cho đúng điều kiện nguồn của bạn; các giá trị này khác nhau giữa các bản datasheet và theo điều kiện nguồn, nên hãy lấy số thật từ bảng DC Characteristics của bản datasheet đang dùng — mô hình chỉ cần hai ngưỡng để minh hoạ ý). Với VCC = 5 V, đó là 1,5 V và 3,0 V. Chương trình <code>04-loc-nut-bam-rc.c</code> mô phỏng một nút dội 12 lần đổi (7 khi nhấn, 5 khi nhả) với <strong>mô hình ví dụ</strong>: điện trở kéo lên 10 kΩ, điện trở tiếp điểm khi đóng 100 Ω, và quy ước "ở vùng giữa thì chân giữ mức cũ".</p>
<pre><code class="language-c">// Mô hình chân vi điều khiển: đọc LOW khi v &lt; vil, HIGH khi v &gt; vih, ở giữa thì GIỮ trạng thái cũ
static int read_pin(double v, int old, double vil, double vih) {
  if (v &lt; vil) return 0;
  if (v &gt; vih) return 1;
  return old;
}</code></pre>
<p>Trước hết là không có tụ: vi điều khiển thấy từng cú dội.</p>
<div class="out">== B. Không có tụ: vi điều khiển thấy từng lần dội ==
   t =  1.000 ms: chân đọc thành LOW (v = 0.05 V)
   t =  1.200 ms: chân đọc thành HIGH (v = 5.00 V)
   t =  1.500 ms: chân đọc thành LOW (v = 0.05 V)
   t =  1.560 ms: chân đọc thành HIGH (v = 5.00 V)
   t =  2.760 ms: chân đọc thành LOW (v = 0.05 V)
   t =  3.000 ms: chân đọc thành HIGH (v = 5.00 V)
   t =  3.300 ms: chân đọc thành LOW (v = 0.05 V)
   t = 20.000 ms: chân đọc thành HIGH (v = 5.00 V)
   t = 20.100 ms: chân đọc thành LOW (v = 0.05 V)
   t = 20.300 ms: chân đọc thành HIGH (v = 5.00 V)
   t = 20.500 ms: chân đọc thành LOW (v = 0.05 V)
   t = 20.700 ms: chân đọc thành HIGH (v = 5.00 V)</div>
<p>Mười hai lần đổi: nút nhấn của bạn bị đếm thành nhiều lần. Giờ thêm tụ 100 nF (τ = 10 kΩ × 100 nF = 1 ms):</p>
<div class="out">== C. Có tụ 100 nF (tau = 1 ms) với ngưỡng 0.3 Vcc / 0.6 Vcc ==
   t =  1.011 ms: chân đọc thành LOW (v = 1.43 V)
   t =  2.465 ms: chân đọc thành HIGH (v = 3.00 V)
   t =  2.768 ms: chân đọc thành LOW (v = 1.38 V)
   t = 21.605 ms: chân đọc thành HIGH (v = 3.00 V)</div>
<p>Từ 12 lần đổi còn 4, nhưng vẫn chưa sạch: ở t = 2,465 ms chân vẫn đọc HIGH một lần, vì khoảng nút nảy ra trong ví dụ này kéo dài 1,2 ms (từ 1,56 ms tới 2,76 ms), dài hơn τ nên tụ kịp nạp tới 3,0 V. Bài học: <em>τ phải lớn hơn thời gian nảy ra dài nhất</em>, không chỉ lớn hơn thời gian dội trung bình. So sánh nhiều giá trị tụ:</p>
<div class="out">== D. So sánh theo giá trị tụ (R kéo lên 10 kohm, ngưỡng 1.5 V / 3.0 V) ==
  tụ        tau      số lần chân đổi   thời điểm ổn định cuối
  không có   0.0 ms        12           20.700 ms
  10 nF       0.1 ms        12           20.790 ms
  100 nF      1.0 ms         4           21.605 ms
  1 uF       10.0 ms         2           29.735 ms</div>
<p>Tụ 10 nF (τ = 0,1 ms) vô dụng. Tụ 100 nF còn sót. Tụ 1 µF (τ = 10 ms) sạch: 2 lần đổi (1 lần nhấn, 1 lần nhả). Nhưng cái giá: ở lần nhả, chân chỉ lên HIGH lúc 29,7 ms, tức là trễ gần 9 ms sau cú dội cuối cùng (20,7 ms). Đó chính là <strong>đánh đổi</strong> của mọi bộ lọc: càng sạch thì càng trễ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối tụ thẳng qua nút mà không có điện trở.</strong> Nếu tụ đã nạp đầy mà nút đóng, tụ xả toàn bộ qua tiếp điểm trong một khoảnh khắc với dòng lớn, làm mòn tiếp điểm. Mạch thật thường thêm một điện trở nhỏ nối tiếp với nút (vài chục tới vài trăm Ω; mô hình trên dùng 100 Ω là <em>giả định</em>). Và nhớ điện trở kéo lên <em>nội bộ</em> của ATmega328P (bật bằng <code>INPUT_PULLUP</code>) chỉ cỡ 20–50 kΩ theo datasheet, lớn hơn 10 kΩ ngoài, nên τ lớn hơn và nút chậm hơn khi bạn tính theo 10 kΩ.</p></div>
<h4>Bộ lọc "RC trong phần mềm"</h4>
<p>Công thức của mục 2 cũng chạy được trong mã: mỗi 1 ms, đọc chân một lần, cho một biến <code>y</code> (từ 0 đến 1000) tiến 1/4 quãng tới mức vừa đọc, và dùng hai ngưỡng (300 và 700) để quyết định "đã nhấn". Đó là một tụ ảo với τ = 3 ms. Đoạn mã dưới đây dùng <code>struct</code> (gom hai biến <code>y</code> và <code>out</code> thành một "hộp" tên <code>Filter</code>) và con trỏ <code>Filter *f</code>: <code>f-&gt;y</code> nghĩa là "biến y nằm trong hộp mà f trỏ tới"; truyền con trỏ để hàm sửa được hộp gốc chứ không sửa một bản sao.</p>
<pre><code class="language-c">typedef struct { int y; bool out; } Filter;      // y chạy 0..1000, out là mức đã lọc

// Gọi mỗi 1 ms với x = mức đọc từ chân (1 = cao, 0 = thấp). Trả về true nếu out vừa đổi
bool filterStep(Filter *f, int x) {
  f-&gt;y += (x * 1000 - f-&gt;y) / 4;                 // giống tụ nạp/xả: y tiến 1/4 quãng còn lại
  bool before = f-&gt;out;
  if (f-&gt;y &gt;= 700) f-&gt;out = true;                // vùng đệm 300..700 giống "ngưỡng kép"
  else if (f-&gt;y &lt;= 300) f-&gt;out = false;
  return f-&gt;out != before;
}</code></pre>
<pre><code class="language-c">// Phát một "cú bấm dội" tới mức &#96;to&#96;, rồi trả về số ms từ lúc bấm tới khi out đổi (-1 nếu không đổi)
static const int GAPS[4] = {1, 2, 1, 3};          // các khoảng giữ giữa các lần dội (ms)
int bounceTo(Filter *f, int to, int verbose) {
  int level = to, ms = 0, detected = -1;
  for (int phase = 0; phase &lt; 5; phase++) {
    int hold = phase &lt; 4 ? GAPS[phase] : 30;       // cuối cùng giữ ổn định 30 ms
    for (int k = 0; k &lt; hold; k++) {
      ms++;                                        // (trên Arduino: delay(1); x = digitalRead(PIN_IN);)
      bool ch = filterStep(f, level);
      if (verbose &amp;&amp; ms &lt;= 14) printf("  %2d   %d  %4d   %d%s&#92;n", ms, level, f-&gt;y, f-&gt;out ? 1 : 0, ch ? "   &lt;== out đổi" : "");
      if (ch &amp;&amp; detected &lt; 0) detected = ms;
    }
    level = !level;                                // đảo mức: đây là một lần dội
  }
  return detected;
}</code></pre>
<div class="out">== Bộ lọc số 'RC' cho nút bấm dội: nút nhàn rỗi ở HIGH, rồi nhấn ==
tín hiệu thô đổi mức 5 lần: LOW(1 ms), HIGH(2 ms), LOW(1 ms), HIGH(3 ms), LOW(giữ)
  ms   x     y   out
   1   0   750   1
   2   1   812   1
   3   1   859   1
   4   0   645   1
   5   1   733   1
   6   1   799   1
   7   1   849   1
   8   0   637   1
   9   0   478   1
  10   0   359   1
  11   0   270   0   &lt;== out đổi
  12   0   203   0
  13   0   153   0
  14   0   115   0
NHẤN: 5 lần đổi thô -&gt; out đổi 1 lần, sau 11 ms
NHẢ : 5 lần đổi thô -&gt; out đổi 1 lần, sau 11 ms
…
== Tương đương tụ thật ==
alpha = 1/4 mỗi bước dt = 1 ms  =&gt;  tau = dt x (1 - alpha) / alpha = 3.0 ms
(giống R = 30 kohm, C = 100 nF: tau = 3.0 ms)</div>
<p>Năm lần đổi thô trong 7 ms thành đúng một lần đổi sau lọc, sau 11 ms. Dòng cuối của chương trình cho biết bộ lọc này tương đương một tụ thật: <code>α = 1/4</code> mỗi bước dt = 1 ms (dùng dạng chính xác α = dt / (τ + dt), xem mục 2) nghĩa là τ = dt × (1 − α) / α = 3 ms, giống R = 30 kΩ nối C = 100 nF. Đoạn mã giống hệt chạy trên Arduino ở mục 🔌 dưới đây.</p>
<table>
  <thead><tr><th>Cách chống dội</th><th>Ưu</th><th>Nhược</th></tr></thead>
  <tbody>
    <tr><td>Phần mềm: chờ rồi đọc lại (IOT102 4.4)</td><td>Không tốn linh kiện, đổi được bằng sửa mã</td><td>CPU phải canh, dễ viết sai khi nhiều nút</td></tr>
    <tr><td>Tụ RC (mục này)</td><td>Chạy ngoài CPU; một tụ 100 nF–1 µF là xong</td><td>Làm tín hiệu chậm; cần ngưỡng sạch nếu không vẫn có thể dội</td></tr>
    <tr><td>Tụ RC + cổng Schmitt trigger (ví dụ chip 74HC14)</td><td>Ngưỡng đóng/mở tách biệt, ra đúng cạnh vuông</td><td>Thêm một chip</td></tr>
    <tr><td>Bộ lọc số "RC trong mã"</td><td>Chỉnh τ bằng một hằng số; kiểm thử được trên máy tính</td><td>Phải lấy mẫu đều đặn (timer, bài 7.2)</td></tr>
  </tbody>
</table>
<p>Cổng Schmitt trigger là cổng logic có <em>hai ngưỡng khác nhau</em> (một khi lên, một khi xuống): tín hiệu chậm và hơi nhiễu qua nó vẫn ra một cạnh vuông sạch, không rung quanh ngưỡng. Mô hình ở trên mô phỏng cùng ý tưởng bằng quy ước "ở vùng giữa thì chân giữ mức cũ".</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba bài thử, đều chạy trên trình duyệt. <em>Wokwi chạy dự án mới không cần đăng nhập.</em> Falstad không cần tài khoản. Tinkercad cần tài khoản miễn phí (không hướng dẫn tạo tài khoản ở đây).</p>
<h4>A. Falstad: nhìn tận mắt đường nạp RC</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Falstad có sẵn một thư viện mạch mẫu ở menu Circuits (chủ đề tụ điện nằm trong mục cơ bản); tên mục có thể khác chút giữa các phiên bản, nếu không thấy thì tự dựng theo bảng sau.</p>
<table>
  <thead><tr><th>Linh kiện</th><th>Giá trị</th><th>Nối</th></tr></thead>
  <tbody>
    <tr><td>Nguồn sóng vuông (square wave)</td><td>0 ↔ 5 V, 100 Hz: nguồn Square Wave mặc định của Falstad dao động ± biên độ quanh 0 V, nên đặt Max Voltage = 2.5 V và DC Offset = 2.5 V (hoặc dùng "Logic Input" 0/5 V); tần số 100 Hz. Nếu không, VC sẽ xuống âm và đường cong khác với bài tả</td><td>cực + ⇒ đầu trái điện trở; cực − ⇒ đất</td></tr>
    <tr><td>Điện trở R</td><td>10 kΩ</td><td>đầu trái ⇒ nguồn; đầu phải ⇒ nút "VC"</td></tr>
    <tr><td>Tụ điện C</td><td>100 nF</td><td>một chân ⇒ nút "VC"; chân kia ⇒ đất</td></tr>
  </tbody>
</table>
<p>Cách dựng: chuột phải vào vùng trống ⇒ menu thêm linh kiện (nguồn, điện trở, tụ, đất); kéo giữa hai chấm để nối dây; chuột phải một linh kiện ⇒ sửa giá trị; chuột phải vào dây tại nút VC ⇒ "View in Scope" để xem đồ thị điện áp theo thời gian.</p>
<p><strong>Bạn sẽ thấy:</strong> trên đồ thị, điện áp tại VC không nhảy vuông theo nguồn mà <em>cong lên</em> dần mỗi khi nguồn lên 5 V, rồi cong xuống khi nguồn về 0. Với τ = 1 ms và nửa chu kỳ 5 ms, đường nạp kịp chạm gần 5 V (khoảng 5 τ). Đổi C thành 1 µF (τ = 10 ms): đường cong không kịp lên tới đỉnh, nên trông như sóng tam giác mềm. Đổi R hoặc C rồi nhìn đường cong đổi theo là cách nhớ τ nhanh nhất.</p>
<h4>B. Wokwi: chống dội "RC số" trên Arduino UNO (không cần linh kiện ngoài)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — dự án Arduino UNO mới</a>. Wokwi tập trung vào board và module; phần mạch RC ta đã xem ở Falstad (A). Nút bấm mô phỏng thường được coi là lý tưởng, không dội (kiểm tra thuộc tính của nó trong docs.wokwi.com). Vì vậy ta để chính Arduino <em>giả làm nút dội</em>: chân 8 phát tín hiệu dội, chân 2 đọc lại.</p>
<table>
  <thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân</th></tr></thead>
  <tbody>
    <tr><td>Arduino UNO · chân 8 (phát dội)</td><td>⇒</td><td>Arduino UNO · chân 2 (đọc lại)</td></tr>
  </tbody>
</table>
<p>Chỉ một dây nối, không thêm linh kiện nào. Dán mã vào <code>sketch.ino</code> rồi bấm chạy:</p>
<pre><code class="language-cpp">// Chân 8 giả làm nút dội, chân 2 đọc lại qua một dây nối
const uint8_t PIN_OUT = 8;
const uint8_t PIN_IN  = 2;

volatile uint8_t rawEdges = 0;       // volatile: biến bị ngắt sửa, trình biên dịch không được "nhớ" giá trị cũ
void onEdge() { rawEdges++; }        // chạy mỗi khi chân 2 đổi mức

typedef struct { int y; bool out; } Filter;

bool filterStep(Filter *f, int x) {  // giống hệt 08-loc-so-nut-bam.c
  f-&gt;y += (x * 1000 - f-&gt;y) / 4;
  bool before = f-&gt;out;
  if (f-&gt;y &gt;= 700) f-&gt;out = true;
  else if (f-&gt;y &lt;= 300) f-&gt;out = false;
  return f-&gt;out != before;
}

Filter btn = {1000, true};
const uint8_t GAPS[] = {1, 2, 1, 3};

int bounceTo(bool to) {              // phát cú dội về mức &#96;to&#96; và trả số ms tới khi out đổi
  bool level = to;
  int ms = 0, detected = -1;
  digitalWrite(PIN_OUT, level);
  for (uint8_t phase = 0; phase &lt; 5; phase++) {
    uint8_t hold = phase &lt; 4 ? GAPS[phase] : 30;
    for (uint8_t k = 0; k &lt; hold; k++) {
      delay(1); ms++;
      if (filterStep(&amp;btn, digitalRead(PIN_IN)) &amp;&amp; detected &lt; 0) detected = ms;
    }
    level = !level;
    if (phase &lt; 4) digitalWrite(PIN_OUT, level);
  }
  return detected;
}

void setup() {
  Serial.begin(9600);
  pinMode(PIN_OUT, OUTPUT);
  digitalWrite(PIN_OUT, HIGH);       // nút nhàn rỗi ở HIGH
  pinMode(PIN_IN, INPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_IN), onEdge, CHANGE);
}

void loop() {
  rawEdges = 0;
  int d = bounceTo(false);           // nhấn: xuống LOW
  Serial.print("press   raw edges = "); Serial.print(rawEdges);
  Serial.print(", filtered change after "); Serial.print(d); Serial.println(" ms");
  delay(1000);
  rawEdges = 0;
  d = bounceTo(true);                // nhả: lên HIGH
  Serial.print("release raw edges = "); Serial.print(rawEdges);
  Serial.print(", filtered change after "); Serial.print(d); Serial.println(" ms");
  delay(2000);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo <code>08-loc-so-nut-bam.c</code> ở trên: cùng hàm <code>filterStep</code>, cùng <code>GAPS</code>.)</p>
<p><strong>Bạn sẽ thấy</strong> trong cửa sổ Serial Monitor, cứ ba giây lặp lại hai dòng: <code>press   raw edges = 5, filtered change after 11 ms</code> rồi <code>release raw edges = 5, filtered change after 11 ms</code>. Hai con số 5 và 11 trùng với kết quả demo trên máy tính vì cùng thuật toán, cùng dãy dội. Năm lần đổi mức thô (ngắt đếm được), nhưng bộ lọc chỉ báo đúng một lần đổi.</p>
<div class="callout ok"><p><strong>Bên trong chip:</strong> <code>rawEdges</code> nằm trong SRAM; chân 2 của UNO là chân ngắt ngoài INT0 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-ngat-ngoai">IOT102 8.2</a>). Mỗi lần đổi mức, phần cứng ngắt chương trình đang chạy, nhảy vào <code>onEdge</code>, rồi trả về. Biến 8 bit thì đọc/ghi trong một lệnh, nên an toàn; biến 16 bit trên chip 8 bit cần hai lệnh và có thể bị ngắt giữa chừng (bài 7.3 dạy cách xử lý).</p></div>
<h4>C. Tinkercad Circuits (tuỳ chọn, bám lab trường)</h4>
<p>Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Lắp: pin hoặc nguồn 5 V ⇒ điện trở 1 kΩ ⇒ tụ hoá 100 µF (chân + về phía điện trở, chân − xuống đất), đặt đồng hồ vạn năng chế độ đo điện áp hai đầu tụ. Mô phỏng: điện áp tụ tăng dần chứ không nhảy vọt, vì τ = 1 kΩ × 100 µF = 0,1 s. Thử nối ngược chân tụ: nếu mô phỏng có cảnh báo hay hiệu ứng hỏng linh kiện thì bạn thấy hậu quả mà không tốn linh kiện thật; nếu không thấy gì cũng đừng kết luận là an toàn, vì ngoài đời tụ hoá ngược cực có thể hỏng nặng.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Trên máy Mac/Windows có Node 22 trở lên, bạn chạy được chương trình nhỏ nhất để thấy đường nạp RC.</p>
<ol>
<li>Tạo tệp <code>10-rc-mini.mjs</code> với nội dung dưới đây.</li>
<li>Chạy <code>node 10-rc-mini.mjs</code>.</li>
<li>Đổi <code>c</code> thành <code>1e-6</code> (1 µF), chạy lại, và so sánh.</li>
</ol>
<pre><code class="language-javascript">const vs = 5;            // điện áp nguồn (V)
const r = 10000;         // điện trở (ohm)
const c = 100e-9;        // tụ (F) = 100 nF
const tau = r * c;       // hằng số thời gian (giây)

for (const k of [0, 1, 2, 3, 5]) {
  const v = vs * (1 - Math.exp(-k));      // V(t) khi t = k x tau
  console.log('t = ' + k + ' tau = ' + (k * tau * 1000).toFixed(1) + ' ms  -&gt;  V = ' + v.toFixed(3) + ' V');
}</code></pre>
<p>Kết quả phải khớp với các dòng sau (đã chạy thật): <code>t = 1 tau = 1.0 ms  -&gt;  V = 3.161 V</code> và <code>t = 5 tau = 5.0 ms  -&gt;  V = 4.966 V</code>:</p>
<div class="out">t = 0 tau = 0.0 ms  -&gt;  V = 0.000 V
t = 1 tau = 1.0 ms  -&gt;  V = 3.161 V
t = 2 tau = 2.0 ms  -&gt;  V = 4.323 V
t = 3 tau = 3.0 ms  -&gt;  V = 4.751 V
t = 5 tau = 5.0 ms  -&gt;  V = 4.966 V</div>
<p>Sau khi đổi <code>c</code> thành <code>1e-6</code>, τ thành 10 ms và các mốc dịch theo:</p>
<div class="out">t = 0 tau = 0.0 ms  -&gt;  V = 0.000 V
t = 1 tau = 10.0 ms  -&gt;  V = 3.161 V
t = 2 tau = 20.0 ms  -&gt;  V = 4.323 V
t = 3 tau = 30.0 ms  -&gt;  V = 4.751 V
t = 5 tau = 50.0 ms  -&gt;  V = 4.966 V</div>
<p>Những con số V giữ nguyên (63,2 % ở 1 τ …), chỉ thời gian đổi: đó là điều "τ" nói. Nếu bạn thích C hơn, bản C của cùng ý nằm trong <code>01-hang-so-thoi-gian.c</code> (biên dịch: <code>cc -std=c11 -Wall -O2 -o rc 01-hang-so-thoi-gian.c -lm</code>, chạy <code>./rc</code>).</p>
<pre><code class="language-bash"># Node 22+: chạy chương trình nhỏ
node 10-rc-mini.mjs

# Hoặc C: biên dịch rồi chạy
cc -std=c11 -Wall -O2 -o rc 01-hang-so-thoi-gian.c -lm
./rc</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Tụ điện là phần việc "không ai nhìn thấy nhưng ai cũng kiểm tra". Quy trình thường gặp ở công ty phần cứng/firmware/IoT:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vẽ sơ đồ theo mạch mẫu trong datasheet</div><div class="lz-nsub">Mỗi chip có mục "Typical application circuit" và "Power supply recommendations" ghi rõ tụ nào ở chân nào, kể cả tụ vào/ra của IC ổn áp (nhiều IC ổn áp cần tụ đúng loại mới ổn định).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Review sơ đồ bằng checklist</div><div class="lz-nsub">Mỗi chân nguồn có tụ 100 nF sát chân? Có tụ lớn cho mỗi đường nguồn? Điện áp định mức tụ có dư? Cực tính tụ hoá/tantan đúng? Ghi rõ trong sổ review.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bố trí mạch in (layout)</div><div class="lz-nsub">Đặt tụ bypass trước tiên, sát chân chip, đường ngắn tới chân nguồn và đất, thường cùng mặt với chip.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chọn linh kiện trong BOM theo thông số</div><div class="lz-nsub">BOM (bill of materials, bảng kê vật tư) ghi dung lượng, điện áp, loại điện môi, kích thước, không chỉ mã hãng, để có thể thay thế khi khan hiếm (đợt thiếu chip 2020–2023 buộc nhiều nhóm làm vậy). Thiết bị ô tô thường yêu cầu linh kiện đạt chuẩn AEC-Q200.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đo thử bảng mạch thật</div><div class="lz-nsub">Dùng oscilloscope đo gợn và nhiễu trên đường nguồn, với dây đất của que đo ngắn nhất có thể. Gợn quá lớn ⇒ thêm hoặc đổi tụ, rồi đo lại.</div></div></div>
</div>
<p>Hai điểm hay bị góp ý khi review: tụ bypass để xa chân; và tụ gốm chọn theo "ghi trên nhãn" mà quên dung lượng giảm khi có điện áp một chiều (DC bias). Với nhóm đồ án ở trường, thói quen hay nhất là <strong>luôn mở đồ thị trong datasheet</strong> trước khi tin vào một con số.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao có tụ 100 nF cạnh chân nguồn của chip?"</strong> Trả lời ngắn: chip số hút dòng theo xung rất nhanh mỗi nhịp xung nhịp; dây nguồn ở xa có độ tự cảm nên không đáp ứng kịp, điện áp tại chân tụt. Tụ sát chân là kho điện cục bộ cấp xung ngay lập tức, nên phải đặt càng gần càng tốt; thường kèm tụ lớn hơn (ví dụ 10 µF) cho biến động chậm.</li>
<li><strong>"Tụ 100 nF và điện trở 10 kΩ: sau bao lâu tụ đạt khoảng 63 % và hơn 99 % của nguồn?"</strong> τ = R × C = 1 ms; 63,2 % ở 1 ms, khoảng 99,3 % ở 5 ms (con số này là kết quả chạy thật của chương trình ở mục 2).</li>
<li><strong>"Nút bấm bị dội, bạn xử lý thế nào?"</strong> Hai hướng: phần mềm (đọc lại sau vài chục ms hoặc bộ lọc số) hoặc phần cứng (RC, tốt hơn với cổng Schmitt trigger). Nói được đánh đổi: τ lớn thì sạch nhưng trễ, và τ phải lớn hơn khoảng nảy ra dài nhất. Người phỏng vấn thích nghe bạn nhắc đến việc kiểm bằng oscilloscope.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài khác</h3>
<ul>
<li>Cuộn cảm (độ tự cảm của dây) và relay: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>. Diode dùng cho chỉnh lưu: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">bài 2.4</a>. Đọc đồ thị DC bias và mạch ứng dụng mẫu: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">bài 2.5</a>.</li>
<li>Vì sao CMOS hút dòng theo xung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>. Mức logic và điện trở kéo lên: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>.</li>
<li>ADC chi tiết: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>; lọc số EMA: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>; PWM + bộ lọc RC: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">bài 8.4</a>.</li>
<li>Đọc thêm: kiến trúc máy tính (nhịp xung nhịp, mạch số) ở <a href="/courses/computer-organization-and-architecture">CEA201</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>10-rc-mini.mjs</code> (mục "Chạy thử từng bước"). Đổi <code>c</code> sang <code>1e-6</code> và chạy lại.</li>
<li>Trên Falstad, dựng mạch R = 10 kΩ, C = 100 nF, nguồn vuông 100 Hz; xem đồ thị VC. Rồi đổi C thành 1 µF và mô tả đường cong khác đi thế nào.</li>
<li>Trên Wokwi, dán sketch của mục 6, nối dây chân 8 ⇒ chân 2, mở Serial Monitor.</li>
<li>Tính tay τ của R = 4,7 kΩ với C = 47 µF; đối chiếu dòng thứ tư của phần A trong <code>01-hang-so-thoi-gian.txt</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) dòng t = 1 tau của bản 1 µF in <code>t = 1 tau = 10.0 ms  -&gt;  V = 3.161 V</code>; (2) Falstad: với C = 100 nF, điện áp VC lên gần 5 V trước khi sóng vuông đổi chiều, còn với 1 µF thì không kịp; (3) Serial Monitor in <code>press   raw edges = 5, filtered change after 11 ms</code>; (4) bạn tính ra τ ≈ 0,221 s (220,9 ms).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Capacitor (tụ điện)</span><span class="v">Linh kiện chứa điện tích giữa hai bản cách điện; chặn dòng một chiều, cho tín hiệu đổi nhanh qua.</span></div>
  <div class="kv"><span class="k">Time constant τ = R × C (hằng số thời gian)</span><span class="v">Thời gian để tụ nạp tới khoảng 63,2 % nguồn; xả còn 36,8 %.</span></div>
  <div class="kv"><span class="k">Bypass / decoupling capacitor (tụ bypass, tụ tách)</span><span class="v">Tụ nhỏ (thường 100 nF) sát chân nguồn chip, cấp xung dòng nhanh cho chip.</span></div>
  <div class="kv"><span class="k">ESR / ESL (điện trở / độ tự cảm nối tiếp tương đương)</span><span class="v">"Điện trở ẩn" và "cuộn cảm ẩn" của tụ thật; làm tụ kém đi ở tần số cao.</span></div>
  <div class="kv"><span class="k">Polarity (cực tính)</span><span class="v">Tụ hoá và tantan có chân (+) và (−); nối ngược có thể hỏng nặng. Tụ gốm không có cực.</span></div>
  <div class="kv"><span class="k">Ripple (gợn sóng)</span><span class="v">Phần điện áp dao động còn lại sau khi lọc; xấp xỉ I / (f × C).</span></div>
  <div class="kv"><span class="k">Contact bounce (dội nút)</span><span class="v">Tiếp điểm nút bấm nảy vài lần trước khi dính hẳn.</span></div>
  <div class="kv"><span class="k">Schmitt trigger (cổng có hai ngưỡng)</span><span class="v">Cổng logic có ngưỡng lên và ngưỡng xuống khác nhau, ra cạnh sạch dù tín hiệu vào chậm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tụ điện chứa điện tích (Q = C × V) và chỉ có dòng chạy qua khi điện áp thay đổi.</li>
<li>Qua điện trở R, tụ C nạp/xả theo đường mũ với hằng số thời gian τ = R × C: 63,2 % sau 1 τ, 99,3 % sau 5 τ.</li>
<li>Tụ gốm không có cực, nhanh, dùng bypass và lọc; tụ hoá có cực, dung lượng lớn, cần đúng chiều và điện áp định mức dư.</li>
<li>Tụ 100 nF phải nằm sát chân nguồn chip để cấp xung dòng nhanh; đặt xa thì mất tác dụng.</li>
<li>Tụ chống dội nút bấm bằng cách làm chậm tín hiệu; τ phải lớn hơn khoảng nảy ra dài nhất, và cái giá là độ trễ.</li>
<li>Cùng công thức RC chạy được trong mã (y += α × (x − y)) với α ≤ 1.</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel/Microchip)</span><span class="lc-sub">Sơ đồ chân (VCC, GND, AVCC, AREF), ngưỡng mức logic, ADC: nơi kiểm lại mọi thông số chip trong bài.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch tương tự trên trình duyệt: xem đường nạp RC theo thời gian, đổi R/C và nhìn ngay.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch chống dội "RC số" và xem Serial Monitor, không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Tài liệu chính thức của board bạn dùng ở lab IOT102: nguồn, chân, thông số.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Inductors, relays and flyback diodes|||2.3 — Cuộn cảm, relay và diode dập xung",
      slug: "emb-2-3-cuon-cam-relay",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cuộn cảm chống đổi dòng, vì sao ngắt cuộn dây relay sinh xung ngược lớn, cách dùng diode dập xung và điều khiển relay đúng bằng transistor, kèm demo chạy thật và thực hành trên Falstad, Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Inductors, relays, flyback diodes</span>
<h2>Inductors and relays: cutting the current through a coil makes a voltage spike that can kill a chip, and one small diode stops it</h2>
<p class="lead">A capacitor resists a change in <em>voltage</em>. An inductor does the opposite: it resists a change in <em>current</em>. A relay is an inductor that knows how to close a switch. This lesson teaches four things: understand the inductor with pictures and numbers; understand why cutting the current through a coil makes a very large reverse voltage; use a flyback diode across the coil; and drive a relay correctly from a microcontroller (never straight from the chip pin). Every number comes from a program that really ran.</p>

<h3>0. Where coils are around you</h3>
<p>You hear a "click" when some appliances in your home switch on: that is most often a relay or an electromagnetic switch closing. Inside a relay, a motor, a speaker, a washing-machine valve and a phone charger there is one thing in common: <strong>copper wire wound into a coil</strong>. Three real situations you will meet:</p>
<ul>
<li><strong>Lab at university (FPTU):</strong> the Arduino KIT has motors and may have a relay. The instructor says "motors and relays need a diode". This lesson explains <em>why</em>, so you do not have to memorise it.</li>
<li><strong>Group project:</strong> your team builds a plant-watering system: a relay switches the pump. In testing the Arduino keeps restarting exactly when the relay releases, or the sensor reading jumps around. Almost certainly a diode or a common ground is missing.</li>
<li><strong>Working (OJT):</strong> the person reviewing the schematic points at every coil (relay, motor, valve) and asks: "where is the flyback diode?". You should be able to answer before being asked.</li>
</ul>
<p>↪ <strong>Already learned in IOT102 3.2</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Reading the components in the KIT</a>): that lesson said a relay is an inductor, that switching it off collapses the magnetic field and makes a reverse spike, so a diode is needed to absorb it. Here we go deeper: what an inductor does to current over time, how big the reverse spike is and why, how much the diode slows the release, what is inside a relay, and how to compute the base resistor for the transistor that drives a relay.</p>
<p><strong>Everyday picture.</strong> In lesson 1.1 we compared current to flowing water. An inductor is like a <em>very heavy paddle wheel placed in the pipe</em>. At first the water pushes but the heavy wheel has not started turning, so the flow builds slowly. Once the wheel spins fast it has momentum: if you suddenly block the pipe, the wheel still wants to push water onward and creates huge pressure at the block (plumbers call this "water hammer"). That is the reverse spike. A flyback diode is like a <em>side pipe that lets the water circulate</em> around the blockage, so the wheel can slow down gently.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Idea 1</span><span class="lz-t">An inductor resists a change in current</span><span class="lz-d">The current through a coil cannot jump; it rises and falls gradually.</span></div>
  <div class="lz-step"><span class="lz-k">Idea 2</span><span class="lz-t">It stores energy</span><span class="lz-d">In its magnetic field: E = ½ × L × I². Open the switch and that energy must go somewhere.</span></div>
  <div class="lz-step"><span class="lz-k">Idea 3</span><span class="lz-t">Where? Into a voltage spike</span><span class="lz-d">The coil pushes the voltage as high as needed to keep the current going: hundreds of volts is normal.</span></div>
  <div class="lz-step"><span class="lz-k">Idea 4</span><span class="lz-t">A diode gives it a safe path</span><span class="lz-d">The current circulates through the diode and dies away; the voltage only rises about 0.7 V above the supply.</span></div>
</div>

<h3>1. The inductor: wire wound to make a magnetic field</h3>
<p>An inductor is a wire wound into many turns, sometimes around an iron core. Every current makes a magnetic field around the wire; winding many turns gathers the field and makes it stronger. Two key facts:</p>
<ul>
<li><strong>The magnetic field stores energy.</strong> The bigger the current, the stronger the field and the more energy it stores.</li>
<li><strong>A changing magnetic field creates a voltage inside the coil itself, and that voltage <em>opposes</em> the change.</strong> Try to raise the current and the coil "pushes back"; try to lower the current and the coil "pushes on". This is what makes an inductor different from a resistor.</li>
</ul>
<div class="kv-grid">
  <div class="kv"><span class="k">Inductance L</span><span class="v">How "heavy" the coil is. Unit: henry (H); you will often see mH (0.001 H) and µH (0.000001 H).</span></div>
  <div class="kv"><span class="k">v = L × (di/dt)</span><span class="v">The voltage across the coil equals L times how fast the current changes per second (di/dt, amps per second). If the current stands still this voltage is zero.</span></div>
  <div class="kv"><span class="k">E = ½ × L × I²</span><span class="v">Energy stored in the magnetic field (joules, J). Double the current and the energy is four times larger.</span></div>
  <div class="kv"><span class="k">τ = L / R</span><span class="v">Time constant of a coil with resistance R: the current reaches about 63.2 % of its final value after 1 τ (like τ = R × C for the capacitor in lesson 2.2).</span></div>
</div>
<p>A "mirror" table helps you remember, since you just learned the capacitor in lesson 2.2: <strong>a capacitor keeps the voltage from jumping; an inductor keeps the current from jumping.</strong> A capacitor "blocks" steady DC, an inductor "passes" steady DC (only the wire's resistance remains) but resists fast-changing signals.</p>
<table>
  <thead><tr><th></th><th>Capacitor (lesson 2.2)</th><th>Inductor (this lesson)</th></tr></thead>
  <tbody>
    <tr><td>Kept from changing</td><td>voltage</td><td>current</td></tr>
    <tr><td>Formula</td><td>i = C × (dv/dt)</td><td>v = L × (di/dt)</td></tr>
    <tr><td>Stores energy in</td><td>electric field: ½ C V²</td><td>magnetic field: ½ L I²</td></tr>
    <tr><td>Time constant</td><td>τ = R × C</td><td>τ = L / R</td></tr>
    <tr><td>For steady DC</td><td>open circuit (blocks)</td><td>like a plain wire (only the wire's R remains)</td></tr>
  </tbody>
</table>
<h4>Current through a coil rises gradually: a real run</h4>
<p>Take a relay coil as the example. These values are an <strong>example with assumptions</strong> (a real coil changes with the position of the iron core, and the maker prints the coil resistance in the datasheet; you measure inductance with an LCR meter): supply 5 V, coil resistance R = 70 Ω, inductance L = 100 mH. Two formulas run in the code below (the function <code>exp(x)</code> is e to the power x, and needs <code>-lm</code> when compiling):</p>
<pre><code class="language-c">// current through a coil (resistance r, inductance l) t seconds after switching on supply v
double i_rise(double v, double r, double l, double t) { return (v / r) * (1.0 - exp(-t * r / l)); }
// energy stored in the magnetic field: E = 1/2 * L * I^2
double energy_j(double l, double i) { return 0.5 * l * i * i; }</code></pre>
<div class="out">== A. Relay coil (assumed example): V=5.0 V, R=70 ohm, L=100 mH ==
final current I = V/R      = 71.43 mA
time constant tau = L/R    = 1.429 ms
start slope di/dt = V/L    = 50.0 A/s
stored energy 1/2*L*I^2    = 255.1 uJ</div>
<p>Read the result. The final current is V / R = 71.43 mA (once the current settles the coil is just a 70 Ω resistor, exactly Ohm's law from lesson 1.2). τ = 100 mH / 70 Ω = 1.429 ms. The stored energy is about 255 µJ (micro-joules): tiny next to a battery, but all the trouble in this lesson comes from forcing that small energy out in a very short time.</p>
<div class="out">== B. Current after switching on ==
t/tau    t_ms      i_mA       percent_of_final
0.0      0.000     0.00       0.0
0.5      0.714     28.10      39.3
1.0      1.429     45.15      63.2
2.0      2.857     61.76      86.5
3.0      4.286     67.87      95.0
5.0      7.143     70.95      99.3</div>
<p>This table is identical to the capacitor's charging curve: 63.2 % after 1 τ, 95.0 % after 3 τ, 99.3 % after 5 τ. The difference: here the slow quantity is the <em>current</em>, not the voltage. So a relay needs a few τ before the current in the coil is strong enough to pull the iron (in practice there is extra mechanical time because the spring and the iron are heavy).</p>
<div class="out">== C. Same coil resistance, different inductance ==
L         tau_ms     time_to_95pct_ms
0.010     0.143      0.43
0.100     1.429      4.28
1.000     14.286     42.80</div>
<p><strong>"What if…?"</strong> If the inductance is 10 times larger (same R), τ is 10 times larger: the current rises 10 times slower, but the final stored energy is <em>also</em> 10 times larger (E = ½ L I² with the same I), and that is what you must handle when switching off. A big coil with many turns and an iron core ⇒ large L ⇒ a "heavier" reverse spike.</p>
<div class="callout ok"><p><strong>Inside the chip: is there an inductor in a chip?</strong> A microcontroller contains almost no real inductors (coils eat silicon area). But <em>every wire has a little inductance</em>: chip legs, PCB tracks, breadboard wires. In lesson 2.2 you met it under the name ESL of a capacitor. The longer the wire, the larger L, which is why a bypass capacitor must sit right at the chip pin. Real inductors (the black blobs marked 100 µH, 4R7…) appear in buck regulators (lesson 1.4) and in power filters.</p></div>
<table>
  <thead><tr><th>What you meet</th><th>Inside it is a coil</th><th>Needs a flyback diode?</th></tr></thead>
  <tbody>
    <tr><td>Relay</td><td>electromagnet that pulls an iron core</td><td>Yes</td></tr>
    <tr><td>DC motor</td><td>rotor and stator windings</td><td>Yes (lesson 9.4)</td></tr>
    <tr><td>Solenoid valve, solenoid (an electromagnet that pushes a rod)</td><td>electromagnet</td><td>Yes</td></tr>
    <tr><td>Magnetic buzzer (with a core and a diaphragm)</td><td>small coil</td><td>Usually, see the datasheet</td></tr>
    <tr><td>LED, resistor, capacitor</td><td>not a coil</td><td>No</td></tr>
  </tbody>
</table>

<h3>2. The reverse spike: when you cut the current through a coil</h3>
<p>This is the most important part of the lesson. Follow it step by step. The circuit: positive supply, the relay coil, then a switch (really a transistor) to ground. Call the node between the coil and the switch node X.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Switch closed: current flows from the supply through the coil to ground</div><div class="lz-nsub">The coil stores energy as a magnetic field. Node X is near 0 V.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Switch opens: the current path is cut</div><div class="lz-nsub">The current should drop to 0 at once. But v = L × di/dt: a current that changes extremely fast means an extremely large voltage.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The coil pushes node X above the supply</div><div class="lz-nsub">It tries to keep the current flowing the same way, so it drags node X very high above the positive supply.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The voltage rises until the current finds a path</div><div class="lz-nsub">That path may be: stray capacitance charging up, an arc across the contacts, or the transistor breaking down (dying).</div></div></div>
</div>
<p>The name of the effect: back-EMF or kickback (reverse spike; "reverse" because the voltage on the coil flips direction compared with when it was running). Let us compute its size with two models. <strong>Model 1:</strong> an ideal switch cuts the current within dt seconds, then <code>v = L × I / dt</code>. <strong>Model 2:</strong> in reality there is always stray capacitance C (a "capacitor by accident" made by wires and component legs); the energy ½ L I² pours into it, and ½ C V² = ½ L I² gives <code>V = I × √(L / C)</code>.</p>
<pre><code class="language-c">// model 1: ideal switch cuts current i within dt seconds: v = L * (change of current / time)
double v_spike_ideal(double l, double i, double dt) { return l * i / dt; }
// model 2: energy 1/2*L*I^2 dumps into stray capacitance c: 1/2*c*v^2 =&gt; v = I * sqrt(L/C)
double v_spike_lc(double l, double i, double c) { return i * sqrt(l / c); }
// ringing frequency of the L-C pair
double f_ring_hz(double l, double c) { return 1.0 / (2.0 * PI * sqrt(l * c)); }</code></pre>
<p>Run it with the same coil as above (I = 71.43 mA, L = 100 mH). The 40 V limit for the transistor is an <strong>assumption</strong> (the real number is in the datasheet of the transistor you use, under the absolute maximum voltage):</p>
<div class="out">== A. Ideal switch opens in dt (model 1) ==  I0=71.43 mA, L=100 mH
dt         spike_V
1 ms       7
100 us     71
10 us      714
1 us       7143</div>
<p>The faster the switch cuts, the higher the spike: 1 ms gives 7 V (sounds harmless), 1 µs gives more than 7,000 V. A transistor or electronic switch cuts in about a microsecond or faster, so the coil "wants" to create thousands of volts.</p>
<div class="out">== B. Energy goes into stray capacitance C (model 2) ==  limit assumed 40 V
C         spike_V    ring_kHz     vs_limit
1 nF      714        15.9         OVER
100 pF    2259       50.3         OVER
10 pF     7143       159.2        OVER</div>
<p>Model 2 is closer to reality: with only 1 nF of stray capacitance the peak is already 714 V, and you did not install any capacitor. The coil and the stray capacitance also ring back and forth at about 16 kHz (column <code>ring_kHz</code>), so the reverse spike is not one blow but a whole train of waves. All three cases are far above the assumed 40 V. In practice the peak is limited by an arc or by the component breaking down; the two models only tell you <em>how far the coil wants to push</em>. Energy check:</p>
<div class="out">== C. Check: energy in = energy out (C = 100 pF) ==
1/2*L*I^2 = 255.1 uJ   1/2*C*V^2 = 255.1 uJ</div>
<p>The two sides are equal (255.1 µJ): energy is conserved, nothing appears "from thin air".</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Spike reaches the chip pin</span><span class="lz-v">Beyond the pin's voltage limit; inside, the static-protection diodes on the pin must carry the current, and may fail or make the chip reset.</span></div>
  <div class="lz-layer"><span class="lz-k">Spike hits the driver transistor</span><span class="lz-v">Beyond the maximum collector-emitter voltage: the transistor breaks down, often permanently.</span></div>
  <div class="lz-layer"><span class="lz-k">Spike spreads to the supply and signal wires</span><span class="lz-v">The supply dips or ripples hard: the chip restarts itself (brown-out), sensors read garbage, Serial prints junk characters.</span></div>
  <div class="lz-layer"><span class="lz-k">Sparks at the contacts</span><span class="lz-v">A mechanical switch wears out quickly, and radio noise is produced.</span></div>
</div>
<div class="callout ok"><p><strong>Inside the chip, and a useful side.</strong> The ATmega328P datasheet gives the absolute maximum voltage on a pin as −0.5 V to VCC + 0.5 V (section "Absolute Maximum Ratings"): beyond that it may be damaged. Inside each pin there are protection diodes toward the supply and toward ground against static electricity; they survive only a very small current and are not meant to absorb a coil's spike. The useful side: <em>the ignition coil of a petrol car uses exactly this effect</em>: cutting the current through a coil quickly to get a high voltage that makes the spark. Same physics; in your control circuit it is the vandal, in the ignition system it is the tool.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "It ran for a while before it died", so it must be fine.</strong> A reverse spike often does not kill the transistor the first time; it weakens it gradually (or resets the chip at random). A circuit that "works fine" for 10 minutes on the desk and then dies during the project demo is a very familiar story. Rule: <strong>every coil needs a path for the spike from the very first build</strong>, not after something breaks.</p></div>

<h3>3. The flyback diode: give the current a circular path</h3>
<p>A diode (details in lessons 2.4 and 3.2) is a <strong>one-way valve</strong>: current only flows in the direction of the arrow in the symbol, from the anode (A) to the cathode (K, usually marked with a stripe on the body). When conducting, a silicon diode drops about 0.7 V (the example assumption used here); in the other direction it blocks, like an open switch.</p>
<p>How to connect it: <strong>across the coil, opposite to the supply direction</strong>, meaning the cathode stripe faces the positive supply and the anode faces the switch (node X). When the switch is closed, node X is near 0 V and the cathode is at +5 V, so the diode is reverse biased and <em>does nothing at all</em>: the circuit runs as if it were not there. When the switch opens, node X is pulled above the supply: as soon as it exceeds the supply by about 0.7 V, the diode conducts and the current circulates.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">While on</span><span class="lz-t">The diode sits idle</span><span class="lz-d">Cathode at +5 V, anode near 0 V: reverse biased, not conducting.</span></div>
  <div class="lz-step"><span class="lz-k">Just cut</span><span class="lz-t">Node X shoots up</span><span class="lz-d">The coil tries to keep the current, so it pushes X above +5 V.</span></div>
  <div class="lz-step"><span class="lz-k">Diode conducts</span><span class="lz-t">The voltage is clamped</span><span class="lz-d">X only reaches about +5 V + 0.7 V = 5.7 V; the current circulates: coil ⇒ node X ⇒ diode ⇒ +5 V ⇒ coil.</span></div>
  <div class="lz-step"><span class="lz-k">Decay</span><span class="lz-t">The current falls to 0 gradually</span><span class="lz-d">The magnetic energy turns into heat in the coil's resistance and in the diode.</span></div>
</div>
<p>Other names for it: flyback diode, freewheel diode (the current keeps circling like a flywheel), clamp diode (it clamps the voltage). Three names, one part. Here is the calculation for each kind of clamp (<code>vc</code> is the clamp's voltage drop, <code>rs</code> is any extra series resistance):</p>
<pre><code class="language-c">// after switching off, current circulates through a "clamp" with fixed drop vc and series resistance rs.
// closed-form solution
double t_to_current(double l, double r, double rs, double vc, double i0, double ith) {
  double rt = r + rs, k = vc / rt;
  return (l / rt) * log((i0 + k) / (ith + k));
}
// highest voltage at the switch node = supply + clamp drop + current * rs
double v_node_peak(double vcc, double rs, double vc, double i0) { return vcc + vc + rs * i0; }</code></pre>
<div class="out">== A. Clamp options: coil I0=71.43 mA, release threshold 17.86 mA ==
clamp                  node_peak_V    time_to_release_ms
diode only             5.70           1.532
diode + 100 ohm        12.84          0.726
diode + zener 5.1 V    10.80          0.609
plain wire (ideal)     5.00           1.980</div>
<p>Read the "diode only" row: the voltage at the switch node only reaches <strong>5.70 V</strong> instead of the hundreds to thousands of volts of section 2. A common transistor withstands that easily. You pay in time: the current needs <strong>1.532 ms</strong> to fall to 25 % (an assumed release threshold for the relay). Without the diode the current is cut in an instant, but by a destructive spike. With the diode the coil releases a little more slowly: <em>the diode trades speed for safety</em>.</p>
<p>The three rows below show three tweaks. Add a 100 Ω resistor in series with the diode: faster release (0.726 ms) but the peak voltage rises to 12.84 V. Add a zener diode in series (a diode that holds a certain voltage when reverse biased; here 5.1 V): the fastest of the three (0.609 ms), peak 10.80 V. The row "plain wire (ideal)" is only for comparison: a wire with no voltage drop would release <em>more slowly</em> than the diode (1.980 ms), because the diode's 0.7 V drop "pulls" the current down faster. These tweaks are used when a slow release does harm, for example a mechanical load that must stop quickly. Do it only when you can show the peak still stays inside the transistor's limits.</p>
<div class="out">== B. Cross-check by stepping (diode only) ==
stepped: 1.532 ms   formula: 1.532 ms</div>
<p>The closed formula and a 1 µs step-by-step run give the same answer (1.532 ms): two independent calculations agree, so the formula can be trusted. The real current falls along an exponential:</p>
<div class="out">== C. Current while it dies away (diode only) ==
t_ms     i_mA
0.0      71.43
0.5      47.38
1.0      30.44
1.5      18.49
2.0      10.08
2.5      4.15
3.0      0.00</div>
<p>The current does not trail off forever; it hits 0 at about 3 ms (the model has a fixed 0.7 V drop: when the current is small it "eats" all the remaining voltage and the current stops, instead of dribbling on). For a relay, the current drops below the release threshold after about 1.5 ms; mechanical time comes on top of that.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the diode fitted backwards.</strong> If the cathode stripe faces the switch instead of +5 V, the diode conducts as soon as the switch closes and connects the <em>supply straight to ground through the diode</em> (a short circuit): the diode gets hot, the supply sags, or the diode and transistor burn. This is a very common mistake on a breadboard. How to avoid it: look at the stripe on the body and remember "stripe toward the positive"; in a simulator, switch it on and check that the current through the diode is zero.</p></div>
<div class="callout warn"><p><strong>Which diode?</strong> Two things are needed: it must carry the coil current (here 71 mA, so a small signal diode or a common rectifier diode is enough) and withstand a reverse voltage above the supply voltage. Very common choices for 5–12 V relays are the 1N4148 signal diode and the 1N4007 rectifier diode; always check the table in the datasheet instead of trusting a number from memory. Relay modules and driver ICs (such as the ULN2003) usually already contain the diode: read the datasheet to see whether the IC's "COM" pin must be tied to the supply. Diodes and LEDs in detail: lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>.</p></div>
<div class="callout danger"><p><strong>220 V mains.</strong> The coil of an "AC" relay or a contactor (a large electromagnetic switch in an electrical cabinet) runs at mains voltage, and this simple diode <strong>does not work</strong> for AC. In this course we do not work with mains-voltage coils. Use only low-voltage coils (5 V, 12 V) or simulation.</p></div>

<h3>4. The relay: a mechanical switch driven by electricity</h3>
<p>A relay has two halves that are electrically separate: the <strong>coil</strong> (the "control circuit") and the <strong>contacts</strong> (the "load circuit", where the large current flows). Power the coil and the magnetic field pulls an iron plate (the armature); the plate pushes the contacts closed or open. Remove power from the coil and a spring pulls the plate back.</p>
<p>The picture above (if shown) is a cutaway of a small electromagnetic relay: a coil wound on an iron core, an iron plate pulled back by a spring, and two metal contacts that open and close with the plate. If the picture is not shown, use the stack diagram below; it stands on its own.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Control circuit (your side)</span><span class="lz-v">The coil, for example 5 V and a few tens of mA. You power it with a transistor, not with a microcontroller pin.</span></div>
  <div class="lz-layer"><span class="lz-k">Mechanics</span><span class="lz-v">The field pulls the plate; a spring returns it when switched off. There is a delay of milliseconds or more (see the datasheet).</span></div>
  <div class="lz-layer"><span class="lz-k">Isolation</span><span class="lz-v">Coil and contacts are electrically separate: the load side can be at a completely different voltage from the control side.</span></div>
  <div class="lz-layer"><span class="lz-k">Contacts (load side)</span><span class="lz-v">Three pins on a changeover relay (SPDT): COM (common), NO (normally open: open when the relay rests, closed when it is energised) and NC (normally closed: the opposite).</span></div>
</div>
<div class="kv-grid">
  <div class="kv"><span class="k">COM / NO / NC</span><span class="v">The load connects to COM. A load between COM and NO runs when the coil is powered. A load between COM and NC runs when the coil is NOT powered.</span></div>
  <div class="kv"><span class="k">Coil voltage</span><span class="v">The voltage to apply to the coil, for example 5 V DC. Coil current = voltage / coil resistance.</span></div>
  <div class="kv"><span class="k">Contact rating</span><span class="v">The largest current and voltage the contacts can switch, printed on the relay body. AC and DC ratings are <em>different</em>: a DC load is harder to break (the arc does not extinguish itself), so the DC rating is usually lower. Always read the right one. <em>Inductive loads</em> (motor, valve, contactor) are harder still: see the next paragraph.</span></div>
  <div class="kv"><span class="k">Isolation</span><span class="v">The low-voltage control side and the load side are not connected electrically.</span></div>
</div>
<p><strong>Why use a relay?</strong> A microcontroller pin gives only a few tens of mA at 3.3 V or 5 V, and cannot switch a pump, a lamp or a fan. A relay lets a small current control a large one, and the load can use a completely different supply (12 V, 24 V). <strong>Drawbacks:</strong> noisy (the click), slow compared with a transistor, mechanical wear (each switching is a bit of wear), and the contacts bounce like the push-button in IOT102 4.4. So <em>do not use a relay for PWM</em> (rapid on-off pulsing): to control motor speed or LED strip brightness use a MOSFET (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>); to switch mains loads quickly and quietly there is the SSR (solid-state relay, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">9.6</a>).</p>
<p><strong>Contact side, inductive loads.</strong> The coil diode protects only the <em>coil side</em>. When the contacts break an inductive load (motor, solenoid valve, contactor) the same v = L × di/dt applies: the load also produces a spike and an arc across the opening contacts, which burns them and radiates noise. So the load needs its own protection: for DC, a diode across the load (cathode to the positive side, same orientation rule as the coil); for AC, an RC snubber (a resistor and capacitor in series) or a varistor across the load or the contacts. Also choose a contact rating with margin over the load current: an inductive load, and especially its start-up current, is much harsher than the same current through a resistor.</p>
<div class="callout danger"><p><strong>Safety: 220 V mains.</strong> Mains power can give a lethal electric shock and start fires. <strong>Do not touch mains power yourself until someone qualified guides you in person.</strong> A relay module (a ready-made relay board with transistor, diode and indicator LED) only isolates the control side from the load side; it does not make mains wiring safe for someone untrained. In this course your load is an LED, a small 5 V motor, or a simulation. When you need to control a mains appliance at home, use a smart plug with a manufacturer's safety certification.</p></div>
<h4>Never hang a relay straight on a microcontroller pin</h4>
<p>With the example 5 V / 70 Ω coil, the current is 71.4 mA. A pin of the ATmega328P (Arduino UNO R3) is recommended to supply at most 20 mA and has an absolute limit of 40 mA (per the Arduino UNO R3 page and the datasheet; read both in the cards at the end). The program below asks the question and computes the base resistor (<code>Rb</code>) for an NPN transistor acting as a <em>small tap that controls a big tap</em>: the microcontroller pin supplies only a small current into the base, while the coil's large current flows through the transistor to ground. Choosing Rb in more depth is in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3</a>; here we use the rule of thumb "base current = one tenth of the coil current" (an assumption, enough to saturate the transistor, i.e. open it fully).</p>
<pre><code class="language-c">// E12 series (lesson 2.1): pick the largest E12 value that does NOT exceed r
double e12_floor(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double dec = pow(10.0, floor(log10(r)));
  double best = e12[0] * dec;
  for (int n = 0; n &lt; 12; n++)
    if (e12[n] * dec &lt;= r * 1.0000001) best = e12[n] * dec;
  return best;
}</code></pre>
<div class="out">== A. Hang the coil straight on a GPIO pin? ==
coil current          = 71.4 mA
pin recommended       = 20 mA  -&gt; coil needs 3.6x
pin absolute maximum  = 40 mA  -&gt; coil needs 1.8x</div>
<p>The coil needs 3.6 times the recommended level and almost twice the absolute limit of the pin: wiring it directly exceeds both. Now the base resistor:</p>
<div class="out">== B. NPN transistor between pin and coil: base resistor ==
pin_V    Ib_mA      Rb_calc    Rb_E12     Ib_real_mA Ic_possible_mA
5.0      7.14       602        560        7.68       768
3.3      7.14       364        330        7.88       788</div>
<p>For a 5 V pin choose <strong>560 Ω</strong>; for a 3.3 V pin (an ESP32, for example) choose <strong>330 Ω</strong>. Both take the E12 value (lesson 2.1) that is <em>less than or equal to</em> the computed number, so the base current is not short. The real base current is only about 7–8 mA, within the pin's limit. The last column shows the transistor (with an assumed minimum gain of 100) can carry hundreds of mA, plenty for 71 mA.</p>
<div class="out">== C. Power burned in the base resistor (3.3 V case) ==
Rb=330 ohm, I=7.88 mA, P=20.48 mW</div>
<p>The base resistor only dissipates about 20 mW: no power worry (lesson 1.2).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Microcontroller pin</span><span class="lz-d">HIGH or LOW, current of only a few mA.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Base resistor (560 Ω / 330 Ω)</span><span class="lz-d">Limits the current into the transistor.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">NPN transistor</span><span class="lz-d">Low-side switch: emitter to ground, collector to the coil.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Relay coil + flyback diode</span><span class="lz-d">The coil runs from +5 V to the transistor; the diode sits across the coil, stripe toward +5 V.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Common ground</span><span class="lz-d">The microcontroller's ground and the coil supply's ground must be tied together (lesson 1.4).</span></div>
</div>
<p>A ready-made relay module (the 1-relay type with VCC, GND, IN pins) packs all five blocks above, usually with an indicator LED. Many modules are <em>active-low</em> (pull the IN pin LOW and the relay energises) and may have a jumper that separates the coil supply from the control supply; read the module's instructions. If the relay does the opposite of what you intend, the trigger level is usually the reason.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — wiring a relay to the microcontroller pin, and forgetting the common ground.</strong> Two classic mistakes: (1) connecting the coil straight to a digital pin: the pin is overloaded and hot, and the chip may be damaged or reset; (2) powering the relay from a separate supply but not joining the grounds of the two supplies: the transistor has no return path, so the relay does not work or works erratically. Rule: <strong>driver transistor + diode + common ground</strong> for every coil.</p></div>

<h3>5. Inside the chip: one relay pin is really two registers</h3>
<p>On the Arduino UNO, digital pin 7 is bit 7 of port D of the ATmega328P. Two "registers" (special memory cells that steer the hardware, lesson 5.2 will teach them properly) decide that pin: <code>DDRD</code> (bit = 1 means the pin is an output, bit = 0 means an input) and <code>PORTD</code> (for an output: that bit is the HIGH/LOW level; for an input: bit = 1 turns on the internal pull-up resistor). The C syntax you need: <code>1u &lt;&lt; 7</code> builds a number with only bit 7 set (gives 0x80); <code>X |= (1u &lt;&lt; 7)</code> sets bit 7 of X without changing the other bits. The model below uses two <code>uint8_t</code> variables in place of real registers, exactly as in real AVR code:</p>
<pre><code class="language-c">// DDRD bit = 1: pin is an OUTPUT, the PORTD bit decides the level.
// DDRD bit = 0: pin is an INPUT; PORTD bit = 1 turns on the internal pull-up.
const char *pin_state(const Regs *r, int bit) {
  int ddr = (r-&gt;DDRD &gt;&gt; bit) &amp; 1, port = (r-&gt;PORTD &gt;&gt; bit) &amp; 1;
  if (ddr) return port ? "OUTPUT, driven HIGH" : "OUTPUT, driven LOW";
  return port ? "INPUT, pulled up (weak HIGH)" : "INPUT, floating (undefined)";
}</code></pre>
<div class="out">== A. Order 1: pinMode(OUTPUT) first, then digitalWrite(HIGH) ==
after reset       DDRD=0x00 PORTD=0x00  INPUT, floating (undefined)
DDRD |= 1&lt;&lt;7      DDRD=0x80 PORTD=0x00  OUTPUT, driven LOW
PORTD |= 1&lt;&lt;7     DDRD=0x80 PORTD=0x80  OUTPUT, driven HIGH</div>
<p>After power-up (reset) every register is 0: the pin is an input that is <em>floating</em> (connected to nothing, level undefined). In order 1, <code>pinMode</code> first and only then <code>digitalWrite(HIGH)</code>: between the two steps the pin is driven LOW for a moment. With an active-low module, LOW means "relay on": the relay twitches once at start-up, even though the program wants it off.</p>
<div class="out">== B. Order 2: digitalWrite(HIGH) first, then pinMode(OUTPUT) ==
after reset       DDRD=0x00 PORTD=0x00  INPUT, floating (undefined)
PORTD |= 1&lt;&lt;7     DDRD=0x00 PORTD=0x80  INPUT, pulled up (weak HIGH)
DDRD |= 1&lt;&lt;7      DDRD=0x80 PORTD=0x80  OUTPUT, driven HIGH</div>
<p>Order 2: <code>digitalWrite(HIGH)</code> first. While the pin is still an input, writing HIGH only turns on the pull-up resistor (a weak HIGH); then <code>pinMode(OUTPUT)</code> turns it into an output at HIGH <em>without passing through LOW</em>. A small trick, but important when the relay controls something harmful (a pump, a lock, a heater). The Wokwi sketch in the 🔌 section writes the <em>off</em> level before setting the pin as an output. With its default constants (ON = HIGH, OFF = LOW) that writes LOW first, which does not turn on the pull-up and changes nothing compared with order 1. The trick only pays off for an active-low module (off level = HIGH): then the sketch is exactly order 2. Swap the two constants to see the difference.</p>
<div class="callout ok"><p><strong>Safe state on reset.</strong> A design rule: when the chip restarts (power loss, watchdog, brown-out), the relay must fall into the system's safe state (usually off). Design the system so that if the chip dies completely the load also stops, instead of being stuck on. Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4</a> on watchdogs connects straight to this.</p></div>

<h3>6. Relay control logic: hysteresis and a minimum dwell time</h3>
<p>The situation: a cooling fan for an equipment cabinet, switched on when it is hot. If you write the naive <code>if (temp &gt;= 29.0) on(); else off();</code>, the temperature hovering around 29 °C (sensor noise) makes the relay switch constantly: clicking, fast contact wear, and a reverse spike every time it breaks. Two standard techniques: <strong>hysteresis</strong> (switch on at 30.0 but only off at 28.0, the zone between keeps the current state); and a <strong>minimum dwell time</strong> (two state changes must be at least 3 seconds apart).</p>
<p>The C syntax in the function: <code>RelayCtl</code> is a <code>struct</code> (a group of variables bundled as one block, e.g. <code>{bool on; …}</code>). The function takes a <em>pointer</em> <code>RelayCtl *r</code> (the address of that block) so it can modify the caller's block directly; <code>r-&gt;on</code> means "field <code>on</code> of the block that r points to". The type <code>uint32_t</code> is a 32-bit unsigned integer.</p>
<pre><code class="language-c">#define ON_T_X10 300        // switch on at &gt;= 30.0 degrees (times 10 to stay in integers)
#define OFF_T_X10 280       // switch off at &lt;= 28.0 degrees
#define MIN_DWELL_MS 3000UL // at least 3 seconds between two changes

typedef struct {
  bool on;
  uint32_t last_change_ms;
  uint32_t changes;
} RelayCtl;

// r-&gt;on means "read field on of the struct that pointer r points to"
bool relay_step(RelayCtl *r, int t_x10, uint32_t now_ms) {
  bool want = r-&gt;on;
  if (!r-&gt;on &amp;&amp; t_x10 &gt;= ON_T_X10) want = true;
  if (r-&gt;on &amp;&amp; t_x10 &lt;= OFF_T_X10) want = false;
  if (want != r-&gt;on &amp;&amp; (uint32_t)(now_ms - r-&gt;last_change_ms) &gt;= MIN_DWELL_MS) {
    r-&gt;on = want;
    r-&gt;last_change_ms = now_ms;
    r-&gt;changes++;
  }
  return r-&gt;on;
}</code></pre>
<p>This function is plain C, calls nothing from Arduino, so it really runs on a computer (same code, different place to run). The test feeds in a fake temperature rising from 26 to 32 °C and falling back to 26, with ±0.5 °C noise, and compares two controllers:</p>
<div class="out">== A. Same noisy temperature, two controllers (one sample per 500 ms, 240 s) ==
t_s      temp_C   relay(hysteresis+dwell)
71.0     30.0     ON
193.0    28.0     OFF</div>
<div class="out">naive (one threshold 29.0, no dwell): 34 changes
hysteresis + 3 s dwell:               2 changes</div>
<p>The controller with hysteresis changes only <strong>2 times</strong> (on at 71.0 s when it hits 30.0 °C, off at 193.0 s when it falls to 28.0 °C). The naive one changes <strong>34 times</strong> over the same temperature. Every change is a bit of contact wear. The last part of the program checks a detail that is often missed:</p>
<div class="out">== B. Timer wrap-around: unsigned subtraction still works ==
last=4294967000 now=1000 now-last=1296 ms</div>
<p><code>millis()</code> on Arduino is a 32-bit unsigned number and wraps to 0 after about 49.7 days. The unsigned subtraction <code>now - last</code> still gives the correct distance (here 1,296 ms) even after the counter wrapped, so always write "the difference of two instants", never <code>now &gt;= last + 3000</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — switching a relay on a single threshold.</strong> One threshold + noise = rapid chattering. Consequences in real life: the relay wears out, loads such as compressors and pumps that are switched on and off constantly are harmed, and every break makes another reverse spike. Rule: on/off control always has hysteresis, plus a minimum dwell time.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>Two experiments. <em>Wokwi runs a new project without logging in.</em> Falstad needs no account. Tinkercad needs a free account (we do not explain how to create one here).</p>
<h4>A. Falstad: see the coil current and the reverse spike yourself</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Right-click an empty area to add components (menu names can differ a little between versions), drag between two dots to wire, right-click a component to edit its value.</p>
<table>
  <thead><tr><th>Component</th><th>Value</th><th>Connection</th></tr></thead>
  <tbody>
    <tr><td>DC voltage source</td><td>5 V</td><td>+ terminal ⇒ top of the inductor; − terminal ⇒ ground</td></tr>
    <tr><td>Inductor</td><td>100 mH</td><td>top ⇒ source +; bottom ⇒ the 70 Ω resistor</td></tr>
    <tr><td>Resistor (the relay coil's own resistance)</td><td>70 Ω</td><td>top ⇒ inductor; bottom ⇒ node X</td></tr>
    <tr><td>Switch (SPST switch)</td><td>click to close/open</td><td>one end ⇒ node X; other end ⇒ ground</td></tr>
    <tr><td>Diode</td><td>default</td><td>anode (the arrow's tail end) ⇒ node X; cathode (the end with the bar) ⇒ source +</td></tr>
  </tbody>
</table>
<p><strong>You will see:</strong> close the switch and the coil current rises gradually over a few milliseconds and settles (the moving dots show current; colour shows voltage). Open the switch: the current <em>does not stop at once</em>, it circulates through the diode and falls away, matching the curve of program 03 (a few milliseconds). The voltage at node X only reaches about 5.7 V. Delete the diode and open the switch: node X shoots up very high, far beyond the display scale. To see a ring instead of a single line, delete the diode first, then add a 1 nF capacitor across the switch (playing the stray capacitance): the peak reaches a few hundred volts (program 02 computes 714 V for 1 nF) and oscillates at about 16 kHz; adjust the Simulation Speed slider if it runs too fast. The simulator uses ideal parts, so exact numbers may differ (the visible peak depends on how the simulator steps the ideal switch, so it may not show exactly 714 V), but the direction and the abnormal size are the same. If you keep the diode, the peak stays at about 5.7 V and you will see neither 714 V nor the 16 kHz ringing: that is correct, not a bug.</p>
<h4>B. Wokwi: a relay module + a "temperature" knob on an Arduino UNO</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — new Arduino UNO project</a>. Add to the diagram: a relay module, a potentiometer, an LED and a 220 Ω resistor (click the plus button to add parts). Wire them as in the table:</p>
<table>
  <thead><tr><th>Component · pin</th><th>⇒</th><th>Pin</th></tr></thead>
  <tbody>
    <tr><td>Potentiometer · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>Potentiometer · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
    <tr><td>Potentiometer · SIG</td><td>⇒</td><td>Arduino UNO · A0</td></tr>
    <tr><td>Relay module · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>Relay module · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
    <tr><td>Relay module · IN</td><td>⇒</td><td>Arduino UNO · pin 7</td></tr>
    <tr><td>Relay module · COM</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>Relay module · NO</td><td>⇒</td><td>220 Ω resistor · one end</td></tr>
    <tr><td>220 Ω resistor · other end</td><td>⇒</td><td>LED · anode (A)</td></tr>
    <tr><td>LED · cathode (C)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
  </tbody>
</table>
<p>Paste the code into <code>sketch.ino</code> and press run. The function <code>relay_step</code> is identical to program 05 (which really ran on a computer in section 6):</p>
<pre><code class="language-cpp">// The potentiometer (A0) plays the temperature 0..50.0 degrees; the relay module (pin 7) lights the LED at &gt;= 30.0
const uint8_t PIN_RELAY = 7;
const uint8_t PIN_POT   = A0;
const uint8_t RELAY_ON_LEVEL  = HIGH;  // if your module is active-low, change this to LOW
const uint8_t RELAY_OFF_LEVEL = LOW;   // and change this one to HIGH

#define ON_T_X10 300
#define OFF_T_X10 280
#define MIN_DWELL_MS 3000UL

struct RelayCtl { bool on; uint32_t last_change_ms; uint32_t changes; };

// identical to 05-relay-nhiet-do.c
bool relay_step(RelayCtl *r, int t_x10, uint32_t now_ms) {
  bool want = r-&gt;on;
  if (!r-&gt;on &amp;&amp; t_x10 &gt;= ON_T_X10) want = true;
  if (r-&gt;on &amp;&amp; t_x10 &lt;= OFF_T_X10) want = false;
  if (want != r-&gt;on &amp;&amp; (uint32_t)(now_ms - r-&gt;last_change_ms) &gt;= MIN_DWELL_MS) {
    r-&gt;on = want;
    r-&gt;last_change_ms = now_ms;
    r-&gt;changes++;
  }
  return r-&gt;on;
}

RelayCtl ctl = {false, 0, 0};

void setup() {
  digitalWrite(PIN_RELAY, RELAY_OFF_LEVEL);  // write the "off" level BEFORE making it an output (the benefit only appears when the two constants are swapped to active-low: off = HIGH, so the pull-up holds the relay off)
  pinMode(PIN_RELAY, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int t_x10 = (int)(analogRead(PIN_POT) * 500L / 1023);  // 0..500 means 0..50.0 degrees
  bool before = ctl.on;
  relay_step(&amp;ctl, t_x10, millis());
  if (ctl.on != before) {
    digitalWrite(PIN_RELAY, ctl.on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
    Serial.print("temp=");
    Serial.print(t_x10 / 10.0);
    Serial.print("  relay=");
    Serial.println(ctl.on ? "ON" : "OFF");
  }
  delay(100);
}</code></pre>
<p>(This part runs on Wokwi or a real board — see 🔌; the logic is the same as program 05 above.)</p>
<p><strong>You will see:</strong> after pressing run, during the first 3 seconds the relay does not change state (the minimum dwell time, counted from start-up). Turn the knob to about 60 % of its travel (30/50) or more: the relay closes, the LED lights, and the Serial Monitor prints a line like <code>temp=… relay=ON</code>. Turn it back: the relay releases only when the knob is at about 56 % (28/50) or lower, not as soon as it passes 60 %. If the LED and relay act opposite to what you intend, swap the two constants <code>RELAY_ON_LEVEL</code>/<code>RELAY_OFF_LEVEL</code> (the module in Wokwi may trigger differently from the module you buy). Wokwi models the relay as an ideal switch; the reverse spike does not occur there, so <em>a simulation does not replace fitting the diode</em> on a real circuit.</p>
<p>If you follow the university lab, <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> has the basic parts (a diode, and coil/relay depending on the catalogue): build the circuit of part A with the matching parts, and watch the diode direction.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>On a Mac/Windows machine with Node 22 or newer (or a C compiler) you can run every calculation of the lesson.</p>
<ol>
<li>Create the file <code>07-cuon-day-mini.mjs</code> with the content below.</li>
<li>Run <code>node 07-cuon-day-mini.mjs</code>.</li>
<li>Change <code>VD</code> from <code>0.7</code> to <code>0</code> (an ideal diode with no drop) and run again: the current releases more slowly.</li>
</ol>
<pre><code class="language-javascript">const V = 5, R = 70, L = 0.1, VD = 0.7;
const dt = 1e-6; // simulation step: 1 microsecond
let i = 0, t = 0;
console.log('t_ms  switch  i_mA');
for (let step = 0; step &lt;= 12000; step++) {
  const on = t &lt; 0.006; // switch closed during the first 6 ms
  if (step % 1000 === 0) console.log(&#96;&#36;{(t * 1e3).toFixed(0).padStart(4)}  &#36;{(on ? 'ON ' : 'OFF').padEnd(6)}  &#36;{(i * 1e3).toFixed(2)}&#96;);
  const di = on ? (V - R * i) / L : -(VD + R * i) / L; // L di/dt = voltage across the coil
  i = Math.max(0, i + di * dt);
  t += dt;
}</code></pre>
<p>The result below really ran, one row per millisecond. The first "OFF" row is the instant of switching off (the switch opens after 6 ms):</p>
<div class="out">t_ms  switch  i_mA
   0  ON      0.00
   1  ON      35.97
   2  ON      53.82
   3  ON      62.69
   4  ON      67.09
   5  ON      69.27
   6  OFF     70.36
   7  OFF     29.90
   8  OFF     9.81
   9  OFF     0.00
  10  OFF     0.00
  11  OFF     0.00
  12  OFF     0.00</div>
<p>For the first four milliseconds the current rises along the curve of program 01; from the moment of switching off, it does not jump to 0 but falls away through the diode, reaching 0 after about 3 ms. For a C version of the same idea, compile program 03:</p>
<pre><code class="language-bash"># Node 22+: run the small simulation
node 07-cuon-day-mini.mjs

# Or C: compile, then run program 03
cc -std=c11 -Wall -O2 -o 03-diode-dap-xung 03-diode-dap-xung.c -lm
./03-diode-dap-xung</code></pre>

<h3>How it is done at a company</h3>
<p>At a hardware/firmware/IoT company, relays and coils are the place "nobody looks at but everyone checks". A typical process:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read the relay datasheet before choosing</div><div class="lz-nsub">Coil voltage and resistance, pull-in and release voltage, contact rating (AC and DC differ), mechanical life and electrical life, isolation voltage between coil and contacts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Review the schematic with a checklist</div><div class="lz-nsub">Does every coil (relay, motor, valve, solenoid) have a diode or snubber? Right diode direction? A driver transistor, not a chip pin wired directly? Grounds common? Does the diode carry enough current and voltage?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PCB layout</div><div class="lz-nsub">The diode sits right at the coil; relays and heavy-current tracks are kept away from analog signal tracks and the crystal; the ground return of heavy current does not run through the chip's sensitive ground.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Measure with an oscilloscope</div><div class="lz-nsub">Probe the transistor collector at switch-off to see whether the spike is clamped, and measure noise on the supply rail (lesson 10.4). For loads near the limit, run a very long switching-cycle test.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Firmware has its own rules</div><div class="lz-nsub">Relay off at start-up and after reset; hysteresis and minimum dwell time for every on/off control loop; count switching cycles to warn about maintenance; test the logic on a PC before flashing (lesson 6.6).</div></div></div>
</div>
<p>Two points often raised in reviews: a missing or reversed diode, and "relay off at start-up" that was never tested. For mains-powered devices, the wiring and the safety certification are done by qualified people under the company's certification process; newcomers (such as interns) work on the low-voltage side.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why put a diode across a relay coil?"</strong> Short answer: a coil resists a change in current; when the switch opens it pushes the voltage very high (v = L × di/dt) to keep the current going, which can destroy the transistor or reset the chip. The diode gives the current a circulating path and clamps the voltage at about supply + 0.7 V.</li>
<li><strong>"Which way does the diode go, and what if it is backwards?"</strong> Cathode (stripe) toward the positive supply, anode toward the switch: normally the diode is reverse biased so it does not conduct. Backwards, it conducts as soon as the switch closes, shorting the supply through the diode.</li>
<li><strong>"Does the diode affect the relay's release time?"</strong> Yes: the current decays through the diode and the coil resistance, so the relay releases more slowly than with a "bare" cut. For a faster release add a resistor or a zener in series with the diode, at the price of a higher peak voltage; check that the peak still stays within the transistor's limit.</li>
<li><strong>"The relay already has a diode across its coil. Does a motor load on the contacts need a diode too?"</strong> Yes. The coil diode protects the coil driver only. The motor is a separate inductance, and when the contacts open it makes its own spike and arc. Put a diode across the motor for DC, or an RC snubber or varistor for AC, and pick contacts rated well above the motor current.</li>
</ul>

<h3>Related knowledge: links to other lessons</h3>
<ul>
<li>Diodes, the 0.7 V forward voltage, LEDs and current-limiting resistors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">lesson 2.4</a>. How to read the "absolute maximum ratings" and a typical application circuit: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">lesson 2.5</a>.</li>
<li>The transistor as a switch and computing the base resistor: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">lesson 3.3</a>; MOSFETs switching large loads: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>.</li>
<li>A separate supply for motors and the common ground: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a>. The maximum current of a GPIO pin: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>.</li>
<li>DC motors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>; isolated relays, SSRs and 220 V loads done safely: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>.</li>
<li>The DDR/PORT registers: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>; watchdogs and the safe state on reset: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">lesson 7.4</a>; testing firmware logic on a PC: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>.</li>
<li>Further reading: Ohm's law applied to a coil (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">lesson 1.2</a>); capacitors and the RC time constant (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>07-cuon-day-mini.mjs</code> (section "Step-by-step run"). Change <code>VD</code> to <code>0</code> and run again; compare the rows at 7 ms and 8 ms with the original.</li>
<li>In Falstad, build the circuit of part A of the 🔌 section (100 mH inductor + 70 Ω + switch + diode). Close then open the switch and watch the current. Delete the diode and watch the voltage at node X.</li>
<li>In Wokwi, paste the sketch of the 🔌 section part B, wire it as in the table, press run; turn the knob back and forth and count how many times the relay changes state.</li>
<li>Compile <code>04-chon-transistor-dieu-khien-relay.c</code>; change <code>I_COIL</code> to a 12 V / 400 Ω coil and recompute the base resistor for a 3.3 V pin.</li>
</ol>
<p><strong>Done when:</strong> (1) in the <code>VD = 0</code> version, the current at 7 ms is larger than the 29.90 mA of the original; (2) in Falstad, with the diode the voltage at node X only reaches about 5.7 V and the current decays, without it the voltage shoots very high; (3) the Serial Monitor prints only one extra line each time the relay changes state, and the relay never changes twice within 3 seconds; (4) you compute a coil current of 30 mA and a base resistor (3.3 V) of about 867 Ω, then pick the E12 value 820 Ω.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Inductor</span><span class="v">Wire wound into a coil that stores energy in a magnetic field and resists changes in current.</span></div>
  <div class="kv"><span class="k">Inductance L (unit: henry)</span><span class="v">Measures how "heavy" a coil is; v = L × di/dt.</span></div>
  <div class="kv"><span class="k">Back-EMF / kickback</span><span class="v">The reverse voltage spike produced when the current through a coil is cut.</span></div>
  <div class="kv"><span class="k">Flyback / freewheel diode</span><span class="v">A diode across a coil, cathode toward the positive supply, letting the current circulate and clamping the voltage.</span></div>
  <div class="kv"><span class="k">Relay</span><span class="v">A mechanical switch driven by an electromagnet coil; coil and contacts are electrically isolated.</span></div>
  <div class="kv"><span class="k">COM / NO / NC</span><span class="v">Common, normally open and normally closed: the three contact pins of a changeover relay.</span></div>
  <div class="kv"><span class="k">Low-side switch</span><span class="v">A transistor between the load and ground, switching the current's return path.</span></div>
  <div class="kv"><span class="k">Hysteresis / dwell time</span><span class="v">Different on and off thresholds, and a minimum gap between changes, to stop rapid chattering.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An inductor resists a change in current: v = L × di/dt; a capacitor resists a change in voltage, an inductor resists a change in current.</li>
<li>The current through a coil with resistance R rises with time constant τ = L / R, and the coil stores energy ½ × L × I².</li>
<li>Cutting the current through a coil with no escape path makes the voltage shoot to hundreds of volts or more, enough to destroy a transistor or reset a chip.</li>
<li>A flyback diode across the coil, cathode to +V, clamps the voltage at about supply + 0.7 V; in return the relay releases a little more slowly. Fitted backwards it shorts the supply.</li>
<li>A relay is an isolated mechanical switch; a microcontroller pin cannot supply the current, so go through a transistor (for example Rb 560 Ω at 5 V, 330 Ω at 3.3 V for a 71 mA coil), with a diode and a common ground.</li>
<li>On/off control needs hysteresis and a minimum dwell time; the relay must start in a safe state; do not touch 220 V mains without someone guiding you.</li>
</ul>

<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — official documentation page</span><span class="lc-sub">The current limits of a digital pin (recommended and absolute): the basis of the "how many times the coil needs" comparison.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel/Microchip)</span><span class="lc-sub">The Absolute Maximum Ratings section (voltage on a pin, current per pin) and the I/O Ports section (DDRx, PORTx).</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build the inductor + diode circuit, click the switch and watch the current circulate; remove the diode to see the reverse spike.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Run the relay-module sketch right in the browser, no login needed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Cuộn cảm, relay, diode dập xung</span>
<h2>Cuộn cảm và relay: ngắt dòng qua một cuộn dây sinh ra xung điện áp đủ giết chip, và một diode nhỏ chặn được nó</h2>
<p class="lead">Tụ điện chống đổi <em>điện áp</em>. Cuộn cảm làm điều ngược lại: nó chống đổi <em>dòng điện</em>. Relay là cuộn cảm biết đóng công tắc. Bài này dạy bốn việc: hiểu cuộn cảm bằng hình ảnh và con số; hiểu vì sao ngắt dòng qua cuộn dây tạo xung điện áp ngược rất lớn; dùng diode dập xung đặt song song cuộn dây; và điều khiển relay đúng cách từ vi điều khiển (không nối thẳng vào chân chip). Mọi con số đều ra từ chương trình chạy thật.</p>

<h3>0. Cuộn dây nằm ở đâu quanh bạn</h3>
<p>Bạn nghe tiếng "tách" mỗi lần bật một số thiết bị trong nhà: đó phần lớn là một relay (rơ-le) hoặc công tắc điện từ đóng lại. Bên trong relay, trong động cơ, trong loa, trong van điện từ của máy giặt, trong bộ sạc điện thoại đều có một thứ chung: <strong>dây đồng quấn thành cuộn</strong>. Ba tình huống thật bạn sẽ gặp:</p>
<ul>
<li><strong>Lab ở trường (FPTU):</strong> bộ KIT Arduino có motor và có thể có relay. Thầy cô dặn "motor và relay phải có diode". Bài này giải thích <em>vì sao</em>, nên bạn không cần học thuộc.</li>
<li><strong>Đồ án nhóm:</strong> nhóm bạn làm hệ tưới cây: relay bật máy bơm. Chạy thử thì Arduino cứ tự khởi động lại đúng lúc relay nhả, hoặc cảm biến đọc nhảy loạn. Gần như chắc chắn thiếu diode hoặc nguồn chung.</li>
<li><strong>Đi làm (OJT):</strong> người review sơ đồ chỉ vào mọi cuộn dây (relay, motor, van) và hỏi: "diode dập xung đâu?". Bạn nên trả lời được trước khi bị hỏi.</li>
</ul>
<p>↪ <strong>Đã học ở IOT102 3.2</strong> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Đọc hiểu linh kiện trong bộ KIT</a>): bài đó đã nói relay là cuộn cảm, ngắt thì từ trường sụp đổ và sinh xung ngược, nên cần một diode hút xung. Ở đây ta đi sâu: cuộn cảm làm gì với dòng theo thời gian, xung ngược lớn cỡ nào và vì sao, diode làm chậm lúc nhả bao nhiêu, relay bên trong có gì, và tính điện trở nền cho transistor đẩy relay.</p>
<p><strong>Liên tưởng đời thường.</strong> Ở bài 1.1 ta ví dòng điện như dòng nước. Cuộn cảm giống một <em>guồng nước rất nặng đặt trong ống</em>. Lúc đầu nước đẩy mà guồng nặng chưa quay, nên dòng lên từ từ. Khi guồng đã quay nhanh thì nó có "đà": bạn bịt ống đột ngột, guồng vẫn muốn đẩy nước đi tiếp và tạo áp lực cực lớn ở chỗ bị bịt (người làm đường ống gọi là "búa nước"). Đó chính là xung ngược. Diode dập xung giống một <em>ống rẽ nhánh cho nước chảy vòng</em> quanh chỗ bị bịt, để guồng quay chậm lại từ từ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ý 1</span><span class="lz-t">Cuộn cảm chống đổi dòng</span><span class="lz-d">Dòng qua cuộn dây không nhảy được, nó tăng và giảm từ từ.</span></div>
  <div class="lz-step"><span class="lz-k">Ý 2</span><span class="lz-t">Nó chứa năng lượng</span><span class="lz-d">Trong từ trường: E = ½ × L × I². Ngắt công tắc, năng lượng đó phải đi đâu đó.</span></div>
  <div class="lz-step"><span class="lz-k">Ý 3</span><span class="lz-t">Đi đâu? Thành xung điện áp</span><span class="lz-d">Cuộn dây đẩy điện áp lên bao nhiêu cũng được để giữ dòng: hàng trăm vôn là thường.</span></div>
  <div class="lz-step"><span class="lz-k">Ý 4</span><span class="lz-t">Diode cho nó đường đi an toàn</span><span class="lz-d">Dòng chạy vòng qua diode và tiêu hao dần; điện áp chỉ lên khoảng 0,7 V trên nguồn.</span></div>
</div>

<h3>1. Cuộn cảm: dây quấn tạo từ trường</h3>
<p>Cuộn cảm (inductor) là một đoạn dây quấn thành nhiều vòng, đôi khi quấn quanh lõi sắt. Mọi dòng điện đều tạo từ trường quanh dây; quấn nhiều vòng thì từ trường dồn lại mạnh hơn. Hai điều quan trọng:</p>
<ul>
<li><strong>Từ trường chứa năng lượng.</strong> Dòng càng lớn, từ trường càng mạnh, năng lượng chứa càng nhiều.</li>
<li><strong>Từ trường đang đổi thì sinh điện áp trong chính cuộn dây, và điện áp đó <em>chống lại</em> sự đổi.</strong> Muốn tăng dòng thì cuộn dây "cản"; muốn giảm dòng thì cuộn dây "đẩy thêm". Đây là điều làm cuộn cảm khác điện trở.</li>
</ul>
<div class="kv-grid">
  <div class="kv"><span class="k">Độ tự cảm L (inductance)</span><span class="v">Cuộn dây "nặng" cỡ nào. Đơn vị henry (H); hay gặp mH (0,001 H) và µH (0,000001 H).</span></div>
  <div class="kv"><span class="k">v = L × (di/dt)</span><span class="v">Điện áp trên cuộn dây bằng L nhân với dòng đổi nhanh cỡ nào mỗi giây (di/dt, ampe trên giây). Dòng đứng yên thì điện áp này bằng 0.</span></div>
  <div class="kv"><span class="k">E = ½ × L × I²</span><span class="v">Năng lượng chứa trong từ trường (đơn vị jun, J). Tăng dòng gấp đôi thì năng lượng gấp bốn.</span></div>
  <div class="kv"><span class="k">τ = L / R</span><span class="v">Hằng số thời gian của cuộn dây có điện trở R: dòng đạt khoảng 63,2 % giá trị cuối sau 1 τ (giống τ = R × C của tụ ở bài 2.2).</span></div>
</div>
<p>Bảng "đối ngẫu" giúp bạn nhớ, vì bạn vừa học tụ ở bài 2.2: <strong>tụ giữ điện áp, không cho điện áp nhảy; cuộn cảm giữ dòng, không cho dòng nhảy.</strong> Tụ "chặn" dòng một chiều, cuộn cảm "cho qua" dòng một chiều (chỉ còn điện trở của dây) nhưng cản tín hiệu đổi nhanh.</p>
<table>
  <thead><tr><th></th><th>Tụ điện (bài 2.2)</th><th>Cuộn cảm (bài này)</th></tr></thead>
  <tbody>
    <tr><td>Giữ không đổi</td><td>điện áp</td><td>dòng điện</td></tr>
    <tr><td>Công thức</td><td>i = C × (dv/dt)</td><td>v = L × (di/dt)</td></tr>
    <tr><td>Chứa năng lượng ở</td><td>điện trường: ½ C V²</td><td>từ trường: ½ L I²</td></tr>
    <tr><td>Hằng số thời gian</td><td>τ = R × C</td><td>τ = L / R</td></tr>
    <tr><td>Đối với dòng một chiều ổn định</td><td>hở mạch (chặn)</td><td>như một sợi dây (chỉ còn R của dây)</td></tr>
  </tbody>
</table>
<h4>Dòng qua cuộn dây tăng dần: chạy thật</h4>
<p>Lấy một cuộn dây relay làm ví dụ. Các thông số sau là <strong>ví dụ với giả định</strong> (cuộn thật thay đổi theo vị trí lõi sắt, và nhà sản xuất ghi điện trở cuộn dây trong datasheet; độ tự cảm thì bạn đo bằng đồng hồ LCR): nguồn 5 V, điện trở cuộn dây R = 70 Ω, độ tự cảm L = 100 mH. Hai công thức chạy trong mã dưới đây (hàm <code>exp(x)</code> là e mũ x, cần <code>-lm</code> khi biên dịch):</p>
<pre><code class="language-c">// Dòng qua cuộn dây (điện trở R, độ tự cảm L) sau t giây kể từ lúc đóng nguồn v
double i_rise(double v, double r, double l, double t) { return (v / r) * (1.0 - exp(-t * r / l)); }
// Năng lượng nằm trong từ trường: E = 1/2 * L * I^2
double energy_j(double l, double i) { return 0.5 * l * i * i; }</code></pre>
<div class="out">== A. Relay coil (assumed example): V=5.0 V, R=70 ohm, L=100 mH ==
final current I = V/R      = 71.43 mA
time constant tau = L/R    = 1.429 ms
start slope di/dt = V/L    = 50.0 A/s
stored energy 1/2*L*I^2    = 255.1 uJ</div>
<p>Đọc kết quả. Dòng cuối cùng là V / R = 71,43 mA (sau khi dòng ổn định thì cuộn dây chỉ như một điện trở 70 Ω, đúng định luật Ohm bài 1.2). τ = 100 mH / 70 Ω = 1,429 ms. Năng lượng chứa khoảng 255 µJ (micro-jun): rất nhỏ so với một viên pin, nhưng mọi chuyện rắc rối của bài này đều đến từ chỗ năng lượng nhỏ đó bị ép thoát ra trong một khoảng thời gian cực ngắn.</p>
<div class="out">== B. Current after switching on ==
t/tau    t_ms      i_mA       percent_of_final
0.0      0.000     0.00       0.0
0.5      0.714     28.10      39.3
1.0      1.429     45.15      63.2
2.0      2.857     61.76      86.5
3.0      4.286     67.87      95.0
5.0      7.143     70.95      99.3</div>
<p>Bảng này giống hệt đường nạp của tụ: 63,2 % sau 1 τ, 95,0 % sau 3 τ, 99,3 % sau 5 τ. Điểm khác: ở đây đại lượng "từ từ" là <em>dòng</em>, không phải điện áp. Nghĩa là relay cần khoảng vài τ để dòng trong cuộn dây đủ mạnh kéo lõi sắt (trong thực tế còn thêm thời gian cơ học vì lò xo và lõi sắt nặng).</p>
<div class="out">== C. Same coil resistance, different inductance ==
L         tau_ms     time_to_95pct_ms
0.010     0.143      0.43
0.100     1.429      4.28
1.000     14.286     42.80</div>
<p><strong>"Nếu… thì sao?"</strong> Nếu độ tự cảm lớn gấp 10 lần (cùng R) thì τ lớn gấp 10 lần: dòng lên chậm hơn 10 lần, nhưng năng lượng chứa cuối cùng <em>cũng</em> lớn gấp 10 lần (E = ½ L I² với I giữ nguyên), và đó là phần phải xử lý khi ngắt. Cuộn dây to, nhiều vòng, có lõi sắt ⇒ L lớn ⇒ xung ngược "nặng" hơn.</p>
<div class="callout ok"><p><strong>Bên trong chip: cuộn cảm có nằm trong chip không?</strong> Vi điều khiển hầu như không chứa cuộn cảm thật (cuộn dây tốn diện tích silic). Nhưng <em>mọi sợi dây đều có một chút độ tự cảm</em>: chân chip, đường mạch in, dây breadboard. Ở bài 2.2 bạn đã gặp nó dưới tên ESL của tụ. Dây càng dài thì L càng lớn, nên tụ bypass phải đặt sát chân chip. Cuộn cảm thật (cục đen có chữ 100 µH, 4R7…) xuất hiện trong mạch ổn áp buck (bài 1.4) và trong bộ lọc nguồn.</p></div>
<table>
  <thead><tr><th>Thứ bạn gặp</th><th>Bên trong là cuộn dây</th><th>Có cần diode dập xung?</th></tr></thead>
  <tbody>
    <tr><td>Relay</td><td>cuộn điện từ kéo lõi sắt</td><td>Có</td></tr>
    <tr><td>Động cơ DC (motor)</td><td>cuộn rôto và stato</td><td>Có (bài 9.4)</td></tr>
    <tr><td>Van điện từ, solenoid (cuộn điện từ đẩy một thanh)</td><td>cuộn điện từ</td><td>Có</td></tr>
    <tr><td>Còi buzzer loại từ (có lõi và màng)</td><td>cuộn nhỏ</td><td>Thường có, xem datasheet</td></tr>
    <tr><td>LED, điện trở, tụ</td><td>không phải cuộn dây</td><td>Không</td></tr>
  </tbody>
</table>

<h3>2. Xung ngược: khi bạn ngắt dòng qua cuộn dây</h3>
<p>Đây là phần quan trọng nhất của bài. Hãy đi theo từng bước, mạch gồm: nguồn dương, cuộn dây relay, rồi một công tắc (thật ra là transistor) nối xuống mass. Gọi nút giữa cuộn dây và công tắc là nút X.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Công tắc đóng: dòng chạy từ nguồn qua cuộn dây xuống mass</div><div class="lz-nsub">Cuộn dây chứa năng lượng ở dạng từ trường. Nút X gần 0 V.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Công tắc mở: đường dòng bị cắt</div><div class="lz-nsub">Dòng đáng lẽ về 0 ngay. Nhưng v = L × di/dt: dòng đổi cực nhanh thì điện áp cực lớn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cuộn dây đẩy nút X lên cao hơn nguồn</div><div class="lz-nsub">Nó cố giữ dòng chảy theo chiều cũ, nên kéo nút X lên rất cao so với nguồn dương.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Điện áp tăng tới khi tìm được đường cho dòng</div><div class="lz-nsub">Đường đó có thể là: tụ ký sinh nạp đầy, hồ quang giữa tiếp điểm, hoặc transistor bị đánh thủng (hỏng).</div></div></div>
</div>
<p>Tên gọi của hiện tượng: xung ngược (back-EMF, kickback; "ngược" vì chiều điện áp trên cuộn dây đảo so với lúc đang chạy). Hãy tính độ lớn bằng hai mô hình. <strong>Mô hình 1:</strong> công tắc lý tưởng cắt dòng trong dt giây thì <code>v = L × I / dt</code>. <strong>Mô hình 2:</strong> thực tế luôn có điện dung ký sinh C (tụ "vô tình" do dây và chân linh kiện), năng lượng ½ L I² đổ vào nó, và ½ C V² bằng ½ L I² cho <code>V = I × √(L / C)</code>.</p>
<pre><code class="language-c">// Mô hình 1: công tắc lý tưởng ngắt dòng i trong dt giây: v = L * (độ đổi dòng / thời gian)
double v_spike_ideal(double l, double i, double dt) { return l * i / dt; }
// Mô hình 2: năng lượng 1/2*L*I^2 đổ vào tụ ký sinh c: 1/2*c*v^2 =&gt; v = I * sqrt(L/C)
double v_spike_lc(double l, double i, double c) { return i * sqrt(l / c); }
// Tần số dao động của cặp L-C
double f_ring_hz(double l, double c) { return 1.0 / (2.0 * PI * sqrt(l * c)); }</code></pre>
<p>Chạy với cùng cuộn dây ở trên (I = 71,43 mA, L = 100 mH). Ngưỡng 40 V cho transistor là <strong>giả định</strong> (con số thật nằm trong datasheet của transistor bạn dùng, ở mục "điện áp tối đa tuyệt đối"):</p>
<div class="out">== A. Ideal switch opens in dt (model 1) ==  I0=71.43 mA, L=100 mH
dt         spike_V
1 ms       7
100 us     71
10 us      714
1 us       7143</div>
<p>Công tắc ngắt càng nhanh thì xung càng cao: 1 ms cho 7 V (nghe hiền), 1 µs cho hơn 7 000 V. Transistor hay công tắc điện tử ngắt trong cỡ µs hoặc nhanh hơn, nên cuộn dây "muốn" tạo ra hàng nghìn vôn.</p>
<div class="out">== B. Energy goes into stray capacitance C (model 2) ==  limit assumed 40 V
C         spike_V    ring_kHz     vs_limit
1 nF      714        15.9         OVER
100 pF    2259       50.3         OVER
10 pF     7143       159.2        OVER</div>
<p>Mô hình 2 sát thực tế hơn: chỉ cần một tụ ký sinh cỡ 1 nF thì đỉnh đã 714 V, mà bạn không hề lắp tụ nào. Cuộn dây và tụ ký sinh còn dao động qua lại ở khoảng 16 kHz (cột <code>ring_kHz</code>), nên xung ngược không chỉ một nhát mà là cả chuỗi sóng. Cả ba trường hợp đều vượt xa giả định 40 V. Trong thực tế đỉnh bị giới hạn bởi hồ quang hoặc bởi chính linh kiện bị đánh thủng; hai mô hình chỉ cho biết <em>cuộn dây muốn đẩy tới mức nào</em>. Kiểm chứng năng lượng:</p>
<div class="out">== C. Check: energy in = energy out (C = 100 pF) ==
1/2*L*I^2 = 255.1 uJ   1/2*C*V^2 = 255.1 uJ</div>
<p>Hai vế bằng nhau (255,1 µJ): đúng bảo toàn năng lượng, không có gì "sinh ra từ hư không".</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Xung vào chân chip</span><span class="lz-v">Vượt giới hạn điện áp của chân; bên trong các diode bảo vệ tĩnh điện ở chân phải gánh dòng, có thể hỏng hoặc làm chip tự reset.</span></div>
  <div class="lz-layer"><span class="lz-k">Xung lên transistor đẩy</span><span class="lz-v">Vượt điện áp tối đa giữa cực góp và cực phát: transistor bị đánh thủng, thường hỏng vĩnh viễn.</span></div>
  <div class="lz-layer"><span class="lz-k">Xung lan sang dây nguồn và dây tín hiệu</span><span class="lz-v">Nguồn tụt hoặc gợn mạnh: chip tự khởi động lại (brown-out), cảm biến đọc loạn, Serial in ký tự rác.</span></div>
  <div class="lz-layer"><span class="lz-k">Tia lửa ở tiếp điểm</span><span class="lz-v">Công tắc cơ mòn nhanh, và gây nhiễu sóng vô tuyến.</span></div>
</div>
<div class="callout ok"><p><strong>Bên trong chip và chuyện có ích.</strong> Datasheet ATmega328P ghi điện áp tối đa tuyệt đối trên một chân là từ −0,5 V đến VCC + 0,5 V (mục "Absolute Maximum Ratings"): vượt ra ngoài là có thể hỏng. Bên trong chân có các diode bảo vệ hướng về nguồn và về mass chống tĩnh điện; chúng chỉ chịu được dòng rất nhỏ, không dành cho việc hút xung của cuộn dây. Mặt tích cực: <em>bô-bin (cuộn đánh lửa) của ô tô xăng dùng chính hiện tượng này</em>: ngắt nhanh dòng qua một cuộn dây để có điện áp cao tạo tia lửa. Cùng một hiện tượng vật lý; trong mạch điều khiển của bạn nó là kẻ phá hoại, trong bộ đánh lửa nó là công cụ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mạch chạy được một lúc mới hỏng" nên tưởng không sao.</strong> Xung ngược thường không giết transistor ngay lần đầu mà làm nó yếu dần (hoặc làm chip reset thất thường). Mạch "chạy tốt" 10 phút trên bàn rồi chết trong đồ án demo trước hội đồng là kịch bản rất quen. Quy tắc: <strong>cuộn dây nào cũng phải có đường dập xung từ lần lắp đầu tiên</strong>, không đợi thấy hỏng mới thêm.</p></div>

<h3>3. Diode dập xung: cho dòng một đường chạy vòng</h3>
<p>Diode (chi tiết ở bài 2.4, bài 3.2) là <strong>van một chiều</strong>: dòng chỉ chạy theo chiều mũi tên trong ký hiệu, từ chân anode (A) sang chân cathode (K, thường có một vạch trên thân). Khi dẫn, diode silic sụt khoảng 0,7 V (ví dụ giả định dùng trong bài); chiều ngược lại nó chặn, như công tắc hở.</p>
<p>Cách mắc: <strong>song song với cuộn dây, ngược chiều nguồn</strong>, tức là vạch cathode hướng về phía dương nguồn, anode về phía công tắc (nút X). Khi công tắc đóng, nút X gần 0 V còn cathode ở +5 V, nên diode bị phân cực ngược và <em>không làm gì cả</em>, mạch chạy như chưa có nó. Khi công tắc mở, nút X bị kéo lên cao hơn nguồn: ngay khi vượt nguồn khoảng 0,7 V, diode dẫn và cho dòng chạy vòng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đang bật</span><span class="lz-t">Diode nằm im</span><span class="lz-d">Cathode ở +5 V, anode gần 0 V: phân cực ngược, không dẫn.</span></div>
  <div class="lz-step"><span class="lz-k">Vừa ngắt</span><span class="lz-t">Nút X vọt lên</span><span class="lz-d">Cuộn dây cố giữ dòng nên đẩy X lên cao hơn +5 V.</span></div>
  <div class="lz-step"><span class="lz-k">Diode dẫn</span><span class="lz-t">Điện áp bị kẹp</span><span class="lz-d">X chỉ lên tới khoảng +5 V + 0,7 V = 5,7 V; dòng chạy vòng: cuộn dây ⇒ nút X ⇒ diode ⇒ +5 V ⇒ cuộn dây.</span></div>
  <div class="lz-step"><span class="lz-k">Xả dần</span><span class="lz-t">Dòng về 0 từ từ</span><span class="lz-d">Năng lượng từ trường biến thành nhiệt ở điện trở cuộn dây và ở diode.</span></div>
</div>
<p>Tên gọi khác của nó: flyback diode (diode dập xung/hồi tiếp), freewheel diode (diode "bánh đà", vì dòng quay vòng như bánh đà), clamp diode (diode kẹp áp). Ba tên, một linh kiện. Đây là phép tính cho từng kiểu kẹp (<code>vc</code> là sụt áp của mạch kẹp, <code>rs</code> là điện trở nối tiếp thêm):</p>
<pre><code class="language-c">// Sau khi ngắt, dòng chạy vòng qua "mạch kẹp" có sụt áp cố định vc và điện trở nối tiếp rs.
// L * di/dt = -(vc + (r + rs) * i)  =&gt;  nghiệm đóng
double t_to_current(double l, double r, double rs, double vc, double i0, double ith) {
  double rt = r + rs, k = vc / rt;
  return (l / rt) * log((i0 + k) / (ith + k));
}
// Điện áp lớn nhất tại nút công tắc = nguồn + sụt áp kẹp + dòng * rs
double v_node_peak(double vcc, double rs, double vc, double i0) { return vcc + vc + rs * i0; }</code></pre>
<div class="out">== A. Clamp options: coil I0=71.43 mA, release threshold 17.86 mA ==
clamp                  node_peak_V    time_to_release_ms
diode only             5.70           1.532
diode + 100 ohm        12.84          0.726
diode + zener 5.1 V    10.80          0.609
plain wire (ideal)     5.00           1.980</div>
<p>Đọc hàng "diode only": điện áp tại nút công tắc chỉ lên <strong>5,70 V</strong> thay vì hàng trăm đến hàng nghìn vôn ở mục 2. Một transistor thường dùng chịu được thoải mái. Bạn trả giá bằng thời gian: dòng cần <strong>1,532 ms</strong> để rơi xuống 25 % (giả định ngưỡng nhả của relay). Không có diode thì dòng bị cắt trong tích tắc, nhưng bằng xung phá hoại. Có diode thì cuộn dây nhả chậm hơn một chút: <em>diode đổi tốc độ lấy an toàn</em>.</p>
<p>Ba hàng dưới cho ba cách chỉnh. Thêm điện trở 100 Ω nối tiếp diode: nhả nhanh hơn (0,726 ms) nhưng điện áp đỉnh tăng lên 12,84 V. Thêm một diode zener (loại diode chuyên giữ một mức điện áp khi bị phân cực ngược, ở đây 5,1 V) nối tiếp: nhả nhanh nhất trong ba (0,609 ms), đỉnh 10,80 V. Hàng "plain wire (ideal)" chỉ để so sánh: một sợi dây không sụt áp sẽ nhả <em>chậm hơn</em> cả diode (1,980 ms), vì diode có sụt 0,7 V "kéo" dòng xuống nhanh hơn. Điều chỉnh này dùng khi relay thả chậm gây hại, ví dụ tải cơ khí cần dừng nhanh. Nó chỉ nên làm khi bạn tính được điện áp đỉnh còn nằm trong giới hạn của transistor.</p>
<div class="out">== B. Cross-check by stepping (diode only) ==
stepped: 1.532 ms   formula: 1.532 ms</div>
<p>Công thức đóng và chạy từng bước 1 µs cho cùng đáp số (1,532 ms): ta có hai cách tính độc lập mà giống nhau, nên yên tâm công thức đúng. Dòng thực tế giảm theo đường mũ:</p>
<div class="out">== C. Current while it dies away (diode only) ==
t_ms     i_mA
0.0      71.43
0.5      47.38
1.0      30.44
1.5      18.49
2.0      10.08
2.5      4.15
3.0      0.00</div>
<p>Dòng không về 0 vô tận mà chạm 0 lúc khoảng 3 ms (vì mô hình có sụt cố định 0,7 V: khi dòng nhỏ, nó "ăn" hết điện áp còn lại và dòng dừng hẳn, không còn nhỏ giọt mãi). Với relay, dòng hạ xuống dưới ngưỡng nhả sau ~1,5 ms; chưa kể thời gian cơ học.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lắp diode ngược chiều.</strong> Nếu vạch cathode quay về phía công tắc thay vì về phía +5 V, diode sẽ dẫn ngay khi công tắc đóng và nối <em>thẳng nguồn xuống mass qua diode</em> (chập nguồn): diode nóng, nguồn sụt, hoặc cháy diode và transistor. Lỗi này rất hay gặp khi lắp trên breadboard. Cách tránh: nhìn vạch trên thân, nhớ "vạch hướng về dương nguồn"; trên mô phỏng kiểm bằng cách bật công tắc và xem dòng qua diode phải bằng 0.</p></div>
<div class="callout warn"><p><strong>Chọn diode nào?</strong> Cần hai điều: chịu được dòng cuộn dây (ở đây 71 mA nên một diode tín hiệu nhỏ hoặc diode chỉnh lưu thông dụng đều đủ) và chịu điện áp ngược lớn hơn điện áp nguồn. Các loại rất hay dùng cho relay 5–12 V là diode tín hiệu 1N4148 và diode chỉnh lưu 1N4007; luôn kiểm bảng thông số trong datasheet thay vì tin con số nhớ từ trí nhớ. Module relay và IC đẩy tải (như ULN2003) thường đã có sẵn diode bên trong: đọc datasheet xem có cần nối chân "COM" của IC vào nguồn hay không. Chi tiết diode và LED: bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>.</p></div>
<div class="callout danger"><p><strong>Điện lưới 220 V.</strong> Cuộn dây của relay "xoay chiều" hay của contactor (công tắc từ cỡ lớn trong tủ điện) chạy ở điện áp lưới, và diode đơn giản này <strong>không dùng được</strong> cho xoay chiều. Trong khoá này ta không làm việc với cuộn dây điện lưới. Chỉ dùng cuộn dây điện áp thấp (5 V, 12 V) hoặc mô phỏng.</p></div>

<h3>4. Relay: công tắc cơ khí điều khiển bằng điện</h3>
<p>Relay (rơ-le) gồm hai nửa tách biệt về điện: <strong>cuộn dây</strong> (coil, "mạch điều khiển") và <strong>tiếp điểm</strong> (contacts, "mạch tải", nơi dòng lớn đi qua). Cấp điện cho cuộn dây, từ trường kéo một tấm sắt (phần ứng, armature), tấm sắt đẩy tiếp điểm đóng hoặc mở. Ngắt điện cuộn dây, lò xo kéo tấm sắt về chỗ cũ.</p>
<p>Hình trên (nếu có) là mặt cắt một relay điện từ nhỏ: cuộn dây quấn quanh lõi sắt, tấm sắt có lò xo kéo về, và hai tiếp điểm kim loại đóng mở theo tấm sắt. Nếu ảnh chưa hiện, hãy dùng sơ đồ tầng dưới đây, nó đủ nghĩa.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mạch điều khiển (phía bạn)</span><span class="lz-v">Cuộn dây, ví dụ 5 V, vài chục mA. Bạn cấp điện bằng một transistor, không phải bằng chân vi điều khiển.</span></div>
  <div class="lz-layer"><span class="lz-k">Cơ khí</span><span class="lz-v">Từ trường kéo tấm sắt; lò xo trả về khi ngắt. Có thời gian trễ cỡ mili giây hoặc hơn (xem datasheet).</span></div>
  <div class="lz-layer"><span class="lz-k">Cách điện</span><span class="lz-v">Cuộn dây và tiếp điểm cách ly về điện: phía tải có thể khác điện áp hoàn toàn với phía điều khiển.</span></div>
  <div class="lz-layer"><span class="lz-k">Tiếp điểm (phía tải)</span><span class="lz-v">Ba chân với relay đổi chiều (SPDT): COM (chân chung), NO (normally open, thường hở: hở khi relay nghỉ, đóng khi relay chạy) và NC (normally closed, thường đóng: ngược lại).</span></div>
</div>
<div class="kv-grid">
  <div class="kv"><span class="k">COM / NO / NC</span><span class="v">COM nối tải. Nối tải giữa COM và NO thì tải chạy khi cấp điện cuộn dây. Nối giữa COM và NC thì tải chạy khi KHÔNG cấp điện.</span></div>
  <div class="kv"><span class="k">Điện áp cuộn dây (coil voltage)</span><span class="v">Điện áp cần cấp cho cuộn dây, ví dụ 5 V DC. Dòng cuộn dây = điện áp / điện trở cuộn dây.</span></div>
  <div class="kv"><span class="k">Định mức tiếp điểm (contact rating)</span><span class="v">Dòng và điện áp tối đa tiếp điểm đóng được, in trên thân relay. Xoay chiều và một chiều có định mức <em>khác nhau</em>: tải một chiều khó cắt hơn (hồ quang không tự tắt), nên định mức một chiều thường thấp hơn. Luôn đọc đúng dòng. <em>Tải cảm</em> (motor, van, contactor) còn khắc nghiệt hơn: xem đoạn ngay dưới.</span></div>
  <div class="kv"><span class="k">Cách ly (isolation)</span><span class="v">Phía điều khiển điện áp thấp và phía tải không dính nhau về điện.</span></div>
</div>
<p><strong>Vì sao dùng relay?</strong> Chân vi điều khiển chỉ vài chục mA và 3,3 V hay 5 V, không đóng được máy bơm, đèn hay quạt. Relay cho phép dòng nhỏ điều khiển dòng lớn, và tải có thể dùng nguồn khác hẳn (12 V, 24 V). <strong>Nhược điểm:</strong> ồn (tiếng "tách"), chậm so với transistor, mòn cơ khí (mỗi lần đóng cắt là một lần mòn), tiếp điểm cũng nảy như nút bấm ở bài IOT102 4.4. Vì vậy <em>không dùng relay để băm xung (PWM)</em>: muốn điều tốc motor hay độ sáng dải LED thì dùng MOSFET (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>); muốn đóng cắt tải lưới nhanh và êm thì có SSR (rơ-le bán dẫn, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">9.6</a>).</p>
<p><strong>Phía tiếp điểm, tải cảm.</strong> Diode ở cuộn dây chỉ bảo vệ <em>phía cuộn dây</em>. Khi tiếp điểm ngắt một tải cảm (motor, van điện từ, contactor), cũng là v = L × di/dt: tải sinh xung và hồ quang ngay ở tiếp điểm đang mở, làm cháy tiếp điểm và phát nhiễu. Vì vậy tải cần bảo vệ riêng: với DC thì một diode song song tải (cathode về phía dương, cùng quy tắc chiều như ở cuộn dây); với AC thì mạch snubber RC (điện trở nối tiếp tụ) hoặc varistor song song tải hay tiếp điểm. Nên chọn định mức tiếp điểm có dư so với dòng tải: tải cảm, nhất là dòng khởi động, nặng hơn nhiều so với cùng dòng đó qua điện trở.</p>
<div class="callout danger"><p><strong>An toàn: điện lưới 220 V.</strong> Điện lưới có thể gây điện giật nguy hiểm đến tính mạng và cháy nổ. <strong>Khi chưa có người có chuyên môn hướng dẫn trực tiếp, bạn không tự đụng điện lưới.</strong> Relay module (bảng mạch relay làm sẵn có transistor, diode, đèn báo) chỉ giúp cách ly phía điều khiển khỏi phía tải; nó không làm việc đấu điện lưới trở nên an toàn với người chưa học. Trong khoá này: tải của bạn là LED, motor nhỏ 5 V, hoặc mô phỏng. Khi cần điều khiển thiết bị cắm điện lưới trong nhà, hãy dùng ổ cắm thông minh có chứng nhận an toàn của hãng.</p></div>
<h4>Không nối relay thẳng vào chân vi điều khiển</h4>
<p>Với ví dụ cuộn dây 5 V / 70 Ω, dòng là 71,4 mA. Chân của ATmega328P (Arduino UNO R3) được khuyến nghị cấp tối đa 20 mA và có giới hạn tuyệt đối 40 mA (theo trang Arduino UNO R3 và datasheet; đọc ở các thẻ cuối bài). Chương trình sau đặt câu hỏi và tính điện trở nền (<code>Rb</code>) cho một transistor NPN đóng vai <em>vòi nước nhỏ điều khiển vòi lớn</em>: chân vi điều khiển chỉ cấp dòng nhỏ vào cực nền, còn dòng lớn của cuộn dây chạy qua transistor xuống mass. Cách chọn Rb kỹ hơn ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3</a>; ở đây ta dùng quy tắc ngón tay cái "dòng nền bằng một phần mười dòng cuộn dây" (giả định, đủ để transistor bão hoà, tức mở hết cỡ).</p>
<pre><code class="language-c">// Dãy E12 (bài 2.1): lấy giá trị E12 lớn nhất mà KHÔNG vượt r
double e12_floor(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double dec = pow(10.0, floor(log10(r)));
  double best = e12[0] * dec;
  for (int n = 0; n &lt; 12; n++)
    if (e12[n] * dec &lt;= r * 1.0000001) best = e12[n] * dec;
  return best;
}</code></pre>
<div class="out">== A. Hang the coil straight on a GPIO pin? ==
coil current          = 71.4 mA
pin recommended       = 20 mA  -&gt; coil needs 3.6x
pin absolute maximum  = 40 mA  -&gt; coil needs 1.8x</div>
<p>Cuộn dây cần gấp 3,6 lần mức khuyến nghị và gần gấp đôi giới hạn tuyệt đối của chân: nối thẳng là vượt cả hai. Tính điện trở nền:</p>
<div class="out">== B. NPN transistor between pin and coil: base resistor ==
pin_V    Ib_mA      Rb_calc    Rb_E12     Ib_real_mA Ic_possible_mA
5.0      7.14       602        560        7.68       768
3.3      7.14       364        330        7.88       788</div>
<p>Với chân 5 V chọn <strong>560 Ω</strong>; với chân 3,3 V (ESP32 chẳng hạn) chọn <strong>330 Ω</strong>. Cả hai đều lấy giá trị E12 (bài 2.1) <em>nhỏ hơn hoặc bằng</em> số tính được, để dòng nền không thiếu. Dòng nền thực chỉ khoảng 7–8 mA, vừa trong giới hạn chân. Cột cuối cho thấy transistor (với hệ số khuếch đại tối thiểu giả định 100) đủ sức mang hàng trăm mA, dư cho 71 mA.</p>
<div class="out">== C. Power burned in the base resistor (3.3 V case) ==
Rb=330 ohm, I=7.88 mA, P=20.48 mW</div>
<p>Điện trở nền chỉ nóng khoảng 20 mW: không cần lo công suất (bài 1.2).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chân vi điều khiển</span><span class="lz-d">Mức HIGH hay LOW, dòng chỉ vài mA.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Điện trở nền (560 Ω / 330 Ω)</span><span class="lz-d">Giới hạn dòng vào transistor.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Transistor NPN</span><span class="lz-d">Công tắc phía mass (low-side switch): chân phát xuống mass, chân góp nối cuộn dây.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Cuộn dây relay + diode dập xung</span><span class="lz-d">Cuộn dây từ +5 V xuống transistor; diode song song cuộn dây, vạch về +5 V.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Mass chung</span><span class="lz-d">Mass của vi điều khiển và nguồn cuộn dây phải nối với nhau (bài 1.4).</span></div>
</div>
<p>Module relay bán sẵn (loại 1 relay có chân VCC, GND, IN) đã gói đủ năm khối ở trên, thường kèm đèn LED báo. Nhiều module <em>kích mức thấp</em> (đưa chân IN xuống LOW thì relay chạy) và có thể có jumper tách nguồn cuộn dây khỏi nguồn mạch điều khiển; hãy đọc hướng dẫn module. Nếu relay chạy ngược với ý bạn, thường là do mức kích.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối relay vào chân vi điều khiển, và quên mass chung.</strong> Hai lỗi kinh điển: (1) nối cuộn dây trực tiếp vào chân số: chân quá tải và nóng, chip có thể hỏng hoặc reset; (2) cấp relay bằng nguồn riêng nhưng không nối mass của hai nguồn: transistor không có đường dòng về, relay không chạy, hoặc chạy chập chờn. Quy tắc: <strong>transistor đẩy + diode + mass chung</strong> cho mọi cuộn dây.</p></div>

<h3>5. Bên trong chip: một chân điều khiển relay thật ra là hai thanh ghi</h3>
<p>Trên Arduino UNO, chân số 7 là bit 7 của cổng D trong ATmega328P. Hai "thanh ghi" (ô nhớ đặc biệt điều khiển phần cứng, bài 5.2 sẽ học kỹ) quyết định chân đó: <code>DDRD</code> (bit = 1 thì chân là ngõ ra, bit = 0 thì ngõ vào) và <code>PORTD</code> (với ngõ ra: bit đó là mức HIGH/LOW; với ngõ vào: bit = 1 bật điện trở kéo lên nội). Cú pháp C bạn cần: <code>1u &lt;&lt; 7</code> tạo số có đúng bit 7 bằng 1 (ra 0x80); <code>X |= (1u &lt;&lt; 7)</code> bật bit 7 của X mà không đổi các bit khác. Mô hình dưới đây dùng hai biến <code>uint8_t</code> thay cho thanh ghi thật, giống hệt mã AVR thật:</p>
<pre><code class="language-c">// DDRD bit = 1: chân là NGÕ RA, PORTD bit quyết định mức.
// DDRD bit = 0: chân là NGÕ VÀO; PORTD bit = 1 bật điện trở kéo lên (pull-up) nội.
const char *pin_state(const Regs *r, int bit) {
  int ddr = (r-&gt;DDRD &gt;&gt; bit) &amp; 1, port = (r-&gt;PORTD &gt;&gt; bit) &amp; 1;
  if (ddr) return port ? "OUTPUT, driven HIGH" : "OUTPUT, driven LOW";
  return port ? "INPUT, pulled up (weak HIGH)" : "INPUT, floating (undefined)";
}</code></pre>
<div class="out">== A. Order 1: pinMode(OUTPUT) first, then digitalWrite(HIGH) ==
after reset       DDRD=0x00 PORTD=0x00  INPUT, floating (undefined)
DDRD |= 1&lt;&lt;7      DDRD=0x80 PORTD=0x00  OUTPUT, driven LOW
PORTD |= 1&lt;&lt;7     DDRD=0x80 PORTD=0x80  OUTPUT, driven HIGH</div>
<p>Sau khi cấp điện (reset), mọi thanh ghi bằng 0: chân là ngõ vào <em>thả nổi</em> (không nối đâu, mức không xác định). Thứ tự 1, <code>pinMode</code> rồi mới <code>digitalWrite(HIGH)</code>: giữa hai bước chân bị lái xuống LOW một thoáng. Với module kích mức thấp, LOW nghĩa là "bật relay": relay giật một cái lúc khởi động, dù chương trình muốn nó tắt.</p>
<div class="out">== B. Order 2: digitalWrite(HIGH) first, then pinMode(OUTPUT) ==
after reset       DDRD=0x00 PORTD=0x00  INPUT, floating (undefined)
PORTD |= 1&lt;&lt;7     DDRD=0x00 PORTD=0x80  INPUT, pulled up (weak HIGH)
DDRD |= 1&lt;&lt;7      DDRD=0x80 PORTD=0x80  OUTPUT, driven HIGH</div>
<p>Thứ tự 2: <code>digitalWrite(HIGH)</code> trước. Khi chân còn là ngõ vào, ghi HIGH chỉ bật điện trở kéo lên (mức HIGH yếu); rồi <code>pinMode(OUTPUT)</code> biến nó thành ngõ ra HIGH <em>không qua LOW</em>. Đây là mẹo nhỏ nhưng quan trọng khi relay điều khiển thứ có hại (bơm, khoá, lò). Sketch Wokwi ở mục 🔌 ghi mức <em>tắt</em> trước khi đặt chân thành ngõ ra. Với hằng số mặc định (ON = HIGH, OFF = LOW) thì nó ghi LOW trước, việc này không bật điện trở kéo lên và không khác gì thứ tự 1. Mẹo chỉ có tác dụng với module kích mức thấp (mức tắt = HIGH): lúc đó sketch chính là thứ tự 2. Đổi hai hằng số cho nhau để thấy khác biệt.</p>
<div class="callout ok"><p><strong>Trạng thái an toàn khi reset.</strong> Nguyên tắc thiết kế: khi chip khởi động lại (mất điện, watchdog, brown-out), relay phải rơi vào trạng thái an toàn của hệ thống (thường là tắt). Hệ thống nên được thiết kế sao cho nếu chip chết hẳn thì tải cũng dừng, không kẹt ở trạng thái bật. Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">7.4</a> về watchdog nối thẳng vào đây.</p></div>

<h3>6. Logic điều khiển relay: độ trễ và thời gian tối thiểu</h3>
<p>Tình huống: quạt làm mát tủ thiết bị, bật khi nóng. Nếu viết ngây thơ <code>if (nhiet &gt;= 29.0) bat(); else tat();</code>, nhiệt độ dao động quanh 29 °C (do nhiễu cảm biến) làm relay đóng cắt liên tục: tiếng tách tách, tiếp điểm mòn nhanh, mỗi lần cắt lại sinh xung ngược. Hai kỹ thuật chuẩn: <strong>độ trễ (hysteresis)</strong> là bật ở 30,0 và chỉ tắt ở 28,0, vùng giữa giữ nguyên trạng thái; và <strong>thời gian giữ tối thiểu (dwell)</strong> là hai lần đổi trạng thái phải cách nhau ít nhất 3 giây.</p>
<p>Cú pháp C trong hàm: <code>RelayCtl</code> là một <code>struct</code> (nhóm các biến thành một khối, ví dụ <code>{bool on; …}</code>). Hàm nhận <em>con trỏ</em> <code>RelayCtl *r</code> (địa chỉ của khối đó) để sửa trực tiếp khối của người gọi; <code>r-&gt;on</code> nghĩa là "trường <code>on</code> của khối mà r trỏ tới". Kiểu <code>uint32_t</code> là số nguyên không dấu 32 bit.</p>
<pre><code class="language-c">#define ON_T_X10 300        // bật khi &gt;= 30,0 độ (nhân 10 để dùng số nguyên)
#define OFF_T_X10 280       // tắt khi &lt;= 28,0 độ
#define MIN_DWELL_MS 3000UL // giữa hai lần đổi phải cách ít nhất 3 giây

typedef struct {
  bool on;
  uint32_t last_change_ms;
  uint32_t changes;
} RelayCtl;

// r-&gt;on nghĩa là "đọc trường on của cấu trúc mà con trỏ r trỏ tới"
bool relay_step(RelayCtl *r, int t_x10, uint32_t now_ms) {
  bool want = r-&gt;on;
  if (!r-&gt;on &amp;&amp; t_x10 &gt;= ON_T_X10) want = true;
  if (r-&gt;on &amp;&amp; t_x10 &lt;= OFF_T_X10) want = false;
  if (want != r-&gt;on &amp;&amp; (uint32_t)(now_ms - r-&gt;last_change_ms) &gt;= MIN_DWELL_MS) {
    r-&gt;on = want;
    r-&gt;last_change_ms = now_ms;
    r-&gt;changes++;
  }
  return r-&gt;on;
}</code></pre>
<p>Hàm này là C thuần, không gọi gì của Arduino, nên chạy thật được trên máy tính (cùng mã, khác chỗ chạy). Chương trình thử đưa vào nhiệt độ giả tăng từ 26 lên 32 °C rồi giảm về 26, có nhiễu ±0,5 °C, so sánh hai bộ điều khiển:</p>
<div class="out">== A. Same noisy temperature, two controllers (one sample per 500 ms, 240 s) ==
t_s      temp_C   relay(hysteresis+dwell)
71.0     30.0     ON
193.0    28.0     OFF</div>
<div class="out">naive (one threshold 29.0, no dwell): 34 changes
hysteresis + 3 s dwell:               2 changes</div>
<p>Bộ điều khiển có độ trễ chỉ đổi <strong>2 lần</strong> (bật lúc 71,0 s khi chạm 30,0 °C, tắt lúc 193,0 s khi xuống 28,0 °C). Bộ ngây thơ đổi <strong>34 lần</strong> trong cùng đoạn nhiệt độ. Mỗi lần đổi là một lần mòn tiếp điểm. Phần cuối của chương trình kiểm tra một chi tiết hay bị sót:</p>
<div class="out">== B. Timer wrap-around: unsigned subtraction still works ==
last=4294967000 now=1000 now-last=1296 ms</div>
<p><code>millis()</code> trên Arduino là số 32 bit không dấu và tràn về 0 sau khoảng 49,7 ngày. Phép trừ <code>now - last</code> kiểu không dấu vẫn ra đúng khoảng cách (ở đây 1 296 ms) kể cả khi bộ đếm đã tràn, nên luôn viết "hiệu của hai thời điểm", đừng viết <code>now &gt;= last + 3000</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật/tắt relay theo một ngưỡng duy nhất.</strong> Một ngưỡng + nhiễu = đóng cắt dồn dập. Hệ quả ở đời thật: relay mòn, tải (như máy nén, bơm) bị bật tắt liên tục có hại, và mỗi lần ngắt lại sinh xung ngược. Quy tắc: điều khiển bật/tắt luôn có độ trễ, và thêm thời gian giữ tối thiểu.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Hai bài thử. <em>Wokwi chạy dự án mới không cần đăng nhập.</em> Falstad không cần tài khoản. Tinkercad cần tài khoản miễn phí (không hướng dẫn tạo tài khoản ở đây).</p>
<h4>A. Falstad: xem tận mắt dòng cuộn dây và xung ngược</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Chuột phải vào vùng trống để thêm linh kiện (tên menu có thể khác chút giữa các phiên bản), kéo giữa hai chấm để nối dây, chuột phải một linh kiện để sửa giá trị.</p>
<table>
  <thead><tr><th>Linh kiện</th><th>Giá trị</th><th>Nối</th></tr></thead>
  <tbody>
    <tr><td>Nguồn một chiều (DC voltage source)</td><td>5 V</td><td>cực + ⇒ đầu trên cuộn cảm; cực − ⇒ đất</td></tr>
    <tr><td>Cuộn cảm (inductor)</td><td>100 mH</td><td>đầu trên ⇒ nguồn +; đầu dưới ⇒ điện trở 70 Ω</td></tr>
    <tr><td>Điện trở (cuộn dây relay)</td><td>70 Ω</td><td>đầu trên ⇒ cuộn cảm; đầu dưới ⇒ nút X</td></tr>
    <tr><td>Công tắc (SPST switch)</td><td>bấm chuột để đóng/mở</td><td>một đầu ⇒ nút X; đầu kia ⇒ đất</td></tr>
    <tr><td>Diode</td><td>mặc định</td><td>anode (đầu mũi tên đi ra) ⇒ nút X; cathode (đầu có vạch) ⇒ nguồn +</td></tr>
  </tbody>
</table>
<p><strong>Bạn sẽ thấy:</strong> đóng công tắc, dòng qua cuộn dây tăng dần trong vài mili giây rồi ổn định (các chấm chuyển động chứng tỏ dòng; màu thể hiện điện áp). Mở công tắc: dòng <em>không dừng ngay</em>, nó chạy vòng qua diode rồi giảm dần, khớp đường cong ở chương trình 03 (khoảng vài mili giây). Điện áp nút X chỉ lên tới khoảng 5,7 V. Xoá diode rồi mở công tắc: nút X vọt lên rất cao, vượt xa thang hiển thị. Để thấy ra một nhịp dao động thay vì một vạch thẳng, xoá diode trước, rồi thêm một tụ 1 nF song song với công tắc (đóng vai tụ ký sinh): đỉnh sẽ lên cỡ vài trăm vôn (chương trình 02 tính ra 714 V cho 1 nF) và dao động quanh 16 kHz; chỉnh thanh Simulation Speed nếu thấy chạy quá nhanh. Trình mô phỏng dùng linh kiện lý tưởng, nên con số cụ thể có thể lệch (đỉnh nhìn thấy phụ thuộc cách trình mô phỏng xử lý công tắc lý tưởng, nên có thể không đúng 714 V), nhưng chiều và độ lớn bất thường thì giống. Nếu để nguyên diode, đỉnh vẫn chỉ khoảng 5,7 V và bạn sẽ không thấy 714 V hay dao động 16 kHz: đó là đúng, không phải mô phỏng sai.</p>
<h4>B. Wokwi: relay module + núm vặn "nhiệt độ" trên Arduino UNO</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — dự án Arduino UNO mới</a>. Thêm vào sơ đồ: một relay module, một biến trở (potentiometer), một LED và một điện trở 220 Ω (bấm nút dấu + để thêm linh kiện). Nối dây theo bảng:</p>
<table>
  <thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân</th></tr></thead>
  <tbody>
    <tr><td>Biến trở · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>Biến trở · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
    <tr><td>Biến trở · SIG</td><td>⇒</td><td>Arduino UNO · A0</td></tr>
    <tr><td>Relay module · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>Relay module · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
    <tr><td>Relay module · IN</td><td>⇒</td><td>Arduino UNO · chân 7</td></tr>
    <tr><td>Relay module · COM</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>Relay module · NO</td><td>⇒</td><td>Điện trở 220 Ω · một đầu</td></tr>
    <tr><td>Điện trở 220 Ω · đầu kia</td><td>⇒</td><td>LED · anode (A)</td></tr>
    <tr><td>LED · cathode (C)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
  </tbody>
</table>
<p>Dán mã vào <code>sketch.ino</code> rồi bấm chạy. Hàm <code>relay_step</code> giống hệt chương trình 05 (đã chạy thật trên máy tính ở mục 6):</p>
<pre><code class="language-cpp">// Núm vặn (A0) đóng vai nhiệt độ 0..50,0 độ; relay module (chân 7) bật LED khi &gt;= 30,0
const uint8_t PIN_RELAY = 7;
const uint8_t PIN_POT   = A0;
const uint8_t RELAY_ON_LEVEL  = HIGH;  // module kích mức thấp thì đổi thành LOW
const uint8_t RELAY_OFF_LEVEL = LOW;   // và đổi dòng này thành HIGH

#define ON_T_X10 300
#define OFF_T_X10 280
#define MIN_DWELL_MS 3000UL

struct RelayCtl { bool on; uint32_t last_change_ms; uint32_t changes; };

// giống hệt 05-relay-nhiet-do.c
bool relay_step(RelayCtl *r, int t_x10, uint32_t now_ms) {
  bool want = r-&gt;on;
  if (!r-&gt;on &amp;&amp; t_x10 &gt;= ON_T_X10) want = true;
  if (r-&gt;on &amp;&amp; t_x10 &lt;= OFF_T_X10) want = false;
  if (want != r-&gt;on &amp;&amp; (uint32_t)(now_ms - r-&gt;last_change_ms) &gt;= MIN_DWELL_MS) {
    r-&gt;on = want;
    r-&gt;last_change_ms = now_ms;
    r-&gt;changes++;
  }
  return r-&gt;on;
}

RelayCtl ctl = {false, 0, 0};

void setup() {
  digitalWrite(PIN_RELAY, RELAY_OFF_LEVEL);  // ghi mức "tắt" TRƯỚC khi đặt ngõ ra (lợi ích chỉ có khi đổi hai hằng sang kiểu kích mức thấp: tắt = HIGH, điện trở kéo lên giữ relay tắt)
  pinMode(PIN_RELAY, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int t_x10 = (int)(analogRead(PIN_POT) * 500L / 1023);  // 0..500 tương ứng 0..50,0 độ
  bool before = ctl.on;
  relay_step(&amp;ctl, t_x10, millis());
  if (ctl.on != before) {
    digitalWrite(PIN_RELAY, ctl.on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
    Serial.print("temp=");
    Serial.print(t_x10 / 10.0);
    Serial.print("  relay=");
    Serial.println(ctl.on ? "ON" : "OFF");
  }
  delay(100);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 05 ở trên.)</p>
<p><strong>Bạn sẽ thấy:</strong> sau khi bấm chạy, trong 3 giây đầu relay chưa đổi trạng thái (thời gian giữ tối thiểu, tính từ lúc khởi động). Vặn núm tới khoảng 60 % hành trình (30/50) trở lên, relay đóng, LED sáng, Serial Monitor in một dòng dạng <code>temp=… relay=ON</code>. Vặn lùi: relay chỉ nhả khi núm xuống khoảng 56 % (28/50) trở xuống, không nhả ngay khi qua 60 %. Nếu LED và relay chạy ngược ý bạn, đổi hai hằng <code>RELAY_ON_LEVEL</code>/<code>RELAY_OFF_LEVEL</code> cho nhau (mô-đun trong Wokwi có thể kích khác module bạn mua). Wokwi mô phỏng relay như một công tắc lý tưởng; xung ngược không xảy ra ở đó, nên <em>mô phỏng không thay được việc lắp diode</em> trên mạch thật.</p>
<p>Nếu bám lab trường, <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> có các linh kiện cơ bản (diode, cuộn dây/relay tuỳ danh mục): bạn dựng mạch ở phần A bằng linh kiện tương ứng, lưu ý đúng chiều diode.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Trên máy Mac/Windows có Node 22 trở lên (hoặc trình biên dịch C), bạn chạy được toàn bộ phép tính của bài.</p>
<ol>
<li>Tạo tệp <code>07-cuon-day-mini.mjs</code> với nội dung dưới đây.</li>
<li>Chạy <code>node 07-cuon-day-mini.mjs</code>.</li>
<li>Đổi <code>VD</code> từ <code>0.7</code> thành <code>0</code> (diode lý tưởng không sụt áp) và chạy lại: dòng nhả chậm hơn.</li>
</ol>
<pre><code class="language-javascript">const V = 5, R = 70, L = 0.1, VD = 0.7;
const dt = 1e-6; // bước mô phỏng 1 micro giây
let i = 0, t = 0;
console.log('t_ms  switch  i_mA');
for (let step = 0; step &lt;= 12000; step++) {
  const on = t &lt; 0.006; // công tắc đóng trong 6 ms đầu
  if (step % 1000 === 0) console.log(&#96;&#36;{(t * 1e3).toFixed(0).padStart(4)}  &#36;{(on ? 'ON ' : 'OFF').padEnd(6)}  &#36;{(i * 1e3).toFixed(2)}&#96;);
  const di = on ? (V - R * i) / L : -(VD + R * i) / L; // L di/dt = điện áp đặt lên cuộn dây
  i = Math.max(0, i + di * dt);
  t += dt;
}</code></pre>
<p>Kết quả đã chạy thật, ở mỗi mili giây. Dòng "OFF" đầu tiên là thời điểm ngay lúc ngắt (công tắc mở sau 6 ms):</p>
<div class="out">t_ms  switch  i_mA
   0  ON      0.00
   1  ON      35.97
   2  ON      53.82
   3  ON      62.69
   4  ON      67.09
   5  ON      69.27
   6  OFF     70.36
   7  OFF     29.90
   8  OFF     9.81
   9  OFF     0.00
  10  OFF     0.00
  11  OFF     0.00
  12  OFF     0.00</div>
<p>Bốn mili giây đầu dòng lên theo đường 01; từ lúc ngắt, dòng không nhảy về 0 mà giảm dần qua diode, về 0 sau khoảng 3 ms. Muốn bản C của cùng ý tưởng, biên dịch chương trình 03:</p>
<pre><code class="language-bash"># Node 22+: chạy mô phỏng nhỏ
node 07-cuon-day-mini.mjs

# Hoặc C: biên dịch rồi chạy chương trình 03
cc -std=c11 -Wall -O2 -o 03-diode-dap-xung 03-diode-dap-xung.c -lm
./03-diode-dap-xung</code></pre>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, relay và cuộn dây là chỗ "không ai nhìn nhưng ai cũng kiểm". Quy trình thường gặp:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc datasheet relay trước khi chọn</div><div class="lz-nsub">Điện áp và điện trở cuộn dây, điện áp kéo vào và nhả, định mức tiếp điểm (xoay chiều và một chiều khác nhau), tuổi thọ cơ khí và tuổi thọ điện, điện áp cách ly giữa cuộn dây và tiếp điểm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Review sơ đồ bằng checklist</div><div class="lz-nsub">Mọi cuộn dây (relay, motor, van, solenoid) có diode hay mạch dập xung? Chiều diode đúng? Có transistor đẩy, không nối thẳng chân chip? Mass nối chung? Diode chịu đủ dòng và áp?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Layout mạch in</div><div class="lz-nsub">Diode đặt sát cuộn dây; relay và đường dòng lớn tách xa đường tín hiệu analog và thạch anh; đường mass của dòng lớn không chạy qua mass nhạy của chip.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đo bằng oscilloscope</div><div class="lz-nsub">Đo điện áp tại cực góp transistor lúc ngắt để thấy xung có bị kẹp không, và đo nhiễu trên đường nguồn (bài 10.4). Với tải gần giới hạn, thử số lần đóng cắt thật dài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Firmware có quy tắc riêng</div><div class="lz-nsub">Relay tắt khi khởi động và sau reset; độ trễ và thời gian giữ tối thiểu cho mọi vòng điều khiển bật/tắt; đếm số lần đóng cắt để cảnh báo bảo trì; kiểm thử logic trên máy tính trước khi nạp (bài 6.6).</div></div></div>
</div>
<p>Hai điểm hay bị góp ý khi review: diode thiếu hoặc ngược chiều, và "relay tắt khi khởi động" chưa được kiểm. Với thiết bị cắm điện lưới, việc đấu điện và kiểm định an toàn do người có chuyên môn và quy trình chứng nhận của công ty đảm nhận; người mới (như thực tập sinh) làm phần điện áp thấp.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao phải đặt diode song song với cuộn dây relay?"</strong> Trả lời ngắn: cuộn dây chống đổi dòng; ngắt công tắc thì nó đẩy điện áp lên rất cao (v = L × di/dt) để giữ dòng, có thể phá transistor hoặc làm chip reset. Diode cho dòng một đường chạy vòng, kẹp điện áp ở khoảng nguồn + 0,7 V.</li>
<li><strong>"Diode mắc chiều nào, mắc ngược thì sao?"</strong> Cathode (vạch) về phía dương nguồn, anode về phía công tắc: bình thường diode bị phân cực ngược nên không dẫn. Mắc ngược thì dẫn ngay khi công tắc đóng, chập nguồn qua diode.</li>
<li><strong>"Diode có làm gì tới thời gian nhả của relay không?"</strong> Có: dòng xả qua diode và điện trở cuộn dây nên relay nhả chậm hơn so với ngắt "thẳng". Muốn nhả nhanh hơn thì thêm điện trở hoặc zener nối tiếp diode, đổi lại điện áp đỉnh cao hơn; phải kiểm đỉnh đó còn nằm trong giới hạn transistor.</li>
<li><strong>"Relay đã có diode ở cuộn dây, tải motor ở tiếp điểm có cần diode nữa không?"</strong> Có. Diode cuộn dây chỉ bảo vệ mạch điều khiển cuộn. Motor là một điện cảm riêng, khi tiếp điểm mở nó tự sinh xung và hồ quang. Đặt diode song song motor (DC) hoặc snubber RC hay varistor (AC), và chọn tiếp điểm có định mức cao hơn hẳn dòng motor.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài khác</h3>
<ul>
<li>Diode, điện áp thuận 0,7 V, LED và điện trở hạn dòng: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">bài 2.4</a>. Cách đọc "điện áp tối đa tuyệt đối" và mạch ứng dụng mẫu: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">bài 2.5</a>.</li>
<li>Transistor làm công tắc, tính điện trở nền: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">bài 3.3</a>; MOSFET đóng cắt tải lớn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>.</li>
<li>Nguồn riêng cho motor và mass chung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a>. Dòng tối đa của chân GPIO: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>.</li>
<li>Động cơ DC: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>; relay cách ly, SSR và tải 220 V đúng an toàn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>.</li>
<li>Thanh ghi DDR/PORT: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>; watchdog và trạng thái an toàn khi reset: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">bài 7.4</a>; kiểm thử logic firmware trên máy tính: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>.</li>
<li>Đọc thêm: định luật Ohm cho cuộn dây (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">bài 1.2</a>); tụ điện và hằng số thời gian RC (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>07-cuon-day-mini.mjs</code> (mục "Chạy thử từng bước"). Đổi <code>VD</code> thành <code>0</code> và chạy lại; so dòng ở 7 ms và 8 ms với bản gốc.</li>
<li>Trên Falstad, dựng mạch ở phần A của mục 🔌 (cuộn cảm 100 mH + 70 Ω + công tắc + diode). Đóng rồi mở công tắc, quan sát dòng. Xoá diode và nhìn điện áp nút X.</li>
<li>Trên Wokwi, dán sketch ở mục 🔌 phần B, nối dây theo bảng, bấm chạy; vặn núm qua lại và đếm số lần relay đổi trạng thái.</li>
<li>Biên dịch <code>04-chon-transistor-dieu-khien-relay.c</code>; đổi <code>I_COIL</code> thành cuộn dây 12 V / 400 Ω và tính lại điện trở nền cho chân 3,3 V.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) ở bản <code>VD = 0</code>, dòng ở 7 ms lớn hơn 29,90 mA của bản gốc; (2) Falstad: có diode thì điện áp nút X chỉ lên cỡ 5,7 V và dòng giảm dần, bỏ diode thì điện áp vọt lên rất cao; (3) Serial Monitor chỉ in thêm một dòng mỗi khi relay đổi trạng thái, và relay không đổi hai lần trong vòng 3 giây; (4) bạn tính ra dòng cuộn dây 30 mA và điện trở nền (3,3 V) khoảng 867 Ω rồi chọn E12 là 820 Ω.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Inductor (cuộn cảm)</span><span class="v">Dây quấn thành cuộn, chứa năng lượng trong từ trường, chống lại sự đổi của dòng điện.</span></div>
  <div class="kv"><span class="k">Inductance L (độ tự cảm, đơn vị henry)</span><span class="v">Đo "độ nặng" của cuộn dây; v = L × di/dt.</span></div>
  <div class="kv"><span class="k">Back-EMF / kickback (xung ngược)</span><span class="v">Xung điện áp ngược chiều sinh ra khi ngắt dòng qua cuộn dây.</span></div>
  <div class="kv"><span class="k">Flyback / freewheel diode (diode dập xung)</span><span class="v">Diode song song cuộn dây, cathode về phía dương nguồn, cho dòng chạy vòng và kẹp điện áp.</span></div>
  <div class="kv"><span class="k">Relay (rơ-le)</span><span class="v">Công tắc cơ khí điều khiển bằng cuộn dây điện từ; cuộn dây và tiếp điểm cách ly về điện.</span></div>
  <div class="kv"><span class="k">COM / NO / NC (chân chung / thường hở / thường đóng)</span><span class="v">Ba chân tiếp điểm của relay đổi chiều.</span></div>
  <div class="kv"><span class="k">Low-side switch (công tắc phía mass)</span><span class="v">Transistor nằm giữa tải và mass, đóng cắt đường về của dòng.</span></div>
  <div class="kv"><span class="k">Hysteresis / dwell time (độ trễ / thời gian giữ tối thiểu)</span><span class="v">Hai ngưỡng bật/tắt khác nhau và khoảng cách tối thiểu giữa hai lần đổi, chống đóng cắt dồn dập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cuộn cảm chống đổi dòng: v = L × di/dt; tụ chống đổi điện áp, cuộn cảm chống đổi dòng.</li>
<li>Dòng qua cuộn dây có điện trở R lên theo hằng số thời gian τ = L / R, và cuộn dây chứa năng lượng ½ × L × I².</li>
<li>Ngắt dòng qua cuộn dây mà không có đường thoát thì điện áp vọt lên hàng trăm vôn trở lên, đủ phá transistor hoặc làm chip reset.</li>
<li>Diode dập xung mắc song song cuộn dây, cathode về +V, kẹp điện áp ở khoảng nguồn + 0,7 V; đổi lại relay nhả chậm hơn một chút. Mắc ngược thì chập nguồn.</li>
<li>Relay là công tắc cơ cách ly; chân vi điều khiển không đủ dòng, phải qua transistor (ví dụ Rb 560 Ω ở 5 V, 330 Ω ở 3,3 V cho cuộn 71 mA), kèm diode và mass chung.</li>
<li>Điều khiển bật/tắt phải có độ trễ và thời gian giữ tối thiểu; khi khởi động relay phải ở trạng thái an toàn; điện lưới 220 V không tự đụng khi chưa có người hướng dẫn.</li>
</ul>

<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO R3 — trang tài liệu chính thức</span><span class="lc-sub">Giới hạn dòng của chân số (khuyến nghị và tuyệt đối): căn cứ của phép so "cuộn dây cần bao nhiêu lần".</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel/Microchip)</span><span class="lc-sub">Mục Absolute Maximum Ratings (điện áp trên chân, dòng mỗi chân) và mục I/O Ports (DDRx, PORTx).</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng mạch cuộn cảm + diode, bấm công tắc và nhìn dòng chạy vòng; bỏ diode để thấy xung ngược.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Chạy sketch điều khiển relay module ngay trên trình duyệt, không cần đăng nhập.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Diodes and LEDs: one-way valves and current-limiting resistors|||2.4 — Diode và LED: van một chiều và điện trở hạn dòng",
      slug: "emb-2-4-diode-led",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu diode là van một chiều và vì sao điện áp thuận 0,7 V chỉ là xấp xỉ, tính điện trở hạn dòng cho LED (kể cả sai số và nguồn 3,3 V), phân biệt LED RGB anode chung và cathode chung, và chống cắm ngược nguồn bằng diode, kèm demo chạy thật và thực hành trên Falstad, Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Diodes and LEDs</span>
<h2>A diode is a one-way valve, an LED is a diode that glows, and an LED needs a current-limiting resistor because it obeys current, not voltage</h2>
<p class="lead">Every IOT102 lab has an LED with a 220 Ω resistor in front of it. This lesson answers "why", then goes further: a diode lets current pass one way and costs about half a volt; an LED is just a diode that gives off light; to keep an LED alive you must calculate its current-limiting resistor; RGB LEDs come in two kinds (common anode and common cathode) that invert your code; and one small diode in series at the power input can save a whole board from a reversed supply. Every calculated number comes from a program that really ran, with its assumptions stated.</p>

<h3>0. Where diodes and LEDs are around you</h3>
<p><strong>Everyday picture.</strong> In lesson 1.1 we compared current to water flowing in a pipe. A diode is a <em>one-way valve</em> fitted in the pipe: push water from one side and the valve opens and water flows; push from the other side and the valve shuts tight. But this valve is a little "heavy": it needs a big enough pressure difference (about half a volt) before it opens. An LED is a one-way valve with a lamp attached: water flows through and the lamp lights. The most important point of the whole lesson: once the valve is open, water passes <em>very easily</em>, and nudging the pressure up a little makes the flow shoot up. So you must put a narrow section of pipe (a resistor) in series to hold the flow down.</p>
<p>Three real situations you will meet:</p>
<ul>
<li><strong>Lab at university (FPTU):</strong> you borrow the Arduino KIT from the library. The box holds single LEDs and resistors; if your KIT has an RGB LED, whether it is common anode or common cathode must be read from the label or tested. An LED plugged in backwards usually does not light, and on 3.3 V it is normally fine; on 5 V you are already close to the LED's reverse-voltage limit (about 5 V, especially for blue/white LEDs), so always plug it the right way round and always use a resistor. An LED plugged in the right way with no resistor heats up and dies very quickly.</li>
<li><strong>Group project:</strong> your team builds a set of indicator lights (green, yellow, red). One person uses 220 Ω for one lamp, another uses 1 kΩ for the next, and the brightness differs. This lesson gives the formula so the whole team picks values for the same reason.</li>
<li><strong>Working (OJT):</strong> the person reviewing the schematic always asks two questions about diodes: "how many mA does this LED run, calculated at the worst case?" and "is the power input protected against reverse connection?". You should have the answers before being asked.</li>
</ul>
<p>↪ <strong>Already learned in IOT102:</strong> lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">3.1 Ohm's law, breadboard and first circuit</a> calculates R = (5 − 2) / 0.02 = 150 Ω for an LED; lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Reading the components in the KIT</a> says the long leg is the anode; lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">5.3 Fading and colour mixing with the RGB LED</a> says an RGB LED has four legs and that with a common anode the logic is inverted. Here we go deeper: what the diode's current–voltage curve looks like, why an LED's current shoots up when the voltage rises a little, how to choose the resistor when there is tolerance and when you only have a 3.3 V supply, how the two RGB LED types change your code, and the diode that protects against reversed power.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Diode</span><span class="lz-d">One-way valve: conducts when the anode is about 0.6–0.7 V (roughly) above the cathode, blocks when reversed.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">LED</span><span class="lz-d">Light-emitting diode: the same valve, but its forward voltage depends on colour and the current sets the brightness.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Current-limiting resistor</span><span class="lz-d">R = (Vsupply − Vf) / If: turns the "extra voltage" into heat and keeps the current safe.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">RGB LED</span><span class="lz-d">Three LEDs sharing one pin: common anode or common cathode decides whether HIGH or LOW lights a colour.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Reverse protection</span><span class="lz-d">A diode (or MOSFET) at the supply input: passes the correct polarity, blocks the wrong one.</span></div>
</div>

<h3>1. The diode: a one-way valve, and why "0.7 V" is only approximate</h3>
<p>A diode has two legs. The <strong>anode</strong> (the diode's positive side, where current enters) and the <strong>cathode</strong> (the negative side, where current leaves). The schematic symbol is a triangle arrow pointing from the anode to a bar on the cathode side: the arrow points along the conventional current direction that is allowed (lesson 1.1). On a real two-wire diode body, <em>the printed stripe marks the cathode side</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Reverse bias</span><span class="lz-v">The cathode is more positive than the anode. Almost no current (only a tiny leakage current, program 01 section D). If the reverse voltage is too large the diode usually breaks down and is damaged (except zener diodes, which are built to work there).</span></div>
<div class="lz-layer"><span class="lz-k">Forward, not enough voltage</span><span class="lz-v">The anode is more positive than the cathode but below the threshold (about half a volt for a small silicon diode): the current is still tiny. The valve is just cracking open.</span></div>
<div class="lz-layer"><span class="lz-k">Forward, conducting</span><span class="lz-v">Past the threshold the current rises exponentially while the voltage across the diode barely moves. This is the working mode of diodes and LEDs.</span></div>
</div>
<p>The mathematical model of an ideal diode (the Shockley equation, named after William Shockley, who belonged to the transistor-inventing group in lesson 0.2) is: <code>I = Is × (exp(V / (n × Vt)) − 1)</code>. <code>Is</code> is a tiny leakage current, <code>n</code> is a factor between about 1 and 2 depending on the part, and <code>Vt = kT/q</code> is about 25.85 mV at 300 K (room temperature, approximately). <code>exp</code> is the exponential function (the number e to a power): every time V grows by a fixed small step, the current is multiplied by a fixed factor. Program 01 computes this curve. The functions used throughout the lesson:</p>
<pre><code class="language-c">#define K_B 1.380649e-23    // Boltzmann constant (J/K)
#define Q_E 1.602176634e-19 // electron charge (C)

// "thermal voltage" Vt = kT/q, about 25.85 mV at 300 K
double vt(double temp_k) { return K_B * temp_k / Q_E; }
// forward current when voltage v is applied (ideal model)
double diode_i(double v, double is, double n, double temp_k) { return is * (exp(v / (n * vt(temp_k))) - 1.0); }
// the inverse: voltage needed for current i
double diode_v(double i, double is, double n, double temp_k) { return n * vt(temp_k) * log(i / is + 1.0); }</code></pre>
<p>Run with the assumption <code>Is = 1e-12 A, n = 1, T = 300 K</code> (a small silicon diode as an example, <em>not</em> the numbers of a specific part). This is the forward voltage Vf needed to reach each current:</p>
<div class="out">== B. Forward voltage Vf needed for each current ==
I          Vf_V     step_mV
1 uA       0.357    -
10 uA      0.417    59.5
100 uA     0.476    59.5
1 mA       0.536    59.5
10 mA      0.595    59.5
100 mA     0.655    59.5
1 A        0.714    59.5</div>
<p>Two things to remember. One: every time the current is multiplied by 10, Vf moves up by only about 59.5 mV (column <code>step_mV</code>). So from 1 mA to 1 A (1000 times more), Vf goes from 0.536 V to 0.714 V, only about 0.18 V apart. Two: that is why people say "a diode drops about 0.6–0.7 V" without being precise: the figure is only right for a small diode at currents from about 10 mA to a few hundred mA. Real diodes also have internal resistance, so at large current Vf is higher than the model; at small current Vf is lower. Always read the Vf-versus-If graph in the datasheet (the manufacturer's specification sheet, lesson 2.5).</p>
<p>Looking the other way: given a voltage, what current?</p>
<div class="out">== C. Apply a voltage, see the current ==
V        I_mA           x_vs_previous_row
0.30     0.000110       -
0.40     0.005245       47.9
0.50     0.250975       47.9
0.60     12.010370      47.9
0.70     574.754569     47.9
0.80     27504.800183   47.9</div>
<p>Reverse direction (section D of program 01): the same model with a negative voltage.</p>
<div class="out">== D. Reverse bias (ideal model): current is about -Is ==
V=-0.1 V -&gt; I=-9.791e-13 A
V=-1.0 V -&gt; I=-1.000e-12 A
V=-5.0 V -&gt; I=-1.000e-12 A
(real diodes leak more and break down at a large enough reverse voltage - see the datasheet)</div>
<p>The reverse current stays at about −Is = −1 pA (10<sup>-12</sup> A) however large the reverse voltage in the model, a million million times smaller than a 1 A forward current; real diodes leak more and break down at a large enough reverse voltage.</p>
<p>Every extra 0.1 V multiplies the current by 47.9 (last column). At 0.3 V the current is only 0.00011 mA; at 0.8 V it is tens of amperes (in the model). So if you put a voltage straight across a diode, being off by just 0.1 V changes the current by almost 50 times. This idea drives all the LED circuit design in the next sections: <strong>never drive a diode from a fixed voltage source with nothing limiting the current</strong>.</p>
<div class="callout ok"><p><strong>Inside the diode, in 3 sentences.</strong> A diode is two layers of silicon doped differently (p-type and n-type) pressed together; the contact is the "PN junction". In the reverse direction that spot becomes a region with almost no charge carriers, so it does not conduct; in the forward direction a big enough voltage pushes carriers across the junction, so it conducts. The details (electrons, holes, depletion region) come in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">lesson 3.2</a>; this lesson treats the diode as a black box with the curve above.</p></div>
<div class="callout ok"><p><strong>One number to keep.</strong> Remember <strong>about 0.6–0.7 V</strong> for a small silicon diode at a few mA up to a few hundred mA. Below about 0.5 V treat it as not yet conducting (at a few µA it drops only ~0.4 V, but then the current is negligible anyway).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a diode always drops 0.7 V".</strong> The 0.7 V figure is a convention for an ordinary silicon diode at moderate current. A Schottky diode drops clearly less (we assume 0.3 V for the worked examples), an LED drops about 1.8–3.3 V depending on colour, and a small diode at a few µA drops only about 0.4 V. For any calculation that matters, take Vf from the datasheet at your own working current; do not reach for 0.7 V by reflex.</p></div>

<h3>2. The LED: a light-emitting diode, its inside, and why it is "driven by current"</h3>
<p><strong>LED</strong> stands for Light Emitting Diode. Forward current makes electrons and holes meet inside the chip, and the energy released leaves as light. Because it works on the same principle as a diode, an LED also conducts one way only and has the same exponential current–voltage curve. The colour of the light is set by the <em>semiconductor material of the chip</em>, not by the plastic body (the body is only a lens and may be tinted). Shorter-wavelength light (blue, white) needs a higher forward voltage than red because each light particle carries more energy; the theory is in lesson 3.2.</p>
<p>The construction of a common 5 mm LED (see the picture if there is one, otherwise read the table below):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Clear epoxy body</span><span class="lz-v">Dome-shaped, it acts as a lens; it may be tinted or frosted to spread the light. The rim has a flat edge on the cathode side.</span></div>
<div class="lz-layer"><span class="lz-k">LED chip (die)</span><span class="lz-v">A very small piece of semiconductor, about a tenth of a millimetre across, where the light is made. In most white LEDs the chip emits blue light and a layer of phosphor powder converts part of it to yellow; the eye sees the mix as white.</span></div>
<div class="lz-layer"><span class="lz-k">Reflector cup and bond wire</span><span class="lz-v">The chip sits in a small metal cup at the top of one leg (usually the cathode, so that leg is "bigger" inside); one very thin wire connects the top of the chip to the other leg (the anode).</span></div>
<div class="lz-layer"><span class="lz-k">Two legs</span><span class="lz-v">The long leg is the anode (+), the short leg the cathode (−) on a new LED with uncut legs; the flat edge on the rim marks the cathode side. Both hints were covered in IOT102 lesson 3.2.</span></div>
</div>
<div class="note-ct"><p><strong>A true story.</strong> The first practically useful visible LED, a red one, was made by Nick Holonyak at General Electric in 1962. Bright, usable blue LEDs only arrived in the 1990s, and the 2014 Nobel Prize in Physics went to Isamu Akasaki, Hiroshi Amano and Shuji Nakamura for efficient blue LEDs, the part that made energy-saving white LED lamps possible (source: the 2014 Nobel Prize in Physics press release on nobelprize.org, linked at the end).</p></div>
<p>A table of typical forward voltages Vf (<em>typical examples near 10 mA, used for the calculations in this lesson; the LED in your hand may differ, so read its datasheet or measure it</em>):</p>
<table>
  <thead><tr><th>LED colour</th><th>Example Vf</th><th>Note</th></tr></thead>
  <tbody>
    <tr><td>Red</td><td>2.0 V</td><td>Lowest Vf among visible LEDs; easy to run from 3.3 V</td></tr>
    <tr><td>Yellow</td><td>2.1 V</td><td>Close to red</td></tr>
    <tr><td>Green</td><td>2.2 V</td><td>Some modern green LEDs have a higher Vf, close to 3 V</td></tr>
    <tr><td>Blue</td><td>3.0 V</td><td>Right next to a 3.3 V supply: the trap of section 4</td></tr>
    <tr><td>White</td><td>3.0 V</td><td>Usually a blue chip plus phosphor, so Vf is like blue</td></tr>
  </tbody>
</table>
<p>Why does an LED "obey current, not voltage"? Because its curve is exponential like the diode's. Program 02 builds a model of a red LED: it takes the point 2.0 V at 10 mA and assumes the factor <code>n = 2</code> (LEDs usually have a larger n than rectifier diodes; this is an example assumption). The function that derives <code>Is</code> from one measured point:</p>
<pre><code class="language-c">#define K_B 1.380649e-23
#define Q_E 1.602176634e-19
double vt(double temp_k) { return K_B * temp_k / Q_E; }
// LED model: Shockley form, with Is derived from one measured point (vf_ref at if_ref)
double led_is(double vf_ref, double if_ref, double n, double t) { return if_ref / (exp(vf_ref / (n * vt(t))) - 1.0); }
double led_i(double v, double is, double n, double t) { return is * (exp(v / (n * vt(t))) - 1.0); }
double led_v(double i, double is, double n, double t) { return n * vt(t) * log(i / is + 1.0); }</code></pre>
<p>Run it to see what happens when we nudge the voltage across the red LED:</p>
<div class="out">== A. Red LED (assumed: 2.0 V at 10 mA, n=2): raise the voltage a little ==
V        I_mA       x_vs_10mA
1.80     0.21       0.02
1.90     1.45       0.14
2.00     10.00      1.00
2.10     69.18      6.92
2.20     478.55     47.85
2.30     3310.47    331.05</div>
<p>Read carefully: going from 2.0 V to 2.1 V (only 0.1 V) the current is almost 7 times larger; at 2.3 V it is more than 331 times the 10 mA. Going the other way, at 1.8 V the current is only 0.21 mA. And here is the same 2.0 V on a red and a blue LED (Vf 3.0 V at 10 mA), together with the voltage the red LED needs for various currents:</p>
<div class="out">== B. Same 2.0 V applied to a red and a blue LED ==
red : I = 10.00 mA
blue: I = 3.98e-08 mA (practically dark)</div>
<div class="out">== D. Voltage the red LED needs for various currents ==
I=  1.0 mA -&gt; Vf=1.881 V
I=  5.0 mA -&gt; Vf=1.964 V
I= 10.0 mA -&gt; Vf=2.000 V
I= 20.0 mA -&gt; Vf=2.036 V</div>
<p>Two lessons. One: the blue LED at 2.0 V is practically dark, since it has not reached its threshold; with the same 2.0 V supply the two LEDs behave like two different worlds. Two: the red LED needs 1.88 V for 1 mA but only 2.04 V for 20 mA: <em>20 times the current for only about 0.15 V more</em>. The voltage is nearly "frozen" around Vf, so what really decides the current is the remaining voltage across the series resistor.</p>
<p><strong>"What if there is no resistor?"</strong> Connect the LED straight to 5 V: the supply tries to push current through something that no longer resists (once past Vf). The model gives a physically meaningless number (section C of program 02 prints 1.6e+23 A for 5 V, because the model ignores the resistance of the wire, the chip and the limits of the supply), but the meaning is clear: the real current is limited by things that were never designed to carry it, and the LED chip overheats and fails in a very short time. A microcontroller pin has a current limit too, so it can be damaged along with it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an LED with no resistor "works for a few seconds and then dies".</strong> An LED just plugged straight into a supply may glow brightly for a while and make you think all is well. But it has been overdriven; it may dim noticeably or die soon after. With a 3 V coin cell, which has a large internal resistance, a red LED sometimes survives (the cell's own internal resistance is the current-limiting resistor!), so the "coin cell straight onto the LED" trick from videos does not apply to a board's 5 V or 3.3 V. Always use a series resistor.</p></div>

<h3>3. Calculating the current-limiting resistor, step by step</h3>
<p>The current-limiting resistor sits in series with the LED. The current through the LED and the resistor is the same (lesson 1.3: series parts share one current). The supply voltage is split: the LED keeps about <code>Vf</code> and the rest, <code>Vsupply − Vf</code>, falls across the resistor. Apply Ohm's law (lesson 1.2) to the resistor: <code>R = (Vsupply − Vf) / If</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Choose the current If</span><span class="lz-d">Read the maximum forward current in the LED datasheet and choose much lower. An ordinary indicator at 5–10 mA is clearly visible with most modern LEDs; you do not need the maximum.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Take Vf</span><span class="lz-d">The LED's Vf at that current (the table above or the datasheet).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Calculate R</span><span class="lz-d">R = (Vsupply − Vf) / If.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Pick E12, not smaller</span><span class="lz-d">Take the nearest standard value that is not smaller than R (lesson 2.1) so the current never exceeds what you wanted.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Check</span><span class="lz-d">Real current = (Vsupply − Vf) / R_E12; is the power in R, I² × R, below its rating (¼ W)? Is the current below the pin limit?</span></div>
</div>
<p>Program 03 does exactly these five steps. The first two functions are the entire calculation:</p>
<pre><code class="language-c">// quick formula: R = (Vsupply - Vf) / If
double led_resistor(double vs, double vf, double if_a) { return (vs - vf) / if_a; }

// E12 series: pick the nearest standard value that is NOT SMALLER than R (so the current never exceeds the target)
double e12_at_least(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double decade = pow(10.0, floor(log10(r)));
  for (int pass = 0; pass &lt; 2; pass++)
    for (int k = 0; k &lt; 12; k++) {
      double c = e12[k] * decade * (pass ? 10.0 : 1.0);
      if (c &gt;= r * 0.9999) return c;
    }
  return r;
}</code></pre>
<p>The function <code>e12_at_least</code> uses loops: <code>static const double e12[] = {…}</code> is a fixed array of 12 values (initialised only once); <code>pow(10, floor(log10(r)))</code> finds the "row" (decade: each step of times 10, like 100 to 1000) of r: for r = 300 the row is 100, so it tries 100, 120, 150, … up to 330. The third function checks with the LED model of section 2 (bisection to find the current that satisfies <code>Vsupply − I×R = Vf(I)</code>).</p>
<p><strong>Bisection by hand (you can skip this).</strong> Problem: a red LED and a 330 Ω resistor in series on 5 V; what voltage V sits across the LED? The right V makes the current the LED takes equal to the current the resistor delivers. Guess, compare, halve the range:</p>
<table>
  <thead><tr><th>Try V across the LED</th><th>LED current (model)</th><th>Resistor current (5 − V) / 330</th><th>Verdict</th></tr></thead>
  <tbody>
    <tr><td>1.90 V</td><td>1.45 mA</td><td>9.39 mA</td><td>LED takes less than the resistor delivers → V is too low, go up</td></tr>
    <tr><td>2.00 V</td><td>10.00 mA</td><td>9.09 mA</td><td>LED wants more than the resistor delivers → V is too high, go down</td></tr>
    <tr><td>1.95 V (middle)</td><td>3.80 mA</td><td>9.24 mA</td><td>Still too low → the answer lies between 1.95 and 2.00 V</td></tr>
  </tbody>
</table>
<p>Keep halving (1.975 V, 1.9875 V, …) and after a few dozen halvings V settles at about 1.99 V with about 9.1 mA in both. The code below repeats this 200 times, which is far more than needed. <code>exp</code> and <code>log</code> only appear inside the LED model of section 2 (e^x and its inverse). <strong>You only need to understand the result table that follows; reading the code afterwards is optional.</strong></p>
<p>Here is the code (<code>led_current_model</code>):</p>
<pre><code class="language-c">// model check: find the current I with Vs - I*R = Vf(I) (bisection)
double led_current_model(double vs, double r, double vf_ref, double if_ref) {
  const double n = 2.0, t = 300.0, is = led_is(vf_ref, if_ref, n, t);
  double lo = 1e-12, hi = vs / r;
  for (int k = 0; k &lt; 200; k++) {
    double mid = 0.5 * (lo + hi);
    if (vs - mid * r - led_v(mid, is, n, t) &gt; 0.0) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}</code></pre>
<p>Results for a wanted current of 10 mA, with Vf from the example table in section 2:</p>
<div class="out">== A. Supply 5.0 V, target current 10 mA ==
colour  Vf    R_calc    R_E12    I_quick_mA  I_model_mA  P_R_mW
red     2.0   300.0     330      9.09        9.11        27.4
yellow  2.1   290.0     330      8.79        8.81        25.6
green   2.2   280.0     330      8.48        8.51        23.9
blue    3.0   200.0     220      9.09        9.11        18.3
white   3.0   200.0     220      9.09        9.11        18.3

== B. Supply 3.3 V, target current 10 mA ==
colour  Vf    R_calc    R_E12    I_quick_mA  I_model_mA  P_R_mW
red     2.0   130.0     150      8.67        8.71        11.4
yellow  2.1   120.0     120      10.00       10.00       12.0
green   2.2   110.0     120      9.17        9.20        10.2
blue    3.0   30.0      33       9.09        9.22        2.8
white   3.0   30.0      33       9.09        9.22        2.8</div>
<p>How to read the table. <code>R_calc</code> is the exact R; <code>R_E12</code> is the value you can buy; <code>I_quick_mA</code> is the current from the quick formula; <code>I_model_mA</code> is the current solved with the LED model, which accounts for Vf creeping up with current; <code>P_R_mW</code> is the heat in the resistor, in milliwatts. The two current columns are almost identical (9.09 versus 9.11 mA for the red LED at 5 V), which means <em>the quick formula is good enough</em> when the supply is well above Vf. They drift apart when Vsupply − Vf is small (the blue row at 3.3 V: 9.09 versus 9.22 mA). The heat in the resistor is a few tens of mW against a ¼ W = 250 mW rating: very cool. And 9.09 mA is far below the recommended 20 mA limit for one Arduino UNO pin (docs.arduino.cc and the ATmega328P datasheet; the absolute maximum per pin is 40 mA, never used as a working level).</p>
<p>And if the whole team uses a single 220 Ω resistor (as most IOT102 labs do) for every colour, here are the real currents:</p>
<div class="out">== C. Same 220 ohm resistor for every colour (checked with the model) ==
colour  I_5V_mA      I_3V3_mA
red     13.56        6.03
yellow  13.12        5.59
green   12.67        5.16
blue    9.11         1.77
white   9.11         1.77</div>
<p>On 5 V, 220 Ω gives 9 to 14 mA for every colour: below 20 mA and therefore safe, which is why it became the "magic number" of the lab. On 3.3 V the current falls to 1.8–6 mA: still lit but clearly weaker, especially blue and white. You do not need to memorise the table; remember only: <strong>change the supply or the LED colour and you recalculate R</strong>.</p>
<div class="callout ok"><p><strong>Mental-arithmetic tip.</strong> 5 V supply, red LED, 10 mA: (5 − 2) / 0.01 = 300 Ω, choose 330 Ω. 3.3 V supply, red LED: (3.3 − 2) / 0.01 = 130 Ω, choose 150 Ω. If you do not have the exact value, <em>choose larger</em> (smaller current, slightly dimmer LED), not smaller.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — choosing a resistor smaller than the calculated R "for more brightness".</strong> An LED does get a little brighter with more current, but the eye does not see brightness rise in direct proportion to current: double the current looks only a little brighter, while heat and lifetime really suffer. If you want a very bright light, use a high-power LED through a transistor or MOSFET (lessons 3.3, 3.4); do not push a microcontroller pin.</p></div>

<h3>4. The worst case: supply, Vf and resistor all have tolerance</h3>
<p>In section 3 we treated the supply as exactly 5.00 V and the LED as having exactly the table Vf. In reality a USB supply can be off by a few percent, a resistor has ±5% tolerance (gold band) or ±1% (lesson 2.1), and the Vf of <em>two LEDs of the same type</em> can differ (a few tenths of a volt between batches). Engineers calculate at the worst case: the smallest current when the supply is low, Vf is high and R is high; the largest when the opposite. Program 04:</p>
<pre><code class="language-c">typedef struct { const char *name; double vs, vs_tol, vf_lo, vf_nom, vf_hi, r, r_tol; } Case;

static double i_mA(double vs, double vf, double r) { double i = (vs - vf) / r; return i &gt; 0.0 ? i * 1e3 : 0.0; }

// worst cases: smallest current = low supply + high Vf + high R; largest is the opposite
void spread(const Case *c, double *lo, double *nom, double *hi) {
  *lo  = i_mA(c-&gt;vs * (1.0 - c-&gt;vs_tol), c-&gt;vf_hi,  c-&gt;r * (1.0 + c-&gt;r_tol));
  *nom = i_mA(c-&gt;vs,                     c-&gt;vf_nom, c-&gt;r);
  *hi  = i_mA(c-&gt;vs * (1.0 + c-&gt;vs_tol), c-&gt;vf_lo,  c-&gt;r * (1.0 - c-&gt;r_tol));
}</code></pre>
<p><code>typedef struct { … } Case;</code> groups several numbers into one "record" called <code>Case</code> (like one row of a table); <code>c-&gt;vs</code> reads the field <code>vs</code> of the record that the pointer <code>c</code> points to. The function <code>spread</code> returns three results through three pointers <code>*lo, *nom, *hi</code>: assigning <code>*lo = …</code> writes the value into the caller's variable. With the example assumptions: supply ±5%, resistor ±5%, Vf off by ±0.2 V around the table value:</p>
<div class="out">== Current spread in mA (assumed: supply +-5%, R +-5%, Vf +-0.2 V) ==
case                     min      nominal  max      max/min
red   on 5.0 V, R=330    7.36     9.09     11.00    1.5
red   on 3.3 V, R=150    5.94     8.67     11.68    2.0
blue  on 5.0 V, R=220    6.71     9.09     11.72    1.7
blue  on 3.3 V, R=33     0.00     9.09     21.21    min is 0: some units stay dark</div>
<p>Read the last row carefully: a blue LED on 3.3 V with a 33 Ω resistor. The nominal value gives a nice 9.09 mA, but in the bad case (supply 5% low, Vf 0.2 V high) the supply is no longer above Vf: some units stay dark, while a "lucky" one gets 21 mA, exactly the level to avoid. The largest current is more than twice nominal and the smallest is 0. This is a very real error: <strong>a blue or white LED wired from a 3.3 V supply through a small resistor is a design that "lives on the edge"</strong>, because the voltage left for the resistor to absorb is tiny (only about 0.3 V) while the tolerances are of the same size.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — blue/white LEDs on an ESP32's 3.3 V "sometimes lit, sometimes not".</strong> With the same code, three blue LEDs on three boards show three brightness levels, one of them black. The cause is usually not the code but the missing "voltage headroom". The fixes: drive the LED from a 5 V supply through a transistor/MOSFET (lessons 3.3, 3.4), or choose an LED with a lower Vf (red, yellow), or use a dedicated constant-current driver when even brightness matters. Also note that the ATmega328P limits of section 5 (20/40 mA per pin) do not carry over: an ESP32 GPIO has its own per-pin current limit in the Espressif datasheet, and the recommended level is lower than the absolute maximum and differs between chip families. Keep indicators at 10 mA or less and look up the datasheet of the chip you actually use. Also remember that a microcontroller GPIO at HIGH is usually slightly below the supply voltage under load (the datasheet has a table of output-high voltage); with a 3.3 V supply and a blue LED that shortfall lowers the current further.</p></div>

<h3>5. Several LEDs: parallel or series</h3>
<p><strong>In series</strong> (one wire, LED after LED): the current is the same through every LED (lesson 1.3) and the forward voltages add. Two red LEDs in series need at least 2 × 2.0 = 4.0 V, so they are fine on 5 V but will not light on 3.3 V. Advantage: one resistor, one current. <strong>In parallel</strong>: one branch per LED. It looks convenient to share one resistor, but this is a classic trap: two LEDs in parallel sharing a resistor do <em>not</em> split the current evenly, because the current–voltage curve is exponential (section 1). Program 05 solves this problem by bisection (the code below has both the function with a resistor per LED, <code>own_resistor_current</code>, which is the same bisection as the table in section 3, and the function with a shared resistor, <code>shared_resistor</code>, which does the same but compares against the <em>sum</em> of the two LED currents; you can read only the output table first and the code later; <code>double *ia</code> is a pointer that lets the function write results back to the caller, as in section 4):</p>
<pre><code class="language-c">// current through one LED with its own resistor (bisection)
static double own_resistor_current(double vs, double r, double is, double n, double t) {
  double lo = 0.0, hi = vs;                       // voltage across the LED
  for (int k = 0; k &lt; 200; k++) {
    double v = 0.5 * (lo + hi);
    if ((vs - v) / r - led_i(v, is, n, t) &gt; 0.0) lo = v; else hi = v;
  }
  return (vs - lo) / r;
}
// two LEDs in parallel, ONE shared resistor r: find the shared node voltage, then each branch current
static void shared_resistor(double vs, double r, double is_a, double is_b, double n, double t, double *ia, double *ib) {
  double lo = 0.0, hi = vs;
  for (int k = 0; k &lt; 200; k++) {
    double v = 0.5 * (lo + hi);
    if ((vs - v) / r - led_i(v, is_a, n, t) - led_i(v, is_b, n, t) &gt; 0.0) lo = v; else hi = v;
  }
  *ia = led_i(lo, is_a, n, t); *ib = led_i(lo, is_b, n, t);
}</code></pre>
<div class="out">== A. ONE shared 150 ohm for two red LEDs on 5 V (assumed Vf 1.9 V and 2.1 V) ==
LED A: 20.01 mA
LED B: 0.42 mA
A/B   : 47.9 times

== B. EACH LED has its own 330 ohm ==
LED A: 9.40 mA
LED B: 8.81 mA
A/B   : 1.07 times

== C. Two red LEDs in SERIES (Vf about 2.0 V each) ==
supply 5.0 V: room for the resistor = 1.0 V -&gt; R = 100 ohm for 10 mA, same current in both LEDs
supply 3.3 V: 2 x 2.0 V = 4.0 V needs more than the supply: LEDs stay dark</div>
<p>With the assumption of two red LEDs from the same batch whose Vf differs by 0.2 V (1.9 V and 2.1 V): sharing one 150 Ω resistor, LED A draws 20 mA while LED B draws only 0.42 mA, almost 48 times apart, exactly the factor of 0.2 V in the model. A 0.2 V mismatch is a strong assumption and in practice units from the same batch usually differ less, but the example shows the mechanism: a small mismatch is amplified by the exponential curve. Give each LED its own 330 Ω and the currents differ only by a factor of 1.07 (9.40 and 8.81 mA). Note also that LED A alone takes 20 mA, close to the recommended limit of one pin.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "saving" one resistor for several parallel LEDs.</strong> The result: the LED with the lowest Vf takes most of the current, overheats and fails; once it fails the current moves to the next one, and they may die one after another like dominoes. Always use one resistor per LED branch (or put all the LEDs in series).</p></div>
<p>About the total current: the ATmega328P datasheet gives 40 mA absolute maximum per pin and 200 mA through the VCC/GND pins, plus limits per port group (read the "Electrical Characteristics" section). So for indicators, 8 LEDs × 10 mA = 80 mA is comfortable; 8 LEDs × 20 mA = 160 mA is close to the total limit and needs thought. When you need many strong LEDs or an LED strip, use transistors/MOSFETs (lessons 3.3, 3.4) and a separate supply (lesson 1.4).</p>

<h3>6. Inside the chip: how a GPIO pin lights an LED through registers</h3>
<p>When you write <code>digitalWrite(13, HIGH)</code> on an Arduino UNO, what really happens is that the chip sets one bit to 1. Pin 13 of the UNO is pin PB5 of the ATmega328P (bit 5 of "port B"). Each port has two key registers for this job (lesson 5.2 teaches them properly): <code>DDRB</code> (direction: bit 1 = output, 0 = input) and <code>PORTB</code> (level: bit 1 = drive HIGH, 0 = drive LOW once it is an output). Inside the pin, in output mode, one transistor connects the pin up to VCC (for HIGH) and another connects it down to GND (for LOW), like the CMOS gate of lesson 3.5.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Way 1</span><span class="lz-t">The pin "sources" current</span><span class="lz-d">Pin → resistor → LED anode, cathode → GND. When the pin is HIGH current flows from the chip into the LED. The LED lights when the PORT bit = 1.</span></div>
<div class="lz-step"><span class="lz-k">Way 2</span><span class="lz-t">The pin "sinks" current</span><span class="lz-d">+5 V → LED anode, cathode → resistor → pin. When the pin is LOW current flows from the supply through the LED into the chip. The LED lights when the PORT bit = 0.</span></div>
</div>
<p>Both ways are valid. On many chips the sink and source abilities of a pin are not equal, and a common-anode LED (section 7) forces the "sink" style, so you will meet both. Program 08 imitates it with "fake" registers (ordinary variables) but uses exactly the syntax of real AVR code; it shows both the bit syntax and the active-low logic:</p>
<pre><code class="language-c">// "fake registers": on a real AVR these live at fixed addresses (PORTB, DDRB)
volatile uint8_t DDRB = 0, PORTB = 0;

#define LED_SOURCE_PIN 5   // PB5 = UNO pin 13: pin -&gt; resistor -&gt; LED -&gt; GND (cathode to ground)
#define LED_SINK_PIN   4   // PB4 = UNO pin 12: 5V -&gt; LED -&gt; resistor -&gt; pin (anode to +5V)

// one function for both wirings: active_low = true when the LED lights with the pin LOW
void led_set(uint8_t bit, bool on, bool active_low) {
  bool level_high = active_low ? !on : on;
  if (level_high) PORTB |= (uint8_t)(1u &lt;&lt; bit);        // set bit to 1
  else            PORTB &amp;= (uint8_t)~(1u &lt;&lt; bit);       // clear bit to 0
}</code></pre>
<p>Syntax explained, two or three lines each: <code>volatile uint8_t</code> is an 8-bit unsigned integer that the compiler is <em>not</em> allowed to skip or merge reads and writes of (with a real register the value can be changed by the hardware; lesson 6.1). <code>1u &lt;&lt; bit</code> shifts the number 1 left by <code>bit</code> places: <code>1u &lt;&lt; 5</code> = 0b00100000. <code>PORTB |= mask</code> sets the bits in the mask to 1 and leaves the others alone (OR). <code>PORTB &amp;= ~mask</code> clears those bits to 0 (the <code>~</code> flips every bit of the mask, then AND). <code>PORTB ^= mask</code> toggles those bits (XOR). More in lesson 5.3.</p>
<div class="out">== LED on PB5 (source, active HIGH) and PB4 (sink, active LOW) ==
reset state                        DDRB=00000000  PORTB=00000000
sink LED off (PB4 HIGH first)      DDRB=00000000  PORTB=00010000
both pins set as outputs           DDRB=00110000  PORTB=00010000
source LED on (PB5 HIGH)           DDRB=00110000  PORTB=00110000
sink LED on (PB4 LOW)              DDRB=00110000  PORTB=00100000
source LED off (PB5 LOW)           DDRB=00110000  PORTB=00000000
toggle PB5 with XOR                DDRB=00110000  PORTB=00100000
toggle PB5 again                   DDRB=00110000  PORTB=00000000</div>
<p>Read from the top: at first both registers are 0, meaning every pin is an input. For the "sinking" LED on PB4, the first job is <em>to write HIGH into bit 4 of PORTB to turn it off, before turning the pin into an output</em>. The reason: if you set <code>DDRB</code> first, the pin becomes an output with <code>PORTB</code> still 0, that is LOW, and the common-anode LED lights for a moment at start-up (with a dangerous load such as a relay that moment is enough to do harm; the same trick appeared in lesson 2.3). While the pin is still an input, writing 1 to <code>PORTB</code> only turns on a weak pull-up resistor, so the LED stays off. Then <code>DDRB</code> bits 5 and 4 go to 1 (outputs), the PB5 LED is switched on with bit 5 = 1 and the PB4 LED with bit 4 = 0 (reversed). The last two lines use XOR to toggle a bit, the familiar way to blink.</p>
<div class="callout warn"><p><strong>The HIGH level of a pin is not exactly the supply voltage under load.</strong> The pin is two small transistors with some internal resistance, so while pushing current into an LED the pin falls a little below VCC; read the "DC Characteristics" table in the datasheet (the VOH/VOL rows) for the numbers of your chip. The shortfall is small at 5 V but significant when a blue LED runs at 3.3 V.</p></div>

<h3>7. RGB LEDs: common anode or common cathode</h3>
<p>An RGB LED is three small LED chips (Red, Green, Blue) in one body. To save pins the three chips share <em>one</em> pin, so there are four legs. There are two ways to share:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Common cathode</span><span class="lz-t">Common pin to GND</span><span class="lz-d">For each colour: microcontroller pin → resistor → colour pin. A HIGH pin lights that colour; analogWrite(255) is full on. Like an ordinary LED, not inverted.</span></div>
<div class="lz-step"><span class="lz-k">Common anode</span><span class="lz-t">Common pin to +V (5 V or 3.3 V)</span><span class="lz-d">For each colour: colour pin → resistor → microcontroller pin. A LOW pin lights that colour; analogWrite(0) is full on. The logic is inverted.</span></div>
</div>
<p>How to tell them apart: read the seller's label/datasheet; the longest leg is the common one (a frequent order is R, common, G, B, but that is not guaranteed: check!). With a multimeter (lesson 1.5) in diode-test mode, put the red probe on the common leg and the black probe on a colour leg: if that colour glows faintly the common leg is the anode (and the other way round means cathode); the meter supplies only a tiny test current so the glow is dim. In Wokwi (section 🔌) the part <code>wokwi-rgb-led</code> has pins R, G, B, COM and an attribute <code>common</code> whose default is anode (per docs.wokwi.com); for a common cathode set <code>"common": "cathode"</code>.</p>
<p>What matters for programming: to make the LED show a brightness level <code>want</code> (0 = off, 255 = full), the value written to the pin must be <code>want</code> for a common cathode and <code>255 − want</code> for a common anode. Program 06:</p>
<pre><code class="language-c">// value to WRITE to the pin (analogWrite) so the LED shows level 'want' (0 = off, 255 = full)
uint8_t pin_value(bool common_anode, uint8_t want) { return common_anode ? (uint8_t)(255 - want) : want; }

// fraction of time the LED is REALLY lit when the pin is written v
double lit_fraction(bool common_anode, uint8_t v) { return common_anode ? (255 - v) / 255.0 : v / 255.0; }</code></pre>
<p>The values <code>analogWrite</code> needs for each wanted colour on the two LED types (read row by row):</p>
<div class="out">== A. Values to write with analogWrite(pin, v) for each wanted colour ==
colour   common_cathode    common_anode
red      255,  0,  0         0,255,255
green      0,255,  0       255,  0,255
blue       0,  0,255       255,255,  0
yellow   255,255,  0         0,  0,255
white    255,255,255         0,  0,  0
off        0,  0,  0       255,255,255</div>
<p>The "red" row: common cathode writes <code>255, 0, 0</code>, common anode writes <code>0, 255, 255</code>. The "off" row: common cathode writes all 0, common anode writes all 255. If you forget this and use common-cathode code on a common-anode LED, this is what you actually see:</p>
<div class="out">== B. The classic mistake: code written for common cathode, LED is common anode ==
wanted   pin values (cathode)   colour you really see on a common ANODE LED
red      255,  0,  0            cyan
green      0,255,  0            magenta
blue       0,  0,255            yellow
yellow   255,255,  0            blue
white    255,255,255            off
off        0,  0,  0            white</div>
<p>Ask for red, get cyan; ask for green, get magenta; ask for white, the LED is off; ask for off, the LED is white. This is the quick symptom to recognise: <em>colours turn into their "complement" and on/off are swapped</em>. If you write 0 to all three pins to turn the lamp off and it glows white, it is almost certainly a common-anode LED being treated as common cathode.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up the RGB LED type.</strong> Do not guess from the shape: the two types look identical. When colours come out inverted check three things in order: is the common pin wired to GND or to +V; the constant <code>COMMON_ANODE</code> in the code; and in Wokwi, the <code>common</code> attribute of the part. Put the inversion in exactly one function (<code>pin_value</code>); do not scatter <code>255 − x</code> through the program.</p></div>
<p>Resistors per channel: each colour chip has its own Vf, so each channel needs its own resistor. Example assumption: red 2.0 V, green 3.0 V, blue 3.0 V at 10 mA (many real 5 mm RGB LEDs have green and blue higher than red; check the datasheet):</p>
<div class="out">== C. Resistor per channel (assumed: red 2.0 V, green 3.0 V, blue 3.0 V at 10 mA) ==
supply 5.0 V, red  : R_calc= 300.0 ohm -&gt; E12  330 ohm
supply 5.0 V, green: R_calc= 200.0 ohm -&gt; E12  220 ohm
supply 5.0 V, blue : R_calc= 200.0 ohm -&gt; E12  220 ohm
supply 3.3 V, red  : R_calc= 130.0 ohm -&gt; E12  150 ohm
supply 3.3 V, green: R_calc=  30.0 ohm -&gt; E12   33 ohm
supply 3.3 V, blue : R_calc=  30.0 ohm -&gt; E12   33 ohm</div>
<p>On 5 V, red needs 330 Ω and green and blue need 220 Ω. On 3.3 V green and blue have only about 0.3 V left for the resistor (R = 33 Ω), falling into the trap of section 4. If you use one shared resistor on the common pin, the total current is shared by the colours that are lit: one colour on looks brilliant, all three on makes each dimmer, and mixed colours shift. So: <strong>one resistor per colour channel</strong>.</p>
<p>Finally, the eye does not sense brightness linearly. IOT102 lesson 5.3 uses PWM (pulse-width modulation: switching on and off very fast to set the brightness) that increases evenly from 0 to 255, so the eye sees most of the change concentrated at the start of the range. A common fix is a gamma correction table (for example gamma 2.2; the real value depends on the LED):</p>
<div class="out">== D. Linear PWM vs gamma 2.2 (the eye is not linear; an example, not a law) ==
step     linear     gamma_2.2
0        0          0
1        31         2
2        63         12
3        95         29
4        127        55
5        159        90
6        191        135
7        223        190
8        255        255</div>
<p>The <code>gamma_2.2</code> column gives a much lower PWM level at the middle steps (for example step 4: 55 instead of 127). PWM itself (frequency, pulse width, timers) is taught in lesson 7.2.</p>

<h3>8. A diode against reversed power</h3>
<p><strong>Real situation.</strong> You borrow a 9 V adapter (power supply) from home for a project; the plug fits, but this adapter has the opposite polarity to the board (negative centre instead of positive). Or your group project uses a LiPo battery whose JST connector looks the same but whose positive/negative wires are swapped between two makers (this is real and common in the parts market). Connecting the supply reversed (reverse polarity) is the quickest way to kill a board: the reversed voltage lands on the chip, the electrolytic capacitors and the LEDs.</p>
<div class="callout danger"><p><strong>Safety.</strong> A LiPo battery (lithium polymer, a pouch-type rechargeable cell) can catch fire or swell if shorted, reversed or charged wrongly: do not build your own charging circuit, and do not wire a bare LiPo into an unprotected circuit without a person guiding you. Never touch 220 V mains with a homemade circuit; use only a ready-made enclosed adapter, or do it with an isolated relay module under guidance, or just simulate.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A series diode (simplest)</div><div class="lz-nsub">Put one diode in the positive supply line: connected correctly it conducts, reversed it blocks. The price: about 0.7 V is lost and the heat is P = Vf × I.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A Schottky diode (a low-drop type of diode)</div><div class="lz-nsub">The same connection but a smaller drop (0.3 V assumed in this lesson), so it suits low supplies or large currents. Check the reverse leakage current in the datasheet.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A P-channel MOSFET used as an "ideal diode"</div><div class="lz-nsub">The drop is only Rds(on) (the MOSFET's resistance once it is on) × current, very small. You need to understand MOSFETs first (lesson 3.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A diode bridge (4 diodes)</div><div class="lz-nsub">The circuit works whichever way round you connect it, but you lose two diode drops. Common at the input of an adapter with no polarity.</div></div></div>
</div>
<p>Program 07 computes the price of the first three, with the assumptions: silicon diode 0.7 V, Schottky 0.3 V, P-MOSFET with Rds(on) = 50 mΩ:</p>
<pre><code class="language-c">typedef struct { const char *name; double vf; double rds_ohm; } Guard;  // vf: fixed drop; rds_ohm: resistance (P-MOSFET)

// voltage lost across the guard at current i
double drop(const Guard *g, double i) { return g-&gt;vf + g-&gt;rds_ohm * i; }
// power turned into heat in the guard
double loss_w(const Guard *g, double i) { return drop(g, i) * i; }</code></pre>
<div class="out">== A. Drop and heat for three guards (assumed values) ==
guard                    I_A       drop_V    heat_mW
silicon diode (0.7 V)    0.05      0.700     35
silicon diode (0.7 V)    0.50      0.700     350
silicon diode (0.7 V)    2.00      0.700     1400
Schottky (0.3 V)         0.05      0.300     15
Schottky (0.3 V)         0.50      0.300     150
Schottky (0.3 V)         2.00      0.300     600
P-MOSFET (50 mohm)       0.05      0.003     0
P-MOSFET (50 mohm)       0.50      0.025     12
P-MOSFET (50 mohm)       2.00      0.100     200</div>
<p>Reading the table: at 0.5 A the silicon diode loses 0.7 V and dissipates 350 mW (quite warm for a single small diode); the Schottky 150 mW; the P-MOSFET only 12 mW. At 2 A the silicon diode dissipates 1.4 W, enough to need a power part and heat sinking. The <code>heat_mW</code> of the P-MOSFET at 0.05 A prints 0 because of rounding (about 0.1 mW). If your supply is a battery, the voltage drop also decides how long the battery stays usable:</p>
<div class="out">== B. 3 x AA pack feeding a 3.3 V regulator that needs Vin &gt;= 3.3 + 0.3 = 3.6 V (assumed) ==
pack_V     after_Si_V     after_Schottky regulator_ok (Si / Schottky)
4.5        3.8            4.2            yes / yes
4.2        3.5            3.9            NO / yes
3.9        3.2            3.6            NO / yes
3.6        2.9            3.3            NO / NO</div>
<p>With a 3-AA pack feeding a 3.3 V regulator that needs Vin ≥ 3.6 V (assumed), the silicon diode makes the regulator quit early: at 4.2 V of battery only 3.5 V is left after the diode, too little. The Schottky holds on until the battery is at 3.9 V (and at 3.6 V it fails too). The practical consequence: <em>choose the reverse-protection method by considering the battery voltage when it is nearly empty</em>, not just when it is fresh. Last come two cases: a reversed supply, and two sources feeding one circuit (for example USB and a LiPo battery):</p>
<div class="out">== C. Plug the supply in backwards (9 V adapter, 100 mA load) ==
no guard      : the load sees -9.0 V (reversed): chips, LEDs, electrolytic caps can be damaged
series diode  : the diode is reverse biased, the load sees about 0 V and almost no current flows

== D. Two sources ORed through two Schottky diodes (assumed 0.3 V drop) ==
USB branch : 4.7 V
LiPo branch: 3.9 V
rail = 4.7 V, powered by USB; the other diode stays reverse biased</div>
<p>Two Schottky diodes "OR" the two sources: the branch with the higher voltage wins, and the other branch's diode is reverse biased and blocks. In this example USB (4.7 V after its diode) beats the LiPo (3.9 V), so the circuit runs from USB and the battery is not drained. Without the diodes, the 5 V supply could push current backwards into the LiPo with no controlled charger, which is very dangerous.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a series protection diode fitted the wrong way round.</strong> If the protection diode is fitted backwards the circuit never gets power (even connected correctly it is blocked) and you lose a whole afternoon looking elsewhere. The rule: the cathode stripe faces the <em>load</em>, the anode faces the positive supply. After fitting, measure the voltage behind the diode: you should see the supply minus 0.3–0.7 V (depending on type), not 0 V.</p></div>
<p>Other diode types you will meet (described qualitatively; take numbers from each part's datasheet):</p>
<table>
  <thead><tr><th>Type</th><th>Used for</th><th>Characteristic</th></tr></thead>
  <tbody>
    <tr><td>Signal diode (like 1N4148)</td><td>Small signals, fast switching</td><td>Small current, fast</td></tr>
    <tr><td>Rectifier diode (like 1N4007)</td><td>Rectifying, reverse protection, flyback</td><td>Withstands much larger current and reverse voltage than a signal diode</td></tr>
    <tr><td>Schottky diode</td><td>Low-voltage supplies, reverse protection, source "OR"</td><td>Lower forward drop, fast switching; usually more reverse leakage</td></tr>
    <tr><td>Zener diode</td><td>Clamping a set voltage</td><td>Deliberately works in reverse breakdown, holding a nearly fixed voltage</td></tr>
    <tr><td>TVS diode</td><td>Surge and static (ESD) protection</td><td>Very fast, clamps over-voltage spikes at a port input</td></tr>
    <tr><td>LED</td><td>Display, indicator</td><td>Higher Vf, emits light; low reverse voltage rating, usually only a few volts</td></tr>
  </tbody>
</table>
<p>The flyback diode across a relay or motor coil was covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3</a>: the same kind of part, a different job, a different orientation (in parallel with the coil, <em>against</em> the supply polarity).</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments. <em>Wokwi runs a new project without logging in.</em> Falstad needs no account. Tinkercad needs a free account (account creation is not covered here).</p>
<h4>A. Falstad: see the current through an LED and a reverse-protection diode</h4>
<p>Open the <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Right-click an empty area to add parts (menu names may differ slightly between versions), drag between two dots to wire, right-click a part to edit its value; hovering over a part usually shows its voltage and current at the bottom.</p>
<table>
  <thead><tr><th>Circuit 1: LED and resistor</th><th>Value</th><th>Connect</th></tr></thead>
  <tbody>
    <tr><td>DC voltage source</td><td>5 V</td><td>+ terminal ⇒ resistor; − terminal ⇒ ground</td></tr>
    <tr><td>Resistor</td><td>330 Ω</td><td>top end ⇒ source +; bottom end ⇒ LED anode</td></tr>
    <tr><td>LED (or a diode if your menu has no LED)</td><td>default</td><td>anode ⇒ resistor; cathode ⇒ ground</td></tr>
  </tbody>
</table>
<p><strong>You will see:</strong> moving dots show current; the current is from a few mA to about 10 mA (the exact figure depends on Falstad's LED model, so it will not equal the 9.09 mA of program 03, but it is the same order). Change the supply to 3.3 V: the current drops noticeably. Replace the 330 Ω with 3.3 kΩ: the current falls about 10 times, the LED is dimmer but still conducts. Remove the resistor altogether: the current shoots very high (Falstad may report an error or show a huge number). That is "what if there is no resistor" seen with your eyes. Falstad uses ideal parts, so the LED in the simulation does not "burn" like in real life; look at the numbers.</p>
<table>
  <thead><tr><th>Circuit 2: reverse protection</th><th>Value</th><th>Connect</th></tr></thead>
  <tbody>
    <tr><td>DC voltage source</td><td>9 V (later edited to −9 V)</td><td>+ terminal ⇒ diode anode; − terminal ⇒ ground</td></tr>
    <tr><td>Diode</td><td>default</td><td>anode ⇒ source +; cathode ⇒ load</td></tr>
    <tr><td>"Load" resistor</td><td>90 Ω</td><td>top end ⇒ diode cathode; bottom end ⇒ ground</td></tr>
  </tbody>
</table>
<p><strong>You will see:</strong> at 9 V the load current is about 90–95 mA and the load voltage is about 0.7–0.8 V below the source (the exact figure depends on Falstad's diode model). Right-click the source and edit the voltage to −9 V (reverse connection): the load current and voltage fall to about 0 because the diode blocks. Try deleting the diode: with −9 V the current flows backwards through the load. In the simulation the load is only a resistor so it is harmless; in real life it would be a chip and electrolytic capacitors, and reversed polarity kills them.</p>
<h4>B. Wokwi: an RGB LED on an Arduino UNO, common anode and common cathode</h4>
<p>Open a <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">new Wokwi Arduino UNO project</a>. Add one RGB LED and three resistors (press the + button to add parts; click a resistor to set its <code>value</code> in ohms). Wire as in the table (the RGB LED is common anode by default):</p>
<table>
  <thead><tr><th>Part · pin</th><th>⇒</th><th>Pin</th></tr></thead>
  <tbody>
    <tr><td>RGB LED · COM</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>RGB LED · R</td><td>⇒</td><td>Resistor R1 330 Ω · one end</td></tr>
    <tr><td>Resistor R1 · other end</td><td>⇒</td><td>Arduino UNO · pin 9</td></tr>
    <tr><td>RGB LED · G</td><td>⇒</td><td>Resistor R2 220 Ω · one end</td></tr>
    <tr><td>Resistor R2 · other end</td><td>⇒</td><td>Arduino UNO · pin 10</td></tr>
    <tr><td>RGB LED · B</td><td>⇒</td><td>Resistor R3 220 Ω · one end</td></tr>
    <tr><td>Resistor R3 · other end</td><td>⇒</td><td>Arduino UNO · pin 11</td></tr>
  </tbody>
</table>
<p>Pins 9, 10 and 11 of the UNO all have PWM so <code>analogWrite</code> can set the brightness (IOT102 lesson 5.1). Paste the code into <code>sketch.ino</code> and press run. The function <code>pin_value</code> is identical to program 06 (already run for real on the computer in section 7):</p>
<pre><code class="language-cpp">// RGB LED on pins 9, 10, 11: red, green, blue, yellow, white, off in turn
const bool COMMON_ANODE = true;   // Wokwi defaults to common anode; if you set common=cathode, change this to false
const uint8_t PIN_R = 9, PIN_G = 10, PIN_B = 11;

// identical to pin_value in 06-led-rgb.c
uint8_t pin_value(bool common_anode, uint8_t want) {
  return common_anode ? (uint8_t)(255 - want) : want;
}

void rgb_write(uint8_t r, uint8_t g, uint8_t b) {
  analogWrite(PIN_R, pin_value(COMMON_ANODE, r));
  analogWrite(PIN_G, pin_value(COMMON_ANODE, g));
  analogWrite(PIN_B, pin_value(COMMON_ANODE, b));
}

struct Colour { const char *name; uint8_t r, g, b; };
const Colour COLOURS[] = {
  {"red", 255, 0, 0}, {"green", 0, 255, 0}, {"blue", 0, 0, 255},
  {"yellow", 255, 255, 0}, {"white", 255, 255, 255}, {"off", 0, 0, 0}
};

void setup() {
  pinMode(PIN_R, OUTPUT);
  pinMode(PIN_G, OUTPUT);
  pinMode(PIN_B, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (uint8_t k = 0; k &lt; 6; k++) {
    rgb_write(COLOURS[k].r, COLOURS[k].g, COLOURS[k].b);
    Serial.println(COLOURS[k].name);
    delay(800);
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as program 06 above.)</p>
<p><strong>You will see:</strong> the LED changes colour in the order red, green, blue, yellow, white, off, about 0.8 s each, and the Serial Monitor prints the matching colour name. Now do the "wrong type" experiment: change the constant <code>COMMON_ANODE</code> to <code>false</code> without changing the circuit. The colours become inverted as in the table of section 7: ask for red and you see cyan, ask for off and you see white. Then fix it properly: click the RGB LED in Wokwi, set the attribute <code>common</code> to <code>cathode</code> (or edit <code>diagram.json</code>), wire COM to GND instead of 5V, set <code>COMMON_ANODE = false</code>: the right colours return. Wokwi shows the LED from the HIGH/LOW level and PWM on the pins; do not expect it to show the LED "burning" when a resistor is missing (use Falstad for that), and remember that a simulation does not replace calculating the resistor for a real circuit.</p>
<h4>C. Tinkercad Circuits (if you follow the university lab)</h4>
<p><a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> has LEDs, resistors and an RGB LED in its basic component list. Build 5 V → 330 Ω → LED on an Arduino UNO (pin 8), run the simulation and try changing the resistor: Tinkercad may show different current/brightness and may warn that the LED is over-current, depending on the version. For an RGB LED, read the part description to know whether it is common anode or common cathode before writing code.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>On a Mac/Windows machine with Node 22 or later (or a C compiler) you can run all the calculations of this lesson.</p>
<ol>
<li>Create a file <code>09-led-calc.mjs</code> with the content below.</li>
<li>Run <code>node 09-led-calc.mjs</code> (three built-in examples).</li>
<li>Run <code>node 09-led-calc.mjs 5 2.1 15</code> (5 V supply, Vf 2.1 V, wanted current 15 mA) and check by hand: (5 − 2.1) / 0.015 = 193.3 Ω, the E12 choice is 220 Ω, and the real current is about 13.18 mA.</li>
</ol>
<pre><code class="language-javascript">const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
// nearest E12 value that is not smaller than r
function e12AtLeast(r) {
  const dec = 10 ** Math.floor(Math.log10(r));
  for (const mul of [1, 10]) for (const v of E12) { const c = v * dec * mul; if (c &gt;= r * 0.9999) return Number(c.toPrecision(3)); }
  return r;
}
// compute the resistor, the real current and the heat in the resistor
function ledPlan(vs, vf, ifMa) {
  if (vs &lt;= vf) return { ok: false, why: &#96;supply &#36;{vs} V is not above Vf &#36;{vf} V: LED will not light&#96; };
  const r = (vs - vf) / (ifMa / 1000), re = e12AtLeast(r), i = ((vs - vf) / re) * 1000;
  return { ok: true, r, re, i, pMw: (i / 1000) ** 2 * re * 1000, pChip: i &gt; 20 };
}
// no arguments: run 3 examples. Three arguments (supply V, Vf V, If mA): run exactly one case
const cases = process.argv.length &gt;= 5 ? [process.argv.slice(2, 5).map(Number)] : [[5, 2.0, 10], [3.3, 2.0, 10], [3.3, 3.0, 10]];
for (const [vs, vf, ifMa] of cases) {
  console.log(&#96;== supply &#36;{vs} V, Vf &#36;{vf} V, target &#36;{ifMa} mA ==&#96;);
  const p = ledPlan(vs, vf, ifMa);
  if (!p.ok) { console.log(p.why); continue; }
  console.log(&#96;R = (&#36;{vs} - &#36;{vf}) / &#36;{ifMa / 1000} = &#36;{p.r.toFixed(1)} ohm -&gt; E12 &#36;{p.re} ohm&#96;);
  console.log(&#96;real current = &#36;{p.i.toFixed(2)} mA, resistor heat = &#36;{p.pMw.toFixed(1)} mW&#96;);
  if (p.pChip) console.log('warning: more than 20 mA from one UNO pin; use a transistor');
}</code></pre>
<p>The result, really run, with no arguments:</p>
<div class="out">== supply 5 V, Vf 2 V, target 10 mA ==
R = (5 - 2) / 0.01 = 300.0 ohm -&gt; E12 330 ohm
real current = 9.09 mA, resistor heat = 27.3 mW
== supply 3.3 V, Vf 2 V, target 10 mA ==
R = (3.3 - 2) / 0.01 = 130.0 ohm -&gt; E12 150 ohm
real current = 8.67 mA, resistor heat = 11.3 mW
== supply 3.3 V, Vf 3 V, target 10 mA ==
R = (3.3 - 3) / 0.01 = 30.0 ohm -&gt; E12 33 ohm
real current = 9.09 mA, resistor heat = 2.7 mW</div>
<p>A small but complete C version of the same calculation (file <code>10-mini.c</code>):</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

// R = (Vsupply - Vf) / If
double led_resistor(double vs, double vf, double if_a) { return (vs - vf) / if_a; }

// nearest E12 value that is not smaller than r
double e12_at_least(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double decade = pow(10.0, floor(log10(r)));
  for (int pass = 0; pass &lt; 2; pass++)
    for (int k = 0; k &lt; 12; k++) {
      double c = e12[k] * decade * (pass ? 10.0 : 1.0);
      if (c &gt;= r * 0.9999) return c;
    }
  return r;
}

int main(void) {
  const double vs = 5.0, vf = 2.0, if_a = 0.010;   // change these to experiment
  double r = led_resistor(vs, vf, if_a), re = e12_at_least(r);
  printf("R = (%.1f - %.1f) / %.3f = %.1f ohm -&gt; E12 %.0f ohm&#92;n", vs, vf, if_a, r, re);
  printf("real current = %.2f mA&#92;n", (vs - vf) / re * 1e3);
  return 0;
}</code></pre>
<p>Compile and run:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 10-mini 10-mini.c -lm
./10-mini</code></pre>
<div class="out">R = (5.0 - 2.0) / 0.010 = 300.0 ohm -&gt; E12 330 ohm
real current = 9.09 mA</div>
<p>The two results match the first example of <code>09-led-calc.mjs</code> (300 Ω → 330 Ω → 9.09 mA). Change <code>vs</code>, <code>vf</code>, <code>if_a</code> and run again to try other LEDs.</p>

<h3>How it is done at a company</h3>
<p>In hardware/firmware/IoT companies LEDs and diodes look simple but are where schematic reviews often catch errors. A typical process:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pick LEDs and diodes from the datasheet</div><div class="lz-nsub">Read Vf at the working current (both the typical and the maximum), the maximum forward current, brightness and viewing angle; for a protection diode read the maximum reverse voltage and the forward current. Never take numbers from memory.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Calculate at the worst case</div><div class="lz-nsub">Low/high supply, resistor ±1% or ±5%, minimum/maximum Vf, temperature. The LED current must stay within limits at both ends (section 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Review the schematic with a checklist</div><div class="lz-nsub">LED polarity correct? A resistor in every LED branch? Total pin current within limits? Reverse protection at the supply input? Protection diode rated for the current and heat?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Layout and manufacturing</div><div class="lz-nsub">Print clear polarity marks (silkscreen: the lettering printed on the board); place the protection diode close to the power connector; check part orientation when the pick-and-place machine loads them. A part fitted backwards is a common production defect.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Firmware: wrap it and test it</div><div class="lz-nsub">Put the "common anode / active-low" logic in a single function or macro in the HAL layer (hardware abstraction layer, lesson 6.5); give constants meaningful names; test that function on your computer before flashing (lesson 6.6). Use a status LED with a blink-code convention to report errors.</div></div></div>
</div>
<p>Two points often raised in review: one resistor shared by several parallel LEDs, and a power input with no reverse-polarity protection. For mains-powered devices, the wiring and the safety certification are done by people with the right qualification and the company's certification process; newcomers (such as interns) work on the low-voltage part.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why does an LED need a current-limiting resistor? Calculate it for a red LED at 10 mA on 5 V."</strong> Short answer: an LED has an exponential current–voltage curve, so a small rise in voltage makes the current shoot up; the series resistor takes the extra voltage and sets the current. R = (5 − 2) / 0.01 = 300 Ω, choose the E12 value that is not smaller, 330 Ω, giving a real current of about 9 mA.</li>
<li><strong>"How does a common-anode RGB LED differ from a common-cathode one, and how does it affect the code?"</strong> Common cathode: the common pin goes to GND and a HIGH pin lights the colour. Common anode: the common pin goes to the positive supply and a LOW pin lights the colour, so the value written is <code>255 − want</code>. Put the inversion in one function with a configuration constant.</li>
<li><strong>"How do you protect against a reversed supply? What are the pros and cons of a series diode versus a MOSFET?"</strong> Series diode: simple and cheap, but it loses 0.3–0.7 V and dissipates P = Vf × I (heavy at high current or on a low-voltage battery). P-channel MOSFET: a very small drop (Rds(on) × I), but more complex and you must choose the part carefully. A Schottky sits in between.</li>
</ul>

<h3>Related knowledge: links to other lessons</h3>
<ul>
<li>Choosing the limiting resistor from the E12 series, and tolerance: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">lesson 2.1</a>; Ohm's law and power in a resistor: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">lesson 1.2</a>; series and parallel: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>.</li>
<li>The flyback diode for relays and motors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3</a>. How to read the datasheet of an LED or diode: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">lesson 2.5</a>.</li>
<li>Why a diode conducts one way and why an LED glows (electrons, holes, depletion region): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">lesson 3.2</a>. MOSFETs and transistors that drive high-power LEDs: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">lesson 3.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>.</li>
<li>The DDRx/PORTx registers and bit masks: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a>. PWM dimming of LEDs: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>. The current limits of a GPIO pin: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>.</li>
<li>Power sources, batteries and common ground: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a>. The multimeter diode-test mode: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">lesson 1.5</a>. C foundations (data types, arrays, pointers): <a href="/courses/programming-fundamentals">PRF192</a>.</li>
</ul>
<div class="note-ct"><p><strong>Course-long project.</strong> Indicator LEDs appear in most project milestones: the traffic light (three LEDs with three separate resistors), the mini elevator (floor lamps), the door lock (an RGB LED for status). Write down the resistors you chose and why, because the lab in lesson 2.6 will reuse them.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node 09-led-calc.mjs 5 2.1 15</code> and compare with the hand calculation: R = 193.3 Ω, E12 is 220 Ω, real current about 13.18 mA. Then run <code>node 09-led-calc.mjs 5 3 25</code> and read the warning line it prints: why should 25 mA not come from one UNO pin?</li>
<li>On Falstad, build circuit 1 (5 V, 330 Ω, LED). Note the current. Change the supply to 3.3 V and note it again. Change the resistor to 3.3 kΩ and note it again. Fill in a three-row table.</li>
<li>On Wokwi, build the RGB circuit and run the code from section 🔌. Deliberately set <code>COMMON_ANODE = false</code> and compare the colours you see with the table in section 7 (ask for red, see cyan). Then fix the circuit and code for a common cathode.</li>
<li>If you have a KIT: set a multimeter to diode-test mode and measure an LED both ways. Which direction shows a number of about one to a few volts, and which shows "OL"? How does that number compare with the Vf table in section 2?</li>
</ol>
<p><strong>Done when:</strong> the first command prints exactly <code>real current = 13.18 mA</code>; your three-row Falstad table has the 5 V current larger than the 3.3 V current and larger than the 3.3 kΩ current; and you can explain why on Wokwi the wrong type turns "red" into "cyan".</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Diode</span><span class="v">A two-legged part that lets current pass one way only, from anode to cathode.</span></div>
<div class="kv"><span class="k">Anode / Cathode</span><span class="v">The anode is where current enters when conducting; the cathode, marked with a stripe, is where it leaves.</span></div>
<div class="kv"><span class="k">Forward voltage, Vf</span><span class="v">The voltage across a diode/LED while it conducts; it changes with colour and current.</span></div>
<div class="kv"><span class="k">Current-limiting resistor</span><span class="v">A resistor in series with an LED that sets the current: R = (Vsupply − Vf) / If.</span></div>
<div class="kv"><span class="k">E12 series</span><span class="v">12 standard values per decade (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82).</span></div>
<div class="kv"><span class="k">Common anode / common cathode</span><span class="v">The two kinds of RGB LED, sharing the positive pin or the ground pin; the common-anode kind has inverted logic.</span></div>
<div class="kv"><span class="k">Active-low</span><span class="v">A device that turns on when its pin is LOW, like a common-anode LED or many relay modules.</span></div>
<div class="kv"><span class="k">Reverse polarity</span><span class="v">Connecting the supply the wrong way round; a diode or MOSFET at the input blocks it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A diode passes current one way; the 0.6–0.7 V forward voltage of a silicon diode is only approximate, because the current rises exponentially as the voltage nudges up.</li>
<li>An LED is a light-emitting diode, "driven by current": 0.1 V more can multiply the current many times, so it always needs a series current-limiting resistor.</li>
<li>R = (Vsupply − Vf) / If; choose an E12 value that is not smaller, then check the real current, the power in the resistor and the pin current limit; change the supply or the colour and you recalculate.</li>
<li>Calculate at the worst case: blue/white LEDs on 3.3 V have almost no voltage headroom so the current is very sensitive to tolerance; and parallel LEDs need a resistor each.</li>
<li>A common-anode RGB LED has inverted logic (write 255 − the wanted value); the wrong type turns colours into their complements. Keep the inversion in one function.</li>
<li>Reverse-polarity protection with a diode, a Schottky or a P-MOSFET trades voltage drop, heat and complexity; account for the battery voltage when it is nearly empty.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">An illustrated guide to diodes, the current–voltage curve and the common kinds of diode.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Light-Emitting Diodes (LEDs)</span><span class="lc-sub">What an LED is, colours and Vf, how to calculate the resistor, RGB LEDs, and LEDs in practice.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/parts/wokwi-rgb-led" target="_blank" rel="noopener">
  <span class="lc-ico">🎛</span>
  <span class="lc-body"><span class="lc-title">Wokwi docs — RGB LED</span><span class="lc-sub">The pin names R, G, B, COM and the common property (anode or cathode) of the simulated RGB LED.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Simulate current and voltage through a diode, an LED and a reverse-polarity protection circuit right in the browser.</span></span>
</a>
<a class="link-card" href="https://www.nobelprize.org/prizes/physics/2014/press-release/" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Nobel Prize in Physics 2014 — Press release</span><span class="lc-sub">Why the efficient blue LED was the key invention for white LED lamps.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Look up the current limit per pin, the total limit and the DC Characteristics table (VOH/VOL).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Diode và LED</span>
<h2>Diode là van một chiều, LED là diode biết phát sáng, và LED cần điện trở hạn dòng vì nó nghe lời dòng điện chứ không nghe lời điện áp</h2>
<p class="lead">Mọi lab IOT102 đều có một con LED và một điện trở 220 Ω đứng trước nó. Bài này trả lời "vì sao", rồi đi xa hơn: diode (điốt, van một chiều) cho dòng đi theo một hướng và mất khoảng nửa vôn; LED chỉ là diode phát ra ánh sáng; muốn LED sống lâu phải tính điện trở hạn dòng; LED RGB có hai loại (anode chung và cathode chung) làm code bị đảo; và một diode nhỏ nối tiếp ở đầu nguồn có thể cứu cả board khỏi cắm ngược cực. Mọi con số tính toán đều ra từ chương trình chạy thật, ghi rõ giả định.</p>

<h3>0. Diode và LED nằm ở đâu quanh bạn</h3>
<p><strong>Liên tưởng đời thường.</strong> Ở bài 1.1 ta ví dòng điện như nước chảy trong ống. Diode là <em>van một chiều</em> lắp trong ống: nước đẩy từ phía này thì van mở và nước chảy; nước đẩy từ phía kia thì van đóng chặt. Nhưng van này hơi "nặng": phải có chênh lệch áp suất đủ lớn (cỡ nửa vôn) thì nó mới bật mở. Còn LED là van một chiều có gắn bóng đèn: nước chảy qua thì đèn sáng. Điểm quan trọng nhất của cả bài: khi van đã mở, nước chảy qua <em>rất dễ</em>, chỉ nhích áp suất thêm một chút là lưu lượng tăng vọt. Vì vậy bạn phải có một đoạn ống hẹp (điện trở) nối tiếp để khống chế lưu lượng.</p>
<p>Ba tình huống thật bạn sẽ gặp:</p>
<ul>
<li><strong>Lab ở trường (FPTU):</strong> bạn mượn bộ KIT Arduino ở thư viện. Trong hộp có LED đơn và điện trở; nếu KIT có LED RGB thì đó là loại nào (anode chung hay cathode chung) phải xem nhãn hoặc thử. Cắm LED ngược chiều thì thường không sáng; ở 3,3 V thường không sao, còn ở 5 V đã sát giới hạn điện áp ngược của LED (khoảng 5 V, nhất là LED xanh dương/trắng), nên vẫn phải cắm đúng cực và có điện trở. Cắm đúng chiều mà thiếu điện trở thì LED nóng lên và hỏng rất nhanh.</li>
<li><strong>Đồ án nhóm:</strong> cả nhóm làm hệ thống đèn báo (xanh, vàng, đỏ). Có người dùng 220 Ω cho đèn này, người khác dùng 1 kΩ cho đèn kia, độ sáng lệch nhau. Bài này cho bạn công thức để cả nhóm chọn cùng một lý do.</li>
<li><strong>Đi làm (OJT):</strong> người review sơ đồ luôn hỏi hai câu về diode: "LED này chạy mấy mA, tính ở trường hợp xấu nhất chưa?" và "nguồn vào có chống cắm ngược chưa?". Bạn nên có câu trả lời trước khi bị hỏi.</li>
</ul>
<p>↪ <strong>Đã học ở IOT102:</strong> bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">3.1 Định luật Ohm, breadboard và mạch đầu tiên</a> tính R = (5 − 2) / 0,02 = 150 Ω cho LED; bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Đọc hiểu linh kiện</a> nhắc chân dài là anode; bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">5.3 Làm mờ dần và pha màu LED RGB</a> nói LED RGB có bốn chân và anode chung thì logic bị đảo. Ở đây ta đi sâu: đường cong dòng–áp của diode ra sao, vì sao LED "tăng áp chút là dòng vọt", điện trở chọn thế nào khi có sai số và khi chỉ có nguồn 3,3 V, hai loại LED RGB ảnh hưởng mã ra sao, và diode chống cắm ngược nguồn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Diode</span><span class="lz-d">Van một chiều: dẫn khi anode cao hơn cathode khoảng 0,6–0,7 V (xấp xỉ), chặn khi ngược.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">LED</span><span class="lz-d">Diode phát sáng: cùng van đó, nhưng điện áp thuận phụ thuộc màu và dòng điều khiển độ sáng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điện trở hạn dòng</span><span class="lz-d">R = (Vnguồn − Vf) / If: biến "điện áp thừa" thành nhiệt, giữ dòng ở mức an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">LED RGB</span><span class="lz-d">Ba LED chung một chân: anode chung hay cathode chung quyết định chân điều khiển mức HIGH hay LOW mới sáng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chống cắm ngược</span><span class="lz-d">Diode (hoặc MOSFET) ở đầu nguồn: cắm đúng thì cho qua, cắm ngược thì khoá.</span></div>
</div>

<h3>1. Diode: van một chiều, và vì sao "0,7 V" chỉ là xấp xỉ</h3>
<p>Diode có hai chân. <strong>Anode</strong> (cực dương của diode, nơi dòng đi vào) và <strong>cathode</strong> (cực âm, nơi dòng đi ra). Ký hiệu trên sơ đồ là một mũi tên tam giác chỉ từ anode tới một vạch ngang ở phía cathode: mũi tên chỉ chiều dòng điện quy ước được phép đi (bài 1.1). Trên thân diode thật (loại hai đầu dây), <em>vạch in trên thân đánh dấu phía cathode</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Phân cực ngược</span><span class="lz-v">Cathode dương hơn anode. Gần như không có dòng (chỉ một dòng rò rất nhỏ, chương trình 01 mục D). Nếu điện áp ngược quá lớn, diode thường bị đánh thủng và hỏng (trừ diode zener được chế tạo để làm việc ở đó).</span></div>
<div class="lz-layer"><span class="lz-k">Thuận, chưa đủ áp</span><span class="lz-v">Anode dương hơn cathode nhưng dưới ngưỡng (khoảng nửa vôn với diode silic nhỏ): dòng còn rất bé. Van đang hé mở.</span></div>
<div class="lz-layer"><span class="lz-k">Thuận, đã dẫn</span><span class="lz-v">Qua ngưỡng, dòng tăng vọt theo hàm mũ; điện áp trên diode chỉ nhích thêm rất ít. Đây là chế độ làm việc của diode và LED.</span></div>
</div>
<p>Mô hình toán của diode lý tưởng (phương trình Shockley, đặt theo William Shockley, người cùng nhóm phát minh transistor ở bài 0.2) là: <code>I = Is × (exp(V / (n × Vt)) − 1)</code>. <code>Is</code> là dòng rò rất nhỏ, <code>n</code> là hệ số gần 1–2 tuỳ linh kiện, <code>Vt = kT/q</code> khoảng 25,85 mV ở 300 K (nhiệt độ phòng, xấp xỉ). <code>exp</code> là hàm mũ (số e luỹ thừa): mỗi lần V tăng một đoạn nhỏ cố định, dòng nhân lên một hệ số cố định. Chương trình 01 tính ra đường cong này. Hàm dùng chung cho cả bài:</p>
<pre><code class="language-c">#define K_B 1.380649e-23    // hằng số Boltzmann (J/K)
#define Q_E 1.602176634e-19 // điện tích electron (C)

// "điện áp nhiệt" Vt = kT/q, ở 300 K xấp xỉ 25,85 mV
double vt(double temp_k) { return K_B * temp_k / Q_E; }
// Dòng thuận khi đặt điện áp v lên diode (mô hình lý tưởng)
double diode_i(double v, double is, double n, double temp_k) { return is * (exp(v / (n * vt(temp_k))) - 1.0); }
// Ngược lại: điện áp cần có để dòng bằng i
double diode_v(double i, double is, double n, double temp_k) { return n * vt(temp_k) * log(i / is + 1.0); }</code></pre>
<p>Chạy với giả định <code>Is = 1e-12 A, n = 1, T = 300 K</code> (một diode silic nhỏ ví dụ, <em>không phải</em> số của một loại cụ thể). Đây là điện áp thuận Vf cần có để đạt từng mức dòng:</p>
<div class="out">== B. Forward voltage Vf needed for each current ==
I          Vf_V     step_mV
1 uA       0.357    -
10 uA      0.417    59.5
100 uA     0.476    59.5
1 mA       0.536    59.5
10 mA      0.595    59.5
100 mA     0.655    59.5
1 A        0.714    59.5</div>
<p>Hai điều đáng nhớ. Một: mỗi lần dòng nhân 10, Vf chỉ nhích thêm khoảng 59,5 mV (cột <code>step_mV</code>). Tức là từ 1 mA lên 1 A (gấp 1000 lần), Vf đi từ 0,536 V lên 0,714 V, chỉ hơn nhau chừng 0,18 V. Hai: đó là lý do người ta nói "diode sụt khoảng 0,6–0,7 V" mà không nói chính xác: con số đó chỉ đúng ở dòng cỡ 10 mA đến vài trăm mA của diode nhỏ. Diode thật còn có điện trở bên trong, nên ở dòng lớn Vf cao hơn mô hình; ở dòng bé Vf thấp hơn. Luôn đọc đồ thị Vf theo If trong datasheet (bảng thông số kỹ thuật, bài 2.5).</p>
<p>Nhìn ngược lại: cho trước điện áp, dòng ra sao?</p>
<div class="out">== C. Apply a voltage, see the current ==
V        I_mA           x_vs_previous_row
0.30     0.000110       -
0.40     0.005245       47.9
0.50     0.250975       47.9
0.60     12.010370      47.9
0.70     574.754569     47.9
0.80     27504.800183   47.9</div>
<p>Chiều ngược (mục D của chương trình 01): cùng mô hình nhưng với điện áp âm.</p>
<div class="out">== D. Reverse bias (ideal model): current is about -Is ==
V=-0.1 V -&gt; I=-9.791e-13 A
V=-1.0 V -&gt; I=-1.000e-12 A
V=-5.0 V -&gt; I=-1.000e-12 A
(real diodes leak more and break down at a large enough reverse voltage - see the datasheet)</div>
<p>Dòng ngược giữ ở khoảng −Is = −1 pA (10<sup>-12</sup> A) dù điện áp ngược lớn đến đâu trong mô hình, nhỏ hơn dòng thuận 1 A một nghìn tỉ lần; diode thật rò nhiều hơn và bị đánh thủng khi điện áp ngược đủ lớn.</p>
<p>Mỗi 0,1 V thêm, dòng nhân lên 47,9 lần (cột cuối). Ở 0,3 V dòng chỉ 0,00011 mA; ở 0,8 V là hàng chục ampe (mô hình), tức là nếu bạn đặt thẳng điện áp lên diode, chỉ cần sai 0,1 V là dòng lệch gần 50 lần. Ý này quyết định cả thiết kế mạch LED ở các mục sau: <strong>không bao giờ điều khiển diode bằng một nguồn điện áp cố định mà không có thứ gì hạn dòng</strong>.</p>
<div class="callout ok"><p><strong>Bên trong diode, tóm tắt 3 câu.</strong> Diode là hai lớp silic được pha tạp khác nhau ghép sát nhau (loại p và loại n), chỗ tiếp giáp là "tiếp giáp PN". Ở chiều ngược, chỗ đó thành một vùng gần như không có hạt tải điện nên không dẫn; ở chiều thuận, điện áp đủ lớn đẩy hạt tải qua tiếp giáp nên dẫn. Chi tiết (electron, lỗ trống, vùng nghèo) sẽ học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">bài 3.2</a>; bài này dùng diode như hộp đen có đường cong ở trên.</p></div>
<div class="callout ok"><p><strong>Một con số để nhớ.</strong> Nhớ <strong>khoảng 0,6–0,7 V</strong> cho diode silic nhỏ ở dòng vài mA đến vài trăm mA. Dưới khoảng 0,5 V coi như chưa dẫn (ở vài µA diode chỉ sụt ~0,4 V, nhưng khi đó dòng quá bé nên không đáng kể).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "diode luôn sụt 0,7 V".</strong> Con số 0,7 V là quy ước cho diode silic thường ở dòng vừa. Diode Schottky sụt ít hơn rõ rệt (trong bài ta giả định 0,3 V để tính ví dụ), LED sụt khoảng 1,8–3,3 V tuỳ màu, diode nhỏ ở dòng vài µA sụt chỉ khoảng 0,4 V. Khi tính mạch quan trọng, lấy Vf từ datasheet đúng ở dòng làm việc của bạn, đừng lấy 0,7 V theo phản xạ.</p></div>

<h3>2. LED: diode phát sáng, bên trong và vì sao nó "điều khiển bằng dòng"</h3>
<p><strong>LED</strong> viết tắt của Light Emitting Diode (diode phát quang). Dòng thuận làm electron và lỗ trống gặp nhau trong chip, và phần năng lượng giải phóng ra thành ánh sáng. Vì cùng nguyên lý với diode, LED cũng chỉ dẫn một chiều và cũng có đường cong dòng–áp dạng mũ. Màu ánh sáng do <em>vật liệu bán dẫn của chip</em> quyết định, không phải do vỏ nhựa (vỏ chỉ là thấu kính, có thể nhuộm màu). Ánh sáng có bước sóng ngắn hơn (xanh dương, trắng) cần điện áp thuận cao hơn ánh sáng đỏ vì mỗi hạt ánh sáng mang năng lượng lớn hơn; phần lý thuyết này nằm ở bài 3.2.</p>
<p>Cấu tạo một LED 5 mm thường gặp (xem hình nếu có, nếu không thì đọc bảng dưới đây):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vỏ epoxy trong suốt</span><span class="lz-v">Hình vòm, làm thấu kính; có thể nhuộm hoặc làm mờ để toả sáng đều. Mép vỏ có một cạnh phẳng bên phía cathode.</span></div>
<div class="lz-layer"><span class="lz-k">Chip LED (die)</span><span class="lz-v">Mảnh bán dẫn rất nhỏ, kích thước cỡ phần mười milimét, là nơi phát sáng. Với phần lớn LED trắng, chip phát ánh sáng xanh dương và một lớp bột phát quang (phosphor) đổi một phần thành vàng; mắt thấy hỗn hợp là trắng.</span></div>
<div class="lz-layer"><span class="lz-k">Chén phản xạ và dây nối</span><span class="lz-v">Chip nằm trong một chén kim loại nhỏ ở đầu một chân (thường là cathode, nên bên trong chân đó "to" hơn); một sợi dây rất mảnh nối mặt trên chip sang chân kia (anode).</span></div>
<div class="lz-layer"><span class="lz-k">Hai chân</span><span class="lz-v">Chân dài là anode (+), chân ngắn là cathode (−) trên LED mới chưa cắt chân; cạnh phẳng ở vành vỏ cho biết phía cathode. Hai dấu hiệu này đã nói ở IOT102 bài 3.2.</span></div>
</div>
<div class="note-ct"><p><strong>Chuyện có thật.</strong> LED đỏ nhìn thấy được dùng thực tế đầu tiên do Nick Holonyak chế tạo ở General Electric năm 1962. Mãi tới thập niên 1990 mới có LED xanh dương sáng đủ dùng, và Giải Nobel Vật lý 2014 trao cho Isamu Akasaki, Hiroshi Amano và Shuji Nakamura vì LED xanh dương hiệu suất cao, thứ làm cho đèn LED trắng tiết kiệm điện ra đời (nguồn: thông cáo Giải Nobel Vật lý 2014 trên nobelprize.org, link ở cuối bài).</p></div>
<p>Bảng "điện áp thuận Vf" thường gặp (<em>ví dụ điển hình ở khoảng 10 mA, dùng để tính trong bài; con LED trong tay bạn có thể khác, hãy đọc datasheet hoặc đo</em>):</p>
<table>
  <thead><tr><th>Màu LED</th><th>Vf ví dụ</th><th>Ghi chú</th></tr></thead>
  <tbody>
    <tr><td>Đỏ</td><td>2,0 V</td><td>Vf thấp nhất trong nhóm LED nhìn thấy; dễ chạy bằng nguồn 3,3 V</td></tr>
    <tr><td>Vàng</td><td>2,1 V</td><td>Gần đỏ</td></tr>
    <tr><td>Xanh lá</td><td>2,2 V</td><td>Một số loại xanh lá hiện đại có Vf cao hơn, gần 3 V</td></tr>
    <tr><td>Xanh dương</td><td>3,0 V</td><td>Sát nguồn 3,3 V: dễ gặp lỗi ở mục 4</td></tr>
    <tr><td>Trắng</td><td>3,0 V</td><td>Thường là chip xanh dương cộng phosphor nên Vf giống xanh dương</td></tr>
  </tbody>
</table>
<p>Vì sao LED "nghe lời dòng, không nghe lời áp"? Vì đường cong là hàm mũ giống diode. Chương trình 02 dựng mô hình LED đỏ: lấy điểm 2,0 V tại 10 mA, giả định hệ số <code>n = 2</code> (LED thường có n lớn hơn diode chỉnh lưu; đây là giả định ví dụ). Hàm suy <code>Is</code> từ một điểm đo:</p>
<pre><code class="language-c">#define K_B 1.380649e-23
#define Q_E 1.602176634e-19
double vt(double temp_k) { return K_B * temp_k / Q_E; }
// Mô hình LED: dạng Shockley, suy Is từ một điểm đo (vf_ref tại if_ref)
double led_is(double vf_ref, double if_ref, double n, double t) { return if_ref / (exp(vf_ref / (n * vt(t))) - 1.0); }
double led_i(double v, double is, double n, double t) { return is * (exp(v / (n * vt(t))) - 1.0); }
double led_v(double i, double is, double n, double t) { return n * vt(t) * log(i / is + 1.0); }</code></pre>
<p>Chạy xem điều gì xảy ra khi chỉ nhích điện áp đặt lên LED đỏ:</p>
<div class="out">== A. Red LED (assumed: 2.0 V at 10 mA, n=2): raise the voltage a little ==
V        I_mA       x_vs_10mA
1.80     0.21       0.02
1.90     1.45       0.14
2.00     10.00      1.00
2.10     69.18      6.92
2.20     478.55     47.85
2.30     3310.47    331.05</div>
<p>Đọc kỹ: nhích từ 2,0 V lên 2,1 V (chỉ 0,1 V) dòng đã gấp gần 7 lần; lên 2,3 V thì gấp hơn 331 lần so với 10 mA. Ngược lại, giảm xuống 1,8 V thì dòng chỉ còn 0,21 mA. Còn đây là cùng 2,0 V đặt lên một LED đỏ và một LED xanh dương (Vf 3,0 V tại 10 mA), và điện áp LED đỏ cần cho từng mức dòng:</p>
<div class="out">== B. Same 2.0 V applied to a red and a blue LED ==
red : I = 10.00 mA
blue: I = 3.98e-08 mA (practically dark)</div>
<div class="out">== D. Voltage the red LED needs for various currents ==
I=  1.0 mA -&gt; Vf=1.881 V
I=  5.0 mA -&gt; Vf=1.964 V
I= 10.0 mA -&gt; Vf=2.000 V
I= 20.0 mA -&gt; Vf=2.036 V</div>
<p>Hai điều rút ra. Một: LED xanh dương ở 2,0 V gần như tối hẳn, vì chưa tới ngưỡng của nó; cùng một nguồn 2,0 V mà hai LED cư xử như hai thế giới. Hai: LED đỏ cần 1,88 V cho 1 mA nhưng chỉ 2,04 V cho 20 mA: <em>dòng gấp 20 lần mà điện áp chỉ hơn 0,15 V</em>. Điện áp gần như "đóng băng" quanh Vf, nên cái thực sự quyết định dòng là phần điện áp còn lại đặt lên điện trở nối tiếp.</p>
<p><strong>"Nếu bỏ điện trở thì sao?"</strong> Cắm LED thẳng vào 5 V: nguồn cố đẩy dòng qua một thứ gần như không cản nữa (khi đã qua Vf). Mô hình cho ra con số vô nghĩa vật lý (mục C trong chương trình 02 in 1,6e+23 A cho 5 V, vì mô hình bỏ qua điện trở của dây, của chip và giới hạn của nguồn), nhưng ý nghĩa thì rõ: dòng thực sự bị giới hạn bởi những thứ không được thiết kế để chịu nó, và chip LED quá nhiệt rồi hỏng trong thời gian rất ngắn. Chân vi điều khiển cũng có giới hạn dòng, nên nó cũng có thể hỏng theo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — LED không có điện trở "chạy được vài giây rồi tắt".</strong> Một LED vừa cắm thẳng vào nguồn có thể sáng chói một lúc, khiến bạn tưởng ổn. Nhưng nó đã bị quá dòng; có khi sáng yếu hẳn đi hoặc chết hẳn sau đó. Với pin cúc áo cỡ 3 V có điện trở trong lớn, LED đỏ đôi khi sống được (chính điện trở trong của pin là điện trở hạn dòng!), nên mẹo "pin cúc áo cắm thẳng" ở các video không áp dụng cho nguồn 5 V hay 3,3 V của board. Luôn có điện trở nối tiếp.</p></div>

<h3>3. Tính điện trở hạn dòng, từng bước</h3>
<p>Điện trở hạn dòng (current-limiting resistor) nối tiếp với LED. Dòng đi qua LED và điện trở là một (bài 1.3: nối tiếp thì dùng chung một dòng). Điện áp nguồn bị chia: LED giữ lại khoảng <code>Vf</code>, phần còn lại <code>Vnguồn − Vf</code> rơi lên điện trở. Áp dụng định luật Ohm (bài 1.2) cho điện trở: <code>R = (Vnguồn − Vf) / If</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chọn dòng If</span><span class="lz-d">Đọc dòng thuận tối đa trong datasheet LED, chọn thấp hơn nhiều. Đèn báo thông thường 5–10 mA đã đủ nhìn rõ ở phần lớn LED hiện đại; không cần tối đa.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Lấy Vf</span><span class="lz-d">Vf của LED tại dòng đó (bảng trên hoặc datasheet).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tính R</span><span class="lz-d">R = (Vnguồn − Vf) / If.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chọn E12 không nhỏ hơn</span><span class="lz-d">Lấy giá trị tiêu chuẩn gần nhất mà không nhỏ hơn R (bài 2.1), để dòng không vượt mức muốn.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Dòng thật = (Vnguồn − Vf) / R_E12; công suất trên R = I² × R có nhỏ hơn định mức (¼ W)? Dòng có dưới giới hạn chân?</span></div>
</div>
<p>Chương trình 03 làm đúng năm bước này. Hai hàm đầu là toàn bộ phép tính:</p>
<pre><code class="language-c">// Công thức nhanh: R = (Vnguồn - Vf) / If
double led_resistor(double vs, double vf, double if_a) { return (vs - vf) / if_a; }

// Dãy E12 (mỗi decade có 12 giá trị): chọn giá trị TIÊU CHUẨN GẦN NHẤT MÀ KHÔNG NHỎ HƠN R (dòng không vượt mức muốn)
double e12_at_least(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double decade = pow(10.0, floor(log10(r)));
  for (int pass = 0; pass &lt; 2; pass++)
    for (int k = 0; k &lt; 12; k++) {
      double c = e12[k] * decade * (pass ? 10.0 : 1.0);
      if (c &gt;= r * 0.9999) return c;
    }
  return r;
}</code></pre>
<p>Hàm <code>e12_at_least</code> dùng vòng lặp: <code>static const double e12[] = {…}</code> là mảng 12 giá trị cố định (chỉ khởi tạo một lần); <code>pow(10, floor(log10(r)))</code> tìm "hàng" (decade: mỗi khoảng nhân 10, như từ 100 đến 1000) của r: r = 300 thì hàng là 100, nên thử 100, 120, 150, … tới 330. Hàm thứ ba kiểm lại bằng mô hình LED ở mục 2 (chia đôi để tìm dòng thoả <code>Vnguồn − I×R = Vf(I)</code>).</p>
<p><strong>Chia đôi bằng tay (có thể bỏ qua).</strong> Bài toán: LED đỏ nối tiếp điện trở 330 Ω trên 5 V; điện áp V đặt lên LED là bao nhiêu? V đúng là V làm dòng LED nhận bằng dòng điện trở cấp. Đoán, so sánh, rồi chia đôi khoảng tìm:</p>
<table>
  <thead><tr><th>Thử V đặt lên LED</th><th>Dòng LED (mô hình)</th><th>Dòng điện trở (5 − V) / 330</th><th>Kết luận</th></tr></thead>
  <tbody>
    <tr><td>1,90 V</td><td>1,45 mA</td><td>9,39 mA</td><td>LED nhận ít hơn điện trở cấp → V còn thấp, tăng lên</td></tr>
    <tr><td>2,00 V</td><td>10,00 mA</td><td>9,09 mA</td><td>LED đòi nhiều hơn điện trở cấp → V quá cao, giảm xuống</td></tr>
    <tr><td>1,95 V (giữa)</td><td>3,80 mA</td><td>9,24 mA</td><td>Vẫn còn thấp → đáp án nằm giữa 1,95 và 2,00 V</td></tr>
  </tbody>
</table>
<p>Cứ chia đôi tiếp (1,975 V, 1,9875 V, …), sau vài chục lần V dừng ở khoảng 1,99 V với dòng khoảng 9,1 mA ở cả hai. Mã dưới đây lặp 200 lần, nhiều hơn cần thiết rất nhiều. <code>exp</code> và <code>log</code> chỉ nằm trong mô hình LED ở mục 2 (e<sup>x</sup> và hàm ngược). <strong>Bạn chỉ cần hiểu bảng kết quả ngay sau đó; đọc mã sau cũng được.</strong></p>
<p>Đây là mã (<code>led_current_model</code>):</p>
<pre><code class="language-c">// Kiểm lại bằng mô hình: tìm dòng I sao cho Vs - I*R = Vf(I) (chia đôi)
double led_current_model(double vs, double r, double vf_ref, double if_ref) {
  const double n = 2.0, t = 300.0, is = led_is(vf_ref, if_ref, n, t);
  double lo = 1e-12, hi = vs / r;
  for (int k = 0; k &lt; 200; k++) {
    double mid = 0.5 * (lo + hi);
    if (vs - mid * r - led_v(mid, is, n, t) &gt; 0.0) lo = mid; else hi = mid;
  }
  return 0.5 * (lo + hi);
}</code></pre>
<p>Kết quả cho dòng muốn là 10 mA, Vf theo bảng ví dụ ở mục 2:</p>
<div class="out">== A. Supply 5.0 V, target current 10 mA ==
colour  Vf    R_calc    R_E12    I_quick_mA  I_model_mA  P_R_mW
red     2.0   300.0     330      9.09        9.11        27.4
yellow  2.1   290.0     330      8.79        8.81        25.6
green   2.2   280.0     330      8.48        8.51        23.9
blue    3.0   200.0     220      9.09        9.11        18.3
white   3.0   200.0     220      9.09        9.11        18.3

== B. Supply 3.3 V, target current 10 mA ==
colour  Vf    R_calc    R_E12    I_quick_mA  I_model_mA  P_R_mW
red     2.0   130.0     150      8.67        8.71        11.4
yellow  2.1   120.0     120      10.00       10.00       12.0
green   2.2   110.0     120      9.17        9.20        10.2
blue    3.0   30.0      33       9.09        9.22        2.8
white   3.0   30.0      33       9.09        9.22        2.8</div>
<p>Cách đọc bảng. <code>R_calc</code> là R tính chính xác; <code>R_E12</code> là giá trị mua được; <code>I_quick_mA</code> là dòng tính nhanh bằng công thức; <code>I_model_mA</code> là dòng giải bằng mô hình LED có tính đến việc Vf nhích theo dòng; <code>P_R_mW</code> là nhiệt toả ra trên điện trở, theo mili-oát. Hai cột dòng gần như trùng nhau (9,09 so với 9,11 mA ở LED đỏ 5 V), nghĩa là <em>công thức nhanh đủ tốt</em> khi nguồn cao hơn Vf nhiều. Chúng lệch nhau dần khi hiệu Vnguồn − Vf nhỏ (hàng xanh dương ở 3,3 V: 9,09 so với 9,22 mA). Nhiệt trên điện trở cỡ vài chục mW so với định mức ¼ W = 250 mW: rất mát. Dòng 9,09 mA cũng thấp hơn nhiều giới hạn khuyến nghị 20 mA của một chân Arduino UNO (docs.arduino.cc và datasheet ATmega328P; giới hạn tuyệt đối mỗi chân là 40 mA, không dùng làm mức làm việc).</p>
<p>Còn nếu cả nhóm đều dùng một điện trở 220 Ω (như hầu hết lab IOT102) cho mọi màu thì dòng thật như sau:</p>
<div class="out">== C. Same 220 ohm resistor for every colour (checked with the model) ==
colour  I_5V_mA      I_3V3_mA
red     13.56        6.03
yellow  13.12        5.59
green   12.67        5.16
blue    9.11         1.77
white   9.11         1.77</div>
<p>Với nguồn 5 V, 220 Ω cho dòng từ 9 đến 14 mA ở mọi màu: nằm dưới 20 mA nên an toàn, đó là lý do nó thành "con số thần kỳ" của lab. Với nguồn 3,3 V thì dòng xuống 1,8–6 mA: vẫn sáng nhưng yếu hơn rõ, nhất là LED xanh dương và trắng. Bạn không cần nhớ bảng; chỉ cần nhớ: <strong>đổi nguồn hoặc đổi màu LED thì tính lại R</strong>.</p>
<div class="callout ok"><p><strong>Mẹo tính nhẩm.</strong> Nguồn 5 V, LED đỏ, 10 mA: (5 − 2) / 0,01 = 300 Ω, chọn 330 Ω. Nguồn 3,3 V, LED đỏ: (3,3 − 2) / 0,01 = 130 Ω, chọn 150 Ω. Nếu không có sẵn đúng giá trị, <em>chọn lớn hơn</em> (dòng nhỏ hơn, LED mờ hơn một chút) chứ đừng chọn nhỏ hơn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn điện trở nhỏ hơn R tính được cho "sáng hơn".</strong> LED sáng thêm một chút khi tăng dòng, nhưng mắt người cảm nhận độ sáng không tăng theo tỉ lệ thẳng với dòng: dòng gấp đôi chỉ thấy sáng hơn một ít, còn nhiệt và tuổi thọ thì chịu thiệt thật. Muốn đèn rất sáng thì dùng LED công suất lớn qua transistor hoặc MOSFET (bài 3.3, 3.4), đừng ép chân vi điều khiển.</p></div>

<h3>4. Trường hợp xấu nhất: nguồn, Vf và điện trở đều có sai số</h3>
<p>Ở mục 3 ta coi nguồn chính xác 5,00 V và LED có Vf đúng bảng. Thực tế: nguồn USB có thể lệch vài phần trăm, điện trở có sai số ±5% (vạch vàng) hoặc ±1% (bài 2.1), và Vf của <em>hai LED cùng loại</em> có thể khác nhau (cỡ vài phần mười vôn giữa các lô). Kỹ sư tính ở trường hợp xấu nhất: dòng nhỏ nhất khi nguồn thấp, Vf cao, R cao; dòng lớn nhất khi ngược lại. Chương trình 04:</p>
<pre><code class="language-c">typedef struct { const char *name; double vs, vs_tol, vf_lo, vf_nom, vf_hi, r, r_tol; } Case;

static double i_mA(double vs, double vf, double r) { double i = (vs - vf) / r; return i &gt; 0.0 ? i * 1e3 : 0.0; }

// Lấy trường hợp xấu nhất: dòng nhỏ nhất = nguồn thấp + Vf cao + R cao; lớn nhất là ngược lại
void spread(const Case *c, double *lo, double *nom, double *hi) {
  *lo  = i_mA(c-&gt;vs * (1.0 - c-&gt;vs_tol), c-&gt;vf_hi,  c-&gt;r * (1.0 + c-&gt;r_tol));
  *nom = i_mA(c-&gt;vs,                     c-&gt;vf_nom, c-&gt;r);
  *hi  = i_mA(c-&gt;vs * (1.0 + c-&gt;vs_tol), c-&gt;vf_lo,  c-&gt;r * (1.0 - c-&gt;r_tol));
}</code></pre>
<p><code>typedef struct { … } Case;</code> gom nhiều số thành một "bản ghi" tên <code>Case</code> (như một hàng của bảng); <code>c-&gt;vs</code> đọc trường <code>vs</code> của bản ghi mà con trỏ <code>c</code> đang trỏ tới. Hàm <code>spread</code> trả ba kết quả qua ba con trỏ <code>*lo, *nom, *hi</code>: gán <code>*lo = …</code> nghĩa là ghi giá trị vào biến của nơi gọi hàm. Với giả định ví dụ: nguồn ±5%, điện trở ±5%, Vf lệch ±0,2 V quanh giá trị bảng:</p>
<div class="out">== Current spread in mA (assumed: supply +-5%, R +-5%, Vf +-0.2 V) ==
case                     min      nominal  max      max/min
red   on 5.0 V, R=330    7.36     9.09     11.00    1.5
red   on 3.3 V, R=150    5.94     8.67     11.68    2.0
blue  on 5.0 V, R=220    6.71     9.09     11.72    1.7
blue  on 3.3 V, R=33     0.00     9.09     21.21    min is 0: some units stay dark</div>
<p>Đọc dòng cuối cùng cho kỹ: LED xanh dương trên 3,3 V với điện trở 33 Ω. Giá trị danh định cho 9,09 mA đẹp, nhưng ở trường hợp xấu (nguồn thấp 5%, Vf cao 0,2 V) điện áp nguồn không còn lớn hơn Vf: một số con không sáng, còn con "may mắn" có dòng 21 mA, đúng bằng mức nên tránh. Dòng lớn nhất gấp hơn 2 lần danh định, nhỏ nhất là 0. Đây là một lỗi rất thật: <strong>LED xanh dương hoặc trắng nối trực tiếp với nguồn 3,3 V qua điện trở nhỏ là thiết kế "sống sát mép"</strong>, vì phần điện áp để điện trở "hấp thụ" quá nhỏ (chỉ khoảng 0,3 V) mà sai số lại cùng cỡ đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — LED xanh/trắng trên ESP32 3,3 V "lúc sáng lúc không".</strong> Cùng một mã, ba con LED xanh dương trên ba board cho ba độ sáng khác nhau, có con tối đen. Nguyên nhân thường không phải mã mà là thiếu "độ dư điện áp". Cách xử lý: đẩy LED bằng nguồn 5 V qua transistor/MOSFET (bài 3.3, 3.4), hoặc chọn LED có Vf thấp hơn (đỏ, vàng), hoặc dùng mạch nguồn dòng không đổi chuyên dụng khi cần độ sáng đồng đều. Cũng lưu ý giới hạn 20/40 mA của ATmega328P ở mục 5 không áp dụng cho ESP32: mỗi chân GPIO của ESP32 có giới hạn dòng riêng trong datasheet Espressif, mức khuyến nghị thấp hơn mức tuyệt đối và khác nhau giữa các dòng chip. Hãy giữ đèn báo ở 10 mA trở xuống và tra datasheet của chip bạn đang dùng. Cũng cần nhớ chân GPIO mức HIGH của vi điều khiển thường hơi thấp hơn điện áp nguồn khi có tải (datasheet có bảng điện áp ra mức cao); với nguồn 3,3 V và LED xanh thì mức hụt này làm dòng giảm thêm.</p></div>

<h3>5. Nhiều LED: song song hay nối tiếp</h3>
<p><strong>Nối tiếp</strong> (một dây, LED sau LED): dòng giống nhau ở mọi LED (bài 1.3), điện áp thuận cộng dồn. Hai LED đỏ nối tiếp cần ít nhất 2 × 2,0 = 4,0 V, nên ổn trên nguồn 5 V nhưng không sáng trên 3,3 V. Ưu điểm: một điện trở, một dòng. <strong>Song song</strong>: mỗi LED một nhánh. Thoạt nhìn có vẻ cho chung một điện trở cho tiện, nhưng đây là bẫy kinh điển: hai LED nối song song dùng chung điện trở thì dòng <em>không chia đều</em>, vì đường cong dòng–áp là hàm mũ (mục 1). Chương trình 05 giải bài toán này bằng chia đôi (phần mã dưới đây có cả hàm có điện trở riêng, <code>own_resistor_current</code>, chính là phép chia đôi như bảng ở mục 3, và hàm dùng chung điện trở, <code>shared_resistor</code>, làm giống vậy nhưng so với <em>tổng</em> dòng của hai LED; bạn có thể đọc bảng kết quả trước, mã để sau; <code>double *ia</code> là con trỏ để hàm ghi kết quả ra ngoài, như ở mục 4):</p>
<pre><code class="language-c">// Dòng qua một LED + điện trở riêng của nó (chia đôi tìm dòng)
static double own_resistor_current(double vs, double r, double is, double n, double t) {
  double lo = 0.0, hi = vs;                       // điện áp trên LED
  for (int k = 0; k &lt; 200; k++) {
    double v = 0.5 * (lo + hi);
    if ((vs - v) / r - led_i(v, is, n, t) &gt; 0.0) lo = v; else hi = v;
  }
  return (vs - lo) / r;
}
// Hai LED song song, MỘT điện trở chung r: tìm điện áp nút chung rồi tính dòng từng nhánh
static void shared_resistor(double vs, double r, double is_a, double is_b, double n, double t, double *ia, double *ib) {
  double lo = 0.0, hi = vs;
  for (int k = 0; k &lt; 200; k++) {
    double v = 0.5 * (lo + hi);
    if ((vs - v) / r - led_i(v, is_a, n, t) - led_i(v, is_b, n, t) &gt; 0.0) lo = v; else hi = v;
  }
  *ia = led_i(lo, is_a, n, t); *ib = led_i(lo, is_b, n, t);
}</code></pre>
<div class="out">== A. ONE shared 150 ohm for two red LEDs on 5 V (assumed Vf 1.9 V and 2.1 V) ==
LED A: 20.01 mA
LED B: 0.42 mA
A/B   : 47.9 times

== B. EACH LED has its own 330 ohm ==
LED A: 9.40 mA
LED B: 8.81 mA
A/B   : 1.07 times

== C. Two red LEDs in SERIES (Vf about 2.0 V each) ==
supply 5.0 V: room for the resistor = 1.0 V -&gt; R = 100 ohm for 10 mA, same current in both LEDs
supply 3.3 V: 2 x 2.0 V = 4.0 V needs more than the supply: LEDs stay dark</div>
<p>Với giả định hai LED đỏ cùng lô nhưng Vf lệch 0,2 V (1,9 V và 2,1 V): dùng chung một điện trở 150 Ω, LED A hút 20 mA còn LED B chỉ 0,42 mA, tức là chênh gần 48 lần, chính là hệ số của mỗi 0,2 V trong mô hình. Độ lệch 0,2 V là giả định mạnh và thực tế cùng lô thường lệch ít hơn, nhưng ví dụ cho thấy cơ chế: một chút lệch nhỏ bị đường cong mũ khuếch đại. Cho mỗi LED một điện trở riêng 330 Ω thì dòng lệch chỉ 1,07 lần (9,40 và 8,81 mA). Đồng thời LED A một mình ôm 20 mA gần giới hạn khuyến nghị của một chân.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tiết kiệm" một điện trở cho nhiều LED song song.</strong> Kết quả: con LED có Vf thấp nhất ôm gần hết dòng, quá nóng rồi chết; chết xong thì dòng chảy sang con tiếp theo, và chúng có thể lần lượt chết theo kiểu domino. Luôn một điện trở cho mỗi nhánh LED (hoặc nối tiếp tất cả).</p></div>
<p>Về tổng dòng: datasheet ATmega328P ghi mỗi chân tối đa tuyệt đối 40 mA và dòng qua các chân VCC/GND tối đa 200 mA, và còn có giới hạn theo nhóm cổng (đọc mục "Electrical Characteristics"). Nên với đèn báo, 8 LED × 10 mA = 80 mA là vừa phải; 8 LED × 20 mA = 160 mA thì sát giới hạn tổng và phải cân nhắc. Khi cần nhiều LED sáng mạnh hoặc dải LED, dùng transistor/MOSFET (bài 3.3, 3.4) và nguồn riêng (bài 1.4).</p>

<h3>6. Bên trong chip: chân GPIO bật LED bằng thanh ghi thế nào</h3>
<p>Khi bạn viết <code>digitalWrite(13, HIGH)</code> trên Arduino UNO, bản chất là chip đặt một bit lên 1. Chân 13 của UNO chính là chân PB5 của ATmega328P (bit 5 của "cổng B"). Mỗi cổng có hai thanh ghi quan trọng nhất cho việc này (bài 5.2 sẽ dạy kỹ): <code>DDRB</code> (hướng: bit 1 = ngõ ra, 0 = ngõ vào) và <code>PORTB</code> (mức: bit 1 = ra mức HIGH, 0 = ra mức LOW khi đã là ngõ ra). Phía trong chân, khi ở chế độ ngõ ra, có một transistor nối chân lên VCC (cho mức HIGH) và một transistor nối chân xuống GND (cho mức LOW), như cổng CMOS bài 3.5.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cách 1</span><span class="lz-t">Chân "cấp dòng" (source)</span><span class="lz-d">Chân → điện trở → anode LED, cathode → GND. Chân HIGH thì dòng đi từ chip ra LED. LED sáng khi bit PORT = 1.</span></div>
<div class="lz-step"><span class="lz-k">Cách 2</span><span class="lz-t">Chân "hút dòng" (sink)</span><span class="lz-d">+5 V → anode LED, cathode → điện trở → chân. Chân LOW thì dòng đi từ nguồn qua LED vào chip. LED sáng khi bit PORT = 0.</span></div>
</div>
<p>Cả hai cách đều đúng. Với nhiều chip, khả năng hút dòng và cấp dòng của chân không bằng nhau, và LED anode chung (mục 7) bắt buộc kiểu "hút dòng" nên bạn sẽ gặp cả hai. Chương trình 08 mô phỏng bằng thanh ghi "giả" (biến thường) nhưng dùng cú pháp giống hệt mã AVR thật; đọc được cả cú pháp bit lẫn logic active-low:</p>
<pre><code class="language-c">// "Thanh ghi giả": trên AVR thật các biến này nằm ở địa chỉ cố định (PORTB, DDRB)
volatile uint8_t DDRB = 0, PORTB = 0;

#define LED_SOURCE_PIN 5   // PB5 = chân 13 của UNO: chân -&gt; điện trở -&gt; LED -&gt; GND (cathode về mass)
#define LED_SINK_PIN   4   // PB4 = chân 12 của UNO: 5V -&gt; LED -&gt; điện trở -&gt; chân (anode về +5V)

// Một hàm dùng cho cả hai kiểu nối: active_low = true khi LED sáng lúc chân ở mức THẤP
void led_set(uint8_t bit, bool on, bool active_low) {
  bool level_high = active_low ? !on : on;
  if (level_high) PORTB |= (uint8_t)(1u &lt;&lt; bit);        // đặt bit lên 1
  else            PORTB &amp;= (uint8_t)~(1u &lt;&lt; bit);       // xoá bit về 0
}</code></pre>
<p>Giải thích cú pháp, mỗi thứ hai ba dòng: <code>volatile uint8_t</code> là số nguyên 8 bit không dấu mà trình biên dịch <em>không</em> được tự ý bỏ qua hay gộp các lần đọc/ghi (với thanh ghi thật, giá trị đổi bởi phần cứng; bài 6.1). <code>1u &lt;&lt; bit</code> dịch số 1 sang trái <code>bit</code> vị trí: <code>1u &lt;&lt; 5</code> = 0b00100000. <code>PORTB |= mặt_nạ</code> đặt các bit có trong mặt nạ lên 1 và không đụng bit khác (OR). <code>PORTB &amp;= ~mặt_nạ</code> xoá các bit đó về 0 (dấu <code>~</code> đảo từng bit của mặt nạ rồi AND). <code>PORTB ^= mặt_nạ</code> đảo các bit đó (XOR). Chi tiết ở bài 5.3.</p>
<div class="out">== LED on PB5 (source, active HIGH) and PB4 (sink, active LOW) ==
reset state                        DDRB=00000000  PORTB=00000000
sink LED off (PB4 HIGH first)      DDRB=00000000  PORTB=00010000
both pins set as outputs           DDRB=00110000  PORTB=00010000
source LED on (PB5 HIGH)           DDRB=00110000  PORTB=00110000
sink LED on (PB4 LOW)              DDRB=00110000  PORTB=00100000
source LED off (PB5 LOW)           DDRB=00110000  PORTB=00000000
toggle PB5 with XOR                DDRB=00110000  PORTB=00100000
toggle PB5 again                   DDRB=00110000  PORTB=00000000</div>
<p>Đọc từ trên xuống: lúc đầu cả hai thanh ghi bằng 0, tức là mọi chân là ngõ vào. Với LED "hút dòng" ở PB4, việc đầu tiên là <em>ghi mức HIGH vào bit 4 của PORTB để tắt nó, trước khi biến chân thành ngõ ra</em>. Lý do: nếu bạn đặt <code>DDRB</code> trước, chân thành ngõ ra với <code>PORTB</code> còn bằng 0, tức mức LOW, và LED anode chung sáng lên ngay một thoáng lúc khởi động (với tải nguy hiểm như relay thì thoáng đó đủ gây hại; mẹo này đã gặp ở bài 2.3). Khi chân còn là ngõ vào, ghi 1 vào <code>PORTB</code> chỉ bật điện trở kéo lên yếu, nên LED vẫn tắt. Sau đó <code>DDRB</code> bit 5 và 4 lên 1 (ngõ ra), rồi bật LED PB5 bằng bit 5 = 1 và bật LED PB4 bằng bit 4 = 0 (ngược). Hai dòng cuối dùng XOR để đảo một bit, cách nhấp nháy quen thuộc.</p>
<div class="callout warn"><p><strong>Mức HIGH của chân không đúng bằng điện áp nguồn khi có tải.</strong> Chân là hai transistor nhỏ có điện trở bên trong, nên khi đẩy dòng ra LED thì chân hụt đi một chút so với VCC; đọc bảng "DC Characteristics" trong datasheet (hàng VOH/VOL) để biết con số cho chip của bạn. Mức hụt này nhỏ ở 5 V nhưng đáng kể khi LED xanh dương chạy ở 3,3 V.</p></div>

<h3>7. LED RGB: anode chung hay cathode chung</h3>
<p>LED RGB gồm ba chip LED nhỏ (đỏ Red, lục Green, lam Blue) nhét chung một vỏ. Ba chip dùng chung <em>một</em> chân để tiết kiệm chân, nên có bốn chân. Có hai cách chung:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cathode chung</span><span class="lz-t">Chân chung nối GND</span><span class="lz-d">Mỗi màu: chân vi điều khiển → điện trở → chân màu. Chân HIGH thì màu đó sáng; analogWrite(255) là sáng hết. Giống LED thường, không đảo.</span></div>
<div class="lz-step"><span class="lz-k">Anode chung</span><span class="lz-t">Chân chung nối +V (5 V hoặc 3,3 V)</span><span class="lz-d">Mỗi màu: chân màu → điện trở → chân vi điều khiển. Chân LOW thì màu sáng; analogWrite(0) là sáng hết. Logic bị đảo.</span></div>
</div>
<p>Cách phân biệt: xem nhãn/datasheet nhà bán; chân dài nhất là chân chung (thứ tự phổ biến là R, chung, G, B, nhưng không bảo đảm: kiểm tra!). Nếu có đồng hồ vạn năng (bài 1.5), đặt chế độ thử diode: que đỏ vào chân chung và que đen vào một chân màu mà màu đó sáng yếu thì chân chung là anode (và ngược lại là cathode); đồng hồ chỉ cấp dòng thử rất bé nên chỉ sáng mờ. Trong Wokwi (mục 🔌), linh kiện <code>wokwi-rgb-led</code> có chân R, G, B, COM và thuộc tính <code>common</code> có mặc định là anode (theo docs.wokwi.com); muốn cathode chung thì đặt <code>"common": "cathode"</code>.</p>
<p>Điều quan trọng cho lập trình: để LED hiện một mức sáng <code>want</code> (0 = tắt, 255 = sáng hết), giá trị ghi ra chân phải là <code>want</code> nếu cathode chung, và <code>255 − want</code> nếu anode chung. Chương trình 06:</p>
<pre><code class="language-c">// Giá trị cần GHI ra chân (analogWrite) để LED hiện mức sáng 'want' (0 = tắt, 255 = sáng hết)
uint8_t pin_value(bool common_anode, uint8_t want) { return common_anode ? (uint8_t)(255 - want) : want; }

// Tỉ lệ thời gian LED THẬT SỰ sáng khi chân được ghi giá trị v
double lit_fraction(bool common_anode, uint8_t v) { return common_anode ? (255 - v) / 255.0 : v / 255.0; }</code></pre>
<p>Bảng các giá trị cần <code>analogWrite</code> cho từng màu mong muốn ở hai loại LED (đọc theo từng hàng):</p>
<div class="out">== A. Values to write with analogWrite(pin, v) for each wanted colour ==
colour   common_cathode    common_anode
red      255,  0,  0         0,255,255
green      0,255,  0       255,  0,255
blue       0,  0,255       255,255,  0
yellow   255,255,  0         0,  0,255
white    255,255,255         0,  0,  0
off        0,  0,  0       255,255,255</div>
<p>Hàng "red": cathode chung ghi <code>255, 0, 0</code>, anode chung ghi <code>0, 255, 255</code>. Hàng "off": cathode chung ghi toàn 0, anode chung toàn 255. Nếu bạn quên điều này và dùng mã của cathode chung cho LED anode chung, đây là những gì bạn thực sự thấy:</p>
<div class="out">== B. The classic mistake: code written for common cathode, LED is common anode ==
wanted   pin values (cathode)   colour you really see on a common ANODE LED
red      255,  0,  0            cyan
green      0,255,  0            magenta
blue       0,  0,255            yellow
yellow   255,255,  0            blue
white    255,255,255            off
off        0,  0,  0            white</div>
<p>Muốn đỏ, ra xanh ngọc (cyan); muốn xanh lá, ra tím (magenta); muốn trắng, LED tắt; muốn tắt, LED trắng. Đây là triệu chứng nhận biết nhanh: <em>màu bị đổi sang "màu bù" và tắt/sáng bị đảo</em>. Nếu bạn ghi 0 ra cả ba chân để tắt đèn mà đèn lại sáng trắng, thì gần như chắc là LED anode chung đang bị xử lý như cathode chung.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm loại LED RGB.</strong> Đừng suy luận từ hình dạng: hai loại giống hệt nhau. Gặp màu bị đảo thì kiểm ba điều theo thứ tự: chân chung đang nối GND hay +V; hằng số <code>COMMON_ANODE</code> trong mã; và trong Wokwi, thuộc tính <code>common</code> của linh kiện. Gom việc đảo vào đúng một hàm (<code>pin_value</code>), đừng rải <code>255 − x</code> khắp chương trình.</p></div>
<p>Điện trở của từng kênh: mỗi chip màu có Vf riêng nên mỗi kênh cần điện trở riêng. Ví dụ giả định đỏ 2,0 V, lục 3,0 V, lam 3,0 V ở 10 mA (nhiều LED RGB 5 mm thật có lục và lam cao hơn đỏ; xem datasheet):</p>
<div class="out">== C. Resistor per channel (assumed: red 2.0 V, green 3.0 V, blue 3.0 V at 10 mA) ==
supply 5.0 V, red  : R_calc= 300.0 ohm -&gt; E12  330 ohm
supply 5.0 V, green: R_calc= 200.0 ohm -&gt; E12  220 ohm
supply 5.0 V, blue : R_calc= 200.0 ohm -&gt; E12  220 ohm
supply 3.3 V, red  : R_calc= 130.0 ohm -&gt; E12  150 ohm
supply 3.3 V, green: R_calc=  30.0 ohm -&gt; E12   33 ohm
supply 3.3 V, blue : R_calc=  30.0 ohm -&gt; E12   33 ohm</div>
<p>Trên 5 V, đỏ cần 330 Ω còn lục và lam cần 220 Ω. Trên 3,3 V thì lục và lam chỉ còn khoảng 0,3 V dư cho điện trở (R = 33 Ω), lại rơi vào bẫy mục 4. Nếu bạn dùng một điện trở chung ở chân chung, dòng tổng bị chia theo số màu đang sáng: bật một màu thì màu đó sáng chói, bật cả ba thì mỗi màu mờ đi, và màu pha bị lệch. Vì vậy: <strong>một điện trở cho mỗi kênh màu</strong>.</p>
<p>Cuối cùng, mắt không cảm nhận độ sáng theo tỉ lệ tuyến tính. Bài IOT102 5.3 dùng PWM (điều chế độ rộng xung: bật/tắt rất nhanh để chỉnh độ sáng) tăng đều 0..255 nên mắt thấy phần lớn thay đổi tập trung ở đầu dải. Một cách sửa phổ biến là bảng hiệu chỉnh gamma (ví dụ gamma 2,2; giá trị thật tuỳ LED):</p>
<div class="out">== D. Linear PWM vs gamma 2.2 (the eye is not linear; an example, not a law) ==
step     linear     gamma_2.2
0        0          0
1        31         2
2        63         12
3        95         29
4        127        55
5        159        90
6        191        135
7        223        190
8        255        255</div>
<p>Cột <code>gamma_2.2</code> cho mức PWM thấp hơn nhiều ở các bước giữa (ví dụ bước 4: 55 thay vì 127). Phần PWM (tần số, độ rộng xung, bộ định thời) học ở bài 7.2.</p>

<h3>8. Diode chống cắm ngược nguồn</h3>
<p><strong>Tình huống thật.</strong> Bạn mượn một adapter (bộ đổi nguồn) 9 V ở nhà cho dự án; đầu cắm vừa vặn, nhưng adapter này có cực tính ngược với board (tâm âm thay vì tâm dương). Hoặc đồ án nhóm dùng pin LiPo có đầu nối JST trông giống nhau nhưng dây dương/âm được đấu ngược giữa hai nhà sản xuất (có thật và hay gặp ở thị trường linh kiện). Cắm ngược cực (reverse polarity) là cách nhanh nhất để làm chết board: điện áp đảo chiều đặt lên chip, tụ hoá và LED.</p>
<div class="callout danger"><p><strong>An toàn.</strong> Pin LiPo (lithium polymer, pin sạc dạng túi) có thể cháy hoặc phồng khi bị chập, cắm ngược hoặc sạc sai: không tự chế mạch sạc, không đấu LiPo trần vào mạch chưa có bảo vệ khi chưa có người hướng dẫn. Điện lưới 220 V thì tuyệt đối không tự đụng vào bằng mạch tự làm; chỉ dùng adapter đã đóng gói, hoặc làm bằng relay module cách ly dưới sự hướng dẫn, hoặc chỉ mô phỏng.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Diode nối tiếp (đơn giản nhất)</div><div class="lz-nsub">Đặt một diode trên đường dương nguồn: cắm đúng thì dẫn, cắm ngược thì khoá. Giá phải trả: mất cỡ 0,7 V và toả nhiệt P = Vf × I.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Diode Schottky (loại diode sụt áp thấp)</div><div class="lz-nsub">Cùng cách mắc nhưng sụt ít hơn (trong bài giả định 0,3 V), nên hợp với nguồn thấp hoặc dòng lớn. Cần xem dòng rò ngược trong datasheet.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">MOSFET kênh P mắc làm "diode lý tưởng"</div><div class="lz-nsub">Sụt áp chỉ bằng Rds(on) (điện trở của MOSFET khi đã mở) × dòng, rất nhỏ. Cần hiểu MOSFET trước (bài 3.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cầu diode (4 diode)</div><div class="lz-nsub">Cắm kiểu nào mạch cũng chạy đúng chiều, nhưng mất hai lần sụt áp. Hay gặp ở đầu vào adapter không phân cực.</div></div></div>
</div>
<p>Chương trình 07 tính giá phải trả của ba cách đầu, với giả định diode silic 0,7 V, Schottky 0,3 V, P-MOSFET có Rds(on) = 50 mΩ:</p>
<pre><code class="language-c">typedef struct { const char *name; double vf; double rds_ohm; } Guard;  // vf: sụt áp cố định; rds_ohm: điện trở (P-MOSFET)

// Sụt áp trên phần tử bảo vệ ở dòng i
double drop(const Guard *g, double i) { return g-&gt;vf + g-&gt;rds_ohm * i; }
// Công suất biến thành nhiệt ở phần tử bảo vệ
double loss_w(const Guard *g, double i) { return drop(g, i) * i; }</code></pre>
<div class="out">== A. Drop and heat for three guards (assumed values) ==
guard                    I_A       drop_V    heat_mW
silicon diode (0.7 V)    0.05      0.700     35
silicon diode (0.7 V)    0.50      0.700     350
silicon diode (0.7 V)    2.00      0.700     1400
Schottky (0.3 V)         0.05      0.300     15
Schottky (0.3 V)         0.50      0.300     150
Schottky (0.3 V)         2.00      0.300     600
P-MOSFET (50 mohm)       0.05      0.003     0
P-MOSFET (50 mohm)       0.50      0.025     12
P-MOSFET (50 mohm)       2.00      0.100     200</div>
<p>Đọc bảng: ở 0,5 A, diode silic mất 0,7 V và toả 350 mW (chỉ một diode nhỏ thì khá nóng); Schottky mất 150 mW; P-MOSFET chỉ 12 mW. Ở 2 A, diode silic toả 1,4 W, đủ để cần linh kiện công suất và tản nhiệt. Cột <code>heat_mW</code> của P-MOSFET ở 0,05 A in 0 là do làm tròn (khoảng 0,1 mW). Nếu nguồn của bạn là pin, sụt áp còn quyết định pin dùng được bao lâu:</p>
<div class="out">== B. 3 x AA pack feeding a 3.3 V regulator that needs Vin &gt;= 3.3 + 0.3 = 3.6 V (assumed) ==
pack_V     after_Si_V     after_Schottky regulator_ok (Si / Schottky)
4.5        3.8            4.2            yes / yes
4.2        3.5            3.9            NO / yes
3.9        3.2            3.6            NO / yes
3.6        2.9            3.3            NO / NO</div>
<p>Với bộ pin 3 AA vào ổn áp 3,3 V cần Vin ≥ 3,6 V (giả định), diode silic làm ổn áp ngừng hoạt động sớm: ở 4,2 V pin, sau diode chỉ còn 3,5 V, thiếu. Schottky giữ được đến khi pin còn 3,9 V (và đến 3,6 V thì cũng thua). Hệ quả thực tế: <em>chọn phương pháp chống cắm ngược phải tính cả điện áp pin lúc sắp hết</em>, không chỉ lúc mới. Cuối cùng là hai phần: cắm ngược cực, và hai nguồn cùng nuôi một mạch (ví dụ USB và pin LiPo):</p>
<div class="out">== C. Plug the supply in backwards (9 V adapter, 100 mA load) ==
no guard      : the load sees -9.0 V (reversed): chips, LEDs, electrolytic caps can be damaged
series diode  : the diode is reverse biased, the load sees about 0 V and almost no current flows

== D. Two sources ORed through two Schottky diodes (assumed 0.3 V drop) ==
USB branch : 4.7 V
LiPo branch: 3.9 V
rail = 4.7 V, powered by USB; the other diode stays reverse biased</div>
<p>Hai diode Schottky "OR" hai nguồn lại: nhánh nào có điện áp cao hơn thì thắng, diode của nhánh kia bị phân cực ngược nên chặn. Ở ví dụ này USB (4,7 V sau diode) thắng LiPo (3,9 V), nên mạch chạy bằng USB và pin không bị rút. Không có diode, nguồn 5 V có thể đẩy dòng ngược vào pin LiPo mà không có mạch sạc kiểm soát, rất nguy hiểm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — diode mắc nối tiếp nhưng lắp ngược chiều.</strong> Nếu mắc diode bảo vệ ngược, mạch không bao giờ có điện (cắm đúng cũng bị chặn) và bạn mất cả buổi tìm lỗi ở chỗ khác. Quy tắc: vạch cathode quay về phía <em>tải</em>, anode về phía nguồn dương. Sau khi lắp, đo điện áp phía sau diode: phải thấy nguồn trừ 0,3–0,7 V (tuỳ loại), không phải 0 V.</p></div>
<p>Các loại diode khác bạn sẽ gặp (nói định tính; con số lấy từ datasheet từng linh kiện):</p>
<table>
  <thead><tr><th>Loại</th><th>Dùng để</th><th>Đặc điểm</th></tr></thead>
  <tbody>
    <tr><td>Diode tín hiệu (như 1N4148)</td><td>Tín hiệu nhỏ, đóng cắt nhanh</td><td>Dòng nhỏ, nhanh</td></tr>
    <tr><td>Diode chỉnh lưu (như 1N4007)</td><td>Chỉnh lưu, chống cắm ngược, dập xung</td><td>Chịu dòng và áp ngược lớn hơn nhiều so với diode tín hiệu</td></tr>
    <tr><td>Diode Schottky</td><td>Nguồn thấp áp, chống cắm ngược, "OR" nguồn</td><td>Sụt áp thấp hơn, đóng cắt nhanh; thường rò ngược nhiều hơn</td></tr>
    <tr><td>Diode zener</td><td>Kẹp một điện áp xác định</td><td>Cố ý làm việc ở vùng đánh thủng ngược, giữ điện áp gần cố định</td></tr>
    <tr><td>Diode TVS</td><td>Chống xung, tĩnh điện (ESD)</td><td>Rất nhanh, kẹp xung quá áp ở đầu vào cổng</td></tr>
    <tr><td>LED</td><td>Hiển thị, đèn báo</td><td>Vf cao hơn, phát sáng; chịu điện áp ngược thấp, thường chỉ vài vôn</td></tr>
  </tbody>
</table>
<p>Diode dập xung ở cuộn dây relay/motor đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>: cùng loại linh kiện, công dụng khác, chiều mắc khác (đặt song song cuộn dây, <em>ngược</em> chiều nguồn).</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba bài thử. <em>Wokwi chạy dự án mới không cần đăng nhập.</em> Falstad không cần tài khoản. Tinkercad cần tài khoản miễn phí (không hướng dẫn tạo tài khoản ở đây).</p>
<h4>A. Falstad: thấy dòng qua LED và diode chống cắm ngược</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Chuột phải vào vùng trống để thêm linh kiện (tên menu có thể khác chút giữa các phiên bản), kéo giữa hai chấm để nối dây, chuột phải một linh kiện để sửa giá trị; đưa chuột lên một linh kiện thường hiện điện áp và dòng của nó ở góc dưới.</p>
<table>
  <thead><tr><th>Mạch 1: LED và điện trở</th><th>Giá trị</th><th>Nối</th></tr></thead>
  <tbody>
    <tr><td>Nguồn một chiều (DC voltage source)</td><td>5 V</td><td>cực + ⇒ điện trở; cực − ⇒ đất</td></tr>
    <tr><td>Điện trở (resistor)</td><td>330 Ω</td><td>đầu trên ⇒ nguồn +; đầu dưới ⇒ anode LED</td></tr>
    <tr><td>LED (hoặc diode nếu menu của bạn không có LED)</td><td>mặc định</td><td>anode ⇒ điện trở; cathode ⇒ đất</td></tr>
  </tbody>
</table>
<p><strong>Bạn sẽ thấy:</strong> các chấm chuyển động chứng tỏ có dòng; dòng ở cỡ vài mA đến 10 mA (số chính xác phụ thuộc mô hình LED của Falstad, nên không trùng 9,09 mA ở chương trình 03, nhưng cùng bậc). Đổi nguồn xuống 3,3 V: dòng giảm rõ. Thử thay điện trở 330 Ω bằng 3,3 kΩ: dòng giảm khoảng 10 lần, LED mờ đi nhưng vẫn dẫn. Thử bỏ hẳn điện trở: dòng vọt rất lớn (Falstad có thể báo lỗi hoặc cho số rất lớn). Đây là "bỏ điện trở thì sao" nhìn bằng mắt. Falstad dùng linh kiện lý tưởng nên LED trong mô phỏng không "cháy" như ngoài đời; hãy nhìn con số.</p>
<table>
  <thead><tr><th>Mạch 2: chống cắm ngược</th><th>Giá trị</th><th>Nối</th></tr></thead>
  <tbody>
    <tr><td>Nguồn một chiều</td><td>9 V (sau đó sửa thành −9 V)</td><td>cực + ⇒ anode diode; cực − ⇒ đất</td></tr>
    <tr><td>Diode</td><td>mặc định</td><td>anode ⇒ nguồn +; cathode ⇒ tải</td></tr>
    <tr><td>Điện trở "tải"</td><td>90 Ω</td><td>đầu trên ⇒ cathode diode; đầu dưới ⇒ đất</td></tr>
  </tbody>
</table>
<p><strong>Bạn sẽ thấy:</strong> với 9 V, dòng qua tải khoảng 90–95 mA và điện áp trên tải thấp hơn nguồn khoảng 0,7–0,8 V (con số tuỳ mô hình diode của Falstad). Chuột phải nguồn, sửa điện áp thành −9 V (cắm ngược): dòng và điện áp trên tải về gần 0, diode đã khoá. Thử xoá diode: với −9 V, dòng chạy ngược qua tải. Trong mô phỏng tải chỉ là điện trở nên vô hại; ngoài đời đó là chip và tụ hoá, ngược cực thì hỏng.</p>
<h4>B. Wokwi: LED RGB trên Arduino UNO, anode chung và cathode chung</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — dự án Arduino UNO mới</a>. Thêm một RGB LED và ba điện trở (bấm nút dấu + để thêm linh kiện; bấm vào điện trở để đặt giá trị <code>value</code>, đơn vị ôm). Nối dây theo bảng (RGB LED mặc định là anode chung):</p>
<table>
  <thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân</th></tr></thead>
  <tbody>
    <tr><td>RGB LED · COM</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
    <tr><td>RGB LED · R</td><td>⇒</td><td>Điện trở R1 330 Ω · một đầu</td></tr>
    <tr><td>Điện trở R1 · đầu kia</td><td>⇒</td><td>Arduino UNO · chân 9</td></tr>
    <tr><td>RGB LED · G</td><td>⇒</td><td>Điện trở R2 220 Ω · một đầu</td></tr>
    <tr><td>Điện trở R2 · đầu kia</td><td>⇒</td><td>Arduino UNO · chân 10</td></tr>
    <tr><td>RGB LED · B</td><td>⇒</td><td>Điện trở R3 220 Ω · một đầu</td></tr>
    <tr><td>Điện trở R3 · đầu kia</td><td>⇒</td><td>Arduino UNO · chân 11</td></tr>
  </tbody>
</table>
<p>Chân 9, 10, 11 của UNO đều có PWM nên <code>analogWrite</code> chỉnh được độ sáng (IOT102 bài 5.1). Dán mã vào <code>sketch.ino</code> rồi bấm chạy. Hàm <code>pin_value</code> giống hệt chương trình 06 (đã chạy thật trên máy tính ở mục 7):</p>
<pre><code class="language-cpp">// LED RGB trên chân 9, 10, 11: lần lượt đỏ, lục, lam, vàng, trắng, tắt
const bool COMMON_ANODE = true;   // Wokwi mặc định anode chung; nếu đặt common=cathode thì đổi thành false
const uint8_t PIN_R = 9, PIN_G = 10, PIN_B = 11;

// giống hệt pin_value trong 06-led-rgb.c
uint8_t pin_value(bool common_anode, uint8_t want) {
  return common_anode ? (uint8_t)(255 - want) : want;
}

void rgb_write(uint8_t r, uint8_t g, uint8_t b) {
  analogWrite(PIN_R, pin_value(COMMON_ANODE, r));
  analogWrite(PIN_G, pin_value(COMMON_ANODE, g));
  analogWrite(PIN_B, pin_value(COMMON_ANODE, b));
}

struct Colour { const char *name; uint8_t r, g, b; };
const Colour COLOURS[] = {
  {"red", 255, 0, 0}, {"green", 0, 255, 0}, {"blue", 0, 0, 255},
  {"yellow", 255, 255, 0}, {"white", 255, 255, 255}, {"off", 0, 0, 0}
};

void setup() {
  pinMode(PIN_R, OUTPUT);
  pinMode(PIN_G, OUTPUT);
  pinMode(PIN_B, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (uint8_t k = 0; k &lt; 6; k++) {
    rgb_write(COLOURS[k].r, COLOURS[k].g, COLOURS[k].b);
    Serial.println(COLOURS[k].name);
    delay(800);
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 06 ở trên.)</p>
<p><strong>Bạn sẽ thấy:</strong> LED đổi màu theo thứ tự đỏ, lục, lam, vàng, trắng, tắt, mỗi màu khoảng 0,8 giây, và Serial Monitor in tên màu tương ứng. Bây giờ làm thí nghiệm "nhầm loại": đổi hằng <code>COMMON_ANODE</code> thành <code>false</code> mà không đổi gì ở mạch. Màu sẽ bị đảo giống bảng ở mục 7: muốn đỏ thì thấy xanh ngọc (cyan), muốn tắt thì thấy trắng. Rồi làm lại cho đúng: bấm vào RGB LED trong Wokwi, đặt thuộc tính <code>common</code> thành <code>cathode</code> (hoặc sửa <code>diagram.json</code>), nối COM sang GND thay vì 5V, đặt <code>COMMON_ANODE = false</code>: màu đúng trở lại. Wokwi mô phỏng LED nhìn bằng mức HIGH/LOW và PWM trên chân; đừng trông chờ nó cho thấy LED "cháy" khi thiếu điện trở (việc đó xem ở Falstad), và nhớ rằng mô phỏng không thay thế việc tính điện trở cho mạch thật.</p>
<h4>C. Tinkercad Circuits (nếu bám lab trường)</h4>
<p><a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> có LED, điện trở và LED RGB trong danh mục linh kiện cơ bản. Dựng mạch 5 V → 330 Ω → LED trên Arduino UNO (chân 8), rồi chạy mô phỏng và thử đổi điện trở: Tinkercad có thể hiện dòng/độ sáng khác nhau, và có thể báo LED quá dòng tuỳ phiên bản. Với LED RGB, đọc mô tả linh kiện để biết anode chung hay cathode chung trước khi viết mã.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Trên máy Mac/Windows có Node 22 trở lên (hoặc trình biên dịch C), bạn chạy được toàn bộ phép tính của bài.</p>
<ol>
<li>Tạo tệp <code>09-led-calc.mjs</code> với nội dung dưới đây.</li>
<li>Chạy <code>node 09-led-calc.mjs</code> (ba ví dụ có sẵn).</li>
<li>Chạy <code>node 09-led-calc.mjs 5 2.1 15</code> (nguồn 5 V, Vf 2,1 V, dòng muốn 15 mA) và kiểm bằng tay: (5 − 2,1) / 0,015 = 193,3 Ω, chọn E12 là 220 Ω, dòng thật khoảng 13,18 mA.</li>
</ol>
<pre><code class="language-javascript">const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
// Giá trị E12 gần nhất không nhỏ hơn r
function e12AtLeast(r) {
  const dec = 10 ** Math.floor(Math.log10(r));
  for (const mul of [1, 10]) for (const v of E12) { const c = v * dec * mul; if (c &gt;= r * 0.9999) return Number(c.toPrecision(3)); }
  return r;
}
// Tính điện trở, dòng thật và nhiệt toả ra trên điện trở
function ledPlan(vs, vf, ifMa) {
  if (vs &lt;= vf) return { ok: false, why: &#96;supply &#36;{vs} V is not above Vf &#36;{vf} V: LED will not light&#96; };
  const r = (vs - vf) / (ifMa / 1000), re = e12AtLeast(r), i = ((vs - vf) / re) * 1000;
  return { ok: true, r, re, i, pMw: (i / 1000) ** 2 * re * 1000, pChip: i &gt; 20 };
}
// Không đối số: chạy 3 ví dụ. Ba đối số (Vnguồn V, Vf V, If mA): chạy đúng một trường hợp
const cases = process.argv.length &gt;= 5 ? [process.argv.slice(2, 5).map(Number)] : [[5, 2.0, 10], [3.3, 2.0, 10], [3.3, 3.0, 10]];
for (const [vs, vf, ifMa] of cases) {
  console.log(&#96;== supply &#36;{vs} V, Vf &#36;{vf} V, target &#36;{ifMa} mA ==&#96;);
  const p = ledPlan(vs, vf, ifMa);
  if (!p.ok) { console.log(p.why); continue; }
  console.log(&#96;R = (&#36;{vs} - &#36;{vf}) / &#36;{ifMa / 1000} = &#36;{p.r.toFixed(1)} ohm -&gt; E12 &#36;{p.re} ohm&#96;);
  console.log(&#96;real current = &#36;{p.i.toFixed(2)} mA, resistor heat = &#36;{p.pMw.toFixed(1)} mW&#96;);
  if (p.pChip) console.log('warning: more than 20 mA from one UNO pin; use a transistor');
}</code></pre>
<p>Kết quả đã chạy thật khi không có đối số:</p>
<div class="out">== supply 5 V, Vf 2 V, target 10 mA ==
R = (5 - 2) / 0.01 = 300.0 ohm -&gt; E12 330 ohm
real current = 9.09 mA, resistor heat = 27.3 mW
== supply 3.3 V, Vf 2 V, target 10 mA ==
R = (3.3 - 2) / 0.01 = 130.0 ohm -&gt; E12 150 ohm
real current = 8.67 mA, resistor heat = 11.3 mW
== supply 3.3 V, Vf 3 V, target 10 mA ==
R = (3.3 - 3) / 0.01 = 30.0 ohm -&gt; E12 33 ohm
real current = 9.09 mA, resistor heat = 2.7 mW</div>
<p>Phiên bản C đầy đủ, nhỏ, cùng phép tính (tệp <code>10-mini.c</code>):</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

// R = (Vnguồn - Vf) / If
double led_resistor(double vs, double vf, double if_a) { return (vs - vf) / if_a; }

// Giá trị E12 gần nhất không nhỏ hơn r
double e12_at_least(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double decade = pow(10.0, floor(log10(r)));
  for (int pass = 0; pass &lt; 2; pass++)
    for (int k = 0; k &lt; 12; k++) {
      double c = e12[k] * decade * (pass ? 10.0 : 1.0);
      if (c &gt;= r * 0.9999) return c;
    }
  return r;
}

int main(void) {
  const double vs = 5.0, vf = 2.0, if_a = 0.010;   // đổi các số này để thử
  double r = led_resistor(vs, vf, if_a), re = e12_at_least(r);
  printf("R = (%.1f - %.1f) / %.3f = %.1f ohm -&gt; E12 %.0f ohm&#92;n", vs, vf, if_a, r, re);
  printf("real current = %.2f mA&#92;n", (vs - vf) / re * 1e3);
  return 0;
}</code></pre>
<p>Biên dịch rồi chạy:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 10-mini 10-mini.c -lm
./10-mini</code></pre>
<div class="out">R = (5.0 - 2.0) / 0.010 = 300.0 ohm -&gt; E12 330 ohm
real current = 9.09 mA</div>
<p>Hai kết quả đúng như ví dụ đầu của <code>09-led-calc.mjs</code> (300 Ω → 330 Ω → 9,09 mA). Đổi <code>vs</code>, <code>vf</code>, <code>if_a</code> rồi chạy lại để thử các LED khác.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, LED và diode nhìn đơn giản nhưng là chỗ review sơ đồ hay bắt lỗi. Quy trình thường gặp:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn LED và diode từ datasheet</div><div class="lz-nsub">Đọc Vf tại dòng làm việc (cả giá trị điển hình lẫn tối đa), dòng thuận tối đa, độ sáng, góc nhìn; với diode bảo vệ thì đọc điện áp ngược tối đa và dòng thuận. Không lấy số từ trí nhớ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tính ở trường hợp xấu nhất</div><div class="lz-nsub">Nguồn thấp/cao, điện trở ±1% hoặc ±5%, Vf nhỏ nhất/lớn nhất, nhiệt độ. Dòng LED phải nằm trong giới hạn ở cả hai đầu (mục 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Review sơ đồ bằng checklist</div><div class="lz-nsub">Cực tính LED đúng? Mỗi nhánh LED có điện trở riêng? Tổng dòng chân có nằm trong giới hạn? Nguồn vào có chống cắm ngược? Diode bảo vệ chịu đủ dòng và nhiệt?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Layout và sản xuất</div><div class="lz-nsub">In dấu cực tính (silkscreen: lớp chữ in trên mạch) rõ trên mạch; để diode bảo vệ gần đầu nối nguồn; kiểm tra hướng linh kiện khi máy gắp đặt linh kiện. Linh kiện gắn ngược là lỗi sản xuất hay gặp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Firmware: đóng gói và thử</div><div class="lz-nsub">Gom logic "anode chung / active-low" vào một hàm hoặc một macro duy nhất trong lớp HAL (lớp trừu tượng hoá phần cứng, bài 6.5); đặt tên hằng có nghĩa; kiểm thử hàm đó ngay trên máy tính trước khi nạp (bài 6.6). Dùng đèn LED trạng thái có quy ước nhấp nháy để báo lỗi.</div></div></div>
</div>
<p>Hai điểm hay bị góp ý khi review: LED dùng chung một điện trở cho nhiều nhánh song song, và nguồn vào không có bảo vệ ngược cực. Với thiết bị cắm điện lưới, việc đấu điện và kiểm định an toàn do người có chuyên môn và quy trình chứng nhận đảm nhận; người mới (như thực tập sinh) làm phần điện áp thấp.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao LED cần điện trở hạn dòng? Tính cho tôi LED đỏ chạy 10 mA trên nguồn 5 V."</strong> Trả lời ngắn: LED có đường cong dòng–áp dạng mũ, nên chỉ cần điện áp nhích thêm chút là dòng tăng vọt; điện trở nối tiếp nhận phần điện áp thừa và định dòng. R = (5 − 2) / 0,01 = 300 Ω, chọn E12 không nhỏ hơn là 330 Ω, dòng thật khoảng 9 mA.</li>
<li><strong>"LED RGB anode chung khác cathode chung thế nào, ảnh hưởng mã ra sao?"</strong> Cathode chung: chân chung nối GND, chân HIGH thì sáng. Anode chung: chân chung nối nguồn dương, chân LOW thì sáng, nên giá trị ghi ra là <code>255 − want</code>. Nên gom phép đảo vào một hàm, kèm hằng số cấu hình.</li>
<li><strong>"Làm sao chống cắm ngược cực nguồn? Ưu nhược của diode nối tiếp so với MOSFET?"</strong> Diode nối tiếp: đơn giản, rẻ, nhưng mất 0,3–0,7 V và toả nhiệt P = Vf × I (nặng ở dòng lớn hoặc nguồn pin thấp áp). P-MOSFET kênh P: sụt áp rất nhỏ (Rds(on) × I), nhưng phức tạp hơn và cần chọn đúng linh kiện. Schottky nằm ở giữa.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài khác</h3>
<ul>
<li>Điện trở hạn dòng chọn từ dãy E12 và sai số: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">bài 2.1</a>; định luật Ohm và công suất trên điện trở: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">bài 1.2</a>; nối tiếp, song song: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>.</li>
<li>Diode dập xung cho relay và motor: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>. Cách đọc datasheet của LED và diode: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">bài 2.5</a>.</li>
<li>Vì sao diode dẫn một chiều và vì sao LED phát sáng (electron, lỗ trống, vùng nghèo): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">bài 3.2</a>. MOSFET và transistor đẩy LED công suất: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">bài 3.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>.</li>
<li>Thanh ghi DDRx/PORTx và mặt nạ bit: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>. PWM làm mờ LED: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>. Giới hạn dòng của chân GPIO: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>.</li>
<li>Nguồn điện, pin và mass chung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a>. Đồng hồ vạn năng chế độ thử diode: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">bài 1.5</a>. Nền C (kiểu dữ liệu, mảng, con trỏ): <a href="/courses/programming-fundamentals">PRF192</a>.</li>
</ul>
<div class="note-ct"><p><strong>Dự án xuyên suốt.</strong> LED chỉ báo xuất hiện ở hầu hết các mốc dự án: đèn giao thông (ba LED với ba điện trở riêng), thang máy mini (đèn tầng), khoá cửa (LED RGB báo trạng thái). Hãy ghi lại điện trở bạn đã chọn và vì sao, vì bài lab 2.6 sẽ dùng lại.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node 09-led-calc.mjs 5 2.1 15</code> và so với phép tính tay: R = 193,3 Ω, E12 là 220 Ω, dòng thật khoảng 13,18 mA. Rồi chạy <code>node 09-led-calc.mjs 5 3 25</code> và đọc dòng cảnh báo in ra: vì sao 25 mA không nên lấy từ một chân UNO?</li>
<li>Trên Falstad, dựng mạch 1 (5 V, 330 Ω, LED). Ghi dòng. Đổi nguồn 3,3 V và ghi lại. Đổi điện trở 3,3 kΩ và ghi lại. Điền một bảng ba dòng.</li>
<li>Trên Wokwi, dựng mạch RGB và chạy mã ở mục 🔌. Cố tình đặt <code>COMMON_ANODE = false</code> và đối chiếu màu thấy được với bảng ở mục 7 (muốn đỏ thì thấy xanh ngọc). Rồi sửa mạch và mã cho cathode chung.</li>
<li>Nếu có KIT: đặt đồng hồ vạn năng ở chế độ thử diode và đo một LED hai chiều. Chiều nào hiện một con số cỡ một đến vài vôn, chiều nào hiện "OL"? Con số đó so với bảng Vf ở mục 2 ra sao?</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh thứ nhất in đúng <code>real current = 13.18 mA</code>; bảng Falstad ba dòng có dòng ở 5 V lớn hơn ở 3,3 V và lớn hơn ở 3,3 kΩ; bạn giải thích được vì sao ở Wokwi sai loại thì "đỏ" ra "xanh ngọc".</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Diode (điốt)</span><span class="v">Linh kiện hai chân cho dòng đi một chiều từ anode sang cathode.</span></div>
<div class="kv"><span class="k">Anode / Cathode (cực dương / cực âm của diode)</span><span class="v">Anode là chân dòng đi vào khi dẫn; cathode là chân đánh dấu bằng vạch, dòng đi ra.</span></div>
<div class="kv"><span class="k">Forward voltage, Vf (điện áp thuận)</span><span class="v">Điện áp rơi trên diode/LED khi nó đang dẫn; thay đổi theo màu và dòng.</span></div>
<div class="kv"><span class="k">Current-limiting resistor (điện trở hạn dòng)</span><span class="v">Điện trở nối tiếp với LED để định dòng: R = (Vnguồn − Vf) / If.</span></div>
<div class="kv"><span class="k">E12 (dãy E12)</span><span class="v">Dãy 12 giá trị tiêu chuẩn mỗi decade (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82).</span></div>
<div class="kv"><span class="k">Common anode / common cathode (anode chung / cathode chung)</span><span class="v">Hai kiểu LED RGB chung chân nối nguồn dương hoặc chung chân nối đất; kiểu anode chung có logic đảo.</span></div>
<div class="kv"><span class="k">Active-low (tích cực mức thấp)</span><span class="v">Thiết bị bật khi chân ở mức LOW, như LED anode chung hoặc nhiều module relay.</span></div>
<div class="kv"><span class="k">Reverse polarity (cắm ngược cực)</span><span class="v">Đấu nguồn đảo cực dương/âm; cần diode hoặc MOSFET ở đầu vào để chặn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Diode cho dòng đi một chiều; điện áp thuận 0,6–0,7 V của diode silic chỉ là xấp xỉ, vì dòng tăng theo hàm mũ khi điện áp nhích thêm.</li>
<li>LED là diode phát sáng, "điều khiển bằng dòng": nhích điện áp 0,1 V có thể làm dòng gấp nhiều lần, nên luôn cần điện trở hạn dòng nối tiếp.</li>
<li>R = (Vnguồn − Vf) / If, chọn giá trị E12 không nhỏ hơn, rồi kiểm dòng thật, công suất trên điện trở và giới hạn dòng của chân; đổi nguồn hoặc màu thì tính lại.</li>
<li>Tính ở trường hợp xấu nhất: LED xanh/trắng trên 3,3 V gần như không còn dư điện áp, nên dòng rất nhạy với sai số; và nhiều LED song song phải có điện trở riêng.</li>
<li>LED RGB anode chung có logic đảo (ghi 255 − giá trị mong muốn); nhầm loại thì màu bị đổi sang màu bù. Gom phép đảo vào một hàm.</li>
<li>Chống cắm ngược nguồn bằng diode, Schottky hoặc P-MOSFET: đánh đổi giữa sụt áp, nhiệt và độ phức tạp; tính cả điện áp pin lúc sắp hết.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Bài hướng dẫn có hình về diode, đường cong dòng–áp và các loại diode thường gặp.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Light-Emitting Diodes (LEDs)</span><span class="lc-sub">LED là gì, màu và Vf, cách tính điện trở, LED RGB và LED trong thực tế.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/parts/wokwi-rgb-led" target="_blank" rel="noopener">
  <span class="lc-ico">🎛</span>
  <span class="lc-body"><span class="lc-title">Wokwi docs — RGB LED</span><span class="lc-sub">Tên chân R, G, B, COM và thuộc tính common (anode hay cathode) của LED RGB trong mô phỏng.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng dòng và áp qua diode, LED và mạch chống cắm ngược ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://www.nobelprize.org/prizes/physics/2014/press-release/" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Nobel Prize in Physics 2014 — Press release</span><span class="lc-sub">Vì sao LED xanh dương hiệu suất cao là phát minh then chốt cho đèn LED trắng.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Tra giới hạn dòng mỗi chân, giới hạn tổng và bảng DC Characteristics (VOH/VOL).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Reading a datasheet without fear|||2.5 — Đọc datasheet không còn sợ",
      slug: "emb-2-5-datasheet",
      type: "LESSON",
      isFreePreview: true,
      description: "Biết mở đúng mục datasheet ATmega328P — trang đầu, thông số tuyệt đối tối đa, sơ đồ chân, đồ thị, mạch ứng dụng mẫu — và kiểm lại bằng chương trình chạy thật cùng một sketch trên Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Datasheets</span>
<h2>A datasheet is the manufacturer's promise: open the right section (front page, absolute maximum ratings, pinout, graphs, sample circuit) and you can answer "what can this chip take?" yourself</h2>
<p class="lead">In IOT102 you heard "each pin can only give 20 mA" or "put a 220 Ω resistor with the LED" as if they were facts of nature. This lesson shows you where such numbers live: in the <strong>datasheet</strong> (the technical data document of a component). You will learn to open a datasheet that is hundreds of pages long without fear: read the front page, the absolute maximum ratings table, the pinout, the characteristic graphs and the sample application circuit, then check yourself with programs that really ran.</p>

<h3>0. Where datasheets are around you</h3>
<p><strong>Everyday picture.</strong> When you buy a washing machine you get two things: the advertisement on the box and the manual inside. The advertisement says "washes 8 kg". The manual says: "at most 8 kg of dry clothes, 220 V supply, no extension cords, water temperature not above the value on page 12". A datasheet is that manual, but written by the chip maker and carrying the weight of a <em>promise</em>: if you use the chip inside the conditions written there and it fails, the fault is the maker's; if you go beyond them, the fault is yours.</p>
<p>Three real situations you will meet:</p>
<ul>
<li><strong>Lab at university (FPTU):</strong> you borrow the Arduino KIT from the library. The course says "do not draw more than 20 mA from a pin". Why 20 and not 40? The answer is two different tables in the ATmega328P datasheet: 40 mA is in the Absolute Maximum Ratings table, while 20 mA is in the DC Characteristics table (it is the test condition of VOL and VOH). Sections 3 and 4 of this lesson show you each table.</li>
<li><strong>Group project:</strong> you want to add a sensor, and three shops sell three similar part numbers. Only the datasheet tells you which one runs on 3.3 V, which one outputs a 5 V signal, and which one needs an extra resistor.</li>
<li><strong>At work (OJT):</strong> in a schematic review your mentor asks "what is this pin connected to, and how many volts does the datasheet allow?". The right answer is a number with the name of a table, not "I think it is fine".</li>
</ul>
<p><strong>A real case of misread units.</strong> NASA's Mars Climate Orbiter probe was lost on arrival at Mars on 23 September 1999. NASA's investigation report found that ground software produced thruster impulse in pound-force seconds (imperial units) while the navigation software expected newton seconds (metric). Each side was "right" on its own, but nobody checked the units at the hand-over. A datasheet has a <em>Unit</em> column for exactly this reason: mA is not µA, MHz is not kHz, and one wrong unit can break a whole design. How to prevent it: write the unit right next to every number you take from a datasheet, in code and in notes alike.</p>
<p>↪ <strong>Already learned in IOT102:</strong> lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">2.2 Inside the ATmega328</a> stated 32 KB Flash, 2 KB SRAM, 20 mA per pin and 200 mA for the whole chip; lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Reading the KIT components</a> taught you to look at real parts. This lesson goes deeper: which section each number lives in, how "maximum" differs from "recommended", and how to check it with programs.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Front page</span><span class="lz-d">What the chip is, what it has, which package. Decides "is it worth reading on?".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Absolute maximum ratings</span><span class="lz-d">The red line: cross it and the chip may be permanently damaged.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pinout</span><span class="lz-d">What each physical pin does and where it connects.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Characteristic graphs</span><span class="lz-d">How the chip behaves as temperature, voltage and current change.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sample application circuit</span><span class="lz-d">The maker shows how to wire the chip into a real circuit that works.</span></div>
</div>

<h3>1. What a datasheet is, and why you do not read it from page 1 to the end</h3>
<p>The ATmega328P datasheet is hundreds of pages long because it describes everything inside the chip. It is more like a <em>dictionary</em> than a novel: you do not read it cover to cover, you <strong>look up the right section when you need it</strong>. One thing that confuses beginners: this datasheet is shared by a whole family of chips (ATmega48A/PA, 88A/PA, 168A/PA, 328, 328P), so many tables have several columns, one per chip. You read only the column of the chip you own.</p>
<p>Makers arrange things slightly differently, but most datasheets have the following sections (English names are given because those are exactly the names you will search for in the PDF):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Features and Description</span><span class="lz-v">The front page: what the chip can do, memory, peripherals, voltage range, speed. Two minutes of reading tells you if it fits.</span></div>
<div class="lz-layer"><span class="lz-k">Pin Configurations</span><span class="lz-v">A picture of the package seen from above, with a number and a name on every pin. Section 5 of this lesson.</span></div>
<div class="lz-layer"><span class="lz-k">Block Diagram</span><span class="lz-v">Which blocks exist inside the chip and how they connect. Lesson 5.1 reads it closely.</span></div>
<div class="lz-layer"><span class="lz-k">Absolute Maximum Ratings</span><span class="lz-v">The red line you must not touch. Section 3 of this lesson.</span></div>
<div class="lz-layer"><span class="lz-k">Electrical / DC Characteristics and Speed Grades</span><span class="lz-v">The conditions in which the chip works correctly, with Min / Typ / Max columns. Section 4.</span></div>
<div class="lz-layer"><span class="lz-k">Typical Characteristics</span><span class="lz-v">The graphs. Section 7.</span></div>
<div class="lz-layer"><span class="lz-k">Application Circuits, Packaging and Ordering Information</span><span class="lz-v">How to wire the chip into a real circuit; the package sizes; the code suffixes. Section 8.</span></div>
<div class="lz-layer"><span class="lz-k">Errata and Revision History</span><span class="lz-v">Every chip has small known bugs; the maker lists them here. Always look at the latest revision.</span></div>
</div>
<div class="callout ok"><p><strong>How to find the right datasheet.</strong> Go to the maker's official page (ATmega328P: the product page on microchip.com, linked at the end of the lesson) and download the PDF. Do not trust a copy on a forum, it may be an old revision. Inside the PDF, press Ctrl+F and search "Absolute Maximum" or "Pin Configurations": almost everything you need to do starts with one search.</p></div>

<h3>2. The front page: what to read in 2 minutes</h3>
<p>The front page has the chip name, a one-line description, and a list of <strong>Features</strong>. For the ATmega328P family you can read the following (from the front page of the Microchip datasheet; open the PDF and check it again):</p>
<table>
<thead><tr><th>Item on the front page</th><th>ATmega328P says</th><th>What it means for you</th></tr></thead>
<tbody>
<tr><td>Program / data memory</td><td>32 KB Flash, 1 KB EEPROM, 2 KB SRAM</td><td>Maximum program size, space for saved settings, space for variables while running (see IOT102 lesson 2.2).</td></tr>
<tr><td>Write/erase cycles</td><td>10,000 for Flash, 100,000 for EEPROM</td><td>EEPROM survives more writes than Flash but is still limited: do not write to it continuously inside <code>loop()</code> (IOT102 lesson 9.1).</td></tr>
<tr><td>Programmable I/O lines</td><td>23 lines (28-pin version)</td><td>At most 23 pins you can control; we recount them with a program in section 5.</td></tr>
<tr><td>Supply voltage range</td><td>1.8 V to 5.5 V (commercial datasheet DS40002061; the automotive rev. 7810D prints 2.7 V to 5.5 V)</td><td>Runs on a 3.3 V battery or 5 V USB; but the maximum clock depends on voltage (section 4).</td></tr>
<tr><td>Peripherals</td><td>6 PWM channels; 10-bit ADC; USART, SPI, I2C (2-wire)</td><td>The blocks we study in chapters 5, 8 and 10.</td></tr>
<tr><td>Package types</td><td>several, such as 28-pin PDIP and 32-pin TQFP</td><td>The same chip but different pins: read the version that matches the package in your hand.</td></tr>
</tbody>
</table>
<p>One detail shows why you must read the right package: the ADC has 6 channels in the 28-pin PDIP package but 8 channels in the 32-pin TQFP/QFN package (extra ADC6 and ADC7). The Arduino Nano uses the small package so it has A6 and A7; the UNO version with a socketed DIP chip only has A0 to A5.</p>
<p>The picture above (if shown) is a 28-pin DIP chip seen from above: one end has a small notch, and next to it a dimple. Pin 1 sits beside the dimple. Going counter-clockwise you count 2, 3, ... up to 14 along the bottom row, then 15 to 28 along the opposite row. This paragraph makes sense even without the picture.</p>
<p><strong>Ordering code.</strong> The end of the front page usually points to the <strong>Ordering Information</strong> table. Codes such as <code>ATmega328P-PU</code> and <code>ATmega328P-AU</code> have the same chip inside; the suffix only tells the package: <code>PU</code> is the through-hole DIP 28-pin, <code>AU</code> is the surface-mount 32-pin TQFP. When you buy parts, a wrong suffix means you receive a package that does not fit a breadboard.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "this chip has feature X" just because the front page says so.</strong> The front page lists what the <em>whole family</em> can do in every package. A feature may exist only in a larger package (like ADC6 and ADC7) or only in another chip of the family. How to avoid it: look the feature up again in the Pin Configurations of the exact package you own.</p></div>

<h3>3. The absolute maximum ratings table: the red line</h3>
<p><strong>Absolute Maximum Ratings</strong> is the table people misread most. Picture a sign "maximum load 1 tonne" on a bridge. It is the level at which <em>going beyond may make the bridge collapse</em>. It does not mean "any 1-tonne truck crosses safely every day". Bridges usually have another sign "normal traffic below 0.5 tonne". A datasheet has the same two layers:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Absolute Maximum Ratings</span><span class="lz-v">Go beyond and the chip may be permanently damaged. The maker says plainly: it is only a stress limit, correct operation is not promised there, and staying near it for long reduces lifetime.</span></div>
<div class="lz-layer"><span class="lz-k">Operating Conditions / DC Characteristics</span><span class="lz-v">The region where the maker promises the chip works correctly. You design INSIDE this region, keeping a gap from the red line.</span></div>
</div>
<p>The ATmega328P numbers come from the <strong>ATmega328P datasheet rev. 7810D-AVR-01/15</strong> (the automotive revision, exactly the PDF in the source cards at the end; its supply range is 2.7 V to 5.5 V, and the commercial datasheet DS40002061 prints 1.8 V to 5.5 V), section <strong>28.1 Absolute Maximum Ratings, page 258</strong>. Open the PDF and compare line by line; that is also the exercise at the end. Note: makers revise datasheets, so always compare with the exact revision you use.</p>
<table>
<thead><tr><th>Line in the table</th><th>Value</th><th>Read it as</th></tr></thead>
<tbody>
<tr><td>Voltage on any pin (except RESET) with respect to GND</td><td>−0.5 V to Vcc + 0.5 V</td><td>A pin may only sit within half a volt around the two supply rails.</td></tr>
<tr><td>Maximum operating voltage</td><td>6.0 V</td><td>A supply above 6 V is beyond the limit.</td></tr>
<tr><td>DC current per I/O pin</td><td>40.0 mA</td><td>The limit for one pin.</td></tr>
<tr><td>DC current through the Vcc and GND pins</td><td>200.0 mA</td><td>The total limit for the whole chip.</td></tr>
<tr><td>Injection current at Vcc = 5 V</td><td>±1.0 mA</td><td>Current pushed through the protection diode when a pin goes outside −0.5 V to Vcc + 0.5 V. This is a separate current and is <em>not</em> part of the 40 mA above (section 6).</td></tr>
<tr><td>Voltage on the RESET pin with respect to GND</td><td>−0.5 V to +13.0 V</td><td>RESET has its own, wider line; do not conclude that an I/O pin tolerates the same.</td></tr>
</tbody>
</table>
<p>The table also has storage and operating temperatures; we skip them to keep the lesson short. So where does the 20 mA of IOT102 come from? Arduino did not invent it: 20 mA (at Vcc = 5 V) is the <strong>test condition</strong> in the <strong>DC Characteristics</strong> table (section 28.2, pages 258–259) of the datasheet itself, next to the VOL max and VOH min lines (the table in section 4): the maker measures the pin while it sinks or sources 20 mA, and promises the output voltage only within that range. Arduino documentation merely quotes the number. The 40 mA in the Absolute Maximum table means survives without damage, not that the chip still works correctly. The two numbers sit in <em>two tables</em> (the two layers of the diagram above): 20 mA belongs to the promise layer, 40 mA to the red line.</p>
<p>We encode this table in C and test nine real circuit scenarios (program 01). The code below is the core; the constant <code>TEST_I_PIN</code> is the 20 mA test condition of the DC Characteristics table, and <code>GROUP_I_SRC_MAX</code> is the limit on total source current per port group (see section 4). Two pieces of syntax need explaining: <code>#define</code> gives a name to a number (every time the compiler sees <code>PIN_I_MAX</code> it replaces it with <code>40.0</code>); and <code>s-&gt;vcc</code> means "the field <code>vcc</code> of the record that pointer <code>s</code> points to" (a pointer is a variable holding the address of another variable; a <code>struct</code> is a record grouping a few fields together).</p>
<pre><code class="language-c">#define VCC_MAX_OPERATING 6.0   // V   // max supply voltage
#define PIN_V_BELOW_GND   0.5   // V   // a pin may go this far below GND
#define PIN_V_ABOVE_VCC   0.5   // V   // a pin may go this far above Vcc
#define PIN_I_MAX         40.0  // mA  // max DC current per I/O pin
#define TOTAL_I_MAX       200.0 // mA  // max DC current through all Vcc and GND pins
#define TEST_I_PIN        20.0  // mA  // test condition of VOL/VOH at 5 V in DC Characteristics (Arduino only quotes it)
#define GROUP_I_SRC_MAX   150.0 // mA  // total source current (IOH) of one port group, note 4 of DC Characteristics

typedef struct {
    const char *what;   // description
    double vcc;         // V
    double pin_v;       // voltage forced on the pin
    double pin_ma;      // current through one pin
    double grp_ma;      // total source current of the busiest port group
    double total_ma;    // total chip current
} Scenario;</code></pre>
<p>The function <code>check</code> compares each scenario with the limits and prints a verdict. Run program 01:</p>
<div class="out">== ATmega328P absolute maximum (datasheet) ==
Vcc max operating   6.0 V
Pin voltage         -0.5 V .. Vcc+0.5 V
Pin current         40.0 mA per pin
Vcc/GND current     200.0 mA total

== Scenarios ==
1. 1 LED + 220 ohm from a 5 V pin (Vf 2.0 V assumed)
  LED current = (5.0 - 2.0) / 220 = 13.6 mA
  OK
2. 6 LEDs at 15 mA each, all on
  OK
3. 12 LEDs at 20 mA each, all on
  OVER LIMIT: total 245.0 mA &gt; 200.0 mA;
4. small motor (assumed 120 mA) wired straight to a pin
  OVER LIMIT: pin 120.0 mA &gt; 40.0 mA;
5. 12 V sensor signal wired straight to a pin
  OVER LIMIT: pin 12.0 V outside -0.5..5.5 V;
6. 4 AA cells, 1.5 V nominal each, as Vcc
  AT LIMIT (zero margin: Vcc equals the maximum)
7. 4 AA cells reading 1.6 V each (assumed fresh), as Vcc
  OVER LIMIT: Vcc 6.4 V &gt; 6.0 V;
8. input swings 0.8 V below GND (cable ringing, assumed)
  OVER LIMIT: pin -0.8 V outside -0.5..5.5 V;
9. 8 LEDs at 20 mA each, all on pins of the SAME port group
  OVER LIMIT: port group 160.0 mA &gt; 150.0 mA;

scenarios with violations: 6 of 9</div>
<p>Read four memorable scenarios carefully:</p>
<ul>
<li><strong>Scenario 3, 12 LEDs at 20 mA each:</strong> every pin is below 40 mA but the total of 245 mA (240 mA of LEDs plus 5 mA for the chip itself in this assumption) exceeds 200 mA, even though each port group carries only 120 mA (assumed 6 LEDs per group). Each pin is "fine" yet the whole chip is overloaded. That is why the table has <em>two</em> current lines.</li>
<li><strong>Scenario 9, 8 LEDs at 20 mA each, all in the same port group:</strong> the chip total is 165 mA, still under 200 mA, so a "total only" check lets it pass. But all 160 mA lands in one port group, above the 150 mA group limit (note 4 of the DC Characteristics table, section 4). To be safe you must check <em>all three levels</em>: each pin, each port group, the whole chip.</li>
<li><strong>Scenario 4, a small motor wired straight to a pin:</strong> 120 mA is three times the limit. Motors and relays never connect straight to a microcontroller pin: use a transistor or MOSFET (chapter 3) and, for coils, a flyback diode (lesson 2.3).</li>
<li><strong>Scenarios 6 and 7, four AA cells as the supply:</strong> four cells of 1.5 V nominal add up to exactly 6.0 V, with zero margin; fresh cells reading a little above nominal exceed it (assumed 1.6 V each gives 6.4 V). A supply wired straight to the chip must be computed from the worst case, not from the number printed on the battery (see lesson 1.4).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating "absolute maximum" as "usable level".</strong> Seeing "40 mA per pin" and driving an LED at 40 mA is wrong: at that level the maker does not promise the chip still works correctly, the output voltage sags, the chip heats up, lifetime drops. How to avoid it: design inside the DC Characteristics region (the 20 mA test condition at 5 V) or lower, and use the red line only to check "if something goes wrong, does it break?".</p></div>
<div class="callout danger"><p><strong>Safety.</strong> This table is about the chip pins, not about mains power. 220 V mains is never connected to your circuit without a person who guides you; to control a house lamp use an isolated relay module, or simulate only. A Li-Po (lithium polymer) battery that is short-circuited can catch fire: never measure or connect it carelessly. When you hold a loose DIP chip, touch a grounded metal object first to discharge static electricity.</p></div>

<h3>4. Min, Typ, Max, units and test conditions</h3>
<p>In the electrical characteristics table every line has three columns <strong>Min</strong> (smallest), <strong>Typ</strong> (<em>typical</em>) and <strong>Max</strong> (largest), plus a <strong>Condition</strong> column (the test condition) and a <strong>Unit</strong> column. Imagine measuring the heights in a classroom: Min is the shortest person, Max is the tallest, Typ is the usual level. The maker only <em>guarantees</em> Min and Max; Typ merely describes "what a chip usually does", it is not a promise.</p>
<p>You use the three columns like this: design so that the circuit works whether the chip lands on Min or Max, and add the tolerances of the other parts. You did this in lesson 2.4 when you computed the worst-case LED current. The test condition matters too: a number measured at Vcc = 5 V and 25 °C can differ a lot at 3.3 V or 70 °C.</p>
<p><strong>A real table: four lines of the DC Characteristics at Vcc = 5 V.</strong> Many beginners skip this part, but it answers "from how many volts is a pin read as HIGH?" and "how many volts can a pin drive HIGH?". VIL/VIH and the output lines VOL 0.8 V and VOH 4.1 V are numbers of the automotive rev. 7810D-AVR-01/15 (the commercial DS40002061 may print different VOL/VOH), taken from section 28.2, pages 258–259 (condition Vcc = 2.7 V to 5.5 V; the output-voltage lines are measured at 5 V):</p>
<table>
<thead><tr><th>Symbol</th><th>Condition</th><th>Promise column</th><th>Value at Vcc = 5 V</th><th>Read it as</th></tr></thead>
<tbody>
<tr><td>VIL (input low voltage)</td><td>Vcc = 2.7 to 5.5 V</td><td>Max</td><td>0.3·Vcc = 1.5 V</td><td>An input at 1.5 V or below is surely read as LOW.</td></tr>
<tr><td>VIH (input high voltage)</td><td>Vcc = 2.7 to 5.5 V</td><td>Min</td><td>0.6·Vcc = 3.0 V</td><td>An input at 3.0 V or above is surely read as HIGH.</td></tr>
<tr><td>VOL (output low voltage)</td><td>IOL = 20 mA, Vcc = 5 V</td><td>Max</td><td>0.8 V</td><td>The pin outputs LOW and sinks 20 mA: its voltage does not exceed 0.8 V.</td></tr>
<tr><td>VOH (output high voltage)</td><td>IOH = −20 mA, Vcc = 5 V</td><td>Min</td><td>4.1 V</td><td>The pin outputs HIGH and sources 20 mA: its voltage is not below 4.1 V (it may sag up to 0.9 V from 5 V).</td></tr>
</tbody>
</table>
<p>Three things to read carefully in this table:</p>
<ul>
<li><strong>Which column is the promise?</strong> For VIL the promise sits in the <em>Max</em> column (the maker's note: "Max" is the highest value still guaranteed to read as low); for VIH it sits in the <em>Min</em> column. Reading the wrong column is reading it backwards.</li>
<li><strong>Between 1.5 V and 3.0 V there is no promise.</strong> The pin may read 0 or 1 and may flutter. That is why the divider in section 6 must aim above 3.0 V in the worst case, not at "somewhere in the middle".</li>
<li><strong>The test condition travels with the number.</strong> VOH 4.1 V is promised only while the pin sources at most 20 mA at 5 V; beyond 20 mA the maker says plainly that the output voltage may be worse than the spec, and the pin is "not guaranteed" to source or sink more than the test level. This is exactly the 20 mA of sections 0 and 3. Example: a red LED (assumed Vf 2.0 V) through 220 Ω: computed from 5 V it gives 13.6 mA, from 4.1 V it gives (4.1 − 2.0) / 220 = 9.5 mA. Design so that the LED is still bright enough at both ends.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">3.0 V to Vcc + 0.5 V: read as HIGH (VIH min = 0.6·Vcc)</span><span class="lz-v">The chip surely sees a 1.</span></div>
<div class="lz-layer"><span class="lz-k">1.5 V to 3.0 V: no-promise zone</span><span class="lz-v">May read 0, may read 1, may flutter. Never design a signal to stay long in this zone.</span></div>
<div class="lz-layer"><span class="lz-k">−0.5 V to 1.5 V: read as LOW (VIL max = 0.3·Vcc)</span><span class="lz-v">The chip surely sees a 0.</span></div>
</div>
<p><strong>The total-current limit per port group.</strong> Notes 3 and 4 of the same table say that in steady state each pin may sink or source more than 20 mA, but the total per group must stay within a limit. The total sink current (IOL) per group must not exceed 100 mA, with three groups: C0 to C5; B0 to B5, D5 to D7 (with XTAL1, XTAL2); D0 to D4. The total source current (IOH) per group must not exceed 150 mA, with two groups: C0 to C5 together with D0 to D4; B0 to B5 together with D5 to D7. So besides the red lines of 40 mA per pin and 200 mA per chip there is a layer in between: the <em>port group</em> (program 01, scenario 9). If you exceed the test condition, VOL and VOH may be worse than the spec in the table above.</p>
<p><em>Note on the datasheet revision:</em> 7810D is the automotive revision (−40 °C to +125 °C). The commercial datasheet (DS40002061) or a newer revision may print different numbers on some lines (especially VOL and VOH, so treat 0.8 V and 4.1 V as the automotive values); in a real design open the revision of the chip you actually bought (see section 9).</p>
<p><strong>An important example: the maximum clock depends on voltage.</strong> <strong>Source of these numbers:</strong> the commercial datasheet DS40002061 lists speed grades (the automotive 7810D draws only 8 and 16 MHz at 2.7 V to 5.5 V, so it does not contain this 4/10/20 MHz table): 0 to 4 MHz when Vcc is 1.8 to 5.5 V; 0 to 10 MHz when Vcc is 2.7 to 5.5 V; 0 to 20 MHz when Vcc is 4.5 to 5.5 V. So a faster chip needs a higher voltage. Program 05 reads this table as steps (a cautious reading; the chart in your datasheet revision may allow finer values) and tests a few boards:</p>
<pre><code class="language-c">double max_mhz(double vcc) {
    if (vcc &lt; 1.8 || vcc &gt; 5.5) return 0.0;
    if (vcc &lt; 2.7) return 4.0;
    if (vcc &lt; 4.5) return 10.0;
    return 20.0;
}</code></pre>
<div class="out">== B. Board checks ==
UNO-style board, 5 V, 16 MHz     limit   20 MHz -&gt; inside the table
3.3 V board with 16 MHz clock    limit   10 MHz -&gt; OUTSIDE the table (not guaranteed)
3.3 V board with 8 MHz clock     limit   10 MHz -&gt; inside the table
battery 2.4 V with 8 MHz clock   limit    4 MHz -&gt; OUTSIDE the table (not guaranteed)
battery 2.4 V with 4 MHz clock   limit    4 MHz -&gt; inside the table</div>
<p>The useful result: a UNO-style board (5 V, 16 MHz) is inside the table; but a chip running at 3.3 V with a 16 MHz crystal is <em>outside</em> the speed grade: it may still run, but the maker does not guarantee it. That is why 3.3 V boards of the same family usually run at 8 MHz. A 2.4 V battery is the same story: only 4 MHz is safe by the table.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using "Typ" as a promise, or misreading the unit.</strong> A sensor that says "Typ 0.5 mA" may draw a much larger Max; your battery must be sized from Max. And mA versus µA differ by a thousand: a sleeping chip rated 0.1 µA is not 0.1 mA. How to avoid it: when designing power and batteries always use the Max column; write the unit next to every number (the Mars Climate Orbiter lesson).</p></div>

<h3>5. The pinout: from physical pin number to Arduino pin</h3>
<p>In IOT102 you wrote <code>digitalWrite(13, HIGH)</code>. But the chip only knows physical pins and port names. The <strong>Pin Configurations</strong> section is the map joining three ways of naming a pin: the <em>physical pin number</em> on the package (1 to 28), the <em>datasheet name</em> (like PB5), and the <em>Arduino board name</em> (like D13).</p>
<p>How to read the name: <code>PB5</code> is the letter <code>P</code> (port), the port letter (<code>B</code>) and the bit number (<code>5</code>): port B, bit 5. A port is a group of up to 8 pins controlled together (like a row of 8 switches, lesson 5.2 teaches it properly). The names in brackets beside it are the <em>alternate functions</em>: the same physical pin can work as plain I/O, or as an SPI line, I2C line or PWM output, depending on how you configure it. Program 02 encodes the pin table of the 28-pin DIP package and looks things up:</p>
<pre><code class="language-c">typedef struct {
    int pin;            // physical pin number on the DIP-28 package
    const char *name;   // datasheet name
    const char *alt;    // alternate functions
    const char *uno;    // name on the UNO board ("" if none)
    int pwm;            // 1 if it is a UNO PWM pin
} Pin;

const Pin *by_uno(const char *name) {
    for (int i = 0; i &lt; 28; i++) if (strcmp(PINS[i].uno, name) == 0) return &amp;PINS[i];
    return NULL;
}</code></pre>
<p><code>by_uno</code> scans the 28-element array for the record whose Arduino name matches and returns a pointer to it. Result:</p>
<div class="out">== Look up by Arduino name ==
D13  -&gt; physical pin 19 = PB5 (port B, bit 5), alt: SCK
D2   -&gt; physical pin  4 = PD2 (port D, bit 2), alt: INT0
D9   -&gt; physical pin 15 = PB1 (port B, bit 1), alt: OC1A
A0   -&gt; physical pin 23 = PC0 (port C, bit 0), alt: ADC0
A4   -&gt; physical pin 27 = PC4 (port C, bit 4), alt: ADC4,SDA</div>
<p>Pin D13 (the built-in LED of the UNO) is physical pin 19, named PB5, with the alternate function SCK of the SPI bus. Two more things stand out in the counts:</p>
<div class="out">== Power pins (need decoupling, see lesson 2.2) ==
pin  7 VCC  (supply)
pin  8 GND  (ground)
pin 20 AVCC (supply)
pin 22 GND  (ground)
supply pins: 2, ground pins: 2

== Counting what the UNO exposes ==
digital pins D0..D13: 14, analog pins A0..A5: 6, PWM pins: 6
PWM pins: D3(pin 5) D5(pin 11) D6(pin 12) D9(pin 15) D10(pin 16) D11(pin 17)

== Counting by port ==
port B has 8 pin names in the datasheet
port C has 7 pin names in the datasheet
port D has 8 pin names in the datasheet</div>
<ul>
<li>The chip has <strong>two supply pins Vcc/AVCC and two GND pins</strong> (pins 7, 8, 20, 22). Connect <em>all</em> of them, and each supply pair should have a 100 nF capacitor placed right next to the pins (lesson 2.2). AVCC is the separate supply of the ADC block; AREF is the ADC reference-voltage pin.</li>
<li>The six PWM pins of the UNO are D3, D5, D6, D9, D10, D11 (physical pins 5, 11, 12, 15, 16, 17): exactly the six PWM channels on the front page. Port B has 8 pin names, port C has 7, port D has 8: a total of 23, matching the "23 programmable I/O lines" on the front page. On the UNO, PB6 and PB7 are taken by the clock crystal, so the UNO exposes only 20 pins (D0 to D13 and A0 to A5). From one pin table we count numbers that agree with the front page: that is the sign you read it correctly.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — counting pins the wrong way, or mixing packages.</strong> The pinout in the datasheet is drawn <em>seen from above</em>. Pin 1 is next to the notch or dimple; count counter-clockwise. Plugging a DIP chip in backwards puts Vcc on the wrong pin and usually destroys it. The 32-pin TQFP has completely different pin numbers from the 28-pin DIP: never use the table of one package for the other.</p></div>

<h3>6. Inside the chip: what one pin looks like</h3>
<p>Why "−0.5 V to Vcc + 0.5 V"? Most chips have an electrostatic-protection structure at every pin; roughly, picture two <em>protection diodes</em> (lesson 2.4 taught that a diode is a one-way valve): one diode from the pin up to the Vcc rail, one from GND up to the pin. The real internal schematic differs from chip to chip; we use this simple model to make sense of the numbers. While the pin sits between GND and Vcc both diodes are shut and do nothing. When the pin voltage goes above Vcc by about one diode threshold (around 0.6 V for a small silicon diode), the upper diode conducts and pours current backwards into the chip's supply rail. That is the "half a volt" in the table: beyond it you rely on the protection structure, which is designed for short pulses such as static discharge, not for continuous current.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vcc rail</span><span class="lz-v">The upper protection diode runs from the pin up to here. Shut while the pin is below Vcc plus a threshold.</span></div>
<div class="lz-layer"><span class="lz-k">Physical pin</span><span class="lz-v">Touches the outside wire. Looking inside: a read buffer (PIN), a driver (one pull-up transistor, one pull-down transistor), and a switchable pull-up resistor.</span></div>
<div class="lz-layer"><span class="lz-k">Three registers control one port</span><span class="lz-v">DDR (direction: 1 means output), PORT (output level, or enables the pull-up when the pin is an input), PIN (reads the present level). Each pin matches one bit in each register.</span></div>
<div class="lz-layer"><span class="lz-k">GND rail</span><span class="lz-v">The lower protection diode runs from here up to the pin. Shut while the pin is above GND minus a threshold.</span></div>
</div>
<p>The safe way when an outside signal might exceed Vcc: never wire it straight to the pin. Program 03 models both ways (an example with the assumption that the protection diode conducts at 0.6 V above Vcc; this is not a real chip number). The first way, wiring through a series resistor to limit the injected current, is only a rescue and easy to overdo (see the 100 Ω row below); the second, a voltage divider (lesson 1.3), is the right design. Worst case for a 12 V source with resistor tolerance ±5% and source ±10%:</p>
<pre><code class="language-c">// Current into the protection diode when vin is wired through r_series (ohm) to the pin
double clamp_ma(double vin, double r_series) {
    double over = vin - (VCC + VD);
    return over &gt; 0 ? over / r_series * 1000.0 : 0.0;
}

// Output of a divider with r1 (top) and r2 (bottom)
double divider(double vin, double r1, double r2) { return vin * r2 / (r1 + r2); }</code></pre>
<div class="out">== A. 12 V into a pin through a series resistor (assumed VD=0.6 V, Vcc=5.0 V) ==
R=    100 ohm -&gt; current into the protection diode =   64.000 mA  DANGER: far above the 1 mA injection limit, can destroy the pin/chip
R=   1000 ohm -&gt; current into the protection diode =    6.400 mA  OVER the 1 mA injection limit: can damage the pin/chip
R=  10000 ohm -&gt; current into the protection diode =    0.640 mA  under 1 mA, but only for a short rescue
R= 100000 ohm -&gt; current into the protection diode =    0.064 mA  under 1 mA, but only for a short rescue
(a series resistor does not protect: the pin stays pinned near 5.6 V and the clamp current must stay under 1.0 mA; this is NOT part of the 40 mA pin rating. Use a divider or a level shifter)

== B. Divider 12 V -&gt; logic pin, worst case (resistors +-5%, source 12 V +-10%) ==
limits: pin must stay &lt;= 5.5 V and read HIGH above 3.0 V (datasheet 0.6*Vcc)
R1=10000 R2= 6800  nominal=4.86 V  min=4.11 V  max=5.66 V  margin +1.11 / -0.16 V  FAIL: too high
R1=10000 R2= 4700  nominal=3.84 V  min=3.22 V  max=4.51 V  margin +0.22 / +0.99 V  PASS
R1=10000 R2= 5600  nominal=4.31 V  min=3.63 V  max=5.05 V  margin +0.63 / +0.45 V  PASS
R1=10000 R2= 3300  nominal=2.98 V  min=2.48 V  max=3.53 V  margin -0.52 / +1.97 V  FAIL: may not read HIGH</div>
<p>Read part A first. The R = 100 Ω row is not "current limited, therefore safe": it pours <strong>64 mA into the clamp diode</strong>, 64 times the injection current the datasheet allows (±1.0 mA at Vcc = 5 V, Absolute Maximum table in section 3). That current can damage the pin or the whole chip. The 1 kΩ row still gives 6.4 mA, still over six times the limit. Only around 10 kΩ and above does the current fall under 1 mA (0.64 mA), yet the pin is still pinned near 5.6 V, which is above the permitted 5.5 V, the excess is dumped into the supply rail and can skew the ADC readings of neighbouring pins. So a series resistor is only a temporary rescue; a lasting clamp current must be very small (under 1 mA according to the maker's note).</p>
<div class="callout danger"><p><strong>Two easy misunderstandings.</strong> (1) The clamp (injection) current is a separate current with its own limit; it is <em>not</em> counted in "40 mA per pin": 40 mA is the current a pin sources or sinks inside the valid voltage range, not a permit to push 30 mA through the clamp diode. (2) "A resistor makes it safe" is wrong. When an outside signal may exceed Vcc, use a <strong>voltage divider</strong> (part B) or a <strong>level-shifter IC</strong>; do not rely on the protection diode.</p></div>
<p>Part B, the divider, now uses real numbers: the minimum HIGH level is VIH min = 0.6·Vcc = 3.0 V (table in section 4), and the upper limit is Vcc + 0.5 V = 5.5 V. The pair 10 kΩ and 6.8 kΩ looks nice at nominal (4.86 V) but exceeds 5.5 V in the worst case (5.66 V). The pair 10 kΩ and 3.3 kΩ drops to 2.48 V when source and resistors both lean low: under 3.0 V, so the chip may not read HIGH. The pairs 10 kΩ with 4.7 kΩ and with 5.6 kΩ pass both conditions; the 5.6 kΩ pair is better balanced (+0.63 V of room over VIH min and +0.45 V under 5.5 V), while the 4.7 kΩ pair has only +0.22 V on the VIH side. When the outside source falls to 0 V the pin falls to 0 V too, below VIL max = 1.5 V, so it reads LOW correctly. The 0.6 V diode voltage is still an assumption of this example; the numbers 3.0 V, 5.5 V and 1.0 mA are real datasheet numbers (lesson 4.4 teaches logic levels on its own).</p>
<p><strong>What if you wire 5 V to a pin of a 3.3 V chip?</strong> Same principle: a pin may only be half a volt above Vcc, so 5 V on a 3.3 V chip's pin is beyond the red line and many 3.3 V chips can be damaged. Every chip has its own Absolute Maximum line; read the line of that exact chip before wiring (lesson 4.4).</p>
<p><strong>Down to the real registers.</strong> In Arduino code, <code>pinMode(2, OUTPUT)</code> really sets bit 2 of <code>DDRD</code>. We try it with a "fake register": a <code>uint8_t</code> (8-bit unsigned integer) variable plays the 8-bit register. Three bit operations to know, one example each: <code>1 &lt;&lt; 2</code> shifts the number 1 left by 2 places, giving <code>00000100</code> (bit 2 is 1); <code>x |= mask</code> sets the bits that are in <code>mask</code> without touching the others; <code>x ^= mask</code> flips exactly the bits in <code>mask</code> (0 becomes 1, 1 becomes 0). Program 08:</p>
<pre><code class="language-c">// On the real chip DDRD and PORTD are special memory cells; here they are plain variables so we can test on a computer.
static uint8_t DDRD = 0, PORTD = 0;
#define PD2 2
#define PD3 3
#define PD4 4

void setup(void) { DDRD |= (1 &lt;&lt; PD2) | (1 &lt;&lt; PD3) | (1 &lt;&lt; PD4); }   // set 3 bits to 1 = those 3 pins are outputs
void toggle(int bit) { PORTD ^= (1 &lt;&lt; bit); }                          // XOR flips exactly 1 bit</code></pre>
<div class="out">== PORTD/DDRD bit pictures: bit 7 .. bit 0 ==
start DDRD                00000000  (0x00)
after setup(): DDRD       00011100  (0x1C)
start PORTD               00000000  (0x00)
toggle PD2 -&gt; PORTD       00000100  (0x04)
toggle PD3 -&gt; PORTD       00001100  (0x0C)
toggle PD4 -&gt; PORTD       00011100  (0x1C)
toggle PD2 -&gt; PORTD       00011000  (0x18)
toggle PD3 -&gt; PORTD       00010000  (0x10)
toggle PD4 -&gt; PORTD       00000000  (0x00)</div>
<p>After <code>setup()</code>, <code>DDRD</code> is <code>00011100</code>: bits 2, 3, 4 are 1, so the three pins PD2, PD3, PD4 (physical pins 4, 5, 6 by the pin table in section 5) are outputs. Each call to <code>toggle</code> flips exactly one bit of <code>PORTD</code>: the matching pin changes level and the others stay as they are. This is exactly the logic of the sketch that runs in the simulator in the 🔌 section. Lesson 5.2 explains why writing to a variable changes the voltage on a real pin.</p>

<h3>7. Characteristic graphs: reading the curve instead of just the table</h3>
<p>A table gives a few points; a <strong>graph</strong> (in the Typical Characteristics section) gives the whole curve. Three ways of reading that fit every graph:</p>
<ol>
<li><strong>Read the title and the conditions.</strong> For example "Forward current vs forward voltage, Ta = 25 °C" means forward current against forward voltage, measured at 25 °C. Do not use it for a 70 °C environment.</li>
<li><strong>Look at the axes.</strong> Many graphs use a <em>log scale</em>: every major gridline is 10 times the previous. Currents 1, 10, 100 mA are evenly spaced. Interpolating "halfway" must be done on the log, not linearly.</li>
<li><strong>See whether there are several curves.</strong> Several curves usually mean several temperatures or supply voltages. Pick the curve that matches your conditions, or the worst one.</li>
</ol>
<p>Microcontroller datasheets also have many graphs. For example the supply current of a running chip grows with the clock frequency and with the supply voltage; the current in sleep mode is far lower than when running. That is where you find numbers to compute battery life (chapter 7). We practise graph reading with an <em>assumed</em> LED (not a real part number): program 04 takes a few points read off a current–voltage curve, interpolates on the log, then uses them to choose a resistor.</p>
<pre><code class="language-c">double vf_at(double if_ma) {
    for (int i = 0; i + 1 &lt; NPT; i++)
        if (if_ma &gt;= CURVE[i].if_ma &amp;&amp; if_ma &lt;= CURVE[i + 1].if_ma) {
            double t = (log10(if_ma) - log10(CURVE[i].if_ma)) / (log10(CURVE[i + 1].if_ma) - log10(CURVE[i].if_ma));
            return CURVE[i].vf + t * (CURVE[i + 1].vf - CURVE[i].vf);
        }
    return NAN;
}</code></pre>
<div class="out">== A. Reading the curve (assumed LED, typical, 25 C) ==
If =   0.5 mA -&gt; Vf = 1.718 V
If =   3.0 mA -&gt; Vf = 1.856 V
If =  10.0 mA -&gt; Vf = 1.980 V
If =  15.0 mA -&gt; Vf = 2.027 V
If =  25.0 mA -&gt; Vf = 2.093 V
from 1 mA to 20 mA (x20) Vf rises only 0.30 V</div>
<p>From 1 mA to 20 mA (20 times more) the voltage only creeps up by 0.30 V: just as lesson 2.4 said, an LED obeys current, not voltage. Now choose the resistor. Because Vf depends on the current, we find the real current by bisection: try a current, compute the LED voltage, compute the current that voltage requires, and nudge until the two currents agree (this is how people work when a simple formula cannot solve it):</p>
<div class="out">== B. Pick the resistor for ~10 mA from 5 V using the curve ==
first guess R = (5.0 - 1.98) / 0.010 = 302 ohm
R=270 ohm -&gt; real current = 11.14 mA at 5.0 V, 5.17 mA at 3.3 V
R=330 ohm -&gt; real current = 9.18 mA at 5.0 V, 4.28 mA at 3.3 V
R=390 ohm -&gt; real current = 7.82 mA at 5.0 V, 3.66 mA at 3.3 V
R=470 ohm -&gt; real current = 6.53 mA at 5.0 V, 3.07 mA at 3.3 V</div>
<p>The quick formula gives 302 Ω; from the standard E12 series (lesson 2.1), 330 Ω gives 9.18 mA at 5 V but only 4.28 mA at 3.3 V: clearly dimmer. The same resistor, two supplies, two brightnesses, and the graph gives you a concrete number instead of a guess. Finally, the Min / Typ / Max column of the assumed LED:</p>
<div class="out">== C. Min / Typ / Max column at the test current (assumed values at 20 mA) ==
Vf Min = 1.8 V -&gt; I with R=330 ohm: 9.70 mA at 5.0 V, 4.55 mA at 3.3 V
Vf Typ = 2.0 V -&gt; I with R=330 ohm: 9.09 mA at 5.0 V, 3.94 mA at 3.3 V
Vf Max = 2.4 V -&gt; I with R=330 ohm: 7.88 mA at 5.0 V, 2.73 mA at 3.3 V
design rule: check the brightest case (Vf Min) against the current limit,
             and the dimmest case (Vf Max) against 'still bright enough'.</div>
<p>With R = 330 Ω at 5 V the current falls between 7.88 and 9.70 mA depending on each LED's Vf. Design rule: check the brightest case (Vf Min) against the current limit, and the dimmest case (Vf Max) against "still bright enough".</p>
<p><strong>The derating curve.</strong> Many maximum ratings fall as ambient temperature rises. A datasheet shows this as a graph or writes "derate linearly by X mA per °C above 25 °C". Program 06 uses an assumed LED (30 mA at 25 °C, falling 0.4 mA per °C above 25 °C; practice numbers):</p>
<div class="out">== Derating table (assumed LED: 30 mA at 25 C, minus 0.4 mA per C above 25 C) ==
ambient 25 C -&gt; allowed  30.0 mA
ambient 40 C -&gt; allowed  24.0 mA
ambient 55 C -&gt; allowed  18.0 mA
ambient 70 C -&gt; allowed  12.0 mA
ambient 85 C -&gt; allowed   6.0 mA

== Check a design: LED at 20 mA ==
ambient 25 C: 20 mA vs allowed  30.0 mA -&gt; ok
ambient 40 C: 20 mA vs allowed  24.0 mA -&gt; ok
ambient 55 C: 20 mA vs allowed  18.0 mA -&gt; TOO MUCH
ambient 70 C: 20 mA vs allowed  12.0 mA -&gt; TOO MUCH
ambient 85 C: 20 mA vs allowed   6.0 mA -&gt; TOO MUCH

highest ambient for 20 mA: 50.0 C</div>
<p>An LED running at 20 mA on a 25 °C desk is fine, but if the box sits behind a car windshield in strong sun (assumed environment of 55 °C or more) the design already exceeds the allowance. How to prevent it: when the product works somewhere hot, look up the derating curve and choose a lower current.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading a graph under the wrong conditions or the wrong scale.</strong> Taking a point from the 25 °C curve to design an outdoor box, or interpolating linearly on a log axis, both give large errors. How to avoid it: read the title, check the axes, pick the right curve; when in doubt take the worse side.</p></div>

<h3>8. The sample application circuit: the maker already shows how to wire it</h3>
<p>The <strong>Application Circuits</strong> section is the "do not invent, just copy" part: the maker gives the minimum wiring that makes the chip run. For an ATmega328P running by itself on a breadboard, the needed blocks are (this is the common circuit; compare with the maker's page and Arduino's guide when you build it for real):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Power: pins 7 (Vcc) and 20 (AVCC) to +5 V</div><div class="lz-nsub">Connect both. The datasheet advises connecting AVCC to Vcc (through a filter if you need an accurate ADC).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ground: pins 8 and 22 to GND</div><div class="lz-nsub">Connect both GND pins; common ground with the supply (lesson 1.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">100 nF capacitors right at the supply pins</div><div class="lz-nsub">Bypass/decoupling capacitors (lesson 2.2): they supply the instant current bursts that a long supply wire cannot, and reduce noise.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">RESET (pin 1) pulled up to Vcc through a resistor</div><div class="lz-nsub">Keeps the chip running when nobody presses reset. A common example uses 10 kΩ; a push button from RESET to GND restarts the chip.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Crystal across pins 9 and 10, two capacitors to GND</div><div class="lz-nsub">Each crystal pin has a capacitor to GND; the value depends on the crystal (computed below).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Test with an LED + resistor on pin 19 (D13)</div><div class="lz-nsub">If it blinks, power, clock and programming all work.</div></div></div>
</div>
<p>The picture above (if shown) illustrates a DIP chip on a breadboard with a small crystal, two ceramic capacitors, a resistor and a small LED wired up. The text below makes sense even without the picture.</p>
<p><strong>The crystal capacitors.</strong> A crystal (a precise oscillating component that makes the clock) has a parameter in its own datasheet: the <strong>load capacitance CL</strong>. The circuit must "look like" exactly this CL for the crystal to oscillate at the right frequency. The standard formula: <code>CL = C1 × C2 / (C1 + C2) + Cstray</code>, where C1, C2 are the two capacitors to GND and Cstray is the stray capacitance of the wiring and pins (a few pF). Program 07 computes with the assumption that the crystal needs CL = 18 pF and Cstray = 4 pF (both are practice examples; you must take the real numbers from your crystal's datasheet):</p>
<pre><code class="language-c">double cl_pf(double c1, double c2, double cstray) { return c1 * c2 / (c1 + c2) + cstray; }</code></pre>
<div class="out">== Crystal wants CL = 18 pF, assumed Cstray = 4 pF ==
C1=C2=12 pF -&gt; CL = 10.00 pF  (error -8.00 pF)
C1=C2=15 pF -&gt; CL = 11.50 pF  (error -6.50 pF)
C1=C2=18 pF -&gt; CL = 13.00 pF  (error -5.00 pF)
C1=C2=22 pF -&gt; CL = 15.00 pF  (error -3.00 pF)
C1=C2=27 pF -&gt; CL = 17.50 pF  (error -0.50 pF)
C1=C2=33 pF -&gt; CL = 20.50 pF  (error +2.50 pF)
exact C1=C2 for the target: 28.0 pF -&gt; pick the nearest standard value 27 pF</div>
<p>With two 22 pF capacitors (a common value) CL only reaches 15 pF, 3 pF off the target; two 27 pF capacitors come closest (0.5 pF off). Wiring also matters: a different Cstray gives a different CL, so place the crystal close to the chip with short wires.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the sample circuit in the datasheet is a starting point, not a finished design.</strong> The sample assumes a clean supply, short wires and a light load. Your board with motors, long wires and a noisy supply needs extra filter capacitors, protection diodes and careful routing. How to work: copy the sample circuit as the core, then add protection for your own peripherals.</p></div>

<h3>9. Swapping chips, errata and a few good habits</h3>
<p>The semiconductor shortage of 2020 to 2023 left many makers unable to buy parts they had used: they had to switch to other part numbers, sometimes similar but not identical. General experience (not tied to one chip): before swapping a part number, put the two datasheets side by side and check these points.</p>
<ul>
<li><strong>Package and pinout:</strong> same pin count, same positions for the power pins?</li>
<li><strong>Voltage range and maximum clock by voltage:</strong> the same speed grade at the voltage you use?</li>
<li><strong>Absolute maximum ratings and electrical characteristics:</strong> do the pins take comparable current and voltage?</li>
<li><strong>Peripherals and Errata:</strong> are the timers, ADC and buses you use all there, and does the chip have a known bug that affects you?</li>
<li><strong>Datasheet revision:</strong> always use the latest, and keep the revision you used in the project repository.</li>
</ul>
<p>A good habit in code: when you write a register configuration line, note the table or section of the datasheet you used, for example <code>// DDRD bit 2 = 1: output (datasheet, I/O-Ports section)</code>. Half a year later (or for someone else) opening the code shows where that number came from.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi, a new Arduino UNO project</a> (it runs right away, no login needed). Wire three LEDs to the chip pins PD2, PD3, PD4, which are D2, D3, D4 on the UNO board (check the pin table in section 5: physical pins 4, 5, 6).</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>Connects to</th></tr></thead>
<tbody>
<tr><td>LED 1 (anode, long leg)</td><td>A</td><td>220 Ω resistor ⇒ UNO D2</td></tr>
<tr><td>LED 2 (anode)</td><td>A</td><td>220 Ω resistor ⇒ UNO D3</td></tr>
<tr><td>LED 3 (anode)</td><td>A</td><td>220 Ω resistor ⇒ UNO D4</td></tr>
<tr><td>All three LEDs (cathode)</td><td>C</td><td>⇒ UNO GND</td></tr>
</tbody>
</table>
<p>Paste this code into <code>sketch.ino</code>:</p>
<pre><code class="language-language-cpp">// Toggle pins PD2, PD3, PD4 through registers (physical pins 4, 5, 6)
void setup() {
  DDRD |= (1 &lt;&lt; PD2) | (1 &lt;&lt; PD3) | (1 &lt;&lt; PD4);   // 3 bits = 1: those 3 pins are outputs
}

void loop() {
  PORTD ^= (1 &lt;&lt; PD2); delay(250);   // flip PD2
  PORTD ^= (1 &lt;&lt; PD3); delay(250);   // flip PD3
  PORTD ^= (1 &lt;&lt; PD4); delay(250);   // flip PD4
}</code></pre>
<p>(this code runs on Wokwi or a real board — see 🔌; the logic is the same as program 08 above.) Press the Start button (green arrow) to run.</p>
<p><strong>You will see:</strong> every 250 ms one LED changes state. In the first three beats the three LEDs light up one after another in the order D2, D3, D4; in the next three beats they switch off in the same order; then the cycle repeats. This bit sequence is the table of program 08. If you swap two LEDs, the lighting order swaps too: you have just verified the pinout. To watch the LED current change with the resistor as in section 7, build a source + resistor + LED circuit on <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> (done in lesson 2.4).</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>You need a C compiler (<code>cc</code> or <code>gcc</code>; on Mac install the Xcode Command Line Tools, on Windows use MinGW or WSL). The files are in the folder <code>chay/emb-2-5-datasheet/</code>. For each program, compile and then run:</p>
<pre><code class="language-language-bash">cc -std=c11 -Wall -O2 -o 01-abs-max 01-abs-max.c -lm
./01-abs-max
cc -std=c11 -Wall -O2 -o 02-so-do-chan 02-so-do-chan.c
./02-so-do-chan
cc -std=c11 -Wall -O2 -o 03-kep-chan 03-kep-chan.c
./03-kep-chan</code></pre>
<p>Do the same with <code>04-do-thi-led.c</code>, <code>05-toc-do-vcc.c</code>, <code>06-giam-tai.c</code>, <code>07-thach-anh.c</code> and <code>08-thanh-ghi-chan.c</code> (the flag <code>-lm</code> is needed by programs with math functions such as <code>log10</code>). Each program prints a heading like <code>== ... ==</code> for every part. Try editing a few values and run again to see the result change.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Choosing parts from the datasheet.</strong> A hardware engineer filters parts by the parameter table (voltage, current, package, working temperature) on the distributor's page, then opens the datasheet to check Absolute Maximum and the electrical characteristics before adding the part to the bill of materials (BOM).</li>
<li><strong>Schematic review, pin by pin.</strong> The reviewer walks through every microcontroller pin and asks: what is it connected to, what is the highest voltage that can appear (including when a cable is plugged in, including pulses), is that inside the allowed range? There are policies for keeping a margin from the red line; the exact number is each company's rule, there is no universal one.</li>
<li><strong>Power and heat.</strong> Maximum current is checked against the product's highest ambient temperature with the derating curve; tests measure the real values against predictions.</li>
<li><strong>Datasheet version control.</strong> The datasheet and errata used by a project are stored in the repository next to the source code; when the maker updates them, a note records that someone read the change. Register-configuration code carries the datasheet section in a comment (as in section 9 above), so the next person can check it.</li>
<li><strong>Second sources.</strong> For important parts, purchasing and engineers together decide on substitute part numbers already checked against the list in section 9, so a supply-chain disruption does not stop the product.</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"What is the difference between Absolute Maximum Ratings and the recommended operating conditions?"</strong> Absolute Maximum is the limit beyond which the chip may be damaged; the maker does not promise correct operation there. The operating conditions are the region where the maker promises correct operation; we design inside it and keep a margin from the red line.</li>
<li><strong>"Is running an ATmega328P at 3.3 V with a 16 MHz crystal fine?"</strong> By the Speed Grades table of the commercial datasheet the chip is guaranteed up to 10 MHz at 2.7 to 5.5 V; 16 MHz needs 4.5 V or more in a cautious reading. Lower the clock (for example 8 MHz) or raise the voltage; check the chart in the datasheet to be sure.</li>
<li><strong>"Can the Typ number in a datasheet be used for design?"</strong> Typ only describes the usual value, it is not a promise. Design with Min/Max, add part tolerances and temperature; Typ is only for quick estimates.</li>
</ul>

<h3>Related knowledge: links to other lessons</h3>
<ul>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">Lesson 2.4 Diodes and LEDs</a>: LED current, worst case and protection diodes, background for sections 6 and 7.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">Lesson 2.2 Capacitors</a>: why a 100 nF capacitor sits next to the supply pins (section 8).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">Lesson 4.1 Schematics</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4 Logic levels</a>: reading symbols and looking up VIH, VIL when joining a 5 V chip with a 3.3 V chip.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Lesson 5.2 Registers</a>: why writing a variable changes a real pin; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">lesson 5.1</a> reads the chip's block diagram.</li>
<li><a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 lesson 6.4 LM35</a>: try this reading method on the datasheet of the temperature sensor you already used.</li>
<li><a href="/courses/computer-organization-and-architecture">CEA201 Computer architecture</a>: Flash, SRAM and registers from the CPU architecture side (further reading).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Download the ATmega328P datasheet from the Microchip page (link at the end of the lesson). Press Ctrl+F, search "Absolute Maximum", and compare the four lines in section 3 and the four lines VIL, VIH, VOL, VOH in section 4 with your PDF. Write down the page number and the revision code (such as 7810D).</li>
<li>Open <code>01-abs-max.c</code> and add a scenario to the array <code>list[]</code>: "relay module 15 mA" with <code>vcc=5.0, pin_v=5.0, pin_ma=15.0, grp_ma=15.0, total_ma=20.0</code>. Compile and run. Expected result: <code>OK</code>.</li>
<li>Open <code>05-toc-do-vcc.c</code>, add to the array <code>t[]</code> the line <code>{"3.3 V with 12 MHz", 3.3, 12.0}</code> and change the loop to 6 elements. Predict first, then run. Expected result: <code>OUTSIDE the table</code> (the limit is 10 MHz at 3.3 V).</li>
<li>Open <code>06-giam-tai.c</code>, change <code>SLOPE</code> from 0.4 to 0.5 and run again. Compute by hand first: <code>25 + (30 − 20) / 0.5</code>. Expected result: the line <code>highest ambient for 20 mA: 45.0 C</code>.</li>
<li>Build the sketch from the 🔌 section on Wokwi; change the order in <code>loop()</code> to PD4, PD3, PD2 and watch the lighting order follow.</li>
</ol>
<p><strong>Done when:</strong> you see exactly the three outputs listed in steps 2, 3 and 4, you have written down the page number of the Absolute Maximum table in the PDF, and the LEDs on Wokwi light in the new order.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Datasheet</span><span class="v">The specification sheet written by the maker, where every limit and usage rule of a part is looked up.</span></div>
<div class="kv"><span class="k">Absolute Maximum Ratings</span><span class="v">The limits beyond which the chip may be permanently damaged; not a level to use day to day.</span></div>
<div class="kv"><span class="k">Min / Typ / Max</span><span class="v">Three value columns; only Min and Max are promises, Typ just describes the usual level.</span></div>
<div class="kv"><span class="k">Pin configuration</span><span class="v">A picture of the package with the number and name of every pin, drawn as seen from above; PB5 is port B (a port is a group of up to 8 pins), bit 5.</span></div>
<div class="kv"><span class="k">VIL, VIH, VOL, VOH</span><span class="v">The voltage thresholds the chip promises to read as LOW/HIGH (VIL max, VIH min) and the pin voltage it outputs at the 20 mA test current (VOL max, VOH min).</span></div>
<div class="kv"><span class="k">Derating</span><span class="v">The allowed current or power falls as ambient temperature rises.</span></div>
<div class="kv"><span class="k">Speed grade</span><span class="v">The maximum clock frequency guaranteed over a range of supply voltage.</span></div>
<div class="kv"><span class="k">Load capacitance CL</span><span class="v">The capacitance the circuit must present so the crystal oscillates at the right frequency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A datasheet is the maker's promise document, used to look up the section you need, not to read from the first page to the end.</li>
<li>Absolute maximum ratings are the red line; design in the operating-conditions region with a margin: 40 mA per pin (Absolute Maximum) is the red line, while 20 mA is the test condition of VOL/VOH in the DC Characteristics table, which comes with per-port-group limits.</li>
<li>The Min and Max columns are promises, Typ is not; VIL is promised in Max, VIH in Min (at 5 V: 1.5 V and 3.0 V); always carry the unit with every number.</li>
<li>The pinout joins three ways of naming a pin: physical pin number, port and bit name (PB5), Arduino name (D13).</li>
<li>Graphs give curves: read the conditions and axis scales, and pick the curve that matches your environment.</li>
<li>The sample application circuit is the starting point: power, ground, bypass capacitors, RESET, crystal; then add protection for your own peripherals.</li>
</ul>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P product page (Microchip)</span><span class="lc-sub">Where to download the latest datasheet, with errata and ordering codes. Open the Absolute Maximum Ratings table to check section 3.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P family datasheet (PDF)</span><span class="lc-sub">Use Ctrl+F for "Absolute Maximum", "Pin Configurations", "Speed Grades". Always compare with the latest revision on the product page.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (official docs)</span><span class="lc-sub">Board specs, pins and current limits from Arduino's side, to compare with the chip datasheet.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun: Diodes</span><span class="lc-sub">Revise diodes and forward voltage, the base for the protection diodes and graphs in sections 6 and 7.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">NASA: Mars Climate Orbiter</span><span class="lc-sub">Official page on the mission lost in 1999 over a unit mismatch, a lesson for every number in a datasheet.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to use the Arduino UNO simulator in the browser for the 🔌 section.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Datasheet</span>
<h2>Datasheet là bản cam kết của nhà sản xuất: biết mở đúng mục (trang đầu, thông số tuyệt đối tối đa, sơ đồ chân, đồ thị, mạch mẫu) là bạn tự trả lời được câu "chip này chịu được gì"</h2>
<p class="lead">Ở IOT102 bạn nghe "mỗi chân chỉ chịu 20 mA" hay "nối LED với điện trở 220 Ω" như những điều có sẵn. Bài này chỉ cho bạn con số đó nằm ở đâu: trong <strong>datasheet</strong> (tài liệu dữ liệu kỹ thuật, tờ thông số của một linh kiện). Bạn sẽ học cách mở một datasheet dày hàng trăm trang mà không sợ: đọc trang đầu, bảng thông số tuyệt đối tối đa, sơ đồ chân, đồ thị đặc tính và mạch ứng dụng mẫu, rồi kiểm lại bằng những chương trình chạy thật.</p>

<h3>0. Datasheet nằm ở đâu quanh bạn</h3>
<p><strong>Liên tưởng đời thường.</strong> Khi mua máy giặt, bạn có hai thứ: quảng cáo ngoài hộp và sách hướng dẫn bên trong. Quảng cáo nói "giặt được 8 kg". Sách hướng dẫn nói: "tối đa 8 kg đồ khô, điện áp 220 V, không dùng ổ cắm kéo dài, nhiệt độ nước không quá mức ghi ở trang 12". Datasheet là cuốn sách hướng dẫn đó, nhưng do chính nhà sản xuất chip viết và có <em>giá trị cam kết</em>: nếu bạn dùng trong những điều kiện ghi trong đó mà chip sai, lỗi thuộc về hãng; nếu bạn vượt điều kiện, lỗi thuộc về bạn.</p>
<p>Ba tình huống thật bạn sẽ gặp:</p>
<ul>
<li><strong>Lab ở trường (FPTU):</strong> bạn mượn bộ KIT Arduino ở thư viện. Giáo trình nói "đừng lấy quá 20 mA từ một chân". Vì sao 20 mà không phải 40? Câu trả lời nằm ở hai bảng khác nhau trong datasheet của ATmega328P: 40 mA ở bảng Absolute Maximum Ratings, còn 20 mA ở bảng DC Characteristics (là điều kiện thử của VOL và VOH). Mục 3 và mục 4 của bài này cho bạn thấy từng bảng.</li>
<li><strong>Đồ án nhóm:</strong> bạn muốn thêm một cảm biến, trong ba cửa hàng có ba mã gần giống nhau. Chỉ datasheet mới cho biết cái nào chạy bằng 3,3 V, cái nào xuất tín hiệu 5 V, cái nào cần thêm điện trở.</li>
<li><strong>Đi làm (OJT):</strong> khi review sơ đồ mạch, người hướng dẫn hỏi "chân này nối với cái gì, datasheet cho phép bao nhiêu volt?". Câu trả lời đúng là một con số kèm tên bảng, không phải "em nghĩ là được".</li>
</ul>
<p><strong>Một vụ có thật về "đọc sai đơn vị".</strong> Tàu thăm dò Mars Climate Orbiter của NASA bị mất khi tới sao Hỏa ngày 23/9/1999. Báo cáo điều tra của NASA kết luận: phần mềm mặt đất tính lực đẩy theo đơn vị pound-force giây (hệ Anh), trong khi phần mềm dẫn đường mong đợi newton giây (hệ mét). Hai bên đều "đúng" nếu đọc riêng, nhưng không ai đối chiếu đơn vị ở chỗ giao tiếp. Datasheet có cột <em>Unit</em> (đơn vị) vì lý do đó: mA khác µA, MHz khác kHz, và một dòng sai đơn vị đủ làm sai cả thiết kế. Cách phòng: mỗi con số lấy từ datasheet, viết luôn đơn vị cạnh nó, cả trong mã lẫn trong ghi chú.</p>
<p>↪ <strong>Đã học ở IOT102:</strong> bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">2.2 Bên trong ATmega328</a> đã nêu 32 KB Flash, 2 KB SRAM, 20 mA mỗi chân, 200 mA cho cả chip; bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Đọc hiểu linh kiện</a> dạy nhìn linh kiện thật. Bài này đi sâu: các con số ấy nằm trong mục nào, "tối đa" và "khuyến nghị" khác nhau thế nào, và tự kiểm bằng chương trình.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trang đầu</span><span class="lz-d">Chip này là gì, có gì, đóng gói kiểu nào. Quyết định "có đáng đọc tiếp không".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thông số tuyệt đối tối đa</span><span class="lz-d">Vạch đỏ: vượt qua là có thể hỏng vĩnh viễn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sơ đồ chân</span><span class="lz-d">Mỗi chân vật lý làm việc gì, nối vào đâu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đồ thị đặc tính</span><span class="lz-d">Chip cư xử thế nào khi đổi nhiệt độ, điện áp, dòng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Mạch ứng dụng mẫu</span><span class="lz-d">Hãng chỉ cách nối chip vào mạch thật để chạy được.</span></div>
</div>

<h3>1. Datasheet là gì, và vì sao không đọc từ trang 1 tới hết</h3>
<p>Datasheet của ATmega328P dày hàng trăm trang vì nó mô tả mọi thứ bên trong chip. Nó giống <em>từ điển</em> hơn là truyện: bạn không đọc từ đầu tới cuối mà <strong>tra đúng mục khi cần</strong>. Một điểm hay làm người mới hoang mang: datasheet này dùng chung cho cả một họ chip (ATmega48A/PA, 88A/PA, 168A/PA, 328, 328P), nên nhiều bảng có nhiều cột, mỗi cột một chip. Bạn chỉ đọc cột của chip mình có.</p>
<p>Các hãng sắp xếp hơi khác nhau, nhưng phần lớn datasheet có các mục sau (tên tiếng Anh viết kèm, vì bạn sẽ gặp đúng các tên này khi tìm trong PDF):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Features (đặc điểm) và Description (mô tả)</span><span class="lz-v">Trang đầu: chip làm được gì, bộ nhớ, ngoại vi, dải điện áp, tốc độ. Đọc 2 phút là biết có phù hợp không.</span></div>
<div class="lz-layer"><span class="lz-k">Pin Configurations (sơ đồ chân)</span><span class="lz-v">Hình vỏ chip nhìn từ trên xuống, mỗi chân có số và tên. Mục 5 của bài.</span></div>
<div class="lz-layer"><span class="lz-k">Block Diagram (sơ đồ khối)</span><span class="lz-v">Bên trong chip có những khối nào và nối với nhau ra sao. Bài 5.1 sẽ đọc kỹ.</span></div>
<div class="lz-layer"><span class="lz-k">Absolute Maximum Ratings (thông số tuyệt đối tối đa)</span><span class="lz-v">Vạch đỏ không được chạm. Mục 3 của bài.</span></div>
<div class="lz-layer"><span class="lz-k">Electrical / DC Characteristics (đặc tính điện) và Speed Grades (bậc tốc độ)</span><span class="lz-v">Điều kiện hoạt động đúng cùng bảng Min / Typ / Max. Mục 4.</span></div>
<div class="lz-layer"><span class="lz-k">Typical Characteristics (đặc tính điển hình)</span><span class="lz-v">Các đồ thị. Mục 7.</span></div>
<div class="lz-layer"><span class="lz-k">Application Circuits (mạch ứng dụng), Packaging và Ordering Information (đóng gói, mã đặt hàng)</span><span class="lz-v">Cách nối chip vào mạch thật; kích thước vỏ; hậu tố mã. Mục 8.</span></div>
<div class="lz-layer"><span class="lz-k">Errata (lỗi đã biết của chip) và Revision History (lịch sử sửa tài liệu)</span><span class="lz-v">Chip nào cũng có lỗi nhỏ; hãng ghi ở đây. Luôn xem bản mới nhất.</span></div>
</div>
<div class="callout ok"><p><strong>Cách tìm datasheet đúng.</strong> Vào trang chính thức của hãng (ATmega328P: trang sản phẩm trên microchip.com, link ở cuối bài), tải PDF. Đừng tin bản chép lại trên diễn đàn vì có thể là phiên bản cũ. Trong PDF dùng Ctrl+F gõ "Absolute Maximum" hoặc "Pin Configurations": hầu hết mọi việc cần làm đều bắt đầu từ một lần tìm kiếm.</p></div>

<h3>2. Trang đầu: đọc gì trong 2 phút</h3>
<p>Trang đầu có tên chip, một dòng mô tả, và danh sách <strong>Features</strong>. Với họ ATmega328P, bạn đọc ra được các điều sau (theo trang đầu datasheet Microchip của họ ATmega328P; hãy mở PDF kiểm lại):</p>
<table>
<thead><tr><th>Mục trên trang đầu</th><th>ATmega328P ghi</th><th>Nghĩa với bạn</th></tr></thead>
<tbody>
<tr><td>Bộ nhớ chương trình / dữ liệu</td><td>32 KB Flash, 1 KB EEPROM, 2 KB SRAM</td><td>Cỡ chương trình tối đa, chỗ lưu thiết lập, chỗ cho biến khi chạy (xem IOT102 bài 2.2).</td></tr>
<tr><td>Số lần ghi xoá</td><td>10.000 lần cho Flash, 100.000 lần cho EEPROM</td><td>EEPROM chịu ghi nhiều hơn Flash nhưng vẫn có hạn: đừng ghi liên tục trong <code>loop()</code> (IOT102 bài 9.1).</td></tr>
<tr><td>Chân vào/ra lập trình được</td><td>23 đường (bản 28 chân)</td><td>Tối đa 23 chân bạn điều khiển; ta sẽ đếm lại bằng chương trình ở mục 5.</td></tr>
<tr><td>Dải điện áp nguồn</td><td>1,8 V đến 5,5 V (datasheet thương mại DS40002061; bản ô tô 7810D ghi 2,7 V đến 5,5 V)</td><td>Chạy được cả pin 3,3 V lẫn USB 5 V; nhưng tần số tối đa phụ thuộc điện áp (mục 4).</td></tr>
<tr><td>Ngoại vi</td><td>PWM 6 kênh; ADC 10 bit; USART, SPI, I2C (2-wire)</td><td>Các khối ta học ở chương 5, 8, 10.</td></tr>
<tr><td>Kiểu vỏ (package)</td><td>nhiều kiểu, như 28 chân PDIP, 32 chân TQFP</td><td>Cùng một chip nhưng chân khác nhau, đọc bản đúng với vỏ bạn cầm.</td></tr>
</tbody>
</table>
<p>Một chi tiết cho thấy vì sao phải đọc đúng vỏ: bản ADC trong datasheet có 6 kênh với vỏ PDIP 28 chân, nhưng 8 kênh với vỏ TQFP/QFN 32 chân (thêm ADC6 và ADC7). Board Arduino Nano dùng vỏ nhỏ nên có A6, A7; UNO bản cắm chip DIP chỉ có A0 đến A5.</p>
<p>Hình trên (nếu có) là một con chip DIP 28 chân nhìn từ trên xuống: một đầu có rãnh khuyết nhỏ, cạnh đó là một chấm lõm. Chân 1 nằm cạnh chấm. Đi ngược chiều kim đồng hồ, bạn đếm tiếp 2, 3, ... tới 14 ở hàng dưới rồi lên 15 đến 28 ở hàng đối diện. Đoạn văn này tự đủ nghĩa dù không có ảnh.</p>
<p><strong>Mã đặt hàng.</strong> Phần cuối trang đầu thường chỉ tới bảng <strong>Ordering Information</strong> (thông tin đặt hàng). Mã như <code>ATmega328P-PU</code> và <code>ATmega328P-AU</code> giống nhau ở chip bên trong; hậu tố chỉ kiểu vỏ: <code>PU</code> là vỏ cắm DIP 28 chân, <code>AU</code> là vỏ dán TQFP 32 chân. Khi mua linh kiện, gõ nhầm hậu tố là nhận về loại vỏ không cắm được vào breadboard.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chip này có tính năng X" chỉ vì trang đầu nói thế.</strong> Trang đầu liệt kê khả năng của <em>cả họ chip</em> và của mọi kiểu vỏ. Một tính năng có thể chỉ có ở vỏ lớn hơn (như ADC6, ADC7) hoặc chỉ ở chip bản khác trong họ. Cách tránh: tìm tiếp tính năng đó ở mục Pin Configurations của đúng vỏ bạn có.</p></div>

<h3>3. Bảng thông số tuyệt đối tối đa: vạch đỏ</h3>
<p><strong>Absolute Maximum Ratings</strong> là bảng nhiều người đọc sai nhất. Hãy hình dung biển ghi "tải trọng tối đa 1 tấn" trên một cây cầu. Đó là mức mà <em>vượt quá thì cầu có thể sập</em>. Nó không có nghĩa "xe nào 1 tấn cũng chạy qua an toàn mọi ngày". Cầu thường có thêm biển "xe chạy bình thường dưới 0,5 tấn". Datasheet cũng có hai tầng như vậy:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thông số tuyệt đối tối đa (Absolute Maximum Ratings)</span><span class="lz-v">Vượt thì chip có thể hỏng vĩnh viễn. Hãng nói rõ: chỉ là ngưỡng chịu đựng, không cam kết chip hoạt động đúng ở đó, và ở gần ngưỡng lâu thì độ bền giảm.</span></div>
<div class="lz-layer"><span class="lz-k">Điều kiện hoạt động / Đặc tính điện (Operating Conditions / DC Characteristics)</span><span class="lz-v">Vùng hãng cam kết chip chạy đúng. Bạn thiết kế TRONG vùng này, có chừa khoảng cách với vạch đỏ.</span></div>
</div>
<p>Các con số của ATmega328P lấy từ datasheet <strong>ATmega328P rev. 7810D-AVR-01/15</strong> (bản ô tô, đúng file PDF ở thẻ nguồn cuối bài; dải nguồn của bản này là 2,7 V đến 5,5 V, còn datasheet thương mại DS40002061 in 1,8 V đến 5,5 V), mục <strong>28.1 Absolute Maximum Ratings, trang 258</strong>. Hãy mở PDF và đối chiếu từng dòng, đó cũng là bài tập ở cuối. Lưu ý: hãng sửa datasheet qua các bản, nên luôn đối chiếu với đúng bản bạn đang dùng.</p>
<table>
<thead><tr><th>Dòng trong bảng</th><th>Giá trị</th><th>Hiểu là</th></tr></thead>
<tbody>
<tr><td>Điện áp trên chân bất kỳ (trừ RESET) so với GND</td><td>−0,5 V đến Vcc + 0,5 V</td><td>Chân chỉ được nằm trong khoảng nửa vôn quanh hai đường nguồn.</td></tr>
<tr><td>Điện áp nguồn tối đa khi hoạt động (Maximum Operating Voltage)</td><td>6,0 V</td><td>Nguồn hơn 6 V là vượt.</td></tr>
<tr><td>Dòng DC mỗi chân I/O</td><td>40,0 mA</td><td>Giới hạn của một chân.</td></tr>
<tr><td>Dòng DC qua các chân Vcc và GND</td><td>200,0 mA</td><td>Giới hạn tổng của cả chip.</td></tr>
<tr><td>Dòng bơm (injection current) ở Vcc = 5 V</td><td>±1,0 mA</td><td>Dòng bị đẩy qua diode bảo vệ khi chân vượt ra ngoài dải −0,5 V đến Vcc + 0,5 V. Đây là dòng riêng, <em>không</em> nằm trong 40 mA ở trên (mục 6).</td></tr>
<tr><td>Điện áp trên chân RESET so với GND</td><td>−0,5 V đến +13,0 V</td><td>RESET có dòng riêng, rộng hơn các chân khác; đừng suy ra từ đó rằng chân I/O cũng chịu được.</td></tr>
</tbody>
</table>
<p>Bảng cũng có nhiệt độ lưu kho và nhiệt độ hoạt động; ta bỏ qua để giữ bài gọn. Còn con số 20 mA ở IOT102 từ đâu ra? Không phải Arduino tự đặt: 20 mA (ở Vcc = 5 V) là <strong>điều kiện thử</strong> trong bảng <strong>DC Characteristics</strong> (mục 28.2, trang 258–259) của chính datasheet, đi cùng hai dòng VOL max và VOH min (bảng ở mục 4): hãng đo chân khi nó hút hoặc cấp 20 mA, và chỉ cam kết điện áp ra trong khoảng đó. Tài liệu Arduino chỉ trích lại con số này. Còn 40 mA ở bảng Absolute Maximum nghĩa là chịu được mà không hỏng, chứ hãng không hứa chip còn hoạt động đúng. Hai số nằm ở <em>hai bảng</em> (hai tầng của sơ đồ trên): 20 mA thuộc tầng cam kết, 40 mA thuộc vạch đỏ.</p>
<p>Ta mã hoá bảng này thành mã C, rồi thử chín kịch bản mạch thật (chương trình 01). Đoạn mã dưới đây là phần cốt lõi; hằng <code>TEST_I_PIN</code> là 20 mA điều kiện thử của bảng DC Characteristics, hằng <code>GROUP_I_SRC_MAX</code> là giới hạn tổng dòng ra theo nhóm cổng (xem mục 4). Hai chỗ cú pháp cần giải thích: <code>#define</code> đặt tên cho một số (mỗi lần thấy <code>PIN_I_MAX</code> thì trình biên dịch thay bằng <code>40.0</code>); và <code>s-&gt;vcc</code> nghĩa là "trường <code>vcc</code> của bản ghi mà con trỏ <code>s</code> đang chỉ vào" (con trỏ là một biến giữ địa chỉ của biến khác; <code>struct</code> là một bản ghi gom vài trường lại với nhau).</p>
<pre><code class="language-c">#define VCC_MAX_OPERATING 6.0   // V   // điện áp nguồn tối đa
#define PIN_V_BELOW_GND   0.5   // V   // chân được phép thấp hơn GND tối đa
#define PIN_V_ABOVE_VCC   0.5   // V   // chân được phép cao hơn Vcc tối đa
#define PIN_I_MAX         40.0  // mA  // dòng DC tối đa mỗi chân I/O
#define TOTAL_I_MAX       200.0 // mA  // dòng DC tối đa qua cả các chân Vcc và GND
#define TEST_I_PIN        20.0  // mA  // điều kiện thử của VOL/VOH ở 5 V trong DC Characteristics (Arduino chỉ trích lại)
#define GROUP_I_SRC_MAX   150.0 // mA  // tổng dòng ra (IOH) của một nhóm cổng, ghi chú 4 của DC Characteristics

typedef struct {
    const char *what;   // mô tả
    double vcc;         // V
    double pin_v;       // V, điện áp đặt lên chân
    double pin_ma;      // mA, dòng qua một chân
    double grp_ma;      // mA, tổng dòng ra của nhóm cổng đông nhất
    double total_ma;    // mA, tổng dòng cả chip
} Scenario;</code></pre>
<p>Hàm <code>check</code> so từng kịch bản với các giới hạn rồi in kết luận. Chạy chương trình 01:</p>
<div class="out">== ATmega328P absolute maximum (datasheet) ==
Vcc max operating   6.0 V
Pin voltage         -0.5 V .. Vcc+0.5 V
Pin current         40.0 mA per pin
Vcc/GND current     200.0 mA total

== Scenarios ==
1. 1 LED + 220 ohm from a 5 V pin (Vf 2.0 V assumed)
  LED current = (5.0 - 2.0) / 220 = 13.6 mA
  OK
2. 6 LEDs at 15 mA each, all on
  OK
3. 12 LEDs at 20 mA each, all on
  OVER LIMIT: total 245.0 mA &gt; 200.0 mA;
4. small motor (assumed 120 mA) wired straight to a pin
  OVER LIMIT: pin 120.0 mA &gt; 40.0 mA;
5. 12 V sensor signal wired straight to a pin
  OVER LIMIT: pin 12.0 V outside -0.5..5.5 V;
6. 4 AA cells, 1.5 V nominal each, as Vcc
  AT LIMIT (zero margin: Vcc equals the maximum)
7. 4 AA cells reading 1.6 V each (assumed fresh), as Vcc
  OVER LIMIT: Vcc 6.4 V &gt; 6.0 V;
8. input swings 0.8 V below GND (cable ringing, assumed)
  OVER LIMIT: pin -0.8 V outside -0.5..5.5 V;
9. 8 LEDs at 20 mA each, all on pins of the SAME port group
  OVER LIMIT: port group 160.0 mA &gt; 150.0 mA;

scenarios with violations: 6 of 9</div>
<p>Đọc kỹ bốn kịch bản đáng nhớ:</p>
<ul>
<li><strong>Kịch bản 3, 12 LED, mỗi cái 20 mA:</strong> mỗi chân đều dưới 40 mA nhưng tổng 245 mA (240 mA LED cộng 5 mA cho riêng chip trong giả định này) vượt 200 mA, dù mỗi nhóm cổng chỉ 120 mA (giả định chia đều 6 LED mỗi nhóm). Từng chân đều "ổn" mà cả chip vẫn quá tải. Đó là lý do bảng có <em>hai</em> dòng giới hạn về dòng điện.</li>
<li><strong>Kịch bản 9, 8 LED mỗi cái 20 mA, cùng một nhóm cổng:</strong> tổng chip 165 mA, còn dưới 200 mA, nên kịch bản kiểu "chỉ kiểm tổng" sẽ cho qua. Nhưng cả 160 mA dồn vào một nhóm cổng, vượt giới hạn 150 mA của nhóm (chú thích 4 của bảng DC Characteristics, mục 4). Muốn an toàn phải kiểm <em>cả ba tầng</em>: từng chân, từng nhóm cổng, cả chip.</li>
<li><strong>Kịch bản 4, động cơ nhỏ nối thẳng vào chân:</strong> 120 mA gấp ba lần giới hạn. Động cơ và relay không bao giờ nối thẳng vào chân vi điều khiển: dùng transistor hoặc MOSFET (chương 3) và, với cuộn dây, diode dập xung (bài 2.3).</li>
<li><strong>Kịch bản 6 và 7, bốn pin AA làm nguồn:</strong> bốn viên 1,5 V danh định cộng lại đúng 6,0 V, không còn dự phòng chút nào; pin mới đo cao hơn danh định một chút thì vượt luôn (giả định 1,6 V mỗi viên cho 6,4 V). Nguồn nối thẳng cho chip phải được tính từ trường hợp xấu nhất, không phải từ con số trên vỏ pin (xem bài 1.4).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "tối đa tuyệt đối" là "mức dùng được".</strong> Thấy "40 mA mỗi chân" rồi nối LED chạy 40 mA là sai: ở mức đó hãng không hứa chip còn hoạt động đúng, điện áp ra sụt đi, chip nóng, tuổi thọ giảm. Cách tránh: thiết kế trong vùng DC Characteristics (điều kiện thử 20 mA ở 5 V) hoặc thấp hơn, và dùng vạch đỏ chỉ để kiểm tra "nếu có sự cố thì có hỏng không".</p></div>
<div class="callout danger"><p><strong>An toàn.</strong> Bảng này nói về chân của chip, không phải về điện lưới. Điện 220 V không bao giờ nối vào mạch của bạn khi chưa có người hướng dẫn; muốn điều khiển đèn nhà thì dùng module relay có cách ly, hoặc chỉ mô phỏng. Pin Li-Po (pin lithium dẻo) chập mạch có thể cháy: không đo và không nối bừa. Khi cầm chip DIP rời, chạm tay vào vật kim loại nối đất trước để xả tĩnh điện.</p></div>

<h3>4. Min, Typ, Max, đơn vị và điều kiện đo</h3>
<p>Ở bảng đặc tính điện, mỗi dòng có ba cột <strong>Min</strong> (nhỏ nhất), <strong>Typ</strong> (<em>typical</em>, điển hình) và <strong>Max</strong> (lớn nhất), cùng cột <strong>Condition</strong> (điều kiện đo) và <strong>Unit</strong> (đơn vị). Hình dung đo chiều cao của một lớp học: Min là bạn thấp nhất, Max là bạn cao nhất, Typ là mức thường thấy. Hãng chỉ <em>bảo đảm</em> Min và Max; Typ chỉ mô tả "con chip thường thấy", không phải cam kết.</p>
<p>Bạn dùng ba cột đúng như sau: thiết kế để mạch chạy được cả khi chip rơi vào Min lẫn Max, đồng thời cộng thêm sai số của linh kiện khác. Bạn đã làm điều này ở bài 2.4 khi tính dòng LED trường hợp xấu nhất. Điều kiện đo cũng quan trọng: một con số đo ở Vcc = 5 V, 25 °C có thể khác hẳn ở 3,3 V hoặc 70 °C.</p>
<p><strong>Một bảng thật: bốn dòng của bảng DC Characteristics ở Vcc = 5 V.</strong> Đây là phần nhiều người mới bỏ qua, nhưng nó trả lời các câu hỏi "chân đọc là HIGH từ mấy vôn" và "chân phát HIGH được mấy vôn". VIL/VIH và hai hàng điện áp ra VOL 0,8 V, VOH 4,1 V là số của bản ô tô rev. 7810D-AVR-01/15 (bản thương mại DS40002061 có thể in VOL/VOH khác), lấy từ mục 28.2, trang 258–259 (điều kiện Vcc = 2,7 V đến 5,5 V; hàng điện áp ra đo ở 5 V):</p>
<table>
<thead><tr><th>Ký hiệu</th><th>Điều kiện</th><th>Cột cam kết</th><th>Giá trị ở Vcc = 5 V</th><th>Hiểu là</th></tr></thead>
<tbody>
<tr><td>VIL (điện áp vào mức thấp)</td><td>Vcc = 2,7 đến 5,5 V</td><td>Max</td><td>0,3·Vcc = 1,5 V</td><td>Điện áp vào từ 1,5 V trở xuống chắc chắn được đọc là LOW.</td></tr>
<tr><td>VIH (điện áp vào mức cao)</td><td>Vcc = 2,7 đến 5,5 V</td><td>Min</td><td>0,6·Vcc = 3,0 V</td><td>Điện áp vào từ 3,0 V trở lên chắc chắn được đọc là HIGH.</td></tr>
<tr><td>VOL (điện áp ra mức thấp)</td><td>IOL = 20 mA, Vcc = 5 V</td><td>Max</td><td>0,8 V</td><td>Chân phát LOW và hút 20 mA: điện áp chân không vượt 0,8 V.</td></tr>
<tr><td>VOH (điện áp ra mức cao)</td><td>IOH = −20 mA, Vcc = 5 V</td><td>Min</td><td>4,1 V</td><td>Chân phát HIGH và cấp 20 mA: điện áp chân không thấp hơn 4,1 V (sụt tới 0,9 V so với 5 V).</td></tr>
</tbody>
</table>
<p>Ba điều cần đọc kỹ từ bảng này:</p>
<ul>
<li><strong>Cột nào là cam kết?</strong> Với VIL cam kết nằm ở cột <em>Max</em> (chú thích của hãng: "Max" là giá trị cao nhất vẫn chắc chắn đọc là LOW); với VIH nó nằm ở cột <em>Min</em>. Đọc nhầm cột là đọc ngược.</li>
<li><strong>Vùng giữa 1,5 V và 3,0 V không có cam kết.</strong> Chân có thể đọc ra 0 hoặc 1 và có thể dao động. Đó là lý do cầu chia áp ở mục 6 phải nhắm tới &gt; 3,0 V ở trường hợp xấu nhất, không phải "khoảng giữa".</li>
<li><strong>Điều kiện thử đi cùng con số.</strong> VOH 4,1 V chỉ được cam kết khi chân cấp tối đa 20 mA ở 5 V; vượt 20 mA thì hãng nói rõ điện áp ra có thể vượt (xấu hơn) thông số, và chân "không được bảo đảm" cấp hay hút nhiều hơn mức thử. Đây chính là 20 mA ở mục 0 và 3. Ví dụ: LED đỏ (Vf giả định 2,0 V) qua 220 Ω: tính theo 5 V ra 13,6 mA, tính theo 4,1 V ra (4,1 − 2,0) / 220 = 9,5 mA. Hãy thiết kế để LED vẫn đủ sáng ở cả hai đầu.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">3,0 V đến Vcc + 0,5 V: đọc là HIGH (VIH min = 0,6·Vcc)</span><span class="lz-v">Chip chắc chắn thấy mức 1.</span></div>
<div class="lz-layer"><span class="lz-k">1,5 V đến 3,0 V: vùng không cam kết</span><span class="lz-v">Có thể đọc 0, có thể đọc 1, có thể dao động. Không bao giờ thiết kế để tín hiệu ở lâu trong vùng này.</span></div>
<div class="lz-layer"><span class="lz-k">−0,5 V đến 1,5 V: đọc là LOW (VIL max = 0,3·Vcc)</span><span class="lz-v">Chip chắc chắn thấy mức 0.</span></div>
</div>
<p><strong>Giới hạn tổng dòng theo nhóm cổng.</strong> Chú thích 3 và 4 của cùng bảng cho biết: ở trạng thái ổn định mỗi chân có thể hút hoặc cấp hơn 20 mA, nhưng tổng theo nhóm phải giữ trong giới hạn. Tổng dòng hút (IOL) mỗi nhóm không quá 100 mA, với ba nhóm: C0 đến C5; B0 đến B5, D5 đến D7 (cùng XTAL1, XTAL2); D0 đến D4. Tổng dòng cấp (IOH) mỗi nhóm không quá 150 mA, với hai nhóm: C0 đến C5 cùng D0 đến D4; B0 đến B5 cùng D5 đến D7. Như vậy ngoài vạch đỏ 40 mA mỗi chân và 200 mA cả chip còn một tầng ở giữa: <em>nhóm cổng</em> (chương trình 01, kịch bản 9). Nếu vượt điều kiện thử thì VOL, VOH có thể vượt thông số ở bảng trên.</p>
<p><em>Lưu ý bản datasheet:</em> bản 7810D là bản ô tô (nhiệt độ −40 °C đến +125 °C). Bản thương mại (DS40002061) hoặc bản mới hơn có thể ghi số khác ở vài dòng (nhất là VOL, VOH, nên coi 0,8 V và 4,1 V là số của bản ô tô); khi thiết kế thật, mở đúng bản của chip bạn mua (xem mục 9).</p>
<p><strong>Ví dụ quan trọng: tần số tối đa phụ thuộc điện áp.</strong> <strong>Nguồn của các số này:</strong> datasheet thương mại DS40002061 ghi các bậc tốc độ (Speed Grades; bản ô tô 7810D chỉ vẽ 8 và 16 MHz ở 2,7 V đến 5,5 V, không có bảng 4/10/20 MHz này): 0 đến 4 MHz khi Vcc từ 1,8 đến 5,5 V; 0 đến 10 MHz khi Vcc từ 2,7 đến 5,5 V; 0 đến 20 MHz khi Vcc từ 4,5 đến 5,5 V. Nghĩa là chip chạy nhanh hơn thì cần điện áp cao hơn. Chương trình 05 đọc bảng này theo kiểu bậc thang (cách đọc thận trọng; biểu đồ trong datasheet bản của bạn có thể cho phép tinh hơn) rồi kiểm thử vài board:</p>
<pre><code class="language-c">double max_mhz(double vcc) {
    if (vcc &lt; 1.8 || vcc &gt; 5.5) return 0.0;
    if (vcc &lt; 2.7) return 4.0;
    if (vcc &lt; 4.5) return 10.0;
    return 20.0;
}</code></pre>
<div class="out">== B. Board checks ==
UNO-style board, 5 V, 16 MHz     limit   20 MHz -&gt; inside the table
3.3 V board with 16 MHz clock    limit   10 MHz -&gt; OUTSIDE the table (not guaranteed)
3.3 V board with 8 MHz clock     limit   10 MHz -&gt; inside the table
battery 2.4 V with 8 MHz clock   limit    4 MHz -&gt; OUTSIDE the table (not guaranteed)
battery 2.4 V with 4 MHz clock   limit    4 MHz -&gt; inside the table</div>
<p>Kết quả hữu ích: board kiểu UNO (5 V, 16 MHz) nằm trong bảng; nhưng chip chạy 3,3 V mà gắn thạch anh 16 MHz thì <em>nằm ngoài</em> bậc tốc độ: có thể vẫn chạy, nhưng hãng không bảo đảm. Đó là lý do các board 3,3 V cùng họ thường chạy xung 8 MHz. Pin 2,4 V cũng vậy: chỉ 4 MHz mới an toàn theo bảng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy "Typ" làm cam kết, hoặc đọc sai đơn vị.</strong> Một cảm biến ghi "Typ 0,5 mA" có thể ăn tới giá trị Max lớn hơn nhiều; pin của bạn được tính theo Max. Và mA với µA lệch nhau một nghìn lần: một chip ngủ ghi 0,1 µA không phải 0,1 mA. Cách tránh: khi thiết kế nguồn và pin, luôn dùng cột Max; viết đơn vị bên cạnh mọi con số (bài học Mars Climate Orbiter).</p></div>

<h3>5. Sơ đồ chân: từ số chân vật lý tới chân Arduino</h3>
<p>Ở IOT102 bạn viết <code>digitalWrite(13, HIGH)</code>. Nhưng chip chỉ biết chân vật lý và tên cổng. Mục <strong>Pin Configurations</strong> là bản đồ nối ba cách gọi: <em>số chân vật lý</em> trên vỏ (1 đến 28), <em>tên trong datasheet</em> (như PB5), và <em>tên trên board Arduino</em> (như D13).</p>
<p>Quy tắc đọc tên: <code>PB5</code> gồm chữ <code>P</code> (port, cổng), chữ cái cổng (<code>B</code>) và số bit (<code>5</code>): cổng B, bit số 5. Một cổng là một nhóm tối đa 8 chân điều khiển cùng nhau (như một dãy 8 công tắc, bài 5.2 sẽ học kỹ). Trong ngoặc cạnh tên là các <em>chức năng phụ</em> (alternate functions): cùng một chân vật lý có thể làm I/O thường, hoặc làm đường truyền SPI, I2C, PWM, tuỳ bạn cấu hình. Chương trình 02 mã hoá bảng chân của vỏ DIP 28 chân và tra cứu:</p>
<pre><code class="language-c">typedef struct {
    int pin;            // số chân vật lý trên vỏ DIP-28
    const char *name;   // tên trong datasheet
    const char *alt;    // chức năng phụ
    const char *uno;    // tên trên board UNO ("" nếu không có)
    int pwm;            // 1 nếu là chân PWM của UNO
} Pin;

const Pin *by_uno(const char *name) {
    for (int i = 0; i &lt; 28; i++) if (strcmp(PINS[i].uno, name) == 0) return &amp;PINS[i];
    return NULL;
}</code></pre>
<p><code>by_uno</code> tìm trong mảng 28 phần tử một bản ghi có tên Arduino khớp, và trả về con trỏ tới nó. Kết quả:</p>
<div class="out">== Look up by Arduino name ==
D13  -&gt; physical pin 19 = PB5 (port B, bit 5), alt: SCK
D2   -&gt; physical pin  4 = PD2 (port D, bit 2), alt: INT0
D9   -&gt; physical pin 15 = PB1 (port B, bit 1), alt: OC1A
A0   -&gt; physical pin 23 = PC0 (port C, bit 0), alt: ADC0
A4   -&gt; physical pin 27 = PC4 (port C, bit 4), alt: ADC4,SDA</div>
<p>Chân D13 (LED có sẵn trên UNO) chính là chân vật lý 19, tên PB5, chức năng phụ SCK của bus SPI. Hai điều đáng chú ý nữa trong kết quả đếm:</p>
<div class="out">== Power pins (need decoupling, see lesson 2.2) ==
pin  7 VCC  (supply)
pin  8 GND  (ground)
pin 20 AVCC (supply)
pin 22 GND  (ground)
supply pins: 2, ground pins: 2

== Counting what the UNO exposes ==
digital pins D0..D13: 14, analog pins A0..A5: 6, PWM pins: 6
PWM pins: D3(pin 5) D5(pin 11) D6(pin 12) D9(pin 15) D10(pin 16) D11(pin 17)

== Counting by port ==
port B has 8 pin names in the datasheet
port C has 7 pin names in the datasheet
port D has 8 pin names in the datasheet</div>
<ul>
<li>Chip có <strong>hai chân Vcc/AVCC và hai chân GND</strong> (chân 7, 8, 20, 22). Cần nối <em>tất cả</em>, và mỗi cặp nguồn nên có tụ 100 nF đặt sát chân (bài 2.2). AVCC là nguồn riêng cho khối ADC; AREF là chân điện áp tham chiếu của ADC.</li>
<li>Sáu chân PWM của UNO là D3, D5, D6, D9, D10, D11 (chân vật lý 5, 11, 12, 15, 16, 17): đúng sáu kênh PWM ở trang đầu. Cổng B có 8 tên chân, cổng C có 7, cổng D có 8: tổng 23, trùng với "23 chân I/O lập trình được" ở trang đầu. Hai chân PB6, PB7 trên UNO bị thạch anh chiếm, nên UNO chỉ còn 20 chân (D0 đến D13 và A0 đến A5). Cùng một bảng chân, ta đếm ra khớp với trang đầu: đó là dấu hiệu bạn đã đọc đúng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đếm chân ngược chiều, hoặc nhầm vỏ.</strong> Sơ đồ chân trong datasheet vẽ <em>nhìn từ trên xuống</em>. Chân 1 nằm cạnh rãnh hoặc chấm; đếm ngược chiều kim đồng hồ. Cắm ngược chip DIP là cấp Vcc vào chân sai, thường hỏng. Với vỏ TQFP 32 chân thì số chân khác hẳn bản DIP 28: đừng dùng bảng của vỏ này cho vỏ kia.</p></div>

<h3>6. Bên trong chip: một chân trông như thế nào</h3>
<p>Vì sao "−0,5 V đến Vcc + 0,5 V"? Phần lớn chip có cấu trúc bảo vệ tĩnh điện ở mỗi chân; hình dung thô, đó là hai <em>diode bảo vệ</em> (bài 2.4 dạy diode là van một chiều): một diode từ chân lên đường Vcc, một diode từ GND lên chân. Sơ đồ bên trong của từng chip có thể khác; ta dùng mô hình đơn giản này để hiểu con số. Khi chân nằm trong khoảng giữa GND và Vcc, cả hai diode đều khoá và không ảnh hưởng gì. Khi điện áp chân vượt Vcc khoảng một ngưỡng diode (cỡ 0,6 V với diode silic nhỏ), diode phía trên dẫn và đổ dòng ngược vào đường nguồn của chip. Đó là cái "nửa vôn" trong bảng: vượt qua là bạn đang dựa vào cấu trúc bảo vệ, thứ chỉ được thiết kế chịu xung ngắn như tĩnh điện, không chịu dòng liên tục.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đường Vcc</span><span class="lz-v">Diode bảo vệ phía trên nối từ chân lên đây. Khoá khi chân thấp hơn Vcc + ngưỡng.</span></div>
<div class="lz-layer"><span class="lz-k">Chân vật lý (pin)</span><span class="lz-v">Chạm vào dây bên ngoài. Nhìn vào trong có: bộ đệm đọc (PIN), bộ phát (một transistor kéo lên, một transistor kéo xuống), và điện trở kéo lên bật/tắt được.</span></div>
<div class="lz-layer"><span class="lz-k">Ba thanh ghi điều khiển một cổng</span><span class="lz-v">DDR (hướng: 1 là ngõ ra), PORT (mức đầu ra, hoặc bật điện trở kéo lên khi là ngõ vào), PIN (đọc mức hiện tại). Mỗi chân tương ứng một bit trong mỗi thanh ghi.</span></div>
<div class="lz-layer"><span class="lz-k">Đường GND</span><span class="lz-v">Diode bảo vệ phía dưới nối từ đây lên chân. Khoá khi chân cao hơn GND trừ ngưỡng.</span></div>
</div>
<p>Cách an toàn khi một tín hiệu bên ngoài có thể vượt Vcc: không nối thẳng vào chân. Chương trình 03 mô hình hoá cả hai cách (ví dụ với giả định diode bảo vệ dẫn ở 0,6 V so với Vcc, đây không phải số của chip thật). Cách thứ nhất, nối qua điện trở nối tiếp để hạn dòng bơm, chỉ là cứu hộ và rất dễ quá tay (xem hàng 100 Ω bên dưới); cách thứ hai, cầu chia áp (bài 1.3), mới là thiết kế đúng. Tính trường hợp xấu nhất cho nguồn 12 V với sai số điện trở ±5% và nguồn ±10%:</p>
<pre><code class="language-c">// Dòng chảy vào diode bảo vệ khi nối vin qua r_series (ohm) vào chân
double clamp_ma(double vin, double r_series) {
    double over = vin - (VCC + VD);
    return over &gt; 0 ? over / r_series * 1000.0 : 0.0;
}

// Điện áp ra của cầu chia áp r1 (trên) và r2 (dưới)
double divider(double vin, double r1, double r2) { return vin * r2 / (r1 + r2); }</code></pre>
<div class="out">== A. 12 V into a pin through a series resistor (assumed VD=0.6 V, Vcc=5.0 V) ==
R=    100 ohm -&gt; current into the protection diode =   64.000 mA  DANGER: far above the 1 mA injection limit, can destroy the pin/chip
R=   1000 ohm -&gt; current into the protection diode =    6.400 mA  OVER the 1 mA injection limit: can damage the pin/chip
R=  10000 ohm -&gt; current into the protection diode =    0.640 mA  under 1 mA, but only for a short rescue
R= 100000 ohm -&gt; current into the protection diode =    0.064 mA  under 1 mA, but only for a short rescue
(a series resistor does not protect: the pin stays pinned near 5.6 V and the clamp current must stay under 1.0 mA; this is NOT part of the 40 mA pin rating. Use a divider or a level shifter)

== B. Divider 12 V -&gt; logic pin, worst case (resistors +-5%, source 12 V +-10%) ==
limits: pin must stay &lt;= 5.5 V and read HIGH above 3.0 V (datasheet 0.6*Vcc)
R1=10000 R2= 6800  nominal=4.86 V  min=4.11 V  max=5.66 V  margin +1.11 / -0.16 V  FAIL: too high
R1=10000 R2= 4700  nominal=3.84 V  min=3.22 V  max=4.51 V  margin +0.22 / +0.99 V  PASS
R1=10000 R2= 5600  nominal=4.31 V  min=3.63 V  max=5.05 V  margin +0.63 / +0.45 V  PASS
R1=10000 R2= 3300  nominal=2.98 V  min=2.48 V  max=3.53 V  margin -0.52 / +1.97 V  FAIL: may not read HIGH</div>
<p>Đọc kết quả phần A trước. Hàng R = 100 Ω không phải "đã hạn dòng nên an toàn": nó đổ <strong>64 mA vào diode kẹp</strong>, gấp 64 lần dòng bơm datasheet cho phép (±1,0 mA ở Vcc = 5 V, bảng Absolute Maximum ở mục 3). Dòng đó có thể làm hỏng chân hoặc cả chip. Hàng 1 kΩ vẫn 6,4 mA, vẫn gấp hơn 6 lần. Chỉ khi điện trở cỡ 10 kΩ trở lên dòng mới xuống dưới 1 mA (0,64 mA), mà lúc đó chân vẫn bị ghim ở khoảng 5,6 V, tức là vượt mức 5,5 V cho phép, phần dư đổ vào đường nguồn và có thể làm lệch phép đo ADC của các chân bên cạnh. Vậy nên nối qua điện trở chỉ là cứu hộ tạm; dòng kẹp kéo dài phải rất nhỏ (dưới 1 mA theo ghi chú của hãng).</p>
<div class="callout danger"><p><strong>Hai điều dễ hiểu nhầm.</strong> (1) Dòng kẹp (injection) là một dòng riêng với giới hạn riêng, <em>không</em> được tính vào "40 mA mỗi chân": 40 mA là dòng chân đang phát hoặc hút trong dải điện áp hợp lệ, không phải giấy phép bơm 30 mA qua diode kẹp. (2) "Có điện trở là xong" là sai. Khi tín hiệu ngoài có thể vượt Vcc, hãy dùng <strong>cầu chia áp</strong> (phần B) hoặc <strong>IC dịch mức</strong> (level shifter), đừng dựa vào diode bảo vệ.</p></div>
<p>Phần B, cầu chia áp, giờ dùng số thật: mức HIGH tối thiểu là VIH min = 0,6·Vcc = 3,0 V (bảng ở mục 4), còn giới hạn trên là Vcc + 0,5 V = 5,5 V. Cặp 10 kΩ và 6,8 kΩ trông đẹp ở điện áp danh định (4,86 V) nhưng vượt 5,5 V ở trường hợp xấu nhất (5,66 V). Cặp 10 kΩ và 3,3 kΩ xuống 2,48 V khi cả nguồn lẫn điện trở lệch thấp: dưới 3,0 V, chip có thể không hiểu là HIGH. Hai cặp 10 kΩ với 4,7 kΩ và 5,6 kΩ qua cả hai điều kiện; cặp 5,6 kΩ cân hơn (còn dư +0,63 V so với VIH min và +0,45 V so với 5,5 V), cặp 4,7 kΩ chỉ dư +0,22 V ở phía VIH. Khi nguồn ngoài xuống 0 V thì chân cũng xuống 0 V, dưới VIL max = 1,5 V nên đọc là LOW đúng. Điện áp diode 0,6 V vẫn là giả định của ví dụ này; các con số 3,0 V, 5,5 V và 1,0 mA là số thật từ datasheet (bài 4.4 sẽ dạy riêng về mức logic).</p>
<p><strong>Nếu nối 5 V vào chân của chip 3,3 V thì sao?</strong> Cùng nguyên lý: chân chỉ được cao hơn Vcc nửa vôn nên 5 V vào chân chip 3,3 V là vượt vạch đỏ, và nhiều chip 3,3 V có thể hỏng. Mỗi chip có dòng riêng trong bảng Absolute Maximum; đọc dòng của chính chip đó rồi mới nối (bài 4.4).</p>
<p><strong>Tới thanh ghi thật.</strong> Trong mã Arduino, <code>pinMode(2, OUTPUT)</code> thực chất bật bit 2 của <code>DDRD</code>. Ta thử bằng "thanh ghi giả": một biến <code>uint8_t</code> (số nguyên 8 bit không dấu) đóng vai thanh ghi 8 bit. Ba phép toán bit cần biết, mỗi phép một ví dụ: <code>1 &lt;&lt; 2</code> dịch số 1 sang trái 2 vị trí, ra <code>00000100</code> (bit 2 bằng 1); <code>x |= mask</code> bật các bit có trong <code>mask</code> mà không đụng bit khác; <code>x ^= mask</code> đảo đúng các bit trong <code>mask</code> (0 thành 1, 1 thành 0). Chương trình 08:</p>
<pre><code class="language-c">// Trên chip thật DDRD và PORTD là ô nhớ đặc biệt; ở đây là biến thường để chạy thử trên máy tính.
static uint8_t DDRD = 0, PORTD = 0;
#define PD2 2
#define PD3 3
#define PD4 4

void setup(void) { DDRD |= (1 &lt;&lt; PD2) | (1 &lt;&lt; PD3) | (1 &lt;&lt; PD4); }   // đặt 3 bit thành 1 = 3 chân là ngõ ra
void toggle(int bit) { PORTD ^= (1 &lt;&lt; bit); }                          // XOR đảo đúng 1 bit</code></pre>
<div class="out">== PORTD/DDRD bit pictures: bit 7 .. bit 0 ==
start DDRD                00000000  (0x00)
after setup(): DDRD       00011100  (0x1C)
start PORTD               00000000  (0x00)
toggle PD2 -&gt; PORTD       00000100  (0x04)
toggle PD3 -&gt; PORTD       00001100  (0x0C)
toggle PD4 -&gt; PORTD       00011100  (0x1C)
toggle PD2 -&gt; PORTD       00011000  (0x18)
toggle PD3 -&gt; PORTD       00010000  (0x10)
toggle PD4 -&gt; PORTD       00000000  (0x00)</div>
<p>Sau <code>setup()</code>, <code>DDRD</code> là <code>00011100</code>: ba bit 2, 3, 4 bằng 1, tức là ba chân PD2, PD3, PD4 (chân vật lý 4, 5, 6 theo bảng chân ở mục 5) là ngõ ra. Mỗi lần gọi <code>toggle</code> đảo đúng một bit của <code>PORTD</code>: chân tương ứng đổi mức, các chân khác giữ nguyên. Đây chính là logic của sketch chạy trên mô phỏng ở mục 🔌. Bài 5.2 sẽ giải thích vì sao ghi vào một biến lại làm đổi điện áp ở chân thật.</p>

<h3>7. Đồ thị đặc tính: đọc đường cong thay vì chỉ đọc bảng</h3>
<p>Bảng cho một vài điểm; <strong>đồ thị</strong> (trong mục Typical Characteristics) cho cả đường cong. Ba cách đọc chung cho mọi đồ thị:</p>
<ol>
<li><strong>Đọc tiêu đề và điều kiện.</strong> Ví dụ "Forward current vs forward voltage, Ta = 25 °C" nghĩa là dòng thuận theo điện áp thuận, đo ở 25 °C. Đừng dùng cho môi trường 70 °C.</li>
<li><strong>Xem trục.</strong> Nhiều đồ thị dùng <em>thang log</em> (log scale): mỗi vạch lớn là gấp 10 lần vạch trước. Dòng 1, 10, 100 mA cách đều nhau. Nội suy "ở giữa" phải tính theo log chứ không theo tuyến tính.</li>
<li><strong>Xem có nhiều đường không.</strong> Nhiều đường thường là nhiều nhiệt độ hoặc nhiều điện áp nguồn. Chọn đường đúng điều kiện của bạn, hoặc đường xấu nhất.</li>
</ol>
<p>Datasheet của chip vi điều khiển cũng có nhiều đồ thị. Ví dụ dòng tiêu thụ của chip khi chạy tăng theo tần số xung nhịp và theo điện áp nguồn; dòng ở chế độ ngủ thấp hơn rất nhiều so với khi chạy. Đây là chỗ bạn tìm số liệu để tính tuổi thọ pin (chương 7). Ta luyện đọc đồ thị bằng một LED <em>giả định</em> (không phải mã LED thật): chương trình 04 nhận vài điểm đọc được từ đường cong dòng–áp, nội suy theo log, rồi dùng để chọn điện trở.</p>
<pre><code class="language-c">double vf_at(double if_ma) {
    for (int i = 0; i + 1 &lt; NPT; i++)
        if (if_ma &gt;= CURVE[i].if_ma &amp;&amp; if_ma &lt;= CURVE[i + 1].if_ma) {
            double t = (log10(if_ma) - log10(CURVE[i].if_ma)) / (log10(CURVE[i + 1].if_ma) - log10(CURVE[i].if_ma));
            return CURVE[i].vf + t * (CURVE[i + 1].vf - CURVE[i].vf);
        }
    return NAN;
}</code></pre>
<div class="out">== A. Reading the curve (assumed LED, typical, 25 C) ==
If =   0.5 mA -&gt; Vf = 1.718 V
If =   3.0 mA -&gt; Vf = 1.856 V
If =  10.0 mA -&gt; Vf = 1.980 V
If =  15.0 mA -&gt; Vf = 2.027 V
If =  25.0 mA -&gt; Vf = 2.093 V
from 1 mA to 20 mA (x20) Vf rises only 0.30 V</div>
<p>Từ 1 mA lên 20 mA (gấp 20 lần), điện áp chỉ nhích thêm 0,30 V: đúng như bài 2.4 nói, LED nghe lời dòng, không nghe lời điện áp. Bây giờ chọn điện trở. Vì Vf phụ thuộc dòng, ta tìm dòng thật bằng phép chia đôi: thử một dòng, tính điện áp LED, tính dòng cần có, rồi nhích dần tới khi hai dòng khớp (đây là cách người ta làm khi không giải được bằng công thức đơn giản):</p>
<div class="out">== B. Pick the resistor for ~10 mA from 5 V using the curve ==
first guess R = (5.0 - 1.98) / 0.010 = 302 ohm
R=270 ohm -&gt; real current = 11.14 mA at 5.0 V, 5.17 mA at 3.3 V
R=330 ohm -&gt; real current = 9.18 mA at 5.0 V, 4.28 mA at 3.3 V
R=390 ohm -&gt; real current = 7.82 mA at 5.0 V, 3.66 mA at 3.3 V
R=470 ohm -&gt; real current = 6.53 mA at 5.0 V, 3.07 mA at 3.3 V</div>
<p>Công thức nhanh cho ra 302 Ω; chọn trong dãy chuẩn E12 (bài 2.1) thì 330 Ω cho 9,18 mA ở 5 V, nhưng chỉ còn 4,28 mA ở 3,3 V: sáng yếu hơn rõ. Cùng một điện trở, hai nguồn khác nhau, hai độ sáng khác nhau, và đồ thị cho bạn con số cụ thể thay vì phỏng đoán. Cuối cùng là cột Min / Typ / Max của LED giả định:</p>
<div class="out">== C. Min / Typ / Max column at the test current (assumed values at 20 mA) ==
Vf Min = 1.8 V -&gt; I with R=330 ohm: 9.70 mA at 5.0 V, 4.55 mA at 3.3 V
Vf Typ = 2.0 V -&gt; I with R=330 ohm: 9.09 mA at 5.0 V, 3.94 mA at 3.3 V
Vf Max = 2.4 V -&gt; I with R=330 ohm: 7.88 mA at 5.0 V, 2.73 mA at 3.3 V
design rule: check the brightest case (Vf Min) against the current limit,
             and the dimmest case (Vf Max) against 'still bright enough'.</div>
<p>Với R = 330 Ω ở 5 V, dòng nằm trong khoảng 7,88 đến 9,70 mA tuỳ Vf của từng con LED. Quy tắc thiết kế: kiểm trường hợp sáng nhất (Vf Min) so với giới hạn dòng, và trường hợp tối nhất (Vf Max) so với "còn đủ sáng không".</p>
<p><strong>Đường cong giảm tải (derating).</strong> Nhiều thông số tối đa giảm khi nhiệt độ môi trường tăng. Datasheet thể hiện bằng đồ thị hoặc ghi "giảm tuyến tính X mA mỗi độ C trên 25 °C". Chương trình 06 dùng LED giả định (30 mA ở 25 °C, giảm 0,4 mA mỗi °C trên 25 °C; số để luyện tập):</p>
<div class="out">== Derating table (assumed LED: 30 mA at 25 C, minus 0.4 mA per C above 25 C) ==
ambient 25 C -&gt; allowed  30.0 mA
ambient 40 C -&gt; allowed  24.0 mA
ambient 55 C -&gt; allowed  18.0 mA
ambient 70 C -&gt; allowed  12.0 mA
ambient 85 C -&gt; allowed   6.0 mA

== Check a design: LED at 20 mA ==
ambient 25 C: 20 mA vs allowed  30.0 mA -&gt; ok
ambient 40 C: 20 mA vs allowed  24.0 mA -&gt; ok
ambient 55 C: 20 mA vs allowed  18.0 mA -&gt; TOO MUCH
ambient 70 C: 20 mA vs allowed  12.0 mA -&gt; TOO MUCH
ambient 85 C: 20 mA vs allowed   6.0 mA -&gt; TOO MUCH

highest ambient for 20 mA: 50.0 C</div>
<p>Một LED chạy 20 mA ở bàn học 25 °C thì ổn, nhưng nếu hộp mạch nằm sau kính ô tô nắng gắt (môi trường giả định 55 °C trở lên) thì thiết kế đã vượt mức cho phép. Cách phòng: khi sản phẩm làm việc ở nơi nóng, tra đường giảm tải và chọn dòng thấp hơn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc đồ thị ở sai điều kiện hoặc sai thang.</strong> Lấy một điểm trên đường 25 °C để thiết kế cho hộp mạch ngoài trời, hoặc nội suy tuyến tính trên trục log, đều cho kết quả lệch lớn. Cách tránh: đọc tiêu đề, xem trục, chọn đúng đường; khi nghi ngờ, lấy phía xấu hơn.</p></div>

<h3>8. Mạch ứng dụng mẫu: hãng chỉ sẵn cách nối</h3>
<p>Mục <strong>Application Circuits</strong> (mạch ứng dụng) là phần "đừng tự nghĩ, cứ chép": hãng cho sơ đồ nối tối thiểu để chip chạy. Với ATmega328P chạy riêng trên breadboard, các khối cần có (đây là mạch thường gặp, đối chiếu với trang của hãng và hướng dẫn Arduino khi làm thật):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn: chân 7 (Vcc) và 20 (AVCC) vào +5 V</div><div class="lz-nsub">Nối cả hai. Datasheet khuyên nối AVCC với Vcc (có thể qua bộ lọc nếu dùng ADC chính xác).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mass: chân 8 và 22 vào GND</div><div class="lz-nsub">Nối cả hai chân GND; mass chung với nguồn (bài 1.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tụ 100 nF sát chân nguồn</div><div class="lz-nsub">Tụ bypass/decoupling (bài 2.2): cấp dòng xung tức thời mà dây nguồn dài không kịp cấp, giảm nhiễu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">RESET (chân 1) kéo lên Vcc bằng điện trở</div><div class="lz-nsub">Giữ chip chạy khi không ai nhấn nút reset. Ví dụ phổ biến dùng 10 kΩ; nút nhấn nối RESET xuống GND để khởi động lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thạch anh nối chân 9 và 10, hai tụ về GND</div><div class="lz-nsub">Mỗi chân thạch anh có một tụ về GND; giá trị phụ thuộc thạch anh (tính ở dưới).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Thử bằng LED + điện trở ở chân 19 (D13)</div><div class="lz-nsub">Nhấp nháy là chứng minh nguồn, xung nhịp và nạp chương trình đều chạy.</div></div></div>
</div>
<p>Hình trên (nếu có) minh hoạ một con chip DIP cắm trên breadboard, có thạch anh nhỏ, hai tụ gốm, một điện trở và một LED nhỏ đã nối. Văn bản dưới đây tự đủ nghĩa nếu không có hình.</p>
<p><strong>Tụ của thạch anh.</strong> Thạch anh (crystal, linh kiện dao động chính xác tạo xung nhịp) có một thông số trong datasheet của nó: <strong>tụ tải CL</strong> (load capacitance). Mạch phải "nhìn thấy" đúng CL này thì thạch anh mới dao động đúng tần số. Công thức tiêu chuẩn: <code>CL = C1 × C2 / (C1 + C2) + Cstray</code>, trong đó C1, C2 là hai tụ về GND và Cstray là điện dung ký sinh của dây và chân (vài pF). Chương trình 07 tính với giả định thạch anh cần CL = 18 pF và Cstray = 4 pF (cả hai là ví dụ để luyện, bạn phải lấy số thật từ datasheet của thạch anh):</p>
<pre><code class="language-c">double cl_pf(double c1, double c2, double cstray) { return c1 * c2 / (c1 + c2) + cstray; }</code></pre>
<div class="out">== Crystal wants CL = 18 pF, assumed Cstray = 4 pF ==
C1=C2=12 pF -&gt; CL = 10.00 pF  (error -8.00 pF)
C1=C2=15 pF -&gt; CL = 11.50 pF  (error -6.50 pF)
C1=C2=18 pF -&gt; CL = 13.00 pF  (error -5.00 pF)
C1=C2=22 pF -&gt; CL = 15.00 pF  (error -3.00 pF)
C1=C2=27 pF -&gt; CL = 17.50 pF  (error -0.50 pF)
C1=C2=33 pF -&gt; CL = 20.50 pF  (error +2.50 pF)
exact C1=C2 for the target: 28.0 pF -&gt; pick the nearest standard value 27 pF</div>
<p>Với hai tụ 22 pF (giá trị phổ biến), CL chỉ đạt 15 pF và lệch 3 pF so với mục tiêu; hai tụ 27 pF sát nhất (lệch 0,5 pF). Cách đi dây cũng ảnh hưởng: Cstray khác thì CL khác, nên đặt thạch anh sát chip, dây ngắn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mạch ứng dụng trong datasheet là điểm xuất phát, không phải thiết kế xong.</strong> Mạch mẫu giả định một nguồn sạch, dây ngắn, tải nhẹ. Bo của bạn có động cơ, dây dài, nguồn nhiễu thì cần thêm tụ lọc, diode bảo vệ, đi dây cẩn thận. Cách làm: chép mạch mẫu làm lõi, rồi thêm bảo vệ cho phần ngoại vi của mình.</p></div>

<h3>9. Thay chip, sửa lỗi và vài thói quen tốt</h3>
<p>Giai đoạn thiếu chip bán dẫn 2020 đến 2023 khiến nhiều hãng không mua được linh kiện đã dùng: họ phải đổi sang mã khác, đôi khi gần giống nhưng không giống hẳn. Kinh nghiệm chung (không riêng chip nào): trước khi đổi mã linh kiện, đặt hai datasheet cạnh nhau và kiểm các điểm sau.</p>
<ul>
<li><strong>Kiểu vỏ và sơ đồ chân:</strong> có cùng số chân, cùng vị trí chân nguồn không?</li>
<li><strong>Dải điện áp, tần số tối đa theo điện áp:</strong> cùng bậc tốc độ ở điện áp bạn dùng không?</li>
<li><strong>Thông số tuyệt đối tối đa và đặc tính điện:</strong> chân chịu được dòng, áp tương đương không?</li>
<li><strong>Ngoại vi và Errata:</strong> có đủ timer, ADC, bus bạn dùng không, và chip có lỗi đã biết nào ảnh hưởng không?</li>
<li><strong>Bản datasheet (revision):</strong> luôn dùng bản mới nhất, và lưu bản bạn đã dùng trong kho dự án.</li>
</ul>
<p>Thói quen tốt trong mã: khi viết một dòng cấu hình thanh ghi, ghi chú bảng hoặc mục datasheet đã dùng, ví dụ <code>// DDRD bit 2 = 1: ngõ ra (datasheet, mục I/O-Ports)</code>. Nửa năm sau (hoặc người khác) mở mã sẽ biết con số ấy từ đâu.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi, dự án Arduino UNO mới</a> (chạy được ngay, không cần đăng nhập). Lắp ba LED vào ba chân PD2, PD3, PD4 của chip, tương ứng D2, D3, D4 trên board UNO (đối chiếu bảng chân ở mục 5: chân vật lý 4, 5, 6).</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>LED 1 (anode, chân dài)</td><td>A</td><td>điện trở 220 Ω ⇒ UNO D2</td></tr>
<tr><td>LED 2 (anode)</td><td>A</td><td>điện trở 220 Ω ⇒ UNO D3</td></tr>
<tr><td>LED 3 (anode)</td><td>A</td><td>điện trở 220 Ω ⇒ UNO D4</td></tr>
<tr><td>Cả ba LED (cathode)</td><td>C</td><td>⇒ UNO GND</td></tr>
</tbody>
</table>
<p>Dán mã sau vào <code>sketch.ino</code>:</p>
<pre><code class="language-language-cpp">// Đảo ba chân PD2, PD3, PD4 bằng thanh ghi (chân vật lý 4, 5, 6)
void setup() {
  DDRD |= (1 &lt;&lt; PD2) | (1 &lt;&lt; PD3) | (1 &lt;&lt; PD4);   // 3 bit = 1: 3 chân là ngõ ra
}

void loop() {
  PORTD ^= (1 &lt;&lt; PD2); delay(250);   // đảo PD2
  PORTD ^= (1 &lt;&lt; PD3); delay(250);   // đảo PD3
  PORTD ^= (1 &lt;&lt; PD4); delay(250);   // đảo PD4
}</code></pre>
<p>(đoạn này chạy trên Wokwi hoặc board thật — xem 🔌; logic giống chương trình 08 ở trên.) Bấm nút Start (mũi tên xanh) để chạy.</p>
<p><strong>Bạn sẽ thấy:</strong> cứ 250 ms một LED đổi trạng thái. Ba nhịp đầu, ba LED lần lượt sáng theo thứ tự D2, D3, D4; ba nhịp sau, chúng lần lượt tắt cũng theo thứ tự đó; rồi chu kỳ lặp lại. Dãy bit này chính là bảng ở chương trình 08. Nếu đảo chỗ hai LED, thứ tự sáng đổi theo: bạn vừa kiểm chứng sơ đồ chân. Muốn xem dòng LED thay đổi theo điện trở như mục 7, dựng mạch nguồn + điện trở + LED trên <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad</a> (đã làm ở bài 2.4).</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần một trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>; Mac cài Xcode Command Line Tools, Windows dùng MinGW hoặc WSL). Các tệp nằm trong thư mục <code>chay/emb-2-5-datasheet/</code>. Với mỗi chương trình, biên dịch rồi chạy:</p>
<pre><code class="language-language-bash">cc -std=c11 -Wall -O2 -o 01-abs-max 01-abs-max.c -lm
./01-abs-max
cc -std=c11 -Wall -O2 -o 02-so-do-chan 02-so-do-chan.c
./02-so-do-chan
cc -std=c11 -Wall -O2 -o 03-kep-chan 03-kep-chan.c
./03-kep-chan</code></pre>
<p>Làm tương tự với <code>04-do-thi-led.c</code>, <code>05-toc-do-vcc.c</code>, <code>06-giam-tai.c</code>, <code>07-thach-anh.c</code> và <code>08-thanh-ghi-chan.c</code> (cờ <code>-lm</code> cần cho chương trình có hàm toán như <code>log10</code>). Mỗi chương trình in tiêu đề dạng <code>== ... ==</code> cho từng phần. Hãy thử sửa một số rồi chạy lại để xem kết quả đổi.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chọn linh kiện theo datasheet.</strong> Kỹ sư phần cứng lọc linh kiện theo bảng thông số (điện áp, dòng, vỏ, nhiệt độ làm việc) ở trang của nhà phân phối, rồi mở datasheet đối chiếu Absolute Maximum và đặc tính điện trước khi đưa vào danh sách vật tư (BOM).</li>
<li><strong>Review sơ đồ từng chân.</strong> Người review đi qua từng chân của vi điều khiển và hỏi: nối với gì, điện áp lớn nhất có thể xuất hiện là bao nhiêu (kể cả khi cắm dây, khi có xung), có nằm trong dải cho phép không? Có chính sách chừa dự phòng so với vạch đỏ; con số cụ thể là quy định của từng công ty, không có số chung.</li>
<li><strong>Nguồn và nhiệt.</strong> Dòng tối đa được kiểm theo nhiệt độ môi trường cao nhất của sản phẩm, có đường giảm tải; thử nghiệm đo thật so với dự đoán.</li>
<li><strong>Quản lý phiên bản datasheet.</strong> Datasheet và Errata dùng cho dự án được lưu trong kho (repo) cùng mã nguồn; khi hãng cập nhật, có ghi chú đã xem. Mã cấu hình thanh ghi ghi chú mục datasheet tương ứng (như mục 9 ở trên), để người sau kiểm tra được.</li>
<li><strong>Nguồn thay thế.</strong> Với linh kiện quan trọng, nhóm mua hàng và kỹ sư cùng xác định mã thay thế đã được kiểm theo danh sách ở mục 9, để chuỗi cung ứng gián đoạn không làm dừng sản phẩm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Khác nhau giữa Absolute Maximum Ratings và điều kiện hoạt động khuyến nghị là gì?"</strong> Absolute Maximum là ngưỡng vượt qua thì chip có thể hỏng; hãng không cam kết chip chạy đúng ở đó. Điều kiện hoạt động là vùng hãng cam kết chạy đúng; ta thiết kế trong vùng này và chừa dự phòng so với vạch đỏ.</li>
<li><strong>"Dùng ATmega328P ở 3,3 V với thạch anh 16 MHz có ổn không?"</strong> Theo bảng Speed Grades của datasheet thương mại, ở 2,7 đến 5,5 V chip được cam kết tới 10 MHz; 16 MHz cần 4,5 V trở lên theo cách đọc thận trọng. Nên hạ xung (ví dụ 8 MHz) hoặc cấp điện áp cao hơn; tra biểu đồ trong datasheet để chắc.</li>
<li><strong>"Con số Typ trong datasheet dùng cho thiết kế được không?"</strong> Typ chỉ mô tả giá trị thường thấy, không phải cam kết. Thiết kế dùng Min/Max, cộng sai số linh kiện và nhiệt độ; Typ chỉ để ước lượng nhanh.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài khác</h3>
<ul>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">Bài 2.4 Diode và LED</a>: dòng LED, trường hợp xấu nhất và diode bảo vệ, nền của mục 6 và 7.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">Bài 2.2 Tụ điện</a>: vì sao có tụ 100 nF cạnh chân nguồn (mục 8).</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">Bài 4.1 Sơ đồ nguyên lý</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4 Mức logic</a>: đọc ký hiệu và tra VIH, VIL khi nối chip 5 V với chip 3,3 V.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">Bài 5.2 Thanh ghi</a>: vì sao ghi vào biến lại đổi chân thật; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">bài 5.1</a> đọc sơ đồ khối của chip.</li>
<li><a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 bài 6.4 LM35</a>: thử áp dụng cách đọc này vào datasheet của cảm biến nhiệt độ bạn đã dùng.</li>
<li><a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a>: Flash, SRAM, thanh ghi nhìn từ phía kiến trúc CPU (đọc thêm).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tải datasheet ATmega328P từ trang Microchip (link ở cuối bài). Dùng Ctrl+F tìm "Absolute Maximum", đối chiếu bốn dòng ở mục 3 và bốn dòng VIL, VIH, VOL, VOH ở mục 4 với bản PDF của bạn. Ghi lại số trang và mã bản (như 7810D).</li>
<li>Mở <code>01-abs-max.c</code>, thêm một kịch bản vào mảng <code>list[]</code>: "module relay 15 mA" với <code>vcc=5.0, pin_v=5.0, pin_ma=15.0, grp_ma=15.0, total_ma=20.0</code>. Biên dịch, chạy. Kết quả mong đợi: <code>OK</code>.</li>
<li>Mở <code>05-toc-do-vcc.c</code>, thêm vào mảng <code>t[]</code> dòng <code>{"3.3 V with 12 MHz", 3.3, 12.0}</code> và đổi vòng lặp thành 6 phần tử. Dự đoán trước, rồi chạy. Kết quả mong đợi: <code>OUTSIDE the table</code> (giới hạn 10 MHz ở 3,3 V).</li>
<li>Mở <code>06-giam-tai.c</code>, đổi <code>SLOPE</code> từ 0.4 thành 0.5, chạy lại. Tính tay trước: <code>25 + (30 − 20) / 0,5</code>. Kết quả mong đợi: dòng <code>highest ambient for 20 mA: 45.0 C</code>.</li>
<li>Dựng sketch ở mục 🔌 trên Wokwi; đổi thứ tự trong <code>loop()</code> thành PD4, PD3, PD2 và xem thứ tự sáng đổi theo.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy đúng ba output ghi ở bước 2, 3, 4, ghi được số trang của bảng Absolute Maximum trong PDF, và LED trên Wokwi sáng theo thứ tự mới.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Datasheet (tài liệu dữ liệu kỹ thuật)</span><span class="v">Tờ thông số do nhà sản xuất viết, nơi tra mọi giới hạn và cách dùng của linh kiện.</span></div>
<div class="kv"><span class="k">Absolute Maximum Ratings (thông số tuyệt đối tối đa)</span><span class="v">Ngưỡng vượt qua thì chip có thể hỏng vĩnh viễn; không phải mức dùng được hằng ngày.</span></div>
<div class="kv"><span class="k">Min / Typ / Max (nhỏ nhất / điển hình / lớn nhất)</span><span class="v">Ba cột giá trị; chỉ Min và Max là cam kết, Typ chỉ mô tả mức thường thấy.</span></div>
<div class="kv"><span class="k">Pin configuration (sơ đồ chân)</span><span class="v">Hình vỏ chip với số và tên từng chân, vẽ nhìn từ trên xuống; PB5 là cổng B (port, nhóm tối đa 8 chân), bit 5.</span></div>
<div class="kv"><span class="k">VIL, VIH, VOL, VOH (mức vào/ra thấp/cao)</span><span class="v">Ngưỡng điện áp chip cam kết đọc là LOW/HIGH (VIL max, VIH min) và điện áp chân phát ra ở dòng thử 20 mA (VOL max, VOH min).</span></div>
<div class="kv"><span class="k">Derating (giảm tải theo nhiệt độ)</span><span class="v">Dòng hay công suất cho phép giảm khi nhiệt độ môi trường tăng.</span></div>
<div class="kv"><span class="k">Speed grade (bậc tốc độ)</span><span class="v">Tần số tối đa được cam kết ở một dải điện áp nguồn.</span></div>
<div class="kv"><span class="k">Load capacitance CL (tụ tải)</span><span class="v">Điện dung mà mạch phải tạo ra để thạch anh dao động đúng tần số.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Datasheet là tài liệu cam kết của hãng, dùng để tra mục cần chứ không đọc từ trang đầu tới hết.</li>
<li>Thông số tuyệt đối tối đa là vạch đỏ; thiết kế ở vùng điều kiện hoạt động, chừa dự phòng: 40 mA mỗi chân (Absolute Maximum) là vạch đỏ, còn 20 mA là điều kiện thử của VOL/VOH trong bảng DC Characteristics, đi cùng giới hạn theo nhóm cổng.</li>
<li>Cột Min và Max là cam kết, Typ thì không; VIL cam kết ở Max, VIH ở Min (ở 5 V: 1,5 V và 3,0 V); luôn kèm đơn vị cho mọi con số.</li>
<li>Sơ đồ chân nối ba cách gọi: số chân vật lý, tên cổng và bit (PB5), tên Arduino (D13).</li>
<li>Đồ thị cho đường cong: đọc điều kiện, thang trục, và chọn đường đúng với môi trường của bạn.</li>
<li>Mạch ứng dụng mẫu là điểm xuất phát: nguồn, mass, tụ bypass, RESET, thạch anh; rồi thêm bảo vệ cho phần ngoại vi của mình.</li>
</ul>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trang sản phẩm ATmega328P (Microchip)</span><span class="lc-sub">Nơi tải datasheet bản mới nhất, kèm errata và mã đặt hàng. Mở bảng Absolute Maximum Ratings để đối chiếu mục 3.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Bản PDF datasheet họ ATmega328P</span><span class="lc-sub">Dùng Ctrl+F tìm "Absolute Maximum", "Pin Configurations", "Speed Grades". Luôn so với bản mới nhất ở trang sản phẩm.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (tài liệu chính thức)</span><span class="lc-sub">Thông số board, chân và giới hạn dòng từ phía Arduino, để đối chiếu với datasheet chip.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun: Diodes</span><span class="lc-sub">Ôn diode và điện áp thuận, nền cho phần diode bảo vệ và đồ thị ở mục 6, 7.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">NASA: Mars Climate Orbiter</span><span class="lc-sub">Trang chính thức về sứ mệnh bị mất năm 1999 vì lệch đơn vị, bài học cho mọi con số trong datasheet.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách dùng mô phỏng Arduino UNO trong trình duyệt cho mục 🔌.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: resistors, capacitors, LEDs, relays and limits + 🛠 Project milestone 2|||2.6 — 🧪 Lab 2: điện trở, tụ, LED, relay và giới hạn chip + 🛠 Mốc dự án 2",
      slug: "emb-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bốn thử thách viết thành hàm C có kiểm thử đỏ rồi xanh (đọc vạch và chọn E12, RC và chống dội nút bấm, điện trở LED trường hợp xấu nhất và giới hạn tuyệt đối, cuộn dây relay và độ trễ), rồi Mốc dự án 2: bảng linh kiện và rà giới hạn cho đề tài của bạn, kèm mô phỏng Wokwi và Falstad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Lab + Project milestone 2</span>
<h2>You read colour bands, compute RC, pick the LED resistor and check the chip limits before plugging in a single wire — then apply it to your own project</h2>
<p class="lead">Four challenges written as C functions with a test suite (it runs RED first, you fix it until GREEN) revise the whole of chapter 2: resistors, capacitors, coils and relays, diodes and LEDs, the datasheet. Then you do Project milestone 2: a components review for your own project topic.</p>
<p>In IOT102 you already wired LEDs with 220 Ω or 330 Ω resistors, push buttons and relays, and read the component table of the KIT (↪ Already covered in IOT102 3.2 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Reading the components in the KIT</a>; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4 — Debouncing a button properly</a>). There you followed instructions and watched an LED light up. In this lesson you go the other way: <strong>calculate and predict first, then wire</strong>, and let the computer check whether your calculation is right. All four challenges run on your own computer, no hardware needed; the Wokwi and Falstad part in 🔌 shows you the same numbers on a circuit.</p>

<h3>🎯 Scenario: a project group arguing in front of a breadboard</h3>
<p>A made-up situation for learning (it is not about any particular group). A group of four builds a "mini automatic fan for a network cabinet" and borrows a KIT from the library. After wiring, four things go wrong at once:</p>
<ol>
<li>A resistor taken from a mixed box: someone read the colour bands backwards, and the LED is either dim or hot.</li>
<li>The "mute" button is pressed once but the program counts three or four presses.</li>
<li>They want more status LEDs and connect the fan straight to a board pin; the board gets hot and now and then restarts by itself.</li>
<li>The relay clicks on and off all the time when the temperature wobbles around the threshold, and each time it switches off the chip seems to "flinch".</li>
</ol>
<p>All four faults have a name and a way to calculate them in chapter 2. Each challenge below is one fault: you write the correct calculating function, and the test suite tells you at once whether it is right.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Challenge 1</span><span class="lz-t">Resistors</span><span class="lz-d">Read colour bands, round up to the E12 series, pick the power rating. Revises lesson 2.1.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 2</span><span class="lz-t">Capacitor and button</span><span class="lz-d">The RC constant, charge time, a counting debouncer. Revises lesson 2.2.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 3</span><span class="lz-t">LED and datasheet</span><span class="lz-d">LED resistor, worst-case current, the chip's absolute maximums. Revises lessons 2.4 and 2.5.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 4</span><span class="lz-t">Coil and relay</span><span class="lz-d">Coil current, the driver, the reverse spike, hysteresis + minimum dwell time. Revises lesson 2.3.</span></div>
  <div class="lz-step"><span class="lz-k">Project milestone 2</span><span class="lz-t">Components review</span><span class="lz-d">Apply everything to your own topic, with a simulation.</span></div>
</div>
<table><thead><tr><th>Lesson of chapter 2</th><th>What you learned</th><th>Revising challenge</th></tr></thead><tbody>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1 Resistors</a></td><td>Colour bands, tolerance, the E12 series, a 2x power margin</td><td>1</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Capacitors</a></td><td>τ = R × C, charge and discharge curves, filtering button bounce</td><td>2</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Inductors, relays</a></td><td>The reverse spike, the flyback diode, hysteresis for relays</td><td>4</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4 Diodes and LEDs</a></td><td>Forward voltage Vf, the current-limiting resistor, the worst case</td><td>3</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5 Datasheets</a></td><td>The absolute maximum ratings table, the pinout</td><td>3 and the milestone</td></tr>
</tbody></table>

<h3>🛠 Setup and method: RED tests first, then GREEN</h3>
<p>Every challenge runs on your own computer. You need a terminal and a C compiler (the <code>cc</code> command; on a Mac install the Xcode command-line tools, Linux has the <code>gcc</code> package, Windows can use WSL or MinGW). Create the folder <code>chay/emb-2-6-lab/</code> and save each listing below as a file with the exact name written on its first line.</p>
<pre><code class="language-bash">mkdir -p chay/emb-2-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-2-6-lab/01-khoi-dau chay/emb-2-6-lab/01-khoi-dau.c -lm
./chay/emb-2-6-lab/01-khoi-dau</code></pre>
<p>The flag <code>-lm</code> links the math library (needed for <code>log</code> and <code>exp</code> in challenges 2 and 4); typing it for the other challenges does no harm. The method is the one professional firmware engineers use: <strong>run the test suite while the functions are empty and see RED; fix one function at a time; re-run until no red is left</strong> ("red–green"). Seeing red first proves the test suite really can catch a bug. Six C tips used throughout, two lines each:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint64_t</code> (64-bit unsigned integer)</span><span class="v">Holds numbers up to about 18 quintillion. When you multiply two 32-bit numbers (like <code>v_mv * v_mv</code>) the result may exceed 32 bits; widen to 64 bits before multiplying: <code>(uint64_t)v * v</code>.</span></div>
  <div class="kv"><span class="k"><code>UINT32_MAX</code> (largest 32-bit unsigned number)</span><span class="v">Equal to 4,294,967,295, declared in <code>&lt;stdint.h&gt;</code>. Here we use it as the "never gets there" marker for a time.</span></div>
  <div class="kv"><span class="k">Error mask (each bit is one kind of error)</span><span class="v">Write <code>#define ERR_A 1u</code>, <code>ERR_B 2u</code>, <code>ERR_C 4u</code>; set one with <code>e |= ERR_B;</code> (the |= operator turns a bit on without touching the others). Two errors at once simply add up: 1 | 2 = 3.</span></div>
  <div class="kv"><span class="k"><code>struct</code> and <code>-&gt;</code> (bundle several variables, read through a pointer)</span><span class="v"><code>c-&gt;on</code> means "read field <code>on</code> of the struct that pointer <code>c</code> points to". A function that changes state takes <code>Ctl *c</code> so it changes the original, not a copy.</span></div>
  <div class="kv"><span class="k"><code>log</code>, <code>exp</code>, <code>lround</code> (natural logarithm, exponential, rounding)</span><span class="v">From <code>&lt;math.h&gt;</code>. <code>lround(x)</code> rounds to the nearest integer; we use it to turn "916.3 µs" into 916.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code> (quick-check macro)</span><span class="v"><code>CHECK(name, got, want)</code> compares and prints GREEN or RED. Written once at the top of the file, used on many lines.</span></div>
</div>
<p><strong>Why do most functions use integers (mV, µA, ohm)?</strong> The ATmega328P on the UNO has no floating-point hardware, so <code>float</code> runs in software: slow and costly in Flash. Firmware people convert units so everything is an integer and <strong>write the unit into the variable name</strong> (<code>vcc_mv</code>, <code>i_ua</code>, <code>r_ohm</code>), the same habit as lab 1.6 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">lesson 1.6</a>). Two challenges need <code>log</code> and <code>exp</code>, so they use <code>double</code>; remember that on an Arduino UNO <code>double</code> is really only 4 bytes, like <code>float</code> (the Arduino documentation says so), so the last digit may differ by one unit from your computer.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the starter</span><span class="lz-d">See RED and know exactly what is missing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Fix one function</span><span class="lz-d">One formula, a few lines.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run again</span><span class="lz-d">The red count goes down.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">No red left</span><span class="lz-d">Only now read the solution and compare approaches.</span></div>
</div>

<h3>1️⃣ Challenge 1 — Resistors: read the bands, pick from E12, pick the power rating</h3>
<p>A box of mixed resistors. You write four functions: (1) <code>band4_ohm</code> turns colour bands into ohms; (2) <code>e12_ceil</code> finds the <strong>smallest E12 value that is not smaller</strong> than the computed number (the E12 series is the standard values 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 times 10, 100…; lesson 2.1 explains why); (3) <code>p_uw</code> computes the heat power by <code>P = V × V ÷ R</code>, in micro-watts (µW; 1 W = 1,000,000 µW); (4) <code>rating_uw</code> picks the smallest commercial power rating that is not smaller than <strong>2 times</strong> the computed power (a 2x margin, the rule of lesson 2.1). The starter already has a 17-line test suite and four empty functions.</p>
<pre><code class="language-c">// 01-khoi-dau.c — STARTER CODE Challenge 1: resistors — read bands, pick from E12, pick the power rating
// Run it first and see RED; fix one function at a time until no red is left
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Read a 4-band resistor: two digits then multiplier 10^exp10 (exp10 &gt;= 0). Example yellow-violet-red = (4,7,2) -&gt; 4700
static uint32_t band4_ohm(int d1, int d2, int exp10) {
  (void)d1; (void)d2; (void)exp10;
  return 0;   // TODO: (d1*10 + d2) times 10 to the power exp10
}
// SMALLEST E12 value that is &gt;= ohm (ohm &gt;= 10). E12 = 10 12 15 18 22 27 33 39 47 56 68 82, then times 10, 100...
static uint32_t e12_ceil(uint32_t ohm) {
  (void)ohm;
  return 0;   // TODO: walk the series; when it runs out multiply by 10
}
// Power in the resistor in µW: P = V*V/R with V in mV (mV*mV/ohm = µW)
static uint32_t p_uw(uint32_t v_mv, uint32_t r_ohm) {
  (void)v_mv; (void)r_ohm;
  return 0;   // TODO: remember to widen to 64 bits for v_mv*v_mv
}
// SMALLEST commercial rating &gt;= 2 x p_uw (2x safety margin); return 0 if none is big enough
static uint32_t rating_uw(uint32_t p) {
  (void)p;
  return 0;   // TODO: walk the ratings array
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("vàng-tím-đỏ (4,7,2) -&gt; ohm", band4_ohm(4, 7, 2), 4700);
  CHECK("nâu-đen-cam (1,0,3) -&gt; ohm", band4_ohm(1, 0, 3), 10000);
  CHECK("đỏ-đỏ-đen (2,2,0) -&gt; ohm", band4_ohm(2, 2, 0), 22);
  CHECK("xanh lá-xanh dương-nâu (5,6,1) -&gt; ohm", band4_ohm(5, 6, 1), 560);
  CHECK("E12 cho 10 (đã đúng giá trị chuẩn)", e12_ceil(10), 10);
  CHECK("E12 cho 11 -&gt; lên 12", e12_ceil(11), 12);
  CHECK("E12 cho 301 -&gt; lên 330", e12_ceil(301), 330);
  CHECK("E12 cho 3000 -&gt; lên 3300", e12_ceil(3000), 3300);
  CHECK("E12 cho 4700 (đã đúng)", e12_ceil(4700), 4700);
  CHECK("E12 cho 9100 -&gt; qua thập phân, lên 10000", e12_ceil(9100), 10000);
  CHECK("E12 cho 100001 -&gt; lên 120000", e12_ceil(100001), 120000);
  CHECK("công suất 5000 mV trên 220 ohm (uW)", p_uw(5000, 220), 113636);
  CHECK("công suất 12000 mV trên 100 ohm (uW)", p_uw(12000, 100), 1440000);
  CHECK("định mức cho 113636 uW (LED 5 V, 220 ohm)", rating_uw(113636), 250000);
  CHECK("định mức cho 531914 uW (47 ohm nhầm vào 5 V)", rating_uw(531914), 2000000);
  CHECK("định mức cho 36000 uW (chia áp 1k từ pin 12 V)", rating_uw(36000), 100000);
  CHECK("định mức cho 3000000 uW: không có loại đủ -&gt; 0", rating_uw(3000000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<p>On the first run you should see almost nothing but RED:</p>
<div class="out">== Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    vàng-tím-đỏ (4,7,2) -&gt; ohm: được 0, cần 4700
  ĐỎ    nâu-đen-cam (1,0,3) -&gt; ohm: được 0, cần 10000
  ĐỎ    đỏ-đỏ-đen (2,2,0) -&gt; ohm: được 0, cần 22
  ĐỎ    xanh lá-xanh dương-nâu (5,6,1) -&gt; ohm: được 0, cần 560
  ĐỎ    E12 cho 10 (đã đúng giá trị chuẩn): được 0, cần 10
  ĐỎ    E12 cho 11 -&gt; lên 12: được 0, cần 12
  ĐỎ    E12 cho 301 -&gt; lên 330: được 0, cần 330
  ĐỎ    E12 cho 3000 -&gt; lên 3300: được 0, cần 3300
  ĐỎ    E12 cho 4700 (đã đúng): được 0, cần 4700
  ĐỎ    E12 cho 9100 -&gt; qua thập phân, lên 10000: được 0, cần 10000
  ĐỎ    E12 cho 100001 -&gt; lên 120000: được 0, cần 120000
  ĐỎ    công suất 5000 mV trên 220 ohm (uW): được 0, cần 113636
  ĐỎ    công suất 12000 mV trên 100 ohm (uW): được 0, cần 1440000
  ĐỎ    định mức cho 113636 uW (LED 5 V, 220 ohm): được 0, cần 250000
  ĐỎ    định mức cho 531914 uW (47 ohm nhầm vào 5 V): được 0, cần 2000000
  ĐỎ    định mức cho 36000 uW (chia áp 1k từ pin 12 V): được 0, cần 100000
  XANH  định mức cho 3000000 uW: không có loại đủ -&gt; 0
kết quả: 1/17 xanh, 16 đỏ</div>
<p>There is <strong>one GREEN line you have done nothing for</strong>: <code>rating_uw(3000000)</code> expects 0 and the empty function also returns 0. That is a "false green": a test suite can only be trusted for a line you have seen red at least once.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — rounding down instead of up.</strong> For an LED the computed resistor is 300 Ω; if you take the "nearest" 270 Ω the LED current exceeds the target, while 330 Ω gives a slightly lower and safer current. The rule: a current-limiting resistor is rounded <strong>up</strong>. That is why the function is called <code>e12_ceil</code> (ceiling — round up), not "nearest". The check <code>e12_ceil(3000) = 3300</code> catches exactly this mistake.</p></div>

<h3>2️⃣ Challenge 2 — Capacitor: the RC constant, charge time, a debouncer</h3>
<p>A button with a 10 kΩ pull-up resistor and a 100 nF capacitor (lesson 2.2) gives τ = 1 ms. You write: <code>tau_us</code> (τ = R × C in microseconds), <code>charge_time_us</code> (time to charge from 0 to a threshold, <code>t = −τ × ln(1 − Vth ÷ Vcc)</code>; if the threshold is equal to or above the supply it is never reached), <code>v_at_mv</code> (the capacitor voltage after some time, <code>V = Vcc × (1 − e^(−t÷τ))</code>) and <code>deb_step</code>: a <strong>counting debouncer</strong> in software. The logic of <code>deb_step</code>: read the pin every 1 ms; if the reading differs from the "stable" level, count; only after <code>n</code> different readings in a row does the stable level change; as soon as one reading returns to the old level the count goes back to 0. The starter also has a ready-made <code>press_changes</code> that replays a bouncy press at 1 ms per sample: LOW for 1 ms, HIGH for 2 ms, LOW for 1 ms, HIGH for 3 ms, then LOW held steady for 30 ms.</p>
<pre><code class="language-c">// 02-khoi-dau.c — STARTER CODE Challenge 2: capacitors — the RC constant, charge time, debouncing a button
// Run it first and see RED; fix one function at a time until no red is left
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// tau = R x C, returned in µs. R in ohm, C in nF (for example 10000 ohm, 100 nF -&gt; 1000 µs)
static uint32_t tau_us(uint32_t r_ohm, uint32_t c_nf) {
  (void)r_ohm; (void)c_nf;
  return 0;   // TODO: ohm x nF = ... ns; convert to µs
}
// Time (µs) for the capacitor to charge from 0 to threshold vth, supply vcc: t = -tau x ln(1 - vth/vcc). If vth &gt;= vcc it never gets there: return UINT32_MAX
static uint32_t charge_time_us(uint32_t tau, uint32_t vcc_mv, uint32_t vth_mv) {
  (void)tau; (void)vcc_mv; (void)vth_mv;
  return 0;   // TODO: use log() from &lt;math.h&gt;, round with lround
}
// Capacitor voltage (mV) after t µs of charging from 0: v = vcc x (1 - e^(-t/tau))
static uint32_t v_at_mv(uint32_t tau, uint32_t vcc_mv, uint32_t t_us) {
  (void)tau; (void)vcc_mv; (void)t_us;
  return 0;   // TODO: use exp()
}
// Counting debouncer: call every 1 ms. Returns 1 when the "stable" level just changed
typedef struct { uint8_t stable; uint8_t count; } Deb;
static int deb_step(Deb *d, uint8_t raw, uint8_t n_needed) {
  (void)d; (void)raw; (void)n_needed;
  return 0;   // TODO: raw differs from stable -&gt; count; n_needed in a row -&gt; change; raw back to stable -&gt; count back to 0
}

// Replay a bouncy press at 1 ms/sample: LOW 1, HIGH 2, LOW 1, HIGH 3, LOW 30. Returns how many times "stable" changed; first_ms = at which sample it first changed
static int press_changes(uint8_t n, int *first_ms) {
  static const uint8_t lv[5] = {0, 1, 0, 1, 0};
  static const int hold[5] = {1, 2, 1, 3, 30};
  Deb d = {1, 0};                                       // idle HIGH (pull-up resistor)
  int ms = 0, changes = 0; *first_ms = -1;
  for (int p = 0; p &lt; 5; p++)
    for (int k = 0; k &lt; hold[p]; k++) {
      ms++;
      if (deb_step(&amp;d, lv[p], n)) { changes++; if (*first_ms &lt; 0) *first_ms = ms; }
    }
  return changes;
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm (mã khởi đầu): chạy bộ kiểm tra ==");
  int first;
  CHECK("tau 10 kohm x 100 nF (us)", tau_us(10000, 100), 1000);
  CHECK("tau 4,7 kohm x 47 uF = 47000 nF (us)", tau_us(4700, 47000), 220900);
  CHECK("tau 1 Mohm x 1 uF (us): phải ép 64 bit", tau_us(1000000, 1000), 1000000);
  CHECK("nạp tới 3000 mV của 5000 mV, tau 1000 us (us)", charge_time_us(1000, 5000, 3000), 916);
  CHECK("nạp tới 2500 mV (một nửa), tau 1000 us (us)", charge_time_us(1000, 5000, 2500), 693);
  CHECK("ngưỡng bằng nguồn: không bao giờ tới", charge_time_us(1000, 5000, 5000), UINT32_MAX);
  CHECK("sau 1 tau: điện áp (mV)", v_at_mv(1000, 5000, 1000), 3161);
  CHECK("sau 2 tau: điện áp (mV)", v_at_mv(1000, 5000, 2000), 4323);
  CHECK("sau 5 tau: điện áp (mV)", v_at_mv(1000, 5000, 5000), 4966);
  CHECK("không lọc (n=1): bấm dội làm 'stable' đổi mấy lần", press_changes(1, &amp;first), 5);
  CHECK("lọc n=5: chỉ đổi đúng 1 lần", press_changes(5, &amp;first), 1);
  CHECK("lọc n=5: mẫu thứ mấy thì đổi (ms)", first, 12);
  CHECK("lọc n=20: vẫn đổi 1 lần", press_changes(20, &amp;first), 1);
  CHECK("lọc n=40: không bao giờ đổi vì cú giữ ổn định chỉ 30 ms", press_changes(40, &amp;first), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<div class="out">== Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    tau 10 kohm x 100 nF (us): được 0, cần 1000
  ĐỎ    tau 4,7 kohm x 47 uF = 47000 nF (us): được 0, cần 220900
  ĐỎ    tau 1 Mohm x 1 uF (us): phải ép 64 bit: được 0, cần 1000000
  ĐỎ    nạp tới 3000 mV của 5000 mV, tau 1000 us (us): được 0, cần 916
  ĐỎ    nạp tới 2500 mV (một nửa), tau 1000 us (us): được 0, cần 693
  ĐỎ    ngưỡng bằng nguồn: không bao giờ tới: được 0, cần 4294967295
  ĐỎ    sau 1 tau: điện áp (mV): được 0, cần 3161
  ĐỎ    sau 2 tau: điện áp (mV): được 0, cần 4323
  ĐỎ    sau 5 tau: điện áp (mV): được 0, cần 4966
  ĐỎ    không lọc (n=1): bấm dội làm 'stable' đổi mấy lần: được 0, cần 5
  ĐỎ    lọc n=5: chỉ đổi đúng 1 lần: được 0, cần 1
  ĐỎ    lọc n=5: mẫu thứ mấy thì đổi (ms): được -1, cần 12
  ĐỎ    lọc n=20: vẫn đổi 1 lần: được 0, cần 1
  XANH  lọc n=40: không bao giờ đổi vì cú giữ ổn định chỉ 30 ms
kết quả: 1/14 xanh, 13 đỏ</div>
<p>Only the "n = 40" line is a false green, because the empty function returns 0 and 0 happens to be the right answer (the steady hold lasts only 30 ms, fewer than 40 samples, so the filter never concludes). The real-life meaning of that line: a filter that is <strong>too slow</strong> loses a short press.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the stronger the filter the better.</strong> n = 20 delays the button by 20 ms (the user does not notice); n = 40 with a real press that lasts only 30 ms <strong>never</strong> reports a press. The constant n (or the capacitor's τ) must be larger than the longest bounce but smaller than the shortest real press. The 100 nF + 10 kΩ of lesson 2.2 obeys the same law.</p></div>

<h3>3️⃣ Challenge 3 — LED and datasheet: a safe resistor, the worst case, the absolute maximums</h3>
<p>Three jobs with an LED: (1) <code>led_r_e12</code> computes the current-limiting resistor and rounds it up to E12 (lesson 2.4); (2) <code>led_i_max_ua</code> and <code>led_i_min_ua</code> tell you the largest and smallest real current when the <strong>supply is off by ±5%, the resistor by ±5% and Vf by ±0.2 V</strong> (these are assumptions as in lesson 2.4: "example with assumptions", not the specification of one particular LED); (3) <code>abs_errors</code> checks a design against the "absolute maximum ratings" table of the ATmega328P (lesson 2.5): Vcc no more than 6.0 V; the voltage on a pin between −0.5 V and Vcc + 0.5 V; no more than 40 mA per pin; no more than 200 mA for the whole chip (ATmega328P datasheet rev. 7810D, section 28.1). <strong>Careful: the "−0.5 V to Vcc + 0.5 V" rule is for every pin <em>except RESET</em>.</strong> The RESET pin has its own limit (up to +13 V in the same table, because it is also used for high-voltage programming) and does not follow this rule; for RESET, read the datasheet row yourself instead of reusing the rule. The result is an <strong>error mask</strong>: one bit per kind of error, so four errors reported at once do not mix.</p>
<p>Note these are <em>absolute maximum</em> values (exceeding them can destroy the chip), not recommended levels; a good design uses 20 mA per pin as the target and keeps a margin.</p>
<pre><code class="language-c">// 03-khoi-dau.c — STARTER CODE Challenge 3: LEDs and the datasheet — a safe resistor, the worst case, the absolute maximums
// Run it first and see RED; fix one function at a time until no red is left
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// The e12_ceil function from challenge 1 (already solved) — pasted here as is
static uint32_t e12_ceil(uint32_t ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t scale = 1; ; scale *= 10u)
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * scale &gt;= ohm) return E12[i] * scale;
}
// LED resistor: compute (vcc - vf) / i then round UP to an E12 value (units mV, µA, ohm). If Vcc &lt;= Vf return 0
static uint32_t led_r_e12(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
  (void)vcc_mv; (void)vf_mv; (void)i_ua; (void)e12_ceil;
  return 0;   // TODO: R_calc = ceil((vcc - vf) * 1000 / i); return e12_ceil(R_calc)
}
// LARGEST current (µA) when supply +5%, resistor -5%, Vf is 200 mV below nominal
static uint32_t led_i_max_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  (void)vcc_mv; (void)vf_mv; (void)r_ohm;
  return 0;   // TODO: (vcc*105 - (vf-200)*100) * 1000 / (r*95)
}
// SMALLEST current (µA) when supply -5%, resistor +5%, Vf is 200 mV above nominal; never negative
static uint32_t led_i_min_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  (void)vcc_mv; (void)vf_mv; (void)r_ohm;
  return 0;   // TODO: (vcc*95 - (vf+200)*100) * 1000 / (r*105), return 0 if it would be below 0
}
// Check the ATmega328P absolute maximums (datasheet 7810D section 28.1): returns an error mask
#define ERR_PIN_V   1u   // pin voltage outside -0.5 V .. Vcc+0.5 V (every pin EXCEPT RESET: RESET has its own limit, see the datasheet)
#define ERR_PIN_I   2u   // one pin above 40 mA
#define ERR_TOTAL_I 4u   // total above 200 mA
#define ERR_VCC     8u   // Vcc above 6.0 V
static uint32_t abs_errors(int32_t vcc_mv, int32_t pin_mv, uint32_t pin_ua, uint32_t total_ua) {
  (void)vcc_mv; (void)pin_mv; (void)pin_ua; (void)total_ua;
  return 0;   // TODO: set each error bit with |=
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("LED đỏ 5 V, Vf 2,0 V, 10 mA -&gt; R (ohm)", led_r_e12(5000, 2000, 10000), 330);
  CHECK("LED đỏ 3,3 V, Vf 2,0 V, 10 mA -&gt; R (ohm)", led_r_e12(3300, 2000, 10000), 150);
  CHECK("LED trắng 5 V, Vf 3,0 V, 10 mA -&gt; R (ohm)", led_r_e12(5000, 3000, 10000), 220);
  CHECK("LED xanh dương 3,3 V, Vf 3,0 V, 10 mA -&gt; R (ohm)", led_r_e12(3300, 3000, 10000), 33);
  CHECK("Vcc bằng Vf -&gt; 0", led_r_e12(3000, 3000, 10000), 0);
  CHECK("dòng lớn nhất: đỏ, 5 V, 330 ohm (uA)", led_i_max_ua(5000, 2000, 330), 11004);
  CHECK("dòng nhỏ nhất: đỏ, 5 V, 330 ohm (uA)", led_i_min_ua(5000, 2000, 330), 7359);
  CHECK("dòng lớn nhất: xanh dương, 3,3 V, 33 ohm (uA)", led_i_max_ua(3300, 3000, 33), 21212);
  CHECK("dòng nhỏ nhất: xanh dương, 3,3 V, 33 ohm -&gt; 0 (không được âm)", led_i_min_ua(3300, 3000, 33), 0);
  CHECK("1 LED 13,6 mA, tổng 18,6 mA -&gt; hợp lệ (mask)", abs_errors(5000, 5000, 13636, 18636), 0);
  CHECK("động cơ 120 mA nối thẳng chân -&gt; lỗi dòng chân", abs_errors(5000, 5000, 120000, 125000), ERR_PIN_I);
  CHECK("tín hiệu 12 V vào chân 5 V -&gt; lỗi điện áp chân", abs_errors(5000, 12000, 0, 5000), ERR_PIN_V);
  CHECK("12 LED x 20 mA + 5 mA -&gt; lỗi tổng dòng", abs_errors(5000, 5000, 20000, 245000), ERR_TOTAL_I);
  CHECK("4 pin AA mới 4 x 1,6 V = 6,4 V làm Vcc -&gt; lỗi Vcc", abs_errors(6400, 0, 0, 5000), ERR_VCC);
  CHECK("chân xuống -0,8 V -&gt; lỗi điện áp chân", abs_errors(5000, -800, 0, 5000), ERR_PIN_V);
  CHECK("động cơ + 12 V cùng lúc -&gt; hai lỗi cộng lại", abs_errors(5000, 12000, 120000, 125000), ERR_PIN_V | ERR_PIN_I);
  CHECK("đúng bằng giới hạn (6000 mV, -500 mV, 40 mA, 200 mA) -&gt; chưa lỗi", abs_errors(6000, -500, 40000, 200000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<div class="out">== Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    LED đỏ 5 V, Vf 2,0 V, 10 mA -&gt; R (ohm): được 0, cần 330
  ĐỎ    LED đỏ 3,3 V, Vf 2,0 V, 10 mA -&gt; R (ohm): được 0, cần 150
  ĐỎ    LED trắng 5 V, Vf 3,0 V, 10 mA -&gt; R (ohm): được 0, cần 220
  ĐỎ    LED xanh dương 3,3 V, Vf 3,0 V, 10 mA -&gt; R (ohm): được 0, cần 33
  XANH  Vcc bằng Vf -&gt; 0
  ĐỎ    dòng lớn nhất: đỏ, 5 V, 330 ohm (uA): được 0, cần 11004
  ĐỎ    dòng nhỏ nhất: đỏ, 5 V, 330 ohm (uA): được 0, cần 7359
  ĐỎ    dòng lớn nhất: xanh dương, 3,3 V, 33 ohm (uA): được 0, cần 21212
  XANH  dòng nhỏ nhất: xanh dương, 3,3 V, 33 ohm -&gt; 0 (không được âm)
  XANH  1 LED 13,6 mA, tổng 18,6 mA -&gt; hợp lệ (mask)
  ĐỎ    động cơ 120 mA nối thẳng chân -&gt; lỗi dòng chân: được 0, cần 2
  ĐỎ    tín hiệu 12 V vào chân 5 V -&gt; lỗi điện áp chân: được 0, cần 1
  ĐỎ    12 LED x 20 mA + 5 mA -&gt; lỗi tổng dòng: được 0, cần 4
  ĐỎ    4 pin AA mới 4 x 1,6 V = 6,4 V làm Vcc -&gt; lỗi Vcc: được 0, cần 8
  ĐỎ    chân xuống -0,8 V -&gt; lỗi điện áp chân: được 0, cần 1
  ĐỎ    động cơ + 12 V cùng lúc -&gt; hai lỗi cộng lại: được 0, cần 3
  XANH  đúng bằng giới hạn (6000 mV, -500 mV, 40 mA, 200 mA) -&gt; chưa lỗi
kết quả: 4/17 xanh, 13 đỏ</div>
<p>Four false GREEN lines here, because the empty function returns 0 and 0 happens to be the answer: <code>Vcc equal to Vf</code>, <code>the smallest current of the blue LED on 3.3 V</code>, and two "no error" cases (mask equal to 0). They are only worth something when the real function also gets the other cases right.</p>
<div class="callout warn"><p><strong>Why does a blue LED on 3.3 V need attention?</strong> With a nominal Vf of 3.0 V and a 3.3 V supply, only 0.3 V is left across the resistor. A supply that is just 5% low (3.135 V) and a Vf that is 0.2 V higher (3.2 V) leave no voltage at all: the smallest current is 0, "some LEDs stay dark" (lesson 2.4 warned about it). The function <code>led_i_min_ua</code> blocks a negative result so the unsigned number does not wrap around.</p></div>

<h3>4️⃣ Challenge 4 — Coil and relay: the driver, the reverse spike, hysteresis</h3>
<p>Use a 5 V/70 Ω/100 mH relay coil (an assumed example as in lesson 2.3). You write: <code>coil_ua</code> (the coil current); <code>needs_driver</code> (can one microcontroller pin, design target 20 mA, drive it directly); <code>spike_mv</code> (the voltage spike when an <em>ideal</em> switch cuts the current, <code>V = L × I ÷ dt</code>; a simple model that shows the order of magnitude, while in real life arcing and stray capacitance limit it); <code>release_us</code> (with a flyback diode the current dies away as <code>e^(−t×R/L)</code>; the function returns the time for the current to fall from I0 to the release threshold); and <code>ctl_step</code> (a controller with hysteresis + a minimum time between two changes). The last part uses 14 fake temperature samples and compares a "single 30.0 degree threshold, no dwell" controller with the one that has hysteresis.</p>
<pre><code class="language-c">// 04-khoi-dau.c — STARTER CODE Challenge 4: coils and relays — the driver, the reverse spike, hysteresis and a minimum dwell time
// Run it first and see RED; fix one function at a time until no red is left
#include &lt;math.h&gt;
#include &lt;stdbool.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Coil current (µA): I = V / R_coil. Example 5000 mV, 70 ohm -&gt; 71428
static uint32_t coil_ua(uint32_t vcc_mv, uint32_t r_coil_ohm) {
  (void)vcc_mv; (void)r_coil_ohm;
  return 0;   // TODO: mV / ohm = mA; multiply by 1000 before dividing to get µA
}
// Can one MCU pin (design target 20 mA) drive it directly? Return 1 if a driver (transistor/module) is NEEDED, 0 if direct drive is fine
static int needs_driver(uint32_t i_ua) {
  (void)i_ua;
  return 0;   // TODO: compare with 20000 µA
}
// Voltage spike (mV) when an IDEAL switch cuts current i_ua through coil l_uh in dt_ns: V = L x I / dt. Units: µH x µA / ns = mV
static uint64_t spike_mv(uint32_t l_uh, uint32_t i_ua, uint32_t dt_ns) {
  (void)l_uh; (void)i_ua; (void)dt_ns;
  return 0;   // TODO: widen to 64 bits when multiplying l_uh*i_ua
}
// With a flyback diode (ignoring its drop): current decays as i0 x e^(-t R/L). Time (µs) for the current to fall from i0 to ith
static uint32_t release_us(uint32_t l_uh, uint32_t r_ohm, uint32_t i0_ua, uint32_t ith_ua) {
  (void)l_uh; (void)r_ohm; (void)i0_ua; (void)ith_ua;
  return 0;   // TODO: t = (L/R) x ln(i0/ith); L/R comes out in µs because µH/ohm = µs
}
// Relay control with hysteresis + a minimum time between two changes
typedef struct { bool on; uint32_t last_ms; uint32_t changes; int on_x10, off_x10; uint32_t dwell_ms; } Ctl;
static bool ctl_step(Ctl *c, int t_x10, uint32_t now_ms) {
  (void)c; (void)t_x10; (void)now_ms;
  return false;   // TODO: off -&gt; wants on when t &gt;= on; on -&gt; wants off when t &lt;= off; only change if now - last &gt;= dwell
}

// Run 14 samples (500 ms apart, starting at 4000 ms): the hysteresis + dwell controller versus a "single 30.0 degree threshold, no dwell" one
static const int TEMP_X10[14] = {290, 299, 301, 299, 302, 298, 303, 300, 279, 281, 278, 290, 301, 279};
static void run14(uint32_t *naive_changes, uint32_t *ctl_changes, bool *ctl_final) {
  Ctl c = {false, 0, 0, 300, 280, 3000};
  bool n = false; *naive_changes = 0;
  for (int i = 0; i &lt; 14; i++) {
    uint32_t now = 4000u + 500u * (uint32_t)i;
    bool want = TEMP_X10[i] &gt;= 300;
    if (want != n) { n = want; (*naive_changes)++; }
    ctl_step(&amp;c, TEMP_X10[i], now);
  }
  *ctl_changes = c.changes; *ctl_final = c.on;
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu (mã khởi đầu): chạy bộ kiểm tra ==");
  uint32_t nv, cv; bool fin;
  CHECK("dòng cuộn 5 V / 70 ohm (uA)", coil_ua(5000, 70), 71428);
  CHECK("dòng cuộn 12 V / 400 ohm (uA)", coil_ua(12000, 400), 30000);
  CHECK("cuộn 71 mA: cần mạch lái", needs_driver(71428), 1);
  CHECK("LED 10 mA: lái thẳng được", needs_driver(10000), 0);
  CHECK("đúng 20 mA: chưa cần", needs_driver(20000), 0);
  CHECK("xung ngược: 100 mH, 71428 uA, ngắt trong 10 us (mV)", (long)spike_mv(100000, 71428, 10000), 714280);
  CHECK("ngắt nhanh gấp 10 lần (1 us): xung lớn gấp 10 lần (mV)", (long)spike_mv(100000, 71428, 1000), 7142800);
  CHECK("có diode: dòng 70 mA tắt xuống 17,5 mA qua cuộn 100 mH / 70 ohm (us)", release_us(100000, 70, 70000, 17500), 1980);
  CHECK("cuộn lớn gấp 10 lần: chậm gấp 10 lần (us)", release_us(1000000, 70, 70000, 17500), 19804);
  run14(&amp;nv, &amp;cv, &amp;fin);
  CHECK("bộ một ngưỡng không dwell: số lần đổi", nv, 8);
  CHECK("bộ có độ trễ + dwell 3 s: số lần đổi", cv, 2);
  CHECK("bộ có độ trễ: cuối cùng TẮT (lần bật lúc 10000 ms bị chặn bởi dwell)", fin, 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<div class="out">== Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    dòng cuộn 5 V / 70 ohm (uA): được 0, cần 71428
  ĐỎ    dòng cuộn 12 V / 400 ohm (uA): được 0, cần 30000
  ĐỎ    cuộn 71 mA: cần mạch lái: được 0, cần 1
  XANH  LED 10 mA: lái thẳng được
  XANH  đúng 20 mA: chưa cần
  ĐỎ    xung ngược: 100 mH, 71428 uA, ngắt trong 10 us (mV): được 0, cần 714280
  ĐỎ    ngắt nhanh gấp 10 lần (1 us): xung lớn gấp 10 lần (mV): được 0, cần 7142800
  ĐỎ    có diode: dòng 70 mA tắt xuống 17,5 mA qua cuộn 100 mH / 70 ohm (us): được 0, cần 1980
  ĐỎ    cuộn lớn gấp 10 lần: chậm gấp 10 lần (us): được 0, cần 19804
  XANH  bộ một ngưỡng không dwell: số lần đổi
  ĐỎ    bộ có độ trễ + dwell 3 s: số lần đổi: được 0, cần 2
  XANH  bộ có độ trễ: cuối cùng TẮT (lần bật lúc 10000 ms bị chặn bởi dwell)
kết quả: 4/12 xanh, 8 đỏ</div>
<p>There are four false GREEN lines: two <code>needs_driver</code> cases (the 10 mA LED and exactly 20 mA both return 0, the same as the empty function), the line "finally OFF" (the empty function returns false), and the line "single threshold, no dwell: 8 changes", green because that controller is written inside the test suite itself as the comparison baseline, not by you. Do not mistake that for your own success.</p>
<div class="callout danger"><p><strong>⚠ Never connect a relay coil or a motor straight to a microcontroller pin.</strong> A 71 mA coil already exceeds the 20 mA target and is almost double the 40 mA absolute maximum of one pin (the two functions <code>needs_driver</code> and <code>abs_errors</code> will show you the numbers). Use a relay module that has its own transistor and flyback diode, or a transistor/MOSFET (chapter 3). <strong>Mains 220 V</strong> can kill: this lab only calculates and simulates; a mains load is switched only through an isolated relay module and only with a qualified person guiding you.</p></div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try on your own first. Read tier 1 only when stuck, then tier 2, then tier 3. Tier 3 is almost the solution — reading it ends your chance to think it through yourself.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 — direction</th><th>Tier 2 — closer</th><th>Tier 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · Resistors</td><td>Colour bands are just two digits and a multiplier. The E12 series repeats every decade: after 82 comes 100.</td><td>Walk the 12-element array with <code>scale = 1, 10, 100…</code> and return the first value not below ohm. For power, mV × mV ÷ ohm gives µW.</td><td>Two nested <code>for</code> loops; <code>(uint64_t)v * v / r</code>; <code>R[i] &gt;= 2u * p</code> and return 0 when the array runs out.</td></tr>
<tr><td>2 · Capacitor</td><td>ohm × nF gives nanoseconds; divide by 1000 for µs. The filter is a counter with two branches: "different from stable" and "same as stable".</td><td>If the threshold is ≥ the supply return <code>UINT32_MAX</code> before calling <code>log</code>. In <code>deb_step</code> the branch "same as the old level" must set <code>count = 0</code>.</td><td><code>-(double)tau * log(1.0 - vth / vcc)</code> then <code>lround</code>; <code>if (++d-&gt;count &gt;= n)</code> then set <code>stable = raw</code>, <code>count = 0</code>, return 1.</td></tr>
<tr><td>3 · LED + datasheet</td><td>R = (Vcc − Vf) ÷ I; division rounding up is <code>(a + b − 1) / b</code>. In the "worst case" the largest current comes from a high supply, a low R and a low Vf.</td><td>Pre-scale in mV: <code>vcc*105</code> stands for "supply +5%" and <code>r*95</code> for "R −5%". Use <code>int64_t</code> so the subtraction does not wrap an unsigned number.</td><td><code>(vcc*105 − (vf−200)*100) * 1000 / (r*95)</code> for the largest current; <code>abs_errors</code>: four <code>if</code> statements, each with <code>e |= ERR_…</code>.</td></tr>
<tr><td>4 · Coil + relay</td><td>mV ÷ ohm = mA, multiply by 1000 for µA. µH × µA ÷ ns comes out in mV (check the units). Switching on needs one condition, switching off another.</td><td>The time constant L ÷ R (µH ÷ ohm) comes out in microseconds by itself. Dwell: change only when <code>now − last ≥ dwell</code>, computed unsigned so the ms counter wrapping around still works.</td><td><code>(uint64_t)l_uh * i_ua / dt_ns</code>; <code>tau * log(i0 / ith)</code>; in <code>ctl_step</code> compute <code>want</code> first, then check the dwell.</td></tr>
</tbody></table>

<h3>📊 Grading rubric (10 points in total)</h3>
<p>Grade yourself before submitting; the grader (or a classmate) uses exactly this table.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: 17/17 green (1.0); explains why you must round up and why one false green proves nothing (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 2: 14/14 green (1.0); explains why n = 40 never reports a press and n = 1 reports 5 (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 3: 17/17 green (1.0); reads the four absolute maximums correctly and says why a blue LED on 3.3 V easily goes dim (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 4: 12/12 green (1.0); explains the two jobs of the flyback diode and the two jobs of hysteresis + dwell (0.5)</td><td>1.5</td></tr>
<tr><td>🛠 Project milestone 2: a parts list with E12 values and power ratings (0.75); ≥ 6 green tests on pure functions (1.0); an absolute-maximum review table with datasheet name and section (0.75); a button or coil solution with real computed numbers (0.5); one number cross-checked on a simulator (0.5)</td><td>3.5</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>For each challenge below is the body of the functions (replace exactly that part in your starter file), then the real run of the matching <code>0Nb-loi-giai.c</code> file. The test suite stays the same.</p>
<h4>Challenge 1 — <code>01b-loi-giai.c</code></h4>
<pre><code class="language-c">// Read a 4-band resistor: two digits then multiplier 10^exp10 (exp10 &gt;= 0)
static uint32_t band4_ohm(int d1, int d2, int exp10) {
  uint32_t v = (uint32_t)(d1 * 10 + d2);
  for (int i = 0; i &lt; exp10; i++) v *= 10u;     // multiply by 10, exp10 times
  return v;
}
// SMALLEST E12 value that is &gt;= ohm (ohm &gt;= 10)
static uint32_t e12_ceil(uint32_t ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t scale = 1; ; scale *= 10u) {    // each round is one decade: 10..82, 100..820, ...
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * scale &gt;= ohm) return E12[i] * scale;
  }
}
// Power in the resistor, µW
static uint32_t p_uw(uint32_t v_mv, uint32_t r_ohm) {
  return (uint32_t)((uint64_t)v_mv * v_mv / r_ohm);   // widen to 64 bits: 12000*12000 fits, 70000*70000 would not in 32 bits
}
// Smallest commercial rating &gt;= 2 x p
static uint32_t rating_uw(uint32_t p) {
  static const uint32_t R[9] = {62500, 100000, 125000, 250000, 500000, 1000000, 2000000, 3000000, 5000000};
  for (int i = 0; i &lt; 9; i++)
    if (R[i] &gt;= 2u * p) return R[i];
  return 0;                                      // nothing is big enough: change the design
}</code></pre>
<div class="out">== Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất (lời giải): bộ kiểm tra ==
  XANH  vàng-tím-đỏ (4,7,2) -&gt; ohm
  XANH  nâu-đen-cam (1,0,3) -&gt; ohm
  XANH  đỏ-đỏ-đen (2,2,0) -&gt; ohm
  XANH  xanh lá-xanh dương-nâu (5,6,1) -&gt; ohm
  XANH  E12 cho 10 (đã đúng giá trị chuẩn)
  XANH  E12 cho 11 -&gt; lên 12
  XANH  E12 cho 301 -&gt; lên 330
  XANH  E12 cho 3000 -&gt; lên 3300
  XANH  E12 cho 4700 (đã đúng)
  XANH  E12 cho 9100 -&gt; qua thập phân, lên 10000
  XANH  E12 cho 100001 -&gt; lên 120000
  XANH  công suất 5000 mV trên 220 ohm (uW)
  XANH  công suất 12000 mV trên 100 ohm (uW)
  XANH  định mức cho 113636 uW (LED 5 V, 220 ohm)
  XANH  định mức cho 531914 uW (47 ohm nhầm vào 5 V)
  XANH  định mức cho 36000 uW (chia áp 1k từ pin 12 V)
  XANH  định mức cho 3000000 uW: không có loại đủ -&gt; 0
kết quả: 17/17 xanh, 0 đỏ</div>
<p>Two points to remember. Widening to 64 bits in <code>p_uw</code>: 12000 × 12000 = 144,000,000 still fits in 32 bits, but 70000 × 70000 does not; the habit of widening before multiplying protects you when the data changes. The loop <code>for (scale…)</code> has no stop condition because it always finds an answer: every decade contains 82 × scale, so at some point it exceeds <code>ohm</code>.</p>
<h4>Challenge 2 — <code>02b-loi-giai.c</code></h4>
<pre><code class="language-c">// tau = R x C, in µs
static uint32_t tau_us(uint32_t r_ohm, uint32_t c_nf) {
  return (uint32_t)((uint64_t)r_ohm * c_nf / 1000u);   // ohm x nF gives ns; divide by 1000 for µs
}
// Time to charge up to the threshold
static uint32_t charge_time_us(uint32_t tau, uint32_t vcc_mv, uint32_t vth_mv) {
  if (vth_mv &gt;= vcc_mv) return UINT32_MAX;             // never gets there
  return (uint32_t)lround(-(double)tau * log(1.0 - (double)vth_mv / (double)vcc_mv));
}
// Capacitor voltage after t µs
static uint32_t v_at_mv(uint32_t tau, uint32_t vcc_mv, uint32_t t_us) {
  return (uint32_t)lround((double)vcc_mv * (1.0 - exp(-(double)t_us / (double)tau)));
}
// Counting debouncer
typedef struct { uint8_t stable; uint8_t count; } Deb;
static int deb_step(Deb *d, uint8_t raw, uint8_t n_needed) {
  if (raw == d-&gt;stable) { d-&gt;count = 0; return 0; }    // back to the old level: cancel the count
  if (++d-&gt;count &gt;= n_needed) {                         // n different readings in a row
    d-&gt;stable = raw; d-&gt;count = 0;
    return 1;
  }
  return 0;
}</code></pre>
<div class="out">== Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm (lời giải): bộ kiểm tra ==
  XANH  tau 10 kohm x 100 nF (us)
  XANH  tau 4,7 kohm x 47 uF = 47000 nF (us)
  XANH  tau 1 Mohm x 1 uF (us): phải ép 64 bit
  XANH  nạp tới 3000 mV của 5000 mV, tau 1000 us (us)
  XANH  nạp tới 2500 mV (một nửa), tau 1000 us (us)
  XANH  ngưỡng bằng nguồn: không bao giờ tới
  XANH  sau 1 tau: điện áp (mV)
  XANH  sau 2 tau: điện áp (mV)
  XANH  sau 5 tau: điện áp (mV)
  XANH  không lọc (n=1): bấm dội làm 'stable' đổi mấy lần
  XANH  lọc n=5: chỉ đổi đúng 1 lần
  XANH  lọc n=5: mẫu thứ mấy thì đổi (ms)
  XANH  lọc n=20: vẫn đổi 1 lần
  XANH  lọc n=40: không bao giờ đổi vì cú giữ ổn định chỉ 30 ms
kết quả: 14/14 xanh, 0 đỏ</div>
<p>To see every step of the debouncer, also run <code>06-vet-chong-doi.c</code> (the same <code>deb_step</code> function, n = 5). The <code>count</code> column rises when the reading differs from the stable level and <strong>drops to 0 the moment one reading returns to the old level</strong>; only the final LOW run (samples 8 to 12) reaches 5 in a row:</p>
<div class="out">== Vết bộ chống dội, n = 5 (mức nhàn rỗi = 1) ==
  ms  raw  count  stable
   1   0     1      1
   2   1     0      1
   3   1     0      1
   4   0     1      1
   5   1     0      1
   6   1     0      1
   7   1     0      1
   8   0     1      1
   9   0     2      1
  10   0     3      1
  11   0     4      1
  12   0     0      0   &lt;== stable đổi
  13   0     0      0
  14   0     0      0</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Read</span><span class="lz-t">raw differs from stable?</span><span class="lz-d">No: count = 0, done. Yes: go to the next step.</span></div>
  <div class="lz-step"><span class="lz-k">Count</span><span class="lz-t">count = count + 1</span><span class="lz-d">One more different reading.</span></div>
  <div class="lz-step"><span class="lz-k">Enough n?</span><span class="lz-t">count ≥ n</span><span class="lz-d">Not yet: wait for the next sample. Yes: stable = raw, count = 0, report "just changed".</span></div>
</div>
<p>On a real chip <code>deb_step</code> runs every 1 ms inside <code>loop()</code> or in a timer interrupt (chapter 7); a press is reported only after n milliseconds, exactly the "delay is the price of filtering" of lesson 2.2.</p>
<h4>Challenge 3 — <code>03b-loi-giai.c</code></h4>
<pre><code class="language-c">// The e12_ceil function from challenge 1 (already solved)
static uint32_t e12_ceil(uint32_t ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t scale = 1; ; scale *= 10u)
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * scale &gt;= ohm) return E12[i] * scale;
}
// LED resistor rounded up to E12
static uint32_t led_r_e12(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
  if (vcc_mv &lt;= vf_mv || i_ua == 0) return 0;           // guard before the unsigned subtraction
  uint64_t num = (uint64_t)(vcc_mv - vf_mv) * 1000u;
  uint32_t r = (uint32_t)((num + i_ua - 1u) / i_ua);    // divide rounding UP: (a + b - 1) / b
  return e12_ceil(r);
}
// Largest current in the worst case
static uint32_t led_i_max_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  int64_t vfm = (int64_t)vf_mv - 200; if (vfm &lt; 0) vfm = 0;
  int64_t num = ((int64_t)vcc_mv * 105 - vfm * 100) * 1000;
  if (num &lt;= 0) return 0;
  return (uint32_t)(num / ((int64_t)r_ohm * 95));
}
// Smallest current in the worst case
static uint32_t led_i_min_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  int64_t num = ((int64_t)vcc_mv * 95 - ((int64_t)vf_mv + 200) * 100) * 1000;
  if (num &lt;= 0) return 0;                                // dark LED: some units stay off
  return (uint32_t)(num / ((int64_t)r_ohm * 105));
}
// Absolute-maximum check
#define ERR_PIN_V   1u
#define ERR_PIN_I   2u
#define ERR_TOTAL_I 4u
#define ERR_VCC     8u
static uint32_t abs_errors(int32_t vcc_mv, int32_t pin_mv, uint32_t pin_ua, uint32_t total_ua) {
  uint32_t e = 0;
  if (vcc_mv &gt; 6000) e |= ERR_VCC;
  if (pin_mv &lt; -500 || pin_mv &gt; vcc_mv + 500) e |= ERR_PIN_V;
  if (pin_ua &gt; 40000u) e |= ERR_PIN_I;
  if (total_ua &gt; 200000u) e |= ERR_TOTAL_I;
  return e;
}</code></pre>
<div class="out">== Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối (lời giải): bộ kiểm tra ==
  XANH  LED đỏ 5 V, Vf 2,0 V, 10 mA -&gt; R (ohm)
  XANH  LED đỏ 3,3 V, Vf 2,0 V, 10 mA -&gt; R (ohm)
  XANH  LED trắng 5 V, Vf 3,0 V, 10 mA -&gt; R (ohm)
  XANH  LED xanh dương 3,3 V, Vf 3,0 V, 10 mA -&gt; R (ohm)
  XANH  Vcc bằng Vf -&gt; 0
  XANH  dòng lớn nhất: đỏ, 5 V, 330 ohm (uA)
  XANH  dòng nhỏ nhất: đỏ, 5 V, 330 ohm (uA)
  XANH  dòng lớn nhất: xanh dương, 3,3 V, 33 ohm (uA)
  XANH  dòng nhỏ nhất: xanh dương, 3,3 V, 33 ohm -&gt; 0 (không được âm)
  XANH  1 LED 13,6 mA, tổng 18,6 mA -&gt; hợp lệ (mask)
  XANH  động cơ 120 mA nối thẳng chân -&gt; lỗi dòng chân
  XANH  tín hiệu 12 V vào chân 5 V -&gt; lỗi điện áp chân
  XANH  12 LED x 20 mA + 5 mA -&gt; lỗi tổng dòng
  XANH  4 pin AA mới 4 x 1,6 V = 6,4 V làm Vcc -&gt; lỗi Vcc
  XANH  chân xuống -0,8 V -&gt; lỗi điện áp chân
  XANH  động cơ + 12 V cùng lúc -&gt; hai lỗi cộng lại
  XANH  đúng bằng giới hạn (6000 mV, -500 mV, 40 mA, 200 mA) -&gt; chưa lỗi
kết quả: 17/17 xanh, 0 đỏ</div>
<p>Look at the case "12 LEDs × 20 mA": every pin carries only 20 mA (below 40 mA) but the <strong>total</strong> of 245 mA exceeds 200 mA, so only <code>ERR_TOTAL_I</code> turns on: board-level errors often do not show on any single pin. And the two "exactly at the limit" values still return 0 because the datasheet allows up to exactly the limit, but a good design does not live right at the limit.</p>
<h4>Challenge 4 — <code>04b-loi-giai.c</code></h4>
<pre><code class="language-c">// Coil current (µA)
static uint32_t coil_ua(uint32_t vcc_mv, uint32_t r_coil_ohm) {
  return (uint32_t)((uint64_t)vcc_mv * 1000u / r_coil_ohm);
}
// Is a driver needed?
static int needs_driver(uint32_t i_ua) {
  return i_ua &gt; 20000u;                                  // above the 20 mA per-pin design target
}
// Reverse spike of an ideal switch
static uint64_t spike_mv(uint32_t l_uh, uint32_t i_ua, uint32_t dt_ns) {
  return (uint64_t)l_uh * i_ua / dt_ns;                  // µH x µA / ns = mV
}
// Time for the current to die away through the flyback diode
static uint32_t release_us(uint32_t l_uh, uint32_t r_ohm, uint32_t i0_ua, uint32_t ith_ua) {
  double tau_us = (double)l_uh / (double)r_ohm;          // µH / ohm = µs
  return (uint32_t)lround(tau_us * log((double)i0_ua / (double)ith_ua));
}
// Hysteresis + minimum dwell time
typedef struct { bool on; uint32_t last_ms; uint32_t changes; int on_x10, off_x10; uint32_t dwell_ms; } Ctl;
static bool ctl_step(Ctl *c, int t_x10, uint32_t now_ms) {
  bool want = c-&gt;on;
  if (!c-&gt;on &amp;&amp; t_x10 &gt;= c-&gt;on_x10) want = true;
  if (c-&gt;on &amp;&amp; t_x10 &lt;= c-&gt;off_x10) want = false;
  if (want != c-&gt;on &amp;&amp; (uint32_t)(now_ms - c-&gt;last_ms) &gt;= c-&gt;dwell_ms) {   // unsigned subtraction stays correct when the ms counter wraps
    c-&gt;on = want; c-&gt;last_ms = now_ms; c-&gt;changes++;
  }
  return c-&gt;on;
}</code></pre>
<div class="out">== Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu (lời giải): bộ kiểm tra ==
  XANH  dòng cuộn 5 V / 70 ohm (uA)
  XANH  dòng cuộn 12 V / 400 ohm (uA)
  XANH  cuộn 71 mA: cần mạch lái
  XANH  LED 10 mA: lái thẳng được
  XANH  đúng 20 mA: chưa cần
  XANH  xung ngược: 100 mH, 71428 uA, ngắt trong 10 us (mV)
  XANH  ngắt nhanh gấp 10 lần (1 us): xung lớn gấp 10 lần (mV)
  XANH  có diode: dòng 70 mA tắt xuống 17,5 mA qua cuộn 100 mH / 70 ohm (us)
  XANH  cuộn lớn gấp 10 lần: chậm gấp 10 lần (us)
  XANH  bộ một ngưỡng không dwell: số lần đổi
  XANH  bộ có độ trễ + dwell 3 s: số lần đổi
  XANH  bộ có độ trễ: cuối cùng TẮT (lần bật lúc 10000 ms bị chặn bởi dwell)
kết quả: 12/12 xanh, 0 đỏ</div>
<p>Numbers worth reading: the 100 mH coil falls from 70 mA to 17.5 mA in 1980 µs with a flyback diode, and <strong>is 10 times slower (19804 µs) if the coil is 10 times larger</strong>: the diode makes the relay release a little later but saves the whole circuit. The controller with hysteresis changes only twice over 14 samples, while the single-threshold one changes eight times. The last sample, at 10000 ms, reads 30.1 degrees and wants to switch on again, but the last switch-off was only 2000 ms earlier (dwell 3000 ms), so the relay stays off.</p>
<div class="callout ok"><p><strong>🔍 Inside the chip.</strong> <code>Ctl</code> and <code>Deb</code> are variables in the chip's SRAM (the UNO has only 2 KB of SRAM); each takes only a few dozen bytes, so they are very cheap. The <code>uint64_t</code> and <code>double</code> operations are the expensive ones: the ATmega328P is an 8-bit chip with no hardware divide instruction, so a 64-bit division runs in a software library that is heavy in both Flash and time. In real firmware you keep 64-bit arithmetic where it is needed (in code that runs rarely, such as start-up) and use 32 bits when the value range allows. Chapter 5 goes deeper into memory and registers.</p></div>

<h3>🚀 Extra challenges (for those who want to go further)</h3>
<ul>
<li><strong>The E24 series:</strong> write <code>e24_ceil</code> with the 24 values (10 11 12 13 15 16 18 20 22 24 27 30 33 36 39 43 47 51 56 62 68 75 82 91) and say which LED resistor changes against E12 for the same test cases.</li>
<li><strong>Port group:</strong> add to <code>abs_errors</code> the per-port-group limits from notes 3 and 4 of the "DC Characteristics" table (section 28.2 of rev. 7810D, steady state, not transient). They differ for sinking and sourcing: the <em>sum of sink currents</em> (IOL) must not exceed 100 mA in each of three groups (C0–C5; B0–B5 with D5–D7 and the crystal pins; D0–D4), and the <em>sum of source currents</em> (IOH) must not exceed 150 mA in each of two groups (C0–C5 together with D0–D4; B0–B5 with D5–D7 and the crystal pins). Check the exact pin lists in the datasheet notes yourself and write them in a code comment. Note that the 40 mA per pin and 200 mA per chip limits still apply too.</li>
<li><strong>Heating instead of a fan:</strong> invert <code>ctl_step</code> (on when cold, off when hot) without rewriting it from scratch; hint: add an <code>invert</code> flag to <code>Ctl</code>.</li>
<li><strong>A Node.js version:</strong> write <code>bom-check.mjs</code> that reads a JSON array of parts (<code>{"name","v_mv","r_ohm"}</code>), applies the same power and rating formulas, prints a table, and compare it with the C version. That is how an IoT backend developer validates device configuration data.</li>
</ul>

<h3>🛠 Project milestone 2 — Components review of your own topic</h3>
<p class="note-ct">This milestone applies the knowledge of chapter 2 to <strong>the topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, continuing Project milestone 1 (the power budget, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">lesson 1.6</a>). If you have not registered yet, pick one of the ten topics now or invent your own. A self-chosen topic follows the same general requirements; where one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h4>✅ Required</h4>
<ol>
<li><strong>A parts list (BOM — bill of materials)</strong> in <code>docs/bom.md</code>: one row for every resistor and capacitor of the project with: position on the schematic, computed value, the <strong>E12 value chosen</strong>, tolerance, the <strong>power rating chosen</strong> (a 2x margin) and the source of the number (which program printed it). The pull-up resistor of the button, the LED resistors, the divider from milestone 1: all must be present.</li>
<li><strong>Pure functions + tests:</strong> <code>firmware/parts.c</code> contains the functions you use (LED resistor, E12, power, the limit check…) taken from the solutions of the four challenges, and <code>test_parts.c</code> has <strong>at least 6 tests</strong> running green, including at least one edge case of <em>your own project</em> (for example your LED has a different Vf). Paste the output into <code>docs/ket-qua-kiem-thu.txt</code>.</li>
<li><strong>Absolute-maximum review</strong> in <code>docs/ra-soat-gioi-han.md</code>: take the "absolute maximum ratings" table of the chip (or module) of your project, write the <strong>datasheet name, section and page</strong>, quote at least 5 values (Vcc, pin voltage, current per pin, total current, temperature…) and put next to each the number from your design (the largest current of each LED, the total…). Any number close to its limit gets a note on how to reduce it.</li>
<li><strong>A button or noisy input:</strong> choose a hardware debouncer (RC), a software one (<code>deb_step</code> with a suitable n), or both; compute τ or n and the <strong>delay</strong>, state the condition (how short is the shortest press you must catch), and paste the program output. If your topic has no button, do the same for a noisy sensor (RC filter or software filter).</li>
<li><strong>An inductive load (coil, relay, motor):</strong> if your topic has one, write its current, why a driver is needed (<code>needs_driver</code>), where the flyback diode goes and the release time (<code>release_us</code>); show which module/transistor the control pin goes through. If there is no inductive load, calculate another example (a multicolour LED, an LED strip) and state the reason.</li>
<li><strong>Run it on a simulator:</strong> paste one of your functions into a Wokwi sketch, or build your RC circuit on Falstad, and cross-check one number against the program on your computer; keep a screenshot or the sketch in the repository.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Write the worst-case version for all LED resistors (supply ±5%, R ±5%, Vf ±0.2 V) and say whether the design is still correct.</li><li>Add a test for high ambient temperature: take the power derating curve of a resistor from your datasheet and find the maximum temperature for your real power.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build at milestone 2</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>A resistor for each LED colour (each colour has a different Vf); a debounced pedestrian button; check the total current when many lights are on at once against the chip's 200 mA.</td></tr>
<tr><td>Mini elevator</td><td>Debounced call buttons; a motor or servo through a driver, a flyback diode for the coil; check the start-up current against the pin level.</td></tr>
<tr><td>Code + card door lock</td><td>A debounced keypad/button; the lock bolt (a coil) through a relay or transistor + flyback diode; LED resistors for open/closed indicators.</td></tr>
<tr><td>Weather / air-quality station</td><td>Pull-up resistors for the sensor bus (see the sensor datasheet); a filter capacitor for the sensor supply; the table of the sensor's limits (supply voltage, logic levels).</td></tr>
<tr><td>Smart home</td><td>An isolated relay module for the load; hysteresis + dwell for switching by temperature or light; a 220 V load ONLY simulated or with a qualified supervisor.</td></tr>
<tr><td>Line-following car</td><td>Resistors for the infrared LEDs of the line sensor; check the sensor current; the motors through a driver with a flyback diode.</td></tr>
<tr><td>Obstacle-avoiding car</td><td>A motor driver and diode; check the logic level of the ultrasonic sensor's echo pin against the pin voltage limit (read the datasheet); indicator LED resistors.</td></tr>
<tr><td>Self-balancing two-wheel robot <em>(hard — cut down)</em></td><td>Only the limits review: motor current against the driver, the planned supply filter capacitors, the absolute maximums of the inertial sensor.</td></tr>
<tr><td>Mini self-driving car with a camera <em>(hard — cut down)</em></td><td>Separate the supply of the embedded computer and of the motor circuit; check pin limits between a Raspberry Pi (3.3 V) and 5 V circuits; a reverse-polarity protection diode.</td></tr>
<tr><td>IoT device fleet with OTA</td><td>A reverse-polarity diode, supply filter capacitors for the ESP32 while it transmits Wi-Fi; a debounced reset button; the absolute maximums of the module (the maker's datasheet).</td></tr>
<tr><td>Self-chosen</td><td>List every resistor, capacitor, LED and coil of your topic; follow the general requirements.</td></tr>
</tbody></table>
<h4>▶️ Minimal working example — sample topic “Automatic fan for a mini network cabinet”</h4>
<p class="note-ct">The sample topic is deliberately not one of the ten suggested topics: it shows the moves, not the answer for yours. Every figure is an <strong>example with assumptions</strong> (5 V supply, red LED Vf 2.0 V, green LED Vf 2.2 V, a 5 V/70 Ω/100 mH coil, 15 mA for the rest of the board). The file <code>05-mau-moc.c</code> is the four solutions joined together plus one <code>main</code>; below are <code>main</code> and the output of the real run.</p>
<pre><code class="language-c">int main(void) {
  puts("== Mốc 2 mẫu: Quạt tự động cho tủ mạng mini (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==");

  puts("-- 1. Điện trở: LED báo và điện trở kéo lên (nguồn 5 V) --");
  struct { const char *ten; uint32_t vf_mv, i_ua; } led[2] = { {"LED đỏ  (báo quạt chạy)", 2000, 10000}, {"LED xanh (báo có nguồn)", 2200, 10000} };
  for (int k = 0; k &lt; 2; k++) {
    uint32_t r = led_r_e12(5000, led[k].vf_mv, led[k].i_ua);
    uint32_t imin = led_i_min_ua(5000, led[k].vf_mv, r), imax = led_i_max_ua(5000, led[k].vf_mv, r);
    uint32_t p = p_uw(5000 - led[k].vf_mv, r);
    printf("%s: R = %u ohm, dòng %u..%u uA, P_R = %u uW -&gt; định mức nhỏ nhất %u uW&#92;n", led[k].ten, (unsigned)r, (unsigned)imin, (unsigned)imax, (unsigned)p, (unsigned)rating_uw(p));
  }
  uint32_t pull = band4_ohm(1, 0, 3);   // brown-black-orange = 10 kohm
  printf("điện trở kéo lên đọc từ vạch nâu-đen-cam = %u ohm: P = %u uW -&gt; định mức nhỏ nhất %u uW&#92;n", (unsigned)pull, (unsigned)p_uw(5000, pull), (unsigned)rating_uw(p_uw(5000, pull)));

  puts("-- 2. Tụ: nút bấm có điện trở kéo lên 10 kohm và tụ 100 nF --");
  uint32_t tau = tau_us(10000, 100);
  int first;
  printf("tau = %u us; nạp từ 0 tới ngưỡng 3000 mV (0,6 Vcc) mất %u us&#92;n", (unsigned)tau, (unsigned)charge_time_us(tau, 5000, 3000));
  printf("sau 2 tau điện áp trên tụ = %u mV&#92;n", (unsigned)v_at_mv(tau, 5000, 2 * tau));
  int c1 = press_changes(1, &amp;first);
  int c20 = press_changes(20, &amp;first);
  printf("chống dội phần mềm, mẫu 1 ms: n=1 -&gt; %d lần đổi; n=20 -&gt; %d lần đổi, ổn định ở mẫu thứ %d&#92;n", c1, c20, first);

  puts("-- 3. Cuộn dây: module relay (cuộn 5 V / 70 ohm, L = 100 mH) đóng quạt 12 V --");
  uint32_t ic = coil_ua(5000, 70);
  printf("dòng cuộn %u uA -&gt; cần mạch lái: %s&#92;n", (unsigned)ic, needs_driver(ic) ? "CÓ (dùng module relay có transistor + diode dập xung)" : "không");
  printf("nếu KHÔNG có diode và công tắc lý tưởng ngắt trong 10 us: xung %llu mV (mô hình lý tưởng)&#92;n", (unsigned long long)spike_mv(100000, ic, 10000));
  printf("có diode dập xung: dòng tắt từ 70000 xuống 17500 uA mất %u us&#92;n", (unsigned)release_us(100000, 70, 70000, 17500));
  uint32_t nv, cv; bool fin;
  run14(&amp;nv, &amp;cv, &amp;fin);
  printf("điều khiển quạt (bật &gt;= 30,0 độ, tắt &lt;= 28,0 độ, dwell 3 s) trên 14 mẫu giả: một ngưỡng đổi %u lần, có độ trễ + dwell đổi %u lần&#92;n", (unsigned)nv, (unsigned)cv);

  puts("-- 4. Rà soát giới hạn tuyệt đối (ATmega328P, datasheet 7810D mục 28.1) --");
  uint32_t pin_ua = led_i_max_ua(5000, 2000, 330);
  uint32_t total_ua = 2u * pin_ua + 2000u + 15000u;  // 2 LEDs + the module's IN pin (assumed 2 mA) + the rest of the board (assumed 15 mA)
  printf("chân D8 (LED đỏ, dòng lớn nhất): %u uA; tổng dòng giả định: %u uA -&gt; mã lỗi %u&#92;n", (unsigned)pin_ua, (unsigned)total_ua, (unsigned)abs_errors(5000, 5000, pin_ua, total_ua));
  printf("nếu lỡ nối cuộn relay thẳng vào chân: mã lỗi %u (2 = ERR_PIN_I: dòng chân quá 40 mA)&#92;n", (unsigned)abs_errors(5000, 5000, ic, ic + 20000u));
  return 0;
}</code></pre>
<div class="out">== Mốc 2 mẫu: Quạt tự động cho tủ mạng mini (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==
-- 1. Điện trở: LED báo và điện trở kéo lên (nguồn 5 V) --
LED đỏ  (báo quạt chạy): R = 330 ohm, dòng 7359..11004 uA, P_R = 27272 uW -&gt; định mức nhỏ nhất 62500 uW
LED xanh (báo có nguồn): R = 330 ohm, dòng 6782..10366 uA, P_R = 23757 uW -&gt; định mức nhỏ nhất 62500 uW
điện trở kéo lên đọc từ vạch nâu-đen-cam = 10000 ohm: P = 2500 uW -&gt; định mức nhỏ nhất 62500 uW
-- 2. Tụ: nút bấm có điện trở kéo lên 10 kohm và tụ 100 nF --
tau = 1000 us; nạp từ 0 tới ngưỡng 3000 mV (0,6 Vcc) mất 916 us
sau 2 tau điện áp trên tụ = 4323 mV
chống dội phần mềm, mẫu 1 ms: n=1 -&gt; 5 lần đổi; n=20 -&gt; 1 lần đổi, ổn định ở mẫu thứ 27
-- 3. Cuộn dây: module relay (cuộn 5 V / 70 ohm, L = 100 mH) đóng quạt 12 V --
dòng cuộn 71428 uA -&gt; cần mạch lái: CÓ (dùng module relay có transistor + diode dập xung)
nếu KHÔNG có diode và công tắc lý tưởng ngắt trong 10 us: xung 714280 mV (mô hình lý tưởng)
có diode dập xung: dòng tắt từ 70000 xuống 17500 uA mất 1980 us
điều khiển quạt (bật &gt;= 30,0 độ, tắt &lt;= 28,0 độ, dwell 3 s) trên 14 mẫu giả: một ngưỡng đổi 8 lần, có độ trễ + dwell đổi 2 lần
-- 4. Rà soát giới hạn tuyệt đối (ATmega328P, datasheet 7810D mục 28.1) --
chân D8 (LED đỏ, dòng lớn nhất): 11004 uA; tổng dòng giả định: 39008 uA -&gt; mã lỗi 0
nếu lỡ nối cuộn relay thẳng vào chân: mã lỗi 2 (2 = ERR_PIN_I: dòng chân quá 40 mA)</div>
<p>Look at the last line: with the relay coil wired straight to a pin the error code is 2 (<code>ERR_PIN_I</code>), meaning the design is rejected in the review step, before a single wire is plugged in.</p>
<div class="callout danger"><p><strong>⚠ Mains 220 V, lithium batteries, static electricity, power loads.</strong> Mains 220 V can kill: milestone 2 only needs calculation and simulation; a mains load is switched only through an isolated relay module and with a qualified person guiding you. A shorted or wrongly charged LiPo battery can catch fire. Before touching chips and boards, touch a grounded metal object to discharge static electricity. Motors and relay coils are never connected straight to microcontroller pins.</p></div>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>All four challenges are green (17/17, 14/14, 17/17, 12/12) and <code>docs/ket-qua-kiem-thu.txt</code> has ≥ 6 green tests of your own topic</li><li>Every number in <code>docs/bom.md</code> traces back to a line of program output, and the limits table has datasheet name, section and page</li><li>One number is successfully cross-checked between the program and the simulator (a screenshot or sketch exists)</li></ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>a screenshot of the four green challenge outputs and a screenshot of the simulation</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments, all in the browser. <em>Wokwi runs a new project without signing in</em> (only saving and sharing need an account). Falstad needs no account. Tinkercad needs a free account (account creation is not covered here).</p>
<h4>A. Wokwi: the automatic fan using the lab's own functions</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — new Arduino UNO project</a>. Add: a potentiometer, a push button, two LEDs (red and green) and two 330 Ω resistors (press the + button to add parts). Wire them as in the table:</p>
<table><thead><tr><th>Part · pin</th><th>⇒</th><th>Pin</th></tr></thead><tbody>
<tr><td>Potentiometer · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
<tr><td>Potentiometer · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Potentiometer · SIG</td><td>⇒</td><td>Arduino UNO · A0</td></tr>
<tr><td>330 Ω resistor (first) · one end</td><td>⇒</td><td>Arduino UNO · pin 8</td></tr>
<tr><td>330 Ω resistor (first) · other end</td><td>⇒</td><td>red LED · anode (A)</td></tr>
<tr><td>red LED · cathode (C)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>330 Ω resistor (second) · one end</td><td>⇒</td><td>Arduino UNO · pin 9</td></tr>
<tr><td>330 Ω resistor (second) · other end</td><td>⇒</td><td>green LED · anode (A)</td></tr>
<tr><td>green LED · cathode (C)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Push button · one pin</td><td>⇒</td><td>Arduino UNO · pin 2</td></tr>
<tr><td>Push button · pin on the opposite side</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
</tbody></table>
<p>If pressing the button does nothing, switch to another pair of pins on opposite sides of the button (a 4-pin button has two pins already joined inside). Delete the sample sketch, paste the code below into <code>sketch.ino</code> and press Play:</p>
<pre><code class="language-cpp">// Automatic fan for a mini network cabinet: knob A0 stands in for the temperature sensor, red LED D8 for the fan (via a relay), button D2 forces the fan on
// deb_step and ctl_step are IDENTICAL to 02b-loi-giai.c and 04b-loi-giai.c: same code, different place to run it
#include &lt;stdint.h&gt;

typedef struct { uint8_t stable; uint8_t count; } Deb;
static int deb_step(Deb *d, uint8_t raw, uint8_t n_needed) {
  if (raw == d-&gt;stable) { d-&gt;count = 0; return 0; }
  if (++d-&gt;count &gt;= n_needed) { d-&gt;stable = raw; d-&gt;count = 0; return 1; }
  return 0;
}

typedef struct { bool on; uint32_t last_ms; uint32_t changes; int on_x10, off_x10; uint32_t dwell_ms; } Ctl;
static bool ctl_step(Ctl *c, int t_x10, uint32_t now_ms) {
  bool want = c-&gt;on;
  if (!c-&gt;on &amp;&amp; t_x10 &gt;= c-&gt;on_x10) want = true;
  if (c-&gt;on &amp;&amp; t_x10 &lt;= c-&gt;off_x10) want = false;
  if (want != c-&gt;on &amp;&amp; (uint32_t)(now_ms - c-&gt;last_ms) &gt;= c-&gt;dwell_ms) {
    c-&gt;on = want; c-&gt;last_ms = now_ms; c-&gt;changes++;
  }
  return c-&gt;on;
}

const uint8_t PIN_BTN = 2, PIN_LED_FAN = 8, PIN_LED_PWR = 9;
Deb btn = {1, 0};                       // idle HIGH thanks to INPUT_PULLUP
Ctl ctl = {false, 0, 0, 300, 280, 3000}; // on at &gt;= 30.0 degrees, off at &lt;= 28.0, dwell 3 s
bool force_on = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_BTN, INPUT_PULLUP);       // the chip's internal pull-up, no external resistor needed
  pinMode(PIN_LED_FAN, OUTPUT);
  pinMode(PIN_LED_PWR, OUTPUT);
  digitalWrite(PIN_LED_PWR, HIGH);      // green LED: power is on
}

void loop() {
  static uint32_t last_sample_ms = 0, last_report_ms = 0;
  uint32_t now = millis();

  if (now != last_sample_ms) {          // exactly one sample per millisecond
    last_sample_ms = now;
    if (deb_step(&amp;btn, digitalRead(PIN_BTN), 20) &amp;&amp; btn.stable == 0) force_on = !force_on;   // count only the press-down
  }

  if ((uint32_t)(now - last_report_ms) &gt;= 500) {   // read the temperature every 0.5 s
    last_report_ms = now;
    int t_x10 = 200 + (int)((long)analogRead(A0) * 200L / 1023L);   // 20.0 .. 40.0 degrees
    bool auto_on = ctl_step(&amp;ctl, t_x10, now);
    digitalWrite(PIN_LED_FAN, (auto_on || force_on) ? HIGH : LOW);
    Serial.print("T=");
    Serial.print(t_x10 / 10);
    Serial.print('.');
    Serial.print(t_x10 % 10);
    Serial.print(" C  auto=");
    Serial.print(auto_on ? 1 : 0);
    Serial.print("  force=");
    Serial.print(force_on ? 1 : 0);
    Serial.print("  changes=");
    Serial.println(ctl.changes);
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is identical to <code>deb_step</code> in <code>02b-loi-giai.c</code> and <code>ctl_step</code> in <code>04b-loi-giai.c</code> above: same code, different place to run it.) <strong>You will see:</strong> the Serial Monitor prints, every 0.5 second, a line like <code>T=… C  auto=…  force=…  changes=…</code>. Turn the knob to the middle: the temperature shows about 30 degrees. Turn it all the way to the 5 V side (40.0 degrees): once 3 seconds have passed since the start (the dwell does not allow an earlier change), <code>auto</code> becomes 1, the red LED lights, <code>changes=1</code>. Turn down to about 29: the red LED <em>stays on</em>; only below 28.0 degrees (and at least 3 seconds after the previous change) does it switch off: that is the hysteresis. Press the button: <code>force</code> flips between 0 and 1 on each press, and the red LED lights regardless of temperature. A simulated button usually does not bounce, so you will hardly see a difference when you change n from 20 to 1, just as lesson 2.2 said; the filter only shows its value on a real button. The green LED is always on (power indicator). The knob only simulates the voltage at pin A0, it is not a real temperature sensor.</p>
<h4>B. Falstad: the RC charging curve of the button</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Build it as in lesson 2.2: a square-wave source 0 ↔ 5 V at 100 Hz (set Max Voltage = 2.5 V and DC Offset = 2.5 V if the default source swings around 0), a 10 kΩ resistor from the source to a node VC, and a 100 nF capacitor from VC to ground. Right-click the wire at VC ⇒ "View in Scope" to see the graph. <strong>You will see:</strong> after each rising edge of the source, VC curves upward: about 0.9 ms after the edge it reaches 3 V (0.6 Vcc); that number is <code>charge_time_us(1000, 5000, 3000) = 916</code> of challenge 2. Change the capacitor to 1 µF: τ = 10 ms, the curve does not get up within the 5 ms half period and looks like a soft triangle wave. Menu names and how to view the graph may differ a little between versions.</p>
<h4>C. Tinkercad Circuits (optional, follows the school lab)</h4>
<p>Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Build: Arduino UNO pin 8 ⇒ a 330 Ω resistor ⇒ an LED ⇒ GND; add a multimeter set to current mode in series. The nominal current computed for this circuit is about 9.1 mA for a red LED with Vf = 2.0 V, a 330 Ω resistor and a 5 V supply (the formula (5.0 − 2.0) ÷ 330). Tinkercad uses its own LED model so the reading may differ by a few tenths of a mA, which is normal: that is exactly why the "worst-case" check of challenge 3 gives a whole range, not a single number.</p>

<h3>Two real cases to remember: overflow and units</h3>
<p><strong>Ariane 5, flight 501, 4 June 1996.</strong> The inertial-navigation software converted a 64-bit floating-point number into a 16-bit signed integer; the value was outside the range of a 16-bit number, which caused an overflow error, and the rocket self-destructed (the ESA inquiry board published a report, see the link card below). In this lab the function <code>p_uw</code> widens to 64 bits before multiplying and <code>led_i_min_ua</code> blocks a negative result: the same lesson, "check the range before you trust a number". <strong>Mars Climate Orbiter (1999)</strong> was lost because one side computed in imperial units and the other in metric (NASA page: <a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">science.nasa.gov</a>): that is why every variable in the lab carries its unit in the name (<code>_mv</code>, <code>_ua</code>, <code>_us</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting a result because "it ran".</strong> A function that does not crash is not necessarily right. If you forget to widen to 64 bits, small test cases stay green and only large numbers fail; if you forget to block negatives, a blue LED on 3.3 V gives a huge number because the unsigned value "wraps around". That is why the test suite deliberately contains edge cases and worst cases, not just normal ones.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Schematic design review.</strong> Before the PCB is ordered the team goes through every part together: the E12 value, the power rating, the voltage rating of capacitors, the current of each pin, and compares it with the absolute maximum ratings table in the datasheet. A familiar question: "how many mA does this pin carry when every LED is on?".</li>
<li><strong>Worst-case analysis.</strong> Resistor tolerance, supply drift, high temperature: compute the smallest and largest current like the functions <code>led_i_min_ua</code> and <code>led_i_max_ua</code>. The design must work at both ends.</li>
<li><strong>A controlled BOM.</strong> Each row has the part number, value, tolerance, rating; purchasing compares it with stock. A substitution (because of a shortage) must pass a re-check of the rated values, as you practised in lesson 2.5.</li>
<li><strong>Testing pure functions on a computer.</strong> Calculation functions and state machines (like <code>ctl_step</code>, <code>deb_step</code>) are unit-tested on a computer (see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>) before being flashed into the chip. The MISRA C rules (a rule set for writing safe C, widely used in cars) encourage fixed-size types like <code>uint32_t</code> and discourage operations that can overflow.</li>
<li><strong>Bring-up (first power-on) with a current limit.</strong> A new board is connected to a lab supply set to a low current limit; each supply rail is measured before the chips are fitted, so a wrong resistor or a reversed diode only makes the supply cut out instead of burning the board.</li>
</ul>
<h3>Interviewers will ask</h3>
<ol>
<li><strong>"You connect an LED to a 3.3 V pin of an ESP32; how do you choose the resistor?"</strong><br /><em>Short answer:</em> (Vcc − Vf) ÷ I, rounded up to a standard value; check the worst case (low supply, high Vf, resistor off) so the LED does not go fully dark; check the current does not exceed the pin level; blue/white LEDs have a high Vf, so on 3.3 V very little voltage is left.</li>
<li><strong>"A button counts twice for one press; how do you handle it?"</strong><br /><em>Short answer:</em> That is contact bounce. Option 1: a capacitor + resistor (τ larger than the bounce time) or a Schmitt-trigger gate; option 2: software, read every millisecond and change only after n identical readings in a row, or ignore changes for a short time. The price is delay; too strong a filter loses short presses.</li>
<li><strong>"Why does a relay need a diode across the coil, and why not connect it straight to the microcontroller pin?"</strong><br /><em>Short answer:</em> A coil resists a change of current, so when it is cut off it produces a large reverse voltage spike; the diode gives the current a loop and absorbs the spike. A pin handles about 20 mA as a design target (40 mA absolute maximum on the ATmega328P) while a coil often needs tens to a hundred mA, so you need a transistor/MOSFET or a relay module.</li>
</ol>

<h3>Related knowledge: links to other lessons</h3>
<ul>
<li>The transistor as a switch and computing the base resistor: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">lesson 3.3</a>; switching big loads with a MOSFET: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>.</li>
<li>GPIO pins, maximum currents and the DDR/PORT registers: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>.</li>
<li>Big loads, isolated relays, SSRs and mains 220 V done safely: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>; testing firmware on a computer: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>.</li>
<li>Chapter 2 quiz (8 questions): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-7-quiz">lesson 2.7</a>.</li>
<li>Circuits "build in a simulator first, then solder": <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">lesson 4.3</a>. Debugging with a method (when the calculation is right but the circuit is still wrong): <a href="/courses/debug-co-phuong-phap">the Debugging with a Method course</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder <code>chay/emb-2-6-lab/</code>, save <code>01-khoi-dau.c</code>, compile, run and note the red count. Fix one function at a time until you get <code>17/17</code>.</li>
<li>Do the same with <code>02-khoi-dau.c</code>, <code>03-khoi-dau.c</code>, <code>04-khoi-dau.c</code>, then compare with <code>0Nb-loi-giai.c</code>.</li>
<li>Run <code>06-vet-chong-doi.c</code>; change n from 5 down to 1 and up to 8 and note at which sample <code>stable</code> changes.</li>
<li>On Wokwi, paste <code>07-wokwi-quat.ino</code>, wire it as in the table, turn the knob across 28 and 30 degrees and count <code>changes</code>.</li>
</ol>
<p><strong>Done when:</strong> (1) the last line of the four solution runs reports every test green with zero red (17/17, 14/14, 17/17, 12/12); (2) <code>06-vet-chong-doi.c</code> with n = 5 marks the change of <code>stable</code> with an arrow at sample 12; (3) the Serial Monitor on Wokwi shows <code>changes</code> does not increase while the knob wobbles between 28.0 and 30.0 degrees.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Red–green testing</span><span class="v">Run the tests while the function is empty and see red, fix until green; it proves the tests can catch a bug.</span></div>
  <div class="kv"><span class="k">E12 / E24 (standard value series)</span><span class="v">The resistor values sold in shops: 12 or 24 values per decade, evenly spaced by ratio.</span></div>
  <div class="kv"><span class="k">Derating (a safety margin on the rating)</span><span class="v">Choose a part that withstands 2 times the computed value (for example resistor power).</span></div>
  <div class="kv"><span class="k">Worst-case analysis</span><span class="v">Compute at the corners of every tolerance at once so the design works at both ends.</span></div>
  <div class="kv"><span class="k">Absolute maximum ratings</span><span class="v">Limits that, if exceeded, may destroy the chip; not normal operating levels.</span></div>
  <div class="kv"><span class="k">Debounce</span><span class="v">Filtering so one press counts once, with a capacitor or in software.</span></div>
  <div class="kv"><span class="k">Hysteresis / dwell time</span><span class="v">The switch-on threshold differs from the switch-off threshold; and changing again too soon is forbidden.</span></div>
  <div class="kv"><span class="k">BOM — bill of materials</span><span class="v">The list of every part: number, value, tolerance, rating, quantity.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>All four challenges are chapter 2 calculations written as C functions with tests: see red first, green afterwards.</li>
<li>An LED resistor is rounded up to the E12 series and the current is checked in the worst case; power ratings are chosen at twice the computed value.</li>
<li>A filter for a button (RC or consecutive counting) must be longer than the bounce but shorter than the shortest real press.</li>
<li>Coils and relays need a driver and a flyback diode; control with hysteresis + dwell stops a relay from chattering.</li>
<li>The datasheet's absolute maximum ratings are the red line: review them before wiring, including the total limit of the whole chip.</li>
<li>Project milestone 2 is a parts list + pure functions with tests + a limits review + one number that matches between the program and the simulator.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel/Microchip)</span><span class="lc-sub">Section 28.1 (absolute maximum ratings) and 28.2 (DC characteristics): where you re-check every limit the lab uses.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the automatic-fan sketch and watch the Serial Monitor; a new project runs without signing in.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Analog circuit simulator in the browser, no account needed: watch the RC charging curve and the coil current.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Light-Emitting Diodes (LEDs)</span><span class="lc-sub">Forward voltage, LED current and the current-limiting resistor, with pictures.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">One-way diodes, forward drop, flyback diodes: a refresher for the coil and relay part.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 inquiry board report</span><span class="lc-sub">The real case of an overflow when converting a data type: why every calculation needs range checks.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Official documentation of the IOT102 lab board: pins, power, specifications.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Lab + Mốc dự án 2</span>
<h2>Bạn tự đọc vạch màu, tính RC, chọn điện trở cho LED và kiểm giới hạn chip trước khi cắm dây — rồi áp vào đề tài của bạn</h2>
<p class="lead">Bốn thử thách viết thành hàm C có bộ kiểm thử (chạy ra ĐỎ trước, sửa tới XANH) ôn lại cả chương 2: điện trở, tụ điện, cuộn dây và relay, diode và LED, datasheet. Xong bạn làm Mốc dự án 2: bản rà soát linh kiện cho đề tài của chính bạn.</p>
<p>Ở IOT102 bạn đã lắp LED với điện trở 220 Ω hoặc 330 Ω, nút bấm, relay, và đọc bảng linh kiện trong bộ KIT (↪ Đã học ở IOT102 3.2 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Đọc hiểu linh kiện trong bộ KIT</a>; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 4.4 — Chống dội nút bấm</a>). Ở đó bạn làm theo hướng dẫn và xem LED sáng. Ở bài này bạn đi ngược lại: <strong>tự tính, tự dự đoán rồi mới cắm</strong>, và để máy tự kiểm xem bạn tính đúng chưa. Cả bốn thử thách chạy trên máy tính của bạn, không cần phần cứng; phần mô phỏng Wokwi và Falstad ở mục 🔌 cho bạn thấy cùng những con số đó trên mạch.</p>

<h3>🎯 Bối cảnh: nhóm đồ án đang cãi nhau trước breadboard</h3>
<p>Tình huống giả định để học (không phải chuyện của một nhóm cụ thể nào). Một nhóm bốn bạn làm đồ án "quạt tự động cho tủ mạng mini", mượn bộ KIT ở thư viện. Cắm xong thì gặp bốn chuyện cùng lúc:</p>
<ol>
<li>Con điện trở lấy từ hộp lẫn lộn: ai đó đọc vạch màu ngược chiều, LED hoặc mờ hoặc nóng.</li>
<li>Nút "tắt báo" bấm một lần mà chương trình đếm ba, bốn lần.</li>
<li>Muốn thêm nhiều LED báo trạng thái và nối quạt thẳng vào chân board; board nóng, thỉnh thoảng tự khởi động lại.</li>
<li>Relay đóng ngắt liên tục "lách cách" khi nhiệt độ dao động quanh ngưỡng, và mỗi lần ngắt thì chip có vẻ "giật mình".</li>
</ol>
<p>Cả bốn lỗi đều có tên và có cách tính trong chương 2. Mỗi thử thách dưới đây là một lỗi: bạn viết hàm tính đúng, và bộ kiểm thử cho biết đúng hay sai ngay lập tức.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử thách 1</span><span class="lz-t">Điện trở</span><span class="lz-d">Đọc vạch màu, làm tròn lên dãy E12, chọn công suất. Ôn bài 2.1.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 2</span><span class="lz-t">Tụ và nút bấm</span><span class="lz-d">Hằng số RC, thời gian nạp, bộ chống dội đếm liên tiếp. Ôn bài 2.2.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 3</span><span class="lz-t">LED và datasheet</span><span class="lz-d">Điện trở LED, dòng trong trường hợp xấu nhất, giới hạn tuyệt đối của chip. Ôn bài 2.4 và 2.5.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 4</span><span class="lz-t">Cuộn dây và relay</span><span class="lz-d">Dòng cuộn, mạch lái, xung ngược, độ trễ + thời gian tối thiểu. Ôn bài 2.3.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc dự án 2</span><span class="lz-t">Rà soát linh kiện</span><span class="lz-d">Áp tất cả vào đề tài của bạn, kèm mô phỏng.</span></div>
</div>
<table><thead><tr><th>Bài của chương 2</th><th>Bạn đã học</th><th>Thử thách ôn lại</th></tr></thead><tbody>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1 Điện trở</a></td><td>Vạch màu, sai số, dãy E12, công suất dự phòng gấp 2</td><td>1</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Tụ điện</a></td><td>τ = R × C, đường nạp xả, lọc dội nút bấm</td><td>2</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Cuộn cảm, relay</a></td><td>Xung ngược, diode dập xung, độ trễ cho relay</td><td>4</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4 Diode và LED</a></td><td>Điện áp thuận Vf, điện trở hạn dòng, trường hợp xấu nhất</td><td>3</td></tr>
<tr><td><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5 Datasheet</a></td><td>Bảng giá trị tối đa tuyệt đối, sơ đồ chân</td><td>3 và Mốc dự án</td></tr>
</tbody></table>

<h3>🛠 Chuẩn bị và cách làm: test ĐỎ trước, rồi XANH</h3>
<p>Mọi thử thách chạy trên máy của bạn. Bạn cần một cửa sổ dòng lệnh và một trình biên dịch C (lệnh <code>cc</code>; máy Mac cài Xcode command-line tools, Linux có gói <code>gcc</code>, Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-2-6-lab/</code>, lưu mỗi đoạn mã dưới đây thành tệp có đúng tên ghi ở dòng đầu của nó.</p>
<pre><code class="language-bash">mkdir -p chay/emb-2-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-2-6-lab/01-khoi-dau chay/emb-2-6-lab/01-khoi-dau.c -lm
./chay/emb-2-6-lab/01-khoi-dau</code></pre>
<p>Cờ <code>-lm</code> nối thư viện toán (cần cho <code>log</code> và <code>exp</code> ở thử thách 2 và 4); gõ thừa ở các thử thách khác cũng không sao. Phương pháp là của người làm firmware chuyên nghiệp: <strong>chạy bộ kiểm thử khi các hàm còn rỗng và thấy ĐỎ; sửa từng hàm một; chạy lại tới khi hết đỏ</strong> (tiếng Anh gọi là "red–green", "đỏ rồi xanh"). Thấy đỏ trước chứng minh bộ kiểm thử có khả năng bắt lỗi thật. Sáu mẹo C dùng xuyên suốt, mỗi mẹo hai dòng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint64_t</code> (số nguyên không dấu 64 bit)</span><span class="v">Chứa số tới khoảng 18 tỉ tỉ. Khi nhân hai số 32 bit (như <code>v_mv * v_mv</code>) kết quả có thể vượt 32 bit; ép sang 64 bit trước khi nhân: <code>(uint64_t)v * v</code>.</span></div>
  <div class="kv"><span class="k"><code>UINT32_MAX</code> (số lớn nhất của 32 bit không dấu)</span><span class="v">Bằng 4.294.967.295, khai báo trong <code>&lt;stdint.h&gt;</code>. Ở đây ta dùng nó làm dấu hiệu "không bao giờ tới" cho thời gian.</span></div>
  <div class="kv"><span class="k">Mặt nạ lỗi (error mask — mỗi bit là một loại lỗi)</span><span class="v">Đặt <code>#define ERR_A 1u</code>, <code>ERR_B 2u</code>, <code>ERR_C 4u</code>; bật bằng <code>e |= ERR_B;</code> (toán tử |= bật bit mà không đụng bit khác). Hai lỗi cùng lúc thì cộng lại: 1 | 2 = 3.</span></div>
  <div class="kv"><span class="k"><code>struct</code> và <code>-&gt;</code> (gói nhiều biến, đọc qua con trỏ)</span><span class="v"><code>c-&gt;on</code> nghĩa là "đọc trường <code>on</code> của cấu trúc mà con trỏ <code>c</code> trỏ tới". Hàm sửa trạng thái nhận <code>Ctl *c</code> để thay đổi bản gốc, không phải bản sao.</span></div>
  <div class="kv"><span class="k"><code>log</code>, <code>exp</code>, <code>lround</code> (logarit tự nhiên, mũ, làm tròn)</span><span class="v">Từ <code>&lt;math.h&gt;</code>. <code>lround(x)</code> làm tròn tới số nguyên gần nhất; ta dùng khi cần "916,3 µs" thành 916.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code> (macro kiểm nhanh)</span><span class="v"><code>CHECK(tên, kết quả, mong đợi)</code> so sánh và in XANH hoặc ĐỎ. Viết một lần ở đầu tệp, dùng ở nhiều dòng.</span></div>
</div>
<p><strong>Vì sao đa số hàm dùng số nguyên (mV, µA, ohm)?</strong> Vi điều khiển ATmega328P trên UNO không có phần cứng tính số thực, nên <code>float</code> chạy bằng phần mềm: chậm và tốn Flash. Người làm firmware đổi đơn vị để mọi thứ là số nguyên và <strong>ghi đơn vị vào tên biến</strong> (<code>vcc_mv</code>, <code>i_ua</code>, <code>r_ohm</code>), đúng thói quen từ lab 1.6 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">bài 1.6</a>). Hai thử thách cần <code>log</code> và <code>exp</code> nên dùng <code>double</code>; xin nhớ rằng trên Arduino UNO, <code>double</code> thực ra cũng chỉ 4 byte như <code>float</code> (tài liệu Arduino nói thế), nên chữ số cuối cùng có thể lệch một đơn vị so với máy tính.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy mã khởi đầu</span><span class="lz-d">Thấy ĐỎ, biết chính xác thiếu gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sửa một hàm</span><span class="lz-d">Một công thức, vài dòng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy lại</span><span class="lz-d">Số đỏ giảm dần.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hết đỏ</span><span class="lz-d">Chỉ lúc này mới đọc lời giải để so cách làm.</span></div>
</div>

<h3>1️⃣ Thử thách 1 — Điện trở: đọc vạch, chọn dãy E12, chọn công suất</h3>
<p>Hộp điện trở lẫn lộn. Bạn viết bốn hàm: (1) <code>band4_ohm</code> đổi vạch màu thành ohm; (2) <code>e12_ceil</code> tìm giá trị <strong>E12 nhỏ nhất mà không bé hơn</strong> con số tính ra (dãy E12 là các giá trị chuẩn 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 nhân với 10, 100…; bài 2.1 giải thích vì sao); (3) <code>p_uw</code> tính công suất toả nhiệt theo <code>P = V × V ÷ R</code>, ra micro-oát (µW; 1 W = 1.000.000 µW); (4) <code>rating_uw</code> chọn định mức công suất thương mại nhỏ nhất không bé hơn <strong>2 lần</strong> công suất tính (dự phòng gấp 2, quy tắc của bài 2.1). Mã khởi đầu đã có sẵn bộ kiểm thử 17 dòng và bốn hàm rỗng.</p>
<pre><code class="language-c">// 01-khoi-dau.c — MÃ KHỞI ĐẦU Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất
// Chạy trước, thấy ĐỎ; sửa từng hàm tới khi hết đỏ
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Đọc vạch 4 màu: hai chữ số rồi hệ số nhân 10^exp10 (exp10 &gt;= 0). Ví dụ vàng-tím-đỏ = (4,7,2) -&gt; 4700
static uint32_t band4_ohm(int d1, int d2, int exp10) {
  (void)d1; (void)d2; (void)exp10;
  return 0;   // TODO: (d1*10 + d2) nhân 10 mũ exp10
}
// Giá trị E12 NHỎ NHẤT mà &gt;= ohm (ohm &gt;= 10). Dãy E12 = 10 12 15 18 22 27 33 39 47 56 68 82, rồi nhân 10, 100...
static uint32_t e12_ceil(uint32_t ohm) {
  (void)ohm;
  return 0;   // TODO: duyệt dãy, hết dãy thì nhân 10
}
// Công suất toả trên điện trở, đơn vị µW: P = V*V/R với V tính bằng mV (mV*mV/ohm = µW)
static uint32_t p_uw(uint32_t v_mv, uint32_t r_ohm) {
  (void)v_mv; (void)r_ohm;
  return 0;   // TODO: nhớ ép 64 bit khi nhân v_mv*v_mv
}
// Định mức thương mại NHỎ NHẤT &gt;= 2 x p_uw (dự phòng gấp 2); trả 0 nếu không có loại nào đủ
static uint32_t rating_uw(uint32_t p) {
  (void)p;
  return 0;   // TODO: duyệt mảng định mức
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("vàng-tím-đỏ (4,7,2) -&gt; ohm", band4_ohm(4, 7, 2), 4700);
  CHECK("nâu-đen-cam (1,0,3) -&gt; ohm", band4_ohm(1, 0, 3), 10000);
  CHECK("đỏ-đỏ-đen (2,2,0) -&gt; ohm", band4_ohm(2, 2, 0), 22);
  CHECK("xanh lá-xanh dương-nâu (5,6,1) -&gt; ohm", band4_ohm(5, 6, 1), 560);
  CHECK("E12 cho 10 (đã đúng giá trị chuẩn)", e12_ceil(10), 10);
  CHECK("E12 cho 11 -&gt; lên 12", e12_ceil(11), 12);
  CHECK("E12 cho 301 -&gt; lên 330", e12_ceil(301), 330);
  CHECK("E12 cho 3000 -&gt; lên 3300", e12_ceil(3000), 3300);
  CHECK("E12 cho 4700 (đã đúng)", e12_ceil(4700), 4700);
  CHECK("E12 cho 9100 -&gt; qua thập phân, lên 10000", e12_ceil(9100), 10000);
  CHECK("E12 cho 100001 -&gt; lên 120000", e12_ceil(100001), 120000);
  CHECK("công suất 5000 mV trên 220 ohm (uW)", p_uw(5000, 220), 113636);
  CHECK("công suất 12000 mV trên 100 ohm (uW)", p_uw(12000, 100), 1440000);
  CHECK("định mức cho 113636 uW (LED 5 V, 220 ohm)", rating_uw(113636), 250000);
  CHECK("định mức cho 531914 uW (47 ohm nhầm vào 5 V)", rating_uw(531914), 2000000);
  CHECK("định mức cho 36000 uW (chia áp 1k từ pin 12 V)", rating_uw(36000), 100000);
  CHECK("định mức cho 3000000 uW: không có loại đủ -&gt; 0", rating_uw(3000000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<p>Chạy lần đầu, bạn nên thấy gần như toàn ĐỎ:</p>
<div class="out">== Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    vàng-tím-đỏ (4,7,2) -&gt; ohm: được 0, cần 4700
  ĐỎ    nâu-đen-cam (1,0,3) -&gt; ohm: được 0, cần 10000
  ĐỎ    đỏ-đỏ-đen (2,2,0) -&gt; ohm: được 0, cần 22
  ĐỎ    xanh lá-xanh dương-nâu (5,6,1) -&gt; ohm: được 0, cần 560
  ĐỎ    E12 cho 10 (đã đúng giá trị chuẩn): được 0, cần 10
  ĐỎ    E12 cho 11 -&gt; lên 12: được 0, cần 12
  ĐỎ    E12 cho 301 -&gt; lên 330: được 0, cần 330
  ĐỎ    E12 cho 3000 -&gt; lên 3300: được 0, cần 3300
  ĐỎ    E12 cho 4700 (đã đúng): được 0, cần 4700
  ĐỎ    E12 cho 9100 -&gt; qua thập phân, lên 10000: được 0, cần 10000
  ĐỎ    E12 cho 100001 -&gt; lên 120000: được 0, cần 120000
  ĐỎ    công suất 5000 mV trên 220 ohm (uW): được 0, cần 113636
  ĐỎ    công suất 12000 mV trên 100 ohm (uW): được 0, cần 1440000
  ĐỎ    định mức cho 113636 uW (LED 5 V, 220 ohm): được 0, cần 250000
  ĐỎ    định mức cho 531914 uW (47 ohm nhầm vào 5 V): được 0, cần 2000000
  ĐỎ    định mức cho 36000 uW (chia áp 1k từ pin 12 V): được 0, cần 100000
  XANH  định mức cho 3000000 uW: không có loại đủ -&gt; 0
kết quả: 1/17 xanh, 16 đỏ</div>
<p>Có <strong>một dòng XANH mà bạn chưa làm gì</strong>: <code>rating_uw(3000000)</code> mong đợi 0 và hàm rỗng cũng trả 0. Đó là "xanh giả": bộ kiểm thử chỉ đáng tin khi bạn từng thấy nó đỏ ở đúng dòng đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm tròn xuống thay vì làm tròn lên.</strong> Với LED, điện trở tính ra 300 Ω mà bạn lấy 270 Ω "gần nhất" thì dòng LED vượt mục tiêu; lấy 330 Ω thì dòng thấp hơn một chút và an toàn hơn. Quy tắc: điện trở hạn dòng làm tròn <strong>lên</strong>. Vì vậy hàm tên <code>e12_ceil</code> (trần — làm tròn lên), không phải "gần nhất". Ca kiểm <code>e12_ceil(3000) = 3300</code> bắt đúng lỗi này.</p></div>

<h3>2️⃣ Thử thách 2 — Tụ điện: hằng số RC, thời gian nạp, bộ chống dội</h3>
<p>Nút bấm có điện trở kéo lên 10 kΩ và tụ 100 nF (bài 2.2) cho τ = 1 ms. Bạn viết: <code>tau_us</code> (τ = R × C ra micro-giây), <code>charge_time_us</code> (thời gian nạp từ 0 tới một ngưỡng, <code>t = −τ × ln(1 − Vth ÷ Vcc)</code>; nếu ngưỡng bằng hoặc lớn hơn nguồn thì không bao giờ tới), <code>v_at_mv</code> (điện áp trên tụ sau một khoảng thời gian, <code>V = Vcc × (1 − e^(−t÷τ))</code>), và <code>deb_step</code>: <strong>bộ chống dội đếm liên tiếp</strong> bằng phần mềm. Logic của <code>deb_step</code>: mỗi 1 ms đọc chân một lần; nếu mức đọc khác mức "ổn định" thì đếm; đủ <code>n</code> lần khác liên tiếp mới đổi mức ổn định; hễ đọc lại đúng mức cũ thì đếm về 0. Tệp khởi đầu còn có hàm <code>press_changes</code> (đã viết sẵn) phát lại một cú bấm dội 1 ms mỗi mẫu: LOW 1 ms, HIGH 2 ms, LOW 1 ms, HIGH 3 ms rồi LOW giữ ổn định 30 ms.</p>
<pre><code class="language-c">// 02-khoi-dau.c — MÃ KHỞI ĐẦU Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm
// Chạy trước, thấy ĐỎ; sửa từng hàm tới khi hết đỏ
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// tau = R x C, trả về µs. R tính bằng ohm, C tính bằng nF (ví dụ 10000 ohm, 100 nF -&gt; 1000 µs)
static uint32_t tau_us(uint32_t r_ohm, uint32_t c_nf) {
  (void)r_ohm; (void)c_nf;
  return 0;   // TODO: ohm x nF = ns x ...; đổi ra µs
}
// Thời gian (µs) để tụ nạp từ 0 tới điện áp ngưỡng vth, nguồn vcc: t = -tau x ln(1 - vth/vcc). Nếu vth &gt;= vcc thì không bao giờ tới: trả UINT32_MAX
static uint32_t charge_time_us(uint32_t tau, uint32_t vcc_mv, uint32_t vth_mv) {
  (void)tau; (void)vcc_mv; (void)vth_mv;
  return 0;   // TODO: dùng log() của &lt;math.h&gt;, làm tròn bằng lround
}
// Điện áp trên tụ (mV) sau t µs nạp từ 0: v = vcc x (1 - e^(-t/tau))
static uint32_t v_at_mv(uint32_t tau, uint32_t vcc_mv, uint32_t t_us) {
  (void)tau; (void)vcc_mv; (void)t_us;
  return 0;   // TODO: dùng exp()
}
// Bộ chống dội đếm liên tiếp: gọi mỗi 1 ms. Trả 1 khi mức "ổn định" vừa đổi
typedef struct { uint8_t stable; uint8_t count; } Deb;
static int deb_step(Deb *d, uint8_t raw, uint8_t n_needed) {
  (void)d; (void)raw; (void)n_needed;
  return 0;   // TODO: raw khác stable -&gt; đếm; đủ n_needed lần liên tiếp -&gt; đổi; raw trở lại bằng stable -&gt; đếm về 0
}

// Phát lại cú bấm dội 1 ms/mẫu: LOW 1, HIGH 2, LOW 1, HIGH 3, LOW 30. Trả số lần "stable" đổi; first_ms = mẫu thứ mấy thì đổi lần đầu
static int press_changes(uint8_t n, int *first_ms) {
  static const uint8_t lv[5] = {0, 1, 0, 1, 0};
  static const int hold[5] = {1, 2, 1, 3, 30};
  Deb d = {1, 0};                                       // nhàn rỗi ở HIGH (có điện trở kéo lên)
  int ms = 0, changes = 0; *first_ms = -1;
  for (int p = 0; p &lt; 5; p++)
    for (int k = 0; k &lt; hold[p]; k++) {
      ms++;
      if (deb_step(&amp;d, lv[p], n)) { changes++; if (*first_ms &lt; 0) *first_ms = ms; }
    }
  return changes;
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm (mã khởi đầu): chạy bộ kiểm tra ==");
  int first;
  CHECK("tau 10 kohm x 100 nF (us)", tau_us(10000, 100), 1000);
  CHECK("tau 4,7 kohm x 47 uF = 47000 nF (us)", tau_us(4700, 47000), 220900);
  CHECK("tau 1 Mohm x 1 uF (us): phải ép 64 bit", tau_us(1000000, 1000), 1000000);
  CHECK("nạp tới 3000 mV của 5000 mV, tau 1000 us (us)", charge_time_us(1000, 5000, 3000), 916);
  CHECK("nạp tới 2500 mV (một nửa), tau 1000 us (us)", charge_time_us(1000, 5000, 2500), 693);
  CHECK("ngưỡng bằng nguồn: không bao giờ tới", charge_time_us(1000, 5000, 5000), UINT32_MAX);
  CHECK("sau 1 tau: điện áp (mV)", v_at_mv(1000, 5000, 1000), 3161);
  CHECK("sau 2 tau: điện áp (mV)", v_at_mv(1000, 5000, 2000), 4323);
  CHECK("sau 5 tau: điện áp (mV)", v_at_mv(1000, 5000, 5000), 4966);
  CHECK("không lọc (n=1): bấm dội làm 'stable' đổi mấy lần", press_changes(1, &amp;first), 5);
  CHECK("lọc n=5: chỉ đổi đúng 1 lần", press_changes(5, &amp;first), 1);
  CHECK("lọc n=5: mẫu thứ mấy thì đổi (ms)", first, 12);
  CHECK("lọc n=20: vẫn đổi 1 lần", press_changes(20, &amp;first), 1);
  CHECK("lọc n=40: không bao giờ đổi vì cú giữ ổn định chỉ 30 ms", press_changes(40, &amp;first), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<div class="out">== Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    tau 10 kohm x 100 nF (us): được 0, cần 1000
  ĐỎ    tau 4,7 kohm x 47 uF = 47000 nF (us): được 0, cần 220900
  ĐỎ    tau 1 Mohm x 1 uF (us): phải ép 64 bit: được 0, cần 1000000
  ĐỎ    nạp tới 3000 mV của 5000 mV, tau 1000 us (us): được 0, cần 916
  ĐỎ    nạp tới 2500 mV (một nửa), tau 1000 us (us): được 0, cần 693
  ĐỎ    ngưỡng bằng nguồn: không bao giờ tới: được 0, cần 4294967295
  ĐỎ    sau 1 tau: điện áp (mV): được 0, cần 3161
  ĐỎ    sau 2 tau: điện áp (mV): được 0, cần 4323
  ĐỎ    sau 5 tau: điện áp (mV): được 0, cần 4966
  ĐỎ    không lọc (n=1): bấm dội làm 'stable' đổi mấy lần: được 0, cần 5
  ĐỎ    lọc n=5: chỉ đổi đúng 1 lần: được 0, cần 1
  ĐỎ    lọc n=5: mẫu thứ mấy thì đổi (ms): được -1, cần 12
  ĐỎ    lọc n=20: vẫn đổi 1 lần: được 0, cần 1
  XANH  lọc n=40: không bao giờ đổi vì cú giữ ổn định chỉ 30 ms
kết quả: 1/14 xanh, 13 đỏ</div>
<p>Chỉ dòng "n = 40" xanh giả, vì hàm rỗng trả 0 và 0 lại đúng là đáp án (cú giữ ổn định chỉ 30 ms, ít hơn 40 mẫu nên bộ lọc không bao giờ kết luận). Tình huống đời thật của dòng này: bộ lọc <strong>quá chậm</strong> làm mất cú nhấn ngắn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lọc càng mạnh càng tốt.</strong> n = 20 làm nút trễ 20 ms (người dùng không cảm thấy); n = 40 với cú nhấn thật chỉ giữ 30 ms thì <strong>không bao giờ</strong> báo nhấn. Hằng số n (hoặc τ của tụ) phải lớn hơn khoảng nảy dài nhất nhưng nhỏ hơn cú nhấn ngắn nhất. Tụ 100 nF + 10 kΩ ở bài 2.2 cũng chịu luật này.</p></div>

<h3>3️⃣ Thử thách 3 — LED và datasheet: điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối</h3>
<p>Ba việc bạn làm với một LED: (1) <code>led_r_e12</code> tính điện trở hạn dòng rồi làm tròn lên E12 (bài 2.4); (2) <code>led_i_max_ua</code> và <code>led_i_min_ua</code> cho biết dòng thật có thể lớn nhất và nhỏ nhất khi <strong>nguồn lệch ±5%, điện trở lệch ±5% và Vf lệch ±0,2 V</strong> (đây là giả định như bài 2.4: "ví dụ với giả định", không phải thông số của một LED cụ thể); (3) <code>abs_errors</code> rà một thiết kế với bảng "giá trị tối đa tuyệt đối" của ATmega328P (bài 2.5): Vcc không quá 6,0 V; điện áp ở chân trong khoảng −0,5 V tới Vcc + 0,5 V; mỗi chân không quá 40 mA; cả chip không quá 200 mA (datasheet ATmega328P rev. 7810D, mục 28.1). <strong>Cẩn thận: quy tắc "−0,5 V tới Vcc + 0,5 V" áp dụng cho mọi chân <em>trừ chân RESET</em>.</strong> Chân RESET có giới hạn riêng (tới +13 V trong cùng bảng, vì chân này còn dùng để nạp chương trình bằng điện áp cao) và không theo quy tắc này; với RESET hãy đọc đúng dòng trong datasheet, đừng áp lại quy tắc trên. Kết quả là một <strong>mặt nạ lỗi</strong>: mỗi bit một loại lỗi, nên bốn lỗi báo cùng lúc mà không lẫn nhau.</p>
<p>Lưu ý đây là giá trị <em>tuyệt đối tối đa</em> (vượt là có thể hỏng), không phải mức khuyến nghị; thiết kế tốt dùng mức 20 mA mỗi chân làm mục tiêu và để dư biên.</p>
<pre><code class="language-c">// 03-khoi-dau.c — MÃ KHỞI ĐẦU Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối
// Chạy trước, thấy ĐỎ; sửa từng hàm tới khi hết đỏ
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Hàm e12_ceil của thử thách 1 (đã có lời giải) — dán nguyên vào đây
static uint32_t e12_ceil(uint32_t ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t scale = 1; ; scale *= 10u)
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * scale &gt;= ohm) return E12[i] * scale;
}
// Điện trở LED: tính (vcc - vf) / i rồi làm tròn LÊN tới giá trị E12 (đơn vị mV, µA, ohm). Vcc &lt;= Vf thì trả 0
static uint32_t led_r_e12(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
  (void)vcc_mv; (void)vf_mv; (void)i_ua; (void)e12_ceil;
  return 0;   // TODO: R_tính = ceil((vcc - vf) * 1000 / i); trả e12_ceil(R_tính)
}
// Dòng LỚN NHẤT (µA) khi nguồn +5%, điện trở -5%, Vf thấp hơn danh định 200 mV
static uint32_t led_i_max_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  (void)vcc_mv; (void)vf_mv; (void)r_ohm;
  return 0;   // TODO: (vcc*105 - (vf-200)*100) * 1000 / (r*95)
}
// Dòng NHỎ NHẤT (µA) khi nguồn -5%, điện trở +5%, Vf cao hơn danh định 200 mV; không âm
static uint32_t led_i_min_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  (void)vcc_mv; (void)vf_mv; (void)r_ohm;
  return 0;   // TODO: (vcc*95 - (vf+200)*100) * 1000 / (r*105), nhỏ hơn 0 thì trả 0
}
// Rà soát giới hạn tuyệt đối ATmega328P (datasheet 7810D mục 28.1): trả mặt nạ lỗi
#define ERR_PIN_V   1u   // điện áp chân ngoài -0,5 V .. Vcc+0,5 V (mọi chân TRỪ RESET: RESET có giới hạn riêng, xem datasheet)
#define ERR_PIN_I   2u   // dòng một chân &gt; 40 mA
#define ERR_TOTAL_I 4u   // tổng dòng &gt; 200 mA
#define ERR_VCC     8u   // Vcc &gt; 6,0 V
static uint32_t abs_errors(int32_t vcc_mv, int32_t pin_mv, uint32_t pin_ua, uint32_t total_ua) {
  (void)vcc_mv; (void)pin_mv; (void)pin_ua; (void)total_ua;
  return 0;   // TODO: bật từng bit lỗi bằng |=
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("LED đỏ 5 V, Vf 2,0 V, 10 mA -&gt; R (ohm)", led_r_e12(5000, 2000, 10000), 330);
  CHECK("LED đỏ 3,3 V, Vf 2,0 V, 10 mA -&gt; R (ohm)", led_r_e12(3300, 2000, 10000), 150);
  CHECK("LED trắng 5 V, Vf 3,0 V, 10 mA -&gt; R (ohm)", led_r_e12(5000, 3000, 10000), 220);
  CHECK("LED xanh dương 3,3 V, Vf 3,0 V, 10 mA -&gt; R (ohm)", led_r_e12(3300, 3000, 10000), 33);
  CHECK("Vcc bằng Vf -&gt; 0", led_r_e12(3000, 3000, 10000), 0);
  CHECK("dòng lớn nhất: đỏ, 5 V, 330 ohm (uA)", led_i_max_ua(5000, 2000, 330), 11004);
  CHECK("dòng nhỏ nhất: đỏ, 5 V, 330 ohm (uA)", led_i_min_ua(5000, 2000, 330), 7359);
  CHECK("dòng lớn nhất: xanh dương, 3,3 V, 33 ohm (uA)", led_i_max_ua(3300, 3000, 33), 21212);
  CHECK("dòng nhỏ nhất: xanh dương, 3,3 V, 33 ohm -&gt; 0 (không được âm)", led_i_min_ua(3300, 3000, 33), 0);
  CHECK("1 LED 13,6 mA, tổng 18,6 mA -&gt; hợp lệ (mask)", abs_errors(5000, 5000, 13636, 18636), 0);
  CHECK("động cơ 120 mA nối thẳng chân -&gt; lỗi dòng chân", abs_errors(5000, 5000, 120000, 125000), ERR_PIN_I);
  CHECK("tín hiệu 12 V vào chân 5 V -&gt; lỗi điện áp chân", abs_errors(5000, 12000, 0, 5000), ERR_PIN_V);
  CHECK("12 LED x 20 mA + 5 mA -&gt; lỗi tổng dòng", abs_errors(5000, 5000, 20000, 245000), ERR_TOTAL_I);
  CHECK("4 pin AA mới 4 x 1,6 V = 6,4 V làm Vcc -&gt; lỗi Vcc", abs_errors(6400, 0, 0, 5000), ERR_VCC);
  CHECK("chân xuống -0,8 V -&gt; lỗi điện áp chân", abs_errors(5000, -800, 0, 5000), ERR_PIN_V);
  CHECK("động cơ + 12 V cùng lúc -&gt; hai lỗi cộng lại", abs_errors(5000, 12000, 120000, 125000), ERR_PIN_V | ERR_PIN_I);
  CHECK("đúng bằng giới hạn (6000 mV, -500 mV, 40 mA, 200 mA) -&gt; chưa lỗi", abs_errors(6000, -500, 40000, 200000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<div class="out">== Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    LED đỏ 5 V, Vf 2,0 V, 10 mA -&gt; R (ohm): được 0, cần 330
  ĐỎ    LED đỏ 3,3 V, Vf 2,0 V, 10 mA -&gt; R (ohm): được 0, cần 150
  ĐỎ    LED trắng 5 V, Vf 3,0 V, 10 mA -&gt; R (ohm): được 0, cần 220
  ĐỎ    LED xanh dương 3,3 V, Vf 3,0 V, 10 mA -&gt; R (ohm): được 0, cần 33
  XANH  Vcc bằng Vf -&gt; 0
  ĐỎ    dòng lớn nhất: đỏ, 5 V, 330 ohm (uA): được 0, cần 11004
  ĐỎ    dòng nhỏ nhất: đỏ, 5 V, 330 ohm (uA): được 0, cần 7359
  ĐỎ    dòng lớn nhất: xanh dương, 3,3 V, 33 ohm (uA): được 0, cần 21212
  XANH  dòng nhỏ nhất: xanh dương, 3,3 V, 33 ohm -&gt; 0 (không được âm)
  XANH  1 LED 13,6 mA, tổng 18,6 mA -&gt; hợp lệ (mask)
  ĐỎ    động cơ 120 mA nối thẳng chân -&gt; lỗi dòng chân: được 0, cần 2
  ĐỎ    tín hiệu 12 V vào chân 5 V -&gt; lỗi điện áp chân: được 0, cần 1
  ĐỎ    12 LED x 20 mA + 5 mA -&gt; lỗi tổng dòng: được 0, cần 4
  ĐỎ    4 pin AA mới 4 x 1,6 V = 6,4 V làm Vcc -&gt; lỗi Vcc: được 0, cần 8
  ĐỎ    chân xuống -0,8 V -&gt; lỗi điện áp chân: được 0, cần 1
  ĐỎ    động cơ + 12 V cùng lúc -&gt; hai lỗi cộng lại: được 0, cần 3
  XANH  đúng bằng giới hạn (6000 mV, -500 mV, 40 mA, 200 mA) -&gt; chưa lỗi
kết quả: 4/17 xanh, 13 đỏ</div>
<p>Bốn dòng XANH giả ở đây, vì hàm rỗng trả 0 và 0 lại đúng là đáp án: <code>Vcc bằng Vf</code>, <code>dòng nhỏ nhất của LED xanh dương trên 3,3 V</code>, và hai ca "không có lỗi" (mặt nạ bằng 0). Chúng chỉ có giá trị khi hàm thật cũng trả đúng các ca còn lại.</p>
<div class="callout warn"><p><strong>Vì sao LED xanh dương trên 3,3 V cần chú ý?</strong> Với Vf danh định 3,0 V và nguồn 3,3 V, chỉ còn 0,3 V đặt lên điện trở. Chỉ cần nguồn thấp 5% (3,135 V) và Vf cao hơn 0,2 V (3,2 V) là không còn điện áp dư: dòng nhỏ nhất là 0, "một số con LED không sáng" (bài 2.4 đã cảnh báo). Hàm <code>led_i_min_ua</code> chặn kết quả âm để không bị tràn số không dấu.</p></div>

<h3>4️⃣ Thử thách 4 — Cuộn dây và relay: mạch lái, xung ngược, độ trễ</h3>
<p>Dùng cuộn relay 5 V/70 Ω/100 mH (ví dụ giả định như bài 2.3). Bạn viết: <code>coil_ua</code> (dòng cuộn); <code>needs_driver</code> (một chân vi điều khiển, mục tiêu thiết kế 20 mA, có lái trực tiếp được không); <code>spike_mv</code> (xung điện áp khi công tắc <em>lý tưởng</em> cắt dòng, <code>V = L × I ÷ dt</code>; mô hình đơn giản cho thấy cỡ độ lớn, ngoài đời bị giới hạn bởi tia lửa và điện dung ký sinh); <code>release_us</code> (khi có diode dập xung, dòng tắt dần theo <code>e^(−t×R/L)</code>; hàm tính thời gian dòng tụt từ I0 xuống ngưỡng nhả); và <code>ctl_step</code> (bộ điều khiển có độ trễ + thời gian tối thiểu giữa hai lần đổi). Phần cuối dùng 14 mẫu nhiệt độ giả và so bộ "một ngưỡng 30,0 độ, không dwell" với bộ có độ trễ.</p>
<pre><code class="language-c">// 04-khoi-dau.c — MÃ KHỞI ĐẦU Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu
// Chạy trước, thấy ĐỎ; sửa từng hàm tới khi hết đỏ
#include &lt;math.h&gt;
#include &lt;stdbool.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Dòng qua cuộn dây (µA): I = V / R_cuộn. Ví dụ 5000 mV, 70 ohm -&gt; 71428
static uint32_t coil_ua(uint32_t vcc_mv, uint32_t r_coil_ohm) {
  (void)vcc_mv; (void)r_coil_ohm;
  return 0;   // TODO: mV / ohm = mA; nhân 1000 trước khi chia để ra µA
}
// Một chân vi điều khiển (mục tiêu thiết kế 20 mA) có lái trực tiếp được không? Trả 1 nếu CẦN mạch lái (transistor/module), 0 nếu lái thẳng được
static int needs_driver(uint32_t i_ua) {
  (void)i_ua;
  return 0;   // TODO: so với 20000 µA
}
// Xung điện áp (mV) khi công tắc LÝ TƯỞNG ngắt dòng i_ua qua cuộn l_uh trong dt_ns: V = L x I / dt. Đơn vị: µH x µA / ns = mV
static uint64_t spike_mv(uint32_t l_uh, uint32_t i_ua, uint32_t dt_ns) {
  (void)l_uh; (void)i_ua; (void)dt_ns;
  return 0;   // TODO: ép 64 bit khi nhân l_uh*i_ua
}
// Có diode dập xung (bỏ qua sụt áp diode): dòng tắt dần theo i0 x e^(-t R/L). Thời gian (µs) để dòng giảm từ i0 xuống ith
static uint32_t release_us(uint32_t l_uh, uint32_t r_ohm, uint32_t i0_ua, uint32_t ith_ua) {
  (void)l_uh; (void)r_ohm; (void)i0_ua; (void)ith_ua;
  return 0;   // TODO: t = (L/R) x ln(i0/ith); L/R tính ra µs vì µH/ohm = µs
}
// Điều khiển relay có độ trễ + thời gian tối thiểu giữa hai lần đổi
typedef struct { bool on; uint32_t last_ms; uint32_t changes; int on_x10, off_x10; uint32_t dwell_ms; } Ctl;
static bool ctl_step(Ctl *c, int t_x10, uint32_t now_ms) {
  (void)c; (void)t_x10; (void)now_ms;
  return false;   // TODO: tắt -&gt; muốn bật khi t &gt;= on; bật -&gt; muốn tắt khi t &lt;= off; chỉ đổi nếu now - last &gt;= dwell
}

// Chạy 14 mẫu (500 ms/mẫu, bắt đầu ở 4000 ms): bộ điều khiển có độ trễ + dwell so với bộ "một ngưỡng 30,0 độ, không dwell"
static const int TEMP_X10[14] = {290, 299, 301, 299, 302, 298, 303, 300, 279, 281, 278, 290, 301, 279};
static void run14(uint32_t *naive_changes, uint32_t *ctl_changes, bool *ctl_final) {
  Ctl c = {false, 0, 0, 300, 280, 3000};
  bool n = false; *naive_changes = 0;
  for (int i = 0; i &lt; 14; i++) {
    uint32_t now = 4000u + 500u * (uint32_t)i;
    bool want = TEMP_X10[i] &gt;= 300;
    if (want != n) { n = want; (*naive_changes)++; }
    ctl_step(&amp;c, TEMP_X10[i], now);
  }
  *ctl_changes = c.changes; *ctl_final = c.on;
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu (mã khởi đầu): chạy bộ kiểm tra ==");
  uint32_t nv, cv; bool fin;
  CHECK("dòng cuộn 5 V / 70 ohm (uA)", coil_ua(5000, 70), 71428);
  CHECK("dòng cuộn 12 V / 400 ohm (uA)", coil_ua(12000, 400), 30000);
  CHECK("cuộn 71 mA: cần mạch lái", needs_driver(71428), 1);
  CHECK("LED 10 mA: lái thẳng được", needs_driver(10000), 0);
  CHECK("đúng 20 mA: chưa cần", needs_driver(20000), 0);
  CHECK("xung ngược: 100 mH, 71428 uA, ngắt trong 10 us (mV)", (long)spike_mv(100000, 71428, 10000), 714280);
  CHECK("ngắt nhanh gấp 10 lần (1 us): xung lớn gấp 10 lần (mV)", (long)spike_mv(100000, 71428, 1000), 7142800);
  CHECK("có diode: dòng 70 mA tắt xuống 17,5 mA qua cuộn 100 mH / 70 ohm (us)", release_us(100000, 70, 70000, 17500), 1980);
  CHECK("cuộn lớn gấp 10 lần: chậm gấp 10 lần (us)", release_us(1000000, 70, 70000, 17500), 19804);
  run14(&amp;nv, &amp;cv, &amp;fin);
  CHECK("bộ một ngưỡng không dwell: số lần đổi", nv, 8);
  CHECK("bộ có độ trễ + dwell 3 s: số lần đổi", cv, 2);
  CHECK("bộ có độ trễ: cuối cùng TẮT (lần bật lúc 10000 ms bị chặn bởi dwell)", fin, 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<div class="out">== Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    dòng cuộn 5 V / 70 ohm (uA): được 0, cần 71428
  ĐỎ    dòng cuộn 12 V / 400 ohm (uA): được 0, cần 30000
  ĐỎ    cuộn 71 mA: cần mạch lái: được 0, cần 1
  XANH  LED 10 mA: lái thẳng được
  XANH  đúng 20 mA: chưa cần
  ĐỎ    xung ngược: 100 mH, 71428 uA, ngắt trong 10 us (mV): được 0, cần 714280
  ĐỎ    ngắt nhanh gấp 10 lần (1 us): xung lớn gấp 10 lần (mV): được 0, cần 7142800
  ĐỎ    có diode: dòng 70 mA tắt xuống 17,5 mA qua cuộn 100 mH / 70 ohm (us): được 0, cần 1980
  ĐỎ    cuộn lớn gấp 10 lần: chậm gấp 10 lần (us): được 0, cần 19804
  XANH  bộ một ngưỡng không dwell: số lần đổi
  ĐỎ    bộ có độ trễ + dwell 3 s: số lần đổi: được 0, cần 2
  XANH  bộ có độ trễ: cuối cùng TẮT (lần bật lúc 10000 ms bị chặn bởi dwell)
kết quả: 4/12 xanh, 8 đỏ</div>
<p>Có bốn dòng XANH giả: hai ca <code>needs_driver</code> (LED 10 mA và đúng 20 mA đều trả 0, trùng hàm rỗng), dòng "cuối cùng TẮT" (hàm rỗng trả false), và dòng "bộ một ngưỡng không dwell: 8 lần đổi" xanh vì bộ này được viết sẵn trong chính bộ kiểm thử làm chuẩn so sánh, không phải do bạn. Đừng nhầm đó là bạn làm đúng.</p>
<div class="callout danger"><p><strong>⚠ Không nối thẳng cuộn relay hay động cơ vào chân vi điều khiển.</strong> Cuộn 71 mA đã vượt mục tiêu 20 mA và gần gấp đôi mức tối đa tuyệt đối 40 mA của một chân (hai hàm <code>needs_driver</code> và <code>abs_errors</code> sẽ cho bạn thấy con số). Dùng module relay có sẵn transistor và diode dập xung, hoặc transistor/MOSFET (chương 3). <strong>Điện lưới 220 V</strong> có thể gây chết người: lab này chỉ tính toán và mô phỏng; tải lưới chỉ đóng cắt qua module relay cách ly và khi có người có chuyên môn hướng dẫn.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, rồi bậc 3. Bậc 3 gần như lời giải — đọc xong là mất cơ hội tự nghĩ.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1 · Điện trở</td><td>Vạch màu chỉ là hai chữ số và một hệ số nhân. Dãy E12 lặp lại mỗi thập phân: sau 82 là 100.</td><td>Duyệt mảng 12 phần tử với <code>scale = 1, 10, 100…</code> và trả giá trị đầu tiên không bé hơn ohm. Với công suất, mV × mV ÷ ohm ra µW.</td><td>Hai vòng <code>for</code> lồng nhau; <code>(uint64_t)v * v / r</code>; <code>R[i] &gt;= 2u * p</code> và trả 0 nếu hết mảng.</td></tr>
<tr><td>2 · Tụ</td><td>ohm × nF cho nano-giây; muốn µs thì chia 1000. Bộ lọc là một biến đếm có hai nhánh: "khác mức ổn định" và "bằng mức ổn định".</td><td>Ngưỡng ≥ nguồn thì trả <code>UINT32_MAX</code> trước khi gọi <code>log</code>. Trong <code>deb_step</code>, nhánh bằng mức cũ phải đặt <code>count = 0</code>.</td><td><code>-(double)tau * log(1.0 - vth / vcc)</code> rồi <code>lround</code>; <code>if (++d-&gt;count &gt;= n)</code> thì gán <code>stable = raw</code>, <code>count = 0</code>, trả 1.</td></tr>
<tr><td>3 · LED + datasheet</td><td>R = (Vcc − Vf) ÷ I; chia làm tròn lên là <code>(a + b − 1) / b</code>. Với "xấu nhất", dòng lớn nhất ứng với nguồn cao, R thấp, Vf thấp.</td><td>Tính ở mV nhân sẵn: <code>vcc*105</code> thay cho "nguồn +5%" và <code>r*95</code> thay cho "R −5%". Dùng <code>int64_t</code> để phép trừ không bị tràn số không dấu.</td><td><code>(vcc*105 − (vf−200)*100) * 1000 / (r*95)</code> cho dòng lớn nhất; <code>abs_errors</code>: bốn câu <code>if</code>, mỗi câu <code>e |= ERR_…</code>.</td></tr>
<tr><td>4 · Cuộn + relay</td><td>mV ÷ ohm = mA, nhân 1000 để ra µA. µH × µA ÷ ns ra đúng mV (kiểm lại đơn vị). Bật cần một điều kiện, tắt cần điều kiện khác.</td><td>Hằng số thời gian L ÷ R (µH ÷ ohm) tự ra micro-giây. Dwell: chỉ đổi khi <code>now − last ≥ dwell</code>, tính bằng số không dấu để bộ đếm ms tràn vòng vẫn đúng.</td><td><code>(uint64_t)l_uh * i_ua / dt_ns</code>; <code>tau * log(i0 / ith)</code>; trong <code>ctl_step</code> tính <code>want</code> trước, rồi mới kiểm dwell.</td></tr>
</tbody></table>

<h3>📊 Rubric chấm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; người chấm (hoặc bạn học cùng) dùng đúng bảng này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: 17/17 xanh (1,0); giải thích đúng vì sao phải làm tròn lên và vì sao một dòng xanh giả không chứng minh gì (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 2: 14/14 xanh (1,0); giải thích vì sao n = 40 không bao giờ báo nhấn và n = 1 báo 5 lần (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 3: 17/17 xanh (1,0); đọc đúng bốn giới hạn tuyệt đối và nói được vì sao LED xanh dương trên 3,3 V dễ mờ (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 4: 12/12 xanh (1,0); giải thích hai việc của diode dập xung và hai việc của độ trễ + dwell (0,5)</td><td>1,5</td></tr>
<tr><td>🛠 Mốc dự án 2: bảng linh kiện có giá trị E12 và định mức công suất (0,75); ≥ 6 test xanh trên hàm thuần (1,0); bảng rà giới hạn tuyệt đối có tên datasheet và mục (0,75); phương án nút bấm hoặc cuộn dây có số chạy thật (0,5); đối chiếu một con số trên mô phỏng (0,5)</td><td>3,5</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Với mỗi thử thách dưới đây là phần thân các hàm (thay đúng phần đó vào mã khởi đầu của bạn), rồi kết quả chạy thật của tệp <code>0Nb-loi-giai.c</code> tương ứng. Bộ kiểm thử giữ nguyên.</p>
<h4>Thử thách 1 — <code>01b-loi-giai.c</code></h4>
<pre><code class="language-c">// Đọc vạch 4 màu: hai chữ số rồi hệ số nhân 10^exp10 (exp10 &gt;= 0)
static uint32_t band4_ohm(int d1, int d2, int exp10) {
  uint32_t v = (uint32_t)(d1 * 10 + d2);
  for (int i = 0; i &lt; exp10; i++) v *= 10u;     // nhân 10 exp10 lần
  return v;
}
// Giá trị E12 NHỎ NHẤT mà &gt;= ohm (ohm &gt;= 10)
static uint32_t e12_ceil(uint32_t ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t scale = 1; ; scale *= 10u) {    // mỗi vòng là một thập phân: 10..82, 100..820, ...
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * scale &gt;= ohm) return E12[i] * scale;
  }
}
// Công suất toả trên điện trở, µW
static uint32_t p_uw(uint32_t v_mv, uint32_t r_ohm) {
  return (uint32_t)((uint64_t)v_mv * v_mv / r_ohm);   // ép 64 bit: 12000*12000 = 144 triệu, vẫn còn thừa chỗ nhưng 40000*40000 thì không
}
// Định mức thương mại nhỏ nhất &gt;= 2 x p
static uint32_t rating_uw(uint32_t p) {
  static const uint32_t R[9] = {62500, 100000, 125000, 250000, 500000, 1000000, 2000000, 3000000, 5000000};
  for (int i = 0; i &lt; 9; i++)
    if (R[i] &gt;= 2u * p) return R[i];
  return 0;                                      // không có loại nào đủ: phải đổi thiết kế
}</code></pre>
<div class="out">== Thử thách 1: điện trở — đọc vạch, chọn dãy E12, chọn công suất (lời giải): bộ kiểm tra ==
  XANH  vàng-tím-đỏ (4,7,2) -&gt; ohm
  XANH  nâu-đen-cam (1,0,3) -&gt; ohm
  XANH  đỏ-đỏ-đen (2,2,0) -&gt; ohm
  XANH  xanh lá-xanh dương-nâu (5,6,1) -&gt; ohm
  XANH  E12 cho 10 (đã đúng giá trị chuẩn)
  XANH  E12 cho 11 -&gt; lên 12
  XANH  E12 cho 301 -&gt; lên 330
  XANH  E12 cho 3000 -&gt; lên 3300
  XANH  E12 cho 4700 (đã đúng)
  XANH  E12 cho 9100 -&gt; qua thập phân, lên 10000
  XANH  E12 cho 100001 -&gt; lên 120000
  XANH  công suất 5000 mV trên 220 ohm (uW)
  XANH  công suất 12000 mV trên 100 ohm (uW)
  XANH  định mức cho 113636 uW (LED 5 V, 220 ohm)
  XANH  định mức cho 531914 uW (47 ohm nhầm vào 5 V)
  XANH  định mức cho 36000 uW (chia áp 1k từ pin 12 V)
  XANH  định mức cho 3000000 uW: không có loại đủ -&gt; 0
kết quả: 17/17 xanh, 0 đỏ</div>
<p>Hai điểm đáng nhớ. Ép 64 bit trong <code>p_uw</code>: 12000 × 12000 = 144.000.000 vẫn nằm trong 32 bit, nhưng 70000 × 70000 thì không; thói quen ép 64 bit trước khi nhân bảo vệ bạn khi đổi số liệu. Vòng <code>for (scale…)</code> không có điều kiện dừng vì luôn tìm được: mỗi thập phân có giá trị 82 × scale, nên đến một lúc nào đó nó lớn hơn <code>ohm</code>.</p>
<h4>Thử thách 2 — <code>02b-loi-giai.c</code></h4>
<pre><code class="language-c">// tau = R x C, µs
static uint32_t tau_us(uint32_t r_ohm, uint32_t c_nf) {
  return (uint32_t)((uint64_t)r_ohm * c_nf / 1000u);   // ohm x nF = ns x 1; chia 1000 ra µs
}
// Thời gian nạp tới ngưỡng
static uint32_t charge_time_us(uint32_t tau, uint32_t vcc_mv, uint32_t vth_mv) {
  if (vth_mv &gt;= vcc_mv) return UINT32_MAX;             // không bao giờ tới
  return (uint32_t)lround(-(double)tau * log(1.0 - (double)vth_mv / (double)vcc_mv));
}
// Điện áp trên tụ sau t µs
static uint32_t v_at_mv(uint32_t tau, uint32_t vcc_mv, uint32_t t_us) {
  return (uint32_t)lround((double)vcc_mv * (1.0 - exp(-(double)t_us / (double)tau)));
}
// Bộ chống dội đếm liên tiếp
typedef struct { uint8_t stable; uint8_t count; } Deb;
static int deb_step(Deb *d, uint8_t raw, uint8_t n_needed) {
  if (raw == d-&gt;stable) { d-&gt;count = 0; return 0; }    // trở lại mức cũ: huỷ đếm
  if (++d-&gt;count &gt;= n_needed) {                         // đủ n lần khác liên tiếp
    d-&gt;stable = raw; d-&gt;count = 0;
    return 1;
  }
  return 0;
}</code></pre>
<div class="out">== Thử thách 2: tụ điện — hằng số RC, thời gian nạp, lọc dội nút bấm (lời giải): bộ kiểm tra ==
  XANH  tau 10 kohm x 100 nF (us)
  XANH  tau 4,7 kohm x 47 uF = 47000 nF (us)
  XANH  tau 1 Mohm x 1 uF (us): phải ép 64 bit
  XANH  nạp tới 3000 mV của 5000 mV, tau 1000 us (us)
  XANH  nạp tới 2500 mV (một nửa), tau 1000 us (us)
  XANH  ngưỡng bằng nguồn: không bao giờ tới
  XANH  sau 1 tau: điện áp (mV)
  XANH  sau 2 tau: điện áp (mV)
  XANH  sau 5 tau: điện áp (mV)
  XANH  không lọc (n=1): bấm dội làm 'stable' đổi mấy lần
  XANH  lọc n=5: chỉ đổi đúng 1 lần
  XANH  lọc n=5: mẫu thứ mấy thì đổi (ms)
  XANH  lọc n=20: vẫn đổi 1 lần
  XANH  lọc n=40: không bao giờ đổi vì cú giữ ổn định chỉ 30 ms
kết quả: 14/14 xanh, 0 đỏ</div>
<p>Để thấy từng bước của bộ chống dội, chạy thêm <code>06-vet-chong-doi.c</code> (cùng hàm <code>deb_step</code>, n = 5). Cột <code>count</code> tăng khi đọc khác mức ổn định và <strong>về 0 ngay khi một lần đọc trở lại mức cũ</strong>; chỉ chuỗi LOW cuối (mẫu 8 tới 12) đủ 5 lần liên tiếp:</p>
<div class="out">== Vết bộ chống dội, n = 5 (mức nhàn rỗi = 1) ==
  ms  raw  count  stable
   1   0     1      1
   2   1     0      1
   3   1     0      1
   4   0     1      1
   5   1     0      1
   6   1     0      1
   7   1     0      1
   8   0     1      1
   9   0     2      1
  10   0     3      1
  11   0     4      1
  12   0     0      0   &lt;== stable đổi
  13   0     0      0
  14   0     0      0</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đọc</span><span class="lz-t">raw khác stable?</span><span class="lz-d">Không: count = 0, thôi. Có: sang bước kế.</span></div>
  <div class="lz-step"><span class="lz-k">Đếm</span><span class="lz-t">count = count + 1</span><span class="lz-d">Một lần đọc khác nữa.</span></div>
  <div class="lz-step"><span class="lz-k">Đủ n?</span><span class="lz-t">count ≥ n</span><span class="lz-d">Chưa: chờ mẫu sau. Rồi: stable = raw, count = 0, báo "vừa đổi".</span></div>
</div>
<p>Trên chip thật, <code>deb_step</code> chạy mỗi 1 ms trong <code>loop()</code> hoặc trong ngắt định thời (chương 7); cú nhấn chỉ được báo sau n mili-giây, đúng như "độ trễ là cái giá của lọc" ở bài 2.2.</p>
<h4>Thử thách 3 — <code>03b-loi-giai.c</code></h4>
<pre><code class="language-c">// Hàm e12_ceil của thử thách 1 (đã có lời giải)
static uint32_t e12_ceil(uint32_t ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t scale = 1; ; scale *= 10u)
    for (int i = 0; i &lt; 12; i++)
      if (E12[i] * scale &gt;= ohm) return E12[i] * scale;
}
// Điện trở LED làm tròn lên E12
static uint32_t led_r_e12(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_ua) {
  if (vcc_mv &lt;= vf_mv || i_ua == 0) return 0;           // chặn trước phép trừ không dấu
  uint64_t num = (uint64_t)(vcc_mv - vf_mv) * 1000u;
  uint32_t r = (uint32_t)((num + i_ua - 1u) / i_ua);    // chia làm tròn LÊN: (a + b - 1) / b
  return e12_ceil(r);
}
// Dòng lớn nhất trong trường hợp xấu nhất
static uint32_t led_i_max_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  int64_t vfm = (int64_t)vf_mv - 200; if (vfm &lt; 0) vfm = 0;
  int64_t num = ((int64_t)vcc_mv * 105 - vfm * 100) * 1000;
  if (num &lt;= 0) return 0;
  return (uint32_t)(num / ((int64_t)r_ohm * 95));
}
// Dòng nhỏ nhất trong trường hợp xấu nhất
static uint32_t led_i_min_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  int64_t num = ((int64_t)vcc_mv * 95 - ((int64_t)vf_mv + 200) * 100) * 1000;
  if (num &lt;= 0) return 0;                                // LED tối: một số con không sáng
  return (uint32_t)(num / ((int64_t)r_ohm * 105));
}
// Rà soát giới hạn tuyệt đối
#define ERR_PIN_V   1u
#define ERR_PIN_I   2u
#define ERR_TOTAL_I 4u
#define ERR_VCC     8u
static uint32_t abs_errors(int32_t vcc_mv, int32_t pin_mv, uint32_t pin_ua, uint32_t total_ua) {
  uint32_t e = 0;
  if (vcc_mv &gt; 6000) e |= ERR_VCC;
  if (pin_mv &lt; -500 || pin_mv &gt; vcc_mv + 500) e |= ERR_PIN_V;
  if (pin_ua &gt; 40000u) e |= ERR_PIN_I;
  if (total_ua &gt; 200000u) e |= ERR_TOTAL_I;
  return e;
}</code></pre>
<div class="out">== Thử thách 3: LED và datasheet — điện trở an toàn, trường hợp xấu nhất, giới hạn tuyệt đối (lời giải): bộ kiểm tra ==
  XANH  LED đỏ 5 V, Vf 2,0 V, 10 mA -&gt; R (ohm)
  XANH  LED đỏ 3,3 V, Vf 2,0 V, 10 mA -&gt; R (ohm)
  XANH  LED trắng 5 V, Vf 3,0 V, 10 mA -&gt; R (ohm)
  XANH  LED xanh dương 3,3 V, Vf 3,0 V, 10 mA -&gt; R (ohm)
  XANH  Vcc bằng Vf -&gt; 0
  XANH  dòng lớn nhất: đỏ, 5 V, 330 ohm (uA)
  XANH  dòng nhỏ nhất: đỏ, 5 V, 330 ohm (uA)
  XANH  dòng lớn nhất: xanh dương, 3,3 V, 33 ohm (uA)
  XANH  dòng nhỏ nhất: xanh dương, 3,3 V, 33 ohm -&gt; 0 (không được âm)
  XANH  1 LED 13,6 mA, tổng 18,6 mA -&gt; hợp lệ (mask)
  XANH  động cơ 120 mA nối thẳng chân -&gt; lỗi dòng chân
  XANH  tín hiệu 12 V vào chân 5 V -&gt; lỗi điện áp chân
  XANH  12 LED x 20 mA + 5 mA -&gt; lỗi tổng dòng
  XANH  4 pin AA mới 4 x 1,6 V = 6,4 V làm Vcc -&gt; lỗi Vcc
  XANH  chân xuống -0,8 V -&gt; lỗi điện áp chân
  XANH  động cơ + 12 V cùng lúc -&gt; hai lỗi cộng lại
  XANH  đúng bằng giới hạn (6000 mV, -500 mV, 40 mA, 200 mA) -&gt; chưa lỗi
kết quả: 17/17 xanh, 0 đỏ</div>
<p>Lưu ý ca "12 LED × 20 mA": mỗi chân chỉ 20 mA (dưới 40 mA) nhưng <strong>tổng</strong> 245 mA vượt 200 mA, nên chỉ <code>ERR_TOTAL_I</code> bật: lỗi cấp board thường không hiện ở từng chân riêng lẻ. Và hai giá trị biên "đúng bằng giới hạn" vẫn trả 0 vì datasheet cho phép tới đúng giới hạn, nhưng thiết kế tốt không sống sát giới hạn.</p>
<h4>Thử thách 4 — <code>04b-loi-giai.c</code></h4>
<pre><code class="language-c">// Dòng qua cuộn dây (µA)
static uint32_t coil_ua(uint32_t vcc_mv, uint32_t r_coil_ohm) {
  return (uint32_t)((uint64_t)vcc_mv * 1000u / r_coil_ohm);
}
// Có cần mạch lái?
static int needs_driver(uint32_t i_ua) {
  return i_ua &gt; 20000u;                                  // vượt mục tiêu thiết kế 20 mA mỗi chân
}
// Xung ngược của công tắc lý tưởng
static uint64_t spike_mv(uint32_t l_uh, uint32_t i_ua, uint32_t dt_ns) {
  return (uint64_t)l_uh * i_ua / dt_ns;                  // µH x µA / ns = mV
}
// Thời gian dòng tắt dần qua diode dập xung
static uint32_t release_us(uint32_t l_uh, uint32_t r_ohm, uint32_t i0_ua, uint32_t ith_ua) {
  double tau_us = (double)l_uh / (double)r_ohm;          // µH / ohm = µs
  return (uint32_t)lround(tau_us * log((double)i0_ua / (double)ith_ua));
}
// Điều khiển có độ trễ + thời gian tối thiểu
typedef struct { bool on; uint32_t last_ms; uint32_t changes; int on_x10, off_x10; uint32_t dwell_ms; } Ctl;
static bool ctl_step(Ctl *c, int t_x10, uint32_t now_ms) {
  bool want = c-&gt;on;
  if (!c-&gt;on &amp;&amp; t_x10 &gt;= c-&gt;on_x10) want = true;
  if (c-&gt;on &amp;&amp; t_x10 &lt;= c-&gt;off_x10) want = false;
  if (want != c-&gt;on &amp;&amp; (uint32_t)(now_ms - c-&gt;last_ms) &gt;= c-&gt;dwell_ms) {   // phép trừ không dấu vẫn đúng khi bộ đếm ms tràn vòng
    c-&gt;on = want; c-&gt;last_ms = now_ms; c-&gt;changes++;
  }
  return c-&gt;on;
}</code></pre>
<div class="out">== Thử thách 4: cuộn dây và relay — mạch lái, xung ngược, độ trễ và thời gian tối thiểu (lời giải): bộ kiểm tra ==
  XANH  dòng cuộn 5 V / 70 ohm (uA)
  XANH  dòng cuộn 12 V / 400 ohm (uA)
  XANH  cuộn 71 mA: cần mạch lái
  XANH  LED 10 mA: lái thẳng được
  XANH  đúng 20 mA: chưa cần
  XANH  xung ngược: 100 mH, 71428 uA, ngắt trong 10 us (mV)
  XANH  ngắt nhanh gấp 10 lần (1 us): xung lớn gấp 10 lần (mV)
  XANH  có diode: dòng 70 mA tắt xuống 17,5 mA qua cuộn 100 mH / 70 ohm (us)
  XANH  cuộn lớn gấp 10 lần: chậm gấp 10 lần (us)
  XANH  bộ một ngưỡng không dwell: số lần đổi
  XANH  bộ có độ trễ + dwell 3 s: số lần đổi
  XANH  bộ có độ trễ: cuối cùng TẮT (lần bật lúc 10000 ms bị chặn bởi dwell)
kết quả: 12/12 xanh, 0 đỏ</div>
<p>Số liệu đáng đọc: cuộn 100 mH rơi từ 70 mA về 17,5 mA mất 1980 µs khi có diode dập xung, và <strong>chậm gấp 10 lần (19804 µs) nếu cuộn lớn gấp 10 lần</strong>: diode làm relay nhả chậm hơn một chút nhưng cứu cả mạch. Bộ có độ trễ chỉ đổi hai lần trên 14 mẫu, trong khi bộ một ngưỡng đổi tám lần. Mẫu cuối cùng ở 10000 ms cho nhiệt độ 30,1 độ muốn bật lại, nhưng lần tắt cách đó mới 2000 ms (dwell 3000 ms), nên relay giữ nguyên trạng thái tắt.</p>
<div class="callout ok"><p><strong>🔍 Bên trong chip.</strong> <code>Ctl</code> và <code>Deb</code> là biến trong SRAM của chip (UNO chỉ có 2 KB SRAM); mỗi cái chỉ vài chục byte nên rất rẻ. Phép <code>uint64_t</code> và <code>double</code> mới tốn: ATmega328P là chip 8 bit, không có lệnh chia phần cứng, nên phép chia 64 bit chạy bằng một thư viện phần mềm nặng cả Flash lẫn thời gian. Trong firmware thật, bạn giữ phép 64 bit chỗ cần (ở nơi gọi ít, như lúc khởi động) và dùng 32 bit khi miền giá trị cho phép. Chương 5 đi sâu vào bộ nhớ và thanh ghi.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ul>
<li><strong>Dãy E24:</strong> viết <code>e24_ceil</code> với dãy 24 giá trị (10 11 12 13 15 16 18 20 22 24 27 30 33 36 39 43 47 51 56 62 68 75 82 91) và cho biết ở cùng ca kiểm, con số LED nào đổi so với E12.</li>
<li><strong>Nhóm cổng:</strong> thêm vào <code>abs_errors</code> các giới hạn theo nhóm cổng ở chú thích 3 và 4 của bảng "DC Characteristics" (mục 28.2 của rev. 7810D, ở trạng thái ổn định, không phải xung ngắn). Hai chiều dòng có giới hạn khác nhau: <em>tổng dòng chìm vào</em> (IOL) không quá 100 mA ở mỗi nhóm trong ba nhóm (C0–C5; B0–B5 cùng D5–D7 và chân thạch anh; D0–D4), còn <em>tổng dòng nguồn ra</em> (IOH) không quá 150 mA ở mỗi nhóm trong hai nhóm (C0–C5 cùng D0–D4; B0–B5 cùng D5–D7 và chân thạch anh). Tự đối chiếu danh sách chân chính xác trong chú thích datasheet và ghi vào chú thích mã. Lưu ý giới hạn 40 mA mỗi chân và 200 mA cả chip vẫn áp dụng song song.</li>
<li><strong>Sưởi thay vì quạt:</strong> đảo chiều <code>ctl_step</code> (bật khi lạnh, tắt khi nóng) mà không viết lại từ đầu: gợi ý, thêm một cờ <code>invert</code> vào <code>Ctl</code>.</li>
<li><strong>Bản Node.js:</strong> viết <code>bom-check.mjs</code> đọc một mảng JSON các linh kiện (<code>{"name","v_mv","r_ohm"}</code>), gọi cùng công thức công suất và định mức, in bảng; đối chiếu với bản C. Đó là cách người làm backend IoT kiểm dữ liệu cấu hình thiết bị.</li>
</ul>

<h3>🛠 Mốc dự án 2 — Rà soát linh kiện của đề tài bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 2 vào <strong>đề tài bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, tiếp nối Mốc dự án 1 (ngân sách điện, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">bài 1.6</a>). Nếu bạn chưa đăng ký, hãy chọn ngay một trong mười đề tài hoặc tự đặt. Đề tài tự chọn làm theo các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Bảng linh kiện (BOM — bill of materials, danh sách vật tư)</strong> trong <code>docs/bom.md</code>: mỗi điện trở và tụ của đề tài một dòng gồm: vị trí trên sơ đồ, giá trị tính, <strong>giá trị E12 chọn</strong>, sai số, <strong>công suất định mức chọn</strong> (dự phòng gấp 2), và nguồn của con số (chương trình nào in ra). Điện trở kéo lên của nút bấm, điện trở LED, cầu chia áp ở Mốc 1: đều phải có mặt.</li>
<li><strong>Hàm thuần + kiểm thử:</strong> <code>firmware/parts.c</code> chứa các hàm bạn dùng (điện trở LED, E12, công suất, rà giới hạn…) lấy từ lời giải của bốn thử thách, và <code>test_parts.c</code> có <strong>ít nhất 6 test</strong> chạy xanh, gồm ít nhất một ca biên của <em>đề tài của bạn</em> (ví dụ LED của bạn có Vf khác). Dán output vào <code>docs/ket-qua-kiem-thu.txt</code>.</li>
<li><strong>Rà giới hạn tuyệt đối</strong> trong <code>docs/ra-soat-gioi-han.md</code>: lấy bảng "giá trị tối đa tuyệt đối" của chip (hoặc module) đề tài của bạn, ghi <strong>tên datasheet, mục và trang</strong>, trích ít nhất 5 giá trị (Vcc, điện áp chân, dòng một chân, tổng dòng, nhiệt độ…) và đặt cạnh từng giá trị con số trong thiết kế của bạn (dòng lớn nhất của từng LED, tổng dòng…). Số nào sát giới hạn thì ghi cách giảm.</li>
<li><strong>Nút bấm hoặc ngõ vào nhiễu:</strong> chọn bộ chống dội phần cứng (RC) hoặc phần mềm (<code>deb_step</code> với n phù hợp) hoặc cả hai; tính τ hoặc n và <strong>thời gian trễ</strong>, nêu điều kiện (cú nhấn ngắn nhất bạn cần bắt là bao lâu), dán output chương trình. Nếu đề tài không có nút bấm, làm tương tự cho một cảm biến nhiễu (lọc RC hoặc lọc phần mềm).</li>
<li><strong>Tải cảm ứng (cuộn dây, relay, động cơ):</strong> nếu đề tài có, ghi dòng của nó, vì sao cần mạch lái (<code>needs_driver</code>), diode dập xung đặt ở đâu và thời gian nhả (<code>release_us</code>); chỉ ra chân điều khiển đi qua module/transistor nào. Nếu không có tải cảm ứng, tính một ví dụ khác (LED nhiều màu, dải LED) và ghi rõ lý do.</li>
<li><strong>Chạy trên mô phỏng:</strong> dán một hàm của bạn vào sketch Wokwi, hoặc dựng mạch RC của bạn trên Falstad, và đối chiếu một con số với chương trình trên máy; lưu ảnh chụp hoặc sketch vào repo.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Viết bản trường hợp xấu nhất cho toàn bộ điện trở LED (nguồn ±5%, R ±5%, Vf ±0,2 V) và cho biết thiết kế còn đúng không.</li><li>Thêm ca kiểm cho nhiệt độ môi trường cao: dùng đường giảm định mức công suất của một điện trở trong datasheet của bạn và tìm nhiệt độ tối đa cho công suất thực tế.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở Mốc 2</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Điện trở cho từng màu LED (Vf mỗi màu khác nhau); nút bấm đi bộ có chống dội; rà tổng dòng khi nhiều đèn sáng cùng lúc so với 200 mA của chip.</td></tr>
<tr><td>Thang máy mini</td><td>Nút gọi tầng chống dội; động cơ hoặc servo qua mạch lái, diode dập xung cho cuộn; rà dòng khởi động so với mức chân.</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Bàn phím/nút chống dội; chốt khoá (cuộn) qua relay hoặc transistor + diode dập xung; điện trở LED báo mở/đóng.</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>Điện trở kéo lên cho đường truyền cảm biến (xem datasheet cảm biến); tụ lọc nguồn cảm biến; bảng giới hạn của cảm biến (điện áp nguồn, mức logic).</td></tr>
<tr><td>Nhà thông minh</td><td>Relay module cách ly cho tải; độ trễ + dwell cho bật/tắt theo nhiệt độ hoặc ánh sáng; tải 220 V CHỈ mô phỏng hoặc có người hướng dẫn.</td></tr>
<tr><td>Xe dò line</td><td>Điện trở cho LED hồng ngoại của cảm biến line; rà dòng cảm biến; động cơ qua mạch lái, diode dập xung.</td></tr>
<tr><td>Xe tránh vật cản</td><td>Mạch lái động cơ và diode; kiểm mức logic của chân echo cảm biến siêu âm với giới hạn điện áp chân (đọc datasheet); điện trở LED báo.</td></tr>
<tr><td>Robot hai bánh tự cân bằng <em>(khó — cắt nhỏ)</em></td><td>Chỉ làm rà giới hạn: dòng động cơ so với mạch lái, tụ lọc nguồn dự kiến, bảng giá trị tối đa của cảm biến quán tính.</td></tr>
<tr><td>Ô tô tự lái mini có camera <em>(khó — cắt nhỏ)</em></td><td>Tách nguồn máy tính nhúng và mạch động cơ; rà giới hạn chân giữa Raspberry Pi (3,3 V) và mạch 5 V; diode chống cắm ngược nguồn.</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Diode chống cắm ngược nguồn, tụ lọc nguồn cho ESP32 lúc phát Wi-Fi; nút reset chống dội; bảng giới hạn tuyệt đối của module (datasheet của hãng).</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê mọi điện trở, tụ, LED, cuộn dây của đề tài; làm đúng các yêu cầu chung.</td></tr>
</tbody></table>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Quạt tự động cho tủ mạng mini”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách mười đề tài gợi ý: nó chỉ cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Mọi số liệu là <strong>ví dụ với giả định</strong> (nguồn 5 V, LED đỏ Vf 2,0 V, LED xanh Vf 2,2 V, cuộn 5 V/70 Ω/100 mH, phần còn lại của board 15 mA). Tệp <code>05-mau-moc.c</code> là bốn lời giải nối nhau cộng một hàm <code>main</code>; dưới đây là <code>main</code> và output đã chạy thật.</p>
<pre><code class="language-c">int main(void) {
  puts("== Mốc 2 mẫu: Quạt tự động cho tủ mạng mini (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==");

  puts("-- 1. Điện trở: LED báo và điện trở kéo lên (nguồn 5 V) --");
  struct { const char *ten; uint32_t vf_mv, i_ua; } led[2] = { {"LED đỏ  (báo quạt chạy)", 2000, 10000}, {"LED xanh (báo có nguồn)", 2200, 10000} };
  for (int k = 0; k &lt; 2; k++) {
    uint32_t r = led_r_e12(5000, led[k].vf_mv, led[k].i_ua);
    uint32_t imin = led_i_min_ua(5000, led[k].vf_mv, r), imax = led_i_max_ua(5000, led[k].vf_mv, r);
    uint32_t p = p_uw(5000 - led[k].vf_mv, r);
    printf("%s: R = %u ohm, dòng %u..%u uA, P_R = %u uW -&gt; định mức nhỏ nhất %u uW&#92;n", led[k].ten, (unsigned)r, (unsigned)imin, (unsigned)imax, (unsigned)p, (unsigned)rating_uw(p));
  }
  uint32_t pull = band4_ohm(1, 0, 3);   // nâu-đen-cam = 10 kohm
  printf("điện trở kéo lên đọc từ vạch nâu-đen-cam = %u ohm: P = %u uW -&gt; định mức nhỏ nhất %u uW&#92;n", (unsigned)pull, (unsigned)p_uw(5000, pull), (unsigned)rating_uw(p_uw(5000, pull)));

  puts("-- 2. Tụ: nút bấm có điện trở kéo lên 10 kohm và tụ 100 nF --");
  uint32_t tau = tau_us(10000, 100);
  int first;
  printf("tau = %u us; nạp từ 0 tới ngưỡng 3000 mV (0,6 Vcc) mất %u us&#92;n", (unsigned)tau, (unsigned)charge_time_us(tau, 5000, 3000));
  printf("sau 2 tau điện áp trên tụ = %u mV&#92;n", (unsigned)v_at_mv(tau, 5000, 2 * tau));
  int c1 = press_changes(1, &amp;first);
  int c20 = press_changes(20, &amp;first);
  printf("chống dội phần mềm, mẫu 1 ms: n=1 -&gt; %d lần đổi; n=20 -&gt; %d lần đổi, ổn định ở mẫu thứ %d&#92;n", c1, c20, first);

  puts("-- 3. Cuộn dây: module relay (cuộn 5 V / 70 ohm, L = 100 mH) đóng quạt 12 V --");
  uint32_t ic = coil_ua(5000, 70);
  printf("dòng cuộn %u uA -&gt; cần mạch lái: %s&#92;n", (unsigned)ic, needs_driver(ic) ? "CÓ (dùng module relay có transistor + diode dập xung)" : "không");
  printf("nếu KHÔNG có diode và công tắc lý tưởng ngắt trong 10 us: xung %llu mV (mô hình lý tưởng)&#92;n", (unsigned long long)spike_mv(100000, ic, 10000));
  printf("có diode dập xung: dòng tắt từ 70000 xuống 17500 uA mất %u us&#92;n", (unsigned)release_us(100000, 70, 70000, 17500));
  uint32_t nv, cv; bool fin;
  run14(&amp;nv, &amp;cv, &amp;fin);
  printf("điều khiển quạt (bật &gt;= 30,0 độ, tắt &lt;= 28,0 độ, dwell 3 s) trên 14 mẫu giả: một ngưỡng đổi %u lần, có độ trễ + dwell đổi %u lần&#92;n", (unsigned)nv, (unsigned)cv);

  puts("-- 4. Rà soát giới hạn tuyệt đối (ATmega328P, datasheet 7810D mục 28.1) --");
  uint32_t pin_ua = led_i_max_ua(5000, 2000, 330);
  uint32_t total_ua = 2u * pin_ua + 2000u + 15000u;  // 2 LED + chân IN của module (giả định 2 mA) + phần còn lại của board (giả định 15 mA)
  printf("chân D8 (LED đỏ, dòng lớn nhất): %u uA; tổng dòng giả định: %u uA -&gt; mã lỗi %u&#92;n", (unsigned)pin_ua, (unsigned)total_ua, (unsigned)abs_errors(5000, 5000, pin_ua, total_ua));
  printf("nếu lỡ nối cuộn relay thẳng vào chân: mã lỗi %u (2 = ERR_PIN_I: dòng chân quá 40 mA)&#92;n", (unsigned)abs_errors(5000, 5000, ic, ic + 20000u));
  return 0;
}</code></pre>
<div class="out">== Mốc 2 mẫu: Quạt tự động cho tủ mạng mini (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==
-- 1. Điện trở: LED báo và điện trở kéo lên (nguồn 5 V) --
LED đỏ  (báo quạt chạy): R = 330 ohm, dòng 7359..11004 uA, P_R = 27272 uW -&gt; định mức nhỏ nhất 62500 uW
LED xanh (báo có nguồn): R = 330 ohm, dòng 6782..10366 uA, P_R = 23757 uW -&gt; định mức nhỏ nhất 62500 uW
điện trở kéo lên đọc từ vạch nâu-đen-cam = 10000 ohm: P = 2500 uW -&gt; định mức nhỏ nhất 62500 uW
-- 2. Tụ: nút bấm có điện trở kéo lên 10 kohm và tụ 100 nF --
tau = 1000 us; nạp từ 0 tới ngưỡng 3000 mV (0,6 Vcc) mất 916 us
sau 2 tau điện áp trên tụ = 4323 mV
chống dội phần mềm, mẫu 1 ms: n=1 -&gt; 5 lần đổi; n=20 -&gt; 1 lần đổi, ổn định ở mẫu thứ 27
-- 3. Cuộn dây: module relay (cuộn 5 V / 70 ohm, L = 100 mH) đóng quạt 12 V --
dòng cuộn 71428 uA -&gt; cần mạch lái: CÓ (dùng module relay có transistor + diode dập xung)
nếu KHÔNG có diode và công tắc lý tưởng ngắt trong 10 us: xung 714280 mV (mô hình lý tưởng)
có diode dập xung: dòng tắt từ 70000 xuống 17500 uA mất 1980 us
điều khiển quạt (bật &gt;= 30,0 độ, tắt &lt;= 28,0 độ, dwell 3 s) trên 14 mẫu giả: một ngưỡng đổi 8 lần, có độ trễ + dwell đổi 2 lần
-- 4. Rà soát giới hạn tuyệt đối (ATmega328P, datasheet 7810D mục 28.1) --
chân D8 (LED đỏ, dòng lớn nhất): 11004 uA; tổng dòng giả định: 39008 uA -&gt; mã lỗi 0
nếu lỡ nối cuộn relay thẳng vào chân: mã lỗi 2 (2 = ERR_PIN_I: dòng chân quá 40 mA)</div>
<p>Chú ý dòng cuối cùng: nối cuộn relay thẳng vào chân thì mã lỗi là 2 (<code>ERR_PIN_I</code>), nghĩa là bản thiết kế bị loại ngay ở bước rà soát, trước khi cắm bất cứ dây nào.</p>
<div class="callout danger"><p><strong>⚠ Điện 220 V, pin lithium, tĩnh điện, tải công suất.</strong> Điện lưới 220 V có thể gây chết người: Mốc 2 chỉ cần tính toán và mô phỏng; đóng cắt tải lưới chỉ dùng module relay cách ly và có người có chuyên môn hướng dẫn. Pin LiPo bị chập hoặc nạp sai có thể cháy. Trước khi sờ chip và mạch, chạm vào vật kim loại nối đất để xả tĩnh điện. Động cơ và cuộn relay không nối thẳng vào chân vi điều khiển.</p></div>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bốn thử thách xanh hết (17/17, 14/14, 17/17, 12/12) và <code>docs/ket-qua-kiem-thu.txt</code> có ≥ 6 test xanh của đề tài bạn</li><li>Mỗi con số trong <code>docs/bom.md</code> truy được về một dòng output của chương trình, và bảng rà giới hạn có tên datasheet, mục, trang</li><li>Một con số được đối chiếu thành công giữa chương trình và mô phỏng (có ảnh chụp hoặc sketch)</li></ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp output bốn thử thách xanh và ảnh chụp mô phỏng</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thử nghiệm, đều chạy trên trình duyệt. <em>Wokwi chạy dự án mới không cần đăng nhập</em> (chỉ lưu và chia sẻ mới cần tài khoản). Falstad không cần tài khoản. Tinkercad cần tài khoản miễn phí (không hướng dẫn tạo tài khoản ở đây).</p>
<h4>A. Wokwi: quạt tự động bằng chính hàm của lab</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — dự án Arduino UNO mới</a>. Thêm: một biến trở (Potentiometer), một nút bấm (Pushbutton), hai LED (đỏ và xanh lá) và hai điện trở 330 Ω (bấm nút dấu + để thêm linh kiện). Nối dây theo bảng:</p>
<table><thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân</th></tr></thead><tbody>
<tr><td>Biến trở · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
<tr><td>Biến trở · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Biến trở · SIG</td><td>⇒</td><td>Arduino UNO · A0</td></tr>
<tr><td>Điện trở 330 Ω (thứ nhất) · một đầu</td><td>⇒</td><td>Arduino UNO · chân 8</td></tr>
<tr><td>Điện trở 330 Ω (thứ nhất) · đầu kia</td><td>⇒</td><td>LED đỏ · anode (A)</td></tr>
<tr><td>LED đỏ · cathode (C)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Điện trở 330 Ω (thứ hai) · một đầu</td><td>⇒</td><td>Arduino UNO · chân 9</td></tr>
<tr><td>Điện trở 330 Ω (thứ hai) · đầu kia</td><td>⇒</td><td>LED xanh lá · anode (A)</td></tr>
<tr><td>LED xanh lá · cathode (C)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Nút bấm · một chân</td><td>⇒</td><td>Arduino UNO · chân 2</td></tr>
<tr><td>Nút bấm · chân phía đối diện</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
</tbody></table>
<p>Nếu bấm nút mà không thấy phản ứng, đổi sang một cặp chân khác phía của nút (nút 4 chân có hai chân nối sẵn với nhau bên trong). Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code> rồi bấm chạy (Play):</p>
<pre><code class="language-cpp">// Quạt tự động cho tủ mạng mini: núm vặn A0 thay cảm biến nhiệt độ, LED đỏ D8 thay quạt (qua relay), nút D2 ép quạt chạy
// deb_step và ctl_step Y HỆT 02b-loi-giai.c và 04b-loi-giai.c: cùng mã, khác chỗ chạy
#include &lt;stdint.h&gt;

typedef struct { uint8_t stable; uint8_t count; } Deb;
static int deb_step(Deb *d, uint8_t raw, uint8_t n_needed) {
  if (raw == d-&gt;stable) { d-&gt;count = 0; return 0; }
  if (++d-&gt;count &gt;= n_needed) { d-&gt;stable = raw; d-&gt;count = 0; return 1; }
  return 0;
}

typedef struct { bool on; uint32_t last_ms; uint32_t changes; int on_x10, off_x10; uint32_t dwell_ms; } Ctl;
static bool ctl_step(Ctl *c, int t_x10, uint32_t now_ms) {
  bool want = c-&gt;on;
  if (!c-&gt;on &amp;&amp; t_x10 &gt;= c-&gt;on_x10) want = true;
  if (c-&gt;on &amp;&amp; t_x10 &lt;= c-&gt;off_x10) want = false;
  if (want != c-&gt;on &amp;&amp; (uint32_t)(now_ms - c-&gt;last_ms) &gt;= c-&gt;dwell_ms) {
    c-&gt;on = want; c-&gt;last_ms = now_ms; c-&gt;changes++;
  }
  return c-&gt;on;
}

const uint8_t PIN_BTN = 2, PIN_LED_FAN = 8, PIN_LED_PWR = 9;
Deb btn = {1, 0};                       // nhàn rỗi ở HIGH nhờ INPUT_PULLUP
Ctl ctl = {false, 0, 0, 300, 280, 3000}; // bật &gt;= 30,0 độ, tắt &lt;= 28,0 độ, dwell 3 s
bool force_on = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_BTN, INPUT_PULLUP);       // điện trở kéo lên bên trong chip, khỏi cần R ngoài
  pinMode(PIN_LED_FAN, OUTPUT);
  pinMode(PIN_LED_PWR, OUTPUT);
  digitalWrite(PIN_LED_PWR, HIGH);      // LED xanh: báo có nguồn
}

void loop() {
  static uint32_t last_sample_ms = 0, last_report_ms = 0;
  uint32_t now = millis();

  if (now != last_sample_ms) {          // đúng một mẫu cho mỗi mili giây
    last_sample_ms = now;
    if (deb_step(&amp;btn, digitalRead(PIN_BTN), 20) &amp;&amp; btn.stable == 0) force_on = !force_on;   // chỉ tính lúc nhấn xuống
  }

  if ((uint32_t)(now - last_report_ms) &gt;= 500) {   // 0,5 s đọc nhiệt độ một lần
    last_report_ms = now;
    int t_x10 = 200 + (int)((long)analogRead(A0) * 200L / 1023L);   // 20,0 .. 40,0 độ
    bool auto_on = ctl_step(&amp;ctl, t_x10, now);
    digitalWrite(PIN_LED_FAN, (auto_on || force_on) ? HIGH : LOW);
    Serial.print("T=");
    Serial.print(t_x10 / 10);
    Serial.print('.');
    Serial.print(t_x10 % 10);
    Serial.print(" C  auto=");
    Serial.print(auto_on ? 1 : 0);
    Serial.print("  force=");
    Serial.print(force_on ? 1 : 0);
    Serial.print("  changes=");
    Serial.println(ctl.changes);
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt <code>deb_step</code> trong <code>02b-loi-giai.c</code> và <code>ctl_step</code> trong <code>04b-loi-giai.c</code> ở trên, cùng mã, khác chỗ chạy.) <strong>Bạn sẽ thấy:</strong> Serial Monitor in mỗi 0,5 giây một dòng dạng <code>T=… C  auto=…  force=…  changes=…</code>. Xoay núm vặn giữa chừng: nhiệt độ hiện cỡ 30 độ. Xoay hết về phía 5 V (40,0 độ): sau khi qua mốc 3 giây kể từ lúc chạy (dwell chưa cho đổi sớm hơn), <code>auto</code> thành 1, LED đỏ sáng, <code>changes=1</code>. Xoay xuống khoảng 29: LED đỏ <em>vẫn sáng</em>; chỉ xuống dưới 28,0 độ (và đã qua ít nhất 3 giây từ lần đổi trước) mới tắt: đó là độ trễ. Bấm nút: <code>force</code> đổi 0 và 1 mỗi lần bấm, LED đỏ sáng bất kể nhiệt độ. Nút mô phỏng thường không dội nên bạn khó thấy khác biệt khi đổi n từ 20 xuống 1, đúng như bài 2.2 đã nói; bộ lọc chỉ lộ giá trị trên nút thật. LED xanh luôn sáng (báo có nguồn). Núm vặn chỉ mô phỏng điện áp ở chân A0, không phải cảm biến nhiệt thật.</p>
<h4>B. Falstad: đường nạp RC của nút bấm</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Dựng giống bài 2.2: nguồn sóng vuông 0 ↔ 5 V tần số 100 Hz (đặt Max Voltage = 2,5 V và DC Offset = 2,5 V nếu nguồn mặc định dao động quanh 0), điện trở 10 kΩ nối từ nguồn tới nút VC, tụ 100 nF nối từ VC xuống đất. Chuột phải vào dây tại VC ⇒ "View in Scope" để xem đồ thị. <strong>Bạn sẽ thấy:</strong> sau mỗi cạnh lên của nguồn, VC cong lên dần: cỡ 0,9 ms sau cạnh lên nó chạm 3 V (0,6 Vcc); con số này là <code>charge_time_us(1000, 5000, 3000) = 916</code> của thử thách 2. Đổi tụ thành 1 µF: τ = 10 ms, đường cong không kịp lên trong nửa chu kỳ 5 ms nên trông như sóng tam giác mềm. Tên mục menu và cách xem đồ thị có thể khác chút giữa các phiên bản.</p>
<h4>C. Tinkercad Circuits (tuỳ chọn, bám lab trường)</h4>
<p>Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Lắp: Arduino UNO chân 8 ⇒ điện trở 330 Ω ⇒ LED ⇒ GND; thêm đồng hồ vạn năng (multimeter) ở chế độ đo dòng mắc nối tiếp. Chương trình tính dòng danh định của mạch này là cỡ 9,1 mA cho LED đỏ Vf = 2,0 V khi dùng 330 Ω và nguồn 5 V (công thức (5,0 − 2,0) ÷ 330). Tinkercad dùng mô hình LED riêng nên số đo có thể lệch vài phần mười mA, đó là bình thường: nhờ vậy bạn thấy rõ vì sao bộ kiểm "trường hợp xấu nhất" của thử thách 3 cho cả một khoảng chứ không phải một con số duy nhất.</p>

<h3>Hai vụ việc thật để nhớ: tràn số và đơn vị</h3>
<p><strong>Ariane 5, chuyến bay 501, ngày 4/6/1996.</strong> Phần mềm dẫn đường quán tính đổi một số thực 64 bit thành số nguyên 16 bit có dấu; giá trị vượt phạm vi của số 16 bit nên gây lỗi tràn, và tên lửa tự huỷ (hội đồng điều tra của ESA công bố báo cáo, xem link-card bên dưới). Trong lab này, hàm <code>p_uw</code> ép sang 64 bit trước khi nhân và <code>led_i_min_ua</code> chặn kết quả âm: cùng một bài học "kiểm biên trước khi tin con số". <strong>Mars Climate Orbiter (1999)</strong> mất vì một bên tính theo đơn vị Anh và một bên theo đơn vị mét (trang của NASA: <a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">science.nasa.gov</a>): vì vậy mọi biến của lab có đơn vị trong tên (<code>_mv</code>, <code>_ua</code>, <code>_us</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin kết quả vì "chạy được".</strong> Hàm không bị lỗi không có nghĩa là đúng. Nếu bạn quên ép 64 bit, ca kiểm nhỏ vẫn xanh và chỉ lỗi ở số lớn; nếu quên chặn âm, LED xanh dương trên 3,3 V ra một số khổng lồ do số không dấu "tràn ngược". Vì vậy bộ kiểm thử cố ý có ca biên và ca xấu nhất, không chỉ ca bình thường.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review sơ đồ nguyên lý (design review).</strong> Trước khi đặt mạch in, nhóm ngồi cùng nhau duyệt từng linh kiện: giá trị E12, công suất, điện áp định mức của tụ, dòng của mỗi chân, và đối chiếu với bảng giá trị tối đa tuyệt đối trong datasheet. Câu hỏi quen thuộc: "chân này đang chịu bao nhiêu mA khi mọi LED sáng?".</li>
<li><strong>Phân tích trường hợp xấu nhất (worst-case analysis).</strong> Điện trở sai số, nguồn lệch, nhiệt độ cao: tính dòng nhỏ nhất và lớn nhất như hàm <code>led_i_min_ua</code> và <code>led_i_max_ua</code>. Thiết kế phải chạy được ở cả hai đầu.</li>
<li><strong>Bảng linh kiện (BOM) có kiểm soát.</strong> Mỗi dòng ghi mã linh kiện, giá trị, sai số, định mức; bộ phận mua hàng so với kho. Thay linh kiện (vì thiếu hàng) phải qua kiểm tra lại các hàng định mức, như bạn đã làm ở bài 2.5.</li>
<li><strong>Kiểm thử hàm thuần trên máy tính.</strong> Các hàm tính toán và máy trạng thái (như <code>ctl_step</code>, <code>deb_step</code>) được kiểm đơn vị trên máy (xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>), rồi mới nạp vào chip. Quy tắc MISRA C (bộ quy tắc viết C an toàn dùng nhiều trong ô tô) khuyến khích kiểu số có kích thước rõ như <code>uint32_t</code> và tránh phép toán có thể tràn.</li>
<li><strong>Bring-up (cấp điện lần đầu) có giới hạn dòng.</strong> Bo mới cắm vào nguồn phòng lab đặt giới hạn dòng thấp; đo từng đường nguồn trước khi gắn chip, để một con điện trở sai hay một diode ngược chỉ làm nguồn tự ngắt chứ không cháy bo.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Nối LED vào chân 3,3 V của ESP32, làm sao chọn điện trở?"</strong><br /><em>Trả lời ngắn:</em> (Vcc − Vf) ÷ I, làm tròn lên giá trị chuẩn; kiểm trường hợp xấu nhất (nguồn thấp, Vf cao, R lệch) để LED không tắt hẳn; kiểm dòng không vượt mức chân; LED xanh dương/trắng có Vf cao nên trên 3,3 V dư điện áp rất ít.</li>
<li><strong>"Nút bấm đếm hai lần khi bấm một lần, bạn xử lý thế nào?"</strong><br /><em>Trả lời ngắn:</em> Đó là dội tiếp điểm. Cách 1: tụ + điện trở (τ lớn hơn khoảng dội) hoặc cổng Schmitt; cách 2: phần mềm, đọc mỗi mili-giây và chỉ đổi khi n lần liên tiếp giống nhau, hoặc bỏ qua lần đổi trong khoảng thời gian ngắn. Cái giá là độ trễ; lọc quá mạnh thì mất cú nhấn ngắn.</li>
<li><strong>"Vì sao relay cần diode song song với cuộn và vì sao không nối thẳng vào chân vi điều khiển?"</strong><br /><em>Trả lời ngắn:</em> Cuộn dây chống lại sự đổi dòng nên khi ngắt sinh xung điện áp ngược lớn; diode cho dòng chạy vòng và dập xung. Chân chỉ chịu được cỡ 20 mA mục tiêu thiết kế (40 mA tối đa tuyệt đối trên ATmega328P) mà cuộn thường cần cả chục tới trăm mA, nên cần transistor/MOSFET hoặc module relay.</li>
</ol>

<h3>Kiến thức liên quan: nối sang bài khác</h3>
<ul>
<li>Transistor làm công tắc và tính điện trở nền: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">bài 3.3</a>; MOSFET đóng ngắt tải lớn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>.</li>
<li>Chân GPIO, dòng tối đa và thanh ghi DDR/PORT: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>.</li>
<li>Tải lớn, relay cách ly, SSR và tải 220 V đúng an toàn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>; kiểm thử firmware trên máy: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>.</li>
<li>Kiểm tra chương 2 (8 câu): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-7-quiz">bài 2.7</a>.</li>
<li>Mạch kiểu "dựng trên mô phỏng rồi mới hàn": <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">bài 4.3</a>. Gỡ lỗi có phương pháp (khi tính đúng mà mạch vẫn sai): <a href="/courses/debug-co-phuong-phap">khoá Gỡ lỗi có phương pháp</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>chay/emb-2-6-lab/</code>, lưu <code>01-khoi-dau.c</code>, biên dịch, chạy và ghi lại số đỏ. Sửa từng hàm cho tới khi có <code>17/17</code>.</li>
<li>Làm tương tự với <code>02-khoi-dau.c</code>, <code>03-khoi-dau.c</code>, <code>04-khoi-dau.c</code>, rồi đối chiếu với <code>0Nb-loi-giai.c</code>.</li>
<li>Chạy <code>06-vet-chong-doi.c</code>; đổi n từ 5 xuống 1 rồi lên 8 và ghi mẫu thứ mấy <code>stable</code> đổi.</li>
<li>Trên Wokwi, dán <code>07-wokwi-quat.ino</code>, nối dây theo bảng, xoay núm qua 28 và 30 độ rồi đếm <code>changes</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) bốn tệp lời giải in đúng dòng cuối <code>kết quả: 17/17 xanh, 0 đỏ</code>, <code>14/14</code>, <code>17/17</code>, <code>12/12</code>; (2) bản <code>06-vet-chong-doi.c</code> với n = 5 in <code>&lt;== stable đổi</code> ở mẫu thứ 12; (3) Serial Monitor trên Wokwi cho thấy <code>changes</code> không tăng khi núm dao động trong khoảng 28,0 tới 30,0 độ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Red–green testing (kiểm thử đỏ rồi xanh)</span><span class="v">Chạy test khi hàm còn rỗng thấy đỏ, sửa tới khi xanh; chứng minh test có khả năng bắt lỗi.</span></div>
  <div class="kv"><span class="k">E12 / E24 (dãy giá trị chuẩn)</span><span class="v">Các giá trị điện trở bán sẵn: 12 hoặc 24 giá trị mỗi thập phân, cách nhau đều theo tỉ lệ.</span></div>
  <div class="kv"><span class="k">Derating (dự phòng định mức)</span><span class="v">Chọn linh kiện chịu gấp 2 lần mức tính ra (ví dụ công suất điện trở).</span></div>
  <div class="kv"><span class="k">Worst-case analysis (phân tích trường hợp xấu nhất)</span><span class="v">Tính ở các góc sai số của mọi thông số cùng lúc để thiết kế chạy được ở cả hai đầu.</span></div>
  <div class="kv"><span class="k">Absolute maximum ratings (giá trị tối đa tuyệt đối)</span><span class="v">Giới hạn mà vượt là có thể hỏng chip; không phải mức vận hành bình thường.</span></div>
  <div class="kv"><span class="k">Debounce (chống dội)</span><span class="v">Lọc để một lần nhấn chỉ tính một lần, bằng tụ hoặc bằng phần mềm.</span></div>
  <div class="kv"><span class="k">Hysteresis / dwell time (độ trễ / thời gian tối thiểu giữa hai lần đổi)</span><span class="v">Ngưỡng bật khác ngưỡng tắt; và cấm đổi lại quá nhanh.</span></div>
  <div class="kv"><span class="k">BOM — bill of materials (bảng vật tư)</span><span class="v">Danh sách mọi linh kiện: mã, giá trị, sai số, định mức, số lượng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cả bốn thử thách đều là phép tính của chương 2 viết thành hàm C có kiểm thử: thấy đỏ trước, xanh sau.</li>
<li>Điện trở LED làm tròn lên dãy E12 và kiểm dòng trong trường hợp xấu nhất; công suất chọn gấp đôi giá trị tính.</li>
<li>Bộ lọc cho nút bấm (RC hoặc đếm liên tiếp) phải dài hơn khoảng dội nhưng ngắn hơn cú nhấn ngắn nhất.</li>
<li>Cuộn dây và relay cần mạch lái và diode dập xung; điều khiển có độ trễ + dwell chặn relay đóng ngắt liên tục.</li>
<li>Bảng giá trị tối đa tuyệt đối của datasheet là vạch đỏ: rà nó trước khi cắm dây, kể cả giới hạn tổng của cả chip.</li>
<li>Mốc dự án 2 là bảng linh kiện + hàm thuần có test + rà giới hạn + một con số khớp giữa chương trình và mô phỏng.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel/Microchip)</span><span class="lc-sub">Mục 28.1 (giá trị tối đa tuyệt đối) và 28.2 (đặc tính một chiều): nơi bạn kiểm lại mọi giới hạn mà lab dùng.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch quạt tự động và xem Serial Monitor; chạy dự án mới không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch tương tự trên trình duyệt, không cần tài khoản: xem đường nạp RC và dòng cuộn dây.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Light-Emitting Diodes (LEDs)</span><span class="lc-sub">Điện áp thuận, dòng LED và điện trở hạn dòng, kèm hình minh hoạ.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Diode một chiều, sụt áp thuận, diode dập xung: ôn lại phần cuộn dây và relay.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — báo cáo điều tra Ariane 501</span><span class="lc-sub">Vụ việc thật về lỗi tràn số khi đổi kiểu dữ liệu: vì sao mọi phép tính cần kiểm biên.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Tài liệu chính thức của board ở lab IOT102: chân, nguồn, thông số.</span></span>
</a>

</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "emb-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 2: sai số điện trở, hằng số RC, tụ bypass, diode dập xung, mạch lái relay, điện trở LED, diode chống cắm ngược và giới hạn trong datasheet.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Quiz</span>
<h2>Check what stuck: from the colour bands to the datasheet red line, in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 2: a resistor tolerance, the RC time constant, a bypass capacitor, a flyback diode, a relay driver, an LED resistor, a reverse-polarity diode and a datasheet limit. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a 4-band resistor and say the range its real value may fall in (lesson 2.1).</li>
<li>I can compute τ = R × C and say what voltage the capacitor has after one τ (63 %), three τ (95 %) and five τ (99 %, treat as full) (lesson 2.2).</li>
<li>I know why the 100 nF capacitor must sit right next to the chip's supply pin (lesson 2.2).</li>
<li>I can place a flyback diode across a relay coil the right way round, and size the base resistor of its driver transistor (lesson 2.3).</li>
<li>I can pick an LED resistor from the E12 series for a given supply, and I know when a series diode costs too much voltage (lesson 2.4).</li>
<li>I can check a design against the absolute maximum ratings of a datasheet, including the worst case of the tolerances (lesson 2.5).</li>
<li>I can write the voltage divider Uout = Vin × R2 ÷ (R1 + R2) and redo question 8 by hand (lesson 2.5).</li>
</ul>
<div class="callout ok"><strong>Quick review — divider and worst case.</strong> Uout = Vin × R2 ÷ (R1 + R2). For the <em>lowest</em> output take the lowest Vin, the lowest R2 and the highest R1; for the <em>highest</em> output take the highest Vin, the highest R2 and the lowest R1. Example (R1 = 10 kΩ, R2 = 4.7 kΩ, ±5 %, 12 V ±10 %): minimum = 10.8 × 4 465 ÷ (10 500 + 4 465) = 3.22 V; maximum = 13.2 × 4 935 ÷ (9 500 + 4 935) = 4.51 V. Both limits must pass: above 3.0 V to read HIGH, below 5.5 V to be safe. For a capacitor charged through a resistor: after 1 τ it is at 63 %, after 3 τ at 95 %, after 5 τ at 99.3 %, which is the usual rule for "full".</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking only the nominal value.</strong> A divider that gives 4.86 V on paper looks safe for a 5.5 V pin, yet with ±5 % resistors and a ±10 % source it can reach 5.66 V. Every part has a tolerance, so test the two extreme cases, not just the middle one. The same habit saves you with LED currents and with diode drops.</p></div>
<div class="callout danger">Mains electricity (220 V) is never a practice target. Do not touch it without a qualified person next to you; use an isolated relay module or only simulate it. Never hang a relay coil or a motor straight on a microcontroller pin. Every question here stays at 3.3 V, 5 V or 12 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Resistors</span><span class="lz-d">Colour bands, tolerance, E12 series, power rating.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Capacitors</span><span class="lz-d">τ = R × C, 63 % after one τ, bypass next to the pin.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Coils and relays</span><span class="lz-d">Voltage spike on switch-off, flyback diode, base resistor.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Diodes and LEDs</span><span class="lz-d">Forward voltage, LED resistor, reverse-polarity guard.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Datasheets</span><span class="lz-d">Absolute maximum ratings, pinout, worst-case checks.</span></div>
</div>
<h3>🔌 Simulate it: see questions 2 and 4 with your own eyes</h3>
<div class="callout ok"><ol>
<li>Open the Falstad simulator. Place a 5 V DC voltage source, a switch, a 10 kΩ resistor and a 100 nF capacitor to ground (double-click a part to change its value).</li>
<li>Right-click the capacitor and choose "View in Scope". Close the switch: the trace climbs and reaches about 3.16 V after 1 ms (one τ) and about 4.75 V after 3 ms (three τ). That is question 2.</li>
<li>Now build the relay: a 5 V source, a 70 Ω resistor in series with a 100 mH inductor (the coil), and a switch from the coil to ground (the low side, like the transistor). Show the voltage at the switch node on the scope.</li>
<li>Close the switch for a moment, then open it. Without a diode the node shows a huge spike (the simulator may clip it). Now add a diode across the coil with its cathode on the +5 V side and repeat: the node peaks just above 5 V, about 5.7 V. Turn the diode round and watch the supply get shorted. That is question 4.</li>
</ol><p><strong>Done when:</strong> you can say the capacitor voltage at 1 ms from the scope, and show two traces of the switch node, with and without the diode.</p></div>
<h3>🏭 At the company</h3>
<div class="note-ct">Before a board goes to a PCB factory, the schematic goes through a design review, and the reviewer checks every part against the worst case, not the nominal value: resistor tolerance, supply tolerance, the absolute maximum ratings of every pin, a bypass capacitor next to every supply pin, a flyback diode on every coil. Fixing a mistake on paper costs a coffee; fixing it after fifty boards are made costs a new batch. Two typical stories: a product that runs for weeks on the bench but resets at random in the field because the 100 nF capacitor was far from the chip, and a 12 V sensor line wired straight to a 3.3 V GPIO that damaged the pin on the first power-up.</div>
<h3>🎤 The interviewer will ask</h3>
<ol>
<li><strong>Why must the 100 nF capacitor sit right next to the supply pin?</strong> The chip draws very fast current pulses; the trace between capacitor and pin has inductance, which holds the voltage back during each pulse, so the supply at the pin swings. The shorter the trace, the smaller the swing.</li>
<li><strong>How do you place a flyback diode?</strong> Across the coil, cathode (the stripe) towards the +5 V side, anode towards the transistor. It does nothing in normal operation and carries the coil current when the transistor switches off.</li>
<li><strong>A 12 V signal must go to a 5 V pin. How do you check the divider?</strong> Calculate the minimum and maximum output with the tolerances of the source and of both resistors, then compare with the HIGH threshold and the absolute maximum rating.</li>
</ol>
<p>To check the numbers behind the questions, compile and run <code>chay/emb-2-7-quiz/01-dap-an.c</code> (a plain C program: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). A few real lines from its output:</p>
<div class="out">== Q2: nap tu 100 nF qua 10 kohm tu 5 V ==
tau = R x C = 1.0 ms
sau 1 tau: 3.161 V ; sau 3 tau: 4.751 V (95.0 % cua 5 V)
sau 5 tau: 4.966 V (99.3 % cua 5 V) -> coi nhu day
== Q3: tu bypass 100 nF, chip 16 MHz hut xung 20 mA x 5 ns ==
khong tu:          dao dong = 0.863 V
tu sat chan (2 nH): dao dong = 0.180 V
tu xa chan (20 nH): dao dong = 1.814 V
tan so rieng day-chip 1/(2*pi*sqrt(L2*CB)): 2 nH -> 356 MHz ; 20 nH -> 113 MHz
== Q6: LED do (Vf 2.0 V gia dinh) tu 3.3 V, muc tieu 10 mA ==
R =  150 ohm -> I =  8.67 mA</div>
<p>These are examples with the assumptions stated in each question. Practice tools: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-6-lab">lab 2.6</a> for the code, and the simulators below for the circuits. Chapter 3 starts with <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">lesson 3.1 — Silicon, doping, n-type and p-type</a>.</p>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad circuit simulator</span><span class="lc-sub">Build 10 kΩ + 100 nF from 5 V and watch the capacitor voltage reach 3.16 V after 1 ms (question 2).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new ESP32 project (3.3 V)</span><span class="lc-sub">Wire a 3.3 V pin, a 150 Ω resistor and a red LED and compare it with the same LED on 330 Ω, as in question 6. It runs without signing in.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/resistors" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Resistors</span><span class="lc-sub">Re-read the colour bands and tolerance before question 1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ vạch màu tới vạch đỏ của datasheet trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 2: sai số điện trở, hằng số thời gian RC, tụ bypass (tụ lọc nguồn), diode dập xung (flyback), mạch lái relay, điện trở cho LED, diode chống cắm ngược và giới hạn trong datasheet (bảng thông số hãng chip). Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được điện trở 4 vạch và nói được khoảng giá trị thật của nó (bài 2.1).</li>
<li>Tôi tính được τ = R × C và nói được tụ có bao nhiêu vôn sau một τ (63 %), ba τ (95 %) và năm τ (99 %, coi như đầy) (bài 2.2).</li>
<li>Tôi biết vì sao tụ 100 nF phải đặt sát chân nguồn của chip (bài 2.2).</li>
<li>Tôi đặt đúng chiều diode dập xung song song với cuộn relay, và tính được điện trở nền (base) cho transistor lái nó (bài 2.3).</li>
<li>Tôi chọn được điện trở cho LED từ dãy E12 theo nguồn cho trước, và biết khi nào diode nối tiếp "ăn" mất quá nhiều điện áp (bài 2.4).</li>
<li>Tôi kiểm được một thiết kế với bảng thông số tuyệt đối tối đa của datasheet, kể cả trường hợp xấu nhất của các sai số (bài 2.5).</li>
<li>Tôi viết được công thức cầu chia áp Uout = Vin × R2 ÷ (R1 + R2) và tự làm lại câu 8 bằng tay (bài 2.5).</li>
</ul>
<div class="callout ok"><strong>Ôn nhanh — cầu chia áp và trường hợp xấu nhất.</strong> Uout = Vin × R2 ÷ (R1 + R2). Muốn ra điện áp THẤP nhất thì lấy Vin thấp nhất, R2 thấp nhất và R1 cao nhất; muốn ra điện áp CAO nhất thì lấy Vin cao nhất, R2 cao nhất và R1 thấp nhất. Ví dụ (R1 = 10 kΩ, R2 = 4,7 kΩ, ±5 %, 12 V ±10 %): thấp nhất = 10,8 × 4 465 ÷ (10 500 + 4 465) = 3,22 V; cao nhất = 13,2 × 4 935 ÷ (9 500 + 4 935) = 4,51 V. Cả hai giới hạn phải đạt: trên 3,0 V để đọc là HIGH, dưới 5,5 V để an toàn. Với tụ nạp qua điện trở: sau 1 τ được 63 %, sau 3 τ được 95 %, sau 5 τ được 99,3 %, và 5 τ là quy ước thông dụng cho "coi như đầy".</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ kiểm giá trị danh định.</strong> Một cầu chia áp cho 4,86 V trên giấy trông an toàn với chân chịu 5,5 V, nhưng với điện trở ±5 % và nguồn ±10 % nó có thể lên 5,66 V. Mỗi linh kiện đều có sai số, nên hãy thử hai trường hợp CỰC ĐOAN, không chỉ trường hợp ở giữa. Thói quen này cũng cứu bạn ở dòng điện LED và sụt áp trên diode.</p></div>
<div class="callout danger">Điện lưới 220 V không bao giờ là đối tượng để tập. Không tự đụng khi chưa có người có chuyên môn đứng cạnh; dùng module relay cách ly hoặc chỉ mô phỏng. Không bao giờ treo cuộn relay hay động cơ thẳng vào chân vi điều khiển. Mọi câu hỏi ở đây chỉ dùng 3,3 V, 5 V hoặc 12 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Điện trở</span><span class="lz-d">Vạch màu, sai số, dãy E12, công suất định mức.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Tụ điện</span><span class="lz-d">τ = R × C, 63 % sau một τ, tụ bypass sát chân.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Cuộn cảm và relay</span><span class="lz-d">Xung điện áp khi ngắt, diode dập xung, điện trở nền.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Diode và LED</span><span class="lz-d">Điện áp thuận, điện trở LED, diode chống cắm ngược.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Datasheet</span><span class="lz-d">Thông số tuyệt đối tối đa, sơ đồ chân, kiểm trường hợp xấu nhất.</span></div>
</div>
<h3>🔌 Mô phỏng: tận mắt xem câu 2 và câu 4</h3>
<div class="callout ok"><ol>
<li>Mở trình mô phỏng Falstad. Đặt một nguồn DC 5 V, một công tắc, một điện trở 10 kΩ và một tụ 100 nF nối xuống GND (bấm đúp vào linh kiện để đổi giá trị).</li>
<li>Bấm chuột phải vào tụ và chọn "View in Scope". Đóng công tắc: đồ thị đi lên và đạt khoảng 3,16 V sau 1 ms (một τ) và khoảng 4,75 V sau 3 ms (ba τ). Đó là câu 2.</li>
<li>Giờ dựng mạch relay: nguồn 5 V, một điện trở 70 Ω nối tiếp với cuộn cảm 100 mH (chính là cuộn relay), và một công tắc từ cuộn dây xuống GND (phía thấp, giống transistor). Cho oscilloscope hiện điện áp tại nút công tắc.</li>
<li>Đóng công tắc một lúc rồi mở ra. Khi chưa có diode, nút công tắc hiện một xung điện áp rất lớn (trình mô phỏng có thể cắt bớt). Giờ thêm diode song song cuộn dây, cathode về phía +5 V, rồi làm lại: nút chỉ lên quá 5 V một chút, khoảng 5,7 V. Thử quay ngược diode và xem nguồn bị chập. Đó là câu 4.</li>
</ol><p><strong>Đạt khi:</strong> bạn đọc được điện áp tụ tại 1 ms từ oscilloscope, và cho xem được hai đồ thị của nút công tắc, có và không có diode.</p></div>
<h3>🏭 Ở công ty</h3>
<div class="note-ct">Trước khi gửi board đi nhà máy gia công PCB, sơ đồ nguyên lý phải qua buổi review thiết kế, và người review kiểm từng linh kiện theo trường hợp xấu nhất, không phải giá trị danh định: sai số điện trở, sai số nguồn, thông số tuyệt đối tối đa của từng chân, tụ bypass sát từng chân nguồn, diode dập xung trên mọi cuộn dây. Sửa lỗi trên giấy tốn một ly cà phê; sửa sau khi đã làm năm mươi board thì tốn cả một lô mới. Hai chuyện điển hình: sản phẩm chạy cả tuần trên bàn thử nhưng ngoài hiện trường lại tự reset ngẫu nhiên vì tụ 100 nF đặt xa chip, và một dây cảm biến 12 V nối thẳng vào chân GPIO 3,3 V làm hỏng chân ngay lần cấp nguồn đầu tiên.</div>
<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Vì sao tụ 100 nF phải đặt sát chân nguồn?</strong> Chip hút các xung dòng rất nhanh; đoạn dây giữa tụ và chân có điện cảm, nó cản điện áp bám theo trong mỗi xung nên điện áp nguồn tại chân dao động. Dây càng ngắn thì dao động càng nhỏ.</li>
<li><strong>Đặt diode dập xung thế nào?</strong> Song song với cuộn dây, cathode (đầu có vạch) về phía +5 V, anode về phía transistor. Lúc chạy bình thường nó không làm gì, và nó dẫn dòng cuộn dây khi transistor ngắt.</li>
<li><strong>Tín hiệu 12 V phải vào chân 5 V. Bạn kiểm cầu chia áp thế nào?</strong> Tính điện áp ra nhỏ nhất và lớn nhất với sai số của nguồn và của cả hai điện trở, rồi so với ngưỡng HIGH và thông số tuyệt đối tối đa.</li>
</ol>
<p>Muốn kiểm các con số đằng sau câu hỏi, hãy biên dịch và chạy <code>chay/emb-2-7-quiz/01-dap-an.c</code> (chương trình C thuần: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). Vài dòng thật trong output của nó:</p>
<div class="out">== Q2: nap tu 100 nF qua 10 kohm tu 5 V ==
tau = R x C = 1.0 ms
sau 1 tau: 3.161 V ; sau 3 tau: 4.751 V (95.0 % cua 5 V)
sau 5 tau: 4.966 V (99.3 % cua 5 V) -> coi nhu day
== Q3: tu bypass 100 nF, chip 16 MHz hut xung 20 mA x 5 ns ==
khong tu:          dao dong = 0.863 V
tu sat chan (2 nH): dao dong = 0.180 V
tu xa chan (20 nH): dao dong = 1.814 V
tan so rieng day-chip 1/(2*pi*sqrt(L2*CB)): 2 nH -> 356 MHz ; 20 nH -> 113 MHz
== Q6: LED do (Vf 2.0 V gia dinh) tu 3.3 V, muc tieu 10 mA ==
R =  150 ohm -> I =  8.67 mA</div>
<p>Đây là các ví dụ với giả định ghi rõ trong từng câu hỏi. Công cụ để tự thử: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-6-lab">lab 2.6</a> cho phần mã, và các trình mô phỏng bên dưới cho mạch. Chương 3 mở đầu bằng <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">bài 3.1 — Silic, pha tạp, bán dẫn loại n và loại p</a>.</p>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Trình mô phỏng mạch Falstad</span><span class="lc-sub">Dựng 10 kΩ + 100 nF từ nguồn 5 V và xem điện áp tụ đạt 3,16 V sau 1 ms (câu 2).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án ESP32 mới (3,3 V)</span><span class="lc-sub">Nối một chân 3,3 V, điện trở 150 Ω và LED đỏ, rồi so với cùng LED đó qua 330 Ω, đúng như câu 6. Chạy không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/resistors" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Resistors (điện trở)</span><span class="lc-sub">Đọc lại vạch màu và sai số trước khi làm câu 1.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A 4-band resistor reads brown, black, orange, gold (gold on the right end). You need a pull-up whose real value is guaranteed. Between which two values can this resistor actually measure?|||Một điện trở 4 vạch đọc là nâu, đen, cam, nhũ vàng (nhũ vàng ở đầu bên phải). Bạn cần biết giá trị THẬT của nó nằm trong khoảng nào. Nó có thể đo ra giá trị nào trong khoảng hai số sau?",
            "options": [
              "Exactly 10 000 Ω, a printed value never moves|||Đúng 10 000 Ω, giá trị in trên vỏ không bao giờ lệch",
              "9 500 Ω to 10 500 Ω (10 kΩ, ±5 %)|||9 500 Ω tới 10 500 Ω (10 kΩ, ±5 %)",
              "9 000 Ω to 11 000 Ω (10 kΩ, ±10 %)|||9 000 Ω tới 11 000 Ω (10 kΩ, ±10 %)",
              "950 Ω to 1 050 Ω (1 kΩ, ±5 %)|||950 Ω tới 1 050 Ω (1 kΩ, ±5 %)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 2.1). Brown 1, black 0, orange ×1 000 gives 10 kΩ, and gold means ±5 %, so 10 000 × 0.95 = 9 500 and 10 000 × 1.05 = 10 500 (run 01-dap-an, Q1). The tempting answer A forgets tolerance: every resistor sits inside a band around its label. C reads gold as ±10 % (that is silver). D counts the multiplier wrongly: orange is ×1 000, not ×100.|||VI: B đúng (bài 2.1). Nâu 1, đen 0, cam ×1 000 cho 10 kΩ, nhũ vàng nghĩa là ±5 %, nên 10 000 × 0,95 = 9 500 và 10 000 × 1,05 = 10 500 (chạy 01-dap-an, Q1). Phương án A hấp dẫn nhất nhưng SAI: nó quên sai số, mà MỌI điện trở đều nằm trong một dải quanh con số in trên vỏ. C đọc nhũ vàng thành ±10 % (đó là nhũ bạc). D đếm sai hệ số nhân: cam là ×1 000, không phải ×100."
          },
          {
            "question": "A 100 nF capacitor charges from 5 V through 10 kΩ. Exactly one time constant (τ = R × C) after the switch closes, what is the capacitor voltage?|||Một tụ 100 nF được nạp từ 5 V qua điện trở 10 kΩ. Đúng MỘT hằng số thời gian (τ = R × C) sau khi đóng công tắc, điện áp trên tụ là bao nhiêu?",
            "options": [
              "5 V, the capacitor is full after one τ|||5 V, tụ đã đầy sau một τ",
              "2.5 V, half of the supply|||2,5 V, một nửa nguồn",
              "0 V, nothing happens before 3τ|||0 V, chưa có gì xảy ra trước 3τ",
              "About 3.16 V, which is 63 % of 5 V|||Khoảng 3,16 V, tức 63 % của 5 V"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 2.2). τ = 10 000 × 100 nF = 1 ms, and after one τ the voltage has covered 1 − e⁻¹ of the way: 3.161 V, i.e. 63.2 % (run 01-dap-an, Q2). About 95 % needs three τ (3 ms). The tempting answer A treats τ as 'the time to finish'; it is only the time to reach 63 %. B is the time to reach half, 0.69 τ.|||VI: D đúng (bài 2.2). τ = 10 000 × 100 nF = 1 ms, và sau một τ điện áp đã đi được 1 − e⁻¹ quãng đường: 3,161 V, tức 63,2 % (chạy 01-dap-an, Q2). Muốn tới khoảng 95 % cần ba τ (3 ms). Phương án A hấp dẫn nhất nhưng SAI: nó coi τ là 'thời gian xong hẳn', trong khi τ chỉ là thời gian tới 63 %. B là thời điểm tới một nửa, tức 0,69 τ."
          },
          {
            "question": "A board resets randomly when the 16 MHz chip runs. Model (example values): supply → 50 nH of track → 100 nF capacitor → 2 nH or 20 nH of wire → chip (100 pF), which draws 20 mA pulses lasting 5 ns. The 100 nF capacitor sits a few centimetres of trace (20 nH) from the chip's VCC pin. In the model of lesson 2.2, what is the right conclusion?|||Một board tự reset ngẫu nhiên khi chip 16 MHz chạy. Mô hình (giá trị ví dụ): nguồn → 50 nH dây đồng → tụ 100 nF → 2 nH hoặc 20 nH dây → chip (100 pF), chip hút các xung 20 mA dài 5 ns. Tụ 100 nF nằm cách chân VCC của chip vài xentimét dây đồng (20 nH). Theo mô hình ở bài 2.2, kết luận đúng là gì?",
            "options": [
              "The capacitor loses most of its effect there: the long trace adds inductance, so the voltage at the pin swings far more than with the capacitor right next to it; move it next to the pin|||Tụ ở chỗ đó mất phần lớn tác dụng: đoạn dây dài thêm điện cảm nên điện áp tại chân dao động mạnh hơn nhiều so với khi tụ sát chân; phải dời nó sát chân",
              "The capacitor is fine anywhere on the board, only its value matters|||Tụ đặt chỗ nào trên board cũng được, chỉ giá trị của nó mới quan trọng",
              "A bigger capacitor, for example 100 µF, fixes it at any distance|||Tụ lớn hơn, ví dụ 100 µF, sửa được ở mọi khoảng cách",
              "The reset comes from the button, never from the supply|||Reset luôn do nút bấm, không bao giờ do nguồn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 2.2). The model: supply through 50 nH, a 100 nF capacitor, then 2 nH or 20 nH of wire to the chip (100 pF) that draws 20 mA pulses of 5 ns. With the capacitor 2 nH from the pin, the voltage at the pin swings only 0.180 V; with 20 nH of wire the swing is far larger, 1.814 V (run 01-dap-an, Q3). Treat that 1.8 V as example output of a simple model: the wire inductance and the chip's 100 pF form a resonance (about 113 MHz) that rings, so the exact number depends on the layout and it is not a general law. What carries over to real boards is the lesson: the inductance of a long trace between capacitor and pin cancels most of the capacitor's benefit, so position matters. B is the tempting wrong answer: position matters as much as value. C does not help, because the problem is the trace between capacitor and pin, not the capacitor size.|||VI: A đúng (bài 2.2). Mô hình: nguồn qua 50 nH, tụ 100 nF, rồi 2 nH hoặc 20 nH dây tới chip (100 pF) hút các xung 20 mA dài 5 ns. Khi tụ cách chân 2 nH, điện áp tại chân chỉ dao động 0,180 V; với 20 nH dây thì dao động lớn hơn nhiều, 1,814 V (chạy 01-dap-an, Q3). Hãy coi 1,8 V là output ví dụ của một mô hình đơn giản: điện cảm của dây cùng 100 pF của chip tạo ra một cộng hưởng (khoảng 113 MHz) làm điện áp dao động mạnh, nên con số cụ thể phụ thuộc cách bố trí mạch và đây không phải quy luật chung. Điều áp dụng được cho board thật là bài học: điện cảm của đoạn dây dài giữa tụ và chân triệt tiêu phần lớn tác dụng của tụ, nên VỊ TRÍ quan trọng. B là đáp án sai hấp dẫn nhất: vị trí quan trọng ngang giá trị. C không giúp được, vì lỗi nằm ở đoạn dây giữa tụ và chân, không ở cỡ tụ."
          },
          {
            "question": "A 5 V relay coil (70 Ω, 100 mH) is switched by an NPN transistor on its low side. Where does the flyback diode go, and which way round?|||Một cuộn relay 5 V (70 Ω, 100 mH) được đóng ngắt bằng transistor NPN ở phía thấp (nối về GND). Diode dập xung đặt ở đâu, quay chiều nào?",
            "options": [
              "In series with the coil, anode on the +5 V side|||Nối tiếp với cuộn dây, anode về phía +5 V",
              "Across the coil, anode on the +5 V side and cathode towards the transistor|||Song song với cuộn dây, anode về phía +5 V và cathode về phía transistor",
              "Across the coil, cathode (the stripe) on the +5 V side and anode towards the transistor|||Song song với cuộn dây, cathode (đầu có vạch) về phía +5 V và anode về phía transistor",
              "No diode is needed, the transistor absorbs the pulse|||Không cần diode, transistor tự hấp thụ xung"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 2.3). In normal operation the diode is reverse biased and does nothing. When the transistor switches off, the coil keeps its current and pushes the switch node up; the diode then conducts and lets the current die away around the coil. The node peaks at about 5.70 V because the diode clamps it at the +5 V rail plus the 0.7 V forward drop of the diode, instead of the ideal-switch model's hundreds of volts (run 01-dap-an, Q4; example values). B is the tempting wrong answer: with the diode reversed it is forward biased as soon as the supply is on, so it shorts the 5 V rail through itself. A is wrong: a series diode is forward biased while the coil is powered (and wastes 0.7 V), but when the transistor switches off it cuts the coil current abruptly, so the spike still appears at the switch node, even harder, and nothing gives the current a path. D is wrong: the transistor is the part that gets killed by the spike.|||VI: C đúng (bài 2.3). Khi chạy bình thường diode bị phân cực ngược nên không làm gì. Khi transistor ngắt, cuộn dây muốn giữ dòng và đẩy điện áp nút công tắc lên; lúc đó diode dẫn, cho dòng tắt dần quanh cuộn dây. Đỉnh chỉ khoảng 5,70 V vì diode kẹp nút công tắc ở mức đường +5 V cộng sụt áp thuận 0,7 V của diode, thay vì hàng trăm vôn như mô hình công tắc lý tưởng (chạy 01-dap-an, Q4; giá trị ví dụ). B là đáp án sai hấp dẫn nhất: đặt ngược thì diode phân cực thuận ngay khi có nguồn, nên nó chập đường 5 V qua chính nó. A sai: diode nối tiếp phân cực thuận khi cuộn được cấp điện (và tốn 0,7 V), nhưng khi transistor ngắt nó chặn dòng cuộn dây đột ngột, nên xung điện áp vẫn xuất hiện ở nút công tắc, thậm chí nặng hơn, vì dòng không có đường nào để chảy. D sai: chính transistor là linh kiện bị xung đó phá hỏng."
          },
          {
            "question": "The same coil draws 71.4 mA. An Arduino UNO pin is recommended for 20 mA and absolutely limited to 40 mA. You drive the coil with an NPN transistor and want a base current of about one tenth of the coil current from a 5 V pin (base-emitter drop 0.7 V). Which design is right?|||Cuộn dây đó hút 71,4 mA. Chân Arduino UNO chỉ khuyến nghị 20 mA và giới hạn tuyệt đối 40 mA. Bạn lái cuộn dây bằng transistor NPN và muốn dòng nền khoảng một phần mười dòng cuộn dây, từ chân 5 V (sụt áp nền-phát 0,7 V). Thiết kế nào đúng?",
            "options": [
              "Pin → 560 Ω → base: about 7.7 mA of base current, the transistor saturates|||Chân → 560 Ω → nền: khoảng 7,7 mA dòng nền, transistor bão hoà",
              "Pin → 56 kΩ → base: 0.08 mA of base current is gentler on the pin|||Chân → 56 kΩ → nền: 0,08 mA dòng nền nhẹ cho chân hơn",
              "Pin → 5.6 Ω → base: more base current switches it harder|||Chân → 5,6 Ω → nền: dòng nền càng lớn thì đóng càng chắc",
              "Pin → coil directly: 71 mA is only a little above the limit|||Chân → cuộn dây trực tiếp: 71 mA chỉ vượt giới hạn một chút"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 2.3). (5 − 0.7) ÷ 7.14 mA = 602 Ω, so pick the E12 value just below, 560 Ω, giving 7.68 mA from the pin: well under 20 mA, and enough for the transistor to carry the 71.4 mA of the coil (that load current flows through the transistor, not through the pin; run 01-dap-an, Q5). Why one tenth? A datasheet gain of hFE ≈ 100 only holds in the linear region; a transistor driven into saturation as a switch behaves as if hFE were only about 10–20, so the base current is set at about ten times the minimum that is needed, to be sure it saturates (the rule is explained further in lesson 3.3). In a real board also add a 10 kΩ resistor from the base to GND, so the base does not float while the pin is still an input at start-up. B is the tempting wrong answer: 0.077 mA of base current allows at most about 7.7 mA of collector current with a gain of 100, so the relay never pulls in. C gives 768 mA into the pin and destroys it. D needs 3.6 times the recommended and 1.8 times the absolute maximum.|||VI: A đúng (bài 2.3). (5 − 0,7) ÷ 7,14 mA = 602 Ω, nên chọn giá trị E12 ngay dưới là 560 Ω, cho 7,68 mA từ chân: thấp hơn nhiều so với 20 mA, và đủ để transistor tải 71,4 mA của cuộn dây (dòng tải này chạy qua transistor, không qua chân; chạy 01-dap-an, Q5). Vì sao là một phần mười? Hệ số khuếch đại hFE ≈ 100 trong datasheet chỉ đúng ở vùng tuyến tính; transistor làm công tắc, bị đẩy vào bão hoà, hành xử như thể hFE chỉ khoảng 10–20, nên dòng nền được đặt gấp khoảng 10 lần mức tối thiểu để chắc chắn bão hoà (quy tắc này sẽ nói kỹ hơn ở bài 3.3). Trên board thật hãy thêm điện trở 10 kΩ từ nền xuống GND, để chân nền không bị thả nổi lúc khởi động khi chân vi điều khiển còn là ngõ vào. B là đáp án sai hấp dẫn nhất: dòng nền 0,077 mA với hệ số khuếch đại 100 chỉ cho tối đa khoảng 7,7 mA dòng góp, nên relay không bao giờ hút. C đẩy 768 mA vào chân và phá chân. D cần gấp 3,6 lần mức khuyến nghị và 1,8 lần mức tối đa tuyệt đối."
          },
          {
            "question": "You copy an Arduino UNO tutorial (5 V, 330 Ω) onto a 3.3 V board. The red LED has a forward voltage of about 2.0 V (assumed). You want about 10 mA without going over. Which resistor?|||Bạn chép mạch của một bài hướng dẫn Arduino UNO (5 V, 330 Ω) sang board 3,3 V. LED đỏ có điện áp thuận khoảng 2,0 V (giả định). Bạn muốn khoảng 10 mA mà không vượt. Chọn điện trở nào?",
            "options": [
              "33 Ω, ten times smaller, to make up for the lower voltage|||33 Ω, nhỏ hơn mười lần để bù điện áp thấp hơn",
              "330 Ω, the tutorial value, always safe|||330 Ω, giá trị của bài hướng dẫn, luôn an toàn",
              "1 kΩ, bigger is safer|||1 kΩ, càng lớn càng an toàn",
              "150 Ω, the E12 value just above (3.3 − 2.0) ÷ 10 mA = 130 Ω|||150 Ω, giá trị E12 ngay trên (3,3 − 2,0) ÷ 10 mA = 130 Ω"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 2.4). 1.3 V ÷ 10 mA = 130 Ω; rounding UP to the E12 value 150 Ω gives 8.67 mA, never above the target (run 01-dap-an, Q6). A would push 39 mA, far above what a LED and a pin tolerate. The tempting answer B is not dangerous but is too dim: only 3.94 mA. C gives 1.30 mA, barely visible. Example values: a real LED's forward voltage varies from unit to unit.|||VI: D đúng (bài 2.4). 1,3 V ÷ 10 mA = 130 Ω; làm tròn LÊN tới giá trị E12 là 150 Ω cho 8,67 mA, không bao giờ vượt mục tiêu (chạy 01-dap-an, Q6). A đẩy 39 mA, vượt xa mức LED và chân chịu được. Phương án B hấp dẫn nhất: không nguy hiểm nhưng quá mờ, chỉ 3,94 mA. C chỉ cho 1,30 mA, gần như không thấy sáng. Đây là giá trị ví dụ: điện áp thuận của LED thật lệch từng con."
          },
          {
            "question": "A 3×AA pack has dropped to 3.9 V (old cells). It feeds a 3.3 V regulator that needs at least 3.6 V in (assumed). You add a series diode against reverse connection. Which choice keeps the board alive?|||Bộ 3 pin AA đã tụt xuống 3,9 V (pin cũ). Nó cấp cho ổn áp 3,3 V cần ít nhất 3,6 V đầu vào (giả định). Bạn thêm diode nối tiếp chống cắm ngược. Chọn nào giữ cho board còn chạy?",
            "options": [
              "A silicon diode (0.7 V drop): 3.2 V left, plenty|||Diode silicon (sụt 0,7 V): còn 3,2 V, thừa sức",
              "Two silicon diodes in parallel, they share the current and the drop|||Hai diode silicon song song, chia dòng và chia sụt áp",
              "A Schottky diode (0.3 V drop): 3.6 V left, just enough|||Diode Schottky (sụt 0,3 V): còn 3,6 V, vừa đủ",
              "No diode: nobody ever plugs a battery in backwards|||Không dùng diode: không ai cắm ngược pin cả"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 2.4). 3.9 − 0.3 = 3.6 V, exactly the minimum, so this is a thin margin; a P-MOSFET guard drops far less (run 01-dap-an, Q7; assumed values). The tempting answer A forgets the drop: 3.9 − 0.7 = 3.2 V is below 3.6 V, so the regulator stops regulating. B does not lower the drop, because parallel diodes share current, not voltage. D is wrong: reverse connection is one of the most common mistakes with battery holders.|||VI: C đúng (bài 2.4). 3,9 − 0,3 = 3,6 V, đúng bằng mức tối thiểu, nên biên rất mỏng; mạch chống ngược dùng P-MOSFET sụt ít hơn nhiều (chạy 01-dap-an, Q7; giá trị giả định). Phương án A hấp dẫn nhất nhưng SAI vì quên sụt áp: 3,9 − 0,7 = 3,2 V, thấp hơn 3,6 V nên ổn áp không còn ổn định. B không giảm được sụt áp, vì diode song song chia DÒNG chứ không chia ÁP. D sai: cắm ngược pin là một trong những lỗi hay gặp nhất với đế pin."
          },
          {
            "question": "A 12 V signal (±10 %) must reach a pin of an ATmega328P running at 5 V. The pin must stay at or below 5.5 V and read HIGH above 3.0 V. You build a divider with R1 = 10 kΩ on top and ±5 % resistors. Which R2 passes the worst case?|||Một tín hiệu 12 V (±10 %) phải vào một chân ATmega328P chạy ở 5 V. Chân phải giữ ở mức không quá 5,5 V và đọc là HIGH khi trên 3,0 V. Bạn dựng cầu chia áp có R1 = 10 kΩ ở trên, các điện trở ±5 %. R2 nào qua được trường hợp xấu nhất?",
            "options": [
              "6.8 kΩ: nominal 4.86 V is under 5.5 V|||6,8 kΩ: giá trị danh định 4,86 V dưới 5,5 V",
              "4.7 kΩ: from 3.22 V to 4.51 V in the worst case|||4,7 kΩ: từ 3,22 V tới 4,51 V trong trường hợp xấu nhất",
              "3.3 kΩ: safest, the pin never sees much voltage|||3,3 kΩ: an toàn nhất, chân không bao giờ chịu nhiều điện áp",
              "No divider: just put 1 kΩ in series with the pin|||Không chia áp: chỉ cần 1 kΩ nối tiếp với chân"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 2.5). Worst case: 12 × 0.9 (Uout = Vin × R2 ÷ (R1 + R2)) with the low-side resistor 5 % under and the top one 5 % over gives 3.22 V (above 3.0 V), and 12 × 1.1 the other way gives 4.51 V (below 5.5 V) (run 01-dap-an, Q8). The tempting answer A checks only the nominal value: with tolerances it reaches 5.66 V, over the limit. C can drop to 2.48 V and not read HIGH. D fails: with a series resistor the pin is still clamped by its protection diode, here with 6.40 mA through the diode. The datasheet only allows a pin voltage from −0.5 V to Vcc + 0.5 V, so a 12 V input breaks that rule; the practical rule is to keep the current through the clamp diodes very small (about 1 mA or less), and 6.40 mA is far above that.|||VI: B đúng (bài 2.5). Trường hợp xấu nhất: 12 × 0,9 (Uout = Vin × R2 ÷ (R1 + R2)) với điện trở dưới thấp hơn 5 % và điện trở trên cao hơn 5 % cho 3,22 V (trên 3,0 V), còn 12 × 1,1 theo chiều ngược lại cho 4,51 V (dưới 5,5 V) (chạy 01-dap-an, Q8). Phương án A hấp dẫn nhất nhưng SAI: nó chỉ kiểm giá trị danh định, còn khi có sai số thì lên tới 5,66 V, vượt giới hạn. C có thể tụt còn 2,48 V và không đọc là HIGH. D hỏng: có điện trở nối tiếp thì chân vẫn bị diode bảo vệ kẹp, ở đây với 6,40 mA chạy qua diode. Datasheet chỉ cho phép điện áp chân từ −0,5 V tới Vcc + 0,5 V, nên đưa 12 V vào là vi phạm; quy tắc thực hành là giữ dòng qua diode kẹp ở mức rất nhỏ (cỡ 1 mA trở xuống), và 6,40 mA vượt xa mức đó."
          }
        ]
      },
    },
  ],
};
