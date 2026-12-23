/**
 * nhung-iot-chuyen-sau — Chapter 1 — Electricity from zero / Chương 1 — Điện từ số 0
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T06:36. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — Electricity from zero|||Chương 1 — Điện từ số 0",
  description: "Điện áp, dòng điện, điện trở, công suất và đo đạc an toàn.",
  lessons: [
    {
      title: "1.1 — Voltage, current and resistance, pictured as water|||1.1 — Điện áp, dòng điện, điện trở — hình dung bằng dòng nước",
      slug: "emb-1-1-dien-ap-dong-dien",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu điện áp là chênh lệch, dòng điện là dòng chảy của electron, điện trở là chỗ cản; phân biệt mạch kín, hở, chập và chiều dòng quy ước, kèm tám chương trình chạy thật và mạch thử trên Falstad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Electricity from zero</span>
<h2>Voltage is a difference, current is a flow, resistance is what holds it back: the three quantities of every circuit, pictured as water</h2>
<p class="lead">Every circuit you will build in this course — from a single LED to a mini self-driving car — revolves around three quantities: <strong>voltage</strong>, <strong>current</strong> and <strong>resistance</strong>. This lesson helps you <em>see</em> them as water, then run programs to count electrons, move the 0 V reference, and watch open circuits, closed circuits and short circuits behave differently.</p>
<p>In IOT102 you already met these three quantities and the formula <code>V = I × R</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Already covered in IOT102 lesson 3.1</a>: electricity as water in a pipe, why an LED needs a resistor). You <em>used</em> them to compute a 220 Ω resistor. This lesson goes <strong>deeper</strong>: how electrons really move, what "the voltage at a point" really means, why an open circuit still measures 5 V, why a short circuit heats up, and what Arduino pin D13 does at register level. Ohm's law and power are taught properly in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">lesson 1.2</a>; here we only use the formula as a tool.</p>
<p>You need no hardware. Everything runs as C or Node.js on your computer, plus two small circuits in the browser (Falstad and Wokwi) in the 🔌 section. If you do not yet know how to open these simulators, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-9-bat-dau-khi-khong-co">lesson 0.9</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Electrons and current</span><span class="lz-d">What really moves in a wire, and how fast?</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Voltage is a difference</span><span class="lz-d">Why you need a "0 V reference" (GND) before saying 5 V.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Resistance</span><span class="lz-d">What holds the current back, and how much a wire does.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Closed, open, short</span><span class="lz-d">The three states of every circuit and why a short is dangerous.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Current direction</span><span class="lz-d">Why the convention is opposite to the electrons and still works.</span></div>
</div>

<h3>0. The water picture in one image</h3>
<p>Imagine a closed loop of pipe full of water. A <strong>pump</strong> lifts water to a <strong>high tank</strong>; from the high tank the water flows through a <strong>narrow stretch of pipe</strong> down to a <strong>low tank</strong>, and the pump draws water from the low tank back up. Three things decide what happens:</p>
<ul>
  <li>The <strong>height difference</strong> between the two tanks — the bigger it is, the harder the water is pushed.</li>
  <li>The <strong>flow rate</strong> — how many litres per second pass through one cross-section of pipe.</li>
  <li>The <strong>narrowness and length</strong> of the pipe — the narrower and longer, the harder it is for water to pass.</li>
</ul>
<p>In an electric circuit exactly these three things have other names. The table below is the "translation dictionary" you will use throughout the course:</p>
<table><thead><tr><th>In the water system</th><th>In the circuit</th><th>Symbol · unit</th></tr></thead><tbody>
<tr><td>Height difference between two tanks</td><td><strong>Voltage</strong></td><td>V · volt (V)</td></tr>
<tr><td>Water flow (litres/second)</td><td><strong>Current</strong></td><td>I · ampere (A), often mA</td></tr>
<tr><td>Narrowness and length of the pipe</td><td><strong>Resistance</strong></td><td>R · ohm (Ω), kΩ</td></tr>
<tr><td>Pump lifting water to the high tank</td><td>Source: battery, USB port</td><td>supplies voltage, keeps the difference</td></tr>
<tr><td>Low tank (the ground)</td><td>GND — ground, the 0 V reference</td><td>0 V</td></tr>
<tr><td>Valve closed completely</td><td>Open switch, broken wire: <strong>open circuit</strong></td><td>I = 0</td></tr>
<tr><td>Burst pipe, water gushing out</td><td><strong>Short circuit</strong></td><td>very large I</td></tr>
</tbody></table>
<div class="callout warn"><strong>The water picture is only a model.</strong> It is wrong in three places: (1) water falls because of gravity, while electrons are pushed by an electric force; (2) a leaking pipe lets water escape, but electrons do not "leak" from a wire into the air, so the current entering one end of a wire always equals the current leaving the other; (3) when you stop pumping, water keeps sloshing a little, while in an open circuit the current drops to zero almost instantly. Use the water picture to <em>understand</em>, use numbers to <em>calculate</em>.</div>
<p>A small program shows that the two worlds use <strong>the same formula</strong> (flow = difference ÷ resistance), only the units differ. The water side is a toy model with made-up numbers, not a measurement:</p>
<pre><code class="language-c"><span class="tok-comment">// 02-nuoc-va-dien.c: one function for both water and electricity</span>
static double flow(double high, double low, double resistance) {
    return (high - low) / resistance;
}</code></pre>
<div class="out">== Nước (mô hình đồ chơi): bể cao 5.0 m, bể thấp 0.0 m ==
Tình huống               | Độ cản ống | Lưu lượng (lít/giây)
ống bình thường          | 10.0       | 0.500
ống hẹp gấp đôi          | 20.0       | 0.250
van đóng hoàn toàn       | vô cùng    | 0.000
ống vỡ (gần như hết cản) | 0.5        | 10.000

== Điện: nguồn 5.0 V, mass 0.0 V ==
Tình huống               | Điện trở   | Dòng (mA)
mạch bình thường         | 220.0      | 22.727
điện trở gấp đôi         | 440.0      | 11.364
mạch hở (công tắc mở)    | vô cùng    | 0.000
chập mạch (dây nối)      | 0.5        | 10000.000</div>
<p>Read the two tables side by side: a pipe twice as narrow halves the flow; doubling the resistance halves the current; a closed valve and an open switch both give zero flow; a burst pipe and a short circuit both give a <em>very large</em> flow (here 10,000 mA = 10 A across a model resistance of 0.5 Ω, ignoring the source's internal resistance — section 4 gives a more realistic result).</p>

<h3>1. Electrons and current</h3>
<p>All matter is made of atoms. In a <strong>metal</strong> such as copper, each atom lets go of one or a few <strong>electrons</strong> (particles with negative electric charge) that are not held tightly; these are called <strong>free electrons</strong>. They wander between the atoms like a crowd on a station platform. That is why metals are <strong>conductors</strong>. Plastic, rubber and glass hold their electrons tightly, so they are <strong>insulators</strong>: the plastic coat on a wire keeps the current from branching into your hand or into the next wire. Silicon sits between the two — it is a <strong>semiconductor</strong>, the subject of chapter 3.</p>
<p><strong>Electric charge</strong> is measured in <strong>coulombs</strong> (symbol C). One electron carries a tiny charge: 1.602176634 × 10<sup>−19</sup> C (the SI has defined this number exactly since 2019). <strong>Current</strong> is the amount of charge passing a cross-section of wire each second:</p>
<div class="callout ok"><strong>1 ampere (A) = 1 coulomb per second.</strong> 1 mA (milliampere) = one thousandth of an ampere. Like a flow rate of "litres per second", except that the thing flowing is electric charge.</div>
<p>Run <code>01-electron.c</code> to see how many electrons "1 ampere" is, and whether electrons really move fast or slowly:</p>
<div class="out">== 1. Có bao nhiêu electron đi qua mỗi giây? ==
1 culông = 6.242e+18 electron
Dòng 1 A        : 6.242e+18 electron/giây
Dòng LED 13.6 mA: 8.511e+16 electron/giây</div>
<p>Even the mere 13.6 mA of an LED (example with the assumption of a 5 V supply, a 2 V LED drop and a 220 Ω resistor) is <strong>tens of millions of billions of electrons every second</strong>. But each electron moves very slowly:</p>
<div class="out">== 2. Electron trôi chậm thế nào trong dây đồng? ==
Tiết diện 0.25 mm2, dòng 1 A: 0.294 mm/giây
Tiết diện 0.50 mm2, dòng 1 A: 0.147 mm/giây
Tiết diện 1.00 mm2, dòng 1 A: 0.073 mm/giây
Tiết diện 0.50 mm2, dòng LED: 0.00200 mm/giây</div>
<p>Example with the assumption that copper has 8.5 × 10<sup>28</sup> free electrons per cubic metre: at 1 A in a 1 mm² wire the electrons "drift" only about <strong>0.07 mm per second</strong> — far slower than a snail's pace. So why does the lamp light up the instant you flip the switch? Think of a pipe that is <em>already full</em> (or a tube full of marbles): push one more marble in at one end and one pops out at the other almost instantly, although each marble only moved a little. In a wire the <em>signal</em> (the electric field) travels extremely fast, while <em>each electron</em> drifts slowly; the wire is already full of free electrons, so they all nudge forward together.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "electrons run from the battery to the bulb as fast as light".</strong> Wrong. An electron does not "carry energy from the battery to the lamp" like a truck carrying cargo; it is a slow-drifting particle in a wire already full of electrons, and the energy travels through the electric field around the wire. The consequence of misunderstanding: you will think a longer wire makes the lamp "light up later" or that electrons "run out halfway". In reality the current is the same at every point of a series loop, and electrons are not used up: they go round a closed loop, and only the <em>energy</em> turns into light and heat in the LED and the resistor.</p></div>

<h3>2. Voltage is a difference</h3>
<p>Water flows because <em>two tanks have different heights</em>. A tank on the 10th floor connected by a pipe to another tank also on the 10th floor does not flow. Electricity is the same: <strong>voltage is the difference between two points</strong>, and only a difference can push current. The exact definition: <strong>1 volt = 1 joule of energy for each coulomb of charge that passes</strong> — just as height measures how much energy a litre of water gains when it falls. High voltage means every electron has "plenty of energy to hand over" to the load.</p>
<p>A consequence that is often overlooked: <strong>saying "this point is 5 V" is incomplete.</strong> You must say "5 V relative to what?". In digital circuits we pick <strong>GND</strong> (also called ground, 0 V) as the reference and say "5 V" for short, meaning "5 V higher than GND". It is like saying "the building is 30 m tall" — relative to the ground; relative to the basement it would differ. The program <code>03-dien-the.c</code> proves it with a circuit of three series resistors: it computes each node's potential relative to GND, then <strong>moves the 0 V reference to node A</strong> and computes again.</p>
<div class="out">== Mạch nối tiếp: 5.0 V -&gt; 1000 ohm -&gt; nút A -&gt; 2200 ohm -&gt; nút B -&gt; 1800 ohm -&gt; mass ==
Dòng chung I = 1.000 mA

-- Chọn mốc 0 V tại: Mass (GND) --
  Đầu nguồn (+): +5.00 V
  Nút A: +4.00 V
  Nút B: +1.80 V
  Mass (GND): +0.00 V
  Chênh lệch A - B = 2.20 V (điện áp trên điện trở 2200 ohm)

-- Chọn mốc 0 V tại: Nút A --
  Đầu nguồn (+): +1.00 V
  Nút A: +0.00 V
  Nút B: -2.20 V
  Mass (GND): -4.00 V
  Chênh lệch A - B = 2.20 V (điện áp trên điện trở 2200 ohm)</div>
<p>Every "voltage at a point" changes (node B goes from +1.80 V to −2.20 V), but <strong>the difference A − B is still exactly 2.20 V</strong> — and that is what decides the current through the 2200 Ω resistor and how hot it gets. The "voltage at a point" is really the difference between that point and the reference.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Source top (+) · 5.00 V</span><span class="lz-v">the highest tank; everything "falls" from here</span></div>
  <div class="lz-layer"><span class="lz-k">After R1 (1000 Ω) · node A · 4.00 V</span><span class="lz-v">R1 "uses up" 1.00 V of height</span></div>
  <div class="lz-layer"><span class="lz-k">After R2 (2200 Ω) · node B · 1.80 V</span><span class="lz-v">R2 uses 2.20 V — the largest resistor uses the most height</span></div>
  <div class="lz-layer"><span class="lz-k">After R3 (1800 Ω) · GND · 0.00 V</span><span class="lz-v">the low tank; R3 uses the last 1.80 V; total used = 5.00 V = what the source gave</span></div>
</div>
<p>Two takeaways for firmware work: (1) <strong>signals between two boards must share the same GND reference</strong> for "5 V" on one board to mean anything to the other (lesson 1.4 says more about common ground); (2) when you measure with a multimeter or <code>analogRead</code>, you always measure <em>the difference between a point and GND</em>. Lesson 1.3 will teach the voltage divider above in full; here you only need to understand "voltage = height relative to a reference".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — measuring the voltage "at a point" and forgetting the reference.</strong> Students in the IOT102 lab often attach one probe to a sensor pin, leave the other probe hanging, then ask "why does the number jump around". With the second probe not on GND there is no reference: the reading is meaningless. Always ask: "the difference between WHICH TWO points?" — and in a digital circuit the second point is almost always the GND of the <em>same</em> circuit.</p></div>

<h3>3. Resistance: what holds the current back</h3>
<p>The <strong>narrower</strong> and <strong>longer</strong> the pipe, the harder water flows. Wires behave the same: the <strong>resistance</strong> (unit ohm, symbol Ω) of a wire is <code>R = ρ × L ÷ A</code>, where <code>L</code> is the length, <code>A</code> the cross-section area, and <code>ρ</code> (read "rho") is the material's <strong>resistivity</strong> (copper's is small, which is why it makes good wire). The program <code>01-electron.c</code> computes it for a 0.5 mm² copper wire (example with the assumption ρ ≈ 1.7 × 10<sup>−8</sup> Ω·m):</p>
<div class="out">== 3. Điện trở của dây nối (R = rho * L / A) ==
Dây đồng 0.50 mm2, dài    0.1 m: 0.0034 ohm
Dây đồng 0.50 mm2, dài    1.0 m: 0.0340 ohm
Dây đồng 0.50 mm2, dài   10.0 m: 0.3400 ohm
Dây đồng 0.50 mm2, dài  100.0 m: 3.4000 ohm
So với điện trở 220 ohm của mạch LED: dây 10 m chỉ bằng 0.002 lần</div>
<p>A jumper wire a few centimetres long has a resistance of a few thousandths of an ohm — so small that in schematics we treat a wire as <strong>0 Ω</strong>. But a very long wire (tens of metres) or a very thin one has noticeable resistance: that is why long motor leads must be thick enough. When we <em>want</em> to limit the current, we deliberately put a <strong>resistor</strong> (the component) in the circuit: a stretch of "narrow pipe" with a chosen value such as 220 Ω. Lesson 2.1 teaches the colour bands and how to choose one.</p>
<p>The relation between the three quantities (↪ you learned it in IOT102 3.1, lesson 1.2 will dig deeper): through one resistor, <code>I = V ÷ R</code>. Water: flow = height difference ÷ resistance to flow. Raise R and I falls; raise V and I rises. Do not memorise it; substitute numbers yourself — the program <code>08-quet-dien-tro.mjs</code> (Node.js) sweeps the series resistor of an LED and shows "what if the resistor is too small":</p>
<div class="out">== Quét điện trở nối tiếp LED (chân 5 V, LED sụt 2.0 V) ==
R (ohm) | I (mA) | Đánh giá
     47 |   63.8 | VƯỢT giới hạn tuyệt đối ################################
     75 |   40.0 | trên mức khuyến nghị ####################
    100 |   30.0 | trên mức khuyến nghị ###############
    150 |   20.0 | an toàn cho chân ##########
    220 |   13.6 | an toàn cho chân #######
    330 |    9.1 | an toàn cho chân #####
    470 |    6.4 | an toàn cho chân ###
   1000 |    3.0 | an toàn cho chân ##
  10000 |    0.3 | an toàn cho chân 
Không có điện trở (R = 0): (5 - 2) / 0 = Infinity A  =&gt; công thức không còn gì hạn chế dòng</div>
<p>Notice two things. One: with R = 220 Ω the current of 13.6 mA is below the recommended 20 mA per pin of the ATmega328P. Two: as R shrinks the current shoots up; the formula gives infinity at R = 0 — meaning <strong>nothing in the formula limits the current any more</strong>, and whatever is weakest in the circuit (the LED or the chip pin) takes the hit. In real life the current is never infinite, but by then the thing that breaks is usually a component. (The 20 mA recommended and 40 mA absolute-maximum per pin come from the ATmega328P datasheet, Absolute Maximum Ratings section; ↪ the IOT102 lesson 2.2 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Inside the ATmega328</a> already mentioned them.)</p>

<h3>4. Closed circuit, open circuit, short circuit</h3>
<p>Current only flows around a <strong>closed loop</strong>: from the source's (+) terminal, through the load, back to the (−) terminal. There are three states, which look like three stories about a water pipe:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Closed circuit</span><span class="lz-t">A continuous loop with a load</span><span class="lz-d">Water flows through the narrow pipe. Current = V ÷ R. Normal, everything works.</span></div>
  <div class="lz-step"><span class="lz-k">Open circuit</span><span class="lz-t">The loop is broken</span><span class="lz-d">Valve closed. Current = 0. An open switch, a fallen wire, a lifted solder joint or a loose plug are all open circuits.</span></div>
  <div class="lz-step"><span class="lz-k">Short circuit</span><span class="lz-t">A shortcut that hardly resists</span><span class="lz-d">Burst pipe. Current is limited only by the source's internal resistance and the wires: very large, producing heat and fire.</span></div>
</div>
<p>To see the details, the program <code>07-vong-kin.c</code> measures the voltage across <em>each element</em> of a circuit of 5 V source – switch – 220 Ω resistor – LED, first with the switch open and then closed (example with the assumption that the LED drops 2.0 V while conducting):</p>
<div class="out">-- Công tắc MỞ (mạch hở) --
  dòng trong mạch      : 0.00 mA
  sụt áp trên công tắc : 5.00 V
  sụt áp trên điện trở : 0.00 V
  sụt áp trên LED      : 0.00 V
  nguồn cấp 5.00 V, tổng sụt 5.00 V, hiệu = 0.00 V (phải bằng 0)
-- Công tắc ĐÓNG (mạch kín) --
  dòng trong mạch      : 13.64 mA
  sụt áp trên công tắc : 0.00 V
  sụt áp trên điện trở : 3.00 V
  sụt áp trên LED      : 2.00 V
  nguồn cấp 5.00 V, tổng sụt 5.00 V, hiệu = 0.00 V (phải bằng 0)</div>
<p>Read the first block carefully: <strong>when the circuit is open, the switch gap carries the full 5 V</strong>, while the resistor and the LED have 0 V because no current flows through them. Adding up the voltages all the way round the loop always gives 0: whatever the source gives, the elements "use up" exactly that amount (this is Kirchhoff's voltage law, which lesson 1.3 will name). With the switch closed, the 5 V splits into 3 V across the resistor and 2 V across the LED, and a current of 13.64 mA flows through all three.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I measure 5 V but the lamp is off, so the supply is fine and the lamp is broken".</strong> If you place the meter <em>across the gap</em> (both ends of a switch, both ends of a broken wire) you read the full source voltage — precisely because the circuit is open. A voltage being present does not mean current is flowing. The right check: measure across each element while the circuit is closed; the place that carries the whole 5 V with no current is the break. (Lesson 1.5 teaches the multimeter, including continuity mode.)</p></div>
<p>And a short circuit? A real source is not ideal: inside a battery or power supply there is an <strong>internal resistance</strong>, plus the resistance of the wires and connectors. The program <code>04-nguon-that.c</code> uses an example source of 5.0 V with 0.5 Ω internal resistance (an assumption) and tries five different loads. The "heat" columns use the power formula <code>P = V × I</code> (watts) — lesson 1.2 teaches it; here you only need to know that the more watts, the hotter the object.</p>
<div class="out">== Nguồn 5.0 V, nội trở 0.5 ohm ==
Dòng(A) | Áp trên tải(V) | Nhiệt ở tải(W) | Nhiệt trong nguồn(W) | Tình huống
 0.0000 |          5.000 |          0.000 |                0.000 | Mạch hở (công tắc mở)
 0.0227 |          4.989 |          0.113 |                0.000 | Tải 220 ohm
 0.4762 |          4.762 |          2.268 |                0.113 | Tải 10 ohm
 3.3333 |          3.333 |         11.111 |                5.556 | Tải 1 ohm
 9.0909 |          0.455 |          4.132 |               41.322 | Chập mạch (dây 0.05 ohm)</div>
<p>The last row is the one to remember: when shorted (load near 0 Ω) the current reaches <strong>over 9 A</strong> in this model, the voltage across the "load" collapses to 0.455 V, and <strong>almost all of the heat (41 W) is released in the internal resistance of the source and wires</strong>, not where you made the shortcut. That is why a short circuit makes the battery hot, the wires hot and the circuit burn while the load does nothing. The exact numbers depend on the real source, but the nature of the effect does not change.</p>
<div class="callout danger"><strong>A real incident: Samsung Galaxy Note 7 (2016–2017).</strong> In late 2016 Samsung recalled and then stopped selling the Galaxy Note 7 phone because some units caught fire. On 23 January 2017 Samsung announced its investigation results: the cause was the <strong>battery</strong> (a design flaw and a manufacturing flaw — two different faults in the original and the replacement units), confirmed by three independent organisations. Lesson for people who build devices: a lithium battery stores a great deal of energy; when it is shorted or damaged, heat is released faster than it can be dissipated. That is why real products always include battery protection circuits, fuses or resettable fuses, and thorough testing. <em>Your own prevention:</em> use only batteries with a protection circuit, never puncture or bend a battery, never charge with the wrong charger, and never let bare battery wires touch each other (lesson 1.4 covers power supply).</div>
<p>A familiar lab situation: you borrow a KIT from the library and accidentally leave a jumper connecting the 5V pin directly to GND on the UNO board. The board has a <strong>resettable fuse</strong> (polyfuse) protecting your computer's USB port, so it usually just cuts the supply, but <em>do not rely on it</em>: the fuse only protects the USB port, not the LED or the chip pins, and some people have overheated their computer's port. The right habit: check the wiring once <em>before</em> plugging in the USB, and unplug immediately if you notice a strange smell, a hot board, or a USB-port error message on the computer.</p>

<h3>5. The conventional current direction</h3>
<p>Electrons carry negative charge, so in a wire they actually move from the (−) terminal to the (+) terminal. But every book, every schematic and every datasheet draws the current flowing <strong>from (+) to (−)</strong>. This is the <strong>conventional current</strong>. The reason is historical: 18th-century scientists (most famously Benjamin Franklin) labelled one side "positive" and thought electricity "flowed from positive to negative" — more than a century before J. J. Thomson discovered the electron in 1897. By the time it was known that the electron is negative, the old convention was too widely used to change.</p>
<table><thead><tr><th></th><th>Conventional direction (used in schematics)</th><th>Electron direction (reality in a metal wire)</th></tr></thead><tbody>
<tr><td>Flows from…</td><td>(+) terminal → through the load → (−) terminal</td><td>(−) terminal → through the load → (+) terminal</td></tr>
<tr><td>Use it when</td><td>drawing schematics, reading datasheets, writing "a 20 mA current flows into the pin…"</td><td>explaining particle physics, semiconductors (chapter 3)</td></tr>
<tr><td>Example</td><td>the arrow in the diode and LED symbols, anode → cathode</td><td>electrons travel against that arrow</td></tr>
</tbody></table>
<p>Why does a "wrong" convention still work? Because a negative particle moving left causes exactly the same effects as a positive particle moving right: the same heating in a resistor, the same LED glow, the same magnetic field. Every formula we use (<code>I = V ÷ R</code>…) is correct under either view as long as you stay consistent. One note only: in p-type semiconductors (lesson 3.1) the charge carriers really are positive "holes" — there the conventional direction matches the carriers' direction.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — installing the LED backwards.</strong> An LED is a diode: current passes in only one direction, from the long leg, the <strong>anode</strong> (+), to the short leg, the <strong>cathode</strong> (−), the same as the conventional direction. Installed backwards, the LED blocks the current so it <em>does not light</em> and the circuit looks "broken". Do not try to apply a large reverse voltage to an LED: the datasheet states the maximum reverse voltage of an LED, which is usually very low. When an LED does not light, check its direction first (lesson 2.4 covers diodes in depth).</p></div>
<p>Two words you will meet in chip datasheets: <strong>source</strong> (supply current — a HIGH pin pushes current <em>out</em> into the external circuit) and <strong>sink</strong> (absorb current — a LOW pin lets current from the external circuit flow <em>into</em> the pin and down to GND). Both are stated in the conventional direction. Lesson 7.1 is devoted to them.</p>

<h3>6. Inside the chip: pin D13 is a pair of valves</h3>
<p>When you write <code>digitalWrite(13, HIGH)</code>, what happens at chip level? Pin D13 of the Arduino UNO is pin <strong>PB5</strong> (bit number 5 of port B) of the ATmega328P. Two 8-bit <strong>registers</strong> control it (a register is an 8-bit memory cell wired directly to the hardware, like a panel of 8 wall switches; lesson 5.2 teaches it in depth): <code>DDRB</code> chooses the direction of each pin (bit = 1: the pin is an <strong>output</strong>, 0: an <strong>input</strong>) and <code>PORTB</code> chooses the output level (1: HIGH, 0: LOW).</p>
<p>Under the pin sit two transistors used as two valves (lesson 0.2 and lesson 3.4): when the output is HIGH the <strong>upper valve</strong> opens, connecting the pin to VCC (5 V, the "high tank"); when LOW, the <strong>lower valve</strong> opens, connecting the pin to GND (the "low tank"). An output is a <em>tap</em> that lets current flow out to or in from the external circuit. As an <strong>input</strong> both valves are closed: the pin is like a <em>pressure gauge</em> attached to the pipe rather than a tap, drawing almost no current and only sensing the difference to GND.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Your code</span><span class="lz-v"><code>PORTB |= (1 &lt;&lt; PB5);</code> or <code>digitalWrite(13, HIGH)</code></span></div>
  <div class="lz-layer"><span class="lz-k">Registers</span><span class="lz-v">bit 5 of DDRB = 1 (output) and bit 5 of PORTB = 1 (high level)</span></div>
  <div class="lz-layer"><span class="lz-k">Pin driver</span><span class="lz-v">these two bits choose whether the upper or the lower valve opens</span></div>
  <div class="lz-layer"><span class="lz-k">Two transistors</span><span class="lz-v">upper valve connects the pin to VCC (5 V), lower valve connects it to GND (0 V)</span></div>
  <div class="lz-layer"><span class="lz-k">Pin D13</span><span class="lz-v">forces a voltage on the external circuit; current flows out of the pin through the resistor and LED to GND</span></div>
</div>
<p>Bit syntax in C: <code>1 &lt;&lt; 5</code> means "the number 1 shifted left by 5 places" = binary <code>00100000</code> (only bit 5 is 1) — called a <strong>bit mask</strong>. <code>x |= mask</code> <em>sets</em> that bit without touching the others; <code>x &amp;= ~mask</code> <em>clears</em> it (<code>~</code> flips every bit). Lesson 5.3 teaches it fully. The program <code>05-chan-gpio.c</code> uses two "fake registers" made of <code>uint8_t</code> (an unsigned 8-bit integer) and exactly those bit operations, then computes the current through the LED:</p>
<pre><code class="language-c"><span class="tok-comment">// 05-chan-gpio.c (shortened): the same bit operations as real AVR code</span>
static uint8_t DDRB = 0, PORTB = 0;          <span class="tok-comment">// fake registers</span>
#define PB5 5
DDRB  |= (1 &lt;&lt; PB5);     <span class="tok-comment">// pinMode(13, OUTPUT)</span>
PORTB |= (1 &lt;&lt; PB5);     <span class="tok-comment">// digitalWrite(13, HIGH)</span>
PORTB &amp;= ~(1 &lt;&lt; PB5);   <span class="tok-comment">// digitalWrite(13, LOW)</span></code></pre>
<div class="out">-- sau reset --
DDRB   = 00000000  (0x00)
PORTB  = 00000000  (0x00)
  INPUT: trở kháng cao, không ép điện áp (thả nổi)
-- DDRB |= (1 &lt;&lt; PB5) --
DDRB   = 00100000  (0x20)
PORTB  = 00000000  (0x00)
  OUTPUT LOW: van dưới mở, nối chân tới GND -&gt; 0.0 V so với GND
-- PORTB |= (1 &lt;&lt; PB5) --
DDRB   = 00100000  (0x20)
PORTB  = 00100000  (0x20)
  OUTPUT HIGH: van trên mở, nối chân tới VCC -&gt; 5.0 V so với GND
  LED + 220 ohm: dòng = (5.0 - 2.0) / 220 = 13.64 mA
  Mức khuyến nghị 20 mA/chân =&gt; R tối thiểu = 150 ohm; giới hạn tuyệt đối 40 mA =&gt; 75 ohm
-- PORTB &amp;= ~(1 &lt;&lt; PB5) --
DDRB   = 00100000  (0x20)
PORTB  = 00000000  (0x00)
  OUTPUT LOW: van dưới mở, nối chân tới GND -&gt; 0.0 V so với GND</div>
<p>Read it step by step: after reset both registers are 0, so the pin is an input, "floating" (it forces no voltage). Setting bit 5 of <code>DDRB</code> makes the pin an output, LOW by default. Setting bit 5 of <code>PORTB</code> lifts the pin to 5 V and the current through the LED + 220 Ω is 13.64 mA. See? "5 V on the pin" is a matter of <em>which valve is open</em>, and each pin can carry only a limited current, so a series resistor is not optional.</p>
<div class="note-ct"><strong>Link to your backend:</strong> when a device sends a current value to the server, name the field with its unit, for example <code>current_ma</code> or <code>voltage_mv</code>. "13.64" might be mA or… nothing at all; people have been off by a factor of 1000 because one side sent mA and the other read it as A. The integer from <code>analogRead</code> is the same: a server receiving an integer 0–1023 must know Vref and the conversion formula (section 7) before it has "volts".</div>

<h3>7. From voltage to a number: analogRead and volts</h3>
<p>How does the chip "see" a voltage? The <strong>ADC</strong> (analog-to-digital converter) inside the ATmega328P measures the difference between a pin (for example A0) and GND, and outputs a 10-bit integer from 0 to 1023 relative to the reference voltage Vref (5 V on the UNO). According to the ATmega328P datasheet, <code>ADC = Vin × 1024 ÷ Vref</code>. Conversely: <code>Vin ≈ raw × Vref ÷ 1024</code>. (Many tutorials divide by 1023; the two differ by less than one step.) The program <code>06-adc-volt.c</code> runs the two conversion functions; you will paste this very function into the sketch in the 🔌 section:</p>
<pre><code class="language-c">static double adc_to_volt(int raw, double vref) { return raw * vref / 1024.0; }</code></pre>
<div class="out">== analogRead -&gt; vôn (Vref = 5.0 V, 10 bit) ==
raw    0  -&gt;  0.000 V
raw    1  -&gt;  0.005 V
raw  256  -&gt;  1.250 V
raw  512  -&gt;  2.500 V
raw  768  -&gt;  3.750 V
raw 1023  -&gt;  4.995 V
Mỗi bước ADC = 4.88 mV

== vôn -&gt; analogRead ==
0.0 V  -&gt;  raw 0
1.0 V  -&gt;  raw 204
3.3 V  -&gt;  raw 675
5.0 V  -&gt;  raw 1023</div>
<p>Each ADC step corresponds to about 4.88 mV, so 3.3 V on the pin gives 675. A pin at exactly 5 V gives 1023, not 1024, because 10 bits only count up to 1023: one reason why a reading is always "approximate".</p>

<h3>Run it step by step</h3>
<p>Mac and Linux machines usually already have <code>cc</code> (on a Mac, if it is missing, type <code>cc --version</code> and follow the prompt to install the command-line tools). On Windows use WSL (Ubuntu) or install gcc through MSYS2. You only need Node.js 22+ if you run just the <code>.mjs</code> file. From the course root folder:</p>
<pre><code class="language-bash">cd chay/emb-1-1-dien-ap-dong-dien
<span class="tok-comment"># 1) compile and run the seven C demos</span>
for n in 01-electron 02-nuoc-va-dien 03-dien-the 04-nguon-that 05-chan-gpio 06-adc-volt 07-vong-kin; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: done, $(wc -l &lt; "$n.txt") lines"
done
<span class="tok-comment"># 2) the Node.js demo</span>
node 08-quet-dien-tro.mjs &gt; 08-quet-dien-tro.txt 2&gt;&amp;1
cat 04-nguon-that.txt</code></pre>
<p>If all is well you have eight <code>.txt</code> files matching the outputs in this lesson. Try changing numbers in the code (internal resistance, resistors) and guess the result before re-running.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three small circuits, all in the browser, no hardware needed. <strong>Wokwi</strong> runs a new project without logging in (an account is only needed to save or share). If you want to stay close to the school lab, you can also build these circuits in Tinkercad Circuits (a free Autodesk account, which you create yourself).</p>
<p><strong>A. Falstad — see closed, open and short circuits.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs immediately, no account). Using the <strong>Draw</strong> menu add: a DC voltage source, a <strong>Resistor</strong>, a <strong>Ground</strong>, and connect them into a loop. Run the simulation and hover over each component: the lower-right corner shows that component's current and voltage. Falstad colours wires by voltage and draws <em>moving dots</em> for current.</p>
<table><thead><tr><th>Component</th><th>Setting</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>DC voltage source</td><td>5 V</td><td>⇒</td><td>(+) end to the resistor, (−) end to Ground</td></tr>
<tr><td>Resistor R1</td><td>220 Ω (right-click, choose Edit)</td><td>⇒</td><td>one end to the source (+), the other end to Ground</td></tr>
</tbody></table>
<p><strong>You will see:</strong> dots moving steadily around the loop, the current through R1 about 22.7 mA (5 ÷ 220). Try three experiments: (1) <em>open circuit</em> — delete one piece of wire in the loop: the dots stop, the current is 0, and the two ends of the gap show a 5 V difference; (2) <em>double the resistance</em> — change R1 to 440 Ω: the current halves, about 11.4 mA; (3) <em>near-short</em> — change R1 to a small value such as 1 Ω: the current rises very high. Do not make a perfect short with a zero-resistance wire in Falstad: an ideal source has no internal resistance, so the simulation will complain — just as no real source gives infinite current.</p>
<p><strong>B. Wokwi — an LED on D13 driven through registers.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>. Click the <code>+</code> button to add 1 LED and 1 resistor (set it to 220 Ω), and wire them as in the table:</p>
<table><thead><tr><th>Component</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>D13</td><td>⇒</td><td>resistor pin 1</td></tr>
<tr><td>Resistor 220 Ω</td><td>pin 2</td><td>⇒</td><td>LED pin A (anode)</td></tr>
<tr><td>LED</td><td>pin C (cathode)</td><td>⇒</td><td>GND of the Arduino</td></tr>
</tbody></table>
<p>Delete the sample sketch, paste the following into <code>sketch.ino</code> and press the run button (▶). This is the same bit operations as <code>05-chan-gpio.c</code>, but this time it drives a real pin of the simulated chip:</p>
<pre><code class="language-cpp"><span class="tok-comment">// LED on D13 (PB5) through registers: same logic as 05-chan-gpio.c</span>
void setup() {
  DDRB |= (1 &lt;&lt; PB5);          <span class="tok-comment">// PB5 is an output, like pinMode(13, OUTPUT)</span>
}

void loop() {
  PORTB |= (1 &lt;&lt; PB5);         <span class="tok-comment">// HIGH: upper valve open, pin = 5 V</span>
  delay(500);
  PORTB &amp;= ~(1 &lt;&lt; PB5);      <span class="tok-comment">// LOW: lower valve open, pin = 0 V</span>
  delay(500);
}</code></pre>
<p>(This snippet runs on Wokwi/a real board — see 🔌; the logic is identical to the demo <code>05-chan-gpio.c</code> above.) <strong>You will see:</strong> the external LED blinking every half second; the small L LED on the UNO board (also wired to D13) blinks in step. Try unplugging the LED wire from D13: the external lamp goes dark although the code keeps running — "open circuit" in the literal sense. Try reversing the LED: it does not light.</p>
<p><strong>C. Wokwi — read a voltage with a knob.</strong> In the same project (or a new one) add a <strong>Potentiometer</strong> (a variable resistor with a turning knob) and wire: VCC pin ⇒ 5V, GND pin ⇒ GND, SIG pin ⇒ A0. The knob is a "slope" from 5 V down to 0 V with a slider choosing the height (lesson 1.3 will explain). Paste:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Read the voltage on pin A0 relative to GND and print it in volts</span>
void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);                 <span class="tok-comment">// 0..1023</span>
  float volt = raw * 5.0 / 1024.0;          <span class="tok-comment">// same formula as adc_to_volt() in demo 06</span>
  Serial.print("raw=");
  Serial.print(raw);
  Serial.print("  V(A0 so voi GND)=");
  Serial.println(volt, 2);
  delay(500);
}</code></pre>
<p>(This snippet runs on Wokwi/a real board — see 🔌; the logic is identical to the function <code>adc_to_volt</code> of the demo <code>06-adc-volt.c</code>.) <strong>You will see:</strong> the Serial window shows two numbers every half second. Turn the knob fully towards GND: <code>raw=0</code>, 0.00 V. Fully towards 5V: <code>raw</code> close to 1023, nearly 5.00 V (4.99). Knob in the middle: <code>raw</code> about 512 and about 2.50 V. Try wiring the SIG pin to the UNO's 3.3V pin: you will see <code>raw</code> around 675, matching the table of demo 06.</p>
<div class="callout danger"><strong>Electrical safety:</strong> the circuits above are 5 V from USB/the simulator — safe. Build the right habits from now on: (1) <strong>never omit the resistor</strong> when connecting an LED to a chip pin — unlimited current can damage the LED and the microcontroller pin (a simulator may not complain, the real world will); (2) <strong>never connect</strong> a motor or relay directly to a microcontroller pin — a pin can only carry a small current (lesson 3.4); (3) <strong>220 V mains</strong>: do not touch it unless someone experienced is guiding you in person — simulate only, or use an isolated relay module; (4) <strong>LiPo batteries</strong>: never short the terminals, never puncture, use batteries with a protection circuit; (5) <strong>static electricity</strong>: touch a grounded metal object before handling a real chip.</div>

<h3>How it is done at a company</h3>
<p>At a hardware/firmware/IoT company, today's concepts turn into concrete working habits:</p>
<ul>
  <li><strong>Schematic review</strong> before ordering the PCB: does every output pin have a current-limiting resistor or transistor, does the total current of the pins stay within the chip's limits (datasheet section "Absolute Maximum Ratings"), is there any place where supply is wrongly connected to GND.</li>
  <li><strong>Power up a new board the first time from a bench supply with a current limit</strong>: set a low current ceiling so that if there is a short the supply lowers its voltage instead of burning the board; beforehand people usually <strong>check continuity between VCC and GND</strong> to be sure there is no short.</li>
  <li><strong>Protection at the power input</strong>: a fuse or resettable fuse, a reverse-polarity diode; lithium batteries with protection against over-current, over-voltage and short circuit (lessons 1.4 and 2.4).</li>
  <li><strong>Place test points</strong> on the board for important supply nodes so an engineer can measure voltage relative to GND at power-up; each fault is logged with its measurement.</li>
  <li><strong>Clear units in code and data</strong>: variables named <code>current_ma</code>, <code>voltage_mv</code>; coding rules in the MISRA C standard and code review aim to avoid unit mix-ups and overflow.</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"How do voltage, current and resistance differ? Give an everyday example."</strong><br /><em>Short answer:</em> Voltage is the potential difference between two points (like the height difference between two water tanks) and pushes the current; current is the amount of charge passing per second (the flow rate); resistance is how much the current is held back (a narrow pipe). They are tied together by <code>V = I × R</code>. Voltage is always between two points, usually relative to GND.</li>
  <li><strong>"Why is a short circuit dangerous? What about an open circuit?"</strong><br /><em>Short answer:</em> A short circuit is a path with almost no resistance; the current is limited only by the source's internal resistance and the wires, so it is very large and produces a lot of heat (proportional to the square of the current) in the wires and the source, which can start a fire; you need a fuse or current limit. An open circuit has zero current but the gap carries the full source voltage, so a meter placed across the break still reads a voltage.</li>
  <li><strong>"What are the conventional current direction and the electron direction? Does it affect calculations?"</strong><br /><em>Short answer:</em> By convention current flows from (+) to (−) while electrons move the opposite way. It does not affect calculations because a negative particle going left is equivalent to a positive particle going right; just use one convention consistently.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all eight programs as in "Run it step by step". Open <code>03-dien-the.txt</code> and check: what is the A − B difference in both blocks?</li>
  <li>Open <code>04-nguon-that.c</code>, change the internal resistance <code>r_in</code> from 0.5 to 0.1, compile and run again. Read the "short circuit" row: do the current and the heat inside the source increase or decrease? Explain with the water picture (a wider pipe from the source).</li>
  <li>Open <code>08-quet-dien-tro.mjs</code>, add 120 to the list of resistors and run it again. Is the current at 120 Ω within the 20 mA level?</li>
  <li>On Falstad (🔌 A) build the 5 V + 220 Ω loop, measure the current, then make it open and double the resistance. On Wokwi (🔌 C) turn the knob and compare the <code>raw</code> numbers with the table in <code>06-adc-volt.txt</code>.</li>
</ol>
<p><strong>Done when:</strong> (1) both blocks in <code>03-dien-the.txt</code> report an A − B difference of 2.20 V; (2) with <code>r_in = 0.1</code> the short-circuit row of <code>04-nguon-that.txt</code> has a current above 9.0909 A; (3) the 120 Ω row of task 3 shows a current of 25.0 mA, that is above the recommended level; (4) Falstad shows about 22.7 mA with 220 Ω and 0 when open, and Wokwi prints <code>raw=0</code> with the knob at GND.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Voltage (V, volt)</span><span class="v">potential difference between two points; 1 V = 1 J per coulomb; always say "relative to what"</span></div>
  <div class="kv"><span class="k">Current (I, ampere)</span><span class="v">charge passing a cross-section per second; 1 A = 1 C/s</span></div>
  <div class="kv"><span class="k">Resistance (R, ohm Ω)</span><span class="v">how much current is held back; wire R = ρL/A, a resistor component is added to limit current</span></div>
  <div class="kv"><span class="k">GND / ground</span><span class="v">the point chosen as 0 V; every "voltage at a point" is measured relative to it</span></div>
  <div class="kv"><span class="k">Open circuit</span><span class="v">the loop is broken, current is zero, the gap carries the full source voltage</span></div>
  <div class="kv"><span class="k">Short circuit</span><span class="v">a shortcut with almost no resistance; very large current, heat, fire</span></div>
  <div class="kv"><span class="k">Conventional current</span><span class="v">from (+) to (−); real electrons move the opposite way</span></div>
  <div class="kv"><span class="k">Register (DDRB, PORTB)</span><span class="v">an 8-bit memory cell wired to hardware; DDRB sets pin direction, PORTB sets output level</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Current is the charge passing per second (1 A = 1 C/s); electrons in a wire drift very slowly, but the wire is already full of electrons so the signal spreads almost instantly.</li>
  <li>Voltage is the difference between two points (1 V = 1 J/C); "5 V" always means relative to GND — move the reference and the "at a point" numbers change while the difference stays the same.</li>
  <li>Resistance holds the current back: a wire has R = ρL/A, a short wire counts as 0 Ω; to limit an LED's current put a resistor in series.</li>
  <li>A closed circuit gives current V ÷ R; an open circuit has zero current but the gap carries the full source voltage; a short circuit gives a very large current and the heat appears mainly in the source and wires.</li>
  <li>The conventional direction from (+) to (−) is opposite to the electrons but gives the same calculations; LEDs and diodes conduct in the conventional direction only.</li>
  <li>Pin D13 is a pair of valves controlled by bit PB5 of DDRB and PORTB; next is <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">Lesson 1.2 — Ohm's law and power</a>.</li>
</ul>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-current-resistance-and-ohms-law" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage, Current, Resistance, and Ohm's Law</span><span class="lc-sub">An illustrated tutorial that explains the three quantities with a water analogy, for further reading.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Browser circuit simulation where you see current as dots and voltage as colour: the place for the open, closed and near-short experiments.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Open a blank project to paste the register-driven LED sketch and the knob voltage-reading sketch.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — official documentation</span><span class="lc-sub">Pinout, power and current limits of the board you use in the IOT102 lab.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Điện từ số 0</span>
<h2>Điện áp là chênh lệch, dòng điện là dòng chảy, điện trở là chỗ cản: ba đại lượng của mọi mạch, hình dung bằng dòng nước</h2>
<p class="lead">Mọi mạch điện bạn sẽ dựng trong khoá này — từ một cái LED đến ô tô tự lái mini — chỉ xoay quanh ba đại lượng: <strong>điện áp</strong>, <strong>dòng điện</strong>, <strong>điện trở</strong>. Bài này giúp bạn <em>nhìn thấy</em> chúng bằng dòng nước, rồi tự chạy chương trình để đếm electron, đổi mốc 0 V, và xem mạch hở, mạch kín, chập mạch khác nhau thế nào.</p>
<p>Ở môn IOT102 bạn đã gặp ba đại lượng này và công thức <code>V = I × R</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Đã học ở IOT102 bài 3.1</a>: điện như nước trong ống, vì sao LED cần điện trở). Bạn đã <em>dùng</em> chúng để tính điện trở 220 Ω. Bài này đi <strong>sâu hơn</strong>: electron thật sự di chuyển thế nào, "điện áp tại một điểm" thật ra nghĩa là gì, vì sao mạch hở vẫn đo được 5 V, vì sao chập mạch nóng lên, và chân D13 của Arduino làm gì ở mức thanh ghi. Công thức Ohm và công suất sẽ được dạy kỹ ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">bài 1.2</a>; ở đây ta chỉ dùng nó như một công cụ.</p>
<p>Bạn không cần phần cứng. Mọi thứ chạy bằng C hoặc Node.js trên máy bạn, cộng hai mạch thử trong trình duyệt (Falstad và Wokwi) ở mục 🔌. Nếu chưa biết mở các mô phỏng này, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-9-bat-dau-khi-khong-co">bài 0.9</a>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Electron và dòng điện</span><span class="lz-d">Cái gì thật sự chạy trong dây, nhanh hay chậm?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Điện áp là chênh lệch</span><span class="lz-d">Vì sao phải có "mốc 0 V" (GND) mới nói được 5 V.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điện trở</span><span class="lz-d">Cái gì cản dòng, và dây nối cản bao nhiêu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kín, hở, chập</span><span class="lz-d">Ba trạng thái của mọi mạch và vì sao chập nguy hiểm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chiều dòng điện</span><span class="lz-d">Vì sao quy ước ngược với electron mà vẫn dùng được.</span></div>
</div>

<h3>0. Bức tranh nước trong một hình</h3>
<p>Hãy tưởng tượng một vòng ống kín đầy nước. Có một <strong>máy bơm</strong> đưa nước lên một <strong>bể cao</strong>; từ bể cao nước chảy qua một <strong>đoạn ống hẹp</strong> xuống <strong>bể thấp</strong>, rồi máy bơm lại hút nước từ bể thấp lên. Ba thứ quyết định chuyện gì xảy ra:</p>
<ul>
  <li><strong>Chênh lệch độ cao</strong> giữa hai bể — càng lớn nước càng bị "đẩy" mạnh.</li>
  <li><strong>Lưu lượng</strong> — mỗi giây có bao nhiêu lít nước đi qua một tiết diện ống.</li>
  <li><strong>Độ hẹp và độ dài</strong> của ống — càng hẹp, càng dài, nước càng khó đi.</li>
</ul>
<p>Trong mạch điện, đúng ba thứ đó mang tên khác. Bảng dưới là "từ điển dịch" bạn sẽ dùng suốt khoá:</p>
<table><thead><tr><th>Trong hệ nước</th><th>Trong mạch điện</th><th>Ký hiệu · đơn vị</th></tr></thead><tbody>
<tr><td>Chênh lệch độ cao giữa hai bể</td><td><strong>Điện áp</strong> (voltage)</td><td>V · vôn (V)</td></tr>
<tr><td>Lưu lượng nước (lít/giây)</td><td><strong>Dòng điện</strong> (current)</td><td>I · ampe (A), thường gặp mA</td></tr>
<tr><td>Độ hẹp, độ dài của ống</td><td><strong>Điện trở</strong> (resistance)</td><td>R · ôm (Ω), kΩ</td></tr>
<tr><td>Máy bơm đưa nước lên bể cao</td><td>Nguồn: pin, cổng USB</td><td>cho điện áp, giữ chênh lệch</td></tr>
<tr><td>Bể thấp (mặt đất)</td><td>GND — mass (ground), mốc 0 V</td><td>0 V</td></tr>
<tr><td>Van đóng hẳn</td><td>Công tắc mở, đứt dây: <strong>mạch hở</strong></td><td>I = 0</td></tr>
<tr><td>Ống vỡ, nước xối ra</td><td><strong>Chập mạch</strong> (short circuit)</td><td>I rất lớn</td></tr>
</tbody></table>
<div class="callout warn"><strong>Hình ảnh nước chỉ là mô hình.</strong> Nó sai ở ba chỗ: (1) nước rơi do trọng lực, còn electron bị đẩy bởi lực điện; (2) ống thủng thì nước chảy ra ngoài, nhưng trong dây điện electron không "rỉ" ra không khí, nên dòng đi vào một đầu dây luôn bằng dòng đi ra đầu kia; (3) khi ngắt, nước còn trôi thêm một chút, còn mạch hở thì dòng về 0 gần như tức thì. Dùng hình nước để <em>hiểu</em>, dùng số để <em>tính</em>.</div>
<p>Một chương trình nhỏ cho thấy hai thế giới này dùng <strong>cùng một công thức</strong> (dòng = chênh lệch ÷ độ cản), chỉ khác đơn vị. Phần nước là mô hình đồ chơi với số tự đặt, không phải đo đạc thật:</p>
<pre><code class="language-c"><span class="tok-comment">// 02-nuoc-va-dien.c: một hàm cho cả nước lẫn điện</span>
static double flow(double high, double low, double resistance) {
    return (high - low) / resistance;
}</code></pre>
<div class="out">== Nước (mô hình đồ chơi): bể cao 5.0 m, bể thấp 0.0 m ==
Tình huống               | Độ cản ống | Lưu lượng (lít/giây)
ống bình thường          | 10.0       | 0.500
ống hẹp gấp đôi          | 20.0       | 0.250
van đóng hoàn toàn       | vô cùng    | 0.000
ống vỡ (gần như hết cản) | 0.5        | 10.000

== Điện: nguồn 5.0 V, mass 0.0 V ==
Tình huống               | Điện trở   | Dòng (mA)
mạch bình thường         | 220.0      | 22.727
điện trở gấp đôi         | 440.0      | 11.364
mạch hở (công tắc mở)    | vô cùng    | 0.000
chập mạch (dây nối)      | 0.5        | 10000.000</div>
<p>Đọc hai bảng song song: ống hẹp gấp đôi thì lưu lượng giảm một nửa; điện trở gấp đôi thì dòng giảm một nửa; van đóng và công tắc mở đều cho dòng bằng 0; ống vỡ và chập mạch đều cho dòng <em>rất lớn</em> (ở đây 10 000 mA = 10 A trên điện trở mô hình 0,5 Ω, chưa tính nội trở nguồn — mục 4 sẽ cho kết quả thực tế hơn).</p>

<h3>1. Electron và dòng điện</h3>
<p>Mọi vật chất làm từ nguyên tử. Trong <strong>kim loại</strong> như đồng, mỗi nguyên tử "thả" ra một hay vài <strong>electron</strong> (hạt mang điện tích âm) không bị giữ chặt, gọi là <strong>electron tự do</strong>. Chúng trôi lang thang giữa các nguyên tử như đám đông trong sân ga. Vì thế kim loại là <strong>chất dẫn điện</strong> (conductor). Nhựa, cao su, thuỷ tinh giữ chặt electron của mình nên là <strong>chất cách điện</strong> (insulator): vỏ nhựa bọc dây để dòng không rẽ sang tay bạn hay sang dây bên cạnh. Silic ở giữa hai loại này — đó là <strong>bán dẫn</strong>, chủ đề của chương 3.</p>
<p><strong>Điện tích</strong> đo bằng <strong>culông</strong> (coulomb, ký hiệu C). Một electron mang điện tích rất nhỏ: 1,602176634 × 10<sup>−19</sup> C (SI định nghĩa chính xác con số này từ năm 2019). Còn <strong>dòng điện</strong> là lượng điện tích đi qua một tiết diện dây trong mỗi giây:</p>
<div class="callout ok"><strong>1 ampe (A) = 1 culông mỗi giây.</strong> 1 mA (miliampe) = một phần nghìn ampe. Như lưu lượng nước "lít mỗi giây", chỉ khác là hạt chảy là điện tích.</div>
<p>Chạy chương trình <code>01-electron.c</code> để biết "1 ampe" là bao nhiêu electron, và electron thật ra chạy nhanh hay chậm:</p>
<div class="out">== 1. Có bao nhiêu electron đi qua mỗi giây? ==
1 culông = 6.242e+18 electron
Dòng 1 A        : 6.242e+18 electron/giây
Dòng LED 13.6 mA: 8.511e+16 electron/giây</div>
<p>Dòng chỉ 13,6 mA của một cái LED (ví dụ với giả định nguồn 5 V, LED sụt 2 V, điện trở 220 Ω) đã là <strong>hàng chục triệu tỉ electron mỗi giây</strong>. Nhưng từng electron thì đi rất chậm:</p>
<div class="out">== 2. Electron trôi chậm thế nào trong dây đồng? ==
Tiết diện 0.25 mm2, dòng 1 A: 0.294 mm/giây
Tiết diện 0.50 mm2, dòng 1 A: 0.147 mm/giây
Tiết diện 1.00 mm2, dòng 1 A: 0.073 mm/giây
Tiết diện 0.50 mm2, dòng LED: 0.00200 mm/giây</div>
<p>Ví dụ với giả định đồng có 8,5 × 10<sup>28</sup> electron tự do mỗi mét khối: ở dòng 1 A trong dây 1 mm², electron "trôi" chỉ cỡ <strong>0,07 mm mỗi giây</strong> — chậm hơn nhiều so với bước đi của một con ốc sên. Vậy vì sao bật công tắc là đèn sáng ngay? Hãy nghĩ ống nước <em>đã đầy sẵn</em> (hay một ống đầy bi): bạn đẩy thêm một viên vào đầu này thì một viên ở đầu kia văng ra gần như tức thì, dù từng viên chỉ nhích rất ít. Trong dây, <em>tín hiệu</em> (điện trường) lan đi rất nhanh, còn <em>từng electron</em> thì trôi chậm; dây vốn đầy electron tự do sẵn nên mọi electron cùng nhích một lúc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "electron chạy từ pin sang bóng đèn nhanh như ánh sáng".</strong> Sai. Electron không "chở năng lượng từ pin tới đèn" như xe tải chở hàng; nó là hạt trôi chậm trong dây đầy sẵn electron, năng lượng truyền đi qua điện trường quanh dây. Hậu quả của hiểu sai: bạn sẽ nghĩ dây dài hơn thì "đèn sáng chậm hơn" hoặc "electron hết ở giữa đường". Thực tế dòng ở mọi điểm của một vòng nối tiếp là như nhau, và electron không bị tiêu hao: chúng chạy một vòng kín, chỉ <em>năng lượng</em> bị biến thành ánh sáng và nhiệt trong LED và điện trở.</p></div>

<h3>2. Điện áp là chênh lệch</h3>
<p>Nước chảy được vì <em>hai bể có độ cao khác nhau</em>. Một bể nước đặt trên tầng 10 mà ống nối sang một bể cũng ở tầng 10 thì không chảy. Điện cũng vậy: <strong>điện áp là sự chênh lệch giữa hai điểm</strong>, và chỉ có chênh lệch mới đẩy được dòng. Định nghĩa chính xác: <strong>1 vôn = 1 jun năng lượng cho mỗi culông điện tích đi qua</strong> — như độ cao đo năng lượng một lít nước nhận được khi rơi xuống. Điện áp cao nghĩa là mỗi electron "mang nhiều năng lượng để giao ra" cho tải.</p>
<p>Từ đó có hệ quả hay bị bỏ qua: <strong>nói "điểm này 5 V" là nói thiếu.</strong> Phải nói "5 V so với mốc nào?". Trong mạch số ta chọn mốc là <strong>GND</strong> (còn gọi mass, đất, 0 V) và nói tắt "5 V" nghĩa là "cao hơn GND 5 V". Giống nói "toà nhà cao 30 m" là so với mặt đất; so với tầng hầm thì khác. Chương trình <code>03-dien-the.c</code> chứng minh bằng một mạch ba điện trở nối tiếp: tính điện thế từng nút so với GND, rồi <strong>đổi mốc 0 V sang nút A</strong> và tính lại.</p>
<div class="out">== Mạch nối tiếp: 5.0 V -&gt; 1000 ohm -&gt; nút A -&gt; 2200 ohm -&gt; nút B -&gt; 1800 ohm -&gt; mass ==
Dòng chung I = 1.000 mA

-- Chọn mốc 0 V tại: Mass (GND) --
  Đầu nguồn (+): +5.00 V
  Nút A: +4.00 V
  Nút B: +1.80 V
  Mass (GND): +0.00 V
  Chênh lệch A - B = 2.20 V (điện áp trên điện trở 2200 ohm)

-- Chọn mốc 0 V tại: Nút A --
  Đầu nguồn (+): +1.00 V
  Nút A: +0.00 V
  Nút B: -2.20 V
  Mass (GND): -4.00 V
  Chênh lệch A - B = 2.20 V (điện áp trên điện trở 2200 ohm)</div>
<p>Số "điện áp tại điểm" đổi hết (nút B từ +1,80 V thành −2,20 V), nhưng <strong>chênh lệch A − B vẫn đúng 2,20 V</strong> — và đó mới là thứ quyết định dòng chạy qua điện trở 2200 Ω và sức nóng của nó. Điện áp "tại một điểm" thực ra là chênh lệch giữa điểm đó và mốc.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Đầu nguồn (+) · 5,00 V</span><span class="lz-v">bể cao nhất; mọi thứ "rơi" xuống từ đây</span></div>
  <div class="lz-layer"><span class="lz-k">Sau R1 (1000 Ω) · nút A · 4,00 V</span><span class="lz-v">R1 "tiêu" 1,00 V của độ cao</span></div>
  <div class="lz-layer"><span class="lz-k">Sau R2 (2200 Ω) · nút B · 1,80 V</span><span class="lz-v">R2 tiêu 2,20 V — điện trở lớn nhất tiêu nhiều độ cao nhất</span></div>
  <div class="lz-layer"><span class="lz-k">Sau R3 (1800 Ω) · GND · 0,00 V</span><span class="lz-v">bể thấp; R3 tiêu nốt 1,80 V; tổng tiêu = 5,00 V = nguồn cho</span></div>
</div>
<p>Hai điều rút ra cho việc làm firmware: (1) <strong>mọi tín hiệu giữa hai board phải chung mốc GND</strong> thì mức "5 V" của board này mới có nghĩa với board kia (bài 1.4 nói thêm về mass chung); (2) khi đo bằng đồng hồ hay <code>analogRead</code>, bạn luôn đo <em>chênh lệch giữa một điểm và GND</em>. Bài 1.3 sẽ dạy mạch chia áp ở trên một cách đầy đủ; ở đây bạn chỉ cần hiểu "điện áp = độ cao so với mốc".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo điện áp "tại một điểm" mà quên mốc.</strong> Học sinh trong lab IOT102 hay gắn một que đo vào chân cảm biến, que kia để lơ lửng rồi hỏi "sao số nhảy lung tung". Que thứ hai không nối GND thì không có mốc: số đọc vô nghĩa. Luôn hỏi: "chênh lệch giữa HAI điểm nào?" — và ở mạch số, điểm thứ hai gần như luôn là GND của <em>cùng</em> mạch.</p></div>

<h3>3. Điện trở: chỗ cản dòng</h3>
<p>Ống càng <strong>hẹp</strong> và càng <strong>dài</strong> thì nước chảy càng khó. Dây dẫn cũng thế: <strong>điện trở</strong> (resistance, đơn vị ôm, ký hiệu Ω) của một sợi dây là <code>R = ρ × L ÷ A</code>, với <code>L</code> là chiều dài, <code>A</code> là tiết diện, và <code>ρ</code> (đọc "rô") là <strong>điện trở suất</strong> của vật liệu (đồng nhỏ, nên làm dây). Chương trình <code>01-electron.c</code> tính cho dây đồng 0,5 mm² (ví dụ với giả định ρ ≈ 1,7 × 10<sup>−8</sup> Ω·m):</p>
<div class="out">== 3. Điện trở của dây nối (R = rho * L / A) ==
Dây đồng 0.50 mm2, dài    0.1 m: 0.0034 ohm
Dây đồng 0.50 mm2, dài    1.0 m: 0.0340 ohm
Dây đồng 0.50 mm2, dài   10.0 m: 0.3400 ohm
Dây đồng 0.50 mm2, dài  100.0 m: 3.4000 ohm
So với điện trở 220 ohm của mạch LED: dây 10 m chỉ bằng 0.002 lần</div>
<p>Một đoạn dây jumper vài centimet có điện trở cỡ phần nghìn ôm — nhỏ đến mức trong sơ đồ ta coi dây nối là <strong>0 Ω</strong>. Nhưng dây rất dài (hàng chục mét) hoặc rất mảnh thì điện trở dây bắt đầu đáng kể: đó là lý do dây nối motor dài phải đủ to. Còn khi ta <em>muốn</em> hạn dòng, ta cắm hẳn một <strong>điện trở</strong> (linh kiện) vào mạch: một đoạn "ống hẹp" có giá trị chọn trước, như 220 Ω. Bài 2.1 sẽ dạy đọc vạch màu và chọn loại.</p>
<p>Mối quan hệ ba đại lượng (↪ bạn đã học ở IOT102 3.1, bài 1.2 sẽ đào sâu): nối tiếp qua một điện trở, <code>I = V ÷ R</code>. Nước: lưu lượng = chênh lệch độ cao ÷ độ cản. Tăng R thì I giảm; tăng V thì I tăng. Đừng học thuộc; hãy tự thay số — chương trình <code>08-quet-dien-tro.mjs</code> (Node.js) quét điện trở nối tiếp với LED và cho thấy "nếu điện trở nhỏ quá thì sao":</p>
<div class="out">== Quét điện trở nối tiếp LED (chân 5 V, LED sụt 2.0 V) ==
R (ohm) | I (mA) | Đánh giá
     47 |   63.8 | VƯỢT giới hạn tuyệt đối ################################
     75 |   40.0 | trên mức khuyến nghị ####################
    100 |   30.0 | trên mức khuyến nghị ###############
    150 |   20.0 | an toàn cho chân ##########
    220 |   13.6 | an toàn cho chân #######
    330 |    9.1 | an toàn cho chân #####
    470 |    6.4 | an toàn cho chân ###
   1000 |    3.0 | an toàn cho chân ##
  10000 |    0.3 | an toàn cho chân 
Không có điện trở (R = 0): (5 - 2) / 0 = Infinity A  =&gt; công thức không còn gì hạn chế dòng</div>
<p>Chú ý hai điều. Một: với R = 220 Ω, dòng 13,6 mA nằm dưới mức khuyến nghị 20 mA mỗi chân của ATmega328P. Hai: với R nhỏ dần, dòng tăng vọt; công thức cho kết quả vô hạn khi R = 0 — nghĩa là <strong>công thức không còn gì hạn chế dòng</strong>, và thứ gì yếu nhất trong mạch (LED hoặc chân chip) sẽ chịu. Ngoài đời không có dòng vô hạn, nhưng đến lúc đó thứ hỏng thường là linh kiện. (Số 20 mA khuyến nghị và 40 mA giới hạn tuyệt đối mỗi chân lấy từ datasheet ATmega328P, mục Absolute Maximum Ratings; ↪ bài IOT102 2.2 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">Bên trong ATmega328</a> đã nhắc.)</p>

<h3>4. Mạch kín, mạch hở, chập mạch</h3>
<p>Dòng điện chỉ chạy trong một <strong>vòng kín</strong>: từ cực (+) của nguồn, qua tải, về cực (−). Có ba trạng thái, nhìn như ba chuyện với ống nước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mạch kín</span><span class="lz-t">Vòng liền, có tải</span><span class="lz-d">Nước chảy qua ống hẹp. Dòng = V ÷ R. Bình thường, mọi thứ hoạt động.</span></div>
  <div class="lz-step"><span class="lz-k">Mạch hở (open)</span><span class="lz-t">Vòng bị đứt</span><span class="lz-d">Van đóng. Dòng = 0. Công tắc mở, dây rơi, mối hàn bong, chân cắm lỏng đều là mạch hở.</span></div>
  <div class="lz-step"><span class="lz-k">Chập mạch (short)</span><span class="lz-t">Đường tắt gần như không cản</span><span class="lz-d">Ống vỡ. Dòng chỉ bị giới hạn bởi nội trở nguồn và dây: rất lớn, sinh nhiệt, cháy.</span></div>
</div>
<p>Để thấy chi tiết, chương trình <code>07-vong-kin.c</code> đo điện áp trên <em>từng phần tử</em> của mạch nguồn 5 V – công tắc – điện trở 220 Ω – LED, khi công tắc mở rồi khi đóng (ví dụ với giả định LED sụt 2,0 V lúc có dòng):</p>
<div class="out">-- Công tắc MỞ (mạch hở) --
  dòng trong mạch      : 0.00 mA
  sụt áp trên công tắc : 5.00 V
  sụt áp trên điện trở : 0.00 V
  sụt áp trên LED      : 0.00 V
  nguồn cấp 5.00 V, tổng sụt 5.00 V, hiệu = 0.00 V (phải bằng 0)
-- Công tắc ĐÓNG (mạch kín) --
  dòng trong mạch      : 13.64 mA
  sụt áp trên công tắc : 0.00 V
  sụt áp trên điện trở : 3.00 V
  sụt áp trên LED      : 2.00 V
  nguồn cấp 5.00 V, tổng sụt 5.00 V, hiệu = 0.00 V (phải bằng 0)</div>
<p>Hãy đọc kỹ dòng đầu: <strong>khi mạch hở, khe hở của công tắc chịu trọn 5 V</strong>, còn điện trở và LED là 0 V vì không có dòng qua chúng. Cộng điện áp đi hết một vòng luôn ra 0: nguồn cho bao nhiêu thì các phần tử "tiêu" đúng bấy nhiêu (đây là quy tắc Kirchhoff về điện áp, bài 1.3 sẽ gọi tên). Khi công tắc đóng, 5 V chia thành 3 V trên điện trở và 2 V trên LED, và dòng 13,64 mA chạy qua cả ba.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đo thấy 5 V mà đèn không sáng, vậy nguồn tốt rồi, hỏng ở đèn".</strong> Nếu bạn đặt đồng hồ <em>qua khe hở</em> (hai đầu công tắc, hai đầu một dây đứt) thì thấy đủ điện áp nguồn — chính vì mạch hở. Điện áp hiện diện không có nghĩa là có dòng chạy. Cách kiểm đúng: đo trên từng phần tử khi mạch đóng; chỗ nào đang chịu cả 5 V mà không có dòng chính là chỗ hở. (Bài 1.5 dạy dùng đồng hồ vạn năng, kể cả chế độ thông mạch.)</p></div>
<p>Còn chập mạch? Nguồn thật không lý tưởng: bên trong pin hay bộ nguồn có <strong>nội trở</strong> (internal resistance), cộng thêm điện trở dây và đầu nối. Chương trình <code>04-nguon-that.c</code> dùng ví dụ nguồn 5,0 V với nội trở 0,5 Ω (giả định) và thử năm tải khác nhau. Cột "nhiệt" dùng công thức công suất <code>P = V × I</code> (watt) — bài 1.2 sẽ dạy; ở đây chỉ cần biết số watt càng lớn thì vật càng nóng.</p>
<div class="out">== Nguồn 5.0 V, nội trở 0.5 ohm ==
Dòng(A) | Áp trên tải(V) | Nhiệt ở tải(W) | Nhiệt trong nguồn(W) | Tình huống
 0.0000 |          5.000 |          0.000 |                0.000 | Mạch hở (công tắc mở)
 0.0227 |          4.989 |          0.113 |                0.000 | Tải 220 ohm
 0.4762 |          4.762 |          2.268 |                0.113 | Tải 10 ohm
 3.3333 |          3.333 |         11.111 |                5.556 | Tải 1 ohm
 9.0909 |          0.455 |          4.132 |               41.322 | Chập mạch (dây 0.05 ohm)</div>
<p>Hàng cuối là điều cần nhớ: khi chập (tải gần 0 Ω), dòng lên tới <strong>hơn 9 A</strong> trong mô hình này, điện áp trên "tải" sụp xuống còn 0,455 V, và <strong>gần như toàn bộ nhiệt (41 W) toả ra ở nội trở của nguồn và dây</strong>, không phải ở chỗ bạn nối tắt. Đó là lý do chập mạch làm pin nóng, dây nóng, mạch cháy mà tải chẳng làm gì. Con số cụ thể phụ thuộc nguồn thật, nhưng bản chất thì không đổi.</p>
<div class="callout danger"><strong>Sự cố thật: Samsung Galaxy Note 7 (2016–2017).</strong> Cuối năm 2016 Samsung thu hồi rồi ngừng bán điện thoại Galaxy Note 7 vì một số máy bắt lửa. Ngày 23/1/2017 Samsung công bố kết quả điều tra: nguyên nhân nằm ở <strong>pin</strong> (lỗi thiết kế và lỗi chế tạo, hai lỗi khác nhau ở máy gốc và máy đổi), được ba tổ chức độc lập xác nhận. Bài học cho người làm thiết bị: pin lithium lưu rất nhiều năng lượng; khi bị chập hoặc hỏng, nhiệt toả ra nhanh hơn khả năng tản. Vì vậy sản phẩm thật luôn có mạch bảo vệ pin, cầu chì hoặc cầu chì tự phục hồi, và được thử nghiệm kỹ. <em>Cách phòng của bạn:</em> chỉ dùng pin có mạch bảo vệ, không chọc thủng hay uốn pin, không sạc bằng bộ sạc sai loại, không để dây trần của pin chạm nhau (bài 1.4 dạy cấp nguồn).</div>
<p>Tình huống quen thuộc ở lab: bạn mượn KIT ở thư viện, lỡ để một jumper nối thẳng chân 5V sang GND trên board UNO. Board có <strong>cầu chì tự phục hồi</strong> (polyfuse) để bảo vệ cổng USB của máy tính nên thường chỉ ngắt nguồn, nhưng <em>đừng dựa vào nó</em>: cầu chì chỉ cứu cổng USB, không cứu LED hay chân chip, và có người đã làm nóng cổng máy tính mình. Thói quen đúng: kiểm tra dây một lần <em>trước</em> khi cắm USB, và rút ngay nếu thấy mùi lạ, board nóng, hoặc máy báo lỗi cổng USB.</p>

<h3>5. Chiều dòng điện quy ước</h3>
<p>Electron mang điện âm, nên trong dây chúng thật ra chạy từ cực (−) về cực (+). Nhưng mọi sách, mọi sơ đồ, mọi datasheet đều vẽ dòng điện chạy <strong>từ (+) sang (−)</strong>. Đó là <strong>chiều dòng điện quy ước</strong> (conventional current). Nguyên nhân là lịch sử: nhà khoa học thế kỷ 18 (nổi tiếng nhất là Benjamin Franklin) đã gán nhãn "dương" cho một bên và nghĩ điện "chảy từ dương sang âm" — hơn một thế kỷ trước khi J. J. Thomson tìm ra electron năm 1897. Đến khi biết electron mang điện âm thì sách vở đã dùng quy ước cũ quá rộng để đổi.</p>
<table><thead><tr><th></th><th>Chiều quy ước (dùng trong sơ đồ)</th><th>Chiều electron (thực tế trong dây kim loại)</th></tr></thead><tbody>
<tr><td>Chạy từ…</td><td>cực (+) → qua tải → cực (−)</td><td>cực (−) → qua tải → cực (+)</td></tr>
<tr><td>Dùng khi</td><td>vẽ sơ đồ, đọc datasheet, viết "dòng 20 mA chạy vào chân…"</td><td>giải thích vật lý hạt, bán dẫn (chương 3)</td></tr>
<tr><td>Ví dụ</td><td>mũi tên trong ký hiệu diode và LED, chân anode → cathode</td><td>electron đi ngược mũi tên đó</td></tr>
</tbody></table>
<p>Vì sao dùng quy ước "sai" mà vẫn không sao? Vì một hạt âm chạy sang trái gây đúng những hiệu ứng như một hạt dương chạy sang phải: cùng toả nhiệt trong điện trở, cùng làm LED sáng, cùng tạo từ trường. Mọi công thức ta dùng (<code>I = V ÷ R</code>…) đúng với cả hai cách nhìn, miễn là bạn nhất quán. Chỉ có một lưu ý: trong bán dẫn loại p (bài 3.1) hạt tải điện thật ra là "lỗ trống" mang điện dương — lúc đó chiều quy ước lại trùng với chiều hạt tải.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lắp LED ngược chiều.</strong> LED là diode: dòng chỉ đi được theo một chiều, từ chân dài <strong>anode</strong> (+) sang chân ngắn <strong>cathode</strong> (−), cùng chiều quy ước. Lắp ngược, LED chặn dòng nên <em>không sáng</em> và nhìn như "mạch hỏng". Đừng cố đặt điện áp ngược lớn lên LED: datasheet ghi điện áp ngược tối đa của LED, thường rất thấp. Khi LED không sáng, kiểm tra chiều trước tiên (bài 2.4 nói kỹ về diode).</p></div>
<p>Hai từ bạn sẽ gặp ở datasheet chip: <strong>source</strong> (cấp dòng — chân đang HIGH đẩy dòng <em>ra</em> mạch ngoài) và <strong>sink</strong> (hút dòng — chân đang LOW cho dòng từ mạch ngoài chảy <em>vào</em> chân rồi xuống GND). Cả hai đều nói theo chiều quy ước. Bài 7.1 dành riêng cho chúng.</p>

<h3>6. Bên trong chip: chân D13 là một cặp van</h3>
<p>Khi bạn viết <code>digitalWrite(13, HIGH)</code>, điều gì xảy ra ở mức chip? Chân D13 của Arduino UNO là chân <strong>PB5</strong> (bit số 5 của cổng B) của ATmega328P. Hai <strong>thanh ghi</strong> 8 bit điều khiển nó (thanh ghi = một ô nhớ 8 bit nối thẳng với phần cứng, như bảng 8 công tắc trên tường; bài 5.2 dạy kỹ): <code>DDRB</code> chọn hướng của từng chân (bit = 1: chân là <strong>ngõ ra</strong>, 0: <strong>ngõ vào</strong>) và <code>PORTB</code> chọn mức ra (1: HIGH, 0: LOW).</p>
<p>Dưới chân có hai transistor dùng như hai van (bài 0.2 và bài 3.4): khi ngõ ra HIGH, <strong>van trên</strong> mở, nối chân tới VCC (5 V, "bể cao"); khi LOW, <strong>van dưới</strong> mở, nối chân tới GND ("bể thấp"). Ngõ ra là <em>cái vòi</em> cho dòng chảy ra hoặc vào mạch ngoài. Còn khi là <strong>ngõ vào</strong>, hai van đều đóng: chân giống một <em>đồng hồ đo áp</em> gắn vào ống chứ không phải một cái vòi, hầu như không hút dòng nào, chỉ cảm nhận chênh lệch so với GND.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mã của bạn</span><span class="lz-v"><code>PORTB |= (1 &lt;&lt; PB5);</code> hay <code>digitalWrite(13, HIGH)</code></span></div>
  <div class="lz-layer"><span class="lz-k">Thanh ghi</span><span class="lz-v">bit 5 của DDRB = 1 (ngõ ra) và bit 5 của PORTB = 1 (mức cao)</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ điều khiển chân</span><span class="lz-v">hai bit này chọn mở van trên hay van dưới</span></div>
  <div class="lz-layer"><span class="lz-k">Hai transistor</span><span class="lz-v">van trên nối chân tới VCC (5 V), van dưới nối chân tới GND (0 V)</span></div>
  <div class="lz-layer"><span class="lz-k">Chân D13</span><span class="lz-v">ép điện áp lên mạch ngoài; dòng chảy ra từ chân qua điện trở, LED, về GND</span></div>
</div>
<p>Cú pháp bit trong C: <code>1 &lt;&lt; 5</code> là "số 1 dịch trái 5 vị trí" = nhị phân <code>00100000</code> (chỉ bit 5 bằng 1) — gọi là <strong>mặt nạ bit</strong>. <code>x |= mặt_nạ</code> <em>bật</em> bit đó mà không đụng các bit khác; <code>x &amp;= ~mặt_nạ</code> <em>tắt</em> nó (<code>~</code> đảo mọi bit). Bài 5.3 sẽ dạy đầy đủ. Chương trình <code>05-chan-gpio.c</code> dùng hai "thanh ghi giả" bằng <code>uint8_t</code> (số nguyên không dấu 8 bit) và đúng các phép bit đó, rồi tính dòng qua LED:</p>
<pre><code class="language-c"><span class="tok-comment">// 05-chan-gpio.c (rút gọn): cùng phép bit như mã AVR thật</span>
static uint8_t DDRB = 0, PORTB = 0;          <span class="tok-comment">// thanh ghi giả</span>
#define PB5 5
DDRB  |= (1 &lt;&lt; PB5);     <span class="tok-comment">// pinMode(13, OUTPUT)</span>
PORTB |= (1 &lt;&lt; PB5);     <span class="tok-comment">// digitalWrite(13, HIGH)</span>
PORTB &amp;= ~(1 &lt;&lt; PB5);   <span class="tok-comment">// digitalWrite(13, LOW)</span></code></pre>
<div class="out">-- sau reset --
DDRB   = 00000000  (0x00)
PORTB  = 00000000  (0x00)
  INPUT: trở kháng cao, không ép điện áp (thả nổi)
-- DDRB |= (1 &lt;&lt; PB5) --
DDRB   = 00100000  (0x20)
PORTB  = 00000000  (0x00)
  OUTPUT LOW: van dưới mở, nối chân tới GND -&gt; 0.0 V so với GND
-- PORTB |= (1 &lt;&lt; PB5) --
DDRB   = 00100000  (0x20)
PORTB  = 00100000  (0x20)
  OUTPUT HIGH: van trên mở, nối chân tới VCC -&gt; 5.0 V so với GND
  LED + 220 ohm: dòng = (5.0 - 2.0) / 220 = 13.64 mA
  Mức khuyến nghị 20 mA/chân =&gt; R tối thiểu = 150 ohm; giới hạn tuyệt đối 40 mA =&gt; 75 ohm
-- PORTB &amp;= ~(1 &lt;&lt; PB5) --
DDRB   = 00100000  (0x20)
PORTB  = 00000000  (0x00)
  OUTPUT LOW: van dưới mở, nối chân tới GND -&gt; 0.0 V so với GND</div>
<p>Đọc theo bước: sau reset cả hai thanh ghi bằng 0 nên chân là ngõ vào, "thả nổi" (không ép điện áp). Bật bit 5 của <code>DDRB</code> thì chân thành ngõ ra, mặc định LOW. Bật bit 5 của <code>PORTB</code> thì chân lên 5 V và dòng qua LED + 220 Ω là 13,64 mA. Thấy chưa: "5 V trên chân" là chuyện <em>van nào đang mở</em>, và mỗi chân chỉ chịu dòng hạn chế, nên điện trở nối tiếp không phải tuỳ chọn.</p>
<div class="note-ct"><strong>Liên hệ backend của bạn:</strong> khi thiết bị gửi lên server một giá trị dòng điện, hãy đặt tên trường kèm đơn vị, ví dụ <code>current_ma</code> hoặc <code>voltage_mv</code>. "13.64" có thể là mA hoặc… không là gì cả; đã có người lệch 1000 lần vì một bên gửi mA, bên kia hiểu là A. Con số nguyên từ <code>analogRead</code> cũng vậy: server nhận số nguyên 0–1023 phải biết Vref và công thức đổi (mục 7) rồi mới có "vôn".</div>

<h3>7. Từ điện áp tới con số: analogRead và vôn</h3>
<p>Làm sao chip "thấy" điện áp? Bộ chuyển đổi <strong>ADC</strong> (analog-to-digital converter, tương tự sang số) bên trong ATmega328P đo chênh lệch giữa chân (ví dụ A0) và GND, rồi cho ra số nguyên 10 bit từ 0 đến 1023 so với điện áp tham chiếu Vref (trên UNO là 5 V). Theo datasheet ATmega328P, <code>ADC = Vin × 1024 ÷ Vref</code>. Ngược lại: <code>Vin ≈ raw × Vref ÷ 1024</code>. (Nhiều tài liệu chia 1023, chênh nhau chưa tới một bước.) Chương trình <code>06-adc-volt.c</code> chạy hai hàm đổi qua lại; bạn sẽ dán chính hàm này vào sketch ở mục 🔌:</p>
<pre><code class="language-c">static double adc_to_volt(int raw, double vref) { return raw * vref / 1024.0; }</code></pre>
<div class="out">== analogRead -&gt; vôn (Vref = 5.0 V, 10 bit) ==
raw    0  -&gt;  0.000 V
raw    1  -&gt;  0.005 V
raw  256  -&gt;  1.250 V
raw  512  -&gt;  2.500 V
raw  768  -&gt;  3.750 V
raw 1023  -&gt;  4.995 V
Mỗi bước ADC = 4.88 mV

== vôn -&gt; analogRead ==
0.0 V  -&gt;  raw 0
1.0 V  -&gt;  raw 204
3.3 V  -&gt;  raw 675
5.0 V  -&gt;  raw 1023</div>
<p>Mỗi bước ADC ứng với khoảng 4,88 mV, nên điện áp 3,3 V trên chân cho số 675. Chân chạm đúng 5 V cho 1023 chứ không phải 1024, vì 10 bit chỉ đếm đến 1023: đó là một lý do giá trị đọc được luôn là "xấp xỉ".</p>

<h3>Chạy thử từng bước</h3>
<p>Máy Mac hoặc Linux thường đã có <code>cc</code> (trên Mac nếu chưa có, gõ <code>cc --version</code> và làm theo gợi ý cài công cụ dòng lệnh). Máy Windows: dùng WSL (Ubuntu) hoặc cài gcc trong MSYS2. Chỉ cần Node.js 22+ nếu bạn chỉ chạy tệp <code>.mjs</code>. Từ thư mục gốc của khoá:</p>
<pre><code class="language-bash">cd chay/emb-1-1-dien-ap-dong-dien
<span class="tok-comment"># 1) biên dịch và chạy bảy demo C</span>
for n in 01-electron 02-nuoc-va-dien 03-dien-the 04-nguon-that 05-chan-gpio 06-adc-volt 07-vong-kin; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: xong, $(wc -l &lt; "$n.txt") dòng"
done
<span class="tok-comment"># 2) demo Node.js</span>
node 08-quet-dien-tro.mjs &gt; 08-quet-dien-tro.txt 2&gt;&amp;1
cat 04-nguon-that.txt</code></pre>
<p>Nếu đúng, bạn có tám tệp <code>.txt</code> trùng với các output trong bài. Hãy thử đổi số trong mã (nội trở, điện trở) và đoán kết quả trước khi chạy lại.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba mạch nhỏ, chạy trên trình duyệt, không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ khi muốn lưu hoặc chia sẻ mới cần tài khoản). Nếu muốn bám lab ở trường, bạn cũng dựng được các mạch này trên Tinkercad Circuits (cần tài khoản Autodesk miễn phí, bạn tự tạo).</p>
<p><strong>A. Falstad — nhìn thấy mạch kín, mạch hở, chập mạch.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy ngay, không tài khoản). Dùng menu <strong>Draw</strong> thêm: một nguồn điện áp một chiều, một <strong>Resistor</strong>, một <strong>Ground</strong>, rồi nối thành một vòng. Chạy mô phỏng và đưa chuột lên từng linh kiện: góc dưới bên phải hiện dòng và điện áp của linh kiện đó. Falstad tô <em>màu</em> dây theo điện áp và vẽ <em>chấm chạy</em> theo dòng.</p>
<table><thead><tr><th>Linh kiện</th><th>Cài đặt</th><th>⇒</th><th>Nối tới</th></tr></thead><tbody>
<tr><td>Nguồn điện áp DC</td><td>5 V</td><td>⇒</td><td>đầu (+) tới điện trở, đầu (−) tới Ground</td></tr>
<tr><td>Điện trở R1</td><td>220 Ω (chuột phải, chọn Edit)</td><td>⇒</td><td>một đầu tới nguồn (+), đầu kia tới Ground</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> chấm chạy đều trong vòng, dòng trên R1 khoảng 22,7 mA (5 ÷ 220). Thử ba thí nghiệm: (1) <em>mạch hở</em> — xoá một đoạn dây của vòng: chấm dừng, dòng 0, và hai đầu chỗ hở hiện chênh lệch 5 V; (2) <em>điện trở gấp đôi</em> — đổi R1 thành 440 Ω: dòng giảm một nửa, khoảng 11,4 mA; (3) <em>gần chập</em> — đổi R1 thành giá trị nhỏ như 1 Ω: dòng tăng lên rất lớn. Đừng làm chập tuyệt đối bằng dây không điện trở trong Falstad: nguồn lý tưởng không có nội trở nên mô phỏng sẽ báo lỗi, đúng như ngoài đời không có nguồn nào cho dòng vô hạn.</p>
<p><strong>B. Wokwi — LED trên D13 điều khiển bằng thanh ghi.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>. Bấm dấu <code>+</code> thêm 1 LED và 1 điện trở (đặt 220 Ω), nối theo bảng:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối tới</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>D13</td><td>⇒</td><td>điện trở chân 1</td></tr>
<tr><td>Điện trở 220 Ω</td><td>chân 2</td><td>⇒</td><td>LED chân A (anode)</td></tr>
<tr><td>LED</td><td>chân C (cathode)</td><td>⇒</td><td>GND của Arduino</td></tr>
</tbody></table>
<p>Xoá sketch mẫu, dán đoạn sau vào <code>sketch.ino</code> rồi bấm nút chạy (▶). Đây là cùng phép bit của <code>05-chan-gpio.c</code>, nhưng lần này nó điều khiển một chân thật của chip mô phỏng:</p>
<pre><code class="language-cpp"><span class="tok-comment">// LED trên D13 (PB5) bằng thanh ghi: cùng logic 05-chan-gpio.c</span>
void setup() {
  DDRB |= (1 &lt;&lt; PB5);          <span class="tok-comment">// PB5 là ngõ ra, như pinMode(13, OUTPUT)</span>
}

void loop() {
  PORTB |= (1 &lt;&lt; PB5);         <span class="tok-comment">// HIGH: van trên mở, chân = 5 V</span>
  delay(500);
  PORTB &amp;= ~(1 &lt;&lt; PB5);      <span class="tok-comment">// LOW: van dưới mở, chân = 0 V</span>
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt demo <code>05-chan-gpio.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> LED ngoài nháy mỗi nửa giây; đèn L nhỏ trên board UNO (cũng nối D13) nháy cùng nhịp. Thử bỏ dây LED ra khỏi D13: đèn ngoài tắt dù code vẫn chạy — đúng nghĩa "mạch hở". Thử đổi chiều LED: không sáng.</p>
<p><strong>C. Wokwi — đọc điện áp bằng núm xoay.</strong> Trong cùng dự án (hoặc dự án mới), thêm một <strong>Potentiometer</strong> (biến trở, núm xoay) và nối: chân VCC ⇒ 5V, chân GND ⇒ GND, chân SIG ⇒ A0. Núm xoay là một "dốc" từ 5 V xuống 0 V với con trượt chọn độ cao (bài 1.3 sẽ giải thích). Dán:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Đọc điện áp chân A0 so với GND, in ra vôn</span>
void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);                 <span class="tok-comment">// 0..1023</span>
  float volt = raw * 5.0 / 1024.0;          <span class="tok-comment">// cùng công thức adc_to_volt() ở demo 06</span>
  Serial.print("raw=");
  Serial.print(raw);
  Serial.print("  V(A0 so voi GND)=");
  Serial.println(volt, 2);
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt hàm <code>adc_to_volt</code> của demo <code>06-adc-volt.c</code>.) <strong>Bạn sẽ thấy:</strong> trong cửa sổ Serial hiện hai số mỗi nửa giây. Vặn núm hết về phía GND: <code>raw=0</code>, 0,00 V. Vặn hết về phía 5V: <code>raw</code> gần 1023, gần 5,00 V (4,99). Núm giữa: <code>raw</code> khoảng 512 và khoảng 2,50 V. Nối thử chân SIG sang chân 3.3V của UNO: bạn sẽ thấy <code>raw</code> quanh 675, khớp bảng của demo 06.</p>
<div class="callout danger"><strong>An toàn điện:</strong> mạch trên là 5 V từ USB/mô phỏng — an toàn. Giữ thói quen đúng ngay từ bây giờ: (1) <strong>không bỏ điện trở</strong> khi nối LED vào chân chip — dòng không bị hạn chế có thể hỏng LED và chân vi điều khiển (mô phỏng có thể không báo lỗi, ngoài đời thì có); (2) <strong>không nối thẳng</strong> động cơ hay rơ-le vào chân vi điều khiển — chân chỉ chịu dòng nhỏ (bài 3.4); (3) <strong>điện lưới 220 V</strong> không tự đụng khi chưa có người có kinh nghiệm hướng dẫn trực tiếp — chỉ mô phỏng, hoặc dùng module rơ-le cách ly; (4) <strong>pin LiPo</strong>: không chập hai cực, không chọc thủng, dùng pin có mạch bảo vệ; (5) <strong>tĩnh điện</strong>: chạm vật kim loại nối đất trước khi cầm chip thật.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, những khái niệm hôm nay biến thành các thói quen công việc cụ thể:</p>
<ul>
  <li><strong>Review sơ đồ nguyên lý</strong> trước khi đặt mạch in: mỗi chân ra có điện trở hoặc transistor hạn dòng chưa, tổng dòng các chân có vượt giới hạn của chip không (datasheet mục "Absolute Maximum Ratings"), có điểm nào nối nhầm nguồn vào GND không.</li>
  <li><strong>Bật board mới lần đầu bằng nguồn bàn có giới hạn dòng</strong> (bench power supply with current limit): đặt trần dòng thấp để nếu có chập thì nguồn tự hạ điện áp thay vì làm cháy mạch; trước đó thường <strong>đo thông mạch giữa VCC và GND</strong> để chắc không chập.</li>
  <li><strong>Bảo vệ ở cổng nguồn</strong>: cầu chì hoặc cầu chì tự phục hồi, diode chống cắm ngược; pin lithium có mạch bảo vệ quá dòng, quá áp, chập (bài 1.4 và 2.4).</li>
  <li><strong>Đặt điểm đo (test point)</strong> trên mạch cho các nút nguồn quan trọng để kỹ sư đo điện áp so với GND khi bật board; mỗi lỗi được ghi kèm số đo.</li>
  <li><strong>Đơn vị rõ trong code và dữ liệu</strong>: tên biến <code>current_ma</code>, <code>voltage_mv</code>; quy ước viết trong chuẩn MISRA C và code review nhằm tránh nhầm đơn vị và tràn số.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Điện áp, dòng điện, điện trở khác nhau thế nào? Cho ví dụ đời thường."</strong><br /><em>Trả lời ngắn:</em> Điện áp là chênh lệch điện thế giữa hai điểm (như chênh lệch độ cao hai bể nước), đẩy dòng chạy; dòng điện là lượng điện tích đi qua mỗi giây (lưu lượng); điện trở là mức cản dòng (ống hẹp). Chúng liên hệ qua <code>V = I × R</code>. Điện áp luôn nói giữa hai điểm, thường so với GND.</li>
  <li><strong>"Vì sao chập mạch nguy hiểm? Mạch hở thì sao?"</strong><br /><em>Trả lời ngắn:</em> Chập mạch là đường nối gần như không điện trở; dòng chỉ bị giới hạn bởi nội trở nguồn và dây, rất lớn, sinh nhiệt rất nhiều (tỉ lệ với bình phương dòng) ở dây và nguồn nên có thể cháy; cần cầu chì hoặc giới hạn dòng. Mạch hở thì dòng bằng 0 nhưng khe hở chịu đủ điện áp nguồn, nên đồng hồ đo qua chỗ hở vẫn thấy điện áp.</li>
  <li><strong>"Chiều dòng điện và chiều electron là gì? Có ảnh hưởng tính toán không?"</strong><br /><em>Trả lời ngắn:</em> Quy ước dòng chạy từ (+) sang (−), electron chạy ngược lại. Không ảnh hưởng tính toán vì hạt âm đi trái tương đương hạt dương đi phải; chỉ cần dùng nhất quán một quy ước.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả tám chương trình theo mục "Chạy thử từng bước". Mở <code>03-dien-the.txt</code> và đối chiếu: hai khối đều cho chênh lệch A − B bằng bao nhiêu?</li>
  <li>Mở <code>04-nguon-that.c</code>, đổi nội trở <code>r_in</code> từ 0.5 thành 0.1, biên dịch, chạy lại. Đọc hàng "Chập mạch": dòng và nhiệt trong nguồn tăng hay giảm? Giải thích bằng hình nước (ống nối nguồn rộng hơn).</li>
  <li>Mở <code>08-quet-dien-tro.mjs</code>, thêm 120 vào danh sách điện trở rồi chạy lại. Dòng ở 120 Ω có nằm trong mức 20 mA không?</li>
  <li>Trên Falstad (mục 🔌 A) dựng vòng 5 V + 220 Ω, đo dòng, rồi làm hở và làm điện trở gấp đôi. Trên Wokwi (mục 🔌 C) vặn núm và đối chiếu số <code>raw</code> với bảng của <code>06-adc-volt.txt</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) cả hai khối trong <code>03-dien-the.txt</code> cùng báo chênh lệch A − B là 2.20 V; (2) với <code>r_in = 0.1</code>, hàng chập mạch của <code>04-nguon-that.txt</code> có dòng lớn hơn 9.0909 A; (3) hàng 120 Ω của bài 3 báo dòng 25.0 mA, tức trên mức khuyến nghị; (4) Falstad cho dòng khoảng 22,7 mA với 220 Ω và 0 khi hở, Wokwi in <code>raw=0</code> khi núm về GND.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Voltage — điện áp (V, vôn)</span><span class="v">chênh lệch điện thế giữa hai điểm; 1 V = 1 J cho mỗi culông; luôn nói "so với mốc nào"</span></div>
  <div class="kv"><span class="k">Current — dòng điện (I, ampe)</span><span class="v">điện tích đi qua một tiết diện mỗi giây; 1 A = 1 C/s</span></div>
  <div class="kv"><span class="k">Resistance — điện trở (R, ôm Ω)</span><span class="v">mức cản dòng; dây R = ρL/A, linh kiện điện trở cắm vào để hạn dòng</span></div>
  <div class="kv"><span class="k">GND / ground — mass, mốc 0 V</span><span class="v">điểm chọn làm 0 V, mọi "điện áp tại điểm" tính so với nó</span></div>
  <div class="kv"><span class="k">Open circuit — mạch hở</span><span class="v">vòng bị đứt, dòng bằng 0, khe hở chịu đủ điện áp nguồn</span></div>
  <div class="kv"><span class="k">Short circuit — chập mạch</span><span class="v">đường tắt gần như không điện trở; dòng rất lớn, nóng, cháy</span></div>
  <div class="kv"><span class="k">Conventional current — chiều dòng quy ước</span><span class="v">từ (+) sang (−); electron thật chạy ngược lại</span></div>
  <div class="kv"><span class="k">Register — thanh ghi (DDRB, PORTB)</span><span class="v">ô nhớ 8 bit nối với phần cứng; DDRB chọn hướng chân, PORTB chọn mức ra</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Dòng điện là điện tích đi qua mỗi giây (1 A = 1 C/s); electron trong dây trôi rất chậm nhưng dây đầy electron sẵn nên tín hiệu lan gần như tức thì.</li>
  <li>Điện áp là chênh lệch giữa hai điểm (1 V = 1 J/C); "5 V" luôn nghĩa là so với GND, đổi mốc thì số "tại điểm" đổi còn chênh lệch giữ nguyên.</li>
  <li>Điện trở cản dòng: dây có R = ρL/A, dây ngắn coi như 0 Ω; muốn hạn dòng LED thì cắm điện trở nối tiếp.</li>
  <li>Mạch kín cho dòng V ÷ R; mạch hở có dòng 0 nhưng khe hở chịu đủ điện áp nguồn; chập mạch cho dòng rất lớn và nhiệt toả chủ yếu ở nguồn và dây.</li>
  <li>Chiều quy ước từ (+) sang (−) ngược chiều electron nhưng cho cùng kết quả tính; LED và diode chỉ dẫn theo chiều quy ước.</li>
  <li>Chân D13 là cặp van điều khiển bởi bit PB5 của DDRB và PORTB; bài tiếp theo là <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">Bài 1.2 — Định luật Ohm và công suất</a>.</li>
</ul>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-current-resistance-and-ohms-law" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage, Current, Resistance, and Ohm's Law</span><span class="lc-sub">Bài hướng dẫn có hình, giải thích ba đại lượng bằng ví dụ dòng nước, đọc thêm bằng tiếng Anh.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch trên trình duyệt, thấy dòng chạy bằng chấm và điện áp bằng màu: nơi làm thí nghiệm hở, kín, gần chập.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Mở dự án trống để dán sketch LED bằng thanh ghi và sketch đọc điện áp bằng núm xoay.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 — tài liệu chính thức</span><span class="lc-sub">Sơ đồ chân, nguồn và giới hạn dòng của board bạn đang dùng ở lab IOT102.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Ohm’s law and power: why components burn|||1.2 — Định luật Ohm và công suất: vì sao linh kiện cháy",
      slug: "emb-1-2-dinh-luat-ohm",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu V = I × R và P = V × I, vì sao gấp đôi điện áp làm điện trở nóng gấp bốn, đọc công suất định mức 1/4 W, nhẩm nhanh dòng và công suất, kèm bảy chương trình chạy thật và mạch thử trên Falstad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Electricity from zero</span>
<h2>Power is voltage times current: why a 1/4 W resistor burns when you ask it to carry too much</h2>
<p class="lead">Every component burns for the same reason: it <strong>receives heat faster than it can shed it</strong>. This lesson gives you the two formulas behind almost every circuit calculation, <code>V = I × R</code> (Ohm's law) and <code>P = V × I</code> (power), then uses them to predict how hot a resistor will get, pick a resistor with enough power rating, and work out answers in your head in a few seconds without a calculator.</p>
<p>In IOT102 you already used <code>V = I × R</code> to compute the 220 Ω resistor for an LED (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Already covered in IOT102 lesson 3.1</a>; voltage dividers in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">lesson 3.3</a>), and lesson 1.1 gave you the water picture. This lesson goes <strong>one step deeper</strong>: which components obey Ohm's law and which do <em>not</em> (the LED), what power really is (energy turned into heat every second), why doubling the voltage heats a resistor <em>four</em> times as much, what "1/4 W" printed on a resistor means, and how a chip does these calculations in 16-bit integers (where many people hit overflow bugs). You need no hardware: everything runs as C or Node.js on your computer, plus a small circuit on Wokwi and Falstad in the 🔌 section.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">V = I × R</span><span class="lz-d">Three ways to write it, the units, and when it holds.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">P = V × I</span><span class="lz-d">What power is; the two derived forms I²R and V²/R.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rating</span><span class="lz-d">What 1/4 W means; compute the maximum voltage and current of a resistor.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Mental math</span><span class="lz-d">Unit shortcuts to get answers in your head.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">In the chip</span><span class="lz-d">Current and power in integers; 16-bit overflow.</span></div>
</div>

<h3>0. Why components burn: energy does not vanish</h3>
<p>Rub your hands together fast: they get warm. You spent effort (energy) and friction turned it into <strong>heat</strong>. Water pushed through a very narrow stretch of pipe does the same: the water is held back and the pipe warms a little. Electricity too: when current flows through a resistor the electrons "rub" against the atoms of the material and hand over energy, so the resistor warms up. That heat is <strong>not a fault</strong>; it is exactly what a resistor does. Only when the heat produced each second is <strong>greater than the heat released to the air each second</strong> does the temperature keep rising, and the part burns, warps, smokes or breaks.</p>
<p>Three things are needed for a burn: (1) <strong>energy passing through</strong> each second, called <strong>power</strong> (measured in <strong>watts</strong>, symbol W); (2) a component <strong>rating</strong>: the maximum power the manufacturer allows for continuous use; (3) you <strong>exceed the rating</strong>. This lesson teaches you to compute (1) and compare it with (2). That is the whole art of not burning parts.</p>

<h3>1. V = I × R: three ways to write one law</h3>
<p>Ohm's law (Georg Ohm, a German physicist of the 19th century) says: for a resistor, <strong>the voltage across it is proportional to the current through it</strong>. The factor of proportionality is the resistance R:</p>
<table><thead><tr><th>You want</th><th>You already know</th><th>Formula</th><th>Example</th></tr></thead><tbody>
<tr><td>Current <strong>I</strong> (ampere, A)</td><td>voltage V and resistance R</td><td><code>I = V ÷ R</code></td><td>5 V across 220 Ω ⇒ 22.727 mA</td></tr>
<tr><td>Voltage <strong>V</strong> (volt, V)</td><td>current I and resistance R</td><td><code>V = I × R</code></td><td>20 mA through 150 Ω ⇒ 3 V "used up" on the resistor</td></tr>
<tr><td>Resistance <strong>R</strong> (ohm, Ω)</td><td>voltage V and current I</td><td><code>R = V ÷ I</code></td><td>apply 5 V, measure 10.64 mA ⇒ ≈ 470 Ω</td></tr>
</tbody></table>
<p>To remember it: <strong>cover the letter you want</strong> in <code>V = I × R</code>. Cover V and you are left with <code>I × R</code> (multiply). Cover I and you are left with <code>V ÷ R</code> (divide). Cover R and you are left with <code>V ÷ I</code> (divide). The C functions for these three are so short they are just three operations; the program <code>01-ba-cach-viet.c</code> runs all three:</p>
<pre><code class="language-c">static double current_a(double volt, double ohm) { return volt / ohm; }   /* I = V / R */
static double volt_v(double amp, double ohm)     { return amp * ohm; }    /* V = I * R */
static double ohm_of(double volt, double amp)    { return volt / amp; }   /* R = V / I */</code></pre>
<div class="out">== Ba cách viết của cùng một định luật ==
Tìm I: nguồn 5.0 V, điện trở 220 ohm   -&gt; I = 22.727 mA
Tìm V: dòng 20 mA qua điện trở 150 ohm -&gt; V = 3.000 V (điện áp 'ăn' trên điện trở)
Tìm R: đặt 5.0 V, đo được 10.64 mA     -&gt; R = 469.9 ohm (gần 470 ohm)</div>
<p>That is the calculation you did in IOT102. What is new is <strong>seeing it as a straight line</strong>. With the same 1000 Ω resistor we raise the voltage one volt at a time; the current rises evenly, and the quotient <code>V ÷ I</code> is always 1000. That is "linear": double the voltage and the current doubles. Conversely, at the same voltage, <strong>doubling the resistance halves the current</strong>:</p>
<div class="out">== Tuyến tính: điện trở 1000 ohm, tăng dần điện áp ==
V (V) | I (mA) | V/I (ohm) | đồ thị dòng
    0 |   0.00 |   (0 / 0) | 
    1 |   1.00 |    1000.0 | ####
    2 |   2.00 |    1000.0 | ########
    3 |   3.00 |    1000.0 | ############
    4 |   4.00 |    1000.0 | ################
    5 |   5.00 |    1000.0 | ####################
…
== Gấp đôi điện trở -&gt; dòng giảm một nửa (nguồn 5.0 V) ==
R =   100.0 ohm -&gt; I =  50.000 mA
R =   200.0 ohm -&gt; I =  25.000 mA
R =   400.0 ohm -&gt; I =  12.500 mA
R =   800.0 ohm -&gt; I =   6.250 mA
R =  1600.0 ohm -&gt; I =   3.125 mA</div>
<p>Two things to remember about units. One: <strong>mA is one thousandth of an A</strong> (1 mA = 0.001 A) and <strong>kΩ is one thousand Ω</strong> (1 kΩ = 1000 Ω). Two: the formulas only hold when you use <em>base units</em> (V, A, Ω) or a matching pair of converted units (section 5). If you write "20 mA" into the formula you must convert it to 0.02 A.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — typing 20 where 0.02 is needed.</strong> Computing <code>V = I × R</code> with I = 20 (mA) and R = 150 gives 3000 V, a ridiculous number that, if you are not paying attention, you will "believe" and design around. Rule: <strong>always write the unit next to the number</strong> (in variable names too: <code>current_ma</code>, <code>voltage_mv</code>), and after computing ask "is this number reasonable?": an Arduino pin cannot give 3000 V.</p></div>

<h3>2. Ohm's law holds only for parts that "obey" it: an LED does not</h3>
<p>Ohm's law is a <strong>property of certain components</strong>, not a law of every object. Resistors and wires (at nearly constant temperature) <em>obey</em> it (called "ohmic"): the graph of current against voltage is a straight line. An LED is different. A diode in general (an LED is a light-emitting diode, lesson 2.4 teaches it properly) lets <strong>almost no current through</strong> at low voltage, then past a threshold the current <strong>shoots up</strong> for a very small change in voltage. The program <code>06-led-khong-tuan-theo-ohm.mjs</code> compares a 220 Ω resistor with an <strong>LED model</strong> (the ideal diode formula, with parameters that are an <em>assumption</em> chosen to give 20 mA at 2.0 V; a real LED has internal resistance so the numbers at the end of the table would be smaller, but the trend is the same):</p>
<div class="out">== Điện trở 220 ohm và LED (mô hình): áp -&gt; dòng ==
V (V) | I điện trở (mA) | I LED (mA)   | V/I của LED (ohm)
  0.5 |         2.27    |     5.03e-12 | 9.94e+13
  1.0 |         4.55    |      7.97e-8 | 1.25e+10
  1.5 |         6.82    |      0.00126 | 1.19e+6
  1.8 |         8.18    |        0.418 | 4.31e+3
  1.9 |         8.64    |         2.89 | 6.57e+2
  2.0 |         9.09    |         20.0 | 1.00e+2
  2.1 |         9.55    |          138 | 1.52e+1
  2.2 |         10.0    |          957 | 2.30e+0</div>
<p>Read the last column. For the resistor, <code>V ÷ I</code> is always 220 Ω. For the LED, <code>V ÷ I</code> goes from thousands of billions of ohms or more (almost an open circuit) down to just 100 Ω at 2.0 V and only a few ohms at 2.2 V. There is no fixed "resistance of an LED". An extra 0.2 V (from 2.0 to 2.2 V) makes the current in the model jump from 20 mA to nearly 1 A. That is why you <strong>never connect an LED straight to a supply</strong>: you cannot control the current by choosing the voltage, because the current is far too sensitive to the voltage.</p>
<p>So what does the series resistor do? It sets a "ceiling" on the current: the rest of the voltage sits on the resistor, and the current is decided by the <em>resistor</em> (linear, predictable). The next table solves exactly that problem: an LED on a 5 V supply through R, finding the real current by solving <code>5 = I × R + V_LED(I)</code> simultaneously:</p>
<div class="out">== LED nối nguồn 5 V qua điện trở R: tìm dòng thật (giải bằng chia đôi) ==
R (ohm) | I (mA)  | áp trên LED (V) | áp trên R (V)
    470 |    6.51 |           1.942 |         3.058
    220 |   13.72 |           1.981 |         3.019
    100 |   29.79 |           2.021 |         2.979
     47 |   62.57 |           2.059 |         2.941</div>
<p>Notice that the LED voltage only moves between 1.94 and 2.06 V while the current changes from 6.5 mA to 62.6 mA (almost ten times). That is why we are allowed to <strong>treat the LED as dropping about 2 V</strong> and compute R as <code>(5 − 2) ÷ desired current</code>, exactly as in IOT102. With R = 220 Ω the model gives 13.72 mA, very close to the 13.64 mA computed with exactly 2.0 V.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — computing "the resistance of an LED" as V ÷ I and then using it.</strong> You measure an LED at 2 V and 20 mA, compute "R = 100 Ω", and assume 5 V would give 50 mA. Wrong: at 5 V the current is vastly larger (an LED has no fixed R) and the LED dies. For parts that do not obey Ohm, read the <strong>I–V graph in the datasheet</strong> and always add a series resistor. One more note: even a resistor changes value when it heats up; Ohm's law is a very good approximation in the working range, not an absolute truth.</p></div>

<h3>3. P = V × I: power is "heat per second"</h3>
<p><strong>Power</strong> is the amount of energy converted each second. The unit is the <strong>watt</strong>: 1 W = 1 joule per second. Why <code>V × I</code>? Recall from lesson 1.1: 1 V is 1 joule for each coulomb of charge passing, and 1 A is 1 coulomb per second. Multiply: (joule/coulomb) × (coulomb/second) = joule/second = watt. In the water picture: <strong>pressure × flow = power of the stream</strong>: high pressure and strong flow make a waterfall with great force.</p>
<p>Combined with <code>V = I × R</code> we get <strong>three forms</strong> of the same power. Substitute V, then substitute I:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">P = V × I</div><div class="lz-nsub">The base form. Use it when you can measure both voltage and current, or when reading a device label (for example 5 V × 2 A).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">P = I² × R</div><div class="lz-nsub">Substitute V = I × R. Use it when you know the <strong>current</strong> and the resistance: wires, a resistor in series with a known current.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">P = V² ÷ R</div><div class="lz-nsub">Substitute I = V ÷ R. Use it when you know the <strong>voltage</strong> across the resistor: a pull-up to the supply, a resistor placed straight across 5 V or 12 V.</div></div></div>
</div>
<p>Run <code>02-cong-suat.c</code>: the same 220 Ω resistor at 5 V, three formulas, one answer:</p>
<div class="out">== Một điện trở 220 ohm đặt vào 5.0 V: ba công thức, một đáp số ==
I = V/R = 0.02273 A = 22.727 mA
P = V*I     = 113.64 mW
P = I*I*R   = 113.64 mW
P = V*V/R   = 113.64 mW</div>
<p>Notice the <strong>squares</strong> in the last two forms: <strong>double the voltage (or double the current) and the heat becomes FOUR times</strong>. This is where intuition fools beginners: "I only raised the voltage a little". The table below is for a 220 Ω resistor:</p>
<div class="out">== Điện trở 220 ohm: tăng điện áp thì công suất tăng thế nào ==
V (V) | I (mA) | P (mW) | P so với lúc 5 V
  2.5 |  11.36 |   28.41 | gấp 0.25 lần
  3.3 |  15.00 |   49.50 | gấp 0.44 lần
  5.0 |  22.73 |  113.64 | gấp 1.00 lần
 10.0 |  45.45 |  454.55 | gấp 4.00 lần
 12.0 |  54.55 |  654.55 | gấp 5.76 lần</div>
<p>From 5 V to 10 V the power is 4 times (454.55 mW against 113.64 mW). At 12 V it is 5.76 times. A 1/4 W resistor (250 mW) is comfortable at 5 V but overloaded by nearly 2.6 times at 12 V. The same law applies to <strong>wires</strong>: 0.5 mm² copper wire 10 m long has R = 0.34 Ω (the example from lesson 1.1). Double the current and the heat in the wire is four times, which is why wires carrying large currents must be thick:</p>
<div class="out">== Dây đồng 0.5 mm2 dài 10 m (R = 0.34 ohm như bài 1.1): gấp đôi dòng, nhiệt gấp mấy lần ==
I (A) | nhiệt trong dây P = I*I*R (W)
  0.5 |  0.085
  1.0 |  0.340
  2.0 |  1.360
  4.0 |  5.440</div>
<p>Now look at <strong>where the power goes</strong> in the IOT102 LED circuit (5 V supply, 220 Ω resistor, LED dropping 2.0 V). Energy does not disappear: whatever the source pumps out, the resistor and the LED receive exactly that:</p>
<div class="out">== Mạch LED: nguồn 5 V, điện trở 220 ohm, LED sụt 2.0 V -- công suất đi đâu? ==
I = 13.64 mA
Nguồn cấp ra  : 68.2 mW
Điện trở nóng : 40.9 mW
LED nhận      : 27.3 mW
Cộng lại      : 68.2 mW</div>
<p>The resistor "swallows" 40.9 mW (as heat), the LED receives 27.3 mW (part becomes light, most becomes heat), and together they equal the 68.2 mW supplied by the source. A fact worth remembering: <strong>the current-limiting resistor dissipates more than the LED itself</strong>. At 40.9 mW, a 1/4 W (250 mW) resistor uses only a small part of its rating, so it is merely warm.</p>
<div class="callout ok"><strong>The power printed on a device is also P = V × I.</strong> Example with assumed labels: a charger marked 5 V, 2 A ⇒ 10 W. An electric kettle marked 220 V, 1500 W ⇒ current <code>I = P ÷ V</code> = 6.818 A (see <code>02-cong-suat.txt</code>). Compare with an Arduino pin that supplies only a few tens of mA: the kettle's current is hundreds of times larger.</div>
<div class="callout danger"><strong>Electrical safety: 220 V mains electricity can kill.</strong> The kettle's nearly 7 A flows through its cord and socket; a current of only a few tens of mA through a human body is already dangerous. Do not touch mains circuits on your own without an experienced person guiding you in person. To control a 220 V device from a microcontroller, only use an enclosed <strong>isolated relay module</strong>, or just simulate. This course works only with 5 V and 3.3 V.</div>
<div class="callout warn"><strong>Power units:</strong> the programs print <code>mW</code> (thousandths of a watt) because microcontroller circuits consume power at the milliwatt scale. <strong>1 W = 1000 mW.</strong> A 1/4 W resistor = 250 mW.</div>

<h3>4. The power rating of a resistor: what 1/4 W means</h3>
<p>Every resistor has a <strong>power rating</strong>: the largest power the manufacturer allows it to dissipate <em>continuously</em> under stated conditions while staying durable and keeping its value. The through-hole resistors common in a KIT are usually <strong>1/4 W (= 0.25 W)</strong>; read the label on your KIT's packaging to be sure, because 1/8 W, 1/2 W and 1 W types also exist. Small surface-mount (SMD) resistors usually have a much lower rating, the smaller the lower (lesson 2.1 covers this in depth).</p>
<p>Where does the rating come from? It is <strong>the power at which the resistor's steady temperature just reaches the allowed temperature</strong>. Heat released to the air is proportional to the temperature difference; as the part warms the difference grows until release equals production and it stops warming. The larger the power, the higher the steady temperature. Datasheets also include a <strong>derating curve</strong> against ambient temperature: in a hot place a resistor can carry less. So 1/4 W is not a magic number, it is a number <em>under given conditions</em>.</p>
<p>Two inverted formulas are extremely useful. Since <code>P = V² ÷ R</code> and <code>P = I² × R</code>, the <strong>maximum</strong> voltage and current that do not exceed the rating <code>P</code> are:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">V max = √(P × R)</span><span class="lz-v">the largest voltage across a resistor R before the power exceeds P</span></div>
  <div class="lz-layer"><span class="lz-k">I max = √(P ÷ R)</span><span class="lz-v">the largest current through a resistor R before the power exceeds P</span></div>
  <div class="lz-layer"><span class="lz-k">R min = V² ÷ P</span><span class="lz-v">the smallest resistance you may connect across voltage V before the power exceeds P</span></div>
</div>
<p>The program <code>03-dien-tro-chay.c</code> runs nine situations, comparing real power with the 1/4 W rating (one row uses 1/2 W for comparison):</p>
<div class="out">== Công suất thực so với định mức ==
R (ohm) | định mức (W) | V (V) | I (mA) | P (mW) | P/định mức | nhận xét
    220 |         0.25 |   5.0 |   22.7 |  113.6 |       0.45 | OK, dư từ 2 lần trở lên
    220 |         0.25 |   9.0 |   40.9 |  368.2 |       1.47 | VƯỢT định mức
    220 |         0.25 |  12.0 |   54.5 |  654.5 |       2.62 | VƯỢT định mức
    100 |         0.25 |   5.0 |   50.0 |  250.0 |       1.00 | vừa chạm định mức, không còn dư
     47 |         0.25 |   5.0 |  106.4 |  531.9 |       2.13 | VƯỢT định mức
     10 |         0.25 |   5.0 |  500.0 | 2500.0 |      10.00 | VƯỢT định mức
   1000 |         0.25 |  12.0 |   12.0 |  144.0 |       0.58 | dùng được nhưng dư dưới 2 lần
  10000 |         0.25 |  12.0 |    1.2 |   14.4 |       0.06 | OK, dư từ 2 lần trở lên
    220 |         0.50 |  12.0 |   54.5 |  654.5 |       1.31 | VƯỢT định mức</div>
<p>Read three things carefully. (1) 220 Ω at 5 V uses less than half the rating: safe, it is the familiar LED circuit. (2) <strong>100 Ω at 5 V touches exactly 250 mW</strong>: it just reaches the rating with nothing to spare. (3) 10 Ω at 5 V gives 2.5 W, <strong>10 times</strong> the rating: the resistor will get violently hot within seconds. Even switching to a 1/2 W part cannot save 220 Ω at 12 V (1.31 times). The next table gives the limits of a 1/4 W resistor:</p>
<div class="out">== Điện trở 1/4 W (0.25 W): điện áp và dòng tối đa để P không vượt định mức ==
R (ohm) | V tối đa = sqrt(P*R) | I tối đa = sqrt(P/R)
     47 |            3.428 V    |        72.93 mA
    100 |            5.000 V    |        50.00 mA
    220 |            7.416 V    |        33.71 mA
   1000 |           15.811 V    |        15.81 mA
  10000 |           50.000 V    |         5.00 mA

== Nguồn 5 V: điện trở nhỏ nhất theo định mức R = V*V/P ==
Định mức 0.25 W, vừa chạm định mức : R = 100 ohm
Giữ dư 2 lần (dùng 0.125 W tính)   : R = 200 ohm</div>
<p>A 220 Ω resistor withstands only about 7.4 V; a 47 Ω resistor only 3.4 V. On a 5 V supply a 1/4 W resistor must not be smaller than 100 Ω; for a factor-of-two margin, not smaller than 200 Ω. Suppose that in a team project you swap the UNO's 5 V for a 9 V battery but keep the 220 Ω resistor: the power becomes 368.2 mW (the second row of the table), nearly 1.5 times the 1/4 W rating; not burning instantly but entering the danger zone. This is a <strong>rule of thumb</strong> (a design habit, not a law of physics): many teams choose a resistor rated at least twice the computed power.</p>
<div class="callout warn"><strong>There is a second limit: maximum working voltage.</strong> The table above lets 10 kΩ take up to 50 V by <em>power</em>, but a through-hole 1/4 W resistor also has its own maximum working voltage (typically a few hundred volts): see the datasheet. Do not put 50 V on a 1/4 W resistor just because the computed power is below 250 mW.</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find V or I</span><span class="lz-d">The voltage across the resistor, or the current through it, in the WORST case (highest supply voltage).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute P</span><span class="lz-d">Pick one of three formulas: <code>V × I</code>, <code>I² × R</code>, <code>V² ÷ R</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add margin</span><span class="lz-d">Multiply by 2 (a common habit) then find the next standard rating above.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check the datasheet</span><span class="lz-d">Look at the derating curve if the circuit runs somewhere hot; choose 1/8, 1/4, 1/2 W… accordingly.</span></div>
</div>
<p><strong>Does "burning" happen fast or slowly?</strong> Temperature does not jump: it climbs gradually because the part has <em>mass</em> to heat up. The program <code>04-nhiet-do.mjs</code> is a <strong>toy model</strong> with assumptions stated at the top of its output (ambient 25 °C, allowed temperature 155 °C, the 0.25 W rating corresponds to exactly 155 °C at steady state, heat capacity 0.05 J/K). The numbers only illustrate the <em>shape of the curve</em>; they are not measurements of a real part, and the model is only trustworthy until the limit is reached (afterwards the part has failed, so figures like 365 °C or 1325 °C just mean "far beyond the limit"):</p>
<div class="out">== Mô hình đồ chơi: nhiệt độ điện trở theo thời gian ==
Giả định: Ta=25 C, Tmax=155 C, Rth=520 K/W, hằng số thời gian=26 s
P (W):   5V/220=0.114  định mức=0.250  12V/220=0.655  5V/10=2.500
t (s) |   5V/220 | định mức |  12V/220 |    5V/10
    0 |       25 |       25 |       25 |       25
   10 |       44 |       67 |      134 |      440
   20 |       57 |       95 |      208 |      723
   30 |       65 |      114 |      258 |      915
   60 |       78 |      142 |      332 |     1196
  120 |       84 |      154 |      362 |     1312
  300 |       84 |      155 |      365 |     1325

== Khi nào chạm giới hạn 155 C (trong mô hình)? ==
5V/220: ổn định ở 84 C -&gt; không bao giờ vượt giới hạn
định mức: ổn định ở 155 C -&gt; không bao giờ vượt giới hạn
12V/220: ổn định lý thuyết 365 C -&gt; chạm 155 C sau 12.5 s
5V/10: ổn định lý thuyết 1325 C -&gt; chạm 155 C sau 2.7 s</div>
<p><strong>Two quantities in the "Giả định" (assumptions) line:</strong> <code>Rth</code> is the <strong>thermal resistance</strong>: every 1 W makes the part 520 °C hotter than its surroundings (unit K/W). That is why 0.25 W settles at 25 + 0.25 × 520 = 155 °C. The <strong>time constant</strong> = Rth × heat capacity = 520 × 0.05 = 26 s: after about that many seconds the temperature has covered roughly two thirds of the way to its steady value.</p>
<p>The picture: with power below the rating, the temperature climbs and then <strong>stops at a safe level</strong>. At exactly the rating it approaches the limit. Beyond the rating the temperature does not stop at a safe level: 12 V across 220 Ω reaches the limit after about 12 seconds in the model, and 5 V across 10 Ω after about 3 seconds; the more excessive the power, the faster. That is why you can wire something wrongly and "see nothing wrong" for the first few seconds while the resistor is already heading towards burning.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I only plugged it in for a few seconds, it did not feel hot, so it must be fine".</strong> Temperature rises gradually with time (the curve above), and a part can be merely warm at second 5 and scorching at second 30. Conversely, <strong>do not test parts with your finger</strong>: an overloaded resistor can burn you. Compute the power <em>before</em> applying power; if you smell burning, cut the supply at once and only then look for the cause.</p></div>
<div class="callout ok"><strong>"What if…?"</strong> What if you use a 10 Ω resistor instead of 220 Ω but still connect it to 5 V? The power is 2.5 W (10 times the rating), the resistor heats to burning very quickly in the model, and the source must supply 500 mA (if it is your computer's USB port it may cut out or sag). What if you place a 2.2 kΩ resistor straight across 5 V? The current is only 2.27 mA and the power 11 mW (see <code>05-nhanh-trong-dau.txt</code>), absolutely safe; and if it were the resistor of an LED circuit, the lamp would be dim. Safe and bright enough are opposite constraints; the formulas help you find the middle.</div>

<h3>5. Mental math: unit shortcuts</h3>
<p>Electronics engineers do not press a calculator for every sum: they work it out in their heads. The secret is to <strong>choose pairs of units that match so you do not need to convert</strong>. Since 1 V ÷ 1 kΩ = 1 mA (1 ÷ 1000 = 0.001 A), we get these shortcuts:</p>
<table><thead><tr><th>Shortcut</th><th>Meaning</th><th>Mental example</th></tr></thead><tbody>
<tr><td><strong>V ÷ kΩ = mA</strong></td><td>volts divided by kilohms gives milliamps</td><td>5 V ÷ 1 kΩ = 5 mA</td></tr>
<tr><td><strong>V ÷ Ω = A</strong>; <strong>V ÷ MΩ = µA</strong></td><td>same rule, shifted by three powers of ten</td><td>5 V ÷ 10 MΩ = 0.5 µA</td></tr>
<tr><td><strong>V × mA = mW</strong></td><td>volts times milliamps gives milliwatts</td><td>5 V × 5 mA = 25 mW</td></tr>
<tr><td><strong>V² ÷ kΩ = mW</strong></td><td>volts squared divided by kilohms</td><td>5² ÷ 1 = 25 mW</td></tr>
<tr><td><strong>mA² × kΩ = mW</strong></td><td>milliamps squared times kilohms</td><td>2² × 1 = 4 mW</td></tr>
</tbody></table>
<p>The program <code>05-nhanh-trong-dau.c</code> checks these shortcuts on many values: the two ways of computing power (<code>V × I</code> and <code>V²/R</code>) give the same number, and the squared shortcut matches the full-unit calculation:</p>
<div class="out">== Mẹo đơn vị: V / kohm = mA ; mA x V = mW ==
V (V) | R (kohm) | I = V/R (mA) | P = V*I (mW) | P = V*V/R (mW)
  5.0 |      1.0 |        5.000 |       25.000 |        25.000
  5.0 |      2.2 |        2.273 |       11.364 |        11.364
  5.0 |     10.0 |        0.500 |        2.500 |         2.500
  3.3 |      1.0 |        3.300 |       10.890 |        10.890
  3.3 |      2.2 |        1.500 |        4.950 |         4.950
  3.3 |     10.0 |        0.330 |        1.089 |         1.089
 12.0 |      1.0 |       12.000 |      144.000 |       144.000
 12.0 |      2.2 |        5.455 |       65.455 |        65.455
 12.0 |     10.0 |        1.200 |       14.400 |        14.400</div>
<div class="out">== Kiểm mẹo bình phương: (mA)^2 x kohm = mW ==
  2.0 mA qua 220 ohm: mẹo 0.880 mW, tính đủ đơn vị 0.880 mW
  5.0 mA qua 220 ohm: mẹo 5.500 mW, tính đủ đơn vị 5.500 mW
 20.0 mA qua 220 ohm: mẹo 88.000 mW, tính đủ đơn vị 88.000 mW</div>
<p>Next is <strong>estimation</strong>: an approximate answer in a few seconds is still enough to tell "safe or not". Round R to one significant digit (220 → 200, 470 → 500) and the voltage to a whole number, then divide. The table compares the estimate with the exact answer:</p>
<div class="out">== Ước lượng nhanh (làm tròn R về 1 chữ số có nghĩa) so với đúng ==
V (V) | R (ohm) | I đúng (mA) | R tròn | I ước (mA) | P đúng (mW)
  5.0 |     220 |       22.73 |    200 |       25.0 |       113.6
  5.0 |     470 |       10.64 |    500 |       10.0 |        53.2
  9.0 |     470 |       19.15 |    500 |       18.0 |       172.3
  3.3 |     330 |       10.00 |    300 |       11.0 |        33.0
 12.0 |    2200 |        5.45 |   2000 |        6.0 |        65.5
  5.0 |      47 |      106.38 |     50 |      100.0 |       531.9</div>
<p>The estimates are off by about a tenth, yet enough to see that: 47 Ω at 5 V is roughly 100 mA (exactly 106 mA), far above the recommended level for a microcontroller pin, and the power of about half a watt exceeds the 1/4 W rating. <strong>Knowing the order of magnitude is the goal.</strong> A good habit when reading a schematic: for each resistor, quickly work out the current and the power, then ask "is this reasonable?".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up orders of ten between kΩ and MΩ, or between mA and µA.</strong> 4.7 kΩ and 4.7 MΩ differ by a factor of a thousand, and so do the currents. The symbol <code>k</code> is thousand, <code>M</code> (capital) is million, <code>m</code> (lowercase) is one thousandth, <code>µ</code> is one millionth. When doing mental math, <strong>say the units aloud</strong>: "five volts over one kilohm is five milliamps".</p></div>

<h3>6. Inside the chip: computing current and power with integers</h3>
<p>When you write current and power calculations in firmware, the chip runs them as <strong>integers</strong> in memory cells of fixed size. This matters because the Arduino UNO's ATmega328P is an <strong>8-bit</strong> chip: the compiler avr-gcc's <code>int</code> is <strong>16 bits</strong> (from −32768 to 32767; the unsigned <code>uint16_t</code> goes from 0 to 65535), while <code>long</code> is 32 bits. This chip also has <strong>no hardware floating-point unit</strong> (FPU), so <code>float</code> arithmetic is done in software and is much slower than integer arithmetic. That is why serious firmware often computes with integers in small units (mV, µA).</p>
<p>C syntax you need (explained on the spot): <code>uint16_t</code> is an unsigned 16-bit integer; <code>uint32_t</code> is 32 bits. The suffix <code>UL</code> after a constant (<code>1000UL</code>) tells the compiler "this is an unsigned 32-bit number", so the calculation is not cut down to 16 bits. The cast <code>(uint32_t)x</code> converts the value <code>x</code> to 32 bits <em>before</em> multiplying. The two functions below compute current (µA) and power (µW) from a voltage (mV); the Wokwi sketch in the 🔌 section uses the same logic (with <code>unsigned long</code>, also 32 bits on the UNO):</p>
<pre><code class="language-c">static uint32_t current_ua(uint32_t mv, uint32_t ohm) { return mv * 1000UL / ohm; }  /* mV / ohm = mA, times 1000 gives uA */
static uint32_t power_uw(uint32_t mv, uint32_t ua)    { return mv * ua / 1000UL; }   /* mV x uA = nW, divide by 1000 gives uW */</code></pre>
<p>The classic trap is <strong>overflow</strong>: a result beyond the range that fits "wraps around" (for unsigned numbers: the remainder after dividing by 65536 for 16 bits). <strong>A hand example:</strong> 5000 × 20 = 100000 &gt; 65535, so the chip keeps only 100000 − 65536 = 34464. The program <code>07-so-nguyen-16bit.c</code> computes the power <code>mV × mA</code> (in µW) with 32 bits (correct) and cut to 16 bits (like <code>int</code> on the UNO); it then shows that integer division drops the fractional part:</p>
<div class="out">== Tràn số 16 bit: P (uW) = mV x mA ==
mV    | mA  | đúng (uW) | tính bằng 16 bit | kết quả
 3000 |  20 |     60000 |            60000 | đúng
 5000 |  13 |     65000 |            65000 | đúng
 5000 |  20 |    100000 |            34464 | SAI (đã tràn)
12000 | 220 |   2640000 |            18560 | SAI (đã tràn)

== Chia nguyên cắt phần lẻ: 5000 mV qua 220 ohm ==
mV / ohm              = 22 mA (cắt mất phần lẻ)
(mV + ohm/2) / ohm    = 23 mA (làm tròn)
mV * 1000 / ohm       = 22727 uA (giữ được phần lẻ, cần số 32 bit)</div>
<p><strong>Note:</strong> the table uses <code>uint16_t</code> (unsigned, wraps modulo 65536). With the real signed <code>int</code> on the UNO, overflow is <strong>undefined behavior</strong> in C: the result may be negative (34464 &gt; 32767 no longer fits as a positive signed 16-bit value) or anything at all. The row 5000 mV × 20 mA should be 100000 µW (0.1 W) but computed in unsigned 16 bits gives 34464: <strong>only about a third of the correct value</strong>, and the program reports no error at all. The row 12000 mV × 220 mA is even worse. This is the same kind of bug that destroyed the Ariane 5 rocket (section 7). Prevention: use types with explicit sizes (<code>uint32_t</code>) for intermediate values, cast <em>before</em> multiplying, and test the function on your computer with boundary values, exactly as this program does.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>5000 * 20</code> on an Arduino UNO and believing the result is 100000.</strong> Both constants fit in 16 bits, so the multiplication is done in 16 bits on the UNO and overflows (the compiler usually only warns for constants). Write <code>5000UL * 20</code> or <code>(uint32_t)mv * ma</code>. On a desktop computer <code>int</code> is 32 bits, so the bug "disappears" and you easily miss it when testing on a laptop; on the UNO it shows up.</p></div>
<p>One more "inside the chip" detail: a GPIO pin driving HIGH is two transistors acting as valves (lesson 1.1). When on, a valve is not an ideal wire but behaves like a <strong>very small resistor</strong>, so the pin voltage is a little <em>below</em> 5 V when the pin must supply current, and the pin itself warms according to <code>P = I² × R</code>. The ATmega328P datasheet has graphs of output voltage against current, and sets the maximum current per pin (20 mA recommended, 40 mA absolute maximum; source: ATmega328P datasheet, Absolute Maximum Ratings section, as mentioned in lesson 1.1). The total current of the whole chip has its own limit too: check the datasheet when many pins supply current at once.</p>

<h3>7. Three real incidents: overheating, units and overflow</h3>
<div class="callout danger"><strong>Boeing 787 lithium-ion battery, Boston Logan airport (7 January 2013), NTSB.</strong> A Japan Airlines 787-8 was parked at the gate, with the passengers already deplaned, when a cleaner aboard the aircraft noticed smoke from the lithium-ion battery of its auxiliary power unit (APU), which then burned. According to the NTSB final report, the cause was an <strong>internal short circuit in one cell</strong> that triggered <em>thermal runaway</em>: the cell heated its neighbors and the heat spread into smoke and fire. The NTSB also found that the design lacked requirements to contain the worst effects of an internal cell short, and that the FAA missed that gap at certification; the FAA grounded the whole 787 fleet on 16 January 2013. This is exactly the lesson of this lesson: heat generated faster than heat removed makes temperature climb on its own. Takeaways: compute power for the <em>worst case</em> (fault included) and design so one local failure cannot spread. Source: <a href="https://www.ntsb.gov/investigations/accidentreports/reports/air1401.pdf" target="_blank" rel="noopener">NTSB/AIR-14/01 report</a>.</div>
<div class="callout danger"><strong>Mars Climate Orbiter (1998–1999), NASA.</strong> The Mars probe launched on 11 December 1998 and contact was lost on 23 September 1999 on arrival at Mars. According to NASA the cause was a navigation error from a <strong>failure to convert English units to metric</strong>: the ground software used English units while the onboard software used metric, so the trajectory was computed wrongly and the craft flew too close to Mars. Lessons for you: (1) put units in variable names and documents (<code>current_ma</code>, <code>voltage_mv</code>); (2) fix one system of units across the whole system; (3) as in the trap of section 1, typing "20" with no unit is the same family of bug, only at a different scale. Source: NASA's Mars Climate Orbiter mission page (science.nasa.gov).</div>
<div class="callout danger"><strong>Ariane 5, flight 501 (4 June 1996), ESA.</strong> The rocket destroyed itself less than a minute after leaving the pad because of an <strong>overflow</strong> bug: the guidance software converted a 64-bit floating-point number to a 16-bit integer and the value exceeded the range that fits. Exactly the kind of bug you just saw in section 6, at rocket scale. Lessons: check value ranges, use data types wide enough, and test with boundary values. Source: the ESA inquiry board report on Ariane 501 (link at the bottom).</div>

<h3>Run it step by step</h3>
<p>Mac and Linux machines usually already have <code>cc</code> (on a Mac, if it is missing, type <code>cc --version</code> and follow the prompt to install the command-line tools). On Windows use WSL (Ubuntu) or install gcc through MSYS2. You only need Node.js 22+ if you run just the <code>.mjs</code> files. From the course root folder:</p>
<pre><code class="language-bash">cd chay/emb-1-2-dinh-luat-ohm
# 1) compile and run the five C programs
for n in 01-ba-cach-viet 02-cong-suat 03-dien-tro-chay 05-nhanh-trong-dau 07-so-nguyen-16bit; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: done, $(wc -l &lt; "$n.txt") lines"
done
# 2) the two Node.js programs
node 04-nhiet-do.mjs &gt; 04-nhiet-do.txt 2&gt;&amp;1
node 06-led-khong-tuan-theo-ohm.mjs &gt; 06-led-khong-tuan-theo-ohm.txt 2&gt;&amp;1
cat 03-dien-tro-chay.txt</code></pre>
<p>If all is well you have seven <code>.txt</code> files matching the outputs in this lesson. Change numbers in the code (voltages, resistances, ratings) and guess the result before running again.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Two small circuits in the browser, no hardware needed. <strong>Wokwi</strong> runs a new project without logging in (an account is only needed to save or share). If you want to stay close to the school lab, you can also rebuild these circuits in Tinkercad Circuits (a free Autodesk account, which you create yourself).</p>
<p><strong>A. Falstad — see power, and an LED that does not obey Ohm.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs immediately, no account). Using the <strong>Draw</strong> menu add a DC voltage source and a resistor, and connect them into a loop with <strong>Ground</strong>. Run the simulation and hover over the resistor: the lower-right corner shows that component's current, voltage and power (if you do not see it, turn on the power display options in the Options menu).</p>
<table><thead><tr><th>Component</th><th>Setting</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>DC source</td><td>5 V (right-click, choose Edit)</td><td>⇒</td><td>(+) end to the resistor, (−) end to Ground</td></tr>
<tr><td>Resistor R1</td><td>220 Ω</td><td>⇒</td><td>one end to (+), the other end to Ground</td></tr>
</tbody></table>
<p><strong>You will see:</strong> a current of about 22.7 mA and a power of about 114 mW, matching <code>02-cong-suat.txt</code>. Try three experiments: (1) raise the source to 10 V: the current doubles and the power becomes <em>four</em> times (about 455 mW); (2) change R1 to 100 Ω at 5 V: the power is 250 mW, touching the 1/4 W rating like the fourth row of <code>03-dien-tro-chay.txt</code>; (3) add an <strong>LED</strong> in series after the resistor (Draw menu, the diode/LED section, placed the right way round) then change the source from 3 V to 5 V: the LED voltage hardly changes while the current rises quickly, just like the table in section 2.</p>
<p><strong>B. Wokwi — measure the LED current with Ohm's law inside firmware.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add an LED and a resistor (set it to 220 Ω), and wire them as in the table:</p>
<table><thead><tr><th>Component</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>D13</td><td>⇒</td><td>resistor pin 1</td></tr>
<tr><td>Resistor 220 Ω</td><td>pin 2</td><td>⇒</td><td>LED pin A (anode)</td></tr>
<tr><td>Arduino UNO</td><td>A0</td><td>⇒</td><td>the same point as resistor pin 2 (the point between resistor and LED)</td></tr>
<tr><td>LED</td><td>pin C (cathode)</td><td>⇒</td><td>GND of the Arduino</td></tr>
</tbody></table>
<p>Delete the sample sketch, paste the following into <code>sketch.ino</code> and press run (▶). The sketch reads the LED voltage on A0, derives the resistor voltage as 5000 mV minus the LED voltage (assuming pin D13 is at exactly 5 V), then uses the two functions from section 6 to get the current and the resistor power:</p>
<pre><code class="language-cpp">// Measure LED current with Ohm's law: A0 reads the point between resistor and LED
const unsigned long R_OHM = 220;   // the resistor you wired in the circuit

static unsigned long current_ua(unsigned long mv, unsigned long ohm) { return mv * 1000UL / ohm; }
static unsigned long power_uw(unsigned long mv, unsigned long ua)    { return mv * ua / 1000UL; }

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH);           // apply 5 V to the resistor
}

void loop() {
  int raw = analogRead(A0);                          // 0..1023
  unsigned long v_led_mv = (unsigned long)raw * 5000UL / 1024UL;
  unsigned long v_r_mv = 5000UL - v_led_mv;          // voltage across the resistor
  unsigned long i_ua = current_ua(v_r_mv, R_OHM);    // current: V / R
  unsigned long p_uw = power_uw(v_r_mv, i_ua);       // resistor power: V x I
  Serial.print("V_LED(mV)="); Serial.print(v_led_mv);
  Serial.print("  I(uA)=");   Serial.print(i_ua);
  Serial.print("  P_R(uW)="); Serial.println(p_uw);
  delay(1000);
}</code></pre>
<p>(This snippet runs on Wokwi/a real board — see 🔌; the logic is identical to the two functions and to the "Mô phỏng sketch Wokwi" table of the demo <code>07-so-nguyen-16bit.c</code> above.) <strong>You will see:</strong> the Serial window prints one line per second. If the LED drops exactly 2.0 V the current is about 13.6 mA and the resistor power about 41 mW (the raw = 409 row of demo 07); Wokwi's LED model gives a slightly different voltage so your numbers will differ a little, in the same order of magnitude. Try changing the resistor to 100 Ω and set <code>R_OHM</code> to 100: the current rises by more than a factor of two (about 30 mA, roughly 2.2 times the 13.6 mA). Try unplugging the A0 wire: the reading jumps around because pin A0 is "floating" and connected to nothing (lesson 4.4 teaches how to handle it). Note: on a real board, pin D13 sags a little below 5 V when it supplies current, so results differ slightly from the 5000 mV assumption.</p>
<div class="callout warn"><strong>Simulation only.</strong> 5 V minus about 2 V across 100 Ω gives about 30 mA (section 2 lists 29.79 mA): above the 20 mA recommended for a pin such as D13 and above the usual LED current. On a real board keep the resistor at <strong>220 Ω or more</strong>.</div>
<div class="callout danger"><strong>Electrical safety:</strong> the circuits above use only 5 V from USB or the simulator, which is safe. Build the habits now: (1) <strong>always include a current-limiting resistor</strong> when connecting an LED to a chip pin; (2) <strong>compute the resistor power before applying power</strong>, especially with 9 V/12 V supplies; (3) <strong>never connect a motor or relay straight to a microcontroller pin</strong> (a pin supplies only small currents; lessons 3.4 and 2.3); (4) <strong>220 V mains</strong>: do not touch it unless an experienced person is guiding you in person, only simulate or use an isolated relay module; (5) <strong>LiPo batteries</strong>: never short the terminals, never puncture, use batteries with a protection circuit; (6) <strong>static electricity</strong>: touch a grounded metal object before handling a real chip.</div>

<h3>How it is done at a company</h3>
<p>At a hardware/firmware/IoT company, power and ratings turn into concrete checking habits:</p>
<ul>
  <li><strong>Schematic review</strong> before ordering the PCB: for each resistor, compute the power at the <em>highest supply voltage</em> the device may meet, choose a rating with margin; do not let a resistor run right at its rating.</li>
  <li><strong>Reading datasheets</strong>: the "Absolute Maximum Ratings" table (never exceed, even briefly) differs from "Recommended Operating Conditions"; the derating curve against temperature; the chip's maximum power dissipation.</li>
  <li><strong>Power budget</strong>: add up the current of every part (chip, sensors, LEDs, wireless modules) and compare with what the supply can deliver, since battery devices need the consumption to estimate battery life (lesson 1.4).</li>
  <li><strong>Measure for real</strong>: use a current-limited supply when first powering a board, measure current with a multimeter (lesson 1.5), and use a <strong>thermal camera</strong> or a hand held near (not touching) to find parts that are unusually hot; each hot spot goes in the test record.</li>
  <li><strong>Source code</strong>: variable names with units (<code>current_ma</code>), integer types with explicit sizes (<code>uint32_t</code>); the <strong>MISRA C</strong> standard (a rule set for writing safe C in embedded systems, widely used in automotive) and code review aim to avoid exactly the overflow and unit-mix-up bugs above.</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"A 1/4 W resistor is connected to 12 V. What is the minimum value so the rating is not exceeded?"</strong><br /><em>Short answer:</em> <code>R = V² ÷ P = 144 ÷ 0.25 = 576 Ω</code> is the value that just reaches the rating; in practice choose larger for margin (for example twice the power margin ⇒ 1152 Ω, so pick the standard value just above). The key points: know the <code>V² ÷ R</code> form and mention margin.</li>
  <li><strong>"Why does doubling the voltage across a resistor quadruple the heat?"</strong><br /><em>Short answer:</em> Because the current also doubles (Ohm's law) and power is voltage times current, so it rises 2 × 2 = 4 times; equivalently <code>P = V² ÷ R</code> has a square.</li>
  <li><strong>"Does Ohm's law apply to an LED?"</strong><br /><em>Short answer:</em> Not as a "fixed resistance": an LED's current–voltage curve is not a straight line; below a threshold almost no current flows, above it the current shoots up with voltage. That is why a series resistor is needed to put a ceiling on the current; we apply Ohm's law to <em>that resistor</em>, using the voltage left after subtracting the LED drop.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all seven programs as in "Run it step by step". Open <code>03-dien-tro-chay.txt</code> and find the row for a 100 Ω resistor at 5 V: how many mW, and how many times the rating?</li>
  <li>Open <code>03-dien-tro-chay.c</code>, add one situation to the array <code>cs</code> (330 Ω resistor, rating 0.25 W, 9 V), raise the loop count from 9 to 10, compile and run again. What are the power and the verdict?</li>
  <li>Open <code>07-so-nguyen-16bit.c</code>, add the pair <code>{5000, 15}</code> to the array <code>cs</code> (remember to raise the loop count from 4 to 5) and predict first: will the 16-bit result be correct or overflow? Run it to check.</li>
  <li>On Falstad (🔌 A) build 5 V + 220 Ω, read the power, then raise the source to 10 V and check that the power is four times. On Wokwi (🔌 B) look at the <code>I(uA)</code> number when you change R to 100 Ω.</li>
</ol>
<p><strong>Done when:</strong> (1) you read in <code>03-dien-tro-chay.txt</code> that the 100 Ω row at 5 V has 250.0 mW and a ratio of 1.00; (2) the 330 Ω at 9 V situation prints a power of 245.5 mW with the verdict "gần chạm định mức, không đạt dư gấp đôi" (nearly at the rating, without the factor-of-two margin; the result of the program you run yourself; 245.5 mW almost touches 250 mW and fails the double-margin rule, so a real design must pick a 1/2 W part); (3) you predicted correctly that 5000 mV × 15 mA = 75000 µW exceeds 65535 so the 16-bit calculation overflows; (4) Falstad shows about 455 mW at 10 V with 220 Ω.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ohm's law</span><span class="v">V = I × R; for a resistor voltage is proportional to current; not valid for LEDs and diodes</span></div>
  <div class="kv"><span class="k">Power (W)</span><span class="v">energy converted each second; P = V × I; 1 W = 1 J/s</span></div>
  <div class="kv"><span class="k">Power rating</span><span class="v">the largest power allowed continuously; KIT resistors are usually 1/4 W = 250 mW</span></div>
  <div class="kv"><span class="k">Derating</span><span class="v">lowering the allowed power when the environment is hot, following a datasheet graph</span></div>
  <div class="kv"><span class="k">Ohmic / non-ohmic</span><span class="v">a resistor is ohmic (a straight line); an LED is non-ohmic (a curve)</span></div>
  <div class="kv"><span class="k">Overflow</span><span class="v">a result beyond the range of the number type: unsigned wraps around, signed is undefined behavior; int on the UNO is only 16 bits</span></div>
  <div class="kv"><span class="k">Power budget</span><span class="v">the total current and power of all parts, compared with what the supply can give</span></div>
  <div class="kv"><span class="k">MISRA C</span><span class="v">a rule set for writing safe C in embedded systems, widely used in automotive</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>V = I × R</code>: cover the unknown to get the formula; always write units (mA, kΩ) and check the number is reasonable.</li>
  <li>Ohm's law holds for linear parts such as resistors; an LED has no "fixed resistance", so it always needs a series resistor.</li>
  <li><code>P = V × I = I² × R = V² ÷ R</code>: power is heat per second; double the voltage or double the current and the heat is four times.</li>
  <li>A 1/4 W resistor withstands at most 250 mW: compute <code>V max = √(P × R)</code>, <code>R min = V² ÷ P</code>, and choose with margin (habit: twice).</li>
  <li>Mental math: <code>V ÷ kΩ = mA</code>, <code>V × mA = mW</code>; estimate by rounding to one digit.</li>
  <li>Firmware computes in integers: <code>int</code> on the UNO is only 16 bits, so cast to 32 bits before multiplying; overflow and unit mix-ups are two sources of real incidents.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-current-resistance-and-ohms-law" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage, Current, Resistance, and Ohm's Law</span><span class="lc-sub">An illustrated tutorial that revisits the water picture and Ohm's law for beginners.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Electric power, watts and how to compute P = V × I with familiar device examples.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (product page and datasheet)</span><span class="lc-sub">Find the Absolute Maximum Ratings table and the maximum current per pin, where the figures in this lesson come from.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter</span><span class="lc-sub">The mission page on the English-to-metric unit error that lost the craft.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501: inquiry board report</span><span class="lc-sub">Summary of the overflow bug that destroyed Ariane 5 in 1996.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the sketch from the 🔌 section and run it in your browser, no login needed.</span></span>
</a>
<p>Read next: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">lesson 1.3 — series, parallel and the voltage divider</a> (uses today's two formulas to divide a voltage); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">lesson 2.1 — resistors: colour codes, tolerance, power rating</a> (reading real labels); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">lesson 2.4 — diodes and LEDs</a> (real I–V curves); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">lesson 6.1 — C for embedded: stdint</a> (fixed-size integer types).</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Điện từ số 0</span>
<h2>Công suất bằng áp nhân dòng: vì sao điện trở 1/4 W cháy khi bạn bắt nó gánh quá sức</h2>
<p class="lead">Mọi linh kiện cháy vì cùng một lý do: <strong>nhận nhiệt nhanh hơn khả năng toả nhiệt</strong>. Bài này cho bạn hai công thức làm nên mọi phép tính mạch, <code>V = I × R</code> (định luật Ohm) và <code>P = V × I</code> (công suất), rồi dùng chúng để biết trước một điện trở sẽ nóng tới mức nào, chọn được điện trở có công suất đủ, và nhẩm được đáp số trong vài giây mà không cần máy tính.</p>
<p>Ở IOT102 bạn đã dùng <code>V = I × R</code> để tính điện trở 220 Ω cho LED (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Đã học ở IOT102 bài 3.1</a>; chia áp ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">bài 3.3</a>), và bài 1.1 đã cho bạn bức tranh nước. Bài này đi <strong>sâu hơn một bước</strong>: định luật Ohm đúng với loại linh kiện nào và <em>sai</em> với loại nào (LED), công suất là gì (năng lượng mỗi giây biến thành nhiệt), vì sao gấp đôi điện áp lại làm nóng gấp <em>bốn</em> lần, "1/4 W" ghi trên điện trở nghĩa là gì, và cách chip tính những thứ này bằng số nguyên 16 bit (nơi nhiều người phạm lỗi tràn số). Bạn không cần phần cứng: mọi thứ chạy bằng C hoặc Node.js trên máy tính, cộng một mạch nhỏ trên Wokwi và Falstad ở phần 🔌.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">V = I × R</span><span class="lz-d">Ba cách viết, đơn vị, và khi nào định luật này đúng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">P = V × I</span><span class="lz-d">Công suất là gì; hai dạng suy ra I²R và V²/R.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Định mức</span><span class="lz-d">1/4 W nghĩa là gì, tính điện áp và dòng tối đa của một điện trở.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhẩm nhanh</span><span class="lz-d">Mẹo đơn vị để ra đáp số trong đầu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trong chip</span><span class="lz-d">Tính dòng và công suất bằng số nguyên; tràn số 16 bit.</span></div>
</div>

<h3>0. Vì sao linh kiện cháy: năng lượng không tự biến mất</h3>
<p>Hãy xoa hai bàn tay vào nhau thật nhanh: tay nóng lên. Bạn đã bỏ sức (năng lượng) ra, và ma sát biến nó thành <strong>nhiệt</strong>. Nước chảy qua một đoạn ống rất hẹp cũng vậy: nước bị cản, ống nóng lên một chút. Điện cũng thế: khi dòng điện đi qua một điện trở, các electron "chà" vào các nguyên tử của vật liệu và nhường năng lượng cho chúng, nên điện trở nóng lên. Nhiệt đó <strong>không phải lỗi</strong>; nó chính là việc mà điện trở làm. Chỉ khi nhiệt sinh ra mỗi giây <strong>lớn hơn nhiệt toả ra không khí mỗi giây</strong> thì nhiệt độ tăng mãi, và linh kiện cháy, cong, bốc khói hoặc đứt.</p>
<p>Ba điều cần có để "cháy": (1) có <strong>năng lượng đi qua</strong> mỗi giây, ta gọi là <strong>công suất</strong> (power, đo bằng <strong>watt</strong>, ký hiệu W); (2) linh kiện có <strong>định mức</strong> (rating): mức công suất tối đa nhà sản xuất cho phép lâu dài; (3) bạn <strong>vượt định mức</strong>. Bài này dạy bạn tính con số (1) và so với (2). Đó là toàn bộ nghệ thuật "không làm cháy linh kiện".</p>

<h3>1. V = I × R: ba cách viết cùng một định luật</h3>
<p>Định luật Ohm (Georg Ohm, nhà vật lý người Đức, thế kỷ 19) nói: với một điện trở, <strong>điện áp hai đầu tỉ lệ thuận với dòng đi qua</strong>. Hệ số tỉ lệ chính là điện trở R:</p>
<table><thead><tr><th>Bạn muốn biết</th><th>Bạn đã biết</th><th>Công thức</th><th>Ví dụ</th></tr></thead><tbody>
<tr><td>Dòng <strong>I</strong> (ampe, A)</td><td>áp V và điện trở R</td><td><code>I = V ÷ R</code></td><td>5 V qua 220 Ω ⇒ 22,727 mA</td></tr>
<tr><td>Áp <strong>V</strong> (vôn, V)</td><td>dòng I và điện trở R</td><td><code>V = I × R</code></td><td>20 mA qua 150 Ω ⇒ 3 V "ăn" trên điện trở</td></tr>
<tr><td>Điện trở <strong>R</strong> (ôm, Ω)</td><td>áp V và dòng I</td><td><code>R = V ÷ I</code></td><td>đặt 5 V, đo 10,64 mA ⇒ ≈ 470 Ω</td></tr>
</tbody></table>
<p>Cách nhớ: <strong>che chữ bạn cần tìm</strong> trong <code>V = I × R</code>. Che V thì còn <code>I × R</code> (nhân). Che I thì còn <code>V ÷ R</code> (chia). Che R thì còn <code>V ÷ I</code> (chia). Hàm C cho ba cách này ngắn tới mức chỉ là ba phép toán; chương trình <code>01-ba-cach-viet.c</code> chạy cả ba:</p>
<pre><code class="language-c">static double current_a(double volt, double ohm) { return volt / ohm; }   /* I = V / R */
static double volt_v(double amp, double ohm)     { return amp * ohm; }    /* V = I * R */
static double ohm_of(double volt, double amp)    { return volt / amp; }   /* R = V / I */</code></pre>
<div class="out">== Ba cách viết của cùng một định luật ==
Tìm I: nguồn 5.0 V, điện trở 220 ohm   -&gt; I = 22.727 mA
Tìm V: dòng 20 mA qua điện trở 150 ohm -&gt; V = 3.000 V (điện áp 'ăn' trên điện trở)
Tìm R: đặt 5.0 V, đo được 10.64 mA     -&gt; R = 469.9 ohm (gần 470 ohm)</div>
<p>Đó là phép tính bạn đã làm ở IOT102. Điều mới là <strong>nhìn nó như một đường thẳng</strong>. Cùng một điện trở 1000 Ω, ta tăng điện áp từng vôn; dòng tăng đều theo, và thương số <code>V ÷ I</code> luôn bằng 1000. Đó là "tuyến tính" (linear): tăng gấp đôi áp thì dòng gấp đôi. Ngược lại với cùng áp, <strong>gấp đôi điện trở thì dòng giảm một nửa</strong>:</p>
<div class="out">== Tuyến tính: điện trở 1000 ohm, tăng dần điện áp ==
V (V) | I (mA) | V/I (ohm) | đồ thị dòng
    0 |   0.00 |   (0 / 0) | 
    1 |   1.00 |    1000.0 | ####
    2 |   2.00 |    1000.0 | ########
    3 |   3.00 |    1000.0 | ############
    4 |   4.00 |    1000.0 | ################
    5 |   5.00 |    1000.0 | ####################
…
== Gấp đôi điện trở -&gt; dòng giảm một nửa (nguồn 5.0 V) ==
R =   100.0 ohm -&gt; I =  50.000 mA
R =   200.0 ohm -&gt; I =  25.000 mA
R =   400.0 ohm -&gt; I =  12.500 mA
R =   800.0 ohm -&gt; I =   6.250 mA
R =  1600.0 ohm -&gt; I =   3.125 mA</div>
<p>Hai thứ cần nhớ về đơn vị. Một: <strong>mA là một phần nghìn A</strong> (1 mA = 0,001 A) và <strong>kΩ là một nghìn Ω</strong> (1 kΩ = 1000 Ω). Hai: công thức chỉ đúng khi bạn dùng <em>đơn vị gốc</em> (V, A, Ω) hoặc dùng đúng cặp đơn vị đã quy đổi (mục 5). Viết "20 mA" vào công thức thì phải đổi thành 0,02 A.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ 20 vào chỗ cần 0,02.</strong> Tính <code>V = I × R</code> với I = 20 (mA) và R = 150 ra 3000 V, một con số vô lý mà nếu không để ý bạn sẽ "tin" và thiết kế sai. Quy tắc: <strong>luôn ghi đơn vị cạnh con số</strong> (trong tên biến cũng vậy: <code>current_ma</code>, <code>voltage_mv</code>), và sau khi tính thì hỏi "con số này có hợp lý không?": một chân Arduino không thể cho 3000 V.</p></div>

<h3>2. Định luật Ohm chỉ đúng với linh kiện "tuân theo" nó: LED thì không</h3>
<p>Định luật Ohm là <strong>tính chất của một số linh kiện</strong>, không phải luật của mọi vật. Điện trở và dây dẫn (ở nhiệt độ gần như không đổi) <em>tuân theo</em> (gọi là "ohmic"): đồ thị dòng theo áp là đường thẳng. LED thì khác. Diode nói chung (LED là một loại diode phát sáng, bài 2.4 dạy kỹ) gần như <strong>không cho dòng đi qua</strong> khi áp thấp, rồi đến một ngưỡng thì dòng <strong>tăng vọt</strong> chỉ với một thay đổi áp rất nhỏ. Chương trình <code>06-led-khong-tuan-theo-ohm.mjs</code> so điện trở 220 Ω với một <strong>mô hình LED</strong> (công thức diode lý tưởng, tham số là <em>giả định</em> chọn cho dòng 20 mA ở 2,0 V; LED thật có điện trở trong nên số liệu ở cuối bảng sẽ nhỏ hơn, nhưng xu hướng thì giống):</p>
<div class="out">== Điện trở 220 ohm và LED (mô hình): áp -&gt; dòng ==
V (V) | I điện trở (mA) | I LED (mA)   | V/I của LED (ohm)
  0.5 |         2.27    |     5.03e-12 | 9.94e+13
  1.0 |         4.55    |      7.97e-8 | 1.25e+10
  1.5 |         6.82    |      0.00126 | 1.19e+6
  1.8 |         8.18    |        0.418 | 4.31e+3
  1.9 |         8.64    |         2.89 | 6.57e+2
  2.0 |         9.09    |         20.0 | 1.00e+2
  2.1 |         9.55    |          138 | 1.52e+1
  2.2 |         10.0    |          957 | 2.30e+0</div>
<p>Đọc cột cuối. Với điện trở, <code>V ÷ I</code> luôn là 220 Ω. Với LED, <code>V ÷ I</code> đi từ hàng nghìn tỉ Ω hoặc hơn (gần như hở mạch) xuống chỉ còn 100 Ω ở 2,0 V rồi chỉ còn vài Ω ở 2,2 V. Không có "điện trở của LED" cố định. Chỉ thêm 0,2 V (từ 2,0 lên 2,2 V) mà dòng trong mô hình nhảy từ 20 mA lên gần 1 A. Đây là lý do <strong>không bao giờ nối LED thẳng vào nguồn</strong>: bạn không điều khiển được dòng bằng cách chọn điện áp, vì dòng quá nhạy với áp.</p>
<p>Vậy điện trở nối tiếp làm gì? Nó đặt "trần" cho dòng: phần áp còn lại nằm trên điện trở, và dòng do <em>điện trở</em> (tuyến tính, dễ đoán) quyết định. Bảng sau giải đúng bài toán đó: LED nối nguồn 5 V qua R, tìm dòng thật bằng cách giải đồng thời <code>5 = I × R + V_LED(I)</code>:</p>
<div class="out">== LED nối nguồn 5 V qua điện trở R: tìm dòng thật (giải bằng chia đôi) ==
R (ohm) | I (mA)  | áp trên LED (V) | áp trên R (V)
    470 |    6.51 |           1.942 |         3.058
    220 |   13.72 |           1.981 |         3.019
    100 |   29.79 |           2.021 |         2.979
     47 |   62.57 |           2.059 |         2.941</div>
<p>Hãy để ý: áp trên LED chỉ dao động trong khoảng 1,94 tới 2,06 V trong khi dòng đổi từ 6,5 mA đến 62,6 mA (gấp gần mười lần). Vì vậy ta mới được phép <strong>coi LED sụt khoảng 2 V</strong> và tính R bằng <code>(5 − 2) ÷ dòng muốn</code>, đúng như công thức ở IOT102. Với R = 220 Ω mô hình cho 13,72 mA, rất gần 13,64 mA tính với đúng 2,0 V.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tính "điện trở của LED" bằng V ÷ I rồi dùng nó.</strong> Bạn đo LED được 2 V và 20 mA, tính "R = 100 Ω", rồi tưởng đặt 5 V vào thì dòng là 50 mA. Sai: ở 5 V dòng lớn hơn rất nhiều (LED không có R cố định) và LED hỏng. Với linh kiện không tuân theo Ohm, hãy đọc <strong>đồ thị I–V trong datasheet</strong> và luôn đặt điện trở nối tiếp. Lưu ý thêm: ngay cả điện trở cũng đổi giá trị khi nóng; Ohm là xấp xỉ rất tốt trong dải làm việc, không phải chân lý tuyệt đối.</p></div>

<h3>3. P = V × I: công suất là "nhiệt mỗi giây"</h3>
<p><strong>Công suất</strong> (power) là lượng năng lượng chuyển hoá mỗi giây. Đơn vị <strong>watt</strong>: 1 W = 1 joule mỗi giây. Vì sao bằng <code>V × I</code>? Nhớ lại ở bài 1.1: 1 V là 1 joule cho mỗi culông điện tích đi qua, và 1 A là 1 culông mỗi giây. Nhân lại: (joule/culông) × (culông/giây) = joule/giây = watt. Trong tranh nước: <strong>áp lực × lưu lượng = công suất của dòng nước</strong>: ống áp lực lớn lại chảy mạnh thì thác nước có sức công phá lớn.</p>
<p>Kết hợp với <code>V = I × R</code> ta có <strong>ba dạng</strong> của cùng một công suất. Thay V rồi thay I:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">P = V × I</div><div class="lz-nsub">Dạng gốc. Dùng khi bạn đo được cả áp lẫn dòng, hoặc khi đọc nhãn thiết bị (ví dụ 5 V × 2 A).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">P = I² × R</div><div class="lz-nsub">Thay V = I × R. Dùng khi biết <strong>dòng</strong> và điện trở: dây dẫn, điện trở nối tiếp một dòng đã biết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">P = V² ÷ R</div><div class="lz-nsub">Thay I = V ÷ R. Dùng khi biết <strong>áp</strong> trên điện trở: điện trở kéo lên nguồn, điện trở đặt thẳng vào 5 V hay 12 V.</div></div></div>
</div>
<p>Chạy <code>02-cong-suat.c</code>: cùng điện trở 220 Ω ở 5 V, ba công thức cho đúng một đáp số:</p>
<div class="out">== Một điện trở 220 ohm đặt vào 5.0 V: ba công thức, một đáp số ==
I = V/R = 0.02273 A = 22.727 mA
P = V*I     = 113.64 mW
P = I*I*R   = 113.64 mW
P = V*V/R   = 113.64 mW</div>
<p>Chú ý chữ <strong>bình phương</strong> trong hai dạng sau: <strong>gấp đôi áp (hay gấp đôi dòng) thì nhiệt gấp BỐN lần</strong>. Đây là chỗ trực giác đánh lừa người mới: "chỉ tăng một chút điện áp thôi mà". Bảng dưới cho điện trở 220 Ω:</p>
<div class="out">== Điện trở 220 ohm: tăng điện áp thì công suất tăng thế nào ==
V (V) | I (mA) | P (mW) | P so với lúc 5 V
  2.5 |  11.36 |   28.41 | gấp 0.25 lần
  3.3 |  15.00 |   49.50 | gấp 0.44 lần
  5.0 |  22.73 |  113.64 | gấp 1.00 lần
 10.0 |  45.45 |  454.55 | gấp 4.00 lần
 12.0 |  54.55 |  654.55 | gấp 5.76 lần</div>
<p>Từ 5 V lên 10 V, công suất gấp 4 lần (454,55 mW so với 113,64 mW). Lên 12 V thì gấp 5,76 lần. Điện trở 1/4 W (250 mW) vẫn thoải mái ở 5 V, nhưng đã bị quá tải gần 2,6 lần ở 12 V. Cùng quy luật ấy áp dụng cho <strong>dây dẫn</strong>: dây đồng 0,5 mm² dài 10 m có R = 0,34 Ω (ví dụ ở bài 1.1). Dòng tăng gấp đôi thì nhiệt trong dây gấp bốn, vì vậy dây tải dòng lớn phải dày:</p>
<div class="out">== Dây đồng 0.5 mm2 dài 10 m (R = 0.34 ohm như bài 1.1): gấp đôi dòng, nhiệt gấp mấy lần ==
I (A) | nhiệt trong dây P = I*I*R (W)
  0.5 |  0.085
  1.0 |  0.340
  2.0 |  1.360
  4.0 |  5.440</div>
<p>Bây giờ nhìn <strong>công suất đi đâu</strong> trong mạch LED của IOT102 (nguồn 5 V, điện trở 220 Ω, LED sụt 2,0 V). Năng lượng không mất đi: nguồn bơm ra bao nhiêu thì điện trở và LED nhận đúng bấy nhiêu:</p>
<div class="out">== Mạch LED: nguồn 5 V, điện trở 220 ohm, LED sụt 2.0 V -- công suất đi đâu? ==
I = 13.64 mA
Nguồn cấp ra  : 68.2 mW
Điện trở nóng : 40.9 mW
LED nhận      : 27.3 mW
Cộng lại      : 68.2 mW</div>
<p>Điện trở "nuốt" 40,9 mW (thành nhiệt), LED nhận 27,3 mW (một phần thành ánh sáng, phần lớn thành nhiệt), cộng lại đúng 68,2 mW do nguồn cấp. Một sự thật đáng nhớ: <strong>điện trở hạn dòng tiêu hao nhiều hơn cả LED</strong>. Với 40,9 mW, điện trở 1/4 W (250 mW) chỉ mới dùng một phần nhỏ định mức, nên nó chỉ ấm.</p>
<div class="callout ok"><strong>Công suất ghi trên thiết bị cũng là P = V × I.</strong> Ví dụ với nhãn giả định: củ sạc ghi 5 V, 2 A ⇒ 10 W. Một ấm điện ghi 220 V, 1500 W ⇒ dòng <code>I = P ÷ V</code> = 6,818 A (xem <code>02-cong-suat.txt</code>). So sánh với chân Arduino chỉ cho vài chục mA: dòng của ấm lớn hơn hàng trăm lần.</div>
<div class="callout danger"><strong>An toàn điện: điện lưới 220 V là loại điện có thể gây chết người.</strong> Dòng gần 7 A của ấm điện đi qua dây và ổ cắm; dòng chỉ vài chục mA đi qua cơ thể người đã đủ nguy hiểm. Không tự đụng vào mạch điện lưới khi chưa có người có kinh nghiệm hướng dẫn tại chỗ. Muốn điều khiển thiết bị 220 V bằng vi điều khiển thì chỉ dùng <strong>module relay cách ly</strong> đã đóng hộp, hoặc chỉ mô phỏng. Khoá này chỉ làm việc với 5 V và 3,3 V.</div>
<div class="callout warn"><strong>Đơn vị công suất:</strong> chương trình in <code>mW</code> (phần nghìn watt) vì mạch vi điều khiển tiêu thụ ở cỡ mili watt. <strong>1 W = 1000 mW.</strong> Điện trở 1/4 W = 250 mW.</div>

<h3>4. Công suất định mức của điện trở: 1/4 W nghĩa là gì</h3>
<p>Mỗi điện trở có một <strong>công suất định mức</strong> (power rating): công suất lớn nhất mà nhà sản xuất cho phép nó tiêu hao <em>liên tục</em> trong điều kiện quy định, để vẫn bền và giữ đúng giá trị. Điện trở cắm lỗ (through-hole) thông dụng trong bộ KIT thường là loại <strong>1/4 W (= 0,25 W)</strong>; hãy đọc nhãn bao bì bộ KIT của bạn để chắc chắn, vì còn loại 1/8 W, 1/2 W, 1 W. Điện trở dán (SMD) nhỏ thì định mức thường thấp hơn nhiều, càng nhỏ càng thấp (bài 2.1 sẽ nói kỹ).</p>
<p>Định mức đến từ đâu? Nó là <strong>công suất mà ở đó nhiệt độ ổn định của điện trở vừa chạm mức nhiệt cho phép</strong>. Nhiệt toả ra không khí tỉ lệ với chênh lệch nhiệt độ; nhiệt tăng thêm thì chênh lệch tăng, cho tới khi toả bằng sinh thì ngừng nóng thêm. Công suất càng lớn thì nhiệt độ ổn định càng cao. Datasheet còn có <strong>đường giảm định mức theo nhiệt độ môi trường</strong> (derating): nơi nóng thì điện trở chịu được ít hơn. Vì vậy 1/4 W không phải một con số thần kỳ, mà là con số <em>trong điều kiện cho trước</em>.</p>
<p>Hai công thức đảo ngược cực hữu dụng. Vì <code>P = V² ÷ R</code> và <code>P = I² × R</code>, điện áp và dòng <strong>tối đa</strong> để không vượt định mức <code>P</code> là:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">V tối đa = √(P × R)</span><span class="lz-v">điện áp lớn nhất đặt lên điện trở R mà công suất chưa vượt P</span></div>
  <div class="lz-layer"><span class="lz-k">I tối đa = √(P ÷ R)</span><span class="lz-v">dòng lớn nhất qua điện trở R mà công suất chưa vượt P</span></div>
  <div class="lz-layer"><span class="lz-k">R nhỏ nhất = V² ÷ P</span><span class="lz-v">điện trở nhỏ nhất nối vào áp V mà công suất chưa vượt P</span></div>
</div>
<p>Chương trình <code>03-dien-tro-chay.c</code> chạy chín tình huống, ghi công suất thực so với định mức 1/4 W (một dòng dùng 1/2 W để so sánh):</p>
<div class="out">== Công suất thực so với định mức ==
R (ohm) | định mức (W) | V (V) | I (mA) | P (mW) | P/định mức | nhận xét
    220 |         0.25 |   5.0 |   22.7 |  113.6 |       0.45 | OK, dư từ 2 lần trở lên
    220 |         0.25 |   9.0 |   40.9 |  368.2 |       1.47 | VƯỢT định mức
    220 |         0.25 |  12.0 |   54.5 |  654.5 |       2.62 | VƯỢT định mức
    100 |         0.25 |   5.0 |   50.0 |  250.0 |       1.00 | vừa chạm định mức, không còn dư
     47 |         0.25 |   5.0 |  106.4 |  531.9 |       2.13 | VƯỢT định mức
     10 |         0.25 |   5.0 |  500.0 | 2500.0 |      10.00 | VƯỢT định mức
   1000 |         0.25 |  12.0 |   12.0 |  144.0 |       0.58 | dùng được nhưng dư dưới 2 lần
  10000 |         0.25 |  12.0 |    1.2 |   14.4 |       0.06 | OK, dư từ 2 lần trở lên
    220 |         0.50 |  12.0 |   54.5 |  654.5 |       1.31 | VƯỢT định mức</div>
<p>Đọc kỹ ba điều. (1) 220 Ω ở 5 V dùng chưa tới nửa định mức: an toàn, chính là mạch LED quen thuộc. (2) <strong>100 Ω ở 5 V chạm đúng 250 mW</strong>: vừa chạm định mức, không còn dư gì. (3) 10 Ω ở 5 V ra 2,5 W, gấp <strong>10 lần</strong> định mức: điện trở sẽ nóng dữ dội trong vài giây. Ngay cả đổi sang loại 1/2 W cũng không cứu được 220 Ω ở 12 V (1,31 lần). Bảng sau cho giới hạn tối đa của điện trở 1/4 W:</p>
<div class="out">== Điện trở 1/4 W (0.25 W): điện áp và dòng tối đa để P không vượt định mức ==
R (ohm) | V tối đa = sqrt(P*R) | I tối đa = sqrt(P/R)
     47 |            3.428 V    |        72.93 mA
    100 |            5.000 V    |        50.00 mA
    220 |            7.416 V    |        33.71 mA
   1000 |           15.811 V    |        15.81 mA
  10000 |           50.000 V    |         5.00 mA

== Nguồn 5 V: điện trở nhỏ nhất theo định mức R = V*V/P ==
Định mức 0.25 W, vừa chạm định mức : R = 100 ohm
Giữ dư 2 lần (dùng 0.125 W tính)   : R = 200 ohm</div>
<p>Điện trở 220 Ω chỉ chịu tối đa khoảng 7,4 V; điện trở 47 Ω chỉ chịu được 3,4 V. Với nguồn 5 V, điện trở 1/4 W không được nhỏ hơn 100 Ω; nếu muốn dư gấp đôi thì không nhỏ hơn 200 Ω. Giả sử trong đồ án nhóm, bạn đổi nguồn 5 V của UNO sang pin 9 V mà vẫn giữ điện trở 220 Ω: công suất thành 368,2 mW (hàng thứ hai của bảng), vượt định mức 1/4 W gần 1,5 lần; chưa cháy ngay nhưng đang đi vào vùng nguy hiểm. Đây là <strong>quy tắc ngón tay cái</strong> (thói quen thiết kế, không phải định luật vật lý): nhiều nhóm thiết kế chọn điện trở có định mức ít nhất gấp đôi công suất tính ra.</p>
<div class="callout warn"><strong>Còn một giới hạn thứ hai: điện áp làm việc tối đa.</strong> Bảng trên cho 10 kΩ chịu tới 50 V theo <em>công suất</em>, nhưng điện trở 1/4 W cắm lỗ còn có giới hạn điện áp làm việc tối đa riêng (thường vài trăm V), xem datasheet. Đừng đặt 50 V lên điện trở 1/4 W chỉ vì công suất tính ra còn dưới 250 mW.</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác định V hoặc I</span><span class="lz-d">Áp đặt lên điện trở, hoặc dòng đi qua, ở trường hợp XẤU NHẤT (áp nguồn cao nhất).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính P</span><span class="lz-d">Chọn trong ba công thức: <code>V × I</code>, <code>I² × R</code>, <code>V² ÷ R</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nhân dự phòng</span><span class="lz-d">Nhân 2 (thói quen thường dùng) rồi tìm định mức chuẩn lớn hơn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm datasheet</span><span class="lz-d">Xem đường giảm định mức nếu mạch chạy nơi nóng; chọn loại 1/8, 1/4, 1/2 W… phù hợp.</span></div>
</div>
<p><strong>"Cháy" xảy ra nhanh hay chậm?</strong> Nhiệt độ không nhảy vọt: nó leo dần vì linh kiện có <em>khối lượng</em> phải làm nóng. Chương trình <code>04-nhiet-do.mjs</code> là một <strong>mô hình đồ chơi</strong> với giả định ghi rõ ở đầu output (môi trường 25 °C, nhiệt độ cho phép 155 °C, định mức 0,25 W ứng với đúng 155 °C khi ổn định, nhiệt dung 0,05 J/K). Các con số chỉ minh hoạ <em>hình dạng đường cong</em>, không phải số đo của linh kiện thật, và mô hình chỉ đáng tin cho tới lúc chạm giới hạn (sau đó linh kiện đã hỏng, nên các con số 365 °C hay 1325 °C chỉ nghĩa là "nóng vượt xa giới hạn"):</p>
<div class="out">== Mô hình đồ chơi: nhiệt độ điện trở theo thời gian ==
Giả định: Ta=25 C, Tmax=155 C, Rth=520 K/W, hằng số thời gian=26 s
P (W):   5V/220=0.114  định mức=0.250  12V/220=0.655  5V/10=2.500
t (s) |   5V/220 | định mức |  12V/220 |    5V/10
    0 |       25 |       25 |       25 |       25
   10 |       44 |       67 |      134 |      440
   20 |       57 |       95 |      208 |      723
   30 |       65 |      114 |      258 |      915
   60 |       78 |      142 |      332 |     1196
  120 |       84 |      154 |      362 |     1312
  300 |       84 |      155 |      365 |     1325

== Khi nào chạm giới hạn 155 C (trong mô hình)? ==
5V/220: ổn định ở 84 C -&gt; không bao giờ vượt giới hạn
định mức: ổn định ở 155 C -&gt; không bao giờ vượt giới hạn
12V/220: ổn định lý thuyết 365 C -&gt; chạm 155 C sau 12.5 s
5V/10: ổn định lý thuyết 1325 C -&gt; chạm 155 C sau 2.7 s</div>
<p><strong>Hai đại lượng trong dòng "Giả định":</strong> <code>Rth</code> là <strong>nhiệt trở</strong>: mỗi 1 W làm linh kiện nóng thêm 520 °C so với môi trường (đơn vị K/W). Vì vậy 0,25 W ổn định ở 25 + 0,25 × 520 = 155 °C. <strong>Hằng số thời gian</strong> = Rth × nhiệt dung = 520 × 0,05 = 26 s: sau khoảng chừng ấy giây, nhiệt độ đã đi được khoảng hai phần ba chặng đường tới mức ổn định.</p>
<p>Bức tranh rút ra: với công suất dưới định mức, nhiệt độ leo lên rồi <strong>dừng ở mức an toàn</strong>. Ở đúng định mức nó tiệm cận giới hạn. Vượt định mức thì nhiệt không dừng ở mức an toàn nữa: 12 V trên 220 Ω chạm giới hạn sau khoảng 12 giây theo mô hình, còn 5 V trên 10 Ω chỉ sau khoảng 3 giây; công suất càng quá thì càng nhanh. Đó là lý do bạn có thể cắm sai rồi "thấy bình thường" vài giây đầu, nhưng điện trở vẫn đang tiến tới cháy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mới cắm vài giây, sờ chưa nóng nên chắc ổn".</strong> Nhiệt độ tăng dần theo thời gian (đường cong ở trên), và linh kiện có thể chỉ ấm ở giây thứ 5 nhưng nóng bỏng ở giây thứ 30. Ngược lại, <strong>đừng dùng ngón tay thử linh kiện</strong>: điện trở quá tải có thể gây bỏng. Tính công suất <em>trước</em> khi cấp điện; nếu lỡ ngửi thấy mùi khét, rút nguồn ngay rồi mới tìm nguyên nhân.</p></div>
<div class="callout ok"><strong>"Nếu… thì sao?"</strong> Nếu bạn dùng điện trở 10 Ω thay cho 220 Ω nhưng vẫn nối vào 5 V? Công suất 2,5 W (10 lần định mức), điện trở nóng tới cháy rất nhanh trong mô hình, và nguồn phải cấp 500 mA (nếu là cổng USB của máy tính thì nó có thể ngắt hoặc sụt áp). Nếu bạn đặt thẳng 2,2 kΩ vào 5 V? Dòng chỉ 2,27 mA và công suất 11 mW (xem <code>05-nhanh-trong-dau.txt</code>), an toàn tuyệt đối; còn nếu đó là điện trở của mạch LED thì đèn sẽ mờ. An toàn và đủ sáng là hai ràng buộc ngược nhau; công thức giúp bạn tìm điểm giữa.</div>

<h3>5. Tính nhanh trong đầu: mẹo đơn vị</h3>
<p>Kỹ sư điện tử không bấm máy tính cho mọi phép tính: họ nhẩm. Bí quyết là <strong>chọn cặp đơn vị khớp nhau để không phải đổi</strong>. Vì 1 V ÷ 1 kΩ = 1 mA (1 ÷ 1000 = 0,001 A), ta có các mẹo sau:</p>
<table><thead><tr><th>Mẹo</th><th>Nghĩa</th><th>Ví dụ nhẩm</th></tr></thead><tbody>
<tr><td><strong>V ÷ kΩ = mA</strong></td><td>áp (vôn) chia điện trở (kΩ) ra dòng (mA)</td><td>5 V ÷ 1 kΩ = 5 mA</td></tr>
<tr><td><strong>V ÷ Ω = A</strong>; <strong>V ÷ MΩ = µA</strong></td><td>cùng quy luật, lệch ba bậc mười</td><td>5 V ÷ 10 MΩ = 0,5 µA</td></tr>
<tr><td><strong>V × mA = mW</strong></td><td>áp (vôn) nhân dòng (mA) ra công suất (mW)</td><td>5 V × 5 mA = 25 mW</td></tr>
<tr><td><strong>V² ÷ kΩ = mW</strong></td><td>áp bình phương chia điện trở (kΩ)</td><td>5² ÷ 1 = 25 mW</td></tr>
<tr><td><strong>mA² × kΩ = mW</strong></td><td>dòng (mA) bình phương nhân điện trở (kΩ)</td><td>2² × 1 = 4 mW</td></tr>
</tbody></table>
<p>Chương trình <code>05-nhanh-trong-dau.c</code> kiểm các mẹo này với nhiều số: hai cách tính công suất (<code>V × I</code> và <code>V²/R</code>) cho cùng con số, và mẹo bình phương khớp với cách tính đủ đơn vị:</p>
<div class="out">== Mẹo đơn vị: V / kohm = mA ; mA x V = mW ==
V (V) | R (kohm) | I = V/R (mA) | P = V*I (mW) | P = V*V/R (mW)
  5.0 |      1.0 |        5.000 |       25.000 |        25.000
  5.0 |      2.2 |        2.273 |       11.364 |        11.364
  5.0 |     10.0 |        0.500 |        2.500 |         2.500
  3.3 |      1.0 |        3.300 |       10.890 |        10.890
  3.3 |      2.2 |        1.500 |        4.950 |         4.950
  3.3 |     10.0 |        0.330 |        1.089 |         1.089
 12.0 |      1.0 |       12.000 |      144.000 |       144.000
 12.0 |      2.2 |        5.455 |       65.455 |        65.455
 12.0 |     10.0 |        1.200 |       14.400 |        14.400</div>
<div class="out">== Kiểm mẹo bình phương: (mA)^2 x kohm = mW ==
  2.0 mA qua 220 ohm: mẹo 0.880 mW, tính đủ đơn vị 0.880 mW
  5.0 mA qua 220 ohm: mẹo 5.500 mW, tính đủ đơn vị 5.500 mW
 20.0 mA qua 220 ohm: mẹo 88.000 mW, tính đủ đơn vị 88.000 mW</div>
<p>Tiếp theo là <strong>ước lượng</strong>: đáp số gần đúng trong vài giây vẫn đủ để biết "an toàn hay không". Làm tròn R về một chữ số có nghĩa (220 → 200, 470 → 500) và áp về số nguyên rồi chia. Bảng dưới so ước lượng với đáp số đúng:</p>
<div class="out">== Ước lượng nhanh (làm tròn R về 1 chữ số có nghĩa) so với đúng ==
V (V) | R (ohm) | I đúng (mA) | R tròn | I ước (mA) | P đúng (mW)
  5.0 |     220 |       22.73 |    200 |       25.0 |       113.6
  5.0 |     470 |       10.64 |    500 |       10.0 |        53.2
  9.0 |     470 |       19.15 |    500 |       18.0 |       172.3
  3.3 |     330 |       10.00 |    300 |       11.0 |        33.0
 12.0 |    2200 |        5.45 |   2000 |        6.0 |        65.5
  5.0 |      47 |      106.38 |     50 |      100.0 |       531.9</div>
<p>Ước lượng lệch cỡ một phần mười nhưng đủ để thấy: 47 Ω ở 5 V là khoảng 100 mA (đúng 106 mA), vượt xa mức khuyến nghị của một chân vi điều khiển, và công suất cỡ nửa watt vượt định mức 1/4 W. <strong>Biết cỡ độ lớn mới là mục tiêu.</strong> Một thói quen tốt khi đọc sơ đồ: với mỗi điện trở, nhẩm ngay dòng và công suất, rồi tự hỏi "có hợp lý không?".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm bậc mười giữa kΩ và MΩ, hay giữa mA và µA.</strong> 4,7 kΩ và 4,7 MΩ khác nhau một nghìn lần, dòng khác nhau một nghìn lần. Ký hiệu <code>k</code> là nghìn, <code>M</code> (chữ hoa) là triệu, <code>m</code> (chữ thường) là phần nghìn, <code>µ</code> là phần triệu. Khi nhẩm, <strong>đọc to đơn vị</strong>: "năm vôn trên một ki-lô-ôm là năm mi-li-am-pe".</p></div>

<h3>6. Bên trong chip: tính toán dòng và công suất bằng số nguyên</h3>
<p>Khi bạn viết phép tính dòng và công suất trong firmware, chip chạy chúng bằng <strong>số nguyên</strong> trong các ô nhớ có kích thước cố định. Điều này quan trọng vì Arduino UNO dùng chip ATmega328P là chip <strong>8 bit</strong>: kiểu <code>int</code> của trình biên dịch avr-gcc là <strong>16 bit</strong> (từ −32768 đến 32767; kiểu không dấu <code>uint16_t</code> từ 0 đến 65535), còn <code>long</code> là 32 bit. Chip này cũng <strong>không có bộ tính số thực riêng</strong> (FPU), nên phép tính <code>float</code> được thực hiện bằng phần mềm và chậm hơn nhiều so với số nguyên. Vì vậy firmware nghiêm túc thường tính bằng số nguyên với đơn vị nhỏ (mV, µA).</p>
<p>Cú pháp C cần biết (giải thích ngay tại chỗ): <code>uint16_t</code> là số nguyên không dấu 16 bit; <code>uint32_t</code> là 32 bit. Hậu tố <code>UL</code> sau một hằng số (<code>1000UL</code>) báo cho trình biên dịch "đây là số 32 bit không dấu", để phép tính không bị cắt xuống 16 bit. Ép kiểu <code>(uint32_t)x</code> đổi giá trị <code>x</code> sang 32 bit <em>trước</em> khi nhân. Hai hàm dưới tính dòng (µA) và công suất (µW) từ áp (mV); sketch Wokwi ở phần 🔌 dùng cùng logic này (với <code>unsigned long</code>, cũng là 32 bit trên UNO):</p>
<pre><code class="language-c">static uint32_t current_ua(uint32_t mv, uint32_t ohm) { return mv * 1000UL / ohm; }  /* mV / ohm = mA, nhân 1000 ra uA */
static uint32_t power_uw(uint32_t mv, uint32_t ua)    { return mv * ua / 1000UL; }   /* mV x uA = nW, chia 1000 ra uW */</code></pre>
<p>Bẫy kinh điển là <strong>tràn số</strong> (overflow): kết quả vượt khoảng chứa được thì bị "quay vòng" (với số không dấu: lấy phần dư chia 65536 cho 16 bit). <strong>Tính tay một ví dụ:</strong> 5000 × 20 = 100000 &gt; 65535, chip chỉ giữ 100000 − 65536 = 34464. Chương trình <code>07-so-nguyen-16bit.c</code> tính công suất <code>mV × mA</code> (đơn vị µW) bằng 32 bit (đúng) và ép về 16 bit (như <code>int</code> trên UNO); sau đó cho thấy phép chia nguyên cắt mất phần lẻ:</p>
<div class="out">== Tràn số 16 bit: P (uW) = mV x mA ==
mV    | mA  | đúng (uW) | tính bằng 16 bit | kết quả
 3000 |  20 |     60000 |            60000 | đúng
 5000 |  13 |     65000 |            65000 | đúng
 5000 |  20 |    100000 |            34464 | SAI (đã tràn)
12000 | 220 |   2640000 |            18560 | SAI (đã tràn)

== Chia nguyên cắt phần lẻ: 5000 mV qua 220 ohm ==
mV / ohm              = 22 mA (cắt mất phần lẻ)
(mV + ohm/2) / ohm    = 23 mA (làm tròn)
mV * 1000 / ohm       = 22727 uA (giữ được phần lẻ, cần số 32 bit)</div>
<p><strong>Lưu ý:</strong> bảng dùng <code>uint16_t</code> (không dấu, quay vòng modulo 65536). Với <code>int</code> có dấu thật trên UNO, tràn là <strong>hành vi không xác định</strong> trong C: kết quả có thể âm (34464 &gt; 32767 không còn là số dương trong 16 bit có dấu) hoặc bất kỳ. Hàng 5000 mV × 20 mA đáng ra là 100000 µW (0,1 W) nhưng tính bằng 16 bit không dấu chỉ ra 34464: <strong>chỉ còn khoảng một phần ba giá trị đúng</strong> mà chương trình không báo lỗi gì. Hàng 12000 mV × 220 mA còn tệ hơn. Đây là cùng loại lỗi đã làm rơi tên lửa Ariane 5 (mục 7). Cách phòng: dùng kiểu có kích thước rõ (<code>uint32_t</code>) cho giá trị trung gian, ép kiểu <em>trước</em> khi nhân, và kiểm thử hàm trên máy tính với các giá trị biên, đúng cách chương trình này làm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>5000 * 20</code> trên Arduino UNO và tin rằng kết quả là 100000.</strong> Hai hằng số đều vừa 16 bit nên phép nhân thực hiện bằng 16 bit trên UNO, tràn (trình biên dịch thường chỉ cảnh báo ở hằng số). Viết <code>5000UL * 20</code> hoặc <code>(uint32_t)mv * ma</code>. Trên máy tính để bàn <code>int</code> là 32 bit nên lỗi này "biến mất" và bạn dễ không thấy khi thử trên laptop; trên UNO nó hiện ra.</p></div>
<p>Một chi tiết "bên trong chip" nữa: một chân GPIO khi xuất HIGH là hai transistor dạng van (bài 1.1). Khi mở, van không phải dây dẫn lý tưởng mà giống một <strong>điện trở rất nhỏ</strong>, nên áp trên chân <em>thấp hơn</em> 5 V một chút khi chân phải cấp dòng, và chân tự nóng lên theo <code>P = I² × R</code>. Datasheet ATmega328P có đồ thị áp ra theo dòng, và quy định mức dòng tối đa mỗi chân (20 mA khuyến nghị, 40 mA là mức tuyệt đối tối đa, nguồn: datasheet ATmega328P, mục Absolute Maximum Ratings, như đã nhắc ở bài 1.1). Tổng dòng của toàn chip còn có giới hạn riêng: xem datasheet khi cho nhiều chân cùng cấp dòng.</p>

<h3>7. Ba sự cố thật: quá nhiệt, đơn vị và tràn số</h3>
<div class="callout danger"><strong>Pin lithium-ion của Boeing 787, sân bay Boston Logan (7/1/2013), NTSB.</strong> Chiếc 787-8 của Japan Airlines đang đỗ ở cổng, hành khách đã xuống tàu, thì nhân viên vệ sinh trên tàu phát hiện khói từ pin lithium-ion của máy phát phụ (APU); pin sau đó bốc cháy. Theo báo cáo cuối cùng của NTSB, nguyên nhân là một <strong>chập mạch bên trong một ô pin</strong> gây <em>thoát nhiệt</em> (thermal runaway): ô pin nóng lên, làm nóng ô bên cạnh, nhiệt lan dần thành khói và lửa. NTSB còn chỉ ra thiết kế không có yêu cầu ngăn hậu quả nặng nhất của một chập mạch trong ô pin, và FAA bỏ sót khoảng trống đó lúc cấp chứng nhận; FAA cho cả đội bay 787 nằm đất từ 16/1/2013. Đây đúng là chủ đề của bài: nhiệt sinh ra nhanh hơn nhiệt toả đi thì nhiệt độ tự leo. Bài học: tính công suất ở <em>trường hợp xấu nhất</em> (kể cả khi có sự cố), và thiết kế để một lỗi cục bộ không lan ra. Nguồn: <a href="https://www.ntsb.gov/investigations/accidentreports/reports/air1401.pdf" target="_blank" rel="noopener">báo cáo NTSB/AIR-14/01</a>.</div>
<div class="callout danger"><strong>Mars Climate Orbiter (1998–1999), NASA.</strong> Tàu thăm dò sao Hỏa phóng ngày 11/12/1998 và mất liên lạc ngày 23/9/1999 khi đến sao Hỏa. Theo NASA, nguyên nhân là một lỗi dẫn đường do <strong>không chuyển đơn vị Anh sang hệ mét</strong>: phần mềm mặt đất dùng đơn vị Anh, phần mềm trên tàu dùng hệ mét, nên quỹ đạo tính sai và tàu bay quá sát sao Hỏa. Bài học cho bạn: (1) ghi đơn vị trong tên biến và tài liệu (<code>current_ma</code>, <code>voltage_mv</code>); (2) chốt một hệ đơn vị trong cả hệ thống; (3) đúng như bẫy ở mục 1, nhập "20" mà thiếu đơn vị là cùng họ lỗi, chỉ khác quy mô. Nguồn: trang NASA về sứ mệnh Mars Climate Orbiter (science.nasa.gov).</div>
<div class="callout danger"><strong>Ariane 5, chuyến bay 501 (4/6/1996), ESA.</strong> Tên lửa tự huỷ chưa tới một phút sau khi rời bệ vì lỗi <strong>tràn số</strong>: phần mềm dẫn đường đổi một số thực 64 bit sang số nguyên 16 bit và giá trị vượt khoảng chứa được. Đúng loại lỗi bạn vừa thấy ở mục 6, ở quy mô tên lửa. Bài học: kiểm tra miền giá trị, kiểu dữ liệu đủ rộng, và thử với giá trị biên. Nguồn: báo cáo Hội đồng điều tra Ariane 501 của ESA (link ở cuối bài).</div>

<h3>Chạy thử từng bước</h3>
<p>Máy Mac/Linux thường có sẵn <code>cc</code> (trên Mac nếu chưa có, gõ <code>cc --version</code> rồi làm theo hướng dẫn cài công cụ dòng lệnh). Trên Windows dùng WSL (Ubuntu) hoặc cài gcc qua MSYS2. Chỉ cần Node.js 22+ nếu bạn chỉ chạy các tệp <code>.mjs</code>. Từ thư mục gốc của khoá:</p>
<pre><code class="language-bash">cd chay/emb-1-2-dinh-luat-ohm
# 1) biên dịch và chạy năm chương trình C
for n in 01-ba-cach-viet 02-cong-suat 03-dien-tro-chay 05-nhanh-trong-dau 07-so-nguyen-16bit; do
  cc -std=c11 -Wall -O2 -o "$n" "$n.c" -lm &amp;&amp; ./"$n" &gt; "$n.txt" 2&gt;&amp;1
  echo "$n: xong, $(wc -l &lt; "$n.txt") dòng"
done
# 2) hai chương trình Node.js
node 04-nhiet-do.mjs &gt; 04-nhiet-do.txt 2&gt;&amp;1
node 06-led-khong-tuan-theo-ohm.mjs &gt; 06-led-khong-tuan-theo-ohm.txt 2&gt;&amp;1
cat 03-dien-tro-chay.txt</code></pre>
<p>Nếu mọi thứ đúng, bạn có bảy tệp <code>.txt</code> khớp với các output trong bài. Hãy sửa số trong mã (điện áp, điện trở, định mức) và đoán kết quả trước khi chạy lại.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Hai mạch nhỏ trên trình duyệt, không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ cần tài khoản để lưu hoặc chia sẻ). Nếu muốn bám bài lab ở trường, bạn có thể dựng lại các mạch này trong Tinkercad Circuits (tài khoản Autodesk miễn phí, bạn tự tạo).</p>
<p><strong>A. Falstad — nhìn thấy công suất và LED không tuân theo Ohm.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy ngay, không tài khoản). Dùng menu <strong>Draw</strong> thêm nguồn điện một chiều, một điện trở, nối thành vòng với <strong>Ground</strong>. Chạy mô phỏng rồi rê chuột lên điện trở: góc dưới bên phải hiện dòng, áp và công suất của linh kiện đó (nếu không thấy, bật các tuỳ chọn hiển thị công suất trong menu Options).</p>
<table><thead><tr><th>Linh kiện</th><th>Giá trị</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Nguồn DC</td><td>5 V (chuột phải, chọn Edit)</td><td>⇒</td><td>cực (+) tới điện trở, cực (−) tới Ground</td></tr>
<tr><td>Điện trở R1</td><td>220 Ω</td><td>⇒</td><td>một đầu tới (+), đầu kia tới Ground</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> dòng khoảng 22,7 mA và công suất khoảng 114 mW, khớp với <code>02-cong-suat.txt</code>. Thử ba thí nghiệm: (1) đổi nguồn lên 10 V: dòng gấp đôi, công suất gấp <em>bốn</em> (khoảng 455 mW); (2) đổi R1 xuống 100 Ω ở 5 V: công suất 250 mW, chạm định mức 1/4 W như hàng thứ tư của <code>03-dien-tro-chay.txt</code>; (3) thêm một <strong>LED</strong> nối tiếp sau điện trở (menu Draw, mục diode/LED, đặt đúng chiều) rồi đổi nguồn từ 3 V lên 5 V: áp trên LED hầu như không đổi trong khi dòng tăng nhanh, đúng như bảng ở mục 2.</p>
<p><strong>B. Wokwi — đo dòng LED bằng định luật Ohm trong firmware.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm một LED và một điện trở (đặt 220 Ω), nối theo bảng:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>D13</td><td>⇒</td><td>chân 1 của điện trở</td></tr>
<tr><td>Điện trở 220 Ω</td><td>chân 2</td><td>⇒</td><td>chân A (anode) của LED</td></tr>
<tr><td>Arduino UNO</td><td>A0</td><td>⇒</td><td>cùng điểm với chân 2 của điện trở (điểm giữa điện trở và LED)</td></tr>
<tr><td>LED</td><td>chân C (cathode)</td><td>⇒</td><td>GND của Arduino</td></tr>
</tbody></table>
<p>Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code> và bấm chạy (▶). Sketch đọc áp trên LED ở A0, suy ra áp trên điện trở bằng 5000 mV trừ đi áp LED (giả định chân D13 ở đúng 5 V), rồi dùng hai hàm của mục 6 để ra dòng và công suất điện trở:</p>
<pre><code class="language-cpp">// Đo dòng LED bằng định luật Ohm: A0 đo điểm giữa điện trở và LED
const unsigned long R_OHM = 220;   // điện trở bạn cắm trong mạch

static unsigned long current_ua(unsigned long mv, unsigned long ohm) { return mv * 1000UL / ohm; }
static unsigned long power_uw(unsigned long mv, unsigned long ua)    { return mv * ua / 1000UL; }

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH);           // cấp 5 V vào điện trở
}

void loop() {
  int raw = analogRead(A0);                          // 0..1023
  unsigned long v_led_mv = (unsigned long)raw * 5000UL / 1024UL;
  unsigned long v_r_mv = 5000UL - v_led_mv;          // áp trên điện trở
  unsigned long i_ua = current_ua(v_r_mv, R_OHM);    // dòng: V / R
  unsigned long p_uw = power_uw(v_r_mv, i_ua);       // công suất điện trở: V x I
  Serial.print("V_LED(mV)="); Serial.print(v_led_mv);
  Serial.print("  I(uA)=");   Serial.print(i_ua);
  Serial.print("  P_R(uW)="); Serial.println(p_uw);
  delay(1000);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt hai hàm và bảng "Mô phỏng sketch Wokwi" của demo <code>07-so-nguyen-16bit.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> cửa sổ Serial in mỗi giây một dòng. Nếu LED sụt đúng 2,0 V thì dòng khoảng 13,6 mA và công suất điện trở khoảng 41 mW (hàng raw = 409 của demo 07); mô hình LED của Wokwi cho áp hơi khác nên số của bạn lệch chút, cùng cỡ độ lớn. Thử đổi điện trở sang 100 Ω và sửa <code>R_OHM</code> thành 100: dòng tăng hơn gấp đôi (khoảng 30 mA, gấp ~2,2 lần 13,6 mA). Thử gỡ dây A0: số đọc nhảy lung tung vì chân A0 "lơ lửng" không nối gì (bài 4.4 sẽ dạy cách xử lý). Ghi chú: trên board thật, chân D13 khi cấp dòng sẽ hơi thấp hơn 5 V nên kết quả hơi lệch so với giả định 5000 mV.</p>
<div class="callout warn"><strong>Chỉ thử trong mô phỏng.</strong> 5 V trừ khoảng 2 V trên 100 Ω ra khoảng 30 mA (mục 2 ghi 29,79 mA): vượt 20 mA khuyến nghị của một chân D13 và vượt dòng thường dùng của LED. Trên board thật hãy giữ điện trở <strong>từ 220 Ω trở lên</strong>.</div>
<div class="callout danger"><strong>An toàn điện:</strong> các mạch trên chỉ dùng 5 V từ USB hay trình mô phỏng, an toàn. Tập thói quen từ bây giờ: (1) <strong>luôn có điện trở hạn dòng</strong> khi nối LED vào chân chip; (2) <strong>tính công suất điện trở trước khi cấp điện</strong>, đặc biệt khi dùng nguồn 9 V/12 V; (3) <strong>không nối thẳng động cơ hay relay vào chân vi điều khiển</strong> (chân chỉ cấp được dòng nhỏ; bài 3.4 và 2.3); (4) <strong>điện lưới 220 V</strong>: không đụng nếu chưa có người hướng dẫn tại chỗ, chỉ mô phỏng hoặc dùng module relay cách ly; (5) <strong>pin LiPo</strong>: không chập hai cực, không chọc thủng, dùng pin có mạch bảo vệ; (6) <strong>tĩnh điện</strong>: chạm vật kim loại nối đất trước khi cầm chip thật.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, công suất và định mức trở thành thói quen kiểm tra cụ thể:</p>
<ul>
  <li><strong>Review sơ đồ nguyên lý</strong> (schematic review) trước khi đặt mạch in: với mỗi điện trở, tính công suất ở <em>điện áp nguồn cao nhất</em> mà thiết bị có thể gặp, chọn định mức có dư; không để điện trở chạy sát định mức.</li>
  <li><strong>Đọc datasheet</strong>: bảng "Absolute Maximum Ratings" (mức tuyệt đối tối đa, không được vượt dù chỉ thoáng qua) khác "Recommended Operating Conditions" (điều kiện làm việc khuyến nghị); đồ thị giảm định mức theo nhiệt độ; công suất tiêu tán tối đa của chip.</li>
  <li><strong>Ngân sách công suất</strong> (power budget): cộng dòng của mọi linh kiện (chip, cảm biến, LED, module không dây) và so với khả năng của nguồn, vì thiết bị chạy pin cần biết dòng tiêu thụ để tính thời lượng pin (bài 1.4).</li>
  <li><strong>Đo thật</strong>: dùng nguồn có giới hạn dòng khi bật board lần đầu, đo dòng bằng đồng hồ vạn năng (bài 1.5), và dùng <strong>camera nhiệt</strong> hay đặt tay gần (không chạm) để tìm linh kiện nóng bất thường; mỗi chỗ nóng ghi vào biên bản kiểm thử.</li>
  <li><strong>Mã nguồn</strong>: tên biến có đơn vị (<code>current_ma</code>), dùng kiểu số nguyên có kích thước rõ (<code>uint32_t</code>); chuẩn <strong>MISRA C</strong> (bộ quy tắc viết C an toàn cho hệ thống nhúng, hay dùng trong ô tô) và review mã nhằm tránh đúng các lỗi tràn số và nhầm đơn vị ở trên.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Một điện trở 1/4 W, nối vào 12 V thì giá trị tối thiểu bao nhiêu để không vượt định mức?"</strong><br /><em>Trả lời ngắn:</em> <code>R = V² ÷ P = 144 ÷ 0,25 = 576 Ω</code> là mức vừa chạm định mức; thực tế chọn lớn hơn để dư (ví dụ gấp đôi công suất ⇒ 1152 Ω, tức chọn giá trị chuẩn gần trên đó). Điểm ăn tiền: biết dạng <code>V² ÷ R</code> và nói tới dự phòng.</li>
  <li><strong>"Vì sao gấp đôi điện áp lên điện trở thì nhiệt tăng gấp bốn?"</strong><br /><em>Trả lời ngắn:</em> Vì dòng cũng gấp đôi (định luật Ohm) và công suất là áp nhân dòng, nên tăng 2 × 2 = 4 lần; hay <code>P = V² ÷ R</code> có bình phương.</li>
  <li><strong>"Định luật Ohm có áp dụng cho LED không?"</strong><br /><em>Trả lời ngắn:</em> Không theo kiểu "điện trở cố định": đường dòng–áp của LED không phải đường thẳng; dưới ngưỡng gần như không có dòng, trên ngưỡng dòng tăng vọt theo áp. Vì thế phải có điện trở nối tiếp để đặt trần dòng; ta áp dụng Ohm cho <em>điện trở</em> đó, với áp còn lại sau khi trừ áp LED.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả bảy chương trình như ở "Chạy thử từng bước". Mở <code>03-dien-tro-chay.txt</code> và tìm hàng điện trở 100 Ω ở 5 V: công suất bao nhiêu mW, so với định mức bao nhiêu lần?</li>
  <li>Mở <code>03-dien-tro-chay.c</code>, thêm một tình huống vào mảng <code>cs</code> (điện trở 330 Ω, định mức 0,25 W, 9 V), tăng số vòng lặp từ 9 lên 10, biên dịch và chạy lại. Công suất và nhận xét ra sao?</li>
  <li>Mở <code>07-so-nguyen-16bit.c</code>, thêm cặp <code>{5000, 15}</code> vào mảng <code>cs</code> (nhớ tăng số vòng lặp từ 4 lên 5) và đoán trước: kết quả 16 bit đúng hay tràn? Chạy để kiểm.</li>
  <li>Trên Falstad (🔌 A) dựng 5 V + 220 Ω, đọc công suất, rồi đổi nguồn lên 10 V và kiểm tra công suất gấp bốn. Trên Wokwi (🔌 B) xem số <code>I(uA)</code> khi đổi R sang 100 Ω.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) bạn đọc được trong <code>03-dien-tro-chay.txt</code> hàng 100 Ω ở 5 V có 250,0 mW và tỉ số 1,00; (2) tình huống 330 Ω ở 9 V in công suất 245,5 mW với nhận xét "gần chạm định mức, không đạt dư gấp đôi" (kết quả của chính chương trình bạn chạy; 245,5 mW gần như chạm 250 mW, không đạt quy tắc dư gấp đôi, nên trong thiết kế phải chọn loại 1/2 W); (3) bạn dự đoán đúng: 5000 mV × 15 mA = 75000 µW vượt 65535 nên tính 16 bit bị tràn; (4) Falstad cho công suất khoảng 455 mW ở 10 V với 220 Ω.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Ohm's law (định luật Ohm)</span><span class="v">V = I × R; với điện trở, áp tỉ lệ thuận với dòng; không đúng cho LED và diode</span></div>
  <div class="kv"><span class="k">Power (công suất, W)</span><span class="v">năng lượng chuyển hoá mỗi giây; P = V × I; 1 W = 1 J/s</span></div>
  <div class="kv"><span class="k">Power rating (công suất định mức)</span><span class="v">công suất lớn nhất cho phép liên tục; điện trở KIT thường 1/4 W = 250 mW</span></div>
  <div class="kv"><span class="k">Derating (giảm định mức)</span><span class="v">giảm công suất cho phép khi môi trường nóng, theo đồ thị trong datasheet</span></div>
  <div class="kv"><span class="k">Ohmic / non-ohmic (tuân theo / không tuân theo Ohm)</span><span class="v">điện trở là ohmic (đường thẳng); LED là non-ohmic (đường cong)</span></div>
  <div class="kv"><span class="k">Overflow (tràn số)</span><span class="v">kết quả vượt khoảng chứa được của kiểu số: số không dấu quay vòng, số có dấu là hành vi không xác định; int trên UNO chỉ 16 bit</span></div>
  <div class="kv"><span class="k">Power budget (ngân sách công suất)</span><span class="v">tổng dòng và công suất mọi linh kiện, so với khả năng của nguồn</span></div>
  <div class="kv"><span class="k">MISRA C</span><span class="v">bộ quy tắc viết C an toàn cho hệ thống nhúng, hay dùng trong ô tô</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>V = I × R</code>: che đại lượng cần tìm là ra công thức; luôn ghi đơn vị (mA, kΩ) và kiểm xem con số có hợp lý.</li>
  <li>Định luật Ohm chỉ đúng cho linh kiện tuyến tính như điện trở; LED không có "điện trở cố định", nên luôn cần điện trở nối tiếp.</li>
  <li><code>P = V × I = I² × R = V² ÷ R</code>: công suất là nhiệt mỗi giây; gấp đôi áp hay gấp đôi dòng thì nhiệt gấp bốn.</li>
  <li>Điện trở 1/4 W chịu tối đa 250 mW: tính <code>V tối đa = √(P × R)</code>, <code>R nhỏ nhất = V² ÷ P</code>, và chọn dư (thói quen: gấp đôi).</li>
  <li>Nhẩm nhanh: <code>V ÷ kΩ = mA</code>, <code>V × mA = mW</code>; ước lượng bằng cách làm tròn một chữ số.</li>
  <li>Firmware tính bằng số nguyên: <code>int</code> trên UNO chỉ 16 bit, nên ép kiểu 32 bit trước khi nhân; tràn số và nhầm đơn vị là hai nguồn gây sự cố thật.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-current-resistance-and-ohms-law" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage, Current, Resistance, and Ohm's Law</span><span class="lc-sub">Bài hướng dẫn có hình, nhắc lại tranh nước và định luật Ohm cho người mới.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Công suất điện, watt và cách tính P = V × I kèm ví dụ thiết bị quen thuộc.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (trang sản phẩm và datasheet)</span><span class="lc-sub">Tìm bảng Absolute Maximum Ratings và dòng tối đa mỗi chân, nơi mọi con số trong bài được lấy.</span></span>
</a>
<a class="link-card" href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA — Mars Climate Orbiter</span><span class="lc-sub">Trang sứ mệnh nói về lỗi đổi đơn vị Anh sang hệ mét làm mất tàu.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🛰</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501: báo cáo Hội đồng điều tra</span><span class="lc-sub">Tóm tắt nguyên nhân tràn số làm tên lửa Ariane 5 tự huỷ năm 1996.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch ở phần 🔌 và chạy ngay trên trình duyệt, không cần đăng nhập.</span></span>
</a>
<p>Đọc tiếp: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">bài 1.3 — nối tiếp, song song và cầu chia áp</a> (dùng chính hai công thức hôm nay để chia điện áp); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">bài 2.1 — điện trở: vạch màu, sai số, công suất</a> (đọc nhãn thật); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">bài 2.4 — diode và LED</a> (đường cong I–V thật); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-1-c-cho-nhung">bài 6.1 — C cho nhúng: stdint</a> (kiểu số nguyên có kích thước).</p>
</div>
`,
    },
    {
      title: "1.3 — Series, parallel and the voltage divider|||1.3 — Nối tiếp, song song và cầu chia áp",
      slug: "emb-1-3-noi-tiep-song-song",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu hai định luật Kirchhoff, điện trở tương đương nối tiếp/song song, cầu chia áp và hiệu ứng tải làm lệch, rồi tự thiết kế mạch đo pin và nhiều nút trên một chân ADC, kèm tám chương trình chạy thật và mạch thử trên Falstad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Electricity from zero</span>
<h2>In series the voltage is shared, in parallel the current is shared: the voltage divider turns a resistance into a number a microcontroller can read</h2>
<p class="lead">There are only two ways to join two components: <strong>in series</strong> (one path, one after the other) and <strong>in parallel</strong> (several paths that branch off). From those two shapes and Kirchhoff's two laws you can calculate every resistor circuit in this course, and then build the <strong>voltage divider</strong>: two small resistors that are the way every resistive sensor, every 5 V to 3.3 V level-shifting trick and every ADC battery meter works. When you finish you can compute equivalent resistance, compute the voltage at the middle point, know when a <strong>load</strong> throws the result off, and design a battery meter yourself.</p>
<p>In IOT102 you already did these calculations: series, parallel and the divider with a photoresistor (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">Already covered in IOT102 lesson 3.3</a>; photoresistor in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-quang-tro">lesson 5.2</a>). This lesson goes <strong>one step deeper</strong>: why the formulas are true (they come from Kirchhoff), why the voltage at the middle drops when you connect something to it (the loading effect), why the chip's ADC pin is picky about the resistance of the signal source, how to turn an ADC count into a battery voltage with integers without overflow, and how to squeeze four buttons onto one pin. You need no hardware: every calculation runs in C on your computer, plus small circuits on Falstad and Wokwi in the 🔌 section. You need <code>V = I × R</code> and <code>P = V × I</code> (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Kirchhoff</span><span class="lz-d">Two bookkeeping rules: current is not lost at a node, voltages around a closed loop add up to 0.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Equivalent</span><span class="lz-d">Replace many resistors by one: add them in series, add reciprocals in parallel.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Divider</span><span class="lz-d">Vout = Vin × R2 ÷ (R1 + R2): lower a signal level, read a sensor.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Loading</span><span class="lz-d">Connect anything to the middle and the middle sags; the divider's own resistance.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Battery</span><span class="lz-d">Choose R1, R2, compute ADC counts, error, self-drain current.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">In the chip</span><span class="lz-d">The ADC pin, integer order of operations, many buttons on one pin.</span></div>
</div>

<h3>0. Two ways to connect: one path or many paths</h3>
<p>Go back to the water picture of lesson 1.1. Voltage is the difference in water level, current is how much water flows each second, resistance is a narrow stretch of pipe.</p>
<ul>
  <li><strong>Series</strong>: two narrow pipes joined end to end on <em>one</em> path. Every drop must go through both, so <strong>the flow is the same everywhere</strong>. The total "drop in height" is shared between the two pipes: the narrower pipe takes the bigger share.</li>
  <li><strong>Parallel</strong>: two pipes side by side, both running from the upper tank to the lower tank. Both see <strong>the same height difference</strong>, but the water splits into two streams; the wider pipe carries more. Adding another pipe adds another route, so total flow <em>rises</em>: equivalent resistance <em>falls</em>.</li>
</ul>
<p>Real-life case: <strong>the sockets in your home are in parallel</strong>. Each appliance sees the same mains voltage, and unplugging one does not stop the others. Old-style decorative light strings are <strong>in series</strong>: one burnt-out bulb and the whole string goes dark, because there is only one path for the current. The table summarises it (and remember: 220 V mains is not to be touched without someone supervising; here we only calculate and simulate).</p>
<table><thead><tr><th></th><th>Series</th><th>Parallel</th></tr></thead><tbody>
<tr><td>Shape</td><td>one path, in a line</td><td>several branches sharing two ends</td></tr>
<tr><td>What is common</td><td>the <strong>current</strong> is equal</td><td>the <strong>voltage</strong> is equal</td></tr>
<tr><td>What is shared</td><td>voltage is shared in proportion to resistance</td><td>current is shared in inverse proportion to resistance</td></tr>
<tr><td>Total resistance</td><td>adds up, larger than any one</td><td>smaller than the smallest one</td></tr>
<tr><td>One part breaks open</td><td>the whole path loses current</td><td>the other branches keep working</td></tr>
<tr><td>Example in a kit</td><td>resistor + LED on one pin</td><td>several LEDs on one supply</td></tr>
</tbody></table>

<h3>1. Kirchhoff's two laws: the bookkeeping of current</h3>
<p>Gustav Kirchhoff, a German physicist of the 19th century, stated two rules. You have used both without naming them; now we name them and check them with numbers.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">KCL — the current law: at a node, current in equals current out</div><div class="lz-nsub">A "node" is a point where several wires meet. Charge is neither created nor destroyed, so the current flowing into a node must equal the current flowing out. Like a pipe junction: the water arriving equals the water leaving through the two branches.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">KVL — the voltage law: around a closed loop, the voltages sum to 0</div><div class="lz-nsub">Walk once around a closed loop of the circuit: whatever you climb (the source) you descend exactly again (the components). Like hiking up a hill and coming back to the start: total climb and total descent cancel to 0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Consequences</div><div class="lz-nsub">KCL gives "in parallel the currents add"; KVL gives "in series the voltages add". Every series, parallel and divider formula in this lesson follows from these two rules plus V = I × R.</div></div></div>
</div>
<p>Check with a small circuit: a 5 V source through R1 = 1000 Ω to node A; from node A two branches go to ground, R2 = 2200 Ω and R3 = 3300 Ω. The program <code>01-kirchhoff.c</code> solves it by "combining resistors" and then <em>checks</em> both laws; deviations around <code>e-16</code> are just floating-point rounding on the computer:</p>
<div class="out">== Mạch: 5.0 V -&gt; R1 = 1000 ohm -&gt; nút A; A -&gt; R2 = 2200 ohm -&gt; GND; A -&gt; R3 = 3300 ohm -&gt; GND ==
Rsong song(R2,R3) = 1320.0 ohm, điện trở tương đương toàn mạch = 2320.0 ohm
Dòng từ nguồn I1 = 2.1552 mA
Điện áp nút A    = 2.8448 V
Dòng nhánh R2    = 1.2931 mA, dòng nhánh R3 = 0.8621 mA

== Định luật dòng Kirchhoff (KCL) tại nút A: dòng vào = dòng ra ==
dòng vào nút A  = 2.1552 mA (từ R1)
dòng ra nút A   = 1.2931 + 0.8621 = 2.1552 mA
sai lệch (vào - ra) = 0.00e+00 A

== Định luật áp Kirchhoff (KVL): đi vòng kín, tổng điện áp = 0 ==
Vòng 1 (nguồn -&gt; R1 -&gt; R2 -&gt; về nguồn): 5.0000 - 2.1552 - 2.8448 = 4.44e-16 V
Vòng 2 (A -&gt; R2 -&gt; GND -&gt; R3 -&gt; A):      2.8448 - 2.8448 = 0.00e+00 V

== Cách giải khác: dùng KCL viết thẳng cho nút A ==
(Vs - VA)/R1 = VA/R2 + VA/R3  =&gt;  VA = (Vs/R1) / (1/R1 + 1/R2 + 1/R3)
VA (giải bằng KCL) = 2.8448 V, khớp với cách ở trên: có</div>
<p>Read the result: the current I1 flowing into node A equals the sum of the two branch currents (1.2931 + 0.8621 = 2.1552 mA): that is KCL. For KVL, going around source → R1 → R2 → back to the source, the voltage "rises" 5 V and "falls" 2.1552 + 2.8448 = 5 V. More current flows through R2 than R3 because R2 is smaller; the voltage across the two branches is the same (same two ends), exactly "parallel shares the voltage". The program also solves node A a second way, writing KCL directly for node A: <code>(Vs − VA)/R1 = VA/R2 + VA/R3</code>. Both ways give the same 2.8448 V, so we trust both.</p>
<div class="callout ok"><strong>Working tip:</strong> faced with an unfamiliar circuit, <strong>mark the nodes</strong>, write "current in = current out" for each node and "voltages around the loop sum to 0" for each loop. That is how circuits are solved on paper, and also how simulators like Falstad solve them for you.</div>

<h3>2. Equivalent resistance: replace a whole group by one resistor</h3>
<p>"Equivalent resistance" is a single resistor that the source <em>cannot tell apart</em> from the whole group: same voltage, same current. Two formulas:</p>
<pre><code class="language-c">static double ser(double a, double b) { return a + b; }          /* series: add */
static double par(double a, double b) { return a * b / (a + b); } /* parallel: product over sum */</code></pre>
<p>Why "product over sum" for parallel? From KCL: the total current is the sum of the branch currents, <code>V/R = V/R1 + V/R2</code>; divide both sides by V to get <code>1/R = 1/R1 + 1/R2</code>. For two resistors this rearranges to <code>R = R1×R2 ÷ (R1+R2)</code>. With more than two resistors, add the reciprocals. Run <code>02-tuong-duong.c</code>:</p>
<div class="out">== Điện trở tương đương ==
220 + 330 nối tiếp   = 550.0 ohm
220 // 220 song song = 110.0 ohm
1000 // 100          = 90.909 ohm (nhỏ hơn cả 100)

N điện trở 10000 ohm song song:
N = 1 -&gt; 10000.0 ohm
N = 2 -&gt; 5000.0 ohm
N = 3 -&gt; 3333.3 ohm
N = 4 -&gt; 2500.0 ohm
N = 5 -&gt; 2000.0 ohm</div>
<p>Two things to remember. One: <strong>parallel is always smaller than the smallest resistor</strong> (1000 Ω in parallel with 100 Ω gives 90.9 Ω, below 100 Ω) because you only added a route. Two: a mental shortcut for <em>equal</em> resistors: two in parallel give exactly half, N equal ones give the value divided by N (see the N = 1..5 rows above).</p>
<p>The same two resistors, 220 Ω and 330 Ω, behave very differently in series and in parallel on 5 V:</p>
<div class="out">== Nối tiếp: chung dòng, áp chia; 5.0 V qua 220 và 330 ohm ==
I = 9.091 mA | áp trên 220 = 2.000 V | áp trên 330 = 3.000 V | tổng = 5.000 V

== Song song: chung áp, dòng chia; 5.0 V trên 220 và 330 ohm ==
dòng nhánh 220 = 22.727 mA | dòng nhánh 330 = 15.152 mA | dòng tổng = 37.879 mA
kiểm: 5.0 / (220 // 330) = 37.879 mA</div>
<p>Series: the current is common, 9.091 mA, and the two resistors split 5 V into 2 V and 3 V; the larger resistor "eats" more voltage. Parallel: the 5 V is common, the current splits into 22.727 and 15.152 mA, and the source must supply 37.879 mA in total, almost four times the series current. This is why an Arduino pin feeding several parallel branches is easily overloaded:</p>
<div class="out">== Ba LED chung một chân (IOT102 bài 3.3), mỗi nhánh 220 ohm, LED sụt ~2.0 V, chân 5.0 V ==
mỗi nhánh 13.64 mA, ba nhánh song song = 40.91 mA đi ra từ MỘT chân</div>
<p>In IOT102 lesson 3.3 you saw the recommended 20 mA limit per pin; three LED branches at 13.64 mA each <em>add up</em> to 40.91 mA leaving <em>one</em> pin, far beyond it. (The ATmega328P datasheet gives 40 mA as the absolute maximum for one pin; running at that level damages the chip.) The fix: one pin and one resistor per LED, or let a transistor do the switching (chapter 3).</p>
<p>A "what if" with three 100 Ω bulbs on a 6 V supply:</p>
<div class="out">== Ba bóng 100 ohm trên nguồn 6.0 V: nối tiếp và song song, rồi một bóng bị đứt / chập ==
Nối tiếp, đủ ba bóng : dòng 20.0 mA, mỗi bóng nhận 2.00 V
Nối tiếp, một bóng đứt: dòng 0.0 mA, cả ba tối
Nối tiếp, một bóng chập: dòng 30.0 mA, hai bóng còn lại nhận 3.00 V mỗi bóng
Song song, đủ ba bóng : mỗi bóng 60.0 mA ở 6.00 V, nguồn cấp 180.0 mA
Song song, một bóng đứt: hai bóng còn lại vẫn 60.0 mA ở 6.00 V, nguồn cấp 120.0 mA
Song song, một bóng chập: điện trở nhánh = 0 -&gt; dòng lý thuyết vô hạn, nguồn/dây quá tải (xem bài 1.2)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a shorted bulb in a series chain makes the remaining ones brighter than is safe.</strong> In the output above, one shorted bulb leaves the other two with 3.00 V instead of 2.00 V, and the current rises from 20 to 30 mA. With LEDs, "one shorted" in a series chain can make the remaining ones burn out one by one. And in parallel, <em>one shorted branch</em> (resistance 0) pulls a huge current from the source: a short circuit. That is why real circuits have a current-limiting resistor, a fuse, or a current-limited supply.</p></div>

<h3>3. Combining resistors to get a value you need</h3>
<p>A kit does not have every value. People often <strong>combine two resistors</strong> to get close to the value they need. The program <code>03-ghep-gia-tri.c</code> tries every pair (series or parallel) from an assumed set of eight values and prints the closest combination:</p>
<div class="out">== Bộ điện trở giả định: 100, 220, 330, 470, 1000, 2200, 4700, 10000 ohm ==
Mục tiêu | cách ghép gần nhất (+ nối tiếp, // song song) | kết quả   | lệch
     150 | 220 // 470   |     149.9 |   0.1%
     680 | 1000 // 2200 |     687.5 |   1.1%
    1500 | 2200 // 4700 |    1498.6 |   0.1%
    3000 | 4700 // 10000 |    3197.3 |   6.6%
    5000 | 10000 // 10000 |    5000.0 |   0.0%
    7500 | 2200 + 4700  |    6900.0 |   8.0%</div>
<p>The first rows and 5000 Ω (two 10 kΩ in parallel, exactly the "half" shortcut) work very well; 3000 and 7500 Ω are off by 6.6% and 8%, so two resistors are not always enough: then add a third or choose from a finer standard series (lesson 2.1). Another practical trick: <strong>put two resistors in parallel to share power</strong> (each takes half the heat), as in lesson 1.2.</p>

<h3>4. The voltage divider: the formula, and why it is true</h3>
<p>Two resistors in series between a source Vin and ground. The joint in the middle is the <strong>middle point</strong> (the output Vout). The formula follows in two steps, using exactly what you just learned:</p>
<ol>
  <li>In series the current is common: <code>I = Vin ÷ (R1 + R2)</code>.</li>
  <li>The voltage at the middle is the voltage across R2: <code>Vout = I × R2 = Vin × R2 ÷ (R1 + R2)</code>.</li>
</ol>
<p>So <strong>Vout is Vin times the ratio R2 ÷ (R1 + R2)</strong>, always between 0 and Vin. Picture two steps of a staircase in series, with bigger resistance as a taller step; the taller step takes most of the total height. The formula as a short C function:</p>
<pre><code class="language-c">static double vout(double vin, double r1, double r2) { return vin * r2 / (r1 + r2); }</code></pre>
<p>Run <code>04-chia-ap.c</code>: R1 = 10 kΩ fixed on top, R2 (to ground) varying:</p>
<div class="out">== Cầu chia áp: Vin = 5.0 V, R1 (trên) = 10000 ohm, thay đổi R2 (dưới, nối GND) ==
R2 (ohm) | Vout (V) | Vout / Vin
       0 |   0.0000 | 0.0000  (R2 chập: ra 0 V)
    1000 |   0.4545 | 0.0909
    4700 |   1.5986 | 0.3197
   10000 |   2.5000 | 0.5000
   47000 |   4.1228 | 0.8246
  100000 |   4.5455 | 0.9091
    hở |   5.0000 | 1.0000  (R2 đứt/hở: ra bằng Vin)</div>
<p>Read the table: R2 = 10 kΩ equal to R1 gives exactly half of Vin; the larger R2 is, the closer Vout is to Vin; the two extreme rows are two familiar failures: R2 shorted gives 0 V, R2 broken open gives Vin. Keep those two rows in mind; section 5 uses them.</p>
<div class="callout ok">Quick memory aid: <strong>"Vout sits closer to the end whose resistor is SMALLER"</strong>. Vout is near Vin when R2 is much larger than R1 (a small R1 means the middle is close to the source); Vout is near 0 when R2 is much smaller than R1.</div>

<h3>4a. Use 1: lowering a 5 V signal to 3.3 V</h3>
<p>Many chips run at 3.3 V (the ESP32 is one) while an Arduino UNO talks at 5 V. If you wire the UNO's 5 V TX pin straight to the ESP32's RX pin, you apply more voltage than that pin tolerates (lesson 4.4 covers logic levels in detail). The simple fix for a <em>one-way</em> signal from 5 V to 3.3 V is a 2:3 divider (R1 = 1 kΩ on top, R2 = 2 kΩ at the bottom):</p>
<div class="out">== Hạ tín hiệu 5.0 V xuống mức chân 3.3 V ==
R1 = 1000, R2 = 2000   -&gt; 3.333 V
R1 = 10000, R2 = 20000 -&gt; 3.333 V (cùng tỉ lệ, dòng nhỏ hơn mười lần: 0.167 mA so với 1.667 mA)</div>
<p>It gives 3.333 V, usable. The two value sets have the same ratio, but the 10 kΩ/20 kΩ set draws only 0.167 mA, ten times less than the 1.667 mA of the 1 kΩ/2 kΩ set. The bigger set is slower for fast signals (lesson 2.2 teaches the RC time constant: large resistance plus a small capacitance rounds off the signal edges), so at high speed use small resistors or a dedicated level-shifter chip.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using a divider to RAISE 3.3 V to 5 V, or for a two-way signal.</strong> A divider can only <em>lower</em> a voltage and only suits a signal travelling in one direction. A two-way bus such as I2C needs a real level-shifter circuit (lesson 4.4 and chapter 10). Do not "just try it" on a real ESP32 pin: it cannot take 5 V.</p></div>

<h3>4b. Use 2: turning a sensor's resistance into a voltage</h3>
<p>A microcontroller measures only <strong>voltage</strong>, never resistance directly. Many sensors change their <em>resistance</em> (photoresistor LDR, thermistor, buttons, potentiometers). The solution: put them in a divider, so when the resistance changes, Vout changes. The design question: how large should the fixed resistor Rf be? Suppose the photoresistor goes from 1 kΩ (bright) to 100 kΩ (dark), with the LDR on top and Rf below, a 10-bit ADC at 5 V:</p>
<div class="out">== Cảm biến quang trở (LDR) 1000..100000 ohm, nối LDR trên, điện trở cố định Rf dưới, Vin = 5.0 V ==
Rf (ohm) | ADC sáng (1k) | ADC tối (100k) | khoảng chênh
    1000 |           512 |             10 |          502
    3300 |           785 |             32 |          753
   10000 |           930 |             93 |          837
   33000 |           993 |            254 |          739
  100000 |          1013 |            512 |          501
Rf tối ưu về lý thuyết = căn(1000 x 100000) = 10000.0 ohm</div>
<p>The biggest spread is at Rf = 10 kΩ (837 counts), clearly smaller at the two ends (502 counts at 1 kΩ and at 100 kΩ). That is no accident: it can be shown that the spread is largest when <code>Rf = √(R_min × R_max)</code>, the geometric mean of the two ends: √(1000 × 100000) = 10 kΩ. This is why "10 kΩ" appears everywhere in IOT102 labs: for a photoresistor from a few kΩ to hundreds of kΩ it sits near the geometric mean. Tip: find the sensor's resistance range (from its datasheet) and take the geometric mean.</p>
<h4>The potentiometer: the divider you already own</h4>
<p>A three-pin potentiometer (a "pot", the knob on a volume control) is a divider with a sliding contact. The two outer pins are the two ends of one resistive track (say 10 kΩ in total): wire one to 5 V and the other to GND. The middle pin is the <strong>wiper</strong>, and it is exactly Vout. Turn the knob and the wiper slides along the track, so R1 (wiper to 5 V) grows while R2 (wiper to GND) shrinks, always with R1 + R2 = 10 kΩ. At mid-travel R1 = R2 = 5 kΩ and Vout = 2.5 V; at one end Vout = 0 V, at the other 5 V. Wire the wiper to an ADC pin and <code>analogRead</code> returns 0 to 1023 as you turn the knob.</p>
<h4>The other half of the pair: the current divider</h4>
<p>Series resistors split the <em>voltage</em>; two parallel branches split the <em>current</em>. With a total current I entering two branches R1 and R2 (both under the same voltage), the current in branch 1 is <code>I1 = I × R2 ÷ (R1 + R2)</code>, and in branch 2 <code>I2 = I × R1 ÷ (R1 + R2)</code>. Note the swap: <strong>the smaller resistor gets the larger share</strong>, because it is the easier path. Check with demo 02 (5 V on 220 Ω and 330 Ω in parallel, total 37.879 mA): <code>I1 = 37.879 × 330 ÷ 550 = 22.727 mA</code> through the 220 Ω branch and <code>I2 = 37.879 × 220 ÷ 550 = 15.152 mA</code> through the 330 Ω branch, exactly the demo's output.</p>

<h3>5. Loading: the middle point is no longer the number you calculated</h3>
<p>The divider formula has a hidden condition: <strong>nothing draws current out of the middle point</strong>. When you connect something (an ADC, an LED, another circuit) to the middle, it acts as a resistor <em>in parallel with R2</em>, making the effective R2 smaller and Vout sag. Connecting a "load" means connecting something that consumes power. Run <code>05-tai-lam-lech.c</code> with a 10 kΩ/10 kΩ divider at 5 V:</p>
<div class="out">== Cầu chia áp 10000/10000 ở 5.0 V, có tải nối song song với R2 ==
Không tải: Vout = 2.5000 V
Tải (ohm) | R2 // tải (ohm) | Vout (V) | lệch so với không tải
  1000000 |          9901.0 |   2.4876 |   0.01 V
   100000 |          9090.9 |   2.3810 |   0.12 V
    10000 |          5000.0 |   1.6667 |   0.83 V
     1000 |           909.1 |   0.4167 |   2.08 V
(tải càng nhỏ so với R2, Vout càng sụp)</div>
<p>No load gives 2.5 V; a 1 MΩ load shifts it only 0.01 V; a 100 kΩ load 0.12 V; a 10 kΩ load (equal to R2) drags it to 1.67 V; a 1 kΩ load collapses it to 0.42 V. <strong>Rule of thumb: the load should be about ten times larger than R2 or more</strong> for a small error; for better accuracy recompute with R2 in parallel with the load.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">No load</div><div class="lz-nsub">Vout = Vin × R2 ÷ (R1 + R2) = 2.5 V with 10 kΩ/10 kΩ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A load RL from the middle point to ground</div><div class="lz-nsub">RL in parallel with R2 ⇒ R2' = R2 // RL, smaller than R2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Recompute with the same formula</div><div class="lz-nsub">Vout' = Vin × R2' ÷ (R1 + R2'). Smaller R2' means smaller Vout'.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">How to keep Vout right</div><div class="lz-nsub">Use R1, R2 much smaller than the load, or add a "buffer" (an op-amp, lesson 3.6) that separates the load from the divider.</div></div></div>
</div>
<h4>The divider's own resistance (the view "from the middle point")</h4>
<p>There is a neat way to look at it: from the middle point, the divider behaves like <strong>a small power source</strong> whose voltage is the unloaded Vout, with a <strong>series resistance</strong> equal to <code>R1 // R2</code> (when the two resistors are connected between two fixed ends). A load connected to this small source forms a second divider: <code>Vout' = Vout × RL ÷ (RL + R1//R2)</code>. Check with 10 kΩ/10 kΩ and a 10 kΩ load: <code>2.5 × 10 ÷ (10 + 5) = 1.667 V</code>, exactly the third row of the table above. (The standard name for this view is the "Thévenin equivalent"; you do not need to memorise it, just remember "the smaller the source resistance, the better it stands up to loads".)</p>
<p>This decides things for the chip's ADC pin. The ATmega328P datasheet says the ADC is optimised for signals whose source resistance is about 10 kΩ or less. For the dividers:</p>
<div class="out">== Điện trở trong của cầu chia áp (nhìn từ điểm giữa) = R1 // R2; chân ADC ATmega328P cần nguồn tín hiệu cỡ 10 kohm hoặc nhỏ hơn ==
R1 = R2 =   1000 -&gt; Rtrong =   500.0 ohm -&gt; trong khuyến nghị
R1 = R2 =   4700 -&gt; Rtrong =  2350.0 ohm -&gt; trong khuyến nghị
R1 = R2 =  10000 -&gt; Rtrong =  5000.0 ohm -&gt; trong khuyến nghị
R1 = R2 =  47000 -&gt; Rtrong = 23500.0 ohm -&gt; VƯỢT 10 kohm
R1 = R2 = 100000 -&gt; Rtrong = 50000.0 ohm -&gt; VƯỢT 10 kohm</div>
<p>A 47 kΩ/47 kΩ divider and above exceeds the recommendation. The reason lies inside the chip (section 7): the ADC has to charge a tiny capacitor through your source resistance within a very short time; a large source resistance cannot charge it fully and the reading is wrong. Next, a test worth remembering: use a 10 kΩ/10 kΩ divider to "power" a 100 Ω load (say, a small motor):</p>
<div class="out">== Dùng cầu chia áp để CẤP NGUỒN cho tải 100 ohm (giả định động cơ nhỏ), nguồn 5.0 V ==
Vout không tải = 2.500 V, có tải 100 ohm = 0.0490 V, dòng tải = 0.490 mA, công suất tải = 0.0240 mW</div>
<p>From 2.5 V unloaded it falls to 0.049 V, with a load current of only 0.49 mA: the motor cannot turn. So <strong>a divider is for measuring, not for powering</strong>. For 3.3 V power use a regulator (lesson 1.4); to switch a large load use a transistor/MOSFET (chapter 3) or a relay (lesson 2.3); and never connect a motor straight to a microcontroller pin.</p>
<h4>When the divider itself fails</h4>
<p>Few people think of this, but it is what burns real ADC pins: what happens if one resistor of a 9 V battery divider breaks open or shorts?</p>
<div class="out">== Các kiểu hỏng của cầu chia áp đo pin 9.0 V (R1 = 10000 trên, R2 = 4700 dưới) ==
Bình thường : Vout = 2.878 V
R2 bị đứt   : Vout = 9.000 V (gần bằng Vin: vượt xa 5 V mà chân ADC chịu được)
R1 bị đứt   : Vout = 0.000 V
R2 bị chập  : Vout = 0.000 V
R1 bị chập  : Vout = 9.000 V (cũng vượt 5 V)</div>
<p>If R2 (the lower resistor) breaks open, the middle point connects straight to the battery through R1 and Vout rises to nearly 9 V, far above the 5 V the ADC pin tolerates. The ATmega328P datasheet gives the absolute maximum on a pin as about VCC + 0.5 V; beyond that the chip's protection diodes conduct, and the chip may be damaged over time. The remedy: add a <strong>series resistor</strong> of a few kΩ between the middle point and the ADC pin to limit the current through the protection diodes, or a clamp diode (lessons 2.4, 3.2). That is the "what if this part fails" thinking that "How it is done at a company" below returns to.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — connecting a load to the divider and still trusting the old formula.</strong> You calculated 2.5 V on paper, then attach an LED, a relay or a second circuit to the middle, measure again and get 1.67 V, and conclude "the chip is faulty". Each time you add something to the middle, recompute with R2 in parallel with the load. The truly safe way: feed the middle into an <em>input</em> with very high resistance (an ADC pin with a small enough source) and connect nothing else.</p></div>

<h3>6. Measuring a battery with a divider</h3>
<p>The problem: the UNO's ADC measures 0 to 5 V (the default reference is the board's own 5 V supply; lesson 8.1 discusses this), but a 9 V battery is far higher. Putting 9 V straight on the pin ruins it. The answer is a divider that brings the battery below 5 V. The design steps:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Maximum battery voltage</span><span class="lz-d">A fresh 9 V battery may read a little above 9 V; pick a generous maximum, for example 12 V.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Division ratio</span><span class="lz-d">R2 ÷ (R1 + R2) below 5 V ÷ Vmax so the ADC does not hit its ceiling.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose R1, R2</span><span class="lz-d">In the kΩ range: source resistance below 10 kΩ but not so small that it drains the battery.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Convert back</span><span class="lz-d">Vbattery = (ADC count × 5 ÷ 1024) × (R1 + R2) ÷ R2.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check error and safety</span><span class="lz-d">Resistor tolerance, self-drain current, what happens if a resistor fails.</span></div>
</div>
<p><code>06-do-pin.c</code> tries R1 = 10 kΩ, R2 = 4.7 kΩ (both in the kit):</p>
<div class="out">== Thiết kế: R1 = 10000 ohm (trên), R2 = 4700 ohm (dưới), Vref = 5.0 V ==
Tỉ lệ chia = 0.3197, Vin tối đa để ADC không chạm trần = 15.64 V
Mỗi bước ADC tương ứng 15.27 mV ở đầu pin</div>
<p>A ratio of 0.3197 allows measuring up to 15.64 V in theory, enough for the 12 V we chose. Each ADC step corresponds to 15.27 mV at the battery, so battery voltages closer than about 15 mV cannot be told apart. The table is an example with <em>assumed</em> battery voltages (not measurements of a specific battery):</p>
<div class="out">== Pin 9 V ở các trạng thái giả định: điện áp -&gt; áp ở chân ADC -&gt; số ADC -&gt; đọc ngược ==
Vpin (V) | V chân A0 (V) | ADC | đọc ngược (V)
     9.6 |        3.0694 | 628 | 9.591
     9.0 |        2.8776 | 589 | 8.995
     8.0 |        2.5578 | 523 | 7.987
     7.0 |        2.2381 | 458 | 6.994
     6.0 |        1.9184 | 392 | 5.987</div>
<p>The ADC count (column 3) converts back to the battery voltage to within a few mV (9.0 V comes back as 8.995 V). The small difference comes from the integer ADC rounding down. Two practical matters remain: resistor tolerance, and the divider's own current draw.</p>
<div class="out">== Sai số do điện trở sai số ±1%, pin thật 9.000 V, đọc ngược bằng giá trị danh định ==
Đọc ngược trong khoảng 8.8780 V .. 9.1229 V (chưa tính sai số ADC và Vref)
</div>
<p>With an assumed ±1% resistor tolerance (both in the worst direction), the back-converted reading lies between 8.878 V and 9.123 V around 9.000 V, about ±0.12 V, far more than the ADC's 15 mV step. Conclusion: resistor error is usually larger than the ADC resolution, so for accuracy choose low-tolerance resistors and <strong>calibrate</strong> against a multimeter (lesson 8.3).</p>
<div class="out">R1 =   10000, R2 =   4700 -&gt; dòng 0.6122 mA -&gt; hết pin sau 817 giờ (34 ngày) nếu chỉ có cầu chia
R1 =  100000, R2 =  47000 -&gt; dòng 0.0612 mA -&gt; hết pin sau 8167 giờ (340 ngày) nếu chỉ có cầu chia
R1 = 1000000, R2 = 470000 -&gt; dòng 0.0061 mA -&gt; hết pin sau 81667 giờ (3403 ngày) nếu chỉ có cầu chia</div>
<p>The divider is connected straight across the battery and <em>draws current continuously</em>. With 10 kΩ + 4.7 kΩ, an assumed 9 V battery of 500 mAh would be flat after roughly 34 days from the divider alone, before the main circuit. Larger resistors save more but push the source resistance past 10 kΩ (section 5), so devices that must run for months or years use other methods: switch the divider on with a MOSFET only while measuring (lesson 3.4), or add a small capacitor at the ADC pin (lesson 2.2) so larger resistors can be used. This is why power design for battery IoT devices is a field of its own (lesson 1.4, chapter 7).</p>
<div class="callout danger"><strong>Safety:</strong> the divider here is for batteries and low-voltage supplies. <strong>Never build a home-made divider to measure 220 V mains</strong>: one broken resistor or one touch and mains reaches your hand or your chip; to measure mains use a dedicated isolated module and only with someone supervising, or simulate only. With Li-ion/LiPo cells: never let the two terminals touch, never reverse the polarity, use cells with a protection circuit. And static electricity: touch an earthed metal object before handling a real chip.</div>

<h3>7. Inside the chip: the ADC pin, protection, and integer numbers</h3>
<p>The effects in sections 5 and 6 come from how a microcontroller pin is built. The picture below is the path of the middle-point voltage inside the ATmega328P (at concept level; register details are in chapters 5 and 8):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Divider (outside)</span><span class="lz-v">Produces Vout with a source resistance R1 // R2. You control this part.</span></div>
  <div class="lz-layer"><span class="lz-k">Pin A0 and protection diodes</span><span class="lz-v">Each pin has diodes toward the supply and toward ground to drain excess voltage; they are meant for a tiny or momentary excess, not for taking 9 V continuously.</span></div>
  <div class="lz-layer"><span class="lz-k">Channel selector (mux)</span><span class="lz-v">Picks one of the 6 analog pins to connect to the converter; one ADC is shared by all pins.</span></div>
  <div class="lz-layer"><span class="lz-k">Sample-and-hold circuit</span><span class="lz-v">A very small capacitor is connected to the pin for a short time to charge to Vout, then disconnected. It charges through your source resistance.</span></div>
  <div class="lz-layer"><span class="lz-k">10-bit converter</span><span class="lz-v">Compares the capacitor voltage with the reference voltage and outputs a number from 0 to 1023.</span></div>
  <div class="lz-layer"><span class="lz-k">ADC data register</span><span class="lz-v">The number sits in the register pair ADCL/ADCH; <code>analogRead()</code> reads it for you.</span></div>
</div>
<p>Three consequences follow. <strong>One</strong>: because the sampling capacitor charges through the source resistance, the larger the divider's own resistance, the slower the capacitor charges and the more the reading falls short: that is the reason for the "below about 10 kΩ" advice in section 5. <strong>Two</strong>: the protection diodes tolerate only a small current; if a divider resistor fails and 9 V reaches the pin, all of the current through the diode has to be limited by the series resistor. <strong>Three</strong>: the input pin itself draws almost no current (only a tiny leakage), but the sampling capacitor draws a little while charging: when we talk about "load" in section 5, we mostly worry about the source resistance and whatever you connect yourself.</p>
<p>There is one more example running in the chip that you have met: the <strong>internal pull-up</strong> turned on with <code>INPUT_PULLUP</code> in IOT102 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 lesson 4.1</a>). It is a resistor from the pin up to the supply (the ATmega328P datasheet gives roughly 20 to 50 kΩ). A button connecting the pin to ground makes <em>a divider</em> in which R1 is the pull-up: release the button and the pin draws almost no current so it reads near 5 V (high); press it and the pin is pulled to 0 V (low). Section 8 extends the idea to many buttons.</p>

<h4>Converting an ADC count to mV: the order of operations decides right or wrong</h4>
<p>The ATmega328P is an 8-bit chip; on the UNO, <code>unsigned long</code> is a 32-bit integer (maximum 4,294,967,295). The battery formula <code>Vbattery = adc × 5000 × (R1 + R2) ÷ (1024 × R2)</code> written directly as "multiply everything, then divide" runs into trouble, because the product <code>adc × 5000 × 14700</code> with adc = 785 is 57,697,500,000, beyond 32 bits. You avoid it by converting to mV at the ADC pin first and only then multiplying by the division ratio:</p>
<pre><code class="language-c">/* Runs on an Arduino UNO (uint32_t is 32 bits) and on a computer */
#define R1_OHM ((uint32_t)10000u)
#define R2_OHM ((uint32_t)4700u)

static uint32_t battery_mv(uint16_t adc) {
    uint32_t pin_mv = (uint32_t)adc * 5000u / 1024u;   /* mV at pin A0, at most 4995 */
    return pin_mv * (R1_OHM + R2_OHM) / R2_OHM;        /* multiply by the ratio: at most about 73 million, safe */
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is identical to the demo <code>07-so-nguyen-adc.c</code> run below.) Run demo 07, which compares the wrong order, the right order and real numbers:</p>
<div class="out">== adc * 5000 * (R1+R2) lớn bao nhiêu? ==
adc = 785: tích thật = 57697500000, giới hạn uint32_t = 4294967295

== Hai thứ tự phép tính (32 bit không dấu), so với tính bằng số thực ==
ADC | nhân hết trước (SAI) | đổi mV trước (ĐÚNG) | số thực
  0 |                    0 |                   0 | 0.0
100 |                  634 |                1526 | 1527.2
200 |                  377 |                3052 | 3054.4
300 |                  119 |                4578 | 4581.5
400 |                  754 |                6108 | 6108.7
500 |                  496 |                7634 | 7635.9
600 |                  239 |                9160 | 9163.1
700 |                  873 |               10687 | 10690.2
785 |                  387 |               11988 | 11988.3</div>
<p>The "multiply everything first" column gives 634, 377, 119... instead of 1527, 3054, 4581... because the 32 bits have <strong>wrapped around</strong> (an unsigned integer that exceeds its limit goes back to the start). This is a dangerous error because it raises no alarm; it just gives numbers that look plausible. The "convert to mV first" order is right, only a few mV below the real number because integer division drops the fraction twice (tiny next to the ADC's 15.27 mV step). In the last row the true value is 11988 mV while the wrong order gives 387 mV. If you test with several values as in this table the bug shows at once; if you try one value and trust it, you may never see it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — correct on the computer, wrong once flashed to the chip.</strong> If you test with <code>unsigned long</code> on a 64-bit Mac/Linux machine, that type is 64 bits long, so the "multiply everything first" version does <em>not</em> overflow and gives the right answer, and then on the UNO (32 bits) it overflows. In this very demo program we use <code>uint32_t</code> so the computer behaves like the UNO. A trade rule: use types with explicit sizes (<code>uint16_t</code>, <code>uint32_t</code>) when you test firmware logic on a computer (lesson 6.1).</p></div>

<h3>8. Many buttons on one pin: the divider at work</h3>
<p>A mini-elevator project or a control panel needs many buttons, but pins are limited. The classic trick: <strong>one analog pin, many buttons, a different resistor for each button</strong>, all sharing one 10 kΩ pull-up. Whichever button is pressed connects its own resistor to ground, making a divider with its own voltage for each button. The program <code>08-nut-thang.c</code> uses four buttons (0 Ω, 1 kΩ, 2.2 kΩ, 4.7 kΩ):</p>
<div class="out">== Nút bấm trên một chân analog: kéo lên 10000 ohm, mỗi nút qua một điện trở riêng xuống GND ==
Trạng thái  | điện trở xuống GND | Vout (V) | ADC | button_from_adc
nút 1 bấm   |                  0 |   0.0000 |   0 | 1
nút 2 bấm   |               1000 |   0.4545 |  93 | 2
nút 3 bấm   |               2200 |   0.9016 | 184 | 3
nút 4 bấm   |               4700 |   1.5986 | 327 | 4
không nút   |               hở |   5.0000 | 1023 | 0</div>
<p>The four buttons give four well-separated ADC counts (0, 93, 184, 327) and "no press" gives 1023. The classifying function only needs thresholds halfway between neighbouring levels, and it runs unchanged inside the sketch:</p>
<pre><code class="language-c">/* 0 = no button, 1..4 = button number; thresholds are the midpoints between neighbouring levels */
static int button_from_adc(int adc) {
    if (adc &lt; 46)  return 1;
    if (adc &lt; 139) return 2;
    if (adc &lt; 255) return 3;
    if (adc &lt; 675) return 4;
    return 0;
}</code></pre>
<p>The thresholds 46, 139, 255 and 675 are the midpoints of the pairs of levels (0 and 93, 93 and 184, 184 and 327, 327 and 1023). Now we test like a real firmware engineer: vary the resistors by ±5% (both the pull-up and the button resistor) in every combination:</p>
<div class="out">== Kiểm thử sai số: điện trở kéo lên và điện trở nút lệch +-5% (4 tổ hợp mỗi nút) ==
Số tổ hợp sai: 0 / 16</div>
<p>No combination is misclassified (0 out of 16), meaning the gaps between levels are wide enough for 5% tolerance resistors. But there is a situation users create very naturally: <strong>pressing two buttons at once</strong>. Two buttons make two resistors <em>in parallel</em>:</p>
<div class="out">== Bẫy: bấm hai nút cùng lúc = hai điện trở SONG SONG ==
nút 1 + nút 2 -&gt;     0.0 ohm -&gt; ADC   0 -&gt; đọc là nút 1
nút 2 + nút 3 -&gt;   687.5 ohm -&gt; ADC  65 -&gt; đọc là nút 2
nút 2 + nút 4 -&gt;   824.6 ohm -&gt; ADC  78 -&gt; đọc là nút 2
nút 3 + nút 4 -&gt;  1498.6 ohm -&gt; ADC 133 -&gt; đọc là nút 2</div>
<p>Pressing buttons 2 and 3 together gives 687.5 Ω and an ADC count of 65: the function reads "button 2", that is, <strong>it silently guesses wrong</strong>. This circuit only suits one press at a time; if simultaneous presses are needed, give each button its own pin or use a matrix keypad (IOT102 lesson 6.5).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a resistor-ladder button gives a wrong answer on simultaneous presses, and still needs debouncing.</strong> Two buttons in parallel give a resistance lying between other levels, and the firmware is fooled. Moreover, mechanical buttons still bounce (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">Already covered in IOT102 lesson 4.4</a>): while a button bounces the ADC may briefly read an in-between level. The right approach: read several times in a row and accept only when the readings agree on one button (lesson 8.2 on digital filtering).</p></div>

<h3>Run it step by step</h3>
<p>On a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>/<code>clang</code>) you can run all eight programs with the loop below, from the course root folder (each program writes its output to a <code>.txt</code> file; the outputs in this lesson were copied from those very files):</p>
<pre><code class="language-bash">cd chay/emb-1-3-noi-tiep-song-song
for f in 0*.c; do b=&#36;{f%.c}; cc -std=c11 -Wall -O2 -o $b $f -lm &amp;&amp; ./$b &gt; $b.txt 2&gt;&amp;1; done
cat 01-kirchhoff.txt 05-tai-lam-lech.txt</code></pre>
<p>Suggested order: run 01 to see KCL/KVL agree; 02 and 03 to see equivalent resistance; 04 and 05 to see the divider and loading; 06 and 07 are the battery meter; 08 is the button ladder. If you only have Windows and no C compiler yet, paste each program into an online C compiler, or go straight to the 🔌 section below; these calculations are plain arithmetic, so a copy in JavaScript on Node.js 22 would run too.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments, no hardware needed. <strong>Wokwi</strong> runs a new project without logging in (an account is needed only to save or share). If you want to follow your school lab, you can also rebuild these circuits in Tinkercad Circuits (a free Autodesk account, which you create yourself): <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>.</p>
<p><strong>A. Falstad — see the divider and the loading effect.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs immediately, no account). Use the <strong>Draw</strong> menu to add a DC source, two resistors and <strong>Ground</strong>:</p>
<table><thead><tr><th>Component</th><th>Value</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>DC source</td><td>5 V (right-click, Edit)</td><td>⇒</td><td>(+) to the top of R1; (−) to Ground</td></tr>
<tr><td>R1</td><td>10 kΩ</td><td>⇒</td><td>top end to (+), bottom end to the middle point</td></tr>
<tr><td>R2</td><td>10 kΩ</td><td>⇒</td><td>top end to the middle point, bottom end to Ground</td></tr>
<tr><td>R3 (load, added later)</td><td>10 kΩ</td><td>⇒</td><td>top end to the middle point, bottom end to Ground (in parallel with R2)</td></tr>
</tbody></table>
<p><strong>You will see:</strong> with the simulation running and no R3 yet, hover over R2: the voltage is about 2.5 V and the current about 0.25 mA, the same as R1's current (series). Add R3: the voltage across R2 and R3 (same two ends) falls to about 1.67 V, and the current through R1 rises (about 0.33 mA) and splits between R2 and R3. Then change R3 to 1 MΩ (almost no load): the voltage returns close to 2.5 V; change R3 to 1 kΩ: the voltage collapses. Compare with the table in section 5. One more try: set R2 to 4.7 kΩ and R1 to 10 kΩ with a 9 V source: the middle voltage is about 2.88 V (the "normal" line of <code>05-tai-lam-lech.txt</code>).</p>
<p><strong>B. Wokwi — read the middle point and measure a "battery" in firmware.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add two resistors (click the + button, choose Resistor, and edit the value in the properties panel) and wire them as in the table:</p>
<table><thead><tr><th>Component</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>5V</td><td>⇒</td><td>pin 1 of R1 (10 kΩ)</td></tr>
<tr><td>R1</td><td>pin 2</td><td>⇒</td><td>pin A0 of the UNO and pin 1 of R2 (4.7 kΩ)</td></tr>
<tr><td>R2</td><td>pin 2</td><td>⇒</td><td>GND of the UNO</td></tr>
</tbody></table>
<p>Delete the sample sketch, paste the code below into <code>sketch.ino</code> and press run (▶). The circuit uses the 5V pin itself as a "pretend battery" so you can test the <code>battery_mv()</code> function from section 7:</p>
<pre><code class="language-cpp">// Measure a "battery" voltage through a divider on A0 (R1 on top, R2 at the bottom)
const uint32_t R1_OHM = 10000;   // resistor connected to the supply
const uint32_t R2_OHM = 4700;    // resistor connected to GND

static uint32_t battery_mv(uint16_t adc) {
  uint32_t pin_mv = (uint32_t)adc * 5000UL / 1024UL;   // mV at pin A0
  return pin_mv * (R1_OHM + R2_OHM) / R2_OHM;          // multiply by the ratio
}

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);                            // 0..1023
  Serial.print("raw=");        Serial.print(raw);
  Serial.print("  pin_mV=");   Serial.print((uint32_t)raw * 5000UL / 1024UL);
  Serial.print("  nguon_mV="); Serial.println(battery_mv(raw));
  delay(1000);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is identical to the <code>battery_mv()</code> function of the demo <code>07-so-nguyen-adc.c</code> above.) <strong>You will see:</strong> the Serial window prints one line per second, with <code>raw</code> about 327, <code>pin_mV</code> about 1596 and <code>nguon_mV</code> about 4991 (close to 5000 because the "battery" is really the 5V pin; your numbers may differ by one or two units depending on the simulator). Try three things: (1) change R2 to 10 kΩ and <code>R2_OHM</code> to 10000: <code>raw</code> is about 512; (2) add one more 10 kΩ resistor from A0 to GND (in parallel with R2) without changing the code: <code>raw</code> falls and <code>nguon_mV</code> shows a lower number than 5000, wrongly, because the code does not know about the extra load, exactly the lesson of section 5; (3) unplug the A0 wire from the middle point: the readings jump around because the pin is "floating" (lesson 4.4).</p>
<p><strong>C. Wokwi — four buttons on one pin.</strong> A new Wokwi project as above, add four pushbuttons and three resistors. Wire:</p>
<table><thead><tr><th>Component</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>10 kΩ pull-up resistor</td><td>one end</td><td>⇒</td><td>5V of the UNO; the other end to A0</td></tr>
<tr><td>Button 1</td><td>one pin</td><td>⇒</td><td>A0; the other pin straight to GND</td></tr>
<tr><td>Button 2 + 1 kΩ resistor</td><td>button to A0; resistor in series with the button</td><td>⇒</td><td>the resistor's other end to GND</td></tr>
<tr><td>Button 3 + 2.2 kΩ resistor</td><td>as button 2</td><td>⇒</td><td>the resistor's other end to GND</td></tr>
<tr><td>Button 4 + 4.7 kΩ resistor</td><td>as button 2</td><td>⇒</td><td>the resistor's other end to GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Four buttons on one analog pin A0 (divider: 10k pull-up + one resistor per button)
static int button_from_adc(int adc) {      // 0 = no button, 1..4 = button number
  if (adc &lt; 46)  return 1;
  if (adc &lt; 139) return 2;
  if (adc &lt; 255) return 3;
  if (adc &lt; 675) return 4;
  return 0;
}

int lastButton = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);
  int b = button_from_adc(raw);
  if (b != lastButton) {                   // print only when the state changes
    Serial.print("raw="); Serial.print(raw);
    Serial.print("  nut="); Serial.println(b);
    lastButton = b;
  }
  delay(20);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; <code>button_from_adc()</code> is exactly the function of the demo <code>08-nut-thang.c</code> that ran for real above.) <strong>You will see:</strong> pressing button 1 prints <code>raw=0 nut=1</code>; button 2 prints <code>raw</code> about 93; button 3 about 184; button 4 about 327; releasing all gives 1023 and <code>nut=0</code>. Hold button 2 and also press button 3: <code>raw</code> is about 65 and the firmware still reports "nut=2": exactly the trap of section 8.</p>
<div class="callout warn"><strong>On a real board, take care:</strong> always check the largest voltage that could appear at the middle point (for instance when a resistor fails) before connecting it to an ADC pin; add a series resistor of a few kΩ as protection. <strong>Never connect a motor or relay straight to a microcontroller pin</strong> (lessons 3.4, 2.3), and never feed a 5 V signal into a 3.3 V pin.</div>

<h3>How it is done at a company</h3>
<p>Dividers appear on almost every real board, so there is a clear checking routine:</p>
<ul>
  <li><strong>Schematic review</strong>: for each divider the reviewer asks three questions: what is the resistance seen from the ADC pin (is it within the datasheet recommendation), what load is added to the middle point, and <em>what is the maximum voltage at the pin if one resistor opens or shorts</em> (as in the "when the divider itself fails" table). If it could exceed the absolute maximum, add a series resistor or a clamp diode.</li>
  <li><strong>Reading the datasheet</strong>: the microcontroller's ADC section states the recommended maximum source resistance, the sampling time, and the maximum voltage on a pin (Absolute Maximum Ratings). If the source must have a large resistance, use an op-amp buffer (lesson 3.6) or lengthen the sampling time.</li>
  <li><strong>Tolerance and calibration</strong>: measurement resistors are usually chosen at 1% tolerance or better, the worst-case error is computed as in demo 06, and each unit on the line is calibrated against a reference voltage (lesson 8.3).</li>
  <li><strong>Quiescent (standby) current budget</strong>: a battery device that must last months counts the divider's own draw (like the 0.61 mA in section 6), so it often has a MOSFET switch that turns the divider on only while measuring.</li>
  <li><strong>Testing the code</strong>: functions like <code>battery_mv()</code> and <code>button_from_adc()</code> are pure functions, unit-tested on a computer with a table of values (like demos 07 and 08) <em>before</em> flashing. Use explicitly sized integer types (<code>uint32_t</code>); coding standards such as <strong>MISRA C</strong> exist to avoid exactly the overflow and silent type conversions of section 7.</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"You must read a 12 V battery with a 3.3 V ADC. How do you choose R1 and R2?"</strong><br /><em>Short answer:</em> Choose the ratio <code>R2 ÷ (R1+R2)</code> below <code>3.3 ÷ Vmax</code>, where Vmax is the highest battery voltage you may meet (including while charging, higher than nominal); keep the source resistance below the datasheet's ADC recommendation but large enough not to drain the battery, use 1% resistors, and add a series/protection resistor for the case where a resistor fails. The winning point: mention both the source resistance and the self-drain current.</li>
  <li><strong>"Why not use a divider to power a 3.3 V sensor from 5 V?"</strong><br /><em>Short answer:</em> Because the output voltage depends on the load current: the heavier the load, the lower Vout falls (section 5: a 100 Ω load turns 2.5 V into 0.049 V), and the voltage only holds steady when almost no current is drawn. Powering needs a regulator.</li>
  <li><strong>"What is two 10 kΩ resistors in parallel, and why is it smaller than each one?"</strong><br /><em>Short answer:</em> 5 kΩ. Parallel adds another route for current at the same voltage, so the total current rises, which means the equivalent resistance falls. The formula is product over sum, or "N equal resistors give the value divided by N".</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all eight programs as in "Run it step by step". Open <code>05-tai-lam-lech.txt</code>: with a 100 kΩ load, what is Vout? Then recompute by hand: R2 // 100 kΩ and then the divider formula, and compare with the number the program printed.</li>
  <li>Open <code>06-do-pin.c</code>, change <code>R2</code> from 4700 to 6800 (keeping R1 = 10000) and run again. How does the maximum measurable battery voltage change? What does the "back-converted" column give for a 9.0 V battery?</li>
  <li>Open <code>08-nut-thang.c</code>, change button 3's resistor from 2200 to 3300 and <em>keep</em> the thresholds in <code>button_from_adc</code> unchanged. Run again: how many combinations does the tolerance test report wrong, and on which button? Which threshold needs to move?</li>
  <li>On Falstad (🔌 A) build the 10 kΩ/10 kΩ divider at 5 V, add the 10 kΩ load and read the voltage. On Wokwi (🔌 B) check that <code>raw</code> is about 327 with R1 = 10 kΩ, R2 = 4.7 kΩ.</li>
</ol>
<p><strong>Done when:</strong> (1) you read in <code>05-tai-lam-lech.txt</code> that the 100000 Ω load row has Vout 2.3810 V, and your hand calculation matches; (2) with R2 = 6800 Ω the program prints a ratio of 0.4048 and a maximum voltage of 12.35 V, and you can say why the maximum measurable voltage fell (a larger ratio makes the ADC hit its ceiling sooner); (3) program 08 after changing button 3 to 3300 Ω prints "Số tổ hợp sai: 1 / 16" (button 3 with the pull-up at −5% and the button at +5% gives ADC 273, above the 255 threshold), and you can say that the 255 threshold must move up; (4) Falstad shows about 1.67 V with the 10 kΩ load, and Wokwi prints <code>raw</code> about 327.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Series</span><span class="v">components joined in one path; the current is common and the voltage is shared</span></div>
  <div class="kv"><span class="k">Parallel</span><span class="v">branches sharing both ends; the voltage is common and the current is shared</span></div>
  <div class="kv"><span class="k">Kirchhoff's current law (KCL)</span><span class="v">at a node, the total current in equals the total current out</span></div>
  <div class="kv"><span class="k">Kirchhoff's voltage law (KVL)</span><span class="v">around a closed loop, the voltage rises and falls sum to 0</span></div>
  <div class="kv"><span class="k">Equivalent resistance</span><span class="v">one resistor standing in for a group: add in series, product over sum in parallel</span></div>
  <div class="kv"><span class="k">Voltage divider</span><span class="v">two resistors in series; Vout = Vin × R2 ÷ (R1 + R2)</span></div>
  <div class="kv"><span class="k">Load and loading effect</span><span class="v">something that draws current from the middle point makes Vout sag; recompute with R2 in parallel with the load</span></div>
  <div class="kv"><span class="k">Source impedance (source resistance)</span><span class="v">the resistance seen from the middle point is R1 // R2; the ATmega328P ADC wants a source of about 10 kΩ or less</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Series: common current, shared voltage, resistances add; parallel: common voltage, shared current, an equivalent resistance below even the smallest resistor.</li>
  <li>Kirchhoff's two laws are the circuit's bookkeeping: current into a node equals current out, voltages around a closed loop sum to 0; every formula in this lesson follows from them.</li>
  <li>The divider: <code>Vout = Vin × R2 ÷ (R1 + R2)</code>; used to read resistive sensors (choose Rf as the geometric mean of the two ends), to lower 5 V to 3.3 V, and to measure a battery.</li>
  <li>Connecting a load to the middle makes Vout sag (recompute with R2 in parallel with the load); a divider is for measuring, not for powering.</li>
  <li>Battery measuring: choose a ratio so the ADC does not hit its ceiling, keep the source resistance below 10 kΩ, remember the self-drain current and resistor error, and guard against a failed resistor pushing the pin beyond what it tolerates.</li>
  <li>In firmware, convert ADC counts to mV in integers in the right order (convert to mV first, scale after) and test on a computer with <code>uint32_t</code> to avoid silent overflow; many buttons on one pin is a divider, but simultaneous presses are misread.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">An illustrated tutorial on the divider formula, real examples and the limits when a load is attached.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/series-and-parallel-circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Series and Parallel Circuits</span><span class="lc-sub">Series and parallel circuits and equivalent resistance, with pictures for beginners.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (product page and datasheet)</span><span class="lc-sub">Find the ADC chapter (recommended source resistance) and the Absolute Maximum Ratings table, where the pin figures come from.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad — circuit simulator in the browser</span><span class="lc-sub">Build the divider and the load in 🔌 A; runs immediately, no login needed.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the sketches from 🔌 B and C and run them in the browser, no login needed.</span></span>
</a>
<p>Read next: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4 — power sources: batteries, USB, regulators and common ground</a> (power things properly instead of using a divider); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">lesson 1.5 — measuring safely</a> (a multimeter is also a small load); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">lesson 2.1 — resistors: colour codes, tolerance, power rating</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4 — logic levels and level shifting</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1 — the ADC in depth</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Điện từ số 0</span>
<h2>Nối tiếp thì điện áp bị chia, song song thì dòng điện bị chia: cầu chia áp biến một điện trở thành một con số vi điều khiển đọc được</h2>
<p class="lead">Nối hai linh kiện với nhau chỉ có hai kiểu: <strong>nối tiếp</strong> (một đường đi, xếp hàng) và <strong>song song</strong> (nhiều đường đi, chia nhánh). Từ hai kiểu đó và hai định luật của Kirchhoff, bạn tính được mọi mạch điện trở trong khoá này, rồi dựng <strong>cầu chia áp</strong>: mạch hai điện trở nhỏ xíu nhưng là cách mọi cảm biến điện trở, mạch hạ mức tín hiệu 5 V xuống 3,3 V và mạch đo pin bằng ADC hoạt động. Học xong, bạn tính được điện trở tương đương, tính được điện áp ở điểm giữa, biết khi nào <strong>tải làm lệch</strong> kết quả, và tự thiết kế mạch đo pin.</p>
<p>Ở IOT102 bạn đã làm đúng các phép tính này: nối tiếp, song song và chia áp với quang trở (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">Đã học ở IOT102 bài 3.3</a>; quang trở ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-quang-tro">bài 5.2</a>). Bài này <strong>đi sâu hơn một bậc</strong>: vì sao công thức đúng (bắt nguồn từ Kirchhoff), vì sao điện áp ở điểm giữa tụt khi bạn nối thêm thứ gì đó vào (tải làm lệch), vì sao chân ADC của chip kén điện trở của nguồn tín hiệu, cách đổi số ADC thành điện áp pin bằng số nguyên mà không bị tràn, và cách dồn bốn nút bấm vào một chân. Bạn không cần phần cứng: mọi phép tính chạy bằng C trên máy tính, cộng mạch nhỏ trên Falstad và Wokwi ở phần 🔌. Bạn cần hiểu <code>V = I × R</code> và <code>P = V × I</code> (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kirchhoff</span><span class="lz-d">Hai quy tắc kế toán: dòng không tự mất ở nút, điện áp đi vòng kín cộng lại bằng 0.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tương đương</span><span class="lz-d">Thay nhiều điện trở bằng một: cộng khi nối tiếp, nghịch đảo khi song song.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cầu chia áp</span><span class="lz-d">Vout = Vin × R2 ÷ (R1 + R2): hạ mức tín hiệu, đọc cảm biến.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tải làm lệch</span><span class="lz-d">Nối thêm thứ gì vào điểm giữa thì điểm giữa tụt; điện trở trong của cầu chia áp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đo pin</span><span class="lz-d">Thiết kế R1, R2, tính số ADC, sai số, dòng tự hút.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Trong chip</span><span class="lz-d">Chân ADC, thứ tự phép tính số nguyên, nhiều nút trên một chân.</span></div>
</div>

<h3>0. Hai cách nối: một đường hay nhiều đường</h3>
<p>Hãy quay lại bức tranh nước ở bài 1.1. Điện áp là chênh lệch độ cao mực nước, dòng điện là lượng nước chảy mỗi giây, điện trở là đoạn ống hẹp.</p>
<ul>
  <li><strong>Nối tiếp</strong> (series): hai đoạn ống hẹp nối liền nhau trên <em>một</em> đường. Mọi giọt nước phải đi qua cả hai, nên <strong>lưu lượng bằng nhau ở mọi chỗ</strong>. Tổng "độ cao" mà nước tụt xuống được chia cho hai đoạn: đoạn nào hẹp hơn thì làm nước tụt nhiều hơn.</li>
  <li><strong>Song song</strong> (parallel): hai ống đặt cạnh nhau, cùng nối từ bể trên xuống bể dưới. Cả hai ống thấy <strong>cùng độ chênh cao</strong>, nhưng nước tách làm hai dòng; ống rộng chở nhiều hơn. Thêm một ống nữa là thêm một lối đi, nên tổng lưu lượng <em>tăng</em>: điện trở tương đương <em>giảm</em>.</li>
</ul>
<p>Tình huống đời thật: <strong>ổ cắm trong nhà là song song</strong>. Mỗi thiết bị cắm vào cùng một điện áp của lưới, rút một cái thì cái khác vẫn chạy. Chuỗi đèn trang trí kiểu cũ thì <strong>nối tiếp</strong>: một bóng đứt là cả chuỗi tắt, vì chỉ có một đường cho dòng đi. Bảng dưới tóm tắt (và nhớ: điện lưới 220 V không tự đụng khi chưa có người hướng dẫn; ở đây ta chỉ tính toán và mô phỏng).</p>
<table><thead><tr><th></th><th>Nối tiếp</th><th>Song song</th></tr></thead><tbody>
<tr><td>Hình dáng</td><td>một đường, xếp hàng</td><td>nhiều nhánh, cùng hai đầu</td></tr>
<tr><td>Cái gì chung</td><td><strong>dòng</strong> bằng nhau</td><td><strong>điện áp</strong> bằng nhau</td></tr>
<tr><td>Cái gì chia</td><td>điện áp chia theo điện trở</td><td>dòng chia theo (nghịch đảo) điện trở</td></tr>
<tr><td>Điện trở tổng</td><td>cộng lại, lớn hơn mỗi cái</td><td>nhỏ hơn cả cái nhỏ nhất</td></tr>
<tr><td>Một linh kiện bị đứt</td><td>cả đường mất dòng</td><td>các nhánh còn lại vẫn chạy</td></tr>
<tr><td>Ví dụ trong kit</td><td>điện trở + LED trên một chân</td><td>nhiều LED chung một nguồn</td></tr>
</tbody></table>

<h3>1. Hai định luật Kirchhoff: kế toán của dòng điện</h3>
<p>Gustav Kirchhoff, nhà vật lý người Đức thế kỷ 19, phát biểu hai quy tắc. Bạn đã dùng cả hai mà chưa gọi tên; giờ ta gọi tên và kiểm bằng số.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">KCL — định luật dòng: tại một nút, dòng vào bằng dòng ra</div><div class="lz-nsub">"Nút" (node) là chỗ nhiều dây gặp nhau. Điện tích không tự sinh ra hay biến mất, nên dòng chảy vào nút phải bằng dòng chảy ra. Như một ngã ba ống nước: lượng nước vào ngã ba bằng tổng lượng nước ra hai nhánh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">KVL — định luật áp: đi một vòng kín, tổng điện áp bằng 0</div><div class="lz-nsub">Đi vòng quanh một vòng kín của mạch: lên bao nhiêu (nguồn) thì xuống đúng bấy nhiêu (các linh kiện). Như leo núi rồi về chỗ cũ: tổng độ cao lên và xuống bằng 0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hệ quả</div><div class="lz-nsub">Từ KCL ra "song song: dòng cộng lại"; từ KVL ra "nối tiếp: áp cộng lại". Mọi công thức nối tiếp, song song và chia áp của bài này đều suy ra từ hai quy tắc này cộng với V = I × R.</div></div></div>
</div>
<p>Kiểm bằng một mạch nhỏ: nguồn 5 V nối qua R1 = 1000 Ω tới nút A; từ nút A có hai nhánh xuống đất, R2 = 2200 Ω và R3 = 3300 Ω. Chương trình <code>01-kirchhoff.c</code> tính theo hướng "gộp điện trở" rồi <em>kiểm lại</em> hai định luật; các sai lệch cỡ <code>e-16</code> chỉ là sai số làm tròn của số thực trên máy:</p>
<div class="out">== Mạch: 5.0 V -&gt; R1 = 1000 ohm -&gt; nút A; A -&gt; R2 = 2200 ohm -&gt; GND; A -&gt; R3 = 3300 ohm -&gt; GND ==
Rsong song(R2,R3) = 1320.0 ohm, điện trở tương đương toàn mạch = 2320.0 ohm
Dòng từ nguồn I1 = 2.1552 mA
Điện áp nút A    = 2.8448 V
Dòng nhánh R2    = 1.2931 mA, dòng nhánh R3 = 0.8621 mA

== Định luật dòng Kirchhoff (KCL) tại nút A: dòng vào = dòng ra ==
dòng vào nút A  = 2.1552 mA (từ R1)
dòng ra nút A   = 1.2931 + 0.8621 = 2.1552 mA
sai lệch (vào - ra) = 0.00e+00 A

== Định luật áp Kirchhoff (KVL): đi vòng kín, tổng điện áp = 0 ==
Vòng 1 (nguồn -&gt; R1 -&gt; R2 -&gt; về nguồn): 5.0000 - 2.1552 - 2.8448 = 4.44e-16 V
Vòng 2 (A -&gt; R2 -&gt; GND -&gt; R3 -&gt; A):      2.8448 - 2.8448 = 0.00e+00 V

== Cách giải khác: dùng KCL viết thẳng cho nút A ==
(Vs - VA)/R1 = VA/R2 + VA/R3  =&gt;  VA = (Vs/R1) / (1/R1 + 1/R2 + 1/R3)
VA (giải bằng KCL) = 2.8448 V, khớp với cách ở trên: có</div>
<p>Đọc kết quả: dòng I1 chảy vào nút A bằng đúng tổng hai dòng nhánh (1,2931 + 0,8621 = 2,1552 mA), đó là KCL. Ở KVL, đi vòng nguồn → R1 → R2 → về nguồn, điện áp "lên" 5 V và "xuống" 2,1552 + 2,8448 = 5 V. Dòng điện qua R2 lớn hơn qua R3 vì R2 nhỏ hơn; áp trên hai nhánh bằng nhau (cùng hai đầu), đúng như "song song thì chung áp". Chương trình còn giải nút A theo một cách khác, viết thẳng KCL cho nút A: <code>(Vs − VA)/R1 = VA/R2 + VA/R3</code>. Hai cách ra cùng đáp số 2,8448 V, nên ta tin cả hai.</p>
<div class="callout ok"><strong>Mẹo nghề:</strong> khi gặp mạch lạ, hãy <strong>đánh dấu các nút</strong>, viết "dòng vào = dòng ra" cho từng nút, và "tổng áp quanh vòng = 0" cho từng vòng. Đó là cách người ta giải mạch trên giấy, và cũng là cách trình mô phỏng như Falstad tính cho bạn.</div>

<h3>2. Điện trở tương đương: thay cả nhóm bằng một điện trở</h3>
<p>"Điện trở tương đương" (equivalent resistance) là một điện trở duy nhất mà nguồn <em>không phân biệt được</em> với cả nhóm: cùng áp thì cùng dòng. Hai công thức:</p>
<pre><code class="language-c">static double ser(double a, double b) { return a + b; }          /* nối tiếp: cộng */
static double par(double a, double b) { return a * b / (a + b); } /* song song: tích chia tổng */</code></pre>
<p>Vì sao song song lại "tích chia tổng"? Từ KCL: dòng tổng bằng tổng dòng nhánh, <code>V/R = V/R1 + V/R2</code>, chia hai vế cho V được <code>1/R = 1/R1 + 1/R2</code>. Với hai điện trở, đổi dạng ra <code>R = R1×R2 ÷ (R1+R2)</code>. Với nhiều hơn hai điện trở thì cộng các nghịch đảo. Chạy <code>02-tuong-duong.c</code>:</p>
<div class="out">== Điện trở tương đương ==
220 + 330 nối tiếp   = 550.0 ohm
220 // 220 song song = 110.0 ohm
1000 // 100          = 90.909 ohm (nhỏ hơn cả 100)

N điện trở 10000 ohm song song:
N = 1 -&gt; 10000.0 ohm
N = 2 -&gt; 5000.0 ohm
N = 3 -&gt; 3333.3 ohm
N = 4 -&gt; 2500.0 ohm
N = 5 -&gt; 2000.0 ohm</div>
<p>Hai điều đáng nhớ. Một: <strong>song song luôn nhỏ hơn cả điện trở nhỏ nhất</strong> (1000 Ω song song 100 Ω ra 90,9 Ω, nhỏ hơn 100 Ω) vì bạn chỉ thêm đường đi. Hai: mẹo nhẩm cho hai điện trở <em>bằng nhau</em>: song song ra đúng một nửa, N cái bằng nhau ra giá trị chia N (như bảng N = 1..5 ở trên).</p>
<p>Nối tiếp và song song cho kết quả khác hẳn với cùng hai điện trở 220 Ω và 330 Ω khi đặt vào 5 V:</p>
<div class="out">== Nối tiếp: chung dòng, áp chia; 5.0 V qua 220 và 330 ohm ==
I = 9.091 mA | áp trên 220 = 2.000 V | áp trên 330 = 3.000 V | tổng = 5.000 V

== Song song: chung áp, dòng chia; 5.0 V trên 220 và 330 ohm ==
dòng nhánh 220 = 22.727 mA | dòng nhánh 330 = 15.152 mA | dòng tổng = 37.879 mA
kiểm: 5.0 / (220 // 330) = 37.879 mA</div>
<p>Nối tiếp: dòng chung 9,091 mA, hai điện trở chia 5 V thành 2 V và 3 V; điện trở lớn hơn "ăn" nhiều áp hơn. Song song: áp chung 5 V, dòng chia 22,727 và 15,152 mA, nguồn phải cấp tổng 37,879 mA, gấp gần bốn lần dòng nối tiếp. Đây là lý do một chân Arduino nuôi nhiều nhánh song song dễ quá tải:</p>
<div class="out">== Ba LED chung một chân (IOT102 bài 3.3), mỗi nhánh 220 ohm, LED sụt ~2.0 V, chân 5.0 V ==
mỗi nhánh 13.64 mA, ba nhánh song song = 40.91 mA đi ra từ MỘT chân</div>
<p>Ở IOT102 bài 3.3 bạn đã thấy giới hạn khuyến nghị 20 mA mỗi chân; ba nhánh LED mỗi nhánh 13,64 mA <em>cộng lại</em> thành 40,91 mA đi ra từ <em>một</em> chân, vượt xa. (Datasheet ATmega328P ghi 40 mA là mức tuyệt đối tối đa của một chân; chạy ở mức đó là tự hại chip.) Cách sửa: mỗi LED một chân với điện trở riêng, hoặc để một transistor đóng ngắt (chương 3).</p>
<p>Tình huống "nếu… thì sao" với ba bóng 100 Ω trên nguồn 6 V:</p>
<div class="out">== Ba bóng 100 ohm trên nguồn 6.0 V: nối tiếp và song song, rồi một bóng bị đứt / chập ==
Nối tiếp, đủ ba bóng : dòng 20.0 mA, mỗi bóng nhận 2.00 V
Nối tiếp, một bóng đứt: dòng 0.0 mA, cả ba tối
Nối tiếp, một bóng chập: dòng 30.0 mA, hai bóng còn lại nhận 3.00 V mỗi bóng
Song song, đủ ba bóng : mỗi bóng 60.0 mA ở 6.00 V, nguồn cấp 180.0 mA
Song song, một bóng đứt: hai bóng còn lại vẫn 60.0 mA ở 6.00 V, nguồn cấp 120.0 mA
Song song, một bóng chập: điện trở nhánh = 0 -&gt; dòng lý thuyết vô hạn, nguồn/dây quá tải (xem bài 1.2)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bóng chập trong chuỗi nối tiếp làm các bóng còn lại sáng hơn mức an toàn.</strong> Ở output trên, một bóng chập khiến hai bóng còn lại nhận 3,00 V thay vì 2,00 V, dòng tăng từ 20 lên 30 mA. Với LED, "chập một con" trong chuỗi nối tiếp có thể kéo theo các con còn lại cháy dần. Và với nhánh song song, <em>một nhánh chập</em> (điện trở bằng 0) kéo dòng cực lớn từ nguồn: ngắn mạch. Vì vậy mạch thật có điện trở hạn dòng, cầu chì hoặc giới hạn dòng của nguồn.</p></div>

<h3>3. Ghép điện trở để ra giá trị mình cần</h3>
<p>Bộ kit không có đủ mọi giá trị. Người làm mạch hay <strong>ghép hai điện trở</strong> để ra giá trị gần với giá trị cần. Chương trình <code>03-ghep-gia-tri.c</code> thử mọi cặp (nối tiếp hoặc song song) trong một bộ giả định tám giá trị và in cách ghép gần nhất:</p>
<div class="out">== Bộ điện trở giả định: 100, 220, 330, 470, 1000, 2200, 4700, 10000 ohm ==
Mục tiêu | cách ghép gần nhất (+ nối tiếp, // song song) | kết quả   | lệch
     150 | 220 // 470   |     149.9 |   0.1%
     680 | 1000 // 2200 |     687.5 |   1.1%
    1500 | 2200 // 4700 |    1498.6 |   0.1%
    3000 | 4700 // 10000 |    3197.3 |   6.6%
    5000 | 10000 // 10000 |    5000.0 |   0.0%
    7500 | 2200 + 4700  |    6900.0 |   8.0%</div>
<p>Hai hàng đầu và 5000 Ω (hai con 10 kΩ song song, đúng mẹo "một nửa") ghép rất tốt; 3000 và 7500 Ω thì lệch tới 6,6% và 8%, nên ghép hai con không phải lúc nào cũng đủ, khi đó thêm con thứ ba hoặc chọn từ dãy giá trị chuẩn mịn hơn (bài 2.1). Một mẹo thực tế khác: <strong>ghép song song hai điện trở để chia công suất</strong> (mỗi con chịu một nửa nhiệt), nhớ lại bài 1.2.</p>

<h3>4. Cầu chia áp: công thức, và vì sao nó đúng</h3>
<p>Hai điện trở nối tiếp giữa nguồn Vin và đất. Điểm nối ở giữa gọi là <strong>điểm giữa</strong> (hay đầu ra Vout). Suy ra công thức chỉ bằng hai bước, dùng đúng những gì vừa học:</p>
<ol>
  <li>Nối tiếp nên dòng chung: <code>I = Vin ÷ (R1 + R2)</code>.</li>
  <li>Áp ở điểm giữa là áp trên R2: <code>Vout = I × R2 = Vin × R2 ÷ (R1 + R2)</code>.</li>
</ol>
<p>Nghĩa là <strong>Vout bằng Vin nhân với tỉ lệ R2 ÷ (R1 + R2)</strong>, luôn nằm giữa 0 và Vin. Hình dung: hai bậc thang nối tiếp, điện trở lớn là bậc cao; bậc nào cao hơn thì chiếm phần lớn tổng độ cao. Công thức viết bằng hàm C ngắn gọn:</p>
<pre><code class="language-c">static double vout(double vin, double r1, double r2) { return vin * r2 / (r1 + r2); }</code></pre>
<p>Chạy <code>04-chia-ap.c</code>: cố định R1 = 10 kΩ ở trên, đổi R2 ở dưới (nối đất):</p>
<div class="out">== Cầu chia áp: Vin = 5.0 V, R1 (trên) = 10000 ohm, thay đổi R2 (dưới, nối GND) ==
R2 (ohm) | Vout (V) | Vout / Vin
       0 |   0.0000 | 0.0000  (R2 chập: ra 0 V)
    1000 |   0.4545 | 0.0909
    4700 |   1.5986 | 0.3197
   10000 |   2.5000 | 0.5000
   47000 |   4.1228 | 0.8246
  100000 |   4.5455 | 0.9091
    hở |   5.0000 | 1.0000  (R2 đứt/hở: ra bằng Vin)</div>
<p>Đọc bảng: R2 = 10 kΩ bằng R1 thì Vout đúng bằng một nửa Vin; R2 càng lớn thì Vout càng gần Vin; hai hàng cực đoan là hai kiểu hỏng quen thuộc: R2 chập thì ra 0 V, R2 đứt (hở) thì ra bằng Vin. Lưu hai hàng này, mục 5 sẽ dùng.</p>
<div class="callout ok">Nhớ nhanh: <strong>"Vout nằm càng gần đầu nào thì điện trở bên đầu đó càng NHỎ"</strong>. Vout gần Vin khi R2 lớn hơn R1 (R1 nhỏ nghĩa là điểm giữa gần nguồn); Vout gần 0 khi R2 nhỏ hơn R1.</div>

<h3>4a. Dùng 1: hạ mức tín hiệu 5 V xuống 3,3 V</h3>
<p>Nhiều chip chạy 3,3 V (ESP32 là ví dụ) trong khi Arduino UNO nói chuyện bằng 5 V. Nếu nối thẳng chân TX 5 V của UNO vào chân RX của ESP32, bạn đưa điện áp cao hơn mức chân đó chịu được (bài 4.4 nói kỹ về mức logic). Cách đơn giản cho tín hiệu <em>một chiều</em> từ 5 V xuống 3,3 V là cầu chia áp tỉ lệ 2:3 (R1 = 1 kΩ trên, R2 = 2 kΩ dưới):</p>
<div class="out">== Hạ tín hiệu 5.0 V xuống mức chân 3.3 V ==
R1 = 1000, R2 = 2000   -&gt; 3.333 V
R1 = 10000, R2 = 20000 -&gt; 3.333 V (cùng tỉ lệ, dòng nhỏ hơn mười lần: 0.167 mA so với 1.667 mA)</div>
<p>Ra 3,333 V, dùng được. Hai bộ giá trị cho cùng tỉ lệ nhưng bộ 10 kΩ/20 kΩ chỉ tốn 0,167 mA, nhỏ hơn mười lần so với 1,667 mA của bộ 1 kΩ/2 kΩ. Nhưng bộ lớn hơn thì chậm hơn với tín hiệu nhanh (bài 2.2 dạy hằng số thời gian RC: điện trở lớn cộng với tụ nhỏ của mạch làm mép tín hiệu bị tròn), nên ở tốc độ cao dùng điện trở nhỏ hoặc mạch chuyển mức chuyên dụng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng cầu chia áp để NÂNG mức 3,3 V lên 5 V, hoặc cho tín hiệu hai chiều.</strong> Cầu chia áp chỉ <em>hạ</em> được điện áp và chỉ hợp cho tín hiệu đi một hướng. Bus hai chiều như I2C cần mạch chuyển mức đúng nghĩa (bài 4.4 và chương 10). Đừng "thử cho biết" trên chân ESP32 thật: chân của nó không chịu được 5 V.</p></div>

<h3>4b. Dùng 2: biến điện trở của cảm biến thành điện áp</h3>
<p>Vi điều khiển chỉ đo được <strong>điện áp</strong>, không đo trực tiếp điện trở. Nhiều cảm biến lại thay đổi <em>điện trở</em> (quang trở LDR, nhiệt điện trở thermistor, nút bấm, biến trở). Giải pháp: ghép chúng trong một cầu chia áp, điện trở đổi thì Vout đổi. Câu hỏi thiết kế: chọn điện trở cố định Rf bao nhiêu? Giả sử quang trở thay đổi từ 1 kΩ (sáng) tới 100 kΩ (tối), đặt LDR ở trên và Rf ở dưới, ADC 10 bit ở 5 V:</p>
<div class="out">== Cảm biến quang trở (LDR) 1000..100000 ohm, nối LDR trên, điện trở cố định Rf dưới, Vin = 5.0 V ==
Rf (ohm) | ADC sáng (1k) | ADC tối (100k) | khoảng chênh
    1000 |           512 |             10 |          502
    3300 |           785 |             32 |          753
   10000 |           930 |             93 |          837
   33000 |           993 |            254 |          739
  100000 |          1013 |            512 |          501
Rf tối ưu về lý thuyết = căn(1000 x 100000) = 10000.0 ohm</div>
<p>Khoảng chênh lớn nhất ở Rf = 10 kΩ (837 mức), nhỏ hơn rõ rệt ở hai đầu (502 mức ở 1 kΩ và 100 kΩ). Không phải trùng hợp: có thể chứng minh khoảng chênh lớn nhất khi <code>Rf = √(R_min × R_max)</code>, tức trung bình nhân của hai đầu: √(1000 × 100000) = 10 kΩ. Đây là lý do vì sao "10 kΩ" xuất hiện khắp nơi trong lab IOT102: với quang trở cỡ kΩ tới trăm kΩ, nó ở gần trung bình nhân. Mẹo: biết khoảng thay đổi điện trở của cảm biến (đọc datasheet) rồi lấy trung bình nhân.</p>
<h4>Biến trở: cầu chia áp bạn đã có sẵn</h4>
<p>Biến trở ba chân (núm xoay chỉnh âm lượng) chính là một cầu chia áp có con trượt. Hai chân ngoài là hai đầu của một dải điện trở (giả sử tổng 10 kΩ): nối một chân vào 5 V, chân kia vào GND. Chân giữa là <strong>con trượt</strong> (wiper), và nó chính là Vout. Xoay núm thì con trượt chạy dọc dải: R1 (từ con trượt tới 5 V) tăng còn R2 (từ con trượt tới GND) giảm, luôn có R1 + R2 = 10 kΩ. Ở giữa hành trình R1 = R2 = 5 kΩ nên Vout = 2,5 V; về một đầu Vout = 0 V, về đầu kia 5 V. Nối con trượt vào chân ADC thì <code>analogRead</code> trả về 0 đến 1023 khi bạn xoay núm.</p>
<h4>Nửa còn lại của cặp: chia dòng</h4>
<p>Điện trở nối tiếp chia <em>điện áp</em>; hai nhánh song song chia <em>dòng điện</em>. Với dòng tổng I vào hai nhánh R1 và R2 (cùng một điện áp), dòng nhánh 1 là <code>I1 = I × R2 ÷ (R1 + R2)</code>, nhánh 2 là <code>I2 = I × R1 ÷ (R1 + R2)</code>. Chú ý chéo nhau: <strong>điện trở nhỏ hơn nhận phần dòng lớn hơn</strong>, vì đó là đường dễ đi hơn. Kiểm với demo 02 (5 V trên 220 Ω song song 330 Ω, dòng tổng 37,879 mA): <code>I1 = 37,879 × 330 ÷ 550 = 22,727 mA</code> qua nhánh 220 Ω và <code>I2 = 37,879 × 220 ÷ 550 = 15,152 mA</code> qua nhánh 330 Ω, đúng với output của demo.</p>

<h3>5. Tải làm lệch: điểm giữa không còn là con số bạn tính</h3>
<p>Công thức chia áp có một điều kiện ngầm: <strong>không có gì lấy dòng ra từ điểm giữa</strong>. Khi bạn nối thêm một thứ (ADC, LED, một mạch khác) vào điểm giữa, nó trở thành một điện trở <em>song song với R2</em>, làm R2 hiệu dụng nhỏ đi và Vout tụt. Nối "tải" (load) là nối thứ tiêu thụ điện vào mạch. Chạy <code>05-tai-lam-lech.c</code> với cầu 10 kΩ/10 kΩ ở 5 V:</p>
<div class="out">== Cầu chia áp 10000/10000 ở 5.0 V, có tải nối song song với R2 ==
Không tải: Vout = 2.5000 V
Tải (ohm) | R2 // tải (ohm) | Vout (V) | lệch so với không tải
  1000000 |          9901.0 |   2.4876 |   0.01 V
   100000 |          9090.9 |   2.3810 |   0.12 V
    10000 |          5000.0 |   1.6667 |   0.83 V
     1000 |           909.1 |   0.4167 |   2.08 V
(tải càng nhỏ so với R2, Vout càng sụp)</div>
<p>Không tải thì 2,5 V; tải 1 MΩ chỉ làm lệch 0,01 V; tải 100 kΩ lệch 0,12 V; tải 10 kΩ (bằng R2) làm tụt tới 1,67 V; tải 1 kΩ làm sập xuống 0,42 V. <strong>Quy tắc ngón tay cái: tải nên lớn hơn R2 cỡ mười lần trở lên</strong> thì sai lệch còn nhỏ; muốn chính xác hơn thì tính lại với R2 song song tải.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Không tải</div><div class="lz-nsub">Vout = Vin × R2 ÷ (R1 + R2) = 2,5 V với 10 kΩ/10 kΩ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có tải RL nối từ điểm giữa xuống đất</div><div class="lz-nsub">RL song song với R2 ⇒ R2' = R2 // RL, nhỏ hơn R2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tính lại bằng chính công thức đó</div><div class="lz-nsub">Vout' = Vin × R2' ÷ (R1 + R2'). R2' nhỏ hơn thì Vout' nhỏ hơn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cách giữ Vout đúng</div><div class="lz-nsub">Dùng R1, R2 nhỏ hơn nhiều so với tải, hoặc thêm một "bộ đệm" (op-amp, bài 3.6) tách tải ra khỏi cầu chia áp.</div></div></div>
</div>
<h4>Điện trở trong của cầu chia áp (hay "nhìn từ điểm giữa")</h4>
<p>Có một cách nhìn gọn: từ điểm giữa nhìn vào, cầu chia áp hoạt động như <strong>một nguồn điện nhỏ</strong> có điện áp bằng Vout không tải, kèm một <strong>điện trở trong</strong> bằng <code>R1 // R2</code> (khi hai điện trở cùng nối vào hai đầu cố định). Tải nối vào nguồn nhỏ này tạo một cầu chia áp thứ hai: <code>Vout' = Vout × RL ÷ (RL + R1//R2)</code>. Kiểm lại với 10 kΩ/10 kΩ và tải 10 kΩ: <code>2,5 × 10 ÷ (10 + 5) = 1,667 V</code>, đúng hàng thứ ba của bảng trên. (Tên gọi chuẩn của cách nhìn này là "tương đương Thévenin"; bạn không cần thuộc, chỉ cần nhớ "điện trở trong càng nhỏ thì càng chịu tải tốt".)</p>
<p>Điều này quyết định chuyện chân ADC của chip. Datasheet ATmega328P ghi ADC được tối ưu cho tín hiệu có điện trở nguồn cỡ 10 kΩ hoặc nhỏ hơn. Với các cầu chia áp:</p>
<div class="out">== Điện trở trong của cầu chia áp (nhìn từ điểm giữa) = R1 // R2; chân ADC ATmega328P cần nguồn tín hiệu cỡ 10 kohm hoặc nhỏ hơn ==
R1 = R2 =   1000 -&gt; Rtrong =   500.0 ohm -&gt; trong khuyến nghị
R1 = R2 =   4700 -&gt; Rtrong =  2350.0 ohm -&gt; trong khuyến nghị
R1 = R2 =  10000 -&gt; Rtrong =  5000.0 ohm -&gt; trong khuyến nghị
R1 = R2 =  47000 -&gt; Rtrong = 23500.0 ohm -&gt; VƯỢT 10 kohm
R1 = R2 = 100000 -&gt; Rtrong = 50000.0 ohm -&gt; VƯỢT 10 kohm</div>
<p>Cầu 47 kΩ/47 kΩ trở lên đã vượt khuyến nghị. Lý do nằm trong chip (mục 7): ADC phải sạc một tụ nhỏ qua chính điện trở nguồn của bạn trong khoảng thời gian rất ngắn; điện trở trong lớn thì sạc không đủ và số đọc sai. Tiếp theo là một thử nghiệm đáng nhớ: dùng cầu chia áp 10 kΩ/10 kΩ để "cấp nguồn" cho một tải 100 Ω (giả sử một động cơ nhỏ):</p>
<div class="out">== Dùng cầu chia áp để CẤP NGUỒN cho tải 100 ohm (giả định động cơ nhỏ), nguồn 5.0 V ==
Vout không tải = 2.500 V, có tải 100 ohm = 0.0490 V, dòng tải = 0.490 mA, công suất tải = 0.0240 mW</div>
<p>Từ 2,5 V không tải xuống còn 0,049 V, dòng tải chỉ 0,49 mA: động cơ không quay nổi. Vì thế <strong>cầu chia áp dùng để đo, không dùng để cấp nguồn</strong>. Muốn cấp nguồn 3,3 V thì dùng ổn áp (bài 1.4); muốn đóng ngắt tải lớn thì dùng transistor/MOSFET (chương 3) hoặc relay (bài 2.3); và tuyệt đối không nối thẳng động cơ vào chân vi điều khiển.</p>
<h4>Khi chính cầu chia áp hỏng</h4>
<p>Đây là điều ít người nghĩ tới nhưng làm cháy chân ADC thật: chuyện gì xảy ra nếu một điện trở của cầu chia áp đo pin 9 V bị đứt hoặc chập?</p>
<div class="out">== Các kiểu hỏng của cầu chia áp đo pin 9.0 V (R1 = 10000 trên, R2 = 4700 dưới) ==
Bình thường : Vout = 2.878 V
R2 bị đứt   : Vout = 9.000 V (gần bằng Vin: vượt xa 5 V mà chân ADC chịu được)
R1 bị đứt   : Vout = 0.000 V
R2 bị chập  : Vout = 0.000 V
R1 bị chập  : Vout = 9.000 V (cũng vượt 5 V)</div>
<p>Nếu R2 (điện trở dưới) bị đứt, điểm giữa nối thẳng tới pin qua R1 và Vout lên gần 9 V, vượt xa 5 V mà chân ADC chịu được. Datasheet ATmega328P ghi mức tuyệt đối tối đa của chân là khoảng VCC + 0,5 V; vượt thì các diode bảo vệ trong chip dẫn dòng, và chip có thể hỏng về lâu dài. Cách phòng: đặt thêm một <strong>điện trở nối tiếp</strong> vài kΩ giữa điểm giữa và chân ADC để hạn dòng qua diode bảo vệ, hoặc diode kẹp (bài 2.4, 3.2). Đó là kiểu suy nghĩ "chuyện gì xảy ra nếu linh kiện này hỏng" mà bài "Ở công ty làm thế nào" bên dưới sẽ nhắc lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối thêm tải vào cầu chia áp rồi vẫn tin công thức cũ.</strong> Bạn tính được 2,5 V trên giấy, rồi gắn thêm LED, relay hay mạch thứ hai vào điểm giữa, đo lại thì 1,67 V và nghĩ "chip lỗi". Mỗi lần thêm gì vào điểm giữa, hãy tính lại với R2 song song tải. Cách thật sự an toàn: đưa điểm giữa vào một <em>đầu vào</em> có điện trở rất lớn (chân ADC với nguồn đủ nhỏ) và không nối gì khác.</p></div>

<h3>6. Đo pin bằng cầu chia áp</h3>
<p>Vấn đề: ADC của UNO đo được từ 0 đến 5 V (điện áp tham chiếu mặc định là chính nguồn 5 V của board; bài 8.1 bàn kỹ hơn), mà pin 9 V cao hơn nhiều. Đưa thẳng 9 V vào chân là hỏng. Giải pháp là cầu chia áp hạ pin xuống dưới 5 V. Quy trình thiết kế:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Điện áp pin tối đa</span><span class="lz-d">Pin 9 V mới có thể cao hơn 9 V một chút; chọn mức tối đa dư, ví dụ 12 V.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tỉ lệ chia</span><span class="lz-d">R2 ÷ (R1 + R2) nhỏ hơn 5 V ÷ Vmax để ADC không chạm trần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn R1, R2</span><span class="lz-d">Cỡ kΩ: điện trở trong dưới 10 kΩ nhưng không quá nhỏ để khỏi hút pin.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi ngược</span><span class="lz-d">Vpin = (số ADC × 5 ÷ 1024) × (R1 + R2) ÷ R2.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm sai số và an toàn</span><span class="lz-d">Dung sai điện trở, dòng tự hút, điều gì xảy ra nếu một điện trở hỏng.</span></div>
</div>
<p><code>06-do-pin.c</code> thử thiết kế R1 = 10 kΩ, R2 = 4,7 kΩ (đều có trong kit):</p>
<div class="out">== Thiết kế: R1 = 10000 ohm (trên), R2 = 4700 ohm (dưới), Vref = 5.0 V ==
Tỉ lệ chia = 0.3197, Vin tối đa để ADC không chạm trần = 15.64 V
Mỗi bước ADC tương ứng 15.27 mV ở đầu pin</div>
<p>Tỉ lệ 0,3197 cho phép đo tới 15,64 V lý thuyết, đủ cho mức 12 V đã chọn. Mỗi bước ADC tương ứng 15,27 mV ở đầu pin, nên không thể phân biệt điện áp pin chênh nhau dưới cỡ 15 mV. Bảng dưới là ví dụ với các điện áp pin <em>giả định</em> (không phải số đo của một loại pin cụ thể):</p>
<div class="out">== Pin 9 V ở các trạng thái giả định: điện áp -&gt; áp ở chân ADC -&gt; số ADC -&gt; đọc ngược ==
Vpin (V) | V chân A0 (V) | ADC | đọc ngược (V)
     9.6 |        3.0694 | 628 | 9.591
     9.0 |        2.8776 | 589 | 8.995
     8.0 |        2.5578 | 523 | 7.987
     7.0 |        2.2381 | 458 | 6.994
     6.0 |        1.9184 | 392 | 5.987</div>
<p>Số ADC đọc về (cột 3) đổi ngược ra đúng điện áp pin tới vài mV (9,0 V ra 8,995 V). Chênh lệch nhỏ đến từ phép làm tròn xuống của số nguyên ADC. Còn hai chuyện thực tế nữa: sai số của điện trở và dòng tự hút của chính cầu chia áp.</p>
<div class="out">== Sai số do điện trở sai số ±1%, pin thật 9.000 V, đọc ngược bằng giá trị danh định ==
Đọc ngược trong khoảng 8.8780 V .. 9.1229 V (chưa tính sai số ADC và Vref)
</div>
<p>Với giả định điện trở sai số ±1% (cả hai theo hướng xấu nhất), đọc ngược lệch trong khoảng 8,878 V đến 9,123 V quanh 9,000 V, nghĩa là cỡ ±0,12 V, nhiều hơn hẳn 15 mV của bước ADC. Kết luận: sai số điện trở thường lớn hơn độ phân giải ADC, nên muốn đo chính xác thì chọn điện trở sai số nhỏ và <strong>hiệu chuẩn</strong> bằng đồng hồ vạn năng (bài 8.3).</p>
<div class="out">R1 =   10000, R2 =   4700 -&gt; dòng 0.6122 mA -&gt; hết pin sau 817 giờ (34 ngày) nếu chỉ có cầu chia
R1 =  100000, R2 =  47000 -&gt; dòng 0.0612 mA -&gt; hết pin sau 8167 giờ (340 ngày) nếu chỉ có cầu chia
R1 = 1000000, R2 = 470000 -&gt; dòng 0.0061 mA -&gt; hết pin sau 81667 giờ (3403 ngày) nếu chỉ có cầu chia</div>
<p>Cầu chia áp nối thẳng vào pin và <em>hút dòng liên tục</em>. Với 10 kΩ + 4,7 kΩ, giả định pin 9 V dung lượng 500 mAh, riêng cầu chia áp đã hết pin sau khoảng 34 ngày, chưa kể mạch chính. Dùng điện trở lớn hơn thì tiết kiệm hơn nhưng điện trở trong vượt 10 kΩ (mục 5), nên thiết bị chạy pin lâu (vài tháng tới vài năm) dùng cách khác: đóng ngắt cầu chia áp bằng một MOSFET chỉ khi đo (bài 3.4), hoặc thêm tụ nhỏ ở chân ADC (bài 2.2) để dùng điện trở lớn. Đây là lý do vì sao thiết kế nguồn cho thiết bị IoT chạy pin là cả một ngành riêng (bài 1.4, chương 7).</p>
<div class="callout danger"><strong>An toàn:</strong> cầu chia áp ở đây dành cho pin và nguồn thấp áp. <strong>Không tự chế cầu chia áp để đo điện lưới 220 V</strong>: một điện trở đứt hay cầu bị chạm là điện lưới tới thẳng tay bạn hoặc chip của bạn; muốn đo điện lưới thì dùng module cách ly chuyên dụng khi đã có người hướng dẫn, hoặc chỉ mô phỏng. Với pin Li-ion/LiPo: đừng để hai cực chạm nhau, đừng nối ngược cực, dùng pin có mạch bảo vệ. Còn tĩnh điện: chạm vật kim loại nối đất trước khi cầm chip thật.</div>

<h3>7. Bên trong chip: chân ADC, bảo vệ, và con số nguyên</h3>
<p>Các hiện tượng ở mục 5 và 6 bắt nguồn từ cấu tạo của chân vi điều khiển. Hình dưới là đường đi của điện áp điểm giữa trong ATmega328P (mô tả ở mức khái niệm; chi tiết thanh ghi ở chương 5 và 8):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cầu chia áp (bên ngoài)</span><span class="lz-v">Tạo Vout kèm điện trở trong R1 // R2. Bạn kiểm soát phần này.</span></div>
  <div class="lz-layer"><span class="lz-k">Chân A0 và diode bảo vệ</span><span class="lz-v">Mỗi chân có diode dẫn về nguồn và về đất để xả điện áp quá mức; chỉ dành cho phần vượt rất nhỏ hoặc thoáng qua, không phải để chịu 9 V liên tục.</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ chọn kênh (mux)</span><span class="lz-v">Chọn một trong 6 chân analog để nối vào bộ đo; một ADC dùng chung cho mọi chân.</span></div>
  <div class="lz-layer"><span class="lz-k">Mạch lấy mẫu và giữ</span><span class="lz-v">Một tụ rất nhỏ được nối với chân trong thời gian ngắn để sạc theo Vout, rồi ngắt ra. Tụ này sạc qua điện trở nguồn của bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ chuyển đổi 10 bit</span><span class="lz-v">So sánh điện áp trên tụ với điện áp tham chiếu, ra số từ 0 đến 1023.</span></div>
  <div class="lz-layer"><span class="lz-k">Thanh ghi dữ liệu ADC</span><span class="lz-v">Con số nằm ở cặp thanh ghi ADCL/ADCH, <code>analogRead()</code> đọc nó cho bạn.</span></div>
</div>
<p>Từ đó có ba hệ quả. <strong>Một</strong>: vì tụ lấy mẫu được sạc qua điện trở nguồn, điện trở trong của cầu chia áp càng lớn thì tụ càng sạc chậm, số đo càng thiếu: đó là lý do khuyến nghị "dưới khoảng 10 kΩ" ở mục 5. <strong>Hai</strong>: diode bảo vệ chỉ chịu dòng nhỏ; nếu một điện trở trong cầu chia áp hỏng và 9 V tới chân, cả dòng qua diode phải do điện trở nối tiếp giới hạn. <strong>Ba</strong>: bản thân chân vào gần như không lấy dòng (chỉ dòng rò rất nhỏ), nhưng tụ lấy mẫu thì có lấy một chút khi đang sạc: khi nói "tải" ở mục 5, ta gần như chỉ lo về điện trở nguồn và các thứ bạn tự nối thêm.</p>
<p>Còn một ví dụ chạy ngay trong chip mà bạn đã gặp: <strong>điện trở kéo lên nội</strong> (internal pull-up) bật bằng <code>INPUT_PULLUP</code> ở IOT102 (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 bài 4.1</a>). Đó chính là một điện trở nối từ chân lên nguồn (datasheet ATmega328P ghi khoảng 20 đến 50 kΩ). Nút bấm nối chân xuống đất tạo ra <em>một cầu chia áp</em> với R1 là điện trở kéo lên: nhả nút thì chân gần như không có dòng nên đọc gần 5 V (mức cao); nhấn nút thì chân bị kéo xuống 0 V (mức thấp). Mục 8 mở rộng ý này cho nhiều nút.</p>

<h4>Đổi số ADC thành mV: thứ tự phép tính quyết định đúng sai</h4>
<p>Chip ATmega328P là 8 bit; trên UNO, <code>unsigned long</code> là số nguyên 32 bit (tối đa 4.294.967.295). Công thức đo pin <code>Vpin = adc × 5000 × (R1 + R2) ÷ (1024 × R2)</code> viết thẳng ra theo thứ tự "nhân hết rồi chia" sẽ gặp rắc rối vì tích <code>adc × 5000 × 14700</code> với adc = 785 là 57.697.500.000, vượt 32 bit. Bạn sẽ thấy cách tránh bằng cách đổi sang mV ở chân ADC trước rồi mới nhân tỉ lệ chia:</p>
<pre><code class="language-c">/* Chạy được trên Arduino UNO (uint32_t là 32 bit) và trên máy tính */
#define R1_OHM ((uint32_t)10000u)
#define R2_OHM ((uint32_t)4700u)

static uint32_t battery_mv(uint16_t adc) {
    uint32_t pin_mv = (uint32_t)adc * 5000u / 1024u;   /* mV tại chân A0, tối đa 4995 */
    return pin_mv * (R1_OHM + R2_OHM) / R2_OHM;        /* nhân tỉ lệ chia: tối đa khoảng 73 triệu, an toàn */
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt demo <code>07-so-nguyen-adc.c</code> chạy bên dưới.) Chạy demo 07, nó so sánh thứ tự sai, thứ tự đúng và số thực:</p>
<div class="out">== adc * 5000 * (R1+R2) lớn bao nhiêu? ==
adc = 785: tích thật = 57697500000, giới hạn uint32_t = 4294967295

== Hai thứ tự phép tính (32 bit không dấu), so với tính bằng số thực ==
ADC | nhân hết trước (SAI) | đổi mV trước (ĐÚNG) | số thực
  0 |                    0 |                   0 | 0.0
100 |                  634 |                1526 | 1527.2
200 |                  377 |                3052 | 3054.4
300 |                  119 |                4578 | 4581.5
400 |                  754 |                6108 | 6108.7
500 |                  496 |                7634 | 7635.9
600 |                  239 |                9160 | 9163.1
700 |                  873 |               10687 | 10690.2
785 |                  387 |               11988 | 11988.3</div>
<p>Cột "nhân hết trước" cho ra 634, 377, 119... thay vì 1527, 3054, 4581... vì 32 bit đã <strong>quay vòng</strong> (số nguyên không dấu vượt giới hạn thì quay về đầu). Đó là một lỗi nguy hiểm vì nó không báo lỗi, chỉ cho ra con số trông có vẻ hợp lệ. Thứ tự "đổi mV trước" ra đúng, chỉ thấp hơn số thực vài mV vì phép chia nguyên cắt phần lẻ hai lần (rất nhỏ so với bước 15,27 mV của ADC). Ở hàng cuối, số thật là 11988 mV mà thứ tự sai ra 387 mV. Nếu bạn kiểm thử với vài giá trị như bảng này, lỗi lộ ra ngay; nếu chỉ thử một giá trị rồi tin, có thể không thấy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thử trên máy tính thì đúng, nạp lên chip thì sai.</strong> Nếu bạn viết thử bằng <code>unsigned long</code> trên Mac/Linux 64 bit, kiểu đó dài 64 bit nên phép nhân "nhân hết trước" <em>không</em> tràn và cho kết quả đúng, rồi lên UNO (32 bit) thì tràn. Trong chính chương trình demo này, mình dùng <code>uint32_t</code> để máy tính hành xử giống UNO. Quy tắc nghề: dùng kiểu có kích thước rõ (<code>uint16_t</code>, <code>uint32_t</code>) khi kiểm thử logic firmware trên máy tính (bài 6.1).</p></div>

<h3>8. Nhiều nút bấm trên một chân: cầu chia áp đang làm việc</h3>
<p>Dự án thang máy mini hay bảng điều khiển cần nhiều nút, mà chân thì có hạn. Mẹo kinh điển: <strong>một chân analog, nhiều nút, mỗi nút một điện trở khác nhau</strong>, cùng một điện trở kéo lên 10 kΩ. Nút nào bấm thì điện trở của nút đó nối xuống đất, tạo cầu chia áp với điện áp riêng cho từng nút. Chương trình <code>08-nut-thang.c</code> dùng bốn nút (0 Ω, 1 kΩ, 2,2 kΩ, 4,7 kΩ):</p>
<div class="out">== Nút bấm trên một chân analog: kéo lên 10000 ohm, mỗi nút qua một điện trở riêng xuống GND ==
Trạng thái  | điện trở xuống GND | Vout (V) | ADC | button_from_adc
nút 1 bấm   |                  0 |   0.0000 |   0 | 1
nút 2 bấm   |               1000 |   0.4545 |  93 | 2
nút 3 bấm   |               2200 |   0.9016 | 184 | 3
nút 4 bấm   |               4700 |   1.5986 | 327 | 4
không nút   |               hở |   5.0000 | 1023 | 0</div>
<p>Bốn nút ra bốn số ADC cách xa nhau (0, 93, 184, 327) và không bấm gì ra 1023. Hàm phân loại chỉ cần ngưỡng ở giữa hai mức liền kề, và nó chạy nguyên văn trong sketch:</p>
<pre><code class="language-c">/* 0 = không nút, 1..4 = nút số; ngưỡng là điểm giữa hai mức liền kề */
static int button_from_adc(int adc) {
    if (adc &lt; 46)  return 1;
    if (adc &lt; 139) return 2;
    if (adc &lt; 255) return 3;
    if (adc &lt; 675) return 4;
    return 0;
}</code></pre>
<p>Ngưỡng 46, 139, 255 và 675 là trung điểm của các cặp mức (0 và 93, 93 và 184, 184 và 327, 327 và 1023). Giờ ta kiểm thử như người làm firmware thật: lệch điện trở ±5% (cả điện trở kéo lên và điện trở nút) ở mọi tổ hợp:</p>
<div class="out">== Kiểm thử sai số: điện trở kéo lên và điện trở nút lệch +-5% (4 tổ hợp mỗi nút) ==
Số tổ hợp sai: 0 / 16</div>
<p>Không tổ hợp nào bị phân loại sai (0 trên 16), nghĩa là các khoảng cách giữa mức đủ rộng cho điện trở dung sai 5%. Nhưng còn một tình huống mà người dùng làm rất tự nhiên: <strong>bấm hai nút cùng lúc</strong>. Hai nút thành hai điện trở <em>song song</em>:</p>
<div class="out">== Bẫy: bấm hai nút cùng lúc = hai điện trở SONG SONG ==
nút 1 + nút 2 -&gt;     0.0 ohm -&gt; ADC   0 -&gt; đọc là nút 1
nút 2 + nút 3 -&gt;   687.5 ohm -&gt; ADC  65 -&gt; đọc là nút 2
nút 2 + nút 4 -&gt;   824.6 ohm -&gt; ADC  78 -&gt; đọc là nút 2
nút 3 + nút 4 -&gt;  1498.6 ohm -&gt; ADC 133 -&gt; đọc là nút 2</div>
<p>Bấm nút 2 và 3 cùng lúc cho 687,5 Ω, ADC 65: hàm đọc là "nút 2", tức là <strong>đoán sai âm thầm</strong>. Kiểu mạch này chỉ hợp khi mỗi lần bấm một nút; nếu cần bấm đồng thời thì mỗi nút một chân, hoặc dùng bàn phím ma trận (IOT102 bài 6.5).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nút bấm điện trở "ngầm" cho kết quả sai khi bấm đồng thời, và vẫn cần chống dội.</strong> Hai nút song song cho điện trở nằm giữa hai mức khác, làm firmware nhầm. Thêm nữa, nút cơ khí vẫn dội (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">Đã học ở IOT102 bài 4.4</a>): ADC khi nút đang dội có thể tạm đọc một mức trung gian. Cách làm đúng: đọc nhiều lần liên tiếp và chỉ nhận khi các lần đọc cùng cho một nút (bài 8.2 về lọc số).</p></div>

<h3>Chạy thử từng bước</h3>
<p>Trên Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>/<code>clang</code>) bạn chạy cả tám chương trình bằng vòng lặp sau, từ thư mục gốc khoá học (mỗi chương trình ghi output ra một tệp <code>.txt</code>; các output trong bài được chép từ chính các tệp này):</p>
<pre><code class="language-bash">cd chay/emb-1-3-noi-tiep-song-song
for f in 0*.c; do b=&#36;{f%.c}; cc -std=c11 -Wall -O2 -o $b $f -lm &amp;&amp; ./$b &gt; $b.txt 2&gt;&amp;1; done
cat 01-kirchhoff.txt 05-tai-lam-lech.txt</code></pre>
<p>Thứ tự học gợi ý: chạy 01 xem KCL/KVL khớp; chạy 02 và 03 để thấy điện trở tương đương; 04 và 05 để thấy chia áp và tải làm lệch; 06 và 07 là mạch đo pin; 08 là bảng nút bấm. Nếu bạn chỉ có Windows và chưa cài trình biên dịch C, có thể dán từng chương trình vào một trình biên dịch C trực tuyến, hoặc chuyển trọng tâm sang phần 🔌 ngay bên dưới; các phép tính ở đây đều là số học, chép sang JavaScript trong Node.js 22 cũng chạy được.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thí nghiệm không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ cần tài khoản khi lưu hoặc chia sẻ). Nếu bạn muốn bám lab ở trường, cũng dựng được các mạch này trong Tinkercad Circuits (tài khoản Autodesk miễn phí, bạn tự tạo): <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>.</p>
<p><strong>A. Falstad — nhìn thấy cầu chia áp và tải làm lệch.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy ngay, không tài khoản). Dùng menu <strong>Draw</strong> thêm nguồn điện một chiều, hai điện trở và <strong>Ground</strong> (đất):</p>
<table><thead><tr><th>Linh kiện</th><th>Giá trị</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Nguồn DC</td><td>5 V (chuột phải, Edit)</td><td>⇒</td><td>cực (+) tới đầu trên của R1; cực (−) tới Ground</td></tr>
<tr><td>R1</td><td>10 kΩ</td><td>⇒</td><td>đầu trên tới (+), đầu dưới tới điểm giữa</td></tr>
<tr><td>R2</td><td>10 kΩ</td><td>⇒</td><td>đầu trên tới điểm giữa, đầu dưới tới Ground</td></tr>
<tr><td>R3 (tải, thêm sau)</td><td>10 kΩ</td><td>⇒</td><td>đầu trên tới điểm giữa, đầu dưới tới Ground (song song với R2)</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> khi chạy chưa có R3, rê chuột lên R2: áp khoảng 2,5 V, dòng khoảng 0,25 mA, ngang ngửa dòng của R1 (cùng dòng vì nối tiếp). Thêm R3: áp trên R2 và R3 (chung hai đầu) tụt xuống khoảng 1,67 V, và dòng qua R1 tăng (khoảng 0,33 mA) rồi chia đôi cho R2 và R3. Sau đó đổi R3 thành 1 MΩ (gần như không tải): áp gần như về 2,5 V; đổi R3 thành 1 kΩ: áp sụp mạnh. Hãy đối chiếu với bảng ở mục 5. Thử thêm: đổi R2 thành 4,7 kΩ và R1 thành 10 kΩ, nguồn 9 V: áp điểm giữa khoảng 2,88 V (đúng dòng "bình thường" của <code>05-tai-lam-lech.txt</code>).</p>
<p><strong>B. Wokwi — đọc điểm giữa và đo "pin" bằng firmware.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm hai điện trở (bấm dấu +, chọn Resistor, và sửa giá trị trong bảng thuộc tính) và nối theo bảng:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>5V</td><td>⇒</td><td>chân 1 của R1 (10 kΩ)</td></tr>
<tr><td>R1</td><td>chân 2</td><td>⇒</td><td>chân A0 của UNO và chân 1 của R2 (4,7 kΩ)</td></tr>
<tr><td>R2</td><td>chân 2</td><td>⇒</td><td>GND của UNO</td></tr>
</tbody></table>
<p>Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code>, bấm chạy (▶). Mạch dùng chính chân 5V làm "pin giả" để bạn kiểm tra hàm <code>battery_mv()</code> ở mục 7:</p>
<pre><code class="language-cpp">// Đo điện áp "pin" qua cầu chia áp ở A0 (R1 trên, R2 dưới)
const uint32_t R1_OHM = 10000;   // điện trở nối với nguồn
const uint32_t R2_OHM = 4700;    // điện trở nối với GND

static uint32_t battery_mv(uint16_t adc) {
  uint32_t pin_mv = (uint32_t)adc * 5000UL / 1024UL;   // mV tại chân A0
  return pin_mv * (R1_OHM + R2_OHM) / R2_OHM;          // nhân tỉ lệ chia
}

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);                            // 0..1023
  Serial.print("raw=");        Serial.print(raw);
  Serial.print("  pin_mV=");   Serial.print((uint32_t)raw * 5000UL / 1024UL);
  Serial.print("  nguon_mV="); Serial.println(battery_mv(raw));
  delay(1000);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt hàm <code>battery_mv()</code> của demo <code>07-so-nguyen-adc.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> cửa sổ Serial in mỗi giây một dòng, với <code>raw</code> khoảng 327, <code>pin_mV</code> khoảng 1596 và <code>nguon_mV</code> khoảng 4991 (gần 5000 vì "pin" giả chính là chân 5V; số của bạn có thể lệch một hai đơn vị tuỳ trình mô phỏng). Thử ba việc: (1) đổi R2 thành 10 kΩ và <code>R2_OHM</code> thành 10000: <code>raw</code> khoảng 512; (2) thêm một điện trở 10 kΩ nữa từ A0 xuống GND (song song R2), không sửa mã: <code>raw</code> tụt, <code>nguon_mV</code> hiện số thấp hơn 5000 một cách sai lệch vì mã không biết có tải thêm, đúng bài học mục 5; (3) gỡ dây A0 khỏi điểm giữa: số đọc nhảy lung tung vì chân bị "lơ lửng" (bài 4.4).</p>
<p><strong>C. Wokwi — bốn nút trên một chân.</strong> Dự án Wokwi mới như trên, thêm bốn nút bấm (Pushbutton) và ba điện trở. Nối:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Điện trở kéo lên 10 kΩ</td><td>một đầu</td><td>⇒</td><td>5V của UNO; đầu kia nối A0</td></tr>
<tr><td>Nút 1</td><td>một chân</td><td>⇒</td><td>A0; chân kia tới GND (trực tiếp)</td></tr>
<tr><td>Nút 2 + điện trở 1 kΩ</td><td>nút nối A0; điện trở nối tiếp nút</td><td>⇒</td><td>đầu còn lại của điện trở tới GND</td></tr>
<tr><td>Nút 3 + điện trở 2,2 kΩ</td><td>như nút 2</td><td>⇒</td><td>đầu còn lại của điện trở tới GND</td></tr>
<tr><td>Nút 4 + điện trở 4,7 kΩ</td><td>như nút 2</td><td>⇒</td><td>đầu còn lại của điện trở tới GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Bốn nút bấm trên một chân analog A0 (cầu chia áp: kéo lên 10k + điện trở riêng từng nút)
static int button_from_adc(int adc) {      // 0 = không nút, 1..4 = nút số
  if (adc &lt; 46)  return 1;
  if (adc &lt; 139) return 2;
  if (adc &lt; 255) return 3;
  if (adc &lt; 675) return 4;
  return 0;
}

int lastButton = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(A0);
  int b = button_from_adc(raw);
  if (b != lastButton) {                   // chỉ in khi trạng thái đổi
    Serial.print("raw="); Serial.print(raw);
    Serial.print("  nut="); Serial.println(b);
    lastButton = b;
  }
  delay(20);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; <code>button_from_adc()</code> là đúng hàm của demo <code>08-nut-thang.c</code> đã chạy thật ở trên.) <strong>Bạn sẽ thấy:</strong> nhấn nút 1 in <code>raw=0 nut=1</code>; nút 2 in <code>raw</code> khoảng 93; nút 3 khoảng 184; nút 4 khoảng 327; thả hết ra 1023 và <code>nut=0</code>. Giữ nút 2 rồi nhấn thêm nút 3: <code>raw</code> khoảng 65 và firmware vẫn báo "nut=2": đúng như bẫy ở mục 8.</p>
<div class="callout warn"><strong>Chú ý khi làm trên board thật:</strong> luôn kiểm tra điện áp lớn nhất có thể xuất hiện ở điểm giữa (ví dụ khi một điện trở hỏng) trước khi nối vào chân ADC; thêm điện trở nối tiếp vài kΩ làm lớp bảo vệ. <strong>Không nối thẳng động cơ hay relay vào chân vi điều khiển</strong> (bài 3.4, 2.3), và không đưa tín hiệu 5 V vào chân 3,3 V.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Cầu chia áp xuất hiện trên hầu hết mạch thật, nên có quy trình kiểm tra rõ ràng:</p>
<ul>
  <li><strong>Review sơ đồ nguyên lý</strong> (schematic review): với mỗi cầu chia áp, người review hỏi ba câu: điện trở trong nhìn từ chân ADC bao nhiêu (đúng khuyến nghị datasheet chưa), tải nào nối thêm vào điểm giữa, và <em>điện áp tối đa tại chân nếu một điện trở đứt/chập</em> (như bảng "khi chính cầu chia áp hỏng"). Nếu có thể vượt mức tuyệt đối tối đa thì thêm điện trở nối tiếp hoặc diode kẹp.</li>
  <li><strong>Đọc datasheet</strong>: mục ADC của vi điều khiển ghi điện trở nguồn tối đa khuyến nghị, thời gian lấy mẫu, và điện áp tối đa trên chân (Absolute Maximum Ratings). Nếu cần nguồn có điện trở trong lớn thì dùng bộ đệm op-amp (bài 3.6) hoặc kéo dài thời gian lấy mẫu.</li>
  <li><strong>Dung sai và hiệu chuẩn</strong>: điện trở dùng đo thường chọn sai số 1% hoặc nhỏ hơn, tính sai số xấu nhất như demo 06, và hiệu chuẩn từng thiết bị trong dây chuyền bằng điện áp chuẩn (bài 8.3).</li>
  <li><strong>Ngân sách dòng nghỉ</strong> (quiescent/standby current): thiết bị chạy pin hàng tháng tính cả dòng cầu chia áp tự hút (như 0,61 mA ở mục 6), nên thường có công tắc MOSFET bật cầu chia áp chỉ lúc đo.</li>
  <li><strong>Kiểm thử mã</strong>: hàm như <code>battery_mv()</code> và <code>button_from_adc()</code> là hàm thuần túy, được kiểm thử đơn vị trên máy tính với bảng giá trị (như demo 07 và 08) <em>trước</em> khi nạp. Dùng kiểu số có kích thước rõ (<code>uint32_t</code>); các bộ quy tắc như <strong>MISRA C</strong> cũng nhằm tránh đúng lỗi tràn và chuyển đổi kiểu thầm lặng như mục 7.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Bạn cần đọc pin 12 V bằng ADC 3,3 V. Chọn R1, R2 thế nào?"</strong><br /><em>Trả lời ngắn:</em> Chọn tỉ lệ <code>R2 ÷ (R1+R2)</code> nhỏ hơn <code>3,3 ÷ Vmax</code> với Vmax là điện áp pin tối đa có thể gặp (kể cả lúc sạc, cao hơn danh định); chọn điện trở trong dưới mức datasheet khuyến nghị cho ADC nhưng đủ lớn để khỏi hút pin, dùng điện trở sai số 1%, và thêm điện trở nối tiếp/bảo vệ cho trường hợp một điện trở hỏng. Điểm ăn tiền: nhắc cả điện trở trong lẫn dòng tự hút.</li>
  <li><strong>"Tại sao không dùng cầu chia áp để cấp nguồn 3,3 V cho cảm biến từ 5 V?"</strong><br /><em>Trả lời ngắn:</em> Vì điện áp ra phụ thuộc dòng tải: tải càng nặng thì Vout càng tụt (mục 5, ví dụ tải 100 Ω làm 2,5 V thành 0,049 V), và điện áp đứng yên chỉ khi gần như không có dòng. Cấp nguồn phải dùng ổn áp.</li>
  <li><strong>"Hai điện trở 10 kΩ song song là bao nhiêu và vì sao nhỏ hơn mỗi cái?"</strong><br /><em>Trả lời ngắn:</em> 5 kΩ. Song song là thêm một đường cho dòng đi cùng một điện áp nên tổng dòng tăng, tức điện trở tương đương giảm. Công thức tích chia tổng, hoặc "N điện trở bằng nhau thì chia N".</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả tám chương trình như ở "Chạy thử từng bước". Mở <code>05-tai-lam-lech.txt</code>: với tải 100 kΩ, Vout bằng bao nhiêu? Rồi tính lại bằng tay: R2 // 100 kΩ rồi áp công thức chia áp, so với dòng chương trình in.</li>
  <li>Mở <code>06-do-pin.c</code>, đổi <code>R2</code> từ 4700 thành 6800 (giữ R1 = 10000) và chạy lại. Điện áp pin tối đa đo được thay đổi thế nào? Cột "đọc ngược" của pin 9,0 V ra bao nhiêu?</li>
  <li>Mở <code>08-nut-thang.c</code>, đổi điện trở của nút 3 từ 2200 thành 3300 và <em>giữ nguyên</em> các ngưỡng trong <code>button_from_adc</code>. Chạy lại: bảng kiểm thử sai số in số tổ hợp sai bao nhiêu và ở nút nào? Ngưỡng nào cần dời?</li>
  <li>Trên Falstad (🔌 A) dựng cầu 10 kΩ/10 kΩ ở 5 V, thêm tải 10 kΩ và đọc áp. Trên Wokwi (🔌 B) kiểm tra <code>raw</code> khoảng 327 với R1 = 10 kΩ, R2 = 4,7 kΩ.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) bạn đọc được trong <code>05-tai-lam-lech.txt</code> hàng tải 100000 Ω có Vout 2,3810 V, và tính tay ra cùng kết quả; (2) với R2 = 6800 Ω chương trình in tỉ lệ chia 0,4048 và điện áp tối đa 12,35 V, và bạn nói được vì sao điện áp tối đa đo được giảm (tỉ lệ chia lớn hơn thì ADC chạm trần sớm hơn); (3) chương trình 08 sau khi đổi nút 3 thành 3300 Ω in "Số tổ hợp sai: 1 / 16" (nút 3 với kéo lên −5% và nút +5% ra ADC 273, vượt ngưỡng 255), và bạn nêu được ngưỡng 255 phải dời lên; (4) Falstad cho áp khoảng 1,67 V khi có tải 10 kΩ, và Wokwi in <code>raw</code> khoảng 327.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Series (nối tiếp)</span><span class="v">các linh kiện nối thành một đường; dòng chung, điện áp chia nhau</span></div>
  <div class="kv"><span class="k">Parallel (song song)</span><span class="v">các nhánh chung hai đầu; điện áp chung, dòng chia nhau</span></div>
  <div class="kv"><span class="k">Kirchhoff's current law, KCL (định luật dòng Kirchhoff)</span><span class="v">tại một nút, tổng dòng vào bằng tổng dòng ra</span></div>
  <div class="kv"><span class="k">Kirchhoff's voltage law, KVL (định luật áp Kirchhoff)</span><span class="v">đi một vòng kín, tổng các độ tăng và độ giảm điện áp bằng 0</span></div>
  <div class="kv"><span class="k">Equivalent resistance (điện trở tương đương)</span><span class="v">một điện trở thay cho cả nhóm: nối tiếp thì cộng, song song thì tích chia tổng</span></div>
  <div class="kv"><span class="k">Voltage divider (cầu chia áp)</span><span class="v">hai điện trở nối tiếp; Vout = Vin × R2 ÷ (R1 + R2)</span></div>
  <div class="kv"><span class="k">Load (tải) và loading effect (hiệu ứng tải)</span><span class="v">thứ tiêu thụ điện nối vào điểm giữa làm Vout tụt; tính lại với R2 song song tải</span></div>
  <div class="kv"><span class="k">Source impedance (điện trở/trở kháng nguồn)</span><span class="v">điện trở nhìn từ điểm giữa là R1 // R2; ADC của ATmega328P muốn nguồn cỡ 10 kΩ hoặc nhỏ hơn</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nối tiếp: dòng chung, điện áp chia, điện trở cộng lại; song song: điện áp chung, dòng chia, điện trở tương đương nhỏ hơn cả điện trở nhỏ nhất.</li>
  <li>Hai định luật Kirchhoff là kế toán của mạch: dòng vào nút bằng dòng ra, tổng áp quanh một vòng kín bằng 0; mọi công thức bài này suy ra từ đó.</li>
  <li>Cầu chia áp: <code>Vout = Vin × R2 ÷ (R1 + R2)</code>; dùng để đọc cảm biến điện trở (chọn Rf bằng trung bình nhân của hai đầu), hạ mức 5 V xuống 3,3 V, và đo pin.</li>
  <li>Nối thêm tải vào điểm giữa thì Vout tụt (tính lại với R2 song song tải); cầu chia áp dùng để đo, không dùng để cấp nguồn.</li>
  <li>Đo pin: chọn tỉ lệ để ADC không chạm trần, giữ điện trở trong dưới 10 kΩ, nhớ dòng tự hút và sai số điện trở, và phòng khi một điện trở hỏng đẩy áp vượt mức chân chịu được.</li>
  <li>Trong firmware, đổi số ADC sang mV bằng số nguyên theo đúng thứ tự (đổi mV trước, nhân tỉ lệ sau) và kiểm thử trên máy tính với <code>uint32_t</code> để tránh lỗi tràn thầm lặng; nhiều nút trên một chân là cầu chia áp, nhưng bấm đồng thời sẽ nhầm.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">Bài hướng dẫn có hình về công thức chia áp, ví dụ thực tế và giới hạn khi có tải.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/series-and-parallel-circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Series and Parallel Circuits</span><span class="lc-sub">Mạch nối tiếp và song song, điện trở tương đương, có hình minh hoạ cho người mới.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (trang sản phẩm và datasheet)</span><span class="lc-sub">Tìm chương ADC (điện trở nguồn khuyến nghị) và bảng Absolute Maximum Ratings, nơi các con số về chân được lấy.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad — mô phỏng mạch trên trình duyệt</span><span class="lc-sub">Dựng cầu chia áp và tải ở phần 🔌 A; chạy ngay, không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch ở phần 🔌 B và C và chạy ngay trên trình duyệt, không cần đăng nhập.</span></span>
</a>
<p>Đọc tiếp: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4 — nguồn điện: pin, USB, ổn áp và mass chung</a> (cấp nguồn đúng cách thay vì dùng cầu chia áp); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">bài 1.5 — đo đạc an toàn</a> (đồng hồ vạn năng cũng là một tải nhỏ); <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">bài 2.1 — điện trở: vạch màu, sai số, công suất</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4 — mức logic và chuyển mức</a>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1 — ADC chuyên sâu</a>.</p>
</div>
`,
    },
    {
      title: "1.4 — Power sources: batteries, USB, regulators and common ground|||1.4 — Nguồn điện: pin, USB, ổn áp và mass chung",
      slug: "emb-1-4-nguon-dien",
      type: "LESSON",
      isFreePreview: true,
      description: "Tính tuổi thọ pin và điện trở trong, so ổn áp tuyến tính với buck, hiểu vì sao phải nối mass chung và cấp nguồn riêng cho động cơ, qua chín chương trình chạy thật và mạch thử trên Falstad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Electricity from zero</span>
<h2>Microcontrollers die of power problems more often than of code bugs: choose the right battery, regulator, common ground and a separate supply for motors</h2>
<p class="lead">Every circuit in this course needs one thing before any line of code can run: <strong>power with the right voltage, enough current, and clean</strong>. This lesson teaches four things: reading a <strong>battery capacity (mAh)</strong> and working out how long it lasts; choosing a <strong>linear regulator or a buck converter</strong> to step voltage down; understanding why two circuits <strong>must share a common ground (GND)</strong>; and giving <strong>motors their own supply</strong> so the board does not restart by itself. By the end you can estimate battery life, the heat a regulator makes, the current budget of a USB port, and look at a circuit and point to where the power will cause trouble.</p>
<p>In IOT102 you already met this in the servo lab: <em>"the servo jitters, the Serial Monitor restarts, the fix is a separate supply and a common GND"</em> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">Already covered in IOT102 lesson 6.3</a>; resistors and LEDs in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">lesson 3.1</a>, KIT components in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">lesson 3.2</a>). This lesson goes <strong>one level deeper</strong>: why the board loses voltage (the battery's internal resistance), how much electricity a regulator burns as heat, what a wrong ground does to what the chip reads, and how a sagging supply skews the ADC inside the chip. You need <code>V = I × R</code>, <code>P = V × I</code> (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>) and the voltage divider (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>). No hardware is needed: the calculations run as C programs on your computer, and the circuits run on Falstad and Wokwi in the 🔌 section.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">What power needs</span><span class="lz-d">Right voltage, enough current, clean; the path from battery to chip.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Batteries and mAh</span><span class="lz-d">Capacity, series/parallel packs, internal resistance that makes voltage sag.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Regulators</span><span class="lz-d">Linear (burns the excess) and buck (switches fast); dropout voltage.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Common ground</span><span class="lz-d">Voltage is a difference between two points, so two circuits need the same zero point.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Motor supply</span><span class="lz-d">Start-up current makes the supply sag; separate the supplies, share the ground.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">USB and firmware</span><span class="lz-d">Current budget, low-battery detection done right, ADC follows the supply.</span></div>
</div>

<h3>0. Power needs three things</h3>
<p>Go back to the water picture of lesson 1.1: voltage is the height difference of the water level, current is how much water flows each second. A <strong>power source</strong> is like a high tank plus a pump. For the chip to work, the tank must provide <strong>three things</strong>:</p>
<ul>
  <li><strong>The right voltage</strong>: a 5 V chip needs about 5 V; a 3.3 V chip needs about 3.3 V. Too high can destroy it; too low makes it misbehave or restart.</li>
  <li><strong>Enough current</strong>: the chip, LEDs and servo together need some number of mA, and the source must supply it, <em>including at the peak</em> (for example when a motor starts).</li>
  <li><strong>Clean</strong>: the voltage must stay steady, not jump up and down each time a load switches. The jumping is called power noise.</li>
</ul>
<p>The stack below shows the path electricity takes in a typical battery-powered device. Each layer has one job, and each layer can break one of the three needs above.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Source</span><span class="lz-v">Battery, a computer's USB port, a phone charger: where the energy comes from (sections 1 and 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Protection</span><span class="lz-v">Fuse, reverse-polarity diode, switch (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Regulator</span><span class="lz-v">Lowers or holds the voltage steady: linear or buck (section 2).</span></div>
  <div class="lz-layer"><span class="lz-k">Rail</span><span class="lz-v">The 5 V or 3.3 V wire running to the chips, with filter capacitors (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Load</span><span class="lz-v">Microcontroller, sensors, LEDs, motors: where electricity becomes work (section 4).</span></div>
  <div class="lz-layer"><span class="lz-k">Ground (GND)</span><span class="lz-v">The return path, and the 0 V point from which every voltage in the circuit is measured (section 3).</span></div>
</div>
<p>The picture above shows the three "suppliers" you meet in a kit: an AA battery holder, a small buck module with one inductor, and a linear regulator with a heat sink. The text below describes each one, so you can follow without the picture.</p>

<h3>1. Batteries and mAh capacity</h3>
<p>A <strong>battery</strong> stores chemical energy and turns it into electricity. Two numbers on the label need reading correctly:</p>
<ul>
  <li><strong>Nominal voltage</strong>: an alkaline AA cell is 1.5 V, a rechargeable NiMH cell is 1.2 V, a lithium-ion (Li-ion) cell is about 3.7 V (about 4.2 V when full). The real voltage <em>falls gradually</em> as the battery drains.</li>
  <li><strong>Capacity</strong> in <strong>mAh</strong> (milliamp-hours): a 2000 mAh battery can in theory supply 2000 mA for 1 hour, or 20 mA for 100 hours. The everyday formula: <code>run time ≈ capacity ÷ load current</code>.</li>
</ul>
<p>Analogy: capacity is <em>the amount of water in the tank</em>, load current is <em>the drain rate</em>. A 2000-unit tank draining 20 units an hour is empty after 100 hours. The program <code>01-pin-mah.c</code> tries an <strong>assumed</strong> 2000 mAh battery (the numbers below are examples for practice, not the spec of any real battery, and the program assumes 100% of the capacity is usable; in reality it is always less):</p>
<div class="out">== 1. Thời gian chạy = dung lượng (mAh) / dòng tải (mA) ==
Giả định: pin 2000 mAh, dùng hết 100% dung lượng (lý tưởng)
ngủ sâu (1 mA) -&gt; 2000.0 giờ (= 83.3 ngày)
1 LED qua điện trở (20 mA) -&gt; 100.0 giờ (= 4.2 ngày)
board + cảm biến (80 mA) -&gt; 25.0 giờ (= 1.0 ngày)
board + servo đang quay (250 mA) -&gt; 8.0 giờ (= 0.3 ngày)
động cơ nhỏ (1000 mA) -&gt; 2.0 giờ (= 0.1 ngày)

== 2. Ghép 4 viên (mỗi viên giả định 1.5 V, 2000 mAh) ==
kiểu ghép | điện áp | dung lượng | năng lượng
1 viên | 1.5 V | 2000 mAh | 3.0 Wh
4 nối tiếp (4S1P) | 6.0 V | 2000 mAh | 12.0 Wh
4 song song (1S4P) | 1.5 V | 8000 mAh | 12.0 Wh
2S2P | 3.0 V | 4000 mAh | 12.0 Wh

== 3. mAh khác năng lượng: so hai pin giả định ==
Pin A: 3.7 V x 2000 mAh = 7.40 Wh
Pin B: 9.0 V x  500 mAh = 4.50 Wh
Pin A có mAh gấp 4.0 lần pin B nhưng năng lượng gấp 1.64 lần</div>
<p>Read the result. With the same battery, a board in deep sleep (1 mA, an assumed figure in the example; real sleep current has to be measured, see section 6) lasts for months, while a board plus a spinning servo (250 mA) lasts one working shift. <strong>The load current decides</strong>, which is why chapter 7 (↪ lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>) teaches putting devices to sleep to live longer. Part 2 of the output shows packing: in <strong>series</strong> the voltages add and the capacity stays the same (6.0 V, 2000 mAh); in <strong>parallel</strong> the capacities add and the voltage stays the same (1.5 V, 8000 mAh). All three give the same 12 Wh because it is just the same four cells arranged differently.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing batteries by mAh alone.</strong> mAh counts <em>charge</em>, not <em>energy</em>. Energy (Wh) = voltage × capacity. Part 3 of the output: battery A 3.7 V × 2000 mAh = 7.40 Wh, battery B 9 V × 500 mAh = 4.50 Wh, so the mAh is 4 times larger but the energy only 1.64 times. To compare batteries with different voltages, compare Wh, not mAh. And remember: the figure on the label is an ideal; high load current, cold weather or an old cell all give less.</p></div>

<h4>Internal resistance: why a battery "sags" under a heavy load</h4>
<p>A real battery is not an ideal source. Picture it as <strong>an ideal source in series with a small resistor inside it</strong>, called the <strong>internal resistance</strong> (Rin). The output voltage is <code>Vout = Vopen − I × Rin</code>: the larger the current, the more voltage is lost across the internal resistance, and that lost part <em>turns into heat inside the battery</em> (<code>P = I² × Rin</code>, lesson 1.2). A weak, cold or cheap battery has a larger Rin. The program <code>02-noi-tro-pin.c</code> tests a pack of four AA cells with <strong>assumed</strong> open voltage 6.0 V and Rin 1.2 Ω when new, 3.6 Ω when weak:</p>
<div class="out">== Pin thật: Vra = Vhở - I x Rtrong (ví dụ với giả định ở dòng đầu) ==

-- pin mới: Voc = 6.0 V, Rin = 1.2 ohm --
dòng tải | điện áp ra | nhiệt trong pin | ghi chú
   20 mA |  5.98 V |  0.000 W | 
  100 mA |  5.88 V |  0.012 W | 
  300 mA |  5.64 V |  0.108 W | 
  600 mA |  5.28 V |  0.432 W | 
 1000 mA |  4.80 V |  1.200 W | dưới 5 V
 1500 mA |  4.20 V |  2.700 W | dưới 5 V

-- pin yếu (Rtrong tăng gấp 3): Voc = 6.0 V, Rin = 3.6 ohm --
dòng tải | điện áp ra | nhiệt trong pin | ghi chú
   20 mA |  5.93 V |  0.001 W | 
  100 mA |  5.64 V |  0.036 W | 
  300 mA |  4.92 V |  0.324 W | dưới 5 V
  600 mA |  3.84 V |  1.296 W | TỤT SÂU
 1000 mA |  2.40 V |  3.600 W | TỤT SÂU
 1500 mA |  0.60 V |  8.100 W | TỤT SÂU

== Cùng hai pin ấy, tải là điện trở ==
điện trở tải | pin mới: dòng, điện áp ra | pin yếu: dòng, điện áp ra
10.0 ohm | 536 mA, 5.36 V | 441 mA, 4.41 V
5.0 ohm | 968 mA, 4.84 V | 698 mA, 3.49 V
2.2 ohm | 1765 mA, 3.88 V | 1034 mA, 2.28 V

Kết luận: cùng điện áp hở 6.0 V, tải 600 mA cho điện áp ra khác nhau rõ rệt.</div>
<p>Look at the output-voltage column: at a 600 mA load the new pack still gives 5.28 V and the weak one only 3.84 V, though both have the same "6.0 V open voltage". That is why a meter reading the battery <em>with no load</em> says it is fine, and then the board restarts as soon as you connect it. It is also the mechanism behind the jittering servo in the IOT102 lab: at start-up the servo pulls a large current and the battery (or USB port) voltage falls below what the chip tolerates. This is the <strong>closed circuit</strong> from lesson 1.1: change the load and the voltage at the output changes.</p>
<div class="callout danger"><strong>Lithium battery safety (LiPo, Li-ion).</strong> A lithium battery holds a lot of energy in a small volume; when it is shorted, punctured, bent or charged wrongly, heat is produced faster than it can escape and the battery can catch fire. Lesson 1.1 told the story of the Samsung Galaxy Note 7 (2016–2017) recalled for its battery; lesson 1.2 told of the lithium-ion battery of a Boeing 787 at Boston airport in 2013 (NTSB). How to prevent it as a builder: use only batteries <strong>with a protection circuit</strong> (against shorts and over-charge/over-discharge), charge with a charger made for that cell type, never charge unattended, discard a swollen or dented cell. Until someone experienced is guiding you, use AA/AAA cells in a holder and learn in simulation.</div>

<h3>2. Regulators: step the voltage down to what the chip needs</h3>
<p>A 9 V battery or a 12 V supply is too high for a 5 V chip. You need a <strong>voltage regulator</strong>: a circuit that takes a slightly high, wandering input voltage and gives a lower, <em>steady</em> output. There are two big families, differing in what they do with the excess voltage.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Linear regulator (78xx, LDO)</div><div class="lz-nsub">Inside is a transistor acting as <em>a water valve with a supervisor</em>: an <strong>error amplifier</strong> takes the difference between the output and a reference and opens the valve just enough to drive that difference to zero. The 78xx is the classic type (it needs a dropout of a few volts), the LDO is the low-dropout type (see the dropout part below); both work on the same "valve" principle. The excess voltage is <strong>burned as heat</strong>. Simple, cheap, low noise.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Switching step-down regulator (buck converter)</div><div class="lz-nsub">A switch (a MOSFET) opens and closes very fast, with an <strong>inductor</strong> and a <strong>capacitor</strong> smoothing the current: like pushing a swing in short beats instead of using a brake. Most of the energy is transferred, little is burned. High efficiency, but more complex and with switching noise.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">One sentence to remember</div><div class="lz-nsub">Linear: <code>input current = output current</code>, heat = (Vin − Vout) × current. Buck: <code>input power ≈ output power ÷ efficiency</code>, so a higher Vin means a smaller input current.</div></div></div>
</div>

<h4>Linear regulator: simple but hot</h4>
<p>Because the current passes straight through the "valve", input current is about equal to output current. The voltage dropped across the valve is <code>Vin − Vout</code>, so the heat power is <code>P = (Vin − Vout) × I</code>. Efficiency is only <code>Vout ÷ Vin</code>. For example 5 V from a 9 V battery means only <code>5 ÷ 9</code> ≈ 56% of the electricity is used, the rest becomes heat. The program <code>03-ldo-buck.c</code> computes with these <strong>assumptions</strong>: thermal resistance 50 K/W (a part with no heat sink; each watt of heat raises it by 50 °C above its surroundings), buck efficiency 90%:</p>
<div class="out">== 1. Ra 5 V: ổn áp tuyến tính và buck (giả định ở dòng đầu) ==
Vvào, dòng ra | tuyến tính: hiệu suất, toả nhiệt, nóng lên | buck: hiệu suất, toả nhiệt
 7.5 V, 100 mA |  67 %,  0.25 W, + 12 C |  90 %,  0.06 W
 7.5 V, 500 mA |  67 %,  1.25 W, + 62 C |  90 %,  0.28 W
 9.0 V, 100 mA |  56 %,  0.40 W, + 20 C |  90 %,  0.06 W
 9.0 V, 500 mA |  56 %,  2.00 W, +100 C |  90 %,  0.28 W
12.0 V, 100 mA |  42 %,  0.70 W, + 35 C |  90 %,  0.06 W
12.0 V, 500 mA |  42 %,  3.50 W, +175 C |  90 %,  0.28 W
("nóng lên" = công suất toả nhiệt x 50 K/W, tức độ tăng nhiệt so với phòng, chưa cộng 25 C)</div>
<p>The core of the calculation is a few lines (<code>vin</code> and <code>vout</code> are the input and output voltages, <code>i</code> is the output current in A):</p>
<pre><code class="language-c">            double vin = vins[a], i = imas[b] / 1000.0;
            double p_lin = (vin - vout) * i;
            double eff_lin = vout / vin;
            double pout = vout * i, p_buck = pout / eta - pout;</code></pre>
<p>The 9.0 V, 500 mA row: the linear regulator dissipates 2.00 W and, with no heat sink, heats up about 100 °C above ambient, hot enough to burn a finger and to trigger its own thermal shutdown. Under the same conditions the buck dissipates only 0.28 W. At 12 V it is worse still: the larger the voltage gap, the more a linear regulator burns. <strong>Thermal resistance</strong> (K/W) is a number in the datasheet saying how many degrees a part heats per watt, and it is how you check whether a regulator will survive its load.</p>
<p>The picture above compares two regulators: a linear regulator with a heat sink running hot, and a small buck module running cool. Without the picture, just remember the table: under the same load a linear part dissipates many times more heat.</p>

<h4>Dropout voltage: how much headroom a regulator needs</h4>
<p>A linear regulator can only hold its output if the input is higher than the output by at least a level called <strong>dropout</strong>. The classic 78xx family (such as the 7805) needs a dropout of a couple of volts; an <strong>LDO</strong> (low dropout) needs only a few tenths of a volt. The exact figure is in each chip's datasheet. With <strong>assumed</strong> 2.0 V for the 78xx type and 0.3 V for the LDO, see a four-AA pack (6.4 V when new, falling) feeding a 5 V circuit:</p>
<div class="out">== 2. Pin 4 viên AA cạn dần, ổn áp muốn ra 5 V ==
Vpin | 78xx (rơi 2.0 V) | LDO thấp (rơi 0.3 V)
6.4 V | 4.40 V (tụt) | 5.00 V (đủ)
6.0 V | 4.00 V (tụt) | 5.00 V (đủ)
5.6 V | 3.60 V (tụt) | 5.00 V (đủ)
5.3 V | 3.30 V (tụt) | 5.00 V (đủ)
5.0 V | 3.00 V (tụt) | 4.70 V (tụt)
4.6 V | 2.60 V (tụt) | 4.30 V (tụt)
4.2 V | 2.20 V (tụt) | 3.90 V (tụt)</div>
<p>With the 78xx type, even the 6.4 V fresh pack is <em>already not enough</em> to give 5 V (it gives 4.40 V). The LDO holds 5 V until the pack is down to about 5.3 V, then follows it down. Design lesson: <strong>on batteries choose an LDO, or a buck, or a battery with a voltage well above what you need</strong>; do not pair a 4-AA pack with a 78xx and then wonder why the board is unstable. Check the dropout in the datasheet first.</p>

<h4>Buck: for large voltage gaps or heavy loads</h4>
<p>A buck takes the high input voltage and switches with a <strong>duty cycle D</strong> (the fraction of each period that the switch is closed). In the ideal case <code>Vout ≈ D × Vin</code>, so 5 V from 9 V needs D ≈ 0.56 (see the output below). The inductor keeps current flowing between switchings and the capacitor smooths the voltage (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a> on inductors, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a> on capacitors). The switching frequency is far faster than the eye can see, from tens of kHz to MHz depending on the design. In return a buck <strong>makes noise</strong> at the switching frequency, so sensitive analog measurements are often fed through one more small linear regulator after it. The program <code>04-tuoi-tho-ap.c</code> compares run time with an <strong>assumed</strong> 9 V 500 mAh battery, a 100 mA load at 5 V, buck efficiency 90%, self-consumption of 5 mA for the linear and 1 mA for the buck:</p>
<div class="out">== Pin 9 V / 500 mAh -&gt; 5 V, tải 100 mA ==

Vvào =  9.0 V:
  tuyến tính: rút  105.0 mA từ pin -&gt;  4.76 giờ
  buck      : rút   62.7 mA từ pin -&gt;  7.97 giờ

Vvào = 12.0 V:
  tuyến tính: rút  105.0 mA từ pin -&gt;  4.76 giờ
  buck      : rút   47.3 mA từ pin -&gt; 10.57 giờ

Buck lý tưởng: tỉ lệ bật D = Vra / Vvào
  Vvào = 9.0 V -&gt; D = 0.556
  Vvào = 12.0 V -&gt; D = 0.417

Ghi chú: dòng vào của ổn áp tuyến tính luôn xấp xỉ dòng ra; dòng vào của buck giảm khi Vvào tăng.</div>
<p>Two points to remember. (1) The linear regulator draws the <em>same</em> 105 mA whether the input is 9 V or 12 V, so it runs 4.76 hours in both cases. (2) The buck draws less current when the input voltage is higher (62.7 mA at 9 V, 47.3 mA at 12 V), because for the same output power a larger input voltage means a smaller input current, so it lasts longer (7.97 and 10.57 hours). This is why battery-powered devices almost always use a buck or a good LDO.</p>

<h4>A real case: a 4.2 → 3.0 V Li-ion cell powering an ESP32 at 3.3 V</h4>
<p>Most of the IoT devices later in this course (ESP32 and other 3.3 V boards) run from <strong>a single Li-ion cell</strong>. The cell goes from about <strong>4.2 V</strong> when full, through 3.7 V nominal, down to about <strong>3.0 V</strong> when empty (the protection circuit usually cuts off around there), while the chip needs a steady <strong>3.3 V</strong> (the ESP32 runs in a range of about 3.0–3.6 V; check the datasheet). Unlike the four AA cells above, the cell is a little above 3.3 V when full and below it when nearly empty. The numbers below are hand calculations from assumptions, not output of any program:</p>
<ul>
  <li><strong>A low-dropout LDO</strong> (assume 0.3 V): holds 3.3 V while the cell is at 3.6 V or above. Below about 3.6 V the output follows the cell down (<code>Vcell − 0.3</code>) and is no longer 3.3 V. With a full cell it burns <code>(4.2 − 3.3) × I</code>: at 300 mA that is 0.9 V × 0.3 A ≈ 0.27 W, efficiency 3.3 ÷ 4.2 ≈ 79%. The 78xx family needs a gap of several volts, so it is almost unusable with one Li-ion cell.</li>
  <li><strong>A buck-boost</strong> (steps down and up): gives 3.3 V both when the cell is above and below 3.3 V, so it can use the remaining capacity once the cell falls below about 3.5 V; the price is cost, switching noise and its own supply current. A plain buck only steps down, so it cannot rescue this case.</li>
</ul>
<p><strong>The Wi-Fi current peak.</strong> While transmitting Wi-Fi, an ESP32 draws peaks of hundreds of mA (commonly quoted around 200–400 mA or more depending on mode and transmit power; the exact figure is in the Espressif datasheet) lasting a few milliseconds, and only tens of mA when idle. That peak passes through the cell's internal resistance (section 1), the LDO and the wiring: exactly the brown-out mechanism of section 4. So the regulator must withstand the <em>peak</em> current, not just the average (a maximum output current of 500 mA or more is the usual choice), and there should be a large capacitor near the module's supply pin. A cold or old cell has a larger Rin and sags deeper: the board can reset right when Wi-Fi switches on even though an unloaded measurement says the cell is "still at 3.8 V".</p>
<div class="callout danger"><strong>Never connect a 5 V supply (a charger, USB) straight to a 3.3 V pin.</strong> 5 V exceeds the absolute maximum of a 3.3 V chip (about 3.6 V for the ESP32; check the datasheet) and can destroy it at once. 5 V goes only into the board's 5V/VIN pin or its USB port, so the regulator on the board steps it down to 3.3 V. A Li-ion cell is charged through a proper charger circuit (section 1). For the same reason, ESP32 GPIO pins do not tolerate 5 V.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a linear regulator that "works" on the bench and melts in the box.</strong> A test circuit with a 20 mA load makes the regulator merely warm. Add a servo or Wi-Fi and the load reaches 500 mA, and the same regulator dissipates watts (table above) and shuts down or fails. Before you commit, calculate <code>(Vin − Vout) × peak current</code> and compare it with the heat the part can shed according to its datasheet.</p></div>

<h3>3. Why two circuits must share a common ground</h3>
<p><strong>Ground</strong> (GND) is the 0 V point from which we measure every other voltage. Recall lesson 1.1: voltage is always a <em>difference</em> between two points, just as height must always be measured from a "sea level". If one circuit takes sea level at one harbour and another at a different harbour, and the two harbours are not at the same water level, then the "5 metres high" of one is not the "5 metres high" of the other.</p>
<p>Real situation: two boards talk over a TX → RX wire (communication buses, chapter 10), or a board drives an H-bridge module (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4</a>) that has its own supply. If you connect only the signal wire and <strong>not GND</strong>, the receiver does not know where the sender's "0 V" is: the ground voltages of the two sides may differ (or <em>float</em>). The program <code>05-mass-chung.c</code> simulates a sender that sends 5 V/0 V while the receiver sees an offset. <strong>Assumptions</strong>: both run at 5 V, the receiver treats 3.0 V or above (0.6 × VCC) as a 1 and 1.5 V or below (0.3 × VCC) as a 0, and its pin tolerates −0.5 V to 5.5 V (the order of magnitude for a 5 V chip; check each chip's datasheet):</p>
<div class="out">== 1. Mass của bên thu lệch so với bên phát một khoảng 'lệch' (V) ==
Bên phát gửi 5 V (mức 1) và 0 V (mức 0), đo theo mass của chính nó.
lệch | bên thu thấy mức 1 | bên thu thấy mức 0 | chân chịu được?
+0.0 V | 5.0 V, đọc là 1 | 0.0 V, đọc là 0 | trong giới hạn
+0.5 V | 4.5 V, đọc là 1 | -0.5 V, đọc là 0 | trong giới hạn
+1.0 V | 4.0 V, đọc là 1 | -1.0 V, đọc là 0 | VƯỢT -0.5..5.5 V, có thể hỏng chân
+2.0 V | 3.0 V, đọc là 1 | -2.0 V, đọc là 0 | VƯỢT -0.5..5.5 V, có thể hỏng chân
-1.0 V | 6.0 V, đọc là 1 | 1.0 V, đọc là 0 | VƯỢT -0.5..5.5 V, có thể hỏng chân
-2.0 V | 7.0 V, đọc là 1 | 2.0 V, KHÔNG XÁC ĐỊNH | VƯỢT -0.5..5.5 V, có thể hỏng chân</div>
<p>At +0.5 V offset it still reads correctly, but the 0 level is already −0.5 V, at the pin's limit. From +1.0 V on, even though it still "reads correctly" thanks to the thresholds, the pin voltage <em>exceeds the limit</em> (−1.0 V) and can damage the pin or the chip over time. The +2.0 V row has a subtle point: the 1 level is exactly 3.0 V, just touching the minimum threshold of 0.6 × VCC, so the program prints "reads as 1" but in practice there is no margin left: a little noise that pulls it down by a few tens of mV drops the 1 into the undefined zone and the receiver misreads. At −2.0 V the 0 level becomes 2.0 V, in the <strong>undefined</strong> zone (neither 0 nor 1), and the 1 level becomes 7.0 V, too high for the pin. And when the ground is completely floating the offset can be any value, changing over time: data right one moment and wrong the next, exactly the "servo jitters randomly" that IOT102 mentions.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Wrong</span><span class="lz-t">Only the signal wire</span><span class="lz-d">Two separate supplies, two unrelated 0 V points: the receiver has no reference to measure from.</span></div>
  <div class="lz-step"><span class="lz-k">Right</span><span class="lz-t">Join the grounds</span><span class="lz-d">One wire from the negative terminal of supply A to the negative of supply B: both sides measure from the same point.</span></div>
  <div class="lz-step"><span class="lz-k">Don't</span><span class="lz-t">Also join the positives</span><span class="lz-d">Joining the + of two different supplies makes them "fight", and current can flow from one into the other: join the grounds only, never the positive terminals.</span></div>
</div>

<h4>Ground wire shared with a motor: the star ground</h4>
<p>Wire has a small resistance, but not zero. If the motor current (hundreds of mA to several A) and the sensor current both return through <strong>one shared stretch of ground wire</strong>, that stretch has <code>V = I × R</code> and "lifts" the chip's ground above the supply's ground. Part 2 of <code>05-mass-chung.c</code> uses the <strong>assumption</strong> of a 0.15 Ω shared stretch, a sensor supplied exactly 2.50 V at a clean point, and the chip connected on the shared stretch:</p>
<div class="out">== 2. Cảm biến 2.50 V dùng chung dây mass với động cơ (dây 0.15 ohm) ==
dòng động cơ | mass nhấc | ADC (dây chung) | ADC (nối sao)
   0 mA | 0.000 V | 512 | 512
 300 mA | 0.045 V | 502 | 512
1000 mA | 0.150 V | 481 | 512
2000 mA | 0.300 V | 450 | 512</div>
<p>The same 2.50 V sensor, but with the motor drawing 2 A the ADC number falls from 512 to 450. Why exactly 512 and 450? The ADC measures the <em>difference</em> between the sensor pin and the chip's own GND pin, and the example <strong>assumes</strong> VCC relative to the chip's GND stays a full 5 V (5 V reference, 1024 steps): 2.50 ÷ 5 × 1024 = 512. When the chip's ground is lifted by 0.3 V (2 A × 0.15 Ω), the chip sees the sensor only 2.50 − 0.30 = 2.20 V above its own ground, so the ADC number is 2.20 ÷ 5 × 1024 ≈ 450: however much the chip ground rises, the sensor looks that much lower. If you convert that to temperature or distance it is a large error the software cannot detect. The remedy is called a <strong>star ground</strong>: run the ground of each group (motor, sensor, chip) separately to <em>one single common point</em> at the supply's negative terminal, so the motor's heavy current never flows through the wire the sensor shares. The "ADC (star)" column stays 512.</p>
<div class="callout warn"><strong>Ground is not earth.</strong> "GND" in a battery/USB circuit is only that circuit's own 0 V point; it has nothing to do with the earth of a wall socket. Never connect a learning circuit's ground to the neutral or live wire of 220 V mains: until someone experienced is guiding you, use simulation or an isolated relay module.</div>

<h3>4. A separate supply for motors</h3>
<p>Motors and servos are demanding loads: at <strong>start-up</strong> or when <strong>stalled</strong> they draw several times their running current. IOT102 (lesson 6.3) notes that a small SG90 servo draws about 100–250 mA while moving and can spike above 500 mA at start-up or stall. If the motor's supply is <em>shared</em> with the microcontroller's, that current jolt makes the voltage at the chip sag (exactly as in section 1: the source's internal resistance × current), and a chip with a <strong>brown-out detection</strong> circuit will <strong>reset</strong>. This is called a <strong>brown-out</strong>: the supply does not vanish, it only falls low enough to restart the chip (↪ lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4</a>).</p>
<p>The program <code>06-nguon-dong-co.c</code> simulates it over time: a 5 V source through a resistance Rs, a capacitor on the supply node, the chip drawing 60 mA, the motor drawing a pulse of 800 mA then 200 mA. It uses the Euler method: time is divided into small 10 µs steps, and in each step the capacitor voltage changes by <code>(current in − current out) ÷ C × 10 µs</code>, where current in is what flows from the 5 V source through Rs into the capacitor, and current out is the chip current plus the motor current. The <strong>Vmin</strong> column is the lowest voltage the supply node (the chip's power pin) ever reached during the whole run. <strong>Assumptions</strong>: Rs = 3.0 Ω (a thin USB cable plus a weak source), 10 µF already on the board, reset threshold 2.7 V (only an assumption for illustration, not the default brown-out setting of any particular chip; check the datasheet of your chip). Two pulse lengths: 2 ms (a short jolt) and 60 ms (a long-running motor):</p>
<div class="out">== Nguồn 5 V qua Rs = 3.0 ohm, vi điều khiển 60 mA (giả định ở dòng đầu) ==
cách cấp nguồn | xung khởi động | Vmin | kết quả
chung nguồn, tụ 10 uF | 2 ms | 2.42 V | RESET sau 0.06 ms
chung nguồn, thêm tụ 1000 uF | 2 ms | 3.66 V | sống, không reset
nguồn động cơ RIÊNG (mass nối chung) | 2 ms | 4.82 V | sống, không reset
chung nguồn, tụ 10 uF | 60 ms | 2.42 V | RESET sau 0.06 ms
chung nguồn, thêm tụ 1000 uF | 60 ms | 2.42 V | RESET sau 6.50 ms
nguồn động cơ RIÊNG (mass nối chung) | 60 ms | 4.82 V | sống, không reset</div>
<p>Three lessons from this table. (1) Sharing the supply with a small capacitor resets almost instantly, for both pulse lengths. (2) Adding a 1000 µF capacitor <strong>saves the short 2 ms jolt</strong> (the supply only falls to 3.66 V) but <strong>not the 60 ms pulse</strong>: a capacitor is just a small tank, and once it is empty the supply sags again and the chip resets after 6.5 ms. (3) Only a <strong>separate motor supply</strong> (ground shared with the chip) keeps the chip supply at 4.82 V in every case. Note this is a model with assumed numbers to show the trend, not a measurement.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Two separate supplies</div><div class="lz-nsub">Supply A (USB or a small battery) feeds the microcontroller and sensors. Supply B (a battery or a power supply with plenty of current) feeds only the motor or servo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Join the grounds, not the positives</div><div class="lz-nsub">One GND wire links supply A, supply B and the board. The signal pin from the board goes through a driver (H-bridge, transistor/MOSFET, driver module), not straight to the motor.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Protection parts</div><div class="lz-nsub">A flyback diode across the motor/relay coil (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a>); a 100 nF ceramic capacitor next to the chip's supply pin and a larger capacitor near the motor (lesson 2.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Star connection</div><div class="lz-nsub">The heavy current of supply B returns to the negative of B; only one single point joins B's negative to the board's ground (section 3).</div></div></div>
</div>
<div class="callout danger"><strong>Never connect a motor or relay directly to a microcontroller pin.</strong> An Arduino UNO pin tolerates only a few tens of mA (lesson 1.3), while a motor needs hundreds of mA and also makes a reverse voltage spike when switched off. Always go through a driver (transistor/MOSFET in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, H-bridge in lesson 9.4) with a flyback diode.</div>

<h3>5. The USB port: a current budget</h3>
<p>Most learning boards run from the computer's <strong>USB</strong> port (5 V). A USB 2.0 port by the standard supplies 5 V and <strong>at most about 500 mA</strong> after the device "negotiates" with the computer; when first plugged in, the default level is much lower. A phone charger may supply more, but a device may only draw what it requests under the standard, so do not assume "fast charger means any amount is fine". According to the Arduino UNO documentation, the board has a resettable fuse that protects the computer's USB port if the current goes above about 500 mA. A thin USB cable and a loose connector add series resistance, so the board receives less than 5 V when the current is large.</p>
<p>The professional way to work: make a <strong>power budget</strong>. List each block, its peak current, add them up, compare with the source limit and keep margin. The program <code>07-ngan-sach-dong.c</code> does this with <strong>assumed currents</strong> (replace them with the numbers in your components' datasheets) and an <strong>assumed</strong> 0.3 Ω cable loop:</p>
<div class="out">== Ngân sách dòng cổng USB 2.0 (500 mA) ==

-- A: board + 4 LED + 2 cảm biến --
  vi điều khiển: 1 x 50 mA = 50 mA
  LED: 4 x 15 mA = 60 mA
  cảm biến: 2 x 10 mA = 20 mA
  Tổng dòng đỉnh: 130 mA   giới hạn 500 mA   còn dư: 370 mA
  Sụt áp trên dây: 0.039 V  -&gt; board nhận 4.96 V
  Kết luận: đủ, nhưng nên chừa dư

-- B: A + một servo lúc khởi động --
  vi điều khiển: 1 x 50 mA = 50 mA
  LED: 4 x 15 mA = 60 mA
  cảm biến: 2 x 10 mA = 20 mA
  servo nhỏ, đỉnh: 1 x 500 mA = 500 mA
  Tổng dòng đỉnh: 630 mA   giới hạn 500 mA   còn dư: -130 mA
  Sụt áp trên dây: 0.189 V  -&gt; board nhận 4.81 V
  Kết luận: VƯỢT giới hạn, cần nguồn riêng</div>
<p>A board with 4 LEDs and 2 sensors uses only 130 mA, plenty of margin. Add a servo at start-up and the peak total is 630 mA, above 500 mA: the servo needs its own supply, as in section 4. (Case C in the file is heavier still: 2 servos and an LED strip, 2050 mA in total.) LED strips and servos are the two things that most often "burn the budget".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — plugging one more thing into the board's 5 V "because it should be fine".</strong> The UNO's 5V pin comes from the USB port, so everything you plug into it shares the 500 mA budget with the chip itself. Each time you add a load, add up the <em>peak current</em>, not the average.</p></div>

<h3>6. Inside the chip: the ADC measures against the supply, and low-battery detection done right</h3>
<p>A sagging supply does not only reset the chip; it also <strong>skews measurements</strong>. In lesson 1.3 you learned that the ADC turns a voltage into a number 0–1023 relative to a reference voltage; on the Arduino UNO the default reference <em>is VCC</em> (the chip's own supply). If VCC is no longer 5 V but the firmware still assumes 5000 mV when converting, the result is wrong. The program <code>09-adc-vcc.c</code> feeds a sensor exactly 2.50 V and varies VCC; part 2 uses the trick of measuring the internal reference (about 1.1 V; <strong>assumed</strong> exactly 1.100 V, in reality each chip differs slightly, see the ATmega328P datasheet) to work out VCC:</p>
<div class="out">== 1. Cảm biến 2.50 V, firmware tưởng VCC = 5000 mV ==
VCC thật | số ADC | firmware tính ra | sai lệch
5.0 V | 512 | 2500 mV | +0 mV
4.6 V | 556 | 2714 mV | +214 mV
4.2 V | 609 | 2973 mV | +473 mV
3.3 V | 775 | 3784 mV | +1284 mV

== 2. Đo tham chiếu 1.1 V để suy ra VCC (VCC = 1.1 V x 1024 / số ADC) ==
VCC thật | số ADC của 1.1 V | VCC suy ra
5.0 V | 225 | 5006 mV
4.6 V | 244 | 4616 mV
4.2 V | 268 | 4202 mV
3.3 V | 341 | 3303 mV</div>
<p>The part-2 calculation is one multiply and divide on integers (<code>raw</code> is the ADC count read from the 1.1 V source):</p>
<pre><code class="language-c">    for (int i = 0; i &lt; 4; i++) {
        int raw = (int)(1.100 / vcc[i] * 1024.0);
        printf("%.1f V | %d | %d mV&#92;n", vcc[i], raw, (int)(1100L * 1024L / raw));
    }</code></pre>
<p>When VCC is 4.2 V, the 2.50 V sensor is computed by the firmware as 2973 mV (+473 mV off). The trick in part 2: the chip's own ADC measures the 1.1 V level, the number grows as VCC falls, so VCC can be worked back from it (in this model the error is only 2 to 16 mV, from integer rounding). Professional battery-measuring circuits use exactly this idea, and it is why lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> gives the reference voltage its own section.</p>
<p>Now a real firmware problem: <strong>low-battery detection</strong>. The naive way, "turn the LED on when battery voltage is below the threshold", has an obvious flaw, because section 1 shows a starting motor makes the battery voltage sag for an instant. The program <code>08-pin-yeu.c</code> reads the battery through a voltage divider (the <code>battery_mv()</code> function exactly as in lesson 1.3) and compares three methods. <strong>Assumptions</strong>: a four-AA pack whose open voltage falls from 5.4 V to 4.5 V over 60 readings, Rin 0.9 Ω, the motor starting at readings 10, 25, 40 (1.2 A for two consecutive readings), warning threshold 4800 mV, recovery above 5000 mV. Two techniques are used: an <strong>EMA filter</strong> (exponential moving average: each new sample pulls the filtered value only one eighth of the way, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2</a>) and a <strong>hysteresis threshold</strong> (switch on at one level, switch off only at another, so the LED does not flicker around the threshold).</p>
<pre><code class="language-c">typedef struct { uint32_t ema_mv; int low; int khoi_tao; } Pin;

/* lọc EMA: ema = ema + (mau - ema) / 8, rồi áp ngưỡng có trễ (hysteresis) */
static int cap_nhat(Pin *p, uint32_t mv) {
    if (!p-&gt;khoi_tao) { p-&gt;ema_mv = mv; p-&gt;khoi_tao = 1; }
    else p-&gt;ema_mv = p-&gt;ema_mv + (int32_t)(mv - p-&gt;ema_mv) / 8;
    if (!p-&gt;low &amp;&amp; p-&gt;ema_mv &lt; LOW_MV) p-&gt;low = 1;
    else if (p-&gt;low &amp;&amp; p-&gt;ema_mv &gt; OK_MV) p-&gt;low = 0;
    return p-&gt;low;
}</code></pre>
<p>Reading the code. <code>Pin</code> is a <code>struct</code> (a bundle of a few variables into one block: here the filtered value <code>ema_mv</code>, the flag <code>low</code> and the flag <code>khoi_tao</code>, "initialised"). The function takes a pointer <code>Pin *p</code> (the address of that block), so <code>p-&gt;ema_mv</code> means "the field <code>ema_mv</code> of the block at address <code>p</code>"; that lets the function change state that is kept between calls. The <code>/ 8</code> on a signed 32-bit integer is the "one eighth". Result of running it on the computer:</p>
<div class="out">Lần |  Vhở  | tải | mV đo | ngây thơ | lọc+trễ | đo lúc tắt tải
0 | 5.40 V | - | 5388 | ok | ok | ok
10 | 5.25 V | có | 4153 | YẾU | ok | ok
11 | 5.23 V | có | 4137 | YẾU | ok | ok
20 | 5.09 V | - | 5082 | ok | ok | ok
25 | 5.02 V | có | 3922 | YẾU | ok | ok
26 | 5.00 V | có | 3909 | YẾU | ok | ok
30 | 4.94 V | - | 4932 | ok | ok | ok
40 | 4.79 V | có | 3693 | YẾU | YẾU | ok
41 | 4.77 V | có | 3678 | YẾU | YẾU | ok
50 | 4.64 V | - | 4625 | YẾU | YẾU | YẾU
59 | 4.50 V | - | 4488 | YẾU | YẾU | YẾU

Số lần đèn báo đổi trạng thái: ngây thơ = 5, lọc+trễ = 1, đo lúc tắt tải = 1
Lần đo đầu tiên báo YẾU: ngây thơ = lần 10, lọc+trễ = lần 40, đo lúc tắt tải = lần 46</div>
<p>The naive method changes state 5 times (the LED flickers each time the motor runs), and says LOW at reading 10 when the real pack still has 5.25 V: <em>a false alarm</em>. The filter plus hysteresis changes once and is not fooled at readings 10 and 25, but at reading 40 the sags pull the filtered value down so it reports close to when the pack touches 4.79 V. The best method in the example is to <strong>stop the motor and then measure</strong>: it changes state exactly once, based on the true open voltage (it reports at reading 46 because the EMA filter has a lag; for a faster response use a smaller filter constant). The function <code>cap_nhat()</code> is a pure function (it touches no hardware), so a professional firmware developer tests it on a computer first and then pastes exactly that function into the sketch.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — measuring the battery while the motor runs.</strong> Under a heavy load the voltage is lower than the battery's true voltage (because of internal resistance), so the "low battery" LED turns on early and flickers. Stop the load a few milliseconds before measuring, filter, and use a hysteresis threshold.</p></div>

<h4>Li-ion: a fairly flat discharge curve, so voltage only gives a rough estimate</h4>
<p>A Li-ion cell's voltage changes very little through the middle of the discharge: most of the capacity lies in a band of about 4.0 → 3.6 V (only a few hundred mV), and only at the end does the voltage fall quickly; the exact shape depends on the cell, temperature and discharge current. The consequence: a difference of a few tens of mV already corresponds to tens of percent of capacity, while the measured voltage is also distorted by internal resistance, temperature and the ADC. So voltage gives only a <em>rough estimate</em> such as "full / half / nearly empty", never "63% left". For better accuracy use a fuel-gauge IC (it counts charge in and out). Even so, measure after the heavy load has stopped (as above) and filter the result. For small loads that are always on (a power LED, a sensor) and cannot be switched off, accept them and set the threshold for exactly that measuring state.</p>

<h4>The battery-life calculation is only right if you know the REAL average current</h4>
<p>The formula in section 1 (<code>mAh ÷ current</code>) needs the <em>average</em> current. Real IoT devices alternate between sleep (a tiny current) and short wake-ups (a large current). A hand-worked example with assumptions: awake 20 ms at 150 mA, once every 60 seconds, asleep the rest of the time at 20 µA (0.020 mA). Charge per cycle: awake 150 × 0.02 = 3.0 mA·s, asleep 0.020 × 59.98 ≈ 1.2 mA·s, total 4.2 mA·s ÷ 60 s ≈ 0.07 mA (70 µA). More than 70% of the energy goes into the 20 ms of waking, so cutting the number or the length of wake-ups pays far more than halving the sleep current. The "deep sleep 1 mA" in section 1 is only an assumed example figure; on a real development board the sleep current is usually dominated by the power LED, the USB-UART chip and the regulator's own supply current, so the current measured on the board is well above the chip's own datasheet figure.</p>
<ul>
  <li><strong>A multimeter</strong> on its mA or µA range, connected in <strong>series</strong> with the supply line (cut the positive wire and put the meter in between), never in parallel with the supply on a current range because that is a short circuit. It suits steady currents (for example the sleep state alone), but it is slow and has a burden voltage that sags the supply, so it cannot catch a peak lasting a few milliseconds.</li>
  <li><strong>A dedicated current-measuring instrument</strong> (a power profiler such as the Nordic PPK2 or a Joulescope, or a small shunt resistor plus an oscilloscope) records current over time and integrates it into an average over many wake/sleep cycles.</li>
  <li><strong>When the board has many other loads running</strong> (power LED, sensors, USB chip): measure twice, the whole board and then with each block removed or disconnected, and take the difference; or power just the block you care about separately. Always record where you measured: measuring on the battery side includes the regulator's own supply current, measuring after the regulator does not.</li>
</ul>
<p>How to measure and read the instruments is in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a>; how to design the sleep/wake cycle is in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>.</p>

<h3>Run it step by step</h3>
<p>You need a Mac/Windows computer with a C compiler (<code>cc</code>/<code>gcc</code>/<code>clang</code>). Open a terminal in the folder containing this lesson's files, then:</p>
<ol>
  <li>Compile and run the first program: <code>cc -std=c11 -Wall -O2 -o 01-pin-mah 01-pin-mah.c -lm</code> then <code>./01-pin-mah</code> (Windows: <code>01-pin-mah.exe</code>). Compare line by line with the output in the lesson.</li>
  <li>Repeat with <code>02-noi-tro-pin</code> through <code>09-adc-vcc</code>. Each program prints a heading for each part and states its assumptions on the first line.</li>
  <li>Open a <code>.c</code> file, change one assumed number (battery capacity, thermal resistance, Rs…), recompile, predict how the result will change, then run it to check.</li>
</ol>
<div class="note-ct">Every number in these outputs is the result of a <strong>model with the assumptions stated at the top of each program</strong>, used to show the trend. Real figures (capacity, internal resistance, dropout, reset threshold, thermal resistance) must come from the datasheet of the actual part you use.</div>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments, no hardware needed. <strong>Wokwi</strong> runs a new project without signing in (an account is only needed to save or share). If you want to follow the school lab, the same circuits can be built in <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> (a free Autodesk account, which you create yourself) using the battery and power-supply parts in its library.</p>
<p><strong>A. Falstad — see a battery with internal resistance sag.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs immediately, no account). Use the <strong>Draw</strong> menu to add a DC voltage source, two resistors and a <strong>Ground</strong>; connect in series as in the table:</p>
<table><thead><tr><th>Part</th><th>Value</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>DC source</td><td>6 V (right-click, Edit)</td><td>⇒</td><td>(+) terminal to the top of Rin; (−) terminal to Ground</td></tr>
<tr><td>Rin (internal resistance)</td><td>1.2 Ω</td><td>⇒</td><td>top end to (+), bottom end to the middle point</td></tr>
<tr><td>Load</td><td>10 Ω (then change to 5 Ω, 2.2 Ω)</td><td>⇒</td><td>top end to the middle point, bottom end to Ground</td></tr>
</tbody></table>
<p><strong>You will see:</strong> with a 10 Ω load, the middle point is about 5.36 V and the current about 536 mA. Change the load to 5 Ω and the middle point is about 4.84 V (968 mA); change it to 2.2 Ω and it is about 3.88 V (1765 mA); matching the last part of <code>02-noi-tro-pin.txt</code>. Then change Rin to 3.6 Ω (a weak battery): with the 10 Ω load it drops to about 4.41 V. (If you do not see numbers, hover over a component or turn on the display in the Options menu.)</p>
<p><strong>B. Wokwi — a low-battery alarm with a knob as the "fake battery".</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add a potentiometer and connect:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>VCC</td><td>⇒</td><td>5V of the UNO</td></tr>
<tr><td>Potentiometer</td><td>GND</td><td>⇒</td><td>GND of the UNO</td></tr>
<tr><td>Potentiometer</td><td>SIG</td><td>⇒</td><td>A0 of the UNO</td></tr>
</tbody></table>
<p>The potentiometer plays the middle point of the voltage divider (R1 = 10 kΩ, R2 = 4.7 kΩ as in lesson 1.3) measuring a battery pack. Delete the sample sketch and paste this into <code>sketch.ino</code>:</p>
<pre><code class="language-cpp">// Low-battery alarm: EMA filter + hysteresis threshold. The potentiometer on A0 stands in for the divider measuring a battery.
const uint32_t R1_OHM = 10000;
const uint32_t R2_OHM = 4700;
const uint32_t LOW_MV = 4800;   // below this: warn
const uint32_t OK_MV  = 5000;   // only above this does the warning clear

uint32_t emaMv = 0;
bool lowBattery = false;
bool started = false;

uint32_t battery_mv(uint16_t adc) {
  uint32_t pin_mv = (uint32_t)adc * 5000UL / 1024UL;
  return pin_mv * (R1_OHM + R2_OHM) / R2_OHM;
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  uint32_t mv = battery_mv(analogRead(A0));
  if (!started) { emaMv = mv; started = true; }
  else emaMv = emaMv + (int32_t)(mv - emaMv) / 8;      // EMA filter, factor 1/8

  if (!lowBattery &amp;&amp; emaMv &lt; LOW_MV) lowBattery = true;
  else if (lowBattery &amp;&amp; emaMv &gt; OK_MV) lowBattery = false;

  digitalWrite(LED_BUILTIN, lowBattery ? HIGH : LOW);
  Serial.print("raw mV="); Serial.print(mv);
  Serial.print("  loc mV="); Serial.print(emaMv);
  Serial.print("  yeu="); Serial.println(lowBattery ? "CO" : "khong");
  delay(200);
}</code></pre>
<p>(This code runs on Wokwi/a real board — see 🔌; the logic is identical to the functions <code>cap_nhat()</code> and <code>battery_mv()</code> of the demo <code>08-pin-yeu.c</code> above.) <strong>You will see:</strong> the Serial window prints one line every 0.2 seconds. Turn the knob so <code>raw mV</code> is above about 5100 and the last field reads <code>khong</code> (no); turn it below about 4800 and after a few lines (the filter has a lag) the L LED on the board lights and the field reads <code>CO</code> (yes); you must turn it above about 5000 before the LED goes out (that is the hysteresis). The <code>analogRead</code> values for these thresholds are about 314 (4800 mV) and 327 (5000 mV); the simulator may differ by 1–2 counts.</p>
<p><strong>C. Wokwi — a servo: how to wire a separate supply.</strong> Start a new Wokwi Arduino UNO project, add a servo and wire it as in the "Simulator" column. The "Real board" column is the right way when you build it with hardware:</p>
<table><thead><tr><th>Servo wire</th><th>Wokwi simulation ⇒</th><th>Real board ⇒</th></tr></thead><tbody>
<tr><td>PWM (signal)</td><td>pin 9 of the UNO</td><td>pin 9 of the UNO</td></tr>
<tr><td>V+ (red)</td><td>5V of the UNO (the simulator does not sag)</td><td>a <strong>separate 5 V supply</strong> (battery or a supply with enough current), not the board's 5V pin</td></tr>
<tr><td>GND (brown/black)</td><td>GND of the UNO</td><td>GND of the separate supply <strong>and</strong> GND of the UNO joined</td></tr>
</tbody></table>
<pre><code class="language-cpp">#include &lt;Servo.h&gt;
Servo s;

void setup() {
  s.attach(9);
}

void loop() {
  for (int a = 0; a &lt;= 180; a += 2) { s.write(a); delay(15); }
  for (int a = 180; a &gt;= 0; a -= 2) { s.write(a); delay(15); }
}</code></pre>
<p>(This code runs on Wokwi/a real board — see 🔌.) <strong>You will see:</strong> the servo sweeps back and forth from 0° to 180°. The simulation does <em>not</em> reproduce a sagging supply, so it runs smoothly: the failure in section 4 only appears on real hardware, which is why this lesson uses a calculation program (<code>06-nguon-dong-co.c</code>) to let you see it.</p>
<div class="callout warn"><strong>Take care on a real board:</strong> never connect a battery backwards; use AA cells in a holder rather than a home-made lithium pack; switch off before rewiring; touch a grounded metal object to discharge static before handling a board. <strong>Never connect a motor or relay directly to a microcontroller pin.</strong> Do not touch 220 V mains without someone experienced guiding you.</div>

<h3>How it is done at a company</h3>
<p>At a hardware/firmware/IoT company, power is checked with a process, because power faults are hard to find and expensive once the product ships:</p>
<ul>
  <li><strong>Power tree</strong>: a diagram from the source through every regulator to every chip, with the voltage and peak current of each branch. It is the current budget of section 5, done for the whole device.</li>
  <li><strong>Schematic review</strong>: the reviewer asks: can the regulator survive the heat at peak current (section 2)? is there still enough dropout headroom when the battery runs down? is there a reverse-polarity diode or MOSFET (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>)? a fuse and filter capacitors? how are motor and sensor grounds joined (section 3)?</li>
  <li><strong>Reading datasheets</strong>: for the regulator, maximum input voltage, dropout, maximum output current, thermal resistance, recommended input/output capacitors. For the microcontroller, operating voltage range and brown-out configuration.</li>
  <li><strong>Testing with a lab power supply</strong> that has a current limit: the first time a new board is powered, the limit is set low so a short circuit burns nothing. An oscilloscope shows the supply voltage when the motor starts, instead of guessing (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a> begins the topic of measuring).</li>
  <li><strong>Measuring the real average current</strong>: battery life is confirmed with a dedicated current-measuring instrument (a power profiler) on the actual hardware, over many sleep/wake cycles, noting whether it was measured before or after the regulator and which loads were switched off; the paper calculation is only a first estimate (section 6; ↪ lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>).</li>
  <li><strong>Brown-out testing</strong>: lower the supply voltage step by step and check that the firmware reacts correctly (a clean reset, no corrupted memory). A battery-measuring function is unit-tested on a computer like <code>08-pin-yeu.c</code> before flashing; coding rules such as MISRA C encourage fixed-size types (<code>uint32_t</code>).</li>
  <li><strong>Lithium battery safety</strong>: the regulator for a Li-ion cell must cover the whole 4.2 → 3.0 V range and the Wi-Fi current peak; use a protection circuit, test following the company's own procedures and the standards for shipping batteries; never swap cells casually.</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"Why does a servo make an Arduino board restart by itself, and how do you fix it?"</strong><br /><em>Short answer:</em> At start-up or stall the servo draws a large current; the shared supply has internal resistance (and thin wires), so the voltage at the chip falls below the threshold and the chip resets (brown-out). Fix: give the servo its own supply with enough current, <strong>join the grounds</strong> with the board, add a large capacitor near the servo to absorb short jolts; remember a capacitor cannot replace a supply with enough current.</li>
  <li><strong>"How do a linear regulator and a buck differ? When do you pick which?"</strong><br /><em>Short answer:</em> A linear regulator burns the voltage gap as heat (<code>P = (Vin − Vout) × I</code>); it is simple and quiet, good for small loads and small gaps or sensitive analog signals. A buck switches fast with an inductor so efficiency is high; it suits large gaps, heavy loads and batteries, but makes noise and is more complex. On batteries, also check the dropout.</li>
  <li><strong>"Two boards are connected with a signal wire but no GND. What happens?"</strong><br /><em>Short answer:</em> The receiver has no common 0 V reference, so the signal voltage is offset or floating, data is right one moment and wrong the next, and may exceed the pin limits. Simply join the grounds (but do not join the positives of two different supplies).</li>
  <li><strong>"How do you choose a regulator to power an ESP32 from one Li-ion cell? Can you connect a 5 V charger straight to the 3.3 V pin?"</strong><br /><em>Short answer:</em> The cell runs from 4.2 V down to 3.0 V while the chip needs 3.3 V, so use a low-dropout LDO (it holds 3.3 V until the cell is near 3.6 V) or a buck-boost if you want to use the remaining capacity below about 3.5 V; the regulator must handle the Wi-Fi peak of hundreds of mA. Never connect 5 V to the 3.3 V pin: it exceeds the chip's absolute maximum and destroys it. 5 V goes only into the USB port or the VIN/5V pin so the regulator on the board steps it down.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all nine programs as in "Run it step by step". In <code>01-pin-mah.c</code>, change <code>cap</code> from 2000.0 to 1000.0 and run again: how many hours does a board plus a spinning servo (250 mA) last?</li>
  <li>Open <code>03-ldo-buck.c</code>, change <code>theta</code> from 50.0 to 25.0 (a better heat sink) and run again. How many degrees does the 7.5 V, 500 mA row heat up?</li>
  <li>Open <code>06-nguon-dong-co.c</code>, change <code>rs</code> from 3.0 to 1.0 (a stronger source, better wire) and run again. With the 2 ms pulse, does the shared supply with the 10 µF capacitor still reset? What is Vmin?</li>
  <li>On Falstad (🔌 A) build a 6 V battery with Rin 1.2 Ω and a 5 Ω load, and read the load voltage. On Wokwi (🔌 B) turn the knob and see at what level the L LED lights and at what level it goes out.</li>
</ol>
<p><strong>Done when:</strong> (1) <code>01-pin-mah.txt</code> after the edit shows the 250 mA row with 4.0 hours; (2) <code>03-ldo-buck.txt</code> after the edit shows the 7.5 V, 500 mA row with a rise of 31 C; (3) <code>06-nguon-dong-co.txt</code> after the edit shows the shared 10 µF row with the 2 ms pulse as survived (no reset) with Vmin 4.14 V, and you can explain why a stronger source (smaller Rs) does that; (4) Falstad gives a load voltage of about 4.84 V and Wokwi raises the alarm when the knob goes below about 4800 mV.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">mAh (milliamp-hour)</span><span class="v">the unit of battery capacity; run time ≈ mAh ÷ load mA; not yet energy</span></div>
  <div class="kv"><span class="k">Internal resistance</span><span class="v">a small resistance inside a battery; large current makes the output voltage sag and creates heat</span></div>
  <div class="kv"><span class="k">Linear regulator: 78xx, LDO</span><span class="v">steps voltage down by burning the gap as heat; input current ≈ output current</span></div>
  <div class="kv"><span class="k">Buck converter</span><span class="v">fast switching with an inductor and capacitor; high efficiency, some switching noise</span></div>
  <div class="kv"><span class="k">Dropout voltage</span><span class="v">the minimum Vin − Vout for a linear regulator to still hold its output</span></div>
  <div class="kv"><span class="k">Common ground</span><span class="v">joining the GND of circuits so they share one 0 V point; do not join the positives</span></div>
  <div class="kv"><span class="k">Star ground</span><span class="v">running each group's ground to one common point so heavy current does not skew measurements</span></div>
  <div class="kv"><span class="k">Brown-out</span><span class="v">the supply falls just low enough to restart the chip without disappearing entirely</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Power must have the <strong>right voltage, enough current, and be clean</strong>; chips die of power problems more often than of code.</li>
  <li>Run time ≈ mAh ÷ load current, but batteries with different voltages must be compared in <strong>Wh</strong>; a battery has internal resistance, so a heavy load makes the voltage sag; real battery life is decided by the <strong>measured average current</strong> (sleep plus the wake-ups).</li>
  <li>A linear regulator burns <code>(Vin − Vout) × I</code> as heat and needs headroom (dropout); a buck is more efficient but makes switching noise; a 4.2 → 3.0 V Li-ion cell feeding 3.3 V needs a low-dropout LDO or a buck-boost.</li>
  <li>Two circuits must <strong>share GND</strong> (never the positives); a ground shared with heavy current skews measurements, so use a star connection.</li>
  <li>Motors, servos and LED strips need a <strong>separate supply</strong> and a driver with a diode; never connect them straight to a microcontroller pin; a capacitor only saves short jolts.</li>
  <li>Make a current budget from peak currents, measure the battery with the load off, filter, use a hysteresis threshold, and measure the real average current with a series meter or a dedicated instrument.</li>
</ul>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino — UNO Rev3 (official documentation)</span><span class="lc-sub">The board power section: recommended jack/VIN voltage, the 5V and 3.3 V pins, maximum current and the USB fuse.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (product page and datasheet)</span><span class="lc-sub">Look for operating voltage, brown-out detection, the 1.1 V internal reference and the pins' Absolute Maximum Ratings.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">An illustrated tutorial on power, watts, mAh and batteries; extra reading for sections 1 and 2.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — documentation</span><span class="lc-sub">How to add parts (potentiometer, servo), wire them and read Serial in the simulator.</span></span>
</a>
<a class="link-card" href="https://www.ntsb.gov/investigations/accidentreports/reports/air1401.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">NTSB — report on the Boeing 787 lithium-ion battery incident (AIR-14/01)</span><span class="lc-sub">The official investigation report; read it to see why lithium batteries need protection circuits and strict testing.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Điện từ số 0</span>
<h2>Vi điều khiển chết vì nguồn nhiều hơn vì mã: chọn đúng pin, ổn áp, nối mass chung và cấp nguồn riêng cho động cơ</h2>
<p class="lead">Mọi mạch trong khoá này cần một thứ trước khi chạy được dòng mã nào: <strong>nguồn điện đúng điện áp, đủ dòng, và sạch</strong>. Bài này dạy bốn việc: đọc được <strong>dung lượng pin (mAh)</strong> và tính pin chạy bao lâu; chọn <strong>ổn áp tuyến tính hay buck</strong> để hạ điện áp; hiểu vì sao hai mạch <strong>phải nối chung mass (GND)</strong>; và <strong>cấp nguồn riêng cho động cơ</strong> để board không tự khởi động lại. Học xong, bạn tính được tuổi thọ pin, nhiệt toả ra ở ổn áp, ngân sách dòng của cổng USB, và nhìn vào một mạch là chỉ ra được chỗ nguồn sẽ gây lỗi.</p>
<p>Ở IOT102 bạn đã gặp đúng chuyện này trong lab servo: <em>"servo giật, Serial Monitor khởi động lại, cách sửa là cấp nguồn riêng và nối chung GND"</em> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">Đã học ở IOT102 bài 6.3</a>; điện trở và LED ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">bài 3.1</a>, linh kiện trong KIT ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">bài 3.2</a>). Bài này <strong>đi sâu hơn một bậc</strong>: vì sao board tụt áp (điện trở trong của pin), ổn áp "đốt" bao nhiêu điện thành nhiệt, mass lệch nhau thì chip đọc sai ra sao, và ADC bên trong chip bị nguồn sụt làm lệch thế nào. Bạn cần nắm <code>V = I × R</code>, <code>P = V × I</code> (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>) và cầu chia áp (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>). Không cần phần cứng: các phép tính chạy bằng C trên máy tính, phần mạch chạy trên Falstad và Wokwi ở mục 🔌.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nguồn cần gì</span><span class="lz-d">Đúng điện áp, đủ dòng, sạch; đường đi từ pin tới chip.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Pin và mAh</span><span class="lz-d">Dung lượng, ghép nối tiếp/song song, điện trở trong làm điện áp tụt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ổn áp</span><span class="lz-d">Tuyến tính (đốt bỏ phần thừa) và buck (cắt đóng nhanh); điện áp rơi tối thiểu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mass chung</span><span class="lz-d">Điện áp là hiệu hai điểm, nên hai mạch cần cùng điểm 0.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nguồn động cơ</span><span class="lz-d">Dòng khởi động làm sụt nguồn; tách nguồn, nối chung mass.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">USB và firmware</span><span class="lz-d">Ngân sách dòng, báo pin yếu đúng cách, ADC theo nguồn.</span></div>
</div>

<h3>0. Nguồn điện cần ba thứ</h3>
<p>Hãy quay lại bức tranh nước ở bài 1.1: điện áp là chênh lệch độ cao mực nước, dòng điện là lượng nước chảy mỗi giây. Một <strong>nguồn điện</strong> giống một cái bể trên cao cộng một máy bơm. Chip muốn làm việc thì bể phải đáp ứng <strong>ba điều</strong>:</p>
<ul>
  <li><strong>Đúng điện áp</strong> (voltage): chip 5 V thì cần khoảng 5 V; chip 3,3 V thì cần khoảng 3,3 V. Cao quá thì có thể hỏng, thấp quá thì chạy sai hoặc tự khởi động lại.</li>
  <li><strong>Đủ dòng</strong> (current): chip, đèn, servo cộng lại cần bao nhiêu mA thì nguồn phải cấp được bấy nhiêu, <em>kể cả lúc đỉnh</em> (ví dụ lúc động cơ khởi động).</li>
  <li><strong>Sạch</strong> (clean): điện áp phải ổn định, không bị giật lên giật xuống mỗi khi có tải đóng ngắt. Chuyện này gọi là nhiễu nguồn (power noise).</li>
</ul>
<p>Bảng dưới là con đường điện đi trong một thiết bị chạy pin thường gặp. Mỗi tầng có một việc, và mỗi tầng có thể làm hỏng một trong ba điều trên.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nguồn gốc</span><span class="lz-v">Pin, cổng USB của máy tính, bộ sạc điện thoại: nơi năng lượng đến (mục 1, 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Bảo vệ</span><span class="lz-v">Cầu chì, diode chống cắm ngược, công tắc (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Ổn áp</span><span class="lz-v">Hạ hoặc giữ điện áp cố định: tuyến tính hay buck (mục 2).</span></div>
  <div class="lz-layer"><span class="lz-k">Đường nguồn (rail)</span><span class="lz-v">Dây 5 V hoặc 3,3 V chạy tới các chip, kèm tụ lọc (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tải</span><span class="lz-v">Vi điều khiển, cảm biến, LED, động cơ: nơi điện biến thành việc làm (mục 4).</span></div>
  <div class="lz-layer"><span class="lz-k">Mass (GND)</span><span class="lz-v">Đường về, và là điểm 0 V để mọi điện áp trong mạch được đo từ đó (mục 3).</span></div>
</div>
<p>Ảnh trên cho bạn nhìn ba "người" cấp nguồn thường gặp trong kit: hộp pin AA, mô-đun buck nhỏ có một cuộn cảm, và ổn áp tuyến tính có miếng tản nhiệt. Đoạn dưới tả từng cái bằng chữ nên bạn không cần ảnh vẫn theo kịp.</p>

<h3>1. Pin và dung lượng mAh</h3>
<p><strong>Pin</strong> (battery) lưu năng lượng hoá học rồi đổi ra điện. Hai con số trên nhãn pin cần đọc đúng:</p>
<ul>
  <li><strong>Điện áp danh định</strong> (nominal voltage): pin kiềm AA là 1,5 V mỗi viên, pin NiMH sạc lại là 1,2 V, pin lithium-ion (Li-ion) là khoảng 3,7 V (đầy khoảng 4,2 V). Điện áp thật <em>tụt dần</em> khi pin cạn.</li>
  <li><strong>Dung lượng</strong> (capacity) tính bằng <strong>mAh</strong> (mili-ampe-giờ): pin 2000 mAh về lý thuyết cấp được 2000 mA trong 1 giờ, hoặc 20 mA trong 100 giờ. Công thức đời thường: <code>thời gian chạy ≈ dung lượng ÷ dòng tải</code>.</li>
</ul>
<p>Liên tưởng: dung lượng là <em>lượng nước trong bể</em>, dòng tải là <em>tốc độ xả</em>. Bể 2000 đơn vị xả 20 đơn vị mỗi giờ thì hết sau 100 giờ. Chương trình <code>01-pin-mah.c</code> tính thử với một pin <strong>giả định</strong> 2000 mAh (các số dưới là ví dụ để tập tính, không phải thông số của loại pin cụ thể, và chương trình coi như dùng hết 100% dung lượng, thực tế luôn ít hơn):</p>
<div class="out">== 1. Thời gian chạy = dung lượng (mAh) / dòng tải (mA) ==
Giả định: pin 2000 mAh, dùng hết 100% dung lượng (lý tưởng)
ngủ sâu (1 mA) -&gt; 2000.0 giờ (= 83.3 ngày)
1 LED qua điện trở (20 mA) -&gt; 100.0 giờ (= 4.2 ngày)
board + cảm biến (80 mA) -&gt; 25.0 giờ (= 1.0 ngày)
board + servo đang quay (250 mA) -&gt; 8.0 giờ (= 0.3 ngày)
động cơ nhỏ (1000 mA) -&gt; 2.0 giờ (= 0.1 ngày)

== 2. Ghép 4 viên (mỗi viên giả định 1.5 V, 2000 mAh) ==
kiểu ghép | điện áp | dung lượng | năng lượng
1 viên | 1.5 V | 2000 mAh | 3.0 Wh
4 nối tiếp (4S1P) | 6.0 V | 2000 mAh | 12.0 Wh
4 song song (1S4P) | 1.5 V | 8000 mAh | 12.0 Wh
2S2P | 3.0 V | 4000 mAh | 12.0 Wh

== 3. mAh khác năng lượng: so hai pin giả định ==
Pin A: 3.7 V x 2000 mAh = 7.40 Wh
Pin B: 9.0 V x  500 mAh = 4.50 Wh
Pin A có mAh gấp 4.0 lần pin B nhưng năng lượng gấp 1.64 lần</div>
<p>Đọc kết quả. Cùng một viên pin, board chỉ ngủ sâu (1 mA, con số giả định của ví dụ; dòng ngủ thật phải đo, xem mục 6) chạy được hàng tháng, còn board cộng servo đang quay (250 mA) chỉ chạy được một ca làm việc. <strong>Dòng tải mới là thứ quyết định</strong>, nên chương 7 (↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>) dạy làm cho thiết bị ngủ để sống lâu. Phần 2 của output cho thấy cách ghép: <strong>nối tiếp</strong> thì điện áp cộng lại, dung lượng giữ nguyên (6,0 V, 2000 mAh); <strong>song song</strong> thì dung lượng cộng lại, điện áp giữ nguyên (1,5 V, 8000 mAh). Cả ba cách đều cho cùng 12 Wh vì chỉ là xếp lại cùng bốn viên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so pin chỉ bằng mAh.</strong> mAh chỉ đếm <em>điện tích</em>, không đếm <em>năng lượng</em>. Năng lượng (Wh) = điện áp × dung lượng. Phần 3 của output: pin A 3,7 V × 2000 mAh = 7,40 Wh, pin B 9 V × 500 mAh = 4,50 Wh, tức mAh gấp 4 lần nhưng năng lượng chỉ gấp 1,64 lần. So hai pin khác điện áp thì so Wh, không so mAh. Và nhớ: ghi 2000 mAh trên nhãn là điều kiện lý tưởng; dòng tải lớn, trời lạnh hay pin cũ đều cho ít hơn.</p></div>

<h4>Điện trở trong: vì sao pin "tụt áp" khi bạn kéo tải nặng</h4>
<p>Pin thật không phải nguồn lý tưởng. Hãy hình dung nó là <strong>một nguồn lý tưởng nối tiếp với một điện trở nhỏ bên trong</strong>, gọi là <strong>điện trở trong</strong> (internal resistance, Rin). Điện áp ra là <code>Vra = Vhở − I × Rin</code>: dòng càng lớn, điện áp mất trên điện trở trong càng nhiều, và phần mất đó <em>biến thành nhiệt ngay trong pin</em> (<code>P = I² × Rin</code>, bài 1.2). Pin yếu, pin lạnh, pin loại rẻ có Rin lớn hơn. Chương trình <code>02-noi-tro-pin.c</code> thử bộ 4 pin AA với <strong>giả định</strong> điện áp hở 6,0 V, Rin 1,2 Ω khi mới và 3,6 Ω khi yếu:</p>
<div class="out">== Pin thật: Vra = Vhở - I x Rtrong (ví dụ với giả định ở dòng đầu) ==

-- pin mới: Voc = 6.0 V, Rin = 1.2 ohm --
dòng tải | điện áp ra | nhiệt trong pin | ghi chú
   20 mA |  5.98 V |  0.000 W | 
  100 mA |  5.88 V |  0.012 W | 
  300 mA |  5.64 V |  0.108 W | 
  600 mA |  5.28 V |  0.432 W | 
 1000 mA |  4.80 V |  1.200 W | dưới 5 V
 1500 mA |  4.20 V |  2.700 W | dưới 5 V

-- pin yếu (Rtrong tăng gấp 3): Voc = 6.0 V, Rin = 3.6 ohm --
dòng tải | điện áp ra | nhiệt trong pin | ghi chú
   20 mA |  5.93 V |  0.001 W | 
  100 mA |  5.64 V |  0.036 W | 
  300 mA |  4.92 V |  0.324 W | dưới 5 V
  600 mA |  3.84 V |  1.296 W | TỤT SÂU
 1000 mA |  2.40 V |  3.600 W | TỤT SÂU
 1500 mA |  0.60 V |  8.100 W | TỤT SÂU

== Cùng hai pin ấy, tải là điện trở ==
điện trở tải | pin mới: dòng, điện áp ra | pin yếu: dòng, điện áp ra
10.0 ohm | 536 mA, 5.36 V | 441 mA, 4.41 V
5.0 ohm | 968 mA, 4.84 V | 698 mA, 3.49 V
2.2 ohm | 1765 mA, 3.88 V | 1034 mA, 2.28 V

Kết luận: cùng điện áp hở 6.0 V, tải 600 mA cho điện áp ra khác nhau rõ rệt.</div>
<p>Nhìn cột "điện áp ra": ở tải 600 mA pin mới còn 5,28 V, pin yếu chỉ còn 3,84 V, dù cả hai "điện áp hở 6,0 V" như nhau. Đó là lý do một cái đồng hồ đo điện áp pin lúc <em>không tải</em> nói pin còn tốt, mà lắp vào mạch là board khởi động lại. Đây cũng chính là cơ chế đằng sau chuyện servo giật ở lab IOT102: lúc khởi động servo kéo dòng lớn, điện áp pin (hoặc cổng USB) tụt xuống dưới mức chip chịu được. Hiện tượng này thuộc loại <strong>mạch kín</strong> bạn đã học ở bài 1.1: tải đổi thì điện áp ở đầu ra đổi.</p>
<div class="callout danger"><strong>An toàn pin lithium (LiPo, Li-ion).</strong> Pin lithium chứa nhiều năng lượng trong thể tích nhỏ; khi bị chập, chọc thủng, bẻ cong hoặc sạc sai, nhiệt toả ra nhanh hơn khả năng thoát nhiệt và pin có thể cháy. Bài 1.1 đã kể vụ Samsung Galaxy Note 7 (2016–2017) bị thu hồi vì pin; bài 1.2 kể pin lithium-ion của Boeing 787 ở sân bay Boston năm 2013 (NTSB). Cách phòng cho người làm thiết bị: chỉ dùng pin <strong>có mạch bảo vệ</strong> (chống chập, chống sạc/xả quá mức), sạc bằng mạch sạc đúng loại pin, không để sạc không người trông, pin phồng hoặc móp thì bỏ. Khi chưa có người hướng dẫn, hãy dùng pin AA/AAA trong hộp pin và học trên mô phỏng.</div>

<h3>2. Ổn áp: hạ điện áp xuống đúng mức chip cần</h3>
<p>Pin 9 V hay nguồn 12 V quá cao cho chip 5 V. Cần một mạch <strong>ổn áp</strong> (voltage regulator): nhận điện áp vào hơi cao và dao động, cho ra điện áp thấp hơn và <em>đứng yên</em>. Có hai họ lớn, khác nhau ở chỗ xử lý phần điện áp thừa.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ổn áp tuyến tính (linear regulator: 78xx, LDO)</div><div class="lz-nsub">Bên trong là một transistor làm việc như <em>van nước có người canh</em>: một <strong>bộ khuếch đại sai số</strong> (error amplifier) lấy hiệu giữa điện áp ra và một mức chuẩn rồi mở van vừa đủ để hiệu đó về 0. 78xx là loại cổ điển (cần dropout vài volt), LDO là loại rơi thấp (xem phần dropout bên dưới); cả hai cùng nguyên lý "van". Phần điện áp thừa bị <strong>đốt thành nhiệt</strong>. Đơn giản, rẻ, ít nhiễu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ổn áp xung hạ áp (buck converter)</div><div class="lz-nsub">Một công tắc (MOSFET) đóng ngắt rất nhanh, một <strong>cuộn cảm</strong> và một <strong>tụ</strong> làm mượt dòng: giống người đẩy xích đu theo từng nhịp ngắn chứ không dùng phanh. Phần lớn năng lượng được chuyển, ít bị đốt. Hiệu suất cao, nhưng phức tạp hơn và có nhiễu đóng ngắt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhớ một câu</div><div class="lz-nsub">Tuyến tính: <code>dòng vào = dòng ra</code>, nhiệt = (Vào − Ra) × dòng. Buck: <code>công suất vào ≈ công suất ra ÷ hiệu suất</code>, nên Vào cao thì dòng vào nhỏ.</div></div></div>
</div>

<h4>Ổn áp tuyến tính: đơn giản nhưng nóng</h4>
<p>Vì dòng đi thẳng qua "van", dòng vào gần bằng dòng ra. Điện áp rơi trên van là <code>Vào − Ra</code>, nên công suất toả nhiệt là <code>P = (Vào − Ra) × I</code>. Hiệu suất chỉ còn <code>Ra ÷ Vào</code>. Ví dụ ra 5 V từ pin 9 V thì chỉ <code>5 ÷ 9</code> ≈ 56% điện được dùng, phần còn lại thành nhiệt. Chương trình <code>03-ldo-buck.c</code> tính với <strong>giả định</strong>: nhiệt trở 50 K/W (linh kiện không có tản nhiệt; nghĩa là mỗi watt toả ra làm nó nóng thêm 50 °C so với môi trường), buck hiệu suất 90%:</p>
<div class="out">== 1. Ra 5 V: ổn áp tuyến tính và buck (giả định ở dòng đầu) ==
Vvào, dòng ra | tuyến tính: hiệu suất, toả nhiệt, nóng lên | buck: hiệu suất, toả nhiệt
 7.5 V, 100 mA |  67 %,  0.25 W, + 12 C |  90 %,  0.06 W
 7.5 V, 500 mA |  67 %,  1.25 W, + 62 C |  90 %,  0.28 W
 9.0 V, 100 mA |  56 %,  0.40 W, + 20 C |  90 %,  0.06 W
 9.0 V, 500 mA |  56 %,  2.00 W, +100 C |  90 %,  0.28 W
12.0 V, 100 mA |  42 %,  0.70 W, + 35 C |  90 %,  0.06 W
12.0 V, 500 mA |  42 %,  3.50 W, +175 C |  90 %,  0.28 W
("nóng lên" = công suất toả nhiệt x 50 K/W, tức độ tăng nhiệt so với phòng, chưa cộng 25 C)</div>
<p>Phần lõi của phép tính là hai dòng (<code>vin</code>, <code>vout</code> là điện áp vào và ra, <code>i</code> là dòng ra tính bằng A):</p>
<pre><code class="language-c">            double vin = vins[a], i = imas[b] / 1000.0;
            double p_lin = (vin - vout) * i;
            double eff_lin = vout / vin;
            double pout = vout * i, p_buck = pout / eta - pout;</code></pre>
<p>Hàng 9,0 V với 500 mA: ổn áp tuyến tính toả 2,00 W và, nếu không tản nhiệt, nóng thêm khoảng 100 °C, tức đã nóng đủ để bỏng tay và có thể tự ngắt vì quá nhiệt. Cùng điều kiện, buck chỉ toả 0,28 W. Với 12 V thì còn tệ hơn: càng chênh áp lớn, ổn áp tuyến tính càng đốt nhiều. <strong>Nhiệt trở</strong> (thermal resistance, đơn vị K/W) là con số trong datasheet cho biết linh kiện nóng thêm bao nhiêu độ trên mỗi watt, và là cách bạn kiểm một ổn áp có chịu nổi tải hay không.</p>
<p>Ảnh trên so hai ổn áp: một ổn áp tuyến tính gắn tản nhiệt đang nóng, và một mô-đun buck nhỏ chạy mát. Nếu không có ảnh, chỉ cần nhớ bảng số trên: cùng tải, linh kiện tuyến tính toả nhiều nhiệt hơn nhiều lần.</p>

<h4>Điện áp rơi tối thiểu (dropout): ổn áp cần "dư" bao nhiêu</h4>
<p>Ổn áp tuyến tính chỉ giữ được điện áp ra nếu điện áp vào cao hơn điện áp ra ít nhất một mức gọi là <strong>dropout</strong> (điện áp rơi tối thiểu). Họ 78xx kinh điển (như 7805) cần dropout khoảng vài volt; loại <strong>LDO</strong> (low dropout, rơi thấp) chỉ cần vài phần mười volt. Con số chính xác nằm trong datasheet từng chip. Với <strong>giả định</strong> 2,0 V cho loại 78xx và 0,3 V cho LDO, hãy xem bộ 4 pin AA (6,4 V lúc mới, tụt dần) nuôi mạch 5 V:</p>
<div class="out">== 2. Pin 4 viên AA cạn dần, ổn áp muốn ra 5 V ==
Vpin | 78xx (rơi 2.0 V) | LDO thấp (rơi 0.3 V)
6.4 V | 4.40 V (tụt) | 5.00 V (đủ)
6.0 V | 4.00 V (tụt) | 5.00 V (đủ)
5.6 V | 3.60 V (tụt) | 5.00 V (đủ)
5.3 V | 3.30 V (tụt) | 5.00 V (đủ)
5.0 V | 3.00 V (tụt) | 4.70 V (tụt)
4.6 V | 2.60 V (tụt) | 4.30 V (tụt)
4.2 V | 2.20 V (tụt) | 3.90 V (tụt)</div>
<p>Với loại 78xx, bộ pin 6,4 V cũng <em>đã không đủ</em> để ra 5 V (chỉ ra 4,40 V). LDO giữ được 5 V đến khi pin còn khoảng 5,3 V rồi mới tụt theo. Bài học thiết kế: <strong>khi chạy pin thì chọn LDO, hoặc buck, hoặc chọn pin có điện áp cao hơn hẳn mức cần</strong>; đừng ghép bộ 4 AA với ổn áp 78xx rồi ngạc nhiên vì board không ổn định. Xem trước dropout trong datasheet là việc làm đầu tiên.</p>

<h4>Buck: chênh áp lớn hoặc tải nặng thì dùng buck</h4>
<p>Buck lấy điện áp vào cao, đóng ngắt công tắc theo <strong>tỉ lệ bật D</strong> (duty cycle: phần trăm thời gian công tắc đóng trong mỗi chu kỳ). Trong trường hợp lý tưởng <code>Vra ≈ D × Vvào</code>, nên muốn 5 V từ 9 V thì D ≈ 0,56 (xem output bên dưới). Cuộn cảm giữ cho dòng chảy liên tục giữa các lần đóng ngắt, tụ làm mượt điện áp (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a> về cuộn cảm, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a> về tụ). Tần số đóng ngắt rất cao so với mắt nhìn thấy, cỡ hàng chục kHz tới MHz tuỳ thiết kế. Đổi lại, buck <strong>phát nhiễu</strong> ở tần số đóng ngắt, nên các phép đo analog nhạy thường được cấp qua thêm một ổn áp tuyến tính nhỏ phía sau. Chương trình <code>04-tuoi-tho-ap.c</code> so tuổi thọ với <strong>giả định</strong> pin 9 V 500 mAh, tải 100 mA ở 5 V, buck hiệu suất 90%, dòng tự tiêu của ổn áp tuyến tính 5 mA và của buck 1 mA:</p>
<div class="out">== Pin 9 V / 500 mAh -&gt; 5 V, tải 100 mA ==

Vvào =  9.0 V:
  tuyến tính: rút  105.0 mA từ pin -&gt;  4.76 giờ
  buck      : rút   62.7 mA từ pin -&gt;  7.97 giờ

Vvào = 12.0 V:
  tuyến tính: rút  105.0 mA từ pin -&gt;  4.76 giờ
  buck      : rút   47.3 mA từ pin -&gt; 10.57 giờ

Buck lý tưởng: tỉ lệ bật D = Vra / Vvào
  Vvào = 9.0 V -&gt; D = 0.556
  Vvào = 12.0 V -&gt; D = 0.417

Ghi chú: dòng vào của ổn áp tuyến tính luôn xấp xỉ dòng ra; dòng vào của buck giảm khi Vvào tăng.</div>
<p>Hai điểm đáng nhớ. (1) Ổn áp tuyến tính rút <em>cùng một dòng</em> 105 mA dù vào 9 V hay 12 V, nên chạy 4,76 giờ ở cả hai. (2) Buck rút ít dòng hơn khi điện áp vào cao hơn (62,7 mA ở 9 V, 47,3 mA ở 12 V) vì cùng công suất ra mà điện áp vào lớn hơn thì dòng vào nhỏ hơn, nên chạy lâu hơn (7,97 giờ và 10,57 giờ). Đây là lý do thiết bị chạy pin hầu như đều dùng buck hoặc LDO chất lượng.</p>

<h4>Ca đời thật: pin Li-ion 4,2 → 3,0 V cấp cho ESP32 3,3 V</h4>
<p>Phần lớn thiết bị IoT sau này của khoá (ESP32 và các board 3,3 V) chạy từ <strong>một viên Li-ion</strong>. Điện áp viên pin đi từ khoảng <strong>4,2 V</strong> lúc đầy, qua 3,7 V danh định, xuống khoảng <strong>3,0 V</strong> lúc cạn (mạch bảo vệ thường cắt quanh mức này), còn chip cần <strong>3,3 V</strong> ổn định (ESP32 chạy trong dải cỡ 3,0–3,6 V, xem datasheet). Khác bộ 4 AA ở trên: lúc đầy pin cao hơn 3,3 V một chút, lúc cạn lại thấp hơn. Các số dưới đây tính tay từ giả định, không phải output của chương trình nào:</p>
<ul>
  <li><strong>LDO dropout thấp</strong> (ví dụ giả định 0,3 V): giữ được 3,3 V khi pin còn từ 3,6 V trở lên. Dưới khoảng 3,6 V đầu ra tụt theo pin (<code>Vpin − 0,3</code>) và không còn là 3,3 V. Lúc pin đầy nó đốt <code>(4,2 − 3,3) × I</code>: tải 300 mA là 0,9 V × 0,3 A ≈ 0,27 W, hiệu suất 3,3 ÷ 4,2 ≈ 79%. Họ 78xx cần chênh vài volt nên gần như không dùng được với một viên Li-ion.</li>
  <li><strong>Buck-boost</strong> (vừa hạ vừa nâng áp): ra 3,3 V cả khi pin trên lẫn dưới 3,3 V, nên dùng được phần dung lượng còn lại khi pin xuống dưới khoảng 3,5 V; đổi lại đắt hơn, có nhiễu đóng ngắt và tự tiêu dòng. Buck thường chỉ hạ áp nên không cứu được trường hợp này.</li>
</ul>
<p><strong>Đỉnh dòng Wi-Fi.</strong> ESP32 khi phát Wi-Fi hút dòng đỉnh hàng trăm mA (thường nêu cỡ 200–400 mA hoặc hơn tuỳ chế độ và công suất phát; số chính xác nằm trong datasheet Espressif), kéo dài vài mili-giây, còn lúc rảnh chỉ vài chục mA. Đỉnh ấy đi qua điện trở trong pin (mục 1), LDO và dây: đúng cơ chế brown-out ở mục 4. Vì vậy ổn áp phải chịu được <em>dòng đỉnh</em> chứ không chỉ dòng trung bình (thường chọn dòng ra tối đa từ 500 mA trở lên) và nên có tụ lớn gần chân nguồn module. Pin lạnh hoặc cũ có Rin lớn nên tụt sâu hơn: board có thể reset ngay lúc bật Wi-Fi dù đo không tải pin "còn 3,8 V".</p>
<div class="callout danger"><strong>Không nối nguồn 5 V (cổng sạc, USB) thẳng vào chân 3,3 V.</strong> 5 V vượt giới hạn tối đa của chip 3,3 V (ESP32 cỡ 3,6 V, xem datasheet) và có thể làm hỏng nó ngay. 5 V chỉ vào chân 5V/VIN hoặc cổng USB của board, để ổn áp trên board hạ xuống 3,3 V. Pin Li-ion thì sạc qua mạch sạc đúng loại (mục 1). Cùng lý do, chân GPIO của ESP32 không chịu 5 V.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ổn áp tuyến tính "chạy được" trên bàn mà nóng chảy trong hộp.</strong> Mạch thử với tải 20 mA thì ổn áp chỉ ấm. Thêm servo hay Wi-Fi lên 500 mA, cùng ổn áp đó toả hàng watt (bảng trên) và tự ngắt hoặc hỏng. Trước khi chốt, hãy tính <code>(Vào − Ra) × dòng đỉnh</code> rồi so với khả năng tản nhiệt trong datasheet.</p></div>

<h3>3. Vì sao hai mạch phải nối chung mass</h3>
<p><strong>Mass</strong> (ground, GND) là điểm 0 V mà ta chọn để đo mọi điện áp khác. Nhớ lại bài 1.1: điện áp luôn là <em>hiệu</em> giữa hai điểm, giống độ cao luôn phải đo từ một "mực biển". Nếu một mạch lấy mực biển ở cảng này còn mạch kia lấy ở cảng khác, mà hai cảng không cùng mực nước, thì "cao 5 mét" của mạch này không còn là "cao 5 mét" của mạch kia.</p>
<p>Tình huống thật: hai board nói chuyện với nhau qua dây TX → RX (bài truyền thông ở chương 10), hoặc board điều khiển một mô-đun cầu H (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">9.4</a>) có nguồn riêng. Chỉ nối dây tín hiệu mà <strong>không nối GND</strong> thì bên nhận không biết "0 V" của bên gửi nằm ở đâu: điện áp mass của hai bên có thể lệch nhau (hoặc lơ lửng, gọi là <em>floating</em>). Chương trình <code>05-mass-chung.c</code> mô phỏng bên phát gửi 5 V/0 V còn bên thu thấy lệch một khoảng. <strong>Giả định</strong>: cả hai chạy 5 V, bên thu coi từ 3,0 V trở lên (0,6 × VCC) là mức 1 và từ 1,5 V trở xuống (0,3 × VCC) là mức 0, chân chịu được từ −0,5 V tới 5,5 V (cỡ thông số chip 5 V, xem datasheet từng chip):</p>
<div class="out">== 1. Mass của bên thu lệch so với bên phát một khoảng 'lệch' (V) ==
Bên phát gửi 5 V (mức 1) và 0 V (mức 0), đo theo mass của chính nó.
lệch | bên thu thấy mức 1 | bên thu thấy mức 0 | chân chịu được?
+0.0 V | 5.0 V, đọc là 1 | 0.0 V, đọc là 0 | trong giới hạn
+0.5 V | 4.5 V, đọc là 1 | -0.5 V, đọc là 0 | trong giới hạn
+1.0 V | 4.0 V, đọc là 1 | -1.0 V, đọc là 0 | VƯỢT -0.5..5.5 V, có thể hỏng chân
+2.0 V | 3.0 V, đọc là 1 | -2.0 V, đọc là 0 | VƯỢT -0.5..5.5 V, có thể hỏng chân
-1.0 V | 6.0 V, đọc là 1 | 1.0 V, đọc là 0 | VƯỢT -0.5..5.5 V, có thể hỏng chân
-2.0 V | 7.0 V, đọc là 1 | 2.0 V, KHÔNG XÁC ĐỊNH | VƯỢT -0.5..5.5 V, có thể hỏng chân</div>
<p>Khi lệch +0,5 V thì vẫn đọc đúng, nhưng mức 0 đã là −0,5 V, sát giới hạn chân. Lệch +1,0 V trở đi, dù "đọc đúng" nhờ ngưỡng, điện áp ở chân <em>đã vượt giới hạn</em> (−1,0 V), có thể làm hỏng chân hoặc chip theo thời gian. Hàng +2,0 V còn một điểm tinh vi: mức 1 chỉ còn đúng 3,0 V, vừa chạm ngưỡng tối thiểu 0,6 × VCC, nên chương trình in "đọc là 1" nhưng thực tế gần như không còn dư địa: chỉ cần một chút nhiễu làm tụt thêm vài chục mV là mức 1 rơi vào vùng không xác định và bên thu đọc sai. Lệch −2,0 V thì mức 0 trở thành 2,0 V, rơi vào vùng <strong>không xác định</strong> (không phải 0 cũng không phải 1), và mức 1 thành 7,0 V, quá cao với chân. Còn khi mass hoàn toàn "lơ lửng" thì lệch có thể là bất kỳ giá trị nào, đổi theo thời gian: dữ liệu lúc đúng lúc sai, đúng kiểu "servo rung lắc lung tung" mà IOT102 nhắc.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Sai</span><span class="lz-t">Chỉ nối dây tín hiệu</span><span class="lz-d">Hai nguồn riêng, hai điểm 0 V không liên quan nhau: bên thu không biết gốc đo.</span></div>
  <div class="lz-step"><span class="lz-k">Đúng</span><span class="lz-t">Nối chung GND</span><span class="lz-d">Một dây nối cực âm nguồn A với cực âm nguồn B: hai bên cùng gốc đo.</span></div>
  <div class="lz-step"><span class="lz-k">Đừng</span><span class="lz-t">Nối chung cả cực dương</span><span class="lz-d">Nối cực + của hai nguồn khác nhau thì hai nguồn "giằng co", dòng có thể chảy từ nguồn này sang nguồn kia: chỉ nối chung mass, không nối chung cực dương.</span></div>
</div>

<h4>Dây mass dùng chung với động cơ: nối hình sao</h4>
<p>Dây dẫn có điện trở nhỏ nhưng không bằng 0. Nếu dòng động cơ (vài trăm mA tới vài A) và dòng cảm biến cùng quay về qua <strong>một đoạn dây mass chung</strong>, đoạn dây đó có <code>V = I × R</code> và "nhấc" mass của chip lên so với mass nguồn. Chương trình in phần 2 của <code>05-mass-chung.c</code> với <strong>giả định</strong> đoạn dây chung 0,15 Ω, cảm biến cấp đúng 2,50 V ở điểm sạch, chip nối vào đoạn dây chung:</p>
<div class="out">== 2. Cảm biến 2.50 V dùng chung dây mass với động cơ (dây 0.15 ohm) ==
dòng động cơ | mass nhấc | ADC (dây chung) | ADC (nối sao)
   0 mA | 0.000 V | 512 | 512
 300 mA | 0.045 V | 502 | 512
1000 mA | 0.150 V | 481 | 512
2000 mA | 0.300 V | 450 | 512</div>
<p>Cùng một cảm biến 2,50 V, nhưng khi động cơ chạy 2 A thì số ADC từ 512 giảm còn 450. Vì sao đúng 512 và 450? ADC đo <em>hiệu</em> giữa chân cảm biến và chân GND của chính chip, và ví dụ <strong>giả định</strong> VCC so với GND của chip luôn đủ 5 V (tham chiếu 5 V, thang 1024): 2,50 ÷ 5 × 1024 = 512. Khi mass của chip bị nhấc lên 0,3 V (2 A × 0,15 Ω), chip thấy cảm biến chỉ cao hơn mass của nó 2,50 − 0,30 = 2,20 V, nên số ADC là 2,20 ÷ 5 × 1024 ≈ 450: mass chip cao lên bao nhiêu thì cảm biến "thấp đi" bấy nhiêu. Nếu bạn chuyển ra nhiệt độ hay khoảng cách, đó là sai số lớn mà phần mềm không phát hiện được. Cách phòng gọi là <strong>nối đất hình sao</strong> (star ground): kéo mass của từng nhóm (động cơ, cảm biến, chip) riêng về <em>một điểm chung duy nhất</em> ở cực âm nguồn, để dòng nặng của động cơ không chạy qua đoạn dây mà cảm biến dùng chung. Cột "ADC (nối sao)" luôn là 512.</p>
<div class="callout warn"><strong>Mass không phải đất.</strong> "GND" trong mạch pin/USB chỉ là điểm 0 V của chính mạch đó, không liên quan đến đất (earth) của ổ cắm tường. Đừng bao giờ nối mass của mạch học tập với dây trung tính hay dây nóng của điện lưới 220 V: khi chưa có người hướng dẫn, dùng mô phỏng hoặc mô-đun relay cách ly.</div>

<h3>4. Cấp nguồn riêng cho động cơ</h3>
<p>Động cơ và servo là tải "khó tính": lúc <strong>khởi động</strong> hay <strong>bị kẹt</strong> chúng kéo dòng gấp nhiều lần lúc quay đều. IOT102 (bài 6.3) ghi servo SG90 nhỏ hút khoảng 100–250 mA khi chuyển động và có thể vọt trên 500 mA lúc khởi động hoặc kẹt. Nếu nguồn của động cơ <em>dùng chung</em> với nguồn của vi điều khiển, cú giật dòng đó làm điện áp ở chip tụt (đúng như mục 1: điện trở trong nguồn × dòng), và chip có mạch phát hiện <strong>sụt áp</strong> (brown-out detection) sẽ tự <strong>reset</strong>. Chuyện này gọi là <strong>brown-out</strong>: nguồn không mất hẳn, chỉ tụt thấp vừa đủ để chip khởi động lại (↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">5.5</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-4-do-tin-cay">14.4</a>).</p>
<p>Chương trình <code>06-nguon-dong-co.c</code> mô phỏng theo thời gian: nguồn 5 V qua điện trở Rs, nút nguồn có tụ, chip hút 60 mA, động cơ hút xung 800 mA rồi 200 mA. Cách tính (phương pháp Euler): chia thời gian thành các bước nhỏ 10 µs; ở mỗi bước, điện áp tụ đổi một lượng bằng <code>(dòng vào − dòng ra) ÷ C × 10 µs</code>, trong đó dòng vào là dòng chảy từ nguồn 5 V qua Rs tới tụ, dòng ra là dòng chip cộng dòng động cơ. Cột <strong>Vmin</strong> là điện áp thấp nhất mà nút nguồn (chân nguồn của chip) từng tụt xuống trong cả lần chạy. <strong>Giả định ví dụ</strong>: Rs = 3,0 Ω (dây USB mảnh cộng nguồn yếu), tụ sẵn trên board 10 µF, ngưỡng reset 2,7 V (chỉ là giả định để minh hoạ, không phải cấu hình brown-out mặc định của chip nào; hãy xem datasheet chip bạn dùng). Hai loại xung: 2 ms (cú giật ngắn) và 60 ms (động cơ kéo dài):</p>
<div class="out">== Nguồn 5 V qua Rs = 3.0 ohm, vi điều khiển 60 mA (giả định ở dòng đầu) ==
cách cấp nguồn | xung khởi động | Vmin | kết quả
chung nguồn, tụ 10 uF | 2 ms | 2.42 V | RESET sau 0.06 ms
chung nguồn, thêm tụ 1000 uF | 2 ms | 3.66 V | sống, không reset
nguồn động cơ RIÊNG (mass nối chung) | 2 ms | 4.82 V | sống, không reset
chung nguồn, tụ 10 uF | 60 ms | 2.42 V | RESET sau 0.06 ms
chung nguồn, thêm tụ 1000 uF | 60 ms | 2.42 V | RESET sau 6.50 ms
nguồn động cơ RIÊNG (mass nối chung) | 60 ms | 4.82 V | sống, không reset</div>
<p>Ba bài học từ bảng này. (1) Dùng chung nguồn với tụ nhỏ thì reset gần như tức thì, ở cả hai độ dài xung. (2) Thêm tụ 1000 µF <strong>cứu được cú giật ngắn 2 ms</strong> (nguồn chỉ tụt xuống 3,66 V) nhưng <strong>không cứu được xung dài 60 ms</strong>: tụ chỉ là bể nhỏ, hết bể thì nguồn lại tụt, chip reset sau 6,5 ms. (3) Chỉ có <strong>nguồn riêng cho động cơ</strong> (mass nối chung với chip) mới giữ nguồn chip ở 4,82 V trong mọi trường hợp. Lưu ý đây là mô hình với số giả định để thấy xu hướng, không phải đo thật.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hai nguồn tách nhau</div><div class="lz-nsub">Nguồn A (USB hoặc pin nhỏ) nuôi vi điều khiển và cảm biến. Nguồn B (pin hoặc bộ nguồn có dòng đủ lớn) chỉ nuôi động cơ hoặc servo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nối chung GND, không nối chung cực dương</div><div class="lz-nsub">Một dây GND nối nguồn A, nguồn B và board. Chân tín hiệu từ board đi qua mạch lái (cầu H, transistor/MOSFET, mô-đun driver) chứ không nối thẳng vào động cơ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Linh kiện bảo vệ</div><div class="lz-nsub">Diode dập xung ngược ngang cuộn dây động cơ/relay (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a>); tụ gốm 100 nF cạnh chân nguồn chip và tụ lớn hơn gần động cơ (bài 2.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nối sao</div><div class="lz-nsub">Dòng nặng của nguồn B quay về cực âm B; chỉ một điểm duy nhất nối cực âm B với mass của board (mục 3).</div></div></div>
</div>
<div class="callout danger"><strong>Không nối thẳng động cơ hay relay vào chân vi điều khiển.</strong> Một chân Arduino UNO chỉ chịu được vài chục mA (bài 1.3), còn động cơ cần hàng trăm mA và còn sinh xung điện áp ngược khi ngắt. Luôn đi qua mạch lái (transistor/MOSFET ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, cầu H ở bài 9.4) có diode dập xung.</div>

<h3>5. Cổng USB: ngân sách dòng</h3>
<p>Phần lớn board học tập chạy từ cổng <strong>USB</strong> của máy tính (5 V). Cổng USB 2.0 theo chuẩn cấp 5 V và <strong>tối đa khoảng 500 mA</strong> sau khi thiết bị "thương lượng" với máy; lúc mới cắm, mức mặc định thấp hơn nhiều. Bộ sạc điện thoại có thể cấp dòng lớn hơn, nhưng thiết bị chỉ được hút phần mình xin theo chuẩn, nên đừng giả định "sạc nhanh thì cấp bao nhiêu cũng được". Theo tài liệu Arduino UNO, board có cầu chì tự phục hồi bảo vệ cổng USB của máy khi dòng vượt khoảng 500 mA. Dây USB mảnh và đầu nối lỏng thêm điện trở nối tiếp, làm board nhận điện áp thấp hơn 5 V khi dòng lớn.</p>
<p>Cách làm việc như người chuyên nghiệp: lập <strong>bảng ngân sách dòng</strong> (power budget). Liệt kê từng khối, dòng đỉnh của nó, cộng lại, so với giới hạn nguồn và chừa dư. Chương trình <code>07-ngan-sach-dong.c</code> làm việc đó với <strong>dòng giả định</strong> (thay bằng số trong datasheet linh kiện của bạn) và <strong>giả định</strong> dây 0,3 Ω khứ hồi:</p>
<div class="out">== Ngân sách dòng cổng USB 2.0 (500 mA) ==

-- A: board + 4 LED + 2 cảm biến --
  vi điều khiển: 1 x 50 mA = 50 mA
  LED: 4 x 15 mA = 60 mA
  cảm biến: 2 x 10 mA = 20 mA
  Tổng dòng đỉnh: 130 mA   giới hạn 500 mA   còn dư: 370 mA
  Sụt áp trên dây: 0.039 V  -&gt; board nhận 4.96 V
  Kết luận: đủ, nhưng nên chừa dư

-- B: A + một servo lúc khởi động --
  vi điều khiển: 1 x 50 mA = 50 mA
  LED: 4 x 15 mA = 60 mA
  cảm biến: 2 x 10 mA = 20 mA
  servo nhỏ, đỉnh: 1 x 500 mA = 500 mA
  Tổng dòng đỉnh: 630 mA   giới hạn 500 mA   còn dư: -130 mA
  Sụt áp trên dây: 0.189 V  -&gt; board nhận 4.81 V
  Kết luận: VƯỢT giới hạn, cần nguồn riêng</div>
<p>Board với 4 LED và 2 cảm biến chỉ dùng 130 mA, dư nhiều. Thêm một servo lúc khởi động thì tổng dòng đỉnh 630 mA, vượt 500 mA: cần nguồn riêng cho servo, đúng như mục 4. (Trường hợp C trong tệp còn nặng hơn: 2 servo và một dải LED, tổng 2050 mA.) Dải LED nhiều bóng và servo là hai thứ hay làm "cháy ngân sách" nhất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cắm thêm một thứ vào 5 V của board "chắc là được".</strong> Chân 5V của UNO lấy từ cổng USB, nên mọi thứ bạn cắm vào đó nằm chung ngân sách 500 mA với chính chip. Mỗi lần thêm một tải, hãy cộng lại <em>dòng đỉnh</em>, không phải dòng trung bình.</p></div>

<h3>6. Bên trong chip: ADC đo theo nguồn, và báo pin yếu đúng cách</h3>
<p>Nguồn sụt không chỉ làm chip reset; nó còn <strong>làm lệch phép đo</strong>. Ở bài 1.3 bạn biết ADC đổi điện áp thành số 0–1023 so với điện áp tham chiếu (reference); trên Arduino UNO mặc định điện áp tham chiếu <em>chính là VCC</em> (nguồn của chip). Nếu VCC không còn 5 V mà firmware vẫn giả định 5000 mV khi đổi, kết quả sai. Chương trình <code>09-adc-vcc.c</code> cho cảm biến đúng 2,50 V và đổi VCC; phần 2 dùng mẹo đo nguồn tham chiếu nội (cỡ 1,1 V; <strong>giả định</strong> đúng 1,100 V, thực tế mỗi chip lệch chút, xem datasheet ATmega328P) để suy ra VCC:</p>
<div class="out">== 1. Cảm biến 2.50 V, firmware tưởng VCC = 5000 mV ==
VCC thật | số ADC | firmware tính ra | sai lệch
5.0 V | 512 | 2500 mV | +0 mV
4.6 V | 556 | 2714 mV | +214 mV
4.2 V | 609 | 2973 mV | +473 mV
3.3 V | 775 | 3784 mV | +1284 mV

== 2. Đo tham chiếu 1.1 V để suy ra VCC (VCC = 1.1 V x 1024 / số ADC) ==
VCC thật | số ADC của 1.1 V | VCC suy ra
5.0 V | 225 | 5006 mV
4.6 V | 244 | 4616 mV
4.2 V | 268 | 4202 mV
3.3 V | 341 | 3303 mV</div>
<p>Phép tính của phần 2 chỉ là một dòng nhân và chia số nguyên (<code>raw</code> là số ADC đọc được từ nguồn 1,1 V):</p>
<pre><code class="language-c">    for (int i = 0; i &lt; 4; i++) {
        int raw = (int)(1.100 / vcc[i] * 1024.0);
        printf("%.1f V | %d | %d mV&#92;n", vcc[i], raw, (int)(1100L * 1024L / raw));
    }</code></pre>
<p>Khi VCC còn 4,2 V, cảm biến 2,50 V bị firmware tính thành 2973 mV (lệch +473 mV). Mẹo ở phần 2: ADC của chip tự đo mức 1,1 V, và số đọc ra lớn dần khi VCC giảm, nên từ số đó suy ngược được VCC (trong mô hình này sai lệch chỉ từ 2 đến 16 mV, do làm tròn số nguyên). Các mạch đo pin chuyên nghiệp dùng đúng ý này, và đó cũng là lý do bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> dành riêng một mục cho điện áp tham chiếu.</p>
<p>Tiếp theo là một bài toán firmware thật: <strong>báo pin yếu</strong>. Cách ngây thơ "điện áp pin dưới ngưỡng thì bật đèn" có lỗi rõ ràng, vì mục 1 cho thấy động cơ khởi động làm điện áp pin tụt tức thời. Chương trình <code>08-pin-yeu.c</code> đọc pin qua cầu chia áp (hàm <code>battery_mv()</code> y như bài 1.3) và so ba cách. <strong>Giả định</strong>: bộ 4 pin AA có điện áp hở giảm từ 5,4 V xuống 4,5 V trong 60 lần đo, Rin 0,9 Ω, động cơ khởi động ở lần đo 10, 25, 40 (1,2 A trong hai lần đo liền), ngưỡng báo yếu 4800 mV, hết yếu khi trên 5000 mV. Hai kỹ thuật dùng ở đây: <strong>lọc EMA</strong> (exponential moving average: trung bình trượt, mỗi mẫu mới chỉ kéo giá trị lọc đi một phần tám, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">8.2</a>) và <strong>ngưỡng có trễ</strong> (hysteresis: bật ở một mức, chỉ tắt ở mức khác, để đèn không nhấp nháy quanh ngưỡng).</p>
<pre><code class="language-c">typedef struct { uint32_t ema_mv; int low; int khoi_tao; } Pin;

/* lọc EMA: ema = ema + (mau - ema) / 8, rồi áp ngưỡng có trễ (hysteresis) */
static int cap_nhat(Pin *p, uint32_t mv) {
    if (!p-&gt;khoi_tao) { p-&gt;ema_mv = mv; p-&gt;khoi_tao = 1; }
    else p-&gt;ema_mv = p-&gt;ema_mv + (int32_t)(mv - p-&gt;ema_mv) / 8;
    if (!p-&gt;low &amp;&amp; p-&gt;ema_mv &lt; LOW_MV) p-&gt;low = 1;
    else if (p-&gt;low &amp;&amp; p-&gt;ema_mv &gt; OK_MV) p-&gt;low = 0;
    return p-&gt;low;
}</code></pre>
<p>Đọc đoạn mã. <code>Pin</code> là một <code>struct</code> (gói vài biến thành một khối: ở đây gồm giá trị lọc <code>ema_mv</code>, cờ <code>low</code> và cờ <code>khoi_tao</code>). Hàm nhận con trỏ <code>Pin *p</code> (địa chỉ của khối đó), nên <code>p-&gt;ema_mv</code> nghĩa là "trường <code>ema_mv</code> của khối ở địa chỉ <code>p</code>"; nhờ vậy hàm sửa trực tiếp trạng thái được lưu giữa các lần gọi. Phép <code>/ 8</code> trên số nguyên 32 bit có dấu chính là "một phần tám". Kết quả chạy trên máy tính:</p>
<div class="out">Lần |  Vhở  | tải | mV đo | ngây thơ | lọc+trễ | đo lúc tắt tải
0 | 5.40 V | - | 5388 | ok | ok | ok
10 | 5.25 V | có | 4153 | YẾU | ok | ok
11 | 5.23 V | có | 4137 | YẾU | ok | ok
20 | 5.09 V | - | 5082 | ok | ok | ok
25 | 5.02 V | có | 3922 | YẾU | ok | ok
26 | 5.00 V | có | 3909 | YẾU | ok | ok
30 | 4.94 V | - | 4932 | ok | ok | ok
40 | 4.79 V | có | 3693 | YẾU | YẾU | ok
41 | 4.77 V | có | 3678 | YẾU | YẾU | ok
50 | 4.64 V | - | 4625 | YẾU | YẾU | YẾU
59 | 4.50 V | - | 4488 | YẾU | YẾU | YẾU

Số lần đèn báo đổi trạng thái: ngây thơ = 5, lọc+trễ = 1, đo lúc tắt tải = 1
Lần đo đầu tiên báo YẾU: ngây thơ = lần 10, lọc+trễ = lần 40, đo lúc tắt tải = lần 46</div>
<p>Cách ngây thơ đổi trạng thái 5 lần (đèn nhấp nháy mỗi khi động cơ chạy), và báo YẾU ngay lần 10, khi pin thật còn 5,25 V: <em>báo sai</em>. Lọc cộng ngưỡng có trễ đổi một lần và không bị lừa ở lần 10 và 25, nhưng ở lần 40 các cú sụt kéo giá trị lọc xuống nên nó báo gần đúng lúc pin chạm 4,79 V. Cách tốt nhất trong ví dụ là <strong>dừng động cơ rồi mới đo</strong>: đổi trạng thái đúng một lần, dựa trên điện áp hở thật (nó báo ở lần 46 vì bộ lọc EMA có độ trễ; muốn nhanh hơn thì giảm hằng số lọc). Hàm <code>cap_nhat()</code> là hàm thuần (không đụng phần cứng) nên người làm firmware chuyên nghiệp chạy kiểm thử nó trên máy tính trước, rồi dán đúng hàm đó vào sketch.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo pin lúc động cơ đang chạy.</strong> Điện áp lúc tải nặng thấp hơn điện áp thật của pin (do điện trở trong), nên đèn "pin yếu" bật sớm và nhấp nháy. Dừng tải vài mili-giây trước khi đo, lọc, và dùng ngưỡng có trễ.</p></div>

<h4>Pin Li-ion: đường cong xả khá phẳng nên đo điện áp chỉ ước được thô</h4>
<p>Điện áp pin Li-ion đổi rất ít suốt phần giữa chu kỳ xả: phần lớn dung lượng nằm trong dải khoảng 4,0 → 3,6 V (chỉ vài trăm mV), rồi mới rơi nhanh ở cuối; hình dạng đường cong tuỳ loại pin, nhiệt độ và dòng xả. Hệ quả: chênh vài chục mV đã ứng với hàng chục phần trăm dung lượng, mà điện áp đo lại sai lệch vì điện trở trong, nhiệt độ và ADC. Nên điện áp chỉ cho <em>ước lượng thô</em> kiểu "đầy / nửa / sắp hết", không cho "còn 63%". Muốn chính xác hơn dùng IC đo mức pin (fuel gauge, đếm điện tích vào ra). Dù vậy vẫn nên đo lúc đã dừng tải nặng (như trên) và lọc kết quả. Với tải nhỏ luôn chạy (đèn nguồn, cảm biến) không tắt được, hãy chấp nhận và đặt ngưỡng theo đúng trạng thái đo đó.</p>

<h4>Phép tính tuổi thọ pin chỉ đúng khi bạn biết dòng trung bình THẬT</h4>
<p>Công thức ở mục 1 (<code>mAh ÷ dòng</code>) cần dòng <em>trung bình</em>. Thiết bị IoT thật luân phiên giữa ngủ (dòng rất nhỏ) và thức dậy ngắn (dòng lớn). Ví dụ tính tay với giả định: thức 20 ms ở 150 mA, mỗi 60 giây một lần, phần còn lại ngủ ở 20 µA (0,020 mA). Điện tích mỗi chu kỳ: thức 150 × 0,02 = 3,0 mA·s, ngủ 0,020 × 59,98 ≈ 1,2 mA·s, tổng 4,2 mA·s ÷ 60 s ≈ 0,07 mA (70 µA). Hơn 70% điện đi vào 20 ms thức dậy, nên giảm số lần hoặc thời gian thức dậy hiệu quả hơn nhiều so với giảm nửa dòng ngủ. Con số "ngủ sâu 1 mA" ở mục 1 chỉ là giả định ví dụ; trên board phát triển thật, dòng ngủ thường bị đèn nguồn, chip USB-UART và dòng tự tiêu của ổn áp lấn át, nên dòng đo trên board cao hơn nhiều so với con số của riêng chip trong datasheet.</p>
<ul>
  <li><strong>Đồng hồ vạn năng</strong> ở thang mA hoặc µA, nối <strong>tiếp</strong> vào đường nguồn (cắt dây dương, đưa đồng hồ vào giữa), không bao giờ nối song song với nguồn ở thang đo dòng vì sẽ chập. Hợp với dòng ổn định (ví dụ chỉ trạng thái ngủ), nhưng chậm và có điện áp gánh làm tụt nguồn, nên không bắt được đỉnh vài mili-giây.</li>
  <li><strong>Dụng cụ chuyên đo dòng</strong> (power profiler như Nordic PPK2 hay Joulescope, hoặc điện trở shunt nhỏ cộng dao động ký) ghi dòng theo thời gian rồi tích phân ra trung bình qua nhiều chu kỳ thức/ngủ.</li>
  <li><strong>Board còn nhiều tải khác chạy cùng</strong> (đèn nguồn, cảm biến, chip USB): đo hai lần, toàn board rồi tháo hoặc ngắt từng khối, và lấy hiệu; hoặc cấp nguồn riêng cho đúng khối cần biết. Luôn ghi rõ đã đo ở đâu: đo ở phía pin tính cả dòng tự tiêu của ổn áp, đo sau ổn áp thì không.</li>
</ul>
<p>Cách đo và đọc dụng cụ nằm ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a>; cách thiết kế chu kỳ ngủ/thức nằm ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>.</p>

<h3>Chạy thử từng bước</h3>
<p>Bạn cần Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>/<code>clang</code>). Mở terminal ở thư mục chứa các tệp của bài, rồi:</p>
<ol>
  <li>Biên dịch và chạy chương trình đầu: <code>cc -std=c11 -Wall -O2 -o 01-pin-mah 01-pin-mah.c -lm</code> rồi <code>./01-pin-mah</code> (Windows: <code>01-pin-mah.exe</code>). Đối chiếu từng dòng với output trong bài.</li>
  <li>Lặp lại với <code>02-noi-tro-pin</code> đến <code>09-adc-vcc</code>. Mỗi chương trình in tiêu đề từng phần, có ghi rõ giả định ở dòng đầu.</li>
  <li>Mở một tệp <code>.c</code>, đổi một con số giả định (dung lượng pin, nhiệt trở, Rs…), biên dịch lại và đoán trước kết quả thay đổi thế nào, rồi chạy để kiểm.</li>
</ol>
<div class="note-ct">Mọi số trong các output là kết quả của <strong>mô hình với giả định ghi ở đầu mỗi chương trình</strong>, dùng để thấy xu hướng. Thông số thật (dung lượng, điện trở trong, dropout, ngưỡng reset, nhiệt trở) phải lấy từ datasheet của chính linh kiện bạn dùng.</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thí nghiệm không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ cần tài khoản khi lưu hoặc chia sẻ). Nếu muốn bám lab trường, mạch tương tự dựng được trong <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> (tài khoản Autodesk miễn phí, bạn tự tạo) với linh kiện pin và nguồn có sẵn trong thư viện.</p>
<p><strong>A. Falstad — nhìn pin có điện trở trong bị tụt áp.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy ngay, không tài khoản). Dùng menu <strong>Draw</strong> thêm nguồn điện một chiều, hai điện trở và <strong>Ground</strong>; nối tiếp theo bảng:</p>
<table><thead><tr><th>Linh kiện</th><th>Giá trị</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Nguồn DC</td><td>6 V (chuột phải, Edit)</td><td>⇒</td><td>cực (+) tới đầu trên của Rin; cực (−) tới Ground</td></tr>
<tr><td>Rin (điện trở trong)</td><td>1,2 Ω</td><td>⇒</td><td>đầu trên tới (+), đầu dưới tới điểm giữa</td></tr>
<tr><td>Tải</td><td>10 Ω (rồi đổi 5 Ω, 2,2 Ω)</td><td>⇒</td><td>đầu trên tới điểm giữa, đầu dưới tới Ground</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> với tải 10 Ω, điểm giữa khoảng 5,36 V và dòng khoảng 536 mA. Đổi tải thành 5 Ω thì điểm giữa khoảng 4,84 V (968 mA); đổi thành 2,2 Ω thì khoảng 3,88 V (1765 mA); đúng như phần cuối <code>02-noi-tro-pin.txt</code>. Sau đó đổi Rin thành 3,6 Ω (pin yếu): tải 10 Ω chỉ còn khoảng 4,41 V. (Nếu bạn không thấy số, rê chuột lên linh kiện hoặc bật hiển thị trong menu Options.)</p>
<p><strong>B. Wokwi — báo pin yếu bằng núm xoay làm "pin giả".</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm một biến trở (Potentiometer) và nối:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Biến trở</td><td>VCC</td><td>⇒</td><td>5V của UNO</td></tr>
<tr><td>Biến trở</td><td>GND</td><td>⇒</td><td>GND của UNO</td></tr>
<tr><td>Biến trở</td><td>SIG</td><td>⇒</td><td>A0 của UNO</td></tr>
</tbody></table>
<p>Biến trở đóng vai điểm giữa của cầu chia áp (R1 = 10 kΩ, R2 = 4,7 kΩ như bài 1.3) đo bộ pin. Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code>:</p>
<pre><code class="language-cpp">// Báo pin yếu: lọc EMA + ngưỡng có trễ. Biến trở ở A0 đóng vai cầu chia áp đo pin.
const uint32_t R1_OHM = 10000;
const uint32_t R2_OHM = 4700;
const uint32_t LOW_MV = 4800;   // dưới mức này: báo yếu
const uint32_t OK_MV  = 5000;   // trên mức này mới hết báo yếu

uint32_t emaMv = 0;
bool lowBattery = false;
bool started = false;

uint32_t battery_mv(uint16_t adc) {
  uint32_t pin_mv = (uint32_t)adc * 5000UL / 1024UL;
  return pin_mv * (R1_OHM + R2_OHM) / R2_OHM;
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  uint32_t mv = battery_mv(analogRead(A0));
  if (!started) { emaMv = mv; started = true; }
  else emaMv = emaMv + (int32_t)(mv - emaMv) / 8;      // lọc EMA, hệ số 1/8

  if (!lowBattery &amp;&amp; emaMv &lt; LOW_MV) lowBattery = true;
  else if (lowBattery &amp;&amp; emaMv &gt; OK_MV) lowBattery = false;

  digitalWrite(LED_BUILTIN, lowBattery ? HIGH : LOW);
  Serial.print("raw mV="); Serial.print(mv);
  Serial.print("  loc mV="); Serial.print(emaMv);
  Serial.print("  yeu="); Serial.println(lowBattery ? "CO" : "khong");
  delay(200);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt hàm <code>cap_nhat()</code> và <code>battery_mv()</code> của demo <code>08-pin-yeu.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> cửa sổ Serial in mỗi 0,2 giây một dòng. Xoay núm sao cho <code>raw mV</code> trên khoảng 5100 thì <code>yeu=khong</code>; xoay xuống dưới khoảng 4800 thì sau vài dòng (do bộ lọc có độ trễ) đèn L trên board sáng và <code>yeu=CO</code>; phải xoay lên trên khoảng 5000 thì đèn mới tắt (đó là ngưỡng có trễ). Giá trị <code>raw mV</code> tương ứng <code>analogRead</code> khoảng 314 (4800 mV) và 327 (5000 mV); mô phỏng có thể lệch 1–2 đơn vị.</p>
<p><strong>C. Wokwi — servo: cách nối nguồn riêng.</strong> Dự án Wokwi Arduino UNO mới, thêm một servo và nối như cột "Mô phỏng". Cột "Board thật" là cách đúng khi làm bằng phần cứng:</p>
<table><thead><tr><th>Dây servo</th><th>Mô phỏng Wokwi ⇒</th><th>Board thật ⇒</th></tr></thead><tbody>
<tr><td>PWM (tín hiệu)</td><td>chân 9 của UNO</td><td>chân 9 của UNO</td></tr>
<tr><td>V+ (đỏ)</td><td>5V của UNO (mô phỏng không bị sụt áp)</td><td><strong>nguồn 5 V riêng</strong> (pin hoặc bộ nguồn đủ dòng), không lấy từ chân 5V của board</td></tr>
<tr><td>GND (nâu/đen)</td><td>GND của UNO</td><td>GND của nguồn riêng <strong>và</strong> GND của UNO nối chung</td></tr>
</tbody></table>
<pre><code class="language-cpp">#include &lt;Servo.h&gt;
Servo s;

void setup() {
  s.attach(9);
}

void loop() {
  for (int a = 0; a &lt;= 180; a += 2) { s.write(a); delay(15); }
  for (int a = 180; a &gt;= 0; a -= 2) { s.write(a); delay(15); }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌.) <strong>Bạn sẽ thấy:</strong> servo quét qua lại từ 0° tới 180°. Mô phỏng <em>không</em> tái hiện sụt nguồn nên chạy trơn tru: sự cố ở mục 4 chỉ xuất hiện trên phần cứng thật, và đó là lý do bài này dùng chương trình tính (<code>06-nguon-dong-co.c</code>) để cho bạn thấy.</p>
<div class="callout warn"><strong>Chú ý khi làm trên board thật:</strong> không nối ngược cực pin; dùng pin AA trong hộp pin thay vì tự chế pin lithium; tắt nguồn trước khi đổi dây; chạm vào vật kim loại nối đất để xả tĩnh điện trước khi cầm board. <strong>Không nối thẳng động cơ hay relay vào chân vi điều khiển.</strong> Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, nguồn là chuyện được kiểm tra có quy trình, vì lỗi nguồn khó tìm và đắt khi đã ra thị trường:</p>
<ul>
  <li><strong>Cây nguồn</strong> (power tree): một sơ đồ ghi từ nguồn gốc qua từng ổn áp tới từng chip, kèm điện áp và dòng đỉnh mỗi nhánh. Đây là bảng ngân sách dòng của mục 5, làm cho cả thiết bị.</li>
  <li><strong>Review sơ đồ nguyên lý</strong> (schematic review): người review hỏi: ổn áp có chịu nhiệt ở dòng đỉnh không (mục 2)? dropout còn đủ khi pin cạn không? có diode hoặc MOSFET chống cắm ngược (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>)? có cầu chì và tụ lọc? mass của động cơ và cảm biến nối thế nào (mục 3)?</li>
  <li><strong>Đọc datasheet</strong> của ổn áp: điện áp vào tối đa, dropout, dòng ra tối đa, nhiệt trở, tụ khuyến nghị ở chân vào/ra. Datasheet của vi điều khiển: dải điện áp hoạt động, cấu hình brown-out.</li>
  <li><strong>Thử nghiệm với nguồn phòng lab</strong> có giới hạn dòng (current limit): lần đầu cấp điện cho board mới luôn cho giới hạn dòng thấp để chập mạch không làm cháy. Dùng dao động ký (oscilloscope) xem điện áp nguồn lúc động cơ khởi động, thay vì đoán (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a> bắt đầu về đo đạc).</li>
  <li><strong>Đo dòng trung bình thật</strong>: tuổi thọ pin được xác nhận bằng dụng cụ chuyên đo dòng (power profiler) trên đúng phần cứng, qua nhiều chu kỳ ngủ/thức, kèm ghi chú đã đo ở trước hay sau ổn áp và đã tắt những tải nào; phép tính trên giấy chỉ là ước lượng ban đầu (mục 6; ↪ bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>).</li>
  <li><strong>Kiểm thử sụt nguồn</strong>: hạ dần điện áp nguồn, kiểm firmware phản ứng đúng (reset sạch, không ghi hỏng bộ nhớ). Hàm đo pin được kiểm thử đơn vị trên máy tính như <code>08-pin-yeu.c</code> trước khi nạp; quy tắc code như MISRA C khuyến khích kiểu số có kích thước rõ (<code>uint32_t</code>).</li>
  <li><strong>An toàn pin lithium</strong>: ổn áp cho Li-ion phải tính cả dải 4,2 → 3,0 V và đỉnh dòng Wi-Fi; dùng mạch bảo vệ, thử nghiệm theo quy trình riêng của công ty và tiêu chuẩn vận chuyển pin; không tự ý thay pin tuỳ tiện.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao servo làm board Arduino tự khởi động lại, và sửa thế nào?"</strong><br /><em>Trả lời ngắn:</em> Lúc khởi động hoặc kẹt, servo kéo dòng lớn; nguồn dùng chung có điện trở trong (và dây mảnh) nên điện áp ở chip tụt dưới ngưỡng và chip reset (brown-out). Sửa: cấp nguồn riêng cho servo có dòng đủ lớn, <strong>nối chung GND</strong> với board, thêm tụ lớn gần servo để hấp thụ cú giật ngắn; nhớ tụ không thay được nguồn đủ dòng.</li>
  <li><strong>"Ổn áp tuyến tính và buck khác nhau thế nào? Khi nào chọn cái nào?"</strong><br /><em>Trả lời ngắn:</em> Tuyến tính đốt phần chênh áp thành nhiệt (<code>P = (Vào − Ra) × I</code>), đơn giản, ít nhiễu, hợp tải nhỏ và chênh áp nhỏ hoặc tín hiệu analog nhạy. Buck đóng ngắt nhanh với cuộn cảm nên hiệu suất cao, hợp chênh áp lớn hoặc tải nặng và pin, nhưng phát nhiễu và phức tạp hơn. Chạy pin cần xem thêm dropout.</li>
  <li><strong>"Hai board nối dây tín hiệu mà không nối GND thì sao?"</strong><br /><em>Trả lời ngắn:</em> Bên nhận không có gốc 0 V chung nên điện áp tín hiệu lệch hoặc lơ lửng, dữ liệu lúc đúng lúc sai và có thể vượt giới hạn chân. Chỉ cần nối GND chung (không nối cực dương của hai nguồn khác nhau với nhau).</li>
  <li><strong>"Cấp nguồn cho ESP32 từ một viên Li-ion thì chọn ổn áp thế nào? Có nối thẳng sạc 5 V vào chân 3,3 V được không?"</strong><br /><em>Trả lời ngắn:</em> Pin đi từ 4,2 V xuống 3,0 V còn chip cần 3,3 V, nên dùng LDO dropout thấp (giữ 3,3 V tới khi pin còn khoảng 3,6 V) hoặc buck-boost nếu muốn dùng nốt dung lượng khi pin dưới khoảng 3,5 V; ổn áp phải chịu dòng đỉnh Wi-Fi hàng trăm mA. Tuyệt đối không nối 5 V vào chân 3,3 V: vượt giới hạn tối đa của chip và làm hỏng nó. 5 V chỉ vào cổng USB hoặc chân VIN/5V để ổn áp trên board hạ xuống.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả chín chương trình như ở "Chạy thử từng bước". Với <code>01-pin-mah.c</code>, đổi <code>cap</code> từ 2000.0 xuống 1000.0 rồi chạy lại: board + servo đang quay (250 mA) chạy được bao nhiêu giờ?</li>
  <li>Mở <code>03-ldo-buck.c</code>, đổi <code>theta</code> từ 50.0 xuống 25.0 (có tản nhiệt tốt hơn) và chạy lại. Hàng 7,5 V với 500 mA nóng lên bao nhiêu độ?</li>
  <li>Mở <code>06-nguon-dong-co.c</code>, đổi <code>rs</code> từ 3.0 xuống 1.0 (nguồn mạnh hơn, dây tốt hơn) và chạy lại. Với xung 2 ms, hàng chung nguồn tụ 10 µF còn reset không? Vmin bao nhiêu?</li>
  <li>Trên Falstad (🔌 A) dựng pin 6 V với Rin 1,2 Ω và tải 5 Ω, đọc điện áp tải. Trên Wokwi (🔌 B) xoay núm xem đèn L sáng ở mức nào, tắt ở mức nào.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) <code>01-pin-mah.txt</code> sau khi sửa in dòng "board + servo đang quay (250 mA) -&gt; 4.0 giờ"; (2) <code>03-ldo-buck.txt</code> sau khi sửa in hàng 7,5 V, 500 mA với "+ 31 C"; (3) <code>06-nguon-dong-co.txt</code> sau khi sửa in "sống, không reset" cho hàng tụ 10 µF xung 2 ms với Vmin 4.14 V, và bạn giải thích được vì sao nguồn mạnh hơn (Rs nhỏ) làm điều đó; (4) Falstad cho điện áp tải khoảng 4,84 V và Wokwi báo yếu khi núm hạ dưới khoảng 4800 mV.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">mAh (mili-ampe-giờ)</span><span class="v">đơn vị dung lượng pin; thời gian chạy ≈ mAh ÷ dòng tải mA, chưa phải năng lượng</span></div>
  <div class="kv"><span class="k">Internal resistance (điện trở trong)</span><span class="v">điện trở nhỏ nằm trong pin; dòng lớn làm điện áp ra tụt và sinh nhiệt</span></div>
  <div class="kv"><span class="k">Linear regulator: 78xx, LDO (ổn áp tuyến tính)</span><span class="v">hạ áp bằng cách đốt phần chênh thành nhiệt; dòng vào ≈ dòng ra</span></div>
  <div class="kv"><span class="k">Buck converter (ổn áp xung hạ áp)</span><span class="v">đóng ngắt nhanh cộng cuộn cảm và tụ; hiệu suất cao, có nhiễu đóng ngắt</span></div>
  <div class="kv"><span class="k">Dropout (điện áp rơi tối thiểu)</span><span class="v">mức chênh tối thiểu Vào − Ra để ổn áp tuyến tính còn giữ được điện áp ra</span></div>
  <div class="kv"><span class="k">Common ground (mass chung)</span><span class="v">nối GND của các mạch để cùng điểm 0 V; không nối chung cực dương</span></div>
  <div class="kv"><span class="k">Star ground (nối đất hình sao)</span><span class="v">kéo mass từng nhóm về một điểm chung để dòng nặng không làm lệch phép đo</span></div>
  <div class="kv"><span class="k">Brown-out (sụt áp làm reset)</span><span class="v">nguồn tụt thấp vừa đủ để chip tự khởi động lại, không mất hẳn nguồn</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nguồn phải <strong>đúng điện áp, đủ dòng, sạch</strong>; chip chết vì nguồn thường nhiều hơn vì mã.</li>
  <li>Thời gian chạy ≈ mAh ÷ dòng tải, nhưng so pin khác điện áp phải so <strong>Wh</strong>; pin có điện trở trong nên tải nặng làm điện áp tụt; tuổi thọ thật do <strong>dòng trung bình đo được</strong> (ngủ cộng các lần thức dậy) quyết định.</li>
  <li>Ổn áp tuyến tính đốt <code>(Vào − Ra) × I</code> thành nhiệt và cần dropout; buck hiệu suất cao hơn nhưng có nhiễu đóng ngắt; Li-ion 4,2 → 3,0 V cấp 3,3 V cần LDO dropout thấp hoặc buck-boost.</li>
  <li>Hai mạch phải <strong>nối chung GND</strong> (không nối chung cực dương); mass dùng chung với dòng nặng làm lệch phép đo, nên nối hình sao.</li>
  <li>Động cơ, servo, dải LED cần <strong>nguồn riêng</strong> và mạch lái có diode; không nối thẳng vào chân vi điều khiển; tụ chỉ cứu cú giật ngắn.</li>
  <li>Lập bảng ngân sách dòng bằng dòng đỉnh, đo pin lúc tắt tải, lọc, dùng ngưỡng có trễ, và đo dòng trung bình thật bằng đồng hồ nối tiếp hoặc dụng cụ chuyên.</li>
</ul>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino — UNO Rev3 (tài liệu chính thức)</span><span class="lc-sub">Nguồn cấp cho board: điện áp khuyến nghị ở jack/VIN, chân 5V và 3,3 V, dòng tối đa và cầu chì USB.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (trang sản phẩm và datasheet)</span><span class="lc-sub">Tìm mục điện áp hoạt động, brown-out detection, điện áp tham chiếu nội 1,1 V và Absolute Maximum Ratings của chân.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Bài có hình về công suất, watt, mAh và pin, đọc thêm cho mục 1 và mục 2.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — tài liệu</span><span class="lc-sub">Cách thêm linh kiện (biến trở, servo), nối dây và đọc Serial trên mô phỏng.</span></span>
</a>
<a class="link-card" href="https://www.ntsb.gov/investigations/accidentreports/reports/air1401.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">NTSB — báo cáo vụ pin lithium-ion của Boeing 787 (AIR-14/01)</span><span class="lc-sub">Báo cáo điều tra chính thức, đọc để thấy vì sao pin lithium cần mạch bảo vệ và thử nghiệm nghiêm ngặt.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Measuring safely: the multimeter and what it tells you|||1.5 — Đo đạc an toàn: đồng hồ vạn năng nói gì",
      slug: "emb-1-5-do-dac",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo áp, dòng, điện trở và thông mạch bằng đồng hồ vạn năng, hiểu vì sao nhầm chế độ đo dòng gây chập và vì sao điện lưới 220 V không tự đụng, qua chín chương trình chạy thật và mạch thử trên Falstad/Wokwi/Tinkercad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Electricity from zero</span>
<h2>The multimeter is the "console.log" of electronics: measure voltage in parallel, current in series, and mixing the two up is the fastest way to cause a short circuit</h2>
<p class="lead">Web programming has <code>console.log</code> and a debugger to look inside a running program. Electronics has the <strong>multimeter</strong>: a small instrument that shows you voltage, current, resistance, and whether a connection is complete. This lesson teaches four things: <strong>measuring voltage</strong> (in parallel), <strong>measuring resistance and continuity</strong> (with the power off), <strong>measuring current</strong> (in series, and why <em>leaving the meter in current mode and touching a power source causes a short circuit</em>), and why <strong>mains electricity at 220 V is not something you touch on your own</strong>. By the end you can predict the number the meter will show, pick the right dial position and jack, understand what is inside a meter, and see that your Arduino chip is itself a small voltmeter.</p>
<p>In IOT102 you built circuits on a breadboard and used Tinkercad (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Already covered in IOT102 lesson 3.1</a>: Ohm's law, breadboard; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">lesson 3.2</a>: KIT components; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">lesson 3.3</a>: circuit calculations). This lesson goes <strong>one level deeper</strong>: how a meter really measures, how it <em>changes the circuit</em> while measuring, why a wrong lead blows a fuse, and how measuring helps you find faults. You need <code>V = I × R</code> (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>), the voltage divider (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>) and power sources (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a>). <strong>You do not need a real meter</strong>: the calculations run as C programs on your computer and the circuits run on Falstad, Wokwi and Tinkercad in the 🔌 section; if you do own a cheap meter, practise with AA cells in a battery holder.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The meter and its three jacks</span><span class="lz-d">The dial chooses the job, the black lead stays in COM, the red lead changes jack with the job.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Measure voltage</span><span class="lz-d">In parallel with the part; the meter behaves like a very large resistor.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Resistance, continuity</span><span class="lz-d">Only with power off; the meter sends a small test current itself.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Measure current</span><span class="lz-d">Break the circuit and go in series; the meter behaves like a very small resistor.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The short-circuit mistake</span><span class="lz-d">Current mode placed across a source: huge current, blown fuse.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Inside, and 220 V</span><span class="lz-d">Every measurement is a voltage measurement; the chip measures voltage too; mains you do not touch.</span></div>
</div>

<h3>0. The multimeter: looking into a circuit with three numbers</h3>
<p>Think of your own trade: when a web page misbehaves you do not guess, you <code>console.log</code> the value of a variable. When a circuit does not work you do not guess either, you <strong>measure</strong>: does this pin have 5 V? is this wire broken? how much current flows through the LED? The multimeter answers these questions. Looking at one, you see three things:</p>
<ul>
  <li><strong>The display</strong> shows a number with its unit (V, mV, A, mA, Ω, kΩ, MΩ).</li>
  <li><strong>The rotary dial</strong> chooses the job and often also the <strong>range</strong> (the largest value that position can show, for example 2 V, 20 V or 200 V; a meter with <strong>auto-range</strong> picks the range itself). If you measure a current whose value you do not know, start at the <strong>largest</strong> range and step down. The dial chooses the job: DC voltage (symbol V with a straight bar), AC voltage (V with a wave), current (A), resistance (Ω), continuity (a speaker or wave symbol), diode test (an arrow touching a bar).</li>
  <li><strong>Two test leads and the jacks</strong>. The <strong>black</strong> lead always goes in the <strong>COM</strong> (common) jack. The <strong>red</strong> lead goes in the jack that matches the job: the one for voltage/resistance (usually marked V and Ω), the one for small current (mA) and the one for large current (usually marked 10A). Names and the number of jacks vary between meters, so <strong>read the labels on yours</strong>.</li>
</ul>
<p>The picture above shows a handheld multimeter: a large dial in the middle, the display on top, a red and a black test lead. Without the picture, just remember: <em>the dial picks the job, the black lead stays in COM, the red lead changes jack with the job</em>.</p>
<p>The table below is this lesson's "highway code". You will come back to it many times. The most important parts are the last two columns: <strong>how it connects to the circuit</strong> and <strong>what state the circuit must be in</strong>.</p>
<table><thead><tr><th>To measure</th><th>Dial</th><th>Red lead in</th><th>Connect to the circuit</th><th>Circuit state</th></tr></thead><tbody>
<tr><td>Voltage (V)</td><td>V (DC for batteries, USB, Arduino pins)</td><td>V/Ω jack</td><td><strong>In parallel</strong> with the part (the two leads touch its two ends)</td><td>Powered</td></tr>
<tr><td>Resistance (Ω)</td><td>Ω</td><td>V/Ω jack</td><td>In parallel with a part that is <strong>lifted out</strong> or isolated</td><td><strong>Power off</strong></td></tr>
<tr><td>Continuity</td><td>speaker/wave symbol</td><td>V/Ω jack</td><td>The two leads touch the two ends of the wire or joint under test</td><td><strong>Power off</strong></td></tr>
<tr><td>Current (A, mA)</td><td>A or mA (right range)</td><td>mA or 10A jack</td><td><strong>In series</strong>: cut the circuit open, the meter becomes a piece of wire</td><td>Powered, the riskiest case</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Leads + jacks</span><span class="lz-v">Choose the electrical path into the meter: the V/Ω jack goes through a very large resistance, the current jack through a very small one (sections 3 and 4).</span></div>
  <div class="lz-layer"><span class="lz-k">Dial + range</span><span class="lz-v">Switches in the right voltage divider, shunt resistor or test current source (section 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Analog-to-digital converter (ADC)</span><span class="lz-v">Measures one very small voltage and turns it into a countable number.</span></div>
  <div class="lz-layer"><span class="lz-k">Display</span><span class="lz-v">Shows the count with the decimal point and unit for that range.</span></div>
</div>
<p>The layers above show an idea that runs through the whole lesson: <strong>inside, a meter only knows how to measure one thing, a small voltage</strong>. Measuring current and resistance are both turned into measuring a voltage (section 5). That is why the jacks and the way you connect matter so much.</p>

<h3>1. Measuring voltage: in parallel, and predict first</h3>
<p>Remember lesson 1.1: voltage is the <em>difference</em> between two points, like the difference in water level height. So to measure voltage you place the two leads on <strong>the two points</strong> to compare: black on the lower point (usually GND), red on the higher one. The circuit stays intact; you only add "a ruler for height" beside it. That is a <strong>parallel</strong> connection.</p>
<p>The professional habit: <strong>predict first, then measure</strong>. If the reading differs from your prediction, something is wrong (a loose wire, a wrong part, a weak supply). The program <code>01-doc-ap-nham.c</code> uses the circuit of lesson 1.1 (5.0 V through 1000 Ω, node A, 2200 Ω, node B, 1800 Ω, then GND) and prints the numbers the meter <em>will</em> show for each lead placement (an ideal meter, worked by hand):</p>
<div class="out">== Nham truoc roi moi do (gia dinh: dong ho ly tuong) ==
Dong trong mach: 1.000 mA
Dien ap nut: 5V=5.00  A=4.00  B=1.80  GND=0.00

Cac phep do se ra:
  (do, den)     -&gt; so hien tren man hinh
  A  vs GND     -&gt; +4.00 V
  B  vs GND     -&gt; +1.80 V
  A  vs B       -&gt; +2.20 V   (la dien ap tren R2)
  B  vs A       -&gt; -2.20 V   (doi que: ra dau tru)
  5V vs A       -&gt; +1.00 V   (la dien ap tren R1)
  5V vs GND     -&gt; +5.00 V   (toan nguon)

== Don vi: V hay mV? ==
  4.00 V = 4000 mV   (neu man hinh ghi mV, nhan 0.001 de ra V)
  2.20 V = 2200 mV</div>
<p>Read the result. Red on A, black on GND: 4.00 V. Red on A and black on B (no GND needed): 2.20 V, exactly the voltage across the 2200 Ω resistor; that is a "difference", no 0 V point required. <strong>Swapping the leads shows a minus sign</strong> (−2.20 V): nothing is damaged, it only says the red lead is on the lower point. Finally, units: 4.00 V is also 4000 mV. When the screen says mV, the number is thousandths of a volt.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — misreading the unit (mV versus V, mA versus A).</strong> A correct number with the wrong unit is still a wrong answer. In 1999 NASA's Mars Climate Orbiter probe was lost because one piece of software supplied thrust data in pound-force seconds while another part of the system expected newton-seconds (NASA Mishap Investigation Board report, November 1999). You are not flying to Mars, but the principle is identical: <strong>always write the number together with its unit</strong>, and read the small letters next to the digits (mV, V, mA, A, kΩ, MΩ) before you trust the figure.</p></div>

<h4>The meter "eats" a little of the circuit: a voltmeter's input resistance</h4>
<p>No measuring instrument is completely invisible. A voltmeter (the meter in voltage mode) has a very large <strong>input resistance</strong>; many ordinary meters quote about 10 MΩ (see the manual of the one you use). When you touch the leads across a resistor, you in effect <strong>add a 10 MΩ resistor in parallel</strong> with it. In a circuit with small resistances this is negligible. In a circuit with large resistances the reading is visibly off. The program <code>02-tai-cua-dong-ho.c</code> tries a divider of two equal resistors (ideal midpoint 2.5 V) with the <strong>assumption</strong> that the meter's input resistance is 10 MΩ:</p>
<pre><code class="language-c">    for (int k = 0; k &lt; 5; k++) {
        double that = vcc * r[k] / (r[k] + r[k]);
        double r2_song = song_song(r[k], rm);               /* R2 // dong ho */
        double doc = vcc * r2_song / (r[k] + r2_song);
        printf("%-9s | %.3f V              | %.3f V     | %.1f mV&#92;n", ten[k], that, doc, (that - doc) * 1000);
    }</code></pre>
<div class="out">== Chia ap R1 = R2, nguon 5.0 V, dien tro vao dong ho gia dinh 10 Mohm ==
R1 = R2   | V that (khi chua do) | dong ho doc | lech
1 kohm    | 2.500 V              | 2.500 V     | 0.1 mV
10 kohm   | 2.500 V              | 2.499 V     | 1.2 mV
100 kohm  | 2.500 V              | 2.488 V     | 12.4 mV
1 Mohm    | 2.500 V              | 2.381 V     | 119.0 mV
10 Mohm   | 2.500 V              | 1.667 V     | 833.3 mV

== Cung mach 1 Mohm / 1 Mohm, doi dong ho ==
  1 Mohm (dong ho kem)   doc 1.667 V
  10 Mohm (pho bien)     doc 2.381 V
  1 Gohm (rat tot)       doc 2.499 V</div>
<p>The 1 kΩ and 10 kΩ rows: the meter reads almost exactly. The 1 MΩ row: the true midpoint is 2.5 V but the meter shows 2.381 V, 119 mV off, because R2 (1 MΩ) is pulled down to about 0.91 MΩ when in parallel with 10 MΩ. The 10 MΩ row is worse: 1.667 V, and you are measuring "the meter" more than the circuit. The second part of the output shows that a meter with a larger input resistance reads more truthfully. This is the <strong>loading effect</strong> of lesson 1.3, except that now the load is the measuring instrument.</p>
<div class="callout ok"><strong>Rule of thumb:</strong> when measuring voltage across large resistances (hundreds of kΩ and up), remember that the meter is a load. In ordinary Arduino circuits (much smaller resistances) an ordinary meter reads well.</div>

<h3>2. Measuring resistance and continuity: only with the power off</h3>
<p>In Ω mode the meter <strong>sends out a small current of its own</strong> through the leads, measures the voltage that appears, then computes <code>R = V ÷ I</code> (details in section 5). Two iron rules follow:</p>
<ul>
  <li><strong>The circuit must be off.</strong> If the circuit is powered, its own voltage adds to the measurement: wrong reading, and possible damage to the meter.</li>
  <li><strong>The meter sees every parallel path.</strong> The test current flows along every route it can find, so a resistor measured while still connected to other circuitry reads <em>lower</em> than its true value.</li>
</ul>
<p>The program <code>03-do-r-trong-mach.c</code> measures a resistor labelled 10 kΩ when another path runs beside it (that path is the rest of the circuit; the values are assumptions):</p>
<div class="out">== Do R1 = 10000 ohm khi con noi voi phan mach khac (ghi gia dinh o day) ==
duong song song khac | dong ho doc | nhan xet
khong co (ho mach)   |   10000 ohm | dung
 100000 ohm          |    9091 ohm | SAI: nho hon that
  10000 ohm          |    5000 ohm | SAI: nho hon that
   1000 ohm          |     909 ohm | SAI: nho hon that
    100 ohm          |      99 ohm | SAI: nho hon that

Quy tac: tat nguon, nhac mot dau chan cua R1 ra khoi mach roi moi do.</div>
<p>With a 10 kΩ path in parallel the meter reads 5000 Ω: half the true value although the resistor is perfectly fine. Beginners often think the resistor is faulty and replace it. <strong>The right way:</strong> power off, lift one leg of the resistor out of the circuit, then measure. Measuring a sensor's resistance (such as the LM35 or the photoresistor in IOT102) follows the same method.</p>
<h4>Continuity: the "beep" that saves hours</h4>
<p><strong>Continuity</strong> mode is a resistance measurement with a buzzer added: when the resistance between the leads is low enough, the meter beeps. (The threshold depends on the meter; trust the beep to tell you "connected", not "how well connected".) Use it with the power off to answer "is this point connected to that one?":</p>
<ul>
  <li>Is a jumper wire broken inside its insulation? (test both ends).</li>
  <li>Are two breadboard rows connected, or do two component legs accidentally touch?</li>
  <li>Is a fuse intact? Does a switch or button open and close properly?</li>
  <li>Are two pins on a printed circuit board bridged by solder? If <strong>two pins that should be separate make the meter beep</strong>, that is a short.</li>
</ul>
<p>The <strong>diode test</strong> mode shows the forward voltage of a diode or LED (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>) and tells you the polarity: one way the meter shows a number from a few tenths of a volt up to a few volts, the other way it shows overload (OL). Handy for finding the anode and cathode of an LED without guessing.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — measuring resistance while the circuit is still powered or a capacitor is still charged.</strong> The voltage already in the circuit pushes current into a meter in Ω mode (which is designed to cope only with tiny voltages), giving a garbage number and possibly damaging the meter's internal circuitry. Always unplug the supply, wait a few seconds, and if there is a large capacitor let it discharge (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a>) before measuring resistance or continuity.</p></div>

<h3>3. Measuring current: it must be in series, and the meter is a small resistor</h3>
<p>Measuring voltage is "placing a ruler beside the circuit". Measuring current is completely different: current is the amount of electricity <em>flowing through</em> a point each second, like counting the water passing through one cross-section of a pipe. To count it you must <strong>put the instrument right on the flow path</strong>. That means: switch off, <strong>cut the circuit at one place</strong>, then let the meter fill the gap like a piece of wire. That is a <strong>series</strong> connection. The red lead goes in the suitable current jack (mA or 10A), the dial to a current range, and only then do you switch on.</p>
<p>The picture above is a close-up of a meter's jacks with a red and a black lead. Without the picture, remember: <em>the black lead stays in COM; the red lead goes in the V/Ω jack for voltage and resistance, and in the mA or 10A jack for current</em>.</p>
<p>The price you pay: inside the current jack the meter puts <strong>a very small resistor</strong> (called a shunt, a "side resistor used for measuring") in series with the circuit. Current flowing through the shunt creates a little voltage, and the meter measures that voltage (section 5). That shunt also <strong>reduces the current</strong> slightly. The program <code>04-do-dong-burden.c</code> computes it for an LED circuit (5.0 V supply, 220 Ω resistor, LED dropping about 2.0 V, like the example in lesson 1.1; the numbers are assumptions):</p>
<div class="out">== Dong that khi chua gan dong ho: 13.636 mA ==

== Dien tro noi tiep cua dong ho (burden) lam dong doc bi thap di ==
R dong ho | dong ho doc | sut ap tren dong ho | thieu
  0.05 ohm |  13.633 mA  |    0.7 mV           | 0.003 mA
  1.00 ohm |  13.575 mA  |   13.6 mV           | 0.062 mA
 10.00 ohm |  13.043 mA  |  130.4 mV           | 0.593 mA
100.00 ohm |   9.375 mA  |  937.5 mV           | 4.261 mA

== Cach khac: do ap tren R roi tinh I = V / R (khong can cat mach) ==
Gia dinh: R nhan 220 ohm, sai so 5% -&gt; that nam trong 209..231 ohm; ap tren R do duoc 3.000 V
  tinh bang R nhan: I = 3.000 / 220 = 13.636 mA
  neu R that = 209 ohm, I that = 14.354 mA
  neu R that = 231 ohm, I that = 12.987 mA</div>
<p>First part: the true current is 13.636 mA. If the meter adds 0.05 Ω or 1 Ω in series, the reading hardly changes (13.633 and 13.575 mA). But if the range puts in 10 Ω or 100 Ω (some low-current ranges use a larger resistor to measure small currents accurately), the meter reads 13.043 mA, then 9.375 mA: <strong>the act of measuring has changed the thing measured</strong>. The "voltage lost across the meter" is called the <strong>burden voltage</strong>. To find its value, check the specification section of the meter's manual.</p>
<h4>Measuring current without cutting the circuit</h4>
<p>The last part of the output shows a trick people in the trade use all the time: <strong>measure the voltage across a resistor of known value and compute I = V ÷ R</strong>. No cutting, no risk of a short from a wrong lead. The price is accuracy: a resistor labelled 220 Ω has a real tolerance (assume 5%), so the true current could be 12.987 mA or 14.354 mA while you calculate 13.636 mA. For "is the LED running at around ten mA?", that is enough. When you need a truly accurate number (the sleep current of a battery device, say), then put the meter in series, or use a dedicated instrument (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>).</p>
<div class="callout warn"><strong>The current ranges have a fuse.</strong> The meter's current jacks are protected by an internal fuse: the mA jack usually takes small currents (enough for Arduino circuits), the 10A jack takes much more. If the meter reads 0 on a current measurement although you are sure current is flowing, the fuse may have blown in an earlier mistake. Replace it with exactly the type named in the manual; <strong>never replace it with wire or a larger fuse</strong>: the fuse is what protects you. Also check the manual to see whether the 10A jack has a fuse at all: many cheap meters have none there, or use a small glass fuse that cannot break a large short-circuit current. A good fuse is a <strong>high-breaking-capacity (HRC) fuse of exactly the type the manual lists</strong>. A meter without a proper fuse must not be used near a strong source (mains, large batteries, bench supplies).</div>

<h3>4. The short-circuit mistake: why it happens and how to avoid it</h3>
<p>Here is how it happens. You just measured current: dial on a current range, red lead in the current jack. Then you want the battery voltage: you touch the two leads to the battery terminals, <strong>forgetting to change the dial and the jack</strong>. Now the meter (a very small resistor) is connected <strong>in parallel across the source</strong>. By Ohm's law, <code>I = V ÷ R</code> with a very small R gives a very large I. That is a real <strong>short circuit</strong>, except that the "wire" doing the shorting is your own meter.</p>
<p>The program <code>05-do-dong-chap.c</code> computes the trend with the <strong>assumptions</strong>: the 10 A range has 0.05 Ω, leads and contacts add 0.10 Ω, a 10 A fuse, and sources with internal resistance as in lesson 1.4:</p>
<pre><code class="language-c">    for (int k = 0; k &lt; 4; k++) {
        double rtong = ds[k].rin + r_shunt + r_day;
        double i = ds[k].v / rtong;
        printf("%-36s | %7.1f A | %9.1f W       | %s&#92;n", ds[k].ten, i, i * i * r_shunt,
               i &gt; cau_chi ? "DUT (neu may co cau chi dung)" : "chiu duoc");
    }</code></pre>
<div class="out">== Dong ho dang o che do do DONG (jack dong lon), que dat vao hai cuc nguon ==
nguon                                | dong      | cong suat o shunt | cau chi 10 A
pin AA moi (Rin 0.2)                 |     4.3 A |       0.9 W       | chiu duoc
pin 9 V (Rin 2.0)                    |     4.2 A |       0.9 W       | chiu duoc
cong 5 V ly tuong, khong bao ve      |    33.3 A |      55.6 W       | DUT (neu may co cau chi dung)
luoi 220 V ly tuong (KHONG BAO GIO)  |  1466.7 A |  107555.6 W       | DUT (neu may co cau chi dung)

So sanh: do AP o cung diem do (dong ho tro lai che do V): dong qua dong ho = 5.0 / 10000000 = 0.5 uA</div>
<p>Read the result. A fresh AA cell gives about 4.3 A: still within the 10 A fuse but already enough to heat the cell and the leads. The ideal 5 V port (without any protection) gives about 33.3 A: far above 10 A, so the fuse blows (or, if the meter lacks the right fuse, something else breaks). The last row, mains 220 V, is only an ideal-model calculation to show <strong>a frightening order of magnitude</strong>: that is why you <strong>never</strong> put a meter in current mode across a wall socket. The real current is limited by the resistance of the supply network so it will not equal that number, but it is enough to cause an arc, blow the fuse violently, and injure the person holding the leads. The current through the meter when measuring <em>voltage</em> at the same point (the last line of the output) is only about 0.5 µA: tens of millions of times smaller.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Right</span><span class="lz-t">Measure current</span><span class="lz-d">Power off → cut the circuit → dial on a current range, red lead in the current jack → in series → switch on → read → switch off.</span></div>
  <div class="lz-step"><span class="lz-k">Right after</span><span class="lz-t">Return to default</span><span class="lz-d">Red lead back in the V/Ω jack, dial back to V: the habit that prevents the next short.</span></div>
  <div class="lz-step"><span class="lz-k">Wrong</span><span class="lz-t">Forget to return</span><span class="lz-d">Touch both terminals of a source with the red lead in a current jack: the meter becomes a "wire" between them.</span></div>
  <div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Huge current</span><span class="lz-d">Fuse blows, leads and cell heat up; on a strong source there can be sparks.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving the red lead in the current jack and then measuring voltage.</strong> Three habits avoid it: (1) <strong>after every current measurement, put the red lead back in the V/Ω jack and the dial back on V immediately</strong>, before doing anything else; (2) before touching a lead to a source, <em>look</em> at the dial and the jack once; (3) if you only need an estimate of current, measure the voltage across a resistor and calculate (section 3). Another help is a meter whose current jacks are designed more safely and fitted with a dedicated fuse (an arc-quenching type named in the manual), but habit is still the first barrier.</p></div>
<p>A real-life situation in a lab: three team members share one meter. The first measures current and hands it over; the second immediately measures the voltage on the 5 V pin of the board. If the dial and jack are still set for current, the computer's USB port is shorted through the meter. The UNO has a self-resetting fuse on its USB port (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a> section 5, per the Arduino UNO Rev3 page) and the computer usually has protection of its own, so it may "only" disconnect, but do not count on it: the fuse inside the meter may blow, and the leads and wires get hot. A team rule: <strong>whoever finishes with the meter returns it to a V range before handing it on</strong>.</p>

<h3>5. Inside the meter: every measurement is a small voltage measurement</h3>
<p>This is the "inside the chip" corner of the lesson. The core of a digital meter is an <strong>analog-to-digital converter</strong> (ADC, covered in depth in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a>) that can measure only a very small range of voltage. The other modes are just ways of <em>turning the quantity you want into that small voltage</em>:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Voltage = divide, then measure</div><div class="lz-nsub">The input voltage is reduced by an internal voltage divider (a different ratio for each range) and then the ADC measures it. That divider is also the meter's large input resistance (section 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Current = voltage across a shunt resistor</div><div class="lz-nsub">The current flows through a known small resistor and the ADC measures the voltage across it: <code>I = V ÷ R shunt</code>. Low-current ranges use a larger shunt (more detail, but more voltage lost); high-current ranges use a smaller shunt (section 3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Resistance = send a test current, measure the voltage</div><div class="lz-nsub">The meter pushes a known test current through the resistor under test and the ADC measures the voltage produced: <code>R = V ÷ I test</code>. That is why the circuit must be off and why the meter sees every parallel path (section 2).</div></div></div>
</div>
<p>The program <code>06-ben-trong-dong-ho.c</code> models this with the <strong>assumptions</strong>: the ADC measures at most 0.200 V, the display counts to at most 1999 (a "3½ digit" meter: three full digits plus a leading digit that can only show 0 or 1), and the division ratios, shunts and test currents are listed at the top of the file. The numbers belong to the model, not to any particular meter:</p>
<div class="out">== A. Do AP 3.80 V tren cac dai (ap vao ADC = ap vao / he so chia) ==
  dai 200 mV  -&gt; OL (qua tai, doi sang dai lon hon)
  dai 2 V     -&gt; OL (qua tai, doi sang dai lon hon)
  dai 20 V    -&gt; 380 dem = 3.80 V (moi dem = 0.01 V)
  dai 200 V   -&gt; 38 dem = 3.8 V (moi dem = 0.1 V)

== B. Do DONG 13.6 mA: dong qua shunt, ap sut tren shunt chinh la 'gia' phai tra ==
  dai 200 mA (shunt 1 ohm)   -&gt; 136 dem = 13.6 mA, sut ap tren dong ho 14 mV
  dai 20 mA (shunt 10 ohm)   -&gt; 1360 dem = 13.60 mA, sut ap tren dong ho 136 mV

== C. Do DIEN TRO 220 ohm ==
  dai 200 ohm (1 mA)   -&gt; OL
  dai 2 kohm (100 uA)  -&gt; 220 dem = 220 ohm
  dai 20 kohm (10 uA)  -&gt; 22 dem = 0.22 kohm

Moi phep do: dong ho chi do mot dien ap nho 0 den 0.2 V; chia ap, shunt va nguon dong chi lam nhiem vu dua dai do ve do.</div>
<p>Part A: measuring 3.80 V. The 200 mV and 2 V ranges show <strong>OL</strong> (overload) because the input exceeds the range; the 20 V range shows 3.80 V; the 200 V range shows 3.8 V, with one fewer digit (the number of decimals the program prints follows each range's resolution). Rule: <strong>choose the smallest range that still holds the value</strong> to get the most significant digits. Many meters have auto-range, which does this for you. Part B: measuring 13.6 mA. The 200 mA range has 0.1 mA per count, so 136 counts show 13.6 mA; the 20 mA range (10 Ω shunt) has 0.01 mA per count and shows 13.60 mA: one more decimal place, but it loses 136 mV instead of 14 mV: <strong>more detail means a heavier "burden"</strong>, as in the burden part of section 3. Part C: measuring 220 Ω. The 200 Ω range shows OL, the 2 kΩ range gives 220 Ω in full (1 Ω per count), the 20 kΩ range shows 0.22 kΩ, only two significant digits (10 Ω per count).</p>
<div class="callout ok"><strong>Meter accuracy.</strong> A meter's manual states its error in the form "±(a proportion of the reading + a few last digits)". That means the number you see still has an error, and for very small readings the "few last digits" part is a large share. For the jobs in this course, trust the first two digits and treat the last digit as a hint. The tolerance of the resistors themselves (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1</a>) is usually larger than the meter's error.</div>

<h3>6. The Arduino chip is a small voltmeter: the ADC does the meter's job</h3>
<p>↪ In IOT102 you used <code>analogRead</code> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">lesson 5.1</a>). Now see it for what it is: pin A0 of the UNO is simply <strong>the input of a voltmeter</strong>, with a 10-bit ADC (1024 levels) and usually a 5 V reference voltage. The <code>analogRead</code> result is a number from 0 to 1023; the voltage at the pin = <code>adc × Vref ÷ 1024</code>. Here is that firmware logic written as plain C functions that run on your computer <em>and</em> on Wokwi:</p>
<pre><code class="language-c">/* mV tai chan ADC: V = adc * Vref / 1024 (cat bo phan le) */
uint32_t adc_to_mv(uint16_t adc, uint32_t vref_mv) {
    return (uint32_t)adc * vref_mv / 1024UL;
}
/* neu co cau chia ap R1 (tren) / R2 (duoi) truoc chan ADC: ap thuc = ap chan x (R1 + R2) / R2 */
uint32_t pin_mv_to_input_mv(uint32_t pin_mv, uint32_t r1, uint32_t r2) {
    return pin_mv * (r1 + r2) / r2;
}</code></pre>
<p>The first function has a small but important detail: <code>(uint32_t)adc</code> is a <strong>cast</strong> (a type conversion) telling the compiler to do the multiplication in 32 bits. On the Arduino UNO (AVR) the <code>int</code> type is only 16 bits wide and holds at most 65535 (unsigned), while 1023 × 5000 = 5,115,000. The program <code>07-adc-vonke.c</code> prints the ADC → mV table, the resolution, tries an external divider (R1 = 10 kΩ, R2 = 4.7 kΩ to measure a supply up to about 15.6 V while keeping the pin below 5 V), shows the overflow bug when the cast is forgotten, and runs three unit tests (<code>assert</code>):</p>
<div class="out">== ADC 10 bit lam von ke: Vref 5000 mV, buoc = 5000/1024 mV ==
  adc    0 -&gt;    0 mV tai chan
  adc    1 -&gt;    4 mV tai chan
  adc  100 -&gt;  488 mV tai chan
  adc  314 -&gt; 1533 mV tai chan
  adc  512 -&gt; 2500 mV tai chan
  adc 1023 -&gt; 4995 mV tai chan

== Cung cac ma ADC, ngoai chia ap R1 = 10000, R2 = 4700 (do toi da khoang 15.6 V) ==
  adc    0 -&gt; chan    0 mV -&gt; nguon     0 mV
  adc    1 -&gt; chan    4 mV -&gt; nguon    12 mV
  adc  100 -&gt; chan  488 mV -&gt; nguon  1526 mV
  adc  314 -&gt; chan 1533 mV -&gt; nguon  4794 mV
  adc  512 -&gt; chan 2500 mV -&gt; nguon  7819 mV
  adc 1023 -&gt; chan 4995 mV -&gt; nguon 15622 mV

== Do phan giai ==
  Vref 5000 mV : 1 buoc ADC = 4.88 mV tai chan = 15.27 mV tai nguon (co chia ap)
  Vref 1100 mV : 1 buoc ADC = 1.07 mV tai chan (tham chieu noi cho tin hieu nho)

== Bay tran 16 bit: tren AVR, uint16_t chi chua toi 65535 ==
  sai : 1023 x 5000 cat con 16 bit = 3192 -&gt; /1024 = 3 mV
  dung: 1023 x 5000 dung 32 bit    = 5115000 -&gt; /1024 = 4995 mV

Kiem thu don vi: 3 assert dat</div>
<p>Read the result. ADC code 512 (mid-scale) corresponds to 2500 mV; code 1023 corresponds to 4995 mV, because the scale has 1024 levels, not 1023. One ADC step is 4.88 mV at the pin: <strong>that is the "resolution" of the Arduino's built-in voltmeter</strong>, many times coarser than a multimeter (section 5). With the external divider each step becomes 15.27 mV at the supply. For small signals you can switch to the internal 1.1 V reference (step 1.07 mV, per the ATmega328P datasheet and lesson 1.4). The "16-bit overflow trap" part: if the cast is forgotten, 1023 × 5000 is cut down to 3192 and the result becomes <strong>3 mV</strong> instead of 4995 mV, a bug that raises no error at all. This is the class of bug you catch with unit tests on your computer before flashing the board.</p>
<p>The chip also does another of the meter's jobs: <strong>continuity testing</strong>. A digital pin set to <code>INPUT_PULLUP</code> is pulled up to 5 V through an internal resistor of a few tens of kΩ (check the ATmega328P datasheet for the real value). Connect that pin to GND through a small resistor R and the pin reads <code>LOW</code>. This is a voltage divider between the pull-up resistor and R. The program <code>09-thong-mach-pullup.c</code> computes the threshold with the <strong>assumptions</strong> of a 30 kΩ pull-up and the ATmega328P datasheet guarantees: LOW at or below 0.3 times VCC (1.5 V), HIGH at or above 0.6 times VCC (3 V). Between 1.5 V and 3 V the chip guarantees nothing (check the real values in the datasheet):</p>
<pre><code class="language-c">/* ham thuan: dien tro dau do (ohm; &lt;0 = ho mach) -&gt; chan doc ra muc nao */
bool doc_la_low(double r_dau_do) {
    if (r_dau_do &lt; 0) return false;
    double v = VCC * r_dau_do / (r_dau_do + RPU);
    return v &lt;= 0.3 * VCC;
}

/* 0 = LOW chac chan, 1 = khong chac, 2 = HIGH chac chan */
static int muc_doc(double v) {
    if (v &lt;= 0.3 * VCC) return 0;
    if (v &gt;= 0.6 * VCC) return 2;
    return 1;
}</code></pre>
<div class="out">== May thu thong mach bang INPUT_PULLUP (Rpu gia dinh 30 kohm) ==
R giua hai que | dien ap o chan | chan doc | ket luan
      0.1 ohm  | 0.00 V         | LOW chac chan  | thong
     10.0 ohm  | 0.00 V         | LOW chac chan  | thong
   1000.0 ohm  | 0.16 V         | LOW chac chan  | thong
   5000.0 ohm  | 0.71 V         | LOW chac chan  | thong
  10000.0 ohm  | 1.25 V         | LOW chac chan  | thong
  12000.0 ohm  | 1.43 V         | LOW chac chan  | thong
  15000.0 ohm  | 1.67 V         | khong chac     | khong ro (vung 1.5-3 V)
  30000.0 ohm  | 2.50 V         | khong chac     | khong ro (vung 1.5-3 V)
 100000.0 ohm  | 3.85 V         | HIGH chac chan | khong thong
ho mach         | 5.00 V         | HIGH chac chan | khong thong

LOW chac chan tu R &lt;= 0.3/0.7 x Rpu = 12857 ohm; HIGH chac chan tu R &gt;= 0.6/0.4 x Rpu = 45000 ohm; o giua la vung khong chac. May do that thuong bao 'bip' o nguong thap hon nhieu (tuy dong ho).</div>
<p>For R from a few ohms to about 12.9 kΩ the pin is <strong>surely LOW</strong> ("connected"). Above 45 kΩ it is <strong>surely HIGH</strong> ("not connected"). In between, the 15 kΩ and 30 kΩ rows give 1.67 V and 2.50 V: the voltage is in the <strong>uncertain zone of 1.5 V to 3 V</strong>, where the datasheet promises neither LOW nor HIGH, so the pin may read either and may change with temperature or from chip to chip. The 12.9 kΩ figure is therefore only the limit of a <em>sure</em> LOW, not a switching point you can rely on. So a "continuity tester" made from an Arduino pin only says "connected" for low-to-medium resistances and is <strong>much coarser than the beep of a meter</strong>. Still, it is enough to check a switch, a push button or a wire (and it is how your push button was read in IOT102 lesson 4.1: <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 lesson 4.1</a>).</p>
<div class="callout warn"><strong>The chip measures for you, but do not confuse "measuring" with "withstanding".</strong> An Arduino pin only tolerates voltages from about 0 V up to about VCC (see the datasheet, the absolute maximum ratings section). Measuring a supply above 5 V must go through a divider as above. On a 3.3 V pin the limit is 3.3 V, not 5 V.</div>

<h3>7. Mains electricity at 220 V: do not touch</h3>
<p>The sources you have used so far (batteries, 5 V USB) have low voltage. <strong>The wall socket in a Vietnamese home is 220 V alternating current at 50 Hz</strong>: a different world in danger. This course's rule, with no exception: <strong>mains electricity at 220 V is not touched on your own without a qualified person guiding you directly</strong>. This lesson does not teach measuring mains. Here are the reasons, so that you understand rather than only obey:</p>
<h4>(a) What "220 V" alternating current means</h4>
<p>Direct current (DC) from a battery has a constant voltage. The alternating current (AC) of the mains reverses direction continuously, 50 times each second (50 Hz), so the voltage is a sine wave going up and down. The figure "220 V" is the <strong>effective value</strong> (RMS, root mean square): the DC voltage that would produce the same heating power. The true <strong>peak</strong> voltage is much higher. The program <code>08-luoi-220v.c</code> samples one cycle of a 220 V RMS, 50 Hz wave:</p>
<div class="out">== Song sin 220 V hieu dung, 50 Hz: chu ky 20.0 ms ==
t (ms) | dien ap (V)
   0.0 |      0.0
   2.5 |    220.0
   5.0 |    311.1
   7.5 |    220.0
  10.0 |      0.0
  12.5 |   -220.0
  15.0 |   -311.1
  17.5 |   -220.0

Dinh duong 311.1 V, dinh am -311.1 V
Trung binh (dong ho che do DC se doc): 0.000 V
Hieu dung RMS (dong ho che do AC doc): 220.0 V

== Dong = V / R: dien tro co the cang nho dong cang lon (gia dinh de thay xu huong) ==
  R gia dinh 100000 ohm (rat kho, tiep xuc nho ): 220 V -&gt;    2.2 mA;  5 V -&gt; 0.050 mA
  R gia dinh  10000 ohm (tiep xuc rong hon     ): 220 V -&gt;   22.0 mA;  5 V -&gt; 0.500 mA
  R gia dinh   1000 ohm (uot, tiep xuc rong    ): 220 V -&gt;  220.0 mA;  5 V -&gt; 5.000 mA</div>
<p>The wave peaks at about <strong>311 V</strong> (220 times the square root of two) and swings from +311 V to −311 V within 20 milliseconds. The average over a cycle is 0, so a meter left in <strong>DC</strong> mode shows close to 0 V on a wall socket; only <strong>AC</strong> mode shows 220 V. (Many cheap meters are only accurate for near-perfect sine waves; "True RMS" meters measure distorted waves correctly.) Misunderstanding this mode is dangerous too: a 0 V reading on the screen does not mean safe.</p>
<h4>(b) Why it is dangerous: current through the body</h4>
<p>Lesson 1.2 said power makes components burn. For a person, the danger comes from the <strong>current flowing through the body</strong>, and current is <code>I = V ÷ R</code>. The last part of the output of <code>08-luoi-220v.c</code> uses <em>assumed body resistances only to show the trend, not medical figures</em>: the smaller the resistance (wet skin, wide contact) the larger the current, and at 220 V it is 44 times larger than at 5 V for the same resistance. Electrical-safety literature (the IEC 60479 standard) shows that a current of a few tens of mA through the heart can already be life-threatening, and household shock-protection devices (residual-current breakers) are designed to trip at leakage currents of only a few tens of mA. So at mains voltage the gap between "a tingling finger" and "danger" is very small.</p>
<div class="callout danger"><strong>Mains 220 V: DO NOT TOUCH.</strong> Do not open a charger, an adapter, a computer power supply or a lamp while plugged in, and do not open them after unplugging either (large capacitors inside can still hold charge). Do not measure a wall socket with homemade probes. Do not "connect a relay to a house lamp" on your own without a qualified person guiding you directly. To learn how to switch 220 V loads, two safe options: <strong>simulation only</strong> (Wokwi has a relay part), or an <strong>optically isolated relay module</strong> (optocoupler) built into a closed housing, with your instructor present. A meter used on mains must have a suitable <strong>CAT safety rating</strong> (standard IEC 61010); cheap meters without a clear rating often do not meet it.</div>
<p>The hardware you use in this course runs on 5 V or 3.3 V from USB or batteries, and that is enough to learn everything. A few other safety points are repeated here: a <strong>LiPo/Li-ion battery</strong> (lesson 1.4) can catch fire if shorted or charged wrongly, so until you are experienced use AA cells in a holder; <strong>static electricity</strong> (ESD) can destroy chips, so touch an earthed metal object before handling a board; and <strong>never connect a motor or relay directly to a microcontroller pin</strong> (chapter 9 teaches the correct driver circuits).</p>

<h3>8. A safe measuring routine, and finding faults with a meter</h3>
<p>Put together as a six-step routine for every measurement:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Think</span><span class="lz-d">Measure what? Is the circuit powered or off? Predict the number first.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Set up</span><span class="lz-d">Choose the dial (V/Ω/continuity/A) and the red lead's jack; start on the largest range if you do not know the value.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Connect</span><span class="lz-d">Voltage: parallel. Current: cut the circuit, series. Resistance: power off, lift the part.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read</span><span class="lz-d">Write the number with its unit; compare with your prediction.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Remove</span><span class="lz-d">Take the leads off the circuit first, then change the dial.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Return to default</span><span class="lz-d">Red lead back in the V/Ω jack, dial on DC V or off, so the next person cannot short something.</span></div>
</div>
<p>And here is how to use a meter to <strong>find faults</strong>: work from the source towards the load, measuring each point and comparing it with the number it should have. The table lists symptoms common in an Arduino lab (for example "the 5 V pin" means the UNO's 5V pin measured against GND):</p>
<table><thead><tr><th>Symptom</th><th>Measure</th><th>Reading</th><th>Hint</th></tr></thead><tbody>
<tr><td>Board's power LED is off</td><td>Voltage 5V to GND on the board</td><td>0 V</td><td>Supply, USB cable or fuse; check the cable with continuity</td></tr>
<tr><td>Board lights up but runs erratically</td><td>5V voltage while the load is running</td><td>Much lower than 5 V (say 4 V)</td><td>Weak supply, voltage sag (lesson 1.4); servo or motor needs its own supply</td></tr>
<tr><td>LED does not light</td><td>Voltage across the LED resistor; LED direction with diode mode</td><td>0 V across the resistor means no current</td><td>LED reversed or an open circuit; check continuity</td></tr>
<tr><td>Button does not change state</td><td>Continuity between the button's pins while pressed (power off)</td><td>No beep when pressed</td><td>Faulty button or pins in the wrong breadboard row</td></tr>
<tr><td>Sensor reads wrong</td><td>The sensor's supply voltage and its signal voltage</td><td>Sensor supply is off</td><td>Grounds not shared; loose wire (lesson 1.4)</td></tr>
</tbody></table>
<p>The common thread: <strong>measure from the root outwards</strong>. Is there power? Is the ground connected? Only then the signal. Most beginners' circuit faults sit in the power and the wires.</p>

<h3>Run it step by step</h3>
<p>You need a Mac/Windows computer with a C compiler (<code>cc</code>/<code>gcc</code>/<code>clang</code>). Open a terminal in the folder with the lesson's files, then:</p>
<ol>
  <li>Compile and run the first program: <code>cc -std=c11 -Wall -O2 -o 01-doc-ap-nham 01-doc-ap-nham.c -lm</code> then <code>./01-doc-ap-nham</code> (Windows: <code>01-doc-ap-nham.exe</code>). Compare each line with the output in the lesson.</li>
  <li>Repeat with <code>02-tai-cua-dong-ho</code> through <code>09-thong-mach-pullup</code>. Each program prints a title for each part, with its assumptions at the top of the file.</li>
  <li>Open a <code>.c</code> file, change one assumed number (the meter's input resistance, the shunt resistance, the pull-up resistance…), recompile, <strong>predict</strong> how the result will change, then run it to check.</li>
</ol>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 02-tai-cua-dong-ho 02-tai-cua-dong-ho.c -lm
./02-tai-cua-dong-ho
cc -std=c11 -Wall -O2 -o 07-adc-vonke 07-adc-vonke.c
./07-adc-vonke</code></pre>
<div class="note-ct">Every number in the outputs comes from a <strong>model with the assumptions stated at the top of each program</strong>, to show the trend. Real specifications (input resistance, shunt resistance, burden voltage, continuity threshold, fuse, the chip's pull-up resistance) must come from the manual of your meter and the datasheet of the part you actually use.</div>

<h3>🔌 Try it in a simulator</h3>
<p>Four experiments that need no hardware. <strong>Wokwi</strong> runs a new project without signing in (an account is only needed to save or share). <strong>Falstad</strong> runs straight in the browser, no account. If you want to follow the school lab, experiment D uses Tinkercad Circuits.</p>
<p><strong>A. Falstad — the meter is also a resistor.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Use the <strong>Draw</strong> menu to add a DC voltage source, resistors and a <strong>Ground</strong>; wire as in the table. We "model" the meter with a resistor, exactly as in sections 1 and 3:</p>
<table><thead><tr><th>Circuit</th><th>Parts</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>A1 — voltmeter</td><td>DC source 5 V; R1 = 1 MΩ; R2 = 1 MΩ</td><td>⇒</td><td>(+) → top of R1; bottom of R1 → midpoint → top of R2; bottom of R2 → Ground; (−) → Ground</td></tr>
<tr><td>A1 — the "meter"</td><td>R meter = 10 MΩ</td><td>⇒</td><td>top → midpoint; bottom → Ground (in parallel with R2)</td></tr>
<tr><td>A2 — ammeter</td><td>DC source 3 V; R = 220 Ω; R meter</td><td>⇒</td><td>(+) → R meter → R 220 Ω → (−) and Ground (in series)</td></tr>
</tbody></table>
<p><strong>You will see:</strong> in A1, with the meter resistor removed (deleted or disconnected) the midpoint is about 2.5 V; with the 10 MΩ attached the midpoint drops to about 2.381 V, as in <code>02-tai-cua-dong-ho.txt</code>. In A2, change R meter to 1 Ω, 10 Ω, 100 Ω in turn: the current reads about 13.575 mA, 13.043 mA, 9.375 mA, as in <code>04-do-dong-burden.txt</code> (a 3 V source stands in for "5 V minus the LED's 2 V"). To see the numbers, hover over a part or switch on the display in the Options menu. <strong>Try the "wrong current measurement":</strong> connect a 0.15 Ω resistor straight across a 5 V source (a meter in current mode touching a source) and you will see about 33 A, matching the 5 V row of <code>05-do-dong-chap.txt</code>. The simulator does not give off smoke like the real thing.</p>
<p><strong>B. Wokwi — the Arduino as a voltmeter.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add a potentiometer and wire it:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>VCC</td><td>⇒</td><td>5V of the UNO</td></tr>
<tr><td>Potentiometer</td><td>GND</td><td>⇒</td><td>GND of the UNO</td></tr>
<tr><td>Potentiometer</td><td>SIG</td><td>⇒</td><td>A0 of the UNO</td></tr>
</tbody></table>
<p>Delete the sample sketch and paste this into <code>sketch.ino</code>:</p>
<pre><code class="language-cpp">// Voltmeter with an Arduino: potentiometer on A0 (0..5 V), print the ADC code and mV to Serial.
const uint32_t VREF_MV = 5000;

uint32_t adc_to_mv(uint16_t adc, uint32_t vref_mv) {
  return (uint32_t)adc * vref_mv / 1024UL;   // cast to 32 bits so it cannot overflow
}

void setup() {
  Serial.begin(9600);
}

void loop() {
  uint16_t adc = analogRead(A0);
  Serial.print("adc="); Serial.print(adc);
  Serial.print("  mV="); Serial.println(adc_to_mv(adc, VREF_MV));
  delay(300);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the function <code>adc_to_mv</code> is identical to the one in the demo <code>07-adc-vonke.c</code> above.) <strong>You will see:</strong> the Serial window prints a line every 0.3 seconds. With the knob in the middle <code>adc</code> is about 512 and <code>mV</code> about 2500; turned fully towards GND it reads 0; turned fully towards 5V it reads about 1023 and 4995 (the simulator may differ by 1–2 units).</p>
<p><strong>C. Wokwi — a continuity tester with INPUT_PULLUP.</strong> In a new Wokwi Arduino UNO project add a push button and wire it:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Push button</td><td>any one pin</td><td>⇒</td><td>digital pin 2 of the UNO</td></tr>
<tr><td>Push button</td><td>the opposite pin</td><td>⇒</td><td>GND of the UNO</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Continuity tester: when the two "probes" (the button's two pins) touch, pin 2 reads LOW.
const uint8_t PIN_PROBE = 2;
bool truoc = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_PROBE, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool thong = (digitalRead(PIN_PROBE) == LOW);
  digitalWrite(LED_BUILTIN, thong ? HIGH : LOW);
  if (thong != truoc) {
    Serial.println(thong ? "THONG" : "HO MACH");
    truoc = thong;
  }
  delay(10);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic matches the function <code>doc_la_low()</code> in the demo <code>09-thong-mach-pullup.c</code>.) <strong>You will see:</strong> while you hold the button, Serial prints <code>THONG</code> and the L LED on the board lights; when you release it, it prints <code>HO MACH</code> and the LED goes out. The button plays the part of "the two ends of a wire under test": closed means continuity, open means a gap.</p>
<p><strong>D. Tinkercad Circuits — a virtual meter.</strong> Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a> (a free Autodesk account, which you create yourself), build an LED in series with a 220 Ω resistor powered by a battery or a UNO board as in the IOT102 lab. The parts library contains a <strong>multimeter</strong>; drag it out, connect its leads in parallel to measure the voltage across the resistor, then try the current mode in series. <strong>You will see:</strong> about 3 V across the resistor and a current of around 13–14 mA with a 5 V supply and an ordinary red LED. Try deliberately connecting the meter in the wrong mode to see whether the software warns you (the meter's interface may change between versions).</p>
<div class="callout warn"><strong>When you work on real hardware:</strong> use only AA cells in a holder or a USB port; check the dial and jack before touching the leads (section 4); switch the power off before measuring resistance or continuity; touch an earthed metal object to discharge static before handling a board. <strong>Never connect a motor or relay directly to a microcontroller pin.</strong> Mains 220 V is not touched on your own without a person guiding you.</div>

<h3>How it is done at a company</h3>
<p>In a hardware/firmware/IoT company measuring is a process, because a wrong measurement can burn an expensive board or cause an accident:</p>
<ul>
  <li><strong>Test points</strong> on the printed circuit board: the hardware engineer leaves small copper pads on key nodes (5 V, 3.3 V, GND, main signals) so the probe can be placed without touching tiny components (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5</a>). A schematic review includes the question "are there test points for the supplies and GND?".</li>
  <li><strong>First power-up</strong> (bring-up) of a new board: use a lab supply with a low <strong>current limit</strong>, measure each supply rail before fitting chips; a short at this stage only makes the supply fold back its current, nothing burns. This step defends against exactly the mistake of section 4.</li>
  <li><strong>The multimeter</strong> for everyday work; an <strong>oscilloscope</strong> when you need to see voltage change over time (PWM pulses, supply sag when a motor starts, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>); a <strong>dedicated current-measuring instrument</strong> (power profiler) for the sleep current of battery devices. A multimeter shows an almost static value, while a chip's current changes quickly.</li>
  <li><strong>Calibration and safety ratings:</strong> instruments in a company are calibrated regularly and labelled; meters used near mains have a suitable CAT rating (standard IEC 61010); work on mains belongs to trained people, with lock-out procedures and a supervisor.</li>
  <li><strong>Electrostatic discharge (ESD) control:</strong> benches have anti-static mats and earthed wrist straps when handling bare boards.</li>
  <li><strong>Measurements are part of testing:</strong> results (for example supply voltage within its allowed range, sleep current below a limit) are recorded in the test report. The function that converts ADC to mV is unit-tested on a computer like <code>07-adc-vonke.c</code> before flashing; coding rules such as MISRA C encourage explicitly sized types (<code>uint32_t</code>) and care with overflowing arithmetic like in section 6.</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"How does connecting a meter differ between measuring voltage and measuring current? What if you mix them up?"</strong><br /><em>Short answer:</em> Voltage is measured <strong>in parallel</strong> (the meter has a very large input resistance so it draws almost no current); current is measured <strong>in series</strong>, so you must open the circuit (the meter has a very small resistance, a shunt). If you leave it in current mode and place it across a source, the meter becomes a short: a large current by <code>I = V ÷ R</code> with a tiny R, a blown fuse or a damaged meter, sometimes danger. Prevention: return the dial and jack to V after measuring current.</li>
  <li><strong>"Why not measure a component's resistance while it is in a powered circuit?"</strong><br /><em>Short answer:</em> Ω mode sends its own test current, so the circuit must be off; also the test current takes every parallel path, so the reading is lower than the true value. To measure correctly, switch off, lift one leg of the part out of the circuit. If there are capacitors, let them discharge first.</li>
  <li><strong>"Does a multimeter change the circuit while measuring? Give an example."</strong><br /><em>Short answer:</em> Yes. A voltmeter is a large resistor (around MΩ) in parallel with the circuit, shifting the reading in high-resistance circuits (for example a divider of MΩ resistors). An ammeter is a small resistor in series, so it reduces the current a little (burden voltage). To reduce the effect: choose an instrument with a large input resistance, or measure indirectly through the voltage across a known resistor.</li>
  <li><strong>"Why does a meter in DC mode read close to 0 V on a wall socket?"</strong><br /><em>Short answer:</em> The mains is alternating and changes sign 50 times a second, so its average over a cycle is 0; only AC mode shows the effective value of 220 V (peak about 311 V). And this is not something a beginner does without safety guidance.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all nine programs as in "Run it step by step". In <code>02-tai-cua-dong-ho.c</code>, change <code>rm</code> from 10e6 to 1e6 (a meter with a small input resistance) and run again: how many mV is the 100 kΩ row off?</li>
  <li>Open <code>04-do-dong-burden.c</code>, change <code>r</code> from 220.0 to 100.0 and run again. What is the true current? With a 100 Ω meter resistance, how many mA does the meter read?</li>
  <li>Open <code>09-thong-mach-pullup.c</code>, change <code>RPU</code> from 30000.0 to 20000.0 and run again. Is the 10000 Ω row still "thong" (connected)? What is the switching threshold in ohms now?</li>
  <li>On Falstad (🔌 A) build circuit A2 and read the current with a 100 Ω meter resistor. On Wokwi (🔌 B and C) check two results: the mid-scale ADC value and the "THONG/HO MACH" line when you press the button.</li>
</ol>
<p><strong>Done when:</strong> (1) <code>02-tai-cua-dong-ho.txt</code> after the change prints the 100 kΩ row with "119.0 mV" in the error column; (2) <code>04-do-dong-burden.txt</code> after the change prints "30.000 mA" on the first line and the 100 Ω row with "15.000 mA"; (3) <code>09-thong-mach-pullup.txt</code> after the change prints the 10000 Ω row as "khong chac" (uncertain, 1.67 V) and the last line begins "LOW chac chan tu R <= 0.3/0.7 x Rpu = 8571 ohm"; (4) Falstad shows about 9.375 mA with the 100 Ω meter resistor and Wokwi prints "THONG" when you press the button.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multimeter</span><span class="v">an instrument that measures voltage, current, resistance and continuity; inside, it only measures one small voltage</span></div>
  <div class="kv"><span class="k">COM (common jack)</span><span class="v">the jack for the black lead, used for every measurement</span></div>
  <div class="kv"><span class="k">Input resistance</span><span class="v">the voltmeter's resistance, very large (around MΩ) so it hardly draws any current from the circuit</span></div>
  <div class="kv"><span class="k">Shunt</span><span class="v">a very small resistor in series inside an ammeter; its voltage is measured to infer the current</span></div>
  <div class="kv"><span class="k">Burden voltage</span><span class="v">the voltage lost across the meter when measuring current, which makes the true current slightly lower</span></div>
  <div class="kv"><span class="k">Continuity</span><span class="v">checking whether two points are connected by a very low resistance; the meter beeps</span></div>
  <div class="kv"><span class="k">RMS (effective value)</span><span class="v">the equivalent DC voltage of an AC wave; 220 V has a peak of about 311 V</span></div>
  <div class="kv"><span class="k">CAT rating</span><span class="v">the safety category of a meter under standard IEC 61010 for measuring on mains</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A multimeter is the "console.log" of a circuit: <strong>predict first, measure second</strong>; the black lead stays in COM, the red lead changes jack with the job.</li>
  <li>Measure <strong>voltage</strong> <strong>in parallel</strong> (a voltmeter is a very large resistor, which can shift readings in high-resistance circuits); measure <strong>current</strong> <strong>in series</strong> (an ammeter is a small resistor with a burden voltage).</li>
  <li>Measure <strong>resistance and continuity only with the power off</strong>, and lift the part out of the circuit so you do not measure parallel paths as well.</li>
  <li>The <strong>current-measuring short circuit</strong>: leave the current mode/jack and touch a source and the current is huge, blowing the fuse; always return the meter to a V range after measuring current, or measure indirectly through the voltage across a resistor.</li>
  <li>Inside, every measurement is turned into <strong>a small voltage measurement</strong>; the Arduino's ADC pin is also a 10-bit voltmeter with a 4.88 mV step on the 5 V scale, and the ADC → mV function needs a 32-bit cast to avoid overflow.</li>
  <li><strong>Mains 220 V is not touched on your own</strong>: an effective 220 V has a peak of about 311 V and current through a person is dangerous; use simulation only, or an isolated module under guidance from a qualified person.</li>
</ul>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Use a Multimeter</span><span class="lc-sub">An illustrated tutorial on the jacks, dial, and measuring voltage, current, resistance and continuity; further reading for sections 0 to 4.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino — UNO Rev3 (official documentation)</span><span class="lc-sub">Power supply, the self-resetting fuse on the USB port, the 5V and 3.3 V pins: relevant to sections 4 and 6.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (product page and datasheet)</span><span class="lc-sub">Look for the ADC section (reference, recommended source impedance), the pull-up resistance and the VIL/VIH levels for section 6.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Falstad — Circuit Simulator</span><span class="lc-sub">Build circuits A1 and A2 from the 🔌 section and see each branch's current and voltage right in the browser.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — documentation</span><span class="lc-sub">How to add a potentiometer or push button, wire them up and read Serial for experiments B and C.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Điện từ số 0</span>
<h2>Đồng hồ vạn năng là "console.log" của điện tử: đo áp thì nối song song, đo dòng thì nối tiếp, và nhầm hai việc đó là cách nhanh nhất để gây chập</h2>
<p class="lead">Lập trình web có <code>console.log</code> và debugger để nhìn vào bên trong chương trình. Điện tử có <strong>đồng hồ vạn năng</strong> (multimeter): một dụng cụ nhỏ cho bạn thấy điện áp, dòng điện, điện trở và mạch có thông hay không. Bài này dạy bốn việc: <strong>đo điện áp</strong> (nối song song), <strong>đo điện trở và thông mạch</strong> (khi đã tắt nguồn), <strong>đo dòng điện</strong> (nối tiếp, và vì sao <em>nhầm chế độ đo dòng rồi chạm vào nguồn là gây chập</em>), và vì sao <strong>điện lưới 220 V không phải thứ để bạn tự đụng vào</strong>. Học xong, bạn nhẩm trước số đồng hồ sẽ hiện, chọn đúng núm xoay và lỗ cắm, hiểu bên trong đồng hồ có gì, và biết chip Arduino của bạn cũng là một cái vôn kế nhỏ.</p>
<p>Ở IOT102 bạn đã dựng mạch trên breadboard và dùng Tinkercad (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-mach-dien">Đã học ở IOT102 bài 3.1</a>: định luật Ohm, breadboard; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">bài 3.2</a>: linh kiện trong KIT; <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">bài 3.3</a>: tính mạch). Bài này đi <strong>sâu hơn một bước</strong>: đồng hồ thật sự đo bằng cách nào, nó <em>làm thay đổi mạch</em> ra sao khi đo, vì sao nhầm que là cháy cầu chì, và đo đạc phục vụ việc tìm lỗi mạch như thế nào. Bạn cần biết <code>V = I × R</code> (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>), cầu chia áp (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>) và nguồn điện (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a>). <strong>Không cần có đồng hồ thật</strong>: các phép tính chạy bằng chương trình C trên máy bạn, mạch chạy trên Falstad, Wokwi và Tinkercad ở mục 🔌; nếu có đồng hồ rẻ tiền thì làm thêm với pin AA trong hộp pin.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đồng hồ và ba lỗ cắm</span><span class="lz-d">Núm xoay chọn việc, que đen luôn ở COM, que đỏ đổi lỗ theo việc.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đo điện áp</span><span class="lz-d">Song song với linh kiện; đồng hồ như một điện trở rất lớn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điện trở, thông mạch</span><span class="lz-d">Chỉ khi tắt nguồn; đồng hồ tự phát dòng nhỏ để thử.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đo dòng</span><span class="lz-d">Cắt mạch, nối tiếp; đồng hồ như một điện trở rất nhỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lỗi làm chập</span><span class="lz-d">Chế độ dòng đặt song song nguồn: dòng khổng lồ, cầu chì đứt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Bên trong và 220 V</span><span class="lz-d">Mọi phép đo là đo áp; chip cũng đo áp; điện lưới thì không đụng.</span></div>
</div>

<h3>0. Đồng hồ vạn năng: nhìn vào mạch bằng ba con số</h3>
<p>Liên tưởng với nghề của bạn: một lỗi trong web, bạn không đoán mò mà <code>console.log</code> ra giá trị biến. Một mạch không chạy, bạn không đoán mò mà <strong>đo</strong>: chân này có 5 V không? dây này có đứt không? dòng chạy qua LED là bao nhiêu? Đồng hồ vạn năng là dụng cụ trả lời các câu đó. Bạn nhìn vào nó thấy ba thứ:</p>
<ul>
  <li><strong>Màn hình</strong> hiện con số, kèm đơn vị (V, mV, A, mA, Ω, kΩ, MΩ).</li>
  <li><strong>Núm xoay</strong> (rotary dial) chọn việc cần đo và thường chọn luôn <strong>dải đo</strong> (range: giá trị lớn nhất vị trí đó hiện được, ví dụ 2 V, 20 V hay 200 V; máy có <strong>auto-range</strong> tự chọn dải). Đo dòng mà chưa biết giá trị thì bắt đầu từ dải <strong>lớn nhất</strong> rồi hạ dần. Núm chọn việc: điện áp một chiều (DC, ký hiệu V kèm vạch thẳng), điện áp xoay chiều (AC, ký hiệu V kèm sóng ngoằn ngoèo), dòng điện (A), điện trở (Ω), thông mạch (hình loa hoặc sóng), thử diode (hình mũi tên chạm vạch).</li>
  <li><strong>Hai que đo và các lỗ cắm</strong> (jack). Que <strong>đen</strong> luôn cắm vào lỗ <strong>COM</strong> (common, chung). Que <strong>đỏ</strong> cắm vào lỗ theo việc bạn làm: lỗ dành cho điện áp/điện trở (thường ghi V và Ω), lỗ dành cho dòng nhỏ (mA) và lỗ dành cho dòng lớn (thường ghi 10A). Tên và số lỗ khác nhau giữa các đồng hồ, <strong>hãy đọc nhãn trên chiếc của bạn</strong>.</li>
</ul>
<p>Hình trên vẽ một đồng hồ vạn năng cầm tay: núm xoay lớn ở giữa, màn hình phía trên, hai que đo đỏ và đen. Nếu không có hình, chỉ cần nhớ: <em>núm xoay chọn việc, que đen ở COM, que đỏ đổi lỗ theo việc</em>.</p>
<p>Bảng dưới là tờ "luật giao thông" của bài này. Bạn sẽ quay lại nó nhiều lần. Điểm quan trọng nhất nằm ở hai cột cuối: <strong>cách nối vào mạch</strong> và <strong>mạch phải đang thế nào</strong>.</p>
<table><thead><tr><th>Muốn đo</th><th>Núm xoay</th><th>Que đỏ cắm vào</th><th>Nối vào mạch</th><th>Mạch lúc đó</th></tr></thead><tbody>
<tr><td>Điện áp (V)</td><td>V (DC cho pin, USB, chân Arduino)</td><td>lỗ V/Ω</td><td><strong>Song song</strong> với linh kiện (hai que chạm hai đầu nó)</td><td>Đang có điện</td></tr>
<tr><td>Điện trở (Ω)</td><td>Ω</td><td>lỗ V/Ω</td><td>Song song với linh kiện đã <strong>nhấc ra</strong> hoặc cách ly</td><td><strong>Tắt nguồn</strong></td></tr>
<tr><td>Thông mạch</td><td>hình loa/sóng</td><td>lỗ V/Ω</td><td>Hai que chạm hai đầu dây hoặc mối nối cần thử</td><td><strong>Tắt nguồn</strong></td></tr>
<tr><td>Dòng điện (A, mA)</td><td>A hoặc mA (đúng dải)</td><td>lỗ mA hoặc 10A</td><td><strong>Nối tiếp</strong>: cắt mạch ra, đồng hồ thành một đoạn dây</td><td>Đang có điện, cẩn thận nhất</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Que đo + lỗ cắm</span><span class="lz-v">Chọn đường điện vào đồng hồ: lỗ V/Ω đi qua điện trở rất lớn, lỗ dòng đi qua điện trở rất nhỏ (mục 3 và 4).</span></div>
  <div class="lz-layer"><span class="lz-k">Núm xoay + chọn dải</span><span class="lz-v">Bật bộ chia áp, điện trở shunt hoặc nguồn dòng thử phù hợp (mục 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Bộ đổi tương tự → số (ADC)</span><span class="lz-v">Đo một điện áp rất nhỏ rồi đổi thành con số đếm được.</span></div>
  <div class="lz-layer"><span class="lz-k">Màn hình</span><span class="lz-v">Hiện số đếm kèm dấu chấm thập phân và đơn vị theo dải.</span></div>
</div>
<p>Hình tầng bên trên cho thấy một ý sẽ xuyên suốt bài: <strong>bên trong, đồng hồ chỉ biết đo một thứ là điện áp nhỏ</strong>. Đo dòng, đo điện trở đều được đưa về đo điện áp (mục 5). Từ đó mới hiểu vì sao lỗ cắm và cách nối lại quan trọng đến vậy.</p>

<h3>1. Đo điện áp: song song, và nhẩm trước</h3>
<p>Nhớ lại bài 1.1: điện áp là <em>độ chênh</em> giữa hai điểm, như chênh lệch độ cao mực nước. Nên muốn đo điện áp, bạn đặt hai que lên <strong>hai điểm</strong> cần so: que đen ở điểm thấp hơn (thường là GND), que đỏ ở điểm cao hơn. Mạch vẫn nguyên, chỉ thêm "một cái thước đo độ cao" vào cạnh. Đó là nối <strong>song song</strong>.</p>
<p>Thói quen của người làm nghề: <strong>nhẩm trước, rồi mới đo</strong>. Nếu số đo khác số nhẩm, đó là tín hiệu có chuyện (dây lỏng, linh kiện sai, nguồn yếu). Chương trình <code>01-doc-ap-nham.c</code> dùng đúng mạch của bài 1.1 (5,0 V qua 1000 Ω, nút A, 2200 Ω, nút B, 1800 Ω, rồi GND) và in ra những số đồng hồ <em>sẽ</em> hiện cho từng cách đặt que (đồng hồ lý tưởng, tính tay):</p>
<div class="out">== Nham truoc roi moi do (gia dinh: dong ho ly tuong) ==
Dong trong mach: 1.000 mA
Dien ap nut: 5V=5.00  A=4.00  B=1.80  GND=0.00

Cac phep do se ra:
  (do, den)     -&gt; so hien tren man hinh
  A  vs GND     -&gt; +4.00 V
  B  vs GND     -&gt; +1.80 V
  A  vs B       -&gt; +2.20 V   (la dien ap tren R2)
  B  vs A       -&gt; -2.20 V   (doi que: ra dau tru)
  5V vs A       -&gt; +1.00 V   (la dien ap tren R1)
  5V vs GND     -&gt; +5.00 V   (toan nguon)

== Don vi: V hay mV? ==
  4.00 V = 4000 mV   (neu man hinh ghi mV, nhan 0.001 de ra V)
  2.20 V = 2200 mV</div>
<p>Đọc kết quả. Que đỏ ở A, que đen ở GND: 4,00 V. Đặt que đỏ ở A và que đen ở B (không cần GND): 2,20 V, đúng bằng điện áp trên điện trở 2200 Ω; đó là "độ chênh", không cần điểm 0 V. <strong>Đổi chỗ hai que thì số hiện dấu trừ</strong> (−2,20 V): không hỏng gì, chỉ báo là que đỏ đang ở điểm thấp hơn. Cuối cùng là đơn vị: 4,00 V cũng là 4000 mV. Khi màn hình ghi mV, số đó là phần nghìn của volt.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc nhầm đơn vị (mV với V, mA với A).</strong> Số đúng mà đơn vị sai vẫn là kết quả sai. Năm 1999, tàu thăm dò sao Hỏa Mars Climate Orbiter của NASA bị mất vì một phần mềm cung cấp dữ liệu lực đẩy theo đơn vị pound-lực·giây trong khi phần kia của hệ thống mong đợi newton·giây (báo cáo của Ban điều tra sự cố NASA, 11/1999). Bạn không lái tàu sao Hỏa, nhưng nguyên tắc y hệt: <strong>luôn ghi số kèm đơn vị</strong>, nhìn kỹ chữ nhỏ cạnh số (mV, V, mA, A, kΩ, MΩ) trước khi tin con số.</p></div>

<h4>Đồng hồ "ăn" một chút mạch: điện trở vào của vôn kế</h4>
<p>Không có dụng cụ đo nào hoàn toàn "vô hình". Vôn kế (đồng hồ ở chế độ đo áp) có một <strong>điện trở vào</strong> (input resistance) rất lớn, nhiều đồng hồ phổ thông ghi khoảng 10 MΩ (xem hướng dẫn của chiếc bạn dùng). Khi bạn chạm que vào hai đầu một điện trở, thực chất bạn <strong>nối thêm một điện trở 10 MΩ song song</strong> với nó. Với mạch dòng lớn, điện trở nhỏ, chuyện này không đáng kể. Với mạch điện trở lớn thì lệch rõ. Chương trình <code>02-tai-cua-dong-ho.c</code> thử cầu chia áp hai điện trở bằng nhau (điểm giữa lý thuyết là 2,5 V) với <strong>giả định</strong> điện trở vào đồng hồ là 10 MΩ:</p>
<pre><code class="language-c">    for (int k = 0; k &lt; 5; k++) {
        double that = vcc * r[k] / (r[k] + r[k]);
        double r2_song = song_song(r[k], rm);               /* R2 // dong ho */
        double doc = vcc * r2_song / (r[k] + r2_song);
        printf("%-9s | %.3f V              | %.3f V     | %.1f mV&#92;n", ten[k], that, doc, (that - doc) * 1000);
    }</code></pre>
<div class="out">== Chia ap R1 = R2, nguon 5.0 V, dien tro vao dong ho gia dinh 10 Mohm ==
R1 = R2   | V that (khi chua do) | dong ho doc | lech
1 kohm    | 2.500 V              | 2.500 V     | 0.1 mV
10 kohm   | 2.500 V              | 2.499 V     | 1.2 mV
100 kohm  | 2.500 V              | 2.488 V     | 12.4 mV
1 Mohm    | 2.500 V              | 2.381 V     | 119.0 mV
10 Mohm   | 2.500 V              | 1.667 V     | 833.3 mV

== Cung mach 1 Mohm / 1 Mohm, doi dong ho ==
  1 Mohm (dong ho kem)   doc 1.667 V
  10 Mohm (pho bien)     doc 2.381 V
  1 Gohm (rat tot)       doc 2.499 V</div>
<p>Hàng 1 kΩ và 10 kΩ: đồng hồ đọc gần như chính xác. Hàng 1 MΩ: điểm giữa thật là 2,5 V nhưng đồng hồ chỉ 2,381 V, lệch 119 mV, vì R2 (1 MΩ) bị kéo xuống thành khoảng 0,91 MΩ khi song song với 10 MΩ. Hàng 10 MΩ còn tệ: 1,667 V, bạn đang đo "cái đồng hồ" nhiều hơn đo mạch. Phần hai của output cho thấy một đồng hồ có điện trở vào lớn hơn thì đọc đúng hơn. Đây chính là <strong>tải làm lệch</strong> của bài 1.3, chỉ là tải bây giờ là dụng cụ đo.</p>
<div class="callout ok"><strong>Quy tắc ngón tay cái:</strong> đo điện áp trên chỗ có điện trở càng lớn (hàng trăm kΩ trở lên), càng phải nhớ đồng hồ là một tải. Với mạch Arduino thông thường (điện trở nhỏ hơn nhiều), đồng hồ phổ thông đọc tốt.</div>

<h3>2. Đo điện trở và thông mạch: chỉ khi đã tắt nguồn</h3>
<p>Ở chế độ Ω, đồng hồ <strong>tự phát ra một dòng nhỏ</strong> qua hai que, đo điện áp xuất hiện rồi tính <code>R = V ÷ I</code> (chi tiết ở mục 5). Điều này kéo theo hai luật sắt:</p>
<ul>
  <li><strong>Mạch phải tắt nguồn.</strong> Nếu mạch đang có điện, điện áp của nó chồng lên phép đo: số sai, và có thể làm hỏng đồng hồ.</li>
  <li><strong>Đồng hồ thấy mọi đường song song.</strong> Dòng thử chạy theo mọi đường nó tìm được, nên đo một điện trở khi nó còn nối với phần mạch khác cho số <em>nhỏ hơn</em> giá trị thật.</li>
</ul>
<p>Chương trình <code>03-do-r-trong-mach.c</code> đo một điện trở nhãn 10 kΩ khi bên cạnh còn có một đường khác song song (đường ấy là phần mạch còn lại; các giá trị là giả định):</p>
<div class="out">== Do R1 = 10000 ohm khi con noi voi phan mach khac (ghi gia dinh o day) ==
duong song song khac | dong ho doc | nhan xet
khong co (ho mach)   |   10000 ohm | dung
 100000 ohm          |    9091 ohm | SAI: nho hon that
  10000 ohm          |    5000 ohm | SAI: nho hon that
   1000 ohm          |     909 ohm | SAI: nho hon that
    100 ohm          |      99 ohm | SAI: nho hon that

Quy tac: tat nguon, nhac mot dau chan cua R1 ra khoi mach roi moi do.</div>
<p>Nếu còn một đường 10 kΩ song song, đồng hồ đọc 5000 Ω: chỉ bằng một nửa giá trị thật, dù điện trở vẫn nguyên lành. Người mới thường tưởng điện trở hỏng rồi đi thay. <strong>Cách đúng:</strong> tắt nguồn, nhấc một chân của điện trở ra khỏi mạch rồi đo. Đo cả điện trở của một cảm biến (như LM35, quang trở ở IOT102) cũng theo cách này.</p>
<h4>Thông mạch: tiếng "bíp" cứu bạn nhiều giờ</h4>
<p>Chế độ <strong>thông mạch</strong> (continuity) là chế độ đo điện trở có thêm còi: khi điện trở giữa hai que đủ thấp, đồng hồ kêu "bíp". (Ngưỡng bao nhiêu tuỳ từng đồng hồ; tin vào tiếng bíp để biết "có nối", không để biết "nối tốt cỡ nào".) Dùng khi tắt nguồn để trả lời câu hỏi "chỗ này có nối với chỗ kia không?":</p>
<ul>
  <li>Dây jumper có đứt ngầm không? (kiểm hai đầu dây).</li>
  <li>Hai hàng lỗ breadboard có nối nhau không, hay hai chân linh kiện có vô tình chạm nhau?</li>
  <li>Cầu chì còn nguyên không? Công tắc, nút bấm đóng/mở đúng không?</li>
  <li>Hai chân của mạch in có bị dính chì hàn (chập) không? Nếu <strong>hai chân lẽ ra tách biệt mà đồng hồ kêu bíp</strong>, đó là chập.</li>
</ul>
<p>Còn chế độ <strong>thử diode</strong> cho bạn thấy điện áp thuận của một diode hay LED (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a>), và đo được chiều cực: theo một chiều đồng hồ hiện một con số cỡ vài phần mười volt tới vài volt, theo chiều ngược lại hiện quá tải (OL). Rất tiện để tìm chân dương/âm của LED mà không đoán.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo điện trở khi mạch còn cắm nguồn hoặc tụ còn tích điện.</strong> Điện áp có sẵn trong mạch đẩy dòng vào đồng hồ ở chế độ Ω (vốn được thiết kế chỉ chịu điện áp rất nhỏ), cho số loạn và có thể hỏng mạch đo bên trong. Luôn rút nguồn, đợi vài giây, và nếu có tụ lớn thì cho nó xả (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">2.2</a>) trước khi đo điện trở hoặc thông mạch.</p></div>

<h3>3. Đo dòng điện: phải nối tiếp, và đồng hồ là một điện trở nhỏ</h3>
<p>Đo điện áp là "đặt thước cạnh mạch". Đo dòng thì khác hoàn toàn: dòng là lượng điện <em>chạy qua</em> một điểm mỗi giây, như đếm số nước chảy qua một tiết diện ống. Để đếm, bạn phải <strong>đặt dụng cụ đo ngay trên đường chảy</strong>. Nghĩa là: tắt nguồn, <strong>cắt mạch ở một chỗ</strong>, rồi cho đồng hồ nối vào chỗ cắt như một đoạn dây. Đó là nối <strong>tiếp</strong>. Que đỏ cắm vào lỗ dòng phù hợp (mA hoặc 10A), núm ở dải dòng, rồi mới bật nguồn.</p>
<p>Hình trên vẽ cận cảnh các lỗ cắm của đồng hồ cùng que đỏ và que đen. Nếu không có hình, ghi nhớ như sau: <em>que đen luôn ở COM; que đỏ ở lỗ V/Ω khi đo áp và điện trở; ở lỗ mA hoặc 10A khi đo dòng</em>.</p>
<p>Điều bạn trả giá là: bên trong lỗ đo dòng, đồng hồ có <strong>một điện trở rất nhỏ</strong> (gọi là điện trở shunt, nghĩa là "điện trở rẽ nhánh dùng để đo") nối tiếp vào mạch. Dòng chạy qua shunt tạo ra một chút điện áp, đồng hồ đo điện áp ấy (mục 5). Cái shunt này cũng <strong>làm tụt dòng</strong> một chút. Chương trình <code>04-do-dong-burden.c</code> tính với mạch LED (nguồn 5,0 V, điện trở 220 Ω, LED sụt khoảng 2,0 V, như ví dụ của bài 1.1; các số là giả định):</p>
<div class="out">== Dong that khi chua gan dong ho: 13.636 mA ==

== Dien tro noi tiep cua dong ho (burden) lam dong doc bi thap di ==
R dong ho | dong ho doc | sut ap tren dong ho | thieu
  0.05 ohm |  13.633 mA  |    0.7 mV           | 0.003 mA
  1.00 ohm |  13.575 mA  |   13.6 mV           | 0.062 mA
 10.00 ohm |  13.043 mA  |  130.4 mV           | 0.593 mA
100.00 ohm |   9.375 mA  |  937.5 mV           | 4.261 mA

== Cach khac: do ap tren R roi tinh I = V / R (khong can cat mach) ==
Gia dinh: R nhan 220 ohm, sai so 5% -&gt; that nam trong 209..231 ohm; ap tren R do duoc 3.000 V
  tinh bang R nhan: I = 3.000 / 220 = 13.636 mA
  neu R that = 209 ohm, I that = 14.354 mA
  neu R that = 231 ohm, I that = 12.987 mA</div>
<p>Phần đầu: dòng thật là 13,636 mA. Nếu đồng hồ có điện trở nối tiếp 0,05 Ω hay 1 Ω, số đọc gần như không đổi (13,633 và 13,575 mA). Nhưng nếu dải đo đặt điện trở 10 Ω hoặc 100 Ω (một số dải đo dòng nhỏ có điện trở lớn hơn để đo chính xác dòng bé), đồng hồ đọc 13,043 mA rồi 9,375 mA: <strong>cái đo đã làm thay đổi cái được đo</strong>. Phần "sụt áp trên đồng hồ" gọi là <strong>điện áp gánh</strong> (burden voltage). Muốn biết con số này, xem phần thông số trong hướng dẫn của đồng hồ.</p>
<h4>Cách đo dòng không cần cắt mạch</h4>
<p>Phần cuối của output đưa ra một mẹo mà người làm nghề dùng liên tục: <strong>đo điện áp trên một điện trở đã biết rồi tính I = V ÷ R</strong>. Không phải cắt mạch, không có nguy cơ chập vì nhầm que. Cái giá là độ chính xác: điện trở nhãn 220 Ω thực tế có sai số (ví dụ giả định 5%), nên dòng thật có thể là 12,987 mA hoặc 14,354 mA trong khi bạn tính ra 13,636 mA. Với nhu cầu "xem LED có chạy cỡ chục mA không", thế là đủ. Khi cần số thật sự chính xác (đo dòng ngủ của thiết bị chạy pin chẳng hạn), mới nối tiếp đồng hồ, hoặc dùng dụng cụ chuyên (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5</a>).</p>
<div class="callout warn"><strong>Dải dòng có cầu chì.</strong> Lỗ đo dòng của đồng hồ được bảo vệ bằng cầu chì bên trong: lỗ mA thường chịu dòng nhỏ (đủ cho mạch Arduino), lỗ 10A chịu dòng lớn hơn nhiều. Nếu đo dòng mà đồng hồ hiện 0 dù chắc chắn có dòng, rất có thể cầu chì đã đứt trong lần nhầm trước. Thay đúng loại cầu chì ghi trong hướng dẫn; <strong>không bao giờ thay bằng dây đồng hay cầu chì lớn hơn</strong>: cầu chì là phần bảo vệ bạn. Hãy xem hướng dẫn để biết lỗ 10A có cầu chì hay không: nhiều đồng hồ rẻ tiền không có cầu chì ở lỗ này, hoặc dùng cầu chì thủy tinh nhỏ không cắt nổi dòng ngắn mạch lớn. Cầu chì tốt phải là loại <strong>có khả năng cắt dòng lớn (HRC), đúng loại ghi trong hướng dẫn</strong>. Máy không có cầu chì đúng chuẩn thì không dùng đo gần nguồn mạnh (điện lưới, ắc quy lớn, nguồn để bàn).</div>

<h3>4. Lỗi đo dòng làm chập: vì sao và làm sao tránh</h3>
<p>Chuyện xảy ra thế này. Bạn vừa đo dòng xong: núm ở dải dòng, que đỏ ở lỗ dòng. Rồi bạn muốn đo điện áp của pin: cầm hai que chạm vào hai cực pin, <strong>mà quên đổi núm và quên đổi lỗ</strong>. Lúc đó, đồng hồ (một điện trở rất nhỏ) được nối <strong>song song vào nguồn</strong>. Theo định luật Ohm, <code>I = V ÷ R</code> với R rất nhỏ thì I rất lớn. Đó là một <strong>chập mạch</strong> (short circuit) thực thụ, chỉ khác là "sợi dây" chập là chính đồng hồ của bạn.</p>
<p>Chương trình <code>05-do-dong-chap.c</code> tính xu hướng với <strong>giả định</strong>: điện trở của dải 10 A là 0,05 Ω, que và tiếp xúc cộng thêm 0,10 Ω, cầu chì 10 A, các nguồn có điện trở trong như trong bài 1.4:</p>
<pre><code class="language-c">    for (int k = 0; k &lt; 4; k++) {
        double rtong = ds[k].rin + r_shunt + r_day;
        double i = ds[k].v / rtong;
        printf("%-36s | %7.1f A | %9.1f W       | %s&#92;n", ds[k].ten, i, i * i * r_shunt,
               i &gt; cau_chi ? "DUT (neu may co cau chi dung)" : "chiu duoc");
    }</code></pre>
<div class="out">== Dong ho dang o che do do DONG (jack dong lon), que dat vao hai cuc nguon ==
nguon                                | dong      | cong suat o shunt | cau chi 10 A
pin AA moi (Rin 0.2)                 |     4.3 A |       0.9 W       | chiu duoc
pin 9 V (Rin 2.0)                    |     4.2 A |       0.9 W       | chiu duoc
cong 5 V ly tuong, khong bao ve      |    33.3 A |      55.6 W       | DUT (neu may co cau chi dung)
luoi 220 V ly tuong (KHONG BAO GIO)  |  1466.7 A |  107555.6 W       | DUT (neu may co cau chi dung)

So sanh: do AP o cung diem do (dong ho tro lai che do V): dong qua dong ho = 5.0 / 10000000 = 0.5 uA</div>
<p>Đọc kết quả. Pin AA mới cho khoảng 4,3 A: còn trong tầm cầu chì 10 A nhưng đã đủ làm pin nóng, que nóng. Cổng 5 V lý tưởng (không có bảo vệ) cho khoảng 33,3 A: vượt xa 10 A, cầu chì đứt (hoặc nếu máy không có cầu chì đúng loại, sẽ có thứ khác hỏng). Hàng cuối, lưới 220 V, chỉ là phép tính trong mô hình lý tưởng để thấy <strong>cỡ độ lớn khủng khiếp</strong>: đây là lý do bạn <strong>không bao giờ</strong> đặt đồng hồ ở chế độ dòng vào ổ điện. Dòng thật hạn chế bởi điện trở của lưới nên không đúng bằng số ấy, nhưng đủ để gây hồ quang, nổ cầu chì, và làm bị thương người cầm que. Dòng qua đồng hồ khi đo <em>áp</em> ở cùng điểm đo (dòng cuối output) chỉ khoảng 0,5 µA: bé gấp hàng chục triệu lần.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đúng</span><span class="lz-t">Đo dòng</span><span class="lz-d">Tắt nguồn → cắt mạch → núm dải dòng, que đỏ lỗ dòng → nối tiếp → bật → đọc → tắt.</span></div>
  <div class="lz-step"><span class="lz-k">Ngay sau đó</span><span class="lz-t">Trả về mặc định</span><span class="lz-d">Que đỏ về lỗ V/Ω, núm về dải V: thói quen để lần sau không chập.</span></div>
  <div class="lz-step"><span class="lz-k">Sai</span><span class="lz-t">Quên trả về</span><span class="lz-d">Chạm hai cực nguồn bằng que cắm lỗ dòng: đồng hồ thành "dây nối" giữa hai cực.</span></div>
  <div class="lz-step"><span class="lz-k">Hậu quả</span><span class="lz-t">Dòng khổng lồ</span><span class="lz-d">Cầu chì đứt, que nóng, pin nóng; ở nguồn mạnh có thể có tia lửa.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để que đỏ ở lỗ dòng rồi đo áp.</strong> Cách tránh gồm ba thói quen: (1) <strong>sau mỗi lần đo dòng, đưa que đỏ về lỗ V/Ω và núm về V ngay</strong>, trước khi làm bất cứ việc gì khác; (2) trước khi chạm que vào nguồn, <em>nhìn</em> vị trí núm và lỗ cắm một lần; (3) nếu chỉ cần ước lượng dòng, hãy đo áp trên điện trở rồi tính (mục 3). Một cách nữa là dùng đồng hồ có lỗ dòng được thiết kế an toàn hơn và cầu chì chuyên dụng (loại dập hồ quang, ghi trong hướng dẫn), nhưng thói quen vẫn là hàng rào đầu tiên.</p></div>
<p>Tình huống thật dễ gặp ở lab: ba bạn trong nhóm dùng chung một chiếc đồng hồ để đo mạch Arduino, bạn thứ nhất đo dòng xong đưa cho bạn thứ hai, bạn thứ hai đo áp ngay vào chân 5 V của board. Nếu núm và lỗ còn ở dải dòng, cổng USB của máy tính bị chập qua đồng hồ. UNO có cầu chì tự phục hồi ở cổng USB (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a> mục 5, theo trang Arduino UNO Rev3) và máy tính thường có bảo vệ riêng, nên có thể "chỉ" ngắt kết nối, nhưng đừng trông vào điều đó: cầu chì trong đồng hồ có thể đứt, que và dây bị nóng. Quy tắc nhóm: <strong>ai dùng xong đồng hồ thì trả về dải V trước khi đưa cho người khác</strong>.</p>

<h3>5. Bên trong đồng hồ: mọi phép đo đều là đo điện áp nhỏ</h3>
<p>Đây là góc "bên trong chip" của bài. Lõi của một đồng hồ số là một <strong>bộ đổi tương tự → số</strong> (ADC, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1</a> sẽ nói kỹ) chỉ đo được một dải điện áp rất nhỏ. Các chế độ khác nhau chỉ là các cách <em>đưa đại lượng cần đo về điện áp nhỏ đó</em>:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đo điện áp = chia áp rồi đo</div><div class="lz-nsub">Điện áp vào được hạ bằng một cầu chia áp bên trong (hệ số khác nhau cho mỗi dải), rồi ADC đo. Cầu chia áp này cũng là điện trở vào lớn của đồng hồ (mục 1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đo dòng = đo điện áp trên điện trở shunt</div><div class="lz-nsub">Dòng chạy qua một điện trở nhỏ đã biết, ADC đo điện áp trên đó: <code>I = V ÷ R shunt</code>. Dải dòng nhỏ dùng shunt lớn (số đọc chi tiết hơn, nhưng tụt áp nhiều hơn); dải dòng lớn dùng shunt nhỏ (mục 3).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đo điện trở = tự phát dòng thử rồi đo điện áp</div><div class="lz-nsub">Đồng hồ cho một dòng thử đã biết chạy qua điện trở cần đo, ADC đo điện áp sinh ra: <code>R = V ÷ I thử</code>. Vì thế mạch phải tắt nguồn và đồng hồ thấy mọi đường song song (mục 2).</div></div></div>
</div>
<p>Chương trình <code>06-ben-trong-dong-ho.c</code> mô hình hoá ý đó với <strong>giả định</strong>: ADC đo tối đa 0,200 V, màn hình đếm tối đa 1999 (đồng hồ "3½ chữ số": ba chữ số đầy đủ cộng một chữ số đầu chỉ hiện 0 hoặc 1), các hệ số chia, shunt và dòng thử ghi ở đầu tệp. Các con số là của mô hình, không phải của một đồng hồ cụ thể:</p>
<div class="out">== A. Do AP 3.80 V tren cac dai (ap vao ADC = ap vao / he so chia) ==
  dai 200 mV  -&gt; OL (qua tai, doi sang dai lon hon)
  dai 2 V     -&gt; OL (qua tai, doi sang dai lon hon)
  dai 20 V    -&gt; 380 dem = 3.80 V (moi dem = 0.01 V)
  dai 200 V   -&gt; 38 dem = 3.8 V (moi dem = 0.1 V)

== B. Do DONG 13.6 mA: dong qua shunt, ap sut tren shunt chinh la 'gia' phai tra ==
  dai 200 mA (shunt 1 ohm)   -&gt; 136 dem = 13.6 mA, sut ap tren dong ho 14 mV
  dai 20 mA (shunt 10 ohm)   -&gt; 1360 dem = 13.60 mA, sut ap tren dong ho 136 mV

== C. Do DIEN TRO 220 ohm ==
  dai 200 ohm (1 mA)   -&gt; OL
  dai 2 kohm (100 uA)  -&gt; 220 dem = 220 ohm
  dai 20 kohm (10 uA)  -&gt; 22 dem = 0.22 kohm

Moi phep do: dong ho chi do mot dien ap nho 0 den 0.2 V; chia ap, shunt va nguon dong chi lam nhiem vu dua dai do ve do.</div>
<p>Phần A: đo 3,80 V. Dải 200 mV và 2 V hiện <strong>OL</strong> (quá tải, overload) vì vượt dải; dải 20 V hiện 3,80 V; dải 200 V hiện 3,8 V, ít một chữ số (chương trình in số chữ số thập phân theo độ phân giải của từng dải). Quy tắc: <strong>chọn dải nhỏ nhất vẫn chứa được giá trị</strong> để có nhiều chữ số có nghĩa. Nhiều đồng hồ có chế độ tự chọn dải (auto-range) làm việc đó giúp bạn. Phần B: đo 13,6 mA. Dải 200 mA có 0,1 mA mỗi đếm nên 136 đếm hiện 13,6 mA; dải 20 mA (shunt 10 Ω) có 0,01 mA mỗi đếm nên hiện 13,60 mA: thêm một chữ số thập phân, nhưng sụt áp 136 mV thay vì 14 mV: <strong>chi tiết hơn thì "gánh" nặng hơn</strong>, đúng phần burden ở mục 3. Phần C: đo 220 Ω. Dải 200 Ω hiện OL, dải 2 kΩ cho 220 Ω đầy đủ (1 Ω mỗi đếm), dải 20 kΩ hiện 0,22 kΩ, chỉ còn hai chữ số có nghĩa (10 Ω mỗi đếm).</p>
<div class="callout ok"><strong>Độ chính xác của đồng hồ.</strong> Hướng dẫn đồng hồ ghi sai số dạng "±(một tỉ lệ của số đọc + vài chữ số cuối)". Nghĩa là con số bạn thấy vẫn có sai số, và với số đọc rất nhỏ thì phần "vài chữ số cuối" chiếm tỉ trọng lớn. Với các việc trong khoá này, hãy coi hai chữ số đầu là đáng tin, chữ số cuối là tham khảo. Sai số của chính điện trở (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1</a>) thường lớn hơn sai số của đồng hồ.</div>

<h3>6. Chip Arduino là một cái vôn kế nhỏ: ADC làm đúng việc của đồng hồ</h3>
<p>↪ Ở IOT102 bạn đã dùng <code>analogRead</code> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">bài 5.1</a>). Bây giờ nhìn nó đúng bản chất: chân A0 của UNO cũng chỉ là <strong>đầu vào của một vôn kế</strong>, với ADC 10 bit (1024 mức) và điện áp tham chiếu thường là 5 V. Kết quả <code>analogRead</code> là số từ 0 đến 1023; điện áp tại chân = <code>adc × Vref ÷ 1024</code>. Đây là logic firmware viết thành hàm C thuần, chạy được trên máy bạn <em>và</em> trên Wokwi:</p>
<pre><code class="language-c">/* mV tai chan ADC: V = adc * Vref / 1024 (cat bo phan le) */
uint32_t adc_to_mv(uint16_t adc, uint32_t vref_mv) {
    return (uint32_t)adc * vref_mv / 1024UL;
}
/* neu co cau chia ap R1 (tren) / R2 (duoi) truoc chan ADC: ap thuc = ap chan x (R1 + R2) / R2 */
uint32_t pin_mv_to_input_mv(uint32_t pin_mv, uint32_t r1, uint32_t r2) {
    return pin_mv * (r1 + r2) / r2;
}</code></pre>
<p>Hàm đầu có một chi tiết nhỏ nhưng quan trọng: <code>(uint32_t)adc</code> là <strong>ép kiểu</strong> (cast), bảo trình biên dịch tính phép nhân bằng số 32 bit. Trên Arduino UNO (AVR) kiểu <code>int</code> chỉ rộng 16 bit, chứa tối đa 65535 (nếu không dấu), mà 1023 × 5000 = 5.115.000. Chương trình <code>07-adc-vonke.c</code> in bảng đổi ADC → mV, độ phân giải, thử cầu chia áp ngoài (R1 = 10 kΩ, R2 = 4,7 kΩ để đo nguồn tới khoảng 15,6 V mà vẫn giữ chân ở dưới 5 V), cho thấy lỗi tràn khi quên ép kiểu, và chạy ba phép kiểm thử đơn vị (<code>assert</code>):</p>
<div class="out">== ADC 10 bit lam von ke: Vref 5000 mV, buoc = 5000/1024 mV ==
  adc    0 -&gt;    0 mV tai chan
  adc    1 -&gt;    4 mV tai chan
  adc  100 -&gt;  488 mV tai chan
  adc  314 -&gt; 1533 mV tai chan
  adc  512 -&gt; 2500 mV tai chan
  adc 1023 -&gt; 4995 mV tai chan

== Cung cac ma ADC, ngoai chia ap R1 = 10000, R2 = 4700 (do toi da khoang 15.6 V) ==
  adc    0 -&gt; chan    0 mV -&gt; nguon     0 mV
  adc    1 -&gt; chan    4 mV -&gt; nguon    12 mV
  adc  100 -&gt; chan  488 mV -&gt; nguon  1526 mV
  adc  314 -&gt; chan 1533 mV -&gt; nguon  4794 mV
  adc  512 -&gt; chan 2500 mV -&gt; nguon  7819 mV
  adc 1023 -&gt; chan 4995 mV -&gt; nguon 15622 mV

== Do phan giai ==
  Vref 5000 mV : 1 buoc ADC = 4.88 mV tai chan = 15.27 mV tai nguon (co chia ap)
  Vref 1100 mV : 1 buoc ADC = 1.07 mV tai chan (tham chieu noi cho tin hieu nho)

== Bay tran 16 bit: tren AVR, uint16_t chi chua toi 65535 ==
  sai : 1023 x 5000 cat con 16 bit = 3192 -&gt; /1024 = 3 mV
  dung: 1023 x 5000 dung 32 bit    = 5115000 -&gt; /1024 = 4995 mV

Kiem thu don vi: 3 assert dat</div>
<p>Đọc kết quả. Mã ADC 512 (giữa thang) ứng với 2500 mV; mã 1023 ứng với 4995 mV, vì thang chia 1024 mức chứ không phải 1023. Một bước ADC là 4,88 mV tại chân: <strong>đây là "độ phân giải" vôn kế tích hợp</strong> của Arduino, thô hơn đồng hồ vạn năng (mục 5) nhiều lần. Nếu thêm cầu chia áp ngoài, mỗi bước thành 15,27 mV tại nguồn. Với tín hiệu nhỏ có thể đổi sang tham chiếu nội 1,1 V (bước 1,07 mV, theo datasheet ATmega328P và bài 1.4). Phần "bẫy tràn 16 bit": nếu quên ép kiểu, 1023 × 5000 bị cắt còn 3192 và kết quả thành <strong>3 mV</strong> thay vì 4995 mV, một lỗi mà chẳng báo lỗi nào cả. Đây là loại lỗi phải bắt bằng kiểm thử đơn vị trên máy tính trước khi nạp vào board.</p>
<p>Chip còn một nghề nữa của đồng hồ: <strong>thử thông mạch</strong>. Chân số đặt ở chế độ <code>INPUT_PULLUP</code> được kéo lên 5 V qua một điện trở nội cỡ vài chục kΩ (xem datasheet ATmega328P để biết số thật). Nối chân ấy tới GND qua điện trở R nhỏ, chân đọc <code>LOW</code>. Đây là cầu chia áp giữa điện trở kéo lên và R. Chương trình <code>09-thong-mach-pullup.c</code> tính ngưỡng với <strong>giả định</strong> điện trở kéo 30 kΩ và datasheet ATmega328P đảm bảo: LOW khi ≤ 0,3 lần VCC (1,5 V), HIGH khi ≥ 0,6 lần VCC (3 V). Trong khoảng 1,5 V đến 3 V chip không đảm bảo gì (kiểm giá trị thật trong datasheet):</p>
<pre><code class="language-c">/* ham thuan: dien tro dau do (ohm; &lt;0 = ho mach) -&gt; chan doc ra muc nao */
bool doc_la_low(double r_dau_do) {
    if (r_dau_do &lt; 0) return false;
    double v = VCC * r_dau_do / (r_dau_do + RPU);
    return v &lt;= 0.3 * VCC;
}

/* 0 = LOW chac chan, 1 = khong chac, 2 = HIGH chac chan */
static int muc_doc(double v) {
    if (v &lt;= 0.3 * VCC) return 0;
    if (v &gt;= 0.6 * VCC) return 2;
    return 1;
}</code></pre>
<div class="out">== May thu thong mach bang INPUT_PULLUP (Rpu gia dinh 30 kohm) ==
R giua hai que | dien ap o chan | chan doc | ket luan
      0.1 ohm  | 0.00 V         | LOW chac chan  | thong
     10.0 ohm  | 0.00 V         | LOW chac chan  | thong
   1000.0 ohm  | 0.16 V         | LOW chac chan  | thong
   5000.0 ohm  | 0.71 V         | LOW chac chan  | thong
  10000.0 ohm  | 1.25 V         | LOW chac chan  | thong
  12000.0 ohm  | 1.43 V         | LOW chac chan  | thong
  15000.0 ohm  | 1.67 V         | khong chac     | khong ro (vung 1.5-3 V)
  30000.0 ohm  | 2.50 V         | khong chac     | khong ro (vung 1.5-3 V)
 100000.0 ohm  | 3.85 V         | HIGH chac chan | khong thong
ho mach         | 5.00 V         | HIGH chac chan | khong thong

LOW chac chan tu R &lt;= 0.3/0.7 x Rpu = 12857 ohm; HIGH chac chan tu R &gt;= 0.6/0.4 x Rpu = 45000 ohm; o giua la vung khong chac. May do that thuong bao 'bip' o nguong thap hon nhieu (tuy dong ho).</div>
<p>Với R từ vài ôm tới khoảng 12,9 kΩ, chân <strong>chắc chắn LOW</strong> ("thông"). Từ 45 kΩ trở lên, chân <strong>chắc chắn HIGH</strong> ("không thông"). Ở giữa, hàng 15 kΩ và 30 kΩ cho 1,67 V và 2,50 V: điện áp nằm trong <strong>vùng không chắc chắn 1,5 V đến 3 V</strong>, nơi datasheet không hứa LOW cũng không hứa HIGH, nên chân có thể đọc ra mức nào cũng được và đổi theo nhiệt độ hay từng con chip. Vì thế 12,9 kΩ chỉ là giới hạn của mức LOW <em>chắc chắn</em>, không phải điểm chuyển mà bạn dựa vào được. Nghĩa là "máy thử thông mạch" làm bằng chân Arduino chỉ báo "có nối" cho đường điện trở thấp tới trung bình, <strong>thô hơn nhiều so với tiếng bíp của đồng hồ</strong>. Tuy vậy đủ dùng để kiểm một công tắc, một nút bấm, một dây (và chính là cách nút bấm của bạn được đọc ở IOT102 bài 4.1: <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 bài 4.1</a>).</p>
<div class="callout warn"><strong>Chip đo giúp bạn, nhưng đừng nhầm "đo" với "chịu điện".</strong> Chân Arduino chỉ chịu điện áp trong khoảng gần 0 V đến gần VCC (xem datasheet, mục giá trị tối đa tuyệt đối). Đo nguồn lớn hơn 5 V phải qua cầu chia áp như trên. Với chân 3,3 V thì tối đa 3,3 V, không phải 5 V.</div>

<h3>7. Điện lưới 220 V: không đụng</h3>
<p>Nguồn bạn đã dùng đến giờ (pin, USB 5 V) có điện áp thấp. <strong>Ổ cắm điện trong nhà ở Việt Nam là 220 V xoay chiều, 50 Hz</strong>: một thế giới khác về mức nguy hiểm. Quy tắc của khoá này, không có ngoại lệ: <strong>điện lưới 220 V không tự đụng khi chưa có người có chuyên môn hướng dẫn trực tiếp</strong>. Bài này không dạy đo lưới điện. Lý do để bạn hiểu chứ không chỉ nghe lệnh:</p>
<h4>(a) Xoay chiều "220 V" nghĩa là gì</h4>
<p>Điện một chiều (DC) của pin có điện áp không đổi. Điện xoay chiều (AC) của lưới đổi chiều liên tục, 50 lần mỗi giây (50 Hz), nên điện áp là một sóng hình sin lên xuống. Con số "220 V" là <strong>giá trị hiệu dụng</strong> (RMS, root mean square): mức điện áp một chiều tương đương sinh ra cùng công suất nhiệt. Điện áp thật <strong>đỉnh</strong> cao hơn nhiều. Chương trình <code>08-luoi-220v.c</code> lấy mẫu một chu kỳ của sóng 220 V RMS, 50 Hz:</p>
<div class="out">== Song sin 220 V hieu dung, 50 Hz: chu ky 20.0 ms ==
t (ms) | dien ap (V)
   0.0 |      0.0
   2.5 |    220.0
   5.0 |    311.1
   7.5 |    220.0
  10.0 |      0.0
  12.5 |   -220.0
  15.0 |   -311.1
  17.5 |   -220.0

Dinh duong 311.1 V, dinh am -311.1 V
Trung binh (dong ho che do DC se doc): 0.000 V
Hieu dung RMS (dong ho che do AC doc): 220.0 V

== Dong = V / R: dien tro co the cang nho dong cang lon (gia dinh de thay xu huong) ==
  R gia dinh 100000 ohm (rat kho, tiep xuc nho ): 220 V -&gt;    2.2 mA;  5 V -&gt; 0.050 mA
  R gia dinh  10000 ohm (tiep xuc rong hon     ): 220 V -&gt;   22.0 mA;  5 V -&gt; 0.500 mA
  R gia dinh   1000 ohm (uot, tiep xuc rong    ): 220 V -&gt;  220.0 mA;  5 V -&gt; 5.000 mA</div>
<p>Đỉnh của sóng là khoảng <strong>311 V</strong> (bằng 220 nhân căn hai), và nó đổi từ +311 V sang −311 V trong 20 mili giây. Trung bình một chu kỳ bằng 0, nên một đồng hồ để chế độ <strong>DC</strong> sẽ hiện gần 0 V khi đo ổ điện; chỉ chế độ <strong>AC</strong> mới hiện 220 V. (Nhiều đồng hồ rẻ tiền chỉ đúng với sóng sin gần chuẩn; loại "True RMS" đo đúng cả sóng méo.) Hiểu nhầm chế độ này cũng nguy hiểm: số 0 V trên màn hình không có nghĩa là an toàn.</p>
<h4>(b) Vì sao nguy hiểm: dòng qua người</h4>
<p>Bài 1.2 đã nói công suất làm linh kiện cháy. Với người, nguy hiểm đến từ <strong>dòng điện chạy qua cơ thể</strong>, mà dòng tính bằng <code>I = V ÷ R</code>. Phần cuối output của <code>08-luoi-220v.c</code> tính với <em>các giá trị điện trở cơ thể giả định chỉ để thấy xu hướng, không phải số y khoa</em>: điện trở càng nhỏ (da ướt, tiếp xúc rộng) thì dòng càng lớn, ở 220 V lớn gấp 44 lần so với 5 V cùng điện trở. Y văn an toàn điện (chuẩn IEC 60479) cho thấy dòng cỡ vài chục mA qua tim đã có thể nguy hiểm đến tính mạng, và các thiết bị chống giật trong nhà (aptomat chống giật) được thiết kế để ngắt khi dòng rò chỉ cỡ vài chục mA. Nên khoảng cách giữa "ngón tay hơi tê" và "nguy hiểm" rất nhỏ ở điện lưới.</p>
<div class="callout danger"><strong>Điện lưới 220 V: KHÔNG ĐỤNG.</strong> Không mở cục sạc, nguồn adapter, nguồn máy tính hay bóng đèn khi còn cắm điện, và cũng đừng mở khi đã rút (tụ điện lớn bên trong có thể còn tích điện). Không đo ổ cắm bằng que đo tự chế. Không tự "nối relay vào đèn nhà" khi chưa có người có chuyên môn hướng dẫn trực tiếp. Muốn học điều khiển tải 220 V, hai lựa chọn an toàn: <strong>chỉ mô phỏng</strong> (Wokwi có relay), hoặc dùng <strong>module relay có cách ly quang</strong> (optocoupler) lắp sẵn trong vỏ kín, dưới sự có mặt của người hướng dẫn. Đồng hồ dùng đo lưới điện phải có <strong>xếp hạng an toàn CAT</strong> (chuẩn IEC 61010) phù hợp, loại rẻ tiền không ghi rõ thường không đạt.</div>
<p>Phần cứng bạn dùng trong khoá này chạy 5 V hoặc 3,3 V từ USB hay pin, và chúng đã đủ để học mọi thứ. Mấy điều an toàn khác nhắc luôn ở đây: <strong>pin LiPo/Li-ion</strong> (bài 1.4) có thể bắt lửa nếu chập hoặc sạc sai, nên chưa quen thì dùng pin AA trong hộp; <strong>tĩnh điện</strong> (ESD) có thể hỏng chip, chạm vào vật kim loại nối đất trước khi cầm board; và <strong>không nối thẳng động cơ hay relay vào chân vi điều khiển</strong> (chương 9 dạy mạch lái đúng).</p>

<h3>8. Quy trình đo an toàn và tìm lỗi bằng đồng hồ</h3>
<p>Gom lại thành một quy trình sáu bước, áp dụng cho mọi phép đo:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nghĩ</span><span class="lz-d">Đo gì? Mạch đang có điện hay đã tắt? Nhẩm trước con số sẽ ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chuẩn bị</span><span class="lz-d">Chọn núm (V/Ω/thông mạch/A) và lỗ cắm que đỏ; chọn dải lớn nhất nếu chưa biết giá trị.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nối</span><span class="lz-d">Áp: song song. Dòng: cắt mạch, nối tiếp. Điện trở: tắt nguồn, nhấc linh kiện.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc</span><span class="lz-d">Ghi số kèm đơn vị; so với số nhẩm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tháo</span><span class="lz-d">Rút que khỏi mạch trước, rồi mới đổi núm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Trả về mặc định</span><span class="lz-d">Que đỏ về lỗ V/Ω, núm về V DC hoặc tắt, tránh lần sau chập.</span></div>
</div>
<p>Còn đây là cách dùng đồng hồ để <strong>tìm lỗi</strong>: đi từ nguồn ra tải, đo từng điểm rồi so với số lẽ ra phải có. Bảng dưới là các triệu chứng hay gặp ở lab Arduino (ví dụ "chân 5 V" nghĩa là chân 5V của UNO so với GND):</p>
<table><thead><tr><th>Triệu chứng</th><th>Đo gì</th><th>Số đo</th><th>Gợi ý</th></tr></thead><tbody>
<tr><td>Board không sáng đèn nguồn</td><td>Điện áp 5V so với GND trên board</td><td>0 V</td><td>Nguồn/dây USB/cầu chì; kiểm thông mạch dây</td></tr>
<tr><td>Board sáng nhưng chạy chập chờn</td><td>Điện áp 5V khi tải đang chạy</td><td>Thấp hơn 5 V nhiều (ví dụ 4 V)</td><td>Nguồn yếu, sụt áp (bài 1.4); servo/động cơ cần nguồn riêng</td></tr>
<tr><td>LED không sáng</td><td>Điện áp hai đầu điện trở LED; chiều LED bằng chế độ diode</td><td>0 V trên điện trở → không có dòng</td><td>LED ngược chiều hoặc đứt mạch; kiểm thông mạch</td></tr>
<tr><td>Nút bấm không đổi trạng thái</td><td>Thông mạch hai chân nút khi nhấn (tắt nguồn)</td><td>Không bíp khi nhấn</td><td>Nút hỏng hoặc chân sai hàng breadboard</td></tr>
<tr><td>Cảm biến đọc sai</td><td>Điện áp cấp cho cảm biến và điện áp tín hiệu</td><td>Nguồn cảm biến lệch</td><td>Mass chưa chung; dây lỏng (bài 1.4)</td></tr>
</tbody></table>
<p>Điểm chung: <strong>đo từ gốc đi ra</strong>. Nguồn có không? Mass có nối không? Rồi mới tới tín hiệu. Hầu hết lỗi mạch của người mới nằm ở chỗ nguồn và dây.</p>

<h3>Chạy thử từng bước</h3>
<p>Bạn cần Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>/<code>clang</code>). Mở terminal ở thư mục chứa các tệp của bài, rồi:</p>
<ol>
  <li>Biên dịch và chạy chương trình đầu: <code>cc -std=c11 -Wall -O2 -o 01-doc-ap-nham 01-doc-ap-nham.c -lm</code> rồi <code>./01-doc-ap-nham</code> (Windows: <code>01-doc-ap-nham.exe</code>). Đối chiếu từng dòng với output trong bài.</li>
  <li>Lặp lại với <code>02-tai-cua-dong-ho</code> đến <code>09-thong-mach-pullup</code>. Mỗi chương trình in tiêu đề từng phần, có ghi giả định ở đầu tệp.</li>
  <li>Mở một tệp <code>.c</code>, đổi một con số giả định (điện trở vào đồng hồ, điện trở shunt, điện trở kéo lên…), biên dịch lại và <strong>đoán trước</strong> kết quả sẽ đổi thế nào, rồi chạy để kiểm.</li>
</ol>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 02-tai-cua-dong-ho 02-tai-cua-dong-ho.c -lm
./02-tai-cua-dong-ho
cc -std=c11 -Wall -O2 -o 07-adc-vonke 07-adc-vonke.c
./07-adc-vonke</code></pre>
<div class="note-ct">Mọi số trong các output là kết quả của <strong>mô hình với giả định ghi ở đầu mỗi chương trình</strong>, để thấy xu hướng. Thông số thật (điện trở vào, điện trở shunt, điện áp gánh, ngưỡng thông mạch, cầu chì, điện trở kéo lên của chip) phải lấy từ hướng dẫn của đồng hồ và datasheet của chính linh kiện bạn dùng.</div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Bốn thí nghiệm không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới không cần đăng nhập (chỉ cần tài khoản khi lưu hoặc chia sẻ). <strong>Falstad</strong> chạy ngay trên trình duyệt, không tài khoản. Nếu muốn bám lab trường, thí nghiệm D dùng Tinkercad Circuits.</p>
<p><strong>A. Falstad — đồng hồ cũng là một điện trở.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Dùng menu <strong>Draw</strong> thêm nguồn điện một chiều, các điện trở và <strong>Ground</strong>; nối theo bảng. Ta "mô hình hoá" đồng hồ bằng điện trở, đúng như mục 1 và 3:</p>
<table><thead><tr><th>Mạch</th><th>Linh kiện</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>A1 — vôn kế</td><td>Nguồn DC 5 V; R1 = 1 MΩ; R2 = 1 MΩ</td><td>⇒</td><td>(+) → đầu trên R1; đầu dưới R1 → điểm giữa → đầu trên R2; đầu dưới R2 → Ground; (−) → Ground</td></tr>
<tr><td>A1 — "đồng hồ"</td><td>R đồng hồ = 10 MΩ</td><td>⇒</td><td>đầu trên → điểm giữa; đầu dưới → Ground (song song với R2)</td></tr>
<tr><td>A2 — ampe kế</td><td>Nguồn DC 3 V; R = 220 Ω; R đồng hồ</td><td>⇒</td><td>(+) → R đồng hồ → R 220 Ω → (−) và Ground (nối tiếp)</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> ở A1, khi bỏ R đồng hồ (xoá hoặc ngắt nó) điểm giữa khoảng 2,5 V; khi gắn 10 MΩ, điểm giữa còn khoảng 2,381 V, đúng như <code>02-tai-cua-dong-ho.txt</code>. Ở A2, đổi R đồng hồ lần lượt 1 Ω, 10 Ω, 100 Ω: dòng đọc khoảng 13,575 mA, 13,043 mA, 9,375 mA như <code>04-do-dong-burden.txt</code> (nguồn 3 V thay cho "5 V trừ 2 V của LED"). Để xem số, rê chuột lên linh kiện hoặc bật hiển thị trong menu Options. <strong>Thử "đo dòng nhầm":</strong> nối một điện trở 0,15 Ω thẳng qua nguồn 5 V (mô phỏng đồng hồ ở chế độ dòng chạm vào nguồn), bạn sẽ thấy dòng khoảng 33 A, đúng hàng 5 V của <code>05-do-dong-chap.txt</code>. Mô phỏng không bốc khói như đồ thật.</p>
<p><strong>B. Wokwi — Arduino làm vôn kế.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm một biến trở (Potentiometer) và nối:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Biến trở</td><td>VCC</td><td>⇒</td><td>5V của UNO</td></tr>
<tr><td>Biến trở</td><td>GND</td><td>⇒</td><td>GND của UNO</td></tr>
<tr><td>Biến trở</td><td>SIG</td><td>⇒</td><td>A0 của UNO</td></tr>
</tbody></table>
<p>Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code>:</p>
<pre><code class="language-cpp">// Vôn kế bằng Arduino: biến trở ở A0 (0..5 V), in mã ADC và mV ra Serial.
const uint32_t VREF_MV = 5000;

uint32_t adc_to_mv(uint16_t adc, uint32_t vref_mv) {
  return (uint32_t)adc * vref_mv / 1024UL;   // ép kiểu 32 bit để không tràn
}

void setup() {
  Serial.begin(9600);
}

void loop() {
  uint16_t adc = analogRead(A0);
  Serial.print("adc="); Serial.print(adc);
  Serial.print("  mV="); Serial.println(adc_to_mv(adc, VREF_MV));
  delay(300);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; hàm <code>adc_to_mv</code> giống hệt hàm trong demo <code>07-adc-vonke.c</code> ở trên.) <strong>Bạn sẽ thấy:</strong> cửa sổ Serial in mỗi 0,3 giây một dòng. Vặn núm về giữa thì <code>adc</code> khoảng 512 và <code>mV</code> khoảng 2500; vặn hết về phía GND thì 0; vặn hết về phía 5V thì khoảng 1023 và 4995 (có thể lệch 1–2 đơn vị trong mô phỏng).</p>
<p><strong>C. Wokwi — máy thử thông mạch bằng INPUT_PULLUP.</strong> Dự án Wokwi Arduino UNO mới, thêm một nút bấm (Pushbutton) và nối:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Nút bấm</td><td>một chân bất kỳ</td><td>⇒</td><td>chân số 2 của UNO</td></tr>
<tr><td>Nút bấm</td><td>chân đối diện</td><td>⇒</td><td>GND của UNO</td></tr>
</tbody></table>
<pre><code class="language-cpp">// Máy thử thông mạch: hai "que" (hai chân của nút bấm) chạm nhau thì chân 2 đọc LOW.
const uint8_t PIN_PROBE = 2;
bool truoc = false;

void setup() {
  Serial.begin(9600);
  pinMode(PIN_PROBE, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool thong = (digitalRead(PIN_PROBE) == LOW);
  digitalWrite(LED_BUILTIN, thong ? HIGH : LOW);
  if (thong != truoc) {
    Serial.println(thong ? "THONG" : "HO MACH");
    truoc = thong;
  }
  delay(10);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hàm <code>doc_la_low()</code> của demo <code>09-thong-mach-pullup.c</code>.) <strong>Bạn sẽ thấy:</strong> khi giữ nút, Serial in <code>THONG</code> và đèn L trên board sáng; thả nút thì in <code>HO MACH</code> và đèn tắt. Nút bấm đóng vai "hai đầu dây cần thử": đóng thì thông, mở thì hở.</p>
<p><strong>D. Tinkercad Circuits — đồng hồ ảo.</strong> Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a> (tài khoản Autodesk miễn phí, bạn tự tạo), dựng mạch LED nối tiếp điện trở 220 Ω với pin hoặc board UNO như lab IOT102. Thư viện linh kiện có <strong>đồng hồ vạn năng</strong> (Multimeter); kéo ra, nối que song song để đo điện áp trên điện trở, rồi thử đổi sang chế độ dòng và nối tiếp. <strong>Bạn sẽ thấy:</strong> điện áp trên điện trở khoảng 3 V và dòng cỡ 13–14 mA với nguồn 5 V và LED đỏ thông thường. Thử cố ý nối đồng hồ sai chế độ để xem phần mềm có cảnh báo gì (giao diện đồng hồ có thể thay đổi theo phiên bản).</p>
<div class="callout warn"><strong>Chú ý khi làm trên đồ thật:</strong> chỉ dùng pin AA trong hộp pin hoặc cổng USB; kiểm núm và lỗ cắm trước khi chạm que (mục 4); tắt nguồn trước khi đo điện trở hoặc thông mạch; chạm vào vật kim loại nối đất để xả tĩnh điện trước khi cầm board. <strong>Không nối thẳng động cơ hay relay vào chân vi điều khiển.</strong> Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty phần cứng/firmware/IoT, đo đạc là việc có quy trình, vì lỗi đo nhầm có thể làm cháy bo mạch đắt tiền hoặc gây tai nạn:</p>
<ul>
  <li><strong>Điểm đo (test point)</strong> trên mạch in: kỹ sư phần cứng chừa sẵn các miếng đồng nhỏ ở các nút quan trọng (nguồn 5 V, 3,3 V, GND, tín hiệu chính) để đặt que đo mà không phải chạm vào linh kiện nhỏ xíu (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-5-pcb-kicad">4.5</a>). Review sơ đồ có câu hỏi "có test point cho nguồn và GND chưa?".</li>
  <li><strong>Lần cấp điện đầu tiên</strong> (bring-up) cho một bo mới: dùng nguồn phòng lab có <strong>giới hạn dòng</strong> thấp, đo điện áp từng đường nguồn trước khi gắn chip; chập mạch lúc này chỉ làm nguồn tụt dòng, không cháy. Đây là bước chống đúng lỗi của mục 4.</li>
  <li><strong>Đồng hồ vạn năng</strong> cho việc thường ngày; <strong>dao động ký</strong> (oscilloscope) khi cần thấy điện áp thay đổi theo thời gian (xung PWM, sụt nguồn lúc động cơ khởi động, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">10.4</a>); <strong>dụng cụ đo dòng chuyên dụng</strong> (power profiler) để đo dòng ngủ của thiết bị chạy pin. Đồng hồ chỉ cho giá trị gần như tĩnh, còn dòng của chip thay đổi nhanh.</li>
  <li><strong>Hiệu chuẩn và xếp hạng an toàn:</strong> dụng cụ đo trong công ty được kiểm định định kỳ, dán nhãn; đồng hồ dùng gần điện lưới có xếp hạng CAT phù hợp (chuẩn IEC 61010); việc với điện lưới thuộc về người được đào tạo, có quy trình khoá nguồn và có người giám sát.</li>
  <li><strong>Phòng chống tĩnh điện (ESD):</strong> bàn làm việc có thảm chống tĩnh điện và vòng đeo cổ tay nối đất khi chạm vào bo mạch trần.</li>
  <li><strong>Đo là một phần của kiểm thử:</strong> kết quả đo (ví dụ điện áp nguồn trong dải cho phép, dòng ngủ dưới ngưỡng) được ghi vào báo cáo thử nghiệm. Hàm đổi ADC thành mV được kiểm thử đơn vị trên máy tính như <code>07-adc-vonke.c</code> trước khi nạp; quy tắc code như MISRA C khuyến khích kiểu số có kích thước rõ (<code>uint32_t</code>) và cảnh giác với phép tính tràn như mục 6.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Đo điện áp và đo dòng điện khác nhau thế nào về cách nối? Nhầm thì sao?"</strong><br /><em>Trả lời ngắn:</em> Đo áp thì nối <strong>song song</strong> (đồng hồ có điện trở vào rất lớn nên hầu như không lấy dòng); đo dòng thì nối <strong>tiếp</strong>, phải cắt mạch (đồng hồ có điện trở rất nhỏ, shunt). Nếu để chế độ dòng rồi đặt song song vào nguồn, đồng hồ thành một đường chập: dòng lớn theo <code>I = V ÷ R</code> với R rất nhỏ, đứt cầu chì hoặc hỏng đồng hồ, có khi gây nguy hiểm. Phòng: trả núm và lỗ cắm về V sau khi đo dòng.</li>
  <li><strong>"Vì sao không đo điện trở linh kiện khi còn gắn trong mạch có điện?"</strong><br /><em>Trả lời ngắn:</em> Chế độ Ω tự phát dòng thử, nên mạch phải tắt nguồn; ngoài ra dòng thử đi theo mọi đường song song nên số đọc nhỏ hơn giá trị thật. Muốn đo đúng, tắt nguồn, nhấc một chân linh kiện ra khỏi mạch. Với mạch có tụ, cho xả trước.</li>
  <li><strong>"Đồng hồ vạn năng có làm thay đổi mạch khi đo không? Cho ví dụ."</strong><br /><em>Trả lời ngắn:</em> Có. Vôn kế là một điện trở lớn (cỡ MΩ) song song vào mạch, làm lệch điểm đo ở mạch có điện trở cao (ví dụ cầu chia áp hàng MΩ). Ampe kế là một điện trở nhỏ nối tiếp nên làm tụt dòng một chút (điện áp gánh). Cách giảm: chọn dụng cụ có điện trở vào lớn, hoặc đo gián tiếp bằng điện áp trên điện trở đã biết.</li>
  <li><strong>"Vì sao đồng hồ để chế độ DC đo ổ điện lại ra gần 0 V?"</strong><br /><em>Trả lời ngắn:</em> Lưới điện xoay chiều đổi dấu 50 lần mỗi giây nên giá trị trung bình trong một chu kỳ bằng 0; chế độ AC mới hiện giá trị hiệu dụng 220 V (đỉnh khoảng 311 V). Và đây không phải việc người mới tự làm khi chưa có hướng dẫn an toàn.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả chín chương trình như ở "Chạy thử từng bước". Với <code>02-tai-cua-dong-ho.c</code>, đổi <code>rm</code> từ 10e6 xuống 1e6 (đồng hồ có điện trở vào nhỏ) rồi chạy lại: hàng 100 kΩ lệch bao nhiêu mV?</li>
  <li>Mở <code>04-do-dong-burden.c</code>, đổi <code>r</code> từ 220.0 xuống 100.0 và chạy lại. Dòng thật là bao nhiêu? Với điện trở đồng hồ 100 Ω, đồng hồ đọc bao nhiêu mA?</li>
  <li>Mở <code>09-thong-mach-pullup.c</code>, đổi <code>RPU</code> từ 30000.0 xuống 20000.0 và chạy lại. Hàng 10000 Ω có còn là "thong" không? Ngưỡng chuyển bây giờ là bao nhiêu ôm?</li>
  <li>Trên Falstad (🔌 A) dựng mạch A2 và đọc dòng với R đồng hồ 100 Ω. Trên Wokwi (🔌 B và C) kiểm hai kết quả: ADC giữa thang và dòng "THONG/HO MACH" khi nhấn nút.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) <code>02-tai-cua-dong-ho.txt</code> sau khi sửa in hàng 100 kΩ với "119.0 mV" ở cột lệch; (2) <code>04-do-dong-burden.txt</code> sau khi sửa in "30.000 mA" ở dòng đầu và hàng 100 Ω với "15.000 mA"; (3) <code>09-thong-mach-pullup.txt</code> sau khi sửa in hàng 10000 Ω là "khong chac" (không chắc, 1,67 V) và dòng cuối bắt đầu "LOW chac chan tu R <= 0.3/0.7 x Rpu = 8571 ohm"; (4) Falstad cho dòng khoảng 9,375 mA với R đồng hồ 100 Ω và Wokwi in "THONG" khi nhấn nút.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multimeter (đồng hồ vạn năng)</span><span class="v">dụng cụ đo điện áp, dòng điện, điện trở, thông mạch; bên trong chỉ đo một điện áp nhỏ</span></div>
  <div class="kv"><span class="k">COM (lỗ chung)</span><span class="v">lỗ cắm que đen, luôn dùng cho mọi phép đo</span></div>
  <div class="kv"><span class="k">Input resistance (điện trở vào)</span><span class="v">điện trở của vôn kế, rất lớn (cỡ MΩ) để hầu như không lấy dòng của mạch</span></div>
  <div class="kv"><span class="k">Shunt (điện trở rẽ nhánh đo dòng)</span><span class="v">điện trở rất nhỏ nối tiếp bên trong ampe kế; đo điện áp trên nó để suy ra dòng</span></div>
  <div class="kv"><span class="k">Burden voltage (điện áp gánh)</span><span class="v">điện áp sụt trên đồng hồ khi đo dòng, làm dòng thật hơi thấp đi</span></div>
  <div class="kv"><span class="k">Continuity (thông mạch)</span><span class="v">kiểm hai điểm có nối nhau bằng điện trở rất thấp không; đồng hồ kêu bíp</span></div>
  <div class="kv"><span class="k">RMS (giá trị hiệu dụng)</span><span class="v">mức điện áp một chiều tương đương của sóng xoay chiều; 220 V có đỉnh khoảng 311 V</span></div>
  <div class="kv"><span class="k">CAT rating (xếp hạng an toàn đo lường)</span><span class="v">cấp an toàn của đồng hồ theo chuẩn IEC 61010 cho môi trường đo điện lưới</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đồng hồ vạn năng là "console.log" của mạch: <strong>nhẩm trước, đo sau</strong>; que đen ở COM, que đỏ đổi lỗ theo việc.</li>
  <li>Đo <strong>áp</strong> thì <strong>song song</strong> (vôn kế là điện trở rất lớn, có thể làm lệch mạch điện trở cao); đo <strong>dòng</strong> thì <strong>nối tiếp</strong> (ampe kế là điện trở nhỏ, có điện áp gánh).</li>
  <li>Đo <strong>điện trở và thông mạch chỉ khi tắt nguồn</strong>, và nhấc linh kiện ra khỏi mạch để khỏi đo cả các đường song song.</li>
  <li><strong>Lỗi đo dòng làm chập</strong>: để chế độ/lỗ dòng rồi chạm vào nguồn thì dòng rất lớn, đứt cầu chì; luôn trả đồng hồ về dải V sau khi đo dòng, hoặc đo gián tiếp bằng điện áp trên điện trở.</li>
  <li>Bên trong, mọi phép đo đều đưa về <strong>đo điện áp nhỏ</strong>; chân ADC của Arduino cũng là vôn kế 10 bit với bước 4,88 mV ở thang 5 V, và hàm đổi ADC → mV phải ép kiểu 32 bit để không tràn.</li>
  <li><strong>Điện lưới 220 V không tự đụng</strong>: giá trị hiệu dụng 220 V có đỉnh khoảng 311 V, dòng qua người nguy hiểm; chỉ mô phỏng hoặc dùng module cách ly dưới sự hướng dẫn của người có chuyên môn.</li>
</ul>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Use a Multimeter</span><span class="lc-sub">Bài có hình về các lỗ cắm, núm xoay, cách đo áp, dòng, điện trở và thông mạch; đọc thêm cho mục 0 tới 4.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino — UNO Rev3 (tài liệu chính thức)</span><span class="lc-sub">Nguồn cấp, cầu chì tự phục hồi ở cổng USB, chân 5V và 3,3 V: phần liên quan tới mục 4 và 6.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P (trang sản phẩm và datasheet)</span><span class="lc-sub">Tìm mục ADC (tham chiếu, trở kháng nguồn khuyến nghị), điện trở kéo lên và mức VIL/VIH cho mục 6.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Falstad — Circuit Simulator</span><span class="lc-sub">Dựng mạch A1, A2 ở mục 🔌 và xem dòng, điện áp từng nhánh ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — tài liệu</span><span class="lc-sub">Cách thêm biến trở, nút bấm, nối dây và đọc Serial cho các thí nghiệm B và C.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — 🧪 Lab 1: LED, voltage divider, power budget, multimeter + 🛠 Project milestone 1|||1.6 — 🧪 Lab 1: LED, chia áp, ngân sách nguồn, đồng hồ + 🛠 Mốc dự án 1",
      slug: "emb-1-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bốn thử thách tự tay làm (dòng LED và công suất điện trở, cầu chia áp có tải, ngân sách nguồn pin, chẩn đoán mạch bằng hai số đo) viết thành hàm C có kiểm thử đỏ rồi xanh, rồi Mốc dự án 1: ngân sách điện của đề tài với kế hoạch đo và mô phỏng trên Wokwi/Falstad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Lab + Project milestone 1</span>
<h2>You calculate, verify and diagnose a circuit yourself before plugging in a single wire</h2>
<p class="lead">Four challenges gather the whole of chapter 1: LED current and resistor power, the voltage divider and how a load skews it, the power budget of a battery, and the "multimeter detective". Each challenge is a RED test suite that you turn GREEN, and then Project milestone 1 applies the very same calculations to your own topic.</p>

<h3>🎯 Context: your project group is arguing in front of a breadboard</h3>
<p>Picture your IOT102 project group borrowing the Arduino KIT from the FPTU library (as you did for the school lab) and wiring up a small device. Four people, four opinions:</p>
<ol>
<li>"Plug the LED straight into the pin, skip the resistor." — How many mA will flow, how hot will a resistor get, and if we switch to 3.3 V will the LED still light? <em>(lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-1-dien-ap-dong-dien">1.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>)</em></li>
<li>"The sensor tolerates only 3.3 V but our output is 5 V, and we want to measure the battery on pin A0." — Which two resistors, and how far does a load pull the middle point? <em>(lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>)</em></li>
<li>"How long does a 9 V battery last? Does the regulator get hot? When the water pump runs, does the battery sag?" <em>(lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a>)</em></li>
<li>"The circuit does not work. We have a multimeter — what do we measure first, and which reading says which part is broken?" <em>(lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a>)</em></li>
</ol>
<p>In IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">lesson 3.3 — Circuit calculations</a>) you did these calculations on paper and with a pocket calculator. Today you write them as <strong>C functions that run and have tests</strong> — exactly what a firmware engineer pastes into a real product. A function that is right on your computer behaves the same once pasted into an Arduino.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Challenge 1</span><span class="lz-t">LED audit</span><span class="lz-d">Current, resistor power, smallest resistor, 16-bit overflow. Revises lessons 1.1 and 1.2.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 2</span><span class="lz-t">Voltage divider</span><span class="lz-d">Parallel, divider, load skew, battery measurement in integers. Revises lesson 1.3.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 3</span><span class="lz-t">Power budget</span><span class="lz-d">Average current, battery hours, regulator heat, battery sag. Revises lesson 1.4.</span></div>
  <div class="lz-step"><span class="lz-k">Challenge 4</span><span class="lz-t">Multimeter detective</span><span class="lz-d">Name the fault from two readings; the voltmeter skews the circuit. Revises lesson 1.5.</span></div>
  <div class="lz-step"><span class="lz-k">Project milestone 1</span><span class="lz-t">Power budget</span><span class="lz-d">Apply everything to your own topic, with a measurement plan.</span></div>
</div>

<h3>🛠 Setup and method: RED tests first, then GREEN</h3>
<p>Every challenge runs on your own computer, no hardware needed. You need a terminal and a C compiler (the <code>cc</code> command; on a Mac install the Xcode command-line tools, Linux has the <code>gcc</code> package, Windows can use WSL or MinGW). Create the folder <code>chay/emb-1-6-lab/</code> and save each listing below as a file with the exact name written on its first line.</p>
<pre><code class="language-bash">mkdir -p chay/emb-1-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-1-6-lab/01-ohm-khoi-dau chay/emb-1-6-lab/01-ohm-khoi-dau.c -lm
./chay/emb-1-6-lab/01-ohm-khoi-dau</code></pre>
<p>The method is the one professional firmware engineers use: <strong>run the test suite while the functions are empty and see RED; fix one function at a time; re-run until GREEN</strong>. Red-then-green proves that the test really can catch a bug (see the Trap in Challenge 1). Four C tips used throughout, two lines each:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint32_t</code> (32-bit unsigned integer)</span><span class="v">a number from 0 to 4,294,967,295; on an Arduino UNO <code>int</code> is only 16 bits (−32768..32767), so firmware often uses <code>uint32_t</code> when multiplying big numbers.</span></div>
  <div class="kv"><span class="k"><code>static</code> function (file-private function)</span><span class="v"><code>static uint32_t f(...)</code> is visible only inside this file; a good habit for helper functions.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code> macro (quick check)</span><span class="v"><code>#define CHECK(name, got, want)</code> replaces the whole compare-and-print-GREEN/RED block at the call site; written once, used on many lines.</span></div>
  <div class="kv"><span class="k"><code>(void)x;</code> (mark as "unused")</span><span class="v">tells the compiler the parameter <code>x</code> is deliberately unused in the starter code, so it prints no warning.</span></div>
</div>
<p><strong>Why integers only (mV, µA, ohm)?</strong> An Arduino UNO has no hardware floating-point unit: <code>float</code> runs in software, which is slow and costs Flash memory. Firmware people convert units so that everything is an integer, and they <strong>write the unit into the variable name</strong> (<code>vcc_mv</code>, <code>i_ua</code>, <code>r_ohm</code>). That is the expensive lesson of the Mars Climate Orbiter: one side computed in imperial units and the other in metric, and the probe was lost in 1999 (<a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">NASA page</a>; lesson 1.2 told the story).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the starter</span><span class="lz-d">See RED and know exactly what is missing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Fix one function</span><span class="lz-d">One formula, one line.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run again</span><span class="lz-d">The red count goes down.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">No red left</span><span class="lz-d">Only then read the solution and compare approaches.</span></div>
</div>

<h3>1️⃣ Challenge 1 — LED circuit audit: current, power, smallest resistor</h3>
<p>The circuit of lessons 1.1 and 1.2: a supply <strong>Vcc</strong>, a resistor <strong>R</strong> in series with an LED that has a forward voltage <strong>Vf</strong> (the LED "eats" a fixed Vf, the rest falls across R, so <code>I = (Vcc − Vf) ÷ R</code>). You write four functions:</p>
<ol>
<li><code>led_current_ua</code>: the current through the circuit (µA). If <code>Vcc ≤ Vf</code> return 0 (not enough voltage for the LED to conduct).</li>
<li><code>r_power_uw</code>: the heat power in the resistor (µW), <code>P = V × I</code>.</li>
<li><code>r_min_ohm</code>: the SMALLEST resistor that keeps the current within <code>i_max_ua</code>, rounded UP (rounding down would exceed the limit).</li>
<li><code>r_overload</code>: return 1 if the power exceeds the resistor rating (for example 1/4 W = 250 mW).</li>
</ol>
<p>The starter below already contains a 10-line test suite and four empty functions. Run it first.</p>
<pre><code class="language-c"><span class="tok-comment">// 01-ohm-khoi-dau.c — STARTER CODE for challenge 1: LED current, resistor power, smallest resistor</span>
<span class="tok-comment">// Every quantity is an INTEGER: mV, µA, ohm, µW (firmware does not need floats).</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t led_current_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  (void)vcc_mv; (void)vf_mv; (void)r_ohm;
  return 0;   <span class="tok-comment">// TODO: I = (Vcc - Vf) / R, return 0 if Vcc &lt;= Vf</span>
}
static uint32_t r_power_uw(uint32_t v_mv, uint32_t i_ua) {
  (void)v_mv; (void)i_ua;
  return 0;   <span class="tok-comment">// TODO: P = V x I (mV x µA = nW, divide by 1000 to get µW)</span>
}
static uint32_t r_min_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_max_ua) {
  (void)vcc_mv; (void)vf_mv; (void)i_max_ua;
  return 0;   <span class="tok-comment">// TODO: the SMALLEST resistor that keeps current within i_max (round UP)</span>
}
static int r_overload(uint32_t p_uw, uint32_t rating_mw) {
  (void)p_uw; (void)rating_mw;
  return 0;   <span class="tok-comment">// TODO: 1 if power exceeds the rating, else 0</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1 (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA)", led_current_ua(5000, 2000, 220), 13636);
  CHECK("LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA)", led_current_ua(3300, 3000, 220), 1363);
  CHECK("Vcc bằng Vf thì không có dòng", led_current_ua(3300, 3300, 220), 0);
  CHECK("Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)", led_current_ua(3000, 3300, 220), 0);
  CHECK("công suất điện trở: 3000 mV, 13636 uA (uW)", r_power_uw(3000, 13636), 40908);
  CHECK("công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit", r_power_uw(12000, 220000), 2640000);
  CHECK("R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm)", r_min_ohm(5000, 2000, 20000), 150);
  CHECK("R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm)", r_min_ohm(3300, 2000, 15000), 87);
  CHECK("0,25 W: 200 mW chưa quá", r_overload(200000, 250), 0);
  CHECK("0,25 W: 2640 mW quá nặng", r_overload(2640000, 250), 1);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<p>This is the real output of the very first run, on the author's machine. Count them: <strong>3 lines are already GREEN</strong> although you have written nothing.</p>
<div class="out">== Thử thách 1 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA): được 0, cần 13636
  ĐỎ    LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA): được 0, cần 1363
  XANH  Vcc bằng Vf thì không có dòng
  XANH  Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)
  ĐỎ    công suất điện trở: 3000 mV, 13636 uA (uW): được 0, cần 40908
  ĐỎ    công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit: được 0, cần 2640000
  ĐỎ    R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm): được 0, cần 150
  ĐỎ    R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm): được 0, cần 87
  XANH  0,25 W: 200 mW chưa quá
  ĐỎ    0,25 W: 2640 mW quá nặng: được 0, cần 1
kết quả: 3/10 xanh, 7 đỏ</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "fake green": three tests pass before you do anything.</strong> The two tests "Vcc ≤ Vf gives zero current" and "0.25 W: 200 mW is not overloaded" are green only because an empty function happens to return 0, which equals the expected answer. A test is trustworthy only after you have seen it RED. Rule: for every function, at least one test must turn red when the function is empty. One more trap in the solution: with unsigned numbers, <code>vcc_mv − vf_mv</code> when Vcc is below Vf does not give a negative number but "wraps around" into a huge one (close to 4.3 billion), so guard <code>Vcc ≤ Vf</code> BEFORE subtracting.</p></div>

<h3>2️⃣ Challenge 2 — Voltage divider: combining resistors, load skew, battery measurement in integers</h3>
<p>Lesson 1.3 gave you the formula; today you turn it into functions and make them survive tests with big numbers. Four functions:</p>
<ol>
<li><code>par_ohm(a, b)</code>: two resistors in parallel, <code>a × b ÷ (a + b)</code>.</li>
<li><code>div_mv(vin, r1, r2)</code>: the voltage divider, R1 on top connected to the supply, R2 at the bottom connected to GND; <code>Vout = Vin × R2 ÷ (R1 + R2)</code>.</li>
<li><code>div_loaded_mv(...)</code>: as above but with a load attached to the middle point — the load is in parallel with R2, so replace R2 by <code>par_ohm(R2, load)</code>.</li>
<li><code>batt_mv(adc, r1, r2)</code>: convert a 10-bit ADC number (0..1023, Vref = 5000 mV) into the battery voltage through the divider. Convert to mV at the pin <strong>first</strong>, multiply by the ratio <code>(R1 + R2) ÷ R2</code> <strong>last</strong> (lesson 1.3 section 7).</li>
</ol>
<p><strong>🔬 Inside the chip:</strong> pin A0 of the ATmega328P reads voltage with a 10-bit ADC; the result is an integer 0..1023 sitting in a register, standing for 0..Vref. The chip only knows that integer: "how many volts is this at the battery terminal" is a calculation <em>you</em> do, so right or wrong lives in the order of multiply/divide and the width of the number type. A 32-bit multiply on an 8-bit chip is done by several small instructions chained together, slower but still correct; if the product overflows, the chip raises no error, it just drops the high bits.</p>

<pre><code class="language-c"><span class="tok-comment">// 02-chia-ap-khoi-dau.c — STARTER CODE for challenge 2: combining resistors, voltage divider, loading, battery measurement</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t par_ohm(uint32_t a, uint32_t b) {
  (void)a; (void)b;
  return 0;   <span class="tok-comment">// TODO: two resistors in parallel = a x b / (a + b)</span>
}
static uint32_t div_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2) {
  (void)vin_mv; (void)r1; (void)r2;
  return 0;   <span class="tok-comment">// TODO: Vout = Vin x R2 / (R1 + R2), R1 on top, R2 at the bottom</span>
}
static uint32_t div_loaded_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2, uint32_t rload) {
  (void)vin_mv; (void)r1; (void)r2; (void)rload;
  return 0;   <span class="tok-comment">// TODO: the load sits in parallel with R2</span>
}
static uint32_t batt_mv(uint16_t adc, uint32_t r1, uint32_t r2) {
  (void)adc; (void)r1; (void)r2;
  return 0;   <span class="tok-comment">// TODO: 10-bit ADC, Vref 5000 mV; convert to mV at the pin FIRST, multiply by the divider ratio AFTER</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 2 (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("song song 1000 // 1000 (ohm)", par_ohm(1000, 1000), 500);
  CHECK("song song 10000 // 10000000 (ohm)", par_ohm(10000, 10000000), 9990);
  CHECK("chia áp 5000 mV, 10k / 10k (mV)", div_mv(5000, 10000, 10000), 2500);
  CHECK("chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV)", div_mv(5000, 1000000, 1000000), 2500);
  CHECK("chia áp 5000 mV, 10k trên / 4k7 dưới (mV)", div_mv(5000, 10000, 4700), 1598);
  CHECK("chia áp có tải 10k, 10k / 10k (mV)", div_loaded_mv(5000, 10000, 10000, 10000), 1666);
  CHECK("tải rất lớn gần như không làm lệch (mV)", div_loaded_mv(5000, 10000, 10000, 10000000), 2498);
  CHECK("đo pin: ADC 785, 10k / 4k7 (mV)", batt_mv(785, 10000, 4700), 11988);
  CHECK("đo pin: ADC 1023, 10k / 4k7 (mV)", batt_mv(1023, 10000, 4700), 15622);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<p>First run: all nine lines are RED because every function is still empty.</p>

<div class="out">== Thử thách 2 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    song song 1000 // 1000 (ohm): được 0, cần 500
  ĐỎ    song song 10000 // 10000000 (ohm): được 0, cần 9990
  ĐỎ    chia áp 5000 mV, 10k / 10k (mV): được 0, cần 2500
  ĐỎ    chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV): được 0, cần 2500
  ĐỎ    chia áp 5000 mV, 10k trên / 4k7 dưới (mV): được 0, cần 1598
  ĐỎ    chia áp có tải 10k, 10k / 10k (mV): được 0, cần 1666
  ĐỎ    tải rất lớn gần như không làm lệch (mV): được 0, cần 2498
  ĐỎ    đo pin: ADC 785, 10k / 4k7 (mV): được 0, cần 11988
  ĐỎ    đo pin: ADC 1023, 10k / 4k7 (mV): được 0, cần 15622
kết quả: 0/9 xanh, 9 đỏ</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — a 32-bit product can still overflow.</strong> With two 1 MΩ resistors, <code>Vin × R2 = 5000 × 1,000,000 = 5,000,000,000</code>, larger than the 4,294,967,295 limit of <code>uint32_t</code>; the result is silently truncated and the "1M / 1M" test turns red. Fix: widen to <code>uint64_t</code> before multiplying, or change the order of operations. It belongs to the same family as the Ariane 5 flight 501 failure (4 June 1996): a number converted into a smaller type without a range check, the guidance software failed and the rocket destroyed itself (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">ESA inquiry board report</a>).</p></div>

<h3>3️⃣ Challenge 3 — Power budget: battery hours, regulator heat, battery sag</h3>
<p>Lesson 1.4 taught four calculations that every battery-powered device must make. You write:</p>
<ol>
<li><code>avg_ua</code>: the <strong>time-averaged current</strong> of a device that wakes and then sleeps (duty cycle — the fraction of time it runs), a weighted average by milliseconds.</li>
<li><code>runtime_h</code>: hours of running = usable capacity ÷ average current (mAh × 1000 ÷ µA).</li>
<li><code>ldo_heat_mw</code>: the heat released in a linear regulator (LDO — low-dropout regulator) equals <code>(Vin − Vout) × I</code>.</li>
<li><code>sag_mv</code>: the voltage at the battery terminals as the load rises, <code>Voc − I × Rint</code> (Voc is the open-circuit voltage; Rint is the battery internal resistance), never negative.</li>
</ol>

<pre><code class="language-c"><span class="tok-comment">// 03-nguon-khoi-dau.c — STARTER CODE for challenge 3: average current, battery runtime, regulator heat, battery sag</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t avg_ua(uint32_t on_ua, uint32_t on_ms, uint32_t sleep_ua, uint32_t sleep_ms) {
  (void)on_ua; (void)on_ms; (void)sleep_ua; (void)sleep_ms;
  return 0;   <span class="tok-comment">// TODO: time-weighted average = (on_ua x on_ms + sleep_ua x sleep_ms) / (on_ms + sleep_ms)</span>
}
static uint32_t runtime_h(uint32_t mah, uint32_t usable_pct, uint32_t avg_ua_) {
  (void)mah; (void)usable_pct; (void)avg_ua_;
  return 0;   <span class="tok-comment">// TODO: hours = mAh x usable% / 100 x 1000 / µA</span>
}
static uint32_t ldo_heat_mw(uint32_t vin_mv, uint32_t vout_mv, uint32_t i_ma) {
  (void)vin_mv; (void)vout_mv; (void)i_ma;
  return 0;   <span class="tok-comment">// TODO: heat = (Vin - Vout) x I; mV x mA = µW, divide by 1000 for mW</span>
}
static uint32_t sag_mv(uint32_t voc_mv, uint32_t rint_mohm, uint32_t i_ma) {
  (void)voc_mv; (void)rint_mohm; (void)i_ma;
  return 0;   <span class="tok-comment">// TODO: terminal voltage = Voc - I x Rint; mΩ x mA = µV</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 3 (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("luôn bật 20000 uA (uA)", avg_ua(20000, 1000, 20000, 0), 20000);
  CHECK("bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA)", avg_ua(20000, 100, 10, 9900), 209);
  CHECK("trọng số theo thời gian: 50/50 (uA)", avg_ua(1000, 500, 0, 500), 500);
  CHECK("2000 mAh dùng 80%, tải 20000 uA (giờ)", runtime_h(2000, 80, 20000), 80);
  CHECK("2000 mAh dùng 80%, tải 209 uA (giờ)", runtime_h(2000, 80, 209), 7655);
  CHECK("LDO 9 V -&gt; 5 V, 100 mA (mW)", ldo_heat_mw(9000, 5000, 100), 400);
  CHECK("LDO 5 V -&gt; 3,3 V, 50 mA (mW)", ldo_heat_mw(5000, 3300, 50), 85);
  CHECK("pin 9000 mV, trong 2000 mohm, tải 100 mA (mV)", sag_mv(9000, 2000, 100), 8800);
  CHECK("pin yếu: trong lớn, tải nặng không để âm (mV)", sag_mv(3000, 5000, 1000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<p>First run: one fake green (the battery must not go negative) and eight red lines.</p>

<div class="out">== Thử thách 3 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    luôn bật 20000 uA (uA): được 0, cần 20000
  ĐỎ    bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA): được 0, cần 209
  ĐỎ    trọng số theo thời gian: 50/50 (uA): được 0, cần 500
  ĐỎ    2000 mAh dùng 80%, tải 20000 uA (giờ): được 0, cần 80
  ĐỎ    2000 mAh dùng 80%, tải 209 uA (giờ): được 0, cần 7655
  ĐỎ    LDO 9 V -&gt; 5 V, 100 mA (mW): được 0, cần 400
  ĐỎ    LDO 5 V -&gt; 3,3 V, 50 mA (mW): được 0, cần 85
  ĐỎ    pin 9000 mV, trong 2000 mohm, tải 100 mA (mV): được 0, cần 8800
  XANH  pin yếu: trong lớn, tải nặng không để âm (mV)
kết quả: 1/9 xanh, 8 đỏ</div>

<div class="callout warn"><p><strong>⚠ Lithium batteries (LiPo, Li-ion) and static electricity.</strong> This challenge is computed only, but when you wire a real lithium battery for your project: never short its two terminals, never use a swollen or dented cell, charge with a charger of the right type and never leave it charging unattended (lesson 1.4). Before touching a bare board, discharge static by touching a grounded metal object. The 9 V battery here is just a calculation example.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — mAh is capacity, not "how long".</strong> Divide mAh by the <em>peak</em> current (20 mA) and you get a few days; divide by the <em>average</em> current (sleep time included) and you get a very different number. And if you forget one LED or one sensor that still draws current during "sleep", the sleep current jumps from tens of µA to several mA and all the benefit of sleeping vanishes (the table in the solution shows the numbers). Always measure or look up the sleep current of the <em>whole board</em>, not just of the chip.</p></div>

<h3>4️⃣ Challenge 4 — Multimeter detective: name the fault from two readings</h3>
<p>A 5 V divider with R1 = R2 = 10 kΩ is broken in one of four ways (R1 shorted, R2 shorted, R1 open, R2 open) or is still good. The program simulates the "world" and hands you exactly the two numbers a multimeter would read: the <strong>voltage at the middle point</strong> (meter on the V range, in parallel) and the <strong>current entering the circuit</strong> (meter on the mA/µA range, in series). You write the function <code>chan_doan</code> (diagnose) that looks at the two numbers and names the fault. Two new data types, two or three lines each:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>enum</code> (enumeration type)</span><span class="v"><code>typedef enum { LOI_KHONG, LOI_R1_NGAN } Loi;</code> gives names to the choices instead of the numbers 0, 1, 2; easier to read and the compiler helps check.</span></div>
  <div class="kv"><span class="k">String lookup array</span><span class="v"><code>TEN[Loi]</code> is an array of strings; the index is the enum value, used to print the fault name.</span></div>
</div>

<pre><code class="language-c"><span class="tok-comment">// 04-tham-tu-khoi-dau.c — STARTER CODE for challenge 4: a 5 V divider "world" with simulated faults + an empty diagnosis function</span>
<span class="tok-comment">// Circuit: 5000 mV -&gt; R1 (10k, top) -&gt; middle node -&gt; R2 (10k, bottom) -&gt; GND. The voltmeter has 10 Mohm input resistance (ASSUMPTION).</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO, LOI_KHONG_RO } Loi;
static const char *TEN[] = {"mạch tốt", "R1 chập (ngắn mạch)", "R2 chập (ngắn mạch)", "R1 đứt (hở)", "R2 đứt (hở)", "không rõ"};

<span class="tok-comment">// ---- the "world": returns what a real meter would read (do not edit this part)</span>
#define VIN_MV 5000.0
#define RV_OHM 10000000.0     <span class="tok-comment">// voltmeter input resistance (assumption)</span>
#define OPEN_OHM 1e12         <span class="tok-comment">// open = a very large resistance</span>
#define SHORT_OHM 0.001       <span class="tok-comment">// short = a very small resistance</span>
static void world(Loi l, double r1, double r2, uint32_t *mid_mv, uint32_t *i_ua) {
  if (l == LOI_R1_NGAN) r1 = SHORT_OHM;
  if (l == LOI_R2_NGAN) r2 = SHORT_OHM;
  if (l == LOI_R1_HO)   r1 = OPEN_OHM;
  if (l == LOI_R2_HO)   r2 = OPEN_OHM;
  double r2m = r2 * RV_OHM / (r2 + RV_OHM);                <span class="tok-comment">// the voltmeter is in parallel with R2</span>
  double v = VIN_MV * r2m / (r1 + r2m);
  *mid_mv = (uint32_t)(v + 0.5);
  *i_ua = (uint32_t)(VIN_MV / (r1 + r2m) * 1000.0 + 0.5);  <span class="tok-comment">// current through R1 (mV / ohm x 1000 = µA)</span>
}

<span class="tok-comment">// ---- YOUR part: look at two readings (middle voltage mV, series current µA) and name the fault</span>
static Loi chan_doan(uint32_t mid_mv, uint32_t i_ua) {
  (void)mid_mv; (void)i_ua;
  return LOI_KHONG_RO;   <span class="tok-comment">// TODO</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; Loi g_ = (got), w_ = (want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được &#92;"%s&#92;", cần &#92;"%s&#92;"&#92;n", name, TEN[g_], TEN[w_]); } } while (0)

int main(void) {
  puts("== Thử thách 4 (mã khởi đầu): chạy bộ kiểm tra ==");
  const Loi dsl[] = {LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO};
  for (int k = 0; k &lt; 5; k++) {
    uint32_t mid, i; world(dsl[k], 10000, 10000, &amp;mid, &amp;i);
    char ten[80]; snprintf(ten, sizeof ten, "%s (đo được %u mV, %u uA)", TEN[dsl[k]], mid, i);
    CHECK(ten, chan_doan(mid, i), dsl[k]);
  }
  uint32_t mid, i; world(LOI_KHONG, 10500, 9500, &amp;mid, &amp;i);
  char ten[80]; snprintf(ten, sizeof ten, "sai số 5%% hai điện trở vẫn là mạch tốt (%u mV, %u uA)", mid, i);
  CHECK(ten, chan_doan(mid, i), LOI_KHONG);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<p>Read the first line of the "world" part carefully: a meter with 10 MΩ input resistance is an <strong>assumption</strong>, typical of a common bench meter according to lesson 1.5, so a "good circuit" reads 2499 mV rather than exactly 2500 mV. First run:</p>

<div class="out">== Thử thách 4 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    mạch tốt (đo được 2499 mV, 250 uA): được "không rõ", cần "mạch tốt"
  ĐỎ    R1 chập (ngắn mạch) (đo được 5000 mV, 500 uA): được "không rõ", cần "R1 chập (ngắn mạch)"
  ĐỎ    R2 chập (ngắn mạch) (đo được 0 mV, 500 uA): được "không rõ", cần "R2 chập (ngắn mạch)"
  ĐỎ    R1 đứt (hở) (đo được 0 mV, 0 uA): được "không rõ", cần "R1 đứt (hở)"
  ĐỎ    R2 đứt (hở) (đo được 4995 mV, 0 uA): được "không rõ", cần "R2 đứt (hở)"
  ĐỎ    sai số 5% hai điện trở vẫn là mạch tốt (2374 mV, 250 uA): được "không rõ", cần "mạch tốt"
kết quả: 0/6 xanh, 6 đỏ</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — a voltage reading alone cannot tell the faults apart.</strong> "Middle point near 5 V" can be R2 open <em>or</em> R1 shorted; "middle point near 0 V" can be R1 open <em>or</em> R2 shorted. To separate them you must measure another quantity (the series current, or power off and measure each resistor lifted out of the circuit — lesson 1.5). And never measure resistance while the circuit is powered. In this challenge the pair (voltage, current) separates all four faults.</p></div>
<div class="callout danger"><p><strong>⚠ Measuring current: connect ONLY in SERIES.</strong> The current range (mA/µA) has a very small internal resistance, almost a piece of wire. Connecting it in parallel across the supply or across a load is a short circuit: it can blow the fuse inside the meter, damage the meter, and heat up the test leads. So: (1) connect it in series only, meaning you open the circuit and let the meter be one section of it; (2) plug the red lead into the correct mA/µA jack (the one with a fuse); (3) when done, move the red lead and the dial back to the V range at once, so that the next parallel voltage measurement does not become a short circuit by accident (lesson 1.5).</p></div>
<div class="callout danger"><p><strong>⚠ Do not touch 220 V mains by yourself.</strong> Every measurement in this lab is at 5 V and simulated. Using a multimeter on a wall socket or a 220 V appliance is work for a qualified person with a lock-out procedure and an instrument with the right safety rating (lesson 1.5 section 7). When your project needs to switch a 220 V load, use only an isolated relay module with someone qualified guiding you, or simulate it only.</p></div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try it yourself first. Read tier 1 only when stuck, then tier 2, then tier 3. Tier 3 is almost the solution — once read, the chance to think it through is gone.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 — direction</th><th>Tier 2 — closer</th><th>Tier 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · LED</td><td>Cover the unknown in <code>V = I × R</code> to get the formula. Units: mV divided by ohm gives mA.</td><td>mV ÷ ohm = mA, so multiply by 1000 before dividing to get µA without losing the fraction. Guard <code>Vcc ≤ Vf</code> before the subtraction.</td><td><code>(vcc − vf) * 1000u / r</code>; widen power to <code>uint64_t</code> then divide by 1000; round-up division is <code>(a + b − 1) / b</code>.</td></tr>
<tr><td>2 · Divider</td><td>Parallel: product over sum. Divider: the bottom resistor over the total, times the supply.</td><td>The load is parallel to R2, so just call <code>div_mv</code> again with the new R2. For big products widen to <code>uint64_t</code>.</td><td><code>(uint32_t)((uint64_t)vin * r2 / ((uint64_t)r1 + r2))</code>; <code>batt_mv</code>: <code>pin_mv = adc * 5000u / 1024u</code> then <code>pin_mv * (r1 + r2) / r2</code>.</td></tr>
<tr><td>3 · Power</td><td>The average current is a time-WEIGHTED mean, like a grade average with credits.</td><td>µA × ms is charge; add the two intervals and divide by the total time. Hours: mAh × 1000 is µAh.</td><td>Widen the numerator to <code>uint64_t</code>; in <code>sag_mv</code> compute <code>drop = rint × i / 1000</code> and check <code>drop ≥ voc</code> before subtracting.</td></tr>
<tr><td>4 · Detective</td><td>Split the voltage into three zones (low, middle, high) and the current into three zones (none, normal, large).</td><td>Good circuit: middle voltage about half the supply, current about supply ÷ 20 kΩ. Use wide bands to tolerate resistor tolerance.</td><td>Low + zero current = R1 open; low + large current = R2 shorted; high + zero current = R2 open; high + large current = R1 shorted.</td></tr>
</tbody></table>
<h3>📊 Grading rubric (10 points in total)</h3>
<p>Self-grade before submitting; a reviewer (or a classmate) uses exactly this table.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: test suite 10/10 green (1.0); correct explanation of why 3 lines were fake green and why <code>Vcc ≤ Vf</code> needs a guard (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 2: 9/9 green, especially the "1M / 1M" case and the two battery cases, achieved by 64-bit widening and converting to mV first (1.5); correct explanation of why a 10 kΩ load pulls the middle point down hard (0.5)</td><td>2.0</td></tr>
<tr><td>Challenge 3: 9/9 green (1.0); reads the runtime table correctly and names two ways to extend battery life (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 4: 6/6 green (1.0); explains why both voltage and current are needed, and how a 10 MΩ meter skews a MΩ circuit (0.5)</td><td>1.5</td></tr>
<tr><td>🛠 Project milestone 1: current budget with the peak total per supply rail (0.75); ≥ 2 circuit calculations with real program output (0.75); power diagram + common GND (0.5); pure function + ≥ 5 green tests (1.0); measurement plan with ≥ 3 points and tolerance windows (0.5)</td><td>3.5</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p>Every output below is copied from a real run of exactly the files in the folder <code>chay/emb-1-6-lab/</code>. Your solution may be written differently as long as the results match.</p>
<h4>Challenge 1 — 01b-ohm-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 01b-ohm-loi-giai.c — SOLUTION to challenge 1: green tests, an LED table, and the 16-bit overflow</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t led_current_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  if (vcc_mv &lt;= vf_mv) return 0;                       <span class="tok-comment">// not enough voltage: no current, and never let the subtraction wrap into a huge number</span>
  return (vcc_mv - vf_mv) * 1000u / r_ohm;             <span class="tok-comment">// mV x 1000 / ohm = µA</span>
}
static uint32_t r_power_uw(uint32_t v_mv, uint32_t i_ua) {
  return (uint32_t)((uint64_t)v_mv * i_ua / 1000u);    <span class="tok-comment">// widen to 64 bit before multiplying, the product can exceed 32 bits</span>
}
static uint32_t r_min_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_max_ua) {
  if (vcc_mv &lt;= vf_mv) return 0;
  uint32_t num = (vcc_mv - vf_mv) * 1000u;
  return (num + i_max_ua - 1u) / i_max_ua;             <span class="tok-comment">// divide rounding UP: (a + b - 1) / b</span>
}
static int r_overload(uint32_t p_uw, uint32_t rating_mw) { return p_uw &gt; rating_mw * 1000u; }

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1 (lời giải): bộ kiểm tra ==");
  CHECK("LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA)", led_current_ua(5000, 2000, 220), 13636);
  CHECK("LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA)", led_current_ua(3300, 3000, 220), 1363);
  CHECK("Vcc bằng Vf thì không có dòng", led_current_ua(3300, 3300, 220), 0);
  CHECK("Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)", led_current_ua(3000, 3300, 220), 0);
  CHECK("công suất điện trở: 3000 mV, 13636 uA (uW)", r_power_uw(3000, 13636), 40908);
  CHECK("công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit", r_power_uw(12000, 220000), 2640000);
  CHECK("R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm)", r_min_ohm(5000, 2000, 20000), 150);
  CHECK("R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm)", r_min_ohm(3300, 2000, 15000), 87);
  CHECK("0,25 W: 200 mW chưa quá", r_overload(200000, 250), 0);
  CHECK("0,25 W: 2640 mW quá nặng", r_overload(2640000, 250), 1);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Bảng LED: nguồn, loại LED, điện trở -&gt; dòng, công suất trên điện trở ==");
  puts("(ví dụ với giả định: LED đỏ Vf = 2,0 V, LED xanh dương Vf = 3,0 V; ngưỡng khuyên dùng 20 mA, tối đa tuyệt đối 40 mA mỗi chân)");
  struct { const char *led; uint32_t vcc, vf, r; } cs[] = {
    {"đỏ", 5000, 2000, 220}, {"đỏ", 3300, 2000, 220}, {"xanh dương", 5000, 3000, 220},
    {"xanh dương", 3300, 3000, 220}, {"đỏ", 5000, 2000, 22}, {"đỏ", 5000, 2000, 1000}};
  puts("Vf (mV) | Vcc (mV) | R (ohm) | dòng (uA) | P_R (uW) | nhận xét");
  for (int k = 0; k &lt; 6; k++) {
    uint32_t i = led_current_ua(cs[k].vcc, cs[k].vf, cs[k].r);
    uint32_t p = r_power_uw(cs[k].vcc - cs[k].vf, i);
    const char *nx = i &gt; 40000 ? "VƯỢT 40 mA: chân có thể hỏng" : i &gt; 20000 ? "quá 20 mA khuyên dùng" : i &lt; 3000 ? "dòng rất nhỏ, LED mờ" : "ổn";
    printf("%7u | %8u | %7u | %9u | %8u | %s&#92;n", cs[k].vf, cs[k].vcc, cs[k].r, i, p, nx);
  }
  puts("&#92;n== Điện trở nhỏ nhất cho dòng tối đa 15 mA ==");
  printf("5,0 V, LED đỏ     : %u ohm&#92;n", r_min_ohm(5000, 2000, 15000));
  printf("3,3 V, LED đỏ     : %u ohm&#92;n", r_min_ohm(3300, 2000, 15000));
  printf("3,3 V, LED xanh dương: %u ohm&#92;n", r_min_ohm(3300, 3000, 15000));

  puts("&#92;n== Cú tràn 16 bit (int trên Arduino UNO): P (uW) = mV x mA ==");
  uint16_t mv = 12000, ma = 220;
  uint16_t sai = (uint16_t)(mv * ma);
  uint32_t dung = (uint32_t)mv * ma;
  printf("12000 mV x 220 mA: đúng = %u uW, tính bằng 16 bit = %u uW&#92;n", dung, sai);
  return 0;
}</code></pre>

<div class="out">== Thử thách 1 (lời giải): bộ kiểm tra ==
  XANH  LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA)
  XANH  LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA)
  XANH  Vcc bằng Vf thì không có dòng
  XANH  Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)
  XANH  công suất điện trở: 3000 mV, 13636 uA (uW)
  XANH  công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit
  XANH  R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm)
  XANH  R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm)
  XANH  0,25 W: 200 mW chưa quá
  XANH  0,25 W: 2640 mW quá nặng
kết quả: 10/10 xanh, 0 đỏ

== Bảng LED: nguồn, loại LED, điện trở -&gt; dòng, công suất trên điện trở ==
(ví dụ với giả định: LED đỏ Vf = 2,0 V, LED xanh dương Vf = 3,0 V; ngưỡng khuyên dùng 20 mA, tối đa tuyệt đối 40 mA mỗi chân)
Vf (mV) | Vcc (mV) | R (ohm) | dòng (uA) | P_R (uW) | nhận xét
   2000 |     5000 |     220 |     13636 |    40908 | ổn
   2000 |     3300 |     220 |      5909 |     7681 | ổn
   3000 |     5000 |     220 |      9090 |    18180 | ổn
   3000 |     3300 |     220 |      1363 |      408 | dòng rất nhỏ, LED mờ
   2000 |     5000 |      22 |    136363 |   409089 | VƯỢT 40 mA: chân có thể hỏng
   2000 |     5000 |    1000 |      3000 |     9000 | ổn

== Điện trở nhỏ nhất cho dòng tối đa 15 mA ==
5,0 V, LED đỏ     : 200 ohm
3,3 V, LED đỏ     : 87 ohm
3,3 V, LED xanh dương: 20 ohm

== Cú tràn 16 bit (int trên Arduino UNO): P (uW) = mV x mA ==
12000 mV x 220 mA: đúng = 2640000 uW, tính bằng 16 bit = 18560 uW</div>

<p><strong>How to read it.</strong> Ten green lines. A red LED + 220 Ω at 5 V gives 13636 µA (about 13.6 mA) and the resistor dissipates about 41 mW, far below the 250 mW of a 1/4 W resistor. A blue LED at 3.3 V leaves only 300 mV across 220 Ω, so the current is about 1.4 mA: dim, and very sensitive, because a 0.1 V shift in Vf changes the current by a third (300 mV becomes 200 mV). The 22 Ω row is the lesson: 136 mA is far beyond the 40 mA absolute maximum of a pin, and the resistor must carry 409 mW, above its 250 mW rating; the chip dies first and the resistor gets hot afterwards. A 15 mA limit at 3.3 V with a red LED needs at least 87 Ω (pick a real value, slightly higher). Finally, the same multiplication 12000 mV × 220 mA gives 2,640,000 µW with enough bits but only 18560 when cut to 16 bits: wrong by more than a hundred times with no error reported.</p>
<h4>Challenge 2 — 02b-chia-ap-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 02b-chia-ap-loi-giai.c — SOLUTION to challenge 2: four functions + searching an E12 resistor pair for 5 V -&gt; 3.3 V</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

static uint32_t par_ohm(uint32_t a, uint32_t b) { return (uint32_t)((uint64_t)a * b / ((uint64_t)a + b)); } <span class="tok-comment">// widen to 64 bit: 1M x 1M = 10^12</span>
static uint32_t div_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2) {
  return (uint32_t)((uint64_t)vin_mv * r2 / ((uint64_t)r1 + r2));   <span class="tok-comment">// 5000 x 1,000,000 = 5 billion &gt; 4.29 billion (32-bit limit)</span>
}
static uint32_t div_loaded_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2, uint32_t rload) {
  return div_mv(vin_mv, r1, par_ohm(r2, rload));                    <span class="tok-comment">// the load is parallel to R2</span>
}
static uint32_t batt_mv(uint16_t adc, uint32_t r1, uint32_t r2) {
  uint32_t pin_mv = (uint32_t)adc * 5000u / 1024u;                  <span class="tok-comment">// mV at the ADC pin</span>
  return pin_mv * (r1 + r2) / r2;                                   <span class="tok-comment">// multiply by the divider ratio last</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

<span class="tok-comment">// E12 series (12 values per decade), times 1k and 10k to get 1k..82k</span>
static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};

int main(void) {
  puts("== Thử thách 2 (lời giải): bộ kiểm tra ==");
  CHECK("song song 1000 // 1000 (ohm)", par_ohm(1000, 1000), 500);
  CHECK("song song 10000 // 10000000 (ohm)", par_ohm(10000, 10000000), 9990);
  CHECK("chia áp 5000 mV, 10k / 10k (mV)", div_mv(5000, 10000, 10000), 2500);
  CHECK("chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV)", div_mv(5000, 1000000, 1000000), 2500);
  CHECK("chia áp 5000 mV, 10k trên / 4k7 dưới (mV)", div_mv(5000, 10000, 4700), 1598);
  CHECK("chia áp có tải 10k, 10k / 10k (mV)", div_loaded_mv(5000, 10000, 10000, 10000), 1666);
  CHECK("tải rất lớn gần như không làm lệch (mV)", div_loaded_mv(5000, 10000, 10000, 10000000), 2498);
  CHECK("đo pin: ADC 785, 10k / 4k7 (mV)", batt_mv(785, 10000, 4700), 11988);
  CHECK("đo pin: ADC 1023, 10k / 4k7 (mV)", batt_mv(1023, 10000, 4700), 15622);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Tìm cặp E12 hạ 5000 mV xuống gần 3300 mV, tổng R từ 10k trở lên ==");
  uint32_t best_a = 0, best_b = 0; long best_err = 1 &lt;&lt; 30;
  for (int da = 0; da &lt; 2; da++) for (int ia = 0; ia &lt; 12; ia++)
    for (int db = 0; db &lt; 2; db++) for (int ib = 0; ib &lt; 12; ib++) {
      uint32_t r1 = E12[ia] * (da ? 1000u : 100u), r2 = E12[ib] * (db ? 1000u : 100u);
      if (r1 + r2 &lt; 10000u) continue;
      long err = labs((long)div_mv(5000, r1, r2) - 3300);
      if (err &lt; best_err) { best_err = err; best_a = r1; best_b = r2; }
    }
  printf("tốt nhất: R1 = %u ohm (trên), R2 = %u ohm (dưới) -&gt; %u mV, lệch %ld mV&#92;n",
         best_a, best_b, div_mv(5000, best_a, best_b), best_err);
  printf("dòng chạy qua cầu chia: %u uA&#92;n", 5000u * 1000u / (best_a + best_b));

  puts("&#92;n== Tải làm lệch điểm giữa của cầu chia vừa tìm được (nguồn 5000 mV) ==");
  puts("tải (ohm)  | áp điểm giữa (mV) | lệch so với không tải (mV)");
  uint32_t loads[] = {0, 1000000, 100000, 10000, 1000};
  uint32_t free_mv = div_mv(5000, best_a, best_b);
  for (int k = 0; k &lt; 5; k++) {
    uint32_t v = loads[k] ? div_loaded_mv(5000, best_a, best_b, loads[k]) : free_mv;
    if (loads[k]) printf("%10u | %17u | %ld&#92;n", loads[k], v, (long)v - (long)free_mv);
    else          printf("%10s | %17u | %d&#92;n", "không tải", v, 0);
  }

  puts("&#92;n== Đo pin 9 V qua cầu 10k / 4k7: so hai thứ tự phép tính (32 bit không dấu) ==");
  puts("ADC | đổi mV trước (ĐÚNG) | nhân hết trước (SAI)");
  uint16_t adcs[] = {392, 589, 785, 1023};
  for (int k = 0; k &lt; 4; k++) {
    uint32_t sai = (uint32_t)adcs[k] * 5000u * (10000u + 4700u) / (1024u * 4700u);
    printf("%3u | %19u | %u&#92;n", adcs[k], batt_mv(adcs[k], 10000, 4700), sai);
  }
  return 0;
}</code></pre>

<div class="out">== Thử thách 2 (lời giải): bộ kiểm tra ==
  XANH  song song 1000 // 1000 (ohm)
  XANH  song song 10000 // 10000000 (ohm)
  XANH  chia áp 5000 mV, 10k / 10k (mV)
  XANH  chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV)
  XANH  chia áp 5000 mV, 10k trên / 4k7 dưới (mV)
  XANH  chia áp có tải 10k, 10k / 10k (mV)
  XANH  tải rất lớn gần như không làm lệch (mV)
  XANH  đo pin: ADC 785, 10k / 4k7 (mV)
  XANH  đo pin: ADC 1023, 10k / 4k7 (mV)
kết quả: 9/9 xanh, 0 đỏ

== Tìm cặp E12 hạ 5000 mV xuống gần 3300 mV, tổng R từ 10k trở lên ==
tốt nhất: R1 = 12000 ohm (trên), R2 = 22000 ohm (dưới) -&gt; 3235 mV, lệch 65 mV
dòng chạy qua cầu chia: 147 uA

== Tải làm lệch điểm giữa của cầu chia vừa tìm được (nguồn 5000 mV) ==
tải (ohm)  | áp điểm giữa (mV) | lệch so với không tải (mV)
không tải |              3235 | 0
   1000000 |              3210 | -25
    100000 |              3002 | -233
     10000 |              1821 | -1414
      1000 |               368 | -2867

== Đo pin 9 V qua cầu 10k / 4k7: so hai thứ tự phép tính (32 bit không dấu) ==
ADC | đổi mV trước (ĐÚNG) | nhân hết trước (SAI)
392 |                5986 | 632
589 |                8992 | 71
785 |               11988 | 387
1023 |               15622 | 452</div>

<p><strong>How to read it.</strong> Nine green lines. Among the standard E12 values (lesson 2.1 will teach them in depth), the best pair for taking 5 V down near 3.3 V with a total R of 10 kΩ or more is 12 kΩ on top and 22 kΩ at the bottom: it gives 3235 mV, 65 mV below 3300 mV, with 147 µA flowing through the divider. The load table shows the rule of lesson 1.3: a 1 MΩ load shifts it only 25 mV; a 100 kΩ load shifts it 233 mV; a 10 kΩ load drags the middle point from 3235 down to 1821 mV; a 1 kΩ load leaves 368 mV. The smaller the load compared with R2, the more the middle point collapses, so a voltage divider is for <em>measuring</em> or feeding a very light load. The battery table shows two ways of computing the same formula with very different answers: ADC 785 gives 11988 mV when converting to mV first, while "multiply everything first" gives 387 because the product <code>785 × 5000 × 14700</code> overflows 32 bits.</p>
<h4>Challenge 3 — 03b-nguon-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 03b-nguon-loi-giai.c — SOLUTION to challenge 3: power budget — average current, runtime, heat, sag</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t avg_ua(uint32_t on_ua, uint32_t on_ms, uint32_t sleep_ua, uint32_t sleep_ms) {
  uint64_t tong = (uint64_t)on_ua * on_ms + (uint64_t)sleep_ua * sleep_ms;   <span class="tok-comment">// µA x ms = nC (a unit of charge)</span>
  return (uint32_t)(tong / ((uint64_t)on_ms + sleep_ms));
}
static uint32_t runtime_h(uint32_t mah, uint32_t usable_pct, uint32_t avg_ua_) {
  return (uint32_t)((uint64_t)mah * usable_pct / 100u * 1000u / avg_ua_);   <span class="tok-comment">// mAh x 1000 = µAh; µAh / µA = hours</span>
}
static uint32_t ldo_heat_mw(uint32_t vin_mv, uint32_t vout_mv, uint32_t i_ma) {
  if (vin_mv &lt;= vout_mv) return 0;
  return (vin_mv - vout_mv) * i_ma / 1000u;
}
static uint32_t sag_mv(uint32_t voc_mv, uint32_t rint_mohm, uint32_t i_ma) {
  uint32_t drop_mv = rint_mohm * i_ma / 1000u;          <span class="tok-comment">// mΩ x mA = µV; /1000 = mV</span>
  return drop_mv &gt;= voc_mv ? 0 : voc_mv - drop_mv;      <span class="tok-comment">// never let an unsigned number wrap around</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 3 (lời giải): bộ kiểm tra ==");
  CHECK("luôn bật 20000 uA (uA)", avg_ua(20000, 1000, 20000, 0), 20000);
  CHECK("bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA)", avg_ua(20000, 100, 10, 9900), 209);
  CHECK("trọng số theo thời gian: 50/50 (uA)", avg_ua(1000, 500, 0, 500), 500);
  CHECK("2000 mAh dùng 80%, tải 20000 uA (giờ)", runtime_h(2000, 80, 20000), 80);
  CHECK("2000 mAh dùng 80%, tải 209 uA (giờ)", runtime_h(2000, 80, 209), 7655);
  CHECK("LDO 9 V -&gt; 5 V, 100 mA (mW)", ldo_heat_mw(9000, 5000, 100), 400);
  CHECK("LDO 5 V -&gt; 3,3 V, 50 mA (mW)", ldo_heat_mw(5000, 3300, 50), 85);
  CHECK("pin 9000 mV, trong 2000 mohm, tải 100 mA (mV)", sag_mv(9000, 2000, 100), 8800);
  CHECK("pin yếu: trong lớn, tải nặng không để âm (mV)", sag_mv(3000, 5000, 1000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Thời gian chạy theo cách dùng (ví dụ với giả định: pin 2000 mAh dùng được 80%, tải bật 20 mA) ==");
  puts("cách dùng                               | dòng TB (uA) | chạy được (giờ) | (ngày)");
  struct { const char *ten; uint32_t on_ms, sleep_ms, sleep_ua; } cs[] = {
    {"luôn bật (không ngủ)", 1000, 0, 0},
    {"bật 100 ms mỗi 10 s, ngủ 10 uA", 100, 9900, 10},
    {"bật 100 ms mỗi 60 s, ngủ 10 uA", 100, 59900, 10},
    {"bật 100 ms mỗi 10 s, ngủ 5000 uA (quên tắt LED)", 100, 9900, 5000}};
  for (int k = 0; k &lt; 4; k++) {
    uint32_t a = avg_ua(20000, cs[k].on_ms, cs[k].sleep_ua, cs[k].sleep_ms);
    uint32_t h = runtime_h(2000, 80, a);
    printf("%-47s | %12u | %15u | %u&#92;n", cs[k].ten, a, h, h / 24);
  }

  puts("&#92;n== Ổn áp tuyến tính đốt thành nhiệt: (Vào - Ra) x I ==");
  puts("Vào (mV) | Ra (mV) | tải (mA) | nhiệt (mW) | công suất cấp cho tải (mW) | phần bị đốt (%)");
  struct { uint32_t vin, vout, i; } ls[] = {{9000, 5000, 100}, {12000, 5000, 500}, {5000, 3300, 50}, {4200, 3300, 100}};
  for (int k = 0; k &lt; 4; k++) {
    uint32_t heat = ldo_heat_mw(ls[k].vin, ls[k].vout, ls[k].i);
    uint32_t tai = ls[k].vout * ls[k].i / 1000u;
    printf("%8u | %7u | %8u | %10u | %26u | %u&#92;n", ls[k].vin, ls[k].vout, ls[k].i, heat, tai, heat * 100u / (heat + tai));
  }

  puts("&#92;n== Pin 9 V có điện trở trong 2000 mohm (giả định) khi tải tăng ==");
  puts("tải (mA) | áp trên cực (mV)");
  uint32_t loads[] = {0, 20, 100, 300, 500};
  for (int k = 0; k &lt; 5; k++) printf("%8u | %u&#92;n", loads[k], sag_mv(9000, 2000, loads[k]));
  return 0;
}</code></pre>

<div class="out">== Thử thách 3 (lời giải): bộ kiểm tra ==
  XANH  luôn bật 20000 uA (uA)
  XANH  bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA)
  XANH  trọng số theo thời gian: 50/50 (uA)
  XANH  2000 mAh dùng 80%, tải 20000 uA (giờ)
  XANH  2000 mAh dùng 80%, tải 209 uA (giờ)
  XANH  LDO 9 V -&gt; 5 V, 100 mA (mW)
  XANH  LDO 5 V -&gt; 3,3 V, 50 mA (mW)
  XANH  pin 9000 mV, trong 2000 mohm, tải 100 mA (mV)
  XANH  pin yếu: trong lớn, tải nặng không để âm (mV)
kết quả: 9/9 xanh, 0 đỏ

== Thời gian chạy theo cách dùng (ví dụ với giả định: pin 2000 mAh dùng được 80%, tải bật 20 mA) ==
cách dùng                               | dòng TB (uA) | chạy được (giờ) | (ngày)
luôn bật (không ngủ)                      |        20000 |              80 | 3
bật 100 ms mỗi 10 s, ngủ 10 uA            |          209 |            7655 | 318
bật 100 ms mỗi 60 s, ngủ 10 uA            |           43 |           37209 | 1550
bật 100 ms mỗi 10 s, ngủ 5000 uA (quên tắt LED) |         5150 |             310 | 12

== Ổn áp tuyến tính đốt thành nhiệt: (Vào - Ra) x I ==
Vào (mV) | Ra (mV) | tải (mA) | nhiệt (mW) | công suất cấp cho tải (mW) | phần bị đốt (%)
    9000 |    5000 |      100 |        400 |                        500 | 44
   12000 |    5000 |      500 |       3500 |                       2500 | 58
    5000 |    3300 |       50 |         85 |                        165 | 34
    4200 |    3300 |      100 |         90 |                        330 | 21

== Pin 9 V có điện trở trong 2000 mohm (giả định) khi tải tăng ==
tải (mA) | áp trên cực (mV)
       0 | 9000
      20 | 8960
     100 | 8800
     300 | 8400
     500 | 8000</div>

<p><strong>How to read it.</strong> Nine green lines. The figures in the table are an <em>example under assumptions</em>: a 2000 mAh battery of which 80% is usable and a 20 mA active load, with battery self-discharge ignored, so do not treat "1550 days" as a forecast; what matters is the ratios. Always on gives 80 hours; awake only 100 ms every 10 s and sleeping at 10 µA gives 7655 hours (about 318 days); waking even less often, every 60 s, lasts longer still; but forgetting one thing that draws 5000 µA during sleep pushes the average to 5150 µA and the time drops to 310 hours. A linear regulator burns <code>(Vin − Vout) × I</code>: 9 V down to 5 V at 100 mA releases 400 mW, so 44% of the power taken from the source turns into heat; 12 V down to 5 V at 500 mA releases 3500 mW, where you need a buck converter or a heatsink. A 9 V battery with an assumed internal resistance of 2 Ω sags from 9000 to 8000 mV at a 500 mA load.</p>
<h4>Challenge 4 — 04b-tham-tu-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 04b-tham-tu-loi-giai.c — SOLUTION to challenge 4: diagnosis from TWO readings, and the voltmeter loading a high-resistance circuit</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO, LOI_KHONG_RO } Loi;
static const char *TEN[] = {"mạch tốt", "R1 chập (ngắn mạch)", "R2 chập (ngắn mạch)", "R1 đứt (hở)", "R2 đứt (hở)", "không rõ"};

#define VIN_MV 5000.0
#define RV_OHM 10000000.0     <span class="tok-comment">// voltmeter input resistance (assumption)</span>
#define OPEN_OHM 1e12
#define SHORT_OHM 0.001
static void world(Loi l, double r1, double r2, uint32_t *mid_mv, uint32_t *i_ua) {
  if (l == LOI_R1_NGAN) r1 = SHORT_OHM;
  if (l == LOI_R2_NGAN) r2 = SHORT_OHM;
  if (l == LOI_R1_HO)   r1 = OPEN_OHM;
  if (l == LOI_R2_HO)   r2 = OPEN_OHM;
  double r2m = r2 * RV_OHM / (r2 + RV_OHM);
  double v = VIN_MV * r2m / (r1 + r2m);
  *mid_mv = (uint32_t)(v + 0.5);
  *i_ua = (uint32_t)(VIN_MV / (r1 + r2m) * 1000.0 + 0.5);
}

<span class="tok-comment">// Split the middle voltage into three zones (low / middle / high) and the current into three zones (none / normal / large).</span>
<span class="tok-comment">// Normal: 5000 mV / 20 kohm = 250 µA; the "normal" zone is 100..400 µA to tolerate resistor tolerance.</span>
static Loi chan_doan(uint32_t mid_mv, uint32_t i_ua) {
  int ap_thap = mid_mv &lt; 500, ap_cao = mid_mv &gt; 4500;
  int dong_khong = i_ua &lt; 50, dong_lon = i_ua &gt; 400;
  if (ap_thap &amp;&amp; dong_khong) return LOI_R1_HO;     <span class="tok-comment">// no path for current into the middle node</span>
  if (ap_thap &amp;&amp; dong_lon)   return LOI_R2_NGAN;   <span class="tok-comment">// the middle node is wired straight to GND</span>
  if (ap_cao &amp;&amp; dong_khong)  return LOI_R2_HO;     <span class="tok-comment">// no path to GND, the middle node floats up to the supply</span>
  if (ap_cao &amp;&amp; dong_lon)    return LOI_R1_NGAN;   <span class="tok-comment">// R1 acts like a wire: middle equals the supply, current set by R2 alone</span>
  if (!ap_thap &amp;&amp; !ap_cao &amp;&amp; !dong_khong &amp;&amp; !dong_lon) return LOI_KHONG;
  return LOI_KHONG_RO;
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; Loi g_ = (got), w_ = (want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được &#92;"%s&#92;", cần &#92;"%s&#92;"&#92;n", name, TEN[g_], TEN[w_]); } } while (0)

int main(void) {
  puts("== Thử thách 4 (lời giải): bộ kiểm tra ==");
  const Loi dsl[] = {LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO};
  for (int k = 0; k &lt; 5; k++) {
    uint32_t mid, i; world(dsl[k], 10000, 10000, &amp;mid, &amp;i);
    char ten[80]; snprintf(ten, sizeof ten, "%s (đo được %u mV, %u uA)", TEN[dsl[k]], mid, i);
    CHECK(ten, chan_doan(mid, i), dsl[k]);
  }
  uint32_t mid, i; world(LOI_KHONG, 10500, 9500, &amp;mid, &amp;i);
  char ten[80]; snprintf(ten, sizeof ten, "sai số 5%% hai điện trở vẫn là mạch tốt (%u mV, %u uA)", mid, i);
  CHECK(ten, chan_doan(mid, i), LOI_KHONG);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Vì sao CHỈ đo áp là chưa đủ: bốn lỗi mà áp chỉ rơi vào hai vùng (gần 0 hoặc gần 5000 mV) ==");
  puts("lỗi                  | áp điểm giữa (mV) | dòng (uA)");
  for (int k = 1; k &lt;= 4; k++) { uint32_t m, c; world((Loi)k, 10000, 10000, &amp;m, &amp;c); printf("%-20s | %17u | %u&#92;n", TEN[k], m, c); }

  puts("&#92;n== Vôn kế 10 Mohm làm lệch mạch trở cao: cầu chia R / R, nguồn 5000 mV ==");
  puts("R mỗi điện trở (ohm) | áp thật (mV) | đồng hồ đọc (mV) | đọc thấp hơn (mV)");
  double rs[] = {10000, 100000, 1000000, 10000000};
  for (int k = 0; k &lt; 4; k++) {
    double that = VIN_MV * 0.5;
    double r2m = rs[k] * RV_OHM / (rs[k] + RV_OHM);
    double doc = VIN_MV * r2m / (rs[k] + r2m);
    printf("%20.0f | %12.0f | %16.0f | %.0f&#92;n", rs[k], that, doc, that - doc);
  }
  return 0;
}</code></pre>

<div class="out">== Thử thách 4 (lời giải): bộ kiểm tra ==
  XANH  mạch tốt (đo được 2499 mV, 250 uA)
  XANH  R1 chập (ngắn mạch) (đo được 5000 mV, 500 uA)
  XANH  R2 chập (ngắn mạch) (đo được 0 mV, 500 uA)
  XANH  R1 đứt (hở) (đo được 0 mV, 0 uA)
  XANH  R2 đứt (hở) (đo được 4995 mV, 0 uA)
  XANH  sai số 5% hai điện trở vẫn là mạch tốt (2374 mV, 250 uA)
kết quả: 6/6 xanh, 0 đỏ

== Vì sao CHỈ đo áp là chưa đủ: bốn lỗi mà áp chỉ rơi vào hai vùng (gần 0 hoặc gần 5000 mV) ==
lỗi                  | áp điểm giữa (mV) | dòng (uA)
R1 chập (ngắn mạch) |              5000 | 500
R2 chập (ngắn mạch) |                 0 | 500
R1 đứt (hở)     |                 0 | 0
R2 đứt (hở)     |              4995 | 0

== Vôn kế 10 Mohm làm lệch mạch trở cao: cầu chia R / R, nguồn 5000 mV ==
R mỗi điện trở (ohm) | áp thật (mV) | đồng hồ đọc (mV) | đọc thấp hơn (mV)
               10000 |         2500 |             2499 | 1
              100000 |         2500 |             2488 | 12
             1000000 |         2500 |             2381 | 119
            10000000 |         2500 |             1667 | 833</div>

<p><strong>How to read it.</strong> Six green lines, including the case "5% resistor tolerance is still a good circuit" (10.5 kΩ and 9.5 kΩ give 2374 mV and 250 µA: both inside the normal zone, so the function raises no false alarm). The middle table shows that the four faults give only two voltage levels, near 0 or near 5000 mV; the current column (500, 500, 0, 0 µA) is what separates them, meaning <em>voltage alone is not enough</em>. The last table is a lesson about instruments: with R = 10 kΩ the 10 MΩ meter reads 1 mV low, but with R = 1 MΩ it is already 119 mV low, and with R = 10 MΩ the meter reads 1667 mV instead of 2500 mV. Measuring a high-resistance circuit, the meter becomes part of the circuit (lesson 1.5 section 1).</p>

<h3>🚀 Extra challenges (for those who want to go further)</h3>
<ul>
<li><strong>Tolerance window.</strong> Write <code>mid_range_mv</code> for challenge 2 (see the file <code>05-chau-cay.c</code> below): with ±1% and ±5% resistors, which window does the middle point fall in? Which resistor is worth upgrading?</li>
<li><strong>LDO or buck.</strong> Add a function <code>buck_heat_mw(vin, vout, i, efficiency_pct)</code> with an efficiency you choose as a parameter (state that it is an assumption) and compare it with <code>ldo_heat_mw</code> at 9 V → 5 V, 100 mA.</li>
<li><strong>Lost ground.</strong> Add a sixth fault to challenge 4: the GND wire of the whole divider is broken while the voltmeter still connects to the meter's own GND. What do the two readings look like, and what must you measure next?</li>
<li><strong>Onto Arduino.</strong> Paste <code>batt_mv</code> and the hysteresis threshold into Wokwi (🔌 Try A) and compare with the computer result at each knob position.</li>
</ul>

<h3>🛠 Project milestone 1 — The power budget of your topic</h3>
<p class="note-ct">This milestone applies chapter 1 to <strong>the topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong> and profiled in Project milestone 0 (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">0.4</a>). If you have not registered yet, pick one of the ten topics or invent your own right now. A self-chosen topic follows the common requirements; if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h4>✅ Required</h4>
<ol>
<li><strong>Current budget</strong> in <code>docs/ngan-sach-dong.md</code>: a table of every power-consuming part (name, voltage, typical current, <strong>peak current</strong>, source of the figure: datasheet name or an explicit "assumption"), the peak sum <em>per supply rail</em>, and a comparison with the limit (for example a 500 mA USB port or a separate supply). <strong>Do not forget parts that draw current CONTINUOUSLY even when they are not "working"</strong>: for example a 10k/4k7 battery-measuring divider on a 9 V battery draws 9000 ÷ 14700 ≈ <strong>612 µA</strong> day and night, more than twice the 209 µA average of challenge 3 and dozens of times the 10 µA sleep current, so the battery-measuring circuit drains the battery itself. Give it its own row in the table ("battery divider: ~0.6 mA, continuous"), computed as <code>Vbat ÷ (R1 + R2)</code> (function <code>divider_leak_ua</code> in <code>05-chau-cay.c</code>). Two ways to handle it: (a) use larger resistors: 100k/47k with the same ratio draws only ≈ 61 µA, but the ATmega328P ADC wants a source impedance ≲ 10 kΩ, so add about 100 nF at the ADC pin and sample slowly, and do not go beyond a few hundred kΩ; (b) switch the divider on only while measuring, with a MOSFET or a GPIO pin, so the rest of the time the leak is close to 0.</li>
<li><strong>Circuit calculations</strong> in <code>docs/tinh-toan-mach.md</code>: at least <strong>two calculations</strong> (for example an LED resistor rounded to a standard value; a divider that steps a level down or measures the battery with a ±1% tolerance window) printed by your own program; paste the real output.</li>
<li><strong>Power diagram</strong> in <code>docs/so-do-nguon.md</code>: which source → regulator (if any, with its heat <code>(Vin − Vout) × I</code>) → which loads; <strong>common GND</strong> between rails; power loads (motor, pump, servo, LED strip) on their own supply and never wired straight to a microcontroller pin.</li>
<li><strong>Pure functions + tests</strong>: <code>firmware/power.c</code> holds the calculating functions (total current, battery hours or battery voltage, a warning threshold with hysteresis…) and <code>test_power.c</code> has <strong>at least 5 tests</strong> running green; paste the output into <code>docs/ket-qua-kiem-thu.txt</code>.</li>
<li><strong>Measurement plan</strong> in <code>docs/ke-hoach-do.md</code>: at least <strong>3 test points</strong> (supply, divider middle point, voltage across a resistor…): what to measure, meter range, the <strong>expected value and tolerance window</strong> (from your program), and what to suspect first if it is off.</li>
<li><strong>Run on a simulator:</strong> paste one function into a Wokwi sketch (or build the divider on Falstad) and compare one number with your computer program; keep a screenshot or the sketch in the repo.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Add a worst-case scenario: loads starting together, a weak battery, resistors off by ±5%; say whether the budget still holds.</li><li>Put a table in <code>docs/ngan-sach-dong.md</code> called "what to do if the current exceeds the limit": separate supply, reduce the load, or change the part.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build now</th><th>Chip to consider</th></tr></thead><tbody><tr><td>Smart traffic light</td><td>Compute R for each LED colour (each colour has a different Vf) and the peak total if several lamps are on at once; write the per-pin and whole-board maximum currents.</td><td>Arduino UNO</td></tr><tr><td>Mini elevator</td><td>Motor or servo on its own supply with GND shared with the board; record the motor start-up current; plan to measure the supply voltage while the motor runs.</td><td>Arduino UNO or STM32</td></tr><tr><td>Code + card door lock</td><td>Lock actuator (servo/electric bolt) on its own supply; isolation for its coil; backup battery budget for a mains outage (average standby current).</td><td>ESP32 / UNO</td></tr><tr><td>Weather / air-quality station</td><td>Average current for the measure-sleep cycle and battery hours using exactly the function of challenge 3; add a battery-measuring divider.</td><td>ESP32</td></tr><tr><td>Smart home</td><td>Budget the relay-module coil and its isolation; step a 5 V signal down to 3.3 V with a divider if needed; 220 V loads ONLY simulated or with a qualified guide.</td><td>ESP32</td></tr><tr><td>Line-following car</td><td>Two motors on a separate battery; compute battery sag when both start (function <code>sag_mv</code>); how many mA the infrared sensors draw.</td><td>Arduino UNO or STM32</td></tr><tr><td>Obstacle-avoiding car</td><td>As the line follower, plus a logic-level check of the ultrasonic sensor echo pin (read the datasheet; many modules output 5 V) when the board is 3.3 V.</td><td>Arduino UNO</td></tr><tr><td>Two-wheel self-balancing robot <em>(hard — cut into pieces)</em></td><td>Budget only: peak current of two motors, whether the battery sag restarts the board (the chip brown-out threshold), planned filter capacitors.</td><td>STM32 or ESP32</td></tr><tr><td>Mini self-driving car with a camera <em>(hard — cut into pieces)</em></td><td>The embedded computer (Raspberry Pi) and the motor driver take SEPARATE supplies; current budget of each rail; write which source feeds which part.</td><td>Raspberry Pi + an MCU</td></tr><tr><td>IoT device fleet with OTA</td><td>Average current for the report cycle; peak current during Wi-Fi transmit and during an update download; battery hours.</td><td>ESP32</td></tr><tr><td>Your own topic</td><td>List every power-consuming part of the topic, one line each with peak/average current, then do the common requirements.</td><td>Per your own criteria table</td></tr></tbody></table>
<div class="callout danger"><p><strong>⚠ 220 V mains, lithium batteries, static, power loads.</strong> 220 V mains can kill: Milestone 1 needs only calculation and simulation; switch mains loads only through an isolated relay module <strong>with a qualified person guiding you</strong>, never wire into a wall socket yourself. LiPo/Li-ion: no shorting, no swollen cells, charge with the right charger. Touch ground before holding a bare board. Never wire a motor, a pump or a relay coil straight to a microcontroller pin: you need a driver circuit and a flyback diode (lessons 2.3, 9.4).</p></div>

<h4>▶️ Minimal working example — sample topic “Automatic plant pot”</h4>
<p class="note-ct">The sample topic is deliberately not one of the suggested topics: it shows the moves, not the answer for yours. The program below was run for real; the output is pasted unchanged. Every part figure (50 mA for the board, 15 mA for the sensor, 800 mA for the pump at start-up, the 500 mA USB limit) is an <strong>assumption for practice</strong>; your topic must replace it with datasheet numbers.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">List loads and supply rails</div><div class="lz-nsub">Board, status LED, soil-moisture sensor, mini pump; two options: pump on the USB port (A) or on its own supply (B).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Add up the peak per rail</div><div class="lz-nsub">Option A sums to 879 mA: over 500 mA. Option B moves the pump to its own rail: the USB rail carries only 79 mA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Circuit calculations</div><div class="lz-nsub">LED resistor (200 Ω minimum, pick the standard E12 220 Ω) and a 10k / 4k7 divider measuring a 9 V battery with a ±1% window.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pure functions + tests</div><div class="lz-nsub">Current sum, E12 rounding, ADC to mV, low-battery warning with hysteresis; 10 tests.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Measurement plan and simulation</div><div class="lz-nsub">The divider middle point must sit at 2838..2916 mV when the battery is exactly 9000 mV; paste the function into Wokwi.</div></div></div>
</div>

<pre><code class="language-c"><span class="tok-comment">// 05-chau-cay.c — PROJECT MILESTONE 1, SAMPLE topic "Automatic plant pot" (deliberately not one of the 10 suggested topics)</span>
<span class="tok-comment">// The power budget lives in PURE functions (no hardware pins); the same code pastes into a Wokwi sketch.</span>
<span class="tok-comment">// Every component figure is an ASSUMPTION for practice — replace with the numbers in the datasheet of the part you choose.</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct { const char *name; uint32_t qty; uint32_t peak_ma; int rail; } Load;   <span class="tok-comment">// rail 0 = the board's USB port, 1 = a separate pump supply</span>

<span class="tok-comment">// Total PEAK current of one supply rail (mA).</span>
static uint32_t rail_peak_ma(const Load *l, int n, int rail) {
  uint32_t sum = 0;
  for (int i = 0; i &lt; n; i++) if (l[i].rail == rail) sum += l[i].qty * l[i].peak_ma;
  return sum;
}
<span class="tok-comment">// LED resistor: the minimum for the maximum current, then ROUND UP to a value in the E12 series.</span>
static uint32_t r_min_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_max_ua) {
  if (vcc_mv &lt;= vf_mv) return 0;
  return ((vcc_mv - vf_mv) * 1000u + i_max_ua - 1u) / i_max_ua;
}
static uint32_t e12_ceil(uint32_t r_ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t mul = 1; mul &lt;= 1000000u; mul *= 10)
    for (int i = 0; i &lt; 12; i++) if (E12[i] * mul &gt;= r_ohm) return E12[i] * mul;
  return 0;
}
<span class="tok-comment">// Low battery with HYSTERESIS: alarm below 7000 mV, only clear above 7400 mV.</span>
#define LOW_ENTER_MV 7000u
#define LOW_EXIT_MV  7400u
static int batt_low_update(int low, uint32_t mv) {
  if (!low &amp;&amp; mv &lt; LOW_ENTER_MV) return 1;
  if (low &amp;&amp; mv &gt; LOW_EXIT_MV) return 0;
  return low;
}
static uint32_t batt_mv(uint16_t adc, uint32_t r1, uint32_t r2) {
  uint32_t pin_mv = (uint32_t)adc * 5000u / 1024u;
  return pin_mv * (r1 + r2) / r2;
}
<span class="tok-comment">// Current the divider drains CONTINUOUSLY from the battery (uA) = Vbat / (R1 + R2).</span>
static uint32_t divider_leak_ua(uint32_t vbat_mv, uint32_t r1, uint32_t r2) {
  return vbat_mv * 1000u / (r1 + r2);   <span class="tok-comment">// mV / ohm = mA, times 1000 gives uA</span>
}
<span class="tok-comment">// Divider middle voltage when both resistors are off by up to +-pct % (returns min and max, in mV).</span>
static void mid_range_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2, uint32_t pct, uint32_t *lo, uint32_t *hi) {
  uint64_t a_lo = (uint64_t)r1 * (100 - pct), a_hi = (uint64_t)r1 * (100 + pct);
  uint64_t b_lo = (uint64_t)r2 * (100 - pct), b_hi = (uint64_t)r2 * (100 + pct);
  *lo = (uint32_t)(vin_mv * b_lo / (a_hi + b_lo));   <span class="tok-comment">// largest R1 + smallest R2</span>
  *hi = (uint32_t)(vin_mv * b_hi / (a_lo + b_hi));   <span class="tok-comment">// smallest R1 + largest R2</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Mốc dự án 1 — đề tài mẫu &#92;"Chậu cây tưới tự động&#92;": ngân sách điện ==");
  puts("Thẻ đề tài: cảm biến độ ẩm đất + bơm nước mini; tưới khi đất khô; báo đèn khi pin hộp điều khiển yếu.");
  Load pump_usb[] = {{"board UNO", 1, 50, 0}, {"LED trạng thái", 1, 14, 0}, {"cảm biến độ ẩm đất", 1, 15, 0}, {"bơm mini lúc khởi động", 1, 800, 0}};
  Load pump_own[] = {{"board UNO", 1, 50, 0}, {"LED trạng thái", 1, 14, 0}, {"cảm biến độ ẩm đất", 1, 15, 0}, {"bơm mini lúc khởi động", 1, 800, 1}};
  puts("&#92;n-- Phương án A: bơm cắm chung cổng USB 500 mA (GIẢ ĐỊNH) --");
  for (int i = 0; i &lt; 4; i++) printf("  %s: %u mA (đường %d)&#92;n", pump_usb[i].name, pump_usb[i].qty * pump_usb[i].peak_ma, pump_usb[i].rail);
  printf("  tổng đỉnh đường USB = %u mA, giới hạn 500 mA -&gt; %s&#92;n", rail_peak_ma(pump_usb, 4, 0), rail_peak_ma(pump_usb, 4, 0) &lt;= 500 ? "đủ" : "VƯỢT");
  puts("-- Phương án B: bơm có nguồn riêng, hai đường chung GND --");
  printf("  đường USB (board + LED + cảm biến) = %u mA, giới hạn 500 mA -&gt; %s&#92;n", rail_peak_ma(pump_own, 4, 0), rail_peak_ma(pump_own, 4, 0) &lt;= 500 ? "đủ" : "VƯỢT");
  printf("  đường bơm = %u mA, nguồn riêng phải chịu được mức này (adapter đủ dòng, dư)&#92;n", rail_peak_ma(pump_own, 4, 1));

  puts("&#92;n== Điện trở LED trạng thái: 5 V, LED đỏ Vf 2,0 V, dòng tối đa 15 mA ==");
  uint32_t rmin = r_min_ohm(5000, 2000, 15000), rchon = e12_ceil(rmin);
  printf("R nhỏ nhất = %u ohm, chọn trị số E12 kế tiếp = %u ohm, dòng thật = %u uA&#92;n", rmin, rchon, (5000u - 2000u) * 1000u / rchon);

  puts("&#92;n== Cầu chia đo pin 9 V: R1 = 10000 ohm, R2 = 4700 ohm, điện trở sai số 1% ==");
  uint32_t lo, hi; mid_range_mv(9000, 10000, 4700, 1, &amp;lo, &amp;hi);
  printf("khi pin đúng 9000 mV, điểm giữa phải nằm trong %u..%u mV (đồng hồ vạn năng, thang 20 V DC)&#92;n", lo, hi);
  puts("-- Cầu chia này tự hút pin liên tục (một hàng của bảng ngân sách!) --");
  printf("  10k + 4k7 : pin 9000 mV hút %u uA liên tục (dòng trung bình ở thử thách 3 chỉ 209 uA, dòng ngủ 10 uA)&#92;n", divider_leak_ua(9000, 10000, 4700));
  printf("  100k + 47k: cùng tỉ lệ chia, hút %u uA (nhưng cần tụ 100 nF ở chân ADC vì trở kháng nguồn cao)&#92;n", divider_leak_ua(9000, 100000, 47000));
  puts("ADC | pin tính được (mV) | trạng thái pin (bắt đầu từ &#92;"ổn&#92;")");
  uint16_t adcs[] = {620, 560, 520, 480, 440, 470, 500, 520, 560};
  int low = 0;
  for (int k = 0; k &lt; 9; k++) {
    uint32_t mv = batt_mv(adcs[k], 10000, 4700);
    low = batt_low_update(low, mv);
    printf("%3u | %18u | %s&#92;n", adcs[k], mv, low ? "PIN YẾU (đèn báo bật)" : "ổn");
  }

  puts("&#92;n== Kiểm thử ==");
  CHECK("tổng dòng đỉnh đường USB, phương án A (mA)", rail_peak_ma(pump_usb, 4, 0), 879);
  CHECK("tổng dòng đỉnh đường USB, phương án B (mA)", rail_peak_ma(pump_own, 4, 0), 79);
  CHECK("tổng dòng đỉnh đường bơm, phương án B (mA)", rail_peak_ma(pump_own, 4, 1), 800);
  CHECK("E12 kế tiếp của 200 ohm", e12_ceil(200), 220);
  CHECK("E12 kế tiếp của đúng 150 ohm (giữ nguyên)", e12_ceil(150), 150);
  CHECK("E12 kế tiếp của 87 ohm", e12_ceil(87), 100);
  CHECK("cầu chia 10k + 4k7 hút từ pin 9000 mV (uA)", divider_leak_ua(9000, 10000, 4700), 612);
  CHECK("cầu chia 100k + 47k hút từ pin 9000 mV (uA)", divider_leak_ua(9000, 100000, 47000), 61);
  CHECK("pin 7200 mV chưa báo yếu", batt_low_update(0, 7200), 0);
  CHECK("pin 6900 mV báo yếu", batt_low_update(0, 6900), 1);
  CHECK("đã báo yếu, pin 7200 mV vẫn giữ báo (vùng trễ)", batt_low_update(1, 7200), 1);
  CHECK("đã báo yếu, pin 7500 mV mới tắt báo", batt_low_update(1, 7500), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<div class="out">== Mốc dự án 1 — đề tài mẫu "Chậu cây tưới tự động": ngân sách điện ==
Thẻ đề tài: cảm biến độ ẩm đất + bơm nước mini; tưới khi đất khô; báo đèn khi pin hộp điều khiển yếu.

-- Phương án A: bơm cắm chung cổng USB 500 mA (GIẢ ĐỊNH) --
  board UNO: 50 mA (đường 0)
  LED trạng thái: 14 mA (đường 0)
  cảm biến độ ẩm đất: 15 mA (đường 0)
  bơm mini lúc khởi động: 800 mA (đường 0)
  tổng đỉnh đường USB = 879 mA, giới hạn 500 mA -&gt; VƯỢT
-- Phương án B: bơm có nguồn riêng, hai đường chung GND --
  đường USB (board + LED + cảm biến) = 79 mA, giới hạn 500 mA -&gt; đủ
  đường bơm = 800 mA, nguồn riêng phải chịu được mức này (adapter đủ dòng, dư)

== Điện trở LED trạng thái: 5 V, LED đỏ Vf 2,0 V, dòng tối đa 15 mA ==
R nhỏ nhất = 200 ohm, chọn trị số E12 kế tiếp = 220 ohm, dòng thật = 13636 uA

== Cầu chia đo pin 9 V: R1 = 10000 ohm, R2 = 4700 ohm, điện trở sai số 1% ==
khi pin đúng 9000 mV, điểm giữa phải nằm trong 2838..2916 mV (đồng hồ vạn năng, thang 20 V DC)
-- Cầu chia này tự hút pin liên tục (một hàng của bảng ngân sách!) --
  10k + 4k7 : pin 9000 mV hút 612 uA liên tục (dòng trung bình ở thử thách 3 chỉ 209 uA, dòng ngủ 10 uA)
  100k + 47k: cùng tỉ lệ chia, hút 61 uA (nhưng cần tụ 100 nF ở chân ADC vì trở kháng nguồn cao)
ADC | pin tính được (mV) | trạng thái pin (bắt đầu từ "ổn")
620 |               9467 | ổn
560 |               8551 | ổn
520 |               7941 | ổn
480 |               7328 | ổn
440 |               6718 | PIN YẾU (đèn báo bật)
470 |               7174 | PIN YẾU (đèn báo bật)
500 |               7634 | ổn
520 |               7941 | ổn
560 |               8551 | ổn

== Kiểm thử ==
  XANH  tổng dòng đỉnh đường USB, phương án A (mA)
  XANH  tổng dòng đỉnh đường USB, phương án B (mA)
  XANH  tổng dòng đỉnh đường bơm, phương án B (mA)
  XANH  E12 kế tiếp của 200 ohm
  XANH  E12 kế tiếp của đúng 150 ohm (giữ nguyên)
  XANH  E12 kế tiếp của 87 ohm
  XANH  cầu chia 10k + 4k7 hút từ pin 9000 mV (uA)
  XANH  cầu chia 100k + 47k hút từ pin 9000 mV (uA)
  XANH  pin 7200 mV chưa báo yếu
  XANH  pin 6900 mV báo yếu
  XANH  đã báo yếu, pin 7200 mV vẫn giữ báo (vùng trễ)
  XANH  đã báo yếu, pin 7500 mV mới tắt báo
kết quả: 12/12 xanh, 0 đỏ</div>

<p><strong>How to read it.</strong> Option A fails on the spreadsheet alone: a peak of 879 mA piled on an assumed 500 mA USB port, so the board would sag or restart every time the pump starts; option B moves the pump to its own supply (sharing GND), so each rail is within its limit. The low-battery model uses <em>hysteresis</em>: ADC 440 raises the alarm at 6718 mV; when the battery recovers to 7174 mV (ADC 470) the alarm stays on, and it clears only above 7400 mV (ADC 500, 7634 mV); with a single threshold the LED would flicker constantly while the battery wobbles around it. The window 2838..2916 mV is the expected value at the test point when the battery is exactly 9 V with ±1% resistors: outside it, suspect a wrong resistor or a battery that is not 9 V before suspecting the code.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>Each supply rail has a peak total, a comparison with its limit, and a written "enough/over" verdict</li><li>At least 2 circuit calculations and at least 5 green tests; output copied from a real run (not typed by hand)</li><li>The measurement plan has ≥ 3 points with expected values and tolerance windows; one number cross-checked on Wokwi or Falstad</li><li>The power diagram states the common GND and gives power loads their own supply</li></ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshot of the result (test output or the simulation)</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Two experiments, no hardware. <strong>Wokwi</strong> runs a new project straight in the browser with no login (only saving and sharing a link needs an account — you do not have to). <strong>Falstad</strong> runs in the browser with no account. If your IOT102 school lab uses <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>, you can build both there too (Tinkercad needs a free account).</p>
<p><strong>Try A — Wokwi: a battery monitor with hysteresis.</strong> Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add a potentiometer, a 220 Ω resistor and an LED, then connect:</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>VCC</td><td>⇒</td><td>UNO 5V</td></tr>
<tr><td>Potentiometer</td><td>GND</td><td>⇒</td><td>UNO GND</td></tr>
<tr><td>Potentiometer</td><td>SIG</td><td>⇒</td><td>UNO A0</td></tr>
<tr><td>220 Ω resistor</td><td>one end</td><td>⇒</td><td>UNO pin 8</td></tr>
<tr><td>220 Ω resistor</td><td>other end</td><td>⇒</td><td>long leg (anode) of the LED</td></tr>
<tr><td>LED</td><td>short leg (cathode)</td><td>⇒</td><td>UNO GND</td></tr>
</tbody></table>
<p>Delete the sample sketch, paste the code below into <code>sketch.ino</code> and press Play:</p>
<pre><code class="language-cpp"><span class="tok-comment">// Fake battery monitor: the knob stands in for "battery + 10k/4k7 divider"</span>
<span class="tok-comment">// The two functions below are IDENTICAL to 05-chau-cay.c (same code, different place to run)</span>
const uint32_t R1 = 10000, R2 = 4700;
const uint32_t LOW_ENTER_MV = 7000, LOW_EXIT_MV = 7400;
bool low = false;

uint32_t batt_mv(uint16_t adc) {
  uint32_t pin_mv = (uint32_t)adc * 5000UL / 1024UL;   <span class="tok-comment">// mV at pin A0</span>
  return pin_mv * (R1 + R2) / R2;                      <span class="tok-comment">// multiply by the divider ratio last</span>
}
bool batt_low_update(bool is_low, uint32_t mv) {
  if (!is_low &amp;&amp; mv &lt; LOW_ENTER_MV) return true;
  if (is_low &amp;&amp; mv &gt; LOW_EXIT_MV) return false;
  return is_low;
}

void setup() {
  Serial.begin(9600);
  pinMode(8, OUTPUT);                                  <span class="tok-comment">// low-battery LED through a 220 ohm resistor</span>
}

void loop() {
  uint16_t adc = analogRead(A0);
  uint32_t mv = batt_mv(adc);
  low = batt_low_update(low, mv);
  digitalWrite(8, low ? HIGH : LOW);
  Serial.print("ADC=");
  Serial.print(adc);
  Serial.print("  pin=");
  Serial.print(mv);
  Serial.println(low ? " mV  PIN YEU" : " mV  on");
  delay(300);
}</code></pre>
<p>(This runs on Wokwi/real board — see 🔌; the logic is identical to <code>batt_mv</code> and <code>batt_low_update</code> in <code>05-chau-cay.c</code> above, and to <code>batt_mv</code> in <code>02b-chia-ap-loi-giai.c</code>.) <strong>You will see:</strong> the Serial window prints a line "ADC=… pin=… mV" every 0.3 seconds. Turn the knob fully toward 5 V and the computed battery is close to 15.6 V (exactly <code>batt_mv(1023)</code> = 15622 mV from challenge 2); turn it down gradually, and when the mV figure falls under 7000 the LED lights and the printed line switches to "PIN YEU". Turn back up: the LED stays on while the battery is between 7000 and 7400 mV and turns off only above 7400 mV — that is the hysteresis. The knob here only imitates the voltage at pin A0 (the divider output); it is not a real battery.</p>
<p><strong>Try B — Falstad: a load skews the middle point.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> and build as in lesson 1.3:</p>
<table><thead><tr><th>Part</th><th>Value</th><th>⇒</th><th>Connect to</th></tr></thead><tbody>
<tr><td>DC voltage source</td><td>5 V</td><td>⇒</td><td>(+) to the top of R1; (−) to ground</td></tr>
<tr><td>R1</td><td>12 kΩ</td><td>⇒</td><td>between (+) and the middle point</td></tr>
<tr><td>R2</td><td>22 kΩ</td><td>⇒</td><td>between the middle point and ground</td></tr>
<tr><td>Load R</td><td>none, then 100 kΩ, 10 kΩ, 1 kΩ</td><td>⇒</td><td>between the middle point and ground (parallel to R2)</td></tr>
</tbody></table>
<p><strong>You will see:</strong> hover over the middle point (or turn on number display in the Options menu) to read the voltage. With no load about 3.235 V; with a 100 kΩ load about 3.002 V; 10 kΩ drops to about 1.821 V; 1 kΩ to about 0.368 V, matching the table in <code>02b-chia-ap-loi-giai.txt</code>. To follow the school lab, build the same circuit on Tinkercad Circuits and drop in a multimeter to measure the middle point.</p>

<h3>How it is done at a company</h3>
<p>Every calculation in this lab is real, routine work at a hardware/firmware/IoT company:</p>
<ul>
  <li><strong>Schematic design review.</strong> Before ordering the PCB, engineers add up the <em>peak current budget</em> of each supply rail, check that no pin voltage exceeds what it tolerates (the datasheet table "Absolute Maximum Ratings"), and ask questions like "how hot does this regulator get?", "can this divider stand the ADC load?", "where does the motor GND connect?". A mistake here is discovered weeks later and costs a whole board batch.</li>
  <li><strong>Worst-case analysis.</strong> You do not compute with nominal values but across tolerance ranges: resistors ±1%, supply voltage up and down, weak battery, temperature. The function <code>mid_range_mv</code> in Milestone 1 is a miniature of this.</li>
  <li><strong>Current-limited bring-up.</strong> A brand-new board is first connected to a bench supply set to a low current limit; each supply rail is measured with a meter before any chip is fitted (lesson 1.5). A measurement plan with "expected value ± tolerance window" is exactly a <em>test spec</em>: a reading outside the window means the board is rejected or investigated.</li>
  <li><strong>Unit-testing pure functions on a computer.</strong> Calculation functions (ADC to mV, battery threshold) are written pure, unit-tested on a PC before flashing, and the tests re-run every time someone edits the code; later they are also checked on the real chip (chapter 6). MISRA C rules encourage fixed-size types such as <code>uint32_t</code> and caution about integer arithmetic that can overflow, exactly like the trap in challenge 2.</li>
  <li><strong>Write down units and data sources.</strong> Variable names carry units (<code>_mv</code>, <code>_ua</code>); the budget table says which datasheet and which page each number came from; "assumed" figures are marked so the next person can replace them.</li>
</ul>
<h3>The interviewer will ask</h3>
<ol>
  <li><strong>"Design a circuit to measure a 9 V battery with an Arduino UNO ADC pin."</strong><br /><em>Short answer:</em> Use a voltage divider so the pin never exceeds 5 V; choose the ratio so a full battery stays below Vref, with resistors large enough not to drain the battery yet not so large that the ADC reads poorly (the datasheet recommends a maximum source impedance for the ADC). Compute the leak: a 10k/4k7 divider on 9 V draws 9000 ÷ 14700 ≈ 612 µA continuously, dozens of times the 10 µA sleep current, so use larger resistors (100k/47k gives ≈ 61 µA, with ~100 nF at the ADC pin) or switch the divider on only while measuring with a MOSFET/GPIO pin; add up the tolerance errors of resistors and ADC; convert to mV in integers in the right order (mV first, ratio last); and use hysteresis for the low-battery warning.</li>
  <li><strong>"The line <code>adc * 5000 * (r1 + r2) / (1024 * r2)</code> prints nonsense on an Arduino UNO. Why?"</strong><br /><em>Short answer:</em> Overflow: on a UNO <code>int</code> is only 16 bits, and even when widened to 32 bits the product <code>adc × 5000 × (r1 + r2)</code> still exceeds 4.29 billion; the chip raises no error but drops the high bits. Fix: convert to mV at the pin first and then multiply by the divider ratio, or widen to <code>uint64_t</code>, and add a test with big numbers.</li>
  <li><strong>"A 5 V divider's middle point should be 2.5 V but you measure nearly 5 V. What do you suspect and what do you measure next?"</strong><br /><em>Short answer:</em> Either the lower resistor is open or the upper resistor is shorted; voltage alone cannot tell. Measure the series current (near zero means the lower resistor is open; abnormally large means the upper one is shorted), or power off and measure each resistor with one leg lifted out of the circuit; also check whether the GND wire is broken.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run all four starters (<code>01-ohm-khoi-dau.c</code>, <code>02-chia-ap-khoi-dau.c</code>, <code>03-nguon-khoi-dau.c</code>, <code>04-tham-tu-khoi-dau.c</code>) and note the last line of each program.</li>
  <li>In <code>01-ohm-khoi-dau.c</code>, fill in only the function <code>led_current_ua</code> (leave the other three alone) and run again.</li>
  <li>In <code>03b-nguon-loi-giai.c</code>, change the factor <code>80</code> in the call <code>runtime_h(2000, 80, a)</code> of the runtime table to <code>50</code>, recompile and run again.</li>
  <li>In <code>04b-tham-tu-loi-giai.c</code>, change the line <code>#define RV_OHM 10000000.0</code> to <code>#define RV_OHM 1000000.0</code> (a meter with 1 MΩ input resistance) and run again.</li>
  <li>Do Try A on Wokwi and sweep the knob back and forth across the 7000..7400 mV zone.</li>
</ol>
<p><strong>Done when:</strong> (1) the last lines of the four starters are, in order, <code>kết quả: 3/10 xanh, 7 đỏ</code>, <code>0/9 xanh, 9 đỏ</code>, <code>1/9 xanh, 8 đỏ</code>, <code>0/6 xanh, 6 đỏ</code>; (2) after filling in <code>led_current_ua</code>, program 01 prints <code>kết quả: 5/10 xanh, 5 đỏ</code>, and you can explain why it rose only to 5 and not to 10; (3) after the edit the runtime table has the "always on" row at 50 hours and the "100 ms every 10 s, sleep 10 uA" row at 4784 hours; (4) after the edit the 1000000 ohm row of the voltmeter table reads 1667 mV; (5) on Wokwi, the LED lights when the mV figure is below 7000 and is still lit at 7200.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Unit test</span><span class="v">a small piece of code that calls a function with known inputs and compares the result with the expected answer</span></div>
  <div class="kv"><span class="k">Power budget</span><span class="v">a table adding up the current of every part on each supply rail, compared with the limit of the source</span></div>
  <div class="kv"><span class="k">Peak vs average current</span><span class="v">the peak decides whether the supply is enough; the average decides how long a battery lasts</span></div>
  <div class="kv"><span class="k">Duty cycle</span><span class="v">the fraction of time a device spends awake out of the total time</span></div>
  <div class="kv"><span class="k">Hysteresis</span><span class="v">using two different thresholds (enter and exit) so a warning signal does not flicker around a single threshold</span></div>
  <div class="kv"><span class="k">Integer overflow</span><span class="v">a result outside the range of its type; the chip drops the high bits and raises no error</span></div>
  <div class="kv"><span class="k">Voltage sag</span><span class="v">the battery terminal voltage dropping because current flows through the battery's internal resistance</span></div>
  <div class="kv"><span class="k">Bring-up</span><span class="v">the first powering and checking of a new board, usually with a current limit</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
  <li>Turn formulas into pure functions with tests: <strong>red first, green after</strong>; a test that has never been red is not yet trustworthy.</li>
  <li>Firmware computes in integers with the unit in the variable name (mV, µA, ohm); multiplying big numbers needs 64-bit widening or a changed order of operations, because overflow raises no error.</li>
  <li>A voltage divider is right only when the load is tiny compared with the lower resistor; a load of similar size collapses the middle point.</li>
  <li>A power budget adds the <em>peak</em> current per supply rail and uses the <em>average</em> current to compute battery hours; a linear regulator burns <code>(Vin − Vout) × I</code>, and power loads need their own supply with a common GND.</li>
  <li>Diagnosis needs more than one reading: the pair (voltage, current) separates faults that voltage alone cannot; the meter is also part of the circuit when the impedance is high.</li>
  <li>Do not touch 220 V mains by yourself; next comes the chapter quiz <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-7-quiz">1.7</a>, then chapter 2 with lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1 — Resistors</a>.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">Divider formula, examples and the limits when loaded; extra English reading for Challenge 2.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Use a Multimeter</span><span class="lc-sub">Pictures of measuring voltage, current, resistance and continuity; background for Challenge 4.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Power, watts, mAh and batteries; background for Challenges 1 and 3.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P</span><span class="lc-sub">Product page and datasheet: per-pin current limits, the ADC and the recommended signal source resistance.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino — UNO Rev3</span><span class="lc-sub">Power input, the 5V and 3.3 V pins, and the current limits of the board used in the IOT102 lab.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the sketch from 🔌 and run it right in the browser.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">See current as moving dots and voltage as colour: the place to try a loaded divider.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Lab + Mốc dự án 1</span>
<h2>Bạn tự tính, tự kiểm và tự chẩn đoán được một mạch điện trước khi cắm dây</h2>
<p class="lead">Bốn thử thách gom cả chương 1: dòng LED và công suất điện trở, cầu chia áp và tải làm lệch, ngân sách nguồn pin, và "thám tử đồng hồ vạn năng". Mỗi thử thách là một bộ kiểm thử ĐỎ mà bạn làm cho XANH, rồi Mốc dự án 1 áp đúng những phép tính ấy vào đề tài của bạn.</p>

<h3>🎯 Bối cảnh: nhóm đồ án đang cãi nhau trước breadboard</h3>
<p>Hình dung nhóm đồ án IOT102 của bạn mượn bộ KIT Arduino ở thư viện FPTU (như bạn đã làm ở lab trường) và đang lắp một thiết bị nhỏ. Bốn người, bốn ý kiến:</p>
<ol>
<li>"Cắm LED thẳng vào chân cho gọn, khỏi điện trở." — Dòng sẽ là bao nhiêu mA, điện trở nóng cỡ nào, nếu đổi sang 3,3 V thì LED còn sáng không? <em>(bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-1-dien-ap-dong-dien">1.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">1.2</a>)</em></li>
<li>"Cảm biến chỉ chịu 3,3 V mà đầu ra của mình là 5 V, và mình muốn đo pin bằng chân A0." — Chọn hai điện trở nào, và tải làm điểm giữa lệch bao nhiêu? <em>(bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-3-noi-tiep-song-song">1.3</a>)</em></li>
<li>"Pin 9 V cấp được bao lâu? Ổn áp có nóng không? Bơm nước chạy thì pin có tụt không?" <em>(bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">1.4</a>)</em></li>
<li>"Mạch không chạy. Mình có đồng hồ vạn năng — đo gì trước, đọc con số nào thì kết luận hỏng cái gì?" <em>(bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-5-do-dac">1.5</a>)</em></li>
</ol>
<p>Ở IOT102 (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">bài 3.3 — Tính toán mạch</a>) bạn đã làm những phép tính này bằng giấy và máy tính bấm. Hôm nay bạn viết chúng thành <strong>hàm C chạy được và có kiểm thử</strong> — đúng thứ mà người làm firmware ở công ty dán vào sản phẩm thật. Hàm đúng trên máy tính thì dán vào Arduino là chạy y hệt.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử thách 1</span><span class="lz-t">Kiểm toán LED</span><span class="lz-d">Dòng, công suất điện trở, điện trở nhỏ nhất, tràn 16 bit. Ôn bài 1.1 và 1.2.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 2</span><span class="lz-t">Chia áp</span><span class="lz-d">Song song, chia áp, tải làm lệch, đo pin bằng số nguyên. Ôn bài 1.3.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 3</span><span class="lz-t">Ngân sách nguồn</span><span class="lz-d">Dòng trung bình, giờ chạy pin, nhiệt ổn áp, pin sụt áp. Ôn bài 1.4.</span></div>
  <div class="lz-step"><span class="lz-k">Thử thách 4</span><span class="lz-t">Thám tử đồng hồ</span><span class="lz-d">Từ hai số đo kết luận lỗi; vôn kế làm lệch mạch. Ôn bài 1.5.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc dự án 1</span><span class="lz-t">Ngân sách điện</span><span class="lz-d">Áp tất cả vào đề tài của bạn, có kế hoạch đo.</span></div>
</div>

<h3>🛠 Chuẩn bị và cách làm: test ĐỎ trước, rồi XANH</h3>
<p>Mọi thử thách chạy trên máy tính của bạn, không cần phần cứng. Bạn cần một cửa sổ dòng lệnh (terminal) và trình biên dịch C (lệnh <code>cc</code>; Mac cài công cụ dòng lệnh Xcode, Linux có gói <code>gcc</code>, Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-1-6-lab/</code>, lưu từng đoạn mã bên dưới thành tệp có đúng tên ghi ở dòng đầu mỗi đoạn.</p>
<pre><code class="language-bash">mkdir -p chay/emb-1-6-lab
cc -std=c11 -Wall -O2 -o chay/emb-1-6-lab/01-ohm-khoi-dau chay/emb-1-6-lab/01-ohm-khoi-dau.c -lm
./chay/emb-1-6-lab/01-ohm-khoi-dau</code></pre>
<p>Cách làm giống dân firmware chuyên nghiệp: <strong>chạy bộ kiểm tra khi hàm còn rỗng, thấy ĐỎ; sửa từng hàm; chạy lại cho tới XANH</strong>. Đỏ-rồi-xanh chứng minh bộ kiểm tra thật sự bắt được lỗi (xem Bẫy ở Thử thách 1). Bốn mẹo C dùng trong cả bài, mỗi mẹo hai dòng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint32_t</code> (số nguyên 32 bit không dấu)</span><span class="v">số từ 0 tới 4.294.967.295; trên Arduino UNO <code>int</code> chỉ 16 bit (−32768..32767) nên firmware hay dùng <code>uint32_t</code> khi nhân số lớn.</span></div>
  <div class="kv"><span class="k"><code>static</code> hàm (hàm nội bộ tệp)</span><span class="v"><code>static uint32_t f(...)</code> chỉ nhìn thấy trong tệp này; thói quen tốt cho hàm trợ giúp.</span></div>
  <div class="kv"><span class="k">Macro <code>CHECK</code> (kiểm tra nhanh)</span><span class="v"><code>#define CHECK(tên, được, cần)</code> thay cả đoạn so sánh và in "XANH/ĐỎ" vào chỗ gọi; viết một lần, dùng nhiều dòng.</span></div>
  <div class="kv"><span class="k"><code>(void)x;</code> (đánh dấu "chưa dùng")</span><span class="v">báo trình biên dịch rằng tham số <code>x</code> cố ý chưa dùng ở mã khởi đầu, khỏi in cảnh báo.</span></div>
</div>
<p><strong>Vì sao toàn số nguyên (mV, µA, ohm)?</strong> Arduino UNO không có bộ tính số thực bằng phần cứng: kiểu <code>float</code> chạy bằng phần mềm, chậm và tốn bộ nhớ Flash. Dân firmware đổi đơn vị sao cho mọi thứ là số nguyên, và <strong>ghi đơn vị ngay trong tên biến</strong> (<code>vcc_mv</code>, <code>i_ua</code>, <code>r_ohm</code>). Đó là bài học đắt giá của tàu Mars Climate Orbiter: một bên tính theo đơn vị Anh, một bên theo hệ mét, và tàu mất năm 1999 (<a href="https://science.nasa.gov/mission/mars-climate-orbiter/" target="_blank" rel="noopener">trang NASA</a>; bài 1.2 đã kể).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy mã khởi đầu</span><span class="lz-d">Thấy ĐỎ, biết chính xác thiếu gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sửa một hàm</span><span class="lz-d">Một công thức, một dòng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy lại</span><span class="lz-d">Số dòng đỏ giảm dần.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hết đỏ</span><span class="lz-d">Rồi mới xem lời giải để so cách làm.</span></div>
</div>

<h3>1️⃣ Thử thách 1 — Kiểm toán mạch LED: dòng, công suất, điện trở nhỏ nhất</h3>
<p>Mạch của bài 1.1 và 1.2: nguồn <strong>Vcc</strong>, một điện trở <strong>R</strong> nối tiếp một LED có điện áp thuận <strong>Vf</strong> (LED "ăn" Vf cố định, phần còn lại rơi trên R, nên <code>I = (Vcc − Vf) ÷ R</code>). Bạn viết bốn hàm:</p>
<ol>
<li><code>led_current_ua</code>: dòng qua mạch (µA). Nếu <code>Vcc ≤ Vf</code> trả 0 (không đủ áp để LED dẫn).</li>
<li><code>r_power_uw</code>: công suất toả nhiệt trên điện trở (µW), <code>P = V × I</code>.</li>
<li><code>r_min_ohm</code>: điện trở NHỎ NHẤT để dòng không vượt <code>i_max_ua</code>, làm tròn LÊN (làm tròn xuống sẽ cho dòng quá giới hạn).</li>
<li><code>r_overload</code>: trả 1 nếu công suất vượt định mức của điện trở (ví dụ 1/4 W = 250 mW).</li>
</ol>
<p>Mã khởi đầu dưới đây có sẵn bộ kiểm 10 dòng và bốn hàm rỗng. Chạy nó trước.</p>
<pre><code class="language-c"><span class="tok-comment">// 01-ohm-khoi-dau.c — MÃ KHỞI ĐẦU thử thách 1: dòng LED, công suất điện trở, điện trở nhỏ nhất</span>
<span class="tok-comment">// Mọi đại lượng là SỐ NGUYÊN: mV, µA, ohm, µW (firmware không cần số thực).</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t led_current_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  (void)vcc_mv; (void)vf_mv; (void)r_ohm;
  return 0;   <span class="tok-comment">// TODO: I = (Vcc - Vf) / R, trả 0 nếu Vcc &lt;= Vf</span>
}
static uint32_t r_power_uw(uint32_t v_mv, uint32_t i_ua) {
  (void)v_mv; (void)i_ua;
  return 0;   <span class="tok-comment">// TODO: P = V x I (mV x µA = nW, chia 1000 để ra µW)</span>
}
static uint32_t r_min_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_max_ua) {
  (void)vcc_mv; (void)vf_mv; (void)i_max_ua;
  return 0;   <span class="tok-comment">// TODO: điện trở NHỎ NHẤT giữ dòng không quá i_max (làm tròn LÊN)</span>
}
static int r_overload(uint32_t p_uw, uint32_t rating_mw) {
  (void)p_uw; (void)rating_mw;
  return 0;   <span class="tok-comment">// TODO: 1 nếu công suất vượt định mức, ngược lại 0</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1 (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA)", led_current_ua(5000, 2000, 220), 13636);
  CHECK("LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA)", led_current_ua(3300, 3000, 220), 1363);
  CHECK("Vcc bằng Vf thì không có dòng", led_current_ua(3300, 3300, 220), 0);
  CHECK("Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)", led_current_ua(3000, 3300, 220), 0);
  CHECK("công suất điện trở: 3000 mV, 13636 uA (uW)", r_power_uw(3000, 13636), 40908);
  CHECK("công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit", r_power_uw(12000, 220000), 2640000);
  CHECK("R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm)", r_min_ohm(5000, 2000, 20000), 150);
  CHECK("R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm)", r_min_ohm(3300, 2000, 15000), 87);
  CHECK("0,25 W: 200 mW chưa quá", r_overload(200000, 250), 0);
  CHECK("0,25 W: 2640 mW quá nặng", r_overload(2640000, 250), 1);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>
<p>Đây là bộ kết quả lần chạy đầu tiên, thật, trên máy của tác giả bài. Hãy đếm: <strong>3 dòng đã XANH</strong> dù bạn chưa viết gì.</p>
<div class="out">== Thử thách 1 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA): được 0, cần 13636
  ĐỎ    LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA): được 0, cần 1363
  XANH  Vcc bằng Vf thì không có dòng
  XANH  Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)
  ĐỎ    công suất điện trở: 3000 mV, 13636 uA (uW): được 0, cần 40908
  ĐỎ    công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit: được 0, cần 2640000
  ĐỎ    R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm): được 0, cần 150
  ĐỎ    R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm): được 0, cần 87
  XANH  0,25 W: 200 mW chưa quá
  ĐỎ    0,25 W: 2640 mW quá nặng: được 0, cần 1
kết quả: 3/10 xanh, 7 đỏ</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh giả": ba test xanh khi chưa làm gì.</strong> Hai test "Vcc ≤ Vf thì dòng bằng 0" và test "0,25 W: 200 mW chưa quá" xanh chỉ vì hàm rỗng tình cờ trả 0, đúng bằng đáp án mong đợi. Test chỉ đáng tin khi bạn từng thấy nó ĐỎ. Quy tắc: với mỗi hàm, phải có ít nhất một test mà hàm rỗng làm đỏ. Còn một bẫy nữa trong bài giải: với số không dấu, <code>vcc_mv − vf_mv</code> khi Vcc nhỏ hơn Vf không ra số âm mà "quay vòng" thành số khổng lồ (gần 4,3 tỉ), nên phải chặn <code>Vcc ≤ Vf</code> TRƯỚC khi trừ.</p></div>

<h3>2️⃣ Thử thách 2 — Chia áp: ghép điện trở, tải làm lệch, đo pin bằng số nguyên</h3>
<p>Bài 1.3 cho bạn công thức; hôm nay bạn biến nó thành hàm và bắt nó chịu kiểm thử với số lớn. Bốn hàm:</p>
<ol>
<li><code>par_ohm(a, b)</code>: hai điện trở song song, <code>a × b ÷ (a + b)</code>.</li>
<li><code>div_mv(vin, r1, r2)</code>: cầu chia áp, R1 ở trên nối nguồn, R2 ở dưới nối GND; <code>Vout = Vin × R2 ÷ (R1 + R2)</code>.</li>
<li><code>div_loaded_mv(...)</code>: như trên nhưng có một tải nối vào điểm giữa — tải song song với R2, nên thay R2 bằng <code>par_ohm(R2, tải)</code>.</li>
<li><code>batt_mv(adc, r1, r2)</code>: đổi số ADC 10 bit (0..1023, Vref = 5000 mV) về điện áp pin qua cầu chia. Đổi ra mV tại chân <strong>trước</strong>, nhân tỉ lệ <code>(R1 + R2) ÷ R2</code> <strong>sau</strong> (bài 1.3 mục 7).</li>
</ol>
<p><strong>🔬 Bên trong chip:</strong> chân A0 của ATmega328P đọc điện áp bằng bộ ADC 10 bit; kết quả là một số nguyên 0..1023 nằm trong thanh ghi, tương ứng 0..Vref. Con chip chỉ biết số nguyên đó: việc "số này là bao nhiêu vôn ở đầu pin" là phép tính của <em>bạn</em>, nên đúng/sai nằm ở thứ tự nhân chia và độ rộng của kiểu số. Phép nhân 32 bit trên chip 8 bit phải làm bằng nhiều lệnh nhỏ nối nhau, chậm hơn nhưng vẫn đúng; còn nếu để tích tràn thì chip không báo lỗi gì, nó cứ cắt bớt bit cao.</p>

<pre><code class="language-c"><span class="tok-comment">// 02-chia-ap-khoi-dau.c — MÃ KHỞI ĐẦU thử thách 2: ghép điện trở, cầu chia áp, tải làm lệch, đo pin</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t par_ohm(uint32_t a, uint32_t b) {
  (void)a; (void)b;
  return 0;   <span class="tok-comment">// TODO: hai điện trở song song = a x b / (a + b)</span>
}
static uint32_t div_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2) {
  (void)vin_mv; (void)r1; (void)r2;
  return 0;   <span class="tok-comment">// TODO: Vout = Vin x R2 / (R1 + R2), R1 ở trên, R2 ở dưới</span>
}
static uint32_t div_loaded_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2, uint32_t rload) {
  (void)vin_mv; (void)r1; (void)r2; (void)rload;
  return 0;   <span class="tok-comment">// TODO: tải nối song song với R2</span>
}
static uint32_t batt_mv(uint16_t adc, uint32_t r1, uint32_t r2) {
  (void)adc; (void)r1; (void)r2;
  return 0;   <span class="tok-comment">// TODO: ADC 10 bit, Vref 5000 mV; đổi ra mV tại chân TRƯỚC, nhân tỉ lệ chia SAU</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 2 (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("song song 1000 // 1000 (ohm)", par_ohm(1000, 1000), 500);
  CHECK("song song 10000 // 10000000 (ohm)", par_ohm(10000, 10000000), 9990);
  CHECK("chia áp 5000 mV, 10k / 10k (mV)", div_mv(5000, 10000, 10000), 2500);
  CHECK("chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV)", div_mv(5000, 1000000, 1000000), 2500);
  CHECK("chia áp 5000 mV, 10k trên / 4k7 dưới (mV)", div_mv(5000, 10000, 4700), 1598);
  CHECK("chia áp có tải 10k, 10k / 10k (mV)", div_loaded_mv(5000, 10000, 10000, 10000), 1666);
  CHECK("tải rất lớn gần như không làm lệch (mV)", div_loaded_mv(5000, 10000, 10000, 10000000), 2498);
  CHECK("đo pin: ADC 785, 10k / 4k7 (mV)", batt_mv(785, 10000, 4700), 11988);
  CHECK("đo pin: ADC 1023, 10k / 4k7 (mV)", batt_mv(1023, 10000, 4700), 15622);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<p>Kết quả lần chạy đầu: cả chín dòng đều ĐỎ vì mọi hàm còn rỗng.</p>

<div class="out">== Thử thách 2 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    song song 1000 // 1000 (ohm): được 0, cần 500
  ĐỎ    song song 10000 // 10000000 (ohm): được 0, cần 9990
  ĐỎ    chia áp 5000 mV, 10k / 10k (mV): được 0, cần 2500
  ĐỎ    chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV): được 0, cần 2500
  ĐỎ    chia áp 5000 mV, 10k trên / 4k7 dưới (mV): được 0, cần 1598
  ĐỎ    chia áp có tải 10k, 10k / 10k (mV): được 0, cần 1666
  ĐỎ    tải rất lớn gần như không làm lệch (mV): được 0, cần 2498
  ĐỎ    đo pin: ADC 785, 10k / 4k7 (mV): được 0, cần 11988
  ĐỎ    đo pin: ADC 1023, 10k / 4k7 (mV): được 0, cần 15622
kết quả: 0/9 xanh, 9 đỏ</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tích 32 bit vẫn có thể tràn.</strong> Với hai điện trở 1 MΩ, <code>Vin × R2 = 5000 × 1.000.000 = 5.000.000.000</code>, lớn hơn giới hạn 4.294.967.295 của <code>uint32_t</code>; kết quả bị cắt âm thầm và bài kiểm tra "1M / 1M" sẽ đỏ. Cách tránh: ép sang <code>uint64_t</code> trước khi nhân, hoặc đổi trình tự phép tính. Đây cùng họ với lỗi của Ariane 5 chuyến bay 501 (4/6/1996): một số đổi sang kiểu nhỏ hơn mà không kiểm tra phạm vi, phần mềm dẫn đường mất và tên lửa tự huỷ (<a href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">báo cáo hội đồng điều tra của ESA</a>).</p></div>

<h3>3️⃣ Thử thách 3 — Ngân sách nguồn: pin chạy được bao lâu, ổn áp nóng cỡ nào, pin sụt bao nhiêu</h3>
<p>Bài 1.4 dạy bốn phép tính mà mọi thiết bị chạy pin đều phải làm. Bạn viết:</p>
<ol>
<li><code>avg_ua</code>: dòng <strong>trung bình theo thời gian</strong> của thiết bị lúc thức rồi ngủ (duty cycle — tỉ lệ thời gian chạy), là trung bình có trọng số theo ms.</li>
<li><code>runtime_h</code>: số giờ chạy được = dung lượng dùng được ÷ dòng trung bình (mAh × 1000 ÷ µA).</li>
<li><code>ldo_heat_mw</code>: nhiệt toả ra ở ổn áp tuyến tính (LDO — ổn áp sụt thấp) bằng <code>(Vào − Ra) × I</code>.</li>
<li><code>sag_mv</code>: điện áp trên cực pin khi tải tăng, <code>Voc − I × Rtrong</code> (Voc là điện áp hở mạch; Rtrong là điện trở trong của pin), không bao giờ ra số âm.</li>
</ol>

<pre><code class="language-c"><span class="tok-comment">// 03-nguon-khoi-dau.c — MÃ KHỞI ĐẦU thử thách 3: dòng trung bình, thời gian chạy pin, nhiệt ổn áp, pin sụt áp</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t avg_ua(uint32_t on_ua, uint32_t on_ms, uint32_t sleep_ua, uint32_t sleep_ms) {
  (void)on_ua; (void)on_ms; (void)sleep_ua; (void)sleep_ms;
  return 0;   <span class="tok-comment">// TODO: dòng trung bình theo thời gian = (on_ua x on_ms + sleep_ua x sleep_ms) / (on_ms + sleep_ms)</span>
}
static uint32_t runtime_h(uint32_t mah, uint32_t usable_pct, uint32_t avg_ua_) {
  (void)mah; (void)usable_pct; (void)avg_ua_;
  return 0;   <span class="tok-comment">// TODO: giờ = mAh x usable% / 100 x 1000 / µA</span>
}
static uint32_t ldo_heat_mw(uint32_t vin_mv, uint32_t vout_mv, uint32_t i_ma) {
  (void)vin_mv; (void)vout_mv; (void)i_ma;
  return 0;   <span class="tok-comment">// TODO: nhiệt = (Vào - Ra) x I; mV x mA = µW, chia 1000 để ra mW</span>
}
static uint32_t sag_mv(uint32_t voc_mv, uint32_t rint_mohm, uint32_t i_ma) {
  (void)voc_mv; (void)rint_mohm; (void)i_ma;
  return 0;   <span class="tok-comment">// TODO: áp trên cực = Voc - I x Rtrong; mΩ x mA = µV</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 3 (mã khởi đầu): chạy bộ kiểm tra ==");
  CHECK("luôn bật 20000 uA (uA)", avg_ua(20000, 1000, 20000, 0), 20000);
  CHECK("bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA)", avg_ua(20000, 100, 10, 9900), 209);
  CHECK("trọng số theo thời gian: 50/50 (uA)", avg_ua(1000, 500, 0, 500), 500);
  CHECK("2000 mAh dùng 80%, tải 20000 uA (giờ)", runtime_h(2000, 80, 20000), 80);
  CHECK("2000 mAh dùng 80%, tải 209 uA (giờ)", runtime_h(2000, 80, 209), 7655);
  CHECK("LDO 9 V -&gt; 5 V, 100 mA (mW)", ldo_heat_mw(9000, 5000, 100), 400);
  CHECK("LDO 5 V -&gt; 3,3 V, 50 mA (mW)", ldo_heat_mw(5000, 3300, 50), 85);
  CHECK("pin 9000 mV, trong 2000 mohm, tải 100 mA (mV)", sag_mv(9000, 2000, 100), 8800);
  CHECK("pin yếu: trong lớn, tải nặng không để âm (mV)", sag_mv(3000, 5000, 1000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<p>Lần chạy đầu: một dòng xanh giả (pin yếu không được âm) và tám dòng đỏ.</p>

<div class="out">== Thử thách 3 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    luôn bật 20000 uA (uA): được 0, cần 20000
  ĐỎ    bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA): được 0, cần 209
  ĐỎ    trọng số theo thời gian: 50/50 (uA): được 0, cần 500
  ĐỎ    2000 mAh dùng 80%, tải 20000 uA (giờ): được 0, cần 80
  ĐỎ    2000 mAh dùng 80%, tải 209 uA (giờ): được 0, cần 7655
  ĐỎ    LDO 9 V -&gt; 5 V, 100 mA (mW): được 0, cần 400
  ĐỎ    LDO 5 V -&gt; 3,3 V, 50 mA (mW): được 0, cần 85
  ĐỎ    pin 9000 mV, trong 2000 mohm, tải 100 mA (mV): được 0, cần 8800
  XANH  pin yếu: trong lớn, tải nặng không để âm (mV)
kết quả: 1/9 xanh, 8 đỏ</div>

<div class="callout warn"><p><strong>⚠ Pin lithium (LiPo, Li-ion) và tĩnh điện.</strong> Bài này chỉ tính bằng máy, nhưng khi bạn lắp pin lithium thật cho đề tài: không đoản mạch hai cực, không dùng pin phồng hoặc móp, sạc bằng mạch sạc đúng loại và không để sạc không người trông (bài 1.4). Chạm bo mạch trần thì xả tĩnh điện vào tay chạm vật kim loại nối đất trước. Pin 9 V trong bài chỉ là ví dụ tính toán.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mAh không phải là "bao lâu" mà chỉ là dung lượng.</strong> Chia mAh cho dòng <em>đỉnh</em> (20 mA) thì ra vài ngày; chia cho dòng <em>trung bình</em> (cả thời gian ngủ) thì ra con số khác hẳn. Và nếu quên một LED hay một cảm biến vẫn ăn dòng lúc "ngủ", dòng ngủ nhảy từ vài chục µA lên hàng mA và toàn bộ ưu thế của việc ngủ biến mất (bảng ở lời giải sẽ cho bạn thấy con số). Luôn đo hoặc tra dòng ngủ <em>của cả bo</em>, không chỉ của con chip.</p></div>

<h3>4️⃣ Thử thách 4 — Thám tử đồng hồ vạn năng: từ hai số đo, kết luận lỗi</h3>
<p>Mạch chia áp 5 V với R1 = R2 = 10 kΩ bị hỏng theo một trong bốn cách (R1 chập, R2 chập, R1 đứt, R2 đứt) hoặc vẫn tốt. Chương trình mô phỏng "thế giới" và cho bạn đúng hai con số mà đồng hồ vạn năng sẽ đọc: <strong>áp ở điểm giữa</strong> (đồng hồ ở thang V, song song) và <strong>dòng đi vào mạch</strong> (đồng hồ ở thang mA/µA, nối tiếp). Bạn viết hàm <code>chan_doan</code> (chẩn đoán) nhìn hai số rồi đoán lỗi. Hai kiểu dữ liệu mới, 2–3 dòng mỗi kiểu:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>enum</code> (kiểu liệt kê)</span><span class="v"><code>typedef enum { LOI_KHONG, LOI_R1_NGAN } Loi;</code> đặt tên cho các lựa chọn thay vì số 0, 1, 2; dễ đọc và trình biên dịch giúp kiểm.</span></div>
  <div class="kv"><span class="k">Mảng chuỗi tra tên</span><span class="v"><code>TEN[Loi]</code> là mảng các chuỗi; chỉ số là giá trị enum, dùng để in tên lỗi ra màn hình.</span></div>
</div>

<pre><code class="language-c"><span class="tok-comment">// 04-tham-tu-khoi-dau.c — MÃ KHỞI ĐẦU thử thách 4: "thế giới" mạch chia áp 5 V với lỗi giả lập + hàm chẩn đoán còn trống</span>
<span class="tok-comment">// Mạch: 5000 mV -&gt; R1 (10k, trên) -&gt; điểm giữa -&gt; R2 (10k, dưới) -&gt; GND. Đồng hồ đo áp có nội trở 10 Mohm (GIẢ ĐỊNH).</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO, LOI_KHONG_RO } Loi;
static const char *TEN[] = {"mạch tốt", "R1 chập (ngắn mạch)", "R2 chập (ngắn mạch)", "R1 đứt (hở)", "R2 đứt (hở)", "không rõ"};

<span class="tok-comment">// ---- "thế giới": trả về số đo như đồng hồ thật sẽ đọc (đừng sửa phần này)</span>
#define VIN_MV 5000.0
#define RV_OHM 10000000.0     <span class="tok-comment">// nội trở vôn kế (giả định)</span>
#define OPEN_OHM 1e12         <span class="tok-comment">// đứt = điện trở rất lớn</span>
#define SHORT_OHM 0.001       <span class="tok-comment">// chập = điện trở rất nhỏ</span>
static void world(Loi l, double r1, double r2, uint32_t *mid_mv, uint32_t *i_ua) {
  if (l == LOI_R1_NGAN) r1 = SHORT_OHM;
  if (l == LOI_R2_NGAN) r2 = SHORT_OHM;
  if (l == LOI_R1_HO)   r1 = OPEN_OHM;
  if (l == LOI_R2_HO)   r2 = OPEN_OHM;
  double r2m = r2 * RV_OHM / (r2 + RV_OHM);                <span class="tok-comment">// vôn kế song song với R2</span>
  double v = VIN_MV * r2m / (r1 + r2m);
  *mid_mv = (uint32_t)(v + 0.5);
  *i_ua = (uint32_t)(VIN_MV / (r1 + r2m) * 1000.0 + 0.5);  <span class="tok-comment">// dòng qua R1 (mV / ohm x 1000 = µA)</span>
}

<span class="tok-comment">// ---- phần của BẠN: nhìn hai số đo (áp điểm giữa mV, dòng nối tiếp µA) rồi kết luận lỗi</span>
static Loi chan_doan(uint32_t mid_mv, uint32_t i_ua) {
  (void)mid_mv; (void)i_ua;
  return LOI_KHONG_RO;   <span class="tok-comment">// TODO</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; Loi g_ = (got), w_ = (want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được &#92;"%s&#92;", cần &#92;"%s&#92;"&#92;n", name, TEN[g_], TEN[w_]); } } while (0)

int main(void) {
  puts("== Thử thách 4 (mã khởi đầu): chạy bộ kiểm tra ==");
  const Loi dsl[] = {LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO};
  for (int k = 0; k &lt; 5; k++) {
    uint32_t mid, i; world(dsl[k], 10000, 10000, &amp;mid, &amp;i);
    char ten[80]; snprintf(ten, sizeof ten, "%s (đo được %u mV, %u uA)", TEN[dsl[k]], mid, i);
    CHECK(ten, chan_doan(mid, i), dsl[k]);
  }
  uint32_t mid, i; world(LOI_KHONG, 10500, 9500, &amp;mid, &amp;i);
  char ten[80]; snprintf(ten, sizeof ten, "sai số 5%% hai điện trở vẫn là mạch tốt (%u mV, %u uA)", mid, i);
  CHECK(ten, chan_doan(mid, i), LOI_KHONG);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<p>Đọc kỹ dòng đầu của phần "thế giới": đồng hồ có nội trở 10 MΩ là một <strong>giả định</strong>, đúng cỡ với đồng hồ để bàn thông thường theo bài 1.5, nên "mạch tốt" đọc ra 2499 mV chứ không phải đúng 2500 mV. Lần chạy đầu:</p>

<div class="out">== Thử thách 4 (mã khởi đầu): chạy bộ kiểm tra ==
  ĐỎ    mạch tốt (đo được 2499 mV, 250 uA): được "không rõ", cần "mạch tốt"
  ĐỎ    R1 chập (ngắn mạch) (đo được 5000 mV, 500 uA): được "không rõ", cần "R1 chập (ngắn mạch)"
  ĐỎ    R2 chập (ngắn mạch) (đo được 0 mV, 500 uA): được "không rõ", cần "R2 chập (ngắn mạch)"
  ĐỎ    R1 đứt (hở) (đo được 0 mV, 0 uA): được "không rõ", cần "R1 đứt (hở)"
  ĐỎ    R2 đứt (hở) (đo được 4995 mV, 0 uA): được "không rõ", cần "R2 đứt (hở)"
  ĐỎ    sai số 5% hai điện trở vẫn là mạch tốt (2374 mV, 250 uA): được "không rõ", cần "mạch tốt"
kết quả: 0/6 xanh, 6 đỏ</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo áp một mình không phân biệt được các lỗi.</strong> "Điểm giữa gần 5 V" có thể là R2 đứt <em>hoặc</em> R1 chập; "điểm giữa gần 0 V" có thể là R1 đứt <em>hoặc</em> R2 chập. Muốn tách chúng phải đo thêm một đại lượng khác (dòng nối tiếp, hoặc tắt nguồn rồi đo điện trở của từng điện trở đã nhấc ra khỏi mạch — bài 1.5). Và đừng bao giờ đo điện trở khi mạch còn nguồn. Trong thử thách này, cặp (áp, dòng) tách được cả bốn lỗi.</p></div>
<div class="callout danger"><p><strong>⚠ Đo dòng: chỉ mắc NỐI TIẾP.</strong> Thang dòng (mA/µA) có nội trở rất nhỏ, gần như một sợi dây. Mắc song song qua nguồn hoặc qua tải là gây ngắn mạch: có thể cháy cầu chì trong đồng hồ, hỏng đồng hồ, và dây đo cũng có thể nóng lên. Vì vậy: (1) chỉ mắc nối tiếp, tức là mở mạch ra rồi để đồng hồ làm một đoạn của mạch; (2) cắm que đỏ vào đúng giắc mA/µA (giắc này có cầu chì); (3) đo xong phải chuyển que đỏ và núm xoay về thang V ngay, để lần sau đo áp song song không vô tình thành ngắn mạch (bài 1.5).</p></div>
<div class="callout danger"><p><strong>⚠ Điện lưới 220 V không tự đụng.</strong> Mọi bài đo trong lab này chỉ ở 5 V và mô phỏng. Đồng hồ vạn năng dùng đo ổ cắm hay thiết bị 220 V là việc của người có chuyên môn, có quy trình khoá nguồn và dụng cụ đúng xếp hạng an toàn (bài 1.5 mục 7). Khi đề tài của bạn cần đóng cắt tải 220 V, chỉ dùng module relay cách ly có người hướng dẫn, hoặc chỉ mô phỏng.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, rồi bậc 3. Bậc 3 gần như lời giải — đọc xong là mất cơ hội tự nghĩ.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1 · LED</td><td>Che đại lượng cần tìm trong <code>V = I × R</code> để ra công thức. Đơn vị: mV chia ohm ra mA.</td><td>mV ÷ ohm = mA, nên nhân 1000 trước khi chia để ra µA mà không mất phần lẻ. Chặn <code>Vcc ≤ Vf</code> trước phép trừ.</td><td><code>(vcc − vf) * 1000u / r</code>; công suất ép <code>uint64_t</code> rồi chia 1000; chia làm tròn lên là <code>(a + b − 1) / b</code>.</td></tr>
<tr><td>2 · Chia áp</td><td>Song song: tích chia tổng. Chia áp: điện trở dưới chia tổng, nhân nguồn.</td><td>Tải song song với R2 nên chỉ cần gọi lại <code>div_mv</code> với R2 mới. Tích lớn thì ép <code>uint64_t</code>.</td><td><code>(uint32_t)((uint64_t)vin * r2 / ((uint64_t)r1 + r2))</code>; <code>batt_mv</code>: <code>pin_mv = adc * 5000u / 1024u</code> rồi <code>pin_mv * (r1 + r2) / r2</code>.</td></tr>
<tr><td>3 · Nguồn</td><td>Dòng trung bình là trung bình cộng có TRỌNG SỐ theo thời gian, như điểm trung bình có hệ số.</td><td>µA × ms ra điện tích; cộng hai khoảng rồi chia tổng thời gian. Giờ chạy: mAh × 1000 là µAh.</td><td>Ép <code>uint64_t</code> cho tử số; trong <code>sag_mv</code> tính <code>sụt = rtrong × i / 1000</code> rồi kiểm <code>sụt ≥ voc</code> trước khi trừ.</td></tr>
<tr><td>4 · Thám tử</td><td>Chia áp thành ba vùng (thấp, giữa, cao) và dòng thành ba vùng (không, bình thường, lớn).</td><td>Mạch tốt: áp giữa khoảng một nửa nguồn, dòng khoảng nguồn ÷ 20 kΩ. Dùng khoảng rộng để chịu sai số điện trở.</td><td>Thấp + dòng 0 = R1 đứt; thấp + dòng lớn = R2 chập; cao + dòng 0 = R2 đứt; cao + dòng lớn = R1 chập.</td></tr>
</tbody></table>
<h3>📊 Rubric chấm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; người chấm (hoặc bạn học cùng) dùng đúng bảng này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: bộ kiểm 10/10 xanh (1,0); đúng vì sao 3 dòng xanh giả và vì sao cần chặn <code>Vcc ≤ Vf</code> (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 2: 9/9 xanh, riêng ca "1M / 1M" và hai ca đo pin phải xanh nhờ ép 64 bit và đổi mV trước (1,5); giải thích đúng vì sao tải 10 kΩ làm điểm giữa tụt mạnh (0,5)</td><td>2,0</td></tr>
<tr><td>Thử thách 3: 9/9 xanh (1,0); đọc đúng bảng giờ chạy, nêu được hai cách kéo dài thời gian chạy pin (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 4: 6/6 xanh (1,0); giải thích vì sao cần cả áp lẫn dòng, và đồng hồ 10 MΩ làm lệch mạch MΩ thế nào (0,5)</td><td>1,5</td></tr>
<tr><td>🛠 Mốc dự án 1: ngân sách dòng có tổng đỉnh mỗi đường nguồn (0,75); ≥ 2 phép tính mạch có số chạy thật (0,75); sơ đồ nguồn + GND chung (0,5); hàm thuần + ≥ 5 test xanh (1,0); kế hoạch đo ≥ 3 điểm có khoảng chấp nhận (0,5)</td><td>3,5</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mọi output dưới đây chép từ lần chạy thật của đúng các tệp trong thư mục <code>chay/emb-1-6-lab/</code>. Lời giải của bạn có thể viết khác miễn kết quả khớp.</p>
<h4>Thử thách 1 — 01b-ohm-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 01b-ohm-loi-giai.c — LỜI GIẢI thử thách 1: bộ kiểm xanh, bảng LED, và cú tràn 16 bit</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t led_current_ua(uint32_t vcc_mv, uint32_t vf_mv, uint32_t r_ohm) {
  if (vcc_mv &lt;= vf_mv) return 0;                       <span class="tok-comment">// không đủ áp: không có dòng, và không để phép trừ "quay vòng" thành số khổng lồ</span>
  return (vcc_mv - vf_mv) * 1000u / r_ohm;             <span class="tok-comment">// mV x 1000 / ohm = µA</span>
}
static uint32_t r_power_uw(uint32_t v_mv, uint32_t i_ua) {
  return (uint32_t)((uint64_t)v_mv * i_ua / 1000u);    <span class="tok-comment">// ép 64 bit trước khi nhân, tích có thể vượt 32 bit</span>
}
static uint32_t r_min_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_max_ua) {
  if (vcc_mv &lt;= vf_mv) return 0;
  uint32_t num = (vcc_mv - vf_mv) * 1000u;
  return (num + i_max_ua - 1u) / i_max_ua;             <span class="tok-comment">// chia làm tròn LÊN: (a + b - 1) / b</span>
}
static int r_overload(uint32_t p_uw, uint32_t rating_mw) { return p_uw &gt; rating_mw * 1000u; }

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1 (lời giải): bộ kiểm tra ==");
  CHECK("LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA)", led_current_ua(5000, 2000, 220), 13636);
  CHECK("LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA)", led_current_ua(3300, 3000, 220), 1363);
  CHECK("Vcc bằng Vf thì không có dòng", led_current_ua(3300, 3300, 220), 0);
  CHECK("Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)", led_current_ua(3000, 3300, 220), 0);
  CHECK("công suất điện trở: 3000 mV, 13636 uA (uW)", r_power_uw(3000, 13636), 40908);
  CHECK("công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit", r_power_uw(12000, 220000), 2640000);
  CHECK("R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm)", r_min_ohm(5000, 2000, 20000), 150);
  CHECK("R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm)", r_min_ohm(3300, 2000, 15000), 87);
  CHECK("0,25 W: 200 mW chưa quá", r_overload(200000, 250), 0);
  CHECK("0,25 W: 2640 mW quá nặng", r_overload(2640000, 250), 1);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Bảng LED: nguồn, loại LED, điện trở -&gt; dòng, công suất trên điện trở ==");
  puts("(ví dụ với giả định: LED đỏ Vf = 2,0 V, LED xanh dương Vf = 3,0 V; ngưỡng khuyên dùng 20 mA, tối đa tuyệt đối 40 mA mỗi chân)");
  struct { const char *led; uint32_t vcc, vf, r; } cs[] = {
    {"đỏ", 5000, 2000, 220}, {"đỏ", 3300, 2000, 220}, {"xanh dương", 5000, 3000, 220},
    {"xanh dương", 3300, 3000, 220}, {"đỏ", 5000, 2000, 22}, {"đỏ", 5000, 2000, 1000}};
  puts("Vf (mV) | Vcc (mV) | R (ohm) | dòng (uA) | P_R (uW) | nhận xét");
  for (int k = 0; k &lt; 6; k++) {
    uint32_t i = led_current_ua(cs[k].vcc, cs[k].vf, cs[k].r);
    uint32_t p = r_power_uw(cs[k].vcc - cs[k].vf, i);
    const char *nx = i &gt; 40000 ? "VƯỢT 40 mA: chân có thể hỏng" : i &gt; 20000 ? "quá 20 mA khuyên dùng" : i &lt; 3000 ? "dòng rất nhỏ, LED mờ" : "ổn";
    printf("%7u | %8u | %7u | %9u | %8u | %s&#92;n", cs[k].vf, cs[k].vcc, cs[k].r, i, p, nx);
  }
  puts("&#92;n== Điện trở nhỏ nhất cho dòng tối đa 15 mA ==");
  printf("5,0 V, LED đỏ     : %u ohm&#92;n", r_min_ohm(5000, 2000, 15000));
  printf("3,3 V, LED đỏ     : %u ohm&#92;n", r_min_ohm(3300, 2000, 15000));
  printf("3,3 V, LED xanh dương: %u ohm&#92;n", r_min_ohm(3300, 3000, 15000));

  puts("&#92;n== Cú tràn 16 bit (int trên Arduino UNO): P (uW) = mV x mA ==");
  uint16_t mv = 12000, ma = 220;
  uint16_t sai = (uint16_t)(mv * ma);
  uint32_t dung = (uint32_t)mv * ma;
  printf("12000 mV x 220 mA: đúng = %u uW, tính bằng 16 bit = %u uW&#92;n", dung, sai);
  return 0;
}</code></pre>

<div class="out">== Thử thách 1 (lời giải): bộ kiểm tra ==
  XANH  LED đỏ 2,0 V, nguồn 5 V, 220 ohm (uA)
  XANH  LED xanh dương 3,0 V, nguồn 3,3 V, 220 ohm (uA)
  XANH  Vcc bằng Vf thì không có dòng
  XANH  Vcc nhỏ hơn Vf thì không có dòng (không được tràn số âm)
  XANH  công suất điện trở: 3000 mV, 13636 uA (uW)
  XANH  công suất lớn: 12000 mV, 220000 uA (uW) — phải ép 32 bit
  XANH  R nhỏ nhất, 5 V, LED 2,0 V, 20 mA (ohm)
  XANH  R nhỏ nhất, 3,3 V, LED 2,0 V, 15 mA, làm tròn lên (ohm)
  XANH  0,25 W: 200 mW chưa quá
  XANH  0,25 W: 2640 mW quá nặng
kết quả: 10/10 xanh, 0 đỏ

== Bảng LED: nguồn, loại LED, điện trở -&gt; dòng, công suất trên điện trở ==
(ví dụ với giả định: LED đỏ Vf = 2,0 V, LED xanh dương Vf = 3,0 V; ngưỡng khuyên dùng 20 mA, tối đa tuyệt đối 40 mA mỗi chân)
Vf (mV) | Vcc (mV) | R (ohm) | dòng (uA) | P_R (uW) | nhận xét
   2000 |     5000 |     220 |     13636 |    40908 | ổn
   2000 |     3300 |     220 |      5909 |     7681 | ổn
   3000 |     5000 |     220 |      9090 |    18180 | ổn
   3000 |     3300 |     220 |      1363 |      408 | dòng rất nhỏ, LED mờ
   2000 |     5000 |      22 |    136363 |   409089 | VƯỢT 40 mA: chân có thể hỏng
   2000 |     5000 |    1000 |      3000 |     9000 | ổn

== Điện trở nhỏ nhất cho dòng tối đa 15 mA ==
5,0 V, LED đỏ     : 200 ohm
3,3 V, LED đỏ     : 87 ohm
3,3 V, LED xanh dương: 20 ohm

== Cú tràn 16 bit (int trên Arduino UNO): P (uW) = mV x mA ==
12000 mV x 220 mA: đúng = 2640000 uW, tính bằng 16 bit = 18560 uW</div>

<p><strong>Cách đọc.</strong> Mười dòng xanh. LED đỏ + 220 Ω ở 5 V cho 13636 µA (khoảng 13,6 mA) và điện trở toả khoảng 41 mW, còn xa mức 250 mW của điện trở 1/4 W. Với LED xanh dương ở 3,3 V chỉ còn 300 mV rơi trên 220 Ω nên dòng khoảng 1,4 mA: mờ, và rất nhạy, vì Vf lệch 0,1 V là dòng đổi một phần ba (300 mV thành 200 mV). Hàng 22 Ω là bài học: dòng 136 mA vượt xa 40 mA tối đa tuyệt đối của chân, và điện trở phải gánh 409 mW, quá định mức 250 mW; chip hỏng trước, điện trở nóng sau. Dòng 15 mA ở 3,3 V với LED đỏ cần ít nhất 87 Ω (chọn trị số có thật, cao hơn một chút). Cuối cùng, cùng phép nhân 12000 mV × 220 mA cho 2.640.000 µW khi tính đủ bit nhưng chỉ 18560 khi cắt 16 bit: sai hơn một trăm lần mà không có lỗi nào được báo.</p>
<h4>Thử thách 2 — 02b-chia-ap-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 02b-chia-ap-loi-giai.c — LỜI GIẢI thử thách 2: bốn hàm + tìm cặp điện trở 5 V -&gt; 3,3 V trong dãy E12</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

static uint32_t par_ohm(uint32_t a, uint32_t b) { return (uint32_t)((uint64_t)a * b / ((uint64_t)a + b)); } <span class="tok-comment">// ép 64 bit: 1M x 1M = 10^12</span>
static uint32_t div_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2) {
  return (uint32_t)((uint64_t)vin_mv * r2 / ((uint64_t)r1 + r2));   <span class="tok-comment">// 5000 x 1.000.000 = 5 tỉ &gt; 4,29 tỉ (giới hạn 32 bit)</span>
}
static uint32_t div_loaded_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2, uint32_t rload) {
  return div_mv(vin_mv, r1, par_ohm(r2, rload));                    <span class="tok-comment">// tải song song với R2</span>
}
static uint32_t batt_mv(uint16_t adc, uint32_t r1, uint32_t r2) {
  uint32_t pin_mv = (uint32_t)adc * 5000u / 1024u;                  <span class="tok-comment">// mV tại chân ADC</span>
  return pin_mv * (r1 + r2) / r2;                                   <span class="tok-comment">// nhân tỉ lệ chia sau cùng</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

<span class="tok-comment">// Dãy E12 (mỗi decade 12 giá trị), nhân với 1k, 10k để có 1k..82k</span>
static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};

int main(void) {
  puts("== Thử thách 2 (lời giải): bộ kiểm tra ==");
  CHECK("song song 1000 // 1000 (ohm)", par_ohm(1000, 1000), 500);
  CHECK("song song 10000 // 10000000 (ohm)", par_ohm(10000, 10000000), 9990);
  CHECK("chia áp 5000 mV, 10k / 10k (mV)", div_mv(5000, 10000, 10000), 2500);
  CHECK("chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV)", div_mv(5000, 1000000, 1000000), 2500);
  CHECK("chia áp 5000 mV, 10k trên / 4k7 dưới (mV)", div_mv(5000, 10000, 4700), 1598);
  CHECK("chia áp có tải 10k, 10k / 10k (mV)", div_loaded_mv(5000, 10000, 10000, 10000), 1666);
  CHECK("tải rất lớn gần như không làm lệch (mV)", div_loaded_mv(5000, 10000, 10000, 10000000), 2498);
  CHECK("đo pin: ADC 785, 10k / 4k7 (mV)", batt_mv(785, 10000, 4700), 11988);
  CHECK("đo pin: ADC 1023, 10k / 4k7 (mV)", batt_mv(1023, 10000, 4700), 15622);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Tìm cặp E12 hạ 5000 mV xuống gần 3300 mV, tổng R từ 10k trở lên ==");
  uint32_t best_a = 0, best_b = 0; long best_err = 1 &lt;&lt; 30;
  for (int da = 0; da &lt; 2; da++) for (int ia = 0; ia &lt; 12; ia++)
    for (int db = 0; db &lt; 2; db++) for (int ib = 0; ib &lt; 12; ib++) {
      uint32_t r1 = E12[ia] * (da ? 1000u : 100u), r2 = E12[ib] * (db ? 1000u : 100u);
      if (r1 + r2 &lt; 10000u) continue;
      long err = labs((long)div_mv(5000, r1, r2) - 3300);
      if (err &lt; best_err) { best_err = err; best_a = r1; best_b = r2; }
    }
  printf("tốt nhất: R1 = %u ohm (trên), R2 = %u ohm (dưới) -&gt; %u mV, lệch %ld mV&#92;n",
         best_a, best_b, div_mv(5000, best_a, best_b), best_err);
  printf("dòng chạy qua cầu chia: %u uA&#92;n", 5000u * 1000u / (best_a + best_b));

  puts("&#92;n== Tải làm lệch điểm giữa của cầu chia vừa tìm được (nguồn 5000 mV) ==");
  puts("tải (ohm)  | áp điểm giữa (mV) | lệch so với không tải (mV)");
  uint32_t loads[] = {0, 1000000, 100000, 10000, 1000};
  uint32_t free_mv = div_mv(5000, best_a, best_b);
  for (int k = 0; k &lt; 5; k++) {
    uint32_t v = loads[k] ? div_loaded_mv(5000, best_a, best_b, loads[k]) : free_mv;
    if (loads[k]) printf("%10u | %17u | %ld&#92;n", loads[k], v, (long)v - (long)free_mv);
    else          printf("%10s | %17u | %d&#92;n", "không tải", v, 0);
  }

  puts("&#92;n== Đo pin 9 V qua cầu 10k / 4k7: so hai thứ tự phép tính (32 bit không dấu) ==");
  puts("ADC | đổi mV trước (ĐÚNG) | nhân hết trước (SAI)");
  uint16_t adcs[] = {392, 589, 785, 1023};
  for (int k = 0; k &lt; 4; k++) {
    uint32_t sai = (uint32_t)adcs[k] * 5000u * (10000u + 4700u) / (1024u * 4700u);
    printf("%3u | %19u | %u&#92;n", adcs[k], batt_mv(adcs[k], 10000, 4700), sai);
  }
  return 0;
}</code></pre>

<div class="out">== Thử thách 2 (lời giải): bộ kiểm tra ==
  XANH  song song 1000 // 1000 (ohm)
  XANH  song song 10000 // 10000000 (ohm)
  XANH  chia áp 5000 mV, 10k / 10k (mV)
  XANH  chia áp 5000 mV, 1M / 1M — tích vượt 32 bit (mV)
  XANH  chia áp 5000 mV, 10k trên / 4k7 dưới (mV)
  XANH  chia áp có tải 10k, 10k / 10k (mV)
  XANH  tải rất lớn gần như không làm lệch (mV)
  XANH  đo pin: ADC 785, 10k / 4k7 (mV)
  XANH  đo pin: ADC 1023, 10k / 4k7 (mV)
kết quả: 9/9 xanh, 0 đỏ

== Tìm cặp E12 hạ 5000 mV xuống gần 3300 mV, tổng R từ 10k trở lên ==
tốt nhất: R1 = 12000 ohm (trên), R2 = 22000 ohm (dưới) -&gt; 3235 mV, lệch 65 mV
dòng chạy qua cầu chia: 147 uA

== Tải làm lệch điểm giữa của cầu chia vừa tìm được (nguồn 5000 mV) ==
tải (ohm)  | áp điểm giữa (mV) | lệch so với không tải (mV)
không tải |              3235 | 0
   1000000 |              3210 | -25
    100000 |              3002 | -233
     10000 |              1821 | -1414
      1000 |               368 | -2867

== Đo pin 9 V qua cầu 10k / 4k7: so hai thứ tự phép tính (32 bit không dấu) ==
ADC | đổi mV trước (ĐÚNG) | nhân hết trước (SAI)
392 |                5986 | 632
589 |                8992 | 71
785 |               11988 | 387
1023 |               15622 | 452</div>

<p><strong>Cách đọc.</strong> Chín dòng xanh. Trong dãy giá trị chuẩn E12 (bài 2.1 sẽ dạy kỹ), cặp tốt nhất cho 5 V xuống gần 3,3 V với tổng R từ 10 kΩ trở lên là 12 kΩ trên, 22 kΩ dưới: ra 3235 mV, thấp hơn 3300 mV là 65 mV, dòng chạy qua cầu 147 µA. Bảng tải cho thấy quy luật của bài 1.3: tải 1 MΩ chỉ làm lệch 25 mV; tải 100 kΩ lệch 233 mV; tải 10 kΩ kéo điểm giữa từ 3235 xuống 1821 mV; tải 1 kΩ còn 368 mV. Tải càng nhỏ so với R2 thì điểm giữa càng sụp, nên cầu chia áp chỉ để <em>đo</em> hoặc nuôi tải rất nhẹ. Bảng đo pin cho thấy hai cách tính cùng một công thức mà đáp án khác hẳn: ADC 785 cho 11988 mV khi đổi mV trước, còn "nhân hết trước" cho 387 vì tích <code>785 × 5000 × 14700</code> tràn 32 bit.</p>
<h4>Thử thách 3 — 03b-nguon-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 03b-nguon-loi-giai.c — LỜI GIẢI thử thách 3: ngân sách điện — dòng trung bình, thời gian chạy, nhiệt, sụt áp</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

static uint32_t avg_ua(uint32_t on_ua, uint32_t on_ms, uint32_t sleep_ua, uint32_t sleep_ms) {
  uint64_t tong = (uint64_t)on_ua * on_ms + (uint64_t)sleep_ua * sleep_ms;   <span class="tok-comment">// µA x ms = nC (đơn vị điện tích)</span>
  return (uint32_t)(tong / ((uint64_t)on_ms + sleep_ms));
}
static uint32_t runtime_h(uint32_t mah, uint32_t usable_pct, uint32_t avg_ua_) {
  return (uint32_t)((uint64_t)mah * usable_pct / 100u * 1000u / avg_ua_);   <span class="tok-comment">// mAh x 1000 = µAh; µAh / µA = giờ</span>
}
static uint32_t ldo_heat_mw(uint32_t vin_mv, uint32_t vout_mv, uint32_t i_ma) {
  if (vin_mv &lt;= vout_mv) return 0;
  return (vin_mv - vout_mv) * i_ma / 1000u;
}
static uint32_t sag_mv(uint32_t voc_mv, uint32_t rint_mohm, uint32_t i_ma) {
  uint32_t drop_mv = rint_mohm * i_ma / 1000u;          <span class="tok-comment">// mΩ x mA = µV; /1000 = mV</span>
  return drop_mv &gt;= voc_mv ? 0 : voc_mv - drop_mv;      <span class="tok-comment">// không để số không dấu "quay vòng"</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 3 (lời giải): bộ kiểm tra ==");
  CHECK("luôn bật 20000 uA (uA)", avg_ua(20000, 1000, 20000, 0), 20000);
  CHECK("bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA)", avg_ua(20000, 100, 10, 9900), 209);
  CHECK("trọng số theo thời gian: 50/50 (uA)", avg_ua(1000, 500, 0, 500), 500);
  CHECK("2000 mAh dùng 80%, tải 20000 uA (giờ)", runtime_h(2000, 80, 20000), 80);
  CHECK("2000 mAh dùng 80%, tải 209 uA (giờ)", runtime_h(2000, 80, 209), 7655);
  CHECK("LDO 9 V -&gt; 5 V, 100 mA (mW)", ldo_heat_mw(9000, 5000, 100), 400);
  CHECK("LDO 5 V -&gt; 3,3 V, 50 mA (mW)", ldo_heat_mw(5000, 3300, 50), 85);
  CHECK("pin 9000 mV, trong 2000 mohm, tải 100 mA (mV)", sag_mv(9000, 2000, 100), 8800);
  CHECK("pin yếu: trong lớn, tải nặng không để âm (mV)", sag_mv(3000, 5000, 1000), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Thời gian chạy theo cách dùng (ví dụ với giả định: pin 2000 mAh dùng được 80%, tải bật 20 mA) ==");
  puts("cách dùng                               | dòng TB (uA) | chạy được (giờ) | (ngày)");
  struct { const char *ten; uint32_t on_ms, sleep_ms, sleep_ua; } cs[] = {
    {"luôn bật (không ngủ)", 1000, 0, 0},
    {"bật 100 ms mỗi 10 s, ngủ 10 uA", 100, 9900, 10},
    {"bật 100 ms mỗi 60 s, ngủ 10 uA", 100, 59900, 10},
    {"bật 100 ms mỗi 10 s, ngủ 5000 uA (quên tắt LED)", 100, 9900, 5000}};
  for (int k = 0; k &lt; 4; k++) {
    uint32_t a = avg_ua(20000, cs[k].on_ms, cs[k].sleep_ua, cs[k].sleep_ms);
    uint32_t h = runtime_h(2000, 80, a);
    printf("%-47s | %12u | %15u | %u&#92;n", cs[k].ten, a, h, h / 24);
  }

  puts("&#92;n== Ổn áp tuyến tính đốt thành nhiệt: (Vào - Ra) x I ==");
  puts("Vào (mV) | Ra (mV) | tải (mA) | nhiệt (mW) | công suất cấp cho tải (mW) | phần bị đốt (%)");
  struct { uint32_t vin, vout, i; } ls[] = {{9000, 5000, 100}, {12000, 5000, 500}, {5000, 3300, 50}, {4200, 3300, 100}};
  for (int k = 0; k &lt; 4; k++) {
    uint32_t heat = ldo_heat_mw(ls[k].vin, ls[k].vout, ls[k].i);
    uint32_t tai = ls[k].vout * ls[k].i / 1000u;
    printf("%8u | %7u | %8u | %10u | %26u | %u&#92;n", ls[k].vin, ls[k].vout, ls[k].i, heat, tai, heat * 100u / (heat + tai));
  }

  puts("&#92;n== Pin 9 V có điện trở trong 2000 mohm (giả định) khi tải tăng ==");
  puts("tải (mA) | áp trên cực (mV)");
  uint32_t loads[] = {0, 20, 100, 300, 500};
  for (int k = 0; k &lt; 5; k++) printf("%8u | %u&#92;n", loads[k], sag_mv(9000, 2000, loads[k]));
  return 0;
}</code></pre>

<div class="out">== Thử thách 3 (lời giải): bộ kiểm tra ==
  XANH  luôn bật 20000 uA (uA)
  XANH  bật 20000 uA trong 100 ms, ngủ 10 uA trong 9900 ms (uA)
  XANH  trọng số theo thời gian: 50/50 (uA)
  XANH  2000 mAh dùng 80%, tải 20000 uA (giờ)
  XANH  2000 mAh dùng 80%, tải 209 uA (giờ)
  XANH  LDO 9 V -&gt; 5 V, 100 mA (mW)
  XANH  LDO 5 V -&gt; 3,3 V, 50 mA (mW)
  XANH  pin 9000 mV, trong 2000 mohm, tải 100 mA (mV)
  XANH  pin yếu: trong lớn, tải nặng không để âm (mV)
kết quả: 9/9 xanh, 0 đỏ

== Thời gian chạy theo cách dùng (ví dụ với giả định: pin 2000 mAh dùng được 80%, tải bật 20 mA) ==
cách dùng                               | dòng TB (uA) | chạy được (giờ) | (ngày)
luôn bật (không ngủ)                      |        20000 |              80 | 3
bật 100 ms mỗi 10 s, ngủ 10 uA            |          209 |            7655 | 318
bật 100 ms mỗi 60 s, ngủ 10 uA            |           43 |           37209 | 1550
bật 100 ms mỗi 10 s, ngủ 5000 uA (quên tắt LED) |         5150 |             310 | 12

== Ổn áp tuyến tính đốt thành nhiệt: (Vào - Ra) x I ==
Vào (mV) | Ra (mV) | tải (mA) | nhiệt (mW) | công suất cấp cho tải (mW) | phần bị đốt (%)
    9000 |    5000 |      100 |        400 |                        500 | 44
   12000 |    5000 |      500 |       3500 |                       2500 | 58
    5000 |    3300 |       50 |         85 |                        165 | 34
    4200 |    3300 |      100 |         90 |                        330 | 21

== Pin 9 V có điện trở trong 2000 mohm (giả định) khi tải tăng ==
tải (mA) | áp trên cực (mV)
       0 | 9000
      20 | 8960
     100 | 8800
     300 | 8400
     500 | 8000</div>

<p><strong>Cách đọc.</strong> Chín dòng xanh. Số liệu trong bảng là <em>ví dụ với giả định</em> pin 2000 mAh dùng được 80% và tải bật 20 mA, đã bỏ qua tự xả của pin, nên đừng coi "1550 ngày" là dự báo thật; điều cần nhìn là tỉ lệ. Luôn bật cho 80 giờ; chỉ thức 100 ms mỗi 10 s và ngủ 10 µA cho 7655 giờ (khoảng 318 ngày); thức thưa hơn, mỗi 60 s, còn lâu hơn; nhưng chỉ cần quên một thứ ăn 5000 µA lúc ngủ thì dòng trung bình nhảy lên 5150 µA và thời gian rơi xuống 310 giờ. Ổn áp tuyến tính đốt <code>(Vào − Ra) × I</code>: 9 V xuống 5 V ở 100 mA toả 400 mW, tức 44% công suất lấy từ nguồn biến thành nhiệt; 12 V xuống 5 V ở 500 mA toả 3500 mW, chỗ này phải dùng buck hoặc tản nhiệt. Pin 9 V với điện trở trong giả định 2 Ω tụt từ 9000 xuống 8000 mV ở tải 500 mA.</p>
<h4>Thử thách 4 — 04b-tham-tu-loi-giai.c</h4>

<pre><code class="language-c"><span class="tok-comment">// 04b-tham-tu-loi-giai.c — LỜI GIẢI thử thách 4: chẩn đoán từ HAI số đo, và vôn kế làm lệch mạch trở cao</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef enum { LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO, LOI_KHONG_RO } Loi;
static const char *TEN[] = {"mạch tốt", "R1 chập (ngắn mạch)", "R2 chập (ngắn mạch)", "R1 đứt (hở)", "R2 đứt (hở)", "không rõ"};

#define VIN_MV 5000.0
#define RV_OHM 10000000.0     <span class="tok-comment">// nội trở vôn kế (giả định)</span>
#define OPEN_OHM 1e12
#define SHORT_OHM 0.001
static void world(Loi l, double r1, double r2, uint32_t *mid_mv, uint32_t *i_ua) {
  if (l == LOI_R1_NGAN) r1 = SHORT_OHM;
  if (l == LOI_R2_NGAN) r2 = SHORT_OHM;
  if (l == LOI_R1_HO)   r1 = OPEN_OHM;
  if (l == LOI_R2_HO)   r2 = OPEN_OHM;
  double r2m = r2 * RV_OHM / (r2 + RV_OHM);
  double v = VIN_MV * r2m / (r1 + r2m);
  *mid_mv = (uint32_t)(v + 0.5);
  *i_ua = (uint32_t)(VIN_MV / (r1 + r2m) * 1000.0 + 0.5);
}

<span class="tok-comment">// Áp điểm giữa chia làm ba vùng (thấp / giữa / cao) và dòng chia làm ba vùng (không / bình thường / lớn).</span>
<span class="tok-comment">// Bình thường: 5000 mV / 20 kohm = 250 µA; vùng "bình thường" rộng 100..400 µA để chịu sai số điện trở.</span>
static Loi chan_doan(uint32_t mid_mv, uint32_t i_ua) {
  int ap_thap = mid_mv &lt; 500, ap_cao = mid_mv &gt; 4500;
  int dong_khong = i_ua &lt; 50, dong_lon = i_ua &gt; 400;
  if (ap_thap &amp;&amp; dong_khong) return LOI_R1_HO;     <span class="tok-comment">// không có đường cho dòng đi vào điểm giữa</span>
  if (ap_thap &amp;&amp; dong_lon)   return LOI_R2_NGAN;   <span class="tok-comment">// điểm giữa bị nối thẳng xuống GND</span>
  if (ap_cao &amp;&amp; dong_khong)  return LOI_R2_HO;     <span class="tok-comment">// không có đường xuống GND, điểm giữa lên tới nguồn</span>
  if (ap_cao &amp;&amp; dong_lon)    return LOI_R1_NGAN;   <span class="tok-comment">// R1 như một sợi dây: điểm giữa bằng nguồn, dòng bị R2 quyết định</span>
  if (!ap_thap &amp;&amp; !ap_cao &amp;&amp; !dong_khong &amp;&amp; !dong_lon) return LOI_KHONG;
  return LOI_KHONG_RO;
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; Loi g_ = (got), w_ = (want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được &#92;"%s&#92;", cần &#92;"%s&#92;"&#92;n", name, TEN[g_], TEN[w_]); } } while (0)

int main(void) {
  puts("== Thử thách 4 (lời giải): bộ kiểm tra ==");
  const Loi dsl[] = {LOI_KHONG, LOI_R1_NGAN, LOI_R2_NGAN, LOI_R1_HO, LOI_R2_HO};
  for (int k = 0; k &lt; 5; k++) {
    uint32_t mid, i; world(dsl[k], 10000, 10000, &amp;mid, &amp;i);
    char ten[80]; snprintf(ten, sizeof ten, "%s (đo được %u mV, %u uA)", TEN[dsl[k]], mid, i);
    CHECK(ten, chan_doan(mid, i), dsl[k]);
  }
  uint32_t mid, i; world(LOI_KHONG, 10500, 9500, &amp;mid, &amp;i);
  char ten[80]; snprintf(ten, sizeof ten, "sai số 5%% hai điện trở vẫn là mạch tốt (%u mV, %u uA)", mid, i);
  CHECK(ten, chan_doan(mid, i), LOI_KHONG);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);

  puts("&#92;n== Vì sao CHỈ đo áp là chưa đủ: bốn lỗi mà áp chỉ rơi vào hai vùng (gần 0 hoặc gần 5000 mV) ==");
  puts("lỗi                  | áp điểm giữa (mV) | dòng (uA)");
  for (int k = 1; k &lt;= 4; k++) { uint32_t m, c; world((Loi)k, 10000, 10000, &amp;m, &amp;c); printf("%-20s | %17u | %u&#92;n", TEN[k], m, c); }

  puts("&#92;n== Vôn kế 10 Mohm làm lệch mạch trở cao: cầu chia R / R, nguồn 5000 mV ==");
  puts("R mỗi điện trở (ohm) | áp thật (mV) | đồng hồ đọc (mV) | đọc thấp hơn (mV)");
  double rs[] = {10000, 100000, 1000000, 10000000};
  for (int k = 0; k &lt; 4; k++) {
    double that = VIN_MV * 0.5;
    double r2m = rs[k] * RV_OHM / (rs[k] + RV_OHM);
    double doc = VIN_MV * r2m / (rs[k] + r2m);
    printf("%20.0f | %12.0f | %16.0f | %.0f&#92;n", rs[k], that, doc, that - doc);
  }
  return 0;
}</code></pre>

<div class="out">== Thử thách 4 (lời giải): bộ kiểm tra ==
  XANH  mạch tốt (đo được 2499 mV, 250 uA)
  XANH  R1 chập (ngắn mạch) (đo được 5000 mV, 500 uA)
  XANH  R2 chập (ngắn mạch) (đo được 0 mV, 500 uA)
  XANH  R1 đứt (hở) (đo được 0 mV, 0 uA)
  XANH  R2 đứt (hở) (đo được 4995 mV, 0 uA)
  XANH  sai số 5% hai điện trở vẫn là mạch tốt (2374 mV, 250 uA)
kết quả: 6/6 xanh, 0 đỏ

== Vì sao CHỈ đo áp là chưa đủ: bốn lỗi mà áp chỉ rơi vào hai vùng (gần 0 hoặc gần 5000 mV) ==
lỗi                  | áp điểm giữa (mV) | dòng (uA)
R1 chập (ngắn mạch) |              5000 | 500
R2 chập (ngắn mạch) |                 0 | 500
R1 đứt (hở)     |                 0 | 0
R2 đứt (hở)     |              4995 | 0

== Vôn kế 10 Mohm làm lệch mạch trở cao: cầu chia R / R, nguồn 5000 mV ==
R mỗi điện trở (ohm) | áp thật (mV) | đồng hồ đọc (mV) | đọc thấp hơn (mV)
               10000 |         2500 |             2499 | 1
              100000 |         2500 |             2488 | 12
             1000000 |         2500 |             2381 | 119
            10000000 |         2500 |             1667 | 833</div>

<p><strong>Cách đọc.</strong> Sáu dòng xanh, kể cả ca "sai số 5% hai điện trở vẫn là mạch tốt" (điện trở 10,5 kΩ và 9,5 kΩ cho 2374 mV và 250 µA: cả hai nằm trong vùng bình thường, nên hàm không báo động nhầm). Bảng giữa cho thấy bốn lỗi chỉ cho hai mức áp, gần 0 hoặc gần 5000 mV; chính cột dòng (500, 500, 0, 0 µA) tách chúng ra, tức là <em>điện áp một mình không đủ</em>. Bảng cuối là bài học về dụng cụ đo: với R = 10 kΩ đồng hồ 10 MΩ đọc thấp hơn 1 mV, nhưng với R = 1 MΩ đã thấp hơn 119 mV, và với R = 10 MΩ đồng hồ đọc 1667 mV thay vì 2500 mV. Khi đo mạch trở cao, đồng hồ trở thành một phần của mạch (bài 1.5 mục 1).</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ul>
<li><strong>Dải sai số.</strong> Viết <code>mid_range_mv</code> cho thử thách 2 (xem tệp <code>05-chau-cay.c</code> bên dưới): với điện trở ±1% và ±5%, điểm giữa nằm trong khoảng nào? Điện trở nào đáng tiền nhất để nâng cấp?</li>
<li><strong>LDO hay buck.</strong> Thêm hàm <code>buck_heat_mw(vin, vout, i, hieu_suat_pct)</code> với hiệu suất bạn chọn làm tham số (ghi rõ là giả định) và so với <code>ldo_heat_mw</code> ở 9 V → 5 V, 100 mA.</li>
<li><strong>Mất mass.</strong> Thêm lỗi thứ sáu cho thử thách 4: dây GND của cả cầu chia bị đứt, vôn kế vẫn nối với GND của đồng hồ. Hai số đo trông thế nào, và cần đo thêm gì?</li>
<li><strong>Sang Arduino.</strong> Dán <code>batt_mv</code> và ngưỡng trễ vào Wokwi (mục 🔌 Thử A) rồi so với kết quả máy tính ở từng giá trị núm xoay.</li>
</ul>

<h3>🛠 Mốc dự án 1 — Ngân sách điện của đề tài bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 1 vào <strong>đề tài bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong> và đã lập hồ sơ ở Mốc dự án 0 (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-4-lab">0.4</a>). Nếu bạn chưa đăng ký, hãy chọn ngay một trong mười đề tài hoặc tự đặt. Đề tài tự chọn làm theo các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Ngân sách dòng</strong> trong <code>docs/ngan-sach-dong.md</code>: bảng mọi linh kiện ăn điện (tên, điện áp, dòng điển hình, <strong>dòng đỉnh</strong>, nguồn của số liệu: tên datasheet hoặc ghi rõ "giả định"), cộng dòng đỉnh theo <em>từng đường nguồn</em> và so với giới hạn (ví dụ cổng USB 500 mA hay nguồn riêng). <strong>Đừng quên các mạch hút dòng LIÊN TỤC dù không "làm việc"</strong>: ví dụ cầu chia đo pin 10k/4k7 trên pin 9 V hút 9000 ÷ 14700 ≈ <strong>612 µA</strong> suốt ngày đêm, hơn gấp đôi dòng trung bình 209 µA ở thử thách 3 và gấp hàng chục lần dòng ngủ 10 µA, tức là mạch đo pin tự rút cạn pin. Ghi nó thành một hàng riêng trong bảng ("cầu chia đo pin: ~0,6 mA, liên tục"), tính bằng <code>Vpin ÷ (R1 + R2)</code> (hàm <code>divider_leak_ua</code> trong <code>05-chau-cay.c</code>). Hai cách xử lý: (a) dùng R lớn hơn, ví dụ 100k/47k cùng tỉ lệ chỉ hút ≈ 61 µA, nhưng ADC của ATmega328P muốn trở kháng nguồn ≲ 10 kΩ nên phải thêm tụ cỡ 100 nF ở chân ADC và đọc chậm lại, và đừng tăng quá vài trăm kΩ; (b) đóng ngắt cầu chia bằng MOSFET hoặc một chân GPIO chỉ trong lúc đo, thời gian còn lại dòng rò gần 0.</li>
<li><strong>Tính mạch</strong> trong <code>docs/tinh-toan-mach.md</code>: ít nhất <strong>hai phép tính</strong> (ví dụ điện trở LED chọn trị số chuẩn; cầu chia áp hạ mức hoặc đo pin kèm dải sai số ±1%) do chương trình của bạn in ra; dán output thật.</li>
<li><strong>Sơ đồ nguồn</strong> trong <code>docs/so-do-nguon.md</code>: nguồn nào → ổn áp (nếu có, kèm nhiệt toả <code>(Vào − Ra) × I</code>) → tải nào; <strong>GND chung</strong> giữa các đường; tải công suất (động cơ, bơm, servo, dải LED) có nguồn riêng và không nối thẳng vào chân vi điều khiển.</li>
<li><strong>Hàm thuần + kiểm thử</strong>: <code>firmware/power.c</code> chứa các hàm tính (tổng dòng, giờ chạy pin hoặc điện áp pin, ngưỡng cảnh báo có trễ…) và <code>test_power.c</code> có <strong>ít nhất 5 test</strong> chạy xanh; dán output vào <code>docs/ket-qua-kiem-thu.txt</code>.</li>
<li><strong>Kế hoạch đo</strong> trong <code>docs/ke-hoach-do.md</code>: ít nhất <strong>3 điểm đo</strong> (nguồn, điểm giữa cầu chia, điện áp trên một điện trở…): đo gì, thang đồng hồ, <strong>giá trị mong đợi và khoảng chấp nhận</strong> (từ chương trình), và nếu lệch thì nghi ngờ gì trước.</li>
<li><strong>Chạy trên mô phỏng:</strong> dán một hàm vào sketch Wokwi (hoặc dựng cầu chia trên Falstad) và đối chiếu một con số với chương trình máy tính; lưu ảnh chụp hoặc sketch vào repo.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Thêm một kịch bản xấu nhất: tải khởi động đồng thời, pin yếu, điện trở lệch ±5%; cho biết ngân sách còn đúng không.</li><li>Ghi vào <code>docs/ngan-sach-dong.md</code> một bảng "việc cần làm nếu dòng vượt giới hạn": nguồn riêng, giảm tải, hay đổi linh kiện.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở Mốc 1</th><th>Chip gợi ý để cân nhắc</th></tr></thead><tbody><tr><td>Đèn giao thông thông minh</td><td>Tính R cho từng màu LED (Vf mỗi màu khác nhau) và tổng dòng đỉnh nếu bật nhiều đèn cùng lúc; ghi dòng tối đa mỗi chân và tổng của board.</td><td>Arduino UNO</td></tr><tr><td>Thang máy mini</td><td>Động cơ hoặc servo có nguồn riêng, GND chung với board; ghi dòng khởi động của động cơ; kế hoạch đo điện áp nguồn khi động cơ chạy.</td><td>Arduino UNO hoặc STM32</td></tr><tr><td>Khoá cửa mã + thẻ</td><td>Chốt khoá (servo/chốt điện) nguồn riêng; mạch cách ly cho cuộn; ngân sách pin dự phòng khi mất điện (dòng chờ trung bình).</td><td>ESP32 / UNO</td></tr><tr><td>Trạm thời tiết / chất lượng không khí</td><td>Dòng trung bình theo chu kỳ đo–ngủ và số giờ chạy pin bằng đúng hàm của thử thách 3; thêm đường đo pin bằng cầu chia.</td><td>ESP32</td></tr><tr><td>Nhà thông minh</td><td>Ngân sách cuộn relay module và cách ly; hạ mức tín hiệu 5 V xuống 3,3 V bằng cầu chia nếu cần; tải 220 V CHỈ mô phỏng hoặc dùng người hướng dẫn.</td><td>ESP32</td></tr><tr><td>Xe dò line</td><td>Hai động cơ trên nguồn pin riêng; tính pin sụt khi cả hai khởi động (hàm <code>sag_mv</code>); cảm biến hồng ngoại ăn bao nhiêu mA.</td><td>Arduino UNO hoặc STM32</td></tr><tr><td>Xe tránh vật cản</td><td>Như xe dò line, thêm kiểm tra mức logic của chân echo cảm biến siêu âm (đọc datasheet; nhiều module ra 5 V) khi board là 3,3 V.</td><td>Arduino UNO</td></tr><tr><td>Robot hai bánh tự cân bằng <em>(khó — cắt nhỏ)</em></td><td>Chỉ làm ngân sách: dòng đỉnh hai động cơ, pin sụt có làm board khởi động lại không (ngưỡng sụt nguồn của chip), tụ lọc dự kiến.</td><td>STM32 hoặc ESP32</td></tr><tr><td>Ô tô tự lái mini có camera <em>(khó — cắt nhỏ)</em></td><td>Máy tính nhúng (Raspberry Pi) và mạch điều khiển động cơ ăn nguồn RIÊNG; ngân sách dòng của từng đường; ghi nguồn nào cấp cho bộ phận nào.</td><td>Raspberry Pi + một MCU</td></tr><tr><td>Đội thiết bị IoT có OTA</td><td>Dòng trung bình theo chu kỳ báo cáo; dòng đỉnh lúc Wi-Fi truyền và lúc nạp bản cập nhật; giờ chạy pin.</td><td>ESP32</td></tr><tr><td>Tự chọn</td><td>Liệt kê mọi linh kiện ăn điện của đề tài, mỗi cái một dòng dòng đỉnh/dòng trung bình, rồi làm đúng các yêu cầu chung.</td><td>Theo bảng tiêu chí của bạn</td></tr></tbody></table>
<div class="callout danger"><p><strong>⚠ Điện 220 V, pin lithium, tĩnh điện, tải công suất.</strong> Điện lưới 220 V có thể gây chết người: Mốc 1 chỉ cần tính toán và mô phỏng; đóng cắt tải lưới chỉ dùng module relay cách ly <strong>có người có chuyên môn hướng dẫn</strong>, không tự đấu dây vào ổ cắm. Pin LiPo/Li-ion: không đoản mạch, không dùng pin phồng, sạc đúng mạch. Chạm mass trước khi cầm bo mạch trần. Không bao giờ nối thẳng động cơ, bơm hay cuộn relay vào chân vi điều khiển: cần mạch lái và diode dập xung (bài 2.3, 9.4).</p></div>

<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Chậu cây tưới tự động”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách gợi ý: nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Chương trình dưới đây đã chạy THẬT; output dán nguyên văn. Mọi số về linh kiện (50 mA của board, 15 mA cảm biến, 800 mA bơm lúc khởi động, giới hạn 500 mA của USB) là <strong>giả định để tập tính</strong>; đề tài của bạn phải thay bằng số trong datasheet.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Liệt kê tải và đường nguồn</div><div class="lz-nsub">Board, LED trạng thái, cảm biến độ ẩm đất, bơm mini; hai phương án: bơm chung USB (A) hay có nguồn riêng (B).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cộng dòng đỉnh từng đường</div><div class="lz-nsub">Phương án A cộng ra 879 mA: vượt 500 mA. Phương án B tách bơm ra đường riêng: đường USB chỉ 79 mA.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tính mạch</div><div class="lz-nsub">Điện trở LED (200 Ω nhỏ nhất, chọn 220 Ω chuẩn E12) và cầu chia 10k / 4k7 đo pin 9 V kèm dải ±1%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hàm thuần + kiểm thử</div><div class="lz-nsub">Cộng dòng, làm tròn E12, đổi ADC sang mV, cảnh báo pin yếu có ngưỡng trễ; 10 test.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kế hoạch đo và mô phỏng</div><div class="lz-nsub">Điểm giữa cầu chia phải ở 2838..2916 mV khi pin đúng 9000 mV; dán hàm vào Wokwi.</div></div></div>
</div>

<pre><code class="language-c"><span class="tok-comment">// 05-chau-cay.c — MỐC DỰ ÁN 1, đề tài MẪU "Chậu cây tưới tự động" (cố ý không nằm trong 10 đề tài gợi ý)</span>
<span class="tok-comment">// Ngân sách điện nằm trong các hàm THUẦN (không đụng chân phần cứng); cùng mã dán được vào sketch Wokwi.</span>
<span class="tok-comment">// Mọi con số linh kiện là GIẢ ĐỊNH để tập tính — thay bằng số trong datasheet của linh kiện bạn chọn.</span>
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct { const char *name; uint32_t qty; uint32_t peak_ma; int rail; } Load;   <span class="tok-comment">// rail 0 = cổng USB của board, 1 = nguồn riêng cho bơm</span>

<span class="tok-comment">// Tổng dòng ĐỈNH của một đường nguồn (mA).</span>
static uint32_t rail_peak_ma(const Load *l, int n, int rail) {
  uint32_t sum = 0;
  for (int i = 0; i &lt; n; i++) if (l[i].rail == rail) sum += l[i].qty * l[i].peak_ma;
  return sum;
}
<span class="tok-comment">// Điện trở LED: nhỏ nhất theo dòng tối đa, rồi LÀM TRÒN LÊN tới trị số có trong dãy E12.</span>
static uint32_t r_min_ohm(uint32_t vcc_mv, uint32_t vf_mv, uint32_t i_max_ua) {
  if (vcc_mv &lt;= vf_mv) return 0;
  return ((vcc_mv - vf_mv) * 1000u + i_max_ua - 1u) / i_max_ua;
}
static uint32_t e12_ceil(uint32_t r_ohm) {
  static const uint32_t E12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  for (uint32_t mul = 1; mul &lt;= 1000000u; mul *= 10)
    for (int i = 0; i &lt; 12; i++) if (E12[i] * mul &gt;= r_ohm) return E12[i] * mul;
  return 0;
}
<span class="tok-comment">// Pin yếu có ngưỡng TRỄ: tụt dưới 7000 mV thì báo, phải lên trên 7400 mV mới tắt báo.</span>
#define LOW_ENTER_MV 7000u
#define LOW_EXIT_MV  7400u
static int batt_low_update(int low, uint32_t mv) {
  if (!low &amp;&amp; mv &lt; LOW_ENTER_MV) return 1;
  if (low &amp;&amp; mv &gt; LOW_EXIT_MV) return 0;
  return low;
}
static uint32_t batt_mv(uint16_t adc, uint32_t r1, uint32_t r2) {
  uint32_t pin_mv = (uint32_t)adc * 5000u / 1024u;
  return pin_mv * (r1 + r2) / r2;
}
<span class="tok-comment">// Dòng cầu chia hút LIÊN TỤC từ pin (uA) = Vpin / (R1 + R2).</span>
static uint32_t divider_leak_ua(uint32_t vbat_mv, uint32_t r1, uint32_t r2) {
  return vbat_mv * 1000u / (r1 + r2);   <span class="tok-comment">// mV / ohm = mA, nhân 1000 ra uA</span>
}
<span class="tok-comment">// Áp điểm giữa cầu chia khi cả hai điện trở lệch tối đa +-pct % (trả về nhỏ nhất và lớn nhất, đơn vị mV).</span>
static void mid_range_mv(uint32_t vin_mv, uint32_t r1, uint32_t r2, uint32_t pct, uint32_t *lo, uint32_t *hi) {
  uint64_t a_lo = (uint64_t)r1 * (100 - pct), a_hi = (uint64_t)r1 * (100 + pct);
  uint64_t b_lo = (uint64_t)r2 * (100 - pct), b_hi = (uint64_t)r2 * (100 + pct);
  *lo = (uint32_t)(vin_mv * b_lo / (a_hi + b_lo));   <span class="tok-comment">// R1 lớn nhất + R2 nhỏ nhất</span>
  *hi = (uint32_t)(vin_mv * b_hi / (a_lo + b_hi));   <span class="tok-comment">// R1 nhỏ nhất + R2 lớn nhất</span>
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Mốc dự án 1 — đề tài mẫu &#92;"Chậu cây tưới tự động&#92;": ngân sách điện ==");
  puts("Thẻ đề tài: cảm biến độ ẩm đất + bơm nước mini; tưới khi đất khô; báo đèn khi pin hộp điều khiển yếu.");
  Load pump_usb[] = {{"board UNO", 1, 50, 0}, {"LED trạng thái", 1, 14, 0}, {"cảm biến độ ẩm đất", 1, 15, 0}, {"bơm mini lúc khởi động", 1, 800, 0}};
  Load pump_own[] = {{"board UNO", 1, 50, 0}, {"LED trạng thái", 1, 14, 0}, {"cảm biến độ ẩm đất", 1, 15, 0}, {"bơm mini lúc khởi động", 1, 800, 1}};
  puts("&#92;n-- Phương án A: bơm cắm chung cổng USB 500 mA (GIẢ ĐỊNH) --");
  for (int i = 0; i &lt; 4; i++) printf("  %s: %u mA (đường %d)&#92;n", pump_usb[i].name, pump_usb[i].qty * pump_usb[i].peak_ma, pump_usb[i].rail);
  printf("  tổng đỉnh đường USB = %u mA, giới hạn 500 mA -&gt; %s&#92;n", rail_peak_ma(pump_usb, 4, 0), rail_peak_ma(pump_usb, 4, 0) &lt;= 500 ? "đủ" : "VƯỢT");
  puts("-- Phương án B: bơm có nguồn riêng, hai đường chung GND --");
  printf("  đường USB (board + LED + cảm biến) = %u mA, giới hạn 500 mA -&gt; %s&#92;n", rail_peak_ma(pump_own, 4, 0), rail_peak_ma(pump_own, 4, 0) &lt;= 500 ? "đủ" : "VƯỢT");
  printf("  đường bơm = %u mA, nguồn riêng phải chịu được mức này (adapter đủ dòng, dư)&#92;n", rail_peak_ma(pump_own, 4, 1));

  puts("&#92;n== Điện trở LED trạng thái: 5 V, LED đỏ Vf 2,0 V, dòng tối đa 15 mA ==");
  uint32_t rmin = r_min_ohm(5000, 2000, 15000), rchon = e12_ceil(rmin);
  printf("R nhỏ nhất = %u ohm, chọn trị số E12 kế tiếp = %u ohm, dòng thật = %u uA&#92;n", rmin, rchon, (5000u - 2000u) * 1000u / rchon);

  puts("&#92;n== Cầu chia đo pin 9 V: R1 = 10000 ohm, R2 = 4700 ohm, điện trở sai số 1% ==");
  uint32_t lo, hi; mid_range_mv(9000, 10000, 4700, 1, &amp;lo, &amp;hi);
  printf("khi pin đúng 9000 mV, điểm giữa phải nằm trong %u..%u mV (đồng hồ vạn năng, thang 20 V DC)&#92;n", lo, hi);
  puts("-- Cầu chia này tự hút pin liên tục (một hàng của bảng ngân sách!) --");
  printf("  10k + 4k7 : pin 9000 mV hút %u uA liên tục (dòng trung bình ở thử thách 3 chỉ 209 uA, dòng ngủ 10 uA)&#92;n", divider_leak_ua(9000, 10000, 4700));
  printf("  100k + 47k: cùng tỉ lệ chia, hút %u uA (nhưng cần tụ 100 nF ở chân ADC vì trở kháng nguồn cao)&#92;n", divider_leak_ua(9000, 100000, 47000));
  puts("ADC | pin tính được (mV) | trạng thái pin (bắt đầu từ &#92;"ổn&#92;")");
  uint16_t adcs[] = {620, 560, 520, 480, 440, 470, 500, 520, 560};
  int low = 0;
  for (int k = 0; k &lt; 9; k++) {
    uint32_t mv = batt_mv(adcs[k], 10000, 4700);
    low = batt_low_update(low, mv);
    printf("%3u | %18u | %s&#92;n", adcs[k], mv, low ? "PIN YẾU (đèn báo bật)" : "ổn");
  }

  puts("&#92;n== Kiểm thử ==");
  CHECK("tổng dòng đỉnh đường USB, phương án A (mA)", rail_peak_ma(pump_usb, 4, 0), 879);
  CHECK("tổng dòng đỉnh đường USB, phương án B (mA)", rail_peak_ma(pump_own, 4, 0), 79);
  CHECK("tổng dòng đỉnh đường bơm, phương án B (mA)", rail_peak_ma(pump_own, 4, 1), 800);
  CHECK("E12 kế tiếp của 200 ohm", e12_ceil(200), 220);
  CHECK("E12 kế tiếp của đúng 150 ohm (giữ nguyên)", e12_ceil(150), 150);
  CHECK("E12 kế tiếp của 87 ohm", e12_ceil(87), 100);
  CHECK("cầu chia 10k + 4k7 hút từ pin 9000 mV (uA)", divider_leak_ua(9000, 10000, 4700), 612);
  CHECK("cầu chia 100k + 47k hút từ pin 9000 mV (uA)", divider_leak_ua(9000, 100000, 47000), 61);
  CHECK("pin 7200 mV chưa báo yếu", batt_low_update(0, 7200), 0);
  CHECK("pin 6900 mV báo yếu", batt_low_update(0, 6900), 1);
  CHECK("đã báo yếu, pin 7200 mV vẫn giữ báo (vùng trễ)", batt_low_update(1, 7200), 1);
  CHECK("đã báo yếu, pin 7500 mV mới tắt báo", batt_low_update(1, 7500), 0);
  printf("kết quả: %d/%d xanh, %d đỏ&#92;n", total - fails, total, fails);
  return 0;
}</code></pre>

<div class="out">== Mốc dự án 1 — đề tài mẫu "Chậu cây tưới tự động": ngân sách điện ==
Thẻ đề tài: cảm biến độ ẩm đất + bơm nước mini; tưới khi đất khô; báo đèn khi pin hộp điều khiển yếu.

-- Phương án A: bơm cắm chung cổng USB 500 mA (GIẢ ĐỊNH) --
  board UNO: 50 mA (đường 0)
  LED trạng thái: 14 mA (đường 0)
  cảm biến độ ẩm đất: 15 mA (đường 0)
  bơm mini lúc khởi động: 800 mA (đường 0)
  tổng đỉnh đường USB = 879 mA, giới hạn 500 mA -&gt; VƯỢT
-- Phương án B: bơm có nguồn riêng, hai đường chung GND --
  đường USB (board + LED + cảm biến) = 79 mA, giới hạn 500 mA -&gt; đủ
  đường bơm = 800 mA, nguồn riêng phải chịu được mức này (adapter đủ dòng, dư)

== Điện trở LED trạng thái: 5 V, LED đỏ Vf 2,0 V, dòng tối đa 15 mA ==
R nhỏ nhất = 200 ohm, chọn trị số E12 kế tiếp = 220 ohm, dòng thật = 13636 uA

== Cầu chia đo pin 9 V: R1 = 10000 ohm, R2 = 4700 ohm, điện trở sai số 1% ==
khi pin đúng 9000 mV, điểm giữa phải nằm trong 2838..2916 mV (đồng hồ vạn năng, thang 20 V DC)
-- Cầu chia này tự hút pin liên tục (một hàng của bảng ngân sách!) --
  10k + 4k7 : pin 9000 mV hút 612 uA liên tục (dòng trung bình ở thử thách 3 chỉ 209 uA, dòng ngủ 10 uA)
  100k + 47k: cùng tỉ lệ chia, hút 61 uA (nhưng cần tụ 100 nF ở chân ADC vì trở kháng nguồn cao)
ADC | pin tính được (mV) | trạng thái pin (bắt đầu từ "ổn")
620 |               9467 | ổn
560 |               8551 | ổn
520 |               7941 | ổn
480 |               7328 | ổn
440 |               6718 | PIN YẾU (đèn báo bật)
470 |               7174 | PIN YẾU (đèn báo bật)
500 |               7634 | ổn
520 |               7941 | ổn
560 |               8551 | ổn

== Kiểm thử ==
  XANH  tổng dòng đỉnh đường USB, phương án A (mA)
  XANH  tổng dòng đỉnh đường USB, phương án B (mA)
  XANH  tổng dòng đỉnh đường bơm, phương án B (mA)
  XANH  E12 kế tiếp của 200 ohm
  XANH  E12 kế tiếp của đúng 150 ohm (giữ nguyên)
  XANH  E12 kế tiếp của 87 ohm
  XANH  cầu chia 10k + 4k7 hút từ pin 9000 mV (uA)
  XANH  cầu chia 100k + 47k hút từ pin 9000 mV (uA)
  XANH  pin 7200 mV chưa báo yếu
  XANH  pin 6900 mV báo yếu
  XANH  đã báo yếu, pin 7200 mV vẫn giữ báo (vùng trễ)
  XANH  đã báo yếu, pin 7500 mV mới tắt báo
kết quả: 12/12 xanh, 0 đỏ</div>

<p><strong>Cách đọc.</strong> Phương án A chết ngay từ bảng tính: 879 mA đỉnh dồn lên một cổng USB giả định 500 mA, board sẽ tụt áp hoặc khởi động lại mỗi lần bơm chạy; phương án B tách bơm ra nguồn riêng (nối chung GND) nên mỗi đường đều trong giới hạn. Mô hình pin yếu có <em>ngưỡng trễ</em> (hysteresis): ADC 440 báo yếu ở 6718 mV; khi pin hồi lên 7174 mV (ADC 470) vẫn giữ báo, chỉ tắt khi vượt 7400 mV (ADC 500, 7634 mV); nếu chỉ dùng một ngưỡng, đèn sẽ nhấp nháy liên tục khi pin dao động quanh ngưỡng. Khoảng 2838..2916 mV là giá trị mong đợi tại điểm đo khi pin đúng 9 V với điện trở ±1%: ngoài khoảng đó, nghi điện trở sai hoặc pin không đúng 9 V trước khi nghi code.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Mỗi đường nguồn có tổng dòng đỉnh, so với giới hạn, và kết luận "đủ/vượt" bằng chữ</li><li>Có ít nhất 2 phép tính mạch và ít nhất 5 test xanh; output chép từ lần chạy thật (không gõ tay)</li><li>Kế hoạch đo có ≥ 3 điểm với giá trị mong đợi và khoảng chấp nhận; một con số đã đối chiếu trên Wokwi hoặc Falstad</li><li>Sơ đồ nguồn ghi rõ GND chung và tải công suất có nguồn riêng</li></ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp kết quả (output kiểm thử hoặc mô phỏng)</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Hai thí nghiệm, không cần phần cứng. <strong>Wokwi</strong> chạy dự án mới ngay trên trình duyệt, không cần đăng nhập (chỉ lưu và chia sẻ liên kết mới cần tài khoản — bạn không phải làm). <strong>Falstad</strong> chạy ngay trên trình duyệt, không tài khoản. Nếu lab IOT102 ở trường dùng <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>, bạn cũng dựng được cả hai (Tinkercad cần tài khoản miễn phí).</p>
<p><strong>Thử A — Wokwi: giám sát pin có ngưỡng trễ.</strong> Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm một biến trở (Potentiometer), một điện trở 220 Ω và một LED, rồi nối:</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Biến trở</td><td>VCC</td><td>⇒</td><td>5V của UNO</td></tr>
<tr><td>Biến trở</td><td>GND</td><td>⇒</td><td>GND của UNO</td></tr>
<tr><td>Biến trở</td><td>SIG</td><td>⇒</td><td>A0 của UNO</td></tr>
<tr><td>Điện trở 220 Ω</td><td>một đầu</td><td>⇒</td><td>chân 8 của UNO</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu còn lại</td><td>⇒</td><td>chân dài (anode) của LED</td></tr>
<tr><td>LED</td><td>chân ngắn (cathode)</td><td>⇒</td><td>GND của UNO</td></tr>
</tbody></table>
<p>Xoá sketch mẫu, dán mã sau vào <code>sketch.ino</code> rồi bấm nút chạy (Play):</p>
<pre><code class="language-cpp"><span class="tok-comment">// Giám sát pin giả: núm xoay thay cho "pin + cầu chia 10k/4k7"</span>
<span class="tok-comment">// Hai hàm dưới Y HỆT 05-chau-cay.c (cùng mã, khác chỗ chạy)</span>
const uint32_t R1 = 10000, R2 = 4700;
const uint32_t LOW_ENTER_MV = 7000, LOW_EXIT_MV = 7400;
bool low = false;

uint32_t batt_mv(uint16_t adc) {
  uint32_t pin_mv = (uint32_t)adc * 5000UL / 1024UL;   <span class="tok-comment">// mV tại chân A0</span>
  return pin_mv * (R1 + R2) / R2;                      <span class="tok-comment">// nhân tỉ lệ chia sau cùng</span>
}
bool batt_low_update(bool is_low, uint32_t mv) {
  if (!is_low &amp;&amp; mv &lt; LOW_ENTER_MV) return true;
  if (is_low &amp;&amp; mv &gt; LOW_EXIT_MV) return false;
  return is_low;
}

void setup() {
  Serial.begin(9600);
  pinMode(8, OUTPUT);                                  <span class="tok-comment">// LED báo pin yếu qua điện trở 220 ohm</span>
}

void loop() {
  uint16_t adc = analogRead(A0);
  uint32_t mv = batt_mv(adc);
  low = batt_low_update(low, mv);
  digitalWrite(8, low ? HIGH : LOW);
  Serial.print("ADC=");
  Serial.print(adc);
  Serial.print("  pin=");
  Serial.print(mv);
  Serial.println(low ? " mV  PIN YEU" : " mV  on");
  delay(300);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt <code>batt_mv</code> và <code>batt_low_update</code> trong <code>05-chau-cay.c</code> ở trên, và <code>batt_mv</code> trong <code>02b-chia-ap-loi-giai.c</code>.) <strong>Bạn sẽ thấy:</strong> cửa sổ Serial in mỗi 0,3 giây một dòng "ADC=… pin=… mV". Xoay núm hết cỡ về phía 5 V thì pin tính ra gần 15,6 V (đúng bằng <code>batt_mv(1023)</code> = 15622 mV ở thử thách 2); xoay xuống dần, khi số mV tụt dưới 7000 thì LED sáng và dòng in đổi sang "PIN YEU". Xoay ngược lên: LED vẫn sáng khi pin 7000..7400 mV và chỉ tắt khi vượt 7400 mV — đó là ngưỡng trễ. Núm xoay ở đây chỉ mô phỏng điện áp tại chân A0 (đầu ra của cầu chia), không phải pin thật.</p>
<p><strong>Thử B — Falstad: tải làm lệch điểm giữa.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> và dựng như bài 1.3:</p>
<table><thead><tr><th>Linh kiện</th><th>Giá trị</th><th>⇒</th><th>Nối vào</th></tr></thead><tbody>
<tr><td>Nguồn điện áp một chiều</td><td>5 V</td><td>⇒</td><td>(+) vào đầu trên R1; (−) vào mass (Ground)</td></tr>
<tr><td>R1</td><td>12 kΩ</td><td>⇒</td><td>giữa (+) và điểm giữa</td></tr>
<tr><td>R2</td><td>22 kΩ</td><td>⇒</td><td>giữa điểm giữa và mass</td></tr>
<tr><td>R tải</td><td>lần lượt không có, 100 kΩ, 10 kΩ, 1 kΩ</td><td>⇒</td><td>giữa điểm giữa và mass (song song R2)</td></tr>
</tbody></table>
<p><strong>Bạn sẽ thấy:</strong> rê chuột lên điểm giữa (hoặc bật hiển thị số trong menu Options) để đọc điện áp. Khi chưa có tải, khoảng 3,235 V; với tải 100 kΩ khoảng 3,002 V; 10 kΩ còn khoảng 1,821 V; 1 kΩ khoảng 0,368 V, khớp bảng trong <code>02b-chia-ap-loi-giai.txt</code>. Nếu muốn bám lab trường, dựng cùng mạch trên Tinkercad Circuits và thả một đồng hồ vạn năng (Multimeter) vào đo điểm giữa.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Mọi phép tính trong lab này là việc có quy trình thật ở công ty phần cứng/firmware/IoT:</p>
<ul>
  <li><strong>Review sơ đồ nguyên lý (design review).</strong> Trước khi đặt mạch in, kỹ sư cộng <em>ngân sách dòng đỉnh</em> từng đường nguồn, kiểm điện áp mỗi chân không vượt mức chịu đựng (datasheet, bảng "giá trị tối đa tuyệt đối" — Absolute Maximum Ratings), và hỏi các câu như "ổn áp này nóng bao nhiêu?", "chia áp này có chịu tải của ADC không?", "GND của động cơ nối vào đâu?". Tính sai ở bước này thì vài tuần sau mới biết, và mất cả đợt mạch.</li>
  <li><strong>Phân tích trường hợp xấu nhất (worst-case).</strong> Không tính với giá trị danh định mà với dải sai số: điện trở ±1%, điện áp nguồn lên xuống, pin yếu, nhiệt độ. Hàm <code>mid_range_mv</code> ở Mốc 1 là phiên bản thu nhỏ của việc này.</li>
  <li><strong>Cấp điện lần đầu (bring-up) có giới hạn dòng.</strong> Bo mới đầu tiên cắm vào nguồn phòng lab đặt giới hạn dòng thấp; đo từng đường nguồn bằng đồng hồ trước khi gắn chip (bài 1.5). Kế hoạch đo với "giá trị mong đợi ± khoảng chấp nhận" chính là bản <em>test spec</em> (đặc tả kiểm thử): đo ra ngoài khoảng là bo bị loại hoặc điều tra.</li>
  <li><strong>Kiểm thử hàm thuần trên máy tính.</strong> Hàm tính toán (đổi ADC sang mV, ngưỡng pin) được viết thuần, chạy kiểm thử đơn vị trên máy trước khi nạp, và các kiểm thử chạy lại mỗi lần ai đó sửa mã; sau này còn kiểm trên chip thật (chương 6). Quy tắc MISRA C khuyến khích kiểu số có kích thước rõ như <code>uint32_t</code> và cảnh giác với phép tính số nguyên có thể tràn, đúng như bẫy ở thử thách 2.</li>
  <li><strong>Ghi đơn vị và nguồn số liệu.</strong> Tên biến có đơn vị (<code>_mv</code>, <code>_ua</code>), bảng ngân sách ghi số lấy từ datasheet nào, trang nào; số "giả định" ghi rõ để người sau thay.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Thiết kế mạch đo điện áp pin 9 V bằng chân ADC của Arduino UNO."</strong><br /><em>Trả lời ngắn:</em> Dùng cầu chia áp để áp ở chân không vượt 5 V; chọn tỉ lệ sao cho pin đầy vẫn dưới Vref, điện trở đủ lớn để không hút pin nhưng không quá lớn để ADC đọc ổn (datasheet khuyến nghị trở kháng nguồn của tín hiệu cho ADC). Hãy tính dòng rò: cầu 10k/4k7 trên 9 V hút 9000 ÷ 14700 ≈ 612 µA liên tục, nhiều hơn dòng ngủ 10 µA hàng chục lần, nên phải dùng R lớn hơn (100k/47k còn ≈ 61 µA, kèm tụ ~100 nF ở chân ADC) hoặc đóng ngắt cầu chia bằng MOSFET/GPIO chỉ lúc đo; tính sai số cộng dồn của điện trở và ADC; chuyển sang mV bằng số nguyên theo đúng thứ tự (đổi mV trước, nhân tỉ lệ sau); và dùng ngưỡng trễ khi cảnh báo pin yếu.</li>
  <li><strong>"Đoạn <code>adc * 5000 * (r1 + r2) / (1024 * r2)</code> in ra số vô lý trên Arduino UNO. Vì sao?"</strong><br /><em>Trả lời ngắn:</em> Tràn số: trên UNO <code>int</code> chỉ 16 bit, và dù đã ép 32 bit thì tích <code>adc × 5000 × (r1 + r2)</code> vẫn vượt 4,29 tỉ; chip không báo lỗi mà cắt bớt bit cao. Cách sửa: đổi ra mV tại chân trước rồi nhân tỉ lệ chia, hoặc ép <code>uint64_t</code>, và có kiểm thử với số lớn.</li>
  <li><strong>"Mạch chia áp 5 V → điểm giữa lẽ ra 2,5 V mà đo được gần 5 V. Bạn nghi gì, đo gì tiếp?"</strong><br /><em>Trả lời ngắn:</em> Hoặc điện trở dưới bị đứt (hở), hoặc điện trở trên bị chập; áp một mình không phân biệt được. Đo thêm dòng nối tiếp (gần 0 là điện trở dưới đứt; lớn bất thường là điện trở trên chập), hoặc tắt nguồn và đo điện trở từng linh kiện sau khi nhấc một chân ra khỏi mạch; cũng kiểm dây GND có đứt không.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy cả bốn mã khởi đầu (<code>01-ohm-khoi-dau.c</code>, <code>02-chia-ap-khoi-dau.c</code>, <code>03-nguon-khoi-dau.c</code>, <code>04-tham-tu-khoi-dau.c</code>) và ghi lại dòng cuối của mỗi chương trình.</li>
  <li>Trong <code>01-ohm-khoi-dau.c</code>, chỉ điền hàm <code>led_current_ua</code> (không đụng ba hàm kia) rồi chạy lại.</li>
  <li>Trong <code>03b-nguon-loi-giai.c</code>, đổi hệ số <code>80</code> trong lệnh <code>runtime_h(2000, 80, a)</code> của bảng thời gian chạy thành <code>50</code>, biên dịch và chạy lại.</li>
  <li>Trong <code>04b-tham-tu-loi-giai.c</code>, đổi dòng <code>#define RV_OHM 10000000.0</code> thành <code>#define RV_OHM 1000000.0</code> (đồng hồ có nội trở 1 MΩ) rồi chạy lại.</li>
  <li>Làm Thử A trên Wokwi và đưa núm xoay qua lại vùng 7000..7400 mV.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) dòng cuối của bốn chương trình khởi đầu lần lượt là <code>kết quả: 3/10 xanh, 7 đỏ</code>, <code>0/9 xanh, 9 đỏ</code>, <code>1/9 xanh, 8 đỏ</code>, <code>0/6 xanh, 6 đỏ</code>; (2) sau khi điền <code>led_current_ua</code>, chương trình 01 in <code>kết quả: 5/10 xanh, 5 đỏ</code>, và bạn giải thích được vì sao chỉ lên 5 chứ không lên 10; (3) bảng thời gian chạy sau khi sửa có hàng "luôn bật" là 50 giờ và hàng "bật 100 ms mỗi 10 s, ngủ 10 uA" là 4784 giờ; (4) hàng 1000000 ohm của bảng vôn kế sau khi sửa đọc 1667 mV; (5) trên Wokwi, LED sáng khi số mV dưới 7000 và còn sáng ở 7200.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Unit test (kiểm thử đơn vị)</span><span class="v">đoạn mã nhỏ gọi một hàm với đầu vào biết trước và so kết quả với đáp án</span></div>
  <div class="kv"><span class="k">Power budget (ngân sách điện)</span><span class="v">bảng cộng dòng của mọi linh kiện trên từng đường nguồn, so với giới hạn của nguồn</span></div>
  <div class="kv"><span class="k">Peak vs average current (dòng đỉnh, dòng trung bình)</span><span class="v">đỉnh quyết định nguồn có đủ không; trung bình quyết định pin chạy bao lâu</span></div>
  <div class="kv"><span class="k">Duty cycle (chu kỳ làm việc)</span><span class="v">tỉ lệ thời gian thiết bị ở trạng thái thức so với tổng thời gian</span></div>
  <div class="kv"><span class="k">Hysteresis (ngưỡng trễ)</span><span class="v">dùng hai ngưỡng (vào và ra) khác nhau để tín hiệu cảnh báo không nhấp nháy quanh một ngưỡng</span></div>
  <div class="kv"><span class="k">Integer overflow (tràn số nguyên)</span><span class="v">kết quả vượt phạm vi của kiểu số, chip cắt bit cao và không báo lỗi</span></div>
  <div class="kv"><span class="k">Voltage sag (sụt áp do tải)</span><span class="v">áp trên cực pin tụt vì dòng chạy qua điện trở trong của pin</span></div>
  <div class="kv"><span class="k">Bring-up (cấp điện lần đầu)</span><span class="v">bước cấp nguồn và kiểm một bo mới lần đầu, thường có giới hạn dòng</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Biến công thức thành hàm thuần có kiểm thử: <strong>đỏ trước, xanh sau</strong>; một test chưa từng đỏ thì chưa đáng tin.</li>
  <li>Firmware tính bằng số nguyên với đơn vị ghi trong tên biến (mV, µA, ohm); nhân số lớn phải ép 64 bit hoặc đổi thứ tự phép tính, vì tràn số không báo lỗi.</li>
  <li>Cầu chia áp chỉ đúng khi tải rất nhỏ so với điện trở dưới; tải cùng cỡ làm điểm giữa sụp.</li>
  <li>Ngân sách điện cộng dòng <em>đỉnh</em> theo từng đường nguồn và dùng dòng <em>trung bình</em> để tính giờ chạy pin; ổn áp tuyến tính đốt <code>(Vào − Ra) × I</code>, tải công suất cần nguồn riêng và GND chung.</li>
  <li>Chẩn đoán cần nhiều hơn một số đo: cặp (áp, dòng) tách được các lỗi mà áp một mình không phân biệt; đồng hồ cũng là một phần của mạch khi trở kháng cao.</li>
  <li>Điện lưới 220 V không tự đụng; bài tiếp theo là bài kiểm tra chương <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-7-quiz">1.7</a>, rồi sang chương 2 với bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">2.1 — Điện trở</a>.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">Công thức chia áp, ví dụ và giới hạn khi có tải; đọc thêm tiếng Anh cho Thử thách 2.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to Use a Multimeter</span><span class="lc-sub">Hình minh hoạ cách đo áp, dòng, điện trở, thông mạch; nền cho Thử thách 4.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Công suất, watt, mAh và pin; nền cho Thử thách 1 và 3.</span></span>
</a>
<a class="link-card" href="https://www.microchip.com/en-us/product/atmega328p" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microchip — ATmega328P</span><span class="lc-sub">Trang sản phẩm và datasheet: giới hạn dòng mỗi chân, ADC, điện trở nguồn tín hiệu khuyến nghị.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino — UNO Rev3</span><span class="lc-sub">Nguồn cấp, chân 5V và 3,3 V, dòng tối đa của board dùng ở lab IOT102.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch ở mục 🔌 và chạy ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Thấy dòng bằng chấm chạy, điện áp bằng màu: nơi thử cầu chia áp có tải.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — Chapter 1 quiz|||1.7 — Kiểm tra Chương 1",
      slug: "emb-1-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 1: mạch hở, công suất điện trở, cầu chia áp có tải, tràn số ADC, thời gian chạy pin, ổn áp tuyến tính, mass chung và lỗi đo dòng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.7 · Quiz</span>
<h2>Check what stuck: from one electron to a safe measurement, in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 1: an open circuit, resistor power, a loaded voltage divider, an ADC overflow, battery life, a linear regulator, a common ground and a current-measuring mistake. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what voltage reads across an open switch and why (lesson 1.1).</li>
<li>I can compute the power in a resistor with <code>V² ÷ R</code> and compare it with its rating (lesson 1.2).</li>
<li>I can compute a divider output with and without a load on its middle point (lesson 1.3).</li>
<li>I know why the ADC-to-millivolt formula must be done in 32 bit on an 8-bit chip (lessons 1.3 and 1.5).</li>
<li>I can estimate battery life from the average current and the heat of a linear regulator (lesson 1.4).</li>
<li>I know why two boards need a common GND, and how to put the meter in the circuit without causing a short (lessons 1.4 and 1.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "no current means no voltage".</strong> Across an open switch the current is 0, yet the voltage is the full supply, because nothing else in the loop drops any voltage. The most common wrong answer in this chapter comes from mixing the two up. Current needs a closed loop; voltage only needs two points at different levels.</p></div>
<div class="callout danger">Mains electricity (220 V) is never a practice target. Do not touch it without a qualified person next to you; use an isolated relay module or only simulate it. Every question here stays at 5 V or 12 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Voltage and current</span><span class="lz-d">Water picture, open, closed and short circuits.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Ohm and power</span><span class="lz-d">V = I × R, P = V × I, resistor rating.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Series, parallel, divider</span><span class="lz-d">Kirchhoff, loaded divider, integer ADC maths.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Power sources</span><span class="lz-d">mAh, regulators, common ground, motors.</span></div>
<div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Measuring</span><span class="lz-d">Meter in parallel or in series, ADC as a voltmeter.</span></div>
</div>
<p>To check the numbers behind the questions, compile and run <code>chay/emb-1-7-quiz/01-dap-an.c</code> (a plain C program: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). A few real lines from its output:</p>
<div class="out">== Q2: dien tro 100 ohm, 1/4 W, dat vao 12 V ==
dong = 120 mA, cong suat = 1.44 W, gap 5.76 lan dinh muc 0.25 W
== Q3: chia ap 10k/10k tu 5 V, co tai 10k tu diem giua xuong GND ==
khong tai: 2.500 V ; co tai 10k: 1.667 V
== Q4: ADC = 1000, doi ra mV (Vref 5000 mV, 10 bit) ==
16 bit: 18 mV ; 32 bit: 4882 mV</div>
<p>These are examples with the assumptions stated in each question. Practice tools: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">lab 1.6</a> for the code, and the simulators below for the circuits. Chapter 2 starts with <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">lesson 2.1 — Resistors</a>.</p>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad circuit simulator</span><span class="lc-sub">Build the two 10 kΩ divider, add a third 10 kΩ from the middle to ground, and watch 2.5 V fall to 1.67 V.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Try the 16-bit and 32-bit millivolt formulas side by side. It runs without signing in.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to use a multimeter</span><span class="lc-sub">Re-read the jacks and dial positions before the last question.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ một electron tới phép đo an toàn trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 1: mạch hở, công suất điện trở, cầu chia áp có tải, tràn số ADC, thời gian chạy pin, ổn áp tuyến tính, mass chung và lỗi khi đo dòng. Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được hai đầu một công tắc hở đo ra bao nhiêu vôn và vì sao (bài 1.1).</li>
<li>Tôi tính được công suất trên điện trở bằng <code>V² ÷ R</code> và so với định mức của nó (bài 1.2).</li>
<li>Tôi tính được đầu ra cầu chia áp (voltage divider) khi có và khi không có tải ở điểm giữa (bài 1.3).</li>
<li>Tôi biết vì sao công thức đổi ADC sang milivôn phải tính bằng 32 bit trên chip 8 bit (bài 1.3 và 1.5).</li>
<li>Tôi ước lượng được thời gian chạy pin từ dòng trung bình và lượng nhiệt của ổn áp tuyến tính (bài 1.4).</li>
<li>Tôi biết vì sao hai mạch cần GND chung, và cách đưa đồng hồ vào mạch mà không gây chập (bài 1.4 và 1.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "không có dòng nghĩa là không có điện áp".</strong> Hai đầu một công tắc hở có dòng bằng 0, nhưng điện áp lại bằng cả nguồn, vì không còn linh kiện nào khác trong vòng làm sụt áp. Câu sai nhiều nhất của chương này đến từ việc lẫn hai thứ đó. Dòng cần một vòng kín; điện áp chỉ cần hai điểm ở hai mức khác nhau.</p></div>
<div class="callout danger">Điện lưới 220 V không bao giờ là đối tượng để tập. Không tự đụng khi chưa có người có chuyên môn đứng cạnh; dùng module relay cách ly hoặc chỉ mô phỏng. Mọi câu hỏi ở đây chỉ dùng 5 V hoặc 12 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Điện áp và dòng điện</span><span class="lz-d">Hình dòng nước, mạch hở, kín và chập.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Ohm và công suất</span><span class="lz-d">V = I × R, P = V × I, định mức điện trở.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Nối tiếp, song song, chia áp</span><span class="lz-d">Kirchhoff, chia áp có tải, tính ADC bằng số nguyên.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Nguồn điện</span><span class="lz-d">mAh, ổn áp, mass chung, động cơ.</span></div>
<div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Đo đạc</span><span class="lz-d">Đồng hồ song song hay nối tiếp, ADC là vôn kế.</span></div>
</div>
<p>Muốn kiểm các con số đằng sau câu hỏi, hãy biên dịch và chạy <code>chay/emb-1-7-quiz/01-dap-an.c</code> (chương trình C thuần: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). Vài dòng thật trong output của nó:</p>
<div class="out">== Q2: dien tro 100 ohm, 1/4 W, dat vao 12 V ==
dong = 120 mA, cong suat = 1.44 W, gap 5.76 lan dinh muc 0.25 W
== Q3: chia ap 10k/10k tu 5 V, co tai 10k tu diem giua xuong GND ==
khong tai: 2.500 V ; co tai 10k: 1.667 V
== Q4: ADC = 1000, doi ra mV (Vref 5000 mV, 10 bit) ==
16 bit: 18 mV ; 32 bit: 4882 mV</div>
<p>Đây là các ví dụ với giả định ghi rõ trong từng câu hỏi. Công cụ để tự thử: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">lab 1.6</a> cho phần mã, và các trình mô phỏng bên dưới cho mạch. Chương 2 mở đầu bằng <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">bài 2.1 — Điện trở</a>.</p>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Trình mô phỏng mạch Falstad</span><span class="lc-sub">Dựng cầu chia áp hai điện trở 10 kΩ, thêm điện trở 10 kΩ thứ ba từ điểm giữa xuống đất, và xem 2,5 V tụt xuống 1,67 V.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Thử hai công thức milivôn 16 bit và 32 bit cạnh nhau. Chạy không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — How to use a multimeter</span><span class="lc-sub">Đọc lại các lỗ cắm và vị trí núm xoay trước khi làm câu cuối.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A 5 V circuit has a push button in series with an LED and a 220 Ω resistor. The button is NOT pressed (open circuit). You put the multimeter probes on the two contacts of the button, voltage mode. What do you expect to read?|||Một mạch 5 V có nút bấm nối tiếp với LED và điện trở 220 Ω. Nút CHƯA bấm (mạch hở). Bạn đặt hai que đồng hồ vào hai chân của nút, ở chế độ đo điện áp. Bạn mong đợi đọc được gì?",
            "options": [
              "0 V, because no current flows|||0 V, vì không có dòng điện chạy",
              "About 2.5 V, because the supply is shared between the gap and the resistor|||Khoảng 2,5 V, vì nguồn được chia đều giữa khe hở và điện trở",
              "About 5 V, because with no current there is no voltage drop on the resistor and LED, so the whole supply sits across the gap|||Khoảng 5 V, vì không có dòng thì không có sụt áp trên điện trở và LED, nên toàn bộ điện áp nguồn nằm trên khe hở",
              "13.6 mA, the LED current|||13,6 mA, dòng của LED"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 1.1). With the loop open the current is 0, so the drop on the 220 Ω resistor is 0 × 220 = 0 V and the gap carries all 5 V (run 01-dap-an: 'gap = 5.000 V'). The tempting answer A mixes up 'no current' with 'no voltage': an open gap has no current but it has the full voltage, which is why touching an open switch on a high-voltage line is dangerous. D gives a current, but a voltmeter reads volts.|||VI: C đúng (bài 1.1). Mạch hở thì dòng bằng 0, nên sụt áp trên điện trở 220 Ω là 0 × 220 = 0 V và khe hở gánh cả 5 V (chạy 01-dap-an: 'ap qua khe ho = 5.000 V'). Phương án A hấp dẫn nhất nhưng SAI: nó lẫn 'không có dòng' với 'không có điện áp'. Khe hở không có dòng nhưng có đủ điện áp, nên chạm vào công tắc hở trên đường điện cao áp rất nguy hiểm. D nêu một dòng điện, trong khi vôn kế đọc ra vôn."
          },
          {
            "question": "You connect a 100 Ω resistor rated 1/4 W (0.25 W) across a 12 V supply 'just for a second' to test it. What happens?|||Bạn nối một điện trở 100 Ω loại 1/4 W (0,25 W) trực tiếp vào nguồn 12 V 'chỉ một giây' để thử. Chuyện gì xảy ra?",
            "options": [
              "It dissipates 1.44 W, about 5.8 times its rating, so it gets very hot and may burn|||Nó toả 1,44 W, gấp khoảng 5,8 lần định mức, nên rất nóng và có thể cháy",
              "Nothing, the current is only 120 mA and that is small|||Không sao cả, dòng chỉ 120 mA, nhỏ",
              "It dissipates 0.25 W because that is what is printed on the package|||Nó toả 0,25 W vì đó là con số ghi trên linh kiện",
              "It dissipates 0.12 W, since power is the current in amperes|||Nó toả 0,12 W, vì công suất bằng dòng tính bằng ampe"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 1.2). P = V² ÷ R = 144 ÷ 100 = 1.44 W, which is 5.76 times the 0.25 W rating (run 01-dap-an). The maximum safe voltage for this resistor is √(0.25 × 100) = 5 V. B is the tempting one: 120 mA sounds small, but power is V × I = 12 × 0.12, not the current alone. C confuses the rating (a limit) with the power actually dissipated.|||VI: A đúng (bài 1.2). P = V² ÷ R = 144 ÷ 100 = 1,44 W, gấp 5,76 lần định mức 0,25 W (chạy 01-dap-an). Điện áp tối đa an toàn cho điện trở này là √(0,25 × 100) = 5 V. B hấp dẫn nhất nhưng SAI: 120 mA nghe nhỏ, song công suất là V × I = 12 × 0,12, không chỉ là dòng. C nhầm định mức (một giới hạn) với công suất thật sự toả ra."
          },
          {
            "question": "You use a divider of two 10 kΩ resistors from 5 V so the middle point should be 2.5 V. Then you connect a 10 kΩ sensor input from the middle point to GND. What is the middle voltage now?|||Bạn dùng cầu chia áp hai điện trở 10 kΩ từ nguồn 5 V để điểm giữa là 2,5 V. Sau đó bạn nối một đầu vào cảm biến 10 kΩ từ điểm giữa xuống GND. Điện áp điểm giữa bây giờ là bao nhiêu?",
            "options": [
              "Still 2.5 V, a divider always gives the ratio of its two resistors|||Vẫn 2,5 V, cầu chia áp luôn cho đúng tỉ lệ hai điện trở của nó",
              "About 3.3 V, the extra resistor raises the voltage|||Khoảng 3,3 V, điện trở thêm làm điện áp tăng lên",
              "0 V, the extra resistor shorts the middle point|||0 V, điện trở thêm làm chập điểm giữa",
              "About 1.67 V, because the bottom resistor and the load are in parallel (5 kΩ), so the bottom part is smaller|||Khoảng 1,67 V, vì điện trở dưới và tải mắc song song (5 kΩ), nên phần dưới nhỏ đi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 1.3). The bottom resistor in parallel with the load is 10 kΩ ∥ 10 kΩ = 5 kΩ, so Vout = 5 × 5 ÷ (10 + 5) = 1.667 V (run 01-dap-an: 'co tai 10k: 1.667 V'). A is the tempting one: the 2.5 V formula holds only when the load resistance is much larger (≥ 10×) than the bottom resistor. A divider is for measuring, not for powering something.|||VI: D đúng (bài 1.3). Điện trở dưới song song với tải là 10 kΩ ∥ 10 kΩ = 5 kΩ, nên Vout = 5 × 5 ÷ (10 + 5) = 1,667 V (chạy 01-dap-an: 'co tai 10k: 1.667 V'). A hấp dẫn nhất nhưng SAI: công thức 2,5 V chỉ đúng khi điện trở tải lớn hơn nhiều (từ khoảng 10 lần) so với điện trở dưới. Cầu chia áp dùng để đo, không dùng để cấp nguồn."
          },
          {
            "question": "On an Arduino UNO (int is 16 bit) this code reads raw = 1000 from analogRead and prints about 18 mV instead of about 4882 mV. Code: uint16_t mv = raw * 5000u / 1024u; What is the bug?|||Trên Arduino UNO (int là 16 bit), mã sau đọc raw = 1000 từ analogRead và in ra khoảng 18 mV thay vì khoảng 4882 mV. Mã: uint16_t mv = raw * 5000u / 1024u; Lỗi là gì?",
            "options": [
              "The ADC is broken and reads a wrong raw value|||ADC hỏng nên đọc sai giá trị raw",
              "The product 1000 × 5000 = 5,000,000 does not fit in 16 bit; it wraps around silently before the division. Cast to 32 bit first|||Tích 1000 × 5000 = 5.000.000 không vừa 16 bit; nó bị cắt vòng một cách thầm lặng trước phép chia. Phải ép kiểu 32 bit trước",
              "The divisor 1024 should be 1023 to be exact|||Số chia 1024 phải là 1023 mới đúng",
              "Vref is 3.3 V, so 5000 must be replaced by 3300|||Vref là 3,3 V nên phải thay 5000 bằng 3300"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lessons 1.3 and 1.5). 5,000,000 modulo 65,536 is 19,264, and 19,264 ÷ 1024 gives 18 (run 01-dap-an: '16 bit: 18 mV ; 32 bit: 4882 mV'). The compiler gives no error. C is tempting because 1023 vs 1024 is a real debate, but it changes the result only by a tiny amount, not from 4882 to 18. Fix: (uint32_t)raw * 5000u / 1024u.|||VI: B đúng (bài 1.3 và 1.5). 5.000.000 chia lấy dư cho 65.536 được 19.264, rồi 19.264 ÷ 1024 ra 18 (chạy 01-dap-an: '16 bit: 18 mV ; 32 bit: 4882 mV'). Trình biên dịch không báo lỗi gì. C hấp dẫn vì 1023 so với 1024 là một tranh luận có thật, nhưng nó chỉ làm kết quả lệch rất nhỏ, không thể từ 4882 xuống 18. Cách sửa: (uint32_t)raw * 5000u / 1024u."
          },
          {
            "question": "A sensor node has a 2000 mAh battery. It draws 80 mA for 2 s every 60 s and 0.05 mA while sleeping. Ignoring self-discharge, roughly how long does it run?|||Một nút cảm biến có pin 2000 mAh. Nó hút 80 mA trong 2 giây mỗi 60 giây và 0,05 mA khi ngủ. Bỏ qua tự xả, nó chạy khoảng bao lâu?",
            "options": [
              "About 25 hours, 2000 ÷ 80|||Khoảng 25 giờ, 2000 ÷ 80",
              "About 40,000 hours, 2000 ÷ 0.05|||Khoảng 40.000 giờ, 2000 ÷ 0,05",
              "About 3 hours, since the radio is on all the time|||Khoảng 3 giờ, vì sóng radio bật liên tục",
              "About 737 hours, roughly 31 days, using the AVERAGE current of about 2.7 mA|||Khoảng 737 giờ, tức khoảng 31 ngày, tính theo dòng TRUNG BÌNH khoảng 2,7 mA"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 1.4). Average = (80 × 2 + 0.05 × 58) ÷ 60 = 2.715 mA, so 2000 ÷ 2.715 ≈ 736.6 h ≈ 30.7 days (run 01-dap-an). This is an example with the stated assumptions; real batteries lose capacity under load and with age. A is the tempting one: it treats the peak current as if it lasted all the time. B ignores the wake-ups, which dominate the average.|||VI: D đúng (bài 1.4). Trung bình = (80 × 2 + 0,05 × 58) ÷ 60 = 2,715 mA, nên 2000 ÷ 2,715 ≈ 736,6 giờ ≈ 30,7 ngày (chạy 01-dap-an). Đây là ví dụ với các giả định đã nêu; pin thật mất dung lượng khi tải nặng và theo thời gian. A hấp dẫn nhất nhưng SAI: nó coi dòng đỉnh kéo dài mãi. B bỏ qua các lần thức dậy, trong khi chính chúng quyết định dòng trung bình."
          },
          {
            "question": "A linear regulator (LDO) turns a 12 V supply into 5 V for a board that draws 300 mA. How much power is turned into heat inside the regulator?|||Một ổn áp tuyến tính (LDO) hạ nguồn 12 V xuống 5 V cho một board hút 300 mA. Bao nhiêu công suất bị biến thành nhiệt bên trong ổn áp?",
            "options": [
              "1.5 W, the power the load uses|||1,5 W, công suất tải dùng",
              "2.1 W, because (12 − 5) × 0.3 is lost; it needs a heatsink or a switching (buck) converter|||2,1 W, vì (12 − 5) × 0,3 bị mất đi; cần tản nhiệt hoặc dùng bộ đổi xung (buck)",
              "0 W, a regulator only changes the voltage|||0 W, ổn áp chỉ đổi điện áp",
              "3.6 W, the input power|||3,6 W, công suất lấy vào"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 1.4). The same 0.3 A flows in and out, so the loss is (12 − 5) × 0.3 = 2.1 W (input 3.60 W, output 1.50 W; run 01-dap-an). A is the tempting one: 1.5 W is the useful output, not the loss. More than half of the input power becomes heat here; a buck converter wastes much less.|||VI: B đúng (bài 1.4). Cùng một dòng 0,3 A đi vào và đi ra, nên phần mất là (12 − 5) × 0,3 = 2,1 W (vào 3,60 W, ra 1,50 W; chạy 01-dap-an). A hấp dẫn nhất nhưng SAI: 1,5 W là công suất hữu ích ở đầu ra, không phải phần mất. Ở đây hơn một nửa công suất lấy vào thành nhiệt; bộ buck lãng phí ít hơn nhiều."
          },
          {
            "question": "An Arduino sends a signal on pin 9 to a motor driver powered by its own 12 V supply. The motor twitches randomly or does not follow the signal. Both boards work alone. What is the first fix?|||Một Arduino gửi tín hiệu ở chân 9 tới mạch lái động cơ chạy bằng nguồn 12 V riêng. Động cơ giật ngẫu nhiên hoặc không theo tín hiệu. Hai mạch chạy riêng đều tốt. Cách sửa đầu tiên là gì?",
            "options": [
              "Connect the GND of the Arduino to the GND of the 12 V supply (common ground)|||Nối GND của Arduino với GND của nguồn 12 V (mass chung)",
              "Connect the Arduino 5 V pin to the +12 V rail so they share power|||Nối chân 5 V của Arduino vào đường +12 V cho chung nguồn",
              "Replace the 12 V supply with a bigger capacitor|||Thay nguồn 12 V bằng một tụ điện lớn hơn",
              "Connect pin 9 directly to the motor to remove the driver|||Nối chân 9 thẳng vào động cơ để bỏ mạch lái"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 1.4). A signal is a voltage measured against a reference; with two separate grounds the driver has no shared 0 V to compare against. B is the dangerous tempting answer: joining 5 V and 12 V can push 12 V into the Arduino and destroy it. D connects a motor straight to a pin, which the chapter warns against.|||VI: A đúng (bài 1.4). Tín hiệu là một điện áp đo so với một mốc; có hai mass tách rời thì mạch lái không có mốc 0 V chung để so. B là phương án nguy hiểm mà hấp dẫn nhất: nối 5 V với 12 V có thể đẩy 12 V vào Arduino và làm hỏng nó. D nối động cơ thẳng vào chân vi điều khiển, điều mà chương này đã cảnh báo không làm."
          },
          {
            "question": "You measured current once and left the red probe in the A (current) jack with the dial on current. Now you touch the probes across a 5 V USB rail to read its voltage. What most likely happens?|||Bạn vừa đo dòng và để nguyên que đỏ ở lỗ A (dòng), núm xoay ở chế độ dòng. Giờ bạn chạm hai que vào đường 5 V của cổng USB để đo điện áp. Nhiều khả năng xảy ra điều gì?",
            "options": [
              "The meter shows 5.00 V as usual|||Đồng hồ hiện 5,00 V như thường",
              "The meter shows 0 V because the jack is wrong|||Đồng hồ hiện 0 V vì lỗ cắm sai",
              "You create a near short circuit: the ammeter is a very small resistance, so a large current flows and the fuse blows or the port protects itself|||Bạn tạo gần như một chập mạch: ampe kế là điện trở rất nhỏ nên dòng lớn chạy qua, cầu chì đứt hoặc cổng tự bảo vệ",
              "The meter resets itself and nothing else happens|||Đồng hồ tự khởi động lại và không có gì khác"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lessons 1.5 and 1.6). To measure current the meter must sit IN SERIES and acts as a tiny resistor; placed across a supply it is almost a wire between + and −. A is the tempting one, because you would expect a voltmeter reading, but the meter is not set up as a voltmeter. Habit: after every current measurement, move the probe back to the voltage jack and the dial to V. Never do this on 220 V mains: do not touch it without a qualified person.|||VI: C đúng (bài 1.5 và 1.6). Muốn đo dòng, đồng hồ phải mắc NỐI TIẾP và nó là một điện trở rất nhỏ; đặt song song vào nguồn thì nó gần như một sợi dây nối (+) với (−). A hấp dẫn nhất nhưng SAI: bạn tưởng đồng hồ sẽ đọc điện áp, nhưng nó đang không ở chế độ vôn kế. Thói quen: sau mỗi lần đo dòng, trả que về lỗ đo áp và núm về V. Tuyệt đối không làm vậy với điện lưới 220 V: không tự đụng khi chưa có người hướng dẫn."
          }
        ]
      },
    },
  ],
};
