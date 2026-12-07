/**
 * nhung-iot-chuyen-sau — Chapter 8 — The analog world / Chương 8 — Thế giới tương tự
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-01T16:07. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — The analog world|||Chương 8 — Thế giới tương tự",
  description: "ADC, lấy mẫu, lọc số, hiệu chuẩn và DAC.",
  lessons: [
    {
      title: "8.1 — ADC in depth: resolution, reference, sampling|||8.1 — ADC chuyên sâu: độ phân giải, điện áp tham chiếu, lấy mẫu",
      slug: "emb-8-1-adc-sau",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ bộ chuyển đổi tương tự sang số ADC từ nền tảng đến thực chiến: lượng tử hoá và ENOB, sai số trôi điện áp tham chiếu Vref so với đo tỷ lệ ratiometric, thanh ghi ADMUX/ADCSRA/DIDR0 và nhiễu xuyên kênh trên ATmega328P, định lý lấy mẫu Nyquist–Shannon cùng mạch lọc RC chống gập tần, và cách khắc phục tính phi tuyến cùng xung đột ADC2/Wi-Fi của ESP32.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · ADC in depth</span>
<h2>A number from <code>analogRead()</code> is not absolute truth — to measure accurately, you must master quantization, <code>Vref</code>, the Nyquist theorem, and ADC nonlinearity</h2>
<p class="lead">Call <code>analogRead(A0)</code> on an Arduino UNO and you get an integer from <code>0</code> to <code>1023</code>; call it on an ESP32 and you get <code>0</code> to <code>4095</code>. Yet two students wiring the exact same temperature sensor often see readings off by 2–3 &deg;C or drifting wildly when Wi-Fi turns on. In this lesson you go beneath the library wrapper to master all four pillars of real-world analog acquisition: <strong>quantization &amp; ENOB</strong>, <strong>reference voltage (<code>Vref</code>) drift vs. ratiometric measurement</strong>, <strong>sampling rate, ATmega328P registers, crosstalk &amp; Nyquist aliasing</strong>, and <strong>ESP32’s nonlinear 12-bit ADC</strong>.</p>

<h3>0. From one line of <code>analogRead()</code> to real engineering measurement</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Already introduced in IOT102 lesson 5.1</a> (<code>analogRead</code>, 10-bit <code>0..1023</code>), <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 lesson 6.4</a> (converting LM35 millivolts into &deg;C and previewing the internal 1.1 V reference), and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a> of this course (where we opened the lid on the SAR binary-weight balancing algorithm and 14 pF sampling capacitor). Here in Chapter 8 we move from “how an ADC works in principle” to <strong>how to design a trustworthy measurement channel and hunt down every millivolt of error</strong>.</p>
<p><strong>Quick refresher so this lesson stands alone.</strong> An <strong>analog</strong> quantity (voltage, light, temperature, sound) varies smoothly with infinite intermediate values, whereas a microcontroller only stores <strong>digital</strong> integers made of <strong>bits</strong> (<code>0</code> or <code>1</code>). With <em>N</em> bits, an <strong>ADC</strong> (<em>Analog-to-Digital Converter</em>) divides its measurement range into <code>2<sup>N</sup></code> discrete steps. <strong>Frequency</strong> (measured in hertz, Hz) counts how many full cycles a repeating wave completes in one second (for example, wall power in Vietnam oscillates at 50 Hz).</p>
<p><strong>Everyday analogy — four ways a ruler can lie to you.</strong> Measuring a voltage with an ADC is like measuring a wooden table with a ruler and a camera:</p>
<ul>
<li><strong>Quantization</strong> is the spacing between marks on the ruler: if marks are 1 cm apart, a 100.4 cm table gets rounded to 100 cm.</li>
<li><strong><code>Vref</code> drift</strong> is using a <em>rubber ruler</em>: if heat makes the rubber shrink, the exact same table suddenly reads 106 cm!</li>
<li><strong>Sampling rate &amp; Nyquist aliasing</strong> is photographing a spinning ceiling fan once per second: take photos too slowly and the blades look like they are spinning backward or standing still.</li>
<li><strong>Nonlinearity (like ESP32’s ADC)</strong> is a warped plastic ruler whose marks are squished together near both ends.</li>
</ul>
<p>You hit these exact four failure modes in school labs, projects, and production IoT backends:</p>
<ul>
<li><strong>School IOT102 lab (USB voltage drop):</strong> a laptop USB port often supplies ~4.75 V instead of an exact 5.00 V once a board and LEDs draw current. An LM35 sitting in a 27 &deg;C room still outputs 0.270 V, yet your UNO prints ~28.6 &deg;C because its default ruler (<code>Vref = AVCC</code>) shrank!</li>
<li><strong>Group project upgrading to ESP32:</strong> students divide a Li-ion battery voltage into an ESP32 pin, multiply <code>raw * 3.3 / 4095.0</code>, and wonder why the reading is off by hundreds of millivolts near the top — and why <code>analogRead()</code> suddenly breaks the moment <code>WiFi.begin()</code> runs (the classic <code>ADC2</code> conflict).</li>
<li><strong>Backend &amp; dashboard parallel (cuongthai.com):</strong> if your Node.js + PostgreSQL backend (<a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>) ingests sensor readings from an ESP32 node, any <code>Vref</code> drift, dead-zone clipping, or 50 Hz aliasing at the ADC layer flows straight into your database and Grafana charts as clean-looking garbage. No backend SQL query can reconstruct information that was destroyed before digitization.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Physical signal &amp; sensor</span><span class="lz-d">Temperature, light, battery voltage, or sound becomes a continuous voltage (often riding on 50 Hz mains or switching noise).</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Conditioning &amp; RC anti-aliasing</span><span class="lz-d">Voltage divider, op-amp buffer, and an analog RC low-pass filter kill frequencies above <code>f_s / 2</code> <em>before</em> the ADC pin.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">MUX &amp; Sample-and-Hold</span><span class="lz-d">An internal switch charges the tiny ~14 pF sampling capacitor during the acquisition window, then freezes the voltage.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Quantization vs. <code>Vref</code></span><span class="lz-d">The SAR engine compares the frozen charge bit-by-bit against <code>Vref</code>, producing an <em>N</em>-bit integer code.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Software scaling, filter &amp; cal</span><span class="lz-d">Firmware checks for saturation (<code>0</code> / <code>MAX</code>), converts code to millivolts, then applies digital filtering (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2</a>) and calibration (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3</a>).</span></div>
</div>

<h3>1. Quantization: resolution, &plusmn;0.5 LSB error, SNR/ENOB, and 1024 vs. 1023</h3>
<p><strong>Everyday picture.</strong> Picture a staircase with fixed step height. You can stand anywhere on a smooth ramp at 1.73 m, but once you map your height to the staircase you can only report “step 17” (1.70 m) or “step 18” (1.80 m). That unavoidable rounding gap between the smooth ramp and the discrete stair step is <strong>quantization error</strong>.</p>
<p>Every ADC is characterized first by its <strong>resolution</strong> (<em>N</em> bits) and its <strong>LSB (Least Significant Bit)</strong> — the voltage width of a single digital step:</p>
<p><code>1 LSB = Q = Vref / 2<sup>N</sup></code></p>
<ul>
<li><strong>Maximum quantization error:</strong> an ideal ADC that rounds to the nearest step center has a bounded rounding error inside <code>[&minus;0.5 LSB, +0.5 LSB]</code>. A standard SAR ADC without a 0.5-LSB hardware offset truncates (<code>floor(Vin / Q)</code>), so reconstructing the voltage at the <em>center of each bin</em> — <code>V_est = (code + 0.5) &times; Vref / 2<sup>N</sup></code> — removes the systematic &minus;0.5 LSB DC bias and brings the error right back to <code>&plusmn;0.5 LSB</code>.</li>
<li><strong>RMS quantization noise &amp; ideal SNR:</strong> for a busy signal sweeping across many steps, quantization error behaves roughly like uniform white noise over <code>[&minus;Q/2, +Q/2]</code> with Root-Mean-Square (RMS) value <code>e_rms = Q / &radic;12</code>. Comparing a full-scale sine wave against this noise floor yields the famous formula for ideal <strong>SNR (Signal-to-Noise Ratio)</strong>: <code>SNR_ideal &approx; 6.02 &times; N + 1.76 (dB)</code>. Every single extra bit buys you roughly <strong>6 dB</strong> (a 2&times; reduction in quantization noise!).</li>
<li><strong>ENOB (Effective Number of Bits):</strong> real circuits add thermal noise, power-supply ripple, clock jitter, and ADC nonlinearity on top of ideal quantization error. Plugging the <em>measured</em> Signal-to-Noise-and-Distortion ratio back into the SNR formula gives <code>ENOB = (SINAD &minus; 1.76) / 6.02</code>. A chip advertised as “12-bit ADC” sitting on a noisy breadboard often delivers only <strong>8–10 effective bits</strong> — the bottom 2–4 bits are just random electrical fuzz!</li>
<li><strong>DNL &amp; INL (Differential &amp; Integral Nonlinearity):</strong> imagine a ruler whose millimeter marks were printed sloppily. <strong>DNL</strong> measures how much any single step’s width deviates from the ideal <code>1 LSB</code> — if <code>DNL &le; &minus;1 LSB</code>, that step width collapses to zero and the ADC suffers a <strong>missing code</strong> (an integer it can never output!). <strong>INL</strong> measures the cumulative bend of the entire staircase away from the ideal straight line.</li>
</ul>

<table>
<thead><tr><th>Resolution</th><th>Levels (<code>2<sup>N</sup></code>)</th><th>1 LSB @ 5.0 V</th><th>1 LSB @ 3.3 V</th><th>Typical real-world example</th></tr></thead>
<tbody>
<tr><td><strong>8-bit</strong></td><td>256 (0..255)</td><td>19.53 mV</td><td>12.89 mV</td><td>Coarse knobs, fast legacy converters, AVR left-adjusted <code>ADLAR = 1</code> fast reads</td></tr>
<tr><td><strong>10-bit</strong></td><td>1,024 (0..1023)</td><td>4.88 mV</td><td>3.22 mV</td><td>ATmega328P (Arduino UNO) built-in SAR ADC</td></tr>
<tr><td><strong>12-bit</strong></td><td>4,096 (0..4095)</td><td>1.22 mV</td><td>0.81 mV</td><td>ESP32, STM32, Raspberry Pi Pico built-in SAR ADCs</td></tr>
<tr><td><strong>16-bit</strong></td><td>65,536</td><td>Depends on PGA/FSR (<code>ADS1115</code>: 7.8–187.5 &mu;V)</td><td>&mdash; (signed; 15-bit unipolar)</td><td>External I2C ADC <code>ADS1115</code> (internal ref + PGA &plusmn;6.144 V down to &plusmn;0.256 V; theoretical <code>Vref/2<sup>16</sup></code> would be 0.076 mV @ 5 V / 0.050 mV @ 3.3 V)</td></tr>
<tr><td><strong>24-bit</strong></td><td>16,777,216</td><td>Depends on gain/FSR (<code>HX711</code>: &plusmn;20 mV @ gain 128)</td><td>&mdash; (differential; noise-limited ENOB)</td><td><code>HX711</code> sigma-delta ADC for load-cell bridges (does not measure 5 V/3.3 V unipolar directly; real ENOB is limited by circuit noise)</td></tr>
</tbody>
</table>

<h4>Why divide by <code>1024</code> instead of <code>1023</code>?</h4>
<p>In <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1</a> you saw <code>raw * 5.0 / 1023.0</code>, and in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a> we noted that the ATmega328P datasheet (Chapter 24, <em>ADC Conversion Result</em>) explicitly defines <code>ADC = floor(Vin &times; 1024 / Vref)</code>. Why? Because 10 bits create <strong>1024 equal voltage bins</strong>, each <code>Vref / 1024</code> wide: bin <code>0</code> covers <code>[0, 1 LSB)</code>, and bin <code>1023</code> covers <code>[1023 LSB, Vref]</code>. Dividing by <code>1023</code> stretches every bin slightly so code <code>1023</code> prints <code>5.0000 V</code>, creating a small gain error that grows up to <code>1 LSB</code> (~4.88 mV at 5 V) near the top. Using <code>((double)code + 0.5) * Vref / 1024.0</code> estimates the midpoint of the exact bin the ADC measured.</p>
<p><strong>Demo 01 (run on your machine):</strong> <code>chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c</code> implements standard SAR quantization, computes the theoretical <code>Vref / 2<sup>N</sup></code> LSB table (note: real external chips like <code>ADS1115</code> set LSB via their internal PGA/FSR as noted above), verifies <code>e_rms = Q / &radic;12</code> and <code>SNR = 6.02N + 1.76 dB</code> on a 4096-sample sine wave, and injects circuit noise to show how fast ENOB collapses on a 12-bit ADC:</p>
<pre><code class="language-c">// Pure C quantization model (from chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c)
static uint32_t adc_quantize(double vin, double vref, int bits, int mode) {
    uint32_t levels = 1u &lt;&lt; bits;
    uint32_t max_code = levels - 1u;
    if (vin &lt;= 0.0) return 0u;
    if (vin &gt;= vref) return max_code;
    double scaled = (vin / vref) * (double)levels;
    double idx = (mode == 0) ? floor(scaled) : floor(scaled + 0.5);
    if (idx &lt; 0.0) idx = 0.0;
    if (idx &gt; (double)max_code) idx = (double)max_code;
    return (uint32_t)idx;
}</code></pre>
<p><em>C syntax note:</em> <code>1u &lt;&lt; bits</code> shifts an unsigned integer <code>1</code> left by <code>bits</code> positions (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a>) to compute <code>2<sup>bits</sup></code> instantaneously without calling <code>pow()</code> — and the <code>u</code> suffix guarantees unsigned arithmetic so shifting up to 16 or 24 bits never triggers signed overflow.</p>
<div class="out">=== DEMO 01: LUONG TU HOA, BUOC LSB, SNR LY TUONG VA ENOB ===

-- A. Bang kich thuoc buoc luong tu (1 LSB = Vref / 2^N) --
  Do phan giai | So muc (2^N) | LSB @ 5.0 V (mV) | LSB @ 3.3 V (mV) | LSB @ 1.1 V (mV)
      8 bit    |       256    |      19.5312     |      12.8906     |       4.2969
     10 bit    |      1024    |       4.8828     |       3.2227     |       1.0742
     12 bit    |      4096    |       1.2207     |       0.8057     |       0.2686
     16 bit    |     65536    |       0.0763     |       0.0504     |       0.0168

-- B. Mo phong luong tu hoa song sin (4096 mau, Vref = 3.3 V, khoi phuc tam bac (code+0.5)*LSB) --
   8 bit | LSB= 12.8906 mV | e_rms_do= 3.6634 mV (Q/sqrt12= 3.7212 mV) | SNR=49.97 dB (LT=49.93 dB) | max|e|=0.50 LSB
  10 bit | LSB=  3.2227 mV | e_rms_do= 0.9229 mV (Q/sqrt12= 0.9303 mV) | SNR=61.95 dB (LT=61.97 dB) | max|e|=0.50 LSB
  12 bit | LSB=  0.8057 mV | e_rms_do= 0.2291 mV (Q/sqrt12= 0.2326 mV) | SNR=74.05 dB (LT=74.01 dB) | max|e|=0.50 LSB

-- C. Tac dong cua nhieu mach dien len ENOB cua ADC 12-bit (Vref = 3.3 V, 1 LSB = 0.8057 mV) --
  12 bit + nhieu 0.50 mVrms | SNR_thuc=66.29 dB | ENOB=10.72 bit (mat 1.28 bit!)
  12 bit + nhieu 2.00 mVrms | SNR_thuc=55.08 dB | ENOB=8.86 bit (mat 3.14 bit!)
  12 bit + nhieu 5.00 mVrms | SNR_thuc=47.17 dB | ENOB=7.54 bit (mat 4.46 bit!)

-- D. So sanh cong thuc chia 1024 vs chia 1023 tren ADC 10-bit (Vref = 5.0 V) --
  code=   0 | c*5/1023=0.0000 V | c*5/1024=0.0000 V | (c+0.5)*5/1024=0.0024 V | chenh=0.00 mV
  code=   1 | c*5/1023=0.0049 V | c*5/1024=0.0049 V | (c+0.5)*5/1024=0.0073 V | chenh=0.00 mV
  code= 512 | c*5/1023=2.5024 V | c*5/1024=2.5000 V | (c+0.5)*5/1024=2.5024 V | chenh=2.44 mV
  code=1022 | c*5/1023=4.9951 V | c*5/1024=4.9902 V | (c+0.5)*5/1024=4.9927 V | chenh=4.88 mV
  code=1023 | c*5/1023=5.0000 V | c*5/1024=4.9951 V | (c+0.5)*5/1024=4.9976 V | chenh=4.88 mV</div>
<p>Study Part B and Part C closely! In Part B, every +2 bits lifts SNR by ~12 dB (49.97 &rarr; 61.95 &rarr; 74.05 dB), matching theory to within hundredths of a decibel, and bin-center reconstruction holds peak error at exactly <code>0.50 LSB</code>. Now look at Part C: adding just <code>2.00 mVrms</code> of electrical noise (completely ordinary on a breadboard near a motor or Wi-Fi radio!) knocks a 12-bit ADC down to <strong>8.86 effective bits</strong> — erasing more than 3 bits! At <code>5.00 mVrms</code>, your “12-bit” ADC performs worse than a clean 8-bit converter (<code>7.54 bit</code>). That is why clean analog layout, decoupling capacitors (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>), and digital filtering (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a>) matter far more than chasing a big bit number on a datasheet cover.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing Resolution with Accuracy (and printing fake decimal digits).</strong> Resolution only tells you how finely the ruler is divided (e.g., <code>0.81 mV</code> per step on a 12-bit 3.3 V ADC). <strong>Accuracy</strong> includes <code>Vref</code> tolerance, offset error, gain error, INL/DNL (ATmega328P’s datasheet specifies typical total absolute accuracy around &plusmn;2 LSB at 200 kHz ADC clock), and sensor error. Printing <code>Serial.println(temp, 4)</code> (&ldquo;<code>27.1045 C</code>&rdquo;) from a 10-bit UNO ADC reading an LM35 (&approx;0.49 &deg;C/step) is scientifically misleading — always round your display to match the true hardware precision.</p></div>

<h3>2. Reference voltage (<code>Vref</code>): the rubber ruler, ratiometric cancellation, and the “Secret Voltmeter”</h3>
<p>An ADC never measures voltage in isolation — it only measures a <strong>ratio</strong>: <code>code &approx; (Vin / Vref) &times; 2<sup>N</sup></code>. Whatever sits on the <code>Vref</code> node <em>is</em> your ruler. If <code>Vref</code> moves by 5%, every single reading shifts by 5% in the opposite direction.</p>

<h4>2.1 Absolute vs. Ratiometric measurement — one rule that prevents half of all sensor bugs</h4>
<p>Before choosing a voltage reference, always ask one question: <em>“Does my sensor’s output voltage move when <code>VCC</code> moves?”</em></p>
<table>
<thead><tr><th>Measurement type</th><th>Sensor examples</th><th>Does <code>Vin</code> scale with <code>VCC</code>?</th><th>Best <code>Vref</code> choice</th><th>Why</th></tr></thead>
<tbody>
<tr><td><strong>Absolute</strong></td><td>LM35 (10 mV/&deg;C), Li-ion battery voltage divider, photodiode amplifier</td><td><strong>No</strong> (fixed physical millivolts)</td><td><strong>Stable fixed <code>Vref</code></strong> (ATmega328P internal 1.1 V bandgap, or external precision IC like TL431 / LM4040 / REF3033)</td><td>If <code>Vref = AVCC</code> and USB <code>VCC</code> dips from 5.00 V to 4.50 V, your temperature reading falsely jumps by over +10%!</td></tr>
<tr><td><strong>Ratiometric</strong></td><td>Potentiometer knob, LDR light voltage divider, NTC thermistor divider, resistive joystick</td><td><strong>Yes</strong> (<code>Vin = k &times; VCC</code>)</td><td><strong><code>Vref = AVCC</code></strong> (the exact same rail powering the divider!)</td><td><code>code = (k &times; VCC / VCC) &times; 1024 = k &times; 1024</code> — supply voltage <strong>cancels out completely!</strong></td></tr>
</tbody>
</table>

<h4>2.2 Inside the ATmega328P ADC: <code>ADMUX</code>, <code>ADCSRA</code>, <code>DIDR0</code>, and measuring your own <code>VCC</code></h4>
<p>According to Chapter 24 (<em>Analog-to-Digital Converter</em>) of the Microchip ATmega328P Datasheet (<code>Atmel-7810</code> rev. 7810D), the 8-bit <strong><code>ADMUX</code></strong> register selects both the voltage reference (bits <code>REFS1:0</code>, bits 7..6) and the input channel (bits <code>MUX3:0</code>, bits 3..0):</p>
<ul>
<li><code>REFS1:0 = 00</code> &rarr; <strong>External <code>AREF</code></strong> pin (internal reference turned OFF; corresponds to <code>analogReference(EXTERNAL)</code>).</li>
<li><code>REFS1:0 = 01</code> &rarr; <strong><code>AVCC</code></strong> with external decoupling capacitor at the <code>AREF</code> pin (Arduino UNO default, <code>analogReference(DEFAULT)</code>).</li>
<li><code>REFS1:0 = 11</code> &rarr; <strong>Internal 1.1 V Bandgap Reference</strong> (<code>analogReference(INTERNAL)</code>). <em>Datasheet nuance:</em> the internal 1.1 V bandgap is very stable against supply voltage changes, but its exact factory value varies between individual chips (datasheet range <code>1.0 V .. 1.2 V</code>) — so for absolute accuracy in a real product, measure your specific chip’s <code>AREF</code> pin once with a multimeter and store the calibration constant (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">lesson 8.3</a>)!</li>
<li><strong><code>DIDR0</code> (Digital Input Disable Register 0):</strong> setting bits <code>ADC5D..ADC0D</code> to <code>1</code> disables the digital CMOS input buffers on pins <code>A5..A0</code>. Remember <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>: an analog voltage sitting near <code>VCC / 2</code> turns both CMOS transistors partially ON, burning extra current and injecting digital switching noise into your analog readings — setting <code>DIDR0</code> shuts that buffer cleanly off!</li>
<li><strong>The “Secret Voltmeter” trick (<code>MUX3:0 = 1110</code>):</strong> how can a battery-powered ATmega328P measure its own shrinking supply voltage <code>VCC</code> <em>without</em> using an external pin or an always-on resistor divider that leaks battery current (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>)? Flip the roles! Set <code>Vref = AVCC</code> (<code>REFS0 = 1</code>) and point the multiplexer to internal channel <strong><code>14</code> (<code>1110</code>) = the internal 1.1 V bandgap</strong>! Now the ADC measures the known <code>1.1 V</code> against the unknown <code>VCC</code>: <code>raw = 1.1 &times; 1024 / VCC</code> &rArr; <code>VCC = 1.1 &times; 1024 / raw</code>!</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Input pins &amp; <code>DIDR0</code></span><span class="lz-v">Pins <code>ADC0..ADC5</code> (<code>A0..A5</code>), internal temperature sensor (<code>MUX=1000</code>), internal 1.1 V bandgap (<code>MUX=1110</code>), and <code>GND</code> (<code>MUX=1111</code>). Setting <code>DIDR0</code> cuts off digital input buffers to reduce power and noise.</span></div>
<div class="lz-layer"><span class="lz-k">Multiplexer (<code>ADMUX</code>)</span><span class="lz-v">Bits <code>MUX3:0</code> route ONE selected channel into the shared ADC core; bits <code>REFS1:0</code> select <code>AREF</code>, <code>AVCC</code>, or internal <code>1.1 V</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Sample &amp; Hold (~14 pF)</span><span class="lz-v">A tiny internal capacitor charges through the source resistance during the acquisition window, then disconnects to hold <code>Vin</code> steady while converting.</span></div>
<div class="lz-layer"><span class="lz-k">10-bit SAR Core &amp; DAC</span><span class="lz-v">Runs 10 binary-search comparisons against <code>Vref</code> using the ADC clock (<code>F_CPU / ADPS2:0</code>, recommended 50–200 kHz).</span></div>
<div class="lz-layer"><span class="lz-k">Control &amp; Result</span><span class="lz-v"><code>ADCSRA</code> starts conversions (<code>ADSC</code>), signals completion (<code>ADIF</code>), and sets the prescaler; 10-bit result lands in <code>ADCL</code> + <code>ADCH</code> (read <code>ADCL</code> first, or use avr-libc’s 16-bit <code>ADC</code> macro).</span></div>
</div>

<pre><code class="language-c">// Register-level ATmega328P "Secret Voltmeter": measure VCC using internal 1.1 V channel
// Extracted avr-gcc function — wrap inside main() with #define F_CPU 16000000UL
// (For a complete ready-to-run Wokwi UNO sketch using delay(), see Simulator A below)
#include &lt;avr/io.h&gt;
#include &lt;util/delay.h&gt;

static uint16_t avr_read_vcc_mv(void) {
    // 1) Vref = AVCC (REFS0=1, REFS1=0), input MUX = 1110 (1.1 V internal bandgap)
    ADMUX = (uint8_t)((1u &lt;&lt; REFS0) | (1u &lt;&lt; MUX3) | (1u &lt;&lt; MUX2) | (1u &lt;&lt; MUX1));
    _delay_ms(2);                       // Let internal 1.1 V bandgap &amp; AREF cap settle!

    // 2) Enable ADC with /128 prescaler (16 MHz / 128 = 125 kHz) and start 1st dummy conversion
    ADCSRA = (uint8_t)((1u &lt;&lt; ADEN) | (1u &lt;&lt; ADSC) | (1u &lt;&lt; ADPS2) | (1u &lt;&lt; ADPS1) | (1u &lt;&lt; ADPS0));
    while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}    // Discard 1st reading after switching reference/MUX

    // 3) Real conversion
    ADCSRA |= (uint8_t)(1u &lt;&lt; ADSC);
    while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}
    uint16_t raw = ADC;                 // avr-libc reads ADCL first, then ADCH automatically!

    if (raw == 0u) return 0u;
    // VCC (mV) = 1100 mV * 1024 / raw  (calibrate 1100UL per chip for highest accuracy)
    return (uint16_t)((1100UL * 1024UL) / (uint32_t)raw);
}</code></pre>
<p><strong>Demo 02 (run on your machine):</strong> <code>chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le.c</code> simulates USB <code>VCC</code> sagging from <code>5.00 V</code> down to <code>4.50 V</code> across three sensors at once — absolute LM35 on <code>AVCC</code>, absolute LM35 on internal <code>1.1 V</code>, and a ratiometric 50% potentiometer — and verifies the Secret Voltmeter formula:</p>
<div class="out">=== DEMO 02: SAI SO DO VREF TROI, DO TY LE (RATIOMETRIC) &amp; MEO DOC NGUOC VCC ===
Gia dinh: Nhiet do that = 27.0 C (LM35 = 0.270 V), Chiet ap = 50.0%, Bandgap = 1.100 V

-- A. Khi nguon USB 5V sut tu 5.00 V xuong 4.50 V (code gia dinh Vref = 5.00 V) --
  VCC_that | LM35 (Vref=AVCC)      | LM35 (Vref=1.1V noi)  | Chiet ap 50% (AVCC)
  ---------+-----------------------+-----------------------+---------------------
   5.00 V  | raw= 55 -&gt; 27.10 C (+0.10) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.90 V  | raw= 56 -&gt; 27.59 C (+0.59) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.75 V  | raw= 58 -&gt; 28.56 C (+1.56) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.65 V  | raw= 59 -&gt; 29.05 C (+2.05) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.50 V  | raw= 61 -&gt; 30.03 C (+3.03) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%

-- B. Meo 'Secret Voltmeter': doc kenh noi MUX=1110 (1.1V) voi Vref=AVCC de do nguoc VCC --
  VCC_that | raw(MUX=1110) | VCC_uoc_luong = 1.1*1024/raw | Sai lech (mV)
  ---------+---------------+------------------------------+--------------
   5.00 V  |      225      |            5.006 V           |     +6.2 mV
   4.90 V  |      229      |            4.919 V           |    +18.8 mV
   4.75 V  |      237      |            4.753 V           |     +2.7 mV
   4.65 V  |      242      |            4.655 V           |     +4.5 mV
   4.50 V  |      250      |            4.506 V           |     +5.6 mV</div>
<p>Look at that contrast! When USB sags to <code>4.75 V</code> (completely common on a cheap USB cable or loaded laptop port), the LM35 on <code>Vref = AVCC</code> jumps from <code>27.10 &deg;C</code> to <code>28.56 &deg;C</code> (and <code>30.03 &deg;C</code> at <code>4.50 V</code> — a huge <strong>+3.03 &deg;C phantom fever</strong>!). Meanwhile, switching to internal <code>1.1 V</code> locks the LM35 rock-steady at <code>27.02 &deg;C</code> AND sharpens step size from <code>0.49 &deg;C</code> down to <code>0.11 &deg;C</code>. Look at column 4: the ratiometric 50% potentiometer stays pinned at <code>raw = 512 (50.0%)</code> across every single voltage! And in Part B, the Secret Voltmeter recovers <code>VCC</code> within ~19 mV (giving <code>5.006 V</code> at <code>raw = 225</code>, matching the <code>5006 mV</code> in Simulator A) using zero external parts.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — shorting the <code>AREF</code> pin internally (and forgetting to throw away the first reading after switching <code>Vref</code>).</strong> Per ATmega328P datasheet Chapter 24 (<em>ADC Voltage Reference</em>) and Arduino’s official <code>analogReference()</code> warning: if you wire an external voltage (e.g., 3.3 V) to the Arduino UNO <code>AREF</code> pin and call <code>analogRead()</code> <em>before</em> calling <code>analogReference(EXTERNAL)</code>, the chip internally connects 5 V <code>AVCC</code> straight onto <code>AREF</code> — creating an internal short circuit between 5 V and 3.3 V that can permanently damage the MCU! Always call <code>analogReference(EXTERNAL)</code> first in <code>setup()</code>. If you add a series protection resistor <code>R</code> (in k&Omega;) to guard against accidental shorting, remember it forms a voltage divider with <code>AREF</code>’s ~32 k&Omega; internal resistance: <code>Vref_actual = Vext &times; 32 / (32 + R)</code> — for example, with Arduino’s recommended <code>R = 5 k&Omega;</code> on a 3.3 V source, <code>Vref</code> drops by ~13.5% to <code>3.3 &times; 32 / (32 + 5) &approx; 2.85 V</code>, which you must plug into your scaling formula! (Alternatively, omit the series resistor and make strictly sure <code>analogReference(EXTERNAL)</code> runs before any <code>analogRead()</code>.) Also, whenever you switch <code>ADMUX</code> between <code>AVCC</code> and internal <code>1.1 V</code>, wait a few milliseconds for the external capacitor on <code>AREF</code> to settle and <strong>always discard the first ADC reading</strong>.</p></div>

<h3>3. Sampling rate, Nyquist–Shannon theorem, aliasing, and channel crosstalk</h3>
<p>Quantization chops a signal along the <em>vertical</em> axis (voltage); <strong>sampling</strong> chops it along the <em>horizontal</em> axis (time). Sample too slowly and a completely different phantom frequency appears inside your data — a distortion called <strong>aliasing</strong>.</p>
<p><strong>Everyday picture — the wagon-wheel effect.</strong> In movies shot at 24 frames per second, a car wheel spinning at 23 or 25 revolutions per second appears to creep backward or forward at just 1 revolution per second — even though the car is flying down the highway! Your eyes only see 24 snapshots per second, so a fast rotation masquerades as a slow one. An ADC taking <code>f_s</code> snapshots per second behaves identically.</p>

<h4>3.1 The Nyquist–Shannon theorem &amp; analog anti-aliasing filters</h4>
<p>To capture a signal whose highest frequency component is <code>f_max</code> without aliasing, the sampling rate <code>f_s</code> must strictly exceed twice <code>f_max</code>:</p>
<pre><code class="language-text">Nyquist condition       : f_s &gt; 2 * f_max    (Nyquist frequency f_N = f_s / 2)
Practical rule of thumb : f_s &gt;= 5..10 * f_max  (clean waveform shape + gentle analog filter)
Aliased phantom freq    : f_alias = |f_in - k * f_s|   (integer k closest to f_in / f_s)
1st-order RC filter     : f_c = 1 / (2 * pi * R * C)   (place BEFORE the ADC pin, keep R &lt;= 10 kOhm)</code></pre>
<p><strong>A classic real-world trap in Vietnam (50 Hz mains hum):</strong> unshielded sensor wires act like tiny antennas picking up 50 Hz interference from wall wiring and laptop chargers. Suppose you sample a slow temperature or weight sensor at <code>f_s = 48 Hz</code> (thinking “48 samples per second is plenty fast for temperature!”). Because <code>50 Hz &gt; f_N = 24 Hz</code>, the 50 Hz interference folds straight down to <code>|50 &minus; 48| = 2 Hz</code> — creating a mysterious slow 0.5-second wobble in your readings! Worse, if you sample at <em>exactly</em> <code>50 Hz</code>, the 50 Hz hum aliases to <code>0 Hz</code> (a permanent mystery DC offset that shifts randomly depending on the phase when you powered the board on!). Note also the boundary case <code>f_s = 100 Hz</code> (<code>f_N = 50 Hz</code>): Nyquist requires strictly <em>greater than</em> <code>2 &times; f_max</code> — sampling a 50 Hz sine wave at exactly 100 Hz can hit every zero-crossing and read <code>0, 0, 0, ...</code>!</p>
<p><strong>How to stop aliasing (connecting directly to the 50 Hz case):</strong> always pick your sampling rate <code>f_s</code> first, then design an analog <strong>RC low-pass anti-aliasing filter</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>) <em>in front of the ADC pin</em> with cutoff <code>f_c &lt; f_s / 2</code> while keeping <code>R &le; 10 k&Omega;</code> so the S&amp;H capacitor still charges quickly (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>). Watch the numbers carefully:</p>
<ul>
<li>If you use <code>R = 10 k&Omega;, C = 100 nF</code>, the cutoff is <code>f_c &approx; 159.2 Hz</code>. At <code>50 Hz</code> that filter still lets <strong>95.4%</strong> of the mains hum pass straight through — so it does <em>not</em> prevent 50 Hz aliasing if you sample at <code>48 Hz</code>! Instead, a 159 Hz filter is meant for <strong>oversampling</strong> (e.g., <code>f_s = 500 Hz</code>, <code>f_N = 250 Hz</code>), where it crushes high-frequency switching noise at 2 kHz down to 7.9% while 50 Hz stays safely below Nyquist and can be removed cleanly by a digital filter in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a>.</li>
<li>To directly attenuate 50 Hz hum on a slow 1–2 Hz sensor, raise the capacitor to <code>C = 1 &mu;F</code> (<code>R = 10 k&Omega;</code> &rArr; <code>f_c &approx; 15.9 Hz &lt; 24 Hz</code>). Even then, a <strong>1st-order RC filter rolls off gradually</strong> (&minus;20 dB/decade) rather than cutting like a brick wall: at <code>50 Hz</code> it cuts the hum down to <strong>~30.3%</strong> (&minus;10.4 dB), not zero! That is why practical designs never rely on a single RC stage right at the Nyquist edge — they combine the RC filter with <strong><code>f_s &ge; 5–10&times; f_max</code></strong> (oversampling) so there is a wide transition band before aliasing can occur.</li>
</ul>

<p><strong>Demo 03 (run on your machine):</strong> <code>chay/emb-8-1-adc-sau/03-nyquist-va-aliasing.mjs</code> proves sample-by-sample that 50 Hz sampled at 48 Hz matches a fake 2 Hz sine wave to 15 decimal places, calculates RC anti-aliasing filter attenuation, and tabulates ATmega328P’s ADC prescalers:</p>
<div class="out">=== DEMO 03: NYQUIST, GAP TAN (ALIASING) 50 HZ &amp; BO LOC RC CHONG GAP TAN ===

-- A. Nhieu dien luoi 50 Hz gap ve tan so gia nao khi lay mau cham? --
  fs = 500 Hz | f_Nyquist = 250.0 Hz | f_alias = 50.0 Hz | AN TOAN (&gt; 2*50 Hz)
  fs = 120 Hz | f_Nyquist =  60.0 Hz | f_alias = 50.0 Hz | AN TOAN (&gt; 2*50 Hz)
  fs = 100 Hz | f_Nyquist =  50.0 Hz | f_alias = 50.0 Hz | DUNG BIEN NYQUIST (nguy co mat song!)
  fs =  60 Hz | f_Nyquist =  30.0 Hz | f_alias = 10.0 Hz | BI GAP TAN (ALIAS!)
  fs =  50 Hz | f_Nyquist =  25.0 Hz | f_alias =  0.0 Hz | GAP VE 0 Hz (LECH DC!)
  fs =  48 Hz | f_Nyquist =  24.0 Hz | f_alias =  2.0 Hz | BI GAP TAN (ALIAS!)
  fs =  45 Hz | f_Nyquist =  22.5 Hz | f_alias =  5.0 Hz | BI GAP TAN (ALIAS!)

-- B. Chung minh tung mau: song 50 Hz lay mau o fs = 48 Hz trung khit song gia 2 Hz! --
  n  |  t (ms)  | sin(2*pi*50*t) | sin(2*pi*2*t)  | Chenh lech
   0 |     0.00 |     0.000000   |     0.000000   | 0.00e+0
   1 |    20.83 |     0.258819   |     0.258819   | 5.00e-16
   2 |    41.67 |     0.500000   |     0.500000   | 8.88e-16
   3 |    62.50 |     0.707107   |     0.707107   | 2.22e-16
   4 |    83.33 |     0.866025   |     0.866025   | 1.11e-15
   5 |   104.17 |     0.965926   |     0.965926   | 3.33e-16
   6 |   125.00 |     1.000000   |     1.000000   | 0.00e+0
   7 |   145.83 |     0.965926   |     0.965926   | 4.44e-16
  =&gt; Ca 8 mau lien tiep trung nhau toi 10^-15: khong bo loc so nao phan biet duoc 50 Hz va 2 Hz nua!

-- C. Thiet ke bo loc thong thap RC chong gap tan truoc chan ADC (giu R &lt;= 10 kOhm) --
  R=10 kOhm, C=100 nF | fc= 159.2 Hz | @ 10Hz: 99.8% (-0.02 dB) | @ 2000Hz: 7.9% (-22.0 dB)
  R=10 kOhm, C=100 nF | fc= 159.2 Hz | @ 10Hz: 99.8% (-0.02 dB) | @   50Hz: 95.4% (-0.4 dB)
  R=10 kOhm, C=1 uF   | fc=  15.9 Hz | @  2Hz: 99.2% (-0.07 dB) | @   50Hz: 30.3% (-10.4 dB)
  R=10 kOhm, C=1 uF   | fc=  15.9 Hz | @  2Hz: 99.2% (-0.07 dB) | @  500Hz: 3.2% (-29.9 dB)
  R=1 kOhm,  C=100 nF | fc=1591.5 Hz | @100Hz: 99.8% (-0.02 dB) | @10000Hz: 15.7% (-16.1 dB)

-- D. Bang Prescaler ADPS2:0 cua ATmega328P (F_CPU = 16 MHz, 13 chu ky ADC/mau) --
  ADPS=111 (/128) | f_ADC= 125.0 kHz | T_conv=104.0 us | max= 9615 SPS | Mac dinh Arduino — trong dai 50..200 kHz (10-bit chuan)
  ADPS=110 (/ 64) | f_ADC= 250.0 kHz | T_conv= 52.0 us | max=19231 SPS | 250 kHz — hoi vuot 200 kHz, giam nhe do chinh xac
  ADPS=101 (/ 32) | f_ADC= 500.0 kHz | T_conv= 26.0 us | max=38462 SPS | 500 kHz — nhanh 4x, giam do chinh xac bit thap
  ADPS=100 (/ 16) | f_ADC=1000.0 kHz | T_conv= 13.0 us | max=76923 SPS | 1 MHz — nhanh 8x, chi nen dung khi chap nhan ~8-9 bit</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing a software filter can erase aliasing after the fact.</strong> Look back at Part B of Demo 03: all 8 consecutive samples of a <code>50 Hz</code> wave taken at <code>48 Hz</code> match a real <code>2 Hz</code> wave to <code>10<sup>&minus;15</sup></code>! Once high-frequency noise has folded down into your signal band inside the ADC, <em>no moving average, EMA, or FFT in software can ever separate it from a true slow signal</em>. You must kill frequencies above <code>f_s / 2</code> in <strong>analog hardware before the ADC pin</strong> (an RC anti-aliasing filter) or raise <code>f_s</code> well above twice the highest noise frequency first.</p></div>

<h4>3.2 ATmega328P prescaler speed vs. accuracy, and Channel Crosstalk</h4>
<p>Part D of Demo 03 shows why Arduino UNO defaults to <code>ADPS2:0 = 111</code> (prescaler <code>/128</code> &rArr; <code>125 kHz</code> ADC clock &rArr; <code>104 &mu;s</code> per normal 13-cycle conversion, ~9,615 SPS max; the very first conversion after turning <code>ADEN = 1</code> takes 25 ADC clocks). Per ATmega328P Datasheet Chapter 24 (<em>Prescaling and Conversion Timing</em>), full 10-bit accuracy requires an ADC clock between <strong>50 kHz and 200 kHz</strong>; cranking the prescaler down to <code>/16</code> (1 MHz) speeds sampling up 8&times; (~77 kSPS, handy for rough audio beat detection) at the cost of gradually losing effective bits.</p>
<p><strong>Channel Crosstalk (how reading <code>A0</code> can skew a high-impedance <code>A1</code>):</strong> remember that pins <code>A0..A5</code> all share <strong>one single ~14 pF Sample-and-Hold capacitor</strong> behind the <code>ADMUX</code> switch. Suppose <code>A0</code> sits at <code>5.00 V</code> and <code>A1</code> connects to a high-impedance sensor (say <code>200 k&Omega;</code>) sitting at <code>0.50 V</code>. Right after you read <code>A0</code>, that shared capacitor is charged to <code>5.00 V</code>! The instant you switch <code>ADMUX</code> to <code>A1</code>, the 200 k&Omega; source must drain the capacitor from <code>5.00 V</code> down to <code>0.50 V</code> during the tiny ~12 &mu;s acquisition window — it may not finish in time, so <code>A1</code> can read falsely high! You have three clean fixes: (1) lower source impedance to <code>&le; 10 k&Omega;</code> (datasheet recommendation) or add an op-amp buffer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>); (2) place a <code>100 nF</code> reservoir capacitor right at the <code>A1</code> pin (which also serves as part of your RC anti-aliasing filter!); (3) in firmware, perform a <strong>dummy read</strong> right after switching channels and discard the first result. And for ultra-clean single measurements, ATmega328P even offers the <strong>ADC Noise Reduction</strong> sleep mode we met in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">lesson 7.5</a>, which pauses the CPU clock while the SAR engine runs!</p>
<p><strong>Demo 05 (run on your machine):</strong> <code>chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh.c</code> simulates <code>ADMUX</code>, <code>ADCSRA</code>, <code>DIDR0</code>, and the shared 14 pF S&amp;H capacitor switching from <code>A0 = 5.00 V</code> straight to <code>A1 = 0.50 V (200 k&Omega;)</code>:</p>
<div class="out">=== DEMO 05: THANH GHI ADC AVR (ADMUX/ADCSRA/DIDR0) &amp; NHIEU XUYEN KENH (CROSSTALK) ===
Gia dinh minh hoa: Tu S&amp;H = 14 pF, t_nap = 12 us (1.5 chu ky @ 125 kHz), Vref = 5.0 V
Kenh A0 = 5.00 V (R_nguon = 1 kOhm) | Kenh A1 = 0.50 V (R_nguon = 200 kOhm -&gt; code ly tuong = 102)

Cau hinh thanh ghi: ADMUX=0x40 | ADCSRA=0x87 | DIDR0=0x03

1) Doc A0 (5.00 V, 1 kOhm)             | ADMUX=0x40 | V_tu=5.0000 V | raw=1023 (chuan 1023)
2) Chuyen sang A1 (lan 1 - BI NHIEM!)  | ADMUX=0x41 | V_tu=0.5619 V | raw= 115 (lech +13 buoc!)
3) Doc lai A1 (lan 2 - sau dummy read) | ADMUX=0x41 | V_tu=0.5009 V | raw= 102 (lech +0 buoc)
4) Sua phan cung (R_nguon A1 = 10 kOhm)| tau=0.14 us | V_tu=0.5000 V | raw= 102 (lech +0 buoc!)</div>
<p>Line 2 shows the mechanism in action: switching straight from <code>A0</code> to high-impedance <code>A1</code> leaves residual charge on the S&amp;H capacitor (<code>0.5619 V</code> instead of <code>0.5000 V</code>), pushing <code>raw</code> off by <strong>+13 steps</strong> (<code>115</code> instead of <code>102</code>) in this model. <em>Note:</em> the exact real-world offset depends on the specific MCU, internal MUX switch resistance, PCB capacitance, and ADC clock — the numbers in Demo 05 are an illustrative RC model (<code>14 pF</code>, <code>12 &mu;s</code>). When all channels already follow the datasheet rule (<code>R_src &le; 10 k&Omega;</code>, line 4, <code>&tau; = 0.14 &mu;s</code>), crosstalk is practically unnoticeable (<code>+0</code> steps even on the very first read). For high-impedance channels, a single dummy read (line 3) drops the error back to <code>+0</code> steps at 200 k&Omega;. (Wait until Practice Exercise 4 to see what happens at <code>500 k&Omega;</code> when even a single dummy read is no longer enough!)</p>

<h3>4. ESP32’s ADC: why it is famously nonlinear, the <code>ADC2</code> + Wi-Fi conflict, and how to read accurate millivolts</h3>
<p>When students upgrade from an Arduino UNO to an <strong>ESP32</strong> (covered fully in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chapter 11</a>), the first shock is usually the ADC. On paper, classic ESP32 (WROOM-32) boasts <em>two</em> 12-bit SAR ADCs (<code>0..4095</code>): <strong>ADC1</strong> (8 channels on GPIO 32–39) and <strong>ADC2</strong> (10 channels on GPIO 0, 2, 4, 12–15, 25–27). In real circuits, however, Espressif’s own ESP32 Datasheet and ESP-IDF ADC documentation highlight three major quirks you must design around:</p>
<ol>
<li><strong>Large chip-to-chip <code>Vref</code> spread + Attenuation nonlinearity &amp; dead zones:</strong> ESP32’s internal reference is nominally ~1.1 V, but varies noticeably from chip to chip (around <code>1000..1200 mV</code> per Espressif docs). To measure voltages higher than ~1 V, ESP32 places a selectable internal attenuator ahead of the ADC: <code>0 dB</code> (~0–950 mV), <code>2.5 dB</code> (~0–1250 mV), <code>6 dB</code> (~0–1750 mV), and the Arduino-ESP32 default <strong><code>11 dB</code></strong> (sometimes denoted <code>12 dB</code> in newer ESP-IDF). At <code>11 dB</code>, the transfer curve flattens into a <strong>bottom dead zone</strong> near 0 V (very low voltages stick at <code>0</code>) and bends sharply into <strong>early top saturation</strong> above ~2.5 V, slamming into <code>4095</code> well before <code>3.3 V</code>! Blindly computing <code>raw * 3.3 / 4095.0</code> can be off by <strong>hundreds of millivolts</strong>.</li>
<li><strong>High internal noise:</strong> digital switching and Wi-Fi RF bursts couple into ESP32’s analog core. Espressif explicitly recommends placing a <strong><code>100 nF</code> capacitor</strong> from the ADC pin to <code>GND</code> and averaging multiple samples (<em>multisampling</em> — covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a>).</li>
<li><strong>The <code>ADC2</code> vs. Wi-Fi hardware conflict:</strong> on classic ESP32, the Wi-Fi driver uses the <code>ADC2</code> peripheral internally. The moment you enable Wi-Fi, <strong><code>ADC2</code> pins (GPIO 0, 2, 4, 12–15, 25–27) cannot be read reliably</strong>! <strong>Golden rule for ESP32:</strong> always wire analog sensors to <strong><code>ADC1</code> (GPIO 32, 33, 34, 35, 36, 39)</strong> — note that GPIO 34–39 are <em>input-only</em> pins with no internal pull-up/pull-down, making them ideal dedicated ADC inputs! (Newer variants like ESP32-C3 and ESP32-S3 improve ADC linearity and curve-fitting calibration, though you still check each variant’s datasheet for ADC2 rules.)</li>
</ol>

<h4>4.1 How to read ESP32 ADC accurately (factory eFuse calibration)</h4>
<p>Because each ESP32 chip’s <code>Vref</code> and curve vary slightly, Espressif characterizes chips at the factory and burns calibration parameters into permanent <strong>eFuse</strong> memory. Never write <code>analogRead(pin) * 3.3 / 4095.0</code>! Instead:</p>
<ul>
<li><strong>In Arduino-ESP32:</strong> call <strong><code>analogReadMilliVolts(pin)</code></strong> — it automatically reads the chip’s eFuse calibration (Line Fitting / Two-Point / Curve Fitting depending on the chip) and returns calibrated millivolts directly!</li>
<li><strong>In ESP-IDF:</strong> use the official <code>adc_oneshot</code> driver (or <code>adc_continuous</code> with DMA, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>) paired with the <code>adc_cali</code> calibration driver.</li>
<li><strong>Design your voltage divider into the sweet spot (worked Li-ion battery example):</strong> keep your input signal inside ESP32’s linear zone (roughly <code>150 mV .. 2450 mV</code> at <code>11 dB</code>) so it never touches the bottom or top dead zones! For example, to measure a 1-cell <strong>Li-ion battery (<code>4.2 V</code> full, <code>3.0 V</code> empty)</strong> on <code>GPIO 34</code>: use a <code>1/2</code> divider with <strong><code>R1 = 100 k&Omega;</code> and <code>R2 = 100 k&Omega;</code></strong> &rArr; <code>V_pin = 4.2 &times; 100 / (100 + 100) = 2.10 V</code> at full charge (and <code>1.50 V</code> at empty), sitting squarely inside <code>150–2450 mV</code> with only <code>I = 4.2 V / 200 k&Omega; = 21 &mu;A</code> of continuous battery drain. Always add a <strong><code>100 nF</code> ceramic capacitor</strong> from the ADC pin to <code>GND</code>: because the divider’s Thevenin resistance (<code>R1 || R2 = 50 k&Omega;</code>) is above <code>10 k&Omega;</code>, that <code>100 nF</code> capacitor acts as a local charge reservoir for the S&amp;H switch! <em>Why not use <code>1 M&Omega; / 1 M&Omega;</code> to save even more current?</em> Because <code>R_th = 500 k&Omega;</code> violates the source-impedance principle from Section 3.2 — tiny ADC pin leakage current and slow S&amp;H recharging pull the reading significantly off!</li>
<li><strong>Need real 16-bit accuracy?</strong> Use an external I2C ADC such as the <strong><code>ADS1115</code></strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">lesson 10.2</a>) with its built-in precision reference and programmable gain amplifier — far cleaner than fighting ESP32’s internal ADC.</li>
</ul>
<pre><code class="language-cpp">// Proper Arduino-ESP32 ADC reading: use ADC1 (Wi-Fi safe!) + eFuse-calibrated analogReadMilliVolts()
// (Runs on Wokwi ESP32 / real board — see section 🔌 below; LUT math modeled in Demo 04)
static const int PIN_SENSOR_ADC1 = 34; // GPIO 34 = ADC1_CH6 (input-only, safe with Wi-Fi!)

void setup_esp32_adc() {
  analogReadResolution(12);                           // 0..4095
  analogSetPinAttenuation(PIN_SENSOR_ADC1, ADC_11db); // Widest range (keep signal ~150..2450 mV)
}

uint32_t read_sensor_mv_clean() {
  uint32_t sum_mv = 0;
  for (int i = 0; i &lt; 16; i++) {
    sum_mv += analogReadMilliVolts(PIN_SENSOR_ADC1);  // Uses factory eFuse calibration!
  }
  return sum_mv / 16u;
}</code></pre>

<p><strong>Demo 04 (run on your machine):</strong> <code>chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut.c</code> models an illustrative ESP32 11 dB nonlinear curve (bottom dead zone &le; 100 mV, gentle bow across 100–2450 mV, early compression/saturation hitting 4095 at 3120 mV) and contrasts the naive <code>raw * 3300 / 4095</code> formula against a 10-point piecewise-linear calibration lookup table (LUT):</p>
<div class="out">=== DEMO 04: DAC TUYEN PHI TUYEN CUA ESP32 ADC (11 dB) &amp; HIEU CHUAN BANG TRA ===
Luu y: Duong cong duoi day la MO HINH MINH HOA hien tuong vung chet day/dinh cua ESP32.

  Vin_that | raw_12b | Ngay tho (raw*3300/4095) | Sai ngay tho | Sau bu LUT | Sai sau LUT | Ghi chu
  ---------+---------+--------------------------+--------------+------------+-------------+-------------------------
      50 mV |     0   |            0.0 mV        |    -50.0 mV  |    100.0 mV |   +50.0 mV  | VUNG CHET DAY (dinh 0!)
     150 mV |    71   |           57.2 mV        |    -92.8 mV  |    150.4 mV |    +0.4 mV  | Dai tuyen tinh (tot)
     400 mV |   424   |          341.7 mV        |    -58.3 mV  |    400.7 mV |    +0.7 mV  | Dai tuyen tinh (tot)
     800 mV |   983   |          792.2 mV        |     -7.8 mV  |    801.0 mV |    +1.0 mV  | Dai tuyen tinh (tot)
    1250 mV |  1601   |         1290.2 mV        |    +40.2 mV  |   1251.8 mV |    +1.8 mV  | Dai tuyen tinh (tot)
    1800 mV |  2335   |         1881.7 mV        |    +81.7 mV  |   1801.5 mV |    +1.5 mV  | Dai tuyen tinh (tot)
    2200 mV |  2856   |         2301.5 mV        |   +101.5 mV  |   2199.9 mV |    -0.1 mV  | Dai tuyen tinh (tot)
    2550 mV |  3454   |         2783.4 mV        |   +233.4 mV  |   2560.5 mV |   +10.5 mV  | Vung cong dinh (nen tranh)
    2750 mV |  3847   |         3100.1 mV        |   +350.1 mV  |   2765.9 mV |   +15.9 mV  | Vung cong dinh (nen tranh)
    2920 mV |  4031   |         3248.4 mV        |   +328.4 mV  |   2937.4 mV |   +17.4 mV  | Vung cong dinh (nen tranh)
    3200 mV |  4095   |         3300.0 mV        |   +100.0 mV  |   3120.0 mV |   -80.0 mV  | BAO HOA SOM (dinh 4095!)

Tom tat trong dai hoat dong (150..2920 mV):
  Sai so cuc dai cong thuc ngay tho : 350.1 mV
  Sai so cuc dai sau bu LUT 10 diem : 17.4 mV (giam manh nho hieu chuan!)
  Canh bao: Ngoai vung [100..3120 mV], ADC da dinh 0 hoac 4095 -&gt; khong phan mem nao cuu duoc!</div>
<p>Look at three takeaways in that table: (1) the naive formula errs by up to <strong>+350.1 mV</strong> in the upper knee (and &minus;92.8 mV near the bottom!); (2) piecewise-linear calibration cuts error inside the linear zone (<code>150..2200 mV</code>) down to <strong>&le; 1.8 mV</strong> (and &le; 17.4 mV even up to 2920 mV); (3) at <code>50 mV</code> (stuck at <code>0</code>) and <code>3200 mV</code> (stuck at <code>4095</code>), information is permanently clipped — <strong>no calibration table can ever distinguish 10 mV from 90 mV or 3150 mV from 3280 mV</strong>. Always scale your hardware divider to keep signals inside the sweet spot!</p>

<table>
<thead><tr><th>Feature</th><th>ATmega328P (Arduino UNO)</th><th>ESP32 (WROOM-32)</th><th>STM32 (e.g., F1/F4)</th><th>External <code>ADS1115</code></th></tr></thead>
<tbody>
<tr><td><strong>Resolution</strong></td><td>10-bit (0..1023)</td><td>12-bit (0..4095)</td><td>12-bit (0..4095)</td><td>16-bit signed (I2C)</td></tr>
<tr><td><strong>Linearity</strong></td><td>Good (&plusmn;2 LSB typical @ 200 kHz)</td><td><strong>Poor at ends</strong> (needs eFuse cal)</td><td>Good + built-in self-cal + DMA</td><td>Excellent (sigma-delta)</td></tr>
<tr><td><strong>Reference <code>Vref</code></strong></td><td><code>AVCC</code>, <code>1.1 V</code> internal, or <code>AREF</code></td><td>~1.1 V internal + attenuation</td><td><code>VDDA</code> / <code>VREF+</code> + internal <code>VREFINT</code></td><td>Built-in precision reference + PGA</td></tr>
<tr><td><strong>Gotcha to remember</strong></td><td>Don’t short <code>AREF</code>; <code>R_src &le; 10 k&Omega;</code></td><td><strong><code>ADC2</code> blocked by Wi-Fi</strong>; 3.3 V max!</td><td>Enable ADC peripheral clock (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">12.3</a>)</td><td>Slower max SPS (up to 860 SPS)</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — two classic ESP32 ADC disasters: wiring to <code>ADC2</code> with Wi-Fi ON, and feeding 5 V into a 3.3 V pin.</strong> (1) Your prototype reads a soil sensor cleanly on <code>GPIO 13</code> (<code>ADC2_CH4</code>) during offline testing, then stops working the instant you add Wi-Fi/MQTT! Always pick <code>ADC1</code> (<code>GPIO 32, 33, 34, 35, 36, 39</code>) from Day 1. (2) Unlike a 5 V Arduino UNO, ESP32 pins are strictly <strong>3.3 V</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>): connecting a 5 V analog sensor module directly to an ESP32 ADC pin can permanently fry the chip — always step down with a properly sized voltage divider (such as the <code>100 k&Omega; / 100 k&Omega; + 100 nF</code> battery divider in Section 4.1, avoiding M&Omega;-scale resistors!) so maximum voltage stays inside the linear zone (~2.4 V).</p></div>

<h3>5. Real-world incidents, attacker angle, electrical safety, and the ADC design checklist</h3>
<p><strong>Real-world failure lesson — numeric type-conversion overflow in software (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">Ariane 5 Flight 501, June 4, 1996</a>):</strong> during the maiden launch of the European Ariane 5 rocket, the inertial guidance software converted a 64-bit floating-point horizontal-velocity value into a 16-bit signed integer without bounds checking; the value overflowed, raising an unhandled exception that crashed both the active and backup guidance computers and triggered self-destruction 37 seconds after liftoff (source: ESA Inquiry Board report). This was a <em>software type-conversion overflow</em>, not ADC saturation — and the exact embedded firmware takeaway is clear: whenever your code scales an ADC count into physical units or casts it into a narrower integer type (such as <code>int16_t</code> millivolts or centidegrees), <strong>always check bounds and clamp/guard against overflow before casting</strong>!</p>
<p><strong>Separate ADC hardware lesson — rail saturation &amp; broken-wire detection:</strong> independently of software type overflow, never trust a raw ADC count blindly. Always check for hardware rail saturation (<code>raw == 0</code> or <code>raw == MAX_CODE</code>) to detect clipped readings or disconnected sensors! That is why industrial sensors intentionally use “live-zero” ranges like <code>0.5–4.5 V</code> or <code>4–20 mA</code>: <code>0.5 V</code> means “zero pressure”, whereas <code>0.0 V</code> immediately triggers a <strong>WIRE BROKEN / SHORT CIRCUIT</strong> fault!</p>
<p><strong>Attacker &amp; electromagnetic interference angle (Aliasing Injection &amp; Faulty Battery Reads):</strong> in physical security and harsh industrial environments, an attacker (or a noisy nearby motor inverter) can inject high-frequency electromagnetic interference onto an unshielded analog sensor wire. Without an analog RC anti-aliasing filter before the ADC pin, that high-frequency burst folds straight down into the low-frequency band via aliasing — tricking a thermostat, smoke detector, or PID controller into false readings! Likewise, if <code>Vref</code> drifts undetected on a battery monitor, firmware can misreport battery charge or miss a low-voltage cutoff. <strong>Defense:</strong> (1) place an RC anti-aliasing filter and 100 nF decoupling capacitor right next to the ADC pin; (2) keep analog traces short and shielded away from motors/Wi-Fi antennas; (3) enforce plausibility/range checks and flag stuck <code>0</code> / <code>MAX_CODE</code> faults in firmware.</p>
<div class="callout danger"><p><strong>Electrical safety when measuring analog signals.</strong> (1) <strong>Never connect 220 V AC mains directly</strong> (even through a resistor divider!) to an Arduino or ESP32 ADC pin — mains wiring is earth-referenced and lethal, and can destroy your laptop via USB; mains voltage/current sensing requires proper galvanic isolation (isolated voltage/current transformer modules such as ZMPT101B / SCT-013) under qualified supervision. (2) Keep input voltages strictly within datasheet limits (ATmega328P: <code>&minus;0.5 V .. VCC + 0.5 V</code> per Section 28.1; ESP32: <code>0 .. 3.3 V</code>). (3) When measuring a LiPo/Li-ion pack with a divider, double-check resistor wiring before connecting the battery so you never short-circuit the cell.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Check signal range &amp; sensor type</div><div class="lz-nsub">Absolute voltage (LM35, battery) &rarr; use stable <code>Vref</code> (internal 1.1 V or precision IC). Ratiometric divider (pot, LDR, NTC) &rarr; use <code>Vref = AVCC</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Verify resolution &amp; real ENOB</div><div class="lz-nsub">Compute <code>1 LSB = Vref / 2<sup>N</sup></code>; if your sensor only uses 10% of the range, lower <code>Vref</code> or amplify with an op-amp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Choose sampling rate &amp; RC anti-aliasing filter</div><div class="lz-nsub">Keep <code>f_s &ge; 5..10 &times; f_max</code> (strictly <code>&gt; 2 &times; f_max</code>), and place an analog RC low-pass filter (<code>R &le; 10 k&Omega;</code>) right before the ADC pin.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Guard against crosstalk &amp; switching noise</div><div class="lz-nsub">Disable digital buffers (<code>DIDR0</code> on AVR), keep source impedance low or add a <code>100 nF</code> cap + dummy read after switching MUX channels.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Respect chip-specific quirks</div><div class="lz-nsub">On ESP32: always pick <code>ADC1</code> (GPIO 32–39), stay inside ~150–2450 mV, and call <code>analogReadMilliVolts()</code> instead of raw linear math.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Validate, filter &amp; calibrate</div><div class="lz-nsub">Detect saturation/broken-wire faults first, then apply digital filtering (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2</a>) and two-point calibration (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3</a>).</div></div></div>
</div>

<h3>Run all 5 demos step by step on your computer</h3>
<p>You need no hardware at all to verify every equation and register behavior in this lesson. Open a terminal in the project folder on macOS, Linux, or Windows (with <code>cc</code>/<code>gcc</code> and Node.js 22+) and run:</p>
<pre><code class="language-bash"># 1) Quantization, LSB table, ideal SNR &amp; ENOB collapse under noise
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c -lm
./chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob

# 2) Vref drift vs internal 1.1 V, ratiometric cancellation &amp; Secret Voltmeter
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le.c -lm
./chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le

# 3) Nyquist-Shannon, 50 Hz mains aliasing proof, RC anti-aliasing &amp; AVR prescalers
node chay/emb-8-1-adc-sau/03-nyquist-va-aliasing.mjs

# 4) ESP32 nonlinear 11 dB curve, dead zones &amp; 10-point LUT calibration
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut.c -lm
./chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut

# 5) ATmega328P registers (ADMUX/ADCSRA/DIDR0) &amp; S&amp;H channel crosstalk
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh.c -lm
./chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh</code></pre>

<h3>🔌 Try it in a simulator</h3>
<p>Wokwi runs new Arduino UNO and ESP32 projects directly in your browser <strong>with no login required</strong> (and Falstad runs analog RC filters with no login either).</p>

<h4>Simulator A — Wokwi Arduino UNO: Direct <code>ADMUX</code>/<code>ADCSRA</code>/<code>DIDR0</code> registers + Secret Voltmeter + <code>AVCC</code> vs. <code>1.1 V</code></h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, click <strong>+</strong> to add one <strong>Potentiometer</strong> (<code>wokwi-potentiometer</code>), and wire it according to this table:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>Connect to Arduino UNO</th><th>Role</th></tr></thead>
<tbody>
<tr><td>Potentiometer</td><td><code>VCC</code></td><td><code>5V</code></td><td>Top of voltage divider</td></tr>
<tr><td>Potentiometer</td><td><code>SIG</code></td><td><code>A0</code></td><td>Simulated analog sensor voltage (0..5 V)</td></tr>
<tr><td>Potentiometer</td><td><code>GND</code></td><td><code>GND</code></td><td>Common ground</td></tr>
</tbody>
</table>
<p>Paste this firmware into <code>sketch.ino</code> (runs on Wokwi / real UNO — logic matches Demo 02 and Demo 05 above):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Register-level ADC (ADMUX/ADCSRA/DIDR0), AVCC vs 1.1V &amp; Secret Voltmeter
#include &lt;avr/io.h&gt;

static uint16_t adc_read_reg(uint8_t admux_val) {
  ADMUX = admux_val;
  delay(2);                              // Wait for reference/MUX to settle
  ADCSRA |= (1u &lt;&lt; ADSC);                // Dummy conversion (discard 1st sample!)
  while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}
  ADCSRA |= (1u &lt;&lt; ADSC);                // Real conversion
  while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}
  return ADC;                            // Reads ADCL then ADCH safely
}

void setup() {
  Serial.begin(115200);
  // Enable ADC, prescaler /128 (125 kHz @ 16 MHz), disable digital input buffer on A0
  ADCSRA = (1u &lt;&lt; ADEN) | (1u &lt;&lt; ADPS2) | (1u &lt;&lt; ADPS1) | (1u &lt;&lt; ADPS0);
  DIDR0  = (1u &lt;&lt; ADC0D);
  Serial.println(F("=== ATmega328P Register ADC: AVCC vs 1.1V Internal &amp; Secret Voltmeter ==="));
}

void loop() {
  // 1) Measure own VCC via MUX=1110 (1.1V bandgap) with Vref=AVCC
  uint16_t raw_bg = adc_read_reg((1u &lt;&lt; REFS0) | 0x0Eu);
  uint32_t vcc_mv = (raw_bg &gt; 0u) ? ((1100UL * 1024UL) / raw_bg) : 0UL;

  // 2) Read A0 against AVCC (0..5 V full scale)
  uint16_t raw_5v = adc_read_reg((1u &lt;&lt; REFS0) | 0x00u);
  float mv_5v = ((float)raw_5v + 0.5f) * (float)vcc_mv / 1024.0f;

  // 3) Read A0 against Internal 1.1 V (0..1.1 V high-resolution scale; saturates above 1.1 V!)
  uint16_t raw_1v1 = adc_read_reg((1u &lt;&lt; REFS1) | (1u &lt;&lt; REFS0) | 0x00u);
  float mv_1v1 = ((float)raw_1v1 + 0.5f) * 1100.0f / 1024.0f;

  Serial.print(F("VCC~=")); Serial.print(vcc_mv);
  Serial.print(F(" mV | A0(AVCC): raw=")); Serial.print(raw_5v);
  Serial.print(F(" (")); Serial.print(mv_5v, 1);
  Serial.print(F(" mV) | A0(1.1V): raw=")); Serial.print(raw_1v1);
  Serial.print(F(" (")); Serial.print(mv_1v1, 1);
  Serial.print(F(" mV)"));
  if (raw_1v1 == 1023u) Serial.print(F(" [SATURATED &gt;1.1V!]"));
  Serial.println();
  delay(500);
}</code></pre>
<p><strong>You will see:</strong> Serial Monitor prints <code>VCC~=5006 mV</code> (around 5000 mV from reading the internal 1.1 V channel with zero extra wires!). Turn the potentiometer slowly near the bottom (between 0 V and 1.0 V): watch <code>A0(1.1V)</code> jump by ~4.5&times; finer raw counts than <code>A0(AVCC)</code> while agreeing on millivolts! Turn the knob past 1.1 V and watch <code>A0(1.1V)</code> pin at <code>raw=1023 [SATURATED &gt;1.1V!]</code> while <code>A0(AVCC)</code> continues tracking cleanly up to 5 V.</p>

<h4>Simulator B — Wokwi ESP32: Wi-Fi-safe <code>ADC1</code> (GPIO 34) + <code>analogReadMilliVolts()</code> vs. naive math</h4>
<p>Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, add one <strong>Potentiometer</strong> (<code>wokwi-potentiometer</code>), and wire it strictly to <strong>3.3 V</strong> and an <strong>ADC1</strong> pin:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>Connect to ESP32</th><th>Role</th></tr></thead>
<tbody>
<tr><td>Potentiometer</td><td><code>VCC</code></td><td><code>3V3</code></td><td>Strictly 3.3 V (NEVER 5 V!)</td></tr>
<tr><td>Potentiometer</td><td><code>SIG</code></td><td><code>GPIO 34</code> (<code>D34</code>)</td><td><code>ADC1_CH6</code> — input-only, safe with Wi-Fi ON</td></tr>
<tr><td>Potentiometer</td><td><code>GND</code></td><td><code>GND</code></td><td>Common ground</td></tr>
</tbody>
</table>
<p>Paste this firmware into <code>sketch.ino</code> (runs on Wokwi ESP32 / real board — logic mirrors Demo 04 above):</p>
<pre><code class="language-cpp">// Wokwi ESP32: ADC1 (GPIO 34) comparing raw*3300/4095 vs eFuse-calibrated analogReadMilliVolts()
static const int PIN_POT_ADC1 = 34; // ADC1_CH6 (safe even when Wi-Fi is active!)

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_POT_ADC1, ADC_11db);
  Serial.println("=== ESP32 ADC1 (GPIO 34): raw vs analogReadMilliVolts() ===");
}

void loop() {
  uint32_t sum_raw = 0;
  uint32_t sum_mv  = 0;
  for (int i = 0; i &lt; 16; i++) {
    sum_raw += analogRead(PIN_POT_ADC1);
    sum_mv  += analogReadMilliVolts(PIN_POT_ADC1);
  }
  uint32_t raw_avg = sum_raw / 16u;
  uint32_t mv_cal  = sum_mv / 16u;
  float mv_naive   = (float)raw_avg * 3300.0f / 4095.0f;

  Serial.print("raw="); Serial.print(raw_avg);
  Serial.print(" | naive="); Serial.print(mv_naive, 1);
  Serial.print(" mV | analogReadMilliVolts="); Serial.print(mv_cal);
  Serial.print(" mV | diff="); Serial.print(mv_naive - (float)mv_cal, 1);
  Serial.print(" mV");
  if (raw_avg == 0u || raw_avg == 4095u) Serial.print(" [RAIL CLIPPED!]");
  Serial.println();
  delay(400);
}</code></pre>
<p><strong>You will see:</strong> as you sweep the knob from end to end, Serial Monitor prints both the naive linear estimate and <code>analogReadMilliVolts()</code> side by side (note: Wokwi’s simulator uses an idealized ADC model so the difference stays small in simulation, whereas on a real physical ESP32 DevKit you immediately see tens to hundreds of millivolts of difference near the bottom and top!). Also notice the <code>[RAIL CLIPPED!]</code> guard firing whenever the knob hits either rail — exactly the defensive check real firmware uses.</p>

<h4>Simulator C (quick 2-minute analog test) — Falstad RC Anti-Aliasing Filter</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (no login required), clear the canvas (<em>Circuits &rarr; Blank Circuit</em>), and draw an AC voltage source (<code>1 V</code> peak) feeding a series <code>10 k&Omega;</code> resistor into a <code>100 nF</code> capacitor to <code>GND</code> (<code>f_c &approx; 159.2 Hz</code>, matching Demo 03 Part C). Right-click the node between R and C &rarr; <em>View in New Scope</em>. <strong>You will see:</strong> (1) at <code>10 Hz</code> the capacitor voltage tracks the input at ~99.8%, and at <code>50 Hz</code> it still passes ~95.4% (so <code>159 Hz</code> does <em>not</em> block 50 Hz aliasing at <code>f_s = 48 Hz</code> — it is for oversampling at e.g. 500 Hz while shrinking <code>2000 Hz</code> noise to under 8%); (2) now edit the capacitor from <code>100 nF</code> to <code>1 &mu;F</code> (<code>f_c &approx; 15.9 Hz</code>) and set the AC source to <code>50 Hz</code>: the wave drops to ~30% amplitude — proving firsthand that a 1st-order RC rolls off gradually rather than like a brick wall, which is why real systems combine RC filtering with <code>f_s &ge; 5–10&times;</code>!</p>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Measurement Error Budget spreadsheet.</strong> Before buying components, hardware engineers sum every tolerance in the analog chain: sensor accuracy + voltage-divider resistor tolerance (1% vs. 0.1%) + <code>Vref</code> drift over temperature + ADC INL/DNL + quantization. That single spreadsheet tells you immediately whether an internal MCU ADC is enough or whether the BOM needs a precision external reference or <code>ADS1115</code>.</li>
<li><strong>Clean analog PCB layout (connecting <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">lesson 4.5</a>).</strong> Production PCBs place <code>100 nF</code> ceramic capacitors physically millimeters from <code>AVCC</code>, <code>AREF</code>, and every ADC pin, route sensitive analog traces far away from switching buck converters, motors, and Wi-Fi antennas, and keep a solid ground return path so digital ground bounce does not shift <code>Vref</code>.</li>
<li><strong>Timer-triggered ADC + DMA instead of <code>analogRead()</code> + <code>delay()</code>.</strong> Calling <code>analogRead()</code> inside <code>loop()</code> introduces timing jitter (samples are no longer evenly spaced, which ruins FFT and PID derivatives!). In production STM32 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>) or ESP-IDF <code>adc_continuous</code> firmware, a hardware timer triggers conversions at an exact rock-steady <code>f_s</code> and DMA streams samples straight into a RAM ring buffer with zero CPU overhead.</li>
<li><strong>Plausibility &amp; open-wire fault detection (MISRA-style defensive firmware).</strong> Safety-critical firmware (automotive, medical, battery BMS) never feeds raw ADC values directly into a PID loop (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-1-pid">lesson 16.1</a>) without first checking rail saturation, out-of-range faults, and slew-rate limits so a loose connector triggers a safe fallback instead of burning out a heater or motor.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“When should you use <code>Vref = AVCC</code>, and when must you use a fixed internal/external reference?”</strong><br><em>Short answer:</em> Use <code>Vref = AVCC</code> for <strong>ratiometric</strong> sensors powered by the same <code>AVCC</code> rail (potentiometers, LDR/NTC voltage dividers), because supply voltage changes cancel out mathematically in <code>Vin / Vref</code>. Use a <strong>fixed stable reference</strong> (internal bandgap or external IC) for <strong>absolute</strong> voltage sensors (LM35, battery monitors), where a sagging <code>AVCC</code> would otherwise create a direct proportional measurement error.</li>
<li><strong>“What is aliasing, and why can’t a moving-average filter in firmware remove 50 Hz noise if you sample at 48 Hz?”</strong><br><em>Short answer:</em> By the Nyquist–Shannon theorem, any frequency above <code>f_s / 2</code> folds down into <code>[0, f_s / 2]</code>. Sampling 50 Hz interference at 48 Hz aliases it into a <code>2 Hz</code> signal whose sample values are mathematically indistinguishable from a genuine 2 Hz signal. Software filters cannot tell them apart — you must attenuate frequencies above <code>f_s / 2</code> with an analog RC anti-aliasing filter before the ADC pin (or oversample well above 100 Hz first).</li>
<li><strong>“You read <code>A0</code> (5 V) and immediately read <code>A1</code> (connected to a 200 k&Omega; divider at 0.5 V), and <code>A1</code> reads too high. Why, and how do you fix it?”</strong><br><em>Short answer:</em> Channel crosstalk via the shared internal Sample-and-Hold capacitor (~14 pF on ATmega328P): after reading 5 V on <code>A0</code>, the high 200 k&Omega; source impedance on <code>A1</code> cannot discharge the capacitor in time during the short acquisition window. Fixes: reduce source impedance to <code>&le; 10 k&Omega;</code> or buffer with an op-amp, add a <code>100 nF</code> capacitor at <code>A1</code>, and/or perform a dummy read after switching channels.</li>
<li><strong>“What are the main pitfalls of using the built-in ADC on a classic ESP32 in a Wi-Fi IoT product?”</strong><br><em>Short answer:</em> Three big ones: (1) <code>ADC2</code> conflicts with the Wi-Fi driver, so always put analog sensors on <code>ADC1</code> (GPIO 32–39); (2) strong nonlinearity plus bottom/top dead zones at 11 dB attenuation, so keep signals in the linear sweet spot (~150–2450 mV), add a <code>100 nF</code> decoupling cap, and read eFuse-calibrated <code>analogReadMilliVolts()</code> (or ESP-IDF <code>adc_cali</code>) instead of raw linear scaling; (3) pins are strictly 3.3 V max, and for high-precision measurements an external I2C ADC like <code>ADS1115</code> is preferred.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Prerequisites reviewed here:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1 analogRead</a> &middot; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 6.4 LM35 &amp; internal 1.1 V</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3 Voltage dividers</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 RC filters &amp; decoupling capacitors</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6 Op-amps &amp; SAR ADC algorithm</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Logic levels (5 V vs. 3.3 V)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Sleep modes (ADC Noise Reduction)</a> &middot; <a href="/courses/mathematics-for-engineering">MAE101 Engineering Math</a>.</li>
<li><strong>What comes next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2 Digital filtering (moving average, EMA, median)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3 Calibrating sensors (offset, gain, two-point)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 Analog outputs: DAC &amp; PWM + RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">8.5 Chapter 8 Lab &amp; Project Milestone</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 I2C bus (connecting external ADS1115)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 ESP32 pins &amp; family</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 ADC + DMA on STM32</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Measure ENOB loss at <code>1.00 mVrms</code> noise in Demo 01:</strong> open <code>chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c</code>. In Section C of <code>main()</code>, add a fourth call with <code>lcg_state = 123456789u; eval_sine_quantization(12, 3.3, 0.0010);</code>, recompile, and run. Record the exact measured <code>SNR_thuc</code> and <code>ENOB</code>.</li>
<li><strong>Check <code>Vref</code> drift at higher temperature in Demo 02:</strong> open <code>chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le.c</code>. Change <code>T_TRUE</code> from <code>27.0</code> to <code>40.0</code> (40 &deg;C &rArr; LM35 = <code>0.400 V</code>), recompile, and run. Compare the error at <code>VCC = 4.50 V</code> between <code>Vref = AVCC</code> and <code>Vref = 1.1 V</code> internal.</li>
<li><strong>Test another aliasing frequency &amp; RC filter in Demo 03:</strong> open <code>chay/emb-8-1-adc-sau/03-nyquist-va-aliasing.mjs</code>. Add <code>42</code> to <code>fsList</code>, and add <code>{ name: 'R=4.7 kOhm, C=100 nF', r: 4.7e3, c: 100e-9, fSig: 50, fNoise: 5000 }</code> to <code>filters</code>. Run with <code>node</code> and record both <code>f_alias</code> at <code>42 Hz</code> and the RC filter’s <code>fc</code> and attenuation at <code>5000 Hz</code>.</li>
<li><strong>Prove when a single dummy read is NOT enough in Demo 05:</strong> open <code>chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh.c</code>. Inside <code>adc_channel_r_ohm()</code>, raise channel 1’s resistance from <code>200000.0</code> to <code>500000.0</code> (500 k&Omega;), recompile, and run. Observe how badly BOTH read #1 and read #2 (after one dummy read) stay corrupted. <em>(Note: Wokwi’s ideal ADC model does not simulate S&amp;H capacitor crosstalk, which is why we test this physical RC effect in Demo 05.)</em></li>
<li><strong>Verify register-level <code>AVCC</code> vs. <code>1.1 V</code> saturation on Wokwi UNO (Simulator A):</strong> open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, wire the potentiometer and run Simulator A’s sketch. Confirm the Secret Voltmeter prints <code>VCC~=5006 mV</code>, compare <code>A0(AVCC)</code> vs. <code>A0(1.1V)</code> below 1.0 V, then turn the knob past 1.1 V to observe <code>A0(1.1V)</code> saturating at <code>raw=1023 [SATURATED &gt;1.1V!]</code> while <code>A0(AVCC)</code> keeps tracking cleanly up to 5 V.</li>
</ol>
<p><strong>Done when:</strong> Demo 01 reports <code>SNR_thuc=60.95 dB</code> and <code>ENOB=9.83 bit</code> (losing <code>2.17 bit</code>) at <code>1.00 mVrms</code>; Demo 02 at <code>40.0 C</code> / <code>4.50 V</code> shows <code>Vref=AVCC</code> jumping to <code>44.68 C (+4.68)</code> while <code>Vref=1.1V</code> holds at <code>40.01 C (+0.01)</code>; Demo 03 shows <code>fs = 42 Hz</code> aliasing 50 Hz to <code>8.0 Hz</code> and the <code>4.7 k&Omega; + 100 nF</code> filter having <code>fc = 338.6 Hz</code> with <code>6.8% (-23.4 dB)</code> at <code>5000 Hz</code>; Demo 05 at <code>500 k&Omega;</code> shows read #1 at <code>raw=268 (+166)</code> and read #2 STILL off at <code>raw=132 (+30)</code>; and Wokwi Simulator A prints <code>VCC~=5006 mV</code> plus <code>[SATURATED &gt;1.1V!]</code> above 1.1 V.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quantization &amp; 1 LSB (<code>Q</code>)</span><span class="v">Mapping a continuous voltage onto <code>2<sup>N</sup></code> discrete steps of width <code>Vref / 2<sup>N</sup></code>, introducing an unavoidable &plusmn;0.5 LSB rounding error.</span></div>
<div class="kv"><span class="k">SNR &amp; ENOB (Effective Number of Bits)</span><span class="v">Ideal quantization SNR is <code>6.02N + 1.76 dB</code>; ENOB measures how many clean bits remain once real electrical noise and distortion are counted.</span></div>
<div class="kv"><span class="k">DNL &amp; INL (Nonlinearity)</span><span class="v">DNL is the width error of an individual ADC step (<code>&le; &minus;1 LSB</code> causes missing codes); INL is the total curve bend away from an ideal straight line.</span></div>
<div class="kv"><span class="k">Ratiometric vs. Absolute Measurement</span><span class="v">Ratiometric sensors scale with <code>VCC</code> so <code>Vref = AVCC</code> cancels supply drift; absolute sensors output fixed voltages and require a stable <code>Vref</code>.</span></div>
<div class="kv"><span class="k"><code>ADMUX</code> / <code>ADCSRA</code> / <code>DIDR0</code></span><span class="v">ATmega328P registers selecting <code>Vref</code> &amp; channel (including <code>MUX=1110</code> internal 1.1 V), controlling ADC prescaler/start, and disabling noisy digital input buffers.</span></div>
<div class="kv"><span class="k">Nyquist–Shannon Theorem &amp; Aliasing</span><span class="v">You must sample strictly faster than <code>2 &times; f_max</code>, or high-frequency signals fold irreversibly into lower phantom frequencies (<code>|f_in &minus; k&middot;f_s|</code>).</span></div>
<div class="kv"><span class="k">Anti-Aliasing Filter &amp; Channel Crosstalk</span><span class="v">An analog RC low-pass filter ahead of the ADC pin stops aliasing; high source impedance causes charge left on the shared S&amp;H capacitor to pollute the next channel.</span></div>
<div class="kv"><span class="k">ESP32 <code>ADC1</code> / <code>ADC2</code> &amp; eFuse Calibration</span><span class="v">Classic ESP32’s 12-bit ADC has dead zones at both ends and <code>ADC2</code> conflicts with Wi-Fi — use <code>ADC1</code> (GPIO 32–39) with <code>analogReadMilliVolts()</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Quantization divides <code>Vref</code> into <code>2<sup>N</sup></code> bins of width <code>1 LSB = Vref / 2<sup>N</sup></code>: bin-center reconstruction <code>(code + 0.5) &times; Vref / 2<sup>N</sup></code> keeps ideal error within &plusmn;0.5 LSB, while real circuit noise quickly drags a 12-bit ADC’s ENOB down to 8–9 bits.</li>
<li>Always separate <strong>ratiometric</strong> sensors (use <code>Vref = AVCC</code> so supply sag cancels) from <strong>absolute</strong> sensors (use a stable internal <code>1.1 V</code> bandgap or external precision reference — and never short <code>AREF</code> before calling <code>analogReference(EXTERNAL)</code>).</li>
<li>On ATmega328P, keep the ADC clock inside 50–200 kHz (default <code>/128 = 125 kHz</code>, 104 &mu;s/sample), disable digital buffers with <code>DIDR0</code>, keep source impedance <code>&le; 10 k&Omega;</code> (or add a 100 nF cap + dummy read) to avoid S&amp;H crosstalk, and use <code>MUX = 1110</code> to measure your own <code>VCC</code> without extra parts.</li>
<li>Respect Nyquist (<code>f_s &gt; 2 &times; f_max</code>, practically <code>5–10&times;</code>): once 50 Hz hum or RF noise aliases into your baseband, no software filter can rescue it — always block it beforehand with an analog RC anti-aliasing filter.</li>
<li>On classic ESP32, wire analog sensors strictly to <code>ADC1</code> (GPIO 32–39, Wi-Fi safe), stay inside the ~150–2450 mV linear sweet spot (never feed 5 V!), add a <code>100 nF</code> pin capacitor, and call <code>analogReadMilliVolts()</code> (or use an external <code>ADS1115</code> when real 16-bit accuracy matters).</li>
<li>Treat every ADC value defensively: guard against rail saturation (<code>0</code> / <code>MAX_CODE</code>) and broken-wire faults before passing readings to digital filters (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a>) and calibration (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">lesson 8.3</a>).</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chapter 24 (Analog-to-Digital Converter): official ADMUX, ADCSRA, DIDR0 registers, 50–200 kHz ADC clock rule, AREF safety warning, and 1024 conversion formula.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP32 Series Datasheet</span><span class="lc-sub">Official specifications for ESP32’s two 12-bit SAR ADCs, ADC1 vs. ADC2 GPIO mapping, input-only pins 34–39, and absolute maximum 3.3 V electrical ratings.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Official ADC Oneshot, Continuous (DMA), Attenuation, Noise Minimization (100 nF cap + multisampling), and eFuse Calibration (adc_cali) documentation.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Run Simulator A directly in your browser to test ADMUX/ADCSRA/DIDR0 registers, Secret Voltmeter VCC reading, and AVCC vs. 1.1 V internal reference.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Wokwi ESP32 Simulator (no login required)</span><span class="lc-sub">Run Simulator B directly in your browser on Wi-Fi-safe ADC1 GPIO 34 to compare naive scaling against analogReadMilliVolts() and rail-clip detection.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · ADC chuyên sâu</span>
<h2>Một con số từ <code>analogRead()</code> không phải sự thật tuyệt đối — muốn đo chính xác, bạn phải làm chủ lượng tử hoá, điện áp tham chiếu <code>Vref</code>, định lý Nyquist và sự phi tuyến của ADC</h2>
<p class="lead">Gọi <code>analogRead(A0)</code> trên Arduino UNO bạn nhận về số nguyên từ <code>0</code> tới <code>1023</code>; gọi trên ESP32 bạn nhận từ <code>0</code> tới <code>4095</code>. Thế nhưng hai sinh viên lắp cùng một cảm biến nhiệt độ lại thường thấy số đo lệch nhau 2–3 &deg;C hoặc nhảy loạn xạ ngay khi bật Wi-Fi. Ở bài này, bạn đi xuống dưới lớp vỏ hàm thư viện để làm chủ trọn vẹn bốn trụ cột của phép đo tương tự thực chiến: <strong>lượng tử hoá &amp; số bit hiệu dụng ENOB</strong>, <strong>sai số trôi điện áp tham chiếu (<code>Vref</code>) so với đo tỷ lệ (<em>ratiometric</em>)</strong>, <strong>tần số lấy mẫu, thanh ghi ATmega328P, nhiễu xuyên kênh &amp; hiện tượng gập tần Nyquist</strong>, và <strong>đặc tuyến phi tuyến nổi tiếng của ADC 12 bit trên ESP32</strong>.</p>

<h3>0. Từ một dòng <code>analogRead()</code> tới phép đo kỹ thuật thật</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Đã học ở IOT102 bài 5.1</a> (<code>analogRead</code>, 10 bit <code>0..1023</code>), <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 bài 6.4</a> (đổi millivolt của LM35 ra &deg;C và gợi mở tham chiếu nội 1,1 V), và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a> của chính khoá này (nơi ta đã mở nắp thuật toán SAR “cân quả cân nhị phân” và tụ lấy mẫu 14 pF). Sang Chương 8, ta bước từ “hiểu nguyên lý ADC” sang <strong>thiết kế kênh đo đáng tin cậy và lần ra từng millivolt sai số</strong>.</p>
<p><strong>Nhắc nhanh để bài tự đủ hoàn toàn.</strong> Một đại lượng <strong>tương tự (<em>analog</em>)</strong> như điện áp, ánh sáng, nhiệt độ hay âm thanh biến thiên trơn liên tục với vô hạn giá trị trung gian, trong khi vi điều khiển chỉ lưu được số nguyên <strong>số (<em>digital</em>)</strong> ghép từ các <strong>bit</strong> (<code>0</code> hoặc <code>1</code>). Với <em>N</em> bit, bộ chuyển đổi tương tự sang số <strong>ADC (<em>Analog-to-Digital Converter</em>)</strong> chia dải đo thành <code>2<sup>N</sup></code> nấc rời rạc. <strong>Tần số (<em>frequency</em>)</strong>, đo bằng hertz (Hz), đếm số chu kỳ lặp lại trọn vẹn của một sóng trong một giây (ví dụ điện lưới ở Việt Nam dao động 50 Hz — 50 chu kỳ mỗi giây).</p>
<p><strong>Liên tưởng đời thường — bốn cách một chiếc thước kẻ lừa bạn.</strong> Đo điện áp bằng ADC hệt như đo một chiếc bàn gỗ bằng thước kẻ và máy ảnh:</p>
<ul>
<li><strong>Lượng tử hoá (<em>quantization</em>)</strong> là khoảng cách giữa các vạch chia trên thước: thước chỉ có vạch từng 1 cm thì chiếc bàn dài 100,4 cm buộc phải làm tròn thành 100 cm.</li>
<li><strong>Trôi <code>Vref</code> (<em>reference drift</em>)</strong> giống như đo bằng một <em>sợi thước dây cao su</em>: gặp nóng dây co ngắn lại, thế là đúng chiếc bàn cũ bỗng đo ra thành 106 cm!</li>
<li><strong>Tần số lấy mẫu &amp; gập tần (<em>Nyquist aliasing</em>)</strong> giống như chụp ảnh cánh quạt trần đang quay mỗi giây một tấm: chụp quá chậm thì trong ảnh, cánh quạt trông như đang đứng im hoặc quay ngược chậm rì.</li>
<li><strong>Phi tuyến (<em>nonlinearity</em> — như ADC của ESP32)</strong> giống như một chiếc thước nhựa bị cong vênh khiến các vạch ở hai đầu bị nén bẹp lại.</li>
</ul>
<p>Bạn gặp đúng bốn lỗi này ngoài đời thật từ phòng lab trường tới dự án đi làm:</p>
<ul>
<li><strong>Lab IOT102 ở trường (sụt áp cổng USB):</strong> cổng USB laptop khi gánh thêm board và vài đèn LED thường chỉ còn khoảng ~4,75 V thay vì đúng 5,00 V. Cảm biến LM35 trong phòng 27 &deg;C vẫn xuất đúng 0,270 V, nhưng Arduino UNO lại in ~28,6 &deg;C vì “chiếc thước mặc định” (<code>Vref = AVCC</code>) đã bị co ngắn!</li>
<li><strong>Đồ án nhóm nâng cấp lên ESP32:</strong> nhiều bạn mắc cầu chia áp đo pin Li-ion vào chân ESP32, lấy <code>raw * 3.3 / 4095.0</code> rồi ngơ ngác thấy điện áp lệch cả trăm millivolt ở vùng đỉnh — và ngay khi thêm dòng <code>WiFi.begin()</code> thì hàm <code>analogRead()</code> hỏng hẳn (xung đột kinh điển của khối <code>ADC2</code>).</li>
<li><strong>Liên hệ backend &amp; dashboard (<code>cuongthai.com</code>):</strong> khi backend <a href="/courses/nodejs">Node.js</a> + <a href="/courses/postgresql">PostgreSQL</a> nhận dữ liệu cảm biến gửi từ ESP32 lên, bất kỳ sai lệch <code>Vref</code>, bão hoà vùng chết hay nhiễu 50 Hz gập tần nào ở tầng ADC đều chui thẳng vào cơ sở dữ liệu và lên biểu đồ như những con số “sạch đẹp mà sai bét”. Không câu lệnh SQL nào cứu lại được thông tin đã bị méo ngay từ lúc số hoá.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Khâu 1</span><span class="lz-t">Tín hiệu vật lý &amp; cảm biến</span><span class="lz-d">Nhiệt độ, ánh sáng, áp pin hay âm thanh biến thành điện áp liên tục (thường dính kèm nhiễu điện lưới 50 Hz hoặc nhiễu nguồn xung).</span></div>
<div class="lz-step"><span class="lz-k">Khâu 2</span><span class="lz-t">Điều hoà &amp; lọc RC chống gập tần</span><span class="lz-d">Cầu chia áp, đệm op-amp và mạch lọc thông thấp RC tương tự bóp chết tần số trên <code>f_s / 2</code> <em>trước khi</em> vào chân ADC.</span></div>
<div class="lz-step"><span class="lz-k">Khâu 3</span><span class="lz-t">Bộ chọn kênh MUX &amp; Tụ giữ mẫu</span><span class="lz-d">Công tắc nội nạp tụ lấy mẫu ~14 pF trong cửa sổ lấy mẫu rất ngắn rồi ngắt ra để “đóng băng” điện áp.</span></div>
<div class="lz-step"><span class="lz-k">Khâu 4</span><span class="lz-t">Lượng tử hoá SAR so với <code>Vref</code></span><span class="lz-d">Bộ xấp xỉ liên tiếp so sánh điện tích đóng băng từng bit một với thước <code>Vref</code> để ra số nguyên <em>N</em> bit.</span></div>
<div class="lz-step"><span class="lz-k">Khâu 5</span><span class="lz-t">Đổi đơn vị, lọc số &amp; hiệu chuẩn</span><span class="lz-d">Firmware kiểm tra bão hoà (<code>0</code> / <code>MAX</code>), đổi ra millivolt, rồi mới đi qua lọc số (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>) và hiệu chuẩn (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">bài 8.3</a>).</span></div>
</div>

<h3>1. Lượng tử hoá (Quantization): độ phân giải, sai số &plusmn;0,5 LSB, SNR/ENOB và 1024 hay 1023</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy hình dung một chiếc cầu thang có chiều cao mỗi bậc cố định. Trên con dốc trơn bạn có thể đứng ở độ cao đúng 1,73 m, nhưng khi phải báo vị trí theo bậc thang, bạn chỉ được chọn “bậc 17” (1,70 m) hoặc “bậc 18” (1,80 m). Khoảng làm tròn không thể tránh khỏi giữa con dốc trơn và bậc thang rời rạc chính là <strong>sai số lượng tử hoá (<em>quantization error</em>)</strong>.</p>
<p>Mọi bộ ADC đều được mô tả trước hết bởi <strong>độ phân giải (<em>resolution</em>)</strong> là <em>N</em> bit và kích thước 1 nấc <strong>LSB (<em>Least Significant Bit</em> — bit có trọng số thấp nhất)</strong>:</p>
<p><code>1 LSB = Q = Vref / 2<sup>N</sup></code></p>
<ul>
<li><strong>Sai số lượng tử hoá cực đại:</strong> một ADC lý tưởng làm tròn về tâm bậc gần nhất có sai số bị chặn gọn trong <code>[&minus;0,5 LSB, +0,5 LSB]</code>. Một ADC SAR chuẩn không dịch 0,5 LSB phần cứng sẽ cắt sàn (<code>floor(Vin / Q)</code>), nên khi đổi ngược mã về điện áp ở <em>tâm mỗi ô bậc</em> — <code>V_est = (code + 0.5) &times; Vref / 2<sup>N</sup></code> — ta triệt tiêu được độ lệch hệ thống &minus;0,5 LSB và kéo sai số về đúng <code>&plusmn;0,5 LSB</code>.</li>
<li><strong>Nhiễu lượng tử hoá RMS &amp; tỷ số tín hiệu trên nhiễu SNR lý tưởng:</strong> với tín hiệu biến thiên qua nhiều bậc, sai số lượng tử hoá cư xử gần như nhiễu trắng đều trên <code>[&minus;Q/2, +Q/2]</code> với giá trị hiệu dụng (<em>RMS — Root Mean Square</em>) là <code>e_rms = Q / &radic;12</code>. So biên độ sóng sin toàn thang với sàn nhiễu này cho ra công thức kinh điển của <strong>SNR (<em>Signal-to-Noise Ratio</em> — tỷ số tín hiệu trên nhiễu)</strong> lý tưởng: <code>SNR_ly_tuong &approx; 6,02 &times; N + 1,76 (dB)</code>. Cứ tăng thêm 1 bit, ta lợi thêm xấp xỉ <strong>6 dB</strong> (giảm một nửa biên độ nhiễu lượng tử hoá!).</li>
<li><strong>ENOB (<em>Effective Number of Bits</em> — số bit hiệu dụng):</strong> mạch thật luôn có thêm nhiễu nhiệt, gợn nguồn, rung xung nhịp và méo phi tuyến đè lên sai số lượng tử hoá. Thay tỷ số tín hiệu trên nhiễu-và-méo đo được (<em>SINAD</em>) ngược vào công thức SNR sẽ ra <code>ENOB = (SINAD &minus; 1,76) / 6,02</code>. Một chip quảng cáo “ADC 12 bit” cắm trên breadboard nhiều nhiễu thường chỉ còn <strong>8–10 bit sạch thật sự</strong> — 2 đến 4 bit cuối chỉ là số ngẫu nhiên nhảy loạn xạ!</li>
<li><strong>DNL &amp; INL (<em>Differential &amp; Integral Nonlinearity</em> — phi tuyến vi phân và tích phân):</strong> hãy tưởng tượng chiếc thước kẻ có các vạch milimet in lệch. <strong>DNL</strong> đo xem bề rộng của <em>từng vạch riêng lẻ</em> lệch bao nhiêu so với chuẩn <code>1 LSB</code> — nếu <code>DNL &le; &minus;1 LSB</code>, vạch đó biến mất và ADC bị <strong>mất mã (<em>missing code</em></strong> — có một con số nguyên không bao giờ xuất hiện!). <strong>INL</strong> đo độ cong tích luỹ của cả bậc thang so với đường thẳng lý tưởng.</li>
</ul>

<table>
<thead><tr><th>Độ phân giải</th><th>Số mức (<code>2<sup>N</sup></code>)</th><th>1 LSB @ 5,0 V</th><th>1 LSB @ 3,3 V</th><th>Ví dụ thực tế hay gặp</th></tr></thead>
<tbody>
<tr><td><strong>8 bit</strong></td><td>256 (0..255)</td><td>19,53 mV</td><td>12,89 mV</td><td>Núm xoay thô, đọc nhanh 8 bit bằng bit canh trái <code>ADLAR = 1</code> trên AVR</td></tr>
<tr><td><strong>10 bit</strong></td><td>1.024 (0..1023)</td><td>4,88 mV</td><td>3,22 mV</td><td>ADC SAR tích hợp trên ATmega328P (Arduino UNO)</td></tr>
<tr><td><strong>12 bit</strong></td><td>4.096 (0..4095)</td><td>1,22 mV</td><td>0,81 mV</td><td>ADC SAR tích hợp trên ESP32, STM32, Raspberry Pi Pico</td></tr>
<tr><td><strong>16 bit</strong></td><td>65.536</td><td>Phụ thuộc PGA/FSR (<code>ADS1115</code>: 7,8–187,5 &mu;V)</td><td>&mdash; (có dấu; đo đơn cực 15 bit)</td><td>Chip ADC ngoài giao tiếp I2C <code>ADS1115</code> (tham chiếu nội + PGA &plusmn;6,144 V xuống &plusmn;0,256 V; lý thuyết <code>Vref/2<sup>16</sup></code> sẽ là 0,076 mV @ 5 V / 0,050 mV @ 3,3 V)</td></tr>
<tr><td><strong>24 bit</strong></td><td>16.777.216</td><td>Phụ thuộc gain/FSR (<code>HX711</code>: &plusmn;20 mV @ gain 128)</td><td>&mdash; (vi sai; ENOB bị nhiễu giới hạn)</td><td>ADC sigma-delta <code>HX711</code> cho cầu load-cell cân điện tử (không đo trực tiếp dải đơn cực 5 V/3,3 V; thực tế bị nhiễu giới hạn ENOB thấp hơn)</td></tr>
</tbody>
</table>

<h4>Vì sao chia cho <code>1024</code> thay vì <code>1023</code>?</h4>
<p>Ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 bài 5.1</a> bạn từng viết <code>raw * 5.0 / 1023.0</code>, còn ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a> ta đã thấy datasheet ATmega328P (Chương 24, phần <em>ADC Conversion Result</em>) định nghĩa rõ <code>ADC = floor(Vin &times; 1024 / Vref)</code>. Lý do rất trực quan: 10 bit chia dải đo thành đúng <strong>1.024 ô bằng nhau</strong>, mỗi ô rộng <code>Vref / 1024</code>: ô <code>0</code> ứng với <code>[0, 1 LSB)</code>, còn ô <code>1023</code> ứng với <code>[1023 LSB, Vref]</code>. Chia cho <code>1023</code> thực chất là cố tình kéo giãn từng ô ra một chút để mã <code>1023</code> in ra đúng <code>5,0000 V</code>, tạo sai số hệ số tăng dần tới <code>1 LSB</code> (~4,88 mV ở 5 V) ở cuối thang. Cách ước lượng không thiên lệch nhất là lấy tâm ô: <code>((double)code + 0.5) * Vref / 1024.0</code>.</p>
<p><strong>Demo 01 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c</code> cài đặt đúng phép lượng tử hoá SAR, tính bảng LSB lý thuyết <code>Vref / 2<sup>N</sup></code> (lưu ý: các chip ngoài thực tế như <code>ADS1115</code> quyết định LSB theo PGA/FSR nội như bảng trên), kiểm chứng <code>e_rms = Q / &radic;12</code> cùng <code>SNR = 6,02N + 1,76 dB</code> trên 4.096 mẫu sóng sin, rồi bơm nhiễu mạch điện vào để bạn tận mắt thấy ENOB của ADC 12 bit sụt nhanh cỡ nào:</p>
<pre><code class="language-c">// Mo hinh luong tu hoa C thuan (trich chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c)
static uint32_t adc_quantize(double vin, double vref, int bits, int mode) {
    uint32_t levels = 1u &lt;&lt; bits;
    uint32_t max_code = levels - 1u;
    if (vin &lt;= 0.0) return 0u;
    if (vin &gt;= vref) return max_code;
    double scaled = (vin / vref) * (double)levels;
    double idx = (mode == 0) ? floor(scaled) : floor(scaled + 0.5);
    if (idx &lt; 0.0) idx = 0.0;
    if (idx &gt; (double)max_code) idx = (double)max_code;
    return (uint32_t)idx;
}</code></pre>
<p><em>Ghi chú cú pháp C:</em> phép dịch trái bit <code>1u &lt;&lt; bits</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>) tính <code>2<sup>bits</sup></code> tức thì mà không cần gọi hàm số thực <code>pow()</code> — hậu tố <code>u</code> ép số <code>1</code> thành kiểu không dấu (<code>unsigned</code>) để dịch 16 hay 24 bit không bao giờ bị tràn số có dấu.</p>
<div class="out">=== DEMO 01: LUONG TU HOA, BUOC LSB, SNR LY TUONG VA ENOB ===

-- A. Bang kich thuoc buoc luong tu (1 LSB = Vref / 2^N) --
  Do phan giai | So muc (2^N) | LSB @ 5.0 V (mV) | LSB @ 3.3 V (mV) | LSB @ 1.1 V (mV)
      8 bit    |       256    |      19.5312     |      12.8906     |       4.2969
     10 bit    |      1024    |       4.8828     |       3.2227     |       1.0742
     12 bit    |      4096    |       1.2207     |       0.8057     |       0.2686
     16 bit    |     65536    |       0.0763     |       0.0504     |       0.0168

-- B. Mo phong luong tu hoa song sin (4096 mau, Vref = 3.3 V, khoi phuc tam bac (code+0.5)*LSB) --
   8 bit | LSB= 12.8906 mV | e_rms_do= 3.6634 mV (Q/sqrt12= 3.7212 mV) | SNR=49.97 dB (LT=49.93 dB) | max|e|=0.50 LSB
  10 bit | LSB=  3.2227 mV | e_rms_do= 0.9229 mV (Q/sqrt12= 0.9303 mV) | SNR=61.95 dB (LT=61.97 dB) | max|e|=0.50 LSB
  12 bit | LSB=  0.8057 mV | e_rms_do= 0.2291 mV (Q/sqrt12= 0.2326 mV) | SNR=74.05 dB (LT=74.01 dB) | max|e|=0.50 LSB

-- C. Tac dong cua nhieu mach dien len ENOB cua ADC 12-bit (Vref = 3.3 V, 1 LSB = 0.8057 mV) --
  12 bit + nhieu 0.50 mVrms | SNR_thuc=66.29 dB | ENOB=10.72 bit (mat 1.28 bit!)
  12 bit + nhieu 2.00 mVrms | SNR_thuc=55.08 dB | ENOB=8.86 bit (mat 3.14 bit!)
  12 bit + nhieu 5.00 mVrms | SNR_thuc=47.17 dB | ENOB=7.54 bit (mat 4.46 bit!)

-- D. So sanh cong thuc chia 1024 vs chia 1023 tren ADC 10-bit (Vref = 5.0 V) --
  code=   0 | c*5/1023=0.0000 V | c*5/1024=0.0000 V | (c+0.5)*5/1024=0.0024 V | chenh=0.00 mV
  code=   1 | c*5/1023=0.0049 V | c*5/1024=0.0049 V | (c+0.5)*5/1024=0.0073 V | chenh=0.00 mV
  code= 512 | c*5/1023=2.5024 V | c*5/1024=2.5000 V | (c+0.5)*5/1024=2.5024 V | chenh=2.44 mV
  code=1022 | c*5/1023=4.9951 V | c*5/1024=4.9902 V | (c+0.5)*5/1024=4.9927 V | chenh=4.88 mV
  code=1023 | c*5/1023=5.0000 V | c*5/1024=4.9951 V | (c+0.5)*5/1024=4.9976 V | chenh=4.88 mV</div>
<p>Hãy đọc kỹ phần B và phần C! Ở phần B, cứ tăng 2 bit là SNR nhảy thêm đúng ~12 dB (49,97 &rarr; 61,95 &rarr; 74,05 dB), khớp sát công thức lý thuyết tới phần trăm decibel, và cách khôi phục tâm bậc giữ sai số cực đại đúng <code>0,50 LSB</code>. Sang phần C: chỉ cần thêm <code>2,00 mVrms</code> nhiễu mạch (rất bình thường trên breadboard cắm gần động cơ hay sóng Wi-Fi!), ADC 12 bit tụt ngay xuống còn <strong>8,86 bit hiệu dụng</strong> — bay mất hơn 3 bit! Ở mức <code>5,00 mVrms</code>, cái mác “12 bit” còn thua cả một ADC 8 bit sạch sẽ (<code>7,54 bit</code>). Đó là lý do tụ lọc nguồn (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>), đi dây analog gọn và lọc số (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>) quan trọng hơn nhiều so với việc chỉ nhìn số bit trên tờ quảng cáo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm lẫn Độ phân giải (Resolution) với Độ chính xác (Accuracy) rồi in hàng loạt chữ số thập phân ảo.</strong> Độ phân giải chỉ nói thước kẻ chia mịn tới đâu (vd <code>0,81 mV</code>/nấc ở ADC 12 bit 3,3 V). <strong>Độ chính xác</strong> phải cộng dồn sai số <code>Vref</code>, sai số lệch điểm 0 (<em>offset</em>), sai số hệ số (<em>gain</em>), INL/DNL (datasheet ATmega328P ghi sai số tuyệt đối điển hình cỡ &plusmn;2 LSB ở xung ADC 200 kHz) và sai số bản thân cảm biến. Viết <code>Serial.println(temp, 4)</code> (“<code>27.1045 C</code>”) từ UNO 10 bit đọc LM35 (~0,49 &deg;C/nấc) chỉ là ảo giác — luôn làm tròn hiển thị đúng với năng lực thật của phần cứng.</p></div>

<h3>2. Điện áp tham chiếu (<code>Vref</code>): sợi thước dây cao su, phép đo tỷ lệ và mẹo “Vôn kế bí mật”</h3>
<p>ADC không bao giờ đo điện áp một mình — nó chỉ đo <strong>tỷ số</strong>: <code>code &approx; (Vin / Vref) &times; 2<sup>N</sup></code>. Bất cứ điện áp nào đặt vào nút <code>Vref</code> chính là <em>chiếc thước đo</em> của bạn. Nếu <code>Vref</code> trôi 5%, toàn bộ mọi số đọc trên mạch sẽ lệch 5% theo chiều ngược lại.</p>

<h4>2.1 Đo tuyệt đối (Absolute) hay Đo tỷ lệ (Ratiometric) — một quy tắc diệt nửa số lỗi cảm biến</h4>
<p>Trước khi chọn nguồn tham chiếu, hãy luôn tự hỏi một câu: <em>“Khi nguồn <code>VCC</code> sụt, điện áp ra của cảm biến có sụt theo tỷ lệ không?”</em></p>
<table>
<thead><tr><th>Loại phép đo</th><th>Ví dụ cảm biến</th><th><code>Vin</code> có tỷ lệ theo <code>VCC</code>?</th><th>Chọn <code>Vref</code> tối ưu</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td><strong>Đo tuyệt đối (<em>Absolute</em>)</strong></td><td>LM35 (10 mV/&deg;C), cầu chia áp đo pin Li-ion, mạch khuếch đại photodiode</td><td><strong>Không</strong> (xuất millivolt cố định theo đại lượng vật lý)</td><td><strong><code>Vref</code> cố định, ổn định</strong> (bandgap nội 1,1 V trên ATmega328P, hoặc IC tham chiếu chuẩn ngoài như TL431 / LM4040 / REF3033)</td><td>Nếu dùng <code>Vref = AVCC</code> mà nguồn USB sụt từ 5,00 V xuống 4,50 V, nhiệt độ đo được sẽ vọt giả lên hơn +10%!</td></tr>
<tr><td><strong>Đo tỷ lệ (<em>Ratiometric</em>)</strong></td><td>Chiết áp (núm vặn), cầu chia áp quang trở LDR, cầu chia áp nhiệt điện trở NTC, joystick điện trở</td><td><strong>Có</strong> (<code>Vin = k &times; VCC</code>)</td><td><strong><code>Vref = AVCC</code></strong> (dùng đúng đường nguồn đang nuôi cầu chia áp!)</td><td><code>code = (k &times; VCC / VCC) &times; 1024 = k &times; 1024</code> — sự sụt áp của <code>VCC</code> <strong>tự triệt tiêu hoàn toàn!</strong></td></tr>
</tbody>
</table>

<h4>2.2 Bên trong khối ADC của ATmega328P: <code>ADMUX</code>, <code>ADCSRA</code>, <code>DIDR0</code> và đo ngược chính <code>VCC</code></h4>
<p>Theo Chương 24 (<em>Analog-to-Digital Converter</em>) trong datasheet Microchip ATmega328P (<code>Atmel-7810</code> rev. 7810D), thanh ghi 8 bit <strong><code>ADMUX</code></strong> chọn đồng thời nguồn điện áp tham chiếu (2 bit <code>REFS1:0</code> ở bit 7..6) và kênh đầu vào (4 bit <code>MUX3:0</code> ở bit 3..0):</p>
<ul>
<li><code>REFS1:0 = 00</code> &rarr; Chân <strong><code>AREF</code> ngoài</strong> (tắt nguồn tham chiếu nội; tương ứng <code>analogReference(EXTERNAL)</code>).</li>
<li><code>REFS1:0 = 01</code> &rarr; <strong><code>AVCC</code></strong> kèm tụ lọc ngoài ở chân <code>AREF</code> (mặc định của Arduino UNO, <code>analogReference(DEFAULT)</code>).</li>
<li><code>REFS1:0 = 11</code> &rarr; <strong>Tham chiếu nội 1,1 V (<em>Internal Bandgap Reference</em>)</strong> (<code>analogReference(INTERNAL)</code>). <em>Chi tiết datasheet cực đáng giá:</em> điện áp 1,1 V nội rất ổn định khi <code>VCC</code> biến thiên, nhưng giá trị thật giữa từng con chip khi xuất xưởng nằm trong khoảng <code>1,0 V .. 1,2 V</code> — nên với sản phẩm cần độ chính xác tuyệt đối, kỹ sư đo chân <code>AREF</code> một lần bằng đồng hồ vạn năng rồi lưu hệ số hiệu chuẩn vào bộ nhớ (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">bài 8.3</a>)!</li>
<li><strong><code>DIDR0</code> (<em>Digital Input Disable Register 0</em> — thanh ghi tắt bộ đệm số):</strong> ghi <code>1</code> vào các bit <code>ADC5D..ADC0D</code> để ngắt bộ đệm đầu vào CMOS số trên các chân <code>A5..A0</code>. Nhớ lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>: một điện áp tương tự nằm lưng chừng gần <code>VCC / 2</code> làm cả hai transistor PMOS và NMOS của cổng vào số mở dở dang, vừa tốn điện vừa bơm nhiễu số ngược vào phép đo ADC — bật bit tương ứng trong <code>DIDR0</code> sẽ khóa gọn nó lại!</li>
<li><strong>Mẹo “Vôn kế bí mật” (<em>Secret Voltmeter</em> — <code>MUX3:0 = 1110</code>):</strong> làm sao một chip ATmega328P chạy pin tự đo được điện áp pin <code>VCC</code> của chính mình mà <em>không tốn chân ngoài</em> và không cần mắc cầu chia áp gây dòng rò ma cà rồng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a>)? Đảo vai trò lại! Đặt <code>Vref = AVCC</code> (<code>REFS0 = 1</code>) rồi chọn kênh nội bộ <strong><code>14</code> (<code>1110</code>) = nguồn bandgap 1,1 V</strong> làm tín hiệu cần đo! Lúc này ADC đo mức <code>1,1 V</code> đã biết bằng “chiếc thước” <code>VCC</code> chưa biết: <code>raw = 1,1 &times; 1024 / VCC</code> &rArr; <code>VCC = 1,1 &times; 1024 / raw</code>!</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chân vào &amp; <code>DIDR0</code></span><span class="lz-v">Các chân <code>ADC0..ADC5</code> (<code>A0..A5</code>), cảm biến nhiệt nội (<code>MUX=1000</code>), nguồn 1,1 V nội (<code>MUX=1110</code>) và <code>GND</code> (<code>MUX=1111</code>). Ghi <code>DIDR0</code> để tắt bộ đệm vào số, giảm nhiễu và dòng rò.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ chọn kênh (<code>ADMUX</code>)</span><span class="lz-v">Các bit <code>MUX3:0</code> nối ĐÚNG MỘT kênh vào lõi ADC dùng chung; hai bit <code>REFS1:0</code> chọn thước đo <code>AREF</code>, <code>AVCC</code> hay <code>1,1 V</code> nội.</span></div>
<div class="lz-layer"><span class="lz-k">Tụ giữ mẫu S&amp;H (~14 pF)</span><span class="lz-v">Tụ nội siêu nhỏ nạp qua điện trở nguồn trong cửa sổ lấy mẫu ngắn, rồi ngắt công tắc để giữ nguyên <code>Vin</code> trong suốt quá trình đổi.</span></div>
<div class="lz-layer"><span class="lz-k">Lõi SAR 10 bit &amp; DAC</span><span class="lz-v">Thực hiện đúng 10 lần tìm kiếm nhị phân so với <code>Vref</code> theo xung nhịp ADC (<code>F_CPU / ADPS2:0</code>, khuyến nghị 50–200 kHz).</span></div>
<div class="lz-layer"><span class="lz-k">Điều khiển &amp; Kết quả</span><span class="lz-v"><code>ADCSRA</code> khởi chạy chuyển đổi (<code>ADSC</code>), báo xong (<code>ADIF</code>) và chọn hệ số chia; kết quả 10 bit nằm ở cặp <code>ADCL</code> + <code>ADCH</code> (luôn đọc <code>ADCL</code> trước, hoặc dùng macro 16 bit <code>ADC</code> của avr-libc).</span></div>
</div>

<pre><code class="language-c">// Muc thanh ghi ATmega328P — "Von ke bi mat": tu do VCC bang kenh 1.1 V noi
// Ham trich avr-gcc — ghep vao main() co #define F_CPU 16000000UL
// (Muon dan chay ngay tren Wokwi UNO dung delay(), xem sketch day du o Mo phong A ben duoi)
#include &lt;avr/io.h&gt;
#include &lt;util/delay.h&gt;

static uint16_t avr_read_vcc_mv(void) {
    // 1) Vref = AVCC (REFS0=1, REFS1=0), chon kenh MUX = 1110 (nguon 1.1 V noi)
    ADMUX = (uint8_t)((1u &lt;&lt; REFS0) | (1u &lt;&lt; MUX3) | (1u &lt;&lt; MUX2) | (1u &lt;&lt; MUX1));
    _delay_ms(2);                       // Cho nguon 1.1 V noi &amp; tu AREF on dinh!

    // 2) Bat ADC, chia /128 (16 MHz / 128 = 125 kHz) va doc nhap lan 1 bo di
    ADCSRA = (uint8_t)((1u &lt;&lt; ADEN) | (1u &lt;&lt; ADSC) | (1u &lt;&lt; ADPS2) | (1u &lt;&lt; ADPS1) | (1u &lt;&lt; ADPS0));
    while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}    // Bo mau dau sau khi doi Vref/MUX

    // 3) Doc mau that
    ADCSRA |= (uint8_t)(1u &lt;&lt; ADSC);
    while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}
    uint16_t raw = ADC;                 // avr-libc tu doc ADCL truoc roi moi doc ADCH!

    if (raw == 0u) return 0u;
    // VCC (mV) = 1100 mV * 1024 / raw  (hieu chuan hang so 1100UL theo tung chip de chuan nhat)
    return (uint16_t)((1100UL * 1024UL) / (uint32_t)raw);
}</code></pre>
<p><strong>Demo 02 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le.c</code> mô phỏng nguồn USB <code>VCC</code> tụt dần từ <code>5,00 V</code> xuống <code>4,50 V</code> với cả ba phép đo song song — LM35 dùng <code>AVCC</code>, LM35 dùng <code>1,1 V</code> nội, chiết áp 50% (tỷ lệ) — đồng thời kiểm chứng công thức Vôn kế bí mật:</p>
<div class="out">=== DEMO 02: SAI SO DO VREF TROI, DO TY LE (RATIOMETRIC) &amp; MEO DOC NGUOC VCC ===
Gia dinh: Nhiet do that = 27.0 C (LM35 = 0.270 V), Chiet ap = 50.0%, Bandgap = 1.100 V

-- A. Khi nguon USB 5V sut tu 5.00 V xuong 4.50 V (code gia dinh Vref = 5.00 V) --
  VCC_that | LM35 (Vref=AVCC)      | LM35 (Vref=1.1V noi)  | Chiet ap 50% (AVCC)
  ---------+-----------------------+-----------------------+---------------------
   5.00 V  | raw= 55 -&gt; 27.10 C (+0.10) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.90 V  | raw= 56 -&gt; 27.59 C (+0.59) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.75 V  | raw= 58 -&gt; 28.56 C (+1.56) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.65 V  | raw= 59 -&gt; 29.05 C (+2.05) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%
   4.50 V  | raw= 61 -&gt; 30.03 C (+3.03) | raw=251 -&gt; 27.02 C (+0.02) | raw=512 -&gt;  50.0%

-- B. Meo 'Secret Voltmeter': doc kenh noi MUX=1110 (1.1V) voi Vref=AVCC de do nguoc VCC --
  VCC_that | raw(MUX=1110) | VCC_uoc_luong = 1.1*1024/raw | Sai lech (mV)
  ---------+---------------+------------------------------+--------------
   5.00 V  |      225      |            5.006 V           |     +6.2 mV
   4.90 V  |      229      |            4.919 V           |    +18.8 mV
   4.75 V  |      237      |            4.753 V           |     +2.7 mV
   4.65 V  |      242      |            4.655 V           |     +4.5 mV
   4.50 V  |      250      |            4.506 V           |     +5.6 mV</div>
<p>Nhìn sự đối lập rõ mồn một! Khi cổng USB sụt xuống <code>4,75 V</code> (quá quen thuộc với dây USB rẻ hoặc cổng laptop chịu tải), LM35 dùng <code>Vref = AVCC</code> nhảy từ <code>27,10 &deg;C</code> lên <code>28,56 &deg;C</code> (và vọt tới <code>30,03 &deg;C</code> ở <code>4,50 V</code> — bịa ra hẳn <strong>+3,03 &deg;C sốt giả</strong>!). Ngược lại, chuyển sang <code>1,1 V</code> nội giữ LM35 đứng im ở <code>27,02 &deg;C</code> ĐỒNG THỜI làm mịn bước đo từ <code>0,49 &deg;C</code> xuống còn <code>0,11 &deg;C</code>. Sang cột 4: chiếc chiết áp 50% (đo tỷ lệ) giữ cứng <code>raw = 512 (50,0%)</code> ở mọi mức nguồn! Và ở phần B, Vôn kế bí mật đọc ngược lại <code>VCC</code> lệch chỉ trong khoảng ~19 mV (ra đúng <code>5,006 V</code> tại <code>raw = 225</code>, khớp con số <code>5006 mV</code> ở Mô phỏng A) mà không cần thêm bất kỳ linh kiện ngoài nào.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm chập mạch nội tại chân <code>AREF</code> (và quên bỏ mẫu đầu sau khi đổi <code>Vref</code>).</strong> Theo Chương 24 (phần <em>ADC Voltage Reference</em>) datasheet ATmega328P và cảnh báo chính thức của tài liệu Arduino <code>analogReference()</code>: nếu bạn cấp một nguồn áp ngoài (vd 3,3 V) vào chân <code>AREF</code> của UNO mà gọi <code>analogRead()</code> <em>trước</em> khi gọi <code>analogReference(EXTERNAL)</code>, mạch bên trong chip mặc định đóng công tắc nối <code>AVCC</code> (5 V) thẳng ra chân <code>AREF</code> — <strong>5 V nối tắt trực tiếp với 3,3 V</strong> qua silic và có thể làm hỏng chip! Luôn gọi <code>analogReference(EXTERNAL)</code> đầu tiên trong <code>setup()</code>. Nếu bạn thêm điện trở bảo vệ nối tiếp <code>R</code> (tính theo k&Omega;) để chống chập ngoài ý muốn, hãy nhớ nó tạo cầu chia áp với nội trở ~32 k&Omega; của chân <code>AREF</code> nên <code>Vref_thuc = Vext &times; 32 / (32 + R)</code> — ví dụ theo khuyến nghị <code>R = 5 k&Omega;</code> của Arduino với nguồn 3,3 V ngoài, <code>Vref</code> thực bị hạ xuống ~13,5% còn <code>3,3 &times; 32 / (32 + 5) &approx; 2,85 V</code> và bạn phải thay đúng giá trị này vào công thức quy đổi! (Hoặc bỏ điện trở nối tiếp nếu chắc chắn luôn gọi <code>analogReference(EXTERNAL)</code> trước mọi lệnh <code>analogRead()</code>.) Ngoài ra, mỗi lần chuyển <code>ADMUX</code> giữa <code>AVCC</code> và <code>1,1 V</code> nội, hãy chờ vài mili giây cho tụ lọc trên chân <code>AREF</code> ổn định và <strong>luôn bỏ đi lần đọc ADC đầu tiên</strong>.</p></div>

<h3>3. Tần số lấy mẫu, định lý Nyquist–Shannon, hiện tượng gập tần (Aliasing) và nhiễu xuyên kênh</h3>
<p>Lượng tử hoá cắt tín hiệu theo trục <em>dọc</em> (điện áp); <strong>lấy mẫu (<em>sampling</em>)</strong> cắt tín hiệu theo trục <em>ngang</em> (thời gian). Lấy mẫu quá chậm thì một sóng tần số giả hoàn toàn khác sẽ tự hiện ra trong dữ liệu của bạn — đó là hiện tượng <strong>gập tần (<em>aliasing</em>)</strong>.</p>
<p><strong>Liên tưởng đời thường — hiệu ứng bánh xe quay ngược trong phim (<em>wagon-wheel effect</em>).</strong> Phim điện ảnh quay 24 khung hình/giây; khi bánh xe ô tô quay khoảng 23 hoặc 25 vòng/giây, mắt bạn nhìn lên màn hình thấy nan hoa bò ngược hoặc quay chậm rì chỉ 1 vòng/giây dù xe đang phóng vùn vụt! Vì máy quay chỉ chụp 24 khoảnh khắc mỗi giây, chuyển động nhanh đã “đội lốt” thành chuyển động chậm. Bộ ADC chụp <code>f_s</code> mẫu mỗi giây cư xử y hệt như vậy.</p>

<h4>3.1 Định lý lấy mẫu Nyquist–Shannon &amp; mạch lọc chống gập tần (Anti-Aliasing)</h4>
<p>Để thu lại trọn vẹn một tín hiệu có thành phần tần số cao nhất là <code>f_max</code> mà không bị gập tần, tần số lấy mẫu <code>f_s</code> phải lớn hơn hẳn hai lần <code>f_max</code>:</p>
<pre><code class="language-text">Dieu kien Nyquist       : f_s &gt; 2 * f_max    (tan so Nyquist f_N = f_s / 2)
Quy tac thuc chien      : f_s &gt;= 5..10 * f_max  (thay ro dang song + bo loc RC de thiet ke)
Tan so gia bi gap       : f_alias = |f_in - k * f_s|   (so nguyen k gan f_in / f_s nhat)
Bo loc RC bac 1         : f_c = 1 / (2 * pi * R * C)   (dat TRUOC chan ADC, giu R &lt;= 10 kOhm)</code></pre>
<p><strong>Tình huống kinh điển ở Việt Nam (nhiễu điện lưới 50 Hz):</strong> dây cảm biến kéo dài ngoài không khí giống như một chiếc ăng-ten nhỏ bắt nhiễu 50 Hz từ dây điện tường và cục sạc laptop. Giả sử bạn lấy mẫu cảm biến nhiệt độ hay cân điện tử ở <code>f_s = 48 Hz</code> (nghĩ bụng “48 mẫu mỗi giây là quá nhanh cho nhiệt độ rồi!”). Vì <code>50 Hz &gt; f_N = 24 Hz</code>, nhiễu 50 Hz gập thẳng xuống thành <code>|50 &minus; 48| = 2 Hz</code> — khiến con số trên màn hình nhấp nhô nhịp nhàng mỗi nửa giây một lần đầy bí ẩn! Tệ hơn nữa, nếu bạn lấy mẫu ở đúng <code>50 Hz</code>, nhiễu 50 Hz gập về <code>0 Hz</code> — biến thành một <strong>độ lệch một chiều (DC offset) cố định</strong> trôi ngẫu nhiên tuỳ đúng pha điện lúc bạn bật nguồn! Lưu ý thêm mốc biên <code>f_s = 100 Hz</code> (<code>f_N = 50 Hz</code>): định lý Nyquist đòi hỏi dấu <em>lớn hơn hẳn</em> (<code>&gt;</code>), vì nếu lấy mẫu sóng sin 50 Hz đúng 100 Hz ngay tại các điểm đi qua 0 thì mọi mẫu đều bằng <code>0, 0, 0, ...</code> — mất trắng tín hiệu!</p>
<p><strong>Cách chặn gập tần tận gốc (nối thẳng với ca nhiễu 50 Hz):</strong> luôn chọn tần số lấy mẫu <code>f_s</code> trước, rồi thiết kế <strong>mạch lọc thông thấp RC chống gập tần (<em>anti-aliasing filter</em>)</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>) đặt <em>ngay trước chân ADC</em> sao cho <code>f_c &lt; f_s / 2</code>, đồng thời giữ <code>R &le; 10 k&Omega;</code> để tụ S&amp;H nạp kịp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>). Hãy kiểm tra kỹ con số:</p>
<ul>
<li>Nếu dùng <code>R = 10 k&Omega;, C = 100 nF</code>, tần số cắt là <code>f_c &approx; 159,2 Hz</code>. Tại <code>50 Hz</code>, mạch lọc này vẫn cho <strong>95,4%</strong> nhiễu điện lưới đi qua — nên nó <em>không</em> chống được aliasing 50 Hz nếu bạn lấy mẫu ở <code>48 Hz</code>! Thay vào đó, bộ lọc 159 Hz dành cho kịch bản <strong>lấy mẫu dư (<em>oversampling</em>)</strong> (vd <code>f_s = 500 Hz</code>, <code>f_N = 250 Hz</code>): mạch RC chặn mạnh nhiễu chuyển mạch cao tần (2 kHz còn 7,9%), còn nhiễu 50 Hz nằm gọn dưới biên Nyquist nên sẽ được lọc sạch ở phần mềm trong <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>.</li>
<li>Để làm yếu trực tiếp nhiễu 50 Hz trên cảm biến chậm 1–2 Hz, hãy tăng tụ lên <code>C = 1 &mu;F</code> (<code>R = 10 k&Omega;</code> &rArr; <code>f_c &approx; 15,9 Hz &lt; 24 Hz</code>). Dù vậy, hãy nhớ <strong>mạch lọc RC bậc 1 chỉ làm yếu dần đều</strong> (&minus;20 dB mỗi thập kỷ tần số) chứ không cắt cứng như dao chém: tại <code>50 Hz</code> nó mới kéo nhiễu xuống còn <strong>~30,3%</strong> (&minus;10,4 dB), chưa hề về 0! Đó là lý do thiết kế thực chiến không bao giờ trông cậy một tầng RC sát biên Nyquist, mà luôn kết hợp lọc RC với <strong><code>f_s &ge; 5–10&times; f_max</code></strong> (lấy mẫu dư) để tạo dải chuyển tiếp đủ rộng trước khi có nguy cơ gập tần.</li>
</ul>

<p><strong>Demo 03 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-1-adc-sau/03-nyquist-va-aliasing.mjs</code> chứng minh từng mẫu một rằng sóng 50 Hz lấy mẫu ở 48 Hz khớp hệt sóng giả 2 Hz tới 15 chữ số thập phân, tính độ suy giảm của mạch lọc RC chống gập tần và lập bảng hệ số chia xung ADC của ATmega328P:</p>
<div class="out">=== DEMO 03: NYQUIST, GAP TAN (ALIASING) 50 HZ &amp; BO LOC RC CHONG GAP TAN ===

-- A. Nhieu dien luoi 50 Hz gap ve tan so gia nao khi lay mau cham? --
  fs = 500 Hz | f_Nyquist = 250.0 Hz | f_alias = 50.0 Hz | AN TOAN (&gt; 2*50 Hz)
  fs = 120 Hz | f_Nyquist =  60.0 Hz | f_alias = 50.0 Hz | AN TOAN (&gt; 2*50 Hz)
  fs = 100 Hz | f_Nyquist =  50.0 Hz | f_alias = 50.0 Hz | DUNG BIEN NYQUIST (nguy co mat song!)
  fs =  60 Hz | f_Nyquist =  30.0 Hz | f_alias = 10.0 Hz | BI GAP TAN (ALIAS!)
  fs =  50 Hz | f_Nyquist =  25.0 Hz | f_alias =  0.0 Hz | GAP VE 0 Hz (LECH DC!)
  fs =  48 Hz | f_Nyquist =  24.0 Hz | f_alias =  2.0 Hz | BI GAP TAN (ALIAS!)
  fs =  45 Hz | f_Nyquist =  22.5 Hz | f_alias =  5.0 Hz | BI GAP TAN (ALIAS!)

-- B. Chung minh tung mau: song 50 Hz lay mau o fs = 48 Hz trung khit song gia 2 Hz! --
  n  |  t (ms)  | sin(2*pi*50*t) | sin(2*pi*2*t)  | Chenh lech
   0 |     0.00 |     0.000000   |     0.000000   | 0.00e+0
   1 |    20.83 |     0.258819   |     0.258819   | 5.00e-16
   2 |    41.67 |     0.500000   |     0.500000   | 8.88e-16
   3 |    62.50 |     0.707107   |     0.707107   | 2.22e-16
   4 |    83.33 |     0.866025   |     0.866025   | 1.11e-15
   5 |   104.17 |     0.965926   |     0.965926   | 3.33e-16
   6 |   125.00 |     1.000000   |     1.000000   | 0.00e+0
   7 |   145.83 |     0.965926   |     0.965926   | 4.44e-16
  =&gt; Ca 8 mau lien tiep trung nhau toi 10^-15: khong bo loc so nao phan biet duoc 50 Hz va 2 Hz nua!

-- C. Thiet ke bo loc thong thap RC chong gap tan truoc chan ADC (giu R &lt;= 10 kOhm) --
  R=10 kOhm, C=100 nF | fc= 159.2 Hz | @ 10Hz: 99.8% (-0.02 dB) | @ 2000Hz: 7.9% (-22.0 dB)
  R=10 kOhm, C=100 nF | fc= 159.2 Hz | @ 10Hz: 99.8% (-0.02 dB) | @   50Hz: 95.4% (-0.4 dB)
  R=10 kOhm, C=1 uF   | fc=  15.9 Hz | @  2Hz: 99.2% (-0.07 dB) | @   50Hz: 30.3% (-10.4 dB)
  R=10 kOhm, C=1 uF   | fc=  15.9 Hz | @  2Hz: 99.2% (-0.07 dB) | @  500Hz: 3.2% (-29.9 dB)
  R=1 kOhm,  C=100 nF | fc=1591.5 Hz | @100Hz: 99.8% (-0.02 dB) | @10000Hz: 15.7% (-16.1 dB)

-- D. Bang Prescaler ADPS2:0 cua ATmega328P (F_CPU = 16 MHz, 13 chu ky ADC/mau) --
  ADPS=111 (/128) | f_ADC= 125.0 kHz | T_conv=104.0 us | max= 9615 SPS | Mac dinh Arduino — trong dai 50..200 kHz (10-bit chuan)
  ADPS=110 (/ 64) | f_ADC= 250.0 kHz | T_conv= 52.0 us | max=19231 SPS | 250 kHz — hoi vuot 200 kHz, giam nhe do chinh xac
  ADPS=101 (/ 32) | f_ADC= 500.0 kHz | T_conv= 26.0 us | max=38462 SPS | 500 kHz — nhanh 4x, giam do chinh xac bit thap
  ADPS=100 (/ 16) | f_ADC=1000.0 kHz | T_conv= 13.0 us | max=76923 SPS | 1 MHz — nhanh 8x, chi nen dung khi chap nhan ~8-9 bit</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng “cứ lọc trung bình trượt trong code là khử được hết nhiễu cao tần”.</strong> Hãy nhìn lại Phần B của Demo 03: cả 8 mẫu liên tiếp của sóng <code>50 Hz</code> lấy mẫu ở <code>48 Hz</code> trùng với sóng thật <code>2 Hz</code> tới mức sai khác <code>10<sup>&minus;15</sup></code>! Một khi nhiễu tần số cao đã gập xuống vùng tần số thấp bên trong ADC, <em>không bộ lọc trung bình trượt, EMA hay FFT phần mềm nào tách nó ra khỏi tín hiệu thật được nữa</em>. Bạn bắt buộc phải diệt tần số trên <code>f_s / 2</code> ở <strong>phần cứng tương tự trước chân ADC</strong> (mạch lọc RC chống gập tần) hoặc tăng <code>f_s</code> lên cao hơn hẳn hai lần tần số nhiễu trước.</p></div>

<h4>3.2 Bộ chia xung (Prescaler) ATmega328P: đánh đổi tốc độ lấy độ chính xác, và Nhiễu xuyên kênh (Channel Crosstalk)</h4>
<p>Phần D của Demo 03 giải thích vì sao Arduino UNO đặt mặc định <code>ADPS2:0 = 111</code> (chia <code>/128</code> &rArr; xung ADC <code>125 kHz</code> &rArr; <code>104 &mu;s</code> cho 1 phép đổi 13 chu kỳ, tối đa ~9.615 mẫu/giây — SPS; riêng lần đổi đầu tiên sau khi bật <code>ADEN = 1</code> mất 25 chu kỳ). Theo Chương 24 (phần <em>Prescaling and Conversion Timing</em>) datasheet ATmega328P, muốn đủ độ chính xác 10 bit thì xung ADC phải nằm trong <strong>50 kHz – 200 kHz</strong>; ép bộ chia xuống <code>/16</code> (1 MHz) giúp lấy mẫu nhanh gấp 8 lần (~77 kSPS, tiện cho mạch nháy đèn theo nhịp nhạc), nhưng phải chấp nhận độ chính xác các bit thấp suy giảm dần.</p>
<p><strong>Nhiễu xuyên kênh (<em>Channel Crosstalk</em> — vì sao đọc <code>A0</code> có thể làm lệch <code>A1</code> trở kháng cao):</strong> nhớ rằng cả 6 chân <code>A0..A5</code> dùng chung <strong>duy nhất một tụ giữ mẫu S&amp;H ~14 pF</strong> nằm sau công tắc chọn kênh <code>ADMUX</code>. Giả sử <code>A0</code> đang ở <code>5,00 V</code> còn <code>A1</code> nối với một cảm biến trở kháng cao (vd <code>200 k&Omega;</code>) ở <code>0,50 V</code>. Ngay sau khi bạn đọc <code>A0</code>, chiếc tụ dùng chung đang tích đầy <code>5,00 V</code>! Vừa xoay <code>ADMUX</code> sang <code>A1</code>, nguồn yếu <code>200 k&Omega;</code> phải xả điện áp tụ từ <code>5,00 V</code> xuống <code>0,50 V</code> trong cửa sổ nạp ~12 &mu;s ngắn ngủi — nó có thể không kịp xả hết, khiến <code>A1</code> bị đọc vọt lên cao giả! Có ba cách trị gọn: (1) giảm trở kháng nguồn xuống <code>&le; 10 k&Omega;</code> (khuyến nghị datasheet) hoặc thêm bộ đệm op-amp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>); (2) gắn một tụ dự trữ <code>100 nF</code> sát chân <code>A1</code> (vừa chống xuyên kênh vừa đóng vai trò lọc RC chống gập tần!); (3) trong firmware, <strong>đọc nháp một lần bỏ đi (<em>dummy read</em>)</strong> ngay sau khi đổi kênh. Ngoài ra, khi cần đo cực sạch một kênh, ATmega328P còn có chế độ ngủ <strong>ADC Noise Reduction</strong> bạn đã gặp ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">bài 7.5</a> — tạm dừng xung CPU trong lúc lõi SAR làm việc!</p>
<p><strong>Demo 05 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh.c</code> mô phỏng thanh ghi <code>ADMUX</code>, <code>ADCSRA</code>, <code>DIDR0</code> và tụ S&amp;H 14 pF dùng chung khi nhảy từ <code>A0 = 5,00 V</code> sang <code>A1 = 0,50 V (200 k&Omega;)</code>:</p>
<div class="out">=== DEMO 05: THANH GHI ADC AVR (ADMUX/ADCSRA/DIDR0) &amp; NHIEU XUYEN KENH (CROSSTALK) ===
Gia dinh minh hoa: Tu S&amp;H = 14 pF, t_nap = 12 us (1.5 chu ky @ 125 kHz), Vref = 5.0 V
Kenh A0 = 5.00 V (R_nguon = 1 kOhm) | Kenh A1 = 0.50 V (R_nguon = 200 kOhm -&gt; code ly tuong = 102)

Cau hinh thanh ghi: ADMUX=0x40 | ADCSRA=0x87 | DIDR0=0x03

1) Doc A0 (5.00 V, 1 kOhm)             | ADMUX=0x40 | V_tu=5.0000 V | raw=1023 (chuan 1023)
2) Chuyen sang A1 (lan 1 - BI NHIEM!)  | ADMUX=0x41 | V_tu=0.5619 V | raw= 115 (lech +13 buoc!)
3) Doc lai A1 (lan 2 - sau dummy read) | ADMUX=0x41 | V_tu=0.5009 V | raw= 102 (lech +0 buoc)
4) Sua phan cung (R_nguon A1 = 10 kOhm)| tau=0.14 us | V_tu=0.5000 V | raw= 102 (lech +0 buoc!)</div>
<p>Dòng 2 cho thấy rõ cơ chế xuyên kênh: vừa chuyển từ <code>A0</code> sang <code>A1</code> trở kháng cao, điện tích dư còn sót trên tụ S&amp;H (<code>0,5619 V</code> thay vì <code>0,5000 V</code>) đẩy mã <code>raw</code> lệch tới <strong>+13 bước</strong> (<code>115</code> thay vì <code>102</code>) trong mô hình này. <em>Lưu ý:</em> độ lệch thật ngoài phần cứng phụ thuộc cụ thể vào từng chip, điện trở công tắc MUX nội, điện dung ký sinh PCB và xung ADC — con số trong Demo 05 là mô hình RC minh hoạ (<code>14 pF</code>, <code>12 &mu;s</code>). Khi các kênh đều dùng nguồn trở kháng thấp <code>&le; 10 k&Omega;</code> theo khuyến nghị datasheet (dòng 4, <code>&tau; = 0,14 &mu;s</code>), hầu như không thấy hiện tượng xuyên kênh (lệch <code>+0</code> bước ngay từ lần đọc đầu tiên). Còn với nguồn trở kháng cao 200 k&Omega;, đọc nháp bỏ lần đầu (dòng 3) kéo sai số về lại <code>+0</code> bước. (Sang Bài tập 4 ở cuối bài, bạn sẽ tự thử với <code>500 k&Omega;</code> để thấy ngay cả một lần dummy read cũng không còn đủ nữa!)</p>

<h3>4. ADC của ESP32: vì sao nổi tiếng phi tuyến, bẫy <code>ADC2</code> + Wi-Fi và cách đọc chuẩn ra millivolt</h3>
<p>Khi chuyển từ Arduino UNO lên <strong>ESP32</strong> (học trọn bộ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Chương 11</a>), cú sốc đầu tiên của sinh viên thường là khối ADC. Trên giấy tờ, ESP32 bản chuẩn (WROOM-32) có tới <em>hai</em> bộ SAR ADC 12 bit (<code>0..4095</code>): <strong>ADC1</strong> (8 kênh trên GPIO 32–39) và <strong>ADC2</strong> (10 kênh trên GPIO 0, 2, 4, 12–15, 25–27). Nhưng trong thực tế, chính Datasheet ESP32 và tài liệu ESP-IDF của Espressif cũng nhấn mạnh ba “tính xấu” bạn bắt buộc phải nắm:</p>
<ol>
<li><strong>Chênh lệch <code>Vref</code> giữa từng chip + Phi tuyến nặng &amp; vùng chết ở hai đầu dải:</strong> điện áp tham chiếu nội của ESP32 danh định ~1,1 V nhưng thực tế dao động khá rộng giữa từng con chip (khoảng <code>1000..1200 mV</code> theo tài liệu Espressif). Để đo được áp cao hơn ~1 V, ESP32 đặt một <strong>bộ suy giảm đầu vào (<em>attenuator</em>)</strong> trước ADC với bốn mức: <code>0 dB</code> (~0–950 mV), <code>2,5 dB</code> (~0–1250 mV), <code>6 dB</code> (~0–1750 mV), và mặc định của Arduino-ESP32 là <strong><code>11 dB</code></strong> (các bản ESP-IDF mới gọi là <code>12 dB</code>). Ở mức <code>11 dB</code>, đặc tuyến <code>Vin &rarr; raw</code> bị <strong>bẹt tạo vùng chết đáy (<em>bottom dead zone</em>)</strong> gần 0 V (áp rất nhỏ dính cứng ở <code>0</code>) và <strong>cong gập / bão hoà sớm ở đỉnh</strong> từ trên ~2,5 V, chạm trần <code>4095</code> trước cả mức <code>3,3 V</code>! Nếu viết ngây thơ <code>raw * 3.3 / 4095.0</code>, kết quả có thể sai <strong>hàng trăm millivolt</strong>.</li>
<li><strong>Nhiễu nội bộ lớn:</strong> mạch số tốc độ cao và xung phát sóng Wi-Fi dễ gây nhiễu vào lõi ADC. Chính tài liệu Espressif khuyến nghị gắn một tụ <strong><code>100 nF</code></strong> từ chân ADC xuống <code>GND</code> kết hợp lấy trung bình nhiều mẫu (<em>multisampling</em> — học kỹ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>).</li>
<li><strong>Xung đột phần cứng giữa <code>ADC2</code> và Wi-Fi:</strong> trên ESP32 bản chuẩn, trình điều khiển Wi-Fi dùng nội bộ khối <code>ADC2</code>. Ngay khi bạn bật Wi-Fi, <strong>mọi chân <code>ADC2</code> (GPIO 0, 2, 4, 12–15, 25–27) không đọc được tin cậy nữa</strong>! <strong>Quy tắc vàng trên ESP32:</strong> luôn cắm cảm biến tương tự vào <strong><code>ADC1</code> (GPIO 32, 33, 34, 35, 36, 39)</strong> — tiện hơn nữa, các chân GPIO 34–39 là chân <em>chỉ nhận vào (input-only)</em>, không có pull-up/pull-down nội, cực kỳ hợp để dành riêng cho ADC! (Các dòng mới hơn như ESP32-C3, ESP32-S3 đã cải thiện độ tuyến tính và hiệu chuẩn đường cong tốt hơn, nhưng vẫn luôn kiểm tra datasheet từng dòng cho luật ADC2.)</li>
</ol>

<h4>4.1 Cách đọc ADC ESP32 chính xác (hiệu chuẩn eFuse từ nhà máy)</h4>
<p>Vì <code>Vref</code> và độ cong của từng con chip ESP32 hơi khác nhau, Espressif đo sẵn đặc tuyến tại nhà máy và ghi vĩnh viễn vào bộ nhớ <strong>eFuse</strong> bên trong chip. Đừng bao giờ tự nhân <code>analogRead(pin) * 3.3 / 4095.0</code>! Thay vào đó:</p>
<ul>
<li><strong>Trên Arduino-ESP32:</strong> gọi thẳng hàm <strong><code>analogReadMilliVolts(pin)</code></strong> — hàm này tự đọc tham số hiệu chuẩn eFuse trong chip (<em>Line Fitting / Two-Point / Curve Fitting</em> tuỳ dòng) và trả về đúng số millivolt đã bù sai số!</li>
<li><strong>Trên ESP-IDF:</strong> dùng driver chuẩn <code>adc_oneshot</code> (hoặc <code>adc_continuous</code> kèm DMA, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>) phối hợp với driver hiệu chuẩn <code>adc_cali</code>.</li>
<li><strong>Thiết kế cầu chia áp lọt vào “vùng ngọt” (ví dụ tính số đo pin Li-ion):</strong> chọn tỷ lệ chia áp sao cho tín hiệu luôn nằm trong đoạn tuyến tính đẹp của ESP32 (cỡ <code>150 mV .. 2450 mV</code> ở mức <code>11 dB</code>), tránh tuyệt đối hai vùng chết ở đáy và đỉnh! Ví dụ, để đo <strong>pin Li-ion 1 cell (đầy <code>4,2 V</code>, cạn <code>3,0 V</code>)</strong> trên chân <code>GPIO 34</code>: dùng cầu chia áp <code>1/2</code> với <strong><code>R1 = 100 k&Omega;</code> và <code>R2 = 100 k&Omega;</code></strong> &rArr; <code>V_chan = 4,2 &times; 100 / (100 + 100) = 2,10 V</code> khi đầy (và <code>1,50 V</code> khi cạn), nằm gọn trong vùng <code>150–2450 mV</code> mà dòng rò liên tục chỉ <code>I = 4,2 V / 200 k&Omega; = 21 &mu;A</code>. Luôn gắn thêm một tụ gốm <strong><code>100 nF</code></strong> từ chân ADC xuống <code>GND</code>: vì trở kháng tương đương Thevenin của cầu chia áp (<code>R1 || R2 = 50 k&Omega;</code>) lớn hơn <code>10 k&Omega;</code>, tụ <code>100 nF</code> đóng vai trò bình dự trữ điện tích giúp tụ S&amp;H nạp kịp mà không bị sụt áp! <em>Vì sao không chọn trở thật lớn như <code>1 M&Omega; / 1 M&Omega;</code> để tiết kiệm thêm dòng rò?</em> Vì khi đó <code>R_th = 500 k&Omega;</code> vi phạm quy tắc trở kháng nguồn ở mục 3.2 — dòng rò nhỏ của chân ADC và thời gian nạp tụ S&amp;H quá chậm sẽ kéo lệch kết quả đo đáng kể!</li>
<li><strong>Khi cần độ chính xác 16 bit thật sự:</strong> đừng cố “ép” ADC nội ESP32 — hãy gắn chip <strong>ADC ngoài qua I2C như <code>ADS1115</code></strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">bài 10.2</a>) có sẵn nguồn tham chiếu chuẩn và bộ khuếch đại lập trình PGA.</li>
</ul>
<pre><code class="language-cpp">// Doc ADC chuan tren Arduino-ESP32: dung ADC1 (an toan voi Wi-Fi!) + analogReadMilliVolts() bu eFuse
// (Chay tren Wokwi ESP32 / board that — xem muc 🔌; toan bu LUT mo phong o Demo 04)
static const int PIN_SENSOR_ADC1 = 34; // GPIO 34 = ADC1_CH6 (chi vao, an toan khi bat Wi-Fi!)

void setup_esp32_adc() {
  analogReadResolution(12);                           // 0..4095
  analogSetPinAttenuation(PIN_SENSOR_ADC1, ADC_11db); // Dai rong nhat (giu tin hieu ~150..2450 mV)
}

uint32_t read_sensor_mv_clean() {
  uint32_t sum_mv = 0;
  for (int i = 0; i &lt; 16; i++) {
    sum_mv += analogReadMilliVolts(PIN_SENSOR_ADC1);  // Tu dung du lieu hieu chuan eFuse!
  }
  return sum_mv / 16u;
}</code></pre>

<p><strong>Demo 04 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut.c</code> mô phỏng một đặc tuyến phi tuyến minh hoạ cho ESP32 ở mức 11 dB (vùng chết đáy &le; 100 mV, đoạn giữa hơi võng 100–2450 mV, đoạn đỉnh nén gập chạm 4095 từ 3120 mV) và đối chiếu công thức ngây thơ <code>raw * 3300 / 4095</code> với bảng tra nội suy từng đoạn 10 điểm (<em>Piecewise-Linear LUT</em>):</p>
<div class="out">=== DEMO 04: DAC TUYEN PHI TUYEN CUA ESP32 ADC (11 dB) &amp; HIEU CHUAN BANG TRA ===
Luu y: Duong cong duoi day la MO HINH MINH HOA hien tuong vung chet day/dinh cua ESP32.

  Vin_that | raw_12b | Ngay tho (raw*3300/4095) | Sai ngay tho | Sau bu LUT | Sai sau LUT | Ghi chu
  ---------+---------+--------------------------+--------------+------------+-------------+-------------------------
      50 mV |     0   |            0.0 mV        |    -50.0 mV  |    100.0 mV |   +50.0 mV  | VUNG CHET DAY (dinh 0!)
     150 mV |    71   |           57.2 mV        |    -92.8 mV  |    150.4 mV |    +0.4 mV  | Dai tuyen tinh (tot)
     400 mV |   424   |          341.7 mV        |    -58.3 mV  |    400.7 mV |    +0.7 mV  | Dai tuyen tinh (tot)
     800 mV |   983   |          792.2 mV        |     -7.8 mV  |    801.0 mV |    +1.0 mV  | Dai tuyen tinh (tot)
    1250 mV |  1601   |         1290.2 mV        |    +40.2 mV  |   1251.8 mV |    +1.8 mV  | Dai tuyen tinh (tot)
    1800 mV |  2335   |         1881.7 mV        |    +81.7 mV  |   1801.5 mV |    +1.5 mV  | Dai tuyen tinh (tot)
    2200 mV |  2856   |         2301.5 mV        |   +101.5 mV  |   2199.9 mV |    -0.1 mV  | Dai tuyen tinh (tot)
    2550 mV |  3454   |         2783.4 mV        |   +233.4 mV  |   2560.5 mV |   +10.5 mV  | Vung cong dinh (nen tranh)
    2750 mV |  3847   |         3100.1 mV        |   +350.1 mV  |   2765.9 mV |   +15.9 mV  | Vung cong dinh (nen tranh)
    2920 mV |  4031   |         3248.4 mV        |   +328.4 mV  |   2937.4 mV |   +17.4 mV  | Vung cong dinh (nen tranh)
    3200 mV |  4095   |         3300.0 mV        |   +100.0 mV  |   3120.0 mV |   -80.0 mV  | BAO HOA SOM (dinh 4095!)

Tom tat trong dai hoat dong (150..2920 mV):
  Sai so cuc dai cong thuc ngay tho : 350.1 mV
  Sai so cuc dai sau bu LUT 10 diem : 17.4 mV (giam manh nho hieu chuan!)
  Canh bao: Ngoai vung [100..3120 mV], ADC da dinh 0 hoac 4095 -&gt; khong phan mem nao cuu duoc!</div>
<p>Ba bài học đắt giá từ bảng kết quả này: (1) công thức ngây thơ sai vọt lên tới <strong>+350,1 mV</strong> ở vùng cong đỉnh (và &minus;92,8 mV ở vùng đáy!); (2) bù bảng tra nội suy kéo sai số trong đoạn tuyến tính đẹp (<code>150..2200 mV</code>) xuống chỉ còn <strong>&le; 1,8 mV</strong> (và &le; 17,4 mV ngay cả khi lên tới 2920 mV); (3) tại <code>50 mV</code> (dính <code>0</code>) và <code>3200 mV</code> (dính <code>4095</code>), thông tin đã bị cắt cụt vĩnh viễn — <strong>không bảng hiệu chuẩn nào phân biệt nổi 10 mV với 90 mV hay 3150 mV với 3280 mV</strong>. Hãy luôn thiết kế cầu chia áp phần cứng để tín hiệu nằm trọn trong vùng ngọt!</p>

<table>
<thead><tr><th>Tiêu chí</th><th>ATmega328P (Arduino UNO)</th><th>ESP32 (WROOM-32)</th><th>STM32 (vd dòng F1/F4)</th><th>ADC ngoài <code>ADS1115</code></th></tr></thead>
<tbody>
<tr><td><strong>Độ phân giải</strong></td><td>10 bit (0..1023)</td><td>12 bit (0..4095)</td><td>12 bit (0..4095)</td><td>16 bit có dấu (I2C)</td></tr>
<tr><td><strong>Độ tuyến tính</strong></td><td>Tốt (&plusmn;2 LSB điển hình @ 200 kHz)</td><td><strong>Kém ở hai đầu</strong> (cần bù eFuse)</td><td>Tốt + tự hiệu chuẩn + DMA</td><td>Rất xuất sắc (sigma-delta)</td></tr>
<tr><td><strong>Nguồn <code>Vref</code></strong></td><td><code>AVCC</code>, <code>1,1 V</code> nội, hoặc <code>AREF</code></td><td>~1,1 V nội + suy giảm (dB)</td><td><code>VDDA</code> / <code>VREF+</code> + <code>VREFINT</code> nội</td><td>Nguồn chuẩn nội + khuếch đại PGA</td></tr>
<tr><td><strong>Điểm cần nhớ</strong></td><td>Đừng làm chập <code>AREF</code>; <code>R_nguon &le; 10 k&Omega;</code></td><td><strong><code>ADC2</code> đụng Wi-Fi</strong>; tối đa 3,3 V!</td><td>Nhớ bật clock ngoại vi ADC (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-3-clock-tree">bài 12.3</a>)</td><td>Tốc độ chậm hơn (tối đa 860 SPS)</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai tai nạn ADC kinh điển trên ESP32: cắm cảm biến vào <code>ADC2</code> khi bật Wi-Fi, và đưa áp 5 V vào chân 3,3 V.</strong> (1) Khi test offline ở nhà, cảm biến độ ẩm đất cắm chân <code>GPIO 13</code> (<code>ADC2_CH4</code>) chạy rất êm, nhưng vừa thêm Wi-Fi/MQTT là lỗi đọc ngay lập tức! Hãy luôn chọn <code>ADC1</code> (<code>GPIO 32, 33, 34, 35, 36, 39</code>) ngay từ đầu. (2) Khác với Arduino UNO 5 V, chân ESP32 chỉ chịu tối đa <strong>3,3 V</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>): nối thẳng ngõ ra analog 5 V của cảm biến Arduino vào chân ESP32 có thể làm cháy chip vĩnh viễn — luôn hạ áp bằng cầu chia áp chọn điện trở hợp lý (như ví dụ <code>100 k&Omega; / 100 k&Omega; + tụ 100 nF</code> ở mục 4.1, tránh điện trở cỡ M&Omega;!) sao cho điện áp cực đại nằm gọn trong vùng tuyến tính (~2,4 V).</p></div>

<h3>5. Sự cố thật, góc kẻ xấu, an toàn điện và bản đồ thiết kế kênh ADC</h3>
<p><strong>Bài học từ sự cố thật — tràn số khi đổi kiểu dữ liệu trong phần mềm (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">Ariane 5 chuyến bay 501, ngày 4/6/1996</a>):</strong> trong chuyến bay đầu tiên của tên lửa châu Âu Ariane 5, phần mềm dẫn đường quán tính ép một giá trị vận tốc ngang dạng số thực 64 bit sang số nguyên có dấu 16 bit mà không kiểm tra tràn; giá trị bị tràn gây ngoại lệ không được bắt, làm sập cả máy tính dẫn đường chính lẫn máy tính dự phòng khiến tên lửa tự huỷ sau 37 giây rời bệ phóng (nguồn: báo cáo Uỷ ban Điều tra ESA). Đây là lỗi <em>tràn số khi đổi kiểu trong phần mềm</em>, không phải ADC bão hoà — và liên hệ trực tiếp với firmware đọc ADC là: sau khi đổi mã ADC sang đơn vị vật lý hoặc ép về kiểu nguyên hẹp hơn (như <code>int16_t</code> millivolt hay phần trăm độ C), <strong>luôn kiểm tra miền giá trị và chặn tràn trước khi ép kiểu</strong>!</p>
<p><strong>Bài học riêng cho phần cứng ADC — phát hiện bão hoà &amp; đứt dây cảm biến:</strong> tách biệt với lỗi tràn kiểu phần mềm, bạn không bao giờ được tin mù quáng vào một số đọc ADC thô. Hãy luôn kiểm tra bão hoà hai đầu thang đo (<code>raw == 0</code> hoặc <code>raw == MAX_CODE</code>) để bắt lỗi tín hiệu vượt dải hay tuột dây! Đó cũng là lý do cảm biến công nghiệp cố tình dùng chuẩn “điểm 0 sống” như <code>0,5–4,5 V</code> hay <code>4–20 mA</code>: <code>0,5 V</code> nghĩa là “áp suất bằng 0”, còn <code>0,0 V</code> lập tức báo lỗi <strong>ĐỨT DÂY / CHẬP MASS</strong>!</p>
<p><strong>Góc kẻ xấu &amp; nhiễu phá hoại (<em>Aliasing Injection</em> &amp; lệch mức pin):</strong> trong môi trường công nghiệp khắc nghiệt hoặc an ninh vật lý, kẻ xấu (hoặc một biến tần động cơ đặt cạnh) có thể bơm nhiễu điện từ cao tần vào dây cảm biến analog không bọc chống nhiễu. Nếu thiếu bộ lọc RC chống gập tần trước chân ADC, nhiễu cao tần đó sẽ gập xuống dải thấp qua aliasing — đánh lừa bộ điều nhiệt, cảm biến báo khói hay vòng điều khiển PID ra quyết định sai! Tương tự, nếu <code>Vref</code> trôi mà firmware không hay biết, mạch theo dõi pin có thể báo sai dung lượng hoặc bỏ lỡ ngưỡng cắt xả sâu. <strong>Cách phòng:</strong> (1) đặt mạch lọc RC chống gập tần và tụ <code>100 nF</code> sát chân ADC; (2) đi dây analog ngắn, tránh xa dây động cơ và ăng-ten Wi-Fi; (3) kiểm tra miền giá trị hợp lý và bắt lỗi dính <code>0</code> / <code>MAX_CODE</code> trong firmware.</p>
<div class="callout danger"><p><strong>An toàn điện khi đo tín hiệu tương tự.</strong> (1) <strong>Tuyệt đối KHÔNG nối thẳng điện lưới 220 V AC</strong> (kể cả qua cầu chia áp điện trở!) vào chân ADC của Arduino hay ESP32 — điện lưới tham chiếu đất cực kỳ nguy hiểm tới tính mạng và có thể đánh cháy luôn laptop qua cáp USB; đo điện áp/dòng điện lưới bắt buộc phải dùng module cách ly điện hoàn toàn (biến áp/biến dòng cách ly như ZMPT101B / SCT-013) và chỉ thực hiện khi có người có chuyên môn hướng dẫn. (2) Giữ điện áp vào chân ADC tuyệt đối trong giới hạn datasheet (ATmega328P: <code>&minus;0,5 V .. VCC + 0,5 V</code> theo mục 28.1; ESP32: <code>0 .. 3,3 V</code>). (3) Khi lắp cầu chia áp đo pin LiPo/Li-ion, kiểm tra kỹ dây trước khi cắm pin để không làm chập mạch pin.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xác định dải áp &amp; loại cảm biến</div><div class="lz-nsub">Đo tuyệt đối (LM35, pin) &rarr; dùng <code>Vref</code> cố định (1,1 V nội hoặc IC chuẩn). Đo tỷ lệ (chiết áp, LDR, NTC) &rarr; dùng <code>Vref = AVCC</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra độ phân giải &amp; ENOB thực tế</div><div class="lz-nsub">Tính <code>1 LSB = Vref / 2<sup>N</sup></code>; nếu cảm biến chỉ dùng 10% thang đo, hãy hạ <code>Vref</code> hoặc khuếch đại bằng op-amp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn tần số lấy mẫu &amp; lọc RC chống gập tần</div><div class="lz-nsub">Giữ <code>f_s &ge; 5..10 &times; f_max</code> (tối thiểu <code>&gt; 2 &times; f_max</code>), đặt mạch lọc thông thấp RC (<code>R &le; 10 k&Omega;</code>) ngay sát chân ADC.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chống xuyên kênh &amp; nhiễu chuyển mạch</div><div class="lz-nsub">Tắt bộ đệm số (<code>DIDR0</code> trên AVR), giữ trở kháng nguồn thấp hoặc gắn tụ <code>100 nF</code> + đọc nháp bỏ lần đầu khi đổi kênh MUX.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tuân thủ đặc thù từng dòng chip</div><div class="lz-nsub">Trên ESP32: luôn chọn <code>ADC1</code> (GPIO 32–39), giữ áp trong ~150–2450 mV và gọi <code>analogReadMilliVolts()</code> thay vì công thức tuyến tính thô.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra lỗi, lọc số &amp; hiệu chuẩn</div><div class="lz-nsub">Bắt lỗi bão hoà/đứt dây trước, rồi mới đưa qua lọc số (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>) và hiệu chuẩn hai điểm (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">bài 8.3</a>).</div></div></div>
</div>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Bạn không cần phần cứng vẫn kiểm chứng được từng công thức và từng thanh ghi của bài học này. Mở terminal ngay trong thư mục dự án trên macOS, Linux hoặc Windows (có trình biên dịch <code>cc</code>/<code>gcc</code> và Node.js 22+) rồi chạy:</p>
<pre><code class="language-bash"># 1) Luong tu hoa, bang LSB, SNR ly tuong &amp; ENOB sut giam khi co nhieu
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c -lm
./chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob

# 2) Troi Vref so voi 1.1 V noi, triet tieu do ty le &amp; Von ke bi mat
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le.c -lm
./chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le

# 3) Dinh ly Nyquist-Shannon, chung minh gap tan 50 Hz, bo loc RC &amp; bang Prescaler AVR
node chay/emb-8-1-adc-sau/03-nyquist-va-aliasing.mjs

# 4) Dac tuyen phi tuyen ESP32 11 dB, vung chet &amp; bu bang tra LUT 10 diem
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut.c -lm
./chay/emb-8-1-adc-sau/04-adc-esp32-phi-tuyen-va-bu-lut

# 5) Thanh ghi ADC AVR (ADMUX/ADCSRA/DIDR0) &amp; nhieu xuyen kenh tu S&amp;H
cc -std=c11 -Wall -O2 -o chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh.c -lm
./chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Wokwi chạy dự án Arduino UNO và ESP32 mới ngay trên trình duyệt <strong>không cần đăng nhập</strong> (Falstad mô phỏng mạch lọc RC tương tự cũng chạy ngay không cần tài khoản).</p>

<h4>Mô phỏng A — Wokwi Arduino UNO: Đọc trực tiếp thanh ghi <code>ADMUX</code>/<code>ADCSRA</code>/<code>DIDR0</code> + Vôn kế bí mật + <code>AVCC</code> so với <code>1,1 V</code></h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, nhấn dấu <strong>+</strong> thêm 1 <strong>Potentiometer</strong> (biến trở xoay, <code>wokwi-potentiometer</code>) và nối dây theo bảng sau:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới Arduino UNO</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td>Potentiometer</td><td><code>VCC</code></td><td><code>5V</code></td><td>Đầu trên cầu chia áp</td></tr>
<tr><td>Potentiometer</td><td><code>SIG</code></td><td><code>A0</code></td><td>Tín hiệu điện áp tương tự giả lập (0..5 V)</td></tr>
<tr><td>Potentiometer</td><td><code>GND</code></td><td><code>GND</code></td><td>Mass chung</td></tr>
</tbody>
</table>
<p>Dán đoạn mã sau vào <code>sketch.ino</code> (đoạn này chạy trên Wokwi/board thật — logic khớp Demo 02 và Demo 05 ở trên):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO: Doc ADC muc thanh ghi (ADMUX/ADCSRA/DIDR0), AVCC vs 1.1V &amp; Von ke bi mat
#include &lt;avr/io.h&gt;

static uint16_t adc_read_reg(uint8_t admux_val) {
  ADMUX = admux_val;
  delay(2);                              // Cho nguon tham chieu / MUX on dinh
  ADCSRA |= (1u &lt;&lt; ADSC);                // Doc nhap lan 1 (bo mau dau!)
  while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}
  ADCSRA |= (1u &lt;&lt; ADSC);                // Doc mau that
  while (ADCSRA &amp; (1u &lt;&lt; ADSC)) {}
  return ADC;                            // Doc ADCL truoc roi ADCH an toan
}

void setup() {
  Serial.begin(115200);
  // Bat ADC, chia /128 (125 kHz @ 16 MHz), tat bo dem vao so tren chan A0
  ADCSRA = (1u &lt;&lt; ADEN) | (1u &lt;&lt; ADPS2) | (1u &lt;&lt; ADPS1) | (1u &lt;&lt; ADPS0);
  DIDR0  = (1u &lt;&lt; ADC0D);
  Serial.println(F("=== ATmega328P Register ADC: AVCC vs 1.1V Internal &amp; Secret Voltmeter ==="));
}

void loop() {
  // 1) Tu do VCC bang kenh MUX=1110 (1.1V noi) voi Vref=AVCC
  uint16_t raw_bg = adc_read_reg((1u &lt;&lt; REFS0) | 0x0Eu);
  uint32_t vcc_mv = (raw_bg &gt; 0u) ? ((1100UL * 1024UL) / raw_bg) : 0UL;

  // 2) Doc A0 theo AVCC (thang 0..5 V)
  uint16_t raw_5v = adc_read_reg((1u &lt;&lt; REFS0) | 0x00u);
  float mv_5v = ((float)raw_5v + 0.5f) * (float)vcc_mv / 1024.0f;

  // 3) Doc A0 theo 1.1 V noi (thang min 0..1.1 V; bao hoa neu vuot 1.1 V!)
  uint16_t raw_1v1 = adc_read_reg((1u &lt;&lt; REFS1) | (1u &lt;&lt; REFS0) | 0x00u);
  float mv_1v1 = ((float)raw_1v1 + 0.5f) * 1100.0f / 1024.0f;

  Serial.print(F("VCC~=")); Serial.print(vcc_mv);
  Serial.print(F(" mV | A0(AVCC): raw=")); Serial.print(raw_5v);
  Serial.print(F(" (")); Serial.print(mv_5v, 1);
  Serial.print(F(" mV) | A0(1.1V): raw=")); Serial.print(raw_1v1);
  Serial.print(F(" (")); Serial.print(mv_1v1, 1);
  Serial.print(F(" mV)"));
  if (raw_1v1 == 1023u) Serial.print(F(" [SATURATED &gt;1.1V!]"));
  Serial.println();
  delay(500);
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> Serial Monitor in <code>VCC~=5006 mV</code> (quanh 5000 mV chỉ bằng cách đọc kênh 1,1 V nội mà không tốn một sợi dây nào!). Vặn chậm biến trở ở đoạn đầu (từ 0 V tới 1,0 V): quan sát số <code>raw</code> của <code>A0(1.1V)</code> mịn hơn khoảng 4,5 lần so với <code>A0(AVCC)</code> trong khi điện áp mV hai bên khớp nhau! Vặn núm vượt quá 1,1 V và thấy <code>A0(1.1V)</code> chạm trần <code>raw=1023 [SATURATED &gt;1.1V!]</code> trong khi <code>A0(AVCC)</code> vẫn đo êm lên tận 5 V.</p>

<h4>Mô phỏng B — Wokwi ESP32: Đọc chân <code>ADC1</code> an toàn với Wi-Fi (GPIO 34) &amp; so sánh <code>analogReadMilliVolts()</code></h4>
<p>Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a>, thêm 1 <strong>Potentiometer</strong> (<code>wokwi-potentiometer</code>) và nối đúng nguồn <strong>3,3 V</strong> cùng chân <strong>ADC1</strong>:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới ESP32</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td>Potentiometer</td><td><code>VCC</code></td><td><code>3V3</code></td><td>Tuyệt đối chỉ 3,3 V (KHÔNG nối 5 V!)</td></tr>
<tr><td>Potentiometer</td><td><code>SIG</code></td><td><code>GPIO 34</code> (<code>D34</code>)</td><td><code>ADC1_CH6</code> — chân chỉ vào, an toàn khi bật Wi-Fi</td></tr>
<tr><td>Potentiometer</td><td><code>GND</code></td><td><code>GND</code></td><td>Mass chung</td></tr>
</tbody>
</table>
<p>Dán đoạn mã sau vào <code>sketch.ino</code> (đoạn này chạy trên Wokwi ESP32/board thật — ý tưởng hiệu chuẩn khớp Demo 04 ở trên):</p>
<pre><code class="language-cpp">// Wokwi ESP32: ADC1 (GPIO 34) so sanh raw*3300/4095 voi analogReadMilliVolts() bu eFuse
static const int PIN_POT_ADC1 = 34; // ADC1_CH6 (an toan ngay ca khi Wi-Fi dang bat!)

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_POT_ADC1, ADC_11db);
  Serial.println("=== ESP32 ADC1 (GPIO 34): raw vs analogReadMilliVolts() ===");
}

void loop() {
  uint32_t sum_raw = 0;
  uint32_t sum_mv  = 0;
  for (int i = 0; i &lt; 16; i++) {
    sum_raw += analogRead(PIN_POT_ADC1);
    sum_mv  += analogReadMilliVolts(PIN_POT_ADC1);
  }
  uint32_t raw_avg = sum_raw / 16u;
  uint32_t mv_cal  = sum_mv / 16u;
  float mv_naive   = (float)raw_avg * 3300.0f / 4095.0f;

  Serial.print("raw="); Serial.print(raw_avg);
  Serial.print(" | naive="); Serial.print(mv_naive, 1);
  Serial.print(" mV | analogReadMilliVolts="); Serial.print(mv_cal);
  Serial.print(" mV | diff="); Serial.print(mv_naive - (float)mv_cal, 1);
  Serial.print(" mV");
  if (raw_avg == 0u || raw_avg == 4095u) Serial.print(" [RAIL CLIPPED!]");
  Serial.println();
  delay(400);
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> khi xoay biến trở từ đầu này sang đầu kia, Serial Monitor in song song phép tính ngây thơ và <code>analogReadMilliVolts()</code> (lưu ý: mô phỏng Wokwi dùng mô hình ADC lý tưởng hoá nên độ lệch trong mô phỏng khá nhỏ, nhưng trên board ESP32 thật bạn sẽ thấy độ lệch hàng chục tới hàng trăm mV ngay lập tức ở hai đầu dải!). Đồng thời để ý cờ <code>[RAIL CLIPPED!]</code> bật lên mỗi khi vặn chạm đáy hoặc đỉnh — đúng kiểu phòng thủ bão hoà của firmware thật.</p>

<h4>Mô phỏng C (nhanh 2 phút) — Mạch lọc RC chống gập tần trên Falstad</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a> (không cần tài khoản), xoá mạch mẫu (<em>Circuits &rarr; Blank Circuit</em>), rồi vẽ một nguồn xoay chiều AC (biên độ <code>1 V</code>) đi qua điện trở nối tiếp <code>10 k&Omega;</code> vào tụ <code>100 nF</code> nối xuống <code>GND</code> (<code>f_c &approx; 159,2 Hz</code>, khớp Demo 03 phần C). Nhấp chuột phải vào nút giữa R và C &rarr; <em>View in New Scope</em>. <strong>Bạn sẽ thấy:</strong> (1) ở <code>10 Hz</code> sóng trên tụ bám sát đầu vào ~99,8%, còn ở <code>50 Hz</code> nó vẫn đi qua tới ~95,4% (nên <code>159 Hz</code> <em>không</em> chặn được aliasing 50 Hz ở <code>f_s = 48 Hz</code> — nó dùng cho lấy mẫu dư vd 500 Hz để bóp nhiễu <code>2000 Hz</code> xuống dưới 8%); (2) giờ sửa tụ từ <code>100 nF</code> lên <code>1 &mu;F</code> (<code>f_c &approx; 15,9 Hz</code>) và đặt nguồn AC ở <code>50 Hz</code>: biên độ tụt xuống còn ~30% — tận mắt thấy mạch RC bậc 1 chỉ làm yếu dần chứ không cắt cứng, đó là lý do thực tế phải phối hợp lọc RC với <code>f_s &ge; 5–10&times;</code>!</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Lập bảng ngân sách sai số đo (<em>Measurement Error Budget</em>).</strong> Trước khi đặt linh kiện, kỹ sư phần cứng cộng dồn mọi nguồn sai số trên cả chuỗi đo: sai số cảm biến + sai số điện trở cầu chia áp (1% hay 0,1%) + độ trôi <code>Vref</code> theo nhiệt độ + INL/DNL của ADC + lượng tử hoá. Bảng này quyết định ngay xem ADC nội có đạt chuẩn hay phải thêm IC tham chiếu chuẩn / chip <code>ADS1115</code>.</li>
<li><strong>Bố trí PCB sạch cho tín hiệu tương tự (nối <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">bài 4.5</a>).</strong> PCB thương mại đặt tụ gốm <code>100 nF</code> cách chân <code>AVCC</code>, <code>AREF</code> và từng chân ADC chỉ vài milimet, đi dây analog tránh xa bộ nguồn xung buck, động cơ và ăng-ten Wi-Fi, đồng thời giữ mặt phẳng mass liền mạch để nhiễu mass số không làm rung <code>Vref</code>.</li>
<li><strong>Kích ADC bằng Timer phần cứng + DMA thay vì <code>analogRead()</code> + <code>delay()</code>.</strong> Gọi <code>analogRead()</code> trong <code>loop()</code> tạo rung thời gian lấy mẫu (<em>sampling jitter</em> — làm méo FFT và đạo hàm PID!). Trong firmware sản phẩm trên STM32 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>) hay ESP-IDF <code>adc_continuous</code>, Timer phần cứng kích ADC đều tăm tắp đúng <code>f_s</code> và bộ DMA đổ mẫu thẳng vào bộ đệm vòng trên RAM mà CPU không tốn một nhịp nào.</li>
<li><strong>Kiểm tra tính hợp lý &amp; phát hiện đứt dây (phong cách an toàn kiểu MISRA C).</strong> Firmware trong ô tô, y tế hay mạch quản lý pin BMS không bao giờ đổ thẳng số đọc ADC vào bộ điều khiển PID (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-1-pid">bài 16.1</a>) trước khi kiểm tra bão hoà hai đầu, miền hợp lệ và tốc độ biến thiên — để một giắc cắm lỏng kích hoạt chế độ an toàn thay vì đốt cháy tải.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Khi nào bạn chọn <code>Vref = AVCC</code>, còn khi nào bắt buộc dùng điện áp tham chiếu cố định (nội hoặc ngoài)?”</strong><br><em>Cách trả lời ngắn:</em> Dùng <code>Vref = AVCC</code> cho cảm biến <strong>tỷ lệ (<em>ratiometric</em>)</strong> nuôi từ chính nguồn <code>AVCC</code> (chiết áp, cầu chia áp LDR/NTC), vì mọi biến động nguồn tự triệt tiêu trong tỷ số <code>Vin / Vref</code>. Dùng <strong>tham chiếu cố định</strong> (bandgap nội hoặc IC chuẩn ngoài) cho cảm biến <strong>tuyệt đối</strong> (LM35, đo áp pin), vì nếu dùng <code>AVCC</code> thì nguồn sụt bao nhiêu phần trăm kết quả sẽ sai bấy nhiêu phần trăm.</li>
<li><strong>“Aliasing là gì, và tại sao bộ lọc trung bình trượt trong phần mềm không thể xoá được nhiễu 50 Hz nếu bạn lấy mẫu ở 48 Hz?”</strong><br><em>Cách trả lời ngắn:</em> Theo định lý Nyquist–Shannon, mọi tần số lớn hơn <code>f_s / 2</code> sẽ gập vào dải <code>[0, f_s / 2]</code>. Lấy mẫu nhiễu 50 Hz ở tần số 48 Hz khiến nó gập thành sóng giả <code>2 Hz</code> có các điểm mẫu trùng khớp hoàn toàn với một tín hiệu 2 Hz thật. Bộ lọc số không thể phân biệt hai sóng này — bắt buộc phải suy giảm tần số trên <code>f_s / 2</code> bằng bộ lọc RC tương tự trước chân ADC (hoặc lấy mẫu dư trên 100 Hz trước khi lọc số).</li>
<li><strong>“Bạn vừa đọc <code>A0</code> (5 V) rồi chuyển sang đọc ngay <code>A1</code> (nối cầu chia áp 200 k&Omega; ở 0,5 V) thì thấy <code>A1</code> bị đọc cao hơn thực tế. Nguyên nhân và cách khắc phục?”</strong><br><em>Cách trả lời ngắn:</em> Do nhiễu xuyên kênh qua tụ giữ mẫu S&amp;H dùng chung (~14 pF trên ATmega328P): sau khi đọc 5 V ở <code>A0</code>, trở kháng nguồn 200 k&Omega; quá lớn trên <code>A1</code> không kịp xả tụ về 0,5 V trong cửa sổ lấy mẫu ngắn. Cách sửa: giảm trở kháng nguồn xuống <code>&le; 10 k&Omega;</code> hoặc thêm op-amp đệm, gắn tụ <code>100 nF</code> tại chân <code>A1</code>, và/hoặc thực hiện một lần đọc nháp bỏ đi (<em>dummy read</em>) sau khi đổi kênh.</li>
<li><strong>“ADC tích hợp của ESP32 bản chuẩn có những hạn chế thực tế nào khi làm sản phẩm IoT dùng Wi-Fi, và bạn xử lý ra sao?”</strong><br><em>Cách trả lời ngắn:</em> Có ba điểm lớn: (1) khối <code>ADC2</code> xung đột với Wi-Fi nên luôn cắm cảm biến vào <code>ADC1</code> (GPIO 32–39); (2) phi tuyến mạnh kèm vùng chết ở hai đầu ở mức suy giảm 11 dB nên giữ tín hiệu trong vùng tuyến tính (~150–2450 mV), gắn tụ lọc <code>100 nF</code> sát chân và gọi <code>analogReadMilliVolts()</code> (hoặc ESP-IDF <code>adc_cali</code>) đọc hiệu chuẩn eFuse thay vì công thức tuyến tính thô; (3) chân chỉ chịu tối đa 3,3 V, và khi cần đo chính xác cao nên dùng ADC ngoài I2C như <code>ADS1115</code>.</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Kiến thức nền đã ôn trong bài:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1 analogRead</a> &middot; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 6.4 LM35 &amp; 1,1 V nội</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3 Cầu chia áp</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Mạch lọc RC &amp; tụ lọc nguồn</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6 Op-amp &amp; thuật toán SAR ADC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Mức logic 5 V và 3,3 V</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Chế độ ngủ (ADC Noise Reduction)</a> &middot; <a href="/courses/mathematics-for-engineering">MAE101 Toán cho kỹ thuật</a>.</li>
<li><strong>Đọc tiếp phía trước:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2 Lọc số (trung bình trượt, EMA, trung vị)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3 Hiệu chuẩn cảm biến (bù lệch, hệ số, hai điểm)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 Ngõ ra tương tự: DAC &amp; PWM + lọc RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">8.5 Lab chương 8 &amp; Mốc dự án 8</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-2-i2c">10.2 Bus I2C (nối ADC ngoài ADS1115)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">11.1 Họ ESP32 &amp; sơ đồ chân</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 ADC + DMA trên STM32</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Đo mức mất bit hiệu dụng ENOB ở nhiễu <code>1,00 mVrms</code> trong Demo 01:</strong> mở <code>chay/emb-8-1-adc-sau/01-luong-tu-hoa-va-enob.c</code>. Ở phần C của hàm <code>main()</code>, thêm dòng thứ tư: <code>lcg_state = 123456789u; eval_sine_quantization(12, 3.3, 0.0010);</code>, biên dịch lại rồi chạy. Ghi lại chính xác <code>SNR_thuc</code> và <code>ENOB</code> đo được.</li>
<li><strong>Kiểm tra sai số trôi <code>Vref</code> ở nhiệt độ cao hơn trong Demo 02:</strong> mở <code>chay/emb-8-1-adc-sau/02-vref-lech-va-do-ty-le.c</code>. Sửa <code>T_TRUE</code> từ <code>27.0</code> thành <code>40.0</code> (40 &deg;C &rArr; LM35 = <code>0,400 V</code>), biên dịch lại rồi chạy. So sánh sai lệch tại mức <code>VCC = 4,50 V</code> giữa <code>Vref = AVCC</code> và <code>Vref = 1,1 V</code> nội.</li>
<li><strong>Thử thêm một tần số gập và mạch lọc RC mới trong Demo 03:</strong> mở <code>chay/emb-8-1-adc-sau/03-nyquist-va-aliasing.mjs</code>. Thêm <code>42</code> vào mảng <code>fsList</code>, và thêm <code>{ name: 'R=4.7 kOhm, C=100 nF', r: 4.7e3, c: 100e-9, fSig: 50, fNoise: 5000 }</code> vào mảng <code>filters</code>. Chạy bằng <code>node</code> và ghi lại <code>f_alias</code> ở <code>42 Hz</code> cùng tần số cắt <code>fc</code> và mức suy giảm tại <code>5000 Hz</code>.</li>
<li><strong>Chứng minh khi nào một lần đọc nháp KHÔNG CÒN ĐỦ trong Demo 05:</strong> mở <code>chay/emb-8-1-adc-sau/05-thanh-ghi-adc-avr-va-xuyen-kenh.c</code>. Trong hàm <code>adc_channel_r_ohm()</code>, tăng điện trở kênh 1 từ <code>200000.0</code> lên <code>500000.0</code> (500 k&Omega;), biên dịch lại rồi chạy. Quan sát cả lần đọc 1 lẫn lần đọc 2 (sau 1 lần dummy read) vẫn bị lệch bao nhiêu bước. <em>(Lưu ý: mô hình ADC lý tưởng của Wokwi không mô phỏng nhiễu xuyên kênh tụ S&amp;H, nên ta kiểm chứng hiệu ứng RC vật lý này bằng Demo 05.)</em></li>
<li><strong>Kiểm chứng đổi <code>AVCC</code> / <code>1,1 V</code> và ngưỡng bão hoà trên Wokwi UNO (Mô phỏng A):</strong> mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, nối biến trở và chạy sketch Mô phỏng A. Xác nhận Vôn kế bí mật in <code>VCC~=5006 mV</code>, so sánh độ mịn giữa <code>A0(AVCC)</code> và <code>A0(1.1V)</code> dưới 1,0 V, rồi vặn núm vượt quá 1,1 V để thấy <code>A0(1.1V)</code> bão hoà cứng tại <code>raw=1023 [SATURATED &gt;1.1V!]</code> trong khi <code>A0(AVCC)</code> vẫn đo lên tới 5 V.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 01 in ra <code>SNR_thuc=60.95 dB</code> và <code>ENOB=9.83 bit</code> (mất <code>2.17 bit</code>) ở mức nhiễu <code>1.00 mVrms</code>; Demo 02 ở <code>40.0 C</code> / <code>4.50 V</code> cho thấy <code>Vref=AVCC</code> vọt lên <code>44.68 C (+4.68)</code> trong khi <code>Vref=1.1V</code> giữ yên ở <code>40.01 C (+0.01)</code>; Demo 03 cho <code>fs = 42 Hz</code> gập 50 Hz thành <code>8.0 Hz</code> và bộ lọc <code>4.7 k&Omega; + 100 nF</code> có <code>fc = 338.6 Hz</code> với suy giảm <code>6.8% (-23.4 dB)</code> tại <code>5000 Hz</code>; Demo 05 ở <code>500 k&Omega;</code> cho thấy lần đọc 1 lệch tới <code>raw=268 (+166)</code> và lần đọc 2 VẪN lệch <code>raw=132 (+30)</code>; và Mô phỏng A trên Wokwi in <code>VCC~=5006 mV</code> cùng <code>[SATURATED &gt;1.1V!]</code> khi vượt 1,1 V.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quantization &amp; 1 LSB (Lượng tử hoá &amp; bước nhỏ nhất)</span><span class="v">Ép điện áp liên tục về <code>2<sup>N</sup></code> nấc rời rạc rộng <code>Vref / 2<sup>N</sup></code>, tạo sai số làm tròn tất yếu &plusmn;0,5 LSB.</span></div>
<div class="kv"><span class="k">SNR &amp; ENOB (Tỷ số tín hiệu/nhiễu &amp; số bit hiệu dụng)</span><span class="v">SNR lượng tử hoá lý tưởng đạt <code>6,02N + 1,76 dB</code>; ENOB cho biết còn bao nhiêu bit thật sự sạch sau khi tính cả nhiễu mạch và méo.</span></div>
<div class="kv"><span class="k">DNL &amp; INL (Phi tuyến vi phân &amp; tích phân)</span><span class="v">DNL là độ lệch bề rộng từng nấc đơn lẻ (<code>&le; &minus;1 LSB</code> gây mất mã); INL là độ cong tổng thể của đường đặc tuyến so với đường thẳng lý tưởng.</span></div>
<div class="kv"><span class="k">Ratiometric vs. Absolute (Đo tỷ lệ &amp; đo tuyệt đối)</span><span class="v">Cảm biến tỷ lệ biến thiên theo <code>VCC</code> nên dùng <code>Vref = AVCC</code> để tự triệt tiêu sụt áp; cảm biến tuyệt đối cần <code>Vref</code> cố định.</span></div>
<div class="kv"><span class="k"><code>ADMUX</code> / <code>ADCSRA</code> / <code>DIDR0</code> (Thanh ghi ADC AVR)</span><span class="v">Bộ thanh ghi trên ATmega328P chọn <code>Vref</code> &amp; kênh (gồm kênh <code>1110</code> đọc 1,1 V nội), chỉnh hệ số chia xung/khởi chạy ADC và tắt bộ đệm số gây nhiễu.</span></div>
<div class="kv"><span class="k">Nyquist–Shannon &amp; Aliasing (Định lý lấy mẫu &amp; gập tần)</span><span class="v">Phải lấy mẫu nhanh hơn hẳn <code>2 &times; f_max</code>, nếu không tần số cao sẽ gập vĩnh viễn thành tần số thấp giả (<code>|f_in &minus; k&middot;f_s|</code>).</span></div>
<div class="kv"><span class="k">Anti-Aliasing Filter &amp; Crosstalk (Lọc chống gập tần &amp; xuyên kênh)</span><span class="v">Mạch lọc thông thấp RC trước chân ADC chặn gập tần; trở kháng nguồn lớn khiến điện tích tồn trên tụ S&amp;H dùng chung làm lệch kênh kế tiếp.</span></div>
<div class="kv"><span class="k">ESP32 <code>ADC1</code> / <code>ADC2</code> &amp; eFuse (ADC ESP32 &amp; hiệu chuẩn nhà máy)</span><span class="v">ADC 12 bit của ESP32 bản chuẩn có vùng chết hai đầu và <code>ADC2</code> xung đột Wi-Fi — luôn dùng <code>ADC1</code> (GPIO 32–39) kèm <code>analogReadMilliVolts()</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lượng tử hoá chia <code>Vref</code> thành <code>2<sup>N</sup></code> ô rộng <code>1 LSB = Vref / 2<sup>N</sup></code>: khôi phục ở tâm ô <code>(code + 0,5) &times; Vref / 2<sup>N</sup></code> giữ sai số lý tưởng trong &plusmn;0,5 LSB, nhưng nhiễu mạch thật có thể nhanh chóng kéo ENOB của ADC 12 bit xuống còn 8–9 bit.</li>
<li>Luôn tách bạch cảm biến <strong>tỷ lệ</strong> (dùng <code>Vref = AVCC</code> để triệt tiêu sụt áp nguồn) với cảm biến <strong>tuyệt đối</strong> (dùng tham chiếu nội <code>1,1 V</code> hoặc IC chuẩn ngoài — và tuyệt đối không làm chập <code>AREF</code> trước khi gọi <code>analogReference(EXTERNAL)</code>).</li>
<li>Trên ATmega328P, giữ xung ADC trong khoảng 50–200 kHz (mặc định <code>/128 = 125 kHz</code>, 104 &mu;s/mẫu), tắt bộ đệm số bằng <code>DIDR0</code>, giữ trở kháng nguồn <code>&le; 10 k&Omega;</code> (hoặc gắn tụ 100 nF + đọc nháp) để tránh xuyên kênh S&amp;H, và dùng kênh <code>MUX = 1110</code> để tự đo <code>VCC</code> không tốn linh kiện.</li>
<li>Tuân thủ định lý Nyquist (<code>f_s &gt; 2 &times; f_max</code>, thực chiến <code>5–10&times;</code>): một khi nhiễu 50 Hz hay cao tần đã gập xuống vùng tần số thấp, không bộ lọc số nào cứu nổi — luôn chặn trước bằng mạch lọc RC chống gập tần.</li>
<li>Trên ESP32 bản chuẩn, chỉ nối cảm biến analog vào <code>ADC1</code> (GPIO 32–39, an toàn với Wi-Fi), giữ tín hiệu trong vùng tuyến tính ~150–2450 mV (cấm đưa áp 5 V!), thêm tụ <code>100 nF</code> sát chân và gọi <code>analogReadMilliVolts()</code> (hoặc dùng ADC ngoài <code>ADS1115</code> khi cần độ chính xác 16 bit thật).</li>
<li>Luôn xử lý số đọc ADC theo tư duy phòng thủ: bắt lỗi bão hoà (<code>0</code> / <code>MAX_CODE</code>) và đứt dây cảm biến trước khi chuyển sang lọc số (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>) và hiệu chuẩn (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">bài 8.3</a>).</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Chương 24 (Analog-to-Digital Converter): tài liệu chính thức về thanh ghi ADMUX, ADCSRA, DIDR0, dải xung ADC 50–200 kHz, cảnh báo chân AREF và công thức chia 1024.</span></span>
</a>
<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet chính thức dòng ESP32 (Espressif)</span><span class="lc-sub">Thông số chính thức hai bộ SAR ADC 12 bit của ESP32, sơ đồ chân ADC1 và ADC2, các chân chỉ vào GPIO 34–39 và giới hạn điện áp tuyệt đối 3,3 V.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu lập trình ESP-IDF (Espressif ESP32)</span><span class="lc-sub">Hướng dẫn chính thức driver ADC Oneshot, Continuous (DMA), mức suy giảm (Attenuation), giảm nhiễu (tụ 100 nF + multisampling) và hiệu chuẩn eFuse (adc_cali).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Chạy trực tiếp Mô phỏng A trên trình duyệt để thử thanh ghi ADMUX/ADCSRA/DIDR0, Vôn kế bí mật đo VCC và so sánh thang AVCC với 1,1 V nội.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi ESP32 (không cần đăng nhập)</span><span class="lc-sub">Chạy trực tiếp Mô phỏng B trên chân ADC1 GPIO 34 an toàn với Wi-Fi để đối chiếu phép tính ngây thơ với analogReadMilliVolts() và cờ báo bão hoà.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Digital filtering: moving average, EMA, median|||8.2 — Lọc số: trung bình trượt, EMA, trung vị",
      slug: "emb-8-2-loc-so",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ lọc số cho tín hiệu cảm biến trên vi điều khiển: phân loại nhiễu, bộ đệm vòng O(1) với mặt nạ bit và mẹo triệt nhiễu 50 Hz, bộ lọc EMA một dòng code dạng dấu phẩy tĩnh không cần FPU, lọc trung vị chống gai xung và chuỗi kết hợp Median + EMA + hysteresis.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Digital filtering</span>
<h2>One noisy reading should never flip a relay or crash a robot — master circular-buffer moving averages, fixed-point EMA, and spike-killing median filters</h2>
<p class="lead">Even after you fix <code>Vref</code> and add an analog RC anti-aliasing filter (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>), real sensor numbers still wobble, pick up 50 Hz mains hum, and occasionally fire an absurd spike like <code>1023</code> or <code>0</code>. In this lesson you move far beyond textbook averaging to build production-grade digital filters in pure C: an <strong><code>O(1)</code> circular-buffer moving average</strong> that even cancels 50 Hz hum, a <strong>1-line fixed-point EMA</strong> that runs without floating-point hardware, a <strong>median filter</strong> that erases wild spikes without blurring real edges, and the industry-standard <strong>Median + EMA + hysteresis</strong> pipeline.</p>

<h3>0. Where sensor noise comes from — and why one filter never fits all</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">Already introduced in IOT102 lesson 5.4</a> (the basic 10-sample smoothing loop with <code>readings[N]</code> and a quick glimpse of EMA and median). Here we go beneath the Arduino sketch to answer the hard engineering questions: <em>what physical kinds of noise hit an ADC pin, how many bytes of RAM and CPU cycles does each filter cost inside an 8-bit MCU, why do naive integer filters freeze permanently, and how do real firmware teams chain filters together?</em></p>
<p><strong>Quick refresher so this lesson stands alone.</strong> Every call to an ADC produces one discrete integer <strong>sample</strong> (for example <code>0..1023</code> on Arduino UNO’s 10-bit ADC, or <code>0..4095</code> on ESP32’s 12-bit ADC) spaced apart by the <strong>sampling period</strong> <code>T_s = 1 / f_s</code>. A <strong>digital filter</strong> is simply a deterministic piece of code that combines the newest sample with a short history of previous samples to separate the true physical signal from unwanted fluctuations (<strong>noise</strong>).</p>
<p><strong>Everyday analogy — four troublemakers on a bathroom scale.</strong> Imagine weighing your backpack on a digital scale sitting on a wooden floor:</p>
<ul>
<li><strong>Broadband / white &amp; thermal noise (random jitter):</strong> tiny constant vibrations of the floor make the last digit flicker <code>5.01, 4.98, 5.02, 4.99 kg</code>. Averaging several readings calms this down cleanly.</li>
<li><strong>Periodic interference (50 Hz mains hum, PWM ripple, Wi-Fi TX bursts):</strong> a washing machine spinning next door shakes the floor at a steady rhythm. Long unshielded jumper wires act like antennas picking up 50 Hz wall power, while motors and ESP32 Wi-Fi bursts inject rhythmic voltage ripples onto the supply rail.</li>
<li><strong>Impulse / spike / outlier noise:</strong> a mischievous friend suddenly taps the scale with a foot for a split second — the display flashes <code>12.4 kg</code> once, then returns to <code>5.0 kg</code>. On real hardware, this happens constantly with HC-SR04 ultrasonic sensors (a lost echo returning <code>0</code> or max range), relay contact arcs, or a slightly loose breadboard jumper.</li>
<li><strong>Slow DC drift (offset/gain shift):</strong> someone quietly leaned a heavy book on the scale all afternoon. <em>Important boundary:</em> a smoothing filter cannot remove slow DC bias or wrong scale factors — fixing reference drift belongs to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>, and removing offset/gain error belongs to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">lesson 8.3 (Calibrating sensors)</a>. Also remember lesson 8.1’s golden rule: <strong>no digital filter can undo Nyquist aliasing</strong> after high-frequency noise has already folded down inside the ADC!</li>
</ul>
<p><strong>Real-life situations &amp; “what if…?”</strong></p>
<ul>
<li><strong>What if you feed raw noisy ADC readings straight into a relay threshold?</strong> Suppose a room heater or fan switches ON when <code>adc &gt;= 600</code>. As temperature slowly crosses <code>600</code> with <code>&plusmn;8 LSB</code> of noise, the raw reading hops above and below <code>600</code> dozens of times in a few seconds — making the mechanical relay click violently (<strong>relay chatter</strong>), scorching its metal contacts and blasting electromagnetic spikes right back into your microcontroller! (Demo 04 below measures this exact failure.)</li>
<li><strong>What if you crank the filter window up to <code>N = 100</code> to make the Serial Plotter line look silky smooth?</strong> Every low-pass filter trades noise reduction for <strong>phase lag (delay)</strong>. A silky-smooth 100-sample average on a line-following or obstacle-avoiding robot (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-3-xe-tranh-vat-can">lesson 16.3</a>) tells your steering code where the wall was half a second ago — right as the robot slams into it!</li>
<li><strong>Backend &amp; dashboard connection (<code>cuongthai.com</code>):</strong> if your ESP32 posts unfiltered raw readings to your <a href="/courses/nodejs">Node.js</a> API and <a href="/courses/postgresql">PostgreSQL</a> time-series table, a single <code>1023</code> spike triggers fake Discord/email alerts, stretches the Y-axis of your dashboard chart so real temperature changes look like a flat line, and forces every backend query to fight dirty data. Filtering at the edge cleans the stream before a single byte hits the network.</li>
</ul>
<div class="callout warn"><p><strong>Electrical safety &amp; noise at the source:</strong> When a relay switches a real 220 V AC household lamp or fan, arcs across the contacts create massive electromagnetic spikes — <strong>never touch or wire 220 V AC mains yourself without qualified supervision</strong>; practice on Wokwi or low-voltage 5 V DC loads with an opto-isolated relay module (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>). Always suppress noise in hardware first (100 nF decoupling capacitors across chip power pins, flyback diodes across motor/relay coils, separate power ground return) — digital filters are the final polish, not a band-aid for dangerous or broken wiring.</p></div>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Noise Type 1</span><span class="lz-t">Random white jitter</span><span class="lz-d">Small &plusmn;LSB fluctuations around the true value. Best cured by <strong>SMA</strong> or <strong>EMA</strong> (reduces RMS noise as <code>1 / &radic;N</code>).</span></div>
<div class="lz-step"><span class="lz-k">Noise Type 2</span><span class="lz-t">50 Hz periodic hum</span><span class="lz-d">Steady repeating wave from wall wiring. Cured cleanly by choosing <strong>SMA window = 1 full 50 Hz cycle (20 ms)</strong>!</span></div>
<div class="lz-step"><span class="lz-k">Noise Type 3</span><span class="lz-t">Sharp single spikes</span><span class="lz-d">Isolated wild values (<code>1023</code> or <code>0</code>). SMA and EMA get dragged off; only a <strong>Median filter</strong> erases them cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Noise Type 4</span><span class="lz-t">Mixed real-world noise</span><span class="lz-d">Both spikes AND random fuzz. Use the pro cascade: <strong>Plausibility guard &rarr; Median-3/5 &rarr; Fixed-point EMA &rarr; Hysteresis</strong>.</span></div>
</div>

<h3>1. Circular buffer &amp; Moving Average (SMA): <code>O(1)</code> speed, <code>1/&radic;N</code> law, and the 50 Hz notch trick</h3>
<p>A <strong>Simple Moving Average (SMA)</strong> outputs the arithmetic mean of the most recent <code>N</code> samples. A beginner writes a <code>for</code> loop that shifts all <code>N</code> elements in an array and re-adds them on every sample — wasting <code>O(N)</code> work every time. Embedded engineers instead use a <strong>Circular Buffer (Ring Buffer)</strong> paired with a <strong>running sum</strong>.</p>
<p><strong>Everyday analogy — a revolving sushi belt with 8 plates.</strong> Suppose you always want the total calories of the last 8 plates you ate. Instead of recounting all 8 plates every time a new plate arrives, you keep a running total on a notepad, put the new plate right on top of the <em>oldest</em> plate’s slot, subtract the old plate’s calories, and add the new plate’s calories. Whether the belt has 8 slots or 64 slots, you always do the exact same <strong>3 arithmetic steps — <code>O(1)</code> constant time</strong>!</p>


<h4>1.1 Inside the chip: SRAM layout, power-of-2 bitmasks, and avoiding software division</h4>
<p>Remember <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">lesson 6.3</a>: an ATmega328P (Arduino UNO) has only <strong>2 KB (2,048 bytes) of SRAM</strong> and an 8-bit CPU with <strong>no hardware division instruction</strong>. Every modulo <code>(head + 1) % 10</code> and division <code>sum / 10</code> forces the compiler to call a multi-dozen-cycle software division helper. Look what happens when you pick <code>N</code> as a <strong>power of 2</strong> (<code>4, 8, 16, 32</code>):</p>
<ul>
<li><strong>Instant wrap-around with bitwise AND (<code>&amp;</code>):</strong> since <code>8</code> in binary is <code>0b1000</code>, <code>N - 1 = 7 = 0b0111</code>. Computing <code>head = (head + 1u) &amp; 7u</code> wraps <code>7 + 1 = 8 (0b1000)</code> straight back to <code>0</code> in a single ALU instruction!</li>
<li><strong>Instant division with right shift (<code>&gt;&gt;</code>):</strong> dividing a non-negative sum by <code>8</code> is simply <code>(sum + 4) &gt;&gt; 3</code> (adding <code>N/2 = 4</code> before shifting performs proper round-to-nearest instead of always truncating down!).</li>
<li><strong>RAM budget:</strong> a dedicated fixed-<code>N</code> struct (like <code>Sma8</code> in the Wokwi sketch below) stores <code>int16_t buf[N]</code> (<code>2 &times; N</code> bytes) plus <code>6–8</code> bytes of metadata/padding — about <strong>22–24 bytes</strong> for <code>N = 8</code>. By contrast, a reusable runtime-configurable struct with <code>#define MAX_SMA_N 32</code> reserves the full <code>buf[MAX_SMA_N]</code> upfront (<code>~73–76</code> bytes regardless of runtime <code>N</code>), so on a tight 2 KB UNO always shrink <code>MAX_SMA_N</code> to your largest needed window (and watch out if you monitor 16 channels with <code>N = 64</code> — 2 KB disappears instantly!).</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k"><code>int16_t buf[N]</code></span><span class="lz-v">Contiguous SRAM slots holding the last <code>N</code> raw samples in chronological order (<code>2 &times; N</code> bytes).</span></div>
<div class="lz-layer"><span class="lz-k"><code>int32_t sum</code></span><span class="lz-v">32-bit running sum (4 bytes). Prevents <code>int16_t</code> overflow when <code>N &times; MAX_ADC &gt; 32,767</code>.</span></div>
<div class="lz-layer"><span class="lz-k"><code>uint8_t head</code></span><span class="lz-v">Write index pointing to the <em>oldest</em> slot about to be overwritten; wraps via <code>(head + 1u) &amp; mask</code>.</span></div>
<div class="lz-layer"><span class="lz-k"><code>uint8_t count</code></span><span class="lz-v">Tracks valid samples filled so far (<code>0..N</code>) so warm-up divides by <code>count</code> instead of fake zeros!</span></div>
</div>

<p><strong>Reusable pure-C implementation</strong> (excerpt from <code>chay/emb-8-2-loc-so/01-bo-dem-vong-sma.c</code> — runs identically on your laptop and on Arduino/ESP32/STM32):</p>
<pre><code class="language-c">// Reusable O(1) circular-buffer Moving Average (no globals -&gt; supports many channels!)
#define MAX_SMA_N 32  // shrink to 8 or 16 on tight-RAM MCUs to save SRAM!

typedef struct {
    int16_t buf[MAX_SMA_N]; // static buffer (no heap / malloc)
    int32_t sum;            // 32-bit running sum prevents int16_t overflow
    uint8_t size;           // must be a power of 2: 1, 2, 4, 8, 16, 32
    uint8_t mask;           // size - 1 for fast bitmask wrap-around
    uint8_t shift;          // log2(size): 0..5 so steady-state divides by &gt;&gt; shift!
    uint8_t head;           // index of the oldest slot
    uint8_t count;          // valid samples collected so far (for clean startup)
} SmaFilter;

static int16_t sma_update(SmaFilter *f, int16_t sample, int proper_warmup) {
    if (f-&gt;count &lt; f-&gt;size) {
        f-&gt;buf[f-&gt;head] = sample;
        f-&gt;sum += sample;
        f-&gt;head = (uint8_t)((f-&gt;head + 1u) &amp; f-&gt;mask);
        f-&gt;count++;
        if (proper_warmup) return (int16_t)((f-&gt;sum + (f-&gt;count / 2)) / f-&gt;count);
        return (int16_t)((f-&gt;sum + (f-&gt;size &gt;&gt; 1)) &gt;&gt; f-&gt;shift);
    }
    f-&gt;sum -= f-&gt;buf[f-&gt;head];                     // drop oldest sample
    f-&gt;buf[f-&gt;head] = sample;                      // write newest sample in place
    f-&gt;sum += sample;                              // add newest sample
    f-&gt;head = (uint8_t)((f-&gt;head + 1u) &amp; f-&gt;mask); // wrap index without modulo %
    return (int16_t)((f-&gt;sum + (f-&gt;size &gt;&gt; 1)) &gt;&gt; f-&gt;shift);
}</code></pre>
<p><em>C syntax note (30-second refresher):</em> <code>typedef struct { ... } SmaFilter;</code> bundles all variables of one filter into a single custom type so you can declare <code>SmaFilter temp_f, volt_f;</code> without global variables clashing. Passing a pointer <code>SmaFilter *f</code> lets the function modify the caller’s struct directly, and <code>f-&gt;sum</code> is shorthand for <code>(*f).sum</code>. Notice why we store <code>f-&gt;shift</code> (<code>log2(size)</code>): because <code>f-&gt;size</code> is a runtime variable, writing <code>/ f-&gt;size</code> would <em>not</em> be turned into a shift by the compiler on AVR — it would still call a slow software division routine! Storing <code>shift</code> and computing <code>(f-&gt;sum + (f-&gt;size &gt;&gt; 1)) &gt;&gt; f-&gt;shift</code> eliminates software division in every steady-state update (a compiler only turns <code>/ 8</code> into <code>&gt;&gt; 3</code> automatically when <code>8</code> is a compile-time constant, as in <code>Sma8</code> in the Wokwi sketch). Note that the warm-up branch <code>/ f-&gt;count</code> runs only for the first <code>N &minus; 1</code> samples at boot — or you can pre-fill all <code>N</code> slots with sample #0 to avoid division altogether.</p>

<h4>1.2 Three mathematical laws of Moving Average (proven live in Demo 01)</h4>
<ul>
<li><strong>The <code>1 / &radic;N</code> white-noise law:</strong> averaging <code>N</code> independent noisy readings reduces the RMS noise standard deviation by <code>1 / &radic;N</code>. Averaging <code>4</code> samples cuts noise in half (<code>0.500&times;</code>); averaging <code>16</code> samples cuts it to one quarter (<code>0.250&times;</code>, roughly equal to gaining +2 bits of resolution via oversampling &amp; averaging); averaging <code>32</code> samples cuts it to <code>0.177&times;</code> — notice the diminishing returns as group delay climbs to <code>(N - 1) / 2 = 15.5</code> samples!</li>
<li><strong>The 50 Hz mains-hum cancellation trick (and its real-world limits):</strong> a moving average sums all points over a window of duration <code>T_win = N / f_s</code>. Because one full sine-wave cycle has equal positive and negative halves, their sum is <strong>identically zero</strong>! In Vietnam where AC mains runs at <code>50 Hz</code> (period <code>1 / 50 = 20 ms</code>), sampling at <code>f_s = 400 Hz</code> and averaging <code>N = 8</code> samples spans <code>8 / 400 = 20.0 ms</code> — <strong>completely erasing an ideal 50 Hz sine wave (and its harmonics 100 Hz, 150 Hz, 200 Hz) to 0.00 LSB!</strong> <em>Real-world caveat:</em> the exact <code>0.00 LSB</code> null assumes an ideal <code>50.00 Hz</code> sine and an exact <code>400.00 Hz</code> clock. In the field, AC grid frequency drifts slightly (typically around <code>&plusmn;0.5 Hz</code>) and MCU ceramic/RC oscillators have clock tolerance, so expect strong attenuation rather than mathematical zero — and always drive <code>f_s = 400 Hz</code> from a <strong>hardware timer</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>), never from an uneven <code>loop()</code>.</li>
<li><strong>Clean warm-up vs. zero-init dip:</strong> in the classic starter sketch from IOT102 5.4, <code>readings[]</code> starts filled with zeros and immediately divides by <code>N</code>. If the true sensor sits at <code>500</code> at power-on, the first output is <code>500 / 8 = 63</code> — a huge fake drop that can falsely trip a low-battery cutoff or freeze alarm! Dividing by <code>count</code> during the first <code>N</code> samples (or pre-filling the buffer with sample #0) eliminates that startup transient completely.</li>
</ul>

<p><strong>Run Demo 01 on your machine (macOS / Linux / Windows with GCC/Clang):</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-2-loc-so/01-bo-dem-vong-sma chay/emb-8-2-loc-so/01-bo-dem-vong-sma.c -lm
./chay/emb-8-2-loc-so/01-bo-dem-vong-sma</code></pre>
<div class="out">=== DEMO 01: BO DEM VONG, TRUNG BINH TRUOT (SMA) O(1) &amp; BAY TRAN SO ===

-- A. Khoi dong SMA-8 khi tin hieu that = 500 ngay tu mau dau --
  Mau | Raw | SMA-8 (chia N=8 ngay -&gt; SAI!) | SMA-8 (chia count -&gt; DUNG) | head
    0 | 502 |               63              |             502            |  1
    1 | 498 |              125              |             500            |  2
    2 | 502 |              188              |             501            |  3
    3 | 498 |              250              |             500            |  4
    4 | 502 |              313              |             500            |  5
    5 | 498 |              375              |             500            |  6
    6 | 502 |              438              |             500            |  7
    7 | 498 |              500              |             500            |  0
    8 | 502 |              500              |             500            |  1
    9 | 498 |              500              |             500            |  2

-- B. Giam nhieu trang theo quy luat 1/sqrt(N) (2000 mau, tin hieu=500, sigma=12 LSB) --
   N | RAM buf[N] | Tre nhom (mau) | RMS do (LSB) | Ty le giam | Ly thuyet (1/sqrt(N))
   1 |      2     |       0.0      |     12.03    |    1.000   |         1.000
   4 |      8     |       1.5      |      5.93    |    0.493   |         0.500
   8 |     16     |       3.5      |      4.26    |    0.354   |         0.354
  16 |     32     |       7.5      |      3.06    |    0.255   |         0.250
  32 |     64     |      15.5      |      2.20    |    0.183   |         0.177

-- C. Triet nhieu dien luoi 50 Hz bang SMA (fs = 400 Hz =&gt; 1 chu ky 50 Hz = 8 mau) --
   N | Cua so (ms) | Bien do dinh-dinh sau loc (LSB) | Nhan xet
   1 |      2.5    |              80.00              | Chua loc (nhieu goc +/-40 LSB)
   4 |     10.0    |              48.28              | Nua chu ky -&gt; van con nhieu lon
   8 |     20.0    |               0.00              | TRIET HOAN TOAN 50 Hz (dung 1 chu ky 20 ms)!
  10 |     25.0    |              13.66              | Khong phai boi cua 8 -&gt; van lot 50 Hz!

-- D. Bay tran tong int16_t khi N = 33, moi mau ADC 10-bit = 1023 --
  int16_t sum = -31777 -&gt; trung binh =  -962 (TRAN THANH SO AM!)
  int32_t sum =  33759 -&gt; trung binh =  1023 (CHINH XAC!)</div>
<p>Look closely at Parts B, C, and D! In Part B, the <code>RAM buf[N]</code> column shows the circular data array alone (<code>2 &times; N</code> bytes for a dedicated <code>N</code>-point struct; remember the reusable <code>SmaFilter</code> allocates <code>2 &times; MAX_SMA_N</code> plus metadata). In Part C, a bigger window is <em>not</em> always better for periodic noise: <code>N = 10</code> (25.0 ms) actually lets <code>13.66 LSB</code> of 50 Hz hum leak through, while the <em>smaller</em> window <code>N = 8</code> (20.0 ms = exact 1 cycle) crushes the ideal <code>80.00 LSB</code> sine hum down to <strong><code>0.00 LSB</code></strong>! And look at Part D: on an 8-bit Arduino UNO where <code>int</code> is 16-bit signed (max <code>32,767</code>), summing just <code>33</code> full-scale readings wraps <code>33,759</code> into <code>-31,777</code>, turning a full-scale reading into <code>-962</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — silent 16-bit accumulator overflow (and the real-world lesson of Ariane 5 Flight 501).</strong> On 10-bit UNO, <code>int16_t</code> overflows at <code>N = 33</code>; on a 12-bit ESP32 or STM32 (<code>max = 4095</code>), a 16-bit sum overflows at just <strong><code>N = 9</code></strong> (<code>9 &times; 4095 = 36,855 &gt; 32,767</code>)! Worse, if you ever accumulate <code>float</code> values in a running sum <code>sum = sum - old + new</code>, tiny floating-point rounding residuals pile up over hours until <code>sum</code> drifts permanently away from the true average! In aerospace history, <strong>Ariane 5 Flight 501 (4 June 1996)</strong> self-destructed seconds after launch because an unhandled overflow occurred when converting a 64-bit floating-point horizontal velocity into a 16-bit signed integer in the inertial guidance software (ESA Inquiry Board Report, 1996). <em>Firmware rule:</em> always keep running sums in exact <code>int32_t</code> (never <code>int16_t</code>, and never a running-sum <code>float</code>).</p></div>

<h3>2. One-line EMA (Exponential Moving Average): analog RC twin and fixed-point without FPU</h3>
<p>What if you have 8 sensors on a tiny MCU with only 2 KB of RAM and cannot spare 8 circular buffers? Enter the <strong>Exponential Moving Average (EMA)</strong> — also called a <strong>1st-order IIR (Infinite Impulse Response) low-pass filter</strong>. Its entire state fits in <strong>a single variable</strong>:</p>
<p><code>y[n] = alpha &times; x[n] + (1 &minus; alpha) &times; y[n &minus; 1]</code> &nbsp;&hArr;&nbsp; <code>y += alpha &times; (x &minus; y)</code></p>
<p>Here <code>alpha</code> lies strictly in <code>(0, 1]</code>:</p>
<ul>
<li><strong>Small <code>alpha</code></strong> (e.g., <code>0.05</code> or <code>1/16</code>): heavy smoothing, slow response (high lag).</li>
<li><strong>Large <code>alpha</code></strong> (e.g., <code>0.5</code> or <code>1/2</code>): light smoothing, fast response (low lag).</li>
<li><strong><code>alpha = 1</code>:</strong> no filtering at all (<code>y[n] = x[n]</code>).</li>
</ul>
<p><strong>Everyday analogy — pouring hot coffee into an insulated mug.</strong> Your mug already holds warm coffee at temperature <code>y[n-1]</code>. Each second you pour in a small splash (fraction <code>alpha</code>) of freshly measured coffee at temperature <code>x[n]</code> and stir. A tiny splash (<code>alpha = 0.0625</code>) barely budges the mug’s temperature when one stray drop is scalding hot, whereas a half-mug pour (<code>alpha = 0.5</code>) changes the mug quickly. Notice that you never need to remember every individual splash from an hour ago — the mug’s current temperature <em>is</em> the entire memory!</p>

<h4>2.1 EMA is literally the digital twin of an analog RC low-pass filter</h4>
<p>Recall the RC charging curve from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>: across a resistor <code>R</code> and capacitor <code>C</code>, the voltage moves exponentially toward the input with time constant <code>&tau; = R &times; C</code> and cutoff frequency <code>f_c = 1 / (2&pi;&tau;)</code>. Discretizing that exact differential equation at sampling period <code>T_s</code> gives:</p>
<p><code>1 &minus; alpha = e^(&minus;T_s / &tau;)</code> &nbsp;&rArr;&nbsp; <code>&tau; = &minus;T_s / ln(1 &minus; alpha)</code> &nbsp;(and for small <code>alpha</code>, <code>&tau; &approx; T_s / alpha</code> and <code>f_c &approx; alpha &times; f_s / (2&pi;)</code>)</p>
<p>This relationship teaches a vital engineering lesson: <strong><code>alpha</code> alone does NOT define your cutoff frequency — <code>alpha</code> and sampling rate <code>f_s</code> together do!</strong> If you tune <code>alpha = 0.125</code> while running at <code>100 Hz</code> (<code>f_c &approx; 2.13 Hz</code> from the exact <code>&tau; = &minus;T_s / ln(1 &minus; alpha)</code> formula; the small-<code>alpha</code> approximation <code>alpha &times; f_s / (2&pi;)</code> gives <code>&approx; 1.99 Hz</code>), and later someone deletes a <code>delay()</code> so your loop runs 10&times; faster at <code>1,000 Hz</code>, your filter’s cutoff silently jumps 10&times; to <code>21.3 Hz</code>! That is why production firmware always runs filters on a fixed hardware timer tick (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>).</p>

<h4>2.2 Inside the chip: why naive integer EMA freezes — and the Q-format fixed-point fix</h4>
<p>On an ATmega328P (no FPU — Floating-Point Unit), writing <code>y = 0.875f * y + 0.125f * x;</code> pulls in software floating-point math routines that burn extra Flash and hundreds of clock cycles per sample. Many beginners try to dodge <code>float</code> by choosing <code>alpha = 1 / 2^k</code> (e.g., <code>k = 3 &rArr; alpha = 1/8</code>) and writing:</p>
<p><code>y = y + (x - y) / 8;</code> &nbsp;<em>(WRONG — dead-zone trap!)</em></p>
<p>Watch what happens when <code>y = 500</code> and the real sensor moves to <code>505</code>: <code>(505 - 500) / 8 = 5 / 8 = 0</code> in integer division! So <code>y</code> stays <strong>frozen at <code>500</code> forever</strong>! Even on a huge jump from <code>200</code> to <code>600</code>, the filter climbs up to <code>593</code> and stops dead at <code>593</code> because <code>(600 - 593) / 8 = 7 / 8 = 0</code> — a permanent <code>&minus;7 LSB</code> error (up to <code>2^k &minus; 1</code> LSB)!</p>
<p><strong>The professional fix — Scaled Fixed-Point (Q-format) EMA (zero <code>float</code>, zero division, zero dead zone):</strong> instead of throwing away the fractional remainder every step, store the internal state <code>state_scaled</code> (call it <code>S</code>) multiplied by <code>2^k</code> — just like storing money in cents (<code>&times; 100</code>) to avoid decimal points, except in binary we scale by <code>2^k</code> so the lowest <code>k</code> bits hold the fractional part (that binary scaling convention is called <strong>fixed-point / Q-format</strong>). Walk through one concrete step with numbers before looking at the code:</p>
<p><strong>Numerical walkthrough:</strong> pick <code>k = 3</code> (<code>2^3 = 8</code>, so <code>alpha = 1/8</code>) and start at <code>y = 500</code> &rArr; <code>S = 500 &times; 8 = 4000</code>. When the next reading <code>x = 505</code> arrives, update <code>S = S &minus; (S &gt;&gt; 3) + x = 4000 &minus; 500 + 505 = 4005</code> (which represents <code>4005 / 8 = 500.625</code> without any <code>float</code>!). To read the rounded integer output, add half an LSB (<code>+4</code>) and shift right by <code>3</code>: <code>(4005 + 4) &gt;&gt; 3 = 501</code>! On the very next sample <code>x = 505</code>, the fractional remainder inside <code>4005</code> is still alive (<code>S = 4005 &minus; 500 + 505 = 4010</code>), so tiny 1-LSB changes keep climbing smoothly all the way to <code>505</code>.</p>
<pre><code class="language-c">// Fixed-point EMA (from chay/emb-8-2-loc-so/02-ema-so-nguyen-fixed-point.c)
// Zero float, zero division, 6 bytes of RAM per channel!
typedef struct {
    int32_t state_scaled; // stores y * (1 &lt;&lt; shift) — k fractional bits preserved!
    uint8_t shift;        // k: alpha = 1 / (1 &lt;&lt; k)  (e.g., k=3 =&gt; alpha = 1/8 = 0.125)
    uint8_t initialized;  // 0 until first valid sample arrives (avoids 0-startup lag)
} EmaFixed;

static int16_t ema_fixed_update(EmaFixed *f, int16_t x) {
    if (!f-&gt;initialized) {
        f-&gt;state_scaled = (int32_t)x &lt;&lt; f-&gt;shift;
        f-&gt;initialized = 1;
        return x;
    }
    // 1-line fixed-point update: S_new = S - (S &gt;&gt; k) + x
    f-&gt;state_scaled = f-&gt;state_scaled - (f-&gt;state_scaled &gt;&gt; f-&gt;shift) + (int32_t)x;
    int32_t half = 1 &lt;&lt; (f-&gt;shift - 1u); // +0.5 LSB before shifting for nearest rounding
    return (int16_t)((f-&gt;state_scaled + half) &gt;&gt; f-&gt;shift);
}</code></pre>
<p><em>Check the algebra in 5 seconds:</em> divide both sides of <code>S_new = S - S/2^k + x</code> by <code>2^k</code>, remembering that <code>y = S / 2^k</code>. You get <code>y_new = y - y/2^k + x/2^k = (1 - 1/2^k)&middot;y + (1/2^k)&middot;x</code> — the exact EMA formula, running in just a handful of integer shift/add instructions!</p>
<p><strong>Demo 02 (run on your machine):</strong> <code>chay/emb-8-2-loc-so/02-ema-so-nguyen-fixed-point.c</code> pits Float EMA, Naive Integer EMA, and Scaled Fixed-Point EMA head-to-head on both a small step (<code>500 &rarr; 505</code>) and a large step (<code>200 &rarr; 600</code>), plus prints a practical design table for <code>k = 1..6</code>:</p>
<div class="out">=== DEMO 02: LOC EMA MOT DONG CODE — FLOAT VS SO NGUYEN NGAY THO VS FIXED-POINT ===

-- A. Buoc nhay nho 500 -&gt; 505 (alpha = 1/8 = 0.125, shift k = 3) --
  Buoc | Raw | Float EMA | EMA nguyen ngay tho | EMA Fixed-Point | Ghi chu
    1  | 505 |   500.62  |         500         |       501       | (505-500)/8 = 0 -&gt; ngay tho DUNG YEN!
    2  | 505 |   501.17  |         500         |       501       | 
    3  | 505 |   501.65  |         500         |       502       | 
    4  | 505 |   502.07  |         500         |       502       | 
    5  | 505 |   502.44  |         500         |       503       | 
    6  | 505 |   502.76  |         500         |       503       | 
   10  | 505 |   503.68  |         500         |       504       | 
   16  | 505 |   504.41  |         500         |       505       | Fixed-Point dat 505; ngay tho van ket 500!

-- B. Buoc nhay lon 200 -&gt; 600 (alpha = 1/8, shift k = 3) --
  Buoc | Raw | Float EMA | EMA nguyen ngay tho | EMA Fixed-Point | Sai lech ngay tho
    1  | 600 |   250.00  |         250         |       250       |      -350 LSB
    3  | 600 |   332.03  |         331         |       332       |      -269 LSB
    6  | 600 |   420.48  |         418         |       421       |      -182 LSB
   12  | 600 |   519.43  |         516         |       520       |      -84 LSB
   20  | 600 |   572.32  |         569         |       573       |      -31 LSB
   35  | 600 |   596.26  |         593         |       597       |       -7 LSB
   80  | 600 |   599.99  |         593         |       600       |       -7 LSB

-- C. Bang chon shift k cho EMA Fixed-Point (gia su lay mau fs = 100 Hz, Ts = 10 ms) --
  k | alpha = 1/2^k | tau (mau) | tau (ms) | fc ~ (Hz) | Dat 95% sau (mau)
  1 |  1/2  (0.5000) |    1.44   |    14.4  |   11.03   |          5
  2 |  1/4  (0.2500) |    3.48   |    34.8  |    4.58   |         11
  3 |  1/8  (0.1250) |    7.49   |    74.9  |    2.13   |         23
  4 |  1/16 (0.0625) |   15.49   |   154.9  |    1.03   |         47
  5 |  1/32 (0.0312) |   31.50   |   315.0  |    0.51   |         95
  6 |  1/64 (0.0156) |   63.50   |   635.0  |    0.25   |        191</div>
<p>Look at Step 80 in Part B: Float EMA converges to <code>599.99</code>, Scaled Fixed-Point EMA locks cleanly onto <strong><code>600</code></strong> using pure integer shifts, while Naive Integer EMA stays stuck forever at <strong><code>593</code> (<code>&minus;7 LSB</code>)</strong>! Also note a subtle bonus detail about signed values: our demo handles non-negative ADC codes (<code>0..4095</code>); if you ever filter <em>signed</em> values that can go negative (like accelerometer axes in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">lesson 9.2</a>), remember that C’s right-shift on negative integers is implementation-defined — use <code>state_scaled / (1 &lt;&lt; shift)</code> or add an offset so the accumulator stays positive (modern compilers still emit fast arithmetic shifts on AVR/ARM when safe).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>initialized = 0</code> (starting EMA at zero) or letting <code>y += (x - y) / 8</code> / <code>y += (x - y) &gt;&gt; 3</code> stall in a dead zone.</strong> First, if you initialize <code>state_scaled = 0</code> on a 27 &deg;C room sensor and pick heavy smoothing <code>k = 6</code> (<code>alpha = 1/64</code>), Part C shows your filter needs <strong>191 samples</strong> just to climb 95% of the way to room temperature! Always seed the EMA with the very first valid reading (via the <code>initialized</code> flag). Second, never update an unscaled integer directly: <code>/ 8</code> truncates toward zero symmetrically (freezing whenever <code>|x - y| &lt; 8</code>), while <code>&gt;&gt; 3</code> freezes whenever the signal rises (<code>0 &lt; x - y &lt; 8</code>) and relies on implementation-defined negative shifts when falling. Always keep <code>k</code> fractional bits inside <code>state_scaled</code> so tiny 1-LSB changes accumulate cleanly over several samples.</p></div>

<h3>3. Median filter (spike killer) &amp; the pro cascade: <code>Median-5 &rarr; EMA</code></h3>
<p>Both SMA and EMA are <strong>linear filters</strong>: they multiply every input sample by some weight and add them up. That means one completely bogus reading — say an HC-SR04 ultrasonic sensor (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-sieu-am">IOT102 6.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-3-do-khoang-cach">lesson 9.3</a>) that misses one echo and outputs <code>0</code> or <code>1023</code> — inevitably pulls the average off target and lingers in the output for many samples afterward.</p>
<p>A <strong>Median filter</strong> is a <strong>nonlinear filter</strong>: it takes the last <code>N</code> samples (almost always an odd number: <code>N = 3</code> or <code>N = 5</code>), sorts a copy from smallest to largest, and picks the <strong>middle element</strong> (index <code>N / 2</code>). Because extreme outliers sit at the very bottom or very top of the sorted list, they are thrown straight into the trash!</p>
<p><strong>Everyday analogy — Olympic diving judges.</strong> Five judges hold up scores: <code>[8.5, 8.6, 8.4, 1.0, 8.7]</code>. One judge accidentally typed <code>1.0</code>. An average drags the athlete’s score down to <code>7.04</code> (ruining their medal!), whereas sorting <code>[1.0, 8.4, <strong>8.5</strong>, 8.6, 8.7]</code> and taking the median <code>8.5</code> ignores the blunder with <strong>zero distortion</strong>! Even better: a window of size <code>N</code> completely rejects up to <strong><code>floor(N / 2)</code> consecutive spikes</strong> (1 spike for Median-3; up to 2 consecutive spikes for Median-5) — AND when a real step happens (a robot suddenly sees a wall), Median-5 snaps straight to the new level after <code>ceil(N / 2) = 3</code> new samples (a lag of <code>floor(N / 2) = 2</code> samples after the first sample of the step) without smearing the edge!</p>

<h4>3.1 Inside the chip: 3-comparison <code>median3()</code> and stack-copy insertion sort for <code>Median-5</code></h4>
<p>Never call C’s standard <code>qsort()</code> inside an MCU sampling loop just to sort 3 or 5 numbers — <code>qsort()</code> carries function-pointer call overhead, recursion/stack cost, and extra Flash bloat. For <code>N = 3</code>, a simple 3-swap network finds the exact median in at most <strong>3 comparisons and zero loops</strong>! For <code>N = 5</code>, copying the 5 elements into a tiny 10-byte local stack array <code>tmp[5]</code> and running a 6-line <strong>insertion sort</strong> finishes in microseconds with zero heap allocation:</p>
<pre><code class="language-c">// Fast Median-3 (max 3 comparisons, zero loops) + chronological Median-5
// Excerpt from chay/emb-8-2-loc-so/03-trung-vi-va-ket-hop.c
static int16_t median3(int16_t a, int16_t b, int16_t c) {
    if (a &gt; b) { int16_t t = a; a = b; b = t; }
    if (b &gt; c) { int16_t t = b; b = c; c = t; }
    if (a &gt; b) { int16_t t = a; a = b; b = t; }
    return b;
}

typedef struct {
    int16_t ring[5]; // ALWAYS keep chronological order here!
    uint8_t head;
    uint8_t count;
} Median5Filter;

static int16_t med5_update(Median5Filter *f, int16_t x) {
    f-&gt;ring[f-&gt;head] = x;
    f-&gt;head = (uint8_t)((f-&gt;head + 1u) % 5u);
    if (f-&gt;count &lt; 5u) f-&gt;count++;

    // Copy to a tiny stack array before sorting — NEVER sort f-&gt;ring in place!
    int16_t tmp[5];
    for (uint8_t i = 0; i &lt; f-&gt;count; i++) tmp[i] = f-&gt;ring[i];
    for (uint8_t i = 1; i &lt; f-&gt;count; i++) {
        int16_t key = tmp[i];
        int j = (int)i - 1;
        while (j &gt;= 0 &amp;&amp; tmp[j] &gt; key) { tmp[j + 1] = tmp[j]; j--; }
        tmp[j + 1] = key;
    }
    return tmp[f-&gt;count / 2u];
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — sorting the circular buffer in place!</strong> A surprisingly common bug is calling insertion sort directly on <code>f-&gt;ring</code> to save 10 bytes of stack RAM. The moment you sort <code>f-&gt;ring</code> in place, you destroy chronological history: an outlier like <code>1023</code> gets shoved to index <code>4</code>, so when <code>head</code> wraps back to index <code>0, 1, 2</code>, it overwrites valid recent readings while the stale spike stays trapped at the end of the array! Always preserve arrival order inside <code>ring[]</code> and sort a local copy <code>tmp[]</code>.</p></div>

<h4>3.2 Why combine Median + EMA? (Proven live in Demo 03)</h4>
<p>Median filtering is unbeatable against spikes, yet it is weaker than SMA/EMA at calming smooth random white noise (and slightly staircase-y on slow ramps). Solution: <strong>put them in series!</strong> First, <code>Median-5</code> strips every spike before it can enter the EMA’s memory; second, a light fixed-point <code>EMA (k = 2, alpha = 1/4)</code> gently polishes the remaining <code>&plusmn;2 LSB</code> random fuzz with minimal lag.</p>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Plausibility Guard</span><span class="lz-d">Reject values outside your sensor’s physically valid range (e.g., open/shorted-wire rails on a pulled-up thermistor or timeout codes) and count faults.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Median-3 / Median-5</span><span class="lz-d">Instantly discards isolated EMI spikes or lost echoes (up to <code>floor(N/2)</code> consecutive glitches) with 0 distortion.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Fixed-Point EMA</span><span class="lz-d">Calms remaining random white noise into a sleek curve in 1 line of integer shift math and 6 bytes of RAM.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Hysteresis / Control</span><span class="lz-d">Uses separate ON/OFF thresholds (e.g., <code>603 / 597</code>) so relays switch cleanly ONCE without chattering.</span></div>
</div>

<p><strong>Stage 1 in code — Plausibility Guard (5 lines of C):</strong> before passing a reading into <code>med5_update()</code>, check whether it falls outside the sensor’s physically possible bounds (for instance, a <code>0.5–4.5 V</code> industrial pressure sensor or a thermistor divider where <code>&lt; 20</code> or <code>&gt; 1003</code> means a shorted or broken wire):</p>
<pre><code class="language-c">// Stage 1: Plausibility Guard — hold last_good and count consecutive hardware faults
static int16_t plausibility_guard(int16_t x, int16_t lo, int16_t hi,
                                  int16_t *last_good, uint8_t *fault_cnt) {
    if (x &lt; lo || x &gt; hi) {
        if (*fault_cnt &lt; 255u) (*fault_cnt)++; // trigger safe-mode if fault_cnt &gt;= N_MAX
        return *last_good;
    }
    *fault_cnt = 0u;
    *last_good = x;
    return x;
}</code></pre>
<div class="callout warn"><p><strong>Watch out for sensors with real values at the rails!</strong> Only set <code>lo</code> / <code>hi</code> to reject codes that are <em>physically impossible</em> for your circuit (such as an open/shorted NTC thermistor divider, a <code>0.5–4.5 V</code> transmitter, or an HC-SR04 timeout code <code>0</code>). Never blindly reject <code>0</code> or <code>MAX (1023)</code> on a potentiometer, dark photoresistor (LDR), or <code>0–5 V</code> rail-to-rail sensor — otherwise legitimate end-of-range measurements get locked out forever!</p></div>

<p><strong>Demo 03 (run on your machine):</strong> <code>chay/emb-8-2-loc-so/03-trung-vi-va-ket-hop.c</code> feeds 24 samples with steady <code>500 &plusmn; 3 LSB</code> noise, a positive spike <code>1023</code> at <code>n = 5</code>, a dropout glitch <code>0</code> at <code>n = 11</code>, and a genuine step jump to <code>750</code> at <code>n = 15</code> through all four filters side by side:</p>
<div class="out">=== DEMO 03: LOC TRUNG VI (MEDIAN) CHONG GAI &amp; CHUOI KET HOP MEDIAN-5 -&gt; EMA ===

-- A. So sanh truc tiep tren chuoi co gai 1023 (n=5), gai 0 (n=11) va buoc nhay len 750 (n=15) --
   n |  Raw | SMA-8 | EMA(1/8) | Med-5 | Med5+EMA(1/4) | Su kien
  ---+------+-------+----------+-------+---------------+--------------------------
   0 |  501 |   501 |    501   |   501 |       501     | 
   1 |  498 |   500 |    501   |   501 |       501     | 
   2 |  502 |   500 |    501   |   501 |       501     | 
   3 |  499 |   500 |    501   |   501 |       501     | 
   4 |  503 |   501 |    501   |   501 |       501     | 
   5 | 1023 |   588 |    566   |   502 |       501     | &lt;-- GAI DUONG 1023!
   6 |  498 |   575 |    558   |   502 |       502     | 
   7 |  501 |   566 |    551   |   501 |       502     | 
   8 |  499 |   565 |    545   |   501 |       502     | 
   9 |  502 |   566 |    539   |   501 |       502     | 
  10 |  497 |   565 |    534   |   499 |       501     | 
  11 |    0 |   503 |    467   |   499 |       501     | &lt;-- GAI AM 0 (mat song)!
  12 |  503 |   503 |    472   |   499 |       500     | 
  13 |  499 |   437 |    475   |   499 |       500     | 
  14 |  501 |   438 |    479   |   499 |       500     | 
  15 |  751 |   469 |    513   |   501 |       500     | &lt;-- BUOC NHAY THAT -&gt; 750
  16 |  748 |   500 |    542   |   503 |       501     | 
  17 |  752 |   531 |    568   |   748 |       563     | Med-5 dat 748 sau 3 mau moi (tre 2)!
  18 |  749 |   563 |    591   |   749 |       610     | 
  19 |  751 |   657 |    611   |   751 |       645     | 
  20 |  748 |   687 |    628   |   749 |       671     | 
  21 |  752 |   719 |    644   |   751 |       691     | 
  22 |  750 |   750 |    657   |   750 |       706     | 
  23 |  749 |   750 |    669   |   750 |       717     | 

-- B. Sai so cuc dai trong vung co 2 gai xung (n=5..14, gia tri that = 500) --
  SMA-8         : lech toi da  88 LSB (bi gai keo lech suot 8 mau!)
  EMA (1/8)     : lech toi da  66 LSB (de lai duoi suy giam dai!)
  Median-5      : lech toi da   2 LSB (TRIET SACH GAI 1023 &amp; 0!)
  Med-5 + EMA   : lech toi da   2 LSB (vua chong gai vua muot nhieu nen!)

-- C. Kiem tra ham median3() &amp; bay sap xep truc tiep bo dem vong --
  median3(501, 1023, 499) = 501 (bo qua gai 1023 chi voi toi da 3 phep so sanh)
  Loi in-place sort: sau khi ghi de o 0, gai 1023 van mac ket tai o [4] = 1023!</div>
<p>Study rows <code>n = 5..14</code> and <code>n = 15..17</code>! When the <code>1023</code> spike hits at <code>n = 5</code>, <code>SMA-8</code> shoots to <code>588</code> (<strong>+88 LSB error!</strong>) and stays poisoned all the way until <code>n = 12</code>; <code>EMA(1/8)</code> shoots to <code>566</code> (<strong>+66 LSB</strong>) and trails a long tail; meanwhile <code>Median-5</code> and <code>Med5+EMA</code> barely budge (<strong>max 2 LSB error</strong> across BOTH the <code>1023</code> spike and the <code>0</code> dropout!). Then at <code>n = 15</code> when a <em>real</em> step to <code>750</code> arrives, <code>Median-5</code> snaps cleanly to <code>748</code> on the 3rd new sample (<code>n = 17</code>, a lag of <code>floor(5/2) = 2</code> samples after <code>n = 15</code>), while <code>SMA-8</code> needs all 8 new samples to reach <code>750</code> (<code>n = 22</code>, a lag of <code>7</code> samples after <code>n = 15</code>) and <code>EMA(1/8)</code> is still only at <code>669</code> by <code>n = 23</code>!</p>
<p><strong>Security &amp; reliability angle (spoofing &amp; EMI injection):</strong> on real IoT devices (smart locks, alarm sensors, autonomous mini-cars), attackers or nearby industrial machinery can inject brief ultrasonic echoes, IR flashes, or electromagnetic pulses to trigger false events. A raw threshold trips immediately on a single spoofed sample. Pairing <strong>plausibility range checks + Median-5 + fault counters</strong> stops transient glitches from falsely unlocking a door, firing an alarm, or crashing a control loop.</p>

<h3>4. Stopping relay chatter (Hysteresis) &amp; frequency response: SMA vs. EMA</h3>
<p>Even a silky-smooth filter still has <code>&plusmn;1..2 LSB</code> of wiggle. If your thermostat turns ON at <code>&gt;= 600</code> and turns OFF at <code>&lt; 600</code>, a filtered reading gently hovering at <code>599, 600, 599, 600</code> still flips the relay back and forth! The cure is <strong>Hysteresis (Schmitt trigger in software)</strong>: turn ON at an upper threshold (<code>603</code>), and refuse to turn OFF until the signal drops below a lower threshold (<code>597</code>). That <code>6-LSB</code> deadband guarantees crisp, single-click switching.</p>
<pre><code class="language-c">// Clean industrial sensor-to-relay decision pattern (Median-5 -&gt; EMA -&gt; Hysteresis)
static uint8_t relay_with_hysteresis(uint8_t current_state, int16_t filtered_val,
                                     int16_t low_thresh, int16_t high_thresh) {
    if (!current_state &amp;&amp; filtered_val &gt;= high_thresh) return 1u; // turn ON
    if (current_state &amp;&amp; filtered_val &lt;= low_thresh)  return 0u; // turn OFF
    return current_state; // hold state inside the deadband!
}</code></pre>
<p><strong>Demo 04 (run on your machine with Node.js):</strong> <code>chay/emb-8-2-loc-so/04-relay-chatter-va-phan-tich-tan-so.mjs</code> tests a sensor slowly crossing threshold <code>600</code> once amidst <code>&sigma; = 8 LSB</code> noise + 2 spikes, and also computes the exact mathematical frequency response <code>|H(f)|</code> of <code>SMA-8</code> vs. <code>EMA(1/8)</code> at <code>f_s = 400 Hz</code>:</p>
<pre><code class="language-bash">node chay/emb-8-2-loc-so/04-relay-chatter-va-phan-tich-tan-so.mjs</code></pre>
<div class="out">=== DEMO 04: CHONG RELAY DONG NGAT LACH CACH &amp; DAP UNG TAN SO SMA VS EMA ===

-- A. So lan relay bat/tat sai (chatter) khi tin hieu di qua nguong 600 mot lan duy nhat --
  Chien luoc                           | So lan doi trang thai | Danh gia
  -------------------------------------+-----------------------+------------------------------
  1) Raw (nguong don 600)              |          33           | LOI NANG: relay danh lach cach!
  2) SMA-8 (nguong don 600)            |          15           | Giam nhieu, van bi gai/nhieu nhe
  3) Median-5 + EMA (nguong don 600)   |           3           | Sach gai, gan nguong van co the rung
  4) Median-5 + EMA + Hysteresis +/-3  |           1           | CHUAN CONG NGHIEP: bat DUNG 1 LAN!

-- B. Dap ung tan so |H(f)| cua SMA-8 vs EMA (alpha = 1/8) tai fs = 400 Hz --
  Tan so f | |H_SMA8(f)| (%) | SMA-8 (dB) | |H_EMA(f)| (%) | EMA (dB)  | Nhan xet
     1 Hz  |      99.9%      |     -0.0   |      99.3%     |    -0.1   | 
     5 Hz  |      98.4%      |     -0.1   |      86.2%     |    -1.3   | 
    10 Hz  |      93.6%      |     -0.6   |      64.8%     |    -3.8   | 
    25 Hz  |      64.1%      |     -3.9   |      32.4%     |    -9.8   | 
    50 Hz  |       0.0%      |    -inf    |      17.2%     |   -15.3   | SMA-8 triet 0% tai 50 Hz!
    75 Hz  |      22.5%      |    -13.0   |      11.9%     |   -18.5   | 
   100 Hz  |       0.0%      |    -inf    |       9.4%     |   -20.5   | SMA-8 triet 0% tai hai 100 Hz!
   150 Hz  |       0.0%      |    -inf    |       7.2%     |   -22.8   | 
   200 Hz  |       0.0%      |    -inf    |       6.7%     |   -23.5   | Tan so Nyquist (fs/2)</div>
<p>Part A and Part B give you X-ray vision into digital filters! In Part A, the raw threshold flips the relay <strong>33 times</strong> for a single crossing; <code>SMA-8</code> drops it to 15; <code>Median-5 + EMA</code> drops it to 3; adding <code>&plusmn;3 LSB</code> hysteresis brings it to the exact target: <strong>1 single clean click</strong>. In Part B, notice the hidden trade-off in the frequency domain: <code>SMA-8</code> keeps <code>0–10 Hz</code> signals flatter (<code>93.6%</code> at 10 Hz vs. EMA’s <code>64.8%</code>) and has deep razor-sharp nulls (<code>0.0%</code>) at <code>50, 100, 150, 200 Hz</code> — <em>but</em> bounces back up to a <code>22.5%</code> sidelobe at <code>75 Hz</code>! Meanwhile, <code>EMA</code> never hits an exact 0% notch at 50 Hz, yet rolls off monotonically at all high frequencies without sidelobe bounce.</p>

<h3>5. Quick decision guide: which digital filter should you pick?</h3>
<table>
<thead><tr><th>Filter</th><th>Best against</th><th>RAM / channel</th><th>CPU (no-FPU MCU)</th><th>Spike immunity</th><th>50 Hz notch?</th><th>Typical application</th></tr></thead>
<tbody>
<tr><td><strong>SMA (Ring Buffer)</strong></td><td>White noise &amp; known periodic hum</td><td><code>2&times;N + 6..8</code> B (fixed <code>N</code>; <code>2&times;MAX_N</code> if reusable)</td><td>Very fast <code>O(1)</code> (pow-of-2 + <code>&gt;&gt; shift</code>)</td><td>Poor (smeared for <code>N</code> samples)</td><td><strong>Yes</strong> (set <code>N/f_s = 20 ms</code>)</td><td>Mains-powered ADC, weigh scales, temperature logs</td></tr>
<tr><td><strong>Float EMA</strong></td><td>General random noise (ESP32 / Cortex-M4F)</td><td><code>4–5</code> B</td><td>Slow on AVR; fast on FPU MCU</td><td>Poor (long decaying tail)</td><td>No (smooth roll-off)</td><td>Quick prototypes, ESP32/STM32F4 dashboards</td></tr>
<tr><td><strong>Fixed-Point EMA</strong></td><td>General noise on tight RAM/CPU MCUs</td><td><code>6</code> B</td><td><strong>Ultra-fast</strong> (shift + add)</td><td>Poor (long decaying tail)</td><td>No (smooth roll-off)</td><td>Arduino UNO, ATtiny, battery sensors, many channels</td></tr>
<tr><td><strong>Median (3 or 5)</strong></td><td>Sharp spikes / glitches + preserving edges</td><td><code>2&times;N + 2</code> B + stack copy</td><td>Fast for <code>N=3..5</code></td><td><strong>Total</strong> (up to <code>floor(N/2)</code> spikes)</td><td>No</td><td>HC-SR04 ultrasonic, IR sensors, buttons/touch</td></tr>
<tr><td><strong>Median-5 &rarr; Fixed EMA</strong></td><td>Real-world mixed noise (spikes + white noise)</td><td><code>~18</code> B</td><td>Fast (integer only)</td><td><strong>Total</strong> + smooth baseline</td><td>Partial (use SMA stage if 50 Hz dominates)</td><td>Robots, drones, smart home, industrial IoT nodes</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">First check hardware &amp; Nyquist (Lesson 8.1)</div><div class="lz-nsub">Add a 100 nF decoupling cap, fix <code>Vref</code>, and put an analog RC anti-aliasing filter before the ADC pin. Never expect software to cure aliasing.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Do you see isolated wild spikes?</div><div class="lz-nsub">Yes (HC-SR04, relays, motors) &rarr; put <strong>Median-3</strong> or <strong>Median-5</strong> right at the front of your pipeline!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is 50 Hz mains hum your main enemy?</div><div class="lz-nsub">Yes &rarr; sample at a multiple of 50 Hz (e.g., <code>400 Hz</code>) and use an <strong>SMA</strong> covering exactly <code>20 ms</code> (<code>N = 8</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Need light RAM/CPU smoothing on many channels?</div><div class="lz-nsub">Use <strong>Fixed-Point EMA</strong> (6 bytes/channel, 1-line shift update) — and add <strong>Hysteresis</strong> before driving any relay or alarm!</div></div></div>
</div>

<h3>🔌 Try it in a simulator</h3>
<p>You can watch all four filters react live — and inject artificial spikes with a single button click — right inside your browser on <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (no login required to run a new project). If you later borrow an Arduino UNO kit from the FPTU library, the exact same wiring and sketch work identically on real hardware.</p>

<table>
<thead><tr><th>Component (add with <code>+</code> in Wokwi)</th><th>Component pin</th><th>Connects to Arduino UNO</th><th>Role in circuit</th></tr></thead>
<tbody>
<tr><td>Potentiometer (<code>pot1</code>)</td><td><code>VCC</code> / <code>SIG</code> / <code>GND</code></td><td><code>5V</code> / <code>A0</code> / <code>GND</code></td><td>Simulates an analog sensor voltage (sweep slowly or jump abruptly)</td></tr>
<tr><td>Pushbutton (<code>btn1</code>)</td><td><code>1.l</code> &amp; <code>2.r</code> (diagonal pins)</td><td><code>D2</code> &amp; <code>GND</code></td><td>Hold briefly to inject a realistic <strong>+400 ADC spike glitch</strong> on demand!</td></tr>
<tr><td>LED + 220 &Omega; resistor (optional)</td><td>Anode &rarr; 220 &Omega; &rarr; pin; Cathode &rarr; <code>GND</code></td><td><code>D13</code> (or built-in <code>L</code> LED)</td><td>Turns ON cleanly at <code>Med5+EMA &gt;= 603</code>, OFF at <code>&lt;= 597</code> (hysteresis)</td></tr>
</tbody>
</table>

<p>Paste this sketch into Wokwi’s <code>sketch.ino</code> (this code runs on Wokwi/real Arduino UNO — its filter functions are the exact pure-C algorithms verified in Demos 01–03 above). <em>Scope note:</em> this sketch intentionally samples at <code>20 Hz</code> (every <code>50 ms</code> via <code>millis()</code>) so you can watch <strong>white-noise smoothing, button spike rejection, and hysteresis</strong> clearly in Serial Monitor — it does <em>not</em> demonstrate 50 Hz mains cancellation (at <code>20 Hz</code>, Nyquist is only <code>10 Hz</code>, so real 50 Hz hum would alias straight down to DC; for 50 Hz rejection use a hardware timer at <code>400 Hz</code> as in §1.2):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO — Live Digital Filter Lab: Raw vs SMA-8 vs Fixed-EMA vs Median-5 + EMA
// Wiring: Potentiometer -&gt; A0 (5V, GND) | Pushbutton -&gt; D2 &amp; GND (injects +400 spike!)
// Built-in LED on D13 switches with Hysteresis (ON &gt;= 603, OFF &lt;= 597)

#include &lt;stdint.h&gt;

const uint8_t PIN_POT   = A0;
const uint8_t PIN_SPIKE = 2;
const uint8_t PIN_LED   = 13;

// --- 1) O(1) Circular Buffer SMA-8 ---
struct Sma8 {
  int16_t buf[8];
  int32_t sum;
  uint8_t head, count;
};

int16_t sma8_update(Sma8 *f, int16_t x) {
  if (f-&gt;count &lt; 8u) {
    f-&gt;buf[f-&gt;head] = x;
    f-&gt;sum += x;
    f-&gt;head = (f-&gt;head + 1u) &amp; 7u;
    f-&gt;count++;
    return (int16_t)((f-&gt;sum + (f-&gt;count / 2)) / f-&gt;count);
  }
  f-&gt;sum -= f-&gt;buf[f-&gt;head];
  f-&gt;buf[f-&gt;head] = x;
  f-&gt;sum += x;
  f-&gt;head = (f-&gt;head + 1u) &amp; 7u;
  return (int16_t)((f-&gt;sum + 4) &gt;&gt; 3);
}

// --- 2) Fixed-Point EMA (alpha = 1 / 2^shift, zero float!) ---
struct EmaFixed {
  int32_t scaled;
  uint8_t shift;
  uint8_t init;
};

int16_t ema_update(EmaFixed *f, int16_t x) {
  if (!f-&gt;init) {
    f-&gt;scaled = (int32_t)x &lt;&lt; f-&gt;shift;
    f-&gt;init = 1u;
    return x;
  }
  f-&gt;scaled = f-&gt;scaled - (f-&gt;scaled &gt;&gt; f-&gt;shift) + (int32_t)x;
  return (int16_t)((f-&gt;scaled + (1 &lt;&lt; (f-&gt;shift - 1u))) &gt;&gt; f-&gt;shift);
}

// --- 3) Chronological Median-5 (copies to stack tmp[5] before sorting!) ---
struct Median5 {
  int16_t ring[5];
  uint8_t head, count;
};

int16_t med5_update(Median5 *f, int16_t x) {
  f-&gt;ring[f-&gt;head] = x;
  f-&gt;head = (f-&gt;head + 1u) % 5u;
  if (f-&gt;count &lt; 5u) f-&gt;count++;
  int16_t tmp[5];
  for (uint8_t i = 0; i &lt; f-&gt;count; i++) tmp[i] = f-&gt;ring[i];
  for (uint8_t i = 1; i &lt; f-&gt;count; i++) {
    int16_t key = tmp[i];
    int j = (int)i - 1;
    while (j &gt;= 0 &amp;&amp; tmp[j] &gt; key) { tmp[j + 1] = tmp[j]; j--; }
    tmp[j + 1] = key;
  }
  return tmp[f-&gt;count / 2u];
}

Sma8     f_sma   = {{0}, 0, 0, 0};
EmaFixed f_ema   = {0, 3, 0}; // alpha = 1/8
Median5  f_med   = {{0}, 0, 0};
EmaFixed f_combo = {0, 2, 0}; // alpha = 1/4 after Median-5

uint8_t  led_state = 0;
uint32_t last_ms   = 0;
uint8_t  spike_latched = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_SPIKE, INPUT_PULLUP);
  pinMode(PIN_LED, OUTPUT);
  Serial.println("Raw SMA8 EMA8 Med5 Med5_EMA");
}

void loop() {
  // Fixed 50 ms sampling tick (20 Hz) using millis() — never delay()!
  uint32_t now = millis();
  if (now - last_ms &lt; 50UL) return;
  last_ms = now;

  int16_t base = (int16_t)analogRead(PIN_POT);
  // Add small realistic +/-4 LSB breadboard jitter so smoothing is visible in Wokwi
  int16_t jitter = (int16_t)random(-4, 5);
  int16_t raw = base + jitter;

  // Inject ONE single-sample +400 spike each time you press the button on D2
  if (digitalRead(PIN_SPIKE) == LOW) {
    if (!spike_latched) {
      raw += 400;
      spike_latched = 1;
    }
  } else {
    spike_latched = 0;
  }
  if (raw &lt; 0) raw = 0;
  if (raw &gt; 1023) raw = 1023;

  int16_t y_sma   = sma8_update(&amp;f_sma, raw);
  int16_t y_ema   = ema_update(&amp;f_ema, raw);
  int16_t y_med   = med5_update(&amp;f_med, raw);
  int16_t y_combo = ema_update(&amp;f_combo, y_med);

  // Hysteresis guard (ON &gt;= 603, OFF &lt;= 597)
  if (!led_state &amp;&amp; y_combo &gt;= 603) led_state = 1;
  else if (led_state &amp;&amp; y_combo &lt;= 597) led_state = 0;
  digitalWrite(PIN_LED, led_state ? HIGH : LOW);

  Serial.print(raw);     Serial.print(' ');
  Serial.print(y_sma);   Serial.print(' ');
  Serial.print(y_ema);   Serial.print(' ');
  Serial.print(y_med);   Serial.print(' ');
  Serial.println(y_combo);
}</code></pre>
<p><strong>You will see:</strong> (1) With the potentiometer parked near the middle (<code>~500</code>), <code>Raw</code> jitters by <code>&plusmn;4</code> while <code>SMA8</code>, <code>EMA8</code>, and <code>Med5_EMA</code> stay rock-steady within <code>&plusmn;1</code>. (2) Tap the pushbutton on <code>D2</code> once: <code>Raw</code> leaps to <code>~900</code>, <code>SMA8</code> jumps by <code>+50</code> and stays elevated for 8 lines, <code>EMA8</code> jumps by <code>+50</code> and decays slowly, yet <strong><code>Med5</code> and <code>Med5_EMA</code> do not even flinch — and the alarm LED on <code>D13</code> stays completely OFF</strong>! (3) Now rotate the potentiometer smoothly past <code>603</code>: the built-in LED turns ON cleanly once, stays ON even if you nudge back to <code>600</code>, and turns OFF only when you drop below <code>597</code>.</p>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Pure-C filter modules with unit tests on the laptop (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>):</strong> production teams put <code>sma_update()</code>, <code>ema_fixed_update()</code>, and <code>med5_update()</code> into hardware-free files (<code>dsp_filter.h/.c</code>) with <code>struct</code> state (zero globals) and run automated CI tests verifying overflow limits, warm-up behavior, spike rejection, and step-response timing before ever flashing a board.</li>
<li><strong>Hardware-timer sampling + DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>):</strong> because an EMA’s cutoff frequency <code>f_c</code> and an SMA’s 50 Hz notch depend directly on exact spacing <code>T_s</code>, firmware engineers never drive filters from uneven <code>loop()</code> timings — they trigger ADC conversions from a hardware timer (or DMA ping-pong buffer) at a rock-steady frequency.</li>
<li><strong>Hardware first, software second:</strong> before adding heavier filtering that hurts control-loop latency, hardware engineers inspect the sensor line on an oscilloscope (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>), add decoupling capacitors, shorten ground loops, and fit an RC anti-aliasing filter.</li>
<li><strong>Dual telemetry during bring-up:</strong> when bringing up a new IoT node that talks to a backend (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">lesson 13.2</a>), engineers log <em>both</em> raw and filtered values in debug mode so they can measure real noise amplitude and spike frequency in the field before locking filter constants in production firmware.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“Compare Moving Average (SMA) and Exponential Moving Average (EMA) on a resource-constrained microcontroller.”</strong><br><em>Short answer:</em> An <code>N</code>-point SMA needs <code>2&times;N</code> bytes of RAM for a circular buffer, gives uniform weight to the last <code>N</code> samples, has exact finite settling time (<code>N</code> samples), and can completely cancel a known periodic frequency like 50 Hz when <code>N / f_s = 20 ms</code>. An EMA needs only a single state variable (~6 bytes fixed-point), weighs recent samples more heavily, mirrors a 1st-order RC low-pass filter, and runs in one line of bit-shift math — making it ideal when RAM is tight across many channels.</li>
<li><strong>“A junior writes <code>y += (x - y) &gt;&gt; 3;</code> for an integer EMA without floats, and when the sensor climbs upward the reading stops 6 counts short of the true value. Why, how does <code>&gt;&gt; 3</code> differ from <code>/ 8</code> when going down, and how do you fix it?”</strong><br><em>Short answer:</em> Integer truncation dead-zone! When the signal rises and <code>0 &lt; x - y &lt; 8</code>, <code>(x - y) &gt;&gt; 3</code> evaluates to <code>0</code>, so <code>y</code> freezes permanently up to <code>2^k - 1 = 7 LSB</code> below <code>x</code>. Watch the subtle asymmetry: on two’s-complement CPUs with arithmetic right-shift, negative numbers round toward <code>&minus;&infin;</code> (<code>(-5) &gt;&gt; 3 == -1</code>), so the <code>&gt;&gt; 3</code> version still steps down to convergence when falling (though right-shifting negative integers is implementation-defined in C!), whereas integer division <code>(x - y) / 8</code> truncates toward zero and freezes <em>symmetrically in both directions</em> whenever <code>|x - y| &lt; 8</code>. Fix for both: store the filter state scaled up by <code>2^k</code> (<code>state_scaled = state_scaled - (state_scaled &gt;&gt; 3) + x;</code>) and only shift right with rounding (<code>(state_scaled + 4) &gt;&gt; 3</code>) when reading the output.</li>
<li><strong>“Your HC-SR04 ultrasonic sensor occasionally returns a single bogus <code>0</code> or <code>400 cm</code> reading when a motor switches on. Which filter do you choose, and what common implementation bug should you avoid?”</strong><br><em>Short answer:</em> Put a <strong>Median-3</strong> or <strong>Median-5</strong> filter in front (optionally followed by a light EMA for residual jitter). Unlike SMA or EMA, a median filter completely discards isolated spikes with zero output error while preserving fast step responses. Implementation trap: <em>never</em> sort the circular buffer in place — keep chronological arrival order in the ring buffer and sort a tiny temporary copy on the stack.</li>
<li><strong>“How can a simple moving average eliminate 50 Hz mains interference without a complex IIR notch filter?”</strong><br><em>Short answer:</em> Choose the sampling rate <code>f_s</code> and window length <code>N</code> so that the window duration <code>N / f_s</code> equals an exact integer multiple of the 50 Hz period (<code>20 ms</code>) — for example <code>f_s = 400 Hz</code> and <code>N = 8</code>. Because the integral of a sine wave over one full cycle is zero, the SMA transfer function has exact zero gain (<code>-inf dB</code>) at 50 Hz and all its harmonics.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Prerequisites reviewed here:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">IOT102 5.4 Smoothing</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Capacitors &amp; RC filters</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Relays &amp; flyback diodes</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Binary &amp; bit masks</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Living in 2 KB RAM</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Testing firmware on your laptop</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Hardware timers</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 ADC in depth (Nyquist &amp; aliasing)</a>.</li>
<li><strong>What comes next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3 Calibrating sensors</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 Analog outputs: DAC &amp; PWM + RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">8.5 Chapter 8 Lab &amp; Project Milestone</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">9.2 IMU &amp; complementary filter</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-3-do-khoang-cach">9.3 Ultrasonic &amp; ToF distance</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 ADC + DMA</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-1-pid">16.1 PID control</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Verify a 2-cycle 50 Hz notch and ESP32 <code>int16_t</code> overflow in Demo 01:</strong> open <code>chay/emb-8-2-loc-so/01-bo-dem-vong-sma.c</code>. In Part C, add <code>16</code> to <code>hum_ns[]</code> (<code>N = 16</code> spans <code>40.0 ms = 2</code> full 50 Hz cycles). In Part D, test an ESP32 12-bit ADC by changing the loop count from <code>33</code> to <code>9</code> and the sample value from <code>1023</code> to <code>4095</code> (updating the divisor <code>/ 9</code> too). Recompile and run.</li>
<li><strong>Measure the deeper dead-zone trap at <code>k = 4</code> in Demo 02:</strong> open <code>chay/emb-8-2-loc-so/02-ema-so-nguyen-fixed-point.c</code>. In Part B (<code>200 &rarr; 600</code>), switch <code>alpha</code> from <code>1/8</code> to <code>1/16</code>: set <code>0.0625</code> for <code>y_flt</code>, <code>/ 16</code> for <code>y_naive</code>, and <code>ema_fixed_init(&amp;f_fix, 4)</code> for <code>f_fix</code>. Recompile and compare step <code>80</code>.</li>
<li><strong>Find the exact breaking point of Median-5 in Demo 03:</strong> open <code>chay/emb-8-2-loc-so/03-trung-vi-va-ket-hop.c</code>. First make a <strong>2-sample consecutive spike</strong> by changing <code>raw[6]</code> from <code>498</code> to <code>1023</code>, compile, and check <code>Median-5</code>’s max error. Then make a <strong>3-sample consecutive spike</strong> by also changing <code>raw[7]</code> to <code>1023</code>, compile, and observe why <code>floor(5 / 2) = 2</code> is the hard limit!</li>
<li><strong>Inspect SMA sidelobe bounce and tighter hysteresis in Demo 04:</strong> open <code>chay/emb-8-2-loc-so/04-relay-chatter-va-phan-tich-tan-so.mjs</code>. Add <code>125</code> to the <code>freqs</code> array in Part B, and test tightening hysteresis in Part A from <code>(597, 603)</code> to <code>(599, 601)</code>. Run with <code>node</code>.</li>
<li><strong>Inject live spikes on Wokwi Arduino UNO:</strong> build the simulator circuit above on <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, park the potentiometer near <code>500</code>, tap the spike button on <code>D2</code>, and confirm in Serial Monitor that <code>SMA8</code> and <code>EMA8</code> jump by ~50 while <code>Med5</code> and <code>Med5_EMA</code> stay flat and LED <code>D13</code> remains OFF.</li>
</ol>
<p><strong>Done when:</strong> Demo 01 shows <code>N = 16</code> (<code>40.0 ms</code>) also giving <code>0.00 LSB</code> peak-to-peak on 50 Hz hum, and <code>9 &times; 4095</code> overflowing <code>int16_t</code> to <code>-28681</code> (average <code>-3186</code>) vs. <code>int32_t = 36855</code> (<code>4095</code>); Demo 02 at <code>k = 4</code> step <code>80</code> prints <code>Float = 597.71</code>, <code>Fixed-Point = 598</code>, and <code>Naive = 585 (-15 LSB)</code>; Demo 03 shows <code>Median-5</code> max error staying at just <code>3 LSB</code> with 2 consecutive spikes but jumping to <code>523 LSB</code> with 3 consecutive spikes; Demo 04 shows <code>f = 125 Hz</code> bouncing back to <code>15.0% (-16.5 dB)</code> on <code>SMA-8</code> vs. <code>8.0% (-21.9 dB)</code> on <code>EMA</code> while <code>(599, 601)</code> hysteresis still switches cleanly <code>1</code> time; and your Wokwi UNO ignores button spikes on <code>Med5_EMA</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Circular Buffer (Ring Buffer)</span><span class="v">Fixed-size array whose write index wraps back to <code>0</code> (via <code>&amp; (N-1)</code> for powers of 2), allowing <code>O(1)</code> constant-time moving averages without shifting memory.</span></div>
<div class="kv"><span class="k">Simple Moving Average (SMA)</span><span class="v">Equal-weight average of the last <code>N</code> samples; cuts white-noise RMS by <code>1/&radic;N</code> and creates exact zero-gain notches at multiples of <code>f_s / N</code>.</span></div>
<div class="kv"><span class="k">Group Delay / Phase Lag</span><span class="v">The time delay a filter adds to a changing signal (<code>(N-1)/2</code> samples for SMA) — the unavoidable price paid for smoothing.</span></div>
<div class="kv"><span class="k">Exponential Moving Average (EMA)</span><span class="v">1st-order IIR low-pass filter (<code>y += alpha*(x - y)</code>) needing only one state variable; the exact digital twin of an analog RC filter.</span></div>
<div class="kv"><span class="k">Fixed-Point Q-Format EMA</span><span class="v">Scaling the EMA state up by <code>2^k</code> inside an integer so <code>S = S - (S &gt;&gt; k) + x</code> runs without floats and without truncation dead-zone freeze.</span></div>
<div class="kv"><span class="k">Median Filter</span><span class="v">Nonlinear sliding-window filter that picks the middle sorted value, completely erasing up to <code>floor(N/2)</code> consecutive spikes while keeping sharp edges intact.</span></div>
<div class="kv"><span class="k">Cascade Filter (Median &rarr; EMA)</span><span class="v">Chaining a median stage ahead of an EMA stage so impulse spikes are stripped before broadband smoothing begins.</span></div>
<div class="kv"><span class="k">Hysteresis (Deadband)</span><span class="v">Using separate upper (ON) and lower (OFF) thresholds to stop mechanical relays and alerts from chattering rapidly near a boundary.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Identify your noise before picking a filter: <strong>SMA/EMA</strong> calm random white noise, an <strong>SMA matched to 20 ms</strong> erases 50 Hz mains hum, and only a <strong>Median filter</strong> eliminates sharp impulse spikes without distorting real step edges.</li>
<li>Build moving averages with a <strong>power-of-2 circular buffer</strong>, an <code>int32_t</code> running sum (preventing <code>int16_t</code> overflow), a stored <code>shift = log2(N)</code> field (or compile-time constant <code>N</code>), and clean warm-up (<code>count &lt; N</code>) so every steady-state update runs in <code>O(1)</code> via bit-shifts without software division.</li>
<li>Remember that <strong>EMA is the digital twin of an RC filter</strong> whose real cutoff depends on both <code>alpha</code> and sampling rate <code>f_s</code> — always tick filters at a fixed timer interval and seed them with the first valid sample.</li>
<li>On microcontrollers without an FPU, never write naive unscaled <code>y += (x - y) / 8</code> (freezes symmetrically) or <code>y += (x - y) &gt;&gt; 3</code> (freezes going up); store the state scaled by <code>2^k</code> (<code>state_scaled = state_scaled - (state_scaled &gt;&gt; k) + x</code>) for exact, float-free convergence.</li>
<li>For median filters (<code>N = 3</code> or <code>5</code>), avoid <code>qsort()</code> and <strong>never sort the ring buffer in place</strong> — preserve arrival order and sort a tiny stack copy with a 3-comparison swap or insertion sort.</li>
<li>In real products, fix noise in hardware first, then chain <strong>Plausibility Guard &rarr; Median-3/5 &rarr; Fixed-Point EMA &rarr; Hysteresis</strong> so your actuators never chatter and your cloud database stays clean.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Wire the potentiometer + spike-injection button in your browser and watch Raw, SMA-8, Fixed-Point EMA, and Median-5 + EMA respond side by side.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Reference for AVR CPU instruction set (no hardware divide or FPU), 2 KB SRAM budget, and 10-bit ADC electrical/noise characteristics.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Official Arduino Documentation</span><span class="lc-sub">Reference for analogRead(), millis() fixed-rate sampling loops, Serial Plotter formatting, and built-in Smoothing tutorial.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Official guidance on ESP32 ADC noise minimization (multisampling, capacitor placement) and continuous DMA acquisition for steady sampling rates.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA Inquiry Board Report — Ariane 5 Flight 501 (1996)</span><span class="lc-sub">Primary engineering report documenting how an unhandled 16-bit integer conversion overflow in inertial guidance software destroyed the launch vehicle.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Lọc số</span>
<h2>Một mẫu nhiễu không bao giờ được phép làm nhảy relay hay đâm xe robot — làm chủ bộ đệm vòng trung bình trượt, EMA dấu phẩy tĩnh và bộ lọc trung vị diệt gai</h2>
<p class="lead">Ngay cả sau khi bạn đã xử lý chuẩn điện áp tham chiếu <code>Vref</code> và lắp mạch lọc tương tự RC chống gập tần (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>), con số đọc từ cảm biến thật vẫn rung lắc nhẹ, dính nhiễu điện lưới 50 Hz và thỉnh thoảng bắn ra một gai vô lý kiểu <code>1023</code> hoặc <code>0</code>. Ở bài này, bạn vượt xa vòng lặp lấy trung bình cơ bản để tự tay xây bộ lọc số chuẩn đi làm bằng C thuần: <strong>bộ đệm vòng trung bình trượt <code>O(1)</code></strong> thậm chí triệt sạch 50 Hz, <strong>bộ lọc EMA một dòng code dạng dấu phẩy tĩnh</strong> không cần phần cứng số thực, <strong>bộ lọc trung vị</strong> xoá sạch gai xung mà không làm mờ sườn nhảy thật, và chuỗi chuẩn công nghiệp <strong>Median + EMA + hysteresis</strong>.</p>

<h3>0. Nhiễu từ đâu ra — và vì sao không có một bộ lọc nào chữa được bách bệnh</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">Đã học ở IOT102 bài 5.4</a> (vòng lặp làm mượt 10 mẫu với mảng <code>readings[N]</code> và phần gợi mở ngắn về EMA, trung vị). Ở đây ta đi sâu xuống bên dưới lớp sketch Arduino để trả lời các câu hỏi kỹ thuật thật: <em>chân ADC đang hứng những kiểu nhiễu vật lý nào, mỗi bộ lọc tốn bao nhiêu byte RAM và chu kỳ CPU bên trong vi điều khiển 8 bit, vì sao cách viết EMA số nguyên ngây thơ bị treo vĩnh viễn, và kỹ sư firmware ghép các bộ lọc thành chuỗi ra sao?</em></p>
<p><strong>Nhắc nhanh để bài tự đủ hoàn toàn.</strong> Mỗi lần gọi ADC trả về một <strong>mẫu (<em>sample</em>)</strong> dạng số nguyên rời rạc (ví dụ <code>0..1023</code> trên ADC 10 bit của Arduino UNO, hay <code>0..4095</code> trên ADC 12 bit của ESP32), cách nhau đều đặn một <strong>chu kỳ lấy mẫu (<em>sampling period</em>)</strong> <code>T_s = 1 / f_s</code>. Một <strong>bộ lọc số (<em>digital filter</em>)</strong> thực chất là một đoạn mã tất định kết hợp mẫu mới nhất với lịch sử ngắn của các mẫu trước đó nhằm tách tín hiệu vật lý thật ra khỏi các dao động không mong muốn (<strong>nhiễu — <em>noise</em></strong>).</p>
<p><strong>Liên tưởng đời thường — bốn kẻ phá bĩnh trên chiếc cân điện tử.</strong> Hãy tưởng tượng bạn đặt chiếc ba lô lên một cái cân điện tử đặt trên sàn gỗ:</p>
<ul>
<li><strong>Nhiễu trắng / nhiễu băng rộng &amp; nhiễu nhiệt (<em>broadband / white &amp; thermal noise</em>):</strong> sàn gỗ rung nhẹ liên tục khiến chữ số cuối nhấp nháy <code>5,01; 4,98; 5,02; 4,99 kg</code>. Lấy trung bình nhiều lần đo làm dịu kiểu nhiễu này rất tốt.</li>
<li><strong>Nhiễu tuần hoàn (<em>periodic interference</em> — nhiễu điện lưới 50 Hz, gợn xung PWM, xung phát Wi-Fi):</strong> máy giặt nhà bên quay vắt làm sàn nhà rung đúng một nhịp đều. Dây cắm breadboard dài không bọc chống nhiễu hoạt động hệt như ăng-ten bắt sóng điện lưới 50 Hz, còn động cơ PWM hay các đợt phát Wi-Fi trên ESP32 bơm xung gợn đều đặn vào đường nguồn.</li>
<li><strong>Nhiễu xung / gai / ngoại lai (<em>impulse / spike / outlier noise</em>):</strong> một đứa bạn nghịch ngợm thò chân gõ cái “cốp” lên mặt cân trong tích tắc — màn hình nhảy vọt lên <code>12,4 kg</code> đúng một nhịp rồi trở về <code>5,0 kg</code>. Ngoài mạch thật, lỗi này gặp hằng ngày ở cảm biến siêu âm HC-SR04 (sóng phản xạ trượt trả về <code>0</code> hoặc mức kịch trần), tia lửa tiếp điểm relay, hoặc sợi dây cắm hơi lỏng.</li>
<li><strong>Trôi chậm / lệch DC (<em>slow DC drift / offset</em>):</strong> ai đó lén tì quyển sách nặng lên góc cân suốt cả buổi chiều. <em>Ranh giới rất quan trọng:</em> bộ lọc làm mượt KHÔNG thể xoá sai lệch tĩnh hay sai hệ số — xử lý trôi <code>Vref</code> thuộc về <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>, còn bù lệch và hệ số thuộc về <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">bài 8.3 (Hiệu chuẩn cảm biến)</a>. Cũng đừng quên nguyên tắc vàng của bài 8.1: <strong>không bộ lọc số nào cứu được hiện tượng gập tần Nyquist (<em>aliasing</em>)</strong> một khi nhiễu tần số cao đã bị gập xuống trong ADC!</li>
</ul>
<p><strong>Tình huống đời thật &amp; câu hỏi “nếu… thì sao?”</strong></p>
<ul>
<li><strong>Nếu đưa thẳng số ADC thô nhiều nhiễu vào ngưỡng đóng relay thì sao?</strong> Giả sử quạt/máy sưởi bật khi <code>adc &gt;= 600</code>. Lúc nhiệt độ tăng chậm đi ngang mốc <code>600</code> kèm nhiễu <code>&plusmn;8 LSB</code>, giá trị thô nhảy qua nhảy lại mốc <code>600</code> hàng chục lần chỉ trong vài giây — khiến relay cơ đóng ngắt “lạch cạch” điên cuồng (<strong>hiện tượng rung tiếp điểm — <em>relay chatter</em></strong>), cháy rỗ lá đồng và bắn ngược xung nhiễu điện từ về treo luôn vi điều khiển! (Demo 04 bên dưới đo tận mắt lỗi này.)</li>
<li><strong>Nếu tăng cửa sổ lọc lên <code>N = 100</code> cho đường vẽ trên Serial Plotter thật mịn như lụa thì sao?</strong> Mọi bộ lọc thông thấp đều phải trả giá bằng <strong>độ trễ pha (<em>phase lag / delay</em>)</strong>. Đường trung bình 100 mẫu mượt như lụa trên xe dò line hay xe tránh vật cản (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-3-xe-tranh-vat-can">bài 16.3</a>) sẽ báo cho bộ lái biết bức tường đã ở đâu nửa giây trước — đúng lúc mũi xe vừa tông thẳng vào tường!</li>
<li><strong>Liên hệ backend &amp; dashboard (<code>cuongthai.com</code>):</strong> nếu ESP32 đẩy thẳng số đo thô lên API <a href="/courses/nodejs">Node.js</a> và bảng chuỗi thời gian <a href="/courses/postgresql">PostgreSQL</a>, chỉ một gai <code>1023</code> cũng đủ bắn cảnh báo giả về điện thoại, kéo giãn trục tung biểu đồ khiến biến thiên nhiệt độ thật bẹp dí thành đường thẳng, và bắt mọi truy vấn backend phải đi dọn rác. Lọc ngay tại thiết bị biên (<em>edge</em>) giúp luồng dữ liệu sạch trước cả khi một byte rời khỏi mạch.</li>
</ul>
<div class="callout warn"><p><strong>An toàn điện &amp; dập nhiễu ngay từ gốc:</strong> Khi relay đóng ngắt tải điện lưới 220 V AC thật như đèn hay quạt, hồ quang tại tiếp điểm phát ra xung nhiễu điện từ rất mạnh — <strong>tuyệt đối không tự đụng tay hay đấu nối trực tiếp điện lưới 220 V AC khi chưa có người hướng dẫn có chuyên môn</strong>; hãy thực hành trên Wokwi hoặc tải 5 V DC điện áp thấp qua module relay cách ly quang (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>). Luôn dập nhiễu bằng phần cứng trước (tụ bypass 100 nF sát chân nguồn chip, diode dập xung ngược cho cuộn dây relay/động cơ, đi dây mass riêng cho phần công suất) — lọc số là lớp hoàn thiện cuối cùng, không phải miếng băng cá nhân che mạch đấu ẩu.</p></div>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiễu loại 1</span><span class="lz-t">Nhiễu trắng ngẫu nhiên</span><span class="lz-d">Dao động nhỏ &plusmn;LSB quanh giá trị thật. Trị tốt nhất bằng <strong>SMA</strong> hoặc <strong>EMA</strong> (giảm nhiễu RMS theo tỷ lệ <code>1 / &radic;N</code>).</span></div>
<div class="lz-step"><span class="lz-k">Nhiễu loại 2</span><span class="lz-t">Nhiễu tuần hoàn 50 Hz</span><span class="lz-d">Sóng lặp đều từ dây điện lưới. Trị gọn bằng cách chọn <strong>cửa sổ SMA = đúng 1 chu kỳ 50 Hz (20 ms)</strong>!</span></div>
<div class="lz-step"><span class="lz-k">Nhiễu loại 3</span><span class="lz-t">Gai xung đơn lẻ</span><span class="lz-d">Mẫu đột biến vô lý (<code>1023</code> hoặc <code>0</code>). SMA và EMA đều bị kéo lệch; chỉ <strong>lọc trung vị (Median)</strong> xoá sạch được.</span></div>
<div class="lz-step"><span class="lz-k">Nhiễu loại 4</span><span class="lz-t">Nhiễu hỗn hợp thực tế</span><span class="lz-d">Vừa có gai vừa có nhiễu nền. Dùng chuỗi chuẩn: <strong>Chặn biên &rarr; Median-3/5 &rarr; EMA dấu phẩy tĩnh &rarr; Hysteresis</strong>.</span></div>
</div>

<h3>1. Bộ đệm vòng &amp; Trung bình trượt (SMA): tốc độ <code>O(1)</code>, quy luật <code>1/&radic;N</code> và mẹo triệt 50 Hz</h3>
<p><strong>Trung bình trượt đơn giản (<em>SMA — Simple Moving Average</em>)</strong> trả về trung bình cộng của <code>N</code> mẫu gần nhất. Người mới hay viết vòng <code>for</code> dồn cả mảng <code>N</code> phần tử rồi cộng lại từ đầu ở mỗi mẫu — tốn <code>O(N)</code> phép tính mỗi nhịp. Kỹ sư nhúng thay bằng <strong>bộ đệm vòng (<em>circular buffer / ring buffer</em>)</strong> kết hợp một <strong>tổng chạy (<em>running sum</em>)</strong>.</p>
<p><strong>Liên tưởng đời thường — băng chuyền sushi xoay tròn gồm 8 đĩa.</strong> Giả sử bạn luôn muốn biết tổng lượng calo của 8 đĩa gần nhất vừa ăn. Thay vì đếm lại từ đầu cả 8 đĩa mỗi khi có đĩa mới, bạn ghi tổng hiện tại ra sổ, đặt đĩa mới đè lên đúng vị trí của <em>đĩa cũ nhất</em>, trừ calo đĩa cũ rồi cộng calo đĩa mới. Băng chuyền có 8 ô hay 64 ô thì bạn vẫn chỉ làm đúng <strong>3 phép tính — độ phức tạp hằng số <code>O(1)</code></strong>!</p>


<h4>1.1 Bên trong chip: bố trí SRAM, mặt nạ bit luỹ thừa của 2 và né phép chia phần mềm</h4>
<p>Nhớ lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">bài 6.3</a>: chip ATmega328P (Arduino UNO) chỉ có vỏn vẹn <strong>2 KB (2.048 byte) SRAM</strong> và lõi CPU 8 bit <strong>không có lệnh chia phần cứng (<em>hardware division</em>)</strong>. Mỗi phép chia lấy dư <code>(head + 1) % 10</code> hay phép chia <code>sum / 10</code> buộc trình biên dịch gọi hàm chia phần mềm tốn hàng chục chu kỳ xung nhịp. Hãy xem điều kỳ diệu khi chọn <code>N</code> là <strong>luỹ thừa của 2</strong> (<code>4, 8, 16, 32</code>):</p>
<ul>
<li><strong>Quay vòng tức thì bằng phép AND bit (<code>&amp;</code>):</strong> vì <code>8</code> ở hệ nhị phân là <code>0b1000</code> nên <code>N - 1 = 7 = 0b0111</code>. Biểu thức <code>head = (head + 1u) &amp; 7u</code> tự động cuộn <code>7 + 1 = 8 (0b1000)</code> về thẳng <code>0</code> chỉ trong một lệnh ALU!</li>
<li><strong>Chia tức thì bằng phép dịch phải (<code>&gt;&gt;</code>):</strong> chia tổng không âm cho <code>8</code> chỉ còn <code>(sum + 4) &gt;&gt; 3</code> (cộng thêm <code>N/2 = 4</code> trước khi dịch bit để làm tròn về số nguyên gần nhất thay vì luôn cắt sàn xuống dưới!).</li>
<li><strong>Ngân sách RAM:</strong> một cấu trúc cố định kích thước <code>N</code> (như <code>Sma8</code> trong sketch Wokwi bên dưới) lưu mảng <code>int16_t buf[N]</code> (<code>2 &times; N</code> byte) cộng <code>6–8</code> byte biến quản lý/căn lề — khoảng <strong>22–24 byte</strong> cho <code>N = 8</code>. Ngược lại, cấu trúc tái sử dụng với <code>#define MAX_SMA_N 32</code> cấp sẵn toàn bộ <code>buf[MAX_SMA_N]</code> (tốn khoảng <code>73–76</code> byte bất kể <code>N</code> lúc chạy bằng mấy), nên trên UNO chỉ có 2 KB RAM hãy hạ <code>MAX_SMA_N</code> xuống đúng cỡ cửa sổ lớn nhất bạn cần (và coi chừng nếu đo 16 kênh với <code>N = 64</code> thì 2 KB RAM bay sạch ngay lập tức!).</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k"><code>int16_t buf[N]</code></span><span class="lz-v">Mảng ô nhớ liên tiếp trong SRAM lưu <code>N</code> mẫu thô gần nhất theo đúng thứ tự thời gian (tốn <code>2 &times; N</code> byte).</span></div>
<div class="lz-layer"><span class="lz-k"><code>int32_t sum</code></span><span class="lz-v">Tổng chạy 32 bit (4 byte). Chặn đứng lỗi tràn số <code>int16_t</code> khi <code>N &times; MAX_ADC &gt; 32.767</code>.</span></div>
<div class="lz-layer"><span class="lz-k"><code>uint8_t head</code></span><span class="lz-v">Chỉ số ghi trỏ đúng vào ô <em>cũ nhất</em> sắp bị ghi đè; quay vòng siêu nhanh qua <code>(head + 1u) &amp; mask</code>.</span></div>
<div class="lz-layer"><span class="lz-k"><code>uint8_t count</code></span><span class="lz-v">Đếm số mẫu thật đã nạp (<code>0..N</code>) để lúc mới khởi động chia cho <code>count</code> thay vì chia lẫn các số 0 giả!</span></div>
</div>

<p><strong>Mã C thuần tái sử dụng được cho nhiều kênh</strong> (trích từ <code>chay/emb-8-2-loc-so/01-bo-dem-vong-sma.c</code> — chạy giống hệt nhau trên laptop lẫn Arduino/ESP32/STM32):</p>
<pre><code class="language-c">// Bo loc trung binh truot O(1) dung bo dem vong (khong bien toan cuc -&gt; dung cho nhieu kenh!)
#define MAX_SMA_N 32  // giam xuong 8 hoac 16 tren MCU it RAM de tiet kiem SRAM!

typedef struct {
    int16_t buf[MAX_SMA_N]; // bo dem tinh (khong dung heap / malloc)
    int32_t sum;            // tong chay 32-bit chong tran so int16_t
    uint8_t size;           // bat buoc la luy thua cua 2: 1, 2, 4, 8, 16, 32
    uint8_t mask;           // size - 1 de quay vong bang mat na bit
    uint8_t shift;          // log2(size): 0..5 de chia trang thai on dinh bang &gt;&gt; shift!
    uint8_t head;           // chi so o cu nhat sap bi ghi de
    uint8_t count;          // so mau hop le da nap (chong sut ve 0 luc khoi dong)
} SmaFilter;

static int16_t sma_update(SmaFilter *f, int16_t sample, int proper_warmup) {
    if (f-&gt;count &lt; f-&gt;size) {
        f-&gt;buf[f-&gt;head] = sample;
        f-&gt;sum += sample;
        f-&gt;head = (uint8_t)((f-&gt;head + 1u) &amp; f-&gt;mask);
        f-&gt;count++;
        if (proper_warmup) return (int16_t)((f-&gt;sum + (f-&gt;count / 2)) / f-&gt;count);
        return (int16_t)((f-&gt;sum + (f-&gt;size &gt;&gt; 1)) &gt;&gt; f-&gt;shift);
    }
    f-&gt;sum -= f-&gt;buf[f-&gt;head];                     // tru mau cu nhat
    f-&gt;buf[f-&gt;head] = sample;                      // ghi de mau moi nhat
    f-&gt;sum += sample;                              // cong mau moi nhat
    f-&gt;head = (uint8_t)((f-&gt;head + 1u) &amp; f-&gt;mask); // quay vong khong can toan tu %
    return (int16_t)((f-&gt;sum + (f-&gt;size &gt;&gt; 1)) &gt;&gt; f-&gt;shift);
}</code></pre>
<p><em>Giải thích cú pháp C ngay tại chỗ:</em> <code>typedef struct { ... } SmaFilter;</code> gom toàn bộ biến trạng thái của một bộ lọc thành một kiểu dữ liệu riêng để bạn khai báo <code>SmaFilter loc_nhiet, loc_ap;</code> mà không đụng biến toàn cục. Truyền con trỏ <code>SmaFilter *f</code> giúp hàm cập nhật trực tiếp cấu trúc của người gọi, còn mũi tên <code>f-&gt;sum</code> là cách viết gọn của <code>(*f).sum</code>. Hãy để ý vì sao ta lưu thêm <code>f-&gt;shift</code> (<code>log2(size)</code>): vì <code>f-&gt;size</code> là biến lúc chạy nên nếu viết <code>/ f-&gt;size</code>, trình biên dịch trên AVR sẽ <em>không</em> biến nó thành lệnh dịch bit được mà vẫn phải gọi hàm chia phần mềm chậm chạp! Lưu <code>shift</code> rồi tính <code>(f-&gt;sum + (f-&gt;size &gt;&gt; 1)) &gt;&gt; f-&gt;shift</code> giúp loại bỏ hoàn toàn phép chia phần mềm ở mọi nhịp chạy ổn định (trình biên dịch chỉ tự biến <code>/ 8</code> thành <code>&gt;&gt; 3</code> khi <code>8</code> là hằng lúc biên dịch, như cấu trúc <code>Sma8</code> trong sketch Wokwi). Nhánh khởi động <code>/ f-&gt;count</code> chỉ chạy đúng <code>N &minus; 1</code> mẫu đầu lúc bật máy — hoặc bạn điền sẵn toàn bộ <code>N</code> ô bằng mẫu đầu tiên để bỏ luôn phép chia.</p>

<h4>1.2 Ba quy luật toán học của Trung bình trượt (kiểm chứng trực tiếp ở Demo 01)</h4>
<ul>
<li><strong>Quy luật giảm nhiễu trắng <code>1 / &radic;N</code>:</strong> trung bình <code>N</code> mẫu nhiễu độc lập làm giảm độ lệch chuẩn nhiễu hiệu dụng (RMS) theo hệ số <code>1 / &radic;N</code>. Trung bình <code>4</code> mẫu giảm một nửa nhiễu (<code>0,500&times;</code>); trung bình <code>16</code> mẫu giảm còn một phần tư (<code>0,250&times;</code> — tương đương lãi thêm +2 bit độ phân giải bằng kỹ thuật lấy mẫu vượt chuẩn <em>oversampling &amp; averaging</em>); trung bình <code>32</code> mẫu chỉ giảm thêm xuống <code>0,177&times;</code> trong khi <strong>độ trễ nhóm (<em>group delay</em>)</strong> đã phình lên tới <code>(N - 1) / 2 = 15,5</code> mẫu!</li>
<li><strong>Mẹo triệt sạch nhiễu điện lưới 50 Hz (và giới hạn khi đi làm):</strong> trung bình trượt cộng toàn bộ điểm nằm trong cửa sổ thời gian <code>T_win = N / f_s</code>. Vì một chu kỳ sóng sin trọn vẹn có nửa dương và nửa âm đối xứng bằng nhau, tổng của chúng <strong>bằng đúng 0</strong>! Ở Việt Nam nơi điện lưới dao động <code>50 Hz</code> (chu kỳ <code>1 / 50 = 20 ms</code>), chỉ cần lấy mẫu ở <code>f_s = 400 Hz</code> rồi lấy trung bình <code>N = 8</code> mẫu là cửa sổ phủ đúng <code>8 / 400 = 20,0 ms</code> — <strong>triệt tiêu hoàn toàn sóng sin 50 Hz lý tưởng (và các sóng hài 100 Hz, 150 Hz, 200 Hz) về đúng 0,00 LSB!</strong> <em>Lưu ý thực tế khi đi làm:</em> con số <code>0,00 LSB</code> chỉ đúng tuyệt đối với sóng sin chuẩn <code>50,00 Hz</code> và nhịp lấy mẫu chuẩn <code>400,00 Hz</code>. Ngoài đời, tần số điện lưới thật có thể dao động quanh <code>&plusmn;0,5 Hz</code> và bộ dao động gốm/RC của vi điều khiển có sai số xung nhịp, nên mạch thật sẽ giảm nhiễu rất sâu chứ không về 0 tuyệt đối — và bắt buộc phải kích <code>f_s = 400 Hz</code> bằng <strong>timer phần cứng</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>), không chạy thả nổi theo <code>loop()</code>.</li>
<li><strong>Khởi động sạch (<em>warm-up</em>) thay vì lỗi sụt về 0:</strong> trong bài mở đầu IOT102 5.4, mảng <code>readings[]</code> khởi tạo toàn số <code>0</code> rồi đem chia ngay cho <code>N</code>. Nếu cảm biến đang ở mức <code>500</code> ngay lúc cấp nguồn, mẫu đầu tiên bị chia thành <code>500 / 8 = 63</code> — tạo một cú sụt giả khủng khiếp đủ làm nhảy cảnh báo hết pin hay kích hoạt máy sưởi nhầm! Chỉ cần chia cho <code>count</code> trong <code>N</code> mẫu đầu (hoặc điền sẵn toàn bộ mảng bằng mẫu đầu tiên) là xoá sạch lỗi này.</li>
</ul>

<p><strong>Chạy thử Demo 01 ngay trên máy của bạn (macOS / Linux / Windows có GCC/Clang):</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-2-loc-so/01-bo-dem-vong-sma chay/emb-8-2-loc-so/01-bo-dem-vong-sma.c -lm
./chay/emb-8-2-loc-so/01-bo-dem-vong-sma</code></pre>
<div class="out">=== DEMO 01: BO DEM VONG, TRUNG BINH TRUOT (SMA) O(1) &amp; BAY TRAN SO ===

-- A. Khoi dong SMA-8 khi tin hieu that = 500 ngay tu mau dau --
  Mau | Raw | SMA-8 (chia N=8 ngay -&gt; SAI!) | SMA-8 (chia count -&gt; DUNG) | head
    0 | 502 |               63              |             502            |  1
    1 | 498 |              125              |             500            |  2
    2 | 502 |              188              |             501            |  3
    3 | 498 |              250              |             500            |  4
    4 | 502 |              313              |             500            |  5
    5 | 498 |              375              |             500            |  6
    6 | 502 |              438              |             500            |  7
    7 | 498 |              500              |             500            |  0
    8 | 502 |              500              |             500            |  1
    9 | 498 |              500              |             500            |  2

-- B. Giam nhieu trang theo quy luat 1/sqrt(N) (2000 mau, tin hieu=500, sigma=12 LSB) --
   N | RAM buf[N] | Tre nhom (mau) | RMS do (LSB) | Ty le giam | Ly thuyet (1/sqrt(N))
   1 |      2     |       0.0      |     12.03    |    1.000   |         1.000
   4 |      8     |       1.5      |      5.93    |    0.493   |         0.500
   8 |     16     |       3.5      |      4.26    |    0.354   |         0.354
  16 |     32     |       7.5      |      3.06    |    0.255   |         0.250
  32 |     64     |      15.5      |      2.20    |    0.183   |         0.177

-- C. Triet nhieu dien luoi 50 Hz bang SMA (fs = 400 Hz =&gt; 1 chu ky 50 Hz = 8 mau) --
   N | Cua so (ms) | Bien do dinh-dinh sau loc (LSB) | Nhan xet
   1 |      2.5    |              80.00              | Chua loc (nhieu goc +/-40 LSB)
   4 |     10.0    |              48.28              | Nua chu ky -&gt; van con nhieu lon
   8 |     20.0    |               0.00              | TRIET HOAN TOAN 50 Hz (dung 1 chu ky 20 ms)!
  10 |     25.0    |              13.66              | Khong phai boi cua 8 -&gt; van lot 50 Hz!

-- D. Bay tran tong int16_t khi N = 33, moi mau ADC 10-bit = 1023 --
  int16_t sum = -31777 -&gt; trung binh =  -962 (TRAN THANH SO AM!)
  int32_t sum =  33759 -&gt; trung binh =  1023 (CHINH XAC!)</div>
<p>Hãy nhìn thật kỹ Phần B, Phần C và Phần D! Ở Phần B, cột <code>RAM buf[N]</code> tính riêng mảng dữ liệu vòng (<code>2 &times; N</code> byte cho cấu trúc cố định <code>N</code> mẫu; còn struct tái sử dụng <code>SmaFilter</code> luôn chiếm <code>2 &times; MAX_SMA_N</code> cộng biến quản lý). Ở Phần C, với nhiễu tuần hoàn thì cửa sổ lớn hơn KHÔNG phải lúc nào cũng tốt hơn: <code>N = 10</code> (25,0 ms) vẫn để lọt tới <code>13,66 LSB</code> nhiễu 50 Hz, trong khi cửa sổ <em>nhỏ hơn</em> là <code>N = 8</code> (20,0 ms = đúng 1 chu kỳ) bóp chết biên độ sóng sin lý tưởng <code>80,00 LSB</code> về đúng <strong><code>0,00 LSB</code></strong>! Còn ở Phần D: trên Arduino UNO 8 bit nơi <code>int</code> là số nguyên có dấu 16 bit (tối đa <code>32.767</code>), cộng chỉ <code>33</code> mẫu kịch thang là tổng <code>33.759</code> cuộn thành <code>-31.777</code>, biến giá trị dương tối đa thành <code>-962</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tràn ngầm biến tổng 16 bit (và bài học thật từ tên lửa Ariane 5 chuyến bay 501).</strong> Trên UNO 10 bit, <code>int16_t</code> tràn ở <code>N = 33</code>; còn trên ESP32 hay STM32 12 bit (<code>max = 4095</code>), tổng 16 bit tràn ngay từ <strong><code>N = 9</code></strong> (<code>9 &times; 4095 = 36.855 &gt; 32.767</code>)! Tệ không kém, nếu bạn dùng kiểu số thực <code>float</code> cho tổng chạy <code>sum = sum - cu + moi</code>, các sai số làm tròn dấu phẩy động tí hon sẽ tích tụ dần qua nhiều giờ khiến <code>sum</code> trôi lệch vĩnh viễn khỏi trung bình thật! Trong lịch sử hàng không vũ trụ, <strong>chuyến bay Ariane 5 số hiệu 501 (ngày 4/6/1996)</strong> đã tự huỷ chỉ vài chục giây sau khi phóng vì một lỗi tràn số không được bắt khi đổi vận tốc ngang từ số thực 64 bit sang số nguyên 16 bit trong phần mềm dẫn đường quán tính (Báo cáo Uỷ ban Điều tra ESA, 1996). <em>Quy tắc firmware:</em> luôn giữ tổng chạy trong <code>int32_t</code> chính xác (không bao giờ dùng <code>int16_t</code> và không dùng tổng chạy <code>float</code>).</p></div>

<h3>2. EMA một dòng code (Trung bình trượt hàm mũ): bản sao số của mạch RC và cách viết dấu phẩy tĩnh không cần FPU</h3>
<p>Nếu bạn cần lọc cùng lúc 8 kênh cảm biến trên vi điều khiển chỉ có 2 KB RAM và không muốn nuôi 8 bộ đệm vòng thì sao? Câu trả lời là <strong>trung bình trượt hàm mũ (<em>EMA — Exponential Moving Average</em>)</strong> — tên kỹ thuật là <strong>bộ lọc thông thấp đáp ứng xung vô hạn bậc 1 (<em>1st-order IIR low-pass filter</em>)</strong>. Toàn bộ trí nhớ của nó nằm gọn trong <strong>đúng một biến</strong>:</p>
<p><code>y[n] = alpha &times; x[n] + (1 &minus; alpha) &times; y[n &minus; 1]</code> &nbsp;&hArr;&nbsp; <code>y += alpha &times; (x &minus; y)</code></p>
<p>Trong đó hệ số làm mượt <code>alpha</code> nằm trong <code>(0, 1]</code>:</p>
<ul>
<li><strong><code>alpha</code> nhỏ</strong> (ví dụ <code>0,05</code> hay <code>1/16</code>): lọc rất mạnh, phản hồi chậm (trễ lớn).</li>
<li><strong><code>alpha</code> lớn</strong> (ví dụ <code>0,5</code> hay <code>1/2</code>): lọc nhẹ, phản hồi nhanh (trễ ít).</li>
<li><strong><code>alpha = 1</code>:</strong> không lọc gì cả (<code>y[n] = x[n]</code>).</li>
</ul>
<p><strong>Liên tưởng đời thường — rót thêm cà phê nóng vào bình giữ nhiệt.</strong> Trong bình giữ nhiệt đang có cà phê ở nhiệt độ <code>y[n-1]</code>. Mỗi giây bạn rót thêm một phần nhỏ (tỷ lệ <code>alpha</code>) cà phê mới đo ở nhiệt độ <code>x[n]</code> rồi khuấy đều. Rót mỗi lần một ngụm nhỏ (<code>alpha = 0,0625</code>) thì lỡ có một giọt sôi rớt vào cũng chẳng làm nhiệt độ cả bình nhích mấy; còn rót nửa bình (<code>alpha = 0,5</code>) thì nhiệt độ đổi rất nhanh. Hay nhất là bạn không cần nhớ từng ngụm đã rót từ một tiếng trước — nhiệt độ hiện tại của bình <em>chính là</em> toàn bộ ký ức!</p>

<h4>2.1 EMA chính là bản sao số của mạch lọc thông thấp RC</h4>
<p>Nhớ đường nạp tụ RC ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>: qua điện trở <code>R</code> và tụ điện <code>C</code>, điện áp tiến dần theo hàm mũ về ngõ vào với hằng số thời gian <code>&tau; = R &times; C</code> và tần số cắt <code>f_c = 1 / (2&pi;&tau;)</code>. Rời rạc hoá đúng phương trình vi phân ấy theo chu kỳ lấy mẫu <code>T_s</code> ta được:</p>
<p><code>1 &minus; alpha = e^(&minus;T_s / &tau;)</code> &nbsp;&rArr;&nbsp; <code>&tau; = &minus;T_s / ln(1 &minus; alpha)</code> &nbsp;(với <code>alpha</code> nhỏ, <code>&tau; &approx; T_s / alpha</code> và <code>f_c &approx; alpha &times; f_s / (2&pi;)</code>)</p>
<p>Công thức này tiết lộ một bí mật sống còn khi đi làm: <strong>một mình <code>alpha</code> KHÔNG quyết định tần số cắt — cặp <code>(alpha, f_s)</code> mới quyết định!</strong> Nếu bạn chỉnh <code>alpha = 0,125</code> lúc vòng lặp chạy ở <code>100 Hz</code> (<code>f_c &approx; 2,13 Hz</code> theo công thức chính xác <code>&tau; = &minus;T_s / ln(1 &minus; alpha)</code>; công thức xấp xỉ <code>alpha &times; f_s / (2&pi;)</code> cho <code>&approx; 1,99 Hz</code>), rồi hôm sau đồng đội xoá một đoạn <code>delay()</code> làm vòng lặp chạy nhanh gấp 10 lần thành <code>1.000 Hz</code>, thì tần số cắt âm thầm nhảy vọt gấp 10 lên <code>21,3 Hz</code>! Đó là lý do firmware thật luôn chạy bộ lọc theo nhịp timer phần cứng cố định (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>).</p>

<h4>2.2 Bên trong chip: vì sao EMA số nguyên ngây thơ bị kẹt cứng — và cách sửa dấu phẩy tĩnh (Fixed-Point / Q-format)</h4>
<p>Trên ATmega328P (không có bộ xử lý dấu phẩy động <strong>FPU — <em>Floating-Point Unit</em></strong>), dòng <code>y = 0.875f * y + 0.125f * x;</code> kéo thêm thư viện toán số thực phần mềm, ngốn thêm bộ nhớ Flash và hàng trăm chu kỳ CPU cho mỗi mẫu. Nhiều bạn muốn tránh <code>float</code> bèn chọn <code>alpha = 1 / 2^k</code> (ví dụ <code>k = 3 &rArr; alpha = 1/8</code>) rồi viết:</p>
<p><code>y = y + (x - y) / 8;</code> &nbsp;<em>(SAI — dính bẫy vùng chết!)</em></p>
<p>Hãy xem chuyện gì xảy ra khi <code>y = 500</code> và cảm biến thật tăng lên <code>505</code>: phép chia số nguyên <code>(505 - 500) / 8 = 5 / 8 = 0</code>! Thế là <code>y</code> <strong>đóng băng vĩnh viễn ở <code>500</code></strong>! Ngay cả với cú nhảy lớn từ <code>200</code> lên <code>600</code>, bộ lọc leo tới <code>593</code> rồi chết dí tại <code>593</code> vì <code>(600 - 593) / 8 = 7 / 8 = 0</code> — để lại sai số tĩnh tới <code>&minus;7 LSB</code> (tối đa <code>2^k &minus; 1</code> LSB)!</p>
<p><strong>Cách viết chuyên nghiệp — EMA dấu phẩy tĩnh nhân hệ số (<em>Scaled Fixed-Point / Q-format EMA</em> — 0 phép <code>float</code>, 0 phép chia, 0 vùng chết):</strong> thay vì vứt bỏ phần dư thập phân ở mỗi bước, ta lưu trạng thái bên trong <code>state_scaled</code> (gọi tắt là <code>S</code>) phóng đại lên <code>2^k</code> lần — giống hệt cách lưu tiền bằng xu (<code>&times; 100</code>) để khỏi dùng số thập phân, chỉ khác là trong nhị phân ta nhân <code>2^k</code> để <code>k</code> bit thấp giữ trọn phần lẻ (quy ước này gọi là <strong>số dấu phẩy tĩnh — <em>fixed-point / Q-format</em></strong>). Hãy chạy thử một bước bằng con số cụ thể trước khi đọc code:</p>
<p><strong>Ví dụ tính tay từng bước:</strong> chọn <code>k = 3</code> (<code>2^3 = 8</code>, tức <code>alpha = 1/8</code>), đang có <code>y = 500</code> &rArr; <code>S = 500 &times; 8 = 4000</code>. Khi mẫu mới <code>x = 505</code> tới, ta cập nhật <code>S = S &minus; (S &gt;&gt; 3) + x = 4000 &minus; 500 + 505 = 4005</code> (biểu diễn đúng <code>4005 / 8 = 500,625</code> mà chẳng cần <code>float</code>!). Lúc cần đọc ngõ ra nguyên, cộng nửa bước (<code>+4</code>) rồi dịch phải <code>3</code> bit: <code>(4005 + 4) &gt;&gt; 3 = 501</code>! Sang mẫu tiếp theo <code>x = 505</code>, phần dư trong <code>4005</code> vẫn còn nguyên (<code>S = 4005 &minus; 500 + 505 = 4010</code>), nên từng thay đổi nhỏ 1 LSB vẫn tích luỹ mượt tới tận <code>505</code>.</p>
<pre><code class="language-c">// EMA dau phay tinh (trich chay/emb-8-2-loc-so/02-ema-so-nguyen-fixed-point.c)
// Khong float, khong phep chia, chi ton 6 byte RAM moi kenh!
typedef struct {
    int32_t state_scaled; // luu y * (1 &lt;&lt; shift) — giu tron k bit phan thap phan!
    uint8_t shift;        // k: alpha = 1 / (1 &lt;&lt; k)  (vd k=3 =&gt; alpha = 1/8 = 0.125)
    uint8_t initialized;  // 0 cho toi khi mau dau tien toi (tranh loi tre khoi dong tu 0)
} EmaFixed;

static int16_t ema_fixed_update(EmaFixed *f, int16_t x) {
    if (!f-&gt;initialized) {
        f-&gt;state_scaled = (int32_t)x &lt;&lt; f-&gt;shift;
        f-&gt;initialized = 1;
        return x;
    }
    // Cap nhat 1 dong toan so nguyen: S_moi = S - (S &gt;&gt; k) + x
    f-&gt;state_scaled = f-&gt;state_scaled - (f-&gt;state_scaled &gt;&gt; f-&gt;shift) + (int32_t)x;
    int32_t half = 1 &lt;&lt; (f-&gt;shift - 1u); // cong 0.5 LSB truoc khi dich phai de lam tron gan nhat
    return (int16_t)((f-&gt;state_scaled + half) &gt;&gt; f-&gt;shift);
}</code></pre>
<p><em>Kiểm tra đại số trong 5 giây:</em> chia cả hai vế của <code>S_moi = S - S/2^k + x</code> cho <code>2^k</code>, nhớ rằng <code>y = S / 2^k</code>. Bạn thu được ngay <code>y_moi = y - y/2^k + x/2^k = (1 - 1/2^k)&middot;y + (1/2^k)&middot;x</code> — chính xác tuyệt đối công thức EMA, mà trên chip chỉ tốn vài lệnh dịch bit và cộng số nguyên!</p>
<p><strong>Demo 02 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-2-loc-so/02-ema-so-nguyen-fixed-point.c</code> cho ba bản Float EMA, EMA số nguyên ngây thơ và EMA dấu phẩy tĩnh đấu trực tiếp trên bước nhảy nhỏ (<code>500 &rarr; 505</code>) lẫn bước nhảy lớn (<code>200 &rarr; 600</code>), kèm bảng tra cứu thiết kế <code>k = 1..6</code>:</p>
<div class="out">=== DEMO 02: LOC EMA MOT DONG CODE — FLOAT VS SO NGUYEN NGAY THO VS FIXED-POINT ===

-- A. Buoc nhay nho 500 -&gt; 505 (alpha = 1/8 = 0.125, shift k = 3) --
  Buoc | Raw | Float EMA | EMA nguyen ngay tho | EMA Fixed-Point | Ghi chu
    1  | 505 |   500.62  |         500         |       501       | (505-500)/8 = 0 -&gt; ngay tho DUNG YEN!
    2  | 505 |   501.17  |         500         |       501       | 
    3  | 505 |   501.65  |         500         |       502       | 
    4  | 505 |   502.07  |         500         |       502       | 
    5  | 505 |   502.44  |         500         |       503       | 
    6  | 505 |   502.76  |         500         |       503       | 
   10  | 505 |   503.68  |         500         |       504       | 
   16  | 505 |   504.41  |         500         |       505       | Fixed-Point dat 505; ngay tho van ket 500!

-- B. Buoc nhay lon 200 -&gt; 600 (alpha = 1/8, shift k = 3) --
  Buoc | Raw | Float EMA | EMA nguyen ngay tho | EMA Fixed-Point | Sai lech ngay tho
    1  | 600 |   250.00  |         250         |       250       |      -350 LSB
    3  | 600 |   332.03  |         331         |       332       |      -269 LSB
    6  | 600 |   420.48  |         418         |       421       |      -182 LSB
   12  | 600 |   519.43  |         516         |       520       |      -84 LSB
   20  | 600 |   572.32  |         569         |       573       |      -31 LSB
   35  | 600 |   596.26  |         593         |       597       |       -7 LSB
   80  | 600 |   599.99  |         593         |       600       |       -7 LSB

-- C. Bang chon shift k cho EMA Fixed-Point (gia su lay mau fs = 100 Hz, Ts = 10 ms) --
  k | alpha = 1/2^k | tau (mau) | tau (ms) | fc ~ (Hz) | Dat 95% sau (mau)
  1 |  1/2  (0.5000) |    1.44   |    14.4  |   11.03   |          5
  2 |  1/4  (0.2500) |    3.48   |    34.8  |    4.58   |         11
  3 |  1/8  (0.1250) |    7.49   |    74.9  |    2.13   |         23
  4 |  1/16 (0.0625) |   15.49   |   154.9  |    1.03   |         47
  5 |  1/32 (0.0312) |   31.50   |   315.0  |    0.51   |         95
  6 |  1/64 (0.0156) |   63.50   |   635.0  |    0.25   |        191</div>
<p>Nhìn bước 80 ở Phần B: Float EMA hội tụ tới <code>599,99</code>, EMA dấu phẩy tĩnh chạm chuẩn <strong><code>600</code></strong> chỉ bằng lệnh dịch bit số nguyên, còn EMA ngây thơ bị kẹt vĩnh viễn ở <strong><code>593</code> (<code>&minus;7 LSB</code>)</strong>! Lưu ý nhỏ về số âm: demo trên lọc mã ADC không âm (<code>0..4095</code>); nếu sau này bạn lọc tín hiệu <em>có dấu</em> xuống âm được (như các trục gia tốc kế ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">bài 9.2</a>), hãy nhớ phép dịch phải <code>&gt;&gt;</code> trên số âm trong chuẩn C phụ thuộc trình biên dịch — khi đó hãy dùng <code>state_scaled / (1 &lt;&lt; shift)</code> hoặc cộng một độ lệch dương trước khi dịch bit (trình biên dịch hiện đại trên AVR/ARM vẫn tự sinh lệnh dịch số học nhanh khi an toàn).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên cờ khởi tạo <code>initialized = 0</code> (để EMA bắt đầu từ 0) hoặc viết <code>y += (x - y) / 8</code> / <code>y += (x - y) &gt;&gt; 3</code> bị kẹt vùng chết.</strong> Thứ nhất, nếu bạn để <code>state_scaled = 0</code> trên cảm biến nhiệt độ phòng 27 &deg;C rồi chọn lọc mạnh <code>k = 6</code> (<code>alpha = 1/64</code>), Phần C cho thấy bộ lọc phải mất tới <strong>191 mẫu</strong> mới leo được 95% đường tới nhiệt độ thật! Luôn nạp mẫu hợp lệ đầu tiên làm giá trị ban đầu (qua cờ <code>initialized</code>). Thứ hai, không bao giờ cập nhật trực tiếp trên biến nguyên chưa phóng đại: phép <code>/ 8</code> cắt về 0 đối xứng (kẹt ở cả hai chiều khi <code>|x - y| &lt; 8</code>), còn phép <code>&gt;&gt; 3</code> kẹt cứng khi tín hiệu đi lên (<code>0 &lt; x - y &lt; 8</code>) và lệ thuộc cách dịch số âm của trình biên dịch khi đi xuống. Luôn giữ <code>k</code> bit phần thập phân trong <code>state_scaled</code> để mọi thay đổi nhỏ 1 LSB được tích luỹ chính xác qua nhiều nhịp.</p></div>

<h3>3. Lọc trung vị (Median) chống gai &amp; chuỗi kết hợp chuẩn công nghiệp: <code>Median-5 &rarr; EMA</code></h3>
<p>Cả SMA lẫn EMA đều là <strong>bộ lọc tuyến tính (<em>linear filter</em>)</strong>: chúng nhân từng mẫu đầu vào với một trọng số rồi cộng dồn lại. Vì vậy chỉ cần một mẫu sai điên rồ — ví dụ cảm biến siêu âm HC-SR04 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-sieu-am">IOT102 6.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-3-do-khoang-cach">bài 9.3</a>) bị trượt một xung phản xạ và trả về <code>0</code> hay <code>1023</code> — phép cộng chắc chắn bị kéo lệch mạnh và dư chấn kéo dài suốt nhiều mẫu sau đó.</p>
<p><strong>Lọc trung vị (<em>Median filter</em>)</strong> là một <strong>bộ lọc phi tuyến (<em>nonlinear filter</em>)</strong>: nó lấy <code>N</code> mẫu gần nhất (hầu như luôn chọn số lẻ: <code>N = 3</code> hoặc <code>N = 5</code>), sắp xếp một bản sao từ nhỏ tới lớn, rồi chọn đúng <strong>phần tử ở chính giữa</strong> (chỉ số <code>N / 2</code>). Vì các gai quá lớn hay quá nhỏ luôn bị đẩy ra hai đầu mút của dãy đã sắp xếp, chúng bị vứt thẳng vào sọt rác!</p>
<p><strong>Liên tưởng đời thường — ban giám khảo chấm điểm nhảy cầu Olympic.</strong> Năm giám khảo giơ bảng điểm: <code>[8,5; 8,6; 8,4; 1,0; 8,7]</code>. Một ông giám khảo bấm nhầm thành <code>1,0</code>. Nếu tính trung bình cộng, điểm vận động viên tụt thê thảm còn <code>7,04</code> (mất luôn huy chương!), trong khi xếp thứ tự <code>[1,0; 8,4; <strong>8,5</strong>; 8,6; 8,7]</code> rồi lấy trung vị <code>8,5</code> sẽ bỏ qua hoàn toàn sai sót đó với <strong>0% sai lệch</strong>! Tuyệt hơn nữa: cửa sổ kích thước <code>N</code> triệt tiêu tuyệt đối tới <strong><code>floor(N / 2)</code> gai liên tiếp</strong> (1 gai với Median-3; tối đa 2 gai liên tiếp với Median-5) — VÀ khi có bước nhảy <em>thật</em> (robot đột ngột thấy tường chắn trước mặt), Median-5 bám kịp mức mới sau <code>ceil(N / 2) = 3</code> mẫu mới (trễ <code>floor(N / 2) = 2</code> mẫu so với mẫu đầu tiên của bước nhảy) mà không hề làm nhòe sườn nhảy!</p>

<h4>3.1 Bên trong chip: hàm <code>median3()</code> tối đa 3 phép so sánh và sắp xếp chèn trên mảng tạm cho <code>Median-5</code></h4>
<p>Đừng bao giờ gọi hàm thư viện chuẩn <code>qsort()</code> trong vòng lấy mẫu của vi điều khiển chỉ để xếp 3 hay 5 số nguyên — <code>qsort()</code> tốn chi phí con trỏ hàm, chiếm stack đệ quy và phình dung lượng Flash. Với <code>N = 3</code>, chỉ cần đúng <strong>tối đa 3 phép so sánh và 0 vòng lặp</strong> là tìm ra ngay số ở giữa! Với <code>N = 5</code>, chép 5 phần tử sang mảng tạm nhỏ 10 byte ngay trên ngăn xếp <code>tmp[5]</code> rồi chạy 6 dòng <strong>sắp xếp chèn (<em>insertion sort</em>)</strong> sẽ xong trong vài micro-giây mà không đụng tới heap:</p>
<pre><code class="language-c">// Median-3 sieu nhanh (toi da 3 phep so sanh, 0 vong lap) + Median-5 giu dung thu tu thoi gian
// Trich tu chay/emb-8-2-loc-so/03-trung-vi-va-ket-hop.c
static int16_t median3(int16_t a, int16_t b, int16_t c) {
    if (a &gt; b) { int16_t t = a; a = b; b = t; }
    if (b &gt; c) { int16_t t = b; b = c; c = t; }
    if (a &gt; b) { int16_t t = a; a = b; b = t; }
    return b;
}

typedef struct {
    int16_t ring[5]; // LUON giu nguyen thu tu thoi gian tai day!
    uint8_t head;
    uint8_t count;
} Median5Filter;

static int16_t med5_update(Median5Filter *f, int16_t x) {
    f-&gt;ring[f-&gt;head] = x;
    f-&gt;head = (uint8_t)((f-&gt;head + 1u) % 5u);
    if (f-&gt;count &lt; 5u) f-&gt;count++;

    // Chep sang mang tam tren stack truoc khi sap xep — KHONG sap xep truc tiep f-&gt;ring!
    int16_t tmp[5];
    for (uint8_t i = 0; i &lt; f-&gt;count; i++) tmp[i] = f-&gt;ring[i];
    for (uint8_t i = 1; i &lt; f-&gt;count; i++) {
        int16_t key = tmp[i];
        int j = (int)i - 1;
        while (j &gt;= 0 &amp;&amp; tmp[j] &gt; key) { tmp[j + 1] = tmp[j]; j--; }
        tmp[j + 1] = key;
    }
    return tmp[f-&gt;count / 2u];
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sắp xếp trực tiếp lên mảng bộ đệm vòng (<em>in-place sort</em>)!</strong> Một lỗi cực hay gặp là chạy sắp xếp trực tiếp lên <code>f-&gt;ring</code> để tiếc 10 byte RAM ngăn xếp. Ngay giây phút bạn sắp xếp <code>f-&gt;ring</code> tại chỗ, bạn phá nát lịch sử thời gian: một gai <code>1023</code> bị đẩy tụt xuống ô cuối <code>[4]</code>, thế là khi <code>head</code> quay về <code>0, 1, 2</code>, nó ghi đè mất các mẫu mới hợp lệ còn cái gai cũ rích vẫn nằm lì ở cuối mảng! Luôn giữ nguyên thứ tự đến trong <code>ring[]</code> và chỉ sắp xếp trên bản sao <code>tmp[]</code>.</p></div>

<h4>3.2 Vì sao phải ghép nối tiếp Median + EMA? (Chứng minh thực nghiệm ở Demo 03)</h4>
<p>Lọc trung vị vô địch khi diệt gai, nhưng lại kém SMA/EMA hơn khi làm dịu nhiễu trắng nền nhẹ (và hơi có bậc thang khi tín hiệu biến thiên chậm). Giải pháp: <strong>mắc nối tiếp hai tầng (<em>cascade filter</em>)!</strong> Tầng 1 là <code>Median-5</code> chặn sạch mọi gai trước khi chúng kịp lọt vào bộ nhớ của EMA; tầng 2 là <code>EMA dấu phẩy tĩnh nhẹ (k = 2, alpha = 1/4)</code> vuốt mượt phần nhiễu nền <code>&plusmn;2 LSB</code> còn lại với độ trễ rất nhỏ.</p>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Chặn biên hợp lý (Plausibility)</span><span class="lz-d">Loại các giá trị ngoài miền vật lý hợp lệ của mạch cảm biến (ví dụ đứt/chập dây ở cầu phân áp nhiệt trở hoặc mã lỗi timeout) và đếm số lần lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Lọc Median-3 / Median-5</span><span class="lz-d">Xoá tức thì các gai EMI hay mất xung siêu âm (tới <code>floor(N/2)</code> gai liên tiếp) với 0% méo tín hiệu.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">EMA dấu phẩy tĩnh</span><span class="lz-d">Làm dịu phần nhiễu trắng còn lại thành đường cong êm bằng 1 dòng dịch bit và 6 byte RAM.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 4</span><span class="lz-t">Hysteresis / Điều khiển</span><span class="lz-d">Tách riêng ngưỡng BẬT/TẮT (ví dụ <code>603 / 597</code>) để relay đóng ngắt dứt khoát ĐÚNG 1 LẦN.</span></div>
</div>

<p><strong>Tầng 1 bằng mã C — Chặn biên hợp lý (5 dòng code):</strong> trước khi đẩy mẫu vào <code>med5_update()</code>, kiểm tra xem giá trị có vượt khỏi miền điện áp vật lý cho phép của mạch hay không (ví dụ cảm biến áp suất công nghiệp <code>0,5–4,5 V</code> hay cầu phân áp nhiệt trở NTC mà đọc <code>&lt; 20</code> hoặc <code>&gt; 1003</code> nghĩa là dây đã chập hoặc đứt):</p>
<pre><code class="language-c">// Tang 1: Chan bien hop ly — giu mau hop le gan nhat va dem so loi phan cung lien tiep
static int16_t plausibility_guard(int16_t x, int16_t lo, int16_t hi,
                                  int16_t *last_good, uint8_t *fault_cnt) {
    if (x &lt; lo || x &gt; hi) {
        if (*fault_cnt &lt; 255u) (*fault_cnt)++; // vao che do an toan neu fault_cnt &gt;= N_MAX
        return *last_good;
    }
    *fault_cnt = 0u;
    *last_good = x;
    return x;
}</code></pre>
<div class="callout warn"><p><strong>Cẩn thận với cảm biến có giá trị thật chạm rail!</strong> Chỉ đặt <code>lo</code> / <code>hi</code> để loại những mã <em>không thể xảy ra về mặt vật lý</em> trong mạch của bạn (như đứt/chập dây nhiệt trở NTC, cảm biến chuẩn <code>0,5–4,5 V</code>, hay mã lỗi timeout <code>0</code> của HC-SR04). Tuyệt đối không loại mù quáng mọi mẫu <code>0</code> hay <code>MAX (1023)</code> trên chiết áp, quang trở (LDR) trong bóng tối, hay cảm biến đầu ra <code>0–5 V</code> chạy sát hai đầu — nếu không bạn sẽ làm hỏng chính các giá trị đo hợp lệ ở sát biên!</p></div>

<p><strong>Demo 03 (chạy thật trên máy của bạn):</strong> <code>chay/emb-8-2-loc-so/03-trung-vi-va-ket-hop.c</code> bơm 24 mẫu có nền <code>500 &plusmn; 3 LSB</code>, một gai dương <code>1023</code> tại <code>n = 5</code>, một gai âm mất sóng <code>0</code> tại <code>n = 11</code> và một bước nhảy <em>thật</em> lên <code>750</code> tại <code>n = 15</code> qua cả 4 bộ lọc cùng lúc:</p>
<div class="out">=== DEMO 03: LOC TRUNG VI (MEDIAN) CHONG GAI &amp; CHUOI KET HOP MEDIAN-5 -&gt; EMA ===

-- A. So sanh truc tiep tren chuoi co gai 1023 (n=5), gai 0 (n=11) va buoc nhay len 750 (n=15) --
   n |  Raw | SMA-8 | EMA(1/8) | Med-5 | Med5+EMA(1/4) | Su kien
  ---+------+-------+----------+-------+---------------+--------------------------
   0 |  501 |   501 |    501   |   501 |       501     | 
   1 |  498 |   500 |    501   |   501 |       501     | 
   2 |  502 |   500 |    501   |   501 |       501     | 
   3 |  499 |   500 |    501   |   501 |       501     | 
   4 |  503 |   501 |    501   |   501 |       501     | 
   5 | 1023 |   588 |    566   |   502 |       501     | &lt;-- GAI DUONG 1023!
   6 |  498 |   575 |    558   |   502 |       502     | 
   7 |  501 |   566 |    551   |   501 |       502     | 
   8 |  499 |   565 |    545   |   501 |       502     | 
   9 |  502 |   566 |    539   |   501 |       502     | 
  10 |  497 |   565 |    534   |   499 |       501     | 
  11 |    0 |   503 |    467   |   499 |       501     | &lt;-- GAI AM 0 (mat song)!
  12 |  503 |   503 |    472   |   499 |       500     | 
  13 |  499 |   437 |    475   |   499 |       500     | 
  14 |  501 |   438 |    479   |   499 |       500     | 
  15 |  751 |   469 |    513   |   501 |       500     | &lt;-- BUOC NHAY THAT -&gt; 750
  16 |  748 |   500 |    542   |   503 |       501     | 
  17 |  752 |   531 |    568   |   748 |       563     | Med-5 dat 748 sau 3 mau moi (tre 2)!
  18 |  749 |   563 |    591   |   749 |       610     | 
  19 |  751 |   657 |    611   |   751 |       645     | 
  20 |  748 |   687 |    628   |   749 |       671     | 
  21 |  752 |   719 |    644   |   751 |       691     | 
  22 |  750 |   750 |    657   |   750 |       706     | 
  23 |  749 |   750 |    669   |   750 |       717     | 

-- B. Sai so cuc dai trong vung co 2 gai xung (n=5..14, gia tri that = 500) --
  SMA-8         : lech toi da  88 LSB (bi gai keo lech suot 8 mau!)
  EMA (1/8)     : lech toi da  66 LSB (de lai duoi suy giam dai!)
  Median-5      : lech toi da   2 LSB (TRIET SACH GAI 1023 &amp; 0!)
  Med-5 + EMA   : lech toi da   2 LSB (vua chong gai vua muot nhieu nen!)

-- C. Kiem tra ham median3() &amp; bay sap xep truc tiep bo dem vong --
  median3(501, 1023, 499) = 501 (bo qua gai 1023 chi voi toi da 3 phep so sanh)
  Loi in-place sort: sau khi ghi de o 0, gai 1023 van mac ket tai o [4] = 1023!</div>
<p>Nhìn kỹ các hàng <code>n = 5..14</code> và <code>n = 15..17</code>! Khi gai <code>1023</code> ập xuống ở <code>n = 5</code>, <code>SMA-8</code> vọt ngay lên <code>588</code> (<strong>lệch tới +88 LSB!</strong>) và bị đầu độc suốt tới tận <code>n = 12</code>; <code>EMA(1/8)</code> nhảy lên <code>566</code> (<strong>+66 LSB</strong>) kèm cái đuôi suy giảm rất dài; trong khi đó <code>Median-5</code> và <code>Med5+EMA</code> gần như không nhúc nhích (<strong>sai số tối đa chỉ 2 LSB</strong> qua CẢ HAI cú gai <code>1023</code> lẫn <code>0</code>!). Rồi tới <code>n = 15</code> khi tín hiệu <em>thật sự</em> nhảy lên <code>750</code>, <code>Median-5</code> bắt kịp <code>748</code> ngay ở mẫu mới thứ 3 (<code>n = 17</code>, trễ <code>floor(5/2) = 2</code> mẫu so với mẫu đầu tiên ở <code>n = 15</code>), còn <code>SMA-8</code> cần đủ cả 8 mẫu mới mới chạm <code>750</code> (<code>n = 22</code>, trễ <code>7</code> mẫu so với <code>n = 15</code>) và <code>EMA(1/8)</code> tới <code>n = 23</code> vẫn mới bò lên <code>669</code>!</p>
<p><strong>Góc bảo mật &amp; độ tin cậy (giả mạo xung &amp; nhiễu điện từ EMI):</strong> trên thiết bị IoT thật (khoá cửa thông minh, cảm biến báo động, xe tự lái mini), kẻ xấu hoặc máy công nghiệp kế bên có thể phát xung siêu âm giả, chớp hồng ngoại hoặc xung nhiễu điện từ ngắn để kích hoạt sự kiện giả. Một phép so sánh ngưỡng thô sẽ sập bẫy ngay ở mẫu đầu tiên. Ghép <strong>kiểm tra miền hợp lý + Median-5 + bộ đếm lỗi liên tiếp</strong> giúp chặn đứng xung giả trước khi nó kịp mở khoá cửa, hú còi báo động hay làm lật vòng điều khiển.</p>

<h3>4. Diệt bệnh relay đóng ngắt lạch cạch (Hysteresis) &amp; đáp ứng tần số: SMA so với EMA</h3>
<p>Ngay cả khi tín hiệu đã lọc khá êm, nó vẫn có thể nhích nhẹ <code>&plusmn;1..2 LSB</code>. Nếu bộ điều nhiệt bật quạt ở <code>&gt;= 600</code> và tắt ở <code>&lt; 600</code>, một chuỗi số đã lọc dao động nhẹ <code>599, 600, 599, 600</code> vẫn làm relay đóng ngắt liên tục! Thuốc đặc trị là <strong>trễ đóng ngắt (<em>hysteresis</em> — bộ kích Schmitt bằng phần mềm)</strong>: chỉ BẬT khi vượt ngưỡng trên (<code>603</code>), và chỉ TẮT khi tụt xuống dưới ngưỡng dưới (<code>597</code>). Khoảng đệm <code>6 LSB</code> ở giữa (vùng chết có chủ đích — <em>deadband</em>) đảm bảo relay bật dứt khoát đúng một cái “tách”.</p>
<pre><code class="language-c">// Mau quyet dinh dong/ngat chuan cong nghiep (Median-5 -&gt; EMA -&gt; Hysteresis)
static uint8_t relay_with_hysteresis(uint8_t current_state, int16_t filtered_val,
                                     int16_t low_thresh, int16_t high_thresh) {
    if (!current_state &amp;&amp; filtered_val &gt;= high_thresh) return 1u; // BAT relay
    if (current_state &amp;&amp; filtered_val &lt;= low_thresh)  return 0u; // TAT relay
    return current_state; // giu nguyen trang thai trong vung dem!
}</code></pre>
<p><strong>Demo 04 (chạy thật trên máy bằng Node.js):</strong> <code>chay/emb-8-2-loc-so/04-relay-chatter-va-phan-tich-tan-so.mjs</code> mô phỏng cảm biến tăng chậm qua mốc <code>600</code> đúng một lần giữa nhiễu <code>&sigma; = 8 LSB</code> + 2 gai xung, đồng thời tính chính xác đáp ứng biên độ theo tần số <code>|H(f)|</code> của <code>SMA-8</code> so với <code>EMA(1/8)</code> ở <code>f_s = 400 Hz</code>:</p>
<pre><code class="language-bash">node chay/emb-8-2-loc-so/04-relay-chatter-va-phan-tich-tan-so.mjs</code></pre>
<div class="out">=== DEMO 04: CHONG RELAY DONG NGAT LACH CACH &amp; DAP UNG TAN SO SMA VS EMA ===

-- A. So lan relay bat/tat sai (chatter) khi tin hieu di qua nguong 600 mot lan duy nhat --
  Chien luoc                           | So lan doi trang thai | Danh gia
  -------------------------------------+-----------------------+------------------------------
  1) Raw (nguong don 600)              |          33           | LOI NANG: relay danh lach cach!
  2) SMA-8 (nguong don 600)            |          15           | Giam nhieu, van bi gai/nhieu nhe
  3) Median-5 + EMA (nguong don 600)   |           3           | Sach gai, gan nguong van co the rung
  4) Median-5 + EMA + Hysteresis +/-3  |           1           | CHUAN CONG NGHIEP: bat DUNG 1 LAN!

-- B. Dap ung tan so |H(f)| cua SMA-8 vs EMA (alpha = 1/8) tai fs = 400 Hz --
  Tan so f | |H_SMA8(f)| (%) | SMA-8 (dB) | |H_EMA(f)| (%) | EMA (dB)  | Nhan xet
     1 Hz  |      99.9%      |     -0.0   |      99.3%     |    -0.1   | 
     5 Hz  |      98.4%      |     -0.1   |      86.2%     |    -1.3   | 
    10 Hz  |      93.6%      |     -0.6   |      64.8%     |    -3.8   | 
    25 Hz  |      64.1%      |     -3.9   |      32.4%     |    -9.8   | 
    50 Hz  |       0.0%      |    -inf    |      17.2%     |   -15.3   | SMA-8 triet 0% tai 50 Hz!
    75 Hz  |      22.5%      |    -13.0   |      11.9%     |   -18.5   | 
   100 Hz  |       0.0%      |    -inf    |       9.4%     |   -20.5   | SMA-8 triet 0% tai hai 100 Hz!
   150 Hz  |       0.0%      |    -inf    |       7.2%     |   -22.8   | 
   200 Hz  |       0.0%      |    -inf    |       6.7%     |   -23.5   | Tan so Nyquist (fs/2)</div>
<p>Phần A và Phần B giúp bạn nhìn xuyên thấu bộ lọc số! Ở Phần A, ngưỡng đơn trên số thô làm relay đóng ngắt tới <strong>33 lần</strong> cho một lần vượt ngưỡng duy nhất; <code>SMA-8</code> giảm xuống 15; <code>Median-5 + EMA</code> giảm còn 3; thêm hysteresis <code>&plusmn;3 LSB</code> đưa kết quả về đúng chuẩn: <strong>bật sạch sẽ đúng 1 lần</strong>. Ở Phần B, để ý sự đánh đổi thú vị trên miền tần số: <code>SMA-8</code> giữ tín hiệu chậm <code>0–10 Hz</code> phẳng hơn (<code>93,6%</code> ở 10 Hz so với <code>64,8%</code> của EMA) và tạo các hõm triệt sâu <code>0,0%</code> tại <code>50, 100, 150, 200 Hz</code> — <em>nhưng</em> lại nảy ngược lên một búp phụ (<em>sidelobe</em>) tới <code>22,5%</code> ở <code>75 Hz</code>! Ngược lại, <code>EMA</code> không triệt tuyệt đối 0% ở 50 Hz nhưng giảm đều đơn điệu ở mọi tần số cao mà không có búp phụ.</p>

<h3>5. Bảng chọn nhanh: bài toán nào dùng bộ lọc số nào?</h3>
<table>
<thead><tr><th>Bộ lọc</th><th>Mạnh nhất với</th><th>RAM / kênh</th><th>CPU (chip không FPU)</th><th>Chống gai xung</th><th>Triệt 50 Hz?</th><th>Ứng dụng hay gặp</th></tr></thead>
<tbody>
<tr><td><strong>SMA (Bộ đệm vòng)</strong></td><td>Nhiễu trắng &amp; nhiễu tuần hoàn biết trước</td><td><code>2&times;N + 6..8</code> B (<code>N</code> cố định; <code>2&times;MAX_N</code> nếu tái sử dụng)</td><td>Rất nhanh <code>O(1)</code> (<code>N = 2^k</code> + <code>&gt;&gt; shift</code>)</td><td>Kém (bị kéo lệch suốt <code>N</code> mẫu)</td><td><strong>Có</strong> (chỉnh <code>N/f_s = 20 ms</code>)</td><td>ADC cắm điện lưới, cân điện tử, đo nhiệt độ</td></tr>
<tr><td><strong>EMA dấu phẩy động</strong></td><td>Nhiễu nền chung (ESP32 / Cortex-M4F)</td><td><code>4–5</code> B</td><td>Chậm trên AVR; nhanh trên MCU có FPU</td><td>Kém (đuôi suy giảm dài)</td><td>Không (giảm đều)</td><td>Thử nghiệm nhanh, dashboard ESP32/STM32F4</td></tr>
<tr><td><strong>EMA dấu phẩy tĩnh</strong></td><td>Nhiễu nền trên MCU ít RAM/CPU</td><td><code>6</code> B</td><td><strong>Siêu nhanh</strong> (dịch bit + cộng)</td><td>Kém (đuôi suy giảm dài)</td><td>Không (giảm đều)</td><td>Arduino UNO, ATtiny, cảm biến chạy pin nhiều kênh</td></tr>
<tr><td><strong>Median (3 hoặc 5)</strong></td><td>Gai xung / nhiễu đột biến + giữ sườn sắc</td><td><code>2&times;N + 2</code> B + mảng tạm stack</td><td>Nhanh với <code>N = 3..5</code></td><td><strong>Tuyệt đối</strong> (tới <code>floor(N/2)</code> gai)</td><td>Không</td><td>Siêu âm HC-SR04, cảm biến hồng ngoại, cảm ứng</td></tr>
<tr><td><strong>Median-5 &rarr; EMA tĩnh</strong></td><td>Nhiễu thực tế hỗn hợp (gai + nhiễu nền)</td><td><code>~18</code> B</td><td>Nhanh (thuần số nguyên)</td><td><strong>Tuyệt đối</strong> + nền êm mượt</td><td>Một phần (thêm SMA nếu 50 Hz lớn)</td><td>Robot, drone, nhà thông minh, node IoT công nghiệp</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra phần cứng &amp; Nyquist trước (Bài 8.1)</div><div class="lz-nsub">Gắn tụ lọc nguồn 100 nF, chốt đúng <code>Vref</code>, lắp mạch lọc RC chống gập tần trước chân ADC. Đừng mong phần mềm chữa được aliasing.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có gai đột biến đơn lẻ không?</div><div class="lz-nsub">Có (HC-SR04, gần relay/động cơ) &rarr; đặt ngay <strong>Median-3</strong> hoặc <strong>Median-5</strong> ở đầu chuỗi xử lý!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhiễu điện lưới 50 Hz là kẻ thù số 1?</div><div class="lz-nsub">Có &rarr; lấy mẫu ở bội số của 50 Hz (ví dụ <code>400 Hz</code>) rồi dùng <strong>SMA</strong> phủ đúng <code>20 ms</code> (<code>N = 8</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần gọn RAM/CPU cho nhiều kênh?</div><div class="lz-nsub">Dùng <strong>EMA dấu phẩy tĩnh</strong> (6 byte/kênh, cập nhật 1 dòng dịch bit) — và thêm <strong>Hysteresis</strong> trước khi đóng relay hay báo động!</div></div></div>
</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn có thể nhìn tận mắt cả bốn bộ lọc phản ứng trực tiếp — và bấm một nút để bơm gai nhiễu ngay lập tức — trên <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (chạy dự án mới không cần đăng nhập). Sau này khi mượn bộ kit Arduino UNO ở thư viện FPTU, đúng sơ đồ dây và đoạn mã này chạy y hệt trên phần cứng thật.</p>

<table>
<thead><tr><th>Linh kiện (nhấn dấu <code>+</code> trên Wokwi)</th><th>Chân linh kiện</th><th>Nối vào Arduino UNO</th><th>Vai trò trong mạch</th></tr></thead>
<tbody>
<tr><td>Chiết áp — Potentiometer (<code>pot1</code>)</td><td><code>VCC</code> / <code>SIG</code> / <code>GND</code></td><td><code>5V</code> / <code>A0</code> / <code>GND</code></td><td>Giả lập điện áp cảm biến tương tự (xoay chậm hoặc xoay gấp)</td></tr>
<tr><td>Nút bấm — Pushbutton (<code>btn1</code>)</td><td><code>1.l</code> &amp; <code>2.r</code> (hai chân chéo nhau)</td><td><code>D2</code> &amp; <code>GND</code></td><td>Nhấn một nhịp để bơm <strong>gai nhiễu +400 ADC</strong> theo ý muốn!</td></tr>
<tr><td>LED + điện trở 220 &Omega; (tuỳ chọn)</td><td>Anode &rarr; 220 &Omega; &rarr; chân; Cathode &rarr; <code>GND</code></td><td><code>D13</code> (hoặc nhìn ngay LED <code>L</code> trên board)</td><td>Bật gọn khi <code>Med5+EMA &gt;= 603</code>, tắt khi <code>&lt;= 597</code> (hysteresis)</td></tr>
</tbody>
</table>

<p>Dán đoạn mã sau vào tệp <code>sketch.ino</code> của Wokwi (đoạn này chạy trên Wokwi/board Arduino UNO thật — các hàm lọc chính là thuật toán C thuần đã kiểm chứng ở Demo 01–03 ở trên). <em>Lưu ý phạm vi:</em> sketch này cố ý lấy mẫu ở <code>20 Hz</code> (mỗi <code>50 ms</code> bằng <code>millis()</code>) để bạn dễ nhìn từng dòng trên Serial Monitor khi thử <strong>làm mượt nhiễu nền, chặn gai nút bấm và hysteresis</strong> — nó <em>không</em> minh hoạ triệt nhiễu điện lưới 50 Hz (ở <code>20 Hz</code>, tần số Nyquist chỉ có <code>10 Hz</code> nên nhiễu 50 Hz thật sẽ bị gập tần thẳng về DC; muốn triệt 50 Hz trên mạch thật phải chạy timer phần cứng ở <code>400 Hz</code> như §1.2):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO — Phong thi nghiem loc so truc tiep: Raw vs SMA-8 vs EMA tinh vs Median-5 + EMA
// Noi day: Chiet ap -&gt; A0 (5V, GND) | Nut bam -&gt; D2 &amp; GND (bom gai +400!)
// LED co san tren chan D13 bat/tat co Hysteresis (BAT &gt;= 603, TAT &lt;= 597)

#include &lt;stdint.h&gt;

const uint8_t PIN_POT   = A0;
const uint8_t PIN_SPIKE = 2;
const uint8_t PIN_LED   = 13;

// --- 1) Bo dem vong SMA-8 O(1) ---
struct Sma8 {
  int16_t buf[8];
  int32_t sum;
  uint8_t head, count;
};

int16_t sma8_update(Sma8 *f, int16_t x) {
  if (f-&gt;count &lt; 8u) {
    f-&gt;buf[f-&gt;head] = x;
    f-&gt;sum += x;
    f-&gt;head = (f-&gt;head + 1u) &amp; 7u;
    f-&gt;count++;
    return (int16_t)((f-&gt;sum + (f-&gt;count / 2)) / f-&gt;count);
  }
  f-&gt;sum -= f-&gt;buf[f-&gt;head];
  f-&gt;buf[f-&gt;head] = x;
  f-&gt;sum += x;
  f-&gt;head = (f-&gt;head + 1u) &amp; 7u;
  return (int16_t)((f-&gt;sum + 4) &gt;&gt; 3);
}

// --- 2) EMA dau phay tinh (alpha = 1 / 2^shift, khong dung float!) ---
struct EmaFixed {
  int32_t scaled;
  uint8_t shift;
  uint8_t init;
};

int16_t ema_update(EmaFixed *f, int16_t x) {
  if (!f-&gt;init) {
    f-&gt;scaled = (int32_t)x &lt;&lt; f-&gt;shift;
    f-&gt;init = 1u;
    return x;
  }
  f-&gt;scaled = f-&gt;scaled - (f-&gt;scaled &gt;&gt; f-&gt;shift) + (int32_t)x;
  return (int16_t)((f-&gt;scaled + (1 &lt;&lt; (f-&gt;shift - 1u))) &gt;&gt; f-&gt;shift);
}

// --- 3) Median-5 giu thu tu thoi gian (chep sang mang tam tmp[5] truoc khi sap xep!) ---
struct Median5 {
  int16_t ring[5];
  uint8_t head, count;
};

int16_t med5_update(Median5 *f, int16_t x) {
  f-&gt;ring[f-&gt;head] = x;
  f-&gt;head = (f-&gt;head + 1u) % 5u;
  if (f-&gt;count &lt; 5u) f-&gt;count++;
  int16_t tmp[5];
  for (uint8_t i = 0; i &lt; f-&gt;count; i++) tmp[i] = f-&gt;ring[i];
  for (uint8_t i = 1; i &lt; f-&gt;count; i++) {
    int16_t key = tmp[i];
    int j = (int)i - 1;
    while (j &gt;= 0 &amp;&amp; tmp[j] &gt; key) { tmp[j + 1] = tmp[j]; j--; }
    tmp[j + 1] = key;
  }
  return tmp[f-&gt;count / 2u];
}

Sma8     f_sma   = {{0}, 0, 0, 0};
EmaFixed f_ema   = {0, 3, 0}; // alpha = 1/8
Median5  f_med   = {{0}, 0, 0};
EmaFixed f_combo = {0, 2, 0}; // alpha = 1/4 sau tang Median-5

uint8_t  led_state = 0;
uint32_t last_ms   = 0;
uint8_t  spike_latched = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_SPIKE, INPUT_PULLUP);
  pinMode(PIN_LED, OUTPUT);
  Serial.println("Raw SMA8 EMA8 Med5 Med5_EMA");
}

void loop() {
  // Nhip lay mau co dinh 50 ms (20 Hz) bang millis() — khong dung delay()!
  uint32_t now = millis();
  if (now - last_ms &lt; 50UL) return;
  last_ms = now;

  int16_t base = (int16_t)analogRead(PIN_POT);
  // Them nhieu nen gia lap +/-4 LSB giong breadboard that de thay ro tac dung loc tren Wokwi
  int16_t jitter = (int16_t)random(-4, 5);
  int16_t raw = base + jitter;

  // Bom DUNG 1 mau gai +400 moi lan ban bam nut tren chan D2
  if (digitalRead(PIN_SPIKE) == LOW) {
    if (!spike_latched) {
      raw += 400;
      spike_latched = 1;
    }
  } else {
    spike_latched = 0;
  }
  if (raw &lt; 0) raw = 0;
  if (raw &gt; 1023) raw = 1023;

  int16_t y_sma   = sma8_update(&amp;f_sma, raw);
  int16_t y_ema   = ema_update(&amp;f_ema, raw);
  int16_t y_med   = med5_update(&amp;f_med, raw);
  int16_t y_combo = ema_update(&amp;f_combo, y_med);

  // Hysteresis chong nhap nhay LED/relay (BAT &gt;= 603, TAT &lt;= 597)
  if (!led_state &amp;&amp; y_combo &gt;= 603) led_state = 1;
  else if (led_state &amp;&amp; y_combo &lt;= 597) led_state = 0;
  digitalWrite(PIN_LED, led_state ? HIGH : LOW);

  Serial.print(raw);     Serial.print(' ');
  Serial.print(y_sma);   Serial.print(' ');
  Serial.print(y_ema);   Serial.print(' ');
  Serial.print(y_med);   Serial.print(' ');
  Serial.println(y_combo);
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> (1) Khi đặt chiết áp ở khoảng giữa (<code>~500</code>), cột <code>Raw</code> nhảy quanh <code>&plusmn;4</code> còn <code>SMA8</code>, <code>EMA8</code> và <code>Med5_EMA</code> đứng rất êm trong khoảng <code>&plusmn;1</code>. (2) Bấm nút trên chân <code>D2</code> một cái: <code>Raw</code> vọt lên <code>~900</code>, <code>SMA8</code> nhảy tăng <code>+50</code> và bị lệch suốt 8 dòng liên tiếp, <code>EMA8</code> cũng nhảy <code>+50</code> rồi tụt chậm dần, nhưng <strong><code>Med5</code> và <code>Med5_EMA</code> không hề suy suyển — và đèn cảnh báo <code>D13</code> vẫn TẮT hoàn toàn</strong>! (3) Giờ vặn chiết áp từ từ vượt qua <code>603</code>: đèn <code>D13</code> bật dứt khoát một lần, vẫn sáng dù bạn vặn nhích nhẹ về <code>600</code>, và chỉ tắt khi hạ xuống dưới <code>597</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Viết module lọc C thuần kèm unit test chạy trên máy tính (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>):</strong> các đội firmware chuyên nghiệp tách <code>sma_update()</code>, <code>ema_fixed_update()</code>, <code>med5_update()</code> vào tệp độc lập phần cứng (<code>dsp_filter.h/.c</code>) với trạng thái gói trong <code>struct</code> (không biến toàn cục), rồi chạy test tự động trên CI kiểm tra tràn số, khởi động, diệt gai và thời gian đáp ứng trước khi nạp lên board.</li>
<li><strong>Lấy mẫu bằng timer phần cứng + DMA (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>):</strong> vì tần số cắt <code>f_c</code> của EMA lẫn điểm triệt 50 Hz của SMA phụ thuộc trực tiếp vào nhịp đều <code>T_s</code>, sản phẩm thật không bao giờ để nhịp lọc trôi theo <code>loop()</code> mà kích ADC bằng timer phần cứng (hoặc bộ đệm đôi DMA) ở tần số chuẩn xác.</li>
<li><strong>Sửa phần cứng trước, lọc phần mềm sau:</strong> trước khi tăng độ lọc làm chậm vòng điều khiển, kỹ sư phần cứng soi dây cảm biến bằng máy hiện sóng (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>), bổ sung tụ lọc nguồn, rút gọn vòng mass và lắp mạch lọc RC chống gập tần.</li>
<li><strong>Ghi song song dữ liệu thô và dữ liệu lọc khi chạy thử hiện trường:</strong> lúc mới đưa thiết bị IoT kết nối backend (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">bài 13.2</a>), đội ngũ thường bật chế độ debug gửi cả số thô lẫn số đã lọc để đo biên độ nhiễu và tần suất gai ngoài đời thật trước khi chốt cứng hằng số lọc cho bản thương mại.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“So sánh trung bình trượt (SMA) và trung bình trượt hàm mũ (EMA) trên vi điều khiển tài nguyên hạn chế.”</strong><br><em>Trả lời ngắn:</em> SMA <code>N</code> mẫu cần <code>2&times;N</code> byte RAM cho bộ đệm vòng, đánh trọng số đều cho <code>N</code> mẫu gần nhất, ổn định dứt điểm sau đúng <code>N</code> mẫu và có thể triệt tuyệt đối tần số nhiễu tuần hoàn như 50 Hz khi chọn <code>N / f_s = 20 ms</code>. EMA chỉ tốn đúng một biến trạng thái (~6 byte dạng dấu phẩy tĩnh), ưu tiên mẫu mới hơn, tương đương mạch lọc thông thấp RC bậc 1 và cập nhật chỉ bằng một dòng dịch bit — cực hợp khi ít RAM mà phải lọc nhiều kênh.</li>
<li><strong>“Một bạn mới viết EMA số nguyên <code>y += (x - y) &gt;&gt; 3;</code> để tránh <code>float</code>, nhưng khi cảm biến tăng lên thì số đọc cứ dừng cách giá trị thật 6 đơn vị không nhích lên nữa. Vì sao, phép <code>&gt;&gt; 3</code> khác gì <code>/ 8</code> lúc tín hiệu đi xuống, và sửa thế nào?”</strong><br><em>Trả lời ngắn:</em> Dính vùng chết cắt cụt số nguyên (<em>truncation dead-zone</em>)! Khi tín hiệu đi lên và <code>0 &lt; x - y &lt; 8</code>, biểu thức <code>(x - y) &gt;&gt; 3</code> bằng <code>0</code>, làm <code>y</code> kẹt cứng cách giá trị thật tới <code>2^k - 1 = 7 LSB</code>. Điểm tinh tế rất dễ bị hỏi xoáy: trên CPU bù hai dùng dịch phải số học, số âm được làm tròn xuống <code>&minus;&infin;</code> (<code>(-5) &gt;&gt; 3 == -1</code>), nên bản <code>&gt;&gt; 3</code> chỉ kẹt lúc tín hiệu đi <em>lên</em> còn đi <em>xuống</em> vẫn tụt từng bước <code>-1</code> tới đích (dù dịch phải số âm trong chuẩn C là <em>implementation-defined</em>!); ngược lại, phép chia <code>(x - y) / 8</code> cắt về 0 nên kẹt <em>đối xứng cả hai chiều</em> hễ <code>|x - y| &lt; 8</code>. Cách sửa triệt để cho cả hai: lưu trạng thái phóng đại lên <code>2^k</code> lần (<code>state_scaled = state_scaled - (state_scaled &gt;&gt; 3) + x;</code>) rồi chỉ dịch phải kèm làm tròn (<code>(state_scaled + 4) &gt;&gt; 3</code>) khi đọc ngõ ra.</li>
<li><strong>“Cảm biến siêu âm HC-SR04 thỉnh thoảng bắn ra một mẫu <code>0</code> hoặc <code>400 cm</code> khi động cơ đóng mở. Bạn chọn bộ lọc nào và cần tránh lỗi cài đặt nào?”</strong><br><em>Trả lời ngắn:</em> Đặt <strong>Median-3</strong> hoặc <strong>Median-5</strong> ở đầu (có thể nối thêm EMA nhẹ phía sau để làm êm nhiễu nền). Khác với SMA/EMA, lọc trung vị xoá sạch gai đơn lẻ với sai số bằng 0 mà vẫn bắt kịp bước nhảy thật rất nhanh. Lỗi cần tránh: <em>tuyệt đối không</em> sắp xếp trực tiếp trên mảng bộ đệm vòng — phải giữ thứ tự thời gian trong vòng và chép sang mảng tạm nhỏ trên stack để sắp xếp.</li>
<li><strong>“Làm sao dùng trung bình trượt đơn giản để triệt sạch nhiễu điện lưới 50 Hz mà không cần thiết kế bộ lọc bẫy tần số (notch) IIR phức tạp?”</strong><br><em>Trả lời ngắn:</em> Chọn tần số lấy mẫu <code>f_s</code> và độ dài cửa sổ <code>N</code> sao cho thời gian cửa sổ <code>N / f_s</code> bằng đúng bội nguyên chu kỳ 50 Hz (<code>20 ms</code>) — ví dụ <code>f_s = 400 Hz</code> và <code>N = 8</code>. Vì tổng một sóng sin qua trọn một chu kỳ bằng 0, hàm truyền của SMA có hệ số khuếch đại bằng <code>0</code> (<code>-inf dB</code>) ngay tại 50 Hz và các sóng hài của nó.</li>
</ol>

<h3>Kiến thức liên quan</h3>
<ul>
<li><strong>Kiến thức nền đã ôn trong bài:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">IOT102 5.4 Làm mượt cảm biến</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2 Tụ điện &amp; mạch lọc RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3 Relay &amp; diode dập xung</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Nhị phân &amp; mặt nạ bit</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Sống trong 2 KB RAM</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6 Kiểm thử firmware trên máy tính</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">7.2 Timer phần cứng</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 ADC chuyên sâu (Nyquist &amp; aliasing)</a>.</li>
<li><strong>Đi tiếp sang đâu:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3 Hiệu chuẩn cảm biến</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 Tạo ngõ ra tương tự: DAC &amp; PWM + RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">8.5 Lab Chương 8 &amp; Mốc dự án</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">9.2 Cảm biến IMU &amp; bộ lọc bù</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-3-do-khoang-cach">9.3 Đo khoảng cách siêu âm &amp; ToF</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 ADC + DMA</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-16-1-pid">16.1 Điều khiển PID</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Kiểm chứng triệt 50 Hz qua 2 chu kỳ và tràn <code>int16_t</code> trên ESP32 ở Demo 01:</strong> mở <code>chay/emb-8-2-loc-so/01-bo-dem-vong-sma.c</code>. Ở Phần C, thêm <code>16</code> vào mảng <code>hum_ns[]</code> (<code>N = 16</code> phủ đúng <code>40,0 ms = 2</code> chu kỳ 50 Hz). Ở Phần D, thử ADC 12 bit của ESP32 bằng cách đổi số vòng lặp từ <code>33</code> sang <code>9</code> và giá trị mẫu từ <code>1023</code> sang <code>4095</code> (đổi luôn phép chia sang <code>/ 9</code>). Biên dịch và chạy lại.</li>
<li><strong>Đo vùng chết sâu hơn tại <code>k = 4</code> ở Demo 02:</strong> mở <code>chay/emb-8-2-loc-so/02-ema-so-nguyen-fixed-point.c</code>. Ở Phần B (<code>200 &rarr; 600</code>), đổi <code>alpha</code> từ <code>1/8</code> sang <code>1/16</code>: sửa thành <code>0.0625</code> cho <code>y_flt</code>, <code>/ 16</code> cho <code>y_naive</code>, và <code>ema_fixed_init(&amp;f_fix, 4)</code> cho <code>f_fix</code>. Biên dịch lại và so sánh tại bước <code>80</code>.</li>
<li><strong>Tìm đúng điểm gãy của Median-5 ở Demo 03:</strong> mở <code>chay/emb-8-2-loc-so/03-trung-vi-va-ket-hop.c</code>. Đầu tiên tạo <strong>2 gai liên tiếp</strong> bằng cách sửa <code>raw[6]</code> từ <code>498</code> thành <code>1023</code>, biên dịch và xem sai số cực đại của <code>Median-5</code>. Sau đó tạo <strong>3 gai liên tiếp</strong> bằng cách sửa thêm <code>raw[7]</code> thành <code>1023</code>, biên dịch và tận mắt thấy vì sao <code>floor(5 / 2) = 2</code> là giới hạn cứng!</li>
<li><strong>Soi búp phụ tần số của SMA và siết ngưỡng hysteresis ở Demo 04:</strong> mở <code>chay/emb-8-2-loc-so/04-relay-chatter-va-phan-tich-tan-so.mjs</code>. Thêm <code>125</code> vào mảng <code>freqs</code> ở Phần B, và thử siết hysteresis ở Phần A từ <code>(597, 603)</code> xuống <code>(599, 601)</code>. Chạy lại bằng <code>node</code>.</li>
<li><strong>Bơm gai trực tiếp trên Wokwi Arduino UNO:</strong> lắp mạch mô phỏng ở trên tại <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, đặt chiết áp quanh <code>500</code>, bấm nút bơm gai trên chân <code>D2</code> và xác nhận trên Serial Monitor rằng <code>SMA8</code> và <code>EMA8</code> bị kéo lên ~50 trong khi <code>Med5</code> và <code>Med5_EMA</code> đứng yên và LED <code>D13</code> vẫn TẮT.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 01 cho thấy <code>N = 16</code> (<code>40,0 ms</code>) cũng đạt biên độ đỉnh-đỉnh <code>0,00 LSB</code> trên nhiễu 50 Hz, còn <code>9 &times; 4095</code> làm tràn <code>int16_t</code> thành <code>-28681</code> (trung bình <code>-3186</code>) so với <code>int32_t = 36855</code> (<code>4095</code>); Demo 02 ở <code>k = 4</code> bước <code>80</code> in <code>Float = 597.71</code>, <code>Fixed-Point = 598</code>, còn <code>Naive = 585 (-15 LSB)</code>; Demo 03 cho thấy sai số cực đại của <code>Median-5</code> vẫn chỉ là <code>3 LSB</code> với 2 gai liên tiếp nhưng nhảy vọt lên <code>523 LSB</code> ở 3 gai liên tiếp; Demo 04 cho thấy tại <code>f = 125 Hz</code>, <code>SMA-8</code> nảy lên búp phụ <code>15,0% (-16,5 dB)</code> so với <code>8,0% (-21,9 dB)</code> của <code>EMA</code> còn hysteresis <code>(599, 601)</code> vẫn bật gọn <code>1</code> lần; và mạch Wokwi UNO của bạn bỏ qua hoàn toàn gai nút bấm ở cột <code>Med5_EMA</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Circular Buffer (Bộ đệm vòng)</span><span class="v">Mảng cố định có chỉ số ghi tự quay về <code>0</code> (bằng <code>&amp; (N-1)</code> khi <code>N = 2^k</code>), giúp tính trung bình trượt trong thời gian <code>O(1)</code> mà không phải dồn mảng.</span></div>
<div class="kv"><span class="k">Simple Moving Average — SMA (Trung bình trượt)</span><span class="v">Trung bình cộng đều của <code>N</code> mẫu gần nhất; giảm nhiễu trắng theo tỷ lệ <code>1/&radic;N</code> và triệt tuyệt đối tần số ở bội của <code>f_s / N</code>.</span></div>
<div class="kv"><span class="k">Group Delay / Phase Lag (Độ trễ nhóm / trễ pha)</span><span class="v">Độ trễ thời gian bộ lọc cộng thêm vào tín hiệu biến thiên (<code>(N-1)/2</code> mẫu với SMA) — cái giá bắt buộc khi đổi lấy độ mượt.</span></div>
<div class="kv"><span class="k">Exponential Moving Average — EMA (Trung bình trượt hàm mũ)</span><span class="v">Bộ lọc thông thấp IIR bậc 1 (<code>y += alpha*(x - y)</code>) chỉ cần 1 biến trạng thái; chính là bản sao số của mạch lọc RC tương tự.</span></div>
<div class="kv"><span class="k">Fixed-Point EMA (EMA dấu phẩy tĩnh)</span><span class="v">Phóng đại biến trạng thái EMA lên <code>2^k</code> lần trong số nguyên để <code>S = S - (S &gt;&gt; k) + x</code> chạy không cần <code>float</code> và không dính vùng chết cắt cụt.</span></div>
<div class="kv"><span class="k">Median Filter (Bộ lọc trung vị)</span><span class="v">Bộ lọc phi tuyến lấy phần tử đứng giữa sau khi sắp xếp cửa sổ trượt, xoá sạch tới <code>floor(N/2)</code> gai liên tiếp mà vẫn giữ sắc sườn nhảy thật.</span></div>
<div class="kv"><span class="k">Cascade Filter (Bộ lọc mắc nối tiếp)</span><span class="v">Đặt tầng Median phía trước tầng EMA để loại bỏ sạch gai ngoại lai trước khi vuốt mượt nhiễu nền ngẫu nhiên.</span></div>
<div class="kv"><span class="k">Hysteresis (Trễ đóng ngắt / vùng đệm)</span><span class="v">Tách riêng ngưỡng trên (BẬT) và ngưỡng dưới (TẮT) nhằm chặn đứng tình trạng relay hoặc cảnh báo nhảy lạch cạch quanh biên ngưỡng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhận diện đúng loại nhiễu trước khi chọn lọc: <strong>SMA/EMA</strong> làm êm nhiễu trắng, <strong>SMA khớp chu kỳ 20 ms</strong> triệt sạch nhiễu điện lưới 50 Hz, còn chỉ có <strong>lọc trung vị (Median)</strong> mới xoá sạch gai đột biến mà không làm nhòe sườn nhảy thật.</li>
<li>Viết trung bình trượt bằng <strong>bộ đệm vòng kích thước luỹ thừa của 2</strong>, tổng chạy <code>int32_t</code> (chống tràn <code>int16_t</code>), lưu thêm <code>shift = log2(N)</code> (hoặc dùng hằng <code>N</code> lúc biên dịch) và xử lý khởi động sạch (<code>count &lt; N</code>) để mọi nhịp ổn định chạy <code>O(1)</code> bằng dịch bit, không cần phép chia phần mềm.</li>
<li>Luôn nhớ <strong>EMA là bản sao số của mạch RC</strong> có tần số cắt phụ thuộc cả <code>alpha</code> lẫn tần số lấy mẫu <code>f_s</code> — vì thế luôn gọi bộ lọc theo nhịp timer cố định và nạp mẫu hợp lệ đầu tiên làm giá trị khởi tạo.</li>
<li>Trên vi điều khiển không có FPU, tránh viết ngây thơ chưa phóng đại kiểu <code>y += (x - y) / 8</code> (kẹt đối xứng cả hai chiều) hay <code>y += (x - y) &gt;&gt; 3</code> (kẹt khi đi lên); hãy phóng đại trạng thái lên <code>2^k</code> (<code>state_scaled = state_scaled - (state_scaled &gt;&gt; k) + x</code>) để hội tụ chuẩn xác không cần <code>float</code>.</li>
<li>Với lọc trung vị (<code>N = 3</code> hoặc <code>5</code>), không gọi <code>qsort()</code> và <strong>không bao giờ sắp xếp trực tiếp trên bộ đệm vòng</strong> — giữ nguyên thứ tự thời gian rồi chép sang mảng tạm nhỏ trên stack để so sánh/sắp xếp chèn.</li>
<li>Trong sản phẩm thật, dập nhiễu từ phần cứng trước rồi ghép chuỗi <strong>Chặn biên &rarr; Median-3/5 &rarr; EMA dấu phẩy tĩnh &rarr; Hysteresis</strong> để relay không rung lạch cạch và dữ liệu gửi lên cloud luôn sạch đẹp.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (không cần đăng nhập)</span><span class="lc-sub">Lắp chiết áp + nút bấm bơm gai ngay trên trình duyệt để quan sát trực tiếp Raw, SMA-8, EMA dấu phẩy tĩnh và Median-5 + EMA phản ứng cạnh nhau.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Tài liệu gốc về tập lệnh AVR (không có lệnh chia phần cứng hay FPU), dung lượng 2 KB SRAM và đặc tính điện/nhiễu của bộ ADC 10 bit.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Arduino Documentation</span><span class="lc-sub">Tra cứu analogRead(), vòng lặp định thời bằng millis(), định dạng Serial Plotter và bài mẫu Smoothing gốc.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn lập trình Espressif ESP-IDF (ESP32)</span><span class="lc-sub">Tài liệu chính thức về giảm nhiễu ADC trên ESP32 (lấy mẫu nhiều lần, tụ bypass) và chế độ đọc ADC liên tục bằng DMA giữ nhịp lấy mẫu chuẩn.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Báo cáo Uỷ ban Điều tra ESA — Ariane 5 Flight 501 (1996)</span><span class="lc-sub">Báo cáo gốc ghi nhận vụ tự huỷ do lỗi tràn số khi chuyển đổi số thực 64 bit sang số nguyên 16 bit trong phần mềm dẫn đường quán tính.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Calibrating sensors|||8.3 — Hiệu chuẩn cảm biến",
      slug: "emb-8-3-hieu-chuan",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ hiệu chuẩn cảm biến trên vi điều khiển: phân biệt độ đúng và độ chụm, bù lệch offset và hệ số gain, hiệu chuẩn hai điểm dạng số nguyên không cần FPU, xử lý cảm biến phi tuyến bằng LUT, hồi quy đa điểm OLS và lưu hệ số vào EEPROM hai khe A/B có CRC-16 chống mất điện.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Sensor calibration</span>
<h2>A rock-steady reading can still be dead wrong — master offset and gain correction, two-point and piecewise calibration, and power-safe EEPROM storage with CRC-16</h2>
<p class="lead">In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a> you tamed noisy sensor jitter until your Serial Plotter line looked calm and smooth. Yet if you place two identical DIY thermometers side by side on a desk and one steadily reads <code>26.2 &deg;C</code> while the real room is <code>25.0 &deg;C</code>, no moving average or EMA on earth can fix that <code>+1.2 &deg;C</code> gap. In this lesson you learn how to bridge the gap between a smooth number and a <em>true</em> number: diagnosing <strong>offset</strong> and <strong>gain</strong> errors, building <strong>float-free two-point calibration</strong> and <strong>piecewise LUT / least-squares</strong> models, and storing calibration coefficients in non-volatile memory with <strong>CRC-16</strong> and <strong>dual-slot A/B ping-pong</strong> protection so a sudden power cut never corrupts your device.</p>

<h3>0. Precision vs. Accuracy — why smoothing cannot fix systematic bias</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">Already introduced in IOT102 lesson 6.4</a> (converting an LM35 voltage to Celsius with the nominal <code>10 mV/&deg;C</code> formula and a quick tip about the 1.1 V reference). Now we step inside real-world hardware tolerance: <em>why does an exact textbook formula still read 1.5–5 &deg;C off on real boards, what is the exact difference between precision and accuracy, and how do real engineering teams calibrate every unit before shipping?</em></p>
<p><strong>Quick refresher so this lesson stands alone.</strong> An analog sensor converts a physical quantity (temperature, weight, moisture, battery voltage) into a voltage, which the microcontroller’s ADC (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>) turns into an integer code (<code>0..1023</code> on Arduino UNO’s 10-bit ADC, <code>0..4095</code> on ESP32’s 12-bit ADC). Every physical part along that signal chain has manufacturing tolerances: the sensor itself, the resistors in a voltage divider or op-amp stage (commonly <code>&plusmn;5%</code> carbon film or <code>&plusmn;1%</code> metal film), and the ADC’s reference voltage <code>Vref</code> (a laptop USB port frequently sits at <code>4.82 V</code> or <code>4.70 V</code> instead of an ideal <code>5.00 V</code>). All those tolerances add up into <strong>systematic error</strong> — a repeatable bias that stays even after you average a thousand samples.</p>
<p><strong>Everyday analogy — the archery target and two broken market scales.</strong></p>
<ul>
<li><strong>Precision (repeatability) vs. Accuracy (trueness):</strong> Imagine firing five arrows at an archery target. If all five arrows land clustered inside a coin-sized circle in the upper-right corner, your shooting has <strong>high precision</strong> (very low spread — what digital filtering in lesson 8.2 gives you) but <strong>low accuracy</strong> (far from the bullseye). <strong>Calibration</strong> is adjusting the sight on your bow so that tight cluster moves straight into the center of the bullseye!</li>
<li><strong>Resolution is NOT accuracy:</strong> A cheap digital scale showing <code>5.423 kg</code> has high <em>resolution</em> (1 gram steps), yet if the true weight is <code>5.000 kg</code>, its <em>accuracy</em> is terrible. Never confuse extra decimal places on a screen with real measurement truth.</li>
<li><strong>Offset error vs. Gain error on a market scale:</strong>
  <ul>
  <li><strong>Offset error (zero-point shift):</strong> An empty mechanical scale already points to <code>+0.3 kg</code> instead of <code>0.0 kg</code>. Every item you weigh — 1 kg, 2 kg, or 5 kg — reads too high by the exact same constant <code>+0.3 kg</code>.</li>
  <li><strong>Gain error (slope / scale-factor error):</strong> The empty scale points to <code>0.0 kg</code>, so it looks fine at zero, yet its internal spring has stretched by 10%. Putting <code>1.0 kg</code> reads <code>0.9 kg</code> (off by <code>-0.1 kg</code>), and putting <code>10.0 kg</code> reads <code>9.0 kg</code> (off by a huge <code>-1.0 kg</code>). The error grows proportionally with the measured value!</li>
  </ul>
</li>
</ul>
<p><strong>Real-life situations &amp; “what if…?”</strong></p>
<ul>
<li><strong>In an IOT102 campus lab:</strong> You borrow an Arduino UNO kit from the library, wire an LM35 or thermistor divider, and copy the textbook formula. The air-conditioned lab is a cool <code>25 &deg;C</code>, yet your Serial Monitor prints <code>27.8 &deg;C</code> while your teammate’s identical sketch prints <code>23.9 &deg;C</code>. Neither of you has a syntax bug — your laptops supply slightly different USB voltages (<code>Vref</code>) and your resistors sit at opposite ends of their 5% tolerance band.</li>
<li><strong>On your IoT backend (<code>cuongthai.com</code>):</strong> Suppose you deploy two ESP32 temperature nodes sending data to your <a href="/courses/nodejs">Node.js</a> + <a href="/courses/postgresql">PostgreSQL</a> dashboard. Sitting side by side on the same desk, Node A logs <code>26.4 &deg;C</code> and Node B logs <code>24.1 &deg;C</code>. Users immediately lose trust in the entire chart. Worse, if you overwrite raw data with badly calibrated numbers, you can never re-compute true history later — mature IoT systems either calibrate properly at the edge or log raw telemetry alongside calibration metadata during bring-up.</li>
<li><strong>What if you ignore a tiny gain error in a safety-critical system?</strong> Look at real aerospace history: in <strong>September 1999</strong>, NASA lost the <strong>Mars Climate Orbiter</strong> spacecraft because ground software delivered thruster impulse in English units (pound-force-seconds) while flight software expected metric units (newton-seconds) — a pure <strong>scale-factor (gain) mismatch of roughly 4.45&times;</strong> (<a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">NASA Mission Page</a>). The spacecraft dipped too low into the Martian atmosphere and burned up. <em>Engineering lesson:</em> always make units explicit in variable names (<code>temp_c100</code>, <code>mv</code>, <code>adc_raw</code>), verify gain/offset against an independent physical reference, and guard calibration values with sanity bounds.</li>
</ul>
<div class="callout warn"><p><strong>Thermal &amp; electrical safety during real-world calibration:</strong> The classic two-point temperature check uses an <strong>ice-water bath (0 &deg;C)</strong> and <strong>boiling water (100 &deg;C at sea level)</strong>. If you ever do this with real hardware outside the simulator: (1) <strong>never dip bare circuit boards, unsealed jumper wires, or a non-waterproof sensor directly into water</strong> — water shorts power rails and corrodes pins; only immerse a sealed stainless-steel probe (such as a waterproof DS18B20 or an NTC sealed inside a dry heat-shrink/glass sleeve); (2) handle boiling water carefully to avoid scalds; and (3) keep low-voltage Arduino/USB circuits completely isolated from any 220 V AC electric kettle wiring.</p></div>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Raw ADC Code</span><span class="lz-d">Discrete integer (<code>0..1023</code>) containing both random noise AND hardware offset/gain errors.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Digital Filter (8.2)</span><span class="lz-d">Median + SMA/EMA removes spikes and random jitter &rarr; improves <strong>Precision</strong> (tight cluster).</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Calibration (8.3)</span><span class="lz-d">Applies <code>gain</code> &amp; <code>offset</code> (or LUT) loaded from CRC-checked EEPROM &rarr; achieves <strong>Accuracy</strong> (hits bullseye).</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Action / Telemetry</span><span class="lz-d">Trustworthy physical units (<code>&deg;C</code>, <code>g</code>, <code>%RH</code>) ready for PID control, relays, or PostgreSQL logs.</span></div>
</div>

<h3>1. Offset and Gain: the linear calibration model and why 1-point calibration fails across a wide range</h3>
<p>For any sensor whose output responds roughly in a straight line over its working range (like an LM35, an amplified RTD/thermocouple, a load-cell weight scale, or a voltage-divider battery monitor), the relationship between the filtered ADC code <code>x</code> and the true physical value <code>y</code> is a straight line:</p>
<p><code>y = m &times; x + b</code> &nbsp;&nbsp;(equivalent form: <code>y = gain &times; (x &minus; offset_raw)</code>)</p>
<ul>
<li><strong><code>b</code> (or <code>offset_raw</code>) — Offset correction:</strong> shifts the entire line up or down to cancel constant zero-point bias (op-amp input offset, tare weight of a scale pan, sensor zero-drift).</li>
<li><strong><code>m</code> (or <code>gain</code>) — Gain (slope) correction:</strong> tilts the line to match the true sensitivity per ADC step, simultaneously absorbing resistor tolerance, amplifier gain error, AND any constant error in <code>Vref</code>!</li>
</ul>
<p><strong>Crucial insight:</strong> Notice that <em>one</em> gain coefficient <code>m</code> corrects the entire analog chain at once — sensor sensitivity, resistor divider ratio, op-amp gain, and static <code>Vref</code> offset — as long as <code>Vref</code> stays reasonably stable after calibration. (If your battery-powered MCU’s <code>Vref</code> drops as the battery drains, first switch to an internal bandgap reference as taught in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>, then calibrate!)</p>

<h4>1.1 Proof in live code: Filtering vs. 1-point vs. 2-point calibration (Demo 01)</h4>
<p>Let us test this on a realistic simulated hardware chain in pure C (<code>chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c</code>): a linear temperature sensor amplified through a <code>5%</code>-tolerance resistor stage (actual gain <code>3.76&times;</code> instead of nominal <code>4.00&times;</code>), a <code>+68 mV</code> zero-point offset, a laptop USB rail sitting at <code>4.82 V</code> instead of <code>5.00 V</code>, and white ADC noise of <code>sigma = 2.0 LSB</code>. Watch what happens to the error at room temperature (<code>25 &deg;C</code>) and across the full <code>0..80 &deg;C</code> range:</p>
<pre><code class="language-c">// Excerpt from chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c
// Example model: real analog chain has gain tolerance, zero offset, USB Vref sag, and noise
static int16_t read_real_sensor_adc(double true_temp_c, double sigma_lsb) {
    const double v_ideal = true_temp_c * 0.010;        // nominal 10 mV/degC
    const double v_real  = 3.76 * v_ideal + 0.068;     // real gain 3.76x (vs 4.00x) + 68 mV offset
    const double vref_real = 4.82;                     // real laptop USB rail (vs 5.00 V)
    double adc_exact = (v_real / vref_real) * 1024.0;
    double noisy = adc_exact + rand_normal() * sigma_lsb;
    int32_t code = (int32_t)llround(noisy);
    if (code &lt; 0) code = 0;
    if (code &gt; 1023) code = 1023;
    return (int16_t)code;
}</code></pre>
<p><strong>Run Demo 01 on your machine:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c -lm
./chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so</code></pre>
<div class="out">=== DEMO 01: DO CHUM (LOC SO) VS DO DUNG (HIEU CHUAN OFFSET + GAIN) ===

-- A. Do tai nhiet do that = 25.00 C (32 mau, nhieu sigma = 2.0 LSB) --
  Chua loc (32 mau)  : dao dong [25.63 .. 26.86] C | do lech chuan = 0.27 C
  Sau loc SMA-32     : gia tri em = 26.16 C | sai so so voi 25.00 C = +1.16 C
  =&gt; Ket luan: Loc so tang DO CHUM (Precision), nhung VAN SAI DEU +1.16 C!

-- B. He so hieu chuan thu duoc (lay trung binh 64 mau/diem chuan) --
  Diem thap (0.0 C)  : ADC trung binh = 14.55
  Diem cao  (80.0 C) : ADC trung binh = 653.48
  1-diem (chi offset): T = T_danh_dinh + (-1.161 C)
  2-diem (gain+off)  : T = 0.125208 * ADC + (-1.8214 C)

-- C. Kiem tra toan dai 0..80 C (moi diem lay trung binh 32 mau) --
  T_that | ADC_tb | Chua HC (loi)    | 1-diem (loi)     | 2-diem (loi)
    0.0 C |   13.8 |  1.68 ( +1.68 C) |  0.52 ( +0.52 C) | -0.10 ( -0.10 C)
   15.0 C |  134.7 | 16.44 ( +1.44 C) | 15.28 ( +0.28 C) | 15.04 ( +0.04 C)
   25.0 C |  214.4 | 26.18 ( +1.18 C) | 25.02 ( +0.02 C) | 25.03 ( +0.03 C)
   40.0 C |  333.8 | 40.75 ( +0.75 C) | 39.59 ( -0.41 C) | 39.97 ( -0.03 C)
   60.0 C |  494.3 | 60.34 ( +0.34 C) | 59.18 ( -0.82 C) | 60.07 ( +0.07 C)
   80.0 C |  653.2 | 79.73 ( -0.27 C) | 78.57 ( -1.43 C) | 79.96 ( -0.04 C)

  Sai so cuc dai   : Chua HC = 1.68 C | 1-diem = 1.43 C | 2-diem = 0.10 C</div>
<p>Look closely at Part C — this single table explains why beginners get fooled in labs every week:</p>
<ul>
<li><strong>After SMA-32 filtering alone (Part A):</strong> the reading stops jumping and looks beautifully smooth at <code>26.16 &deg;C</code>, yet it is still steadily wrong by <code>+1.16 &deg;C</code>. Smoothing cured precision, not accuracy.</li>
<li><strong>1-point calibration (offset only, anchored at 25 &deg;C):</strong> at <code>25 &deg;C</code> it looks spotless (<code>25.02 &deg;C</code>, only <code>+0.02 &deg;C</code> error!), so you celebrate and submit your project. Then your sensor warms up to <code>80 &deg;C</code> or cools to <code>0 &deg;C</code> — and the uncorrected gain mismatch opens up a <code>-1.43 &deg;C</code> error!</li>
<li><strong>2-point calibration (gain + offset):</strong> slashes the worst-case error across the entire <code>0..80 &deg;C</code> range from <code>1.68 &deg;C</code> all the way down to <strong><code>0.10 &deg;C</code></strong> — right near the theoretical 10-bit ADC quantization floor!</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting 1-point “room-temperature” offset calibration across the whole scale.</strong> Subtracting a single constant at <code>25 &deg;C</code> (<code>temp = raw_temp - 1.16</code>) is only valid when the sensor’s gain is already factory-accurate and you only need to zero out a constant offset (such as pressing <em>Tare</em> on a calibrated kitchen scale, or removing static bias on a stationary accelerometer). Whenever resistor tolerances, uncalibrated amplifier gain, or an uncertain <code>Vref</code> are in play, 1-point calibration hides the gain error right at the test point and lets it explode at both ends of the range.</p></div>

<h3>2. Two-point calibration: integer math without an FPU, the close-points trap, and nonlinear sensors</h3>
<p><strong>How two-point calibration works.</strong> You expose your sensor to two known, stable physical references spanning most of your target range: a low reference <code>(x_low, y_low)</code> and a high reference <code>(x_high, y_high)</code>. At each reference point, <strong>wait for the sensor to settle thermally/mechanically and average 32–64 samples</strong> so random noise does not bake into your coefficients. Then any future filtered reading <code>x</code> maps to the calibrated value <code>y</code> via:</p>
<p><code>y = y_low + (x &minus; x_low) &times; (y_high &minus; y_low) / (x_high &minus; x_low)</code></p>
<p><strong>Real-world reference pairs you will actually use:</strong></p>
<ul>
<li><strong>Temperature probe:</strong> stirred crushed ice + water bath (<code>0.0 &deg;C</code>) and boiling water (<code>100.0 &deg;C</code> at standard sea-level pressure, or a verified digital reference thermometer at ~<code>60–80 &deg;C</code> if your sensor cannot survive <code>100 &deg;C</code>).</li>
<li><strong>Load cell / digital scale:</strong> empty pan (<code>0 g</code> = Tare) and a known reference weight (for example a <code>500 g</code> calibration weight or a sealed bottle weighed on an accurate reference scale).</li>
<li><strong>Capacitive soil moisture sensor:</strong> completely dry in air (<code>0%</code>) and submerged up to the line in a cup of water (<code>100%</code>) — notice here <code>x_high &lt; x_low</code> because capacitive sensors output lower ADC values when wet; mathematically the two-point formula still holds for negative slopes, though in integer code you must normalize <code>dx &gt; 0</code> before adding the rounding term so rounding goes in the right direction.</li>
<li><strong>Battery voltage divider:</strong> a regulated lab power supply (or two known voltages measured simultaneously with a trusted multimeter, e.g., <code>3.20 V</code> and <code>4.20 V</code> for a 1S LiPo cell).</li>
</ul>


<h4>2.1 Inside the chip: running two-point calibration in pure integer math (no FPU needed)</h4>
<p>On an 8-bit ATmega328P (Arduino UNO) or an ARM Cortex-M0/M3 without a Floating-Point Unit (FPU), <code>float</code> math pulls in hundreds of bytes of software-emulation code from Flash and takes many more CPU cycles. Instead, store the physical output in <strong>scaled integers</strong> — for example <strong>centi-degrees</strong> (<code>0.01 &deg;C</code>, so <code>25.35 &deg;C</code> is simply the integer <code>2535</code>) or <strong>millivolts</strong> (<code>mV</code>). Watch one critical C detail: multiplying <code>(x - x_low) * (y_high_c100 - y_low_c100)</code> easily reaches <code>1023 &times; 10000 = 10,230,000</code>, which overflows 16-bit <code>int</code> on Arduino UNO (max <code>32,767</code>!). On a 12-bit ESP32 ADC (<code>4095 &times; 10000 &approx; 41 million</code>), that product still fits comfortably inside 32-bit <code>int32_t</code> (max ~2.14 billion); you only need <code>int64_t</code> when using finer scaled units (such as <code>0.001 &deg;C</code>) or 16-to-24-bit ADCs (such as an <strong>HX711</strong> load-cell ADC). Casting intermediate products to <code>int64_t</code>, normalizing <code>dx &gt; 0</code>, and adding half the divisor <code>&plusmn;dx / 2</code> before dividing gives <strong>exact rounded integer results across both positive and negative slopes with zero floating-point overhead</strong>!</p>
<pre><code class="language-c">// Excerpt from chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay.c
// Float-free two-point calibration (output in 0.01 degC = centi-degrees)
typedef struct {
    int32_t x_low;       // averaged ADC code at low reference
    int32_t x_high;      // averaged ADC code at high reference
    int32_t y_low_c100;  // low reference in 0.01 degC (e.g. 0 degC -&gt; 0)
    int32_t y_high_c100; // high reference in 0.01 degC (e.g. 100.00 degC -&gt; 10000)
} TwoPointInt;

static int32_t two_point_apply_c100(const TwoPointInt *cal, int32_t x) {
    int64_t dx = (int64_t)cal-&gt;x_high - (int64_t)cal-&gt;x_low;
    if (dx == 0) return cal-&gt;y_low_c100; // guard against divide-by-zero
    int64_t num = (int64_t)(x - cal-&gt;x_low) * (int64_t)(cal-&gt;y_high_c100 - cal-&gt;y_low_c100);
    if (dx &lt; 0) {                        // normalize negative slope so dx &gt; 0 for rounding
        dx  = -dx;
        num = -num;
    }
    if (num &gt;= 0) num += dx / 2;         // round to nearest integer
    else          num -= dx / 2;
    return cal-&gt;y_low_c100 + (int32_t)(num / dx);
}</code></pre>
<p><em>C syntax note:</em> Writing <code>const TwoPointInt *cal</code> passes a <strong>read-only pointer</strong> to the calibration struct — it copies only a 2-to-4-byte address instead of the whole 16-byte struct, and the keyword <code>const</code> tells the compiler to forbid any accidental modification of the stored calibration parameters inside the read function. Notice also the normalization block <code>if (dx &lt; 0) { dx = -dx; num = -num; }</code>: negating both numerator and denominator keeps the mathematical quotient <code>num / dx</code> identical while guaranteeing <code>dx &gt; 0</code>, so adding or subtracting <code>dx / 2</code> always rounds in the right direction even for negative-slope sensors like capacitive soil moisture!</p>

<h4>2.2 Two classic calibration traps and when to upgrade to LUT or OLS (Demo 02)</h4>
<ul>
<li><strong>Trap A — Choosing two reference points too close together:</strong> Suppose you try to calibrate a <code>0..100 &deg;C</code> thermometer using cold tap water at <code>24 &deg;C</code> and slightly warm water at <code>26 &deg;C</code> (only a <code>2 &deg;C = 16 LSB</code> span). Just <code>&plusmn;1 LSB</code> of quantization error at each point tilts your estimated slope by <code>2 / 16 = 12.5%</code>! When you later extrapolate out to <code>100 &deg;C</code>, that tiny <code>1 LSB</code> error amplifies into a massive <strong><code>-8.33 &deg;C</code> error</strong> (proven live below!). <em>Rule of thumb:</em> space your two reference points across at least <strong>70–80% of your real operating range</strong>, and avoid extrapolating far outside <code>[x_low, x_high]</code>.</li>
<li><strong>Trap B — Forcing a straight line onto a nonlinear sensor:</strong> Many real sensors — <strong>NTC thermistors</strong>, LDR photoresistors, gas sensors (MQ series), and the <strong>ESP32’s 12-bit ADC near 0 V and 3.3 V</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>) — follow a <em>curve</em>, not a straight line. Drawing a straight 2-point line through the endpoints leaves a giant bow-shaped error in the middle. The embedded pro’s weapon is a <strong>Piecewise Linear Lookup Table (LUT)</strong>: store <code>5–17</code> anchor points <code>(adc_i, value_i)</code> in <code>const</code> Flash (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">lesson 6.3</a>) and run the exact same <code>two_point_apply_c100()</code> formula on whichever segment brackets <code>x</code>!</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1-Point (Offset)</span><span class="lz-v">Fixes constant zero shift only (<code>y = x + b</code>). Use for scale Tare or factory-trimmed sensors with fixed gain.</span></div>
<div class="lz-layer"><span class="lz-k">2-Point (Linear)</span><span class="lz-v">Fixes both offset AND gain (<code>y = m&middot;x + b</code>). Needs 2 widely spaced references; ideal for LM35, load cells, voltage dividers.</span></div>
<div class="lz-layer"><span class="lz-k">Multi-Point OLS</span><span class="lz-v">Ordinary Least Squares line fit that minimizes the sum of squared errors across 5–10 noisy reference points (formula &amp; 3-point example in section 3.4). Shrinks single-point measurement errors in factory jigs.</span></div>
<div class="lz-layer"><span class="lz-k">Piecewise LUT</span><span class="lz-v">Connects 5–17 reference knots with straight segments (stored in Flash). Cuts nonlinear NTC / ESP32-ADC curve error dramatically with tiny CPU cost.</span></div>
</div>

<p><strong>Run Demo 02 on your machine:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay.c -lm
./chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay</code></pre>
<div class="out">=== DEMO 02: HIEU CHUAN HAI DIEM, BAY DIEM GAN &amp; CAM BIEN PHI TUYEN ===

-- A. So sanh Float vs So nguyen int32_t (khong can FPU, don vi 0.01 C) --
  Diem chuan: (ADC=18 -&gt; 0.00 C) va (ADC=826 -&gt; 100.00 C)
  ADC |  Float (C) | Int32 (C) | Chenh lech
   18 |    -0.000  |     0.00  | +0.000 C
  180 |    20.050  |    20.05  | +0.000 C
  220 |    25.000  |    25.00  | +0.000 C
  422 |    50.000  |    50.00  | +0.000 C
  624 |    75.000  |    75.00  | +0.000 C
  826 |   100.000  |   100.00  | +0.000 C

-- B. Bay chon 2 diem chuan qua gan nhau (nhieu chi +/-1 LSB o moi diem) --
  He that: ADC = 8.0 * T + 20.0 (sai so o 2 diem chuan: -1 LSB va +1 LSB)
  T_that | ADC | 2-diem GAN 24-26C (loi) | 2-diem RONG 0-100C (loi)
    0.0 C |  20 |    2.78 (  +2.78 C)     |    0.12 (  +0.12 C)
   25.0 C | 220 |   25.00 (  +0.00 C)     |   25.06 (  +0.06 C)
   50.0 C | 420 |   47.22 (  -2.78 C)     |   50.00 (  +0.00 C)
   80.0 C | 660 |   73.89 (  -6.11 C)     |   79.93 (  -0.07 C)
  100.0 C | 820 |   91.67 (  -8.33 C)     |   99.88 (  -0.12 C)

-- C. Cam bien phi tuyen (cau chia ap NTC B=3950): 2-diem thang vs LUT 5 diem --
  T_that | ADC | 2-diem thang (loi)  | LUT 5-diem (loi)
      0 C | 235 |   0.00 ( +0.00 C)   |   0.00 ( +0.00 C)
     10 C | 339 |  14.42 ( +4.42 C)   |   9.39 ( -0.61 C)
     20 C | 454 |  30.37 (+10.37 C)   |  19.77 ( -0.23 C)
     30 C | 567 |  46.05 (+16.05 C)   |  30.71 ( +0.71 C)
     40 C | 669 |  60.19 (+20.19 C)   |  41.29 ( +1.29 C)
     50 C | 753 |  71.84 (+21.84 C)   |  50.00 ( +0.00 C)
     60 C | 819 |  81.00 (+21.00 C)   |  62.04 ( +2.04 C)
     70 C | 870 |  88.07 (+18.07 C)   |  71.35 ( +1.35 C)
     80 C | 908 |  93.34 (+13.34 C)   |  81.82 ( +1.82 C)
     90 C | 936 |  97.23 ( +7.23 C)   |  92.42 ( +2.42 C)
    100 C | 956 | 100.00 ( +0.00 C)   | 100.00 ( +0.00 C)
  Sai so cuc dai: 2-diem thang = 21.84 C | LUT 5-diem = 2.42 C</div>
<p>Three takeaways jump straight off the terminal:</p>
<ol>
<li><strong>Part A:</strong> Integer centi-degree calibration matches double-precision <code>float</code> to <code>0.000 &deg;C</code> across the entire range — zero FPU required.</li>
<li><strong>Part B:</strong> With the exact same <code>&plusmn;1 LSB</code> measurement noise, calibrating with two close points (<code>24 &deg;C</code> &amp; <code>26 &deg;C</code>) blows up to <strong><code>-8.33 &deg;C</code></strong> at <code>100 &deg;C</code>, whereas spanning the range (<code>0 &deg;C</code> &amp; <code>100 &deg;C</code>) keeps the worst error at just <strong><code>&plusmn;0.12 &deg;C</code></strong> — nearly 70&times; better!</li>
<li><strong>Part C:</strong> On a nonlinear NTC thermistor divider (<code>Beta = 3950</code>), a straight 2-point fit is off by a catastrophic <strong><code>21.84 &deg;C</code></strong> at <code>50 &deg;C</code>! Adding just 3 middle knots (a 5-point LUT occupying only 40 bytes of Flash) slashes worst-case error nearly tenfold to <strong><code>2.42 &deg;C</code></strong> — and in Practice Exercise 2 you will see 9 knots push it below <code>0.8 &deg;C</code>!</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — using Arduino’s <code>map()</code> blindly for sensor calibration.</strong> Many beginners write <code>map(adc, x_low, x_high, 0, 100)</code>. Two hidden hazards lurk inside <code>map()</code>: first, it uses integer truncation (flooring <code>25.99 &deg;C</code> down to <code>25 &deg;C</code> with no rounding and zero fractional digits); second, <code>map()</code> <strong>does NOT clamp</strong> out-of-range values and divides by zero (crashing/garbage) if <code>x_high == x_low</code>! Always write a dedicated, guarded helper like <code>two_point_apply_c100()</code> that checks <code>dx == 0</code>, scales into <code>0.01</code> units (centi-degrees), rounds with <code>&plusmn;dx/2</code>, and optionally clamps physical limits.</p></div>

<h3>3. Storing calibration coefficients in non-volatile memory: beyond <code>EEPROM.put()</code> with CRC-16 and A/B ping-pong slots</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Already introduced in IOT102 lesson 9.1</a> (the ATmega328P’s 1 KB EEPROM, <code>read/write/update/put/get</code>, the 100,000-write endurance limit, and a single magic byte <code>0xA5</code>). Now we ask the production firmware question that IOT102 did not cover: <em>what happens inside the silicon when power fails halfway through writing a <code>float</code> to EEPROM, why does a single magic byte fail completely, and how do commercial products guarantee calibration data survives power cuts, firmware upgrades, and even hostile tampering?</em></p>

<h4>3.1 Inside the chip: EEPROM hardware registers, slow millisecond writes, and ESP32 NVS</h4>
<ul>
<li><strong>Inside ATmega328P (Arduino UNO):</strong> Per the <a href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">Microchip ATmega328P Datasheet</a>, the 1,024 bytes of internal EEPROM live in a separate address space accessed through three I/O registers (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>): <strong><code>EEARH/EEARL</code></strong> (10-bit address), <strong><code>EEDR</code></strong> (data byte), and <strong><code>EECR</code></strong> (control register with master write enable <code>EEMPE</code> and write strobe <code>EEPE</code>). Reading takes just a few CPU cycles, but <strong>writing a single byte charges/discharges a floating-gate transistor cell and takes several milliseconds</strong> — tens of thousands of times slower than SRAM! Writing a 24-byte calibration struct therefore spans dozens of milliseconds one byte at a time.</li>
<li><strong>What if power drops mid-write? (Power-Loss Tearing &amp; Brown-out):</strong> Suppose your old <code>gain</code> was <code>0.128205</code>, the user triggers recalibration to <code>0.130500</code>, and someone accidentally unplugs the USB cable after byte #14 — right in the middle of the 4-byte <code>float</code>! On the next boot, your magic byte <code>0xA5</code> is STILL intact at byte #0, yet bytes 12–13 hold the new value while bytes 14–15 hold the old value, synthesizing a bogus “Frankenstein” float (<code>0.128547</code> in Demo 03 below) that looks completely plausible yet silently ruins every future measurement!</li>
<li><strong>Brown-out risk (even on a single-byte write!):</strong> Worse still, when supply voltage sags gradually below the MCU’s safe operating threshold (a <strong>brown-out</strong>), the CPU can execute corrupted instructions before shutting down and fire stray writes via the <code>EECR</code> write flags — corrupting EEPROM even if you were only writing a single byte. On ATmega328P, always <strong>enable the hardware BOD (Brown-out Detection) fuse</strong> (e.g., <code>2.7 V</code> or <code>4.3 V</code> matching your clock and rail) so the chip forces a clean reset the moment <code>VCC</code> dips, and in firmware <strong>only trigger EEPROM writes when the power rail is confirmed stable</strong>.</li>
<li><strong>On ESP32 &amp; STM32 (no dedicated EEPROM):</strong> The ESP32 has <strong>no physical EEPROM inside the chip</strong>; instead, ESP-IDF’s <strong>NVS (Non-Volatile Storage)</strong> library (and Arduino’s <code>Preferences</code> wrapper) stores key–value pairs in a dedicated partition on external SPI Flash, complete with built-in CRC32 per entry and automatic ring wear-leveling (<a href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">Espressif ESP-IDF Guide</a>). Many STM32 chips similarly emulate EEPROM across two dedicated Flash pages. Understanding the A/B + CRC pattern below teaches you the exact principle powering both AVR EEPROM and Flash-backed NVS!</li>
</ul>


<h4>3.2 The industrial solution: Versioned Struct + CRC-16 + Dual-Slot A/B Ping-Pong</h4>
<p><strong>Everyday analogy — signing two alternating ledgers.</strong> Instead of erasing your only notebook page to write updated numbers (risking losing everything if the lights go out mid-sentence), you keep <strong>two alternating pages: Slot A and Slot B</strong>. Each entry has a <strong>sequence number</strong> (<code>seq = 1, 2, 3...</code>) and a <strong>wax seal (CRC-16 checksum)</strong> computed over every byte of the record. When saving a new calibration, you always write to the <em>older</em> slot while leaving the current valid slot completely untouched. On reboot, firmware reads both slots, verifies each wax seal, and picks the valid slot with the higher <code>seq</code>. If power failed halfway through writing Slot A, its CRC seal fails — and the chip instantly falls back to Slot B without losing a single byte!</p>
<p><strong>What CRC-16 actually computes (and why variants matter):</strong> Under the hood, a <strong>CRC (Cyclic Redundancy Check)</strong> treats the entire byte sequence as one long binary polynomial and calculates the <strong>remainder of modulo-2 polynomial division</strong> (using XOR instead of subtraction) by a fixed generator polynomial — so flipping even a single bit changes the remainder completely. Because many CRC-16 variants exist in the wild (<strong>CRC-16/CCITT-FALSE</strong>, <strong>CRC-16/Modbus</strong>, <strong>CRC-16/XMODEM</strong>, differing in polynomial, initial seed, bit reflection, and final XOR), both sides must agree on the exact same variant: if your PC tool or Node.js backend verifies records produced by this firmware, it must use <strong>CRC-16/CCITT-FALSE</strong> with polynomial <code>0x1021</code> and initial value <code>0xFFFF</code> (no reflection, final XOR <code>0x0000</code>).</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>magic</code> (4 B) + <code>version</code> (2 B)</div><div class="lz-nsub">Distinguishes an initialized slot from factory-blank <code>0xFF</code> memory, and lets newer firmware safely migrate or reset old struct layouts after an OTA update.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>seq</code> (4 B monotonic counter)</div><div class="lz-nsub">Increments on every save (<code>1, 2, 3...</code>) so boot code knows unambiguously whether Slot A or Slot B holds the newest calibration.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Calibration Payload (<code>gain</code>, <code>offset</code>)</div><div class="lz-nsub">Stored with explicit fixed-width types and explicit zeroed padding fields so <code>sizeof(CalibRecord)</code> is deterministic and CRC never hashes random stack garbage.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>crc16</code> (2 B CRC-16/CCITT)</div><div class="lz-nsub">Detects single-bit flips, power-loss tearing halfway through a write, and uninitialized garbage with mathematical rigor far stronger than a simple sum.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Range Guard (Security &amp; Safety Check)</div><div class="lz-nsub">Rejects <code>NaN</code>, <code>Inf</code>, <code>gain = 0</code>, or out-of-spec values both before saving AND after loading — stopping faulty commands or malicious tampering from blinding the sensor.</div></div></div>
</div>

<h4>3.3 Security &amp; integrity angle: what if an attacker tampers with calibration?</h4>
<p>Think like a security engineer: on a connected IoT temperature alarm, smart meter, or battery management unit, suppose firmware exposes a Serial or MQTT command like <code>CAL SET &lt;gain&gt; &lt;offset&gt;</code> without authentication or bounds checking. An attacker (or a corrupted cloud packet) who sends <code>gain = 0.0, offset = 25.0</code> permanently freezes the sensor at a calm <code>25.0 &deg;C</code> even while the equipment catches fire! Defend in three layers: (1) require physical presence (holding a hardware button at boot) or authenticated TLS/signed commands (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">lesson 14.2</a>) to enter calibration mode; (2) enforce strict physical <strong>Range Guards</strong> (<code>GAIN_MIN..GAIN_MAX</code>, <code>OFFSET_MIN..OFFSET_MAX</code>, <code>isfinite()</code>) on both write and boot load — these two layers are your primary operational barrier against malicious calibration commands; and (3) on ESP32 production units, enable <strong>both Flash encryption and NVS encryption</strong> (in ESP-IDF, NVS encryption is a separate feature backed by an encrypted <code>nvs_keys</code> partition — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>) so an attacker with physical SPI Flash access cannot read plaintext NVS data, bearing in mind that encryption provides confidentiality rather than replacing authentication. Finally, never mistake a checksum for security: <strong>CRC-16 only guards against accidental bit errors and power-loss tearing</strong> — because the polynomial is public, an attacker who alters <code>gain</code>/<code>offset</code> can trivially recompute a matching CRC-16; to resist deliberate forgery or tampering, authenticate calibration records with an <strong>HMAC</strong> (shared secret key) or a <strong>digital signature</strong>.</p>

<p><strong>Live C simulation of 1 KB EEPROM, CRC-16, A/B ping-pong, power-loss tearing, and Range Guard (Demo 03):</strong></p>
<pre><code class="language-c">// Excerpt from chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab.c
typedef struct {
    uint32_t magic;    // 0x43414C31 ("CAL1")
    uint16_t version;  // schema version (allows safe upgrades)
    uint16_t reserved; // explicit 4-byte alignment padding, always 0
    uint32_t seq;      // strictly increasing revision number
    float    gain;     // slope (degC / LSB)
    float    offset;   // zero offset (degC)
    uint16_t crc16;    // CRC-16/CCITT-FALSE over all preceding bytes
    uint16_t pad;      // explicit trailing padding -&gt; 24 bytes total
} CalibRecord;

static int calib_validate(const CalibRecord *r) {
    if (r-&gt;magic != CALIB_MAGIC) return 0;
    if (r-&gt;version != CALIB_VERSION) return 0;
    uint16_t expected = crc16_ccitt((const uint8_t *)r, offsetof(CalibRecord, crc16));
    if (r-&gt;crc16 != expected) return 0;
    if (!calib_range_ok(r-&gt;gain, r-&gt;offset)) return 0;
    return 1;
}</code></pre>
<p><em>C syntax note:</em> <code>offsetof(CalibRecord, crc16)</code> (from <code>&lt;stddef.h&gt;</code>) returns the exact byte offset of the <code>crc16</code> field inside the struct — here <code>20</code> bytes — so the CRC hashes every data field up to (but excluding) the checksum itself. Always <code>memset(&amp;rec, 0, sizeof(rec))</code> before filling fields so padding bytes are deterministic zeros rather than random leftover bytes on the stack!</p>

<p><strong>Run Demo 03 on your machine:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab.c -lm
./chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab</code></pre>
<div class="out">=== DEMO 03: LUU HIEU CHUAN VAO EEPROM VOI CRC-16 &amp; HAI KHE A/B ===
  Kich thuoc CalibRecord = 24 bytes | Khe A = 0x000 | Khe B = 0x020

  1. Chip moi tinh (toan 0xFF)       -&gt; MAC DINH | Khe=D | seq=0 | gain=0.122070 | off=+0.000 | writes=0
  2. Luu hieu chuan lan 1            -&gt; HOP LE   | Khe=A | seq=1 | gain=0.128205 | off=-1.850 | writes=24
  3. Luu lai cung gia tri (bo qua)   -&gt; HOP LE   | Khe=A | seq=1 | gain=0.128205 | off=-1.850 | writes=24
  4. Hieu chuan lan 2 (sang khe B)   -&gt; HOP LE   | Khe=B | seq=2 | gain=0.127950 | off=-1.720 | writes=48
  5. MAT DIEN giua chung khi ghi A   -&gt; HOP LE   | Khe=B | seq=2 | gain=0.127950 | off=-1.720 | writes=51

  Chi tiet sau cu sap nguon (cat o byte 14 - xe doi float gain):
    Khe A: seq=3, gain=0.128547, crc_luu=0x7D11, crc_tinh=0xFFF5 -&gt; HONG CRC (bi bo qua)
    Khe B: seq=2, gain=0.127950, crc_luu=0x6D34, crc_tinh=0x6D34 -&gt; HOP LE (cuu du lieu!)

  6. Chan du lieu doc hai (gain=0, off=-999): rc=-1 (BI TU CHOI)
  7. Trang thai van an toan          -&gt; HOP LE   | Khe=B | seq=2 | gain=0.127950 | off=-1.720 | writes=51</div>
<p>Pause and appreciate Step 5 in that output — it is pure embedded gold! When power died at byte 14 (splitting the 4-byte <code>float gain</code> right down the middle), Slot A ended up holding <code>gain = 0.128547</code> — a number that is NOT <code>NaN</code> and sits right inside the legal range <code>[0.05..0.50]</code>! A simple <code>0xA5</code> magic check would have silently trusted that torn number forever. Instead, CRC-16 caught the mismatch immediately (<code>0x7D11 != 0xFFF5</code>), threw out torn Slot A, and recovered intact Slot B (<code>seq=2</code>, <code>0.127950</code>) seamlessly. Meanwhile Step 3 proves that skipping unchanged saves burns <code>0</code> extra EEPROM write cycles.</p>

<h4>3.4 Endurance math (Wear Leveling) &amp; Multi-Point OLS in Node.js (Demo 04)</h4>
<p>In real IoT fleets (and when calibrating boards via your <a href="/courses/nodejs">Node.js</a> laptop tool or backend), you face two practical engineering calculations: (1) how long will a <code>100,000</code>-write EEPROM cell last if you write periodically or spread writes across <code>K</code> rotating slots (<strong>wear leveling</strong>), and (2) how do you fit the best straight line through <code>5–6</code> noisy measurements using <strong>Ordinary Least Squares (OLS)</strong> instead of gambling everything on just two endpoints?</p>
<p><strong>How OLS computes <code>y = m&middot;x + b</code> in 3 quick steps:</strong> Given <code>N</code> noisy measurement pairs <code>(x_i, y_i)</code>, OLS finds the straight line that makes the <strong>sum of squared vertical errors</strong> <code>&Sigma;(y_i &minus; (m&middot;x_i + b))&sup2;</code> as small as possible. First average all inputs and outputs to get <code>x&#772;</code> and <code>y&#772;</code>, then compute:<br>
<code>m = &Sigma;(x_i &minus; x&#772;)(y_i &minus; y&#772;) / &Sigma;(x_i &minus; x&#772;)&sup2;</code> &nbsp;&nbsp;and&nbsp;&nbsp; <code>b = y&#772; &minus; m &middot; x&#772;</code>.<br>
<em>Mini 3-point example:</em> Suppose three checkpoints read <code>(0, 0)</code>, <code>(50, 52)</code>, and <code>(100, 98)</code>. Their means are <code>x&#772; = 50</code> and <code>y&#772; = 50</code>. Plugging into the formula gives <code>&Sigma;(x &minus; x&#772;)(y &minus; y&#772;) = (&minus;50)(&minus;50) + (0)(2) + (50)(48) = 4900</code> and <code>&Sigma;(x &minus; x&#772;)&sup2; = (&minus;50)&sup2; + 0&sup2; + 50&sup2; = 5000</code>, so <code>m = 4900 / 5000 = 0.98</code> and <code>b = 50 &minus; 0.98 &times; 50 = 1.00</code> (line <code>y = 0.98&middot;x + 1.00</code>). Its errors at the 3 points are <code>+1, &minus;2, +1</code> (sum of squares <code>= 6</code>), beating a 2-point line through only the endpoints <code>(0, 0)</code> and <code>(100, 98)</code> (<code>y = 0.98&middot;x</code>, which misses the middle point by <code>&minus;3</code> for a sum of squares of <code>9</code>). Run Demo 04 with Node.js to see this exact formula on 6 checkpoints:</p>
<pre><code class="language-bash">node chay/emb-8-3-hieu-chuan/04-phan-tich-tuoi-tho-va-hieu-chuan-mang.mjs</code></pre>
<div class="out">=== DEMO 04: TUOI THO EEPROM (WEAR LEVELING) &amp; HOI QUY DA DIEM (OLS) ===

-- A. Tuoi tho EEPROM 100,000 chu ky ghi theo tan suat &amp; so khe xoay vong --
  Kich ban                           | So khe | Tong lan ghi | Tuoi tho uoc tinh
  Ghi trong loop() 100 Hz (LOI!)     |      1 |       100000 | 16.7 phut
  Ghi moi giay 1 lan (1 khe)         |      1 |       100000 | 1.2 ngay
  Ghi moi phut 1 lan (1 khe)         |      1 |       100000 | 69.4 ngay
  Ghi moi gio 1 lan (1 khe)          |      1 |       100000 | 11.4 nam
  Ghi moi phut 1 lan (16 khe WL)     |     16 |      1600000 | 3.0 nam
  Ghi moi gio 1 lan (16 khe WL)      |     16 |      1600000 | 182.5 nam
  Hieu chuan moi thang (2 khe AB)    |      2 |       200000 | 16427.1 nam

-- B. Hoi quy da diem (OLS 6 diem) so voi 2 diem dau-cuoi --
  2-diem (0 &amp; 100 C) : gain = 0.128008 C/LSB | offset = -1.9457 C
  OLS (ca 6 diem)    : gain = 0.128082 C/LSB | offset = -1.9374 C
  T_chuan | ADC_do | 2-diem (sai so)    | OLS 6-diem (sai so)
    0.0 C |   15.2 |   0.00 (+0.00 C) |   0.01 (+0.01 C)
   20.0 C |  171.8 |  20.05 (+0.05 C) |  20.07 (+0.07 C)
   40.0 C |  326.5 |  39.85 (-0.15 C) |  39.88 (-0.12 C)
   60.0 C |  484.1 |  60.02 (+0.02 C) |  60.07 (+0.07 C)
   80.0 C |  639.0 |  79.85 (-0.15 C) |  79.91 (-0.09 C)
  100.0 C |  796.4 | 100.00 (+0.00 C) | 100.07 (+0.07 C)
  RMSE (sai so can trung binh): 2-diem = 0.089 C | OLS 6-diem = 0.078 C

  Goi cau hinh JSON cho thiet bi / backend:
  {"schemaVersion":1,"sensorId":"temp-room-01","gain":0.128082,"offset":-1.9374,"rmseC":0.078}</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting schema <code>version</code> or accidentally calling EEPROM save inside <code>loop()</code>.</strong> First, as Demo 04 Part A proves, a single missing <code>if (changed)</code> check inside a <code>100 Hz</code> loop destroys an EEPROM cell in <strong>16.7 minutes</strong>! Always save calibration <em>only</em> on explicit user/command action and skip writes when values are unchanged. Second, if you later add a new field (say <code>humidity_gain</code>) to <code>CalibRecord</code> in a firmware update without bumping <code>CALIB_VERSION</code>, your new firmware will read old bytes at shifted offsets — always bump <code>version</code> whenever the struct layout changes.</p></div>

<h3>4. Quick decision table: choosing the right calibration &amp; storage strategy</h3>
<table>
<thead>
<tr><th>Scenario / Sensor</th><th>Calibration Model</th><th>Storage Strategy</th><th>Watch Out For</th></tr>
</thead>
<tbody>
<tr><td>Kitchen/load-cell scale Tare, stationary IMU zero-bias</td><td><strong>1-Point Offset</strong> (<code>y = x &minus; offset</code>)</td><td>RAM (per boot) or EEPROM A/B + CRC</td><td>Does not fix slope/gain drift if span changes</td></tr>
<tr><td>LM35 + divider, load cell span, battery divider, soil moisture</td><td><strong>2-Point Linear</strong> (<code>y = m&middot;x + b</code> or <code>TwoPointInt</code>)</td><td>AVR EEPROM A/B + CRC-16; ESP32 NVS</td><td>Keep the 2 reference points widely spaced (&ge;70% of range)</td></tr>
<tr><td>Factory calibration jig with 5–10 noisy reference checkpoints</td><td><strong>Multi-Point OLS</strong> (compute on PC/Node.js, store 2 numbers)</td><td>Separate calibration partition (survives OTA!)</td><td>Always verify residual RMSE before signing off a board</td></tr>
<tr><td>NTC thermistor, LDR, MQ gas sensor, ESP32 raw ADC ends</td><td><strong>Piecewise Linear LUT</strong> (5–17 knots in Flash + 2-point trim)</td><td><code>const</code> / <code>PROGMEM</code> LUT + NVS/EEPROM trim</td><td>Keep table sorted by ADC so segment lookup stays fast &amp; bug-free</td></tr>
</tbody>
</table>

<h3>🔌 Try it in a simulator</h3>
<p>Build a complete live <strong>2-point calibration bench with power-safe A/B EEPROM + CRC-16</strong> right in your browser on <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (runs new projects with no login required). You will calibrate a deliberately biased virtual sensor, press the UNO’s hardware <strong>Reset</strong> button, and watch your saved calibration survive reboot!</p>
<table>
<thead>
<tr><th>Component in Wokwi</th><th>Pin</th><th>Connect to Arduino UNO</th><th>Role</th></tr>
</thead>
<tbody>
<tr><td>Potentiometer (<code>wokwi-potentiometer</code>)</td><td><code>VCC</code> / <code>SIG</code> / <code>GND</code></td><td><code>5V</code> / <code>A0</code> / <code>GND</code></td><td>Simulates an analog temperature sensor (<code>0..100 &deg;C</code>)</td></tr>
<tr><td>Pushbutton 1 (<code>wokwi-pushbutton</code>)</td><td>One leg / opposite leg</td><td><code>D2</code> / <code>GND</code></td><td>Capture <strong>LOW reference (0.0 &deg;C)</strong> (uses <code>INPUT_PULLUP</code>)</td></tr>
<tr><td>Pushbutton 2 (<code>wokwi-pushbutton</code>)</td><td>One leg / opposite leg</td><td><code>D3</code> / <code>GND</code></td><td>Capture <strong>HIGH reference (100.0 &deg;C)</strong> &amp; save to EEPROM A/B</td></tr>
<tr><td>Built-in LED (already on board)</td><td><code>L</code></td><td><code>D13</code></td><td>ON = uncalibrated default; blinks twice on valid EEPROM save</td></tr>
</tbody>
</table>
<p>Paste the sketch below into Wokwi (this runs on Wokwi / real Arduino UNO; the CRC-16 + A/B slot logic is identical to Demo 03 above):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO — Live 2-Point Calibration + Dual-Slot A/B EEPROM with CRC-16
#include &lt;EEPROM.h&gt;
#include &lt;stddef.h&gt;
#include &lt;math.h&gt;

const uint8_t PIN_SENSOR  = A0;
const uint8_t PIN_BTN_LOW = 2;   // press to capture 0.0 degC reference
const uint8_t PIN_BTN_HI  = 3;   // press to capture 100.0 degC reference &amp; save
const uint8_t PIN_LED     = 13;

const int      SLOT_A_ADDR   = 0;
const int      SLOT_B_ADDR   = 32;
const uint32_t CALIB_MAGIC   = 0x43414C31UL; // "CAL1"
const uint16_t CALIB_VERSION = 1;

struct CalibRecord {
  uint32_t magic;
  uint16_t version;
  uint16_t reserved;
  uint32_t seq;
  float    gain;
  float    offset;
  uint16_t crc16;
  uint16_t pad;
};

CalibRecord activeCal;
char        activeSlot = 'D';
int32_t     capturedLowAdc = -1; // -1 means LOW point not yet captured

uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)data[i] &lt;&lt; 8;
    for (uint8_t b = 0; b &lt; 8; b++) {
      crc = (crc &amp; 0x8000) ? ((crc &lt;&lt; 1) ^ 0x1021) : (crc &lt;&lt; 1);
    }
  }
  return crc;
}

bool rangeOk(float g, float off) {
  return isfinite(g) &amp;&amp; isfinite(off) &amp;&amp; g &gt;= 0.05f &amp;&amp; g &lt;= 0.50f &amp;&amp; off &gt;= -60.0f &amp;&amp; off &lt;= 60.0f;
}

bool validateRec(const CalibRecord &amp;r) {
  if (r.magic != CALIB_MAGIC || r.version != CALIB_VERSION) return false;
  uint16_t expCrc = crc16_ccitt((const uint8_t *)&amp;r, offsetof(CalibRecord, crc16));
  return (r.crc16 == expCrc) &amp;&amp; rangeOk(r.gain, r.offset);
}

bool loadCalibration() {
  CalibRecord a, b;
  EEPROM.get(SLOT_A_ADDR, a);
  EEPROM.get(SLOT_B_ADDR, b);
  bool okA = validateRec(a), okB = validateRec(b);
  if (okA &amp;&amp; okB) {
    if (a.seq &gt;= b.seq) { activeCal = a; activeSlot = 'A'; }
    else                { activeCal = b; activeSlot = 'B'; }
    return true;
  }
  if (okA) { activeCal = a; activeSlot = 'A'; return true; }
  if (okB) { activeCal = b; activeSlot = 'B'; return true; }

  memset(&amp;activeCal, 0, sizeof(activeCal));
  activeCal.magic   = CALIB_MAGIC;
  activeCal.version = CALIB_VERSION;
  activeCal.seq     = 0;
  activeCal.gain    = 100.0f / 1023.0f; // naive factory default
  activeCal.offset  = 0.0f;
  activeSlot        = 'D';
  return false;
}

bool saveCalibration(float newGain, float newOffset) {
  if (!rangeOk(newGain, newOffset)) return false;
  // Skip write if values match active EEPROM calibration (avoid bumping seq &amp; wearing EEPROM)
  if (activeSlot != 'D' &amp;&amp; fabsf(newGain - activeCal.gain) &lt; 1e-6f &amp;&amp; fabsf(newOffset - activeCal.offset) &lt; 1e-5f) {
    return true;
  }
  int destAddr = (activeSlot == 'A') ? SLOT_B_ADDR : SLOT_A_ADDR;
  char destSlot = (activeSlot == 'A') ? 'B' : 'A';

  CalibRecord rec;
  memset(&amp;rec, 0, sizeof(rec));
  rec.magic   = CALIB_MAGIC;
  rec.version = CALIB_VERSION;
  rec.seq     = activeCal.seq + 1;
  rec.gain    = newGain;
  rec.offset  = newOffset;
  rec.crc16   = crc16_ccitt((const uint8_t *)&amp;rec, offsetof(CalibRecord, crc16));

  EEPROM.put(destAddr, rec); // uses update() internally per byte!
  activeCal  = rec;
  activeSlot = destSlot;
  return true;
}

// Average 32 readings from A0, plus simulated hardware bias (+65 offset, 0.82x gain)
int32_t readAveragedBiasedAdc() {
  int32_t sum = 0;
  for (int i = 0; i &lt; 32; i++) {
    int raw = analogRead(PIN_SENSOR);
    // Simulate a real sensor whose output starts around ~65 at 0 C and tops out ~904 at 100 C
    int biased = (int)(raw * 0.82f + 65.5f); // +0.5f rounds to nearest integer
    if (biased &gt; 1023) biased = 1023;
    sum += biased;
  }
  return (sum + 16) / 32;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_LOW, INPUT_PULLUP);
  pinMode(PIN_BTN_HI,  INPUT_PULLUP);
  pinMode(PIN_LED,     OUTPUT);

  bool ok = loadCalibration();
  digitalWrite(PIN_LED, ok ? LOW : HIGH);
  Serial.print(F("Boot calibration: "));
  Serial.print(ok ? F("LOADED Slot ") : F("DEFAULT (uncalibrated) Slot "));
  Serial.print(activeSlot);
  Serial.print(F(" | seq=")); Serial.print(activeCal.seq);
  Serial.print(F(" | gain=")); Serial.print(activeCal.gain, 5);
  Serial.print(F(" | off="));  Serial.println(activeCal.offset, 2);
  Serial.println(F("Tip: turn pot to min -&gt; press D2 (0 C); turn to max -&gt; press D3 (100 C)."));
}

void loop() {
  static uint32_t lastPrint = 0;
  int32_t adc = readAveragedBiasedAdc();

  // Button 1: capture LOW point (0.0 degC)
  if (digitalRead(PIN_BTN_LOW) == LOW) {
    capturedLowAdc = adc;
    Serial.print(F("[CAL] Captured LOW (0.0 C) at ADC = "));
    Serial.println(capturedLowAdc);
    delay(300); // simple debounce for demo
  }

  // Button 2: capture HIGH point (100.0 degC), validate span &amp; save to EEPROM A/B
  if (digitalRead(PIN_BTN_HI) == LOW) {
    if (capturedLowAdc &lt; 0) {
      Serial.println(F("[ERR] Press D2 (LOW 0 C) first!"));
    } else if (adc - capturedLowAdc &lt; 200) {
      Serial.println(F("[ERR] Points too close! Span must be &gt;= 200 ADC counts."));
    } else {
      float g = 100.0f / (float)(adc - capturedLowAdc);
      float o = -g * (float)capturedLowAdc;
      if (saveCalibration(g, o)) {
        Serial.print(F("[OK] Saved to Slot ")); Serial.print(activeSlot);
        Serial.print(F(" | seq=")); Serial.print(activeCal.seq);
        Serial.print(F(" | gain=")); Serial.print(g, 5);
        Serial.print(F(" | off="));  Serial.println(o, 2);
        for (int k = 0; k &lt; 2; k++) { digitalWrite(PIN_LED, HIGH); delay(120); digitalWrite(PIN_LED, LOW); delay(120); }
      } else {
        Serial.println(F("[ERR] Calibration rejected by Range Guard!"));
      }
    }
    delay(300);
  }

  // Print comparison every 500 ms
  if (millis() - lastPrint &gt;= 500) {
    lastPrint = millis();
    float tNominal = adc * (100.0f / 1023.0f);
    float tCalib   = activeCal.gain * (float)adc + activeCal.offset;
    Serial.print(F("ADC="));      Serial.print(adc);
    Serial.print(F(" | Uncal=")); Serial.print(tNominal, 1);
    Serial.print(F(" C | Cal=")); Serial.print(tCalib, 1);
    Serial.print(F(" C [Slot ")); Serial.print(activeSlot); Serial.println(F("]"));
  }
}</code></pre>
<p><strong>You will see:</strong> (1) On the very first run, LED <code>D13</code> lights up solid and Serial Monitor prints <code>DEFAULT (uncalibrated) Slot D</code>. Turning the potentiometer all the way down reads <code>ADC=65</code>, so <code>Uncal=6.4 C</code> (wrong by <code>+6.4 &deg;C</code>!); turning all the way up reads <code>ADC=904</code>, so <code>Uncal=88.4 C</code> (wrong by <code>-11.6 &deg;C</code>!). (2) Turn the knob to minimum and press button <code>D2</code> &rarr; logs <code>Captured LOW (0.0 C) at ADC = 65</code>. Turn the knob to maximum and press button <code>D3</code> &rarr; saves to <code>Slot A | seq=1</code>, blinks LED <code>D13</code> twice, and <code>Cal</code> now reads a crisp <strong><code>0.0 C</code> to <code>100.0 C</code></strong> while <code>Uncal</code> stays wrong! (3) Try pressing <code>D2</code> and <code>D3</code> without turning the knob far enough &rarr; firmware rejects it (<code>Points too close!</code>). (4) Now press the red <strong>Reset</strong> button on the Arduino UNO board in Wokwi: on reboot, LED <code>D13</code> stays OFF and Serial Monitor prints <code>LOADED Slot A | seq=1</code> — proving your CRC-protected calibration survived power loss!</p>

<h3>How teams do this at work</h3>
<ul>
<li><strong>End-of-Line (EOL) factory calibration jigs:</strong> On a real production line, boards are not calibrated by hand with ice cubes. An automated test fixture (bed-of-nails jig) injects two or more NIST-traceable reference signals (precision voltage source, temperature chamber, or known weight), commands the MCU over UART/SWD to sample and average, fits OLS/2-point parameters on a PC test script, verifies that residuals pass tight QA limits, and writes the signed calibration record into that specific board’s serial-numbered non-volatile memory.</li>
<li><strong>Dedicated calibration partition (surviving OTA updates):</strong> Never hardcode unit-specific calibration constants inside the main firmware binary! On ESP32 or STM32, teams place calibration in a dedicated <strong>NVS / factory-config Flash partition</strong> (separate from the OTA app partitions — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">lesson 11.5</a>) so updating firmware over the air never wipes out factory calibration.</li>
<li><strong>Temperature compensation &amp; aging drift:</strong> Precision industrial sensors drift slowly as ambient temperature changes or over months of operation. High-end devices pair the primary sensor with an onboard temperature sensor (to compensate thermal drift) and schedule periodic field re-calibration (for example, auto-zeroing a CO2 sensor once a week at clean outdoor air baseline).</li>
<li><strong>Keep raw + calibrated traceable in cloud databases:</strong> When building an IoT backend (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">lesson 13.2</a>), store the calibration version ID alongside device telemetry (or log raw values during commissioning) so engineers can audit every anomaly and trace exactly which calibration record produced a given alert.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“What is the difference between resolution, precision, and accuracy — and can a moving-average filter improve all three?”</strong><br><em>Short answer:</em> <strong>Resolution</strong> is the smallest detectable step (1 LSB), <strong>precision</strong> is repeatability/low spread across repeated readings, and <strong>accuracy</strong> is closeness to the true physical value. A moving-average filter improves precision (cuts random noise by <code>1/&radic;N</code>) and can increase effective resolution slightly via oversampling, but it <em>cannot</em> fix systematic offset or gain errors — only calibration fixes accuracy.</li>
<li><strong>“Why is 1-point calibration insufficient for many analog sensors, and what happens if your two reference points in 2-point calibration are too close together?”</strong><br><em>Short answer:</em> 1-point calibration removes only constant zero-point offset; any gain error (from resistor tolerances, amplifier gain, or <code>Vref</code> mismatch) grows proportionally as you move away from that single point. In 2-point calibration, placing the two points too close together shrinks the denominator <code>(x_high - x_low)</code>, which massively amplifies small ADC quantization/noise errors in the estimated slope whenever you extrapolate across the full range.</li>
<li><strong>“You saved a calibration <code>struct</code> to EEPROM with a magic byte <code>0xA5</code>, and a device lost power mid-write. Why is <code>0xA5</code> not enough, and how do you make calibration storage power-fail safe?”</strong><br><em>Short answer:</em> EEPROM writes happen one byte at a time over several milliseconds. A power cut halfway through can leave byte 0 (<code>0xA5</code>) intact while tearing a multi-byte <code>float</code> into a plausible-looking wrong value — and a slow voltage sag (brown-out) can even trigger stray writes via <code>EECR</code>. The production fix combines hardware and software: enable the MCU’s <strong>BOD (Brown-out Detection) fuse</strong> and only write when supply voltage is stable, and store a <strong>versioned struct protected by CRC-16/CRC-32</strong> written alternately to <strong>two A/B ping-pong slots</strong> with a monotonic <code>seq</code> counter so boot code validates both CRCs and falls back to the intact previous slot if the newest write tore.</li>
<li><strong>“How do you calibrate a nonlinear sensor like an NTC thermistor on a small MCU without heavy floating-point math?”</strong><br><em>Short answer:</em> Use a <strong>Piecewise Linear Lookup Table (LUT)</strong> stored in <code>const</code> Flash (<code>PROGMEM</code> on AVR) containing sorted <code>(adc, temp_c100)</code> knots, and run integer two-point interpolation on the single segment containing the measured ADC code. If unit-to-unit spread exists, combine the nominal LUT with a lightweight 2-point trim stored in EEPROM/NVS.</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><strong>Prerequisites reviewed here:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 6.4 LM35 conversion</a> &middot; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1 EEPROM basics</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3 Voltage dividers</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Registers &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Living in 2 KB RAM (PROGMEM)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 ADC in depth (Vref &amp; ESP32 nonlinearity)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2 Digital filtering</a>.</li>
<li><strong>What comes next:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 Analog outputs: DAC &amp; PWM + RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">8.5 Chapter 8 Lab &amp; Project Milestone</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">9.1 Environment sensors</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">9.2 IMU &amp; gyro drift</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">11.5 OTA &amp; Flash partitions</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">13.2 Node.js IoT backend</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 Secure boot &amp; Flash encryption</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Stress-test a sagging USB supply in Demo 01:</strong> open <code>chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c</code>, change <code>vref_real = 4.82;</code> to <code>vref_real = 4.50;</code> (simulating a long thin USB cable dropping voltage under load), recompile, and compare the maximum error of <code>Chua HC</code>, <code>1-diem</code>, and <code>2-diem</code>.</li>
<li><strong>Upgrade the nonlinear NTC LUT from 5 knots to 9 knots in Demo 02:</strong> open <code>chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay.c</code>. In Part C, expand <code>lut_ts</code>, <code>lut</code>, and the init loop from 5 knots to 9 evenly spaced knots (<code>0.0, 12.5, 25.0, 37.5, 50.0, 62.5, 75.0, 87.5, 100.0</code>), update <code>lut[4]</code> to <code>lut[8]</code> in <code>cal_ntc_2pt</code>, and pass <code>9</code> to <code>lut_apply_c100()</code>. Recompile and observe the new worst-case error.</li>
<li><strong>Flip a single bit inside EEPROM in Demo 03:</strong> open <code>chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab.c</code>. Change Step 5 from <code>14u</code> to <code>sizeof(CalibRecord)</code> so Slot A (<code>seq=3</code>) writes cleanly first, then right after Step 5 flip a single bit in Slot A’s <code>gain</code> field with <code>eeprom_mem[SLOT_A_ADDR + 12] ^= 0x01u;</code> and call <code>print_state("5b. Lat 1 bit khe A")</code>. Recompile and confirm CRC-16 catches the 1-bit corruption and recovers Slot B.</li>
<li><strong>Compare 2-point vs. 6-point OLS resilience to a noisy endpoint in Demo 04:</strong> open <code>chay/emb-8-3-hieu-chuan/04-phan-tich-tuoi-tho-va-hieu-chuan-mang.mjs</code>, add a <code>+10 LSB</code> measurement error to the final reference point by changing <code>adc: 796.4</code> to <code>adc: 806.4</code>, and run it with <code>node</code>.</li>
<li><strong>Verify EEPROM persistence across hardware reset on Wokwi:</strong> wire the potentiometer and two buttons on <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, calibrate LOW (<code>D2</code>) and HIGH (<code>D3</code>), then press the UNO board’s <strong>Reset</strong> button and verify in Serial Monitor that <code>Slot A | seq=1</code> reloads automatically and LED <code>D13</code> stays OFF.</li>
</ol>
<p><strong>Done when:</strong> Demo 01 with <code>vref_real = 4.50</code> prints <code>Chua HC = 5.38 C | 1-diem = 2.38 C | 2-diem = 0.08 C</code>; Demo 02 with the 9-knot LUT lowers worst-case NTC error from <code>2.42 C</code> down to <code>0.77 C</code>; Demo 03 catches the single-bit flip in Slot A and cleanly falls back to <code>Khe=B | seq=2 | gain=0.127950</code>; Demo 04 with <code>adc: 806.4</code> shows <code>RMSE</code> of <code>2-diem = 0.626 C</code> (peaking at <code>-1.16 C</code> at 80 C) vs. <code>OLS 6-diem = 0.403 C</code>; and your Wokwi UNO preserves <code>0.0..100.0 C</code> calibration after pressing Reset.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Accuracy vs. Precision</span><span class="v">Accuracy is how close readings are to true physical reality (fixed by calibration); precision is how tightly repeated readings cluster together (improved by filtering).</span></div>
<div class="kv"><span class="k">Offset Error (Zero-Point Bias)</span><span class="v">A constant additive shift present even at zero input; removed by subtracting an offset (<code>b</code> or <code>offset_raw</code>).</span></div>
<div class="kv"><span class="k">Gain Error (Slope / Scale Error)</span><span class="v">A multiplicative tilt in sensitivity per ADC step causing error to grow proportionally across the range; fixed by a gain factor (<code>m</code>).</span></div>
<div class="kv"><span class="k">Two-Point Calibration</span><span class="v">Mapping a linear sensor onto true units using two widely spaced known reference points <code>(x_low, y_low)</code> and <code>(x_high, y_high)</code>.</span></div>
<div class="kv"><span class="k">Piecewise Linear LUT</span><span class="v">A sorted lookup table of knots in Flash that approximates a curved nonlinear sensor (like an NTC or ESP32 ADC) with connected straight segments.</span></div>
<div class="kv"><span class="k">Ordinary Least Squares (OLS)</span><span class="v">Statistical line-fitting method over many reference points that minimizes squared error and reduces sensitivity to noise at any single point.</span></div>
<div class="kv"><span class="k">Power-Loss Tearing</span><span class="v">Corruption that occurs when power fails partway through writing a multi-byte record to EEPROM/Flash, leaving a dangerous mix of old and new bytes.</span></div>
<div class="kv"><span class="k">Dual-Slot A/B + CRC-16</span><span class="v">Alternating writes between two versioned slots sealed with a 16-bit cyclic redundancy check so boot code always recovers the last intact calibration.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Digital filtering improves precision, while calibration delivers accuracy:</strong> averaging removes random jitter but leaves hardware offset, resistor tolerance, and <code>Vref</code> bias untouched.</li>
<li><strong>1-point calibration only zeros a constant offset</strong> (valid for Tare or factory-trimmed gain); use <strong>2-point calibration</strong> whenever slope/gain or <code>Vref</code> varies, and always average 32–64 samples at each reference point.</li>
<li><strong>Space your two reference points widely (&ge;70% of working range)</strong> and implement calibration in <strong>scaled integers (centi-degrees, millivolts) with 64-bit intermediate products</strong> to avoid FPU overhead and <code>map()</code> truncation/divide-by-zero bugs.</li>
<li><strong>Never force a straight line onto a curved sensor:</strong> for NTC thermistors or nonlinear ADCs, use a <strong>Piecewise Linear LUT</strong> in Flash; for multi-point factory jigs, compute <strong>OLS</strong> to average out endpoint noise.</li>
<li><strong>A single magic byte (<code>0xA5</code>) cannot detect power-loss tearing:</strong> always store calibration in a <strong>versioned struct sealed with CRC-16/CRC-32</strong> using <strong>dual-slot A/B ping-pong</strong> writes and strict physical <strong>Range Guards</strong>.</li>
<li><strong>Protect EEPROM endurance (100,000 cycles):</strong> never write inside <code>loop()</code> unconditionally; compare <code>gain</code>/<code>offset</code> before bumping <code>seq</code> to skip unchanged saves completely (<code>EEPROM.update()</code> only skips identical bytes within a write, not an A/B slot swap), use multi-slot wear leveling if updates are frequent, and isolate calibration in its own Flash/NVS partition so OTA updates never erase it.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi Arduino UNO Simulator (no login required)</span><span class="lc-sub">Wire the 2-button calibration bench, save coefficients to dual-slot A/B EEPROM with CRC-16, and test Reset persistence directly in your browser.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Official hardware reference for the 1 KB internal EEPROM (100,000 write/erase endurance) and its EEAR/EEDR/EECR registers.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Espressif ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Official documentation covering Non-Volatile Storage (NVS) wear leveling with CRC32 and factory ADC eFuse calibration on ESP32.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Official Arduino Documentation</span><span class="lc-sub">Reference for the EEPROM library (get, put, update) and sensor calibration patterns on AVR boards.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA – Mars Climate Orbiter (Mission Page)</span><span class="lc-sub">The famous real-world lesson on how an unchecked unit/scale-factor (gain) mismatch between software modules destroyed a spacecraft.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Hiệu chuẩn cảm biến</span>
<h2>Một con số êm ru vẫn có thể sai toét — làm chủ bù lệch và hệ số, hiệu chuẩn hai điểm, bảng tra LUT và lưu EEPROM hai khe A/B có CRC-16 chống mất điện</h2>
<p class="lead">Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>, bạn đã thuần hoá được nhiễu cảm biến cho tới khi đường vẽ trên Serial Plotter phẳng lỳ và êm ru. Nhưng nếu đặt hai chiếc nhiệt kế tự chế giống hệt nhau cạnh nhau trên bàn mà một chiếc đứng yên ở <code>26,2 &deg;C</code> trong khi phòng thật đang <code>25,0 &deg;C</code>, thì không có bộ lọc trung bình trượt hay EMA nào trên đời chữa nổi độ lệch <code>+1,2 &deg;C</code> đó. Ở bài này, bạn học cách bắc cây cầu từ con số <em>êm</em> sang con số <em>đúng</em>: chẩn đoán sai số <strong>bù lệch (<em>offset</em>)</strong> và <strong>hệ số (<em>gain</em>)</strong>, xây <strong>hiệu chuẩn hai điểm bằng số nguyên không cần FPU</strong> cùng <strong>bảng tra tuyến tính từng đoạn (<em>LUT</em>) / hồi quy bình phương tối thiểu (<em>OLS</em>)</strong>, và lưu hệ số vào bộ nhớ bền vững có <strong>mã kiểm tra CRC-16</strong> cùng <strong>hai khe A/B luân phiên</strong> để cúp điện đột ngột không bao giờ làm hỏng thiết bị.</p>

<h3>0. Độ chụm so với Độ đúng — vì sao lọc số êm ru vẫn không sửa được sai lệch tĩnh</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">Đã học ở IOT102 bài 6.4</a> (đổi điện áp LM35 sang độ C bằng công thức danh định <code>10 mV/&deg;C</code> và mẹo dùng điện áp tham chiếu nội 1,1 V). Ở đây ta bước thẳng vào thực tế dung sai phần cứng: <em>vì sao viết đúng từng chữ công thức sách giáo khoa mà đo trên mạch thật vẫn lệch 1,5–5 &deg;C, độ chụm khác gì độ đúng, và các đội kỹ sư ngoài đời hiệu chuẩn từng bo mạch trước khi xuất xưởng như thế nào?</em></p>
<p><strong>Nhắc nhanh để bài tự đủ hoàn toàn.</strong> Một cảm biến tương tự (<em>analog sensor</em>) đổi đại lượng vật lý (nhiệt độ, khối lượng, độ ẩm đất, điện áp pin) thành điện áp, rồi bộ ADC bên trong vi điều khiển (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>) biến điện áp đó thành con số nguyên rời rạc (<code>0..1023</code> trên ADC 10 bit của Arduino UNO, <code>0..4095</code> trên ADC 12 bit của ESP32). Mỗi linh kiện vật lý trên tuyến tín hiệu đó đều có dung sai sản xuất: bản thân con cảm biến, các điện trở trong cầu chia áp hay tầng khuếch đại op-amp (thường sai số <code>&plusmn;5%</code> với điện trở than hoặc <code>&plusmn;1%</code> với điện trở màng kim loại), và điện áp tham chiếu <code>Vref</code> của ADC (cổng USB laptop ngoài đời rất hay chỉ còn <code>4,82 V</code> hay <code>4,70 V</code> thay vì <code>5,00 V</code> lý tưởng). Tất cả cộng dồn lại thành <strong>sai số hệ thống (<em>systematic error</em>)</strong> — một độ lệch lặp đi lặp lại không hề biến mất dù bạn lấy trung bình cả nghìn mẫu.</p>
<p><strong>Liên tưởng đời thường — tấm bia bắn cung và hai chiếc cân ngoài chợ.</strong></p>
<ul>
<li><strong>Độ chụm (<em>Precision</em> — tính lặp lại) so với Độ đúng (<em>Accuracy</em> — sát giá trị thật):</strong> Hãy tưởng tượng bạn bắn 5 mũi tên vào bia. Nếu cả 5 mũi đều găm sát rạt trong một vòng tròn nhỏ bằng đồng xu nhưng nằm tít góc trên bên phải, bạn có <strong>độ chụm cao</strong> (dao động cực nhỏ — đó chính là thứ lọc số ở bài 8.2 mang lại) nhưng <strong>độ đúng thấp</strong> (trượt tâm bia). <strong>Hiệu chuẩn (<em>Calibration</em>)</strong> chính là chỉnh thước ngắm trên cung để kéo nguyên cụm 5 mũi tên chặt chẽ đó dời thẳng vào đúng hồng tâm!</li>
<li><strong>Độ phân giải (<em>Resolution</em>) KHÔNG phải độ đúng:</strong> Một chiếc cân điện tử rẻ tiền hiện <code>5,423 kg</code> có <em>độ phân giải</em> cao (tới từng 1 gam), nhưng nếu vật thật nặng <code>5,000 kg</code> thì <em>độ đúng</em> của nó vẫn rất tệ. Đừng bao giờ đánh đồng việc in nhiều chữ số sau dấu phẩy trên màn hình với độ chính xác thật.</li>
<li><strong>Sai lệch điểm 0 (<em>Offset error</em>) so với Sai hệ số độ dốc (<em>Gain error</em>) trên chiếc cân chợ:</strong>
  <ul>
  <li><strong>Sai số bù lệch (<em>Offset error</em>):</strong> Chiếc cân đồng hồ chưa đặt gì lên đĩa mà kim đã chỉ sẵn <code>+0,3 kg</code> thay vì <code>0,0 kg</code>. Mọi món hàng bạn cân — 1 kg, 2 kg hay 5 kg — đều bị cộng dôi đúng một hằng số cố định <code>+0,3 kg</code>.</li>
  <li><strong>Sai số hệ số / độ dốc (<em>Gain error</em>):</strong> Cân không tải chỉ đúng <code>0,0 kg</code> nhìn rất chuẩn, nhưng lò xo bên trong đã giãn 10%. Đặt quả cân <code>1,0 kg</code> nó hiện <code>0,9 kg</code> (lệch <code>-0,1 kg</code>), còn đặt <code>10,0 kg</code> nó chỉ hiện <code>9,0 kg</code> (lệch hẳn <code>-1,0 kg</code>). Sai số phình to tỉ lệ thuận theo giá trị đang đo!</li>
  </ul>
</li>
</ul>
<p><strong>Tình huống đời thật &amp; câu hỏi “nếu… thì sao?”</strong></p>
<ul>
<li><strong>Ở phòng lab IOT102 tại trường:</strong> Bạn mượn bộ KIT Arduino UNO ở thư viện, lắp LM35 hoặc cầu chia áp nhiệt điện trở rồi gõ y chang công thức trong slide. Phòng điều hoà đang mát lạnh <code>25 &deg;C</code> mà Serial Monitor máy bạn báo <code>27,8 &deg;C</code>, còn máy đứa bạn ngồi cạnh chạy cùng một đoạn code lại báo <code>23,9 &deg;C</code>. Không ai viết sai cú pháp cả — chỉ vì hai cổng USB laptop cho điện áp <code>Vref</code> lệch nhau và hai con điện trở nằm ở hai đầu dải sai số 5%.</li>
<li><strong>Trên backend IoT của riêng bạn (<code>cuongthai.com</code>):</strong> Giả sử bạn đặt hai nút cảm biến nhiệt ESP32 cạnh nhau trên cùng một mặt bàn gửi dữ liệu về hệ thống <a href="/courses/nodejs">Node.js</a> + <a href="/courses/postgresql">PostgreSQL</a>. Nút A ghi <code>26,4 &deg;C</code> còn Nút B ghi <code>24,1 &deg;C</code> — người xem nhìn hai đường biểu đồ vênh nhau 2,3 &deg;C là mất niềm tin ngay vào cả hệ thống. Tệ hơn, nếu bạn ghi đè số thô bằng con số hiệu chuẩn sai thì sau này không thể tính lại lịch sử đúng; hệ thống IoT bài bản luôn hiệu chuẩn chuẩn tại biên hoặc lưu kèm mã thô cùng siêu dữ liệu phiên bản hiệu chuẩn trong giai đoạn chạy thử.</li>
<li><strong>Nếu bỏ qua một lỗi hệ số (gain) trong hệ thống quan trọng thì sao?</strong> Lịch sử hàng không vũ trụ có một bài học chấn động: tháng <strong>9/1999</strong>, NASA mất trắng tàu thám hiểm <strong>Mars Climate Orbiter</strong> vì phần mềm mặt đất xuất xung lực đẩy theo đơn vị hệ Anh (pound-force-seconds) trong khi phần mềm trên tàu hiểu là hệ mét (newton-seconds) — thực chất là một lỗi <strong>sai hệ số quy đổi (gain) khoảng 4,45 lần</strong> (<a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">Trang sứ mệnh NASA</a>). Con tàu lao quá thấp vào khí quyển sao Hoả và cháy rụi. <em>Bài học kỹ thuật:</em> luôn ghi rõ đơn vị trong tên biến (<code>temp_c100</code>, <code>mv</code>, <code>adc_raw</code>), kiểm chéo hệ số bằng mốc vật lý độc lập, và đặt hàng rào chặn biên cho hệ số hiệu chuẩn.</li>
</ul>
<div class="callout warn"><p><strong>An toàn nhiệt &amp; điện khi tự hiệu chuẩn ngoài đời thật:</strong> Cách kiểm tra nhiệt kế hai điểm kinh điển dùng <strong>nước đá đang tan (0 &deg;C)</strong> và <strong>nước đang sôi (100 &deg;C ở mực nước biển)</strong>. Nếu sau này bạn có phần cứng thật và thử ngoài mô phỏng: (1) <strong>tuyệt đối không nhúng bo mạch trần, dây cắm hở hay cảm biến không chống nước thẳng vào nước</strong> — nước làm chập đường nguồn và ăn mòn chân linh kiện; chỉ được nhúng đầu dò bọc kín chống nước (như DS18B20 vỏ inox hoặc đầu NTC bọc kín khô ráo); (2) cẩn thận bỏng tay với nước sôi; và (3) giữ mạch Arduino/USB điện áp thấp tách biệt hoàn toàn khỏi dây điện lưới 220 V AC của ấm đun nước.</p></div>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Mã ADC thô</span><span class="lz-d">Số nguyên rời rạc (<code>0..1023</code>) chứa lẫn cả nhiễu ngẫu nhiên LẪN sai số offset/gain của phần cứng.</span></div>
<div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Lọc số (Bài 8.2)</span><span class="lz-d">Median + SMA/EMA xoá gai và nhiễu nền &rarr; tăng <strong>Độ chụm (Precision)</strong> (gom cụm chặt).</span></div>
<div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">Hiệu chuẩn (Bài 8.3)</span><span class="lz-d">Áp dụng <code>gain</code> &amp; <code>offset</code> (hoặc LUT) nạp từ EEPROM có CRC &rarr; đạt <strong>Độ đúng (Accuracy)</strong> (trúng hồng tâm).</span></div>
<div class="lz-step"><span class="lz-k">Tầng 4</span><span class="lz-t">Điều khiển / Telemetry</span><span class="lz-d">Đơn vị vật lý đáng tin cậy (<code>&deg;C</code>, <code>g</code>, <code>%RH</code>) sẵn sàng cho PID, relay hoặc lưu PostgreSQL.</span></div>
</div>

<h3>1. Bù lệch (Offset) và Hệ số (Gain): mô hình tuyến tính và vì sao hiệu chuẩn 1 điểm hỏng trên dải rộng</h3>
<p>Với mọi cảm biến có đáp ứng gần như đường thẳng trên vùng làm việc (như LM35, cặp nhiệt điện/RTD có khuếch đại, cảm biến lực load-cell của cân điện tử, cầu chia áp đo pin), mối liên hệ giữa mã ADC đã lọc <code>x</code> và đại lượng vật lý thật <code>y</code> là một phương trình đường thẳng:</p>
<p><code>y = m &times; x + b</code> &nbsp;&nbsp;(dạng tương đương: <code>y = gain &times; (x &minus; offset_raw)</code>)</p>
<ul>
<li><strong><code>b</code> (hoặc <code>offset_raw</code>) — Bù lệch (<em>Offset correction</em>):</strong> dịch toàn bộ đường thẳng lên hoặc xuống để triệt tiêu độ lệch hằng tại điểm 0 (lệch điện áp vào của op-amp, khối lượng bì đĩa cân, trôi điểm 0 của cảm biến).</li>
<li><strong><code>m</code> (hoặc <code>gain</code>) — Hệ số độ dốc (<em>Gain / slope correction</em>):</strong> xoay góc nghiêng của đường thẳng khớp với độ nhạy thật trên mỗi bước ADC, đồng thời “gánh” gọn luôn sai số điện trở chia áp, sai số độ lợi khuếch đại VÀ sai lệch tĩnh của <code>Vref</code>!</li>
</ul>
<p><strong>Điều rất hay cần nhớ:</strong> Chỉ <em>một</em> hệ số <code>m</code> đã bù trọn cả chuỗi mạch tương tự cùng lúc — từ độ nhạy cảm biến, tỉ số điện trở, độ lợi op-amp cho tới sai lệch cố định của <code>Vref</code> — miễn là <code>Vref</code> giữ ổn định sau khi hiệu chuẩn. (Nếu mạch chạy pin làm <code>Vref</code> tụt dần theo pin, hãy chuyển sang điện áp tham chiếu nội bandgap như <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a> trước, rồi mới hiệu chuẩn!)</p>

<h4>1.1 Chứng minh bằng mã chạy thật: Lọc số so với Hiệu chuẩn 1 điểm và 2 điểm (Demo 01)</h4>
<p>Ta hãy kiểm chứng trên một chuỗi mạch mô phỏng sát thực tế bằng C thuần (<code>chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c</code>): cảm biến nhiệt độ tuyến tính đi qua tầng khuếch đại dùng điện trở sai số <code>5%</code> (độ lợi thực chỉ <code>3,76&times;</code> thay vì <code>4,00&times;</code> danh định), lệch điểm 0 thêm <code>+68 mV</code>, đường nguồn USB laptop tụt còn <code>4,82 V</code> thay vì <code>5,00 V</code>, cộng nhiễu trắng ADC <code>sigma = 2,0 LSB</code>. Hãy xem sai số tại nhiệt độ phòng (<code>25 &deg;C</code>) và trên toàn dải <code>0..80 &deg;C</code>:</p>
<pre><code class="language-c">// Trích từ chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c
// Mô hình ví dụ: mạch tương tự thật dính sai số gain, lệch offset, sụt áp USB Vref và nhiễu
static int16_t read_real_sensor_adc(double true_temp_c, double sigma_lsb) {
    const double v_ideal = true_temp_c * 0.010;        // danh định 10 mV/°C
    const double v_real  = 3.76 * v_ideal + 0.068;     // gain thật 3,76x (so với 4,00x) + lệch 68 mV
    const double vref_real = 4.82;                     // nguồn USB laptop thực tế (so với 5,00 V)
    double adc_exact = (v_real / vref_real) * 1024.0;
    double noisy = adc_exact + rand_normal() * sigma_lsb;
    int32_t code = (int32_t)llround(noisy);
    if (code &lt; 0) code = 0;
    if (code &gt; 1023) code = 1023;
    return (int16_t)code;
}</code></pre>
<p><strong>Chạy Demo 01 trên máy tính của bạn:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c -lm
./chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so</code></pre>
<div class="out">=== DEMO 01: DO CHUM (LOC SO) VS DO DUNG (HIEU CHUAN OFFSET + GAIN) ===

-- A. Do tai nhiet do that = 25.00 C (32 mau, nhieu sigma = 2.0 LSB) --
  Chua loc (32 mau)  : dao dong [25.63 .. 26.86] C | do lech chuan = 0.27 C
  Sau loc SMA-32     : gia tri em = 26.16 C | sai so so voi 25.00 C = +1.16 C
  =&gt; Ket luan: Loc so tang DO CHUM (Precision), nhung VAN SAI DEU +1.16 C!

-- B. He so hieu chuan thu duoc (lay trung binh 64 mau/diem chuan) --
  Diem thap (0.0 C)  : ADC trung binh = 14.55
  Diem cao  (80.0 C) : ADC trung binh = 653.48
  1-diem (chi offset): T = T_danh_dinh + (-1.161 C)
  2-diem (gain+off)  : T = 0.125208 * ADC + (-1.8214 C)

-- C. Kiem tra toan dai 0..80 C (moi diem lay trung binh 32 mau) --
  T_that | ADC_tb | Chua HC (loi)    | 1-diem (loi)     | 2-diem (loi)
    0.0 C |   13.8 |  1.68 ( +1.68 C) |  0.52 ( +0.52 C) | -0.10 ( -0.10 C)
   15.0 C |  134.7 | 16.44 ( +1.44 C) | 15.28 ( +0.28 C) | 15.04 ( +0.04 C)
   25.0 C |  214.4 | 26.18 ( +1.18 C) | 25.02 ( +0.02 C) | 25.03 ( +0.03 C)
   40.0 C |  333.8 | 40.75 ( +0.75 C) | 39.59 ( -0.41 C) | 39.97 ( -0.03 C)
   60.0 C |  494.3 | 60.34 ( +0.34 C) | 59.18 ( -0.82 C) | 60.07 ( +0.07 C)
   80.0 C |  653.2 | 79.73 ( -0.27 C) | 78.57 ( -1.43 C) | 79.96 ( -0.04 C)

  Sai so cuc dai   : Chua HC = 1.68 C | 1-diem = 1.43 C | 2-diem = 0.10 C</div>
<p>Hãy nhìn thật kỹ bảng Phần C — nó giải thích vì sao sinh viên rất hay bị đánh lừa trong buổi chấm đồ án:</p>
<ul>
<li><strong>Chỉ lọc SMA-32 (Phần A):</strong> con số hết nhảy nhót và đẹp mê ly ở <code>26,16 &deg;C</code>, nhưng vẫn đều đặn sai mất <code>+1,16 &deg;C</code>. Lọc số chỉ chữa độ chụm, không chữa độ đúng.</li>
<li><strong>Hiệu chuẩn 1 điểm (chỉ bù offset tại 25 &deg;C):</strong> ngay tại <code>25 &deg;C</code> nó đẹp như mơ (<code>25,02 &deg;C</code>, chỉ lệch <code>+0,02 &deg;C</code>!), khiến bạn yên tâm mang đi bảo vệ. Nhưng khi nhiệt độ thật tăng lên <code>80 &deg;C</code> hoặc giảm về <code>0 &deg;C</code>, sai số độ dốc chưa được sửa lập tức hở sườn thành lỗi tới <code>-1,43 &deg;C</code>!</li>
<li><strong>Hiệu chuẩn 2 điểm (bù cả gain + offset):</strong> kéo sai số cực đại trên toàn dải <code>0..80 &deg;C</code> từ <code>1,68 &deg;C</code> tụt thẳng xuống chỉ còn <strong><code>0,10 &deg;C</code></strong> — sát sàn lượng tử hoá lý thuyết của ADC 10 bit!</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin tưởng mù quáng vào phép bù lệch 1 điểm ở nhiệt độ phòng cho toàn bộ dải đo.</strong> Việc trừ đi một hằng số cố định tại <code>25 &deg;C</code> (<code>temp = raw_temp - 1.16</code>) chỉ đúng khi độ dốc (<em>gain</em>) của cảm biến đã được nhà sản xuất căn chuẩn sẵn và bạn chỉ cần đưa điểm 0 về chuẩn (như bấm nút <em>Tare / Trừ bì</em> trên cân bếp đã hiệu chuẩn, hoặc trừ độ lệch tĩnh khi gia tốc kế nằm yên). Hễ mạch có điện trở chia áp, mạch khuếch đại hay nguồn <code>Vref</code> sai lệch, hiệu chuẩn 1 điểm chỉ che giấu sai số tại đúng một điểm thử và làm sai số phình to ở hai đầu dải đo.</p></div>

<h3>2. Hiệu chuẩn hai điểm: tính bằng số nguyên không cần FPU, bẫy 2 điểm gần nhau và cảm biến phi tuyến</h3>
<p><strong>Cách làm hiệu chuẩn hai điểm (<em>Two-Point Calibration</em>).</strong> Bạn đặt cảm biến lần lượt vào hai mốc vật lý đã biết chính xác, trải rộng trên phần lớn dải làm việc: mốc thấp <code>(x_low, y_low)</code> và mốc cao <code>(x_high, y_high)</code>. Tại mỗi mốc, <strong>chờ cảm biến ổn định hẳn về nhiệt/cơ rồi lấy trung bình 32–64 mẫu</strong> để nhiễu ngẫu nhiên không bị “nướng” chết vào hệ số. Sau đó mọi giá trị ADC đã lọc <code>x</code> đều được quy đổi sang đơn vị thật <code>y</code> qua công thức:</p>
<p><code>y = y_low + (x &minus; x_low) &times; (y_high &minus; y_low) / (x_high &minus; x_low)</code></p>
<p><strong>Các cặp mốc chuẩn thực tế bạn sẽ gặp ngoài đời:</strong></p>
<ul>
<li><strong>Đầu dò nhiệt độ:</strong> cốc nước đá xay khuấy đều đang tan (<code>0,0 &deg;C</code>) và nước sôi (<code>100,0 &deg;C</code> ở mực nước biển, hoặc nước nóng đo đối chiếu bằng nhiệt kế điện tử chuẩn ở khoảng <code>60–80 &deg;C</code> nếu vỏ cảm biến không chịu được <code>100 &deg;C</code>).</li>
<li><strong>Cân điện tử (load cell):</strong> mặt cân để trống (<code>0 g</code> = trừ bì) và một quả cân chuẩn đã biết khối lượng (ví dụ quả cân <code>500 g</code> hoặc chai nước kín cân đối chiếu trên cân chuẩn).</li>
<li><strong>Cảm biến độ ẩm đất điện dung (<em>capacitive soil moisture</em>):</strong> phơi khô hoàn toàn ngoài không khí (<code>0%</code>) và nhúng tới vạch quy định trong cốc nước (<code>100%</code>) — lưu ý ở đây <code>x_high &lt; x_low</code> vì cảm biến điện dung càng ẩm thì số ADC càng giảm; về mặt toán học công thức hai điểm vẫn đúng với độ dốc âm, nhưng trong mã số nguyên ta phải chuẩn hoá <code>dx &gt; 0</code> trước khi cộng nửa mẫu số để làm tròn đúng chiều.</li>
<li><strong>Cầu chia áp đo pin:</strong> bộ nguồn điều chỉnh (hoặc hai mức điện áp đo đồng thời bằng đồng hồ vạn năng tin cậy, ví dụ <code>3,20 V</code> và <code>4,20 V</code> cho pin LiPo 1S).</li>
</ul>


<h4>2.1 Bên trong chip: chạy hiệu chuẩn hai điểm bằng số nguyên thuần (không cần FPU)</h4>
<p>Trên chip 8 bit ATmega328P (Arduino UNO) hay ARM Cortex-M0/M3 không có <strong>bộ xử lý dấu phẩy động phần cứng (<em>FPU — Floating-Point Unit</em>)</strong>, phép tính <code>float</code> kéo theo hàng trăm byte thư viện giả lập trong Flash và tốn nhiều chu kỳ CPU hơn hẳn. Thay vào đó, kỹ sư nhúng biểu diễn đầu ra bằng <strong>số nguyên có tỉ lệ cố định</strong> — ví dụ đơn vị <strong>phần trăm độ C (<em>centi-degree</em>, <code>0,01 &deg;C</code></strong>, tức <code>25,35 &deg;C</code> chính là số nguyên <code>2535</code>) hoặc <strong>milivolt (<code>mV</code>)</strong>. Chú ý một chi tiết C sống còn: phép nhân tử số <code>(x - x_low) * (y_high_c100 - y_low_c100)</code> dễ dàng đạt <code>1023 &times; 10000 = 10.230.000</code>, làm tràn ngay kiểu <code>int</code> 16 bit trên Arduino UNO (tối đa chỉ <code>32.767</code>!). Còn trên ADC 12 bit của ESP32 (<code>4095 &times; 10000 &approx; 41 triệu</code>), tích này vẫn nằm gọn trong <code>int32_t</code> (tối đa ~2,14 tỉ); bạn chỉ cần tới <code>int64_t</code> khi dùng đơn vị mịn hơn (ví dụ <code>0,001 &deg;C</code>) hoặc ADC độ phân giải 16–24 bit (như chip cân <strong>HX711</strong>). Ép trung gian lên <code>int64_t</code>, chuẩn hoá <code>dx &gt; 0</code>, rồi cộng thêm nửa mẫu số <code>&plusmn;dx / 2</code> trước khi chia sẽ cho <strong>kết quả làm tròn đúng đến 0,01 &deg;C cho cả độ dốc dương lẫn độ dốc âm mà không đụng một dòng <code>float</code> nào</strong>!</p>
<pre><code class="language-c">// Trích từ chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay.c
// Hiệu chuẩn hai điểm không dùng float (đầu ra tính theo 0,01 °C = centi-degree)
typedef struct {
    int32_t x_low;       // mã ADC trung bình tại mốc chuẩn thấp
    int32_t x_high;      // mã ADC trung bình tại mốc chuẩn cao
    int32_t y_low_c100;  // giá trị chuẩn thấp theo 0,01 °C (vd 0 °C -&gt; 0)
    int32_t y_high_c100; // giá trị chuẩn cao theo 0,01 °C (vd 100,00 °C -&gt; 10000)
} TwoPointInt;

static int32_t two_point_apply_c100(const TwoPointInt *cal, int32_t x) {
    int64_t dx = (int64_t)cal-&gt;x_high - (int64_t)cal-&gt;x_low;
    if (dx == 0) return cal-&gt;y_low_c100; // chặn lỗi chia cho 0
    int64_t num = (int64_t)(x - cal-&gt;x_low) * (int64_t)(cal-&gt;y_high_c100 - cal-&gt;y_low_c100);
    if (dx &lt; 0) {                        // chuẩn hoá độ dốc âm về dx &gt; 0 để làm tròn đúng chiều
        dx  = -dx;
        num = -num;
    }
    if (num &gt;= 0) num += dx / 2;         // làm tròn đến số nguyên gần nhất
    else          num -= dx / 2;
    return cal-&gt;y_low_c100 + (int32_t)(num / dx);
}</code></pre>
<p><em>Giải thích cú pháp C ngắn gọn:</em> Viết <code>const TwoPointInt *cal</code> là truyền <strong>con trỏ chỉ đọc</strong> trỏ tới cấu trúc hiệu chuẩn — chỉ sao chép địa chỉ 2–4 byte thay vì chép cả 16 byte cấu trúc, và từ khoá <code>const</code> bắt trình biên dịch cấm hàm vô tình sửa hệ số hiệu chuẩn khi đang đo. Hãy để ý thêm khối chuẩn hoá <code>if (dx &lt; 0) { dx = -dx; num = -num; }</code>: đổi dấu đồng thời cả tử và mẫu giữ nguyên giá trị thương <code>num / dx</code> nhưng đảm bảo <code>dx &gt; 0</code>, nhờ đó phép cộng/trừ <code>dx / 2</code> luôn làm tròn đúng chiều kể cả với cảm biến có độ dốc âm như độ ẩm đất điện dung!</p>

<h4>2.2 Hai cái bẫy kinh điển &amp; khi nào phải nâng cấp lên LUT hoặc OLS (Demo 02)</h4>
<ul>
<li><strong>Bẫy A — Chọn hai điểm chuẩn quá gần nhau:</strong> Giả sử bạn hiệu chuẩn nhiệt kế dải <code>0..100 &deg;C</code> bằng nước máy mát <code>24 &deg;C</code> và nước hơi ấm <code>26 &deg;C</code> (khoảng cách chỉ <code>2 &deg;C = 16 LSB</code>). Chỉ cần sai số lượng tử hoá <code>&plusmn;1 LSB</code> ở mỗi điểm là độ dốc ước lượng đã bị nghiêng lệch tới <code>2 / 16 = 12,5%</code>! Khi đem đo ngoại suy (<em>extrapolation</em>) ở <code>100 &deg;C</code>, sai số <code>1 LSB</code> bé xíu kia bị khuếch đại thành cú lệch khổng lồ <strong><code>-8,33 &deg;C</code></strong> (chứng minh tận mắt ngay dưới đây!). <em>Quy tắc bỏ túi:</em> hai điểm chuẩn phải trải rộng tối thiểu <strong>70–80% dải đo thực tế</strong>, và hạn chế tối đa việc ngoại suy ra xa ngoài khoảng <code>[x_low, x_high]</code>.</li>
<li><strong>Bẫy B — Ép đường thẳng lên cảm biến phi tuyến (<em>nonlinear sensor</em>):</strong> Rất nhiều cảm biến phổ biến — <strong>nhiệt điện trở NTC</strong>, quang trở LDR, cảm biến khí dòng MQ, và <strong>ADC 12 bit của ESP32 ở hai đầu 0 V và 3,3 V</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>) — có đặc tính là <em>đường cong</em> chứ không phải đường thẳng. Kẻ một đường thẳng 2 điểm nối hai đầu sẽ tạo ra sai số hình cánh cung khổng lồ ở giữa dải. Vũ khí của kỹ sư nhúng là <strong>bảng tra tuyến tính từng đoạn (<em>Piecewise Linear Lookup Table — LUT</em>)</strong>: lưu <code>5–17</code> điểm nút <code>(adc_i, value_i)</code> vào bộ nhớ Flash bằng từ khoá <code>const</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">bài 6.3</a>) rồi gọi đúng hàm <code>two_point_apply_c100()</code> trên đoạn nhỏ đang kẹp <code>x</code>!</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 điểm (Offset)</span><span class="lz-v">Chỉ khử độ lệch điểm 0 (<code>y = x + b</code>). Dùng để trừ bì cân (Tare) hoặc cảm biến đã căn chuẩn độ dốc từ nhà máy.</span></div>
<div class="lz-layer"><span class="lz-k">2 điểm (Tuyến tính)</span><span class="lz-v">Khử cả offset LẪN gain (<code>y = m&middot;x + b</code>). Cần 2 mốc trải rộng; hợp với LM35, load cell, cầu chia áp pin.</span></div>
<div class="lz-layer"><span class="lz-k">Đa điểm (OLS)</span><span class="lz-v">Hồi quy bình phương tối thiểu tìm đường thẳng làm tổng bình phương sai lệch nhỏ nhất qua 5–10 điểm đo có nhiễu (công thức và ví dụ 3 điểm ở mục 3.4). Giảm ảnh hưởng nhiễu cục bộ trên dây chuyền sản xuất.</span></div>
<div class="lz-layer"><span class="lz-k">Bảng tra LUT từng đoạn</span><span class="lz-v">Nối 5–17 điểm nút lưu trong Flash thành đường gấp khúc bám sát đường cong NTC / ADC ESP32 mà tốn rất ít CPU.</span></div>
</div>

<p><strong>Chạy Demo 02 trên máy tính của bạn:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay.c -lm
./chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay</code></pre>
<div class="out">=== DEMO 02: HIEU CHUAN HAI DIEM, BAY DIEM GAN &amp; CAM BIEN PHI TUYEN ===

-- A. So sanh Float vs So nguyen int32_t (khong can FPU, don vi 0.01 C) --
  Diem chuan: (ADC=18 -&gt; 0.00 C) va (ADC=826 -&gt; 100.00 C)
  ADC |  Float (C) | Int32 (C) | Chenh lech
   18 |    -0.000  |     0.00  | +0.000 C
  180 |    20.050  |    20.05  | +0.000 C
  220 |    25.000  |    25.00  | +0.000 C
  422 |    50.000  |    50.00  | +0.000 C
  624 |    75.000  |    75.00  | +0.000 C
  826 |   100.000  |   100.00  | +0.000 C

-- B. Bay chon 2 diem chuan qua gan nhau (nhieu chi +/-1 LSB o moi diem) --
  He that: ADC = 8.0 * T + 20.0 (sai so o 2 diem chuan: -1 LSB va +1 LSB)
  T_that | ADC | 2-diem GAN 24-26C (loi) | 2-diem RONG 0-100C (loi)
    0.0 C |  20 |    2.78 (  +2.78 C)     |    0.12 (  +0.12 C)
   25.0 C | 220 |   25.00 (  +0.00 C)     |   25.06 (  +0.06 C)
   50.0 C | 420 |   47.22 (  -2.78 C)     |   50.00 (  +0.00 C)
   80.0 C | 660 |   73.89 (  -6.11 C)     |   79.93 (  -0.07 C)
  100.0 C | 820 |   91.67 (  -8.33 C)     |   99.88 (  -0.12 C)

-- C. Cam bien phi tuyen (cau chia ap NTC B=3950): 2-diem thang vs LUT 5 diem --
  T_that | ADC | 2-diem thang (loi)  | LUT 5-diem (loi)
      0 C | 235 |   0.00 ( +0.00 C)   |   0.00 ( +0.00 C)
     10 C | 339 |  14.42 ( +4.42 C)   |   9.39 ( -0.61 C)
     20 C | 454 |  30.37 (+10.37 C)   |  19.77 ( -0.23 C)
     30 C | 567 |  46.05 (+16.05 C)   |  30.71 ( +0.71 C)
     40 C | 669 |  60.19 (+20.19 C)   |  41.29 ( +1.29 C)
     50 C | 753 |  71.84 (+21.84 C)   |  50.00 ( +0.00 C)
     60 C | 819 |  81.00 (+21.00 C)   |  62.04 ( +2.04 C)
     70 C | 870 |  88.07 (+18.07 C)   |  71.35 ( +1.35 C)
     80 C | 908 |  93.34 (+13.34 C)   |  81.82 ( +1.82 C)
     90 C | 936 |  97.23 ( +7.23 C)   |  92.42 ( +2.42 C)
    100 C | 956 | 100.00 ( +0.00 C)   | 100.00 ( +0.00 C)
  Sai so cuc dai: 2-diem thang = 21.84 C | LUT 5-diem = 2.42 C</div>
<p>Ba kết quả đập thẳng vào mắt từ lần chạy thật:</p>
<ol>
<li><strong>Phần A:</strong> Hiệu chuẩn số nguyên theo đơn vị <code>0,01 &deg;C</code> khớp với <code>float</code> độ chính xác kép tới <code>0,000 &deg;C</code> trên toàn dải — hoàn toàn không cần FPU.</li>
<li><strong>Phần B:</strong> Cùng một mức nhiễu cực nhỏ <code>&plusmn;1 LSB</code>, việc lấy 2 mốc sát nhau (<code>24 &deg;C</code> &amp; <code>26 &deg;C</code>) làm sai số ở <code>100 &deg;C</code> phình lên tới <strong><code>-8,33 &deg;C</code></strong>, trong khi lấy 2 mốc rộng (<code>0 &deg;C</code> &amp; <code>100 &deg;C</code>) giữ sai số tối đa chỉ <strong><code>&plusmn;0,12 &deg;C</code></strong> — tốt hơn gần 70 lần!</li>
<li><strong>Phần C:</strong> Với cầu chia áp nhiệt điện trở NTC phi tuyến (<code>Beta = 3950</code>), kẻ đường thẳng 2 điểm sai thảm khốc tới <strong><code>21,84 &deg;C</code></strong> ở giữa dải (<code>50 &deg;C</code>)! Chỉ cần thêm 3 điểm nút ở giữa (bảng LUT 5 điểm tốn vỏn vẹn 40 byte Flash) là sai số cực đại rơi gần 10 lần xuống <strong><code>2,42 &deg;C</code></strong> — và ở Bài tập thực hành 2 bạn sẽ nâng lên 9 điểm để kéo nó xuống dưới <code>0,8 &deg;C</code>!</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lạm dụng hàm <code>map()</code> của Arduino để hiệu chuẩn cảm biến.</strong> Nhiều bạn mới quen tay viết <code>map(adc, x_low, x_high, 0, 100)</code>. Hai cái bẫy ẩn bên trong <code>map()</code>: thứ nhất, nó cắt cụt phần thập phân (<code>25,99 &deg;C</code> bị chặt xuống thành <code>25 &deg;C</code>, không làm tròn và mất sạch chữ số thập phân); thứ hai, <code>map()</code> <strong>KHÔNG kẹp biên</strong> giá trị ngoài dải và bị chia cho 0 nếu <code>x_high == x_low</code>! Hãy luôn viết một hàm riêng có bảo vệ như <code>two_point_apply_c100()</code>: kiểm tra <code>dx == 0</code>, nhân tỉ lệ sang đơn vị <code>0,01</code>, làm tròn bằng <code>&plusmn;dx/2</code> và chủ động kẹp biên khi cần.</p></div>

<h3>3. Lưu hệ số vào bộ nhớ bền vững: đi sâu hơn <code>EEPROM.put()</code> với CRC-16 và hai khe A/B chống mất điện</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">Đã học ở IOT102 bài 9.1</a> (bộ nhớ EEPROM 1 KB trên ATmega328P, các hàm <code>read/write/update/put/get</code>, tuổi thọ 100.000 chu kỳ ghi và byte thần chú <code>0xA5</code>). Bây giờ ta trả lời câu hỏi thực chiến mà IOT102 chưa chạm tới: <em>chuyện gì xảy ra bên trong silic khi mất điện đúng lúc chip đang ghi dở một biến <code>float</code> vào EEPROM, vì sao một byte magic <code>0xA5</code> hoàn toàn bất lực, và sản phẩm thương mại làm cách nào để hệ số hiệu chuẩn sống sót qua cúp điện, nâng cấp firmware và cả tấn công sửa trộm?</em></p>

<h4>3.1 Bên trong chip: thanh ghi EEPROM phần cứng, tốc độ ghi chậm tính bằng mili-giây và NVS trên ESP32</h4>
<ul>
<li><strong>Bên trong ATmega328P (Arduino UNO):</strong> Theo <a href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">Datasheet Microchip ATmega328P</a>, 1.024 byte EEPROM nội nằm ở một không gian địa chỉ riêng, CPU truy cập thông qua ba nhóm thanh ghi I/O (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>): <strong><code>EEARH/EEARL</code></strong> (địa chỉ 10 bit), <strong><code>EEDR</code></strong> (byte dữ liệu) và <strong><code>EECR</code></strong> (thanh ghi điều khiển chứa bit cho phép ghi chính <code>EEMPE</code> và xung kích ghi <code>EEPE</code>). Đọc EEPROM chỉ mất vài chu kỳ xung nhịp, nhưng <strong>ghi mỗi byte phải nạp/xả điện tích cho transistor cổng nổi (<em>floating-gate</em>) và mất vài mili-giây</strong> — chậm hơn SRAM hàng chục nghìn lần! Vì thế, lưu một cấu trúc hiệu chuẩn 24 byte kéo dài tới vài chục mili-giây, ghi từng byte nối đuôi nhau.</li>
<li><strong>Nếu mất điện giữa chừng thì sao? (Hiện tượng xé dữ liệu — <em>Power-Loss Tearing</em> &amp; sụt áp <em>Brown-out</em>):</strong> Giả sử <code>gain</code> cũ là <code>0,128205</code>, người dùng bấm lưu hiệu chuẩn mới <code>0,130500</code>, và ai đó lỡ đá tuột dây nguồn đúng lúc chip vừa ghi xong byte thứ 14 — cắt phăng ngay giữa 4 byte của biến <code>float</code>! Lần bật điện sau, byte magic <code>0xA5</code> ở byte 0 VẪN CÒN NGUYÊN, nhưng byte 12–13 mang dữ liệu mới còn byte 14–15 mang dữ liệu cũ, ghép thành một số thực “chắp vá” (<code>0,128547</code> trong Demo 03 bên dưới) trông cực kỳ hợp lý nhưng âm thầm làm sai toàn bộ phép đo từ đó về sau!</li>
<li><strong>Nguy cơ sụt áp nguồn (<em>Brown-out</em> — hỏng ngay cả khi chỉ ghi 1 byte!):</strong> Còn nguy hiểm hơn, khi điện áp nguồn sụt từ từ xuống dưới ngưỡng hoạt động an toàn, CPU có thể chạy lệnh loạn trước khi tắt hẳn và vô tình kích cờ ghi trong thanh ghi <code>EECR</code>, ghi bậy làm hỏng EEPROM kể cả khi bạn chỉ ghi đúng một byte. Trên ATmega328P, kỹ sư luôn <strong>bật bộ phát hiện sụt áp phần cứng BOD (<em>Brown-out Detection</em>) qua cấu hình fuse</strong> (ví dụ ngưỡng <code>2,7 V</code> hoặc <code>4,3 V</code> tuỳ xung nhịp và nguồn) để chip tự reset sạch ngay khi <code>VCC</code> tụt ngưỡng, đồng thời trong firmware <strong>chỉ cho phép ghi EEPROM khi điện áp nguồn đang ổn định</strong>.</li>
<li><strong>Trên ESP32 và STM32 (không có EEPROM phần cứng rời):</strong> Chip ESP32 <strong>không có khối EEPROM vật lý bên trong</strong>; thay vào đó, thư viện <strong>NVS (<em>Non-Volatile Storage</em> — bộ nhớ không bay hơi)</strong> của ESP-IDF (và lớp bọc <code>Preferences</code> bên Arduino) lưu cặp khoá–giá trị trong một phân vùng riêng trên Flash SPI ngoài, tích hợp sẵn mã kiểm tra CRC32 cho từng mục và cơ chế xoay vòng chống mòn (<a href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">Tài liệu ESP-IDF chính thức</a>). Nhiều dòng STM32 cũng giả lập EEPROM trên hai trang Flash riêng biệt. Hiểu sâu kiến trúc A/B + CRC dưới đây giúp bạn nắm đúng lõi thiết kế của cả EEPROM AVR lẫn NVS trên Flash!</li>
</ul>


<h4>3.2 Giải pháp chuẩn công nghiệp: Struct có phiên bản + CRC-16 + Hai khe A/B luân phiên</h4>
<p><strong>Liên tưởng đời thường — ghi chép vào hai quyển sổ luân phiên có niêm phong.</strong> Thay vì tẩy xoá ngay trên trang sổ duy nhất đang dùng (cúp điện giữa chừng là mất cả chì lẫn chài), bạn giữ <strong>hai ngăn lưu trữ luân phiên: Khe A và Khe B</strong>. Mỗi bản ghi gắn kèm một <strong>số thứ tự tăng dần</strong> (<code>seq = 1, 2, 3...</code>) và một <strong>con dấu niêm phong toán học (mã kiểm tra dư vòng — <em>CRC-16</em>)</strong> tính trên toàn bộ các byte đứng trước nó. Khi lưu hiệu chuẩn mới, firmware luôn ghi sang khe <em>cũ hơn</em> và để nguyên khe hợp lệ hiện tại. Lúc khởi động, chip đọc cả hai khe, kiểm tra con dấu CRC của từng khe, rồi chọn khe hợp lệ có <code>seq</code> lớn hơn. Nếu mất điện cắt ngang khi đang ghi Khe A, con dấu CRC của Khe A vỡ ngay lập tức — và chip tự động lùi về Khe B nguyên vẹn mà không mất một bit dữ liệu nào!</p>
<p><strong>CRC-16 thực chất tính gì (và vì sao hai phía phải khớp biến thể):</strong> Về bản chất toán học, <strong>CRC (<em>Cyclic Redundancy Check</em>)</strong> coi toàn bộ chuỗi bit dữ liệu là một đa thức nhị phân rồi lấy <strong>số dư của phép chia đa thức theo mô-đun 2</strong> (dùng phép XOR thay cho phép trừ) cho một đa thức sinh cố định — nên chỉ cần lật 1 bit là số dư đổi khác hoàn toàn. Vì ngoài đời có rất nhiều biến thể CRC-16 (<strong>CRC-16/CCITT-FALSE</strong>, <strong>CRC-16/Modbus</strong>, <strong>CRC-16/XMODEM</strong>, khác nhau ở đa thức sinh, giá trị khởi tạo, đảo bit và XOR cuối), hai phía bắt buộc phải dùng cùng một biến thể: nếu công cụ PC hoặc backend Node.js của bạn cần kiểm lại bản ghi từ firmware này, hãy cấu hình đúng <strong>CRC-16/CCITT-FALSE</strong> với đa thức <code>0x1021</code> và giá trị khởi tạo <code>0xFFFF</code> (không đảo bit, XOR cuối <code>0x0000</code>).</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>magic</code> (4 byte) + <code>version</code> (2 byte)</div><div class="lz-nsub">Phân biệt khe đã từng ghi chuẩn với bộ nhớ mới tinh toàn <code>0xFF</code>, đồng thời giúp firmware đời mới nhận biết cấu trúc cũ để nâng cấp hoặc đặt lại an toàn sau khi cập nhật OTA.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>seq</code> (4 byte bộ đếm tăng đơn điệu)</div><div class="lz-nsub">Tăng thêm 1 sau mỗi lần lưu (<code>1, 2, 3...</code>) để lúc khởi động biết dứt khoát Khe A hay Khe B là bản mới nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu hiệu chuẩn (<code>gain</code>, <code>offset</code>)</div><div class="lz-nsub">Dùng kiểu có độ rộng bit cố định cùng các trường đệm căn lề đặt bằng 0 tường minh để <code>sizeof(CalibRecord)</code> luôn cố định và CRC không bao giờ băm nhầm rác trên stack.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>crc16</code> (2 byte CRC-16/CCITT)</div><div class="lz-nsub">Bắt gọn lỗi lật dù chỉ 1 bit, lỗi xé dữ liệu khi mất điện giữa chừng và dữ liệu rác chưa khởi tạo — tin cậy hơn nhiều so với phép cộng checksum đơn giản.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hàng rào kiểm biên (<em>Range Guard</em> — An toàn &amp; Bảo mật)</div><div class="lz-nsub">Từ chối <code>NaN</code>, <code>Inf</code>, <code>gain = 0</code> hoặc giá trị vượt giới hạn vật lý ở cả lúc ghi LẪN lúc đọc khi khởi động — chặn lệnh lỗi hoặc kẻ xấu làm “mù” cảm biến.</div></div></div>
</div>

<h4>3.3 Góc bảo mật &amp; toàn vẹn: kẻ xấu lợi dụng hiệu chuẩn như thế nào?</h4>
<p>Hãy thử nghĩ như một kẻ tấn công: trên một thiết bị cảnh báo cháy, công tơ điện thông minh hay bộ quản lý pin có kết nối mạng, giả sử firmware mở sẵn một lệnh Serial hoặc MQTT dạng <code>CAL SET &lt;gain&gt; &lt;offset&gt;</code> mà không xác thực và không kiểm biên. Kẻ xấu (hoặc một gói tin lỗi từ mạng) chỉ cần đẩy xuống <code>gain = 0.0, offset = 25.0</code> là khoá cứng cảm biến ở mức bình yên <code>25,0 &deg;C</code> ngay cả khi thiết bị đang bốc cháy! Cách phòng thủ gồm 3 lớp: (1) chỉ cho vào chế độ hiệu chuẩn khi có thao tác vật lý tại chỗ (nhấn giữ nút lúc bật nguồn) hoặc qua kênh TLS có xác thực quyền (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">bài 14.2</a>); (2) áp <strong>hàng rào kiểm biên (<em>Range Guard</em>)</strong> chặt chẽ (<code>GAIN_MIN..GAIN_MAX</code>, <code>OFFSET_MIN..OFFSET_MAX</code>, <code>isfinite()</code>) ở cả bước lưu lẫn bước nạp khi khởi động — hai lớp này mới là chốt chặn thực sự trước lệnh hiệu chuẩn độc hại; và (3) trên ESP32 thương mại, bật <strong>cả mã hoá Flash (<em>Flash encryption</em>) lẫn mã hoá NVS (<em>NVS encryption</em>)</strong> (trên ESP-IDF, NVS encryption là cơ chế riêng cần thêm phân vùng khoá <code>nvs_keys</code> — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>) để ngăn kẻ xấu có quyền truy cập vật lý chip Flash đọc trộm nội dung NVS, nhưng lưu ý mã hoá chỉ giúp bảo mật nội dung (<em>confidentiality</em>) chứ không thay thế cho xác thực. Cuối cùng, đừng bao giờ nhầm CRC với bảo mật: <strong>CRC-16 chỉ phát hiện lỗi ngẫu nhiên và xé dữ liệu khi mất điện</strong> — vì đa thức sinh là công khai, kẻ tấn công sửa <code>gain</code>/<code>offset</code> rồi tự tính lại CRC-16 hợp lệ trong nháy mắt; muốn chống giả mạo có chủ đích, phải dùng <strong>HMAC</strong> (khoá bí mật dùng chung) hoặc <strong>chữ ký số</strong>.</p>

<p><strong>Mô phỏng chạy thật EEPROM 1 KB, CRC-16, hai khe A/B, xé dữ liệu mất điện và kiểm biên (Demo 03):</strong></p>
<pre><code class="language-c">// Trích từ chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab.c
typedef struct {
    uint32_t magic;    // 0x43414C31 ("CAL1")
    uint16_t version;  // phiên bản cấu trúc (hỗ trợ nâng cấp firmware an toàn)
    uint16_t reserved; // đệm căn lề 4 byte tường minh, luôn đặt bằng 0
    uint32_t seq;      // số thứ tự tăng dần
    float    gain;     // hệ số độ dốc (°C / LSB)
    float    offset;   // bù lệch điểm 0 (°C)
    uint16_t crc16;    // CRC-16/CCITT-FALSE tính trên toàn bộ các byte đứng trước
    uint16_t pad;      // đệm đuôi tường minh -&gt; tổng chẵn 24 byte
} CalibRecord;

static int calib_validate(const CalibRecord *r) {
    if (r-&gt;magic != CALIB_MAGIC) return 0;
    if (r-&gt;version != CALIB_VERSION) return 0;
    uint16_t expected = crc16_ccitt((const uint8_t *)r, offsetof(CalibRecord, crc16));
    if (r-&gt;crc16 != expected) return 0;
    if (!calib_range_ok(r-&gt;gain, r-&gt;offset)) return 0;
    return 1;
}</code></pre>
<p><em>Giải thích cú pháp C ngắn gọn:</em> Macro <code>offsetof(CalibRecord, crc16)</code> (trong <code>&lt;stddef.h&gt;</code>) trả về vị trí byte chính xác của trường <code>crc16</code> bên trong <code>struct</code> — ở đây là <code>20</code> byte — giúp hàm CRC băm trọn mọi trường dữ liệu đứng trước nó mà không băm nhầm vào chính mã CRC. Luôn gọi <code>memset(&amp;rec, 0, sizeof(rec))</code> trước khi gán từng trường để mọi byte đệm luôn bằng 0 tuyệt đối thay vì mang rác ngẫu nhiên còn sót trên stack!</p>

<p><strong>Chạy Demo 03 trên máy tính của bạn:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab.c -lm
./chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab</code></pre>
<div class="out">=== DEMO 03: LUU HIEU CHUAN VAO EEPROM VOI CRC-16 &amp; HAI KHE A/B ===
  Kich thuoc CalibRecord = 24 bytes | Khe A = 0x000 | Khe B = 0x020

  1. Chip moi tinh (toan 0xFF)       -&gt; MAC DINH | Khe=D | seq=0 | gain=0.122070 | off=+0.000 | writes=0
  2. Luu hieu chuan lan 1            -&gt; HOP LE   | Khe=A | seq=1 | gain=0.128205 | off=-1.850 | writes=24
  3. Luu lai cung gia tri (bo qua)   -&gt; HOP LE   | Khe=A | seq=1 | gain=0.128205 | off=-1.850 | writes=24
  4. Hieu chuan lan 2 (sang khe B)   -&gt; HOP LE   | Khe=B | seq=2 | gain=0.127950 | off=-1.720 | writes=48
  5. MAT DIEN giua chung khi ghi A   -&gt; HOP LE   | Khe=B | seq=2 | gain=0.127950 | off=-1.720 | writes=51

  Chi tiet sau cu sap nguon (cat o byte 14 - xe doi float gain):
    Khe A: seq=3, gain=0.128547, crc_luu=0x7D11, crc_tinh=0xFFF5 -&gt; HONG CRC (bi bo qua)
    Khe B: seq=2, gain=0.127950, crc_luu=0x6D34, crc_tinh=0x6D34 -&gt; HOP LE (cuu du lieu!)

  6. Chan du lieu doc hai (gain=0, off=-999): rc=-1 (BI TU CHOI)
  7. Trang thai van an toan          -&gt; HOP LE   | Khe=B | seq=2 | gain=0.127950 | off=-1.720 | writes=51</div>
<p>Hãy dừng lại 10 giây ngắm Bước 5 trong output trên — đây là lý do kỹ sư nhúng chuyên nghiệp không bao giờ bỏ CRC! Khi mất điện cắt ngang ở byte thứ 14 (xé đúng giữa 4 byte của biến <code>float gain</code>), Khe A biến thành <code>gain = 0,128547</code> — một con số KHÔNG phải <code>NaN</code> và nằm gọn gàng trong miền hợp lệ <code>[0,05..0,50]</code>! Nếu chỉ kiểm 1 byte magic <code>0xA5</code>, firmware sẽ tin sái cổ con số sai bị xé rách đó suốt đời. Nhờ có CRC-16 phát hiện lệch ngay lập tức (<code>0x7D11 != 0xFFF5</code>), chip loại bỏ Khe A hỏng và tự động cứu lại Khe B (<code>seq=2</code>, <code>0,127950</code>) nguyên vẹn. Đồng thời Bước 3 chứng minh việc bỏ qua lần lưu trùng giá trị tốn đúng <code>0</code> chu kỳ ghi EEPROM.</p>

<h4>3.4 Bài toán tuổi thọ EEPROM (Wear Leveling) &amp; Hồi quy đa điểm OLS bằng Node.js (Demo 04)</h4>
<p>Khi triển khai đội thiết bị IoT (hoặc viết công cụ hiệu chuẩn chạy trên laptop bằng <a href="/courses/nodejs">Node.js</a>), bạn cần nắm chắc hai phép tính thực chiến: (1) với giới hạn <code>100.000</code> chu kỳ ghi mỗi ô EEPROM, tuổi thọ thực tế là bao lâu và <strong>cân bằng hao mòn (<em>wear leveling</em>)</strong> xoay vòng qua <code>K</code> khe giúp kéo dài tuổi thọ gấp mấy lần; (2) làm sao tính đường thẳng tối ưu đi qua <code>5–6</code> điểm đo chuẩn có nhiễu bằng <strong>hồi quy bình phương tối thiểu (<em>Ordinary Least Squares — OLS</em>)</strong> thay vì đặt cược toàn bộ độ chính xác vào đúng hai điểm đầu–cuối?</p>
<p><strong>Cách OLS tìm đường thẳng <code>y = m&middot;x + b</code> chỉ trong 3 bước:</strong> Với <code>N</code> cặp đo có nhiễu <code>(x_i, y_i)</code>, OLS chọn đường thẳng sao cho <strong>tổng bình phương sai lệch</strong> <code>&Sigma;(y_i &minus; (m&middot;x_i + b))&sup2;</code> đạt giá trị nhỏ nhất. Đầu tiên lấy trung bình các giá trị đầu vào và đầu ra được <code>x&#772;</code> và <code>y&#772;</code>, rồi tính:<br>
<code>m = &Sigma;(x_i &minus; x&#772;)(y_i &minus; y&#772;) / &Sigma;(x_i &minus; x&#772;)&sup2;</code> &nbsp;&nbsp;và&nbsp;&nbsp; <code>b = y&#772; &minus; m &middot; x&#772;</code>.<br>
<em>Ví dụ nhỏ 3 điểm:</em> Giả sử đo được 3 mốc <code>(0, 0)</code>, <code>(50, 52)</code> và <code>(100, 98)</code>. Trung bình là <code>x&#772; = 50</code> và <code>y&#772; = 50</code>. Thay vào công thức ta có <code>&Sigma;(x &minus; x&#772;)(y &minus; y&#772;) = (&minus;50)(&minus;50) + (0)(2) + (50)(48) = 4900</code> và <code>&Sigma;(x &minus; x&#772;)&sup2; = (&minus;50)&sup2; + 0&sup2; + 50&sup2; = 5000</code>, suy ra <code>m = 4900 / 5000 = 0,98</code> và <code>b = 50 &minus; 0,98 &times; 50 = 1,00</code> (đường thẳng <code>y = 0,98&middot;x + 1,00</code>). Sai lệch tại 3 điểm chỉ là <code>+1, &minus;2, +1</code> (tổng bình phương <code>= 6</code>), tốt hơn đường 2 điểm nối mỗi đầu–cuối <code>(0, 0)</code> và <code>(100, 98)</code> (<code>y = 0,98&middot;x</code> lệch <code>&minus;3</code> ở điểm giữa, tổng bình phương <code>= 9</code>). Hãy chạy Demo 04 bằng Node.js để xem đúng công thức này chạy trên 6 mốc đo:</p>
<pre><code class="language-bash">node chay/emb-8-3-hieu-chuan/04-phan-tich-tuoi-tho-va-hieu-chuan-mang.mjs</code></pre>
<div class="out">=== DEMO 04: TUOI THO EEPROM (WEAR LEVELING) &amp; HOI QUY DA DIEM (OLS) ===

-- A. Tuoi tho EEPROM 100,000 chu ky ghi theo tan suat &amp; so khe xoay vong --
  Kich ban                           | So khe | Tong lan ghi | Tuoi tho uoc tinh
  Ghi trong loop() 100 Hz (LOI!)     |      1 |       100000 | 16.7 phut
  Ghi moi giay 1 lan (1 khe)         |      1 |       100000 | 1.2 ngay
  Ghi moi phut 1 lan (1 khe)         |      1 |       100000 | 69.4 ngay
  Ghi moi gio 1 lan (1 khe)          |      1 |       100000 | 11.4 nam
  Ghi moi phut 1 lan (16 khe WL)     |     16 |      1600000 | 3.0 nam
  Ghi moi gio 1 lan (16 khe WL)      |     16 |      1600000 | 182.5 nam
  Hieu chuan moi thang (2 khe AB)    |      2 |       200000 | 16427.1 nam

-- B. Hoi quy da diem (OLS 6 diem) so voi 2 diem dau-cuoi --
  2-diem (0 &amp; 100 C) : gain = 0.128008 C/LSB | offset = -1.9457 C
  OLS (ca 6 diem)    : gain = 0.128082 C/LSB | offset = -1.9374 C
  T_chuan | ADC_do | 2-diem (sai so)    | OLS 6-diem (sai so)
    0.0 C |   15.2 |   0.00 (+0.00 C) |   0.01 (+0.01 C)
   20.0 C |  171.8 |  20.05 (+0.05 C) |  20.07 (+0.07 C)
   40.0 C |  326.5 |  39.85 (-0.15 C) |  39.88 (-0.12 C)
   60.0 C |  484.1 |  60.02 (+0.02 C) |  60.07 (+0.07 C)
   80.0 C |  639.0 |  79.85 (-0.15 C) |  79.91 (-0.09 C)
  100.0 C |  796.4 | 100.00 (+0.00 C) | 100.07 (+0.07 C)
  RMSE (sai so can trung binh): 2-diem = 0.089 C | OLS 6-diem = 0.078 C

  Goi cau hinh JSON cho thiet bi / backend:
  {"schemaVersion":1,"sensorId":"temp-room-01","gain":0.128082,"offset":-1.9374,"rmseC":0.078}</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên trường <code>version</code> của struct hoặc lỡ gọi hàm lưu EEPROM trong <code>loop()</code>.</strong> Thứ nhất, như Demo 04 Phần A đã tính, chỉ cần quên điều kiện <code>if (changed)</code> trong vòng lặp <code>100 Hz</code> là bạn đốt sạch một ô nhớ EEPROM chỉ sau <strong>16,7 phút</strong>! Chỉ lưu hiệu chuẩn khi có hành động rõ ràng từ người dùng/lệnh hiệu chuẩn và bỏ qua khi giá trị không đổi. Thứ hai, nếu bản firmware sau bạn thêm trường mới (như <code>humidity_gain</code>) vào <code>CalibRecord</code> mà quên tăng <code>CALIB_VERSION</code>, bản mới sẽ đọc lệch toàn bộ byte cũ — hễ đổi bố cục <code>struct</code> là bắt buộc tăng <code>version</code>.</p></div>

<h3>4. Bảng chọn nhanh chiến lược hiệu chuẩn &amp; lưu trữ theo từng bài toán</h3>
<table>
<thead>
<tr><th>Bài toán / Cảm biến</th><th>Mô hình hiệu chuẩn</th><th>Cách lưu bền vững</th><th>Lưu ý quan trọng</th></tr>
</thead>
<tbody>
<tr><td>Trừ bì cân (Tare), khử lệch tĩnh IMU đứng yên</td><td><strong>1 điểm — Bù lệch</strong> (<code>y = x &minus; offset</code>)</td><td>RAM (mỗi lần bật) hoặc EEPROM A/B + CRC</td><td>Không sửa được sai độ dốc nếu hệ số gain bị lệch</td></tr>
<tr><td>LM35 + khuếch đại, cân load-cell, đo pin chia áp, độ ẩm đất</td><td><strong>2 điểm — Tuyến tính</strong> (<code>y = m&middot;x + b</code> / <code>TwoPointInt</code>)</td><td>AVR EEPROM A/B + CRC-16; ESP32 NVS</td><td>Giữ 2 mốc chuẩn cách nhau rộng (&ge;70% dải đo)</td></tr>
<tr><td>Dây chuyền xuất xưởng có 5–10 điểm kiểm tra nhiễu</td><td><strong>Đa điểm OLS</strong> (tính trên PC/Node.js, chỉ lưu 2 hệ số)</td><td>Phân vùng hiệu chuẩn riêng (sống sót qua OTA!)</td><td>Luôn kiểm tra sai số căn trung bình RMSE trước khi xuất bo</td></tr>
<tr><td>Nhiệt điện trở NTC, quang trở LDR, cảm biến khí MQ, hai đầu ADC ESP32</td><td><strong>Bảng tra LUT từng đoạn</strong> (5–17 nút trong Flash + tinh chỉnh 2 điểm)</td><td>LUT đặt trong <code>const</code> / <code>PROGMEM</code> + trim trong NVS/EEPROM</td><td>Giữ bảng nút sắp tăng dần theo ADC để tra đoạn nhanh, không lỗi</td></tr>
</tbody>
</table>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Tự tay dựng một <strong>bàn hiệu chuẩn hai điểm chạy thật có lưu EEPROM hai khe A/B + CRC-16</strong> ngay trên trình duyệt bằng <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a> (tạo và chạy dự án mới không cần đăng nhập). Bạn sẽ tự tay hiệu chuẩn một cảm biến ảo cố tình bị lệch mạnh, sau đó bấm nút <strong>Reset</strong> trên bo UNO để tận mắt thấy hệ số vẫn sống nguyên sau khi khởi động lại!</p>
<table>
<thead>
<tr><th>Linh kiện trên Wokwi</th><th>Chân linh kiện</th><th>Nối vào chân Arduino UNO</th><th>Vai trò</th></tr>
</thead>
<tbody>
<tr><td>Chiết áp (<code>wokwi-potentiometer</code>)</td><td><code>VCC</code> / <code>SIG</code> / <code>GND</code></td><td><code>5V</code> / <code>A0</code> / <code>GND</code></td><td>Giả lập cảm biến nhiệt độ tương tự (<code>0..100 &deg;C</code>)</td></tr>
<tr><td>Nút nhấn 1 (<code>wokwi-pushbutton</code>)</td><td>Một chân / chân đối diện</td><td><code>D2</code> / <code>GND</code></td><td>Bấm để ghi <strong>mốc thấp LOW (0,0 &deg;C)</strong> (dùng <code>INPUT_PULLUP</code>)</td></tr>
<tr><td>Nút nhấn 2 (<code>wokwi-pushbutton</code>)</td><td>Một chân / chân đối diện</td><td><code>D3</code> / <code>GND</code></td><td>Bấm để ghi <strong>mốc cao HIGH (100,0 &deg;C)</strong> và lưu vào EEPROM A/B</td></tr>
<tr><td>Đèn LED tích hợp (có sẵn trên bo)</td><td><code>L</code></td><td><code>D13</code></td><td>Sáng liên tục = chưa hiệu chuẩn; chớp 2 lần khi lưu EEPROM thành công</td></tr>
</tbody>
</table>
<p>Dán đoạn mã dưới đây vào Wokwi (đoạn này chạy trên Wokwi / board Arduino UNO thật; logic CRC-16 + khe A/B giống hệt Demo 03 ở trên):</p>
<pre><code class="language-cpp">// Wokwi Arduino UNO — Hiệu chuẩn 2 điểm trực tiếp + Lưu EEPROM hai khe A/B có CRC-16
#include &lt;EEPROM.h&gt;
#include &lt;stddef.h&gt;
#include &lt;math.h&gt;

const uint8_t PIN_SENSOR  = A0;
const uint8_t PIN_BTN_LOW = 2;   // bấm để lưu mốc chuẩn thấp 0,0 °C
const uint8_t PIN_BTN_HI  = 3;   // bấm để lưu mốc chuẩn cao 100,0 °C và ghi EEPROM
const uint8_t PIN_LED     = 13;

const int      SLOT_A_ADDR   = 0;
const int      SLOT_B_ADDR   = 32;
const uint32_t CALIB_MAGIC   = 0x43414C31UL; // "CAL1"
const uint16_t CALIB_VERSION = 1;

struct CalibRecord {
  uint32_t magic;
  uint16_t version;
  uint16_t reserved;
  uint32_t seq;
  float    gain;
  float    offset;
  uint16_t crc16;
  uint16_t pad;
};

CalibRecord activeCal;
char        activeSlot = 'D';
int32_t     capturedLowAdc = -1; // -1 nghĩa là chưa chốt mốc thấp LOW

uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFF;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)data[i] &lt;&lt; 8;
    for (uint8_t b = 0; b &lt; 8; b++) {
      crc = (crc &amp; 0x8000) ? ((crc &lt;&lt; 1) ^ 0x1021) : (crc &lt;&lt; 1);
    }
  }
  return crc;
}

bool rangeOk(float g, float off) {
  return isfinite(g) &amp;&amp; isfinite(off) &amp;&amp; g &gt;= 0.05f &amp;&amp; g &lt;= 0.50f &amp;&amp; off &gt;= -60.0f &amp;&amp; off &lt;= 60.0f;
}

bool validateRec(const CalibRecord &amp;r) {
  if (r.magic != CALIB_MAGIC || r.version != CALIB_VERSION) return false;
  uint16_t expCrc = crc16_ccitt((const uint8_t *)&amp;r, offsetof(CalibRecord, crc16));
  return (r.crc16 == expCrc) &amp;&amp; rangeOk(r.gain, r.offset);
}

bool loadCalibration() {
  CalibRecord a, b;
  EEPROM.get(SLOT_A_ADDR, a);
  EEPROM.get(SLOT_B_ADDR, b);
  bool okA = validateRec(a), okB = validateRec(b);
  if (okA &amp;&amp; okB) {
    if (a.seq &gt;= b.seq) { activeCal = a; activeSlot = 'A'; }
    else                { activeCal = b; activeSlot = 'B'; }
    return true;
  }
  if (okA) { activeCal = a; activeSlot = 'A'; return true; }
  if (okB) { activeCal = b; activeSlot = 'B'; return true; }

  memset(&amp;activeCal, 0, sizeof(activeCal));
  activeCal.magic   = CALIB_MAGIC;
  activeCal.version = CALIB_VERSION;
  activeCal.seq     = 0;
  activeCal.gain    = 100.0f / 1023.0f; // mặc định xuất xưởng chưa hiệu chuẩn
  activeCal.offset  = 0.0f;
  activeSlot        = 'D';
  return false;
}

bool saveCalibration(float newGain, float newOffset) {
  if (!rangeOk(newGain, newOffset)) return false;
  // Bỏ qua nếu giá trị trùng với bản đang lưu (không tăng seq, không ghi mòn EEPROM)
  if (activeSlot != 'D' &amp;&amp; fabsf(newGain - activeCal.gain) &lt; 1e-6f &amp;&amp; fabsf(newOffset - activeCal.offset) &lt; 1e-5f) {
    return true;
  }
  int destAddr = (activeSlot == 'A') ? SLOT_B_ADDR : SLOT_A_ADDR;
  char destSlot = (activeSlot == 'A') ? 'B' : 'A';

  CalibRecord rec;
  memset(&amp;rec, 0, sizeof(rec));
  rec.magic   = CALIB_MAGIC;
  rec.version = CALIB_VERSION;
  rec.seq     = activeCal.seq + 1;
  rec.gain    = newGain;
  rec.offset  = newOffset;
  rec.crc16   = crc16_ccitt((const uint8_t *)&amp;rec, offsetof(CalibRecord, crc16));

  EEPROM.put(destAddr, rec); // bên trong Arduino tự dùng update() từng byte!
  activeCal  = rec;
  activeSlot = destSlot;
  return true;
}

// Trung bình 32 lần đọc A0 + giả lập sai lệch phần cứng (+65 offset, hệ số 0,82x)
int32_t readAveragedBiasedAdc() {
  int32_t sum = 0;
  for (int i = 0; i &lt; 32; i++) {
    int raw = analogRead(PIN_SENSOR);
    // Giả lập cảm biến thật bắt đầu quanh ~65 ở 0 °C và chạm ~904 ở 100 °C
    int biased = (int)(raw * 0.82f + 65.5f); // +0.5f để làm tròn đến số nguyên gần nhất
    if (biased &gt; 1023) biased = 1023;
    sum += biased;
  }
  return (sum + 16) / 32;
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BTN_LOW, INPUT_PULLUP);
  pinMode(PIN_BTN_HI,  INPUT_PULLUP);
  pinMode(PIN_LED,     OUTPUT);

  bool ok = loadCalibration();
  digitalWrite(PIN_LED, ok ? LOW : HIGH);
  Serial.print(F("Boot calibration: "));
  Serial.print(ok ? F("LOADED Slot ") : F("DEFAULT (uncalibrated) Slot "));
  Serial.print(activeSlot);
  Serial.print(F(" | seq=")); Serial.print(activeCal.seq);
  Serial.print(F(" | gain=")); Serial.print(activeCal.gain, 5);
  Serial.print(F(" | off="));  Serial.println(activeCal.offset, 2);
  Serial.println(F("Tip: turn pot to min -&gt; press D2 (0 C); turn to max -&gt; press D3 (100 C)."));
}

void loop() {
  static uint32_t lastPrint = 0;
  int32_t adc = readAveragedBiasedAdc();

  // Nút 1: chốt mốc chuẩn thấp LOW (0,0 °C)
  if (digitalRead(PIN_BTN_LOW) == LOW) {
    capturedLowAdc = adc;
    Serial.print(F("[CAL] Captured LOW (0.0 C) at ADC = "));
    Serial.println(capturedLowAdc);
    delay(300); // chống dội đơn giản cho demo
  }

  // Nút 2: chốt mốc chuẩn cao HIGH (100,0 °C), kiểm khoảng cách &amp; lưu vào EEPROM A/B
  if (digitalRead(PIN_BTN_HI) == LOW) {
    if (capturedLowAdc &lt; 0) {
      Serial.println(F("[ERR] Press D2 (LOW 0 C) first!"));
    } else if (adc - capturedLowAdc &lt; 200) {
      Serial.println(F("[ERR] Points too close! Span must be &gt;= 200 ADC counts."));
    } else {
      float g = 100.0f / (float)(adc - capturedLowAdc);
      float o = -g * (float)capturedLowAdc;
      if (saveCalibration(g, o)) {
        Serial.print(F("[OK] Saved to Slot ")); Serial.print(activeSlot);
        Serial.print(F(" | seq=")); Serial.print(activeCal.seq);
        Serial.print(F(" | gain=")); Serial.print(g, 5);
        Serial.print(F(" | off="));  Serial.println(o, 2);
        for (int k = 0; k &lt; 2; k++) { digitalWrite(PIN_LED, HIGH); delay(120); digitalWrite(PIN_LED, LOW); delay(120); }
      } else {
        Serial.println(F("[ERR] Calibration rejected by Range Guard!"));
      }
    }
    delay(300);
  }

  // In so sánh mỗi 500 ms
  if (millis() - lastPrint &gt;= 500) {
    lastPrint = millis();
    float tNominal = adc * (100.0f / 1023.0f);
    float tCalib   = activeCal.gain * (float)adc + activeCal.offset;
    Serial.print(F("ADC="));      Serial.print(adc);
    Serial.print(F(" | Uncal=")); Serial.print(tNominal, 1);
    Serial.print(F(" C | Cal=")); Serial.print(tCalib, 1);
    Serial.print(F(" C [Slot ")); Serial.print(activeSlot); Serial.println(F("]"));
  }
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> (1) Lần chạy đầu tiên, đèn LED <code>D13</code> sáng liên tục và Serial Monitor in <code>DEFAULT (uncalibrated) Slot D</code>. Vặn chiết áp về tận cùng bên trái sẽ thấy <code>ADC=65</code> nên <code>Uncal=6.4 C</code> (sai hẳn <code>+6,4 &deg;C</code>!); vặn kịch phải thấy <code>ADC=904</code> nên <code>Uncal=88.4 C</code> (sai tới <code>-11,6 &deg;C</code>!). (2) Vặn chiết áp về cực tiểu rồi bấm nút <code>D2</code> &rarr; hiện <code>Captured LOW (0.0 C) at ADC = 65</code>. Vặn lên cực đại rồi bấm nút <code>D3</code> &rarr; lưu xuống <code>Slot A | seq=1</code>, đèn LED <code>D13</code> nháy 2 lần báo thành công, và cột <code>Cal</code> lập tức đọc chuẩn khít từ <strong><code>0.0 C</code> đến <code>100.0 C</code></strong> trong khi <code>Uncal</code> vẫn sai như cũ! (3) Thử bấm <code>D2</code> rồi <code>D3</code> khi chưa xoay chiết áp đủ xa &rarr; firmware từ chối ngay (<code>Points too close!</code>). (4) Cuối cùng, bấm nút đỏ <strong>Reset</strong> ngay trên bo Arduino UNO trong Wokwi: khi khởi động lại, đèn <code>D13</code> tắt và Serial Monitor báo <code>LOADED Slot A | seq=1</code> — chứng minh bản hiệu chuẩn có CRC của bạn đã sống sót trọn vẹn qua mất điện!</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Giàn hiệu chuẩn cuối dây chuyền (<em>End-of-Line / EOL calibration jig</em>):</strong> Ngoài nhà máy, không ai ngồi nhúng từng bo mạch vào xô nước đá bằng tay. Một bộ gá kiểm tự động (<em>bed-of-nails jig</em>) cấp 2 hoặc nhiều mốc tín hiệu chuẩn có chứng nhận hiệu chuẩn (nguồn áp chuẩn, buồng nhiệt, quả cân mẫu), ra lệnh qua UART/SWD cho vi điều khiển lấy mẫu trung bình, chạy script trên máy tính tính hệ số 2 điểm / OLS, kiểm tra độ lệch dư đạt chuẩn QA rồi ghi gói hiệu chuẩn gắn theo số sê-ri vào bộ nhớ không bay hơi của riêng bo mạch đó.</li>
<li><strong>Phân vùng hiệu chuẩn tách rời (sống sót qua cập nhật OTA):</strong> Không bao giờ viết cứng hệ số hiệu chuẩn riêng của từng thiết bị vào mã nguồn firmware! Trên ESP32 hay STM32, đội ngũ đặt bảng hiệu chuẩn vào một <strong>phân vùng NVS / factory-config riêng trên Flash</strong> (tách hẳn khỏi phân vùng ứng dụng OTA — <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">bài 11.5</a>) để việc cập nhật firmware từ xa không bao giờ xoá mất hệ số xuất xưởng.</li>
<li><strong>Bù trôi nhiệt &amp; tái hiệu chuẩn định kỳ:</strong> Cảm biến công nghiệp chính xác cao vẫn trôi chậm theo nhiệt độ môi trường và theo nhiều tháng sử dụng. Thiết bị cao cấp thường gắn kèm cảm biến nhiệt độ phụ ngay sát cảm biến chính để bù trôi nhiệt, đồng thời lên lịch tự chỉnh điểm 0 định kỳ (ví dụ cảm biến CO2 tự hiệu chuẩn nền không khí sạch ngoài trời mỗi tuần một lần).</li>
<li><strong>Giữ dấu vết hiệu chuẩn trên cơ sở dữ liệu cloud:</strong> Khi làm backend IoT (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">bài 13.2</a>), kỹ sư thường lưu kèm mã phiên bản hiệu chuẩn cùng bản ghi đo (hoặc lưu cả số thô trong giai đoạn chạy thử hiện trường) để dễ dàng truy vết khi có cảnh báo bất thường.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Phân biệt độ phân giải (resolution), độ chụm (precision) và độ đúng (accuracy) — bộ lọc trung bình trượt cải thiện được những yếu tố nào?”</strong><br><em>Trả lời ngắn:</em> <strong>Độ phân giải</strong> là bước chia nhỏ nhất phát hiện được (1 LSB), <strong>độ chụm</strong> là độ lặp lại / độ tản mác nhỏ giữa các lần đo, còn <strong>độ đúng</strong> là mức sát với giá trị vật lý thật. Lọc trung bình trượt giúp tăng độ chụm (giảm nhiễu ngẫu nhiên theo <code>1/&radic;N</code>) và có thể tăng nhẹ độ phân giải hiệu dụng qua lấy mẫu dư, nhưng <em>không thể</em> sửa sai lệch offset hay gain — chỉ hiệu chuẩn mới mang lại độ đúng.</li>
<li><strong>“Vì sao hiệu chuẩn 1 điểm không đủ cho nhiều cảm biến analog, và chuyện gì xảy ra nếu 2 điểm chuẩn trong hiệu chuẩn 2 điểm nằm quá sát nhau?”</strong><br><em>Trả lời ngắn:</em> Hiệu chuẩn 1 điểm chỉ khử được độ lệch hằng tại điểm 0; mọi sai số độ dốc (do dung sai điện trở, khuếch đại hay <code>Vref</code>) sẽ phình to tỉ lệ thuận khi đo xa điểm đó. Với hiệu chuẩn 2 điểm, nếu 2 mốc chuẩn quá gần nhau thì mẫu số <code>(x_high - x_low)</code> rất nhỏ, khiến sai số nhiễu/lượng tử hoá bé xíu ở mỗi điểm bị khuếch đại khủng khiếp lên độ dốc khi đo ngoại suy trên toàn dải.</li>
<li><strong>“Bạn lưu một <code>struct</code> hiệu chuẩn vào EEPROM kèm byte magic <code>0xA5</code>, rồi thiết bị mất điện giữa lúc đang ghi. Vì sao <code>0xA5</code> không đủ an toàn, và thiết kế lưu trữ chịu mất điện làm thế nào?”</strong><br><em>Trả lời ngắn:</em> EEPROM ghi từng byte một và mất vài mili-giây mỗi byte. Mất điện giữa chừng có thể giữ nguyên byte đầu <code>0xA5</code> nhưng xé đôi một biến <code>float</code> thành một con số “lai” sai lệch mà nhìn bề ngoài vẫn hợp lý — còn điện áp sụt chậm (<em>brown-out</em>) thậm chí có thể làm CPU ghi bậy qua thanh ghi <code>EECR</code>. Giải pháp chuẩn kết hợp cả phần cứng lẫn phần mềm: bật <strong>fuse BOD (<em>Brown-out Detection</em>)</strong> và chỉ ghi khi nguồn ổn định, đồng thời lưu <strong>struct có <code>version</code> kèm mã kiểm tra CRC-16/CRC-32</strong> ghi luân phiên vào <strong>hai khe A/B (ping-pong)</strong> có bộ đếm <code>seq</code> tăng dần để lúc khởi động kiểm tra CRC cả hai khe và tự lùi về khe cũ nguyên vẹn nếu khe mới bị xé rách.</li>
<li><strong>“Làm sao hiệu chuẩn cảm biến phi tuyến như nhiệt điện trở NTC trên vi điều khiển nhỏ không có FPU?”</strong><br><em>Trả lời ngắn:</em> Dùng <strong>bảng tra tuyến tính từng đoạn (Piecewise Linear LUT)</strong> lưu sẵn trong Flash (<code>const</code> / <code>PROGMEM</code>) gồm các điểm nút <code>(adc, temp_c100)</code> đã sắp xếp, rồi nội suy 2 điểm bằng số nguyên trên đúng đoạn kẹp mã ADC đo được. Nếu cần bù thêm sai lệch riêng từng chiếc, kết hợp LUT danh định với 2 hệ số tinh chỉnh nhỏ lưu trong EEPROM/NVS.</li>
</ol>

<h3>Bài học liên quan</h3>
<ul>
<li><strong>Kiến thức nền đã ôn lại ở đây:</strong> <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 6.4 Đổi volt sang độ C (LM35)</a> &middot; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1 EEPROM cơ bản</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3 Cầu chia áp</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">5.2 Thanh ghi &amp; MMIO</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-3-bo-nho-han-che">6.3 Sống trong 2 KB RAM (PROGMEM)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 ADC chuyên sâu (Vref &amp; ESP32 phi tuyến)</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2 Lọc số</a>.</li>
<li><strong>Học tiếp ngay sau bài này:</strong> <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 Tạo ngõ ra tương tự: DAC &amp; PWM + RC</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">8.5 Lab chương 8 + Mốc dự án 8</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">9.1 Cảm biến môi trường</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-2-cam-bien-chuyen-dong">9.2 IMU &amp; trôi con quay</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">11.5 Cập nhật OTA &amp; phân vùng Flash</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">13.2 Backend Node.js cho thiết bị IoT</a> &middot; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 Secure boot &amp; mã hoá Flash</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thử thách nguồn USB sụt áp nặng trong Demo 01:</strong> mở tệp <code>chay/emb-8-3-hieu-chuan/01-bu-lech-va-he-so.c</code>, đổi <code>vref_real = 4.82;</code> thành <code>vref_real = 4.50;</code> (giả lập sợi cáp USB dài mỏng làm sụt áp mạnh), biên dịch chạy lại và so sánh sai số cực đại giữa <code>Chua HC</code>, <code>1-diem</code> và <code>2-diem</code>.</li>
<li><strong>Nâng bảng tra NTC phi tuyến từ 5 nút lên 9 nút trong Demo 02:</strong> mở <code>chay/emb-8-3-hieu-chuan/02-hieu-chuan-hai-diem-va-bay.c</code>. Ở Phần C, mở rộng <code>lut_ts</code>, <code>lut</code> và vòng lặp khởi tạo từ 5 nút lên 9 nút cách đều (<code>0.0, 12.5, 25.0, 37.5, 50.0, 62.5, 75.0, 87.5, 100.0</code>), đổi <code>lut[4]</code> thành <code>lut[8]</code> ở <code>cal_ntc_2pt</code> và truyền <code>9</code> vào <code>lut_apply_c100()</code>. Biên dịch lại để xem sai số cực đại giảm mạnh thế nào.</li>
<li><strong>Thử lật đúng 1 bit trong EEPROM ở Demo 03:</strong> mở <code>chay/emb-8-3-hieu-chuan/03-luu-eeprom-crc-ab.c</code>. Đổi Bước 5 từ <code>14u</code> thành <code>sizeof(CalibRecord)</code> để Khe A (<code>seq=3</code>) ghi trọn vẹn thành công trước, rồi ngay sau Bước 5 hãy lật đúng 1 bit trong trường <code>gain</code> của Khe A bằng lệnh <code>eeprom_mem[SLOT_A_ADDR + 12] ^= 0x01u;</code> và gọi <code>print_state("5b. Lat 1 bit khe A")</code>. Biên dịch chạy lại để xác nhận CRC-16 bắt gọn lỗi lật 1 bit và tự cứu về Khe B.</li>
<li><strong>So độ chống chịu nhiễu điểm chuẩn giữa 2-điểm và OLS 6-điểm trong Demo 04:</strong> mở <code>chay/emb-8-3-hieu-chuan/04-phan-tich-tuoi-tho-va-hieu-chuan-mang.mjs</code>, cố ý bơm sai số <code>+10 LSB</code> vào mốc cuối <code>100.0 C</code> bằng cách đổi <code>adc: 796.4</code> thành <code>adc: 806.4</code> rồi chạy bằng <code>node</code>.</li>
<li><strong>Kiểm chứng lưu trữ EEPROM sống sót qua nút Reset trên Wokwi:</strong> lắp chiết áp và 2 nút bấm trên <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>, bấm hiệu chuẩn LOW (<code>D2</code>) và HIGH (<code>D3</code>), sau đó bấm nút <strong>Reset</strong> trên bo UNO và kiểm tra Serial Monitor xác nhận <code>Slot A | seq=1</code> tự nạp lại và LED <code>D13</code> tắt.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 01 với <code>vref_real = 4.50</code> in ra <code>Chua HC = 5.38 C | 1-diem = 2.38 C | 2-diem = 0.08 C</code>; Demo 02 với LUT 9 nút hạ sai số cực đại của NTC từ <code>2.42 C</code> xuống còn <code>0.77 C</code>; Demo 03 phát hiện lỗi lật 1 bit ở Khe A và tự lùi về <code>Khe=B | seq=2 | gain=0.127950</code>; Demo 04 với <code>adc: 806.4</code> cho thấy <code>RMSE</code> của <code>2-diem = 0.626 C</code> (đỉnh lệch <code>-1.16 C</code> tại 80 C) so với <code>OLS 6-diem = 0.403 C</code>; và mạch UNO trên Wokwi vẫn giữ đúng dải <code>0.0..100.0 C</code> sau khi bấm Reset.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Accuracy vs. Precision (Độ đúng so với Độ chụm)</span><span class="v">Độ đúng là mức sát giá trị vật lý thật (chữa bằng hiệu chuẩn); độ chụm là độ gom cụm ổn định giữa các lần đo (cải thiện bằng lọc số).</span></div>
<div class="kv"><span class="k">Offset Error (Sai số bù lệch điểm 0)</span><span class="v">Độ dịch cộng cố định xuất hiện ngay cả khi đầu vào bằng 0; được khử bằng phép trừ hằng số bù lệch (<code>b</code> hoặc <code>offset_raw</code>).</span></div>
<div class="kv"><span class="k">Gain Error (Sai số hệ số / độ dốc)</span><span class="v">Sai lệch nhân ở độ nhạy mỗi bước ADC khiến sai số tăng tỉ lệ thuận trên toàn dải; được sửa bằng hệ số nhân (<code>m</code> hoặc <code>gain</code>).</span></div>
<div class="kv"><span class="k">Two-Point Calibration (Hiệu chuẩn hai điểm)</span><span class="v">Ánh xạ cảm biến tuyến tính về đơn vị thật nhờ hai mốc chuẩn biết trước cách xa nhau <code>(x_low, y_low)</code> và <code>(x_high, y_high)</code>.</span></div>
<div class="kv"><span class="k">Piecewise Linear LUT (Bảng tra tuyến tính từng đoạn)</span><span class="v">Bảng điểm nút sắp xếp sẵn lưu trong Flash giúp xấp xỉ cảm biến cong phi tuyến (như NTC hay ADC ESP32) bằng chuỗi đoạn thẳng nối tiếp.</span></div>
<div class="kv"><span class="k">Ordinary Least Squares — OLS (Hồi quy bình phương tối thiểu)</span><span class="v">Phương pháp thống kê tìm đường thẳng khớp tốt nhất qua nhiều điểm chuẩn có nhiễu, giảm ảnh hưởng của sai số cục bộ tại từng điểm.</span></div>
<div class="kv"><span class="k">Power-Loss Tearing (Xé dữ liệu khi mất điện)</span><span class="v">Lỗi hỏng bản ghi khi nguồn sập đúng lúc đang ghi dở nhiều byte xuống EEPROM/Flash, tạo ra hỗn hợp nguy hiểm giữa byte cũ và byte mới.</span></div>
<div class="kv"><span class="k">Dual-Slot A/B + CRC-16 (Hai khe luân phiên kèm mã kiểm tra)</span><span class="v">Ghi luân phiên giữa hai khe có phiên bản và niêm phong CRC-16 để lúc khởi động luôn khôi phục được bản hiệu chuẩn nguyên vẹn gần nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Lọc số mang lại độ chụm (<em>precision</em>), còn hiệu chuẩn mới mang lại độ đúng (<em>accuracy</em>):</strong> lấy trung bình làm êm nhiễu ngẫu nhiên nhưng không hề đụng được tới sai lệch offset, dung sai điện trở hay sụt áp <code>Vref</code>.</li>
<li><strong>Hiệu chuẩn 1 điểm chỉ khử độ lệch điểm 0 cố định</strong> (hợp với trừ bì cân hoặc cảm biến đã căn độ dốc từ nhà máy); hãy dùng <strong>hiệu chuẩn 2 điểm</strong> hễ độ dốc hay <code>Vref</code> có sai số, và luôn lấy trung bình 32–64 mẫu tại mỗi mốc chuẩn.</li>
<li><strong>Chọn hai mốc chuẩn trải rộng (&ge;70% dải đo)</strong> và ưu tiên cài đặt bằng <strong>số nguyên có tỉ lệ (centi-degree, mV) với tích trung gian 64 bit</strong> để không cần FPU và tránh lỗi cắt cụt/chia 0 của <code>map()</code>.</li>
<li><strong>Đừng ép đường thẳng lên cảm biến cong:</strong> với NTC hay ADC phi tuyến, dùng <strong>bảng tra LUT từng đoạn</strong> lưu trong Flash; trên giàn hiệu chuẩn đa điểm, dùng <strong>hồi quy OLS</strong> để giảm nhạy cảm với nhiễu từng điểm.</li>
<li><strong>Một byte magic <code>0xA5</code> không chống được xé dữ liệu khi mất điện:</strong> luôn lưu hệ số trong <strong>struct có <code>version</code> kèm CRC-16/CRC-32</strong> trên <strong>hai khe A/B luân phiên</strong> và kiểm tra <strong>biên an toàn (Range Guard)</strong> ở cả lúc ghi lẫn lúc nạp.</li>
<li><strong>Bảo vệ tuổi thọ 100.000 chu kỳ ghi của EEPROM:</strong> tuyệt đối không ghi vô điều kiện trong <code>loop()</code>; so sánh <code>gain</code>/<code>offset</code> trước khi tăng <code>seq</code> để bỏ qua hẳn lần lưu trùng giá trị (vì <code>EEPROM.update()</code> chỉ bỏ qua từng byte giống nhau chứ không chặn được việc đổi khe A/B), xoay vòng nhiều khe nếu cần ghi thường xuyên, và tách phân vùng hiệu chuẩn riêng để cập nhật OTA không xoá mất.</li>
</ul>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Mô phỏng Wokwi Arduino UNO (chạy mới không cần đăng nhập)</span><span class="lc-sub">Lắp thử bàn hiệu chuẩn 2 nút bấm, lưu hệ số vào EEPROM hai khe A/B có CRC-16 và bấm Reset kiểm chứng sống sót ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Tài liệu phần cứng chính thức cho bộ nhớ EEPROM 1 KB nội (độ bền 100.000 chu kỳ ghi/xoá) và bộ thanh ghi EEAR/EEDR/EECR.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn lập trình ESP-IDF (Espressif ESP32)</span><span class="lc-sub">Tài liệu chính thức về phân vùng lưu trữ không bay hơi NVS (tự cân bằng hao mòn + CRC32) và hiệu chuẩn ADC eFuse trên ESP32.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Arduino Documentation</span><span class="lc-sub">Tra cứu thư viện EEPROM (get, put, update) và các mẫu hiệu chuẩn cảm biến trên họ bo AVR.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA – Mars Climate Orbiter (trang sứ mệnh)</span><span class="lc-sub">Bài học thực tế kinh điển về cách một lỗi sai lệch hệ số quy đổi đơn vị (gain mismatch) giữa hai mô-đun phần mềm làm mất cả tàu vũ trụ.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Making analog outputs: DAC and PWM + RC filter|||8.4 — Tạo ngõ ra tương tự: DAC và PWM + bộ lọc RC",
      slug: "emb-8-4-dac-pwm-rc",
      type: "LESSON",
      isFreePreview: true,
      description: "Tạo điện áp tương tự thật từ vi điều khiển: hiểu và lập trình bộ DAC 8 bit trên ESP32, biến PWM thành điện áp phẳng qua bộ lọc thông thấp RC, làm chủ công thức gợn sóng và đánh đổi tốc độ đáp ứng, khắc phục sụt áp do tải bằng mạch đệm op-amp và tự chọn linh kiện chuẩn E12.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Analog outputs</span>
<h2>Turning digital numbers back into real voltages — master ESP32’s true DAC, PWM + RC low-pass filters, ripple math, and op-amp buffering</h2>
<p class="lead">Across lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> through <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3</a> you brought the analog world <em>into</em> a microcontroller through the ADC, cleaned its noise, and calibrated its accuracy. Now you reverse the bridge: how does a digital chip whose pins only know <code>0</code> and <code>1</code> produce a smooth, real analog voltage — like <code>1.65 V</code>, <code>2.50 V</code>, or a continuous audio sine wave? In this lesson you compare <strong>ESP32’s built-in 8-bit true DAC</strong> against <strong>PWM + RC low-pass filtering</strong>, compute exact <strong>peak-to-peak ripple</strong> and <strong>settling time</strong>, avoid the classic <strong>load-sag</strong> and <strong>GPIO surge-current</strong> traps, and pick standard E12 filter components automatically.</p>

<h3>0. Why <code>analogWrite(9, 128)</code> is NOT 2.5 V — and when a chip needs true analog output</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Already introduced in IOT102 lesson 5.1</a> (dimming an LED with <code>analogWrite(pin, 0..255)</code> and noting that Arduino UNO fakes an analog level with PWM). Now we go beneath the surface: <em>what actually happens on the wire, why raw PWM breaks real analog inputs, how an RC filter physically smooths pulses into DC, and when you need a real DAC inside or outside the chip?</em></p>
<p><strong>Quick self-contained refresher.</strong> A digital output pin (GPIO) is a pair of MOSFET switches inside the microcontroller (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>): it can only connect the pin solidly to <code>VCC</code> (<code>5.0 V</code> on Arduino UNO, <code>3.3 V</code> on ESP32) or to <code>GND</code> (<code>0 V</code>). With <strong>PWM (Pulse Width Modulation)</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>), a hardware timer flips the pin ON for a fraction <code>D</code> (<strong>duty cycle</strong>, <code>0..100%</code>) of each period <code>T = 1 / f_PWM</code> and OFF for the rest. A human eye watching an LED or a spinning DC motor naturally averages fast pulses, so raw PWM works great there. By contrast, a <strong>true analog voltage</strong> sits steadily at an intermediate level — say <code>2.50 V</code> at every instant — without violently slamming between <code>0 V</code> and <code>5 V</code> hundreds or thousands of times a second.</p>
<p><strong>Everyday analogies that make the physics click immediately:</strong></p>
<ul>
<li><strong>Raw PWM = flickering a light switch on and off 500 times a second:</strong> Your eyes see half brightness, and a handheld multimeter set to DC voltage averages it to <code>2.50 V</code>. Yet an oscilloscope — or a fast electronic circuit connected to that pin — sees a brutal square wave slapping between <code>0 V</code> and <code>5 V</code>!</li>
<li><strong>PWM + RC low-pass filter = pouring buckets of water through a narrow funnel into a storage tank:</strong> The PWM pin opens and shuts a water tap in rapid bursts. The series resistor <code>R</code> is the <strong>narrow funnel</strong> that limits how fast water can rush in or drain out; the grounded capacitor <code>C</code> is the <strong>storage tank</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>). When the tap snaps shut, the tank keeps its water level instead of instantly dropping to empty. The height of water settles at the average flow rate <code>V_avg = D &times; V_HIGH</code> — with only a tiny surface bobbing called <strong>ripple</strong>!</li>
<li><strong>True DAC (Digital-to-Analog Converter) = a precision calibrated mixer faucet:</strong> Instead of slamming a valve wide open and slammed shut, silicon switches select an exact voltage tap on an internal resistor ladder (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>). Write code <code>128</code> and the pin immediately holds a smooth, steady intermediate voltage with <em>zero PWM switching ripple</em>.</li>
</ul>
<p><strong>Real-world situations &amp; “what if…?”</strong></p>
<ul>
<li><strong>In the IOT102 campus lab:</strong> You call <code>analogWrite(9, 128)</code> on a borrowed Arduino UNO, touch a multimeter to pin <code>D9</code>, and smile when the screen reads <code>2.50 V</code>. Then you wire <code>D9</code> straight into another Arduino’s <code>analogRead(A0)</code> to “send a 2.5 V reference signal.” Suddenly <code>A0</code> prints wild random bursts of <code>0</code> and <code>1023</code> — almost never <code>512</code>! Why? Because the ADC samples in microseconds and catches the raw PWM wave either fully HIGH (<code>5 V</code>) or fully LOW (<code>0 V</code>).</li>
<li><strong>Audio, industrial 0–10 V dimmers, and bench supplies:</strong> An audio power amplifier, a 0–10 V factory LED/fan controller, or a programmable voltage reference expects a clean continuous analog voltage. Feeding raw 490 Hz PWM into an audio amplifier blasts an ear-splitting 490 Hz buzz!</li>
<li><strong>What if you cast a computed float/int voltage straight to an 8-bit <code>uint8_t</code> DAC or PWM register without clamping?</strong> This belongs to the same family of unchecked numeric-conversion bugs as the famous <strong>Ariane 5 Flight 501</strong> disaster on <strong>June 4, 1996</strong>: 37 seconds after launch, converting a 64-bit floating-point horizontal velocity into a 16-bit signed integer triggered an unhandled Ada exception that shut down the guidance computers (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">ESA Inquiry Board Report</a>). On microcontrollers in C, it is even more insidious: instead of halting with an exception, writing <code>256</code> into an 8-bit <code>uint8_t</code> register <strong>silently wraps around to <code>0</code></strong> (snapping your heater, laser, or motor reference from 100% straight to 0%), and writing <code>-10</code> silently wraps around to <strong><code>246</code></strong> (blasting 96% power when you asked for off!).</li>
<li><strong>Security &amp; attacker angle — unclamped remote setpoints:</strong> In 2015, researchers Charlie Miller and Chris Valasek remotely hijacked a <strong>Jeep Cherokee</strong> over its Uconnect infotainment unit and injected forged CAN commands to control steering and braking, leading to a recall of roughly 1.4 million vehicles. On your own IoT stack (<a href="/courses/nodejs">Node.js</a> + MQTT + ESP32), if a remote dashboard or compromised MQTT message sends an out-of-range setpoint (<code>-50</code> or <code>999</code>) or rapid rail-to-rail oscillations to a DAC/PWM actuator, an unguarded firmware will obey blindly. Always enforce <strong>range clamping</strong> and <strong>slew-rate limiting</strong> on <em>both</em> the Node.js server and inside the microcontroller firmware!</li>
</ul>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Firmware Setpoint</span><span class="lz-d">Your C code computes a target voltage (e.g., <code>1650 mV</code>) and <strong>clamps</strong> it safely to valid bounds.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">DAC or PWM Engine</span><span class="lz-d">Either a true silicon DAC sets a steady voltage step directly, or a hardware Timer/LEDC emits fast PWM pulses.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">RC Filter (if PWM)</span><span class="lz-d">A 1st- or 2nd-order RC low-pass network averages the pulses into DC, trading off ripple against settling speed.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Op-Amp Buffer &amp; Load</span><span class="lz-d">A high-input-impedance buffer isolates the filter or weak DAC pin so the real load never drags the voltage down.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>analogWrite(9, 128)</code> outputs a flat 2.5 V DC.</strong> On Arduino UNO (ATmega328P), there is <strong>zero true DAC hardware</strong>. Calling <code>analogWrite(9, 128)</code> outputs a <code>490.20 Hz</code> square wave alternating between <code>0 V</code> and <code>5 V</code>. Your eyes and a slow DC multimeter average it, but an ADC input, op-amp comparator, audio amp, or 0–10 V analog controller sees sharp <code>5 V</code> edges. Whenever the receiver requires an actual voltage rather than average power, you MUST pass PWM through an RC low-pass filter (plus a buffer if the load draws current) or use a real DAC.</p></div>

<h3>1. True DAC on ESP32: real analog voltages straight from silicon</h3>
<p>Unlike Arduino UNO’s ATmega328P, the original <strong>ESP32</strong> (such as the ubiquitous <code>ESP32-WROOM-32</code> module on Wokwi and student dev boards) includes <strong>two independent 8-bit true DAC channels</strong> right on the silicon (<a href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">Espressif ESP32 Datasheet</a>):</p>
<ul>
<li><strong>DAC Channel 1:</strong> fixed physically to <strong><code>GPIO25</code></strong>.</li>
<li><strong>DAC Channel 2:</strong> fixed physically to <strong><code>GPIO26</code></strong>.</li>
</ul>
<p>Because each DAC has <strong>8-bit resolution</strong>, it accepts an unsigned integer from <code>0</code> to <code>255</code> (<code>2<sup>8</sup> = 256</code> discrete levels) and outputs a real analog voltage proportional to the chip’s analog power rail <code>VDD3P3_RTC</code> (nominally <code>3.3 V</code>):</p>
<p><code>V_out &approx; VDD3P3_RTC &times; (code / 255)</code></p>
<p>The smallest voltage step — called <strong>1 LSB (Least Significant Bit)</strong> — is <code>1 LSB = V_max / 255 &approx; 3.30 V / 255 &approx; 12.94 mV</code> <em>(or <code>code / 256</code> giving <code>12.89 mV/LSB</code> under the ideal resistor-string convention — the difference at mid-scale is only <code>6.47 mV</code>, less than <code>0.5 LSB</code>, and smaller than real silicon offset near the 0 V and 3.3 V rails!)</em>.</p>
<p><strong>Crucial ESP32 family caveat:</strong> Not every chip named “ESP32” has the same DAC pins — or any DAC at all! The <strong>original ESP32</strong> has <code>DAC1 = GPIO25</code> and <code>DAC2 = GPIO26</code>; <strong>ESP32-S2</strong> also has two 8-bit DACs, but on <strong><code>GPIO17</code> and <code>GPIO18</code></strong>; meanwhile popular newer variants like <strong>ESP32-S3</strong> and <strong>ESP32-C3</strong> <strong>have no internal DAC at all</strong> (we map the whole family in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">lesson 11.1</a>). Always check the exact variant’s datasheet before designing a PCB around internal DAC pins.</p>

<h4>1.1 Inside the ESP32 chip: three ways to drive the internal DAC</h4>
<p>The two DAC channels live inside ESP32’s <strong>RTC (Real-Time Clock) analog subsystem</strong>, powered by <code>VDD3P3_RTC</code>. Depending on what waveform you need, firmware can drive them in three ways:</p>
<ul>
<li><strong>Write a single value (<code>dacWrite</code>):</strong> Calling <code>dacWrite(25, 128)</code> sends your 8-bit code (<code>0..255</code>) straight to an internal 8-bit resistive network, switching its voltage tap in microseconds. Because that resistor network has a high output impedance (on the order of tens of k&Omega;), you must buffer the pin with an external op-amp before driving a load.</li>
<li><strong>Built-in hardware cosine wave:</strong> ESP32 contains a dedicated hardware cosine generator that outputs a continuous sine/cosine wave on the DAC pins automatically with <strong>0% CPU usage</strong> once started.</li>
<li><strong>Stream samples with DMA:</strong> To play arbitrary waveforms or short 8-bit voice clips without locking the CPU in a timing loop, ESP32 can feed sample arrays straight from memory into the DAC using DMA (covered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">lesson 12.4</a>).</li>
</ul>
<p><em>(Optional — advanced note, safe to skip on a first read: beneath Arduino’s <code>dacWrite()</code>, ESP-IDF uses <code>dac_oneshot</code> writing registers <code>RTC_IO_PAD_DAC1_REG</code> / <code>RTC_IO_PAD_DAC2_REG</code>, configures the hardware cosine wave via <code>SENS_SAR_DAC_CTRL1/2</code>, and streams audio buffers via DMA/I2S.)</em></p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">App Firmware (C/C++)</span><span class="lz-v">Computes target millivolts or reads a precomputed <code>const uint8_t sine_lut[]</code> in Flash; clamps strictly to <code>0..255</code>.</span></div>
<div class="lz-layer"><span class="lz-k">DAC Driver</span><span class="lz-v">Arduino <code>dacWrite(25, code)</code> sets one level immediately (or ESP-IDF starts the hardware cosine wave / DMA stream).</span></div>
<div class="lz-layer"><span class="lz-k">Silicon DAC Core</span><span class="lz-v">8-bit resistive network powered by <code>VDD3P3_RTC</code> (~3.3 V) selects 1 of 256 taps (high output impedance, tens of k&Omega;, zero PWM ripple).</span></div>
<div class="lz-layer"><span class="lz-k">External Buffer &amp; Load</span><span class="lz-v">An external RRIO op-amp follower or audio amp isolates the high-impedance DAC pin so real loads stay accurate and safe.</span></div>
</div>

<h4>1.2 Real-world limits of ESP32’s internal DAC — and when to use an external DAC IC</h4>
<p>ESP32’s built-in DAC is fantastic for learning, control references, waveforms, and simple voice prompts, but engineering reality brings three limits:</p>
<ol>
<li><strong>Only 8-bit resolution (<code>~12.9 mV</code> per step):</strong> Fine for dimming control or basic speech, too coarse for high-precision lab instrumentation or hi-fi music (where 12-bit to 24-bit is standard).</li>
<li><strong>Rail saturation &amp; supply sensitivity:</strong> Because the DAC uses <code>VDD3P3_RTC</code> directly as its reference, any <code>3.3 V</code> regulator sag shifts the output proportionally. Real silicon also exhibits slight non-linearity and offset right near <code>0 V</code> and <code>3.3 V</code> (just like the ESP32 ADC in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>).</li>
<li><strong>Weak output drive current:</strong> Do <strong>not</strong> connect an 8 &Omega; speaker, DC motor, or heavy LED straight to <code>GPIO25</code>/<code>GPIO26</code> — heavy current collapses the DAC voltage and risks stressing the analog stage. Always buffer with a 3.3 V rail-to-rail input/output (RRIO) op-amp voltage follower such as <code>MCP6001</code>/<code>MCP6002</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>) or an audio amplifier IC (like a PAM8403 / LM386).</li>
</ol>
<p>When your project needs <strong>12-bit precision</strong> or runs on a chip without an internal DAC (Arduino UNO, ESP32-C3, ESP32-S3), engineers add a tiny, inexpensive <strong>external DAC IC</strong>: for example, an <strong>I2C 12-bit DAC</strong> (like the popular <code>MCP4725</code>, 4,096 steps, ~<code>0.8 mV/step</code> at <code>3.3 V</code>), an <strong>SPI 12-bit DAC</strong> (like <code>MCP4921</code> for faster updates), or a dedicated <strong>I2S audio DAC</strong> (like <code>PCM5102A</code> or <code>MAX98357A</code>) for crisp digital music.</p>

<h4>1.3 Proof in live C code: 8-bit DAC quantization, the <code>uint8_t</code> wrap-around trap, and a 16-sample sine LUT (Demo 01)</h4>
<p><strong>C syntax note right here:</strong> Look at <code>(uint8_t)code</code> below. In C, casting a signed <code>int32_t</code> into an unsigned 8-bit <code>uint8_t</code> keeps only the lowest 8 bits (modulo 256). So <code>257 &rarr; 1</code> and <code>-11 &rarr; 245</code>! Also notice <code>static const uint8_t</code> (or a precomputed Lookup Table — <strong>LUT</strong>): computing <code>sin()</code> on every microsecond inside a timer interrupt is slow; precomputing 16 integer values once lets firmware output a wave with a single array read.</p>
<p>The pure C helper <code>dac_mv_to_code()</code> below is the <em>exact same logic</em> we will paste into our Wokwi ESP32 sketch in section 🔌:</p>
<pre><code class="language-c">// Excerpt from chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c
// Pure C helper: converts target millivolts to safe clamped 8-bit DAC code (0..255)
static uint8_t dac_mv_to_code(int32_t target_mv, int32_t vdd_mv) {
    if (vdd_mv &lt;= 0) return 0;
    if (target_mv &lt;= 0) return 0;
    if (target_mv &gt;= vdd_mv) return 255;
    int32_t code = (target_mv * 255 + vdd_mv / 2) / vdd_mv; // integer rounding
    if (code &lt; 0) code = 0;
    if (code &gt; 255) code = 255;
    return (uint8_t)code;
}</code></pre>
<p><strong>Compile and run Demo 01 on your laptop:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c -lm
./chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin</code></pre>
<div class="out">=== DEMO 01: DAC 8-BIT TREN ESP32, BAY TRAN UINT8 VA BANG TRA SONG SIN ===

-- A. Do phan giai 8 bit tai VDD = 3.300 V (256 muc: 0..255) --
  Quy uoc chia 255 (Vmax = 3.300 V): 1 LSB = 12.94 mV | code=128 -&gt; 1.6565 V
  Quy uoc chia 256 (Vmax = 3.287 V): 1 LSB = 12.89 mV | code=128 -&gt; 1.6500 V
  Chenh lech giua 2 quy uoc tai giua thang: 6.47 mV (&lt; 0.5 LSB)

-- B. Bay tran bit khi khong kep bien uint8_t (cung ho loi ep kieu Ariane 5, nhung C cuon vong im lang) --
  V_yeu_cau | Khong kep (code -&gt; V_ra) | Co kep an toan (code -&gt; V_ra)
    -150 mV | 245 -&gt; 3.171 V [TRAN!] |   0 -&gt; 0.000 V
       0 mV |   0 -&gt; 0.000 V         |   0 -&gt; 0.000 V
     825 mV |  64 -&gt; 0.828 V         |  64 -&gt; 0.828 V
    1650 mV | 128 -&gt; 1.656 V         | 128 -&gt; 1.656 V
    3290 mV | 254 -&gt; 3.287 V         | 254 -&gt; 3.287 V
    3320 mV |   1 -&gt; 0.013 V [TRAN!] | 255 -&gt; 3.300 V
    3600 mV |  22 -&gt; 0.285 V [TRAN!] | 255 -&gt; 3.300 V

-- C. Bang tra (LUT) 16 mau cho song sin 1000 Hz (fs = 16000 mau/giay) --
  Mau | Goc (do) | Ly tuong (V) | Ma DAC | V_ra (V) | Sai so (mV)
    0 |     0.0  |    1.650     |  128   |  1.656   |  +6.47 mV
    1 |    22.5  |    2.281     |  176   |  2.278   |  -3.78 mV
    2 |    45.0  |    2.817     |  218   |  2.821   |  +4.45 mV
    3 |    67.5  |    3.174     |  245   |  3.171   |  -3.81 mV
    4 |    90.0  |    3.300     |  255   |  3.300   |  +0.00 mV
…
   12 |   270.0  |    0.000     |    0   |  0.000   |  +0.00 mV
…
  Sai so luong tu cuc dai cua bang LUT 8 bit: 6.47 mV (&lt;= 0.5 LSB = 6.47 mV)
  Mang C: {128, 176, 218, 245, 255, 245, 218, 176, 128, 79, 37, 10, 0, 10, 37, 79}</div>
<p>Stare at Part B for a second — that is a classic production bug caught in black and white: asking for <code>3320 mV</code> (just <code>20 mV</code> above <code>3.3 V</code>!) without clamping wraps <code>257</code> straight down to <strong><code>code = 1</code> (<code>0.013 V</code>)</strong>, and asking for <code>-150 mV</code> wraps to <strong><code>code = 245</code> (<code>3.171 V</code>)</strong>! With three lines of bounds clamping inside <code>dac_mv_to_code()</code>, the output saturates cleanly at <code>0.000 V</code> and <code>3.300 V</code>. And in Part C, our 16-sample sine LUT hits every single point within <code>&plusmn;6.47 mV</code> (<code>&le; 0.5 LSB</code>); stepping through those 16 codes at <code>16,000 samples/second</code> (every <code>62.5 &mu;s</code>) generates a <code>1000 Hz</code> sine wave directly on <code>GPIO25</code>!</p>

<h3>2. Turning PWM into a real analog voltage with an RC low-pass filter</h3>
<p>What if you are on an <strong>Arduino UNO</strong>, <strong>ESP32-C3</strong>, <strong>ESP32-S3</strong>, or <strong>Raspberry Pi Pico</strong> — chips with <em>no internal DAC</em> — and you need a smooth DC voltage (say, a <code>0..5 V</code> reference or a dimming control voltage) without buying an external DAC chip? You only need <strong>two dirt-cheap components</strong>: one resistor <code>R</code> in series with the PWM pin, and one capacitor <code>C</code> from the output node to <code>GND</code>.</p>
<p><strong>How the RC low-pass filter works mathematically (building on <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>):</strong></p>
<ul>
<li><strong>DC average voltage:</strong> Because a capacitor blocks steady DC current once charged, the average voltage across <code>C</code> equals the average value of the PWM wave: <strong><code>V_avg = D &times; V_HIGH</code></strong> (assuming no heavy load is stealing current!).</li>
<li><strong>Time constant &amp; cutoff frequency:</strong> <strong><code>&tau; = R &times; C</code></strong> (seconds) and <strong><code>f_c = 1 / (2&pi; R C)</code></strong> (Hz). Frequencies much lower than <code>f_c</code> (like DC and slow control changes) pass right through; frequencies much higher than <code>f_c</code> (like the PWM carrier <code>f_PWM</code> and its harmonics) get strongly attenuated toward ground through <code>C</code>.</li>
<li><strong>Peak-to-peak ripple (<code>V_pp</code>):</strong> During every ON pulse (<code>t_ON = D &times; T</code>), the capacitor charges slightly upward; during every OFF gap (<code>t_OFF = (1 &minus; D) &times; T</code>), it discharges slightly downward. When <code>&tau; &gg; T</code> (which is always true in a decent filter), the steady-state peak-to-peak sawtooth ripple simplifies to one of the most useful formulas in embedded hardware:
  <br><strong><code>V_pp &approx; V_HIGH &times; D &times; (1 &minus; D) / (f_PWM &times; R &times; C)</code></strong></li>
<li><strong>Worst-case ripple happens at 50% duty cycle (<code>D = 0.5</code>):</strong> Because <code>D &times; (1 &minus; D)</code> reaches its maximum <code>0.25</code> at <code>D = 0.5</code> (and drops to <code>0</code> at <code>D = 0</code> or <code>D = 1</code>!), you ALWAYS size your filter for the worst case:
  <br><strong><code>V_pp,max &approx; V_HIGH / (4 &times; f_PWM &times; R &times; C)</code></strong></li>
<li><strong>Settling time (how fast the output reacts to a new setpoint):</strong> After you change the PWM duty cycle, the capacitor climbs exponentially: <code>1&tau; &rarr; 63.2%</code>, <code>3&tau; &rarr; 95.0%</code>, <strong><code>4.61&tau; &rarr; 99.0%</code></strong> (<code>&minus;ln(0.01) &times; &tau;</code>), and <code>5.55&tau; &rarr; 99.61%</code> (within 1 LSB of an 8-bit step).</li>
</ul>


<h4>2.1 Proof in live C code: Duty sweep, the ripple-vs-speed trade-off, and the “free lunch” of higher <code>f_PWM</code> (Demo 02)</h4>
<p>Demo 02 (<code>chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c</code>) solves both the <strong>exact closed-form exponential steady state</strong> (<code>a = exp(&minus;D&middot;T/&tau;)</code>, <code>b = exp(&minus;(1&minus;D)&middot;T/&tau;)</code>) AND runs a <strong>160-nanosecond time-step simulation</strong> of a step from <code>0 V &rarr; 2.50 V</code> (example model: ideal <code>0..V_HIGH</code> PWM pin and ideal <code>R, C</code>):</p>
<pre><code class="language-c">// Excerpt from chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c
// Exact steady-state min/max/ripple of a 1st-order RC filter driven by 0..V_HIGH PWM
double tau = r_ohm * c_farad;
double T = 1.0 / f_pwm;
double a = exp(-duty * T / tau);
double b = exp(-(1.0 - duty) * T / tau);
s.v_max = v_high * (1.0 - a) / (1.0 - a * b);
s.v_min = s.v_max * b;
s.v_pp_exact  = s.v_max - s.v_min;
s.v_pp_approx = v_high * duty * (1.0 - duty) / (f_pwm * tau);</code></pre>
<p><strong>Compile and run Demo 02:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c -lm
./chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song</code></pre>
<div class="out">=== DEMO 02: PWM + BO LOC RC — DIEN AP TRUNG BINH, GON SONG VA TOC DO ===

-- A. Quet Duty Cycle tren UNO (f_PWM = 490.20 Hz, R = 10 kOhm, C = 10 uF, tau = 100 ms) --
  Duty  | V_avg (V) | V_min (V) | V_max (V) | V_pp chinh xac | V_pp xap xi
     0% |   0.000   |   0.000   |   0.000   |     0.00 mVpp  |    0.00 mVpp
    10% |   0.500   |   0.495   |   0.505   |     9.18 mVpp  |    9.18 mVpp
    25% |   1.250   |   1.240   |   1.260   |    19.12 mVpp  |   19.12 mVpp
    50% |   2.500   |   2.487   |   2.513   |    25.50 mVpp  |   25.50 mVpp
    75% |   3.750   |   3.740   |   3.760   |    19.12 mVpp  |   19.12 mVpp
    90% |   4.500   |   4.495   |   4.505   |     9.18 mVpp  |    9.18 mVpp
   100% |   5.000   |   5.000   |   5.000   |     0.00 mVpp  |    0.00 mVpp
  =&gt; Gon song dat DINH tai Duty = 50% (D*(1-D) = 0.25) va bang 0 tai 0% / 100%!

-- B. Danh doi kinh dien tai Duty = 50% (Gon song V_pp vs Thoi gian on dinh 99%) --
  Cau hinh                    |  tau (ms) |  fc (Hz) | V_pp max (mV) | t_99% (ms)
  UNO 490 Hz   | 10k + 1 uF   |     10.00 |    15.92 |        254.78 |      46.05
  UNO 490 Hz   | 10k + 10 uF  |    100.00 |     1.59 |         25.50 |     460.52
  UNO 490 Hz   | 10k + 100 uF |   1000.00 |     0.16 |          2.55 |    4605.17
  UNO 62.5 kHz | 10k + 1 uF   |     10.00 |    15.92 |          2.00 |      46.05
  UNO 62.5 kHz | 10k + 0.1 uF |      1.00 |   159.15 |         20.00 |       4.61
  ESP32 78 kHz | 10k + 0.1 uF |      1.00 |   159.15 |         10.56 |       4.61
  =&gt; Tang f_PWM tu 490 Hz len 62.5 kHz (x127) giam gon song 127 lan MA KHONG CHAM DI!

-- C. Dap ung bac thang 0 V -&gt; 2.50 V (UNO 62.5 kHz, 10 kOhm + 1 uF, tau = 10 ms) --
  Thoi gian | Ty le tau | V_tu mo phong | Ly thuyet 2.5*(1-e^-t/tau) | Sai lech
      0 ms  |    0.0 tau |    0.0000 V   |          0.0000 V          |  +0.00 mV
      5 ms  |    0.5 tau |    0.9845 V   |          0.9837 V          |  +0.82 mV
     10 ms  |    1.0 tau |    1.5797 V   |          1.5803 V          |  -0.63 mV
     20 ms  |    2.0 tau |    2.1608 V   |          2.1617 V          |  -0.86 mV
     30 ms  |    3.0 tau |    2.3746 V   |          2.3755 V          |  -0.95 mV
     46 ms  |    4.6 tau |    2.4739 V   |          2.4749 V          |  -0.99 mV
     50 ms  |    5.0 tau |    2.4822 V   |          2.4832 V          |  -0.99 mV
     60 ms  |    6.0 tau |    2.4928 V   |          2.4938 V          |  -1.00 mV</div>
<p>Read those three tables like a hardware designer (remember: <code>V_pp</code> is the sawtooth wobble height, and <code>t_99%</code> is how long you wait for the voltage to settle):</p>
<ol>
<li><strong>Part A proves the symmetry of ripple:</strong> At <code>490.20 Hz</code> with <code>10 k&Omega; + 10 &mu;F</code>, the quick formula <code>V_HIGH&middot;D&middot;(1&minus;D)/(f_PWM&middot;RC)</code> matches the exact exponential math to <code>0.00 mV</code>. Ripple is symmetric around <code>50%</code> (<code>10%</code> equals <code>90%</code>, <code>25%</code> equals <code>75%</code>), peaks at <code>25.50 mVpp</code> at <code>50%</code>, and drops to zero at <code>0%</code> and <code>100%</code>.</li>
<li><strong>Part B reveals the golden lever — raise <code>f_PWM</code> first, NOT <code>C</code>:</strong> Look at rows 1–3 on UNO’s default <code>490 Hz</code>: enlarging the capacitor from <code>1 &mu;F &rarr; 10 &mu;F &rarr; 100 &mu;F</code> shrinks ripple down to <code>2.55 mVpp</code>, but settling time bloats from <code>46 ms</code> to an unusable <strong><code>4.61 seconds</code></strong>! Now look at row 4: keep the small <code>10 k&Omega; + 1 &mu;F</code> filter and raise <code>f_PWM</code> to <code>62.5 kHz</code> (changing the timer prescaler from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>). Ripple collapses from <code>254.78 mVpp</code> down to <strong><code>2.00 mVpp</code></strong> while settling time stays fast at <code>46.05 ms</code>!</li>
<li><strong>Part C catches the real physics at <code>60 ms</code>:</strong> Why does the simulated capacitor voltage sit <code>-1.00 mV</code> below the smooth theoretical charging curve <code>2.5 &times; (1 &minus; e<sup>&minus;t/&tau;</sup>)</code> at <code>60 ms</code>? Because we sampled right after the LOW half-cycle — catching the exact bottom trough of the <code>2.00 mVpp</code> ripple (<code>&minus;V_pp / 2 = &minus;1.00 mV</code>)!</li>
</ol>
<div class="callout ok"><p><strong>One-sentence rule of thumb:</strong> <strong>Raising <code>f_PWM</code> shrinks ripple without slowing your filter down; enlarging <code>C</code> shrinks ripple too, but makes the voltage respond much more slowly.</strong></p></div>
<p><strong>How do you actually raise <code>f_PWM</code> in real firmware?</strong> On Arduino UNO (ATmega328P, 16 MHz), avoid touching Timer0 (which drives <code>millis()</code> and <code>delay()</code>!) and instead switch <strong>Timer2</strong> (pins <code>D3</code>/<code>D11</code>) or <strong>Timer1</strong> (pins <code>D9</code>/<code>D10</code>) to prescaler <code>N = 1</code> in Fast PWM 8-bit mode (<code>16 MHz / 256 = 62.5 kHz</code>, or Phase-Correct <code>16 MHz / 510 = 31.37 kHz</code>). On <strong>ESP32</strong>, the hardware <strong>LEDC</strong> peripheral makes this a one-liner: <code>ledcAttach(pin, 78125, 10)</code> runs 10-bit PWM at <code>78.125 kHz</code> (<code>80 MHz / 1024</code>), or <code>ledcAttach(pin, 312500, 8)</code> runs 8-bit PWM at <code>312.5 kHz</code> — giving you clean, fast analog outputs on virtually any GPIO pin!</p>

<h3>3. Ripple, load sag, GPIO surge current, and 2nd-order RC filters</h3>
<p>You built a beautiful <code>10 k&Omega; + 10 &mu;F</code> RC filter, measured <code>2.50 V</code> with your multimeter, and then plugged it into your actual circuit. Suddenly the voltage drops to <code>1.25 V</code> — half of what you commanded! What went wrong?</p>
<p><strong>1. The load-impedance voltage divider (Hiệu ứng tải kéo sụt áp).</strong> Your filter’s resistor <code>R</code> sits directly in series with whatever load <code>R_load</code> you connect to the output (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3</a>). They form a voltage divider:</p>
<p><code>V_loaded = V_open &times; R_load / (R + R_load)</code></p>
<p>If <code>R = 10 k&Omega;</code> and your next stage has input resistance <code>R_load = 10 k&Omega;</code>, you lose <strong>50%</strong> of your voltage immediately! Even with <code>R_load = 100 k&Omega;</code> (<code>10&times; R</code>), you still lose <code>9.09%</code> — destroying an 8-bit DAC’s accuracy. To keep load error under <code>1%</code> without a buffer, you need <strong><code>R_load &ge; 100 &times; R</code></strong>. Whenever the load draws real current (an LED, a low-ohm input, a buzzer, or a control coil), insert a <strong>unity-gain op-amp voltage follower</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>) right after the capacitor. Its megaohm/gigaohm input draws virtually zero current from the RC filter, while its low-impedance output holds the voltage rock steady under load. <strong>Op-amp choice matters:</strong> pick a <strong>Rail-to-Rail Input/Output (RRIO)</strong> op-amp rated for a single <code>3.3 V</code>/<code>5 V</code> supply (such as <code>MCP6001</code> or <code>MCP6002</code>). No single-supply op-amp can pull all the way down to an exact <code>0.000 V</code> under load — for example, a classic single-supply <code>LM358</code> bottoms out around <code>20–50 mV</code> (and cannot swing within ~<code>1.5 V</code> of the top rail), while an old <code>LM741</code> will not work at all on a single <code>3.3 V</code>/<code>5 V</code> rail.</p>
<p><strong>2. Why you cannot just shrink <code>R</code> to <code>50 &Omega;</code>.</strong> A natural reflex is: “If <code>R = 10 k&Omega;</code> causes load sag, let me make <code>R = 50 &Omega;</code>!” Bad idea! At power-on, an empty capacitor behaves momentarily like a dead short to ground, so the peak current rushing out of the GPIO pin is <code>I_peak = V_HIGH / R</code>. At <code>5 V / 50 &Omega; = 100 mA</code>, you shatter ATmega328P’s <strong>Absolute Maximum Ratings (DC current per I/O pin = 40 mA; recommended operating level = 20 mA)</strong> and risk burning the pin’s internal MOSFET! Keeping <strong><code>R &ge; 1 k&Omega;</code></strong> caps peak surge current to <code>&le; 5 mA</code> on a 5 V UNO (and <code>&le; 3.3 mA</code> on a 3.3 V ESP32), keeping your microcontroller completely safe.</p>
<p><strong>3. Breaking the 1st-order bottleneck with a 2nd-order RC filter.</strong> What if you are stuck at a low PWM frequency (like UNO’s default <code>490 Hz</code> because a library owns the timer) and need BOTH low ripple AND reasonable speed? Cascade a <strong>second RC stage</strong> (<code>R1-C1 &rarr; R2-C2</code>)! A 1st-order RC filter attenuates high frequencies at <code>-20 dB/decade</code> (10&times; drop per 10&times; frequency); a 2nd-order filter drops at <strong><code>-40 dB/decade</code></strong> (100&times; drop per 10&times; frequency!). Even better, tapering the second stage to higher impedance (for example <code>R2 = 10 &times; R1</code>, <code>C2 = C1 / 10</code>, same time constant <code>&tau;</code> per stage) prevents Stage 2 from heavily loading Stage 1.</p>


<h4>3.1 Proof in live C code: Load sag, GPIO surge limits, and 1st-order vs. 2nd-order RC simulation (Demo 03)</h4>
<p>Demo 03 (<code>chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c</code>) calculates load sag across six loads, checks GPIO peak surge current against ATmega328P’s <code>40 mA</code> limit, and solves the <strong>coupled differential equations</strong> of two 2nd-order RC filters directly in time:</p>
<pre><code class="language-c">// Excerpt from chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c
// Coupled ODEs for a 2nd-order passive RC filter (R1-C1 feeding R2-C2 directly)
double i1 = (vin - v1) / r1;        // current entering node 1 from PWM pin
double i2 = (v1 - v2) / r2;         // current stolen by stage 2 from node 1
double dv1 = (i1 - i2) / c1;        // net charge rate on capacitor C1
double dv2 = i2 / c2;               // charge rate on output capacitor C2
v1 += dv1 * dt;
v2 += dv2 * dt;</code></pre>
<p><strong>Compile and run Demo 03:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2 chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c -lm
./chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2</code></pre>
<div class="out">=== DEMO 03: HIEU UNG TAI KEO SUT AP, DONG DINH CHAN GPIO VA LOC RC BAC 2 ===

-- A. Hieu ung tai R_load noi thang sau loc RC (R = 10 kOhm, muc dich = 2.500 V) --
  Tai noi vao dau ra       | V_thuc (V) | Sut ap so voi 2.50 V | Danh gia
  Op-amp buffer (~1 GOhm) |   2.500    |       -  0.00%       | Chuan (&lt;0.5%)
  1 MOhm (tai rat nhe)   |   2.475    |       -  0.99%       | Lech nhe
  100 kOhm (10x R)       |   2.273    |       -  9.09%       | Lech nhe
  10 kOhm  (bang R!)     |   1.250    |       - 50.00%       | SUT AP NANG!
  1 kOhm   (tai trung)   |   0.227    |       - 90.91%       | SUT AP NANG!
  220 Ohm  (co LED/loa)  |   0.054    |       - 97.85%       | SUT AP NANG!

-- B. Dong xung dinh khi nap tu rong (V_pin = 5.0 V, nguong toi da ATmega328P = 40 mA) --
  R loc (Ohm) | I_dinh = 5V/R | Trang thai chan GPIO UNO
         50   |   100.00 mA   | NGUY HIEM (vuot 40 mA tuyet doi!)
        100   |    50.00 mA   | NGUY HIEM (vuot 40 mA tuyet doi!)
        330   |    15.15 mA   | An toan
       1000   |     5.00 mA   | An toan
       4700   |     1.06 mA   | An toan
      10000   |     0.50 mA   | An toan

-- C. So sanh loc RC bac 1 vs bac 2 (UNO 490.20 Hz, 5.0 V, Duty = 50%) --
  Mach loc                              | V_tb (V) | Gon song V_pp | On dinh 99%
  Bac 1: 10k + 10 uF                    |  2.500   |   25.50 mVpp  |   461.0 ms
  Bac 1: 10k + 47 uF (tang tu ~5x)      |  2.499   |    5.47 mVpp  |  2166.5 ms
  Bac 2 deu: 10k+2.2uF -&gt; 10k+2.2uF     |  2.500   |    1.34 mVpp  |   275.4 ms
  Bac 2 lech 10x: 2.2k+4.7uF-&gt;22k+0.47uF|  2.500   |    6.08 mVpp  |    77.5 ms
  =&gt; Loc bac 2 giam gon song hon ~5-10 lan trong khi NHANH HON gap 3-10 lan!</div>
<p>Look at Part C — that result alone justifies adding one extra resistor and one extra capacitor! At UNO’s slow <code>490.20 Hz</code>, a 1st-order <code>10 k&Omega; + 47 &mu;F</code> filter gives <code>5.47 mVpp</code> ripple but takes a sluggish <strong><code>2.17 seconds</code></strong> to settle! Replacing it with a 2nd-order filter (<code>10 k&Omega; + 2.2 &mu;F &rarr; 10 k&Omega; + 2.2 &mu;F</code>) cuts ripple <strong>4&times; lower</strong> (to just <strong><code>1.34 mVpp</code></strong>) while settling nearly <strong>8&times; faster</strong> (<code>275.4 ms</code>)! And the 10&times;-tapered 2nd-order filter (<code>2.2 k&Omega; + 4.7 &mu;F &rarr; 22 k&Omega; + 0.47 &mu;F</code>) delivers nearly the same ripple (<code>6.08 mVpp</code>) while settling in just <strong><code>77.5 ms</code></strong> — <strong>28&times; faster</strong> than <code>10 k&Omega; + 47 &mu;F</code>! Remember: because Stage 2 now ends with <code>22 k&Omega;</code> in series, always buffer it with an op-amp follower before feeding a real load.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — wiring an LED, speaker, or low-ohm load straight onto an RC filter or ESP32 DAC pin, or choosing <code>R &lt; 1 k&Omega;</code>.</strong> A <code>220 &Omega;</code> load on a <code>10 k&Omega;</code> RC filter collapses <code>2.50 V</code> down to <code>0.054 V</code> (<code>-97.85%</code>!). Conversely, dropping <code>R</code> to <code>50 &Omega;</code> pulls <code>100 mA</code> peak surge current into an empty capacitor, exceeding ATmega328P’s <code>40 mA</code> absolute maximum. Always keep <code>R &ge; 1 k&Omega;</code> and buffer the output with an op-amp voltage follower (or drive power loads like LEDs and DC motors with raw PWM + a MOSFET instead of filtering!).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — slapping a giant <code>1000 &mu;F</code> capacitor on 490 Hz PWM (and assuming every ESP32 has a DAC).</strong> A <code>10 k&Omega; + 1000 &mu;F</code> filter has <code>&tau; = 10 seconds</code>, so reaching 99% of your new target takes <strong>46 seconds</strong>! Raise <code>f_PWM</code> first or switch to a 2nd-order filter. Likewise, never assume every “ESP32” board has <code>GPIO25/26</code> DAC pins: ESP32-S2 moves its DAC to <code>GPIO17/18</code>, while ESP32-S3 and ESP32-C3 have no internal DAC at all, so check the datasheet before ordering parts.</p></div>

<div class="callout danger"><p><strong>Electrical &amp; hardware safety rules for analog outputs:</strong> (1) <strong>Never drive DC motors, relay coils, or 8 &Omega; speakers directly from ESP32 DAC pins (<code>GPIO25/26</code>) or a filtered PWM node</strong> — use a MOSFET + flyback diode (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>) for motors/relays or an audio amplifier IC for speakers. (2) <strong>Never connect a 5 V Arduino PWM/RC output straight into a 3.3 V ESP32 pin</strong> without a voltage divider (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>). (3) <strong>Do NOT build mains 220 V AC dimmers yourself</strong> — AC phase-control dimmers sit directly on lethal mains voltage; keep microcontroller ground strictly isolated from 220 V AC and use certified isolated modules or browser simulators only. (4) <strong>Boot/reset glitches &amp; ESP32 strapping pins:</strong> while an MCU boots, GPIO pins can sit in different states (floating, internal pull-up/pull-down, or brief pulses) before <code>setup()</code> runs — for safety-critical analog actuators (heaters, lasers, valves), add an external pull-down resistor (e.g., <code>100 k&Omega;</code> to GND after a buffer or at the driver input) so the default state is safely OFF. <strong>Warning on ESP32:</strong> never connect a pull-down (or pull-up) resistor directly to <strong>strapping pins (<code>GPIO0</code>, <code>GPIO2</code>, <code>GPIO5</code>, <code>GPIO12</code>, <code>GPIO15</code>)</strong>, because altering their reset voltage can prevent the chip from booting (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">lesson 11.1</a> for the full ESP32 pin map).</p></div>

<h3>4. Designing and choosing your analog output: E12 calculator and decision map</h3>
<p>In real engineering, you do not guess <code>R</code> and <code>C</code> by trial and error. You start from two requirements: maximum allowed ripple <code>V_pp,max</code> (typically <code>&le; 0.5 LSB</code> of your desired resolution) and maximum allowed settling time <code>t_99%</code>. Those two numbers immediately bracket the allowable time constant <code>&tau; = R &times; C</code>:</p>
<ul>
<li><strong>Lower bound from ripple:</strong> <code>&tau;_min = V_HIGH / (4 &times; f_PWM &times; V_pp,max)</code></li>
<li><strong>Upper bound from speed:</strong> <code>&tau;_max = t_99% / 4.605</code></li>
</ul>
<p>If <code>&tau;_min &gt; &tau;_max</code>, a 1st-order RC filter is <strong>mathematically impossible</strong> at that <code>f_PWM</code> — you MUST raise <code>f_PWM</code>, move to a 2nd-order filter, or use a true DAC! <strong>What is the standard E12 series?</strong> You cannot walk into a parts store and buy an arbitrary <code>2.3 k&Omega;</code> resistor — off-the-shelf passive components are manufactured in standardized preferred-number steps. The widely stocked <strong>E12 series</strong> (<code>&plusmn;10%</code> tolerance, 12 values per decade) uses <code>10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 &times; 10<sup>n</sup></code> (e.g., <code>2.2 k&Omega;</code>, <code>4.7 k&Omega;</code>, <code>10 k&Omega;</code>), so our design script picks real E12 values you can actually buy. Let us automate this check in Node.js (Demo 04, <code>chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code>):</p>
<pre><code class="language-javascript">// Excerpt from chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs
// Computes the feasible tau window [tauMinRipple .. tauMaxSettle] and picks fastest safe E12 pair
const tauMinRipple = (vHigh / (4 * fPwm * (maxRippleMv / 1000)));
const tauMaxSettle = (maxSettleMs / 1000) / Math.log(100); // t_99% = 4.605 * tau
// Rejects any R where GPIO peak surge current (vHigh / r) exceeds 5.0 mA</code></pre>
<p><strong>Run Demo 04 with Node.js:</strong></p>
<pre><code class="language-bash">node chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code></pre>
<div class="out">=== DEMO 04: CONG CU CHON R-C CHUAN E12 CHO BO LOC PWM (NODE.JS) ===

  Bai toan                                 | tau_min..max (ms) | Ket qua chon E12
  Case 1: UNO 490 Hz  (&lt;=10 mVpp, &lt;=50 ms)  |     255.00..10.86 | KHONG KHA THI BAC 1 -&gt; tang f_PWM / bac 2 / DAC that!
  Case 2: UNO 62.5 kHz (&lt;=10 mVpp, &lt;=50 ms) |       2.00..10.86 | R=2.2 kOhm, C=1 uF -&gt; Vpp=9.09 mV, t99=10.1 ms, Ipk=2.27 mA
  Case 3: ESP32 78 kHz (&lt;=3 mVpp, &lt;=25 ms)  |        3.52..5.43 | R=8.2 kOhm, C=470 nF -&gt; Vpp=2.74 mV, t99=17.7 ms, Ipk=0.40 mA
  Case 4: ESP32 78 kHz (&lt;=10 mVpp, &lt;=1 ms)  |        1.06..0.22 | KHONG KHA THI BAC 1 -&gt; tang f_PWM / bac 2 / DAC that!

-- Ban ghi JSON cau hinh bo loc dat chuan (luu tai lieu / dashboard) --
[
  {
    "scenario": "Case 2: UNO 62.5 kHz (&lt;=10 mVpp, &lt;=50 ms)",
    "r_ohm": 2200,
    "c_nf": 1000,
    "fc_hz": 72.34,
    "ripple_mvpp": 9.09,
    "settle_99_ms": 10.13
  },
  {
    "scenario": "Case 3: ESP32 78 kHz (&lt;=3 mVpp, &lt;=25 ms)",
    "r_ohm": 8200,
    "c_nf": 470,
    "fc_hz": 41.3,
    "ripple_mvpp": 2.74,
    "settle_99_ms": 17.75
  }
]</div>
<p>Look how cleanly the window <code>tau_min..tau_max</code> tells the whole engineering story: in Case 1 (<code>490 Hz</code>), ripple demands <code>&tau; &ge; 255 ms</code> while speed demands <code>&tau; &le; 10.86 ms</code> — an impossible gap! Raising UNO’s PWM to <code>62.5 kHz</code> (Case 2) opens a wide feasible window (<code>2.00..10.86 ms</code>), instantly landing on standard <code>2.2 k&Omega; + 1 &mu;F</code> (<code>9.09 mVpp</code>, <code>10.1 ms</code>, safe <code>2.27 mA</code> surge). And Case 4 shows why even fast PWM cannot always replace a true DAC when you need sub-millisecond settling (like waveform synthesis or audio)!</p>

<table>
<thead><tr><th>Method</th><th>Typical Resolution</th><th>Ripple &amp; Speed</th><th>Extra Hardware</th><th>Best Used For</th></tr></thead>
<tbody>
<tr><td><strong>Raw PWM (no filter)</strong></td><td>8–16 bit (timer)</td><td>Full rail switching; instant avg</td><td>MOSFET / driver only</td><td>LED dimming, DC motors (lesson 9.4), heaters</td></tr>
<tr><td><strong>High-freq PWM + 1st-order RC</strong></td><td>8–12 bit</td><td>Low ripple if <code>f_PWM &gg; f_c</code>; ms settling</td><td>1 R + 1 C (+ op-amp buffer)</td><td>Slow DC setpoints, 0–10 V dimmers, UNO/ESP32-C3</td></tr>
<tr><td><strong>PWM + 2nd-order RC + Buffer</strong></td><td>8–12 bit</td><td>Very low ripple (-40 dB/dec); faster</td><td>2 R + 2 C + 1 op-amp</td><td>Low-<code>f_PWM</code> MCUs needing clean DC</td></tr>
<tr><td><strong>ESP32 Internal DAC (GPIO25/26)</strong></td><td>8 bit (256 steps)</td><td>Zero PWM ripple; &mu;s settling</td><td>Op-amp / audio amp buffer</td><td>Waveforms, simple voice prompts, control refs on ESP32</td></tr>
<tr><td><strong>External I2C/SPI DAC (e.g. MCP4725)</strong></td><td>12–16 bit</td><td>Zero PWM ripple; high linearity</td><td>1 tiny IC + decoupling cap</td><td>Lab power supplies, precision analog calibration</td></tr>
<tr><td><strong>I2S Audio DAC (e.g. PCM5102A)</strong></td><td>16–32 bit</td><td>Studio-grade audio; DMA-fed</td><td>I2S DAC + speaker amp</td><td>Music, voice assistants, sound synthesis</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Driving an LED, DC motor, or heater?</div><div class="lz-nsub">Stop right here — do <strong>NOT</strong> add an RC filter! Raw PWM + MOSFET wastes almost no heat and is what those loads expect.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need a slow DC voltage (setpoint / dimmer) on UNO or ESP32-C3?</div><div class="lz-nsub">Raise <code>f_PWM</code> (31–78 kHz+), add a 1st- or 2nd-order RC filter sized via Demo 04, and follow with an op-amp buffer.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Need fast waveforms or zero-ripple DC on original ESP32?</div><div class="lz-nsub">Use internal 8-bit <code>DAC1</code> (<code>GPIO25</code>) or <code>DAC2</code> (<code>GPIO26</code>), plus an op-amp/audio amp buffer if driving a load.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Need 12-bit precision or better accuracy than <code>&plusmn;13 mV</code>?</div><div class="lz-nsub">Add an external I2C/SPI DAC (like <code>MCP4725</code>) with a clean reference voltage.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Playing music or crisp speech?</div><div class="lz-nsub">Skip 8-bit DAC and PWM — use a dedicated I2S audio DAC + Class-D amplifier fed by DMA.</div></div></div>
</div>

<div class="note-ct"><strong>Connecting to your own Node.js + PostgreSQL stack (<code>cuongthai.com</code>):</strong> Suppose your smart-home dashboard sends a dimming level or analog setpoint (<code>0..3300 mV</code>) over MQTT/HTTP to an ESP32. Validate and clamp the range in your Express/Node.js API first, log both the requested setpoint and the firmware’s actual clamped DAC/PWM code into PostgreSQL, and STILL enforce <code>dac_mv_to_code()</code> clamping plus a maximum step-change per tick (slew-rate limit) inside the ESP32 firmware so a malformed packet or power glitch never slams the actuator!</div>

<h3>Step-by-step: run all four demos on your laptop</h3>
<p>Open a terminal inside the course folder (works on macOS, Linux, and Windows with GCC/Clang + Node.js 22+; zero external packages needed):</p>
<pre><code class="language-bash"># 1. ESP32 8-bit DAC quantization, uint8 wrap-around trap, and 16-sample sine LUT
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c -lm
./chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin

# 2. PWM + 1st-order RC filter: duty sweep, ripple-vs-speed trade-off, step response
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c -lm
./chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song

# 3. Load sag, GPIO surge current check, and 1st-order vs 2nd-order RC filters
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2 chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c -lm
./chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2

# 4. Automated E12 R-C component picker in Node.js
node chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code></pre>

<h3>🔌 Try it in a simulator</h3>
<p>You do not need an oscilloscope or physical ESP32 to <em>see</em> RC ripple, load sag, op-amp buffering, and clamped ESP32 LEDC PWM with your own eyes. Both simulators below run directly in your browser with <strong>no account required</strong> (Wokwi lets you create and run new projects without signing in; Falstad needs no login at all).</p>

<h4>Simulator A — See PWM ripple, load sag, and op-amp buffering live on Falstad</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>, choose <em>Circuits &rarr; Blank Circuit</em> (exact menu names may vary slightly by version), and wire this minimal circuit:</p>
<table>
<thead><tr><th>Component</th><th>From pin / node</th><th>To pin / node</th><th>Value / Setting</th></tr></thead>
<tbody>
<tr><td>Square Wave Voltage Source (<em>Inputs and Sources &rarr; Add A/C Voltage Source</em>, edit Waveform = Square)</td><td><code>GND</code></td><td>Node <code>PWM_IN</code></td><td><code>2.5 V</code> Max Voltage, <code>2.5 V</code> DC Offset (creates <code>0..5 V</code>), <code>490 Hz</code>, <code>50%</code> Duty</td></tr>
<tr><td>Resistor <code>R1</code></td><td>Node <code>PWM_IN</code></td><td>Node <code>V_OUT</code></td><td><code>10 k&Omega;</code></td></tr>
<tr><td>Capacitor <code>C1</code></td><td>Node <code>V_OUT</code></td><td><code>GND</code></td><td><code>10 &mu;F</code></td></tr>
<tr><td>Optional Load Test <code>R_load</code></td><td>Node <code>V_OUT</code></td><td><code>GND</code></td><td><code>10 k&Omega;</code> (add in Step 3!)</td></tr>
</tbody>
</table>
<p><strong>What you will see (4 quick experiments):</strong></p>
<ol>
<li>Right-click <code>PWM_IN</code> and choose <em>View in New Scope</em>; do the same on <code>V_OUT</code>. On Scope 1 you see a sharp <code>0..5 V</code> square wave; on Scope 2 you see the voltage smoothly climb along an exponential curve and settle right at <strong><code>2.50 V</code></strong> with a tiny ~<code>25 mVpp</code> sawtooth ripple!</li>
<li>Double-click <code>C1</code> and shrink it from <code>10 &mu;F</code> to <code>1 &mu;F</code>: the curve climbs 10&times; faster, and the ripple instantly explodes to ~<code>255 mVpp</code> — matching Demo 02!</li>
<li>Now keep <code>C1 = 1 &mu;F</code> and edit the square source frequency from <code>490 Hz</code> up to <code>10,000 Hz</code> (10 kHz): watch the jagged sawtooth ripple drop from ~<code>255 mVpp</code> down to ~<code>12.5 mVpp</code> (about a 20&times; reduction) around <code>2.50 V</code> — while keeping the exact same fast rise time!</li>
<li>Restore <code>C1 = 10 &mu;F</code> and connect a <code>10 k&Omega;</code> resistor from <code>V_OUT</code> to <code>GND</code>: watch <code>V_OUT</code> crash in half from <code>2.50 V</code> to <strong><code>1.25 V</code></strong> (matching Demo 03)! Now remove <code>R_load</code> from <code>V_OUT</code>, place an <em>Op-Amp</em> (<code>+</code> to <code>V_OUT</code>, <code>&minus;</code> wired straight to Op-Amp output), and put <code>R_load = 10 k&Omega;</code> on the Op-Amp output — <code>2.50 V</code> snaps right back!</li>
</ol>

<h4>Simulator B — Run ESP32 LEDC PWM + safe clamping on Wokwi (note: internal DAC requires a physical board)</h4>
<p>Open a new <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32 project</a> (runs immediately without logging in). <strong>Important simulator boundary:</strong> Wokwi is a digital microcontroller simulator — it does <strong>not</strong> model physical RC capacitor charging (we used Falstad in Simulator A for that) or ESP32’s internal analog DAC voltage output (<code>dacWrite</code> on <code>GPIO25</code>/<code>GPIO26</code>). <strong>ESP32’s internal DAC only works on a physical ESP32 board</strong> (where you can measure <code>GPIO25</code> with a multimeter/oscilloscope or wire <code>GPIO25 &rarr; 1 k&Omega; &rarr; GPIO34</code>). On Wokwi, let us run what Wokwi simulates accurately: <strong>ESP32’s hardware LEDC PWM</strong> driving an LED on <code>GPIO18</code> (a safe non-strapping pin), reusing the exact same clamped <code>dac_mv_to_code()</code> logic and 16-sample sine LUT from Demo 01! <em>(Tip: you can also click <code>+</code> in Wokwi to attach the built-in <strong>Logic Analyzer</strong> to <code>GPIO18</code> to inspect the raw PWM pulses.)</em></p>
<table>
<thead><tr><th>Component</th><th>From pin</th><th>To pin</th><th>Note</th></tr></thead>
<tbody>
<tr><td>ESP32 DevKit + <code>220 &Omega;</code> Resistor</td><td><code>GPIO18</code> (LEDC PWM)</td><td>Resistor pin 1</td><td>Hardware PWM output (safe non-strapping pin)</td></tr>
<tr><td><code>220 &Omega;</code> Resistor &rarr; LED</td><td>Resistor pin 2</td><td>LED Anode (<code>+</code>)</td><td>Limits LED current cleanly</td></tr>
<tr><td>LED &rarr; ESP32</td><td>LED Cathode (<code>&minus;</code>)</td><td><code>GND</code></td><td>LED brightness visually tracks the clamped sine duty cycle</td></tr>
</tbody>
</table>
<p>Paste this sketch into <code>sketch.ino</code> <em>(runs on Wokwi ESP32 using Arduino-ESP32 Core v3.x <code>ledcAttach</code>; it reuses the exact same <code>dac_mv_to_code()</code> logic and 16-sample sine LUT tested in Demo 01 above)</em>:</p>
<pre><code class="language-cpp">// Runs on Wokwi ESP32 or a real ESP32 board (shares clamping &amp; LUT logic with Demo 01)
#include &lt;Arduino.h&gt;
#include &lt;stdint.h&gt;

static const int PIN_PWM = 18;           // Safe non-strapping GPIO for LEDC PWM
static const uint32_t PWM_FREQ_HZ = 5000; // 5 kHz 8-bit for Wokwi LED (use 312500 Hz for real RC filter)
static const uint8_t  PWM_RES_BITS = 8;

// Same 16-sample sine LUT generated &amp; verified in Demo 01
static const uint8_t SINE_LUT[16] = {
  128, 176, 218, 245, 255, 245, 218, 176,
  128,  79,  37,  10,   0,  10,  37,  79
};

// Exact same pure C clamped helper verified in Demo 01
static uint8_t dac_mv_to_code(int32_t target_mv, int32_t vdd_mv) {
  if (vdd_mv &lt;= 0) return 0;
  if (target_mv &lt;= 0) return 0;
  if (target_mv &gt;= vdd_mv) return 255;
  int32_t code = (target_mv * 255 + vdd_mv / 2) / vdd_mv;
  if (code &lt; 0) code = 0;
  if (code &gt; 255) code = 255;
  return (uint8_t)code;
}

void setup() {
  Serial.begin(115200);
  ledcAttach(PIN_PWM, PWM_FREQ_HZ, PWM_RES_BITS);

  Serial.println("=== Step 1: Testing safe 8-bit clamping on ESP32 LEDC PWM ===");
  const int32_t targets[] = { -150, 0, 825, 1650, 2475, 3300, 3600 };
  for (size_t i = 0; i &lt; 7; i++) {
    uint8_t code = dac_mv_to_code(targets[i], 3300);
    ledcWrite(PIN_PWM, code);
    Serial.print("Req="); Serial.print(targets[i]);
    Serial.print(" mV | Clamped duty="); Serial.print(code);
    Serial.print("/255 | Ideal filtered V="); Serial.print((code * 3300) / 255);
    Serial.println(" mV");
    delay(400);
  }
  Serial.println("=== Step 2: Sine-breathing LED via SINE_LUT[16] ===");
}

void loop() {
  static uint8_t idx = 0;
  uint8_t code = SINE_LUT[idx];
  ledcWrite(PIN_PWM, code);
  Serial.print("Duty_code:"); Serial.print(code);
  Serial.print(",Ideal_filtered_mV:"); Serial.println((code * 3300) / 255);
  delay(80);
  idx = (idx + 1) &amp; 15; // fast modulo 16 using bitmask (lesson 5.3)
}</code></pre>
<p><strong>What you will see:</strong> In Step 1, requesting <code>-150 mV</code> safely clamps to <code>duty = 0/255</code> (LED off) and requesting <code>3600 mV</code> saturates cleanly at <code>255/255</code> (full brightness) instead of wrapping around. In Step 2, the virtual LED smoothly breathes up and down following the 16-sample sine table while the Serial Monitor logs each clamped duty step and expected filtered millivolts. <strong>When you have a physical original ESP32 board:</strong> replace <code>ledcWrite(PIN_PWM, code)</code> with <code>dacWrite(25, code)</code> (removing <code>ledcAttach</code>) to output a true analog voltage directly on <code>GPIO25</code> — then probe <code>GPIO25</code> with a multimeter/oscilloscope, loop it into <code>GPIO34</code> (<code>ADC1</code>) through a <code>1 k&Omega;</code> resistor, or feed an external RRIO op-amp / PAM8403 audio amplifier (never clip an 8 &Omega; speaker directly across <code>GPIO25</code> and <code>GND</code>).</p>

<h3>How engineering teams do this in industry</h3>
<ul>
<li><strong>The 0.5-LSB Ripple Budget:</strong> Hardware engineers do not call a filter “smooth enough” by eye. If a system requires 10-bit accuracy on a <code>3.3 V</code> output (<code>1 LSB &approx; 3.22 mV</code>), the spec sheet sets peak-to-peak ripple <code>V_pp &le; 0.5 LSB &approx; 1.6 mVpp</code>, plus a worst-case tolerance margin for <code>&plusmn;10%</code>/<code>&plusmn;20%</code> capacitor variation and temperature drift (X7R/C0G ceramic caps are chosen over cheap Y5V/electrolytics when stability matters).</li>
<li><strong>PCB layout &amp; noise isolation:</strong> The unfiltered PWM trace carries sharp high-frequency edges that radiate EMI onto nearby ADC inputs. Teams place the RC filter resistor <code>R</code> <em>close to the MCU pin</em> (to limit radiated energy along the trace), return capacitor <code>C</code> to a clean analog ground plane, and place the op-amp buffer immediately beside <code>C</code> so the high-impedance filtered node stays tiny.</li>
<li><strong>Power-on / reset glitch suppression:</strong> In medical pumps, audio gear, and industrial controllers, a 5-millisecond spike on a DAC/PWM pin during MCU boot causes audible “pops” or dangerous actuator twitches. Engineers add hardware pull-down resistors, analog mute MOSFETs controlled by a supervisor IC, and initialize the DAC/PWM register to its safe value <em>before</em> enabling the output pin driver.</li>
<li><strong>Industrial 0–10 V and 4–20 mA loops:</strong> Factory PLCs and drives rarely take raw <code>0..3.3 V</code> directly because long cables pick up noise and lose voltage over wire resistance. The MCU’s <code>0..3.3 V</code> DAC or filtered PWM feeds a <strong>non-inverting op-amp gain stage</strong> (<code>&times;3.03</code> powered from a <code>12 V</code>/<code>15 V</code> rail) to produce <code>0..10 V</code>, or a precision voltage-to-current transmitter IC to produce a noise-immune <code>4–20 mA</code> current loop. Remember: a single-supply op-amp cannot pull its output all the way to an exact <code>0.000 V</code> (for instance, a single-supply <code>LM358</code> bottoms out around <code>20–50 mV</code>, and at <code>3.3 V</code> you need a rail-to-rail RRIO op-amp like <code>MCP6001</code>/<code>MCP6002</code>), so when true zero matters, engineers choose an RRIO op-amp rated for the rail or add a small negative supply rail.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>“Your MCU has no internal DAC, and you need a <code>0..3.3 V</code> DC control voltage with <code>&lt; 5 mVpp</code> ripple and <code>&lt; 20 ms</code> settling time. How do you design it?”</strong>
  <br><em>Short answer:</em> First set the hardware timer/LEDC PWM frequency as high as possible while keeping required bit resolution (e.g., <code>78 kHz</code> at 10-bit on ESP32 or <code>62.5 kHz</code> at 8-bit on UNO). Compute the feasible <code>&tau; = RC</code> window from <code>V_pp,max &approx; V_HIGH / (4 &middot; f_PWM &middot; RC)</code> (at worst-case 50% duty) and <code>t_99% &approx; 4.61 &middot; RC</code>. Keep <code>R &ge; 1 k&Omega;</code> to protect GPIO peak current, pick standard E12 values (or move to a 2nd-order RC filter if <code>&tau;_min &gt; &tau;_max</code>), and follow with a rail-to-rail op-amp unity-gain buffer so the load does not sag the voltage.</li>
<li><strong>“At what PWM duty cycle is RC filter ripple largest, and why?”</strong>
  <br><em>Short answer:</em> At <strong>50% duty cycle (<code>D = 0.5</code>)</strong>, because peak-to-peak ripple scales with <code>D &times; (1 &minus; D)</code>, which peaks at <code>0.25</code> when <code>D = 0.5</code> and drops to zero at <code>D = 0%</code> and <code>100%</code> (steady DC). Intuitively, at 50% both the charging pulse and the discharging gap are simultaneously long and driven by half-rail voltage differences.</li>
<li><strong>“Why did my filtered PWM output drop from <code>2.5 V</code> to <code>1.25 V</code> the moment I connected it to the next board, and how do you fix it?”</strong>
  <br><em>Short answer:</em> Output impedance / load sag — the filter’s series resistor <code>R</code> formed a voltage divider with the next stage’s input resistance <code>R_load</code> (here <code>R_load &approx; R</code>). Fix it by inserting a <strong>unity-gain op-amp voltage follower</strong> between the capacitor and the load (or, only if the load is light and constant, ensuring <code>R_load &ge; 100 &times; R</code> while keeping <code>R &ge; 1 k&Omega;</code>).</li>
<li><strong>“Does every ESP32 chip have a built-in DAC, and can I connect an 8 &Omega; speaker directly to <code>GPIO25</code>?”</strong>
  <br><em>Short answer:</em> No to both! Original ESP32 has two 8-bit DACs on <code>GPIO25</code> (<code>DAC1</code>) and <code>GPIO26</code> (<code>DAC2</code>); ESP32-S2 also has two 8-bit DACs, but on <code>GPIO17</code> and <code>GPIO18</code>; meanwhile ESP32-S3 and ESP32-C3 have no internal DAC at all. And a DAC pin has high output impedance and very limited current drive — connecting an 8 &Omega; speaker directly collapses the voltage and risks stressing the analog pin; always drive speakers through an audio amplifier IC (or use an I2S DAC + Class-D amp).</li>
</ol>

<h3>Related lessons</h3>
<ul>
<li><a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 Lesson 5.1 — analogRead, ADC &amp; PWM output</a> (campus foundation on <code>analogWrite</code>)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">Lesson 2.2 — Capacitors: charging curves, filtering, decoupling</a> (RC time constant <code>&tau; = RC</code> and cutoff <code>f_c</code>)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">Lesson 3.6 — Op-amps and converters</a> (unity-gain buffer and R-2R DAC ladder fundamentals)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">Lesson 7.2 — Hardware timers and PWM</a> (changing timer prescalers to reach 31–62.5 kHz PWM)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">Lesson 8.1 — ADC in depth</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">Lesson 8.3 — Calibrating sensors</a> (quantization, ADC1 vs. ADC2, calibration)</li>
<li>Coming next: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">Lesson 8.5 — Chapter 8 Lab + Project Milestone 8</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">Lesson 10.4 — Logic analyzers &amp; oscilloscopes</a> (seeing real ripple on bench tools), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Lesson 11.1 — ESP32 family</a>, and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Lesson 12.4 — DMA</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Pen-and-paper self-check (before running code):</strong> Given a 1st-order RC filter with <code>R = 4.7 k&Omega;</code>, <code>C = 100 nF</code>, <code>f_PWM = 31.37 kHz</code>, and <code>V_HIGH = 5 V</code>, calculate by hand: (a) the time constant <code>&tau; = R &times; C</code>, (b) the worst-case ripple <code>V_pp,max &approx; V_HIGH / (4 &times; f_PWM &times; R &times; C)</code> at 50% duty, and (c) the 99% settling time <code>t_99% &approx; 4.605 &times; &tau;</code>.</li>
<li><strong>USB sag on ESP32’s ratiometric DAC (Demo 01):</strong> Open <code>chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c</code>, change <code>vdd</code> from <code>3.300</code> to <code>3.150</code> and <code>vdd_mv</code> from <code>3300</code> to <code>3150</code> (simulating a weak USB cable sagging the 3.3 V rail), recompile, and run. Observe how <code>1 LSB</code> shrinks and how the code needed for <code>1650 mV</code> shifts upward.</li>
<li><strong>Double the UNO PWM frequency (Demo 02):</strong> Open <code>chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c</code>, change <code>f_uno</code> in Part A from <code>16000000.0 / (64.0 * 510.0)</code> (<code>490.20 Hz</code>, Timer1/2) to <code>16000000.0 / (64.0 * 256.0)</code> (<code>976.56 Hz</code>, Timer0 Fast PWM on pins D5/D6), recompile, and run. Verify how much the 50% duty ripple drops.</li>
<li><strong>Lowering filter resistance vs. load sag (Demo 03):</strong> Open <code>chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c</code>, change <code>r_filt</code> in Part A from <code>10000.0</code> to <code>2200.0</code> (<code>2.2 k&Omega;</code>), recompile, and run. Compare the voltage drop at <code>100 k&Omega;</code> and <code>10 k&Omega;</code> loads against the original <code>10 k&Omega;</code> filter.</li>
<li><strong>Make an “impossible” 2 ms filter possible (Demo 04) + Falstad/Wokwi check:</strong> Open <code>chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code> and add a 5th entry to <code>specs</code> for <strong>ESP32 8-bit LEDC at <code>312.5 kHz</code></strong>: <code>{ name: 'Case 5: ESP32 312.5kHz (&lt;=9 mVpp, &lt;=2 ms)', vHigh: 3.3, bits: 8, fPwm: 312500, maxRippleMv: 9, maxSettleMs: 2 }</code>, then run it with Node.js. Afterward, complete the 4 Falstad analog experiments in Simulator A (watch <code>2.50 V</code> drop to <code>1.25 V</code> with a <code>10 k&Omega;</code> load and snap back with an op-amp buffer) and test the LEDC clamping sketch in Simulator B.</li>
</ol>
<p><strong>Done when:</strong> (1) Your pen-and-paper calculation gives <code>&tau; = 0.47 ms</code>, <code>V_pp,max &approx; 84.8 mVpp</code>, and <code>t_99% &approx; 2.16 ms</code>; (2) Demo 01 at <code>3.150 V</code> prints <code>1 LSB = 12.35 mV</code> and maps <code>1650 mV</code> to <code>code = 134</code> (<code>1.655 V</code>); (3) Demo 02 at <code>976.56 Hz</code> prints <code>12.80 mVpp</code> at <code>50%</code> duty (halved from <code>25.50 mVpp</code>); (4) Demo 03 with <code>r_filt = 2200.0</code> prints <code>2.446 V</code> (<code>-2.15%</code>) at <code>100 k&Omega;</code> and <code>2.049 V</code> (<code>-18.03%</code>) at <code>10 k&Omega;</code>; and (5) Demo 04 Case 5 picks <code>R=6.8 kOhm, C=47 nF -&gt; Vpp=8.26 mV, t99=1.47 ms, Ipk=0.49 mA</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DAC (Digital-to-Analog Converter)</span><span class="v">Hardware circuit that converts a binary integer directly into a steady, proportional analog voltage without PWM switching.</span></div>
<div class="kv"><span class="k">RC Low-Pass Filter</span><span class="v">A series resistor <code>R</code> and grounded capacitor <code>C</code> that passes DC and low frequencies while attenuating high-frequency PWM pulses.</span></div>
<div class="kv"><span class="k">Ripple (<code>V_pp</code>)</span><span class="v">Peak-to-peak residual AC sawtooth fluctuation riding on top of the average DC voltage after an RC filter; largest at 50% duty cycle.</span></div>
<div class="kv"><span class="k">Settling Time (<code>t_99%</code>)</span><span class="v">Time required for the filtered output voltage to reach within 1% of a new step target (<code>&approx; 4.61 &times; R &times; C</code> for a 1st-order filter).</span></div>
<div class="kv"><span class="k">Cutoff Frequency (<code>f_c</code>)</span><span class="v">Frequency <code>1 / (2&pi;RC)</code> where a 1st-order RC filter drops signal amplitude to <code>70.7%</code> (-3 dB); must sit far below <code>f_PWM</code>.</span></div>
<div class="kv"><span class="k">Load Sag (Loading Effect)</span><span class="v">Unintended drop in filter output voltage caused when the connected load <code>R_load</code> forms a voltage divider with filter resistor <code>R</code>.</span></div>
<div class="kv"><span class="k">Unity-Gain Buffer (Voltage Follower)</span><span class="v">An op-amp configured with gain = 1 (high input impedance, low output impedance) that isolates an RC filter or weak DAC from its load.</span></div>
<div class="kv"><span class="k">2nd-Order RC Filter</span><span class="v">Two cascaded RC stages giving steeper <code>-40 dB/decade</code> roll-off, slashing ripple dramatically faster than enlarging one capacitor.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Raw PWM is NOT steady DC:</strong> <code>analogWrite(9, 128)</code> outputs a <code>0..5 V</code> square wave; it works directly for LEDs and motors, but true analog receivers require either a real DAC or an RC low-pass filter.</li>
<li><strong>Original ESP32 gives you two 8-bit true DACs (<code>GPIO25</code>, <code>GPIO26</code>; ESP32-S2 uses <code>GPIO17</code>/<code>GPIO18</code>):</strong> zero PWM ripple and microsecond updates (plus a hardware cosine generator and DMA), with <code>1 LSB &approx; 12.94 mV</code> — while ESP32-S3/C3 lack internal DACs, and you must always clamp codes to <code>0..255</code> and buffer loads with an RRIO op-amp.</li>
<li><strong>Worst-case PWM-RC ripple occurs at 50% duty cycle:</strong> <code>V_pp,max &approx; V_HIGH / (4 &middot; f_PWM &middot; R &middot; C)</code>, while 99% settling time is <code>4.61 &times; R &times; C</code>.</li>
<li><strong>Raise <code>f_PWM</code> before enlarging <code>C</code>:</strong> boosting UNO PWM from <code>490 Hz</code> to <code>62.5 kHz</code> cuts ripple 127&times; without slowing settling time; when stuck at low <code>f_PWM</code>, a 2nd-order RC filter breaks the 1st-order bottleneck.</li>
<li><strong>Protect both the pin and the voltage:</strong> keep <code>R &ge; 1 k&Omega;</code> so empty-capacitor surge current stays safely below GPIO limits, and insert a unity-gain op-amp buffer whenever <code>R_load &lt; 100 &times; R</code>.</li>
<li><strong>Pick the right tool for the job:</strong> raw PWM for power loads, high-frequency PWM + RC + buffer for slow DC setpoints, internal/external DAC for fast or precision voltage outputs, and I2S DAC + amplifier for crisp audio.</li>
</ul>

<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ESP32 Series Datasheet (Espressif)</span><span class="lc-sub">Official electrical specs and pin definitions for ESP32’s two 8-bit DAC channels (GPIO25/GPIO26) and power rails.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide — DAC &amp; LEDC Peripherals</span><span class="lc-sub">Official Espressif reference covering one-shot DAC, hardware cosine wave generator, DMA continuous mode, and high-frequency LEDC PWM.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">ATmega328P Datasheet (Microchip)</span><span class="lc-sub">Timer0/1/2 Fast PWM prescalers (to reach 62.5 kHz) and the Absolute Maximum Ratings section (DC current per I/O pin = 40 mA; recommended operating level = 20 mA).</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Browser-based analog simulator (no account required) to watch RC ripple, frequency boosts, load sag, and op-amp buffers in real time.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Wokwi ESP32 Online Simulator</span><span class="lc-sub">Run the ESP32 LEDC PWM + safe clamping + sine-breathing LED sketch directly in your browser without logging in (note: internal DAC requires a physical board).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Ngõ ra tương tự</span>
<h2>Đổi con số nhị phân ngược lại thành điện áp thật — làm chủ DAC thật trên ESP32, lọc thông thấp RC cho PWM, toán học gợn sóng và mạch đệm op-amp</h2>
<p class="lead">Suốt các bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> tới <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3</a>, bạn đã đưa thế giới tương tự <em>đi vào</em> vi điều khiển qua bộ ADC, lọc sạch nhiễu và hiệu chuẩn đúng giá trị thật. Giờ ta đi chiều ngược lại của cây cầu: làm thế nào một con chip số mà chân của nó vốn chỉ biết <code>0</code> và <code>1</code> lại có thể tạo ra một điện áp tương tự phẳng mịn — như <code>1,65 V</code>, <code>2,50 V</code>, hay một sóng sin âm thanh liên tục? Trong bài này bạn sẽ đối chiếu <strong>bộ DAC 8 bit thật trên ESP32</strong> với kỹ thuật <strong>PWM + bộ lọc thông thấp RC</strong>, tính chính xác <strong>gợn sóng đỉnh–đỉnh</strong> và <strong>thời gian ổn định</strong>, tránh hai cái bẫy kinh điển là <strong>tải kéo sụt áp</strong> và <strong>dòng đỉnh cháy chân GPIO</strong>, rồi tự động chọn linh kiện chuẩn E12 bằng mã chạy thật.</p>

<h3>0. Vì sao <code>analogWrite(9, 128)</code> KHÔNG phải 2,5 V — và khi nào chip cần điện áp tương tự thật</h3>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Đã học ở IOT102 bài 5.1</a> (làm mờ LED bằng <code>analogWrite(pin, 0..255)</code> và ghi chú rằng Arduino UNO giả lập điện áp tương tự bằng PWM). Bây giờ ta đi sâu xuống tận gốc: <em>chuyện gì thật sự xảy ra trên sợi dây đồng, vì sao PWM thô làm hỏng các mạch nhận tín hiệu tương tự, bộ lọc RC “san phẳng” xung thành điện áp một chiều bằng cơ chế vật lý nào, và khi nào bạn cần tới một bộ DAC thật bên trong hoặc bên ngoài chip?</em></p>
<p><strong>Nhắc nhanh để bài tự đủ hoàn toàn.</strong> Một chân xuất số (<em>GPIO — General-Purpose Input/Output</em>) thực chất là cặp công tắc MOSFET bên trong vi điều khiển (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>): nó chỉ nối cứng chân ra nguồn <code>VCC</code> (<code>5,0 V</code> trên Arduino UNO, <code>3,3 V</code> trên ESP32) hoặc nối xuống đất <code>GND</code> (<code>0 V</code>). Với kỹ thuật <strong>PWM (<em>Pulse Width Modulation</em> — điều chế độ rộng xung)</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>), bộ định thời phần cứng (<em>hardware timer</em>) bật chân lên <code>HIGH</code> trong một tỉ lệ thời gian <code>D</code> (<strong>chu kỳ nhiệm vụ / <em>duty cycle</em></strong>, <code>0..100%</code>) của mỗi chu kỳ <code>T = 1 / f_PWM</code> rồi tắt về <code>LOW</code> ở phần còn lại. Mắt người nhìn bóng LED hay trục quán tính của động cơ DC tự động lấy trung bình chuỗi xung nhanh đó, nên PWM thô chạy cực tốt cho LED và động cơ. Trái lại, một <strong>điện áp tương tự thật (<em>true analog voltage</em>)</strong> đứng yên tại một mức trung gian — ví dụ đúng <code>2,50 V</code> ở mọi thời điểm — chứ không nhảy giật cục giữa <code>0 V</code> và <code>5 V</code> hàng trăm hay hàng nghìn lần mỗi giây.</p>
<p><strong>Liên tưởng đời thường để hiểu ngay bản chất vật lý:</strong></p>
<ul>
<li><strong>PWM thô = bật tắt công tắc đèn liên tục 500 lần một giây:</strong> Mắt bạn thấy đèn sáng một nửa, và đồng hồ vạn năng để thang đo điện áp một chiều (DC) lấy trung bình cũng hiện <code>2,50 V</code>. Nhưng máy hiện sóng — hoặc một mạch điện tử phản ứng nhanh nối vào chân đó — lại thấy một chuỗi xung vuông đập rầm rầm từ <code>0 V</code> lên <code>5 V</code> rồi tụt cái rụp về <code>0 V</code>!</li>
<li><strong>PWM + bộ lọc thông thấp RC = rót từng gáo nước qua chiếc phễu nhỏ vào một bể chứa:</strong> Chân PWM đóng mở vòi nước theo từng đợt giật cục. Điện trở nối tiếp <code>R</code> chính là <strong>chiếc phễu hẹp</strong> cản dòng nước không cho tràn vào hay tháo ra quá nhanh; tụ điện nối xuống mass <code>C</code> là <strong>chiếc bể chứa nước</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>). Khi vòi vừa đóng sập lại, bể chứa vẫn giữ nguyên mực nước chứ không tụt ngay về cạn đáy. Mực nước trong bể sẽ ổn định quanh mức trung bình <code>V_avg = D &times; V_HIGH</code> — trên mặt nước chỉ còn những đợt sóng lăn tăn rất nhỏ gọi là <strong>gợn sóng (<em>ripple</em>)</strong>!</li>
<li><strong>DAC thật (<em>Digital-to-Analog Converter</em> — bộ chuyển đổi số sang tương tự) = vòi trộn nước nóng–lạnh có vạch chia chính xác:</strong> Thay vì đóng mở van liên tục, các công tắc silic chọn trực tiếp đúng một nấc chia áp trên thang điện trở nội (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>). Bạn ghi mã <code>128</code> là chân chip lập tức đứng im tại mức điện áp trung gian mượt mà, <em>hoàn toàn không có gợn sóng đóng cắt của PWM</em>.</li>
</ul>
<p><strong>Tình huống đời thật &amp; câu hỏi “nếu… thì sao?”</strong></p>
<ul>
<li><strong>Ở phòng lab IOT102 tại trường:</strong> Bạn mượn bộ KIT Arduino UNO ở thư viện, gõ <code>analogWrite(9, 128)</code>, dí que đo đồng hồ vạn năng vào chân <code>D9</code> thấy hiện tròn <code>2,50 V</code> liền mừng rơn. Sau đó bạn cắm thẳng dây từ <code>D9</code> sang chân <code>A0</code> của một bo Arduino khác để “truyền tín hiệu chuẩn 2,5 V”. Kết quả <code>analogRead(A0)</code> in ra toàn <code>0</code> với <code>1023</code> nhảy loạn xạ — gần như không bao giờ ra <code>512</code>! Vì sao? Vì bộ ADC lấy mẫu trong vài chục micro-giây nên nó “chụp” đúng lúc xung PWM đang ở đỉnh <code>5 V</code> hoặc đáy <code>0 V</code>.</li>
<li><strong>Âm thanh, bộ chỉnh sáng công nghiệp 0–10 V và nguồn chuẩn:</strong> Mạch khuếch đại loa, bộ điều khiển độ sáng đèn/quạt công nghiệp chuẩn <code>0–10 V</code> hay chân đặt ngưỡng điện áp của mạch nguồn đều đòi một điện áp tương tự phẳng liên tục. Đưa xung PWM 490 Hz thô vào mạch loa sẽ tạo ra tiếng rè chói tai ở đúng 490 Hz!</li>
<li><strong>Nếu ép thẳng một số thực/số nguyên tính toán vào thanh ghi 8 bit <code>uint8_t</code> của DAC hoặc PWM mà quên kẹp biên thì sao?</strong> Đây thuộc cùng họ lỗi chuyển kiểu số mà không kiểm biên như sự cố lịch sử <strong>Ariane 5 chuyến bay 501</strong> ngày <strong>4/6/1996</strong>: chỉ 37 giây sau khi phóng, phép đổi vận tốc ngang từ số thực 64 bit sang số nguyên có dấu 16 bit đã ném ra ngoại lệ Ada không được xử lý khiến máy tính dẫn đường tự tắt (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">Báo cáo Hội đồng Điều tra ESA</a>). Trong ngôn ngữ C trên vi điều khiển còn nguy hiểm hơn: thay vì dừng lại vì ngoại lệ, ghi <code>256</code> vào thanh ghi <code>uint8_t</code> 8 bit lại âm thầm <strong>cuộn vòng về <code>0</code></strong> (kéo bộ sưởi, tia laser hay ngưỡng điều tốc từ 100% tụt cái rụp xuống 0%), còn ghi <code>-10</code> âm thầm cuộn vòng thành <strong><code>246</code></strong> (bật vọt lên 96% công suất ngay khi bạn muốn tắt hẳn!).</li>
<li><strong>Góc kẻ xấu / bảo mật — lệnh đặt ngưỡng từ xa không kiểm biên:</strong> Năm <strong>2015</strong>, hai nhà nghiên cứu Charlie Miller và Chris Valasek đã xâm nhập từ xa vào hệ thống giải trí Uconnect của xe <strong>Jeep Cherokee</strong> và bơm lệnh CAN giả điều khiển vô-lăng, phanh, dẫn tới đợt triệu hồi khoảng 1,4 triệu xe. Trên hệ thống IoT của chính bạn (<a href="/courses/nodejs">Node.js</a> + MQTT + ESP32), nếu gói tin MQTT bị giả mạo hoặc giao diện web gửi xuống một giá trị đặt ngoài dải (<code>-50</code> hay <code>999</code>) hoặc giật liên tục từ min lên max tới ngõ ra DAC/PWM điều khiển thiết bị, firmware ngây thơ sẽ nghe theo răm rắp. Luôn luôn áp đặt <strong>kẹp biên an toàn (<em>clamping</em>)</strong> và <strong>giới hạn tốc độ biến thiên (<em>slew-rate limiting</em>)</strong> ở <em>cả</em> server Node.js lẫn bên trong firmware vi điều khiển!</li>
</ul>


<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đặt ngưỡng trong firmware</span><span class="lz-d">Mã C tính điện áp mong muốn (vd <code>1650 mV</code>) và <strong>kẹp chặt</strong> vào dải hợp lệ để chống tràn bit.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ DAC hoặc Timer PWM</span><span class="lz-d">Hoặc DAC silic xuất thẳng bậc điện áp phẳng, hoặc Timer/LEDC phát chuỗi xung PWM tần số cao.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lọc RC (nếu dùng PWM)</span><span class="lz-d">Mạch lọc thông thấp RC bậc 1 hoặc bậc 2 lấy trung bình xung thành DC, đánh đổi gợn sóng lấy tốc độ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mạch đệm Op-Amp &amp; Tải</span><span class="lz-d">Tầng đệm trở kháng vào rất lớn cách ly tụ lọc hoặc chân DAC yếu để tải thật không kéo tụt điện áp.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng <code>analogWrite(9, 128)</code> xuất ra điện áp phẳng 2,5 V một chiều.</strong> Trên Arduino UNO (chip ATmega328P) <strong>hoàn toàn không có phần cứng DAC thật</strong>. Lệnh <code>analogWrite(9, 128)</code> xuất ra sóng vuông <code>490,20 Hz</code> nhảy qua lại giữa <code>0 V</code> và <code>5 V</code>. Mắt người và đồng hồ vạn năng DC chậm tự lấy trung bình nên đánh lừa bạn, nhưng chân ADC, mạch so sánh op-amp, mạch khuếch đại loa hay bộ dimmer 0–10 V sẽ nhìn thấy các sườn xung <code>5 V</code> sắc lẹm. Hễ mạch nhận cần điện áp thật chứ không phải công suất trung bình, bạn BẮT BUỘC phải lọc PWM qua mạch RC (kèm tầng đệm nếu tải ăn dòng) hoặc dùng DAC thật.</p></div>

<h3>1. DAC thật trên ESP32: xuất điện áp tương tự trực tiếp từ silic</h3>
<p>Khác với ATmega328P của Arduino UNO, dòng <strong>ESP32 nguyên bản</strong> (như module <code>ESP32-WROOM-32</code> rất phổ biến trên Wokwi và các board thực hành sinh viên) tích hợp sẵn <strong>hai kênh DAC thật độ phân giải 8 bit độc lập</strong> ngay trên đế silic (<a href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">Datasheet ESP32 của Espressif</a>):</p>
<ul>
<li><strong>Kênh DAC1:</strong> gắn cố định về mặt vật lý ở chân <strong><code>GPIO25</code></strong>.</li>
<li><strong>Kênh DAC2:</strong> gắn cố định về mặt vật lý ở chân <strong><code>GPIO26</code></strong>.</li>
</ul>
<p>Vì mỗi kênh có <strong>độ phân giải 8 bit</strong>, nó nhận một số nguyên không dấu từ <code>0</code> đến <code>255</code> (<code>2<sup>8</sup> = 256</code> mức rời rạc) và xuất thẳng ra chân một điện áp tương tự tỉ lệ với đường nguồn tương tự <code>VDD3P3_RTC</code> của chip (danh định <code>3,3 V</code>):</p>
<p><code>V_out &approx; VDD3P3_RTC &times; (code / 255)</code></p>
<p>Mức bước điện áp nhỏ nhất — gọi là <strong>1 LSB (<em>Least Significant Bit</em> — bit có trọng số thấp nhất)</strong> — bằng <code>1 LSB = V_max / 255 &approx; 3,30 V / 255 &approx; 12,94 mV</code> <em>(hoặc <code>code / 256</code> cho <code>12,89 mV/LSB</code> theo quy ước thang điện trở lý tưởng — hai công thức chỉ lệch nhau <code>6,47 mV</code> ở giữa thang, chưa tới <code>0,5 LSB</code>, và nhỏ hơn cả sai lệch thực tế của silic ở hai sát biên 0 V và 3,3 V!)</em>.</p>
<p><strong>Lưu ý cực kỳ quan trọng về họ chip ESP32:</strong> Không phải con chip nào mang chữ “ESP32” cũng có cùng chân DAC — hoặc thậm chí có DAC nội! <strong>ESP32 gốc</strong> có <code>DAC1 = GPIO25</code> và <code>DAC2 = GPIO26</code>; <strong>ESP32-S2</strong> cũng có hai kênh DAC 8 bit nhưng nằm ở <strong><code>GPIO17</code> và <code>GPIO18</code></strong>; còn các đời mới rất phổ biến như <strong>ESP32-S3</strong> và <strong>ESP32-C3</strong> <strong>không có DAC nội</strong> (ta sẽ phân biệt cả họ chip ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">bài 11.1</a>). Luôn kiểm tra datasheet đúng mã biến thể trước khi vẽ mạch dựa vào chân DAC.</p>

<h4>1.1 Bên trong chip ESP32: ba cách điều khiển DAC nội</h4>
<p>Hai bộ DAC nằm trong <strong>phân hệ tương tự RTC (<em>Real-Time Clock</em>)</strong>, lấy điện từ nhánh <code>VDD3P3_RTC</code>. Tuỳ nhu cầu phát tín hiệu, firmware có ba cách điều khiển chính:</p>
<ul>
<li><strong>Ghi một giá trị (<code>dacWrite</code>):</strong> Lệnh <code>dacWrite(25, 128)</code> nạp trực tiếp mã 8 bit (<code>0..255</code>) vào mạng điện trở 8 bit bên trong chip để chuyển nấc điện áp chỉ trong vài micro-giây. Vì mạng điện trở này có trở kháng ra cao (cỡ vài chục k&Omega;), bạn phải qua mạch đệm op-amp ngoài trước khi kéo tải.</li>
<li><strong>Phát sóng cosine bằng phần cứng:</strong> ESP32 có sẵn bộ tạo sóng cosine phần cứng; chỉ cần bật lên là chip tự phát sóng sin/cos liên tục ra chân DAC mà <strong>tốn đúng 0% CPU</strong>.</li>
<li><strong>Phát chuỗi mẫu bằng DMA:</strong> Khi cần phát dạng sóng tuỳ ý hay đoạn giọng nói 8 bit mà không bắt CPU đứng chờ trong vòng lặp, ESP32 có thể đẩy từng mảng mẫu thẳng từ bộ nhớ ra DAC nhờ DMA (sẽ học kỹ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">bài 12.4</a>).</li>
</ul>
<p><em>(Nâng cao, lần đầu đọc có thể bỏ qua: bên dưới hàm Arduino <code>dacWrite()</code>, ESP-IDF dùng <code>dac_oneshot</code> ghi vào thanh ghi <code>RTC_IO_PAD_DAC1_REG</code> / <code>RTC_IO_PAD_DAC2_REG</code>, cấu hình bộ sóng cosine qua <code>SENS_SAR_DAC_CTRL1/2</code> và phát mảng mẫu liên tục qua kênh DMA/I2S.)</em></p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã ứng dụng (C/C++)</span><span class="lz-v">Tính điện áp mục tiêu theo mV hoặc đọc bảng tra <code>const uint8_t sine_lut[]</code> đặt trong Flash; kẹp cứng vào <code>0..255</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Trình điều khiển DAC</span><span class="lz-v">Hàm Arduino <code>dacWrite(25, code)</code> xuất ngay một mức áp (hoặc ESP-IDF bật sóng cosine phần cứng / luồng DMA).</span></div>
<div class="lz-layer"><span class="lz-k">Lõi DAC trên silic</span><span class="lz-v">Mạng điện trở 8 bit dùng nguồn <code>VDD3P3_RTC</code> (~3,3 V) chọn 1 trong 256 nấc áp (trở kháng ra cỡ vài chục k&Omega;, không gợn PWM).</span></div>
<div class="lz-layer"><span class="lz-k">Mạch đệm ngoài &amp; Tải</span><span class="lz-v">Một tầng đệm op-amp RRIO ngoài hoặc mạch khuếch đại âm thanh cách ly chân DAC trở kháng cao để kéo tải thật an toàn.</span></div>
</div>

<h4>1.2 Giới hạn thực tế của DAC nội ESP32 — và khi nào cần mua IC DAC ngoài</h4>
<p>Bộ DAC tích hợp trên ESP32 cực kỳ tiện để học tập, tạo điện áp đặt ngưỡng, phát dạng sóng hay lời nhắc giọng nói đơn giản, nhưng thực tế phần cứng có ba giới hạn rõ rệt:</p>
<ol>
<li><strong>Độ phân giải chỉ 8 bit (<code>~12,9 mV</code> mỗi bước):</strong> Đủ cho điều khiển độ sáng hay giọng báo cơ bản, nhưng quá thô cho thiết bị đo chính xác hoặc nghe nhạc chất lượng cao (vốn cần 12 bit đến 24 bit).</li>
<li><strong>Phụ thuộc nguồn 3,3 V và lệch nhẹ ở sát hai biên:</strong> Vì DAC ăn theo trực tiếp <code>VDD3P3_RTC</code>, hễ nguồn 3,3 V tụt theo cáp USB là điện áp ra tụt theo. Ngoài ra silic thật hơi phi tuyến và có điện áp lệch nhỏ sát đáy <code>0 V</code> và sát đỉnh <code>3,3 V</code> (giống hiện tượng của ADC ESP32 ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>).</li>
<li><strong>Khả năng cấp dòng rất yếu:</strong> <strong>Tuyệt đối không</strong> nối thẳng loa 8 &Omega;, động cơ DC hay bóng LED công suất vào <code>GPIO25</code>/<code>GPIO26</code> — dòng kéo lớn sẽ kéo sập điện áp DAC và gây quá tải tầng tương tự bên trong chip. Luôn đặt một tầng đệm lặp áp op-amp RRIO chạy được ở 3,3 V như <code>MCP6001</code>/<code>MCP6002</code> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>) hoặc IC khuếch đại âm thanh (như PAM8403 / LM386) phía sau.</li>
</ol>
<p>Khi dự án cần <strong>độ chính xác 12 bit</strong> hoặc chạy trên chip không có DAC nội (Arduino UNO, ESP32-C3, ESP32-S3), kỹ sư sẽ gắn thêm một con <strong>IC DAC ngoài</strong> rất nhỏ và rẻ: chẳng hạn <strong>DAC 12 bit giao tiếp I2C</strong> (như dòng phổ biến <code>MCP4725</code>, 4.096 bậc, ~<code>0,8 mV/bậc</code> ở <code>3,3 V</code>), <strong>DAC 12 bit giao tiếp SPI</strong> (như <code>MCP4921</code> cho tốc độ cập nhật nhanh hơn), hoặc <strong>DAC âm thanh I2S</strong> chuyên dụng (như <code>PCM5102A</code> hay <code>MAX98357A</code>) nếu muốn phát nhạc sạch trong.</p>

<h4>1.3 Chứng minh bằng mã C chạy thật: lượng tử hoá 8 bit, bẫy tràn <code>uint8_t</code> và bảng tra sóng sin 16 mẫu (Demo 01)</h4>
<p><strong>Giải thích nhanh cú pháp C ngay tại chỗ:</strong> Hãy chú ý biểu thức ép kiểu <code>(uint8_t)code</code>. Trong C, ép một số nguyên có dấu <code>int32_t</code> xuống <code>uint8_t</code> không dấu 8 bit sẽ chỉ giữ lại 8 bit thấp nhất (chia lấy dư cho 256). Vì thế <code>257 &rarr; 1</code> và <code>-11 &rarr; 245</code>! Ngoài ra hãy để ý kỹ thuật <strong>bảng tra (<em>LUT — Lookup Table</em>)</strong> lưu mảng hằng <code>static const uint8_t</code>: tính hàm <code>sin()</code> ở mỗi micro-giây trong ngắt timer rất nặng, còn tính sẵn 16 số nguyên một lần giúp firmware phát sóng chỉ bằng một phép đọc mảng cực nhanh.</p>
<p>Hàm C thuần <code>dac_mv_to_code()</code> dưới đây chính là <em>cùng một logic</em> sẽ được dán vào sketch ESP32 chạy trên Wokwi ở mục 🔌:</p>
<pre><code class="language-c">// Trích từ chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c
// Hàm C thuần: đổi điện áp mục tiêu (mV) sang mã DAC 8 bit có kẹp biên an toàn (0..255)
static uint8_t dac_mv_to_code(int32_t target_mv, int32_t vdd_mv) {
    if (vdd_mv &lt;= 0) return 0;
    if (target_mv &lt;= 0) return 0;
    if (target_mv &gt;= vdd_mv) return 255;
    int32_t code = (target_mv * 255 + vdd_mv / 2) / vdd_mv; // làm tròn số nguyên
    if (code &lt; 0) code = 0;
    if (code &gt; 255) code = 255;
    return (uint8_t)code;
}</code></pre>
<p><strong>Biên dịch và chạy Demo 01 trên máy tính của bạn:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c -lm
./chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin</code></pre>
<div class="out">=== DEMO 01: DAC 8-BIT TREN ESP32, BAY TRAN UINT8 VA BANG TRA SONG SIN ===

-- A. Do phan giai 8 bit tai VDD = 3.300 V (256 muc: 0..255) --
  Quy uoc chia 255 (Vmax = 3.300 V): 1 LSB = 12.94 mV | code=128 -&gt; 1.6565 V
  Quy uoc chia 256 (Vmax = 3.287 V): 1 LSB = 12.89 mV | code=128 -&gt; 1.6500 V
  Chenh lech giua 2 quy uoc tai giua thang: 6.47 mV (&lt; 0.5 LSB)

-- B. Bay tran bit khi khong kep bien uint8_t (cung ho loi ep kieu Ariane 5, nhung C cuon vong im lang) --
  V_yeu_cau | Khong kep (code -&gt; V_ra) | Co kep an toan (code -&gt; V_ra)
    -150 mV | 245 -&gt; 3.171 V [TRAN!] |   0 -&gt; 0.000 V
       0 mV |   0 -&gt; 0.000 V         |   0 -&gt; 0.000 V
     825 mV |  64 -&gt; 0.828 V         |  64 -&gt; 0.828 V
    1650 mV | 128 -&gt; 1.656 V         | 128 -&gt; 1.656 V
    3290 mV | 254 -&gt; 3.287 V         | 254 -&gt; 3.287 V
    3320 mV |   1 -&gt; 0.013 V [TRAN!] | 255 -&gt; 3.300 V
    3600 mV |  22 -&gt; 0.285 V [TRAN!] | 255 -&gt; 3.300 V

-- C. Bang tra (LUT) 16 mau cho song sin 1000 Hz (fs = 16000 mau/giay) --
  Mau | Goc (do) | Ly tuong (V) | Ma DAC | V_ra (V) | Sai so (mV)
    0 |     0.0  |    1.650     |  128   |  1.656   |  +6.47 mV
    1 |    22.5  |    2.281     |  176   |  2.278   |  -3.78 mV
    2 |    45.0  |    2.817     |  218   |  2.821   |  +4.45 mV
    3 |    67.5  |    3.174     |  245   |  3.171   |  -3.81 mV
    4 |    90.0  |    3.300     |  255   |  3.300   |  +0.00 mV
…
   12 |   270.0  |    0.000     |    0   |  0.000   |  +0.00 mV
…
  Sai so luong tu cuc dai cua bang LUT 8 bit: 6.47 mV (&lt;= 0.5 LSB = 6.47 mV)
  Mang C: {128, 176, 218, 245, 255, 245, 218, 176, 128, 79, 37, 10, 0, 10, 37, 79}</div>
<p>Hãy nhìn thật kỹ Phần B — đây là lỗi ngoài đời thực hiện rõ rành rành: chỉ cần yêu cầu <code>3320 mV</code> (vượt <code>3,3 V</code> đúng <code>20 mV</code>!) mà quên kẹp biên, mã <code>257</code> lập tức cuộn vòng rơi thẳng xuống <strong><code>code = 1</code> (<code>0,013 V</code>)</strong>; còn yêu cầu <code>-150 mV</code> lại nhảy vọt lên <strong><code>code = 245</code> (<code>3,171 V</code>)</strong>! Chỉ cần ba dòng kẹp biên trong <code>dac_mv_to_code()</code>, ngõ ra bão hoà êm ái ở <code>0,000 V</code> và <code>3,300 V</code>. Còn ở Phần C, bảng tra sin 16 mẫu bám sát từng điểm trong ngưỡng <code>&plusmn;6,47 mV</code> (<code>&le; 0,5 LSB</code>); chỉ cần đẩy lần lượt 16 mã đó với tốc độ <code>16.000 mẫu/giây</code> (cứ <code>62,5 &mu;s</code> một mẫu) là bạn phát được sóng sin <code>1000 Hz</code> ngay trên <code>GPIO25</code>!</p>

<h3>2. Biến PWM thành điện áp tương tự thật bằng bộ lọc thông thấp RC</h3>
<p>Thế còn khi bạn đang dùng <strong>Arduino UNO</strong>, <strong>ESP32-C3</strong>, <strong>ESP32-S3</strong> hay <strong>Raspberry Pi Pico</strong> — những chip <em>không có DAC nội</em> — mà cần một điện áp một chiều phẳng (ví dụ điện áp chuẩn <code>0..5 V</code> hoặc điện áp điều khiển độ sáng) mà chưa muốn mua thêm IC DAC ngoài? Bạn chỉ cần <strong>hai linh kiện siêu rẻ</strong>: một điện trở <code>R</code> mắc nối tiếp từ chân PWM, và một tụ điện <code>C</code> nối từ ngõ ra xuống <code>GND</code>.</p>
<p><strong>Cơ chế toán học của bộ lọc thông thấp RC (nối tiếp <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>):</strong></p>
<ul>
<li><strong>Điện áp trung bình DC:</strong> Khi tụ đã nạp ổn định, nó chặn dòng một chiều đi xuống đất, nên điện áp trung bình trên hai đầu tụ đúng bằng giá trị trung bình của sóng PWM: <strong><code>V_avg = D &times; V_HIGH</code></strong> (với điều kiện chưa có tải nặng hút mất dòng!).</li>
<li><strong>Hằng số thời gian &amp; tần số cắt:</strong> <strong><code>&tau; = R &times; C</code></strong> (giây) và <strong><code>f_c = 1 / (2&pi; R C)</code></strong> (Hz). Các thành phần tần số thấp hơn hẳn <code>f_c</code> (như điện áp DC và tín hiệu điều khiển biến thiên chậm) đi qua dễ dàng; còn thành phần tần số cao hơn hẳn <code>f_c</code> (như tần số sóng mang <code>f_PWM</code> và các họa âm của nó) bị tụ <code>C</code> xả mạnh xuống mass.</li>
<li><strong>Gợn sóng đỉnh–đỉnh (<em>Peak-to-Peak Ripple</em>, <code>V_pp</code>):</strong> Trong mỗi đoạn xung bật (<code>t_ON = D &times; T</code>), tụ nạp nhích lên một chút; trong mỗi đoạn xung tắt (<code>t_OFF = (1 &minus; D) &times; T</code>), tụ xả tụt xuống một chút. Khi <code>&tau; &gg; T</code> (điều kiện chuẩn của bộ lọc tốt), biên độ gợn răng cưa ở trạng thái xác lập rút gọn thành một trong những công thức hữu ích nhất nghề điện tử nhúng:
  <br><strong><code>V_pp &approx; V_HIGH &times; D &times; (1 &minus; D) / (f_PWM &times; R &times; C)</code></strong></li>
<li><strong>Gợn sóng đạt ĐỈNH tại chu kỳ nhiệm vụ 50% (<code>D = 0,5</code>):</strong> Vì tích <code>D &times; (1 &minus; D)</code> đạt cực đại <code>0,25</code> ngay tại <code>D = 0,5</code> (và bằng <code>0</code> tại <code>D = 0</code> hoặc <code>D = 1</code>!), khi thiết kế bạn LUÔN tính theo trường hợp xấu nhất:
  <br><strong><code>V_pp,max &approx; V_HIGH / (4 &times; f_PWM &times; R &times; C)</code></strong></li>
<li><strong>Thời gian ổn định (<em>Settling time</em> — tốc độ đáp ứng khi đổi giá trị đặt):</strong> Sau khi bạn đổi duty cycle sang mức mới, điện áp trên tụ leo dần theo đường hàm mũ: <code>1&tau; &rarr; 63,2%</code>, <code>3&tau; &rarr; 95,0%</code>, <strong><code>4,61&tau; &rarr; 99,0%</code></strong> (<code>&minus;ln(0,01) &times; &tau;</code>), và <code>5,55&tau; &rarr; 99,61%</code> (vào trong vòng 1 LSB của thang 8 bit).</li>
</ul>


<h4>2.1 Chứng minh bằng mã C chạy thật: quét Duty, đánh đổi gợn sóng–tốc độ và “bữa trưa miễn phí” mang tên tăng <code>f_PWM</code> (Demo 02)</h4>
<p>Demo 02 (<code>chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c</code>) vừa giải <strong>nghiệm giải tích hàm mũ chính xác</strong> ở trạng thái xác lập (<code>a = exp(&minus;D&middot;T/&tau;)</code>, <code>b = exp(&minus;(1&minus;D)&middot;T/&tau;)</code>) VỪA chạy <strong>mô phỏng bước thời gian 160 nano-giây</strong> cho đáp ứng bậc thang từ <code>0 V &rarr; 2,50 V</code> (mô hình ví dụ: chân PWM lý tưởng <code>0..V_HIGH</code> và <code>R, C</code> lý tưởng):</p>
<pre><code class="language-c">// Trích từ chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c
// Nghiệm chính xác V_max, V_min và gợn sóng V_pp của mạch lọc RC bậc 1 nhận xung PWM 0..V_HIGH
double tau = r_ohm * c_farad;
double T = 1.0 / f_pwm;
double a = exp(-duty * T / tau);
double b = exp(-(1.0 - duty) * T / tau);
s.v_max = v_high * (1.0 - a) / (1.0 - a * b);
s.v_min = s.v_max * b;
s.v_pp_exact  = s.v_max - s.v_min;
s.v_pp_approx = v_high * duty * (1.0 - duty) / (f_pwm * tau);</code></pre>
<p><strong>Biên dịch và chạy Demo 02:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c -lm
./chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song</code></pre>
<div class="out">=== DEMO 02: PWM + BO LOC RC — DIEN AP TRUNG BINH, GON SONG VA TOC DO ===

-- A. Quet Duty Cycle tren UNO (f_PWM = 490.20 Hz, R = 10 kOhm, C = 10 uF, tau = 100 ms) --
  Duty  | V_avg (V) | V_min (V) | V_max (V) | V_pp chinh xac | V_pp xap xi
     0% |   0.000   |   0.000   |   0.000   |     0.00 mVpp  |    0.00 mVpp
    10% |   0.500   |   0.495   |   0.505   |     9.18 mVpp  |    9.18 mVpp
    25% |   1.250   |   1.240   |   1.260   |    19.12 mVpp  |   19.12 mVpp
    50% |   2.500   |   2.487   |   2.513   |    25.50 mVpp  |   25.50 mVpp
    75% |   3.750   |   3.740   |   3.760   |    19.12 mVpp  |   19.12 mVpp
    90% |   4.500   |   4.495   |   4.505   |     9.18 mVpp  |    9.18 mVpp
   100% |   5.000   |   5.000   |   5.000   |     0.00 mVpp  |    0.00 mVpp
  =&gt; Gon song dat DINH tai Duty = 50% (D*(1-D) = 0.25) va bang 0 tai 0% / 100%!

-- B. Danh doi kinh dien tai Duty = 50% (Gon song V_pp vs Thoi gian on dinh 99%) --
  Cau hinh                    |  tau (ms) |  fc (Hz) | V_pp max (mV) | t_99% (ms)
  UNO 490 Hz   | 10k + 1 uF   |     10.00 |    15.92 |        254.78 |      46.05
  UNO 490 Hz   | 10k + 10 uF  |    100.00 |     1.59 |         25.50 |     460.52
  UNO 490 Hz   | 10k + 100 uF |   1000.00 |     0.16 |          2.55 |    4605.17
  UNO 62.5 kHz | 10k + 1 uF   |     10.00 |    15.92 |          2.00 |      46.05
  UNO 62.5 kHz | 10k + 0.1 uF |      1.00 |   159.15 |         20.00 |       4.61
  ESP32 78 kHz | 10k + 0.1 uF |      1.00 |   159.15 |         10.56 |       4.61
  =&gt; Tang f_PWM tu 490 Hz len 62.5 kHz (x127) giam gon song 127 lan MA KHONG CHAM DI!

-- C. Dap ung bac thang 0 V -&gt; 2.50 V (UNO 62.5 kHz, 10 kOhm + 1 uF, tau = 10 ms) --
  Thoi gian | Ty le tau | V_tu mo phong | Ly thuyet 2.5*(1-e^-t/tau) | Sai lech
      0 ms  |    0.0 tau |    0.0000 V   |          0.0000 V          |  +0.00 mV
      5 ms  |    0.5 tau |    0.9845 V   |          0.9837 V          |  +0.82 mV
     10 ms  |    1.0 tau |    1.5797 V   |          1.5803 V          |  -0.63 mV
     20 ms  |    2.0 tau |    2.1608 V   |          2.1617 V          |  -0.86 mV
     30 ms  |    3.0 tau |    2.3746 V   |          2.3755 V          |  -0.95 mV
     46 ms  |    4.6 tau |    2.4739 V   |          2.4749 V          |  -0.99 mV
     50 ms  |    5.0 tau |    2.4822 V   |          2.4832 V          |  -0.99 mV
     60 ms  |    6.0 tau |    2.4928 V   |          2.4938 V          |  -1.00 mV</div>
<p>Hãy đọc ba bảng số trên như một kỹ sư phần cứng thực thụ (nhớ: <code>V_pp</code> là chiều cao dải răng cưa gợn sóng, còn <code>t_99%</code> là thời gian phải chờ để điện áp leo ổn định):</p>
<ol>
<li><strong>Phần A chứng minh tính đối xứng của gợn sóng:</strong> Ở <code>490,20 Hz</code> với <code>10 k&Omega; + 10 &mu;F</code>, công thức tính nhanh <code>V_HIGH&middot;D&middot;(1&minus;D)/(f_PWM&middot;RC)</code> khớp nghiệm hàm mũ chính xác tới từng <code>0,00 mV</code>. Gợn sóng đối xứng hoàn hảo qua mốc <code>50%</code> (<code>10%</code> bằng hệt <code>90%</code>, <code>25%</code> bằng hệt <code>75%</code>), đạt đỉnh <code>25,50 mVpp</code> tại <code>50%</code>, và bằng 0 ở <code>0%</code> với <code>100%</code>.</li>
<li><strong>Phần B tiết lộ đòn bẩy vàng — tăng <code>f_PWM</code> trước, ĐỪNG vội tăng <code>C</code>:</strong> Nhìn ba dòng đầu ở tần số mặc định <code>490 Hz</code> của UNO: tăng tụ từ <code>1 &mu;F &rarr; 10 &mu;F &rarr; 100 &mu;F</code> kéo gợn xuống <code>2,55 mVpp</code>, nhưng thời gian ổn định lại phình từ <code>46 ms</code> thành <strong><code>4,61 giây</code></strong> chậm rì! Giờ nhìn dòng 4: giữ nguyên mạch lọc nhỏ gọn <code>10 k&Omega; + 1 &mu;F</code>, chỉ đổi bộ chia tần (<em>prescaler</em>) của timer để nâng <code>f_PWM = 62,5 kHz</code> (kiến thức <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>). Gợn sóng tụt mạnh từ <code>254,78 mVpp</code> xuống còn <strong><code>2,00 mVpp</code></strong> trong khi tốc độ vẫn giữ nguyên ở mức nhanh <code>46,05 ms</code>!</li>
<li><strong>Phần C bắt trọn vật lý thật tại mốc <code>60 ms</code>:</strong> Vì sao điện áp mô phỏng nằm thấp hơn đúng <code>-1,00 mV</code> so với đường cong nạp mượt lý thuyết <code>2,5 &times; (1 &minus; e<sup>&minus;t/&tau;</sup>)</code> ở <code>60 ms</code>? Bởi vì ta lấy mẫu ngay cuối nửa chu kỳ <code>LOW</code> — tức là bắt trúng đúng đáy của biên độ gợn <code>2,00 mVpp</code> (<code>&minus;V_pp / 2 = &minus;1,00 mV</code>)!</li>
</ol>
<div class="callout ok"><p><strong>Một câu chốt để nhớ mãi:</strong> <strong>Tăng <code>f_PWM</code> giúp giảm gợn sóng mà không làm mạch chậm đi; tăng tụ <code>C</code> tuy cũng giảm gợn nhưng làm điện áp đáp ứng chậm đi tương ứng.</strong></p></div>
<p><strong>Làm thế nào nâng <code>f_PWM</code> thật trong firmware?</strong> Trên Arduino UNO (ATmega328P, 16 MHz), tránh đụng vào Timer0 (vốn nuôi <code>millis()</code> và <code>delay()</code>!) mà hãy chỉnh <strong>Timer2</strong> (chân <code>D3</code>/<code>D11</code>) hoặc <strong>Timer1</strong> (chân <code>D9</code>/<code>D10</code>) sang bộ chia <code>N = 1</code> ở chế độ Fast PWM 8 bit (<code>16 MHz / 256 = 62,5 kHz</code>, hoặc Phase-Correct <code>16 MHz / 510 = 31,37 kHz</code>). Còn trên <strong>ESP32</strong>, ngoại vi phần cứng <strong>LEDC</strong> làm việc này chỉ bằng một dòng lệnh: <code>ledcAttach(pin, 78125, 10)</code> phát PWM 10 bit ở <code>78,125 kHz</code> (<code>80 MHz / 1024</code>), hoặc <code>ledcAttach(pin, 312500, 8)</code> phát PWM 8 bit ở <code>312,5 kHz</code> — giúp bạn tạo ngõ ra tương tự phẳng và nhanh trên gần như bất kỳ chân GPIO nào!</p>

<h3>3. Gợn sóng, tải kéo sụt áp, dòng đỉnh chân GPIO và bộ lọc RC bậc 2</h3>
<p>Bạn lắp xong bộ lọc <code>10 k&Omega; + 10 &mu;F</code> rất đẹp, đo không tải bằng đồng hồ vạn năng ra tròn <code>2,50 V</code>, rồi cắm vào mạch cần điều khiển. Ngay lập tức điện áp tụt xuống còn <code>1,25 V</code> — mất đúng một nửa! Chuyện gì vừa xảy ra?</p>
<p><strong>1. Hiệu ứng tải kéo sụt áp (<em>Load impedance sag</em>).</strong> Điện trở lọc <code>R</code> của bạn đang nằm nối tiếp trực tiếp với điện trở vào <code>R_load</code> của mạch phía sau (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3</a>). Hai thứ đó tạo thành một <strong>cầu chia áp</strong>:</p>
<p><code>V_loaded = V_open &times; R_load / (R + R_load)</code></p>
<p>Nếu <code>R = 10 k&Omega;</code> mà tầng sau có trở kháng vào <code>R_load = 10 k&Omega;</code>, bạn mất ngay <strong>50%</strong> điện áp! Ngay cả khi <code>R_load = 100 k&Omega;</code> (gấp <code>10&times; R</code>), bạn vẫn sụt mất <code>9,09%</code> — phá hỏng hoàn toàn độ chính xác 8 bit. Để sai số do tải nhỏ hơn <code>1%</code> mà không cần mạch đệm, bạn phải giữ <strong><code>R_load &ge; 100 &times; R</code></strong>. Hễ tải phía sau có ăn dòng đáng kể (LED, ngõ vào điện trở thấp, còi, cuộn điều khiển), hãy chèn ngay một <strong>mạch đệm lặp áp op-amp độ lợi 1 (<em>unity-gain voltage follower</em>)</strong> (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>) ngay sau tụ lọc. Ngõ vào cỡ mega-ohm/giga-ohm của op-amp hầu như không hút dòng khỏi tụ <code>C</code>, còn ngõ ra trở kháng thấp của nó gánh tải êm ru mà không sụt áp. <strong>Lưu ý khi chọn op-amp:</strong> hãy chọn op-amp <strong>RRIO (<em>Rail-to-Rail Input/Output</em>)</strong> chạy được ở nguồn đơn <code>3,3 V</code>/<code>5 V</code> (như <code>MCP6001</code>, <code>MCP6002</code>…). Op-amp nguồn đơn không kéo được tới đúng tuyệt đối <code>0,000 V</code> khi có tải — chẳng hạn với <code>LM358</code> nguồn đơn, đáy ra chỉ xuống tới khoảng <code>20–50 mV</code> (nên mức <code>0 V</code> không chính xác, và đỉnh ra cũng hụt ~<code>1,5 V</code> so với nguồn dương), còn <code>LM741</code> đời cũ thậm chí không hoạt động được ở nguồn đơn <code>3,3 V</code>/<code>5 V</code>.</p>
<p><strong>2. Vì sao không được hạ <code>R</code> xuống <code>50 &Omega;</code> cho khỏi sụt áp?</strong> Phản xạ tự nhiên của người mới là: “Nếu <code>R = 10 k&Omega;</code> gây sụt áp, ta giảm <code>R</code> xuống <code>50 &Omega;</code> là xong!” Tuyệt đối đừng làm thế! Lúc mới cấp nguồn, tụ điện rỗng cư xử trong thoáng chốc như một sợi dây nối tắt xuống đất, nên dòng đỉnh lao ra khỏi chân GPIO là <code>I_peak = V_HIGH / R</code>. Với <code>5 V / 50 &Omega; = 100 mA</code>, bạn vượt quá ngưỡng trong mục <strong>Absolute Maximum Ratings (DC current per I/O pin = 40 mA; mức vận hành khuyến nghị là 20 mA)</strong> của ATmega328P và có nguy cơ đánh cháy MOSFET bên trong chân chip! Giữ <strong><code>R &ge; 1 k&Omega;</code></strong> sẽ khoá dòng xung đỉnh ở mức <code>&le; 5 mA</code> trên UNO 5 V (và <code>&le; 3,3 mA</code> trên ESP32 3,3 V), an toàn tuyệt đối cho vi điều khiển.</p>
<p><strong>3. Phá vỡ nút thắt bậc 1 bằng bộ lọc RC bậc 2 (<em>2nd-order RC filter</em>).</strong> Nếu bạn bị kẹt ở tần số PWM thấp (như <code>490 Hz</code> mặc định trên UNO vì thư viện khác đã chiếm timer) nhưng cần CẢ gợn sóng nhỏ LẪN tốc độ ổn định khá nhanh thì sao? Hãy nối tiếp <strong>hai tầng RC</strong> (<code>R1-C1 &rarr; R2-C2</code>)! Mạch lọc bậc 1 làm suy giảm tần số cao theo độ dốc <code>-20 dB/thập kỷ</code> (tần số tăng 10 lần thì biên độ giảm 10 lần); mạch bậc 2 đổ dốc gấp đôi tới <strong><code>-40 dB/thập kỷ</code></strong> (tần số tăng 10 lần thì biên độ giảm tới 100 lần!). Thậm chí nếu chọn tầng 2 có trở kháng cao hơn 10 lần tầng 1 (ví dụ <code>R2 = 10 &times; R1</code>, <code>C2 = C1 / 10</code>, cùng hằng số thời gian <code>&tau;</code>), tầng 2 sẽ không kéo nặng tầng 1.</p>


<h4>3.1 Chứng minh bằng mã C chạy thật: tải kéo sụt áp, dòng đỉnh GPIO và đối chiếu lọc RC bậc 1 vs bậc 2 (Demo 03)</h4>
<p>Demo 03 (<code>chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c</code>) tính mức sụt áp trên sáu loại tải, đối chiếu dòng xung đỉnh GPIO với ngưỡng <code>40 mA</code> của ATmega328P, và giải trực tiếp <strong>hệ phương trình vi phân liên kết</strong> của hai mạch lọc RC bậc 2 theo thời gian:</p>
<pre><code class="language-c">// Trích từ chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c
// Hệ phương trình vi phân liên kết cho mạch lọc RC thụ động bậc 2 (R1-C1 nối thẳng R2-C2)
double i1 = (vin - v1) / r1;        // dòng đi từ chân PWM vào nút 1
double i2 = (v1 - v2) / r2;         // dòng tầng 2 rút từ nút 1 sang nút 2
double dv1 = (i1 - i2) / c1;        // tốc độ nạp ròng trên tụ C1
double dv2 = i2 / c2;               // tốc độ nạp trên tụ ngõ ra C2
v1 += dv1 * dt;
v2 += dv2 * dt;</code></pre>
<p><strong>Biên dịch và chạy Demo 03:</strong></p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2 chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c -lm
./chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2</code></pre>
<div class="out">=== DEMO 03: HIEU UNG TAI KEO SUT AP, DONG DINH CHAN GPIO VA LOC RC BAC 2 ===

-- A. Hieu ung tai R_load noi thang sau loc RC (R = 10 kOhm, muc dich = 2.500 V) --
  Tai noi vao dau ra       | V_thuc (V) | Sut ap so voi 2.50 V | Danh gia
  Op-amp buffer (~1 GOhm) |   2.500    |       -  0.00%       | Chuan (&lt;0.5%)
  1 MOhm (tai rat nhe)   |   2.475    |       -  0.99%       | Lech nhe
  100 kOhm (10x R)       |   2.273    |       -  9.09%       | Lech nhe
  10 kOhm  (bang R!)     |   1.250    |       - 50.00%       | SUT AP NANG!
  1 kOhm   (tai trung)   |   0.227    |       - 90.91%       | SUT AP NANG!
  220 Ohm  (co LED/loa)  |   0.054    |       - 97.85%       | SUT AP NANG!

-- B. Dong xung dinh khi nap tu rong (V_pin = 5.0 V, nguong toi da ATmega328P = 40 mA) --
  R loc (Ohm) | I_dinh = 5V/R | Trang thai chan GPIO UNO
         50   |   100.00 mA   | NGUY HIEM (vuot 40 mA tuyet doi!)
        100   |    50.00 mA   | NGUY HIEM (vuot 40 mA tuyet doi!)
        330   |    15.15 mA   | An toan
       1000   |     5.00 mA   | An toan
       4700   |     1.06 mA   | An toan
      10000   |     0.50 mA   | An toan

-- C. So sanh loc RC bac 1 vs bac 2 (UNO 490.20 Hz, 5.0 V, Duty = 50%) --
  Mach loc                              | V_tb (V) | Gon song V_pp | On dinh 99%
  Bac 1: 10k + 10 uF                    |  2.500   |   25.50 mVpp  |   461.0 ms
  Bac 1: 10k + 47 uF (tang tu ~5x)      |  2.499   |    5.47 mVpp  |  2166.5 ms
  Bac 2 deu: 10k+2.2uF -&gt; 10k+2.2uF     |  2.500   |    1.34 mVpp  |   275.4 ms
  Bac 2 lech 10x: 2.2k+4.7uF-&gt;22k+0.47uF|  2.500   |    6.08 mVpp  |    77.5 ms
  =&gt; Loc bac 2 giam gon song hon ~5-10 lan trong khi NHANH HON gap 3-10 lan!</div>
<p>Nhìn Phần C mà xem — chỉ riêng con số này đã đủ thấy vì sao thêm đúng một điện trở và một tụ điện nữa lại lợi hại đến vậy! Ở tần số <code>490,20 Hz</code> chậm chạp của UNO, bộ lọc bậc 1 <code>10 k&Omega; + 47 &mu;F</code> cho gợn <code>5,47 mVpp</code> nhưng mất tới <strong><code>2,17 giây</code></strong> mới ổn định! Đổi sang bộ lọc bậc 2 đều (<code>10 k&Omega; + 2,2 &mu;F &rarr; 10 k&Omega; + 2,2 &mu;F</code>), gợn sóng giảm thêm <strong>4 lần</strong> (chỉ còn <strong><code>1,34 mVpp</code></strong>) mà tốc độ lại nhanh gấp gần <strong>8 lần</strong> (<code>275,4 ms</code>)! Còn mạch bậc 2 lệch trở kháng 10 lần (<code>2,2 k&Omega; + 4,7 &mu;F &rarr; 22 k&Omega; + 0,47 &mu;F</code>) giữ gợn gần tương đương (<code>6,08 mVpp</code>) nhưng ổn định chỉ trong <strong><code>77,5 ms</code></strong> — <strong>nhanh hơn 28 lần</strong> so với <code>10 k&Omega; + 47 &mu;F</code>! Nhớ rằng vì tầng 2 kết thúc bằng điện trở nối tiếp <code>22 k&Omega;</code>, hãy luôn đặt thêm tầng đệm op-amp trước khi nối ra tải thật.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối thẳng LED, loa hoặc tải điện trở nhỏ sau bộ lọc RC hay chân DAC ESP32, hoặc chọn <code>R &lt; 1 k&Omega;</code>.</strong> Một tải <code>220 &Omega;</code> cắm sau bộ lọc <code>10 k&Omega;</code> kéo tụt <code>2,50 V</code> xuống chỉ còn <code>0,054 V</code> (sụt <code>-97,85%</code>!). Ngược lại, giảm <code>R</code> xuống <code>50 &Omega;</code> làm dòng xung nạp tụ rỗng vọt lên <code>100 mA</code>, vượt xa ngưỡng tuyệt đối <code>40 mA</code> của ATmega328P. Luôn giữ <code>R &ge; 1 k&Omega;</code> và đệm ngõ ra bằng mạch op-amp lặp áp (hoặc với tải công suất như LED, động cơ DC thì dùng PWM thô + MOSFET chứ đừng lọc RC!).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn tụ khổng lồ <code>1000 &mu;F</code> lên xung PWM 490 Hz để dập gợn (và mặc định mọi ESP32 đều có DAC).</strong> Bộ lọc <code>10 k&Omega; + 1000 &mu;F</code> có <code>&tau; = 10 giây</code>, tức là phải chờ tới <strong>46 giây</strong> điện áp mới leo tới 99% mức mới! Hãy tăng <code>f_PWM</code> trước hoặc nâng lên lọc bậc 2. Đồng thời, đừng bao giờ mặc định mọi board “ESP32” đều có DAC trên <code>GPIO25/26</code>: ESP32-S2 đặt DAC ở <code>GPIO17/18</code>, còn ESP32-S3 và ESP32-C3 không có DAC nội, hãy đọc kỹ datasheet trước khi mua linh kiện.</p></div>

<div class="callout danger"><p><strong>Quy tắc an toàn điện &amp; phần cứng cho ngõ ra tương tự:</strong> (1) <strong>Tuyệt đối không kéo thẳng động cơ DC, cuộn hút relay hay loa 8 &Omega; từ chân DAC ESP32 (<code>GPIO25/26</code>) hay ngõ ra mạch lọc RC</strong> — dùng MOSFET + diode dập xung ngược (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>) cho động cơ/relay, hoặc IC khuếch đại âm thanh cho loa. (2) <strong>Không nối thẳng ngõ ra PWM/RC 5 V của Arduino vào chân 3,3 V của ESP32</strong> khi chưa qua cầu chia áp (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>). (3) <strong>Không tự chế mạch dimmer điều khiển điện lưới 220 V AC</strong> — mạch cắt pha AC nối thẳng vào điện áp chết người; luôn cách ly hoàn toàn mass vi điều khiển khỏi lưới 220 V AC và chỉ dùng module cách ly đạt chuẩn hoặc mô phỏng trình duyệt. (4) <strong>Xung nhiễu lúc khởi động (<em>boot glitch</em>) &amp; chân strapping ESP32:</strong> trong lúc chip mới cấp điện/reset, các chân GPIO có thể ở nhiều trạng thái khác nhau (thả nổi, kéo lên/kéo xuống nội hoặc nháy xung ngắn) trước khi <code>setup()</code> kịp chạy — với tải quan trọng (nhiệt, laser, van tỉ lệ), luôn gắn điện trở kéo xuống mass (ví dụ <code>100 k&Omega;</code> ở sau mạch đệm hoặc ngõ vào driver) để trạng thái mặc định luôn là TẮT an toàn. <strong>Cảnh báo trên ESP32:</strong> đừng nối điện trở pull-down (hay pull-up) vào các <strong>chân strapping (<code>GPIO0</code>, <code>GPIO2</code>, <code>GPIO5</code>, <code>GPIO12</code>, <code>GPIO15</code>)</strong> vì làm đổi mức áp lúc reset có thể khiến ESP32 lỗi không boot được (xem chi tiết sơ đồ chân ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">bài 11.1</a>).</p></div>

<h3>4. Thiết kế và chọn phương án ngõ ra tương tự: công cụ chọn E12 và bản đồ quyết định</h3>
<p>Khi thiết kế thật, bạn không đoán mò <code>R</code> và <code>C</code> bằng cách thử đại. Bạn xuất phát từ hai yêu cầu kỹ thuật: độ gợn sóng tối đa cho phép <code>V_pp,max</code> (thường chọn <code>&le; 0,5 LSB</code> của độ phân giải mong muốn) và thời gian ổn định tối đa <code>t_99%</code>. Hai con số đó khoanh vùng ngay lập tức khoảng hợp lệ của hằng số thời gian <code>&tau; = R &times; C</code>:</p>
<ul>
<li><strong>Cận dưới từ gợn sóng:</strong> <code>&tau;_min = V_HIGH / (4 &times; f_PWM &times; V_pp,max)</code></li>
<li><strong>Cận trên từ tốc độ đáp ứng:</strong> <code>&tau;_max = t_99% / 4,605</code></li>
</ul>
<p>Nếu <code>&tau;_min &gt; &tau;_max</code>, bộ lọc RC bậc 1 là <strong>bất khả thi về mặt toán học</strong> tại tần số <code>f_PWM</code> đó — bạn BẮT BUỘC phải tăng <code>f_PWM</code>, chuyển sang lọc bậc 2, hoặc dùng DAC thật! <strong>Dãy chuẩn E12 là gì?</strong> Ngoài thực tế bạn không thể ra tiệm mua một con điện trở đúng <code>2,3 k&Omega;</code> — điện trở và tụ điện chỉ được sản xuất theo các dãy giá trị chuẩn hoá. Dãy phổ biến nhất là <strong>E12</strong> (sai số <code>&plusmn;10%</code>, 12 mốc trong mỗi bậc thập phân): <code>10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 &times; 10<sup>n</sup></code> (ví dụ <code>2,2 k&Omega;</code>, <code>4,7 k&Omega;</code>, <code>10 k&Omega;</code>), vì vậy công cụ thiết kế phải chọn đúng cặp linh kiện E12 mua được thật. Ta hãy tự động hoá phép kiểm tra này bằng Node.js (Demo 04, <code>chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code>):</p>
<pre><code class="language-javascript">// Trích từ chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs
// Tính khung tau khả thi [tauMinRipple .. tauMaxSettle] và chọn cặp linh kiện E12 nhanh &amp; an toàn nhất
const tauMinRipple = (vHigh / (4 * fPwm * (maxRippleMv / 1000)));
const tauMaxSettle = (maxSettleMs / 1000) / Math.log(100); // t_99% = 4,605 * tau
// Loại mọi điện trở R có dòng xung đỉnh GPIO (vHigh / r) vượt quá 5,0 mA</code></pre>
<p><strong>Chạy Demo 04 bằng Node.js:</strong></p>
<pre><code class="language-bash">node chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code></pre>
<div class="out">=== DEMO 04: CONG CU CHON R-C CHUAN E12 CHO BO LOC PWM (NODE.JS) ===

  Bai toan                                 | tau_min..max (ms) | Ket qua chon E12
  Case 1: UNO 490 Hz  (&lt;=10 mVpp, &lt;=50 ms)  |     255.00..10.86 | KHONG KHA THI BAC 1 -&gt; tang f_PWM / bac 2 / DAC that!
  Case 2: UNO 62.5 kHz (&lt;=10 mVpp, &lt;=50 ms) |       2.00..10.86 | R=2.2 kOhm, C=1 uF -&gt; Vpp=9.09 mV, t99=10.1 ms, Ipk=2.27 mA
  Case 3: ESP32 78 kHz (&lt;=3 mVpp, &lt;=25 ms)  |        3.52..5.43 | R=8.2 kOhm, C=470 nF -&gt; Vpp=2.74 mV, t99=17.7 ms, Ipk=0.40 mA
  Case 4: ESP32 78 kHz (&lt;=10 mVpp, &lt;=1 ms)  |        1.06..0.22 | KHONG KHA THI BAC 1 -&gt; tang f_PWM / bac 2 / DAC that!

-- Ban ghi JSON cau hinh bo loc dat chuan (luu tai lieu / dashboard) --
[
  {
    "scenario": "Case 2: UNO 62.5 kHz (&lt;=10 mVpp, &lt;=50 ms)",
    "r_ohm": 2200,
    "c_nf": 1000,
    "fc_hz": 72.34,
    "ripple_mvpp": 9.09,
    "settle_99_ms": 10.13
  },
  {
    "scenario": "Case 3: ESP32 78 kHz (&lt;=3 mVpp, &lt;=25 ms)",
    "r_ohm": 8200,
    "c_nf": 470,
    "fc_hz": 41.3,
    "ripple_mvpp": 2.74,
    "settle_99_ms": 17.75
  }
]</div>
<p>Hãy xem cửa sổ <code>tau_min..tau_max</code> kể trọn vẹn câu chuyện thiết kế: ở Case 1 (<code>490 Hz</code>), yêu cầu gợn đòi <code>&tau; &ge; 255 ms</code> còn yêu cầu tốc độ lại đòi <code>&tau; &le; 10,86 ms</code> — mâu thuẫn không lời giải! Nâng PWM UNO lên <code>62,5 kHz</code> (Case 2) lập tức mở ra một cửa sổ rất rộng (<code>2,00..10,86 ms</code>), chốt gọn cặp chuẩn <code>2,2 k&Omega; + 1 &mu;F</code> (<code>9,09 mVpp</code>, <code>10,1 ms</code>, dòng đỉnh an toàn <code>2,27 mA</code>). Còn Case 4 cho thấy vì sao ngay cả PWM nhanh cũng không thay được DAC thật khi bạn cần tốc độ ổn định dưới 1 mili-giây (như tổng hợp sóng hay âm thanh)!</p>

<table>
<thead><tr><th>Phương án</th><th>Độ phân giải phổ biến</th><th>Gợn sóng &amp; Tốc độ</th><th>Linh kiện thêm</th><th>Phù hợp nhất cho</th></tr></thead>
<tbody>
<tr><td><strong>PWM thô (không lọc)</strong></td><td>8–16 bit (timer)</td><td>Đóng cắt toàn dải; trung bình tức thì</td><td>Chỉ cần MOSFET / driver</td><td>Làm mờ LED, động cơ DC (bài 9.4), dây đốt nhiệt</td></tr>
<tr><td><strong>PWM tần số cao + lọc RC bậc 1</strong></td><td>8–12 bit</td><td>Gợn nhỏ nếu <code>f_PWM &gg; f_c</code>; ổn định cỡ ms</td><td>1 R + 1 C (+ đệm op-amp)</td><td>Đặt ngưỡng DC chậm, dimmer 0–10 V, UNO/ESP32-C3</td></tr>
<tr><td><strong>PWM + lọc RC bậc 2 + đệm</strong></td><td>8–12 bit</td><td>Gợn cực nhỏ (-40 dB/thập kỷ); nhanh hơn</td><td>2 R + 2 C + 1 op-amp</td><td>MCU bị kẹt <code>f_PWM</code> thấp vẫn cần DC sạch</td></tr>
<tr><td><strong>DAC nội ESP32 (GPIO25/26)</strong></td><td>8 bit (256 mức)</td><td>Không gợn PWM; ổn định cỡ &mu;s</td><td>Mạch đệm op-amp / ampli loa</td><td>Phát sóng sin, giọng báo đơn giản, ngưỡng nhanh trên ESP32</td></tr>
<tr><td><strong>IC DAC ngoài I2C/SPI (vd MCP4725)</strong></td><td>12–16 bit</td><td>Không gợn PWM; tuyến tính cao</td><td>1 IC nhỏ + tụ lọc nguồn</td><td>Nguồn thí nghiệm, hiệu chuẩn tương tự chính xác</td></tr>
<tr><td><strong>DAC âm thanh I2S (vd PCM5102A)</strong></td><td>16–32 bit</td><td>Chất lượng âm thanh cao; đẩy qua DMA</td><td>IC DAC I2S + mạch loa</td><td>Phát nhạc, loa thông minh, tổng hợp âm thanh</td></tr>
</tbody>
</table>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Điều khiển LED, động cơ DC hay thanh đốt?</div><div class="lz-nsub">Dừng ngay ở đây — <strong>ĐỪNG</strong> lắp lọc RC! PWM thô + MOSFET ít toả nhiệt nhất và đúng bản chất loại tải này cần.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần điện áp DC đặt ngưỡng chậm trên UNO hoặc ESP32-C3?</div><div class="lz-nsub">Nâng <code>f_PWM</code> (31–78 kHz+), thêm mạch lọc RC bậc 1 hoặc bậc 2 tính bằng Demo 04, rồi gắn tầng đệm op-amp.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần dạng sóng nhanh hoặc DC không gợn trên ESP32 nguyên bản?</div><div class="lz-nsub">Dùng ngay <code>DAC1</code> (<code>GPIO25</code>) hoặc <code>DAC2</code> (<code>GPIO26</code>) 8 bit có sẵn, kèm mạch đệm op-amp / ampli nếu kéo tải.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần độ mịn 12 bit hoặc chính xác hơn <code>&plusmn;13 mV</code>?</div><div class="lz-nsub">Gắn thêm IC DAC ngoài giao tiếp I2C/SPI (như <code>MCP4725</code>) kèm nguồn tham chiếu sạch.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Phát nhạc hoặc giọng nói trong trẻo?</div><div class="lz-nsub">Bỏ qua DAC 8 bit và PWM — dùng thẳng IC DAC âm thanh I2S + mạch khuếch đại Class-D chạy qua DMA.</div></div></div>
</div>

<div class="note-ct"><strong>Nối thẳng vào hệ thống Node.js + PostgreSQL của riêng bạn (<code>cuongthai.com</code>):</strong> Giả sử dashboard nhà thông minh gửi lệnh đặt độ sáng hay mức điện áp tương tự (<code>0..3300 mV</code>) qua MQTT/HTTP xuống ESP32. Hãy kiểm tra và kẹp biên ngay ở API Express/Node.js trước, lưu cả giá trị yêu cầu lẫn mã DAC/PWM thực tế vào PostgreSQL để truy vết, nhưng VẪN giữ nguyên hàm kẹp <code>dac_mv_to_code()</code> cộng giới hạn bước nhảy tối đa mỗi chu kỳ (<em>slew-rate limit</em>) bên trong firmware ESP32 để một gói tin lỗi không bao giờ giật hỏng cơ cấu chấp hành!</div>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Mở terminal ngay trong thư mục khoá học (chạy tốt trên macOS, Linux và Windows có trình biên dịch GCC/Clang + Node.js 22+; không cần cài bất kỳ gói nào):</p>
<pre><code class="language-bash"># 1. DAC 8 bit trên ESP32: lượng tử hoá, bẫy tràn uint8_t và bảng tra sóng sin 16 mẫu
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c -lm
./chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin

# 2. PWM + bộ lọc RC bậc 1: quét Duty, đánh đổi gợn sóng - tốc độ và đáp ứng bậc thang
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c -lm
./chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song

# 3. Hiệu ứng tải kéo sụt áp, dòng đỉnh GPIO và đối chiếu lọc RC bậc 1 vs bậc 2
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2 chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c -lm
./chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2

# 4. Công cụ tự động chọn cặp R-C chuẩn E12 bằng Node.js
node chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code></pre>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bạn không cần máy hiện sóng hay board ESP32 thật mới <em>nhìn tận mắt</em> gợn sóng RC, sụt áp do tải, mạch đệm op-amp và PWM LEDC có kẹp biên trên ESP32. Cả hai công cụ mô phỏng dưới đây đều chạy ngay trên trình duyệt mà <strong>không cần đăng nhập</strong> (Wokwi cho phép tạo và chạy dự án mới không cần tài khoản; Falstad chạy thẳng hoàn toàn không cần tài khoản).</p>

<h4>Mô phỏng A — Nhìn tận mắt gợn sóng PWM, sụt áp tải và mạch đệm op-amp trên Falstad</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>, chọn <em>Circuits &rarr; Blank Circuit</em> (tên mục menu có thể khác đôi chút tuỳ phiên bản), rồi lắp mạch siêu gọn sau:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Từ chân / nút</th><th>Tới chân / nút</th><th>Giá trị / Thiết lập</th></tr></thead>
<tbody>
<tr><td>Nguồn sóng vuông (<em>Inputs and Sources &rarr; Add A/C Voltage Source</em>, chỉnh Waveform = Square)</td><td><code>GND</code></td><td>Nút <code>PWM_IN</code></td><td><code>2,5 V</code> Max Voltage, <code>2,5 V</code> DC Offset (tạo sóng <code>0..5 V</code>), <code>490 Hz</code>, <code>50%</code> Duty</td></tr>
<tr><td>Điện trở <code>R1</code></td><td>Nút <code>PWM_IN</code></td><td>Nút <code>V_OUT</code></td><td><code>10 k&Omega;</code></td></tr>
<tr><td>Tụ điện <code>C1</code></td><td>Nút <code>V_OUT</code></td><td><code>GND</code></td><td><code>10 &mu;F</code></td></tr>
<tr><td>Tải thử nghiệm <code>R_load</code> (thêm ở bước 4)</td><td>Nút <code>V_OUT</code></td><td><code>GND</code></td><td><code>10 k&Omega;</code></td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy (4 thí nghiệm nhanh cực đã mắt):</strong></p>
<ol>
<li>Nhấp chuột phải vào nút <code>PWM_IN</code> chọn <em>View in New Scope</em>; làm tương tự ở nút <code>V_OUT</code>. Trên đồ thị 1 là sóng vuông <code>0..5 V</code> sắc cạnh; trên đồ thị 2 điện áp leo mượt theo đường cong hàm mũ rồi đứng êm ngay tại <strong><code>2,50 V</code></strong> với gợn răng cưa rất nhỏ ~<code>25 mVpp</code>!</li>
<li>Nhấp đúp vào tụ <code>C1</code> giảm từ <code>10 &mu;F</code> xuống <code>1 &mu;F</code>: đường cong leo nhanh gấp 10 lần, nhưng biên độ gợn sóng lập tức phình to lên ~<code>255 mVpp</code> — khớp từng con số của Demo 02!</li>
<li>Giữ nguyên <code>C1 = 1 &mu;F</code>, sửa tần số nguồn vuông từ <code>490 Hz</code> lên <code>10.000 Hz</code> (10 kHz): hãy xem gợn răng cưa tụt từ ~<code>255 mVpp</code> xuống ~<code>12,5 mVpp</code> (giảm khoảng 20 lần) quanh <code>2,50 V</code> — mà tốc độ leo áp vẫn nhanh y nguyên!</li>
<li>Đưa <code>C1</code> lại <code>10 &mu;F</code> rồi nối thêm điện trở <code>10 k&Omega;</code> từ <code>V_OUT</code> xuống <code>GND</code>: điện áp <code>V_OUT</code> sụt cái rụp một nửa từ <code>2,50 V</code> xuống <strong><code>1,25 V</code></strong> (khớp Demo 03)! Giờ gỡ <code>R_load</code> khỏi <code>V_OUT</code>, đặt một con <em>Op-Amp</em> (chân <code>+</code> nối <code>V_OUT</code>, chân <code>&minus;</code> nối vòng thẳng về ngõ ra Op-Amp), rồi gắn <code>R_load = 10 k&Omega;</code> vào ngõ ra Op-Amp — điện áp lập tức bật lại tròn <code>2,50 V</code>!</li>
</ol>

<h4>Mô phỏng B — Chạy PWM LEDC kèm kẹp biên an toàn trên Wokwi (lưu ý: DAC nội chỉ chạy trên board thật)</h4>
<p>Mở một dự án mới trên <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi ESP32</a> (chạy được ngay không cần đăng nhập). <strong>Giới hạn quan trọng của trình mô phỏng:</strong> Wokwi là trình mô phỏng vi điều khiển số — nó <strong>không</strong> mô phỏng quá trình nạp–xả tụ RC vật lý (ta đã dùng Falstad ở Mô phỏng A cho phần đó) và cũng không mô phỏng mức điện áp tương tự của bộ DAC nội ESP32 (<code>dacWrite</code> trên <code>GPIO25</code>/<code>GPIO26</code>). <strong>DAC nội của ESP32 chỉ chạy trên board ESP32 thật</strong> (khi có board thật, bạn có thể đo <code>GPIO25</code> bằng đồng hồ vạn năng/máy hiện sóng hoặc nối vòng <code>GPIO25 &rarr; 1 k&Omega; &rarr; GPIO34</code>). Trên Wokwi, ta sẽ chạy đúng thứ Wokwi mô phỏng rất chuẩn: <strong>ngoại vi PWM phần cứng LEDC của ESP32</strong> điều khiển độ sáng một bóng LED trên <code>GPIO18</code> (chân an toàn, không phải chân strapping), dùng chung đúng hàm kẹp biên <code>dac_mv_to_code()</code> và bảng tra sin 16 mẫu ở Demo 01! <em>(Mẹo: bạn cũng có thể bấm nút <code>+</code> trên Wokwi để nối thêm <strong>Logic Analyzer</strong> vào <code>GPIO18</code> và soi trực tiếp chuỗi xung PWM phần cứng.)</em></p>
<table>
<thead><tr><th>Linh kiện</th><th>Từ chân</th><th>Tới chân</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>ESP32 DevKit + Điện trở <code>220 &Omega;</code></td><td><code>GPIO18</code> (LEDC PWM)</td><td>Chân 1 điện trở</td><td>Ngõ ra PWM phần cứng (chân an toàn, không phải strapping)</td></tr>
<tr><td>Điện trở <code>220 &Omega;</code> &rarr; LED</td><td>Chân 2 điện trở</td><td>Cực dương LED (<code>+</code>)</td><td>Hạn dòng bảo vệ LED</td></tr>
<tr><td>LED &rarr; ESP32</td><td>Cực âm LED (<code>&minus;</code>)</td><td><code>GND</code></td><td>Độ sáng LED lên xuống mượt theo bảng sin đã kẹp biên</td></tr>
</tbody>
</table>
<p>Dán đoạn mã sau vào tệp <code>sketch.ino</code> <em>(chạy trên Wokwi ESP32 theo chuẩn Arduino-ESP32 Core v3.x <code>ledcAttach</code>; dùng chung đúng hàm <code>dac_mv_to_code()</code> và bảng tra sin 16 mẫu đã kiểm thử ở Demo 01 phía trên)</em>:</p>
<pre><code class="language-cpp">// Chạy trên Wokwi ESP32 hoặc board ESP32 thật (dùng chung logic kẹp biên &amp; LUT với Demo 01)
#include &lt;Arduino.h&gt;
#include &lt;stdint.h&gt;

static const int PIN_PWM = 18;           // Chân GPIO an toàn (không phải strapping) cho LEDC PWM
static const uint32_t PWM_FREQ_HZ = 5000; // 5 kHz 8 bit cho LED trên Wokwi (dùng 312500 Hz nếu qua lọc RC thật)
static const uint8_t  PWM_RES_BITS = 8;

// Bảng tra sóng sin 16 mẫu đã tính &amp; kiểm chứng ở Demo 01
static const uint8_t SINE_LUT[16] = {
  128, 176, 218, 245, 255, 245, 218, 176,
  128,  79,  37,  10,   0,  10,  37,  79
};

// Đúng hàm C thuần kẹp biên an toàn đã kiểm thử ở Demo 01
static uint8_t dac_mv_to_code(int32_t target_mv, int32_t vdd_mv) {
  if (vdd_mv &lt;= 0) return 0;
  if (target_mv &lt;= 0) return 0;
  if (target_mv &gt;= vdd_mv) return 255;
  int32_t code = (target_mv * 255 + vdd_mv / 2) / vdd_mv;
  if (code &lt; 0) code = 0;
  if (code &gt; 255) code = 255;
  return (uint8_t)code;
}

void setup() {
  Serial.begin(115200);
  ledcAttach(PIN_PWM, PWM_FREQ_HZ, PWM_RES_BITS);

  Serial.println("=== Step 1: Testing safe 8-bit clamping on ESP32 LEDC PWM ===");
  const int32_t targets[] = { -150, 0, 825, 1650, 2475, 3300, 3600 };
  for (size_t i = 0; i &lt; 7; i++) {
    uint8_t code = dac_mv_to_code(targets[i], 3300);
    ledcWrite(PIN_PWM, code);
    Serial.print("Req="); Serial.print(targets[i]);
    Serial.print(" mV | Clamped duty="); Serial.print(code);
    Serial.print("/255 | Ideal filtered V="); Serial.print((code * 3300) / 255);
    Serial.println(" mV");
    delay(400);
  }
  Serial.println("=== Step 2: Sine-breathing LED via SINE_LUT[16] ===");
}

void loop() {
  static uint8_t idx = 0;
  uint8_t code = SINE_LUT[idx];
  ledcWrite(PIN_PWM, code);
  Serial.print("Duty_code:"); Serial.print(code);
  Serial.print(",Ideal_filtered_mV:"); Serial.println((code * 3300) / 255);
  delay(80);
  idx = (idx + 1) &amp; 15; // phép chia dư 16 siêu nhanh bằng mặt nạ bit (bài 5.3)
}</code></pre>
<p><strong>Bạn sẽ thấy:</strong> Ở Bước 1, khi yêu cầu <code>-150 mV</code>, hàm kẹp khoá an toàn về <code>duty = 0/255</code> (LED tắt) và khi yêu cầu <code>3600 mV</code>, ngõ ra bão hoà gọn tại <code>255/255</code> (LED sáng tối đa) thay vì cuộn vòng sai lệch. Sang Bước 2, bóng LED ảo sáng tối nhịp nhàng theo đường sóng sin 16 mẫu trong khi Serial Monitor in từng mức duty đã kẹp biên cùng điện áp lý tưởng sau lọc. <strong>Khi bạn có board ESP32 gốc ngoài đời thật:</strong> thay <code>ledcWrite(PIN_PWM, code)</code> bằng <code>dacWrite(25, code)</code> (bỏ dòng <code>ledcAttach</code>) để xuất điện áp tương tự thật trực tiếp ra chân <code>GPIO25</code> — khi đó bạn có thể đo bằng đồng hồ vạn năng/máy hiện sóng, nối vòng qua điện trở <code>1 k&Omega;</code> vào <code>GPIO34</code> (<code>ADC1</code>), hoặc đưa vào tầng đệm op-amp RRIO / mạch khuếch đại PAM8403 (không bao giờ kẹp thẳng loa 8 &Omega; vào <code>GPIO25</code> và <code>GND</code>).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ngân sách gợn sóng 0,5 LSB (<em>Ripple Budget</em>):</strong> Kỹ sư phần cứng không đánh giá “mượt hay chưa” bằng cảm tính. Nếu sản phẩm đòi độ chính xác 10 bit trên dải <code>3,3 V</code> (<code>1 LSB &approx; 3,22 mV</code>), tài liệu đặc tả chốt cứng gợn sóng đỉnh–đỉnh <code>V_pp &le; 0,5 LSB &approx; 1,6 mVpp</code>, cộng thêm biên dự phòng cho dung sai tụ <code>&plusmn;10%</code>/<code>&plusmn;20%</code> và trôi nhiệt (ưu tiên tụ gốm X7R/C0G thay vì tụ hoá rẻ tiền khi cần độ ổn định cao).</li>
<li><strong>Bố trí mạch in (PCB layout) &amp; cách ly nhiễu:</strong> Đường dây PWM trước khi lọc mang sườn xung vuông tốc độ cao rất dễ bức xạ nhiễu sang các chân ADC ở cạnh. Đội phần cứng luôn đặt điện trở lọc <code>R</code> <em>sát ngay chân vi điều khiển</em> (để thu ngắn tối đa đoạn dây phát xung), nối tụ <code>C</code> xuống mặt phẳng mass tương tự sạch, và đặt op-amp đệm sát rạt cạnh tụ <code>C</code> sao cho nút trở kháng cao sau lọc ngắn nhất có thể.</li>
<li><strong>Chống xung giật khi bật nguồn / reset (<em>Power-on glitch suppression</em>):</strong> Ở bơm tiêm y tế, thiết bị âm thanh hay bộ điều khiển công nghiệp, chỉ một xung nhọn dài 5 mili-giây trên chân DAC/PWM lúc chip khởi động cũng đủ gây tiếng “bụp” lớn ở loa hoặc làm giật cơ cấu chấp hành nguy hiểm. Công ty thường lắp thêm điện trở kéo xuống mass, MOSFET ngắt tiếng (<em>mute</em>) điều khiển bởi IC giám sát nguồn, và nạp sẵn giá trị an toàn vào thanh ghi DAC/PWM <em>trước khi</em> bật bộ đệm xuất ra chân.</li>
<li><strong>Ngõ ra công nghiệp 0–10 V và vòng dòng 4–20 mA:</strong> PLC và biến tần nhà máy hiếm khi nhận thẳng <code>0..3,3 V</code> vì dây dài hàng chục mét rất dễ dính nhiễu và sụt áp trên dây đồng. Ngõ ra <code>0..3,3 V</code> từ DAC hoặc PWM-RC của vi điều khiển sẽ đi vào một <strong>tầng khuếch đại op-amp không đảo</strong> (hệ số <code>&times;3,03</code> chạy nguồn <code>12 V</code>/<code>15 V</code>) để thành chuẩn <code>0..10 V</code>, hoặc qua IC chuyển đổi áp–dòng thành vòng dòng <code>4–20 mA</code> chống nhiễu cực tốt. Hãy nhớ: op-amp nguồn đơn không kéo được tới đúng tuyệt đối <code>0,000 V</code> (chẳng hạn <code>LM358</code> nguồn đơn chỉ xuống tới khoảng <code>20–50 mV</code>, còn ở tầng <code>3,3 V</code> phải chọn op-amp RRIO như <code>MCP6001</code>/<code>MCP6002</code>), nên khi cần mức <code>0 V</code> thật chuẩn, kỹ sư sẽ dùng op-amp RRIO phù hợp dải nguồn hoặc thêm nhánh nguồn âm nhỏ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>“Vi điều khiển dự án không có DAC nội, mà em cần điện áp DC <code>0..3,3 V</code> gợn dưới <code>5 mVpp</code> và ổn định dưới <code>20 ms</code>. Em thiết kế thế nào?”</strong>
  <br><em>Trả lời ngắn:</em> Trước hết đẩy tần số PWM phần cứng (Timer/LEDC) lên cao nhất có thể trong khi vẫn giữ đủ số bit phân giải (ví dụ <code>78 kHz</code> ở 10 bit trên ESP32 hoặc <code>62,5 kHz</code> ở 8 bit trên UNO). Tiếp theo tính khung hằng số thời gian <code>&tau; = RC</code> từ công thức <code>V_pp,max &approx; V_HIGH / (4 &middot; f_PWM &middot; RC)</code> (tại trường hợp xấu nhất 50% duty) và <code>t_99% &approx; 4,61 &middot; RC</code>. Giữ <code>R &ge; 1 k&Omega;</code> để bảo vệ dòng đỉnh chân GPIO, chọn cặp chuẩn E12 (hoặc nâng lên lọc RC bậc 2 nếu <code>&tau;_min &gt; &tau;_max</code>), cuối cùng đặt một tầng op-amp lặp áp độ lợi 1 để tải không kéo sụt điện áp.</li>
<li><strong>“Gợn sóng sau mạch lọc RC lớn nhất ở chu kỳ nhiệm vụ (duty cycle) bao nhiêu phần trăm? Vì sao?”</strong>
  <br><em>Trả lời ngắn:</em> Lớn nhất tại <strong>50% (<code>D = 0,5</code>)</strong> vì công thức gợn sóng tỉ lệ với <code>D &times; (1 &minus; D)</code>, đạt cực đại <code>0,25</code> khi <code>D = 0,5</code> và bằng 0 ở <code>0%</code> và <code>100%</code> (điện áp DC phẳng hẳn). Về trực giác, tại 50% thì cả thời gian nạp lẫn thời gian xả đều cùng dài và chênh lệch áp nạp/xả đều lớn bằng nửa nguồn.</li>
<li><strong>“Ngõ ra PWM qua lọc RC đo không tải đúng <code>2,5 V</code>, nhưng vừa cắm sang bo mạch bên cạnh thì tụt còn <code>1,25 V</code>. Nguyên nhân và cách sửa?”</strong>
  <br><em>Trả lời ngắn:</em> Do hiệu ứng tải kéo sụt áp — điện trở nối tiếp <code>R</code> của bộ lọc đã tạo thành cầu chia áp với trở kháng vào <code>R_load</code> của mạch sau (ở đây <code>R_load &approx; R</code>). Cách sửa triệt để là chèn thêm một <strong>mạch đệm op-amp lặp áp độ lợi 1</strong> giữa tụ lọc và tải (hoặc chỉ khi tải rất nhẹ và cố định thì đảm bảo <code>R_load &ge; 100 &times; R</code> đồng thời vẫn giữ <code>R &ge; 1 k&Omega;</code>).</li>
<li><strong>“Mọi con chip ESP32 đều có DAC nội phải không? Có cắm thẳng loa 8 &Omega; vào chân <code>GPIO25</code> được không?”</strong>
  <br><em>Trả lời ngắn:</em> Đều KHÔNG! ESP32 gốc có hai kênh DAC 8 bit trên <code>GPIO25</code> (<code>DAC1</code>) và <code>GPIO26</code> (<code>DAC2</code>); ESP32-S2 cũng có hai kênh DAC 8 bit nhưng nằm ở <code>GPIO17</code> và <code>GPIO18</code>; còn ESP32-S3 và ESP32-C3 không có DAC nội. Và chân DAC có trở kháng ra cao, cấp dòng rất nhỏ — cắm thẳng loa 8 &Omega; sẽ kéo sụp điện áp và có nguy cơ làm hỏng tầng tương tự của chân; phải kéo loa qua IC khuếch đại âm thanh (hoặc dùng DAC I2S + mạch Class-D).</li>
</ol>

<h3>Bài học liên quan</h3>
<ul>
<li><a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 Bài 5.1 — analogRead, ADC &amp; ngõ ra PWM</a> (kiến thức nền trên lớp về <code>analogWrite</code>)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">Bài 2.2 — Tụ điện: đường nạp xả, lọc nguồn, tụ bypass</a> (hằng số thời gian <code>&tau; = RC</code> và tần số cắt <code>f_c</code>)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">Bài 3.6 — Op-amp và bộ chuyển đổi</a> (mạch đệm lặp áp và nguyên lý thang điện trở R-2R của DAC)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">Bài 7.2 — Timer phần cứng và PWM</a> (chỉnh prescaler timer để nâng tần số PWM lên 31–62,5 kHz)</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">Bài 8.1 — ADC chuyên sâu</a> &amp; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">Bài 8.3 — Hiệu chuẩn cảm biến</a> (lượng tử hoá, ADC1 so với ADC2, hiệu chuẩn)</li>
<li>Bài tiếp theo: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">Bài 8.5 — 🧪 Lab chương 8 + 🛠 Mốc dự án 8</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">Bài 10.4 — Logic analyzer và máy hiện sóng</a> (đo gợn sóng thực tế), <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">Bài 11.1 — Họ ESP32</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">Bài 12.4 — DMA</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tự kiểm tính tay trên giấy (trước khi chạy mã):</strong> Cho bộ lọc RC bậc 1 có <code>R = 4,7 k&Omega;</code>, <code>C = 100 nF</code>, <code>f_PWM = 31,37 kHz</code> và <code>V_HIGH = 5 V</code>. Hãy tự tính tay: (a) hằng số thời gian <code>&tau; = R &times; C</code>, (b) gợn sóng cực đại <code>V_pp,max &approx; V_HIGH / (4 &times; f_PWM &times; R &times; C)</code> tại Duty 50%, và (c) thời gian ổn định 99% <code>t_99% &approx; 4,605 &times; &tau;</code>.</li>
<li><strong>Sụt áp USB ảnh hưởng thế nào tới DAC tỉ lệ trên ESP32 (Demo 01):</strong> Mở tệp <code>chay/emb-8-4-dac-pwm-rc/01-dac-esp32-va-song-sin.c</code>, sửa <code>vdd</code> từ <code>3.300</code> xuống <code>3.150</code> và <code>vdd_mv</code> từ <code>3300</code> xuống <code>3150</code> (mô phỏng dây USB yếu kéo tụt nguồn 3,3 V), biên dịch và chạy lại. Quan sát <code>1 LSB</code> co lại và mã cần nạp cho <code>1650 mV</code> tăng lên ra sao.</li>
<li><strong>Nhân đôi tần số PWM trên UNO (Demo 02):</strong> Mở tệp <code>chay/emb-8-4-dac-pwm-rc/02-pwm-loc-rc-va-gon-song.c</code>, đổi <code>f_uno</code> ở Phần A từ <code>16000000.0 / (64.0 * 510.0)</code> (<code>490,20 Hz</code>, Timer1/2) thành <code>16000000.0 / (64.0 * 256.0)</code> (<code>976,56 Hz</code>, Timer0 Fast PWM trên chân D5/D6), biên dịch và chạy lại. Kiểm chứng mức giảm gợn sóng tại Duty 50%.</li>
<li><strong>Giảm điện trở lọc để chống sụt áp (Demo 03):</strong> Mở tệp <code>chay/emb-8-4-dac-pwm-rc/03-hieu-ung-tai-va-loc-bac-2.c</code>, sửa <code>r_filt</code> ở Phần A từ <code>10000.0</code> xuống <code>2200.0</code> (<code>2,2 k&Omega;</code>), biên dịch và chạy lại. So sánh độ sụt áp ở hai tải <code>100 k&Omega;</code> và <code>10 k&Omega;</code> so với mạch <code>10 k&Omega;</code> ban đầu.</li>
<li><strong>Biến bài toán “bất khả thi” 2 ms thành khả thi (Demo 04) + kiểm chứng trên Falstad/Wokwi:</strong> Mở tệp <code>chay/emb-8-4-dac-pwm-rc/04-thiet-ke-bo-loc-pwm.mjs</code>, thêm mục thứ 5 vào mảng <code>specs</code> cho <strong>ESP32 LEDC 8 bit ở <code>312,5 kHz</code></strong>: <code>{ name: 'Case 5: ESP32 312.5kHz (&lt;=9 mVpp, &lt;=2 ms)', vHigh: 3.3, bits: 8, fPwm: 312500, maxRippleMv: 9, maxSettleMs: 2 }</code> rồi chạy bằng Node.js. Sau đó làm đủ 4 thí nghiệm tương tự trên Falstad (Mô phỏng A — xem cảnh <code>2,50 V</code> sụt xuống <code>1,25 V</code> khi nối tải <code>10 k&Omega;</code> rồi bật lại <code>2,50 V</code> nhờ op-amp đệm) và chạy thử sketch LEDC kẹp biên ở Mô phỏng B.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) Bài tính tay ra <code>&tau; = 0,47 ms</code>, <code>V_pp,max &approx; 84,8 mVpp</code> và <code>t_99% &approx; 2,16 ms</code>; (2) Demo 01 ở <code>3,150 V</code> in ra <code>1 LSB = 12.35 mV</code> và ánh xạ <code>1650 mV</code> sang <code>code = 134</code> (<code>1.655 V</code>); (3) Demo 02 ở <code>976,56 Hz</code> in gợn <code>12.80 mVpp</code> tại Duty <code>50%</code> (giảm đúng một nửa so với <code>25.50 mVpp</code>); (4) Demo 03 với <code>r_filt = 2200.0</code> in ra <code>2.446 V</code> (<code>-2.15%</code>) tại <code>100 k&Omega;</code> và <code>2.049 V</code> (<code>-18.03%</code>) tại <code>10 k&Omega;</code>; và (5) Demo 04 Case 5 chọn ra <code>R=6.8 kOhm, C=47 nF -&gt; Vpp=8.26 mV, t99=1.47 ms, Ipk=0.49 mA</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">DAC (Bộ chuyển đổi số sang tương tự)</span><span class="v">Mạch phần cứng đổi trực tiếp một số nguyên nhị phân thành mức điện áp tương tự phẳng, không cần đóng cắt PWM.</span></div>
<div class="kv"><span class="k">RC Low-Pass Filter (Bộ lọc thông thấp RC)</span><span class="v">Mạch gồm điện trở <code>R</code> nối tiếp và tụ <code>C</code> nối đất cho điện áp DC và tần số thấp đi qua, đồng thời chặn xung PWM tần số cao.</span></div>
<div class="kv"><span class="k">Ripple / <code>V_pp</code> (Gợn sóng đỉnh–đỉnh)</span><span class="v">Phần dao động răng cưa xoay chiều còn sót lại nằm trên điện áp DC sau bộ lọc RC; lớn nhất ở chu kỳ nhiệm vụ 50%.</span></div>
<div class="kv"><span class="k">Settling Time / <code>t_99%</code> (Thời gian ổn định)</span><span class="v">Khoảng thời gian để điện áp sau lọc leo tới trong vòng 1% của mức đặt mới (<code>&approx; 4,61 &times; R &times; C</code> với lọc bậc 1).</span></div>
<div class="kv"><span class="k">Cutoff Frequency / <code>f_c</code> (Tần số cắt)</span><span class="v">Tần số <code>1 / (2&pi;RC)</code> nơi lọc RC bậc 1 làm giảm biên độ tín hiệu còn <code>70,7%</code> (-3 dB); phải đặt thấp hơn rất nhiều so với <code>f_PWM</code>.</span></div>
<div class="kv"><span class="k">Load Sag (Hiệu ứng tải kéo sụt áp)</span><span class="v">Hiện tượng điện áp sau lọc RC bị tụt xuống vì tải <code>R_load</code> phía sau kết hợp với điện trở lọc <code>R</code> tạo thành cầu chia áp.</span></div>
<div class="kv"><span class="k">Unity-Gain Buffer (Mạch đệm lặp áp op-amp)</span><span class="v">Op-amp mắc hệ số khuếch đại bằng 1 (trở kháng vào cực lớn, trở kháng ra rất nhỏ) giúp cách ly tụ lọc hoặc chân DAC yếu khỏi tải.</span></div>
<div class="kv"><span class="k">2nd-Order RC Filter (Bộ lọc RC bậc 2)</span><span class="v">Hai tầng lọc RC nối tiếp tạo độ dốc suy giảm <code>-40 dB/thập kỷ</code>, dập gợn sóng mạnh hơn rất nhiều so với tăng tụ ở bậc 1.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>PWM thô KHÔNG phải điện áp DC phẳng:</strong> <code>analogWrite(9, 128)</code> xuất sóng vuông <code>0..5 V</code>; dùng thẳng cho LED và động cơ thì tuyệt vời, nhưng mạch nhận tương tự thật bắt buộc cần DAC thật hoặc lọc thông thấp RC.</li>
<li><strong>ESP32 gốc có sẵn hai kênh DAC 8 bit thật (<code>GPIO25</code>, <code>GPIO26</code>; ESP32-S2 dùng <code>GPIO17</code>/<code>GPIO18</code>):</strong> không gợn PWM, đáp ứng cỡ micro-giây (còn có sẵn bộ phát sóng cosine phần cứng và DMA), bước <code>1 LSB &approx; 12,94 mV</code> — còn ESP32-S3/C3 không có DAC nội, và bạn luôn phải kẹp mã vào <code>0..255</code> cùng tầng đệm op-amp RRIO khi kéo tải.</li>
<li><strong>Gợn sóng PWM-RC đạt cực đại tại Duty 50%:</strong> <code>V_pp,max &approx; V_HIGH / (4 &middot; f_PWM &middot; R &middot; C)</code>, còn thời gian ổn định 99% là <code>4,61 &times; R &times; C</code>.</li>
<li><strong>Hãy tăng <code>f_PWM</code> trước khi tăng tụ <code>C</code>:</strong> đẩy PWM UNO từ <code>490 Hz</code> lên <code>62,5 kHz</code> làm gợn giảm 127 lần mà tốc độ không hề chậm đi; nếu bị kẹt <code>f_PWM</code> thấp, hãy dùng lọc RC bậc 2 để phá nút thắt.</li>
<li><strong>Bảo vệ cả chân chip lẫn điện áp ngõ ra:</strong> luôn giữ <code>R &ge; 1 k&Omega;</code> để dòng xung nạp tụ rỗng nằm trong ngưỡng an toàn của GPIO, và chèn tầng đệm op-amp hễ <code>R_load &lt; 100 &times; R</code>.</li>
<li><strong>Chọn đúng công cụ cho đúng bài toán:</strong> PWM thô cho tải công suất, PWM tần số cao + RC + đệm cho điện áp đặt chậm, DAC nội/ngoài cho sóng nhanh hoặc độ chính xác cao, và DAC I2S + ampli cho âm thanh chất lượng.</li>
</ul>

<a class="link-card" href="https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet dòng ESP32 (Espressif)</span><span class="lc-sub">Thông số điện chính thức và sơ đồ chân cho hai kênh DAC 8 bit của ESP32 (GPIO25/GPIO26) cùng đường nguồn tương tự.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu lập trình ESP-IDF — Ngoại vi DAC &amp; LEDC</span><span class="lc-sub">Hướng dẫn chính thức của Espressif về DAC one-shot, bộ phát sóng Cosine phần cứng, chế độ DMA liên tục và PWM LEDC tần số cao.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Bộ chia prescaler Timer0/1/2 Fast PWM (để nâng lên 62,5 kHz) và mục Absolute Maximum Ratings (DC current per I/O pin = 40 mA; mức vận hành khuyến nghị 20 mA).</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Trình mô phỏng mạch tương tự trên trình duyệt (không cần tài khoản) để thấy trực tiếp gợn sóng RC, tăng tần số, sụt áp tải và đệm op-amp.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Wokwi ESP32 — Mô phỏng trực tuyến</span><span class="lc-sub">Chạy ngay sketch PWM LEDC + kẹp biên an toàn + LED nhấp nhô hình sin trên trình duyệt không cần đăng nhập (lưu ý: DAC nội chỉ chạy trên board thật).</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: ADC, filters, calibration & DAC/PWM + 🛠 Project milestone 8|||8.5 — 🧪 Lab 8: ADC, lọc số, hiệu chuẩn & DAC/PWM + 🛠 Mốc dự án 8",
      slug: "emb-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bốn thử thách bằng mã C chạy thật (ADC/Vref/Nyquist/LUT, lọc số & hysteresis, hiệu chuẩn 2 điểm & EEPROM A/B có CRC-16, DAC/PWM + lọc RC) ôn trọn chương 8, rồi áp vào Mốc dự án 8.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · Lab + Project milestone 8</span>
<h2>Build the full analog pipeline in running C code — from ADC and digital filters to two-point calibration, safe EEPROM and DAC/PWM output — then apply it to your project</h2>
<p class="lead">Four C challenges with an automated test harness (run RED first, fix until GREEN) integrate all of chapter 8: ADC quantisation, Vref, Nyquist and ESP32 LUTs (lesson 8.1); circular SMA, fixed-point EMA, Median-5 and hysteresis (8.2); integer two-point calibration and power-loss-safe A/B EEPROM with CRC-16 (8.3); and 8-bit DAC clamping, exact PWM+RC ripple, load sag and GPIO peak current (8.4). Then you deliver Project milestone 8: a verified analog pipeline dossier for your own topic.</p>
<p>In IOT102 you called <code>analogRead(A0)</code> and divided by <code>1023</code> (↪ Already covered in IOT102 5.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">analogRead, ADC &amp; PWM output</a>), averaged 10 samples in a circular array (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">IOT102 5.4 — Smoothing</a>), read an LM35 temperature sensor (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 6.4 — LM35</a>) and saved a threshold with <code>EEPROM.put()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1 — EEPROM</a>). Those labs got numbers on the screen quickly, yet left four hidden traps waiting for real hardware. Chapter 8 exposed the physics and the silicon behind every stage; this lab puts all four stages together into testable C code — the exact way firmware teams verify signal-processing pipelines on a laptop before flashing a board.</p>

<h3>🎯 Context: a student team builds a mini plant incubator and hits four analog bugs at once</h3>
<p>A made-up learning scenario (not the story of any specific real team). A group of FPTU students builds a <strong>mini plant incubator</strong> on a library-borrowed Arduino UNO kit (and plans an ESP32 upgrade later to stream telemetry to a Node.js + PostgreSQL dashboard like <code>cuongthai.com</code>). The board reads an analog temperature sensor on <code>A0</code>, drives a cooling fan and heater relay (always through a MOSFET or transistor driver stage — never wiring a motor or relay coil straight to an MCU pin), and outputs a smooth 0–5 V analog control signal via PWM + RC filter to feed a fan controller's control input. On the bench they run straight into four classic chapter-8 bugs:</p>
<ol>
<li><strong>The phantom temperature jump (lesson 8.1):</strong> whenever the cooling fan switches on, the laptop USB rail sags from <code>5.00 V</code> down to <code>4.60 V</code>. Because the UNO uses <code>AVCC</code> as its reference, the LM35 reading suddenly jumps upward even though the chamber did not warm up. Worse, sampling at <code>48 Hz</code> folds <code>50 Hz</code> mains hum into a slow <code>2 Hz</code> drift that looks like real airflow waves.</li>
<li><strong>Spikes, dead-zone and chattering relays (lesson 8.2):</strong> fan commutation injects occasional wild ADC spikes near <code>980</code>. A plain moving average gets dragged up by every spike; a naive integer EMA (<code>y += (x - y) / 8</code>) gets stuck in a truncation dead-zone and never reaches the target; and comparing the temperature against a single threshold makes the relay click rapidly on and off around <code>30.0 °C</code>.</li>
<li><strong>Single-point drift and torn EEPROM (lesson 8.3):</strong> offsetting the sensor at room temperature (<code>25 °C</code>) leaves almost a <code>2 °C</code> error at <code>45 °C</code> because the slope (gain) was never calibrated. Even worse, when someone unplugs USB right while <code>EEPROM.put()</code> is writing a new calibration record, the struct is torn in half — the magic byte is still intact, so the next boot loads corrupted numbers and misreads temperature wildly.</li>
<li><strong>Wild ripple, drooping voltage and wrap-around fan speed (lesson 8.4):</strong> wiring a default <code>490 Hz</code> PWM pin into a small RC filter produces volts of ripple instead of a steady voltage; connecting a <code>10 kΩ</code> load directly after a <code>10 kΩ</code> filter resistor cuts the output voltage in half; and casting a slightly negative control command directly to <code>uint8_t</code> wraps around to <code>245</code>, blasting the fan at nearly full speed when it was supposed to stop.</li>
</ol>
<p>Every single symptom has a clean, computable fix from lessons 8.1 through 8.4. Each challenge below isolates one stage of the chain so you can write the C function, run the automated test harness on your computer, and watch every red line turn green.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Challenge 1</span><span class="lz-t">ADC, Vref &amp; Nyquist</span><span class="lz-d">Lesson 8.1: 1 LSB, bin-centre voltage, Secret Voltmeter, aliasing, RC anti-alias cutoff, ESP32 LUT.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 2</span><span class="lz-t">Digital filtering</span><span class="lz-d">Lesson 8.2: O(1) circular SMA, fixed-point EMA, stack-sorted Median-5, relay hysteresis.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 3</span><span class="lz-t">Calibration &amp; EEPROM</span><span class="lz-d">Lesson 8.3: int64_t two-point scaling, CRC-16/CCITT-FALSE, range guard, A/B slot recovery.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 4</span><span class="lz-t">DAC &amp; PWM + RC</span><span class="lz-d">Lesson 8.4: Clamped 8-bit DAC, exact exponential RC ripple, t99 settling, load sag, GPIO peak current.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Physical sensor &amp; RC front-end</span><span class="lz-v">Voltage from sensor passes through an anti-aliasing RC filter (R ≤ 10 kΩ) before touching the ADC pin.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · SAR ADC &amp; reference (8.1)</span><span class="lz-v">Sample-and-hold capacitor captures voltage; quantiser maps it against Vref (AVCC or 1.1 V bandgap) into 10-bit or 12-bit raw codes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Digital filters (8.2)</span><span class="lz-v">Median-5 strips isolated spikes without corrupting the ring buffer; fixed-point EMA calms Gaussian noise with zero FPU cost.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Calibration &amp; safe storage (8.3)</span><span class="lz-v">Integer two-point formula converts raw codes into 0.01 physical units; A/B EEPROM slots + CRC-16 survive sudden power cuts.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Analog actuation (8.4)</span><span class="lz-v">Hysteresis prevents relay chatter; clamped DAC code or high-frequency PWM + buffered RC filter outputs a steady control voltage.</span></div>
</div>

<p>The bench illustration above shows the incubator prototype: a microcontroller board wired to a breadboard carrying a potentiometer (simulating the sensor), two push buttons (spike injection and calibration), an RC filter and a status LED. When something drifts or oscillates on a bench like this, guessing wastes hours — a unit-tested C model tells you within seconds which layer broke. If the image does not appear, all details are complete in the diagrams and tables below.</p>

<h3>🛠 Setup and method: run RED first, fix one function at a time until GREEN</h3>
<p>All four challenges, the project-milestone sample and the stretch challenge run directly on your laptop (macOS, Linux, or Windows via WSL/MinGW) using a standard C11 compiler — no physical board required. Create the folder <code>chay/emb-8-5-lab/</code>, save each starter file (<code>01-khoi-dau.c</code> … <code>04-khoi-dau.c</code>) and compile with warnings turned up:</p>
<pre><code class="language-bash">mkdir -p chay/emb-8-5-lab
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-5-lab/01-khoi-dau chay/emb-8-5-lab/01-khoi-dau.c -lm
./chay/emb-8-5-lab/01-khoi-dau

# After merging the four solutions into lab8.h:
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-5-lab/05-mau-moc chay/emb-8-5-lab/05-mau-moc.c -lm
./chay/emb-8-5-lab/05-mau-moc</code></pre>
<p>The flag <code>-lm</code> links the math library (<code>fabs</code>, <code>floor</code>, <code>exp</code>, <code>log</code>). Follow the professional <strong>Red → Green</strong> workflow: run the untouched starter file first so you see <code>DO</code> (RED) proving the harness actually catches broken behaviour, then implement one function at a time until every line prints <code>XANH</code> (GREEN). Five C constructs used across this lab (explained in 2 lines each):</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>int64_t</code> (64-bit signed integer)</span><span class="v">Used inside <code>two_point_apply_c100</code> so multiplying <code>(raw - x1) * (y2 - y1)</code> never overflows 32 bits even for 24-bit sensors like HX711.</span></div>
  <div class="kv"><span class="k"><code>const Type *ptr</code> (read-only pointer)</span><span class="v">Passes a struct or lookup table by address without copying bytes, and tells the compiler this function is forbidden to modify the caller's data.</span></div>
  <div class="kv"><span class="k"><code>offsetof(Struct, field)</code></span><span class="v">Returns the exact byte offset of <code>field</code> from the start of <code>Struct</code> (from <code>&lt;stddef.h&gt;</code>); here it measures how many bytes precede <code>crc16</code>.</span></div>
  <div class="kv"><span class="k"><code>&amp; (SMA_N - 1)</code> (power-of-2 wrap)</span><span class="v">When <code>SMA_N = 8</code>, <code>(idx + 1) &amp; 7</code> wraps <code>7 → 0</code> in a single bit instruction instead of calling software division on an 8-bit AVR.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code> / <code>CHECKF</code> macros</span><span class="v">Test macros that print <code>XANH</code> or <code>DO</code> for each case; <code>CHECKF</code> compares floating-point values within an explicit tolerance <code>tol</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "A few lines are already GREEN on the starter file, so those functions must work!"</strong> Look closely at the starter outputs below: an empty function returning <code>0</code> or <code>'D'</code> accidentally passes edge cases whose expected answer is also <code>0</code> or <code>'D'</code> (such as <code>secret_voltmeter_mv(0, …) == 0</code>, <code>alias_freq_hz(50, 50) == 0</code>, or rejecting a torn EEPROM slot). That is normal in a test suite — and it is why every function also has non-zero cases that MUST start RED. When writing tests for your own project, always make sure an empty stub fails them.</p></div>

<h3>1️⃣ Challenge 1 — ADC quantisation, Vref, Nyquist aliasing &amp; ESP32 LUT (Lesson 8.1)</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a> you saw that an N-bit ADC is like a staircase of <code>2^N</code> equal steps of width <code>1 LSB = Vref / 2^N</code>. Because the hardware rounds a whole voltage bin into one integer code, reconstructing voltage at the <strong>bin centre</strong> <code>(code + 0.5) × Vref / 2^N</code> keeps the worst-case quantisation error symmetric at <code>±0.5 LSB</code>. When measuring an <em>absolute</em> sensor like LM35 (<code>10 mV/°C</code>) on an Arduino UNO, a sagging USB rail acts like a stretchy rubber tape measure: switching to the internal <code>1.1 V</code> bandgap reference fixes the scale, or you can run the <strong>Secret Voltmeter</strong> trick (reading internal channel <code>MUX = 1110</code> against <code>AVCC</code>) to measure <code>VCC = V_bg × 2^N / raw_bg</code> with zero extra wiring (note that the datasheet quotes the internal bandgap as <code>1.0–1.2 V</code>, ±10%, so it tracks relative rail sag accurately out of the box while absolute accuracy requires measuring your board's true <code>V_bg</code> once with a multimeter and storing it in EEPROM).</p>
<p>On the timing side, sampling below twice the highest input frequency (<code>f_s ≤ 2 · f_max</code>) folds high-frequency interference down into a fake low frequency <code>f_alias = |f_in − round(f_in / f_s) · f_s|</code> — just like spinning car wheels looking backward on camera. No software filter in lesson 8.2 can undo aliasing once it happens; you must block it before the ADC pin with an analog RC low-pass filter of cutoff <code>f_c = 1 / (2πRC)</code>. Finally, on the standard ESP32 (WROOM-32), the 12-bit ADC is non-linear near 0 V and near the top rail, so firmware uses eFuse calibration or a piecewise-linear <strong>lookup table (LUT)</strong>.</p>
<p><strong>Your task</strong> — implement six functions in <code>chay/emb-8-5-lab/01-khoi-dau.c</code>:</p>
<ol>
<li><code>adc_lsb_mv</code> and <code>adc_code_to_mv_center</code>: step size and bin-centre reconstruction.</li>
<li><code>secret_voltmeter_mv</code>: recover supply rail from the bandgap raw code; return <code>0.0</code> safely if <code>raw_bg == 0</code>.</li>
<li><code>alias_freq_hz</code> and <code>rc_cutoff_hz</code>: folded frequency in <code>[0, f_s/2]</code> and analog anti-aliasing cutoff.</li>
<li><code>esp32_lut_mv</code>: piecewise-linear interpolation over an ascending LUT, clamped at both endpoints.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/01-khoi-dau.c (excerpt of the 6 functions to complete)
#define PI_VAL 3.14159265358979323846

// 1. Width of 1 quantisation step (mV): 1 LSB = vref_mv / 2^bits
double adc_lsb_mv(double vref_mv, int bits) {
  (void)vref_mv; (void)bits;
  return 0.0;   // divide vref_mv by (double)(1u &lt;&lt; bits)
}

// 2. Bin-centre voltage reconstruction (mV): (code + 0.5) * vref_mv / 2^bits
double adc_code_to_mv_center(uint16_t code, double vref_mv, int bits) {
  (void)code; (void)vref_mv; (void)bits;
  return 0.0;   // reuse adc_lsb_mv(vref_mv, bits)
}

// 3. Secret Voltmeter: VCC = vbg_mv * 2^bits / raw_bg (return 0.0 if raw_bg == 0)
double secret_voltmeter_mv(uint16_t raw_bg, double vbg_mv, int bits) {
  (void)raw_bg; (void)vbg_mv; (void)bits;
  return 0.0;   // guard against divide-by-zero first
}

// 4. Aliased frequency f_alias = |f_in - round(f_in / f_s) * f_s|, inside [0, f_s / 2]
double alias_freq_hz(double f_in, double f_s) {
  (void)f_in; (void)f_s;
  return 0.0;   // k = floor(f_in / f_s + 0.5); fabs(f_in - k * f_s)
}

// 5. -3 dB cutoff frequency of an RC anti-aliasing filter: f_c = 1 / (2 * pi * R * C)
double rc_cutoff_hz(double r_ohm, double c_farad) {
  (void)r_ohm; (void)c_farad;
  return 0.0;   // 1.0 / (2.0 * PI_VAL * r_ohm * c_farad)
}

// 6. Piecewise-linear LUT compensation for ESP32 ADC (clamped at endpoints)
double esp32_lut_mv(uint16_t raw, const uint16_t *lut_raw, const uint16_t *lut_mv, int n) {
  (void)raw; (void)lut_raw; (void)lut_mv; (void)n;
  return 0.0;   // find bracket [i, i+1] around raw and linearly interpolate
}</code></pre>
<div class="out">== Thu thach 1: ADC, Vref, Nyquist &amp; LUT ESP32 -- ma khoi dau ==
  DO    1 LSB UNO 10-bit @ 5000 mV (duoc 0.000, can 4.883)
  DO    1 LSB UNO 10-bit @ 1100 mV noi (duoc 0.000, can 1.074)
  DO    1 LSB ESP32 12-bit @ 3300 mV (duoc 0.000, can 0.806)
  DO    Tam bac raw=512 @ 5000 mV (10-bit) (duoc 0.000, can 2502.441)
  DO    Tam bac raw=251 @ 1100 mV (LM35 27 C) (duoc 0.000, can 270.166)
  DO    Secret Voltmeter raw=225 -&gt; ~5006 mV (duoc 0.000, can 5006.222)
…
KET QUA: 2/16 XANH -- con DO, sua tiep</div>
<p><strong>Inside the chip:</strong> on the ATmega328P, one shared sample-and-hold capacitor (~14 pF in the datasheet) connects through an analog multiplexer to whichever pin <code>ADMUX</code> selects. If your sensor or divider has source impedance above <code>10 kΩ</code>, that tiny capacitor does not finish charging within the 1.5 ADC clock window, causing channel-to-channel crosstalk. Switching to the internal <code>1.1 V</code> bandgap (<code>REFS1:0 = 11</code>) also requires discarding the first reading while the reference capacitor settles, and disabling digital input buffers on analog pins via <code>DIDR0</code> cuts switching noise.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Dividing by 1023 vs 1024 and wiring ADC2 with Wi-Fi on ESP32.</strong> The ATmega328P datasheet defines the conversion result as <code>ADC = Vin × 1024 / Vref</code>: there are 1024 bins of width <code>Vref / 1024</code>, so dividing by 1023 introduces a small gain error across the whole scale. And when you upgrade the incubator to an ESP32, remember that <code>ADC2</code> shares hardware with the Wi-Fi radio and fails while Wi-Fi is active — always wire analog sensors to <code>ADC1</code> (<code>GPIO 32–39</code>) and never apply 5 V to a 3.3 V ESP32 pin.</p></div>

<h3>2️⃣ Challenge 2 — Digital filtering: circular SMA, fixed-point EMA, Median-5 &amp; hysteresis (Lesson 8.2)</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a> you learned why no single filter cures every kind of noise. A <strong>Simple Moving Average (SMA)</strong> stored in a circular buffer runs in constant <code>O(1)</code> time per sample (subtract the oldest entry, add the newest), shrinks white noise by <code>1 / √N</code>, and can completely null <code>50 Hz</code> mains ripple if the window covers an exact multiple of <code>20 ms</code> (for instance <code>N = 8</code> at <code>400 Hz</code>). However, an average cannot survive a wild electrical spike: one <code>995</code> reading drags the output skyward for the next 8 samples.</p>
<p>For spikes you need a non-linear <strong>Median filter</strong> — think of Olympic diving judges dropping the highest and lowest scores before judging the dive. A 5-sample median tolerates up to <code>2</code> simultaneous spikes without budging. Pair it with a <strong>fixed-point Exponential Moving Average (EMA)</strong> that scales internal state by <code>2^shift</code>: instead of writing <code>y += (x - y) / 8</code> (which gets permanently stuck 1–7 counts away from the true value because integer division truncates small differences to 0!), keeping the scaled accumulator <code>S = S − (S &gt;&gt; shift) + x</code> preserves every fractional bit using only shifts and additions — no floating-point unit required. Finally, wrap relay decisions in <strong>hysteresis</strong> (separate turn-on and turn-off thresholds) so tiny residual jitter never chatters the relay contacts.</p>
<p><strong>Your task</strong> — implement four functions in <code>chay/emb-8-5-lab/02-khoi-dau.c</code>:</p>
<ol>
<li><code>sma_update</code>: 8-sample circular SMA in <code>int32_t</code> (never overflows <code>int16_t</code> even on 12-bit 4095 inputs), dividing by <code>f-&gt;count</code> during clean startup so sample 1 is not dragged toward 0.</li>
<li><code>ema_fp_update</code>: fixed-point EMA with <code>init</code> flag (first sample sets <code>state = x &lt;&lt; shift</code>) and rounded output <code>(state + (1 &lt;&lt; (shift - 1))) &gt;&gt; shift</code>.</li>
<li><code>median5_update</code>: store <code>x</code> in the 5-slot ring buffer, copy to a temporary stack array <code>tmp[5]</code>, insertion-sort <code>tmp</code>, and return <code>tmp[n / 2]</code>.</li>
<li><code>hysteresis_step</code>: turn ON at <code>&gt;= high_th</code>, turn OFF at <code>&lt;= low_th</code>, hold current state inside the deadband.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/02-khoi-dau.c (excerpt of the 4 functions to complete)
#define SMA_N 8

typedef struct { int32_t buf[SMA_N]; int32_t sum; int idx; int count; } SmaFilter;
typedef struct { int32_t state; int shift; int init; } EmaFp;
typedef struct { int32_t buf[5]; int idx; int count; } Median5;

// 1. O(1) circular SMA (clean startup dividing by f-&gt;count; rounded nearest for non-negative values)
int32_t sma_update(SmaFilter *f, int32_t x) {
  (void)f; (void)x;
  return 0;   // if count == SMA_N subtract buf[idx]; store x, add to sum, wrap idx with &amp; (SMA_N - 1)
}

// 2. Fixed-point EMA scaled by 2^shift (eliminates truncation dead-zone)
int32_t ema_fp_update(EmaFp *f, int32_t x) {
  (void)f; (void)x;
  return 0;   // on first sample state = x &lt;&lt; shift; afterwards state = state - (state &gt;&gt; shift) + x
}

// 3. 5-sample Median filter: NEVER sort f-&gt;buf in place!
int32_t median5_update(Median5 *f, int32_t x) {
  (void)f; (void)x;
  return 0;   // copy f-&gt;buf to stack tmp[5], insertion sort tmp, return tmp[n / 2]
}

// 4. Relay hysteresis: OFF-&gt;ON when value &gt;= high_th; ON-&gt;OFF when value &lt;= low_th
int hysteresis_step(int current_on, int32_t value, int32_t low_th, int32_t high_th) {
  (void)current_on; (void)value; (void)low_th; (void)high_th;
  return 0;   // two branches on current_on
}</code></pre>
<div class="out">== Thu thach 2: Loc so SMA, EMA, Median-5 &amp; Hysteresis -- ma khoi dau ==
  DO    SMA khoi dong sach mau 1: 500 (khong sut ve 62)
  DO    SMA khoi dong sach mau 2: trung binh 500 &amp; 508 = 504
  DO    SMA du 8 mau: (500*7 + 508)/8 = 501
  DO    SMA 12-bit max 4095 khong tran -&gt; 4095
  DO    EMA mau dau = 500 (khong bat dau tu 0)
  DO    EMA dau phay tinh cham dung dich 503 (khong ket vung chet)
…
KET QUA: 2/14 XANH -- con DO, sua tiep</div>
<p><strong>Inside the chip:</strong> the ATmega328P has no hardware division instruction and no floating-point unit (FPU); a single <code>float</code> EMA step or modulo operator calls software library routines taking many CPU cycles. By storing <code>SMA_N = 8</code> (a power of 2) and scaling EMA by <code>2^shift</code>, index wrapping and weight scaling collapse into bit shifts and masks that take only a handful of cycles while using just a few dozen bytes of the UNO's 2 KB SRAM.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Sorting the ring buffer in place destroys time order!</strong> If you sort <code>f-&gt;buf</code> directly inside <code>median5_update</code>, the spike <code>995</code> gets moved to slot <code>4</code> instead of staying at its arrival index, so the oldest sample is no longer overwritten next — the spike can stay trapped inside your filter far longer than 5 samples, or even forever if new samples keep overwriting smaller slots. Notice how Challenge 2 specifically checks that <code>995</code> has completely left <code>med.buf</code> three samples later.</p></div>

<h3>3️⃣ Challenge 3 — Integer two-point calibration &amp; power-loss-safe A/B EEPROM with CRC-16 (Lesson 8.3)</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">lesson 8.3</a> you separated <strong>precision</strong> (tight cluster, achieved by filtering) from <strong>accuracy</strong> (hitting the bullseye, achieved by calibration). A quiet filtered reading that sits <code>+1.5 °C</code> high is still wrong. Single-point offset calibration fixes one temperature but leaves slope (gain) errors untouched across wide ranges. <strong>Two-point calibration</strong> anchors both ends of your working range: <code>y = y1 + (raw − x1) × (y2 − y1) / (x2 − x1)</code>. Expressing outputs in hundredths of a unit (centi-degrees, e.g., <code>2550 = 25.50 °C</code>) and computing the numerator in <code>int64_t</code> gives floating-point accuracy on an 8-bit MCU with zero FPU — and normalising <code>dx &gt; 0</code> handles negative-slope sensors (like capacitive soil-moisture probes whose raw ADC drops as soil gets wetter) cleanly.</p>
<p>Storing those constants in non-volatile memory has its own trap: writing one byte to ATmega328P EEPROM takes a few milliseconds, so a sudden power cut mid-<code>EEPROM.put()</code> produces <strong>power-loss tearing</strong> (the old magic byte survives while half the fields are overwritten). The industrial cure combines four layers: a fixed-layout <code>CalibRecord</code> protected by <strong>CRC-16/CCITT-FALSE</strong> (polynomial <code>0x1021</code>, initial value <code>0xFFFF</code>), a <strong>Range Guard</strong> that rejects physically absurd values (such as two calibration points closer than 20 LSB that amplify noise wildly, or maliciously injected values), and <strong>two alternating A/B slots</strong> with an increasing sequence number <code>seq</code> so a torn write to Slot A automatically falls back to intact Slot B on reboot.</p>
<p><strong>Your task</strong> — implement four functions in <code>chay/emb-8-5-lab/03-khoi-dau.c</code>:</p>
<ol>
<li><code>two_point_apply_c100</code>: integer two-point scaling using <code>int64_t</code>, symmetric nearest rounding for both positive and negative slopes, guarding <code>x1 == x2</code>.</li>
<li><code>crc16_ccitt</code>: CRC-16/CCITT-FALSE verified against the industry standard check vector <code>"123456789" → 0x29B1</code>.</li>
<li><code>calib_validate</code>: check <code>magic == CALIB_MAGIC</code>, <code>version == 1</code>, <code>|x2 - x1| &gt;= 20</code>, both <code>y1_c100</code> and <code>y2_c100</code> inside <code>[-5000, 15000]</code>, and CRC match across <code>offsetof(CalibRecord, crc16)</code> bytes.</li>
<li><code>calib_select_slot</code>: pick the valid slot with higher <code>seq</code> (<code>'A'</code> on tie), or fall back to the lone valid slot, or return <code>'D'</code> (factory default) if both slots are corrupt/blank.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/03-khoi-dau.c (excerpt of struct &amp; 4 functions to complete)
#define CALIB_MAGIC 0x43414C38u  /* "CAL8" */

typedef struct {
  uint32_t magic;      /* 0..3   */
  uint16_t version;    /* 4..5   */
  uint16_t flags;      /* 6..7   */
  uint32_t seq;        /* 8..11  */
  int32_t  x1;         /* 12..15 */
  int32_t  y1_c100;    /* 16..19 (0.01 units, e.g. 2500 = 25.00) */
  int32_t  x2;         /* 20..23 */
  int32_t  y2_c100;    /* 24..27 */
  uint16_t crc16;      /* 28..29 */
  uint16_t pad;        /* 30..31 */
} CalibRecord;

// 1. Two-point integer scaling (0.01 units, int64_t overflow-safe, supports negative slope)
int32_t two_point_apply_c100(int32_t raw, int32_t x1, int32_t y1_c100, int32_t x2, int32_t y2_c100) {
  (void)raw; (void)x1; (void)y1_c100; (void)x2; (void)y2_c100;
  return 0;   // normalise dx &gt; 0 so rounding works for negative slopes too
}

// 2. CRC-16/CCITT-FALSE: init 0xFFFF, polynomial 0x1021
uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  (void)data; (void)len;
  return 0;   // XOR each byte into high byte of crc, shift 8 bits with poly 0x1021
}

// 3. Validate record: magic, version==1, |x2-x1|&gt;=20, y in [-5000..15000], and CRC-16 match
int calib_validate(const CalibRecord *r) {
  (void)r;
  return 0;   // Range Guard + crc16_ccitt(r, offsetof(CalibRecord, crc16))
}

// 4. Select best EEPROM slot: 'A', 'B', or 'D' (factory default)
char calib_select_slot(const CalibRecord *slot_a, const CalibRecord *slot_b) {
  (void)slot_a; (void)slot_b;
  return 'D'; // validate both slots, pick valid one with higher seq
}</code></pre>
<div class="out">== Thu thach 3: Hieu chuan 2 diem &amp; EEPROM A/B + CRC-16 -- ma khoi dau ==
  XANH  2 diem xuoi: raw=100 -&gt; 0.00 C (0)
  DO    2 diem xuoi: raw=900 -&gt; 80.00 C (8000)
  DO    2 diem xuoi: raw=355 -&gt; 25.50 C (2550)
  DO    Lam tron gan nhat: 100/3 -&gt; 33
  DO    Lam tron gan nhat: 200/3 -&gt; 67
…
KET QUA: 5/17 XANH -- con DO, sua tiep</div>
<p><strong>Inside the chip:</strong> on the ATmega328P, EEPROM cells store charge on floating-gate transistors rated for <code>100,000</code> write/erase cycles per byte (ATmega328P datasheet), controlled through <code>EEARH/EEARL</code>, <code>EEDR</code> and <code>EECR</code>. Note that Arduino's <code>EEPROM.put()</code> calls <code>EEPROM.update()</code> internally and only writes bytes that actually differ from what is already stored; the real danger of calling it inside <code>loop()</code> is writing values that change every cycle (such as live sensor readings or an incrementing <code>seq</code> counter), which both stalls the loop for several milliseconds per byte (widening the power-loss tearing window) and burns through the <code>100,000</code>-cycle endurance in minutes. Call <code>EEPROM.put()</code> only when a calibration value truly changes — and enable Brown-Out Detection (BOD) alongside A/B slots — to keep a device healthy for years. On ESP32, there is no separate hardware EEPROM: ESP-IDF provides the NVS (Non-Volatile Storage) partition on Flash with built-in CRC-32 and wear levelling.</p>
<div class="callout warn"><p><strong>Real-world incident: NASA Mars Climate Orbiter (September 1999).</strong> The spacecraft was lost entering Mars orbit because one software component output thrust impulses in imperial pound-force-seconds while another expected metric newton-seconds — a scaling mismatch of roughly <code>4.45×</code>. The lesson for Challenge 3: <strong>units and scaling are part of the contract</strong>. Naming variables explicitly (<code>y1_c100</code>, <code>target_mv</code>) and enforcing a Range Guard in <code>calib_validate()</code> stop unit errors and bad calibration commands from quietly wrecking your control loop. Source: NASA Mars Climate Orbiter mission page (linked below).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — CRC-16 detects accidental corruption, NOT a hostile attacker!</strong> Anyone who can send a fake serial or MQTT calibration command can compute a valid CRC-16 for malicious constants (like setting gain to 0 to blind an incubator's overheating alarm). That is why Challenge 3 adds a <strong>Range Guard</strong> right inside <code>calib_validate()</code>, and why networked devices need authenticated commands and TLS (see chapter 14).</p></div>

<h3>4️⃣ Challenge 4 — 8-bit DAC clamping, exact PWM+RC ripple, load sag &amp; GPIO peak current (Lesson 8.4)</h3>
<p>In <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">lesson 8.4</a> you saw why <code>analogWrite(9, 128)</code> is NOT a real <code>2.5 V</code> DC voltage — it is a square wave switching rapidly between 0 V and 5 V. To produce a true analog voltage you have two choices: a real hardware <strong>DAC</strong> (such as the two 8-bit DAC channels <code>GPIO25</code>/<code>GPIO26</code> on the original ESP32 — note that ESP32-S3 and ESP32-C3 do NOT include internal DACs) or a <strong>PWM + RC low-pass filter</strong>. Like pouring scoops of water through a funnel into a tank, the resistor and capacitor smooth the pulses into a steady average voltage <code>V_avg = D × V_HIGH</code> with a small residual sawtooth <strong>ripple</strong>.</p>
<p>When designing that RC filter, three engineering traps bite beginners: (1) using the simple approximation <code>V_pp ≈ V_HIGH · D · (1 − D) / (f_PWM · R · C)</code> when <code>τ = R·C</code> is smaller than the PWM period produces absurd numbers above <code>V_HIGH</code> — whereas the exact exponential steady-state formula <code>V_pp = V_HIGH · (1 − a)(1 − b) / (1 − a·b)</code> (with <code>a = e^(−D·T/τ)</code>, <code>b = e^(−(1−D)·T/τ)</code>) is accurate at EVERY frequency; (2) hanging a low-impedance load <code>R_load</code> directly after filter resistor <code>R_filt</code> forms a voltage divider that sags the output unless <code>R_load ≥ 100 · R_filt</code> or you add a rail-to-rail op-amp buffer (like <code>MCP6001</code>) for signal-level loads; and (3) choosing too small an <code>R_filt</code> lets the empty capacitor draw an inrush current spike <code>I_peak = V_HIGH / R_filt</code> exceeding the ATmega328P pin limit (<code>40 mA</code> Absolute Maximum Ratings, <code>20 mA</code> recommended test condition).</p>
<p><strong>Intuition behind <code>a</code> and <code>b</code>:</strong> during the ON phase (<code>D·T</code>) of each PWM period <code>T</code>, the capacitor charges exponentially toward <code>V_HIGH</code>; during the OFF phase (<code>(1−D)·T</code>), it discharges exponentially toward <code>0 V</code>. The factors <code>a = e^(−D·T/τ)</code> and <code>b = e^(−(1−D)·T/τ)</code> are simply the fraction of the remaining voltage gap left at the end of each phase. When <code>τ ≫ T</code>, this exact formula smoothly simplifies to <code>V_HIGH · D · (1 − D) · T / τ</code> — which at <code>50%</code> duty is <code>V_HIGH · T / (4τ)</code>, matching the <code>25.5 mVpp</code> case in the starter output (<code>5000 mV</code>, <code>490.2 Hz</code>, <code>10 kΩ + 10 µF</code>).</p>
<p><strong>Your task</strong> — implement five functions in <code>chay/emb-8-5-lab/04-khoi-dau.c</code>:</p>
<ol>
<li><code>dac8_mv_to_code</code>: convert target mV to 8-bit DAC code (<code>0..255</code>), clamping <code>[0, vdd_mv]</code> so negative or over-range commands never wrap around in <code>uint8_t</code>.</li>
<li><code>pwm_rc_ripple_mv</code>: exact steady-state peak-to-peak ripple (mVpp) using the exponential formula (returning <code>0.0</code> at <code>duty &lt;= 0</code> or <code>&gt;= 1</code>).</li>
<li><code>pwm_rc_settle99_ms</code>: 99% step settling time in milliseconds, <code>−ln(0.01) × R × C × 1000</code>.</li>
<li><code>rc_loaded_mv</code> and <code>gpio_cap_peak_ma</code>: voltage under load and capacitor inrush peak current.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/04-khoi-dau.c (excerpt of the 5 functions to complete)

// 1. Convert target mV to 8-bit DAC code (0..255), clamped safely to [0, vdd_mv]
uint8_t dac8_mv_to_code(double target_mv, double vdd_mv) {
  (void)target_mv; (void)vdd_mv;
  return 0;   // clamp first, then floor(val * 255.0 / vdd_mv + 0.5)
}

// 2. Exact steady-state peak-to-peak ripple (mVpp) of PWM through a 1st-order RC filter:
//    ON phase (D*T) charges cap toward V_HIGH; OFF phase ((1-D)*T) discharges toward 0
//    a = exp(-duty*T/tau), b = exp(-(1-duty)*T/tau) = fraction of voltage gap left after each phase
//    V_pp = v_high_mv * (1 - a) * (1 - b) / (1 - a * b)  (when tau &gt;&gt; T at 50% duty -&gt; V*T/(4*tau) ~ 25.5 mV)
double pwm_rc_ripple_mv(double v_high_mv, double duty, double f_pwm_hz, double r_ohm, double c_farad) {
  (void)v_high_mv; (void)duty; (void)f_pwm_hz; (void)r_ohm; (void)c_farad;
  return 0.0; // handle duty &lt;= 0 or &gt;= 1 first, then apply exact formula
}

// 3. 99% settling time (ms): -ln(0.01) * R * C * 1000
double pwm_rc_settle99_ms(double r_ohm, double c_farad) {
  (void)r_ohm; (void)c_farad;
  return 0.0;
}

// 4. Output voltage (mV) after connecting load R_load behind filter resistor R_filt
double rc_loaded_mv(double v_open_mv, double r_filt_ohm, double r_load_ohm) {
  (void)v_open_mv; (void)r_filt_ohm; (void)r_load_ohm;
  return 0.0;
}

// 5. Peak inrush current (mA) when GPIO drives an empty capacitor through R_filt
double gpio_cap_peak_ma(double v_high_v, double r_filt_ohm) {
  (void)v_high_v; (void)r_filt_ohm;
  return 0.0;
}</code></pre>
<div class="out">== Thu thach 4: DAC 8-bit, PWM + loc RC, gon song &amp; tai -- ma khoi dau ==
  DO    DAC ESP32 1650 mV @ 3300 mV -&gt; code 128
  DO    DAC ESP32 3300 mV -&gt; code 255
  XANH  DAC kep bien am -150 mV -&gt; 0 (khong tran)
  DO    DAC kep bien vuot 3500 mV -&gt; 255
  DO    Gon song UNO 490.2 Hz, 10k+10uF @ 50% (duoc 0.000, can 25.500)
…
KET QUA: 2/15 XANH -- con DO, sua tiep</div>
<p><strong>Inside the chip:</strong> on an Arduino UNO (<code>16 MHz</code>), <code>analogWrite()</code> configures Timer1 (<code>D9</code>/<code>D10</code>) and Timer2 (<code>D3</code>/<code>D11</code>) in 8-bit <strong>phase-correct PWM</strong> (510 ticks/cycle) at prescaler <code>64</code>, giving <code>16 MHz / (64 × 510) = 490.2 Hz</code>. Leaving Timer0 untouched so <code>millis()</code> stays intact and dropping Timer1/Timer2 prescaler to <code>N = 1</code> produces <strong><code>31.37 kHz</code></strong> (<code>16 MHz / 510</code>) in <code>analogWrite()</code>'s default phase-correct mode, or <strong><code>62.5 kHz</code></strong> (<code>16 MHz / 256</code>) if you also switch the timer to 8-bit <strong>fast PWM</strong>. Either way, ripple plunges 64× to 127× WITHOUT slowing step response. Meanwhile, clamping before casting to <code>uint8_t</code> prevents the exact kind of integer conversion bug behind the <strong>Ariane 5 Flight 501 (4 June 1996)</strong> loss (where converting a 64-bit float to a 16-bit integer overflowed), and adding a slew-rate limiter (Stretch challenge below) prevents sudden command steps — for example, stepping a cooling fan or DC motor from 0% straight to 100% in one cycle draws an inrush current spike that sags the supply rail (re-triggering Challenge 1's <code>Vref</code> drift) and shocks mechanical parts.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Never hang a capacitor, motor or relay coil straight onto a GPIO pin!</strong> At the instant a pin switches from 0 V to 5 V, an uncharged capacitor behaves like a dead short to GND: with a <code>50 Ω</code> resistor the peak current already hits <code>100 mA</code> — two and a half times the ATmega328P's <code>40 mA</code> Absolute Maximum Rating — so keep <code>R_filt ≥ 1 kΩ</code> (at 5 V, <code>I_peak = 5 mA</code>). Also separate signal buffering from power driving: an op-amp buffer (such as <code>MCP6001</code>) is ONLY for signal-level loads like an ADC input or a driver's high-impedance control pin — it cannot power a fan or relay coil. For any motor, fan or relay coil, always follow the driver rule: <code>GPIO → gate/base resistor → MOSFET or transistor → coil or motor</code>, with a reverse-biased <strong>flyback diode</strong> across the inductive coil and a shared <strong>common GND</strong> between the MCU and load power supply.</p></div>

<p>The four-stage graphic above summarises what your four challenges just built: noisy sensor spikes enter on the left, digital filtering calms the waveform, two-point calibration aligns every reading onto true physical marks, and an RC filter turns fast PWM pulses into a steady analog voltage on the right. When a bench circuit misbehaves, walk this exact five-step diagnostic map from sensor pin to actuator:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Check power &amp; Vref first (8.1)</div><div class="lz-nsub">Measure VCC (or run Secret Voltmeter). If Vref sags under load, every absolute sensor reading shifts together.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Inspect sampling rate &amp; front-end RC (8.1)</div><div class="lz-nsub">See slow waves that should not exist? Check if 50 Hz mains hum is aliasing; verify source impedance ≤ 10 kΩ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Match the filter to the noise (8.2)</div><div class="lz-nsub">Spikes → Median-5 first; Gaussian wobble → fixed-point EMA; chattering relay → hysteresis deadband.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Verify calibration &amp; EEPROM integrity (8.3)</div><div class="lz-nsub">Check slope at two well-spaced points (≥ 20 LSB apart); inspect CRC-16 and A/B slot recovery after a power cut.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Check output ripple, load &amp; limits (8.4)</div><div class="lz-nsub">Verify PWM frequency vs RC tau, check if the load drags voltage down (need op-amp buffer?), and clamp codes before casting.</div></div></div>
</div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try solving each challenge on your own first. Read Tier 1 only when stuck, then Tier 2, and use Tier 3 only as a last nudge before checking the reference solution.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 — direction</th><th>Tier 2 — closer</th><th>Tier 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · ADC, Vref, Nyquist &amp; LUT</td><td><code>2^bits</code> is <code>(double)(1u &lt;&lt; bits)</code>. Aliasing finds the closest integer multiple of <code>f_s</code> to <code>f_in</code>.</td><td>Check <code>raw_bg == 0</code> before dividing. In <code>esp32_lut_mv</code>, clamp below <code>lut_raw[0]</code> and above <code>lut_raw[n-1]</code> before looping over segments.</td><td><code>k = floor(f_in / f_s + 0.5); fabs(f_in - k * f_s)</code> · <code>t = (double)(raw - lut_raw[i]) / (lut_raw[i+1] - lut_raw[i])</code>.</td></tr>
<tr><td>2 · SMA, EMA, Median &amp; Hysteresis</td><td>SMA subtracts the oldest slot only when <code>count == SMA_N</code>. Median MUST copy to a local <code>tmp[5]</code> array first.</td><td>EMA first sample sets <code>state = x &lt;&lt; shift</code>; subsequent samples subtract <code>state &gt;&gt; shift</code> and add <code>x</code>. Output rounds by adding half a step before shifting right.</td><td><code>idx = (idx + 1) &amp; (SMA_N - 1)</code> · <code>(f-&gt;state + (1 &lt;&lt; (f-&gt;shift - 1))) &gt;&gt; f-&gt;shift</code> · <code>if (!current_on &amp;&amp; value &gt;= high_th) return 1;</code>.</td></tr>
<tr><td>3 · Calibration &amp; EEPROM A/B</td><td>Promote differences to <code>int64_t</code> so multiplying never overflows. Flip signs of both <code>dx</code> and <code>num</code> whenever <code>dx &lt; 0</code>.</td><td>For CRC-16/CCITT-FALSE, start at <code>0xFFFF</code>, XOR byte into top 8 bits, then loop 8 times testing bit 15 (<code>0x8000</code>). Validate range BEFORE trusting CRC.</td><td><code>q = (num &gt;= 0) ? (num + dx/2)/dx : (num - dx/2)/dx</code> · <code>crc = (crc &amp; 0x8000u) ? ((crc &lt;&lt; 1) ^ 0x1021u) : (crc &lt;&lt; 1)</code> · <code>offsetof(CalibRecord, crc16)</code>.</td></tr>
<tr><td>4 · DAC &amp; PWM + RC</td><td>Clamp <code>target_mv</code> to <code>[0, vdd_mv]</code> before multiplying by 255. Exact ripple needs two <code>exp()</code> calls for ON and OFF durations.</td><td>In <code>pwm_rc_ripple_mv</code>, return 0 when <code>duty &lt;= 0</code> or <code>&gt;= 1</code>; compute <code>T = 1/f_pwm</code> and <code>tau = R*C</code>.</td><td><code>a = exp(-duty*T/tau); b = exp(-(1-duty)*T/tau); v_high_mv * (1-a)*(1-b)/(1-a*b)</code> · <code>-log(0.01) * r_ohm * c_farad * 1000.0</code>.</td></tr>
</tbody></table>

<h3>📊 Grading rubric (10 points total)</h3>
<p>Self-grade before submitting; a mentor or study partner grades against this exact rubric.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: 16/16 green (1.0); explain why <code>50 Hz</code> sampled at <code>48 Hz</code> turns into <code>2 Hz</code> and why software filters cannot undo it (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 2: 14/14 green (1.0); explain why sorting <code>f-&gt;buf</code> in place breaks Median-5 and how fixed-point EMA eliminates the truncation dead-zone (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 3: 17/17 green (1.0); explain power-loss tearing, why A/B slots + CRC-16 survive it, and why CRC-16 still needs a Range Guard (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 4: 15/15 green (1.0); explain why raising <code>f_PWM</code> beats enlarging <code>C</code> and why <code>R_filt ≥ 1 kΩ</code> protects the UNO pin (0.5)</td><td>1.5</td></tr>
<tr><td>🛠 Project milestone 8: analog error budget &amp; anti-aliasing plan (0.75); filter + hysteresis choice backed by run output (0.75); two-point/LUT calibration + EEPROM/NVS A/B &amp; CRC plan (1.0); analog output or PWM+RC design check (0.75); simulator proof (Wokwi or Falstad screenshot/sketch) + ≥ 8 topic tests verified RED → GREEN (0.75)</td><td>4.0</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10.0</strong></td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Below are the completed function bodies matching <code>01b-loi-giai.c</code> through <code>04b-loi-giai.c</code>, together with the exact real run outputs from this machine (16/16, 14/14, 17/17 and 15/15 GREEN).</p>

<h4>Challenge 1 — <code>01b-loi-giai.c</code></h4>
<pre><code class="language-c">double adc_lsb_mv(double vref_mv, int bits) {
  return vref_mv / (double)(1u &lt;&lt; bits);
}

double adc_code_to_mv_center(uint16_t code, double vref_mv, int bits) {
  return ((double)code + 0.5) * adc_lsb_mv(vref_mv, bits);
}

double secret_voltmeter_mv(uint16_t raw_bg, double vbg_mv, int bits) {
  if (raw_bg == 0) return 0.0;
  return vbg_mv * (double)(1u &lt;&lt; bits) / (double)raw_bg;
}

double alias_freq_hz(double f_in, double f_s) {
  double k = floor(f_in / f_s + 0.5);
  return fabs(f_in - k * f_s);
}

double rc_cutoff_hz(double r_ohm, double c_farad) {
  return 1.0 / (2.0 * PI_VAL * r_ohm * c_farad);
}

double esp32_lut_mv(uint16_t raw, const uint16_t *lut_raw, const uint16_t *lut_mv, int n) {
  if (n &lt;= 0) return 0.0;
  if (raw &lt;= lut_raw[0]) return (double)lut_mv[0];
  if (raw &gt;= lut_raw[n - 1]) return (double)lut_mv[n - 1];
  for (int i = 0; i &lt; n - 1; i++) {
    if (raw &lt;= lut_raw[i + 1]) {
      double t = (double)(raw - lut_raw[i]) / (double)(lut_raw[i + 1] - lut_raw[i]);
      return (double)lut_mv[i] + t * (double)(lut_mv[i + 1] - lut_mv[i]);
    }
  }
  return (double)lut_mv[n - 1];
}</code></pre>
<div class="out">== Thu thach 1: ADC, Vref, Nyquist &amp; LUT ESP32 -- loi giai ==
  XANH  1 LSB UNO 10-bit @ 5000 mV (duoc 4.883, can 4.883)
  XANH  1 LSB UNO 10-bit @ 1100 mV noi (duoc 1.074, can 1.074)
  XANH  1 LSB ESP32 12-bit @ 3300 mV (duoc 0.806, can 0.806)
  XANH  Tam bac raw=512 @ 5000 mV (10-bit) (duoc 2502.441, can 2502.441)
  XANH  Tam bac raw=251 @ 1100 mV (LM35 27 C) (duoc 270.166, can 270.166)
  XANH  Secret Voltmeter raw=225 -&gt; ~5006 mV (duoc 5006.222, can 5006.222)
  XANH  Secret Voltmeter USB tut raw=245 (duoc 4597.551, can 4597.551)
  XANH  Secret Voltmeter raw=0 an toan -&gt; 0 (duoc 0.000, can 0.000)
  XANH  Gap tan 50 Hz @ fs=48 Hz -&gt; 2 Hz (duoc 2.000, can 2.000)
  XANH  Gap tan 50 Hz @ fs=50 Hz -&gt; 0 Hz (DC) (duoc 0.000, can 0.000)
  XANH  Khong gap tan 15 Hz @ fs=100 Hz -&gt; 15 (duoc 15.000, can 15.000)
  XANH  RC 10 kOhm + 100 nF -&gt; fc=159.155 Hz (duoc 159.155, can 159.155)
  XANH  RC 10 kOhm + 1 uF -&gt; fc=15.915 Hz (duoc 15.915, can 15.915)
  XANH  ESP32 LUT raw=1150 -&gt; 1020.0 mV (duoc 1020.000, can 1020.000)
  XANH  ESP32 LUT raw=0 -&gt; kep day 100 mV (duoc 100.000, can 100.000)
  XANH  ESP32 LUT raw=4095 -&gt; kep dinh 3120 (duoc 3120.000, can 3120.000)
KET QUA: 16/16 XANH -- xong thu thach 1</div>
<p>Notice the Secret Voltmeter lines: when USB sags so the internal <code>1.10 V</code> bandgap reads <code>245</code> instead of <code>225</code>, your firmware immediately detects that <code>VCC</code> fell from <code>5006 mV</code> to <code>4598 mV</code> — without needing a single external resistor. Keep one datasheet nuance in mind: the ATmega328P internal bandgap varies between <code>1.0 V</code> and <code>1.2 V</code> (±10%) from chip to chip, so those exact numbers assume an ideal <code>1.100 V</code>; the Secret Voltmeter is accurate out of the box for <em>relative</em> rail sag, while <em>absolute</em> <code>VCC</code> accuracy requires measuring each board's actual bandgap once against a multimeter and storing it in EEPROM — the same one-point/two-point calibration idea you build in Challenge 3.</p>

<h4>Challenge 2 — <code>02b-loi-giai.c</code></h4>
<pre><code class="language-c">int32_t sma_update(SmaFilter *f, int32_t x) {
  if (f-&gt;count == SMA_N) {
    f-&gt;sum -= f-&gt;buf[f-&gt;idx];
  } else {
    f-&gt;count++;
  }
  f-&gt;buf[f-&gt;idx] = x;
  f-&gt;sum += x;
  f-&gt;idx = (f-&gt;idx + 1) &amp; (SMA_N - 1);
  return (f-&gt;sum + f-&gt;count / 2) / f-&gt;count;
}

int32_t ema_fp_update(EmaFp *f, int32_t x) {
  if (!f-&gt;init) {
    f-&gt;state = x &lt;&lt; f-&gt;shift;
    f-&gt;init = 1;
  } else {
    f-&gt;state = f-&gt;state - (f-&gt;state &gt;&gt; f-&gt;shift) + x;
  }
  return (f-&gt;state + (1 &lt;&lt; (f-&gt;shift - 1))) &gt;&gt; f-&gt;shift;
}

int32_t median5_update(Median5 *f, int32_t x) {
  f-&gt;buf[f-&gt;idx] = x;
  f-&gt;idx = (f-&gt;idx + 1) % 5;
  if (f-&gt;count &lt; 5) f-&gt;count++;

  int32_t tmp[5];
  int n = f-&gt;count;
  for (int i = 0; i &lt; n; i++) tmp[i] = f-&gt;buf[i];
  for (int i = 1; i &lt; n; i++) {
    int32_t key = tmp[i];
    int j = i - 1;
    while (j &gt;= 0 &amp;&amp; tmp[j] &gt; key) {
      tmp[j + 1] = tmp[j];
      j--;
    }
    tmp[j + 1] = key;
  }
  return tmp[n / 2];
}

int hysteresis_step(int current_on, int32_t value, int32_t low_th, int32_t high_th) {
  if (!current_on &amp;&amp; value &gt;= high_th) return 1;
  if (current_on &amp;&amp; value &lt;= low_th) return 0;
  return current_on;
}</code></pre>
<div class="out">== Thu thach 2: Loc so SMA, EMA, Median-5 &amp; Hysteresis -- loi giai ==
  XANH  SMA khoi dong sach mau 1: 500 (khong sut ve 62)
  XANH  SMA khoi dong sach mau 2: trung binh 500 &amp; 508 = 504
  XANH  SMA du 8 mau: (500*7 + 508)/8 = 501
  XANH  SMA 12-bit max 4095 khong tran -&gt; 4095
  XANH  EMA mau dau = 500 (khong bat dau tu 0)
  XANH  EMA dau phay tinh cham dung dich 503 (khong ket vung chet)
  XANH  Median-5 diet gai 995 -&gt; trung vi = 501
  XANH  Median-5 khong sap xep in-place: gai 995 da bi day khoi bo dem vong
  XANH  Median-5 chiu duoc 2 gai lien tiep -&gt; van 502
  XANH  Chuoi Median-5 -&gt; EMA giu do lech &lt;= 2 du co gai 980 va 120
  XANH  Hysteresis tat, 2950 -&gt; van tat (0)
  XANH  Hysteresis tat, 3000 -&gt; bat (1)
  XANH  Hysteresis bat, 2900 -&gt; van bat (1)
  XANH  Hysteresis bat, 2800 -&gt; tat (0)
KET QUA: 14/14 XANH -- xong thu thach 2</div>
<p>Look at line 10: when the industrial cascade <code>Median-5 → EMA</code> faces both a huge positive spike (<code>980</code>) and a deep negative dropout (<code>120</code>), the output never strays by more than 2 counts from <code>500</code>.</p>

<h4>Challenge 3 — <code>03b-loi-giai.c</code></h4>
<pre><code class="language-c">int32_t two_point_apply_c100(int32_t raw, int32_t x1, int32_t y1_c100, int32_t x2, int32_t y2_c100) {
  int64_t dx = (int64_t)x2 - (int64_t)x1;
  if (dx == 0) return y1_c100;
  int64_t num = ((int64_t)raw - (int64_t)x1) * ((int64_t)y2_c100 - (int64_t)y1_c100);
  if (dx &lt; 0) {
    dx = -dx;
    num = -num;
  }
  int64_t q = (num &gt;= 0) ? (num + dx / 2) / dx : (num - dx / 2) / dx;
  return (int32_t)((int64_t)y1_c100 + q);
}

uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFFu;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)data[i] &lt;&lt; 8;
    for (int b = 0; b &lt; 8; b++) {
      if (crc &amp; 0x8000u) crc = (uint16_t)((crc &lt;&lt; 1) ^ 0x1021u);
      else               crc = (uint16_t)(crc &lt;&lt; 1);
    }
  }
  return crc;
}

int calib_validate(const CalibRecord *r) {
  if (!r) return 0;
  if (r-&gt;magic != CALIB_MAGIC || r-&gt;version != 1u) return 0;
  int64_t span = (int64_t)r-&gt;x2 - (int64_t)r-&gt;x1;
  if (span &lt; 0) span = -span;
  if (span &lt; 20) return 0;
  if (r-&gt;y1_c100 &lt; -5000 || r-&gt;y1_c100 &gt; 15000) return 0;
  if (r-&gt;y2_c100 &lt; -5000 || r-&gt;y2_c100 &gt; 15000) return 0;
  uint16_t calc = crc16_ccitt((const uint8_t *)r, offsetof(CalibRecord, crc16));
  return calc == r-&gt;crc16 ? 1 : 0;
}

char calib_select_slot(const CalibRecord *slot_a, const CalibRecord *slot_b) {
  int ok_a = calib_validate(slot_a);
  int ok_b = calib_validate(slot_b);
  if (ok_a &amp;&amp; ok_b) return (slot_b-&gt;seq &gt; slot_a-&gt;seq) ? 'B' : 'A';
  if (ok_a) return 'A';
  if (ok_b) return 'B';
  return 'D';
}</code></pre>
<div class="out">== Thu thach 3: Hieu chuan 2 diem &amp; EEPROM A/B + CRC-16 -- loi giai ==
  XANH  2 diem xuoi: raw=100 -&gt; 0.00 C (0)
  XANH  2 diem xuoi: raw=900 -&gt; 80.00 C (8000)
  XANH  2 diem xuoi: raw=355 -&gt; 25.50 C (2550)
  XANH  Lam tron gan nhat: 100/3 -&gt; 33
  XANH  Lam tron gan nhat: 200/3 -&gt; 67
  XANH  Do doc am (am dat): raw=820 -&gt; 0.00%
  XANH  Do doc am (am dat): raw=570 -&gt; 50.00%
  XANH  Do doc am lam tron: raw=819 -&gt; 20
  XANH  Chong tran int64_t (khoang 24-bit)
  XANH  Bao ve x1 == x2 khong chia 0 -&gt; y1
  XANH  CRC-16/CCITT-FALSE("123456789") == 0x29B1
  XANH  Ban ghi hop le -&gt; calib_validate == 1
  XANH  Ca A (seq=3) &amp; B (seq=2) tot -&gt; chon A
  XANH  Khe A bi xe du lieu -&gt; CRC bat loi (0)
  XANH  Khe A hong, Khe B tot -&gt; lui ve B
  XANH  Range Guard chan 2 diem qua gan (&lt;20 LSB)
  XANH  Ca hai khe trang 0xFF -&gt; chon D (mac dinh)
KET QUA: 17/17 XANH -- xong thu thach 3</div>
<p>Three lines stand out: <code>0x29B1</code> proves your CRC-16 implementation matches the standard CCITT-FALSE specification bit-for-bit; tearing byte 18 of Slot A makes <code>calib_select_slot</code> seamlessly roll back to Slot B; and the Range Guard rejects two overly close calibration points even when their CRC is valid.</p>

<h4>Challenge 4 — <code>04b-loi-giai.c</code></h4>
<pre><code class="language-c">uint8_t dac8_mv_to_code(double target_mv, double vdd_mv) {
  if (vdd_mv &lt;= 0.0 || target_mv &lt;= 0.0) return 0u;
  if (target_mv &gt;= vdd_mv) return 255u;
  return (uint8_t)floor(target_mv * 255.0 / vdd_mv + 0.5);
}

double pwm_rc_ripple_mv(double v_high_mv, double duty, double f_pwm_hz, double r_ohm, double c_farad) {
  if (duty &lt;= 0.0 || duty &gt;= 1.0) return 0.0;
  double tau = r_ohm * c_farad;
  double period = 1.0 / f_pwm_hz;
  double a = exp(-duty * period / tau);
  double b = exp(-(1.0 - duty) * period / tau);
  return v_high_mv * (1.0 - a) * (1.0 - b) / (1.0 - a * b);
}

double pwm_rc_settle99_ms(double r_ohm, double c_farad) {
  return -log(0.01) * r_ohm * c_farad * 1000.0;
}

double rc_loaded_mv(double v_open_mv, double r_filt_ohm, double r_load_ohm) {
  return v_open_mv * r_load_ohm / (r_filt_ohm + r_load_ohm);
}

double gpio_cap_peak_ma(double v_high_v, double r_filt_ohm) {
  return (v_high_v / r_filt_ohm) * 1000.0;
}</code></pre>
<div class="out">== Thu thach 4: DAC 8-bit, PWM + loc RC, gon song &amp; tai -- loi giai ==
  XANH  DAC ESP32 1650 mV @ 3300 mV -&gt; code 128
  XANH  DAC ESP32 3300 mV -&gt; code 255
  XANH  DAC kep bien am -150 mV -&gt; 0 (khong tran)
  XANH  DAC kep bien vuot 3500 mV -&gt; 255
  XANH  Gon song UNO 490.2 Hz, 10k+10uF @ 50% (duoc 25.500, can 25.500)
  XANH  Gon song tai duty=0% -&gt; 0 mVpp (duoc 0.000, can 0.000)
  XANH  Gon song UNO 62.5 kHz, 10k+1uF @ 50% (duoc 2.000, can 2.000)
  XANH  Gon song tau &lt; T (4.7k+100nF @ 490.2 Hz) (duoc 3975.409, can 3975.409)
  XANH  Thoi gian on dinh t99 (10k + 1 uF) (duoc 46.052, can 46.052)
  XANH  Thoi gian on dinh t99 (4.7k + 100 nF) (duoc 2.164, can 2.164)
  XANH  Tai 10 kOhm sau loc 10 kOhm -&gt; sut 50% (duoc 1250.000, can 1250.000)
  XANH  Tai op-amp 10 MOhm sau loc 10 kOhm (duoc 2497.502, can 2497.502)
  XANH  Tai 1 MOhm (quy tac &gt;= 100*R) (duoc 2475.248, can 2475.248)
  XANH  Dong dinh 5 V qua 1 kOhm -&gt; 5.0 mA (duoc 5.000, can 5.000)
  XANH  Dong dinh 5 V qua 50 Ohm -&gt; 100.0 mA (duoc 100.000, can 100.000)
KET QUA: 15/15 XANH -- xong thu thach 4</div>
<p>Notice the <code>tau &lt; T</code> line: at <code>490.2 Hz</code> with <code>4.7 kΩ + 100 nF</code>, the exact exponential model gives <code>3975.4 mVpp</code> (physically valid below <code>5000 mV</code>), whereas the naive textbook approximation <code>V/(4fRC)</code> would have claimed an impossible <code>5425 mVpp</code>. At <code>62.5 kHz</code> with <code>10 kΩ + 1 µF</code>, ripple drops to <code>2.00 mVpp</code> while 99% settling takes just <code>46.05 ms</code>.</p>

<h3>🚀 Stretch challenge (for those who want to go further)</h3>
<ol>
<li><strong>Close the full 4-stage loop with a slew-rate limiter (<code>06-them.c</code>):</strong> feed a 12-step temperature sequence containing two huge spikes (<code>990</code> and <code>15</code>) through <code>Median-5 → EMA → int64_t two-point calibration → Hysteresis + linear fan map → Slew-Rate Limiter (≤ 400 mV/step) → 8-bit DAC</code>, and emit a clean JSON telemetry frame ready for a Node.js + PostgreSQL backend (like <code>cuongthai.com</code>).</li>
<li><strong>Tune the limiter:</strong> lower <code>max_step_mv</code> from <code>400.0</code> to <code>200.0</code> in <code>06-them.c</code> and inspect how steps 7–12 ramp more gently at <code>+200.0 mV</code> per cycle (reaching <code>1244.5 mV</code> at step 12 while <code>target_mV</code> stays <code>2209.3 mV</code>) — the exact safeguard that prevents startup current spikes, supply-rail sag and mechanical shocks on fans or motors.</li>
<li><strong>Break Median-5 on purpose:</strong> in <code>02b-loi-giai.c</code>, sort <code>f-&gt;buf</code> directly instead of copying to <code>tmp[5]</code>, re-run the test harness, and observe which line turns RED.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/06-them.c (core loop linking all 4 challenges + slew-rate limiter)
static double slew_limit(double current_mv, double target_mv, double max_step_mv) {
  if (target_mv &gt; current_mv + max_step_mv) return current_mv + max_step_mv;
  if (target_mv &lt; current_mv - max_step_mv) return current_mv - max_step_mv;
  return target_mv;
}

// Inside the 12-step loop:
int32_t clean = ema_fp_update(&amp;ema, median5_update(&amp;med, raw_adc[i]));
int32_t temp_c100 = two_point_apply_c100(clean, cal.x1, cal.y1_c100, cal.x2, cal.y2_c100);
fan_on = hysteresis_step(fan_on, temp_c100, 2800, 3000);
double target_mv = ((double)temp_c100 - 2500.0) * (3300.0 / 2000.0);
if (target_mv &lt; 0.0) target_mv = 0.0;
if (target_mv &gt; 3300.0) target_mv = 3300.0;
dac_mv = slew_limit(dac_mv, target_mv, 400.0);
uint8_t code = dac8_mv_to_code(dac_mv, 3300.0);</code></pre>
<div class="out">== Thu thach them: Chuoi 4 khau tron vong + Slew-Rate Limiter ==
step | raw  | clean | temp_C | fan | target_mV | dac_mV | dac_code
   1 |  232 |   232 |  24.95 |   0 |       0.0 |    0.0 |   0
   2 |  234 |   233 |  25.05 |   0 |       8.2 |    8.2 |   1
   3 |  231 |   233 |  25.05 |   0 |       8.2 |    8.2 |   1
   4 |  990 |   234 |  25.16 |   0 |      26.4 |   26.4 |   2
   5 |  235 |   234 |  25.16 |   0 |      26.4 |   26.4 |   2
   6 |  280 |   235 |  25.27 |   0 |      44.5 |   44.5 |   3
   7 |  325 |   258 |  27.74 |   0 |     452.1 |  444.6 |  34
   8 |  370 |   292 |  31.40 |   1 |    1056.0 |  844.5 |  65
   9 |  372 |   309 |  33.23 |   1 |    1357.9 | 1244.5 |  96
  10 |   15 |   317 |  34.09 |   1 |    1499.8 | 1499.8 | 116
  11 |  369 |   343 |  36.88 |   1 |    1960.2 | 1899.8 | 147
  12 |  371 |   357 |  38.39 |   1 |    2209.3 | 2209.3 | 171

== Goi JSON telemetry cho backend Node.js / PostgreSQL ==
{"device":"incubator-01","calib_ok":1,"calib_seq":4,"temp_c":38.39,"fan_on":1,"dac_code":171}</div>
<p>Watch steps 4 and 10: spikes of <code>990</code> and <code>15</code> vanish without moving <code>dac_code</code> by even a single spurious jump; watch steps 8–9: when temperature climbs rapidly from <code>27.74 °C</code> to <code>31.40 °C</code>, the slew-rate limiter caps each update to <code>+400 mV</code> (<code>444.6 → 844.5 → 1244.5 mV</code>) so the actuator ramps smoothly.</p>

<h3>🛠 Project milestone 8 — Analog signal pipeline dossier for your topic</h3>
<p class="note-ct">This milestone applies chapter 8 to <strong>the capstone topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, building on Milestone 7 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-6-lab">lesson 7.6</a>). If your topic uses only digital sensors (for example an all-digital traffic light or keypad lock), apply this milestone to the board's <strong>battery/supply voltage monitor</strong> (divider + ADC + Secret Voltmeter) or an analog dimming/brightness channel — every real embedded product has at least one analog measurement! The sample topic below is deliberately NOT on the suggested list.</p>

<h4>✅ Required</h4>
<ol>
<li><strong>ADC &amp; anti-aliasing specification (<code>docs/analog-ho-so.md</code>):</strong> list every analog input of your topic (sensor or battery divider), its ADC resolution, reference choice (<code>AVCC</code> ratiometric vs <code>1.1 V</code> internal vs ESP32 <code>ADC1</code> + eFuse/LUT), sampling frequency <code>f_s</code>, aliasing check against <code>50 Hz</code> mains hum, and front-end RC filter values.</li>
<li><strong>Filter &amp; hysteresis proof:</strong> pick your filter architecture (SMA, fixed-point EMA, or Median-5 → EMA) and explain why it matches your topic's noise; run a C simulation comparing naive single-threshold switching vs filtered + hysteresis switching.</li>
<li><strong>Calibration &amp; persistent storage design:</strong> define your two calibration anchors (or LUT nodes for non-linear sensors like NTC/LDR), specify the <code>CalibRecord</code> struct layout, CRC-16/CCITT-FALSE check, Range Guard bounds, and A/B slot recovery (EEPROM on UNO, NVS on ESP32).</li>
<li><strong>Analog output or PWM + RC design:</strong> if your topic outputs an analog voltage or dims/drives an actuator, calculate exact ripple (<code>pwm_rc_ripple_mv</code>), <code>t_99%</code>, load voltage sag (<code>rc_loaded_mv</code>) and GPIO peak current (<code>gpio_cap_peak_ma</code>); state whether an op-amp buffer (for signal-level loads) or a MOSFET/transistor driver with flyback diode and common GND (for power/inductive loads such as motors or relay coils) is needed.</li>
<li><strong>Topic tests &amp; simulator verification:</strong> write <code>test_lab8.c</code> with <strong>at least 8 GREEN tests</strong> tailored to your topic (verified RED first on an empty stub), and verify at least one behaviour in Wokwi or Falstad (save screenshot/sketch in your repo).</li>
</ol>

<h4>⭐ Stretch (optional)</h4>
<ul>
<li>Add a <code>slew_limit()</code> safeguard and emit a JSON telemetry line matching your future Node.js + PostgreSQL schema (chapter 13).</li>
<li>If you have an UNO kit, measure your real USB voltage with a multimeter, compare it against your nominal <code>1.100 V</code> Secret Voltmeter output, back-calculate your specific chip's real bandgap value (within the <code>1.0–1.2 V</code> datasheet tolerance) and save that calibrated <code>vbg_mv</code> in EEPROM — turning relative sag detection into an absolute voltmeter.</li>
</ul>

<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build in Milestone 8</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>Add an ambient-light LDR divider on ADC to auto-dim LEDs at night (Median-5 → EMA + hysteresis so passing headlights do not flicker brightness) plus battery/supply voltage check.</td></tr>
<tr><td>Mini elevator</td><td>Monitor motor supply sag during lift startup (Secret Voltmeter or divider + RC filter) and calibrate an analog load/weight sensor (two-point <code>int64_t</code> + EEPROM A/B) to block overload.</td></tr>
<tr><td>Code + card door lock</td><td>Build a battery-voltage monitor with divider + 100 nF cap + EMA + hysteresis ("low battery" alert without false beeps) and store calibration + lock settings in A/B CRC-16 slots.</td></tr>
<tr><td>Weather / air-quality station</td><td>Full analog front-end for analog temperature/gas/UV or battery rail: <code>1.1 V</code> Vref or ESP32 <code>ADC1</code> + LUT, <code>Median-5 → EMA</code>, two-point calibration persisted in EEPROM/NVS A/B.</td></tr>
<tr><td>Smart home</td><td>Calibrate an analog light/temperature/soil channel on ESP32 <code>ADC1</code> (never <code>ADC2</code> with Wi-Fi!), protect relays with hysteresis (220 V loads simulated only or isolated module), and design a 0–3.3 V dimmer via LEDC PWM + buffered RC filter.</td></tr>
<tr><td>Line-following car</td><td>Calibrate the reflective IR array (white floor vs black line per channel via two-point integer scaling saved in EEPROM A/B so you do not re-calibrate every run) and verify fast sampling without excessive EMA lag.</td></tr>
<tr><td>Obstacle-avoiding car</td><td>Filter battery voltage + optional analog IR rangefinder with <code>Median-5 → EMA</code> (keeping latency small enough not to hit walls!) and verify motor-supply sag thresholds.</td></tr>
<tr><td>Two-wheel self-balancing robot (hard — trim scope)</td><td>Focus on battery monitor + analog current/angle sensor anti-aliasing and low-latency filter budget (compute exact phase lag of EMA/SMA so the control loop stays stable).</td></tr>
<tr><td>Mini self-driving car with a camera (hard — trim scope)</td><td>Build the analog pipeline solely for the motor-controller MCU: LiPo pack divider + anti-aliasing RC + two-point voltage calibration + slew-rate limiter on throttle PWM.</td></tr>
<tr><td>IoT device fleet with OTA</td><td>Separate the calibration partition (A/B + CRC-16 + Range Guard) from the firmware partition so an OTA update never wipes factory sensor calibration; emit JSON telemetry with <code>calib_seq</code>.</td></tr>
<tr><td>Your own topic</td><td>Document every analog input/output (or supply monitor), filter, calibration record and ripple/load budget following the 5 required items above.</td></tr>
</tbody></table>

<h4>▶️ Minimal working example — sample topic "Camera dry-cabinet controller"</h4>
<p class="note-ct">The sample topic is deliberately not one of the 10 suggested topics. All noise sequences, humidity anchor codes and load resistances below are <strong>example assumptions</strong> — replace them with your own topic's numbers. File: <code>chay/emb-8-5-lab/05-mau-moc.c</code>, reusing <code>lab8.h</code>.</p>
<pre><code class="language-c">// chay/emb-8-5-lab/05-mau-moc.c (excerpt: reusing lab8.h for a camera dry-cabinet)
double vcc_nom = secret_voltmeter_mv(225, 1100.0, 10);
double vcc_sag = secret_voltmeter_mv(245, 1100.0, 10);
double fc_aa   = rc_cutoff_hz(10000.0, 1e-6);

// B: Compare naive threshold (&gt;= 512) vs Median-5 -&gt; EMA + Hysteresis [502..514]
int32_t clean = ema_fp_update(&amp;ema, median5_update(&amp;med, raw_stream[i]));
int c_next = hysteresis_step(relay_clean, clean, 502, 514);

// C: Simulate power cut tearing Slot A byte 20 -&gt; fallback to Slot B (seq=2)
char picked = calib_select_slot(&amp;slot_a_torn, &amp;slot_b);
int32_t rh_c100 = two_point_apply_c100(512, active-&gt;x1, active-&gt;y1_c100, active-&gt;x2, active-&gt;y2_c100);

// D: Check PWM 31.37 kHz + RC (4.7 kOhm + 100 nF) ripple, t99, peak current &amp; load sag
double vpp_31k = pwm_rc_ripple_mv(5000.0, 0.5, 31372.55, 4700.0, 100e-9);
double v_opamp = rc_loaded_mv(2500.0, 4700.0, 10e6);</code></pre>
<div class="out">== A. Ngan sach ADC &amp; chong gap tan (de tai mau: tu chong am may anh) ==
ATmega328P ADC 10-bit: 1 LSB @ 5.00 V = 4.88 mV | @ 1.10 V noi = 1.07 mV
Secret Voltmeter: USB binh thuong (raw=225) = 5006.2 mV | USB tut ap (raw=245) = 4597.6 mV
Loc RC anti-aliasing 10 kOhm + 1 uF: fc = 15.92 Hz | 50 Hz @ fs=48 Hz gap thanh 2.0 Hz | @ fs=400 Hz giu 50.0 Hz

== B. Loc so (Median-5 -&gt; EMA) &amp; chong rung relay (Hysteresis) ==
So lan dong ngat bo hut am (20 mau co 2 gai 975 &amp; 120):
  Nguong don khong loc (&gt;= 512)          : 8 lan
  Median-5 -&gt; EMA + Hysteresis [502..514]: 2 lan

== C. Hieu chuan 2 diem so nguyen &amp; EEPROM A/B chong mat dien ==
Khe A bi xe khi mat dien: validate(A)=0, validate(B)=1 -&gt; chon khe 'B' (seq=2)
Tai raw=512 -&gt; do am da hieu chuan = 49.24 %RH (so nguyen centi = 4924)

== D. Ngo ra tuong tu dieu khien quat hut am (PWM 31.37 kHz + loc RC) ==
Mach RC 4.7 kOhm + 100 nF: t99 = 2.16 ms | I_peak = 1.06 mA (an toan &lt;= 20 mA)
Gon song @ 50% duty: f=490.2 Hz -&gt; 3975.4 mVpp (qua lon!) | f=31.37 kHz -&gt; 84.8 mVpp
Hieu ung tai @ 2500 mV: noi thang 10 kOhm -&gt; 1700.7 mV | qua dem op-amp 10 MOhm -&gt; 2498.8 mV</div>
<p>Read those four blocks as a design review: (A) switching to <code>10 kΩ + 1 µF</code> (<code>f_c = 15.92 Hz</code>) and sampling at <code>400 Hz</code> prevents <code>50 Hz</code> hum from folding into slow drift; (B) <code>Median-5 → EMA + Hysteresis</code> drops dehumidifier switching from <code>8</code> noisy clicks down to exactly <code>2</code> clean transitions (one ON, one OFF); (C) tearing Slot A during a power cut automatically recovers Slot B (<code>49.24 %RH</code>); (D) dropping Timer1/Timer2 prescaler to 1 in <code>analogWrite()</code>'s default phase-correct mode raises PWM to <code>31.37 kHz</code> (<code>16 MHz / 510</code>, whereas fast PWM gives <code>62.5 kHz</code>), shrinking ripple from <code>3975.4 mVpp</code> to <code>84.8 mVpp</code> at <code>2.16 ms</code> response time and safe <code>1.06 mA</code> peak pin current, while proving why an op-amp buffer (<code>2498.8 mV</code> vs <code>1700.7 mV</code>) is mandatory for a <code>10 kΩ</code> signal load.</p>

<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li><code>docs/analog-ho-so.md</code> covers all 4 stages (ADC/aliasing, filter/hysteresis, calibration/EEPROM A/B, analog output/RC) with every number traced to running code or a named datasheet</li>
<li><code>test_lab8.c</code> passes ≥ 8 GREEN tests for your topic and failed RED before you filled in the implementation</li>
<li>At least one stage is visually verified in Wokwi or Falstad, with screenshot or sketch committed to the repo</li>
</ul></div>
<h4>📤 Submit</h4>
<ul><li>Repository link + commit/tag for Milestone 8</li><li>Terminal screenshot of your passing tests + simulator screenshot (Wokwi Serial Monitor or Falstad scope)</li></ul>

<h3>🔌 Try it in a simulator</h3>
<p>No physical kit needed — both Wokwi and Falstad run straight in your browser without creating an account (Wokwi runs new projects without signing in; saving requires an account). Remember from lesson 8.4: <strong>Wokwi</strong> is a digital/firmware simulator ideal for testing ADC reading, Median-5 → EMA, EEPROM A/B + CRC-16 and Hysteresis; <strong>Falstad</strong> is an analog circuit simulator ideal for seeing PWM + RC ripple and load sag live on a virtual oscilloscope.</p>

<h4>A. Wokwi Arduino UNO — full Chapter 8 firmware loop (ADC → Median-5 → EMA → Calibration EEPROM A/B → Hysteresis + PWM)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add 1 potentiometer, 2 push buttons, 1 LED and 1 resistor (<code>220 Ω</code>), wire as below, paste the sketch into <code>sketch.ino</code> and press Run.</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead><tbody>
<tr><td>Potentiometer (simulates sensor)</td><td>VCC / GND / SIG</td><td>⇒ 5V / GND / A0</td></tr>
<tr><td>Push button 1 (inject +400 spike)</td><td>one leg / diagonal leg</td><td>⇒ D2 / GND</td></tr>
<tr><td>Push button 2 (save calibration to EEPROM A/B)</td><td>one leg / diagonal leg</td><td>⇒ D3 / GND</td></tr>
<tr><td>220 Ω resistor + LED (hysteresis relay indicator)</td><td>D13 ⇒ resistor ⇒ LED anode; cathode</td><td>⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Lab 8 on Wokwi (Arduino UNO): ADC -&gt; Median-5 -&gt; fixed-point EMA -&gt; 2-point calib in EEPROM A/B + CRC-16 -&gt; Hysteresis + PWM
// Same pure C logic as Challenges 2 &amp; 3 above, running inside a virtual ATmega328P!
#include &lt;EEPROM.h&gt;
#include &lt;stddef.h&gt;
#include &lt;stdint.h&gt;

const uint32_t CALIB_MAGIC = 0x43414C38UL;
const int SLOT_A_ADDR = 0;
const int SLOT_B_ADDR = 32;

struct CalibRecord {
  uint32_t magic;
  uint16_t version;
  uint16_t flags;
  uint32_t seq;
  int32_t  x1, y1_c100, x2, y2_c100;
  uint16_t crc16, pad;
};

int32_t medBuf[5];
int medIdx = 0, medCount = 0;
int32_t emaState = 0;
bool emaInit = false;
int relayOn = 0;
CalibRecord activeCal;
char activeSlot = 'D';

uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFFu;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)data[i] &lt;&lt; 8;
    for (int b = 0; b &lt; 8; b++)
      crc = (crc &amp; 0x8000u) ? (uint16_t)((crc &lt;&lt; 1) ^ 0x1021u) : (uint16_t)(crc &lt;&lt; 1);
  }
  return crc;
}

bool calibValid(const CalibRecord &amp;r) {
  if (r.magic != CALIB_MAGIC || r.version != 1u) return false;
  int32_t span = r.x2 &gt; r.x1 ? (r.x2 - r.x1) : (r.x1 - r.x2);
  if (span &lt; 20) return false;
  if (r.y1_c100 &lt; -5000 || r.y1_c100 &gt; 15000) return false;
  if (r.y2_c100 &lt; -5000 || r.y2_c100 &gt; 15000) return false;
  return crc16_ccitt((const uint8_t *)&amp;r, offsetof(CalibRecord, crc16)) == r.crc16;
}

int32_t median5Update(int32_t x) {
  medBuf[medIdx] = x;
  medIdx = (medIdx + 1) % 5;
  if (medCount &lt; 5) medCount++;
  int32_t tmp[5];
  for (int i = 0; i &lt; medCount; i++) tmp[i] = medBuf[i];
  for (int i = 1; i &lt; medCount; i++) {
    int32_t k = tmp[i]; int j = i - 1;
    while (j &gt;= 0 &amp;&amp; tmp[j] &gt; k) { tmp[j + 1] = tmp[j]; j--; }
    tmp[j + 1] = k;
  }
  return tmp[medCount / 2];
}

int32_t emaUpdate(int32_t x) {
  if (!emaInit) { emaState = x &lt;&lt; 2; emaInit = true; }
  else          { emaState = emaState - (emaState &gt;&gt; 2) + x; }
  return (emaState + 2) &gt;&gt; 2;
}

int32_t twoPointC100(int32_t raw, const CalibRecord &amp;c) {
  int64_t dx = (int64_t)c.x2 - c.x1;
  if (dx == 0) return c.y1_c100;
  int64_t num = ((int64_t)raw - c.x1) * ((int64_t)c.y2_c100 - c.y1_c100);
  if (dx &lt; 0) { dx = -dx; num = -num; }
  int64_t q = (num &gt;= 0) ? (num + dx / 2) / dx : (num - dx / 2) / dx;
  return (int32_t)((int64_t)c.y1_c100 + q);
}

void loadCalibration() {
  CalibRecord a, b;
  EEPROM.get(SLOT_A_ADDR, a);
  EEPROM.get(SLOT_B_ADDR, b);
  bool okA = calibValid(a), okB = calibValid(b);
  if (okA &amp;&amp; (!okB || a.seq &gt;= b.seq)) { activeCal = a; activeSlot = 'A'; return; }
  if (okB)                             { activeCal = b; activeSlot = 'B'; return; }
  activeCal = { CALIB_MAGIC, 1, 0, 0, 100, 1000, 900, 5000, 0, 0 }; // default 10.00..50.00 C
  activeSlot = 'D';
}

void saveCalibrationShift(int32_t x1New, int32_t x2New) {
  CalibRecord next = activeCal;
  next.magic = CALIB_MAGIC; next.version = 1; next.flags = 0; next.pad = 0;
  next.seq = activeCal.seq + 1;
  next.x1 = x1New; next.x2 = x2New;
  next.crc16 = crc16_ccitt((const uint8_t *)&amp;next, offsetof(CalibRecord, crc16));
  int targetAddr = (activeSlot == 'A') ? SLOT_B_ADDR : SLOT_A_ADDR;
  EEPROM.put(targetAddr, next);
  activeCal = next;
  activeSlot = (targetAddr == SLOT_A_ADDR) ? 'A' : 'B';
}

void setup() {
  Serial.begin(115200);
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(9, OUTPUT);
  loadCalibration();
  Serial.print(F("Boot calib slot=")); Serial.print(activeSlot);
  Serial.print(F(" seq=")); Serial.println(activeCal.seq);
}

void loop() {
  int32_t raw = analogRead(A0);
  if (digitalRead(2) == LOW) { raw += 400; if (raw &gt; 1023) raw = 1023; } // inject spike
  int32_t clean = emaUpdate(median5Update(raw));
  int32_t tempC100 = twoPointC100(clean, activeCal);

  if (!relayOn &amp;&amp; tempC100 &gt;= 3000) relayOn = 1;
  if (relayOn &amp;&amp; tempC100 &lt;= 2800)  relayOn = 0;
  digitalWrite(13, relayOn ? HIGH : LOW);

  long pwm = (tempC100 - 2000L) * 255L / 2000L;
  if (pwm &lt; 0) pwm = 0;
  if (pwm &gt; 255) pwm = 255;
  analogWrite(9, (int)pwm);

  if (digitalRead(3) == LOW) {
    saveCalibrationShift(120, 920);
    Serial.print(F("Saved new calib -&gt; slot=")); Serial.print(activeSlot);
    Serial.print(F(" seq=")); Serial.println(activeCal.seq);
    delay(400);
  }

  Serial.print(F("raw=")); Serial.print(raw);
  Serial.print(F(" clean=")); Serial.print(clean);
  Serial.print(F(" tempC=")); Serial.print(tempC100 / 100.0f, 2);
  Serial.print(F(" relay=")); Serial.print(relayOn);
  Serial.print(F(" pwm=")); Serial.println(pwm);
  delay(150);
}</code></pre>
<p>(This sketch runs on Wokwi/a real UNO — see 🔌; its filtering, calibration and CRC-16 code is identical to Challenges 2 and 3.) <strong>You will see</strong> (expected behaviour, not captured output): on first boot the Serial Monitor reports <code>Boot calib slot=D seq=0</code>. Turn the knob so <code>tempC</code> sits near <code>29 °C</code>, then tap Button 1 briefly to inject a <code>+400</code> spike — <code>raw</code> jumps sharply while <code>clean</code> barely moves and the D13 LED stays steady. Twist past <code>30.00 °C</code> to light the LED, then back to <code>29.00 °C</code> — the LED stays ON until you drop below <code>28.00 °C</code> (hysteresis!). Press Button 2 to save into Slot A (<code>seq=1</code>), then press the red <strong>Reset</strong> button on the UNO board (not Stop/Restart) to check whether your session keeps <code>slot=A seq=1</code> across a soft reset. If EEPROM does not persist in your Wokwi session, you will see <code>slot=D seq=0</code> again; test the A/B slot recovery and tearing logic reliably on your laptop with <code>03b-loi-giai.c</code>.</p>

<h4>B. Falstad — seeing PWM + RC ripple and load sag live</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit/</a> (no account needed). Draw a square-wave source (<code>0–5 V</code>, <code>50%</code> duty, <code>490 Hz</code>) → resistor <code>4.7 kΩ</code> → capacitor <code>100 nF</code> to GND, and view the capacitor node in a scope: you will see a huge nearly-full-scale sawtooth matching Challenge 4's <code>3975 mVpp</code>! Now edit only the frequency from <code>490 Hz</code> to <code>31372 Hz</code>: the wave collapses into a smooth <code>2.50 V</code> line with tiny <code>~85 mVpp</code> ripple. Finally, hang a <code>10 kΩ</code> resistor from the capacitor to GND and watch the average voltage sag immediately from <code>2.50 V</code> down to <code>~1.70 V</code> — confirming your <code>05-mau-moc.c</code> calculation visually.</p>

<div class="callout danger"><p><strong>Electrical safety when moving to real hardware.</strong> Never wire <code>220 V AC</code> heaters, fans or humidifiers directly on a breadboard without qualified supervision — use an isolated relay module or keep mains loads strictly simulated. Never wire a DC motor, cooling fan or relay coil straight to an MCU GPIO pin: always drive it through <code>GPIO → gate/base resistor → MOSFET or transistor → coil or motor</code>, with a reverse-biased <strong>flyback diode</strong> across the inductive coil and a shared <strong>common GND</strong> between the MCU and load power supply (remember: an op-amp buffer is only for signal-level loads such as an ADC input, never for powering a fan or relay coil). Never exceed <code>−0.5 V .. VCC + 0.5 V</code> on ATmega328P pins (<code>0 .. 3.3 V</code> on ESP32), keep GPIO load current ≤ <code>20 mA</code> recommended (<code>40 mA</code> Absolute Maximum Rating), never short or reverse-wire LiPo batteries, and discharge static before touching bare boards.</p></div>
<div class="callout warn"><p><strong>Simulation limits.</strong> Wokwi does not simulate analog passive RC filter charging or the ESP32 internal DAC voltage output — always use Falstad for analog RC dynamics. On Wokwi UNO, Stop/Restart wipes EEPROM back to <code>0xFF</code>, and whether soft Reset preserves EEPROM can vary by session — if EEPROM does not persist in your session, you will see <code>slot=D</code> again; test the A/B slot logic on your laptop with <code>03b-loi-giai.c</code> (or on a physical UNO).</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Hardware-independent DSP &amp; calibration libraries:</strong> signal filters, two-point/LUT maths, CRC-16 and range guards live in pure C modules (<code>.c/.h</code>) with zero Arduino/HAL calls, running hundreds of edge-case unit tests in CI on every commit — exactly the pattern you built with <code>lab8.h</code>.</li>
<li><strong>Error budget before PCB layout:</strong> engineers add up quantisation, Vref tolerance, resistor tolerance, op-amp offset and thermal drift in a spreadsheet before ordering a single board, and separate noisy motor/relay return paths from analog sensor ground.</li>
<li><strong>Factory End-of-Line (EOL) calibration jigs:</strong> each board is placed in a reference fixture at two known points, calibration constants are written to a dedicated NVS/EEPROM partition with CRC and version tag, and OTA updates are configured never to erase that calibration partition.</li>
<li><strong>Output protection in depth:</strong> critical actuators combine hardware RC/clamp limits with firmware range clamping, slew-rate limiting and watchdog safe-state fallbacks.</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>"Your Arduino LM35 reads 3 °C hotter every time a relay or LED strip turns on. How do you diagnose and fix it?"</strong> — Suspect <code>AVCC</code> reference sag: check supply rail with a multimeter or the internal <code>1.1 V</code> Secret Voltmeter (reliable for relative sag out of the box; calibrate its <code>1.0–1.2 V</code> chip-to-chip tolerance once against a multimeter if you need absolute <code>VCC</code>). Fix by switching ADC reference to the internal <code>1.1 V</code> bandgap (for absolute low-voltage sensors like LM35), adding decoupling caps, and powering heavy loads through a proper MOSFET/transistor driver on a separate supply with a clean star common ground.</li>
<li><strong>"Why put Median-5 BEFORE EMA instead of EMA before Median-5?"</strong> — An EMA averages a spike into its internal state immediately, smearing one bad sample across many future readings where a following median cannot remove it. Putting Median-5 first discards the isolated spike completely before EMA ever sees it.</li>
<li><strong>"How do you make sure a sudden power failure while saving calibration never bricks your sensor readings?"</strong> — Store a versioned struct with CRC-16/CRC-32 across two alternating A/B slots with a sequence counter (plus Range Guard and Brown-Out Detection). Write to the inactive slot; if power fails mid-write, its CRC fails on reboot and firmware cleanly loads the older intact slot.</li>
<li><strong>"You need a fast, low-ripple analog voltage from PWM without buying an external DAC. What do you change first — larger capacitor or higher PWM frequency?"</strong> — Raise PWM frequency first (e.g., Timer1/2 prescaler 1 or ESP32 LEDC). Higher frequency cuts ripple proportionally with ZERO penalty to step settling time, whereas enlarging <code>C</code> slows down response time linearly.</li>
</ol>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Chapter 8 lessons: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 — ADC in depth</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2 — Digital filtering</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3 — Sensor calibration</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 — DAC &amp; PWM + RC</a>.</li>
<li>Next steps: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-6-quiz">8.6 — Chapter 8 quiz</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">9.1 — Environment sensors</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 — ADC + DMA on STM32</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">13.2 — Node.js backend for IoT telemetry</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 — Secure boot &amp; signed OTA</a>.</li>
<li>Other courses (further reading): <a href="/courses/programming-fundamentals">PRF192 — C fundamentals</a>, <a href="/courses/debug-co-phuong-phap">Methodical debugging</a>, <a href="/courses/nodejs">Node.js</a> and <a href="/courses/postgresql">PostgreSQL</a> for ingesting the JSON telemetry frame from <code>06-them.c</code>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>chay/emb-8-5-lab/</code>, compile and run <code>01-khoi-dau.c</code> through <code>04-khoi-dau.c</code> and confirm they start RED (<code>2/16</code>, <code>2/14</code>, <code>5/17</code>, <code>2/15</code> GREEN).</li>
<li>Implement every function one by one without peeking until all four test harnesses report <code>16/16</code>, <code>14/14</code>, <code>17/17</code> and <code>15/15</code> GREEN with zero compiler warnings under <code>-Wall -Wextra</code>.</li>
<li>Merge your solutions into <code>lab8.h</code>, run <code>05-mau-moc.c</code>, then edit the sensor anchors and RC values to match your own registered capstone topic.</li>
<li>Run <code>06-them.c</code>, then change <code>slew_limit</code>'s step from <code>400.0</code> to <code>200.0</code> mV and observe how steps 7–12 ramp more gently at <code>+200.0 mV</code> per cycle (reaching <code>1244.5 mV</code> at step 12 while <code>target_mV</code> stays <code>2209.3 mV</code>, taking extra cycles to catch up to steady state).</li>
<li>Wire and run the Wokwi UNO sketch (Simulator A) to test spike rejection, hysteresis and the EEPROM A/B save flow (verify A/B recovery on your laptop with <code>03b-loi-giai.c</code> if your Wokwi session does not preserve EEPROM across Reset), and test the <code>490 Hz → 31.37 kHz</code> ripple drop in Falstad (Simulator B).</li>
</ol>
<p><strong>Done when:</strong> all four challenges print <code>16/16</code>, <code>14/14</code>, <code>17/17</code>, <code>15/15 XANH</code>; <code>05-mau-moc</code> prints all four sections A–D; <code>06-them</code> outputs a valid JSON line with <code>"calib_ok":1</code>; and you have a screenshot from Wokwi or Falstad saved in your Milestone 8 repo.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">bin-centre reconstruction</span><span class="v">Converting an ADC code back to voltage via <code>(code + 0.5) × Vref / 2^N</code> so quantisation error is symmetric (±0.5 LSB).</span></div>
  <div class="kv"><span class="k">aliasing</span><span class="v">High-frequency interference folding down into a fake low frequency when <code>f_s ≤ 2 · f_max</code>; must be prevented before sampling.</span></div>
  <div class="kv"><span class="k">fixed-point EMA</span><span class="v">An exponential filter whose internal state is scaled by <code>2^shift</code>, eliminating integer truncation dead-zones without needing an FPU.</span></div>
  <div class="kv"><span class="k">hysteresis</span><span class="v">Using separate turn-on and turn-off thresholds so sensor jitter near a boundary cannot chatter a relay.</span></div>
  <div class="kv"><span class="k">power-loss tearing</span><span class="v">A half-written EEPROM record caused by power loss mid-write; defeated with CRC-16 and alternating A/B slots.</span></div>
  <div class="kv"><span class="k">Range Guard</span><span class="v">Physical plausibility checks on calibration constants that reject absurd or malicious settings even when their CRC matches.</span></div>
  <div class="kv"><span class="k">exact RC ripple</span><span class="v">Steady-state peak-to-peak voltage swing of a PWM+RC filter computed from exponential charging/discharging, valid even when <code>τ &lt; T</code>.</span></div>
  <div class="kv"><span class="k">slew-rate limiter</span><span class="v">A firmware cap on how fast an analog output command may change per cycle, protecting actuators from sudden jumps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An analog pipeline is only as accurate as its weakest stage: a sagging <code>Vref</code> or aliased <code>50 Hz</code> hum corrupts data before your C code ever sees it.</li>
<li>Combine <code>Median-5</code> (spike killer on a stack copy, never in-place) with a fixed-point <code>EMA</code> (scaled by <code>2^shift</code>) and <code>hysteresis</code> to turn noisy sensors into calm, chatter-free decisions.</li>
<li>Two-point integer scaling in <code>int64_t</code> delivers floating-point precision on 8-bit MCUs for both positive and negative slopes; protect stored constants with CRC-16, a Range Guard and A/B slots.</li>
<li>For PWM + RC analog outputs, raising <code>f_PWM</code> reduces ripple without slowing response, <code>R_filt ≥ 1 kΩ</code> protects the GPIO pin, an op-amp buffer prevents signal loads from dragging voltage down, and power/inductive loads (fans, motors, relay coils) require <code>GPIO → resistor → MOSFET/transistor → load</code> plus a flyback diode and common GND.</li>
<li>Always clamp analog output commands before casting to <code>uint8_t</code> and add a slew-rate limiter to guard physical actuators.</li>
<li>Write signal-processing logic as hardware-independent C functions tested RED → GREEN on your laptop first, then reuse the exact same functions inside your microcontroller sketch.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810)</span><span class="lc-sub">Original reference for the 10-bit SAR ADC, internal 1.1 V bandgap channel, 100,000-cycle EEPROM and 40 mA pin Absolute Maximum Ratings.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF Programming Guide (ESP32)</span><span class="lc-sub">Official guide covering ADC1 vs ADC2 Wi-Fi limits, eFuse ADC calibration, NVS storage, LEDC PWM and the original ESP32 DAC peripheral.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to wire potentiometers, buttons and LEDs and inspect Serial Monitor output in the browser without physical hardware.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter mission page</span><span class="lc-sub">Why unit conventions, calibration scaling and range guards must be explicit and tested in embedded software.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 Inquiry Board report</span><span class="lc-sub">The classic numeric-overflow failure reminding firmware engineers to clamp and check widths before casting values to narrow integers.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · Lab + Mốc dự án 8</span>
<h2>Dựng trọn đường ống tín hiệu tương tự bằng mã C chạy thật — từ ADC và lọc số tới hiệu chuẩn hai điểm, EEPROM an toàn và ngõ ra DAC/PWM — rồi áp vào dự án của bạn</h2>
<p class="lead">Bốn thử thách viết hàm C có sẵn bộ kiểm thử tự động (chạy ĐỎ trước, sửa tới khi XANH) nối liền cả chương 8: lượng tử hoá ADC, điện áp tham chiếu Vref, định lý Nyquist và bảng tra LUT ESP32 (bài 8.1); trung bình trượt SMA đệm vòng, EMA dấu phẩy tĩnh, Median-5 và trễ vòng lặp hysteresis (8.2); hiệu chuẩn hai điểm bằng số nguyên và EEPROM hai khe A/B có CRC-16 chống mất điện (8.3); cùng kẹp biên DAC 8-bit, gợn sóng PWM + lọc RC chính xác, sụt áp do tải và dòng đỉnh chân GPIO (8.4). Sau đó bạn hoàn thiện Mốc dự án 8: hồ sơ đường ống tương tự có kiểm chứng cho đúng đề tài của mình.</p>
<p>Ở môn IOT102, bạn đã từng gọi <code>analogRead(A0)</code> rồi chia cho <code>1023</code> (↪ Đã học ở IOT102 5.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">analogRead, ADC &amp; ngõ ra PWM</a>), lấy trung bình 10 mẫu trong mảng vòng (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">IOT102 5.4 — Làm mượt tín hiệu</a>), đọc cảm biến nhiệt độ LM35 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">IOT102 6.4 — LM35</a>) và lưu ngưỡng bằng <code>EEPROM.put()</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1 — EEPROM</a>). Mấy bài đó giúp bạn có con số chạy trên màn hình rất nhanh, nhưng lại để ngỏ bốn chiếc bẫy âm thầm chờ tới lúc lắp mạch thật mới nổ. Chương 8 đã mổ xẻ phần vật lý và phần silic bên dưới từng khâu; bài lab này ghép cả bốn khâu thành mã C kiểm thử được ngay trên máy tính — đúng quy trình đội firmware (phần mềm nhúng) ngoài công ty dùng để kiểm tra thuật toán xử lý tín hiệu trước khi nạp xuống mạch.</p>

<h3>🎯 Bối cảnh: một nhóm sinh viên làm buồng ươm cây mini và dính liền bốn lỗi tương tự</h3>
<p>Tình huống giả định để học (không phải chuyện của một nhóm cụ thể nào). Một nhóm sinh viên FPTU làm <strong>buồng ươm cây mini</strong> trên bộ KIT Arduino UNO mượn ở thư viện (và dự định nâng lên ESP32 để đẩy dữ liệu về dashboard Node.js + PostgreSQL giống <code>cuongthai.com</code>). Mạch đọc cảm biến nhiệt độ tương tự ở chân <code>A0</code>, điều khiển relay quạt tản nhiệt và bóng sưởi (luôn qua tầng lái MOSFET hoặc transistor — tuyệt đối không đấu động cơ hay cuộn hút relay thẳng vào chân vi điều khiển), đồng thời xuất điện áp tương tự 0–5 V mượt qua PWM + bộ lọc RC để cấp cho ngõ vào điều tốc của bộ lái quạt. Vừa đặt lên bàn thử, cả bốn lỗi kinh điển của chương 8 cùng xuất hiện:</p>
<ol>
<li><strong>Nhiệt độ nhảy vọt vô cớ (bài 8.1):</strong> hễ quạt tản nhiệt bật lên, nguồn USB laptop sụt từ <code>5,00 V</code> xuống <code>4,60 V</code>. Vì UNO đang dùng <code>AVCC</code> làm điện áp tham chiếu (reference voltage / Vref), số đọc LM35 lập tức nhảy vọt dù trong buồng chẳng hề nóng thêm. Tệ hơn, vòng lặp lấy mẫu ở <code>48 Hz</code> làm nhiễu điện lưới <code>50 Hz</code> gập xuống thành sóng trôi chậm <code>2 Hz</code> trông y như luồng gió thật.</li>
<li><strong>Gai xung, vùng chết và relay kêu lạch cạch (bài 8.2):</strong> chổi than quạt bắn ra những gai xung ADC vọt lên tận <code>980</code>. Trung bình trượt thường bị mỗi gai kéo vọt lên; bộ lọc EMA (Exponential Moving Average — trung bình trượt hàm mũ) viết bằng số nguyên ngây thơ (<code>y += (x - y) / 8</code>) thì kẹt cứng trong vùng chết cắt cụt, mãi không chạm đích; còn so nhiệt độ với một ngưỡng duy nhất khiến relay đóng ngắt lạch cạch quanh mốc <code>30,0 °C</code>.</li>
<li><strong>Lệch khi hiệu chuẩn một điểm và EEPROM bị xé đôi (bài 8.3):</strong> chỉ bù lệch ở nhiệt độ phòng (<code>25 °C</code>) xong mang lên <code>45 °C</code> vẫn sai gần <code>2 °C</code> vì độ dốc (hệ số khuếch đại — gain) chưa hề được hiệu chuẩn. Nặng hơn, có bạn rút nhầm dây USB đúng lúc <code>EEPROM.put()</code> đang ghi bản hiệu chuẩn mới, làm cấu trúc dữ liệu bị xé ngang nửa chừng — byte đánh dấu (magic byte) vẫn còn nguyên nên lần khởi động sau chip nạp luôn bộ số hỏng và báo nhiệt độ loạn xạ.</li>
<li><strong>Gợn sóng khủng, tải kéo sụt áp và quạt quay hết ga vì tràn số (bài 8.4):</strong> cắm thẳng chân PWM mặc định <code>490 Hz</code> vào bộ lọc RC nhỏ tạo ra gợn sóng hàng vôn thay vì điện áp phẳng; nối tải <code>10 kΩ</code> ngay sau điện trở lọc <code>10 kΩ</code> làm điện áp rơi mất một nửa; còn ép kiểu thẳng một lệnh hơi âm sang <code>uint8_t</code> khiến số quấn ngược lên <code>245</code>, thổi quạt gần hết công suất đúng lúc cần tắt.</li>
</ol>
<p>Mỗi triệu chứng trên đều có lời giải gọn và tính được bằng số từ bài 8.1 tới 8.4. Bốn thử thách dưới đây tách riêng từng chặng để bạn tự tay viết hàm C, chạy bộ kiểm thử tự động trên máy tính, và nhìn từng dòng đỏ chuyển sang xanh.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử thách 1</span><span class="lz-t">ADC, Vref &amp; Nyquist</span><span class="lz-d">Bài 8.1: 1 LSB, khôi phục tâm bậc, Secret Voltmeter, gập tần aliasing, tần số cắt RC chống gập tần, bảng tra LUT ESP32.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 2</span><span class="lz-t">Lọc số &amp; Hysteresis</span><span class="lz-d">Bài 8.2: SMA đệm vòng O(1), EMA dấu phẩy tĩnh, Median-5 sắp xếp trên bản sao stack, trễ vòng lặp chống rung relay.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 3</span><span class="lz-t">Hiệu chuẩn &amp; EEPROM</span><span class="lz-d">Bài 8.3: Hiệu chuẩn 2 điểm dùng int64_t, CRC-16/CCITT-FALSE, hàng rào biên Range Guard, phục hồi 2 khe A/B.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 4</span><span class="lz-t">DAC &amp; PWM + lọc RC</span><span class="lz-d">Bài 8.4: Kẹp biên DAC 8-bit, công thức hàm mũ gợn sóng RC chính xác, thời gian ổn định t99, sụt áp tải, dòng đỉnh GPIO.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cảm biến vật lý &amp; lọc RC đầu vào</span><span class="lz-v">Điện áp từ cảm biến đi qua mạch lọc thông thấp RC chống gập tần (trở kháng R ≤ 10 kΩ) trước khi chạm chân ADC.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · ADC xấp xỉ liên tiếp &amp; Vref (8.1)</span><span class="lz-v">Tụ giữ mẫu (sample-and-hold) chụp điện áp; bộ lượng tử hoá đối chiếu với Vref (AVCC hoặc 1,1 V nội) thành mã số 10-bit hoặc 12-bit.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Bộ lọc số (8.2)</span><span class="lz-v">Median-5 gạt bỏ gai xung đột biến mà không làm hỏng đệm vòng; EMA dấu phẩy tĩnh dập nhiễu nền không cần bộ xử lý số thực FPU.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Hiệu chuẩn &amp; lưu bền vững (8.3)</span><span class="lz-v">Công thức hai điểm số nguyên đổi mã ADC sang đơn vị vật lý 0,01; hai khe EEPROM A/B kèm CRC-16 sống sót qua cúp điện đột ngột.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Ngõ ra điều khiển tương tự (8.4)</span><span class="lz-v">Trễ vòng lặp (hysteresis) chặn relay kêu lạch cạch; mã DAC đã kẹp biên hoặc PWM tần số cao qua lọc RC có đệm tạo điện áp phẳng.</span></div>
</div>

<p>Hình minh hoạ bàn thực hành phía trên mô phỏng nguyên mẫu buồng ươm cây: bo vi điều khiển nối dây gọn sang breadboard gắn chiết áp (đóng vai cảm biến), hai nút bấm (bơm gai xung và lưu hiệu chuẩn), mạch lọc RC và đèn LED báo trạng thái. Khi mạch trên bàn bị trôi số hay rung giật, đoán mò rất mất thời gian — một mô hình C có kiểm thử tự động sẽ chỉ ra trong vài giây đúng tầng nào đang hỏng. Nếu ảnh chưa hiển thị, mọi thông tin đã có đủ trong các sơ đồ và bảng bên dưới.</p>

<h3>🛠 Chuẩn bị và cách làm: chạy ĐỎ trước, sửa từng hàm tới khi XANH</h3>
<p>Cả bốn thử thách, ví dụ mẫu mốc dự án và thử thách thêm đều chạy ngay trên máy tính của bạn (macOS, Linux hoặc Windows qua WSL/MinGW) bằng trình biên dịch C11 tiêu chuẩn — chưa cần mua phần cứng. Tạo thư mục <code>chay/emb-8-5-lab/</code>, lưu các tệp mã khởi đầu (<code>01-khoi-dau.c</code> … <code>04-khoi-dau.c</code>) rồi biên dịch kèm bật cảnh báo tối đa:</p>
<pre><code class="language-bash">mkdir -p chay/emb-8-5-lab
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-5-lab/01-khoi-dau chay/emb-8-5-lab/01-khoi-dau.c -lm
./chay/emb-8-5-lab/01-khoi-dau

# Sau khi gộp lời giải 4 thử thách vào lab8.h:
cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-5-lab/05-mau-moc chay/emb-8-5-lab/05-mau-moc.c -lm
./chay/emb-8-5-lab/05-mau-moc</code></pre>
<p>Cờ <code>-lm</code> liên kết thư viện toán học (<code>fabs</code>, <code>floor</code>, <code>exp</code>, <code>log</code>). Hãy làm đúng quy trình chuyên nghiệp <strong>Đỏ → Xanh (Red → Green)</strong>: chạy nguyên bản mã khởi đầu trước để thấy chữ <code>DO</code> (chứng minh bộ kiểm thử thực sự bắt được lỗi), rồi hoàn thiện từng hàm một cho tới khi mọi dòng đều hiện <code>XANH</code>. Năm cú pháp C dùng xuyên suốt bài lab (giải thích nhanh trong 2 dòng mỗi mục):</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>int64_t</code> (số nguyên có dấu 64-bit)</span><span class="v">Dùng trong <code>two_point_apply_c100</code> để tích <code>(raw - x1) * (y2 - y1)</code> không bao giờ tràn 32-bit, kể cả với cảm biến 24-bit như HX711.</span></div>
  <div class="kv"><span class="k"><code>const Type *ptr</code> (con trỏ chỉ đọc)</span><span class="v">Truyền địa chỉ struct hoặc bảng tra vào hàm mà không phải sao chép byte, đồng thời báo trình biên dịch cấm hàm sửa dữ liệu gốc.</span></div>
  <div class="kv"><span class="k"><code>offsetof(Struct, field)</code> (độ lệch byte)</span><span class="v">Trả về vị trí byte chính xác của trường <code>field</code> tính từ đầu <code>Struct</code> (trong <code>&lt;stddef.h&gt;</code>); dùng để biết có bao nhiêu byte đứng trước <code>crc16</code>.</span></div>
  <div class="kv"><span class="k"><code>&amp; (SMA_N - 1)</code> (quay vòng luỹ thừa 2)</span><span class="v">Khi <code>SMA_N = 8</code>, phép <code>(idx + 1) &amp; 7</code> quay <code>7 → 0</code> chỉ trong một lệnh thao tác bit, thay vì gọi chia phần mềm chậm chạp trên AVR 8-bit.</span></div>
  <div class="kv"><span class="k">Macro <code>CHECK</code> / <code>CHECKF</code></span><span class="v">Macro kiểm thử in <code>XANH</code> hoặc <code>DO</code> cho từng trường hợp; <code>CHECKF</code> so sánh số thực trong phạm vi sai số cho phép <code>tol</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Thấy vài dòng đã XANH sẵn ở mã khởi đầu, chắc hàm đó chạy đúng rồi!"</strong> Nhìn kỹ output khởi đầu bên dưới: một hàm rỗng trả về <code>0</code> hoặc <code>'D'</code> sẽ vô tình vượt qua những trường hợp biên có đáp án cũng là <code>0</code> hoặc <code>'D'</code> (như <code>secret_voltmeter_mv(0, …) == 0</code>, <code>alias_freq_hz(50, 50) == 0</code>, hay từ chối khe EEPROM hỏng). Đó là chuyện bình thường của bộ test — và cũng là lý do mọi hàm đều có các ca khác 0 BẮT BUỘC phải bắt đầu bằng ĐỎ. Khi tự viết test cho đồ án, hãy luôn kiểm tra xem hàm rỗng có bị đánh trượt hay không.</p></div>

<h3>1️⃣ Thử thách 1 — Lượng tử hoá ADC, Vref, gập tần Nyquist &amp; LUT ESP32 (Bài 8.1)</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>, bạn đã thấy bộ chuyển đổi tương tự sang số ADC N-bit giống một chiếc cầu thang gồm <code>2^N</code> bậc bằng nhau, mỗi bậc rộng <code>1 LSB = Vref / 2^N</code> (LSB = Least Significant Bit, bit có trọng số nhỏ nhất). Vì phần cứng gom trọn một khoảng điện áp vào một mã nguyên, cách khôi phục điện áp tại <strong>tâm bậc (bin centre)</strong> <code>(code + 0,5) × Vref / 2^N</code> giúp sai số lượng tử hoá cực đại đối xứng chỉ còn <code>±0,5 LSB</code>. Khi đo cảm biến <em>tuyệt đối (absolute)</em> như LM35 (<code>10 mV/°C</code>) trên Arduino UNO, nguồn USB tụt áp giống như chiếc thước dây cao su bị co giãn: đổi sang điện áp tham chiếu nội <code>1,1 V</code> (bandgap) sẽ cố định lại thang đo, hoặc dùng mẹo <strong>Secret Voltmeter</strong> (vôn kế bí mật — đọc kênh nội <code>MUX = 1110</code> trên nền <code>AVCC</code>) để tính ngược <code>VCC = V_bg × 2^N / raw_bg</code> mà không cần thêm bất kỳ điện trở ngoài nào (lưu ý datasheet ghi điện áp bandgap nội nằm trong khoảng <code>1,0–1,2 V</code>, ±10%, nên mẹo này bắt độ sụt nguồn tương đối rất chuẩn ngay lập tức, còn muốn đo tuyệt đối chính xác thì cần đo <code>V_bg</code> thật của bo một lần bằng đồng hồ vạn năng rồi lưu vào EEPROM).</p>
<p>Về mặt thời gian, lấy mẫu chậm hơn hai lần tần số lớn nhất của tín hiệu (<code>f_s ≤ 2 · f_max</code>) khiến nhiễu tần số cao bị gập xuống thành một sóng giả tần số thấp <code>f_alias = |f_in − round(f_in / f_s) · f_s|</code> — y như bánh xe ô tô quay ngược trên camera. Không một bộ lọc phần mềm nào ở bài 8.2 cứu được tín hiệu đã bị <strong>gập tần (aliasing)</strong>; bạn phải chặn trước chân ADC bằng mạch lọc thông thấp RC chống gập tần (anti-aliasing) có tần số cắt <code>f_c = 1 / (2πRC)</code>. Cuối cùng, trên ESP32 bản chuẩn (WROOM-32), ADC 12-bit bị phi tuyến ở gần 0 V và gần mức đỉnh, nên firmware phải dùng hiệu chuẩn nhà máy eFuse hoặc nội suy tuyến tính từng đoạn qua <strong>bảng tra (lookup table / LUT)</strong>.</p>
<p><strong>Yêu cầu</strong> — hoàn thiện 6 hàm trong <code>chay/emb-8-5-lab/01-khoi-dau.c</code>:</p>
<ol>
<li><code>adc_lsb_mv</code> và <code>adc_code_to_mv_center</code>: độ rộng 1 bậc lượng tử hoá và khôi phục điện áp tại tâm bậc.</li>
<li><code>secret_voltmeter_mv</code>: tính ngược điện áp nguồn <code>VCC</code> từ mã kênh bandgap nội; trả về <code>0.0</code> an toàn nếu <code>raw_bg == 0</code>.</li>
<li><code>alias_freq_hz</code> và <code>rc_cutoff_hz</code>: tần số bị gập nằm trong <code>[0, f_s/2]</code> và tần số cắt -3 dB của bộ lọc RC.</li>
<li><code>esp32_lut_mv</code>: nội suy tuyến tính từng đoạn trên bảng tra tăng dần, kẹp biên ở cả hai đầu.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/01-khoi-dau.c (trích 6 hàm cần hoàn thiện)
#define PI_VAL 3.14159265358979323846

// 1. Độ rộng 1 bước lượng tử hoá (mV): 1 LSB = vref_mv / 2^bits
double adc_lsb_mv(double vref_mv, int bits) {
  (void)vref_mv; (void)bits;
  return 0.0;   // chia vref_mv cho (double)(1u &lt;&lt; bits)
}

// 2. Khôi phục điện áp tâm bậc (mV): (code + 0.5) * vref_mv / 2^bits
double adc_code_to_mv_center(uint16_t code, double vref_mv, int bits) {
  (void)code; (void)vref_mv; (void)bits;
  return 0.0;   // dùng lại adc_lsb_mv(vref_mv, bits)
}

// 3. Secret Voltmeter: VCC = vbg_mv * 2^bits / raw_bg (trả 0.0 nếu raw_bg == 0)
double secret_voltmeter_mv(uint16_t raw_bg, double vbg_mv, int bits) {
  (void)raw_bg; (void)vbg_mv; (void)bits;
  return 0.0;   // kiểm tra tránh chia cho 0 trước
}

// 4. Tần số gập tần f_alias = |f_in - round(f_in / f_s) * f_s|, thuộc [0, f_s / 2]
double alias_freq_hz(double f_in, double f_s) {
  (void)f_in; (void)f_s;
  return 0.0;   // k = floor(f_in / f_s + 0.5); fabs(f_in - k * f_s)
}

// 5. Tần số cắt -3 dB của bộ lọc RC chống gập tần: f_c = 1 / (2 * pi * R * C)
double rc_cutoff_hz(double r_ohm, double c_farad) {
  (void)r_ohm; (void)c_farad;
  return 0.0;   // 1.0 / (2.0 * PI_VAL * r_ohm * c_farad)
}

// 6. Bù phi tuyến ADC ESP32 bằng bảng tra LUT (kẹp biên hai đầu)
double esp32_lut_mv(uint16_t raw, const uint16_t *lut_raw, const uint16_t *lut_mv, int n) {
  (void)raw; (void)lut_raw; (void)lut_mv; (void)n;
  return 0.0;   // tìm đoạn [i, i+1] bao quanh raw rồi nội suy tuyến tính
}</code></pre>
<div class="out">== Thu thach 1: ADC, Vref, Nyquist &amp; LUT ESP32 -- ma khoi dau ==
  DO    1 LSB UNO 10-bit @ 5000 mV (duoc 0.000, can 4.883)
  DO    1 LSB UNO 10-bit @ 1100 mV noi (duoc 0.000, can 1.074)
  DO    1 LSB ESP32 12-bit @ 3300 mV (duoc 0.000, can 0.806)
  DO    Tam bac raw=512 @ 5000 mV (10-bit) (duoc 0.000, can 2502.441)
  DO    Tam bac raw=251 @ 1100 mV (LM35 27 C) (duoc 0.000, can 270.166)
  DO    Secret Voltmeter raw=225 -&gt; ~5006 mV (duoc 0.000, can 5006.222)
…
KET QUA: 2/16 XANH -- con DO, sua tiep</div>
<p><strong>Bên trong chip:</strong> trên ATmega328P, chỉ có duy nhất một tụ giữ mẫu (sample-and-hold capacitor, khoảng 14 pF theo datasheet) nối qua bộ dồn kênh tương tự (analog multiplexer) tới chân được chọn bằng thanh ghi <code>ADMUX</code>. Nếu cảm biến hay cầu chia áp có trở kháng nguồn lớn hơn <code>10 kΩ</code>, tụ tí hon này không kịp nạp đầy trong cửa sổ 1,5 chu kỳ xung ADC, gây nhiễu xuyên kênh (channel crosstalk). Khi chuyển sang điện áp tham chiếu nội <code>1,1 V</code> (<code>REFS1:0 = 11</code>), bạn cũng cần bỏ qua lần đọc đầu tiên để tụ tham chiếu ổn định, và tắt bộ đệm ngõ vào số trên chân analog bằng thanh ghi <code>DIDR0</code> để giảm nhiễu chuyển mạch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia 1023 thay vì 1024 và cắm cảm biến vào ADC2 khi bật Wi-Fi trên ESP32.</strong> Datasheet ATmega328P định nghĩa kết quả chuyển đổi là <code>ADC = Vin × 1024 / Vref</code>: có đủ 1024 bậc rộng <code>Vref / 1024</code>, nên chia 1023 gây sai lệch hệ số trên toàn dải. Còn lúc nâng cấp buồng ươm lên ESP32, hãy nhớ <code>ADC2</code> dùng chung phần cứng với mạch Wi-Fi nên không đọc được khi Wi-Fi đang bật — luôn cắm cảm biến tương tự vào <code>ADC1</code> (<code>GPIO 32–39</code>) và tuyệt đối không cấp 5 V vào chân 3,3 V của ESP32.</p></div>

<h3>2️⃣ Thử thách 2 — Lọc số: SMA đệm vòng, EMA dấu phẩy tĩnh, Median-5 &amp; Hysteresis (Bài 8.2)</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>, bạn đã biết không có một bộ lọc nào trị được mọi kiểu nhiễu. <strong>Trung bình trượt (Simple Moving Average — SMA)</strong> trên bộ đệm vòng (circular buffer) chạy trong thời gian hằng số <code>O(1)</code> mỗi mẫu (trừ phần tử cũ nhất, cộng phần tử mới nhất), giảm nhiễu trắng theo quy luật <code>1 / √N</code>, và có thể triệt sạch sóng nhiễu điện lưới <code>50 Hz</code> nếu cửa sổ phủ đúng bội số của <code>20 ms</code> (ví dụ <code>N = 8</code> ở <code>400 Hz</code>). Tuy nhiên, trung bình lại đầu hàng trước gai xung điện: chỉ một mẫu <code>995</code> cũng kéo vọt kết quả trong suốt 8 mẫu tiếp theo.</p>
<p>Để diệt gai xung, bạn cần bộ lọc phi tuyến <strong>lọc trung vị (Median filter)</strong> — giống hội đồng giám khảo nhảy cầu Olympic gạch bỏ điểm cao nhất và thấp nhất trước khi chấm. Lọc trung vị 5 mẫu chịu được tới <code>2</code> gai xung liên tiếp mà không hề lay chuyển. Ghép tiếp nó với <strong>EMA dấu phẩy tĩnh (fixed-point EMA)</strong> nhân trạng thái nội lên <code>2^shift</code>: thay vì viết <code>y += (x - y) / 8</code> (bị kẹt vĩnh viễn cách đích 1–7 bước vì phép chia nguyên cắt cụt hiệu nhỏ về 0!), việc giữ biến tích luỹ đã phóng to <code>S = S − (S &gt;&gt; shift) + x</code> bảo toàn trọn phần lẻ chỉ bằng phép dịch bit và cộng — hoàn toàn không cần FPU (bộ xử lý số thực). Cuối cùng, bọc lệnh đóng ngắt relay trong <strong>trễ vòng lặp (hysteresis)</strong> (tách riêng ngưỡng bật và ngưỡng tắt) để dao động nhỏ còn sót lại không làm tiếp điểm relay kêu lạch cạch.</p>
<p><strong>Yêu cầu</strong> — hoàn thiện 4 hàm trong <code>chay/emb-8-5-lab/02-khoi-dau.c</code>:</p>
<ol>
<li><code>sma_update</code>: SMA 8 mẫu dùng <code>int32_t</code> (không bao giờ tràn <code>int16_t</code> kể cả với đầu vào 12-bit 4095), khởi động sạch bằng cách chia cho <code>f-&gt;count</code> để mẫu đầu không bị tụt về 0.</li>
<li><code>ema_fp_update</code>: EMA dấu phẩy tĩnh có cờ <code>init</code> (mẫu đầu đặt <code>state = x &lt;&lt; shift</code>) và làm tròn đầu ra <code>(state + (1 &lt;&lt; (shift - 1))) &gt;&gt; shift</code>.</li>
<li><code>median5_update</code>: ghi <code>x</code> vào bộ đệm vòng 5 ô, sao chép sang mảng tạm trên stack <code>tmp[5]</code>, sắp xếp chèn (insertion sort) trên <code>tmp</code> và trả về <code>tmp[n / 2]</code>.</li>
<li><code>hysteresis_step</code>: bật (<code>1</code>) khi <code>&gt;= high_th</code>, tắt (<code>0</code>) khi <code>&lt;= low_th</code>, giữ nguyên trạng thái hiện tại trong dải chết (deadband).</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/02-khoi-dau.c (trích 4 hàm cần hoàn thiện)
#define SMA_N 8

typedef struct { int32_t buf[SMA_N]; int32_t sum; int idx; int count; } SmaFilter;
typedef struct { int32_t state; int shift; int init; } EmaFp;
typedef struct { int32_t buf[5]; int idx; int count; } Median5;

// 1. SMA đệm vòng O(1) (khởi động sạch chia cho f-&gt;count; làm tròn gần nhất với số không âm)
int32_t sma_update(SmaFilter *f, int32_t x) {
  (void)f; (void)x;
  return 0;   // nếu count == SMA_N trừ buf[idx]; ghi x, cộng sum, quay vòng idx với &amp; (SMA_N - 1)
}

// 2. EMA dấu phẩy tĩnh nhân 2^shift (triệt vùng chết cắt cụt)
int32_t ema_fp_update(EmaFp *f, int32_t x) {
  (void)f; (void)x;
  return 0;   // mẫu đầu state = x &lt;&lt; shift; các mẫu sau state = state - (state &gt;&gt; shift) + x
}

// 3. Lọc trung vị 5 mẫu: TUYỆT ĐỐI KHÔNG sắp xếp trực tiếp f-&gt;buf!
int32_t median5_update(Median5 *f, int32_t x) {
  (void)f; (void)x;
  return 0;   // chép f-&gt;buf sang tmp[5] trên stack, sắp xếp chèn tmp, trả về tmp[n / 2]
}

// 4. Trễ vòng lặp relay: TẮT-&gt;BẬT khi value &gt;= high_th; BẬT-&gt;TẮT khi value &lt;= low_th
int hysteresis_step(int current_on, int32_t value, int32_t low_th, int32_t high_th) {
  (void)current_on; (void)value; (void)low_th; (void)high_th;
  return 0;   // hai nhánh rẽ theo current_on
}</code></pre>
<div class="out">== Thu thach 2: Loc so SMA, EMA, Median-5 &amp; Hysteresis -- ma khoi dau ==
  DO    SMA khoi dong sach mau 1: 500 (khong sut ve 62)
  DO    SMA khoi dong sach mau 2: trung binh 500 &amp; 508 = 504
  DO    SMA du 8 mau: (500*7 + 508)/8 = 501
  DO    SMA 12-bit max 4095 khong tran -&gt; 4095
  DO    EMA mau dau = 500 (khong bat dau tu 0)
  DO    EMA dau phay tinh cham dung dich 503 (khong ket vung chet)
…
KET QUA: 2/14 XANH -- con DO, sua tiep</div>
<p><strong>Bên trong chip:</strong> ATmega328P không có lệnh chia phần cứng lẫn bộ xử lý số thực FPU; một bước EMA kiểu <code>float</code> hay phép chia dư <code>%</code> phải gọi hàm thư viện phần mềm tốn nhiều chu kỳ CPU. Khi chọn <code>SMA_N = 8</code> (luỹ thừa của 2) và nhân EMA với <code>2^shift</code>, việc quay vòng chỉ số và chia trọng số rút gọn còn vài lệnh dịch bit và mặt nạ bit, chạy vèo qua trong vài chu kỳ trong khi chỉ chiếm vài chục byte trong 2 KB SRAM ít ỏi của UNO.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sắp xếp trực tiếp bộ đệm vòng (in-place sort) phá nát thứ tự thời gian!</strong> Nếu bạn sắp xếp thẳng <code>f-&gt;buf</code> trong <code>median5_update</code>, gai xung <code>995</code> sẽ bị đẩy ra ô cuối <code>buf[4]</code> thay vì nằm đúng vị trí lúc nó tới, khiến lượt ghi tiếp theo không còn ghi đè mẫu cũ nhất nữa — gai xung có thể kẹt lại trong bộ lọc lâu hơn 5 mẫu rất nhiều, thậm chí nằm lì mãi nếu mẫu mới cứ đè vào các ô nhỏ hơn. Để ý Thử thách 2 có hẳn ca kiểm tra xác nhận <code>995</code> đã hoàn toàn biến mất khỏi <code>med.buf</code> sau 3 mẫu sạch.</p></div>

<h3>3️⃣ Thử thách 3 — Hiệu chuẩn hai điểm số nguyên &amp; EEPROM hai khe A/B có CRC-16 (Bài 8.3)</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">bài 8.3</a>, bạn đã phân biệt rạch ròi <strong>độ chụm (precision)</strong> (các mũi tên tụ gọn một chỗ — do lọc số làm) với <strong>độ đúng (accuracy)</strong> (trúng tâm bia — do hiệu chuẩn làm). Một số đo đã lọc êm ru nhưng lệch hẳn <code>+1,5 °C</code> thì vẫn sai. Hiệu chuẩn một điểm chỉ bù lệch (offset) ở một mốc nhiệt độ, để nguyên sai số độ dốc (gain) trên dải rộng. <strong>Hiệu chuẩn hai điểm (two-point calibration)</strong> neo cả hai đầu dải làm việc: <code>y = y1 + (raw − x1) × (y2 − y1) / (x2 − x1)</code>. Đổi đơn vị sang phần trăm của đơn vị gốc (centi-độ, ví dụ <code>2550 = 25,50 °C</code>) và tính tử số bằng <code>int64_t</code> cho độ chính xác ngang số thực trên vi điều khiển 8-bit mà không cần FPU — đồng thời chuẩn hoá <code>dx &gt; 0</code> giúp xử lý gọn cả cảm biến độ dốc âm (như cảm biến độ ẩm đất điện dung có mã ADC giảm dần khi đất ướt hơn).</p>
<p>Lưu các hệ số đó vào bộ nhớ không bay hơi (non-volatile memory) lại có cái bẫy riêng: ghi mỗi byte vào EEPROM của ATmega328P tốn vài mili-giây, nên mất điện giữa lúc <code>EEPROM.put()</code> đang chạy sẽ gây <strong>xé dữ liệu khi mất điện (power-loss tearing)</strong> (byte đánh dấu cũ vẫn còn trong khi nửa sau bản ghi bị ghi dở). Cách giải quyết chuẩn công nghiệp ghép bốn lớp bảo vệ: cấu trúc <code>CalibRecord</code> cố định có mã kiểm tra <strong>CRC-16/CCITT-FALSE</strong> (đa thức <code>0x1021</code>, giá trị khởi tạo <code>0xFFFF</code>), một <strong>hàng rào biên (Range Guard)</strong> chặn các hệ số vô lý về mặt vật lý (như hai điểm hiệu chuẩn cách nhau dưới 20 LSB làm khuếch đại nhiễu cực mạnh, hoặc lệnh phá hoại), và <strong>hai khe A/B luân phiên</strong> kèm số thứ tự tăng dần <code>seq</code> để nếu mất điện làm xé Khe A, chip khởi động lại tự lùi về Khe B còn nguyên vẹn.</p>
<p><strong>Yêu cầu</strong> — hoàn thiện 4 hàm trong <code>chay/emb-8-5-lab/03-khoi-dau.c</code>:</p>
<ol>
<li><code>two_point_apply_c100</code>: quy đổi hai điểm bằng số nguyên <code>int64_t</code>, làm tròn gần nhất đối xứng cho cả độ dốc dương lẫn độ dốc âm, bảo vệ trường hợp <code>x1 == x2</code>.</li>
<li><code>crc16_ccitt</code>: CRC-16/CCITT-FALSE khớp đúng vector kiểm chuẩn công nghiệp <code>"123456789" → 0x29B1</code>.</li>
<li><code>calib_validate</code>: kiểm <code>magic == CALIB_MAGIC</code>, <code>version == 1</code>, <code>|x2 - x1| &gt;= 20</code>, cả <code>y1_c100</code> lẫn <code>y2_c100</code> nằm trong <code>[-5000, 15000]</code>, và CRC khớp trên đúng <code>offsetof(CalibRecord, crc16)</code> byte.</li>
<li><code>calib_select_slot</code>: chọn khe hợp lệ có <code>seq</code> lớn hơn (hoà chọn <code>'A'</code>), hoặc lùi về khe duy nhất còn sống, hoặc trả <code>'D'</code> (mặc định xuất xưởng) khi cả hai khe đều hỏng/trắng.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/03-khoi-dau.c (trích struct và 4 hàm cần hoàn thiện)
#define CALIB_MAGIC 0x43414C38u  /* "CAL8" */

typedef struct {
  uint32_t magic;      /* 0..3   */
  uint16_t version;    /* 4..5   */
  uint16_t flags;      /* 6..7   */
  uint32_t seq;        /* 8..11  */
  int32_t  x1;         /* 12..15 */
  int32_t  y1_c100;    /* 16..19 (đơn vị 0,01, vd 2500 = 25,00) */
  int32_t  x2;         /* 20..23 */
  int32_t  y2_c100;    /* 24..27 */
  uint16_t crc16;      /* 28..29 */
  uint16_t pad;        /* 30..31 */
} CalibRecord;

// 1. Hiệu chuẩn 2 điểm số nguyên (đơn vị 0,01, chống tràn int64_t, hỗ trợ độ dốc âm)
int32_t two_point_apply_c100(int32_t raw, int32_t x1, int32_t y1_c100, int32_t x2, int32_t y2_c100) {
  (void)raw; (void)x1; (void)y1_c100; (void)x2; (void)y2_c100;
  return 0;   // chuẩn hoá dx &gt; 0 để làm tròn đúng cả khi độ dốc âm
}

// 2. CRC-16/CCITT-FALSE: khởi tạo 0xFFFF, đa thức 0x1021
uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  (void)data; (void)len;
  return 0;   // XOR từng byte vào byte cao của crc, dịch 8 bit với đa thức 0x1021
}

// 3. Kiểm tra bản ghi: magic, version==1, |x2-x1|&gt;=20, y trong [-5000..15000], và khớp CRC-16
int calib_validate(const CalibRecord *r) {
  (void)r;
  return 0;   // Hàng rào biên + crc16_ccitt(r, offsetof(CalibRecord, crc16))
}

// 4. Chọn khe EEPROM tốt nhất: 'A', 'B', hoặc 'D' (mặc định xuất xưởng)
char calib_select_slot(const CalibRecord *slot_a, const CalibRecord *slot_b) {
  (void)slot_a; (void)slot_b;
  return 'D'; // kiểm hợp lệ cả hai khe, chọn khe hợp lệ có seq lớn hơn
}</code></pre>
<div class="out">== Thu thach 3: Hieu chuan 2 diem &amp; EEPROM A/B + CRC-16 -- ma khoi dau ==
  XANH  2 diem xuoi: raw=100 -&gt; 0.00 C (0)
  DO    2 diem xuoi: raw=900 -&gt; 80.00 C (8000)
  DO    2 diem xuoi: raw=355 -&gt; 25.50 C (2550)
  DO    Lam tron gan nhat: 100/3 -&gt; 33
  DO    Lam tron gan nhat: 200/3 -&gt; 67
…
KET QUA: 5/17 XANH -- con DO, sua tiep</div>
<p><strong>Bên trong chip:</strong> trên ATmega328P, từng ô nhớ EEPROM giữ điện tích trên transistor cổng nổi (floating-gate transistor) có độ bền danh định <code>100.000</code> chu kỳ ghi/xoá mỗi byte (datasheet ATmega328P), điều khiển qua các thanh ghi <code>EEARH/EEARL</code>, <code>EEDR</code> và <code>EECR</code>. Lưu ý rằng hàm <code>EEPROM.put()</code> của Arduino bên dưới gọi <code>EEPROM.update()</code> nên chỉ ghi những byte thực sự khác với dữ liệu đang lưu; mối nguy thật sự khi gọi nó trong <code>loop()</code> nằm ở dữ liệu thay đổi ở từng chu kỳ (như giá trị cảm biến đang đo hay bộ đếm <code>seq</code> tăng liên tục) — vừa làm treo vòng lặp vài mili-giây cho mỗi byte (mở rộng cửa sổ rủi ro xé dữ liệu khi mất điện), vừa đốt sạch giới hạn <code>100.000</code> chu kỳ chỉ sau vài phút. Chỉ gọi <code>EEPROM.put()</code> khi giá trị hiệu chuẩn thực sự thay đổi — kết hợp bật mạch phát hiện sụt nguồn BOD (Brown-Out Detection) và hai khe A/B — mới giữ thiết bị bền nhiều năm. Trên ESP32 không có EEPROM vật lý riêng: ESP-IDF cung cấp phân vùng NVS (Non-Volatile Storage) nằm trên Flash có sẵn CRC-32 và cân bằng hao mòn (wear levelling).</p>
<div class="callout warn"><p><strong>Sự cố thật: tàu NASA Mars Climate Orbiter (tháng 9/1999).</strong> Con tàu bị mất tích khi vào quỹ đạo sao Hoả vì một mô-đun phần mềm xuất xung lực đẩy theo đơn vị Anh (pound-force-seconds) trong khi mô-đun nhận lại tưởng là hệ mét (newton-seconds) — lệch hệ số khoảng <code>4,45×</code>. Bài học cho Thử thách 3: <strong>đơn vị và hệ số quy đổi là một phần của bản hợp đồng mã nguồn</strong>. Đặt tên biến ghi rõ đơn vị (<code>y1_c100</code>, <code>target_mv</code>) và dựng Hàng rào biên trong <code>calib_validate()</code> chặn đứng lỗi đơn vị lẫn lệnh hiệu chuẩn hỏng trước khi chúng âm thầm phá vòng điều khiển. Nguồn: trang sứ mệnh NASA Mars Climate Orbiter (link ở cuối bài).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — CRC-16 chỉ phát hiện hỏng dữ liệu ngẫu nhiên, KHÔNG chống được kẻ tấn công!</strong> Bất kỳ ai gửi được lệnh hiệu chuẩn giả qua Serial hay MQTT đều tự tính được CRC-16 hợp lệ cho bộ hệ số độc hại (chẳng hạn đặt độ dốc về 0 để làm mù báo động quá nhiệt của buồng ươm). Đó là lý do Thử thách 3 đặt thêm <strong>Hàng rào biên (Range Guard)</strong> ngay trong <code>calib_validate()</code>, và thiết bị có nối mạng phải xác thực lệnh cùng mã hoá TLS (xem chương 14).</p></div>

<h3>4️⃣ Thử thách 4 — Kẹp biên DAC 8-bit, gợn sóng PWM+RC chính xác, sụt áp tải &amp; dòng đỉnh GPIO (Bài 8.4)</h3>
<p>Ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">bài 8.4</a>, bạn đã thấy vì sao <code>analogWrite(9, 128)</code> KHÔNG phải điện áp một chiều <code>2,5 V</code> thật — nó là sóng vuông nhảy liên tục giữa 0 V và 5 V. Để tạo điện áp tương tự thật, bạn có hai đường: dùng bộ chuyển đổi số sang tương tự <strong>DAC</strong> phần cứng (như hai kênh DAC 8-bit <code>GPIO25</code>/<code>GPIO26</code> trên ESP32 bản gốc — lưu ý ESP32-S3 và ESP32-C3 KHÔNG có DAC nội) hoặc dùng <strong>PWM + bộ lọc thông thấp RC</strong>. Giống như rót từng gáo nước qua phễu vào bể chứa, điện trở và tụ điện san phẳng các xung vuông thành điện áp trung bình <code>V_avg = D × V_HIGH</code> kèm một chút <strong>gợn sóng (ripple)</strong> hình răng cưa nhỏ.</p>
<p>Khi thiết kế bộ lọc RC đó, có ba cái bẫy kỹ thuật rất hay dính: (1) dùng công thức xấp xỉ đơn giản <code>V_pp ≈ V_HIGH · D · (1 − D) / (f_PWM · R · C)</code> lúc hằng số thời gian <code>τ = R·C</code> nhỏ hơn chu kỳ PWM sẽ ra con số phi lý lớn hơn cả <code>V_HIGH</code> — trong khi nghiệm hàm mũ xác lập chính xác <code>V_pp = V_HIGH · (1 − a)(1 − b) / (1 − a·b)</code> (với <code>a = e^(−D·T/τ)</code>, <code>b = e^(−(1−D)·T/τ)</code>) đúng ở MỌI tần số; (2) mắc trực tiếp một tải trở kháng thấp <code>R_load</code> ngay sau điện trở lọc <code>R_filt</code> tạo thành cầu chia áp làm sụt điện áp trừ khi <code>R_load ≥ 100 · R_filt</code> hoặc có tầng đệm op-amp rail-to-rail (như <code>MCP6001</code>) cho tải mức tín hiệu; và (3) chọn <code>R_filt</code> quá nhỏ khiến tụ rỗng hút dòng xung đỉnh <code>I_peak = V_HIGH / R_filt</code> vượt quá giới hạn chân ATmega328P (<code>40 mA</code> giới hạn tuyệt đối tối đa — Absolute Maximum Ratings, <code>20 mA</code> mức khuyến nghị).</p>
<p><strong>Trực giác đằng sau <code>a</code> và <code>b</code>:</strong> trong mỗi chu kỳ PWM dài <code>T</code>, suốt pha BẬT (<code>D·T</code>) tụ nạp theo hàm mũ hướng về <code>V_HIGH</code>, còn suốt pha TẮT (<code>(1−D)·T</code>) tụ xả theo hàm mũ hướng về <code>0 V</code>. Hai hệ số <code>a = e^(−D·T/τ)</code> và <code>b = e^(−(1−D)·T/τ)</code> chính là tỉ lệ phần khoảng cách điện áp còn lại sau khi kết thúc mỗi pha. Khi <code>τ ≫ T</code>, công thức chính xác này tự rút gọn mượt mà về <code>V_HIGH · D · (1 − D) · T / τ</code> — tại duty <code>50%</code> chính là <code>V_HIGH · T / (4τ)</code>, khớp đúng mức <code>25,5 mVpp</code> trong output khởi đầu (<code>5000 mV</code>, <code>490,2 Hz</code>, <code>10 kΩ + 10 µF</code>).</p>
<p><strong>Yêu cầu</strong> — hoàn thiện 5 hàm trong <code>chay/emb-8-5-lab/04-khoi-dau.c</code>:</p>
<ol>
<li><code>dac8_mv_to_code</code>: đổi điện áp mục tiêu (mV) sang mã DAC 8-bit (<code>0..255</code>), kẹp biên chặt trong <code>[0, vdd_mv]</code> để lệnh âm hoặc vượt ngưỡng không bao giờ tràn vòng trong <code>uint8_t</code>.</li>
<li><code>pwm_rc_ripple_mv</code>: gợn sóng đỉnh-đỉnh chính xác (mVpp) theo công thức hàm mũ xác lập (trả <code>0.0</code> khi <code>duty &lt;= 0</code> hoặc <code>&gt;= 1</code>).</li>
<li><code>pwm_rc_settle99_ms</code>: thời gian ổn định (settling time) đạt 99% đích tính bằng mili-giây, <code>−ln(0,01) × R × C × 1000</code>.</li>
<li><code>rc_loaded_mv</code> và <code>gpio_cap_peak_ma</code>: điện áp thực tế khi nối tải và dòng xung đỉnh nạp tụ rỗng.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/04-khoi-dau.c (trích 5 hàm cần hoàn thiện)

// 1. Đổi điện áp mục tiêu (mV) sang mã DAC 8-bit (0..255), kẹp biên an toàn [0, vdd_mv]
uint8_t dac8_mv_to_code(double target_mv, double vdd_mv) {
  (void)target_mv; (void)vdd_mv;
  return 0;   // kẹp biên trước, rồi floor(val * 255.0 / vdd_mv + 0.5)
}

// 2. Gợn sóng đỉnh-đỉnh chính xác (mVpp) của PWM qua bộ lọc RC bậc 1:
//    Pha BẬT (D*T) tụ nạp về V_HIGH; pha TẮT ((1-D)*T) tụ xả về 0
//    a = exp(-duty*T/tau), b = exp(-(1-duty)*T/tau) = tỉ lệ khoảng cách điện áp còn lại sau mỗi pha
//    V_pp = v_high_mv * (1 - a) * (1 - b) / (1 - a * b)  (khi tau &gt;&gt; T ở 50% duty -&gt; V*T/(4*tau) ~ 25.5 mV)
double pwm_rc_ripple_mv(double v_high_mv, double duty, double f_pwm_hz, double r_ohm, double c_farad) {
  (void)v_high_mv; (void)duty; (void)f_pwm_hz; (void)r_ohm; (void)c_farad;
  return 0.0; // xử lý duty &lt;= 0 hoặc &gt;= 1 trước, rồi áp công thức chính xác
}

// 3. Thời gian ổn định 99% (ms): -ln(0.01) * R * C * 1000
double pwm_rc_settle99_ms(double r_ohm, double c_farad) {
  (void)r_ohm; (void)c_farad;
  return 0.0;
}

// 4. Điện áp đầu ra (mV) sau khi nối tải R_load phía sau điện trở lọc R_filt
double rc_loaded_mv(double v_open_mv, double r_filt_ohm, double r_load_ohm) {
  (void)v_open_mv; (void)r_filt_ohm; (void)r_load_ohm;
  return 0.0;
}

// 5. Dòng xung đỉnh (mA) khi chân GPIO nạp vào tụ đang rỗng qua R_filt
double gpio_cap_peak_ma(double v_high_v, double r_filt_ohm) {
  (void)v_high_v; (void)r_filt_ohm;
  return 0.0;
}</code></pre>
<div class="out">== Thu thach 4: DAC 8-bit, PWM + loc RC, gon song &amp; tai -- ma khoi dau ==
  DO    DAC ESP32 1650 mV @ 3300 mV -&gt; code 128
  DO    DAC ESP32 3300 mV -&gt; code 255
  XANH  DAC kep bien am -150 mV -&gt; 0 (khong tran)
  DO    DAC kep bien vuot 3500 mV -&gt; 255
  DO    Gon song UNO 490.2 Hz, 10k+10uF @ 50% (duoc 0.000, can 25.500)
…
KET QUA: 2/15 XANH -- con DO, sua tiep</div>
<p><strong>Bên trong chip:</strong> trên Arduino UNO (<code>16 MHz</code>), hàm <code>analogWrite()</code> mặc định cấu hình Timer1 (<code>D9</code>/<code>D10</code>) và Timer2 (<code>D3</code>/<code>D11</code>) ở chế độ <strong>phase-correct PWM</strong> 8-bit (đếm lên–xuống 510 nhịp/chu kỳ) với bộ chia tần (prescaler) <code>64</code>, cho ra <code>16 MHz / (64 × 510) = 490,2 Hz</code>. Giữ nguyên Timer0 để không phá <code>millis()</code> và hạ prescaler của Timer1/Timer2 xuống <code>N = 1</code>: ở chế độ phase-correct mặc định của <code>analogWrite()</code> bạn thu được <strong><code>31,37 kHz</code></strong> (<code>16 MHz / 510</code>), còn nếu chuyển thêm timer sang <strong>fast PWM</strong> 8-bit (256 nhịp/chu kỳ) thì đạt <strong><code>62,5 kHz</code></strong> (<code>16 MHz / 256</code>). Cả hai cách đều hạ gợn sóng từ 64× tới 127× MÀ KHÔNG hề làm chậm tốc độ đáp ứng. Song song đó, kẹp biên trước khi ép sang <code>uint8_t</code> ngăn đúng loại lỗi tràn khi đổi kiểu số từng làm nổ tên lửa <strong>Ariane 5 chuyến bay 501 (4/6/1996)</strong> (đổi số thực 64-bit sang số nguyên 16-bit bị tràn), còn bộ giới hạn tốc độ biến thiên (slew-rate limiter ở Thử thách thêm bên dưới) chặn các bước nhảy lệnh đột ngột — ví dụ kéo tốc độ quạt hay động cơ DC từ 0% vọt thẳng lên 100% trong một chu kỳ sẽ gây xung dòng khởi động lớn làm sụt áp đường nguồn (kích hoạt ngược lại lỗi trôi <code>Vref</code> ở Thử thách 1) và gây giật sốc cơ khí.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Không bao giờ đấu thẳng tụ điện, động cơ hay cuộn hút relay vào chân GPIO!</strong> Đúng khoảnh khắc chân bật từ 0 V lên 5 V, chiếc tụ đang rỗng hoạt động y như một mối chập thẳng xuống mass GND: chỉ cần điện trở nhỏ <code>50 Ω</code>, dòng đỉnh đã vọt lên <code>100 mA</code> — gấp 2,5 lần giới hạn tuyệt đối <code>40 mA</code> của ATmega328P — nên hãy giữ <code>R_filt ≥ 1 kΩ</code> (ở 5 V, <code>I_peak = 5 mA</code>). Đồng thời phải tách rạch ròi đệm tín hiệu với lái công suất: bộ đệm op-amp (như <code>MCP6001</code>) CHỈ dùng cho tải mức tín hiệu như chân ADC hay chân nhận lệnh trở kháng cao của mạch lái, tuyệt đối không cấp dòng chạy quạt hay cuộn dây relay. Với mọi động cơ, quạt hay cuộn hút relay, luôn tuân theo quy tắc lái: <code>GPIO → điện trở cổng/cực B → MOSFET hoặc transistor → cuộn dây hoặc động cơ</code>, mắc ngược cực một <strong>diode dập xung ngược (flyback diode)</strong> ngang cuộn dây cảm kháng và nối <strong>mass chung (common GND)</strong> giữa nguồn tải với vi điều khiển.</p></div>

<p>Hình bốn chặng phía trên tóm gọn trọn bộ những gì bốn thử thách vừa xây: sóng nhiễu có gai nhọn đi vào từ bên trái, lọc số làm dịu đường cong, hiệu chuẩn hai điểm khớp mọi điểm đo vào đúng vạch chuẩn vật lý, và bộ lọc RC biến xung PWM nhanh thành đường điện áp phẳng ở bên phải. Khi mạch trên bàn chạy sai, hãy đi theo đúng bản đồ chẩn đoán 5 bước này từ chân cảm biến tới cơ cấu chấp hành:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm nguồn &amp; Vref đầu tiên (8.1)</div><div class="lz-nsub">Đo VCC (hoặc chạy Secret Voltmeter). Nếu Vref tụt khi tải bật, mọi cảm biến tuyệt đối đều lệch cùng lúc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Soi tần số lấy mẫu &amp; lọc RC đầu vào (8.1)</div><div class="lz-nsub">Thấy sóng trôi chậm vô cớ? Kiểm tra xem nhiễu điện lưới 50 Hz có đang bị gập tần không; giữ trở kháng nguồn ≤ 10 kΩ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn bộ lọc đúng loại nhiễu (8.2)</div><div class="lz-nsub">Gai xung → Median-5 trước; nhiễu nền → EMA dấu phẩy tĩnh; relay kêu lạch cạch → dải chết hysteresis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm hiệu chuẩn &amp; toàn vẹn EEPROM (8.3)</div><div class="lz-nsub">Kiểm độ dốc bằng hai điểm cách xa (≥ 20 LSB); thử CRC-16 và khả năng lùi về khe B khi giả lập cúp điện.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm gợn sóng, tải &amp; kẹp biên ngõ ra (8.4)</div><div class="lz-nsub">Đối chiếu f_PWM với hằng số RC, kiểm xem tải có kéo sụt áp (cần đệm op-amp?) và kẹp biên mã trước khi ép kiểu.</div></div></div>
</div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Tự giải trước. Kẹt mới đọc Bậc 1, chưa ra mới xem Bậc 2, và chỉ xem Bậc 3 như cú hích cuối trước khi mở lời giải tham khảo.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — sát lời giải</th></tr></thead><tbody>
<tr><td>1 · ADC, Vref, Nyquist &amp; LUT</td><td><code>2^bits</code> viết là <code>(double)(1u &lt;&lt; bits)</code>. Gập tần là tìm bội số nguyên của <code>f_s</code> gần <code>f_in</code> nhất.</td><td>Kiểm <code>raw_bg == 0</code> trước khi chia. Trong <code>esp32_lut_mv</code>, kẹp dưới <code>lut_raw[0]</code> và trên <code>lut_raw[n-1]</code> trước khi duyệt đoạn.</td><td><code>k = floor(f_in / f_s + 0.5); fabs(f_in - k * f_s)</code> · <code>t = (double)(raw - lut_raw[i]) / (lut_raw[i+1] - lut_raw[i])</code>.</td></tr>
<tr><td>2 · SMA, EMA, Median &amp; Hysteresis</td><td>SMA chỉ trừ ô cũ nhất khi <code>count == SMA_N</code>. Median BẮT BUỘC chép sang mảng cục bộ <code>tmp[5]</code> trước.</td><td>Mẫu đầu EMA đặt <code>state = x &lt;&lt; shift</code>; các mẫu sau trừ <code>state &gt;&gt; shift</code> rồi cộng <code>x</code>. Làm tròn bằng cách cộng nửa bước trước khi dịch phải.</td><td><code>idx = (idx + 1) &amp; (SMA_N - 1)</code> · <code>(f-&gt;state + (1 &lt;&lt; (f-&gt;shift - 1))) &gt;&gt; f-&gt;shift</code> · <code>if (!current_on &amp;&amp; value &gt;= high_th) return 1;</code>.</td></tr>
<tr><td>3 · Hiệu chuẩn &amp; EEPROM A/B</td><td>Nâng hiệu lên <code>int64_t</code> để phép nhân không bao giờ tràn. Đổi dấu cả <code>dx</code> lẫn <code>num</code> mỗi khi <code>dx &lt; 0</code>.</td><td>CRC-16/CCITT-FALSE bắt đầu từ <code>0xFFFF</code>, XOR byte vào 8 bit cao rồi lặp 8 lần kiểm bit 15 (<code>0x8000</code>). Kiểm Range Guard TRƯỚC khi tin CRC.</td><td><code>q = (num &gt;= 0) ? (num + dx/2)/dx : (num - dx/2)/dx</code> · <code>crc = (crc &amp; 0x8000u) ? ((crc &lt;&lt; 1) ^ 0x1021u) : (crc &lt;&lt; 1)</code> · <code>offsetof(CalibRecord, crc16)</code>.</td></tr>
<tr><td>4 · DAC &amp; PWM + lọc RC</td><td>Kẹp <code>target_mv</code> trong <code>[0, vdd_mv]</code> trước khi nhân 255. Gợn sóng chính xác cần hai lệnh <code>exp()</code> cho đoạn bật và đoạn tắt.</td><td>Trong <code>pwm_rc_ripple_mv</code>, trả 0 khi <code>duty &lt;= 0</code> hoặc <code>&gt;= 1</code>; tính <code>T = 1/f_pwm</code> và <code>tau = R*C</code>.</td><td><code>a = exp(-duty*T/tau); b = exp(-(1-duty)*T/tau); v_high_mv * (1-a)*(1-b)/(1-a*b)</code> · <code>-log(0.01) * r_ohm * c_farad * 1000.0</code>.</td></tr>
</tbody></table>

<h3>📊 Rubric chấm điểm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; mentor hoặc bạn học cùng nhóm sẽ chấm theo đúng bảng tiêu chí này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: 16/16 XANH (1,0); giải thích được vì sao <code>50 Hz</code> lấy mẫu ở <code>48 Hz</code> biến thành <code>2 Hz</code> và vì sao lọc phần mềm không sửa được (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 2: 14/14 XANH (1,0); giải thích được vì sao sắp xếp trực tiếp <code>f-&gt;buf</code> làm hỏng Median-5 và EMA dấu phẩy tĩnh diệt vùng chết cắt cụt thế nào (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 3: 17/17 XANH (1,0); giải thích được lỗi xé dữ liệu khi mất điện, vì sao 2 khe A/B + CRC-16 sống sót, và vì sao có CRC-16 vẫn cần Hàng rào biên (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 4: 15/15 XANH (1,0); giải thích được vì sao tăng <code>f_PWM</code> lợi hơn tăng tụ <code>C</code> và vì sao <code>R_filt ≥ 1 kΩ</code> bảo vệ chân UNO (0,5)</td><td>1,5</td></tr>
<tr><td>🛠 Mốc dự án 8: ngân sách sai số ADC &amp; kế hoạch chống gập tần (0,75); lựa chọn bộ lọc + hysteresis có output chạy chứng minh (0,75); thiết kế hiệu chuẩn 2 điểm/LUT + EEPROM/NVS A/B &amp; CRC (1,0); tính kiểm ngõ ra tương tự hoặc PWM+RC (0,75); bằng chứng mô phỏng (ảnh/sketch Wokwi hoặc Falstad) + ≥ 8 bài test riêng cho đề tài chạy ĐỎ → XANH (0,75)</td><td>4,0</td></tr>
<tr><td><strong>Tổng cộng</strong></td><td><strong>10,0</strong></td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bên dưới là phần thân hàm hoàn chỉnh tương ứng các tệp <code>01b-loi-giai.c</code> tới <code>04b-loi-giai.c</code>, kèm nguyên văn output chạy thật trên máy này (16/16, 14/14, 17/17 và 15/15 XANH).</p>

<h4>Thử thách 1 — <code>01b-loi-giai.c</code></h4>
<pre><code class="language-c">double adc_lsb_mv(double vref_mv, int bits) {
  return vref_mv / (double)(1u &lt;&lt; bits);
}

double adc_code_to_mv_center(uint16_t code, double vref_mv, int bits) {
  return ((double)code + 0.5) * adc_lsb_mv(vref_mv, bits);
}

double secret_voltmeter_mv(uint16_t raw_bg, double vbg_mv, int bits) {
  if (raw_bg == 0) return 0.0;
  return vbg_mv * (double)(1u &lt;&lt; bits) / (double)raw_bg;
}

double alias_freq_hz(double f_in, double f_s) {
  double k = floor(f_in / f_s + 0.5);
  return fabs(f_in - k * f_s);
}

double rc_cutoff_hz(double r_ohm, double c_farad) {
  return 1.0 / (2.0 * PI_VAL * r_ohm * c_farad);
}

double esp32_lut_mv(uint16_t raw, const uint16_t *lut_raw, const uint16_t *lut_mv, int n) {
  if (n &lt;= 0) return 0.0;
  if (raw &lt;= lut_raw[0]) return (double)lut_mv[0];
  if (raw &gt;= lut_raw[n - 1]) return (double)lut_mv[n - 1];
  for (int i = 0; i &lt; n - 1; i++) {
    if (raw &lt;= lut_raw[i + 1]) {
      double t = (double)(raw - lut_raw[i]) / (double)(lut_raw[i + 1] - lut_raw[i]);
      return (double)lut_mv[i] + t * (double)(lut_mv[i + 1] - lut_mv[i]);
    }
  }
  return (double)lut_mv[n - 1];
}</code></pre>
<div class="out">== Thu thach 1: ADC, Vref, Nyquist &amp; LUT ESP32 -- loi giai ==
  XANH  1 LSB UNO 10-bit @ 5000 mV (duoc 4.883, can 4.883)
  XANH  1 LSB UNO 10-bit @ 1100 mV noi (duoc 1.074, can 1.074)
  XANH  1 LSB ESP32 12-bit @ 3300 mV (duoc 0.806, can 0.806)
  XANH  Tam bac raw=512 @ 5000 mV (10-bit) (duoc 2502.441, can 2502.441)
  XANH  Tam bac raw=251 @ 1100 mV (LM35 27 C) (duoc 270.166, can 270.166)
  XANH  Secret Voltmeter raw=225 -&gt; ~5006 mV (duoc 5006.222, can 5006.222)
  XANH  Secret Voltmeter USB tut raw=245 (duoc 4597.551, can 4597.551)
  XANH  Secret Voltmeter raw=0 an toan -&gt; 0 (duoc 0.000, can 0.000)
  XANH  Gap tan 50 Hz @ fs=48 Hz -&gt; 2 Hz (duoc 2.000, can 2.000)
  XANH  Gap tan 50 Hz @ fs=50 Hz -&gt; 0 Hz (DC) (duoc 0.000, can 0.000)
  XANH  Khong gap tan 15 Hz @ fs=100 Hz -&gt; 15 (duoc 15.000, can 15.000)
  XANH  RC 10 kOhm + 100 nF -&gt; fc=159.155 Hz (duoc 159.155, can 159.155)
  XANH  RC 10 kOhm + 1 uF -&gt; fc=15.915 Hz (duoc 15.915, can 15.915)
  XANH  ESP32 LUT raw=1150 -&gt; 1020.0 mV (duoc 1020.000, can 1020.000)
  XANH  ESP32 LUT raw=0 -&gt; kep day 100 mV (duoc 100.000, can 100.000)
  XANH  ESP32 LUT raw=4095 -&gt; kep dinh 3120 (duoc 3120.000, can 3120.000)
KET QUA: 16/16 XANH -- xong thu thach 1</div>
<p>Để ý hai dòng Secret Voltmeter: khi nguồn USB tụt làm kênh bandgap <code>1,10 V</code> đọc ra <code>245</code> thay vì <code>225</code>, firmware của bạn phát hiện ngay <code>VCC</code> vừa rơi từ <code>5006 mV</code> xuống <code>4598 mV</code> — không tốn lấy một điện trở ngoài nào. Tuy nhiên cần nhớ một điểm tinh tế từ datasheet ATmega328P: điện áp bandgap nội thực tế dao động giữa từng con chip trong khoảng <code>1,0–1,2 V</code> (±10%), nên hai con số trên đang giả định lý tưởng đúng <code>1,100 V</code>; Secret Voltmeter đo <em>độ sụt áp tương đối</em> rất chính xác ngay khi dùng, còn để đạt độ chính xác <code>VCC</code> <em>tuyệt đối</em> thì cần đo giá trị bandgap thật của từng bo một lần bằng đồng hồ vạn năng rồi lưu vào EEPROM — chính là cùng ý tưởng hiệu chuẩn một điểm/hai điểm ở Thử thách 3.</p>

<h4>Thử thách 2 — <code>02b-loi-giai.c</code></h4>
<pre><code class="language-c">int32_t sma_update(SmaFilter *f, int32_t x) {
  if (f-&gt;count == SMA_N) {
    f-&gt;sum -= f-&gt;buf[f-&gt;idx];
  } else {
    f-&gt;count++;
  }
  f-&gt;buf[f-&gt;idx] = x;
  f-&gt;sum += x;
  f-&gt;idx = (f-&gt;idx + 1) &amp; (SMA_N - 1);
  return (f-&gt;sum + f-&gt;count / 2) / f-&gt;count;
}

int32_t ema_fp_update(EmaFp *f, int32_t x) {
  if (!f-&gt;init) {
    f-&gt;state = x &lt;&lt; f-&gt;shift;
    f-&gt;init = 1;
  } else {
    f-&gt;state = f-&gt;state - (f-&gt;state &gt;&gt; f-&gt;shift) + x;
  }
  return (f-&gt;state + (1 &lt;&lt; (f-&gt;shift - 1))) &gt;&gt; f-&gt;shift;
}

int32_t median5_update(Median5 *f, int32_t x) {
  f-&gt;buf[f-&gt;idx] = x;
  f-&gt;idx = (f-&gt;idx + 1) % 5;
  if (f-&gt;count &lt; 5) f-&gt;count++;

  int32_t tmp[5];
  int n = f-&gt;count;
  for (int i = 0; i &lt; n; i++) tmp[i] = f-&gt;buf[i];
  for (int i = 1; i &lt; n; i++) {
    int32_t key = tmp[i];
    int j = i - 1;
    while (j &gt;= 0 &amp;&amp; tmp[j] &gt; key) {
      tmp[j + 1] = tmp[j];
      j--;
    }
    tmp[j + 1] = key;
  }
  return tmp[n / 2];
}

int hysteresis_step(int current_on, int32_t value, int32_t low_th, int32_t high_th) {
  if (!current_on &amp;&amp; value &gt;= high_th) return 1;
  if (current_on &amp;&amp; value &lt;= low_th) return 0;
  return current_on;
}</code></pre>
<div class="out">== Thu thach 2: Loc so SMA, EMA, Median-5 &amp; Hysteresis -- loi giai ==
  XANH  SMA khoi dong sach mau 1: 500 (khong sut ve 62)
  XANH  SMA khoi dong sach mau 2: trung binh 500 &amp; 508 = 504
  XANH  SMA du 8 mau: (500*7 + 508)/8 = 501
  XANH  SMA 12-bit max 4095 khong tran -&gt; 4095
  XANH  EMA mau dau = 500 (khong bat dau tu 0)
  XANH  EMA dau phay tinh cham dung dich 503 (khong ket vung chet)
  XANH  Median-5 diet gai 995 -&gt; trung vi = 501
  XANH  Median-5 khong sap xep in-place: gai 995 da bi day khoi bo dem vong
  XANH  Median-5 chiu duoc 2 gai lien tiep -&gt; van 502
  XANH  Chuoi Median-5 -&gt; EMA giu do lech &lt;= 2 du co gai 980 va 120
  XANH  Hysteresis tat, 2950 -&gt; van tat (0)
  XANH  Hysteresis tat, 3000 -&gt; bat (1)
  XANH  Hysteresis bat, 2900 -&gt; van bat (1)
  XANH  Hysteresis bat, 2800 -&gt; tat (0)
KET QUA: 14/14 XANH -- xong thu thach 2</div>
<p>Nhìn dòng số 10: khi chuỗi công nghiệp <code>Median-5 → EMA</code> hứng trọn cả một gai dương khổng lồ (<code>980</code>) lẫn một cú sụt âm sâu (<code>120</code>), đầu ra không hề lệch quá 2 bước so với mốc <code>500</code>.</p>

<h4>Thử thách 3 — <code>03b-loi-giai.c</code></h4>
<pre><code class="language-c">int32_t two_point_apply_c100(int32_t raw, int32_t x1, int32_t y1_c100, int32_t x2, int32_t y2_c100) {
  int64_t dx = (int64_t)x2 - (int64_t)x1;
  if (dx == 0) return y1_c100;
  int64_t num = ((int64_t)raw - (int64_t)x1) * ((int64_t)y2_c100 - (int64_t)y1_c100);
  if (dx &lt; 0) {
    dx = -dx;
    num = -num;
  }
  int64_t q = (num &gt;= 0) ? (num + dx / 2) / dx : (num - dx / 2) / dx;
  return (int32_t)((int64_t)y1_c100 + q);
}

uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFFu;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)data[i] &lt;&lt; 8;
    for (int b = 0; b &lt; 8; b++) {
      if (crc &amp; 0x8000u) crc = (uint16_t)((crc &lt;&lt; 1) ^ 0x1021u);
      else               crc = (uint16_t)(crc &lt;&lt; 1);
    }
  }
  return crc;
}

int calib_validate(const CalibRecord *r) {
  if (!r) return 0;
  if (r-&gt;magic != CALIB_MAGIC || r-&gt;version != 1u) return 0;
  int64_t span = (int64_t)r-&gt;x2 - (int64_t)r-&gt;x1;
  if (span &lt; 0) span = -span;
  if (span &lt; 20) return 0;
  if (r-&gt;y1_c100 &lt; -5000 || r-&gt;y1_c100 &gt; 15000) return 0;
  if (r-&gt;y2_c100 &lt; -5000 || r-&gt;y2_c100 &gt; 15000) return 0;
  uint16_t calc = crc16_ccitt((const uint8_t *)r, offsetof(CalibRecord, crc16));
  return calc == r-&gt;crc16 ? 1 : 0;
}

char calib_select_slot(const CalibRecord *slot_a, const CalibRecord *slot_b) {
  int ok_a = calib_validate(slot_a);
  int ok_b = calib_validate(slot_b);
  if (ok_a &amp;&amp; ok_b) return (slot_b-&gt;seq &gt; slot_a-&gt;seq) ? 'B' : 'A';
  if (ok_a) return 'A';
  if (ok_b) return 'B';
  return 'D';
}</code></pre>
<div class="out">== Thu thach 3: Hieu chuan 2 diem &amp; EEPROM A/B + CRC-16 -- loi giai ==
  XANH  2 diem xuoi: raw=100 -&gt; 0.00 C (0)
  XANH  2 diem xuoi: raw=900 -&gt; 80.00 C (8000)
  XANH  2 diem xuoi: raw=355 -&gt; 25.50 C (2550)
  XANH  Lam tron gan nhat: 100/3 -&gt; 33
  XANH  Lam tron gan nhat: 200/3 -&gt; 67
  XANH  Do doc am (am dat): raw=820 -&gt; 0.00%
  XANH  Do doc am (am dat): raw=570 -&gt; 50.00%
  XANH  Do doc am lam tron: raw=819 -&gt; 20
  XANH  Chong tran int64_t (khoang 24-bit)
  XANH  Bao ve x1 == x2 khong chia 0 -&gt; y1
  XANH  CRC-16/CCITT-FALSE("123456789") == 0x29B1
  XANH  Ban ghi hop le -&gt; calib_validate == 1
  XANH  Ca A (seq=3) &amp; B (seq=2) tot -&gt; chon A
  XANH  Khe A bi xe du lieu -&gt; CRC bat loi (0)
  XANH  Khe A hong, Khe B tot -&gt; lui ve B
  XANH  Range Guard chan 2 diem qua gan (&lt;20 LSB)
  XANH  Ca hai khe trang 0xFF -&gt; chon D (mac dinh)
KET QUA: 17/17 XANH -- xong thu thach 3</div>
<p>Ba dòng đáng chú ý nhất: <code>0x29B1</code> chứng minh hàm CRC-16 của bạn khớp từng bit với chuẩn CCITT-FALSE; giả lập xé byte 18 ở Khe A khiến <code>calib_select_slot</code> tự động lùi mượt về Khe B; và Hàng rào biên chặn đứng bộ hai điểm quá sát nhau kể cả khi CRC của nó được tính đúng.</p>

<h4>Thử thách 4 — <code>04b-loi-giai.c</code></h4>
<pre><code class="language-c">uint8_t dac8_mv_to_code(double target_mv, double vdd_mv) {
  if (vdd_mv &lt;= 0.0 || target_mv &lt;= 0.0) return 0u;
  if (target_mv &gt;= vdd_mv) return 255u;
  return (uint8_t)floor(target_mv * 255.0 / vdd_mv + 0.5);
}

double pwm_rc_ripple_mv(double v_high_mv, double duty, double f_pwm_hz, double r_ohm, double c_farad) {
  if (duty &lt;= 0.0 || duty &gt;= 1.0) return 0.0;
  double tau = r_ohm * c_farad;
  double period = 1.0 / f_pwm_hz;
  double a = exp(-duty * period / tau);
  double b = exp(-(1.0 - duty) * period / tau);
  return v_high_mv * (1.0 - a) * (1.0 - b) / (1.0 - a * b);
}

double pwm_rc_settle99_ms(double r_ohm, double c_farad) {
  return -log(0.01) * r_ohm * c_farad * 1000.0;
}

double rc_loaded_mv(double v_open_mv, double r_filt_ohm, double r_load_ohm) {
  return v_open_mv * r_load_ohm / (r_filt_ohm + r_load_ohm);
}

double gpio_cap_peak_ma(double v_high_v, double r_filt_ohm) {
  return (v_high_v / r_filt_ohm) * 1000.0;
}</code></pre>
<div class="out">== Thu thach 4: DAC 8-bit, PWM + loc RC, gon song &amp; tai -- loi giai ==
  XANH  DAC ESP32 1650 mV @ 3300 mV -&gt; code 128
  XANH  DAC ESP32 3300 mV -&gt; code 255
  XANH  DAC kep bien am -150 mV -&gt; 0 (khong tran)
  XANH  DAC kep bien vuot 3500 mV -&gt; 255
  XANH  Gon song UNO 490.2 Hz, 10k+10uF @ 50% (duoc 25.500, can 25.500)
  XANH  Gon song tai duty=0% -&gt; 0 mVpp (duoc 0.000, can 0.000)
  XANH  Gon song UNO 62.5 kHz, 10k+1uF @ 50% (duoc 2.000, can 2.000)
  XANH  Gon song tau &lt; T (4.7k+100nF @ 490.2 Hz) (duoc 3975.409, can 3975.409)
  XANH  Thoi gian on dinh t99 (10k + 1 uF) (duoc 46.052, can 46.052)
  XANH  Thoi gian on dinh t99 (4.7k + 100 nF) (duoc 2.164, can 2.164)
  XANH  Tai 10 kOhm sau loc 10 kOhm -&gt; sut 50% (duoc 1250.000, can 1250.000)
  XANH  Tai op-amp 10 MOhm sau loc 10 kOhm (duoc 2497.502, can 2497.502)
  XANH  Tai 1 MOhm (quy tac &gt;= 100*R) (duoc 2475.248, can 2475.248)
  XANH  Dong dinh 5 V qua 1 kOhm -&gt; 5.0 mA (duoc 5.000, can 5.000)
  XANH  Dong dinh 5 V qua 50 Ohm -&gt; 100.0 mA (duoc 100.000, can 100.000)
KET QUA: 15/15 XANH -- xong thu thach 4</div>
<p>Chú ý dòng <code>tau &lt; T</code>: ở <code>490,2 Hz</code> với <code>4,7 kΩ + 100 nF</code>, mô hình hàm mũ chính xác cho ra <code>3975,4 mVpp</code> (hợp lý về vật lý, nhỏ hơn <code>5000 mV</code>), trong khi công thức xấp xỉ ngây thơ <code>V/(4fRC)</code> sẽ báo con số bất khả thi <code>5425 mVpp</code>. Còn ở <code>62,5 kHz</code> với <code>10 kΩ + 1 µF</code>, gợn sóng rơi xuống chỉ <code>2,00 mVpp</code> mà thời gian ổn định 99% chỉ mất <code>46,05 ms</code>.</p>

<h3>🚀 Thử thách thêm (dành cho người muốn đi xa hơn)</h3>
<ol>
<li><strong>Khép kín trọn vòng 4 khâu kèm giới hạn tốc độ biến thiên — slew-rate limiter (<code>06-them.c</code>):</strong> đưa chuỗi 12 bước nhiệt độ có sẵn hai gai lớn (<code>990</code> và <code>15</code>) đi qua <code>Median-5 → EMA → hiệu chuẩn 2 điểm int64_t → Hysteresis + ánh xạ tốc độ quạt tuyến tính → Slew-Rate Limiter (≤ 400 mV/bước) → DAC 8-bit</code>, rồi xuất một gói JSON telemetry (dữ liệu đo từ xa) sẵn sàng gửi về backend Node.js + PostgreSQL (như <code>cuongthai.com</code>).</li>
<li><strong>Tinh chỉnh bộ hãm tốc:</strong> hạ <code>max_step_mv</code> từ <code>400.0</code> xuống <code>200.0</code> trong <code>06-them.c</code> và quan sát các bước 7–12 tăng dần êm hơn ở mức <code>+200,0 mV</code> mỗi chu kỳ (chạm <code>1244,5 mV</code> ở bước 12 trong khi <code>target_mV</code> vẫn là <code>2209,3 mV</code>) — đúng lớp bảo vệ chặn xung dòng khởi động, sụt áp đường nguồn và giật sốc cơ khí cho quạt hoặc động cơ.</li>
<li><strong>Cố tình làm hỏng Median-5 để thấy hậu quả:</strong> trong <code>02b-loi-giai.c</code>, thử sắp xếp thẳng <code>f-&gt;buf</code> thay vì chép sang <code>tmp[5]</code>, chạy lại bộ test và xem đúng dòng nào chuyển sang ĐỎ.</li>
</ol>
<pre><code class="language-c">// chay/emb-8-5-lab/06-them.c (vòng lặp lõi nối cả 4 thử thách + slew-rate limiter)
static double slew_limit(double current_mv, double target_mv, double max_step_mv) {
  if (target_mv &gt; current_mv + max_step_mv) return current_mv + max_step_mv;
  if (target_mv &lt; current_mv - max_step_mv) return current_mv - max_step_mv;
  return target_mv;
}

// Bên trong vòng lặp 12 bước:
int32_t clean = ema_fp_update(&amp;ema, median5_update(&amp;med, raw_adc[i]));
int32_t temp_c100 = two_point_apply_c100(clean, cal.x1, cal.y1_c100, cal.x2, cal.y2_c100);
fan_on = hysteresis_step(fan_on, temp_c100, 2800, 3000);
double target_mv = ((double)temp_c100 - 2500.0) * (3300.0 / 2000.0);
if (target_mv &lt; 0.0) target_mv = 0.0;
if (target_mv &gt; 3300.0) target_mv = 3300.0;
dac_mv = slew_limit(dac_mv, target_mv, 400.0);
uint8_t code = dac8_mv_to_code(dac_mv, 3300.0);</code></pre>
<div class="out">== Thu thach them: Chuoi 4 khau tron vong + Slew-Rate Limiter ==
step | raw  | clean | temp_C | fan | target_mV | dac_mV | dac_code
   1 |  232 |   232 |  24.95 |   0 |       0.0 |    0.0 |   0
   2 |  234 |   233 |  25.05 |   0 |       8.2 |    8.2 |   1
   3 |  231 |   233 |  25.05 |   0 |       8.2 |    8.2 |   1
   4 |  990 |   234 |  25.16 |   0 |      26.4 |   26.4 |   2
   5 |  235 |   234 |  25.16 |   0 |      26.4 |   26.4 |   2
   6 |  280 |   235 |  25.27 |   0 |      44.5 |   44.5 |   3
   7 |  325 |   258 |  27.74 |   0 |     452.1 |  444.6 |  34
   8 |  370 |   292 |  31.40 |   1 |    1056.0 |  844.5 |  65
   9 |  372 |   309 |  33.23 |   1 |    1357.9 | 1244.5 |  96
  10 |   15 |   317 |  34.09 |   1 |    1499.8 | 1499.8 | 116
  11 |  369 |   343 |  36.88 |   1 |    1960.2 | 1899.8 | 147
  12 |  371 |   357 |  38.39 |   1 |    2209.3 | 2209.3 | 171

== Goi JSON telemetry cho backend Node.js / PostgreSQL ==
{"device":"incubator-01","calib_ok":1,"calib_seq":4,"temp_c":38.39,"fan_on":1,"dac_code":171}</div>
<p>Nhìn bước 4 và bước 10: hai gai <code>990</code> và <code>15</code> biến mất không làm <code>dac_code</code> nhảy sai lấy một nấc; nhìn bước 8–9: khi nhiệt độ vọt nhanh từ <code>27,74 °C</code> lên <code>31,40 °C</code>, bộ giới hạn tốc độ biến thiên chặn mỗi chu kỳ chỉ tăng tối đa <code>+400 mV</code> (<code>444,6 → 844,5 → 1244,5 mV</code>) để cơ cấu chấp hành tăng tốc mượt mà.</p>

<h3>🛠 Mốc dự án 8 — Hồ sơ đường ống tín hiệu tương tự cho đề tài của bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 8 vào <strong>đề tài xuyên suốt bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, nối tiếp Mốc 7 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-6-lab">bài 7.6</a>). Nếu đề tài của bạn toàn cảm biến số (như đèn giao thông hay khoá cửa bàn phím), hãy áp mốc này cho <strong>kênh giám sát điện áp pin/nguồn</strong> (cầu chia áp + ADC + Secret Voltmeter) hoặc kênh chỉnh độ sáng tương tự — mọi sản phẩm nhúng thật đều có ít nhất một phép đo tương tự! Đề tài mẫu dưới đây cố tình KHÔNG nằm trong danh sách gợi ý.</p>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Đặc tả ADC &amp; chống gập tần (<code>docs/analog-ho-so.md</code>):</strong> liệt kê mọi ngõ vào tương tự của đề tài (cảm biến hoặc cầu chia áp pin), độ phân giải ADC, lựa chọn điện áp tham chiếu (<code>AVCC</code> tỷ lệ hay <code>1,1 V</code> nội hay ESP32 <code>ADC1</code> + eFuse/LUT), tần số lấy mẫu <code>f_s</code>, kiểm tra gập tần với nhiễu điện lưới <code>50 Hz</code>, và trị số mạch lọc RC đầu vào.</li>
<li><strong>Chứng minh bộ lọc &amp; hysteresis:</strong> chọn kiến trúc lọc (SMA, EMA dấu phẩy tĩnh, hoặc Median-5 → EMA) và giải thích vì sao hợp với loại nhiễu của đề tài; chạy một mô phỏng C so sánh đóng ngắt ngưỡng đơn ngây thơ với lọc + hysteresis.</li>
<li><strong>Thiết kế hiệu chuẩn &amp; lưu trữ bền vững:</strong> xác định hai mốc hiệu chuẩn (hoặc các nút LUT nếu dùng cảm biến phi tuyến như NTC/LDR), ghi rõ bố cục struct <code>CalibRecord</code>, kiểm CRC-16/CCITT-FALSE, biên của Hàng rào biên (Range Guard) và cơ chế phục hồi hai khe A/B (EEPROM trên UNO, NVS trên ESP32).</li>
<li><strong>Thiết kế ngõ ra tương tự hoặc PWM + lọc RC:</strong> nếu đề tài có xuất điện áp tương tự hoặc chỉnh tốc độ/độ sáng cơ cấu chấp hành, hãy tính gợn sóng chính xác (<code>pwm_rc_ripple_mv</code>), <code>t_99%</code>, sụt áp khi nối tải (<code>rc_loaded_mv</code>) và dòng đỉnh chân GPIO (<code>gpio_cap_peak_ma</code>); nêu rõ cần tầng đệm op-amp (cho tải mức tín hiệu) hay tầng lái MOSFET/transistor kèm diode dập xung ngược và mass chung (cho tải công suất/cảm kháng như động cơ, cuộn hút relay).</li>
<li><strong>Bộ test riêng cho đề tài &amp; xác minh trên mô phỏng:</strong> viết <code>test_lab8.c</code> với <strong>ít nhất 8 test XANH</strong> thiết kế riêng cho đề tài của bạn (đã chạy ĐỎ trước trên hàm rỗng), và kiểm chứng trực quan ít nhất một khâu trên Wokwi hoặc Falstad (lưu ảnh chụp/sketch vào repo).</li>
</ol>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul>
<li>Bổ sung hàm bảo vệ <code>slew_limit()</code> và xuất một dòng JSON telemetry khớp sẵn lược đồ backend Node.js + PostgreSQL bạn sẽ dựng ở chương 13.</li>
<li>Nếu có kit UNO thật, hãy đo điện áp cổng USB bằng đồng hồ vạn năng, so với kết quả Secret Voltmeter giả định <code>1,100 V</code>, tính ngược điện áp bandgap thực của riêng con chip bạn (trong dung sai <code>1,0–1,2 V</code> theo datasheet) rồi lưu <code>vbg_mv</code> đã hiệu chuẩn vào EEPROM — biến mạch bắt sụt áp tương đối thành vôn kế tuyệt đối chính xác.</li>
</ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở Mốc 8</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Thêm cầu chia áp quang trở LDR đọc ADC để tự giảm độ sáng LED ban đêm (Median-5 → EMA + hysteresis để đèn pha xe chạy ngang không làm đèn nhấp nháy) kèm giám sát áp nguồn/pin.</td></tr>
<tr><td>Thang máy mini</td><td>Giám sát sụt áp nguồn động cơ lúc thang khởi động (Secret Voltmeter hoặc cầu chia áp + lọc RC) và hiệu chuẩn cảm biến tải/trọng lượng tương tự (2 điểm <code>int64_t</code> + EEPROM A/B) để chặn quá tải.</td></tr>
<tr><td>Khoá cửa mã số + thẻ từ</td><td>Dựng kênh đo điện áp pin bằng cầu chia áp + tụ 100 nF + EMA + hysteresis (cảnh báo "pin yếu" không kêu bíp giả) và lưu hệ số hiệu chuẩn cùng thiết lập khoá trong 2 khe A/B có CRC-16.</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>Đường ống tương tự đầy đủ cho kênh nhiệt độ/khí/UV hoặc áp pin: <code>1,1 V</code> Vref hoặc ESP32 <code>ADC1</code> + LUT, <code>Median-5 → EMA</code>, hiệu chuẩn hai điểm lưu EEPROM/NVS A/B.</td></tr>
<tr><td>Nhà thông minh</td><td>Hiệu chuẩn kênh ánh sáng/nhiệt độ/độ ẩm đất trên <code>ADC1</code> của ESP32 (không dùng <code>ADC2</code> khi bật Wi-Fi!), bảo vệ relay bằng hysteresis (tải 220 V chỉ mô phỏng hoặc dùng module cách ly), và thiết kế dimmer 0–3,3 V bằng LEDC PWM + lọc RC có đệm.</td></tr>
<tr><td>Xe dò line</td><td>Hiệu chuẩn dãy cảm biến hồng ngoại phản xạ (nền trắng so với vạch đen cho từng kênh bằng hai điểm số nguyên lưu EEPROM A/B để khỏi phải hiệu chuẩn lại mỗi lần chạy) và kiểm tra độ trễ EMA đủ nhỏ để xe không văng khỏi vạch.</td></tr>
<tr><td>Xe tránh vật cản</td><td>Lọc điện áp pin + cảm biến khoảng cách hồng ngoại tương tự (nếu dùng) bằng <code>Median-5 → EMA</code> (giữ độ trễ đủ ngắn để xe không đâm tường!) và kiểm ngưỡng sụt áp nguồn động cơ.</td></tr>
<tr><td>Robot hai bánh tự cân bằng (khó — cắt gọn phạm vi)</td><td>Tập trung vào mạch đo pin + lọc chống gập tần cho cảm biến dòng/góc tương tự và ngân sách độ trễ pha của EMA/SMA để vòng điều khiển không bị mất ổn định.</td></tr>
<tr><td>Ô tô tự lái mini có camera (khó — cắt gọn phạm vi)</td><td>Làm đường ống tương tự riêng cho MCU điều khiển động cơ: cầu chia áp pin LiPo + lọc RC chống gập tần + hiệu chuẩn điện áp 2 điểm + slew-rate limiter cho PWM ga.</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Tách phân vùng hiệu chuẩn (A/B + CRC-16 + Range Guard) khỏi phân vùng firmware để cập nhật OTA không bao giờ xoá mất hệ số hiệu chuẩn xuất xưởng; gắn trường <code>calib_seq</code> vào gói JSON telemetry.</td></tr>
<tr><td>Đề tài tự chọn của bạn</td><td>Lập hồ sơ cho mọi ngõ vào/ra tương tự (hoặc kênh giám sát nguồn), bộ lọc, bản ghi hiệu chuẩn và ngân sách gợn sóng/tải theo đúng 5 yêu cầu bắt buộc ở trên.</td></tr>
</tbody></table>

<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu "Tủ chống ẩm máy ảnh"</h4>
<p class="note-ct">Đề tài mẫu cố tình không nằm trong 10 đề tài gợi ý. Mọi chuỗi nhiễu, mốc độ ẩm và trở tải bên dưới đều là <strong>giả định ví dụ</strong> — hãy thay bằng số đo thật của đề tài bạn. Tệp: <code>chay/emb-8-5-lab/05-mau-moc.c</code>, dùng lại <code>lab8.h</code>.</p>
<pre><code class="language-c">// chay/emb-8-5-lab/05-mau-moc.c (trích: dùng lại lab8.h cho tủ chống ẩm máy ảnh)
double vcc_nom = secret_voltmeter_mv(225, 1100.0, 10);
double vcc_sag = secret_voltmeter_mv(245, 1100.0, 10);
double fc_aa   = rc_cutoff_hz(10000.0, 1e-6);

// B: So sánh ngưỡng đơn (&gt;= 512) với Median-5 -&gt; EMA + Hysteresis [502..514]
int32_t clean = ema_fp_update(&amp;ema, median5_update(&amp;med, raw_stream[i]));
int c_next = hysteresis_step(relay_clean, clean, 502, 514);

// C: Giả lập mất điện xé byte 20 của Khe A -&gt; tự lùi về Khe B (seq=2)
char picked = calib_select_slot(&amp;slot_a_torn, &amp;slot_b);
int32_t rh_c100 = two_point_apply_c100(512, active-&gt;x1, active-&gt;y1_c100, active-&gt;x2, active-&gt;y2_c100);

// D: Kiểm PWM 31,37 kHz + RC (4,7 kOhm + 100 nF): gợn sóng, t99, dòng đỉnh &amp; sụt áp tải
double vpp_31k = pwm_rc_ripple_mv(5000.0, 0.5, 31372.55, 4700.0, 100e-9);
double v_opamp = rc_loaded_mv(2500.0, 4700.0, 10e6);</code></pre>
<div class="out">== A. Ngan sach ADC &amp; chong gap tan (de tai mau: tu chong am may anh) ==
ATmega328P ADC 10-bit: 1 LSB @ 5.00 V = 4.88 mV | @ 1.10 V noi = 1.07 mV
Secret Voltmeter: USB binh thuong (raw=225) = 5006.2 mV | USB tut ap (raw=245) = 4597.6 mV
Loc RC anti-aliasing 10 kOhm + 1 uF: fc = 15.92 Hz | 50 Hz @ fs=48 Hz gap thanh 2.0 Hz | @ fs=400 Hz giu 50.0 Hz

== B. Loc so (Median-5 -&gt; EMA) &amp; chong rung relay (Hysteresis) ==
So lan dong ngat bo hut am (20 mau co 2 gai 975 &amp; 120):
  Nguong don khong loc (&gt;= 512)          : 8 lan
  Median-5 -&gt; EMA + Hysteresis [502..514]: 2 lan

== C. Hieu chuan 2 diem so nguyen &amp; EEPROM A/B chong mat dien ==
Khe A bi xe khi mat dien: validate(A)=0, validate(B)=1 -&gt; chon khe 'B' (seq=2)
Tai raw=512 -&gt; do am da hieu chuan = 49.24 %RH (so nguyen centi = 4924)

== D. Ngo ra tuong tu dieu khien quat hut am (PWM 31.37 kHz + loc RC) ==
Mach RC 4.7 kOhm + 100 nF: t99 = 2.16 ms | I_peak = 1.06 mA (an toan &lt;= 20 mA)
Gon song @ 50% duty: f=490.2 Hz -&gt; 3975.4 mVpp (qua lon!) | f=31.37 kHz -&gt; 84.8 mVpp
Hieu ung tai @ 2500 mV: noi thang 10 kOhm -&gt; 1700.7 mV | qua dem op-amp 10 MOhm -&gt; 2498.8 mV</div>
<p>Hãy đọc bốn khối output trên như một bản duyệt thiết kế thật: (A) chọn lọc RC <code>10 kΩ + 1 µF</code> (<code>f_c = 15,92 Hz</code>) và lấy mẫu ở <code>400 Hz</code> chặn nhiễu <code>50 Hz</code> gập thành trôi chậm; (B) chuỗi <code>Median-5 → EMA + Hysteresis</code> kéo số lần đóng ngắt bộ hút ẩm từ <code>8</code> lần lạch cạch xuống đúng <code>2</code> lần gọn ghẽ (một lần bật, một lần tắt); (C) mất điện xé Khe A vẫn tự động phục hồi Khe B (<code>49,24 %RH</code>); (D) hạ prescaler Timer1/Timer2 xuống 1 ở chế độ phase-correct mặc định của <code>analogWrite()</code> đẩy PWM lên <code>31,37 kHz</code> (<code>16 MHz / 510</code>, còn fast PWM đạt <code>62,5 kHz</code>), hạ gợn sóng từ <code>3975,4 mVpp</code> xuống <code>84,8 mVpp</code> với thời gian đáp ứng chỉ <code>2,16 ms</code> và dòng đỉnh chân rất an toàn <code>1,06 mA</code>, đồng thời chứng minh vì sao phải có đệm op-amp (<code>2498,8 mV</code> thay vì tụt còn <code>1700,7 mV</code>) khi kéo tải tín hiệu <code>10 kΩ</code>.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li><code>docs/analog-ho-so.md</code> phủ đủ cả 4 chặng (ADC/chống gập tần, lọc/hysteresis, hiệu chuẩn/EEPROM A/B, ngõ ra tương tự/RC) với mọi con số đều truy được về mã chạy thật hoặc datasheet có nêu tên</li>
<li><code>test_lab8.c</code> vượt qua ≥ 8 test XANH viết riêng cho đề tài và từng chạy ĐỎ trước khi bạn điền thân hàm</li>
<li>Ít nhất một chặng đã được kiểm chứng trực quan trên Wokwi hoặc Falstad, kèm ảnh chụp hoặc sketch đưa vào repo</li>
</ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>Link repo + commit/tag hoàn thành Mốc 8</li><li>Ảnh chụp terminal chạy XANH bộ test + ảnh chụp mô phỏng (Serial Monitor của Wokwi hoặc đồ thị sóng trên Falstad)</li></ul>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Không cần phần cứng thật — cả Wokwi lẫn Falstad đều chạy ngay trên trình duyệt không cần tạo tài khoản (Wokwi cho chạy dự án mới không cần đăng nhập; chỉ khi lưu/chia sẻ mới cần tài khoản). Nhớ lưu ý từ bài 8.4: <strong>Wokwi</strong> là trình mô phỏng số/firmware rất hợp để kiểm thử đọc ADC, Median-5 → EMA, EEPROM A/B + CRC-16 và Hysteresis; còn <strong>Falstad</strong> là trình mô phỏng mạch tương tự giúp bạn nhìn tận mắt gợn sóng PWM + lọc RC và sụt áp tải trên máy hiện sóng ảo.</p>

<h4>A. Wokwi Arduino UNO — trọn vòng firmware Chương 8 (ADC → Median-5 → EMA → Hiệu chuẩn EEPROM A/B → Hysteresis + PWM)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm 1 chiết áp (potentiometer), 2 nút bấm (push button), 1 đèn LED và 1 điện trở (<code>220 Ω</code>), nối dây theo bảng dưới, dán mã vào <code>sketch.ino</code> rồi bấm chạy.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead><tbody>
<tr><td>Chiết áp (giả lập cảm biến)</td><td>VCC / GND / SIG</td><td>⇒ 5V / GND / A0</td></tr>
<tr><td>Nút bấm 1 (bơm gai xung +400)</td><td>một chân / chân chéo</td><td>⇒ D2 / GND</td></tr>
<tr><td>Nút bấm 2 (lưu hiệu chuẩn vào EEPROM A/B)</td><td>một chân / chân chéo</td><td>⇒ D3 / GND</td></tr>
<tr><td>Điện trở 220 Ω + LED (báo trạng thái relay hysteresis)</td><td>D13 ⇒ điện trở ⇒ cực dương LED; cực âm</td><td>⇒ GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Lab 8 trên Wokwi (Arduino UNO): ADC -&gt; Median-5 -&gt; EMA dấu phẩy tĩnh -&gt; Hiệu chuẩn 2 điểm EEPROM A/B + CRC-16 -&gt; Hysteresis + PWM
// Cùng logic C thuần của Thử thách 2 &amp; 3 ở trên, chạy trong chip ATmega328P ảo!
#include &lt;EEPROM.h&gt;
#include &lt;stddef.h&gt;
#include &lt;stdint.h&gt;

const uint32_t CALIB_MAGIC = 0x43414C38UL;
const int SLOT_A_ADDR = 0;
const int SLOT_B_ADDR = 32;

struct CalibRecord {
  uint32_t magic;
  uint16_t version;
  uint16_t flags;
  uint32_t seq;
  int32_t  x1, y1_c100, x2, y2_c100;
  uint16_t crc16, pad;
};

int32_t medBuf[5];
int medIdx = 0, medCount = 0;
int32_t emaState = 0;
bool emaInit = false;
int relayOn = 0;
CalibRecord activeCal;
char activeSlot = 'D';

uint16_t crc16_ccitt(const uint8_t *data, size_t len) {
  uint16_t crc = 0xFFFFu;
  for (size_t i = 0; i &lt; len; i++) {
    crc ^= (uint16_t)data[i] &lt;&lt; 8;
    for (int b = 0; b &lt; 8; b++)
      crc = (crc &amp; 0x8000u) ? (uint16_t)((crc &lt;&lt; 1) ^ 0x1021u) : (uint16_t)(crc &lt;&lt; 1);
  }
  return crc;
}

bool calibValid(const CalibRecord &amp;r) {
  if (r.magic != CALIB_MAGIC || r.version != 1u) return false;
  int32_t span = r.x2 &gt; r.x1 ? (r.x2 - r.x1) : (r.x1 - r.x2);
  if (span &lt; 20) return false;
  if (r.y1_c100 &lt; -5000 || r.y1_c100 &gt; 15000) return false;
  if (r.y2_c100 &lt; -5000 || r.y2_c100 &gt; 15000) return false;
  return crc16_ccitt((const uint8_t *)&amp;r, offsetof(CalibRecord, crc16)) == r.crc16;
}

int32_t median5Update(int32_t x) {
  medBuf[medIdx] = x;
  medIdx = (medIdx + 1) % 5;
  if (medCount &lt; 5) medCount++;
  int32_t tmp[5];
  for (int i = 0; i &lt; medCount; i++) tmp[i] = medBuf[i];
  for (int i = 1; i &lt; medCount; i++) {
    int32_t k = tmp[i]; int j = i - 1;
    while (j &gt;= 0 &amp;&amp; tmp[j] &gt; k) { tmp[j + 1] = tmp[j]; j--; }
    tmp[j + 1] = k;
  }
  return tmp[medCount / 2];
}

int32_t emaUpdate(int32_t x) {
  if (!emaInit) { emaState = x &lt;&lt; 2; emaInit = true; }
  else          { emaState = emaState - (emaState &gt;&gt; 2) + x; }
  return (emaState + 2) &gt;&gt; 2;
}

int32_t twoPointC100(int32_t raw, const CalibRecord &amp;c) {
  int64_t dx = (int64_t)c.x2 - c.x1;
  if (dx == 0) return c.y1_c100;
  int64_t num = ((int64_t)raw - c.x1) * ((int64_t)c.y2_c100 - c.y1_c100);
  if (dx &lt; 0) { dx = -dx; num = -num; }
  int64_t q = (num &gt;= 0) ? (num + dx / 2) / dx : (num - dx / 2) / dx;
  return (int32_t)((int64_t)c.y1_c100 + q);
}

void loadCalibration() {
  CalibRecord a, b;
  EEPROM.get(SLOT_A_ADDR, a);
  EEPROM.get(SLOT_B_ADDR, b);
  bool okA = calibValid(a), okB = calibValid(b);
  if (okA &amp;&amp; (!okB || a.seq &gt;= b.seq)) { activeCal = a; activeSlot = 'A'; return; }
  if (okB)                             { activeCal = b; activeSlot = 'B'; return; }
  activeCal = { CALIB_MAGIC, 1, 0, 0, 100, 1000, 900, 5000, 0, 0 }; // mặc định 10,00..50,00 C
  activeSlot = 'D';
}

void saveCalibrationShift(int32_t x1New, int32_t x2New) {
  CalibRecord next = activeCal;
  next.magic = CALIB_MAGIC; next.version = 1; next.flags = 0; next.pad = 0;
  next.seq = activeCal.seq + 1;
  next.x1 = x1New; next.x2 = x2New;
  next.crc16 = crc16_ccitt((const uint8_t *)&amp;next, offsetof(CalibRecord, crc16));
  int targetAddr = (activeSlot == 'A') ? SLOT_B_ADDR : SLOT_A_ADDR;
  EEPROM.put(targetAddr, next);
  activeCal = next;
  activeSlot = (targetAddr == SLOT_A_ADDR) ? 'A' : 'B';
}

void setup() {
  Serial.begin(115200);
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  pinMode(9, OUTPUT);
  loadCalibration();
  Serial.print(F("Boot calib slot=")); Serial.print(activeSlot);
  Serial.print(F(" seq=")); Serial.println(activeCal.seq);
}

void loop() {
  int32_t raw = analogRead(A0);
  if (digitalRead(2) == LOW) { raw += 400; if (raw &gt; 1023) raw = 1023; } // bơm gai xung
  int32_t clean = emaUpdate(median5Update(raw));
  int32_t tempC100 = twoPointC100(clean, activeCal);

  if (!relayOn &amp;&amp; tempC100 &gt;= 3000) relayOn = 1;
  if (relayOn &amp;&amp; tempC100 &lt;= 2800)  relayOn = 0;
  digitalWrite(13, relayOn ? HIGH : LOW);

  long pwm = (tempC100 - 2000L) * 255L / 2000L;
  if (pwm &lt; 0) pwm = 0;
  if (pwm &gt; 255) pwm = 255;
  analogWrite(9, (int)pwm);

  if (digitalRead(3) == LOW) {
    saveCalibrationShift(120, 920);
    Serial.print(F("Saved new calib -&gt; slot=")); Serial.print(activeSlot);
    Serial.print(F(" seq=")); Serial.println(activeCal.seq);
    delay(400);
  }

  Serial.print(F("raw=")); Serial.print(raw);
  Serial.print(F(" clean=")); Serial.print(clean);
  Serial.print(F(" tempC=")); Serial.print(tempC100 / 100.0f, 2);
  Serial.print(F(" relay=")); Serial.print(relayOn);
  Serial.print(F(" pwm=")); Serial.println(pwm);
  delay(150);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board UNO thật — xem 🔌; logic lọc, hiệu chuẩn và CRC-16 giống hệt Thử thách 2 và 3 ở trên.) <strong>Bạn sẽ thấy</strong> (kết quả mong đợi, không phải output chụp từ máy này): ở lần chạy đầu tiên, Serial Monitor báo <code>Boot calib slot=D seq=0</code>. Xoay chiết áp cho <code>tempC</code> đứng gần <code>29 °C</code>, rồi nhấp nhanh Nút 1 để bơm gai <code>+400</code> — số <code>raw</code> nhảy dựng trong khi <code>clean</code> hầu như không nhúc nhích và LED D13 vẫn yên. Vặn qua <code>30,00 °C</code> để LED sáng, rồi vặn lùi về <code>29,00 °C</code> — LED vẫn sáng cho tới khi tụt xuống dưới <code>28,00 °C</code> mới tắt (trễ vòng lặp hysteresis!). Bấm Nút 2 để lưu vào Khe A (<code>seq=1</code>), rồi bấm nút <strong>Reset</strong> màu đỏ ngay trên bo UNO ảo (không phải nút Stop/Restart) để kiểm xem phiên chạy có giữ lại <code>slot=A seq=1</code> sau lần đặt lại mềm không. Nếu EEPROM không giữ lại trong phiên Wokwi của bạn, bạn sẽ thấy lại <code>slot=D seq=0</code>; hãy kiểm thử chắc chắn logic phục hồi khe A/B và chống xé dữ liệu ngay trên máy tính với <code>03b-loi-giai.c</code>.</p>

<h4>B. Falstad — nhìn tận mắt gợn sóng PWM + lọc RC và hiệu ứng tải kéo sụt áp</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit/</a> (không cần tài khoản). Vẽ nguồn sóng vuông (<code>0–5 V</code>, duty <code>50%</code>, tần số <code>490 Hz</code>) → điện trở <code>4,7 kΩ</code> → tụ điện <code>100 nF</code> xuống GND, rồi mở đồ thị sóng tại nút tụ: bạn sẽ thấy sóng răng cưa to gần hết thang khớp với con số <code>3975 mVpp</code> ở Thử thách 4! Bây giờ chỉ sửa đúng tần số từ <code>490 Hz</code> lên <code>31372 Hz</code>: sóng gập gọn thành một đường <code>2,50 V</code> phẳng kèm gợn tí xíu <code>~85 mVpp</code>. Cuối cùng, gắn thêm điện trở tải <code>10 kΩ</code> từ nút tụ xuống GND và xem điện áp trung bình lập tức sụt từ <code>2,50 V</code> xuống <code>~1,70 V</code> — xác nhận bằng mắt phép tính trong <code>05-mau-moc.c</code>.</p>

<div class="callout danger"><p><strong>An toàn điện khi chuyển sang phần cứng thật.</strong> Không bao giờ tự đấu tải điện lưới <code>220 V AC</code> (bóng sưởi, quạt điện, máy hút ẩm) lên breadboard khi chưa có người có chuyên môn giám sát — hãy dùng module relay cách ly đạt chuẩn hoặc chỉ dừng ở mức mô phỏng. Tuyệt đối không đấu thẳng động cơ DC, quạt tản nhiệt hay cuộn hút relay vào chân GPIO của vi điều khiển: luôn đi qua mạch lái <code>GPIO → điện trở cổng/cực B → MOSFET hoặc transistor → cuộn dây hoặc động cơ</code>, kèm một <strong>diode dập xung ngược (flyback diode)</strong> mắc ngược cực ngang cuộn dây cảm kháng và nối <strong>mass chung (common GND)</strong> giữa nguồn tải với vi điều khiển (nhớ rằng bộ đệm op-amp chỉ dành cho tải mức tín hiệu như chân ADC, không bao giờ dùng để cấp dòng chạy quạt hay cuộn relay). Không cấp điện áp vượt ngưỡng <code>−0,5 V .. VCC + 0,5 V</code> vào chân ATmega328P (<code>0 .. 3,3 V</code> trên ESP32), giữ dòng chân GPIO ≤ <code>20 mA</code> khuyến nghị (<code>40 mA</code> giới hạn tuyệt đối tối đa), không làm chập hay cắm ngược cực pin LiPo, và xả tĩnh điện trước khi chạm vào bo mạch trần.</p></div>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi không mô phỏng quá trình nạp/xả tương tự của mạch lọc RC thụ động lẫn mức điện áp ra của DAC nội ESP32 — luôn dùng Falstad cho động học mạch RC tương tự. Trên Wokwi UNO, bấm Stop/Restart sẽ xoá EEPROM về trắng <code>0xFF</code>, còn việc nút Reset trên bo có giữ EEPROM hay không có thể thay đổi tuỳ phiên — nếu EEPROM không giữ lại trong phiên của bạn, bạn sẽ thấy lại <code>slot=D</code>; hãy kiểm thử logic chọn khe A/B trên máy tính bằng <code>03b-loi-giai.c</code> (hoặc trên bo UNO thật).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thư viện xử lý tín hiệu &amp; hiệu chuẩn tách khỏi phần cứng:</strong> bộ lọc số, công thức 2 điểm/LUT, CRC-16 và hàng rào biên nằm trong các tệp C thuần (<code>.c/.h</code>) không gọi bất kỳ hàm Arduino/HAL nào, chạy hàng trăm bài unit test biên trên hệ thống CI mỗi lần commit — đúng kiến trúc bạn vừa dựng với <code>lab8.h</code>.</li>
<li><strong>Lập ngân sách sai số (error budget) trước khi vẽ PCB:</strong> kỹ sư cộng dồn sai số lượng tử hoá, dung sai Vref, sai số điện trở, độ lệch op-amp và trôi nhiệt trên bảng tính trước khi đặt làm mạch, đồng thời tách đường hồi mass của động cơ/relay nhiễu khỏi mass cảm biến tương tự.</li>
<li><strong>Đồ gá hiệu chuẩn cuối dây chuyền (EOL calibration jig):</strong> từng bo xuất xưởng được đặt vào đồ gá chuẩn ở hai mốc biết trước, ghi hệ số vào phân vùng NVS/EEPROM riêng có CRC và số phiên bản, và cấu hình cập nhật OTA tuyệt đối không xoá phân vùng hiệu chuẩn này.</li>
<li><strong>Bảo vệ ngõ ra nhiều lớp:</strong> cơ cấu chấp hành quan trọng luôn kết hợp giới hạn phần cứng (RC/mạch kẹp) với kẹp biên phần mềm, slew-rate limiter và trạng thái an toàn khi watchdog đặt lại chip.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Cảm biến LM35 trên Arduino nhà bạn cứ tăng vọt thêm 3 °C mỗi lần relay hay dải LED bật. Bạn tìm nguyên nhân và sửa thế nào?"</strong> — Nghi ngay sụt áp điện áp tham chiếu <code>AVCC</code>: đo nguồn bằng đồng hồ vạn năng hoặc chạy Secret Voltmeter kênh nội <code>1,1 V</code> (bắt sụt áp tương đối rất chuẩn ngay lập tức; nếu cần giá trị <code>VCC</code> tuyệt đối thì hiệu chuẩn dung sai <code>1,0–1,2 V</code> của từng chip một lần với đồng hồ vạn năng). Cách sửa là chuyển tham chiếu ADC sang bandgap <code>1,1 V</code> nội (rất hợp cảm biến tuyệt đối áp thấp như LM35), thêm tụ lọc nguồn, và cấp nguồn riêng cho tải nặng qua mạch lái MOSFET/transistor có mass chung hình sao sạch.</li>
<li><strong>"Vì sao phải đặt Median-5 TRƯỚC EMA chứ không đặt EMA trước Median-5?"</strong> — EMA trộn thẳng gai xung vào trạng thái tích luỹ ngay lập tức, làm vết bẩn kéo dài sang nhiều mẫu sau mà bộ lọc trung vị đứng sau không còn gột sạch được. Đặt Median-5 đứng trước sẽ loại thẳng gai xung đơn lẻ trước khi EMA kịp nhìn thấy.</li>
<li><strong>"Làm sao đảm bảo thiết bị bị rút điện đúng lúc đang lưu hệ số hiệu chuẩn không bao giờ hỏng số đo?"</strong> — Lưu cấu trúc có số phiên bản kèm mã CRC-16/CRC-32 trên hai khe A/B luân phiên có bộ đếm <code>seq</code> (cộng thêm Range Guard và Brown-Out Detection). Luôn ghi vào khe đang rảnh; nếu mất điện giữa chừng làm hỏng khe đó, CRC sẽ báo lỗi khi khởi động lại và firmware tự lùi gọn về khe cũ còn nguyên.</li>
<li><strong>"Bạn cần điện áp tương tự mượt và đáp ứng nhanh từ PWM mà không mua IC DAC ngoài. Bạn ưu tiên tăng tụ lọc lớn hơn hay tăng tần số PWM?"</strong> — Ưu tiên tăng tần số PWM trước (vd đặt prescaler 1 cho Timer1/2 hoặc dùng ESP32 LEDC). Tăng tần số giúp giảm gợn sóng tỉ lệ thuận mà KHÔNG làm chậm thời gian đáp ứng, trong khi tăng tụ <code>C</code> làm mạch chậm đi tuyến tính.</li>
</ol>

<h3>Kiến thức liên quan: nối sang bài học và khoá học khác</h3>
<ul>
<li>Các bài trong Chương 8: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 — ADC chuyên sâu</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2 — Lọc số</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3 — Hiệu chuẩn cảm biến</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4 — DAC &amp; PWM + lọc RC</a>.</li>
<li>Bước đi tiếp theo: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-6-quiz">8.6 — Kiểm tra Chương 8</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">9.1 — Cảm biến môi trường</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-4-dma">12.4 — ADC + DMA trên STM32</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">13.2 — Backend Node.js nhận dữ liệu thiết bị</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3 — Secure boot &amp; OTA có chữ ký</a>.</li>
<li>Khoá khác (đọc thêm): <a href="/courses/programming-fundamentals">PRF192 — Nhập môn lập trình C</a>, <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>, <a href="/courses/nodejs">Node.js</a> và <a href="/courses/postgresql">PostgreSQL</a> để nhận và lưu gói JSON telemetry từ <code>06-them.c</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>chay/emb-8-5-lab/</code>, biên dịch và chạy <code>01-khoi-dau.c</code> tới <code>04-khoi-dau.c</code> để xác nhận chúng bắt đầu ở trạng thái ĐỎ (<code>2/16</code>, <code>2/14</code>, <code>5/17</code>, <code>2/15</code> XANH).</li>
<li>Tự hoàn thiện từng hàm mà chưa mở lời giải cho tới khi cả bốn bộ kiểm thử báo <code>16/16</code>, <code>14/14</code>, <code>17/17</code> và <code>15/15</code> XANH với 0 cảnh báo trình biên dịch dưới cờ <code>-Wall -Wextra</code>.</li>
<li>Gộp các lời giải vào <code>lab8.h</code>, chạy <code>05-mau-moc.c</code>, rồi thay các mốc cảm biến và thông số RC sang đúng đề tài dự án cuối khoá bạn đã đăng ký.</li>
<li>Chạy <code>06-them.c</code>, sau đó đổi bước giới hạn của <code>slew_limit</code> từ <code>400.0</code> xuống <code>200.0</code> mV và quan sát các bước 7–12 tăng chậm đều hơn ở mức <code>+200,0 mV</code> mỗi chu kỳ (chạm <code>1244,5 mV</code> ở bước 12 trong khi <code>target_mV</code> vẫn là <code>2209,3 mV</code>, cần thêm chu kỳ để đuổi kịp trạng thái xác lập).</li>
<li>Lắp và chạy mạch Wokwi UNO (Mô phỏng A) để kiểm thử chống gai xung, hysteresis và luồng lưu EEPROM A/B (nếu phiên Wokwi không giữ EEPROM qua nút Reset, hãy kiểm chứng phục hồi khe A/B trên máy tính bằng <code>03b-loi-giai.c</code>), rồi kiểm chứng cú sụt gợn sóng <code>490 Hz → 31,37 kHz</code> trên Falstad (Mô phỏng B).</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn thử thách in <code>16/16</code>, <code>14/14</code>, <code>17/17</code>, <code>15/15 XANH</code>; <code>05-mau-moc</code> in đủ bốn mục A–D; <code>06-them</code> xuất dòng JSON hợp lệ có <code>"calib_ok":1</code>; và bạn có ảnh chụp kết quả từ Wokwi hoặc Falstad lưu trong repo Mốc 8.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">bin-centre reconstruction (khôi phục tâm bậc)</span><span class="v">Đổi mã ADC về điện áp bằng <code>(code + 0,5) × Vref / 2^N</code> để sai số lượng tử hoá đối xứng chỉ ±0,5 LSB.</span></div>
  <div class="kv"><span class="k">aliasing (gập tần)</span><span class="v">Nhiễu tần số cao bị gập xuống thành sóng giả tần số thấp khi <code>f_s ≤ 2 · f_max</code>; phải chặn bằng lọc phần cứng trước khi lấy mẫu.</span></div>
  <div class="kv"><span class="k">fixed-point EMA (EMA dấu phẩy tĩnh)</span><span class="v">Bộ lọc hàm mũ nhân trạng thái nội lên <code>2^shift</code>, triệt vùng chết cắt cụt của số nguyên mà không cần FPU.</span></div>
  <div class="kv"><span class="k">hysteresis (trễ vòng lặp)</span><span class="v">Dùng riêng ngưỡng bật và ngưỡng tắt để nhiễu nhỏ quanh mốc ranh giới không làm relay đóng ngắt lạch cạch.</span></div>
  <div class="kv"><span class="k">power-loss tearing (xé dữ liệu khi mất điện)</span><span class="v">Bản ghi EEPROM bị ghi dở nửa chừng do cúp điện giữa lệnh ghi; khắc phục bằng CRC-16 và hai khe A/B luân phiên.</span></div>
  <div class="kv"><span class="k">Range Guard (hàng rào biên)</span><span class="v">Tập kiểm tra giới hạn vật lý cho hệ số hiệu chuẩn để chặn giá trị vô lý hoặc độc hại ngay cả khi CRC vẫn khớp.</span></div>
  <div class="kv"><span class="k">exact RC ripple (gợn sóng RC chính xác)</span><span class="v">Biên độ dao động đỉnh-đỉnh xác lập của lọc PWM+RC tính từ hàm mũ nạp/xả tụ, đúng ngay cả khi <code>τ &lt; T</code>.</span></div>
  <div class="kv"><span class="k">slew-rate limiter (giới hạn tốc độ biến thiên)</span><span class="v">Mức trần phần mềm khống chế độ thay đổi tối đa của ngõ ra tương tự mỗi chu kỳ, bảo vệ cơ cấu chấp hành trước lệnh nhảy đột ngột.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đường ống tín hiệu tương tự chỉ chính xác bằng mắt xích yếu nhất: một nguồn <code>Vref</code> bị sụt áp hay nhiễu <code>50 Hz</code> bị gập tần sẽ làm sai dữ liệu trước khi mã C kịp chạm vào.</li>
<li>Ghép <code>Median-5</code> (diệt gai xung trên bản sao stack, tuyệt đối không sắp xếp tại chỗ) với <code>EMA</code> dấu phẩy tĩnh (nhân <code>2^shift</code>) và <code>hysteresis</code> để biến cảm biến nhiễu thành quyết định êm, không rung relay.</li>
<li>Hiệu chuẩn hai điểm bằng số nguyên <code>int64_t</code> đạt độ chính xác ngang số thực trên vi điều khiển 8-bit cho cả độ dốc dương lẫn âm; bảo vệ hệ số lưu trữ bằng CRC-16, Hàng rào biên và hai khe A/B.</li>
<li>Với ngõ ra tương tự PWM + lọc RC, nâng <code>f_PWM</code> giảm gợn mà không làm chậm đáp ứng, giữ <code>R_filt ≥ 1 kΩ</code> bảo vệ chân GPIO, dùng đệm op-amp để tải tín hiệu không kéo sụt áp, còn tải công suất/cảm kháng (quạt, động cơ, cuộn relay) phải qua <code>GPIO → điện trở → MOSFET/transistor → tải</code> kèm diode dập xung ngược và mass chung.</li>
<li>Luôn kẹp biên lệnh ngõ ra trước khi ép kiểu sang <code>uint8_t</code> và thêm slew-rate limiter để bảo vệ cơ cấu chấp hành vật lý.</li>
<li>Viết phần xử lý tín hiệu thành hàm C độc lập phần cứng, kiểm thử ĐỎ → XANH trên máy tính trước rồi dùng lại đúng hàm đó trong sketch vi điều khiển.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810)</span><span class="lc-sub">Tài liệu gốc cho ADC SAR 10-bit, kênh bandgap nội 1,1 V, EEPROM 100.000 chu kỳ và giới hạn tuyệt đối 40 mA mỗi chân.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu lập trình ESP-IDF (ESP32)</span><span class="lc-sub">Hướng dẫn chính thức về xung đột ADC1/ADC2 với Wi-Fi, hiệu chuẩn ADC eFuse, phân vùng NVS, LEDC PWM và DAC nội trên ESP32 gốc.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách nối chiết áp, nút bấm, đèn LED và theo dõi Serial Monitor ngay trên trình duyệt mà chưa cần phần cứng thật.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🛰️</span>
  <span class="lc-body"><span class="lc-title">NASA — Trang sứ mệnh Mars Climate Orbiter</span><span class="lc-sub">Vì sao quy ước đơn vị, hệ số hiệu chuẩn và hàng rào kiểm biên phải tường minh và được kiểm thử trong phần mềm nhúng.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Báo cáo điều tra sự cố Ariane 501</span><span class="lc-sub">Bài học kinh điển về tràn số khi đổi kiểu nhắc kỹ sư firmware luôn kẹp biên và kiểm độ rộng trước khi ép sang số nguyên hẹp.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8",
      slug: "emb-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp chương 8: sụt áp Vref, gập tần Nyquist, vùng chết EMA số nguyên, lọc trung vị in-place, bẫy hiệu chuẩn 2 điểm gần nhau, mất điện xé EEPROM, gợn sóng PWM+RC và sụt áp tải/dòng đỉnh GPIO.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Quiz</span>
<h2>Check what stuck: from ADC reference voltage to RC-filtered analog outputs, in eight questions</h2>
<p class="lead">Eight situation questions following the order of chapter 8 (two per lesson, 8.1 through 8.4): a sagging USB reference on LM35 vs a potentiometer, 50 Hz mains hum folded to 2 Hz by aliasing, an integer EMA dead-zone, an in-place Median-5 buffer bug, two calibration points placed too close together, power-loss tearing in single-slot EEPROM, the PWM+RC ripple vs settling-time trade-off, and load droop plus capacitor-inrush current on a GPIO pin. Answer from memory first, then read EVERY explanation — including the ones you got right.</p>
<p>This chapter builds directly on what you already met in IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">5.1 analog I/O &amp; PWM</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">5.4 smoothing</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">6.4 LM35</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">9.1 EEPROM</a>) and takes it down to the silicon, math and failure modes that show up in real boards and backend charts.</p>

<h3>Terms used in the questions</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Vref / AVCC (reference voltage)</span><span class="v">The ruler the ADC compares Vin against; on Arduino UNO the default is AVCC (supply), which sags whenever USB power droops.</span></div>
  <div class="kv"><span class="k">LSB (Least Significant Bit)</span><span class="v">One quantization step of the ADC: <code>1 LSB = Vref / 2^N</code> (e.g., 5 V / 1024 ≈ 4.88 mV on a 10-bit UNO), the smallest voltage change that increments the raw code by 1.</span></div>
  <div class="kv"><span class="k">ENOB (Effective Number of Bits)</span><span class="v">The real usable resolution of an ADC after electrical noise and distortion eat into its nominal datasheet bits (e.g., a 12-bit MCU ADC often achieves ~9–10.5 ENOB in practice).</span></div>
  <div class="kv"><span class="k">Bandgap reference</span><span class="v">An on-chip voltage reference (~1.1 V nominal on ATmega328P, 1.0–1.2 V factory spread) built from silicon bandgap physics so it stays nearly constant even when VCC/AVCC sags.</span></div>
  <div class="kv"><span class="k">Ratiometric vs Absolute</span><span class="v">A ratiometric sensor (potentiometer) scales with Vref so supply sag cancels out; an absolute sensor (LM35) outputs fixed volts, so Vref sag skews every reading.</span></div>
  <div class="kv"><span class="k">Aliasing (frequency folding)</span><span class="v">Any signal above fs / 2 folds down to |fin − k·fs| during sampling and becomes indistinguishable from a real low-frequency wave.</span></div>
  <div class="kv"><span class="k">EMA (Exponential Moving Average)</span><span class="v">One-line recursive low-pass filter; naive integer division truncates small differences to 0 (dead-zone), fixed-point scaling removes it.</span></div>
  <div class="kv"><span class="k">Median-5 &amp; FIFO</span><span class="v">Takes the middle of the last 5 samples to reject sudden spikes; must sort a temporary copy so the circular buffer keeps arrival order (FIFO).</span></div>
  <div class="kv"><span class="k">Two-point calibration</span><span class="v">Fits a line (gain + offset) through two known reference points; points too close together amplify noise like a lever when extrapolating.</span></div>
  <div class="kv"><span class="k">Power-loss tearing &amp; CRC-16</span><span class="v">Power dying mid-write leaves a half-old, half-new record; CRC-16 detects corruption and A/B slots keep a clean fallback copy.</span></div>
  <div class="kv"><span class="k">Range Guard</span><span class="v">A firmware sanity check that rejects absurd calibration parameters (such as gain ≤ 0, NaN, or out-of-bounds offset) before using them, even if CRC passes.</span></div>
  <div class="kv"><span class="k">Ripple (Vpp) &amp; t99%</span><span class="v">Residual sawtooth swing after a PWM+RC filter (~VHIGH·D·(1−D)/(fPWM·R·C)) versus 99 % step settling time (~4.605·R·C).</span></div>
  <div class="kv"><span class="k">Voltage follower (op-amp buffer)</span><span class="v">An op-amp with its output wired straight back to its inverting (−) input: gain = 1, very high input impedance (does not load the RC filter), and low output impedance to drive the load.</span></div>
  <div class="kv"><span class="k">RRIO (Rail-to-Rail Input/Output)</span><span class="v">An op-amp whose input and output voltages can swing close to both supply rails (0 V and 3.3 V/5 V), essential on single-supply MCU boards (e.g., MCP6001/MCP6002).</span></div>
  <div class="kv"><span class="k">Flyback diode</span><span class="v">A diode wired reverse-biased across an inductive load (relay coil or motor) to safely circulate and suppress the high-voltage kickback spike when the switch turns off.</span></div>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can tell an absolute measurement (LM35) from a ratiometric one (potentiometer) and predict what happens when USB AVCC drops from 5.0 V to 4.5 V (lesson 8.1).</li>
  <li>I can compute the aliased frequency <code>|fin − k·fs|</code> and explain why a digital filter cannot undo aliasing after the ADC has sampled (lesson 8.1).</li>
  <li>I know why <code>y += (x - y) / 8</code> stalls in a dead-zone and how fixed-point scaling <code>S = S - (S &gt;&gt; 3) + x</code> fixes it without floats (lesson 8.2).</li>
  <li>I can explain why sorting a circular buffer in place breaks a median filter, and why Median-5 rejects spikes that pull SMA-5 off target (lesson 8.2).</li>
  <li>I know why calibration points must sit near the ends of the working range, and why <code>magic</code> alone fails against power-loss tearing without CRC-16, A/B slots and a Range Guard (lesson 8.3).</li>
  <li>I can explain why raising <code>fPWM</code> on Timer1 cuts RC ripple without slowing <code>t99%</code>, and why an unbuffered load droops the output while a 50 Ω filter resistor endangers a GPIO pin (lesson 8.4).</li>
</ul>

<div class="callout warn"><strong>Not tested in these eight questions.</strong> This quiz samples the chapter; it does not cover every topic. Re-read these separately: ESP32 <code>ADC2</code> conflict with Wi-Fi, eFuse calibration via <code>analogReadMilliVolts()</code> and the AVR Secret Voltmeter (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a>); SMA 50 Hz notch tuning and relay hysteresis (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2</a>); nonlinear NTC lookup tables (LUT) and multi-point OLS regression (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3</a>); native ESP32 8-bit DAC on GPIO25/26, <code>uint8_t</code> clamping and 2nd-order RC filters (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4</a>).</div>

<div class="callout ok"><strong>Quick review — core formulas of chapter 8.</strong> Quantization step: <code>1 LSB = Vref / 2^N</code>. Aliased frequency: <code>f_alias = |f_in − round(f_in / f_s) · f_s|</code>. First-order RC cutoff: <code>f_c = 1 / (2·π·R·C)</code>. PWM+RC ripple estimate: <code>V_pp ≈ V_HIGH · D · (1 − D) / (f_PWM · R · C)</code> (peaks at <code>D = 50%</code>). 99 % settling time: <code>t_99% ≈ 4.605 · R · C</code>. Loaded RC output: <code>V_out = V_open · R_load / (R + R_load)</code>. Empty-capacitor peak pin current (theoretical upper bound): <code>I_peak ≈ V_HIGH / R</code> (real pins have ~25 Ω internal resistance, so actual peak is lower yet still dangerous at small R).</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "the chart looks smooth, so the measurement is right, and software can fix anything".</strong> That single misconception links almost every wrong answer in this chapter. A smooth SMA chart still sits +3 °C too high when AVCC sags (Q1); a 10 Hz digital filter still passes 50 Hz hum once it aliases to 2 Hz (Q2); a smooth integer EMA can stall 7 LSB short forever (Q3); and no line of firmware can stop a 10 kΩ load from halving an unbuffered RC filter voltage or save a pin from an over-40 mA capacitor surge (up to ~100 mA theoretical at R = 50 Ω, Q8). Fix the physics and analog front-end first, then filter and calibrate in firmware.</p></div>

<div class="callout danger"><strong>Electrical safety reminder.</strong> Mains electricity (220 V AC) is never a practice target without qualified supervision — use isolated modules or simulation only. Never submerge a bare microcontroller board or non-waterproof sensor in ice/boiling water when calibrating (Q5): use a sealed waterproof probe. Respect pin voltage limits (<code>−0.5 V .. VCC + 0.5 V</code> on ATmega328P, <code>0 .. 3.3 V</code> on ESP32 — never feed 5 V into an ESP32 pin) and current limits (40 mA absolute max per ATmega328P I/O pin): never connect a large capacitor, motor or relay coil directly to a GPIO pin (Q8).</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">ADC in depth</span><span class="lz-d">LSB, ENOB, Vref drift, Nyquist aliasing, RC anti-aliasing, ESP32 nonlinearity.</span></div>
  <div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Digital filtering</span><span class="lz-d">Circular SMA, fixed-point EMA, Median-5 spike rejection, hysteresis.</span></div>
  <div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Calibration</span><span class="lz-d">Offset &amp; gain, wide two-point span, LUT/OLS, EEPROM A/B + CRC-16.</span></div>
  <div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Analog outputs</span><span class="lz-d">ESP32 DAC clamping, PWM+RC ripple vs t99%, op-amp buffer, pin protection.</span></div>
  <div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Lab 8 &amp; Milestone</span><span class="lz-d">Four C test suites and the analog pipeline spec for your capstone project.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 — Analog out &amp; drive</span><span class="lz-v">DAC or high-fPWM + RC filter + op-amp buffer (or MOSFET driver for power loads)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Calibration &amp; NVM</span><span class="lz-v">Two-point / LUT conversion + CRC-16 + A/B slots + Range Guard in EEPROM/NVS</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Digital DSP</span><span class="lz-v">Median-5 (temp copy) → fixed-point EMA / SMA → hysteresis before relay or JSON</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — Analog front-end &amp; ADC</span><span class="lz-v">Source impedance ≤ 10 kΩ, RC anti-aliasing filter, stable Vref, safe pin voltage</span></div>
</div>

<h3>What an interviewer will ask</h3>
<ul>
  <li><strong>"Your ADC reading is noisy and drifts whenever a servo starts. What do you check first — software filter or hardware?"</strong> (Q1, Q2)</li>
  <li><strong>"You must filter a sensor on an 8-bit MCU with no FPU, and it gets occasional single-sample spikes. What pipeline do you write?"</strong> (Q3, Q4)</li>
  <li><strong>"How do you store factory calibration constants in EEPROM/Flash so a power cut never bricks or corrupts the device?"</strong> (Q6)</li>
</ul>
<p><strong>Model answer to the third one:</strong> "Never overwrite one slot in place and never trust a magic byte alone. I version the struct, protect all payload bytes with CRC-16 or CRC-32, alternate writes between two A/B slots with a monotonic sequence counter, and validate the loaded gain and offset against a Range Guard before using them. If power dies mid-write, the new slot fails CRC and the firmware falls back cleanly to the last good slot."</p>

<h3>At the company</h3>
<p>Hardware and firmware teams treat analog I/O as an <strong>Error Budget</strong> from day one: sensor tolerance, resistor divider tolerance, Vref drift, ADC quantization and PCB noise are summed before anyone writes a line of filter code. On the factory line, end-of-line (EOL) test jigs inject two known physical references near the extremes of the range (never 2 °C apart), compute gain and offset, store them in a protected calibration partition with CRC and A/B redundancy separate from OTA firmware, and verify every analog output with an oscilloscope under real load so load droop and ripple stay inside specification.</p>
<p><strong>Why teams take calibration and NVM integrity so seriously:</strong> A famous real-world reminder of unchecked scaling/gain errors is <a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">NASA's Mars Climate Orbiter (September 1999)</a>, lost when ground software supplied thruster impulse in pound-force-seconds while flight software expected newton-seconds (~4.45× gain mismatch). On the hardware side, the Microchip ATmega328P datasheet itself (<em>Preventing EEPROM Corruption</em>) warns that low VCC or power loss during a write corrupts EEPROM locations unless Brown-Out Detection (BOD) and integrity checks are enabled. <em>Illustrative field scenario:</em> imagine a cold-chain medical refrigerator logger or industrial pressure gauge losing power mid-recalibration on a single-slot EEPROM that only checks a <code>magic</code> byte — on reboot, <code>magic</code> passes while the torn <code>gain</code> silently turns a real 4 °C vaccine fridge into a bogus 18 °C alarm (or worse, masks a 12 °C excursion as a safe 4 °C), which is why production devices pair BOD with CRC-16, A/B slots and a Range Guard.</p>

<p>To verify every number behind the eight questions yourself, compile and run <code>chay/emb-8-6-quiz/01-dap-an.c</code> (<code>cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-6-quiz/01-dap-an chay/emb-8-6-quiz/01-dap-an.c -lm</code>). Real lines from its run (examples using the assumptions stated in each question):</p>
<div class="out">== Q1: Nguon AVCC tut 5.00 V -&gt; 4.50 V (LM35 27.0 C = 0.270 V vs chiet ap 50%) ==
AVCC=5.00 V | LM35 raw=55 -&gt; cong thuc 5V: 27.10 C (lech +0.10 C) | Pot raw=512 (50.0%)
AVCC=4.50 V | LM35 raw=61 -&gt; cong thuc 5V: 30.03 C (lech +3.03 C) | Pot raw=512 (50.0%)
Vref=1.10 V noi (khong phu thuoc AVCC) | LM35 raw=251 -&gt; 27.02 C (lech +0.02 C)
== Q2: Nhieu luoi 50 Hz lay mau o fs = 48 Hz (khong co RC chong gap tan) ==
f_in=50 Hz, f_s=48 Hz =&gt; f_alias=2 Hz (lech lon nhat 8 mau dau so voi sin 2 Hz: 9.99e-16)
Loc RC phan cung 10 kOhm + 1 uF: fc=15.92 Hz, suy giam tai 50 Hz con 30.3% bien do
== Q3: EMA alpha=1/8 (x=500 on dinh, khoi tao y=0, chay 100 mau) ==
EMA ngay tho y += (500 - y)/8  : ket cung tai y=493 (lech -7 LSB vi (500-493)/8 = 0)
EMA dau phay tinh S=S-(S&gt;&gt;3)+x : S=4000, y=S&gt;&gt;3=500 (lech 0 LSB)
== Q4: Gai xung 980 tren nen 500 va buoc chuyen muc — SMA-5 vs Median-5 (copy) vs in-place ==
1 gai 980 tren nen 500: SMA-5 = 596 (vot +96 LSB) | Median-5 (copy) = 500 (khong doi)
sau khi ha xuong 500 (mau thu 3, idx=0): Median-5 dung=500 | in-place=600 (buf=[500,500,600,600,600])
== Q5: Nhieu +1 LSB o moc tren — 2 diem gan (24..26 C) vs 2 diem rong (0..100 C) ==
2 diem gan 24..26 C (dx=12 LSB, lech +1 LSB -&gt; 13 LSB): tai 100 C doc 94.15 C (sai -5.85 C)
2 diem rong 0..100 C (dx=600 LSB, lech +1 LSB -&gt; 601 LSB): tai 100 C doc 99.83 C (sai -0.17 C)
== Q6: EEPROM 1 khe bi mat dien cat ngang tai byte 11 vs CRC-16 + khe A/B ==
Ban ghi cu hop le  : magic=0xCA1B seq=2 gain=0.127950 offset=-12.50 crc=0xE3DC
Ban ghi bi xe (11B): magic=0xCA1B seq=3 gain=0.130000 offset=-12.50 crc_luu=0xE3DC != crc_tinh=0xB78A
== Q7: PWM 5.0 V D=50% qua loc RC bac 1 (so sanh tang C vs tang f_PWM) ==
Goc    (490.20 Hz, 10k +   1 uF): Vpp=254.78 mVpp | t99=  46.05 ms
Tang C (490.20 Hz, 10k + 100 uF): Vpp=  2.55 mVpp | t99=4605.17 ms (cham gap 100x)
Tang f (31.37 kHz Phase-Correct, N=1): Vpp=  3.98 mVpp | t99=  46.05 ms (Fast PWM 62.50 kHz + WGM12: 2.00 mVpp)
== Q8: Hieu ung tai sau RC (R=10 kOhm, V_open=2.500 V) &amp; dong dinh nap tu ==
Noi thang R_load=10 kOhm sau R=10 kOhm: V_out=1.250 V (sut -50.0%)
Ha R=50 Ohm noi chan UNO 5.0 V        : I_peak ly thuyet=100.0 mA (noi tro chan ~25 Ohm: ~66.7 mA, van &gt; 40 mA)
Giu R=10 kOhm + dem op-amp (R_in&gt;&gt;R)  : I_peak=0.50 mA, V_out=2.500 V</div>

<h3>🔌 Try it in your browser (Falstad &amp; Wokwi)</h3>
<ol>
  <li><strong>Falstad (see Q7 ripple &amp; Q8 load droop live, no account):</strong> Open the Falstad link below → <em>Circuits → Blank Circuit</em> → place a 0–5 V square wave source (<code>490 Hz</code>, 50 % duty: 2.5 V DC offset + 2.5 V max amplitude) feeding <code>R = 10 kΩ</code> in series with <code>C = 1 µF</code> to GND. Right-click the R–C junction → <em>View in Scope</em> (~2.50 V with ~255 mVpp ripple). Raise frequency to <code>31370 Hz</code> (ripple shrinks to ~4 mVpp), then wire a <code>10 kΩ</code> load from that junction to GND to watch the output drop to <strong>1.25 V</strong> — and insert an op-amp voltage follower before the <code>10 kΩ</code> load to bring it back to <strong>2.50 V</strong>.</li>
  <li><strong>Wokwi Arduino UNO (see Q3, Q6 &amp; Q7 in firmware, no login):</strong> Open the Wokwi link below, call <code>analogWrite(9, 128);</code> in <code>setup()</code>, and click <code>+</code> to connect either an LED + <code>220 Ω</code> resistor or Wokwi's <strong>Logic Analyzer</strong> to pin <code>D9</code>. Add <code>TCCR1B = (TCCR1B &amp; 0xF8) | 0x01;</code> (and optionally <code>TCCR1B |= (1 &lt;&lt; WGM12);</code>) to inspect the PWM jump from 490 Hz to 31.37 kHz (or 62.5 kHz). <em>Note:</em> Wokwi is a digital simulator with no analog voltmeter or RC model — use Falstad above (or <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> if you want a virtual multimeter on <code>D9</code>), and use Wokwi's Serial Monitor + Reset button to test fixed-point EMA (<code>493</code> vs <code>500</code>) and A/B EEPROM persistence.</li>
</ol>

<p>If any question felt shaky, revisit <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">Lab 8.5</a> to re-run the C test suites or jump back to the specific lesson in the checklist. Ready for real physical sensors and motors? Continue to <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">Chapter 9 — Environment sensors</a>.</p>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Test fixed-point EMA, Median-5 and EEPROM A/B slots in the browser without signing in.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Watch Q7 and Q8 live on the scope: change PWM frequency from 490 Hz to 31 kHz and attach a 10 kΩ load with and without an op-amp buffer.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip ATmega328P Datasheet (Atmel-7810)</span><span class="lc-sub">Official reference for ADC Vref/ADMUX, EEPROM endurance, Timer1 prescalers and the 40 mA absolute pin current limit.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 8.5 — Chapter 8 Lab &amp; Project Milestone 8</span><span class="lc-sub">Practice all 19 pure-C functions covering ADC, digital filters, calibration and PWM+RC outputs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ điện áp tham chiếu ADC tới ngõ ra tương tự lọc RC, trong tám câu</h2>
<p class="lead">Tám câu tình huống đi theo đúng thứ tự chương 8 (mỗi bài dạy hai câu, từ 8.1 tới 8.4): nguồn USB tụt áp trên LM35 so với chiết áp, nhiễu điện lưới 50 Hz gập thành 2 Hz do aliasing, vùng chết của EMA số nguyên, lỗi sắp xếp trực tiếp phá bộ đệm vòng Median-5, bẫy hiệu chuẩn hai điểm quá gần nhau, mất điện xé dữ liệu trong EEPROM một khe, đánh đổi gợn sóng và tốc độ của PWM+RC, cùng sụt áp tải và dòng đỉnh nạp tụ trên chân GPIO. Hãy trả lời bằng trí nhớ trước, rồi đọc MỌI lời giải thích — kể cả câu bạn làm đúng.</p>
<p>Chương này đi tiếp trực tiếp từ những bài bạn đã học ở IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">5.1 vào/ra tương tự &amp; PWM</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">5.4 làm mượt cảm biến</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">6.4 đo nhiệt độ LM35</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">9.1 EEPROM</a>) và đào sâu xuống tới tầng silic, toán học và các lỗi thật hay gặp trên board lẫn biểu đồ backend.</p>

<h3>Thuật ngữ dùng trong các câu hỏi</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Vref / AVCC (điện áp tham chiếu)</span><span class="v">Cây thước để ADC đem so với điện áp vào Vin; mặc định trên Arduino UNO là AVCC (nguồn nuôi), nên sẽ tụt mỗi khi nguồn USB sụt áp.</span></div>
  <div class="kv"><span class="k">LSB (bậc lượng tử nhỏ nhất)</span><span class="v">Một bậc của ADC: <code>1 LSB = Vref / 2^N</code> (vd 5 V / 1024 ≈ 4,88 mV trên UNO 10 bit), tức mức đổi điện áp nhỏ nhất làm mã raw nhảy 1 đơn vị.</span></div>
  <div class="kv"><span class="k">ENOB (số bit hiệu dụng)</span><span class="v">Độ phân giải thực sự dùng được của ADC sau khi nhiễu điện và méo ăn bớt số bit danh định (vd ADC 12 bit trên MCU thường chỉ đạt khoảng 9–10,5 ENOB ngoài thực tế).</span></div>
  <div class="kv"><span class="k">Bandgap (nguồn tham chiếu nội)</span><span class="v">Nguồn điện áp chuẩn tích hợp bên trong chip (~1,1 V danh định trên ATmega328P, dung sai xuất xưởng 1,0–1,2 V) dựa trên vật lý bán dẫn nên hầu như không trôi khi VCC/AVCC tụt áp.</span></div>
  <div class="kv"><span class="k">Ratiometric vs Absolute (đo tỷ lệ vs tuyệt đối)</span><span class="v">Cảm biến tỷ lệ (chiết áp) tụt áp cùng Vref nên tự triệt tiêu trôi nguồn; cảm biến tuyệt đối (LM35) xuất mức V cố định nên Vref tụt làm mọi số đọc bị lệch.</span></div>
  <div class="kv"><span class="k">Aliasing (gập tần số)</span><span class="v">Mọi tần số cao hơn fs / 2 sẽ gập xuống |fin − k·fs| ngay khi lấy mẫu và trở nên không thể phân biệt với sóng tần số thấp thật.</span></div>
  <div class="kv"><span class="k">EMA (trung bình trượt hàm mũ)</span><span class="v">Bộ lọc thông thấp đệ quy một dòng; phép chia nguyên ngây thơ cắt cụt sai khác nhỏ về 0 (vùng chết), còn dấu phẩy tĩnh nhân hệ số sẽ xoá vùng chết này.</span></div>
  <div class="kv"><span class="k">Median-5 &amp; FIFO (trung vị &amp; vào trước ra trước)</span><span class="v">Lấy số ở giữa của 5 mẫu gần nhất để diệt gai xung; phải chép ra mảng tạm trước khi sắp xếp để bộ đệm vòng giữ đúng thứ tự thời gian (FIFO).</span></div>
  <div class="kv"><span class="k">Two-point calibration (hiệu chuẩn hai điểm)</span><span class="v">Kẻ đường thẳng (hệ số gain + bù lệch offset) qua hai mốc chuẩn đã biết; đặt hai mốc quá gần sẽ khuếch đại nhiễu như đòn bẩy khi ngoại suy.</span></div>
  <div class="kv"><span class="k">Power-loss tearing &amp; CRC-16 (xé dữ liệu khi mất điện)</span><span class="v">Mất điện lúc đang ghi dở để lại bản ghi lai nửa cũ nửa mới; CRC-16 phát hiện hỏng dữ liệu và hai khe A/B giữ lại bản sạch để lùi về.</span></div>
  <div class="kv"><span class="k">Range Guard (hàng rào kiểm biên)</span><span class="v">Kiểm tra hợp lệ trong firmware nhằm chặn các hệ số hiệu chuẩn phi lý (như gain ≤ 0, NaN hay offset vượt khung) trước khi áp dụng, kể cả khi bản ghi qua được CRC.</span></div>
  <div class="kv"><span class="k">Ripple Vpp &amp; t99% (gợn sóng &amp; thời gian ổn định)</span><span class="v">Biên độ răng cưa còn dư sau mạch lọc PWM+RC (~VHIGH·D·(1−D)/(fPWM·R·C)) so với thời gian đạt 99 % mức mới (~4,605·R·C).</span></div>
  <div class="kv"><span class="k">Voltage follower (mạch đệm lặp điện áp)</span><span class="v">Op-amp nối thẳng ngõ ra về ngõ vào âm (−): hệ số khuếch đại bằng 1, trở kháng vào rất lớn (không kéo tải mạch lọc RC) và trở kháng ra nhỏ để lái mạch phía sau.</span></div>
  <div class="kv"><span class="k">RRIO (Rail-to-Rail Input/Output)</span><span class="v">Op-amp có điện áp vào và ra vươn gần sát cả hai cực nguồn nuôi (0 V và 3,3 V/5 V), rất cần trên mạch MCU nguồn đơn (vd MCP6001/MCP6002).</span></div>
  <div class="kv"><span class="k">Flyback diode (diode dập xung ngược)</span><span class="v">Diode mắc song song ngược chiều với tải cảm (cuộn relay, động cơ) để dẫn vòng và triệt xung điện áp cảm ứng ngược rất cao sinh ra ngay khi ngắt dòng.</span></div>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi phân biệt được phép đo tuyệt đối (LM35) với phép đo tỷ lệ (chiết áp) và dự đoán được chuyện gì xảy ra khi nguồn USB AVCC tụt từ 5,0 V xuống 4,5 V (bài 8.1).</li>
  <li>Tôi tính được tần số gập <code>|fin − k·fs|</code> và giải thích được vì sao bộ lọc số không thể cứu hiện tượng aliasing sau khi ADC đã lấy mẫu (bài 8.1).</li>
  <li>Tôi biết vì sao <code>y += (x - y) / 8</code> kẹt trong vùng chết và cách dấu phẩy tĩnh <code>S = S - (S &gt;&gt; 3) + x</code> chữa dứt điểm mà không cần <code>float</code> (bài 8.2).</li>
  <li>Tôi giải thích được vì sao sắp xếp trực tiếp bộ đệm vòng làm hỏng bộ lọc trung vị, và vì sao Median-5 loại sạch gai xung mà SMA-5 bị kéo lệch (bài 8.2).</li>
  <li>Tôi biết vì sao hai mốc hiệu chuẩn phải trải rộng gần hai đầu dải đo, và vì sao chỉ kiểm <code>magic</code> sẽ thua trước mất điện xé dữ liệu nếu thiếu CRC-16, hai khe A/B và Range Guard (bài 8.3).</li>
  <li>Tôi giải thích được vì sao nâng <code>fPWM</code> trên Timer1 giảm gợn RC mà không làm chậm <code>t99%</code>, và vì sao tải nối thẳng gây sụt áp còn điện trở lọc 50 Ω gây nguy hiểm cho chân GPIO (bài 8.4).</li>
</ul>

<div class="callout warn"><strong>Chưa kiểm trong tám câu này.</strong> Bộ quiz chỉ lấy mẫu các ý cốt lõi, không phủ hết mọi mục. Hãy ôn riêng: xung đột <code>ADC2</code> với Wi-Fi trên ESP32, hiệu chuẩn eFuse qua <code>analogReadMilliVolts()</code> và mẹo Secret Voltmeter trên AVR (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a>); chọn cửa sổ SMA triệt 50 Hz và độ trễ hysteresis chống rung relay (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2</a>); bảng tra LUT cho cảm biến phi tuyến NTC và hồi quy đa điểm OLS (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-3-hieu-chuan">8.3</a>); DAC 8 bit nội trên GPIO25/26 của ESP32, kẹp biên <code>uint8_t</code> và bộ lọc RC bậc 2 (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">8.4</a>).</div>

<div class="callout ok"><strong>Ôn nhanh — các công thức cốt lõi của chương 8.</strong> Bước lượng tử hoá: <code>1 LSB = Vref / 2^N</code>. Tần số gập: <code>f_alias = |f_in − round(f_in / f_s) · f_s|</code>. Tần số cắt lọc RC bậc 1: <code>f_c = 1 / (2·π·R·C)</code>. Ước lượng gợn PWM+RC: <code>V_pp ≈ V_HIGH · D · (1 − D) / (f_PWM · R · C)</code> (lớn nhất tại <code>D = 50%</code>). Thời gian ổn định 99 %: <code>t_99% ≈ 4,605 · R · C</code>. Áp ra RC khi mang tải: <code>V_out = V_open · R_load / (R + R_load)</code>. Dòng xung đỉnh nạp tụ rỗng (tối đa lý thuyết): <code>I_peak ≈ V_HIGH / R</code> (chân thật có nội trở ~25 Ω nên thực tế thấp hơn, nhưng vẫn nguy hiểm khi R quá nhỏ).</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đồ thị lọc ra mượt nghĩa là đo đúng, và phần mềm sửa được mọi lỗi".</strong> Một hiểu nhầm duy nhất này nối liền hầu hết các đáp án sai của cả chương. Đồ thị lọc SMA mượt mà vẫn lệch +3 °C khi nguồn AVCC tụt áp (câu 1); bộ lọc số 10 Hz vẫn cho nhiễu 50 Hz đi thẳng qua một khi nó đã gập thành 2 Hz (câu 2); bộ lọc EMA số nguyên êm ru có thể kẹt chết cách giá trị thật 7 LSB mãi mãi (câu 3); và không dòng firmware nào cản nổi tải 10 kΩ kéo sụt một nửa áp lọc RC hay cứu chân chip khỏi xung dòng nạp tụ vượt 40 mA (tối đa lý thuyết ~100 mA khi R = 50 Ω, câu 8). Hãy xử lý vật lý và mạch tương tự trước, rồi mới lọc và hiệu chuẩn bằng firmware.</p></div>

<div class="callout danger"><strong>Nhắc lại an toàn điện.</strong> Điện lưới 220 V AC tuyệt đối không phải đối tượng tự tập khi chưa có người có chuyên môn giám sát — chỉ dùng module cách ly hoặc mô phỏng. Không nhúng bo mạch vi điều khiển trần hay cảm biến không chống nước vào nước đá/nước sôi khi hiệu chuẩn (câu 5): phải dùng đầu dò kín chống nước. Tôn trọng giới hạn điện áp chân (<code>−0,5 V .. VCC + 0,5 V</code> trên ATmega328P, <code>0 .. 3,3 V</code> trên ESP32 — cấm đưa 5 V vào chân ESP32) và giới hạn dòng (tuyệt đối tối đa 40 mA mỗi chân I/O ATmega328P): không nối thẳng tụ lớn, động cơ hay cuộn relay vào chân GPIO (câu 8).</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">ADC chuyên sâu</span><span class="lz-d">LSB, ENOB, trôi Vref, gập tần Nyquist, lọc RC chống gập tần, ESP32 phi tuyến.</span></div>
  <div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Lọc số</span><span class="lz-d">SMA bộ đệm vòng, EMA dấu phẩy tĩnh, Median-5 diệt gai xung, hysteresis.</span></div>
  <div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Hiệu chuẩn</span><span class="lz-d">Offset &amp; gain, 2 điểm trải rộng, LUT/OLS, lưu EEPROM A/B + CRC-16.</span></div>
  <div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Ngõ ra tương tự</span><span class="lz-d">Kẹp biên DAC ESP32, đánh đổi gợn/tốc độ PWM+RC, đệm op-amp, bảo vệ chân.</span></div>
  <div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Lab 8 &amp; Mốc dự án</span><span class="lz-d">Bốn bộ test C thuần và hồ sơ đường ống tương tự cho đề tài của bạn.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Ngõ ra &amp; lái tải</span><span class="lz-v">DAC hoặc PWM tần số cao + lọc RC + đệm op-amp (hoặc mạch lái MOSFET cho tải công suất)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Hiệu chuẩn &amp; bộ nhớ bền</span><span class="lz-v">Quy đổi 2 điểm / LUT + CRC-16 + hai khe A/B + Range Guard trong EEPROM/NVS</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Lọc số (DSP)</span><span class="lz-v">Median-5 (mảng tạm) → EMA dấu phẩy tĩnh / SMA → hysteresis trước relay hoặc JSON</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Tiền xử lý &amp; ADC</span><span class="lz-v">Trở kháng nguồn ≤ 10 kΩ, lọc RC chống gập tần, Vref ổn định, điện áp chân an toàn</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Giá trị ADC đọc về vừa nhiễu vừa nhảy lệch mỗi khi servo quay. Bạn kiểm gì trước — bộ lọc phần mềm hay phần cứng?"</strong> (câu 1, câu 2)</li>
  <li><strong>"Bạn cần lọc một cảm biến trên vi điều khiển 8 bit không có FPU, tín hiệu thi thoảng dính gai xung đơn lẻ. Bạn thiết kế chuỗi lọc thế nào?"</strong> (câu 3, câu 4)</li>
  <li><strong>"Làm sao lưu hệ số hiệu chuẩn nhà máy vào EEPROM/Flash để mất điện đột ngột không bao giờ làm hỏng hay treo thiết bị?"</strong> (câu 6)</li>
</ul>
<p><strong>Câu trả lời mẫu cho câu thứ ba:</strong> "Tuyệt đối không ghi đè vào một ô duy nhất và không chỉ kiểm mỗi byte magic. Tôi đặt trường version cho struct, phủ CRC-16 hoặc CRC-32 lên toàn bộ dữ liệu, ghi luân phiên giữa hai khe A/B kèm số thứ tự seq tăng dần, và kiểm hệ số gain/offset qua hàng rào biên (Range Guard) trước khi dùng. Nếu mất điện giữa chừng, khe mới sẽ rớt CRC và firmware tự lùi sạch sẽ về khe hợp lệ trước đó."</p>

<h3>Ở công ty làm thế nào</h3>
<p>Đội phần cứng và firmware luôn tính <strong>ngân sách sai số (Error Budget)</strong> ngay từ đầu: dung sai cảm biến, dung sai điện trở chia áp, độ trôi Vref, lượng tử hoá ADC và nhiễu PCB được cộng sổ trước khi viết một dòng code lọc. Ở dây chuyền xuất xưởng (EOL jig), thiết bị được cấp hai mốc vật lý chuẩn nằm gần hai đầu dải đo (không bao giờ cách nhau 2 °C), tính ra hệ số gain và offset, ghi vào phân vùng hiệu chuẩn có CRC và dự phòng A/B tách biệt khỏi firmware OTA, rồi đo từng ngõ ra tương tự bằng máy hiện sóng khi có tải thật để chắc chắn độ sụt áp và gợn sóng nằm trong đặc tả.</p>
<p><strong>Vì sao các đội làm sản phẩm rất nghiêm với hiệu chuẩn và tính toàn vẹn bộ nhớ NVM:</strong> Một vụ việc thật nổi tiếng về sai lệch hệ số quy đổi không được kiểm biên là <a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">tàu NASA Mars Climate Orbiter (9/1999)</a>, bị mất vì phần mềm mặt đất xuất xung lực đẩy theo đơn vị pound-lực·giây trong khi phần mềm bay nhận newton·giây (lệch hệ số gain ~4,45×). Về phần cứng bộ nhớ, chính datasheet Microchip ATmega328P (mục <em>Preventing EEPROM Corruption</em>) cũng cảnh báo tụt áp VCC hoặc mất điện khi đang ghi sẽ làm hỏng ô nhớ EEPROM nếu không bật Brown-Out Detection (BOD) và lớp kiểm tra toàn vẹn. <em>Kịch bản minh hoạ ngoài thực địa:</em> giả sử một bộ ghi nhiệt độ tủ vắc-xin y tế hoặc cảm biến áp suất công nghiệp mất điện giữa lúc hiệu chuẩn lại trên EEPROM một khe chỉ kiểm byte <code>magic</code> — khi khởi động lại, <code>magic</code> vẫn qua lọt trong khi hệ số <code>gain</code> bị xé làm tủ 4 °C hiện sai thành 18 °C (hoặc tệ hơn, che giấu tủ nóng 12 °C thành 4 °C an toàn); đó là lý do thiết bị sản xuất bắt buộc ghép BOD với CRC-16, hai khe A/B và Range Guard.</p>

<p>Muốn tự tay kiểm chứng toàn bộ con số đứng sau tám câu hỏi, hãy biên dịch và chạy <code>chay/emb-8-6-quiz/01-dap-an.c</code> (<code>cc -std=c11 -Wall -Wextra -O2 -o chay/emb-8-6-quiz/01-dap-an chay/emb-8-6-quiz/01-dap-an.c -lm</code>). Vài dòng thật trích từ kết quả chạy (ví dụ với giả định ghi rõ trong từng câu):</p>
<div class="out">== Q1: Nguon AVCC tut 5.00 V -&gt; 4.50 V (LM35 27.0 C = 0.270 V vs chiet ap 50%) ==
AVCC=5.00 V | LM35 raw=55 -&gt; cong thuc 5V: 27.10 C (lech +0.10 C) | Pot raw=512 (50.0%)
AVCC=4.50 V | LM35 raw=61 -&gt; cong thuc 5V: 30.03 C (lech +3.03 C) | Pot raw=512 (50.0%)
Vref=1.10 V noi (khong phu thuoc AVCC) | LM35 raw=251 -&gt; 27.02 C (lech +0.02 C)
== Q2: Nhieu luoi 50 Hz lay mau o fs = 48 Hz (khong co RC chong gap tan) ==
f_in=50 Hz, f_s=48 Hz =&gt; f_alias=2 Hz (lech lon nhat 8 mau dau so voi sin 2 Hz: 9.99e-16)
Loc RC phan cung 10 kOhm + 1 uF: fc=15.92 Hz, suy giam tai 50 Hz con 30.3% bien do
== Q3: EMA alpha=1/8 (x=500 on dinh, khoi tao y=0, chay 100 mau) ==
EMA ngay tho y += (500 - y)/8  : ket cung tai y=493 (lech -7 LSB vi (500-493)/8 = 0)
EMA dau phay tinh S=S-(S&gt;&gt;3)+x : S=4000, y=S&gt;&gt;3=500 (lech 0 LSB)
== Q4: Gai xung 980 tren nen 500 va buoc chuyen muc — SMA-5 vs Median-5 (copy) vs in-place ==
1 gai 980 tren nen 500: SMA-5 = 596 (vot +96 LSB) | Median-5 (copy) = 500 (khong doi)
sau khi ha xuong 500 (mau thu 3, idx=0): Median-5 dung=500 | in-place=600 (buf=[500,500,600,600,600])
== Q5: Nhieu +1 LSB o moc tren — 2 diem gan (24..26 C) vs 2 diem rong (0..100 C) ==
2 diem gan 24..26 C (dx=12 LSB, lech +1 LSB -&gt; 13 LSB): tai 100 C doc 94.15 C (sai -5.85 C)
2 diem rong 0..100 C (dx=600 LSB, lech +1 LSB -&gt; 601 LSB): tai 100 C doc 99.83 C (sai -0.17 C)
== Q6: EEPROM 1 khe bi mat dien cat ngang tai byte 11 vs CRC-16 + khe A/B ==
Ban ghi cu hop le  : magic=0xCA1B seq=2 gain=0.127950 offset=-12.50 crc=0xE3DC
Ban ghi bi xe (11B): magic=0xCA1B seq=3 gain=0.130000 offset=-12.50 crc_luu=0xE3DC != crc_tinh=0xB78A
== Q7: PWM 5.0 V D=50% qua loc RC bac 1 (so sanh tang C vs tang f_PWM) ==
Goc    (490.20 Hz, 10k +   1 uF): Vpp=254.78 mVpp | t99=  46.05 ms
Tang C (490.20 Hz, 10k + 100 uF): Vpp=  2.55 mVpp | t99=4605.17 ms (cham gap 100x)
Tang f (31.37 kHz Phase-Correct, N=1): Vpp=  3.98 mVpp | t99=  46.05 ms (Fast PWM 62.50 kHz + WGM12: 2.00 mVpp)
== Q8: Hieu ung tai sau RC (R=10 kOhm, V_open=2.500 V) &amp; dong dinh nap tu ==
Noi thang R_load=10 kOhm sau R=10 kOhm: V_out=1.250 V (sut -50.0%)
Ha R=50 Ohm noi chan UNO 5.0 V        : I_peak ly thuyet=100.0 mA (noi tro chan ~25 Ohm: ~66.7 mA, van &gt; 40 mA)
Giu R=10 kOhm + dem op-amp (R_in&gt;&gt;R)  : I_peak=0.50 mA, V_out=2.500 V</div>

<h3>🔌 Thử nhanh trên trình duyệt (Falstad &amp; Wokwi)</h3>
<ol>
  <li><strong>Falstad (nhìn trực tiếp gợn câu 7 &amp; sụt áp câu 8, không cần tài khoản):</strong> Mở link Falstad bên dưới → chọn <em>Circuits → Blank Circuit</em> → dựng nguồn xung vuông 0–5 V (<code>490 Hz</code>, duty 50 %: đặt DC offset 2,5 V và biên độ đỉnh 2,5 V) nối tiếp <code>R = 10 kΩ</code> rồi tới tụ <code>C = 1 µF</code> xuống GND. Chuột phải vào nút giữa R và C → chọn <em>View in Scope</em> (thấy ~2,50 V kèm gợn ~255 mVpp). Đổi tần số nguồn lên <code>31370 Hz</code> (gợn co còn ~4 mVpp), sau đó mắc thêm tải <code>10 kΩ</code> từ nút này xuống GND để thấy áp tụt một nửa còn <strong>1,25 V</strong> — rồi chèn op-amp đệm lặp điện áp trước tải <code>10 kΩ</code> để kéo lại đúng <strong>2,50 V</strong>.</li>
  <li><strong>Wokwi Arduino UNO (thử firmware câu 3, câu 6 &amp; câu 7, không cần đăng nhập):</strong> Mở link Wokwi bên dưới, gọi <code>analogWrite(9, 128);</code> trong <code>setup()</code> rồi bấm nút <code>+</code> nối một LED + trở <code>220 Ω</code> hoặc <strong>Logic Analyzer</strong> vào chân <code>D9</code>. Thêm dòng <code>TCCR1B = (TCCR1B &amp; 0xF8) | 0x01;</code> (và tuỳ chọn <code>TCCR1B |= (1 &lt;&lt; WGM12);</code>) để soi xung PWM nhảy từ 490 Hz lên 31,37 kHz (hoặc 62,5 kHz). <em>Lưu ý:</em> Wokwi là trình mô phỏng số nên không có đồng hồ đo áp tương tự hay mô hình nạp tụ RC — hãy dùng Falstad ở trên (hoặc <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> nếu muốn kẹp đồng hồ vạn năng ảo vào chân <code>D9</code>), còn trên Wokwi dùng Serial Monitor + nút Reset để kiểm chứng EMA dấu phẩy tĩnh (<code>493</code> so với <code>500</code>) và EEPROM hai khe A/B.</li>
</ol>

<p>Câu nào còn lung lay, hãy quay lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">Lab 8.5</a> để chạy lại các bộ kiểm thử C hoặc mở đúng bài nêu trong danh sách tự kiểm. Sẵn sàng làm việc với cảm biến và động cơ thực thụ? Mời sang <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-1-cam-bien-moi-truong">Chương 9 — Cảm biến môi trường</a>.</p>

<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Thử EMA dấu phẩy tĩnh, Median-5 và hai khe EEPROM A/B ngay trên trình duyệt mà không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Quan sát trực tiếp câu 7 và câu 8 trên dao động ký: tăng tần số PWM từ 490 Hz lên 31 kHz và nối tải 10 kΩ khi có và không có op-amp đệm.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet Microchip ATmega328P (Atmel-7810)</span><span class="lc-sub">Tài liệu chính thức về ADC Vref/ADMUX, độ bền EEPROM, prescaler Timer1 và giới hạn tuyệt đối 40 mA mỗi chân.</span></span>
</a>
<a class="link-card" href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 8.5 — Lab chương 8 &amp; Mốc dự án 8</span><span class="lc-sub">Luyện lại trọn bộ 19 hàm C thuần về ADC, lọc số, hiệu chuẩn và ngõ ra PWM+RC.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You plug an Arduino UNO into a weak lab USB port and AVCC sags from 5.00 V to 4.50 V. Both an absolute LM35 temperature sensor (outputting 0.270 V at 27.0 °C) and a 50 % potentiometer (wired between AVCC and GND) are read with the default Vref = AVCC, while the firmware still converts raw values using a fixed 5.00 V formula. What happens, and how do you fix the LM35 reading?|||Bạn cắm Arduino UNO vào cổng USB yếu ở phòng lab khiến nguồn AVCC tụt từ 5,00 V xuống 4,50 V. Cả cảm biến nhiệt độ tuyệt đối LM35 (xuất đúng 0,270 V ở 27,0 °C) lẫn chiết áp ở vị trí 50 % (nối giữa AVCC và GND) đều đang dùng Vref = AVCC mặc định, còn firmware vẫn quy đổi theo mốc cứng 5,00 V. Kết quả đọc ra thế nào, và cách sửa đúng cho LM35 là gì?",
            "options": [
              "Both the LM35 and the potentiometer read about 10 % too high; averaging 32 samples with SMA removes the error|||Cả LM35 lẫn chiết áp đều đọc cao hơn khoảng 10 %; lấy trung bình trượt SMA 32 mẫu sẽ xoá hết sai số",
              "The potentiometer drifts by 10 % while the LM35 stays at 27.0 °C because the LM35 is an integrated circuit|||Chiết áp bị lệch 10 % còn LM35 vẫn đứng yên ở 27,0 °C vì LM35 là vi mạch tích hợp",
              "The potentiometer stays at raw = 512 (50.0 %) because it is ratiometric, while the LM35 jumps to about 30.0 °C (+3.0 °C); switch LM35 to the internal 1.1 V reference (discard the first sample after switching) or measure Vcc|||Chiết áp giữ nguyên raw = 512 (50,0 %) nhờ đo tỷ lệ, còn LM35 nhảy vọt lên khoảng 30,0 °C (+3,0 °C); hãy chuyển LM35 sang Vref nội 1,1 V (bỏ mẫu đầu sau khi đổi) hoặc đo lại Vcc",
              "Only the raw code of the LM35 drops from 55 to 49, so the firmware displays a lower temperature around 24.3 °C|||Chỉ có mã raw của LM35 tụt từ 55 xuống 49, nên firmware hiển thị nhiệt độ thấp hơn xuống khoảng 24,3 °C"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Right: when AVCC drops from 5.00 V to 4.50 V, the potentiometer output drops in lockstep to 2.25 V, so raw = floor(2.25 × 1024 ÷ 4.50) = 512 (50.0 %) — ratiometric measurements cancel Vref drift. The LM35 still outputs 0.270 V, so raw climbs from 55 to 61 and the fixed 5.00 V formula reports 30.03 °C (+3.03 °C, demo Q1 above). Switching to the internal 1.1 V bandgap (remembering to discard the first sample and calibrating against its 1.0–1.2 V factory spread) makes raw independent of AVCC (251 → 27.02 °C with a 1.10 V reference). The tempting wrong answer is the first one: SMA reduces random noise, never a static Vref bias, and a potentiometer wired to AVCC does not drift with AVCC.|||Đúng: khi AVCC tụt từ 5,00 V xuống 4,50 V, điện áp ra của chiết áp cũng tụt tỷ lệ xuống 2,25 V nên raw = floor(2,25 × 1024 ÷ 4,50) = 512 (50,0 %) — phép đo tỷ lệ tự triệt tiêu trôi Vref. Ngược lại LM35 vẫn xuất 0,270 V nên raw tăng từ 55 lên 61, khiến công thức mốc cứng 5,00 V báo 30,03 °C (lệch +3,03 °C, xem demo Q1 ở trên). Đổi sang nguồn tham chiếu bandgap nội 1,1 V (nhớ bỏ mẫu đầu tiên sau khi đổi và hiệu chuẩn dung sai xuất xưởng 1,0–1,2 V) giúp kết quả không phụ thuộc AVCC (raw = 251 → 27,02 °C với mốc 1,10 V). Phương án hấp dẫn nhất nhưng SAI là phương án đầu: lọc SMA chỉ giảm nhiễu ngẫu nhiên chứ không bao giờ xoá được sai lệch tĩnh do Vref, và chiết áp nối theo AVCC không bị trôi theo AVCC."
          },
          {
            "question": "A vibration sensor board samples its ADC at fs = 48 Hz with no hardware RC filter before the ADC pin. The cable picks up 50 Hz mains hum, and the chart on your Node.js dashboard shows a clean 2 Hz sine wave. You add a 10 Hz low-pass EMA filter in firmware. What happens, and what is the real fix?|||Một mạch đo rung động lấy mẫu ADC ở tần số fs = 48 Hz mà không có mạch lọc RC phần cứng trước chân ADC. Dây cảm biến dính nhiễu điện lưới 50 Hz, và biểu đồ trên dashboard Node.js hiện ra một sóng hình sin mượt 2 Hz. Bạn thêm bộ lọc thông thấp số EMA cắt ở 10 Hz trong firmware. Chuyện gì xảy ra và cách sửa đúng là gì?",
            "options": [
              "The 2 Hz wave passes straight through untouched because 50 Hz already folded to |50 − 48| = 2 Hz at the ADC; add a hardware RC anti-aliasing filter before the ADC pin and raise fs well above 2 × fmax|||Sóng 2 Hz vẫn lọt qua nguyên vẹn vì nhiễu 50 Hz đã gập tần thành |50 − 48| = 2 Hz ngay lúc ADC chốt mẫu; phải đặt mạch lọc thông thấp RC chống gập tần trước chân ADC và nâng fs cao hơn nhiều lần 2 × fmax",
              "The 10 Hz digital EMA blocks the 50 Hz hum completely because 50 Hz is five times higher than the 10 Hz cutoff|||Bộ lọc số EMA 10 Hz chặn sạch nhiễu 50 Hz vì 50 Hz cao gấp năm lần tần số cắt 10 Hz",
              "Lowering the digital EMA cutoff to 5 Hz removes the 50 Hz hum without changing the hardware or sampling rate|||Hạ tần số cắt của EMA số xuống 5 Hz là triệt được nhiễu 50 Hz mà không cần sửa phần cứng hay tần số lấy mẫu",
              "Raising ADC resolution from 10 bits to 12 bits eliminates the 2 Hz ghost wave because smaller LSB steps catch the 50 Hz cycle|||Tăng độ phân giải ADC từ 10 bit lên 12 bit sẽ xoá mất sóng giả 2 Hz vì bước LSB nhỏ hơn sẽ bắt kịp chu kỳ 50 Hz"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Right: by Nyquist–Shannon, any frequency above fs / 2 (24 Hz here) folds down to f_alias = |50 − 1 × 48| = 2 Hz. Demo Q2 shows the first 8 samples of a 50 Hz sine taken at 48 Hz match a real 2 Hz sine to 9.99e-16: after sampling, no digital filter can tell them apart, and a 10 Hz low-pass lets 2 Hz straight through. Only an analog RC anti-aliasing filter before the ADC pin (e.g., 10 kΩ + 1 µF has fc = 15.92 Hz and shrinks 50 Hz to 30.3 % before sampling) together with a higher sampling rate (5–10× fmax in practice) prevents aliasing. The tempting wrong answer is lowering the digital EMA cutoff to 5 Hz: even at 5 Hz, a 2 Hz aliased signal still sits inside the passband.|||Đúng: theo định lý Nyquist–Shannon, mọi tần số cao hơn fs / 2 (ở đây là 24 Hz) đều gập xuống f_alias = |50 − 1 × 48| = 2 Hz. Demo Q2 chứng minh 8 mẫu đầu của sóng 50 Hz lấy ở 48 Hz trùng khít sóng 2 Hz thật tới 9,99e-16: một khi đã lấy mẫu, không bộ lọc số nào phân biệt được, và lọc thông thấp 10 Hz cho 2 Hz đi thẳng qua. Chỉ có mạch lọc RC chống gập tần tương tự đặt TRƯỚC chân ADC (vd 10 kΩ + 1 µF có fc = 15,92 Hz, kéo biên độ 50 Hz xuống còn 30,3 % trước khi chốt mẫu) kết hợp nâng tần số lấy mẫu (thực chiến 5–10× fmax) mới ngăn được aliasing. Phương án hấp dẫn nhưng SAI là hạ tần số cắt EMA xuống 5 Hz: kể cả ở 5 Hz, sóng giả 2 Hz vẫn nằm gọn trong dải cho qua."
          },
          {
            "question": "To avoid slow floating-point math on an ATmega328P (no FPU), a developer writes an integer EMA with alpha = 1/8: y = y + (x - y) / 8; starting at y = 0 while the sensor sits steadily at x = 500. After 100 samples, where is y, and how do you fix it without float?|||Để tránh phép tính số thực (float) chậm trên ATmega328P (không có FPU), một bạn viết bộ lọc EMA bằng số nguyên với alpha = 1/8: y = y + (x - y) / 8; khởi đầu y = 0 trong khi cảm biến giữ yên ở x = 500. Sau 100 mẫu liên tiếp, y đứng ở đâu và cách sửa không dùng float là gì?",
            "options": [
              "y converges smoothly to 500 after about 40 samples, so no change is needed|||y hội tụ mượt về đúng 500 sau khoảng 40 mẫu nên không cần sửa gì",
              "y oscillates between 499 and 501 forever because of integer rounding|||y dao động qua lại giữa 499 và 501 mãi mãi do làm tròn số nguyên",
              "y overflows int16_t and wraps negative around sample 60|||y bị tràn int16_t và quay vòng sang số âm vào khoảng mẫu thứ 60",
              "y gets stuck forever at 493 (−7 LSB truncation dead-zone because (500 − 493) / 8 == 0); fix it with a fixed-point scaled state S = S - (S >> 3) + x; y = S >> 3;|||y kẹt cứng mãi ở 493 (vùng chết cắt cụt −7 LSB vì phép chia nguyên (500 − 493) / 8 == 0); sửa bằng dấu phẩy tĩnh giữ trạng thái phóng đại S = S - (S >> 3) + x; y = S >> 3;"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Right: in integer division, whenever |x − y| < 8 the quotient (x − y) / 8 truncates to 0, so y stops updating at 493 forever (demo Q3 above: y = 493, error −7 LSB). Storing the filter state scaled up by 2^3 = 8 in int32_t S keeps the fractional bits alive: S = S - (S >> 3) + x converges to S = 4000 and y = S >> 3 = 500 (0 LSB error) with only shifts and adds, zero float math (safe for non-negative ADC codes; for signed inputs divide by 8 instead of right-shifting negative ints). The tempting wrong answer is the first one: on paper the formula looks identical to the float EMA, hiding the truncation trap.|||Đúng: trong phép chia nguyên, hễ |x − y| < 8 thì thương (x − y) / 8 bị cắt cụt về 0, nên y đứng chết tại 493 mãi mãi (demo Q3 ở trên: y = 493, lệch −7 LSB). Khi giữ trạng thái lọc phóng đại 2^3 = 8 lần trong biến int32_t S, phần lẻ được bảo toàn: S = S - (S >> 3) + x hội tụ đúng về S = 4000 và y = S >> 3 = 500 (lệch 0 LSB) chỉ bằng phép dịch bit và cộng trừ, không cần float (an toàn cho mã ADC không âm; với dữ liệu có dấu âm thì dùng phép chia thay cho dịch phải). Phương án hấp dẫn nhất nhưng SAI là phương án đầu: trên giấy công thức trông y hệt EMA số thực nên rất dễ lọt qua mắt thường."
          },
          {
            "question": "A water-level sensor sits near 500, with occasional single spikes to 980 when a pump switches. A student implements a 5-sample median filter (Median-5) but sorts the circular buffer buf[5] directly in place instead of copying it to a temporary array first. Why is that broken, and why is Median-5 before EMA better than SMA-5 alone?|||Cảm biến mực nước đứng quanh 500, thỉnh thoảng bị một gai xung đơn lẻ vọt lên 980 lúc bơm đóng ngắt. Một bạn cài đặt bộ lọc trung vị 5 mẫu (Median-5) nhưng lại sắp xếp trực tiếp ngay trên mảng bộ đệm vòng buf[5] thay vì chép ra mảng tạm trước khi sắp xếp. Cách này sai ở đâu, và vì sao đặt Median-5 trước EMA tốt hơn chỉ dùng SMA-5?",
            "options": [
              "Sorting in place only slows the CPU slightly, and SMA-5 handles single spikes better because it averages all five samples|||Sắp xếp tại chỗ chỉ làm CPU chậm thêm một chút, còn SMA-5 xử lý gai đơn lẻ tốt hơn vì lấy trung bình cả năm mẫu",
              "Sorting in place destroys FIFO age order so the write index overwrites a sorted slot instead of the oldest sample (delaying step response); copying to a temp array lets Median-5 reject a 980 spike completely (500 vs 596 for SMA-5)|||Sắp xếp tại chỗ phá nát thứ tự thời gian FIFO khiến con trỏ ghi đè lên ô đã sắp xếp thay vì mẫu cũ nhất (làm trễ phản ứng khi mức đổi); chép sang mảng tạm giúp Median-5 loại sạch gai 980 (giữ 500 so với 596 của SMA-5)",
              "Sorting buf[5] in place causes a stack overflow on Arduino UNO because 5 integers do not fit in 2 KB of SRAM|||Sắp xếp buf[5] tại chỗ gây tràn ngăn xếp trên Arduino UNO vì 5 số nguyên không chứa nổi trong 2 KB SRAM",
              "Median-5 can reject any number of consecutive spikes, even 4 spikes in 5 samples, regardless of how buf[5] is stored|||Median-5 loại được mọi số lượng gai liên tiếp, kể cả 4 gai trong 5 mẫu, bất kể lưu buf[5] theo cách nào"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Right: a circular buffer relies on each slot holding samples in arrival order so idx overwrites the oldest one. Sorting buf[5] in place scrambles ages: demo Q4 shows when the signal drops from 600 to 500, the in-place version keeps overwriting the newly arrived 500s pushed to the front of the array and stays stuck at 600 for two extra samples after a proper Median-5 already settled at 500. For spikes, one 980 value pulls SMA-5 up to 596 (+96 LSB) for five ticks, while Median-5 outputs 500 unchanged (it rejects up to floor(5/2) = 2 outliers per window). The tempting wrong answer is the first one: SMA spreads every spike across the whole window rather than rejecting it.|||Đúng: bộ đệm vòng dựa vào việc các ô giữ nguyên thứ tự thời gian để idx luôn ghi đè mẫu cũ nhất. Sắp xếp trực tiếp buf[5] làm xáo trộn tuổi của mẫu: demo Q4 cho thấy khi tín hiệu hạ từ 600 xuống 500, bản in-place cứ ghi đè lên chính các mẫu 500 mới vào bị đẩy lên đầu mảng nên kẹt ở 600 trễ thêm hai chu kỳ so với Median-5 chuẩn. Về gai xung, một mẫu 980 kéo SMA-5 vọt lên 596 (+96 LSB) suốt năm nhịp, còn Median-5 giữ yên 500 (chịu tối đa floor(5/2) = 2 gai trong cửa sổ 5 mẫu). Phương án hấp dẫn nhưng SAI là phương án đầu: SMA không loại gai mà dàn đều cái gai đó ra cả cửa sổ."
          },
          {
            "question": "A linear temperature circuit has both offset and gain errors (nominal slope 6 LSB/°C). You run a two-point calibration using two close points — room air at 24.0 °C and warm water at 26.0 °C (only 12 LSB apart) — and extrapolate up to 100.0 °C. If the upper calibration point has just +1 LSB of quantization noise, what happens at 100.0 °C and how do you avoid it?|||Một mạch đo nhiệt độ tuyến tính có cả sai số bù lệch (offset) lẫn hệ số (gain), độ dốc danh định 6 LSB/°C. Bạn làm hiệu chuẩn hai điểm bằng hai mốc rất gần nhau — không khí phòng 24,0 °C và nước hơi ấm 26,0 °C (chỉ cách nhau 12 LSB) — rồi ngoại suy lên 100,0 °C. Nếu mốc đo trên chỉ bị dính nhiễu lượng tử hoá đúng +1 LSB, chuyện gì xảy ra ở 100,0 °C và tránh thế nào?",
            "options": [
              "The +1 LSB error over a 12 LSB span skews the slope by ~8 % and explodes to about −5.85 °C at 100.0 °C; pick two calibration points spread near the ends of the working range (e.g., 0 °C and 100 °C, cutting the error to −0.17 °C)|||Sai số +1 LSB trên khoảng 12 LSB làm lệch độ dốc ~8 % và khuếch đại thành khoảng −5,85 °C tại 100,0 °C; hãy chọn hai mốc trải rộng gần hai đầu dải làm việc (vd 0 °C và 100 °C, hạ sai số xuống còn −0,17 °C)",
              "Because +1 LSB is only 0.17 °C, the reading at 100.0 °C can be off by at most ±0.17 °C regardless of how close the two points are|||Vì +1 LSB chỉ tương đương 0,17 °C nên kết quả tại 100,0 °C chỉ lệch tối đa ±0,17 °C bất kể hai mốc gần hay xa nhau",
              "Using two close points is better because the sensor is more linear inside a 2 °C band, so extrapolation to 100 °C is more accurate|||Dùng hai mốc gần nhau tốt hơn vì cảm biến tuyến tính hơn trong dải 2 °C nên ngoại suy lên 100 °C sẽ chính xác hơn",
              "Doing a 1-point offset calibration at 25.0 °C fixes both offset and gain errors without needing a second point at all|||Chỉ cần hiệu chuẩn bù lệch 1 điểm tại 25,0 °C là sửa được đồng thời cả sai số offset lẫn sai số gain mà không cần điểm thứ hai"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Right: slope error scales with noise divided by Δx, and extrapolation multiplies it by (T − T1) / (T2 − T1). Demo Q5 shows +1 LSB over 12 LSB (24..26 °C) makes the slope 2 / 13 instead of 2 / 12, so at 100.0 °C the formula outputs 94.15 °C (error −5.85 °C — ~35× worse than +1 LSB, since 1 LSB = 1/6 °C ≈ 0.167 °C!). Spreading the two points across 0..100 °C (600 LSB span) turns the exact same +1 LSB noise into 99.83 °C (error −0.17 °C). Note: never submerge a bare board or non-waterproof sensor in water; use a sealed waterproof probe. The tempting wrong answer is the second one: it forgets that noise in Δx tilts the whole line like a long lever.|||Đúng: sai số độ dốc tỷ lệ với nhiễu chia cho Δx, rồi phép ngoại suy nhân nó lên gấp (T − T1) / (T2 − T1) lần. Demo Q5 cho thấy +1 LSB trên khoảng 12 LSB (24..26 °C) làm độ dốc thành 2 / 13 thay vì 2 / 12, khiến tại 100,0 °C công thức đọc ra 94,15 °C (sai −5,85 °C — lớn gấp ~35 lần 1 LSB vì 1 LSB = 1/6 °C ≈ 0,167 °C!). Trải rộng hai mốc ra 0..100 °C (khoảng 600 LSB) kéo đúng nhiễu +1 LSB đó xuống 99,83 °C (sai −0,17 °C). Lưu ý an toàn: không nhúng bo mạch trần hay cảm biến không chống nước vào nước, phải dùng đầu dò kín chống nước. Phương án hấp dẫn nhưng SAI là phương án thứ hai: nó quên rằng nhiễu ở Δx làm nghiêng cả đường thẳng như một đòn bẩy dài."
          },
          {
            "question": "An ATmega328P firmware saves struct CalibRecord { magic, version, seq, gain, offset } to a single EEPROM address with EEPROM.put(0, rec). Power cuts off mid-write after byte 11 (magic = 0xCA1B is intact, but float gain is only partially overwritten). On reboot, the code only checks if (rec.magic == 0xCA1B). What happens, and what is the production-grade storage design?|||Firmware trên ATmega328P lưu struct CalibRecord { magic, version, seq, gain, offset } vào duy nhất một địa chỉ EEPROM bằng EEPROM.put(0, rec). Nguồn bị ngắt đột ngột giữa chừng sau byte thứ 11 (magic = 0xCA1B còn nguyên nhưng float gain mới ghi được một phần). Lúc khởi động lại, mã chỉ kiểm if (rec.magic == 0xCA1B). Chuyện gì xảy ra và thiết kế lưu trữ đúng chuẩn công nghiệp là gì?",
            "options": [
              "EEPROM.put() is atomic on AVR, so power loss automatically rolls back the whole struct to the previous valid copy|||EEPROM.put() có tính nguyên tử trên AVR nên khi mất điện toàn bộ struct tự động quay về bản hợp lệ trước đó",
              "Checking magic == 0xCA1B catches the half-written gain because AVR clears magic to 0xFF whenever a write is interrupted|||Kiểm tra magic == 0xCA1B bắt được gain bị ghi dở vì AVR tự xoá magic về 0xFF mỗi khi ghi bị gián đoạn",
              "magic still passes while gain is silently corrupted (power-loss tearing, e.g., 0.130000 instead of 0.520000); protect the record with CRC-16, alternate between two A/B slots with a sequence counter, and apply a Range Guard|||magic vẫn qua lọt trong khi gain bị hỏng âm thầm (xé dữ liệu khi mất điện, vd ra 0,130000 thay vì 0,520000); hãy bảo vệ bản ghi bằng CRC-16, ghi luân phiên hai khe A/B có số thứ tự seq và kiểm hàng rào biên (Range Guard)",
              "Calling EEPROM.put() inside every iteration of loop() prevents corruption by constantly refreshing the bytes|||Gọi EEPROM.put() ở mọi vòng lặp loop() sẽ ngăn hỏng dữ liệu bằng cách liên tục làm mới các byte"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Right: AVR EEPROM writes one byte at a time (a few milliseconds per byte), not atomically. Demo Q6 cuts off byte 11 while overwriting gain 0.127950 with 0.520000: magic stays 0xCA1B, offset stays old (−12.50), and gain becomes a silent hybrid 0.130000! CRC-16 catches the mismatch immediately (0xE3DC != 0xB78A). Writing alternately to two slots A and B (with an incrementing seq) guarantees the older slot stays intact to fall back to, and a Range Guard rejects absurd values even if someone sends a malicious calibration command. The tempting wrong answer is the first one: EEPROM.put() is just a byte loop calling update(), never an atomic transaction; and calling it in loop() would burn out the 100,000-cycle EEPROM endurance.|||Đúng: EEPROM trên AVR ghi từng byte một (vài mili-giây mỗi byte), không hề nguyên tử. Demo Q6 mô phỏng mất điện sau byte 11 khi ghi đè gain 0,520000 lên 0,127950: magic vẫn là 0xCA1B, offset vẫn là −12,50 cũ, còn gain biến thành số lai âm thầm 0,130000! CRC-16 bắt gọn ngay lập tức (0xE3DC != 0xB78A). Ghi luân phiên vào hai khe A và B (kèm số thứ tự seq tăng dần) bảo đảm khe cũ luôn còn nguyên để lùi về, còn Range Guard chặn các giá trị phi lý kể cả khi có lệnh hiệu chuẩn giả mạo. Phương án hấp dẫn nhất nhưng SAI là phương án đầu: EEPROM.put() chỉ là vòng lặp ghi từng byte, không phải giao dịch nguyên tử; còn ghi trong loop() sẽ đốt cháy tuổi thọ 100.000 chu kỳ của EEPROM."
          },
          {
            "question": "You generate 2.50 V from Arduino UNO pin D9 (default 490.20 Hz PWM, 5.0 V, 50 % duty) through a first-order RC filter (R = 10 kΩ, C = 1 µF) and measure about 255 mVpp of ripple — too noisy. Compare two fixes: (1) raise C to 100 µF at 490.20 Hz, vs (2) keep R = 10 kΩ, C = 1 µF and set Timer1 prescaler to N = 1 (31.37 kHz in Arduino's default 8-bit Phase-Correct mode; optionally 62.5 kHz by also switching Timer1 to 8-bit Fast PWM). Which statement is true?|||Bạn tạo 2,50 V từ chân D9 Arduino UNO (PWM mặc định 490,20 Hz, 5,0 V, duty 50 %) qua mạch lọc RC bậc 1 (R = 10 kΩ, C = 1 µF) và đo thấy gợn sóng khoảng 255 mVpp — quá lớn. So sánh hai cách sửa: (1) tăng tụ C lên 100 µF ở 490,20 Hz, so với (2) giữ R = 10 kΩ, C = 1 µF nhưng đặt prescaler Timer1 về N = 1 (31,37 kHz ở chế độ Phase-Correct 8 bit mặc định; tuỳ chọn 62,5 kHz bằng cách chuyển thêm Timer1 sang Fast PWM 8 bit). Nhận định nào đúng?",
            "options": [
              "Both fixes reduce ripple by ~100× AND keep the exact same 46 ms settling time|||Cả hai cách đều giảm gợn ~100× VÀ giữ nguyên cùng thời gian ổn định 46 ms",
              "Fix (1) cuts ripple to 2.55 mVpp but slows 99 % settling 100× (46 ms → 4.6 s); Fix (2) cuts ripple to 3.98 mVpp (31.37 kHz Phase-Correct) or 2.00 mVpp (62.5 kHz Fast PWM) while keeping settling at 46 ms — and leaves Timer0 (millis()) untouched|||Cách (1) kéo gợn xuống 2,55 mVpp nhưng làm thời gian ổn định 99 % chậm gấp 100× (46 ms → 4,6 giây); Cách (2) kéo gợn xuống 3,98 mVpp (31,37 kHz Phase-Correct) hoặc 2,00 mVpp (62,5 kHz Fast PWM) mà vẫn giữ nhanh 46 ms — lại không đụng Timer0 của millis()",
              "Raising fPWM on Timer1 does not change ripple because ripple depends only on duty cycle D and time constant τ = R·C|||Tăng fPWM trên Timer1 không làm giảm gợn sóng vì gợn chỉ phụ thuộc hệ số chu kỳ D và hằng số thời gian τ = R·C",
              "You should change Timer0 prescaler instead of Timer1 so that pin D9 keeps working while millis() speeds up accurately|||Nên đổi prescaler của Timer0 thay vì Timer1 để chân D9 giữ nguyên còn millis() chạy nhanh và chính xác hơn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Right: Vpp ≈ VHIGH·D·(1−D) / (fPWM·R·C), while 99 % settling time is t99 = 4.605·R·C (independent of fPWM). Demo Q7 confirms: baseline is 254.78 mVpp and 46.05 ms; raising C to 100 µF gives 2.55 mVpp but blows t99 up to 4605.17 ms (4.6 s); raising fPWM on Timer1 (pin D9) keeps t99 = 46.05 ms and leaves Timer0 (millis()/delay()) intact. Important register detail: Arduino UNO defaults Timer1 to 8-bit Phase-Correct PWM, so changing only the prescaler (TCCR1B = (TCCR1B & 0xF8) | 0x01;) yields 31.37 kHz (3.98 mVpp); to reach 62.5 kHz (2.00 mVpp) you must also switch Timer1 to 8-bit Fast PWM by setting bit WGM12 (TCCR1B |= (1 << WGM12);). The tempting wrong answer is the first one: increasing C always pays a 1-to-1 penalty in response speed.|||Đúng: Vpp ≈ VHIGH·D·(1−D) / (fPWM·R·C), trong khi thời gian ổn định 99 % là t99 = 4,605·R·C (không phụ thuộc fPWM). Demo Q7 kiểm chứng: mạch gốc có 254,78 mVpp và 46,05 ms; tăng C lên 100 µF hạ gợn xuống 2,55 mVpp nhưng đẩy t99 phình thành 4605,17 ms (4,6 giây); còn nâng fPWM trên Timer1 (chân D9) giữ nguyên t99 = 46,05 ms và không phá Timer0 của millis()/delay(). Lưu ý thanh ghi: Arduino UNO để Timer1 mặc định ở chế độ Phase-Correct 8 bit, nên chỉ đổi prescaler (TCCR1B = (TCCR1B & 0xF8) | 0x01;) → 31,37 kHz (3,98 mVpp); muốn 62,5 kHz (2,00 mVpp) phải chuyển thêm Timer1 sang Fast PWM 8 bit bằng cách đặt bit WGM12 (TCCR1B |= (1 << WGM12);). Phương án hấp dẫn nhất nhưng SAI là phương án đầu: tăng tụ C luôn phải trả giá trực tiếp bằng độ chậm phản ứng."
          },
          {
            "question": "Your RC filter (R = 10 kΩ, C = 1 µF) outputs a clean 2.500 V open-circuit. You wire a 10 kΩ load directly from the filter output to GND, and a teammate suggests replacing the filter resistor R with 50 Ω connected straight to the Arduino UNO 5 V GPIO pin to stop the voltage drop. What goes wrong at both steps, and what is the safe fix?|||Mạch lọc RC của bạn (R = 10 kΩ, C = 1 µF) xuất đúng 2,500 V khi không tải. Bạn nối thẳng tải R_load = 10 kΩ từ ngõ ra lọc xuống GND, rồi một bạn cùng nhóm gợi ý thay điện trở lọc R từ 10 kΩ xuống 50 Ω nối thẳng vào chân GPIO 5 V của Arduino UNO cho đỡ sụt áp. Chuyện gì sai ở cả hai bước và cách sửa an toàn là gì?",
            "options": [
              "The 10 kΩ load has no effect because the capacitor holds 2.500 V constant; replacing R with 50 Ω simply makes charging faster and safer|||Tải 10 kΩ không gây ảnh hưởng vì tụ điện giữ chặt 2,500 V không đổi; thay R thành 50 Ω chỉ giúp nạp tụ nhanh và an toàn hơn",
              "The 10 kΩ load only drops the output by 1 %, and 50 Ω draws just 10 mA from the UNO pin, well inside limits|||Tải 10 kΩ chỉ làm sụt áp khoảng 1 %, và R = 50 Ω chỉ rút 10 mA từ chân UNO, hoàn toàn trong giới hạn an toàn",
              "Replacing R with 50 Ω is the right fix as long as you also remove the capacitor C from the circuit|||Thay R thành 50 Ω là cách sửa đúng miễn là bạn tháo luôn tụ điện C khỏi mạch",
              "The 10 kΩ load forms a voltage divider with R = 10 kΩ and halves the output to 1.250 V (−50 %); lowering R to 50 Ω causes a theoretical capacitor-inrush peak up to ~100 mA (still > 40 mA UNO pin absolute max even with pin resistance). Keep R ≥ 1 kΩ and add an op-amp voltage-follower buffer (or a MOSFET/transistor driver for heavy loads)|||Tải 10 kΩ tạo cầu chia áp với R = 10 kΩ kéo áp tụt một nửa còn 1,250 V (−50 %); hạ R xuống 50 Ω gây dòng xung đỉnh nạp tụ tối đa lý thuyết ≈ 100 mA (thực tế vài chục mA do nội trở chân, vẫn > 40 mA ngưỡng tuyệt đối của chân UNO). Hãy giữ R ≥ 1 kΩ và thêm op-amp đệm lặp điện áp (hoặc mạch lái MOSFET/transistor cho tải nặng)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Right: at DC, R and R_load form a divider so V_out = 2.500 × 10k / (10k + 10k) = 1.250 V (−50 %, demo Q8 above). Dropping R to 50 Ω to fight that droop creates an empty-capacitor surge with theoretical maximum I_peak ≈ 5.0 V / 50 Ω = 100 mA (in practice several tens of mA, roughly ~65 mA due to ~25 Ω GPIO pin internal resistance, yet still > 40 mA absolute maximum per ATmega328P I/O pin — and the theoretical 100 mA is 5× the 20 mA recommended continuous rating). Keeping R = 10 kΩ limits I_peak to a safe 0.50 mA, and buffering the filter output with a single-supply RRIO op-amp voltage follower (such as MCP6001/MCP6002) gives very high input impedance so V_out stays at 2.500 V. For motors or relays, never drive them from an RC filter or GPIO pin: use a transistor/MOSFET stage with a flyback diode and separate supply. The tempting wrong answer is the first one: a capacitor cannot supply steady DC load current through a 10 kΩ series resistor without drooping.|||Đúng: ở chế độ DC, R và R_load tạo thành cầu chia áp nên V_out = 2,500 × 10k / (10k + 10k) = 1,250 V (sụt −50 %, xem demo Q8 ở trên). Hạ R xuống 50 Ω để chống sụt áp lại gây dòng xung đỉnh nạp tụ rỗng tối đa lý thuyết ≈ 5,0 V / 50 Ω = 100 mA (thực tế vài chục mA, cỡ ~65 mA do nội trở chân GPIO khoảng 25 Ω, nhưng vẫn > 40 mA ngưỡng tuyệt đối mỗi chân I/O của ATmega328P; mức 100 mA lý thuyết gấp 5 lần mức 20 mA khuyến nghị dùng liên tục). Giữ R = 10 kΩ giới hạn I_peak ở mức an toàn 0,50 mA, rồi đặt thêm op-amp nguồn đơn RRIO mắc kiểu đệm lặp điện áp (như MCP6001/MCP6002) có trở kháng vào rất cao để giữ vững 2,500 V. Với động cơ hay cuộn relay, tuyệt đối không kéo từ mạch lọc RC hay chân GPIO: phải dùng tầng MOSFET/transistor có diode dập xung ngược (flyback diode) và nguồn riêng. Phương án hấp dẫn nhất nhưng SAI là phương án đầu: tụ điện không thể tự sinh dòng DC liên tục nuôi tải qua điện trở nối tiếp 10 kΩ mà không sụt áp."
          }
        ]
      },
    },
  ],
};
