/**
 * nhung-iot-chuyen-sau — Chapter 3 — Semiconductors / Chương 3 — Bán dẫn
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T10:32. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Semiconductors|||Chương 3 — Bán dẫn",
  description: "Từ silic pha tạp tới transistor, MOSFET và cổng logic.",
  lessons: [
    {
      title: "3.1 — Silicon, doping, n-type and p-type|||3.1 — Silic, pha tạp, bán dẫn loại n và loại p",
      slug: "emb-3-1-silic-pha-tap",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vì sao chip dùng silic, electron và lỗ trống là gì, pha phốt pho và bo tạo bán dẫn loại n và loại p ra sao, và vùng nghèo hình thành ở chỗ hai loại gặp nhau, kèm các chương trình C/Node chạy thật và thí nghiệm diode trên Falstad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Silicon, doping, n-type and p-type</span>
<h2>Pure silicon conducts very poorly; add a few foreign atoms for every few million silicon atoms and you choose whether the carriers are electrons (n-type) or holes (p-type) — and where the two types meet, a depletion region appears</h2>
<p class="lead">Every chip in your KIT, from the ATmega328P to the ESP32, sits on a sliver of silicon. This lesson opens the semiconductor chapter with the root questions: why silicon, what "electrons" and "holes" really are, how phosphorus and boron atoms turn silicon into n-type and p-type, and what happens where the two types touch (the depletion region, the foundation of diodes, LEDs and transistors). Every number comes from a C/Node program that was really run, with its assumptions stated; lesson 3.2 uses what you understand here to explain the diode.</p>

<h3>0. Where silicon is around you, and how this lesson connects</h3>
<p><strong>Everyday picture.</strong> Imagine a cinema. If <em>every seat is taken</em>, nobody can move: that is an insulator. If <em>the whole hall is empty</em>, everyone runs freely: that is a metal (copper has an enormous number of free electrons). Pure silicon is a hall that is <em>almost full</em> but not entirely: nearly every seat has a person, and there are hardly any empty seats for anybody to shuffle into. Doping means you deliberately <em>add a few people standing in the aisle</em> (n-type) or <em>remove a few people, leaving a few empty seats</em> (p-type). Just a few extra people or a few empty seats are enough to make the whole row start to "flow".</p>
<p>Three real situations you will meet:</p>
<ul>
<li><strong>Lab at university (FPTU):</strong> you borrow the Arduino KIT from the library; the ATmega328P on the board and the LED you plug in are both semiconductors. You hold them in your hands: touching a chip pin while your hand carries static charge can damage the junctions inside (section 5 explains why).</li>
<li><strong>Group project:</strong> your team uses an ESP32 (3.3 V) together with a 5 V sensor and someone wires them directly (an example case). Whether the chip survives depends on a tiny structure at the chip pin, made from the very n and p regions of this lesson.</li>
<li><strong>Working (OJT):</strong> reading a datasheet you meet lines such as "Absolute Maximum Ratings" and "Operating Temperature". Both come from the semiconductor physics you are about to learn: heat makes silicon conduct more, and too large a voltage destroys the junction.</li>
</ul>
<p>↪ <strong>Already learned in IOT102:</strong> lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Reading the components in the KIT</a> says a diode fitted backwards across a coil absorbs the voltage spike; lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">2.2 Inside the ATmega328</a> shows the chip has memory, a clock and pins. This lesson goes one level deeper: what <em>material</em> makes those things and why they work. In this course, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1</a> told how silicon is purified and cut into wafers and doped by ion implanters; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">0.2</a> used the transistor as a switch; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a> used diodes and LEDs. Lesson 3.1 answers the question left hanging: what is <em>inside</em> those parts.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Silicon</span><span class="lz-d">A crystal where each atom has 4 bonds; pure, it has almost no free carriers.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Electrons and holes</span><span class="lz-d">Two kinds of carriers: electrons are negative, a hole is a missing electron that behaves like a positive particle.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Doping</span><span class="lz-d">Phosphorus (5 outer electrons) gives n-type; boron (3 outer electrons) gives p-type.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Depletion region</span><span class="lz-d">Where n meets p: carriers drift across each other, leaving a layer of fixed ions and an electric field.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">In chips and circuits</span><span class="lz-d">Diodes, LEDs, transistors and the protection diodes on chip pins are all junctions like this.</span></div>
</div>

<h3>1. Why silicon: conductor, insulator and "semi" conductor</h3>
<p>Matter splits into three groups by how it conducts electricity. The table gives resistivity (how strongly a block of material resists current, in ohm·cm; the larger, the better an insulator). The two silicon numbers come from programs 01 and 02 below (example model at 300 K, about 27 °C); the copper number is a reference value.</p>
<table>
<thead><tr><th>Group</th><th>Example</th><th>Free carriers</th><th>Resistivity (ohm·cm)</th></tr></thead>
<tbody>
<tr><td>Conductor</td><td>Copper</td><td>Enormous: each atom contributes free electrons</td><td>about 1.7 × 10<sup>-6</sup> (reference)</td></tr>
<tr><td>Semiconductor, pure</td><td>Undoped silicon</td><td>Very few</td><td>about 5 × 10<sup>5</sup> (this lesson's model)</td></tr>
<tr><td>Semiconductor, doped</td><td>Silicon with phosphorus, 1 impurity per about 5 million atoms</td><td>Just enough, chosen by us</td><td>about 0.46 (this lesson's model)</td></tr>
<tr><td>Insulator</td><td>Glass, quartz</td><td>Almost none</td><td>far above pure silicon</td></tr>
</tbody>
</table>
<p>The value of a semiconductor lies in the two middle rows: the same material, differing only in impurity amount, changes its resistivity by about <em>a million times</em>. Metals have no such "knob"; neither do insulators. That is why we build switches, one-way valves and amplifiers from semiconductors.</p>
<p><strong>The band gap: a staircase of energy for electrons.</strong> Inside a crystal an electron may not have just any energy; it sits in one of two "bands" separated by a forbidden gap. Picture a two-storey building: the lower floor (the valence band) has all seats taken, the upper floor (the conduction band) has seats free, and between them is a climb called the band gap. An electron on the upper floor carries current freely. The lower floor is nearly full, so it hardly carries current by itself, but every electron that climbs up leaves an empty seat behind, a hole, and that hole carries current too (section 2). To climb, an electron must receive energy equal to the gap. The energy unit used here is the electron-volt (eV): the energy one electron gains when it moves across a 1 V difference.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Conduction band (upper floor)</span><span class="lz-v">Seats almost empty. Electrons here move freely and make current.</span></div>
<div class="lz-layer"><span class="lz-k">Band gap (the distance between floors)</span><span class="lz-v">No electron may "stand" here. Silicon: about 1.12 eV. To cross, an electron must receive energy from heat, light or an electric field.</span></div>
<div class="lz-layer"><span class="lz-k">Valence band (lower floor)</span><span class="lz-v">Seats almost full. Electrons here are held in the bonds between atoms. An electron that leaves creates a vacancy: a hole (section 2).</span></div>
</div>
<p>The average thermal energy at room temperature, kT, is only about 0.026 eV, more than forty times smaller than silicon's gap. So at room temperature only very, very few electrons reach the upper floor. Program 01 counts them with a formula model (assumptions stated at the top of the file: band gap 1.12 eV taken as constant, two density-of-states constants taken from textbooks):</p>
<pre><code class="language-c">static inline double ni_si(double T) {   // intrinsic carrier density of silicon (/cm^3)
    const double Eg = 1.12;              // band gap 1.12 eV, assumed constant
    const double Nc = 2.8e19, Nv = 1.04e19;   // density of states at 300 K (assumed)
    return sqrt(Nc * Nv) * pow(T / 300.0, 1.5) * exp(-Eg / (2.0 * K_EV * T));
}</code></pre>
<p>Result (parts A and B of program 01):</p>
<div class="out">== A. Ba loại vật liệu, ba cách dẫn điện (điện trở suất, ohm*cm) ==
dong (kim loai)        : khoang 1.7e-06   (gia tri tra cuu)
silic tinh khiet 300 K : 5.11e+05   (mo hinh o day)
thuy tinh / thach anh  : cuc lon, vuot xa silic (chat cach dien)

== B. Silic tinh khiet co bao nhieu hat tai tu do? ==
mat do nguyen tu Si     : 4.994e+22 /cm^3
ni tai 300 K (mo hinh)  : 6.676e+09 /cm^3
so nguyen tu cho moi electron tu do: 7.48e+12
trong 1 um^3: 4.99e+10 nguyen tu, trung binh 0.0067 electron tu do</div>
<p>Read three numbers carefully. The density of silicon atoms is about 5 × 10<sup>22</sup> atoms in each cm³. But free electrons (and the matching holes) number only around 10<sup>10</sup> in each cm³ (the model gives 6.7 × 10<sup>9</sup>; reference tables usually quote about 10<sup>10</sup>, the same order of magnitude). That is about one free electron for every 7.5 trillion atoms. In a cube of pure silicon 1 µm on a side there are on average less than <em>one hundredth</em> of an electron: most of the time that cube holds <em>no</em> free electron at all.</p>
<div class="callout ok"><p><strong>Feel the scale.</strong> If each silicon atom were a person, pure silicon would be a city of many trillions of people with only one of them walking around freely. That is why undoped silicon barely conducts at room temperature.</p></div>
<p><strong>Heat makes silicon "conduct" more.</strong> Part C of program 01 raises the temperature:</p>
<div class="out">== C. Nhiet do tang, hat tai tang vot (ni theo T) ==
  T(K)  T(C)   ni(/cm^3)      gap_may_lan_so_voi_300K
   250   -23  6.671e+07   x0.00999
   300    27  6.676e+09   x1
   350    77  1.857e+11   x27.8
   400   127  2.311e+12   x346
   450   177  1.677e+13   x2.51e+03</div>
<p>From just 27 °C to 127 °C (a level the junctions inside a high-power chip can reach), the number of free carriers in the model grows by more than <em>three hundred times</em>; at 177 °C by more than two thousand times. This is the root reason datasheets state a maximum operating temperature, and why automotive chips (placed near engines) are designed separately: the automotive component qualification standard AEC-Q100 has grades by temperature range, for example grade 1 is −40 to +125 °C. Section 3 shows what happens when the temperature gets so high that thermally generated carriers overwhelm the carriers we added by doping.</p>
<p><strong>Why not another material?</strong> Part D compares only the exponential factor (the narrower the gap, the easier it is to get thermal carriers):</p>
<div class="out">== D. Khe cap cang hep, hat tai nhiet cang nhieu (chi xet he so mu, 300 K) ==
vat lieu   Eg(eV)   exp(-Eg/2kT) / (cua silic)
Ge         0.66     7.31e+03
Si         1.12     1
GaAs       1.42     0.00302</div>
<p>Germanium (Ge) has a narrower gap, so at the same temperature it creates thousands of times more thermal carriers (exponential factor only). Gallium arsenide (GaAs) has a wider gap and is excellent for high-frequency circuits and LEDs/lasers, but it is more expensive and harder to work with. Silicon sits at a sweet spot, plus three practical reasons:</p>
<ul>
<li><strong>Plentiful raw material:</strong> silicon is in sand and quartz, one of the most abundant elements in the Earth's crust (see lesson 0.1: an electric arc furnace reduces quartz, the Siemens process purifies it, the Czochralski method pulls the single-crystal ingot).</li>
<li><strong>A natural insulating "coat":</strong> heat silicon in oxygen and its surface grows a layer of silicon dioxide (SiO<sub>2</sub>), a very stable, well-bonded insulator. That layer is the gate insulator of the MOSFET (lesson 3.4) and the basis of planar fabrication. Germanium has no oxide that good.</li>
<li><strong>Works at higher temperatures:</strong> the gap is wide enough that thermal leakage stays acceptable at several tens to over a hundred degrees Celsius.</li>
</ul>
<div class="note-ct"><p><strong>A true story.</strong> The first transistor (Bell Labs, December 1947, Bardeen and Brattain, with Shockley leading the group) used <em>germanium</em>, not silicon. In 1954 Gordon Teal at Texas Instruments made a usable silicon transistor; silicon later won thanks to its wider gap and good oxide. In 1959 Robert Noyce (Fairchild) made a planar integrated circuit on silicon, and since then silicon has been the material of nearly every chip you meet.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a semiconductor conducts halfway".</strong> No. A pure semiconductor at room temperature almost insulates. What makes it interesting is that <em>its conduction can be controlled</em> (by doping, an applied voltage, temperature, light). Remember "controllable conduction", not "poor conduction".</p></div>

<h3>2. Electrons and holes: two kinds of carriers</h3>
<p>A silicon atom has 14 electrons, of which the 4 outermost (valence electrons) take part in bonding. In the crystal each atom links to 4 neighbours; each bond is a pair of shared electrons (a <em>covalent bond</em>). So every atom "sees" a full 8 electrons around it, a very stable state, like a building with every door locked.</p>
<p>When a bond receives enough energy (heat or light), one electron breaks free of the bond and wanders through the crystal. It leaves behind a <strong>vacancy</strong> in the bond. That vacancy is a <strong>hole</strong>. Because an electron (negative) is missing there, the spot is positive relative to its surroundings. Each time a free electron appears, exactly one hole appears (an electron–hole pair).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Free electron</span><span class="lz-v">A real particle, negative, moving in the conduction band (the upper floor of the energy staircase in section 1).</span></div>
<div class="lz-layer"><span class="lz-k">Hole</span><span class="lz-v">Not a separate particle; a missing electron in a bond. But in calculations we treat it as a positive particle moving in the valence band.</span></div>
<div class="lz-layer"><span class="lz-k">Electron–hole pair</span><span class="lz-v">Created when energy is received; destroyed when an electron falls back into a hole (recombination), which can emit light (that is the principle of the LED, lesson 3.2).</span></div>
</div>
<p><strong>How does a hole "run"?</strong> Go back to a cinema row of 12 seats; a seat with an electron is marked e, an empty seat is marked O. An electric field pushes electrons to the left. The electron immediately to the right of the empty seat shifts left to fill it, and the seat it just left becomes the new empty seat. From far away, the empty seat moves to the right. Program 04 (code below) shows it step by step:</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

#define N 12

static void in_hang(const char *nhan, const int *ghe) {
    printf("%-9s |", nhan);
    for (int i = 0; i &lt; N; i++) printf("%c", ghe[i] ? 'e' : 'O');
    printf("|&#92;n");
}

int main(void) {
    int ghe[N];
    for (int i = 0; i &lt; N; i++) ghe[i] = 1;   // every seat holds an electron
    int lo = 2;                               // the hole starts at seat 2
    ghe[lo] = 0;
    int so_electron_nhich = 0;

    in_hang("luc dau", ghe);
    for (int buoc = 1; buoc &lt;= 8; buoc++) {
        ghe[lo] = 1;          // the electron on the right shifts left into the gap
        ghe[lo + 1] = 0;      // the seat it just left becomes the new gap
        lo++;                 // seen from afar: the hole moves RIGHT
        so_electron_nhich++;
        char nhan[16];
        snprintf(nhan, sizeof nhan, "buoc %d", buoc);
        in_hang(nhan, ghe);
    }
    printf("&#92;nlo trong di duoc %d ghe sang PHAI; moi electron chi nhich dung 1 ghe sang TRAI (%d electron da nhich).&#92;n",
           lo - 2, so_electron_nhich);
    return 0;
}</code></pre>
<div class="out">luc dau   |eeOeeeeeeeee|
buoc 1    |eeeOeeeeeeee|
buoc 2    |eeeeOeeeeeee|
buoc 3    |eeeeeOeeeeee|
buoc 4    |eeeeeeOeeeee|
buoc 5    |eeeeeeeOeeee|
buoc 6    |eeeeeeeeOeee|
buoc 7    |eeeeeeeeeOee|
buoc 8    |eeeeeeeeeeOe|

lo trong di duoc 8 ghe sang PHAI; moi electron chi nhich dung 1 ghe sang TRAI (8 electron da nhich).</div>
<p>Eight electrons each shifted just one seat left, yet the empty seat travelled eight seats right. That is how a "hole current" works: <em>no particle really travels far</em>, only the vacancy is passed along. It is like a bubble rising in a bottle of water: the bubble goes up while the water goes down to fill the space.</p>
<p><strong>Carriers move for two reasons.</strong></p>
<ul>
<li><strong>Drift:</strong> an electric field pulls carriers: electrons go against the field, holes go with it. This is the current you know from lesson 1.1 (voltage pushing current).</li>
<li><strong>Diffusion:</strong> with no field at all, carriers spread by themselves from crowded places to empty ones, like perfume spreading through a room. This is the decisive movement in the depletion region (section 4).</li>
</ul>
<p>The two carrier types are not equally "fast". In silicon at room temperature electrons are more mobile (they move more readily in a field) than holes; the textbook values used in our model are about 1350 cm²/(V·s) for electrons and 480 cm²/(V·s) for holes, so electrons are nearly three times faster. A practical consequence: in lesson 3.5 you will see that a transistor that uses electrons (NMOS) is faster than a transistor of the same size that uses holes (PMOS), so designers make the PMOS wider to balance them.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a hole is a real particle, like the positron".</strong> A hole is only a shorthand for the collective behaviour of many electrons in the valence band. But when calculating circuits, treating it as a positive particle is correct, so you need not worry; just do not confuse it with antimatter.</p></div>

<h3>3. Doping: phosphorus for n-type, boron for p-type</h3>
<p>Pure silicon conducts poorly and we want a "knob". The method: replace a very small number of silicon atoms in the lattice with a different atom. In lesson 0.1 you saw the ion implanter fire phosphorus and boron into exact regions of the wafer; this lesson explains what those atoms do once they sit in the crystal. Program 03 draws a 2D crystal lattice in text (the picture is exaggerated; in reality one impurity atom sits among millions of silicon atoms):</p>
<div class="out">--- A. Silic tinh khiet: moi nguyen tu dung du 4 lien ket, khong co electron thua, khong co cho trong ---
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si

--- B. Them 1 nguyen tu phot pho (P, co 5 electron ngoai cung) ---
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si = P =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si
P dung 4 electron de noi 4 lien ket, con 1 electron THUA -&gt; tu do chay: ban dan loai n (n = negative).
P sau khi nha electron thanh ion duong co dinh P+, cac nguyen tu van trung hoa tong the.

--- C. Them 1 nguyen tu bo (B, co 3 electron ngoai cung) ---
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si = B =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si
B chi co 3 electron nen 1 lien ket bi THIEU 1 electron = 1 LO TRONG: ban dan loai p (p = positive).
Electron o nguyen tu ke ben nhay vao lap cho trong, B thanh ion am co dinh B-.</div>
<ul>
<li><strong>Phosphorus (P)</strong> has 5 outer electrons. Four are used to bond to 4 silicon neighbours; the fifth has no bond to join and is held only loosely: the energy needed to release it is only about 0.045 eV (textbook value), the same order as the thermal energy of 0.026 eV at room temperature and only about one twenty-fifth of the 1.12 eV gap, so at room temperature nearly <em>every</em> phosphorus atom gives up its electron. Phosphorus is called a <em>donor</em>; silicon doped this way is <strong>n-type</strong> (n = negative, the majority carriers are electrons).</li>
<li><strong>Boron (B)</strong> has 3 outer electrons, one short of 4 bonds. That shortage is a hole; an electron from a neighbouring bond easily jumps in to fill it (again only about 0.045 eV), so at room temperature nearly every boron atom creates one hole. Boron is called an <em>acceptor</em>; silicon doped with boron is <strong>p-type</strong> (p = positive, the majority carriers are holes).</li>
</ul>
<p>Both types still contain some carriers of the other kind, very few: n-type has a few holes, p-type has a few electrons. We call the plentiful carrier the <strong>majority</strong> and the scarce one the <strong>minority</strong>. They are always tied together by the mass-action law: <code>n × p = ni²</code>, where n is the electron density, p the hole density and ni the carrier density of pure silicon. Analogy: a seesaw. Add many electrons and holes get filled faster so fewer remain; their product stays the same. Program 02 calculates (code below) both types at a doping density of 10<sup>16</sup> atoms per cm³:</p>
<pre><code class="language-c">// Nd: phosphorus (donor), Na: boron (acceptor), units /cm^3
// Result: n = free electrons, p = holes; always n * p = ni^2
static void carriers(double Nd, double Na, double T, double *n, double *p) {
    double ni = ni_si(T), net = Nd - Na, h = fabs(net) / 2.0;
    double major = h + sqrt(h * h + ni * ni);   // majority carrier
    double minor = ni * ni / major;             // minority carrier
    if (net &gt;= 0) { *n = major; *p = minor; } else { *n = minor; *p = major; }
}
// resistivity in ohm*cm: each carrier adds q * mobility
static double rho(double n, double p) { return 1.0 / (Q * (n * MUN + p * MUP)); }</code></pre>
<div class="out">== A. Pha phot pho (loai n), Nd = 1e16 /cm^3 ==
electron n = 1.000e+16 /cm^3   lo trong p = 4.457e+03 /cm^3
kiem tra n*p = 4.457e+19, ni^2 = 4.457e+19
dien tro suat = 0.462 ohm*cm (silic tinh khiet: 5.11e+05)
tap chat / nguyen tu silic = 1 tren 4.99e+06
trong 1 um^3 co 10000 electron tu do nho phot pho

== B. Pha bo (loai p), Na = 1e16 /cm^3 ==
electron n = 4.457e+03 /cm^3   lo trong p = 1.000e+16 /cm^3
dien tro suat = 1.300 ohm*cm</div>
<p>Reading the result: 10<sup>16</sup> phosphorus atoms per cm³ give 10<sup>16</sup> free electrons, about a million times <em>more</em> than the free electrons of pure silicon (about 10<sup>10</sup>); holes fall to about 4 × 10<sup>3</sup> (matching n × p = ni²: the check line prints two equal numbers). The impurity ratio is 1 phosphorus atom per about 5 million silicon atoms. The consequence: resistivity falls from about 5 × 10<sup>5</sup> ohm·cm to 0.46 ohm·cm, more than a million times lower. With boron the resistivity is a bit higher (1.3 ohm·cm) because holes are less mobile than electrons.</p>
<p>Sweep the doping density to see the "knob":</p>
<div class="out">== C. Quet mat do pha tap (loai n, phot pho) ==
   Nd(/cm^3)      n(/cm^3)       p(/cm^3)    rho(ohm*cm)   giam_so_voi_tinh_khiet
   1e+14   1.000e+14   4.457e+05   4.623e+01   x1.11e+04
   1e+15   1.000e+15   4.457e+04   4.623e+00   x1.11e+05
   1e+16   1.000e+16   4.457e+03   4.623e-01   x1.11e+06
   1e+17   1.000e+17   4.457e+02   4.623e-02   x1.11e+07
   1e+18   1.000e+18   4.457e+01   4.623e-03   x1.11e+08</div>
<p>Each time you dope ten times more, resistivity falls about ten times. (This model keeps mobility constant; in reality mobility drops when doping is very heavy, so the real curve is a little flatter at the high-density end.)</p>
<p><strong>In a chip the regions are so small that you can count individual atoms.</strong> Part D: a block only 30 nm on a side, doped heavily (10<sup>18</sup> atoms/cm³):</p>
<div class="out">== D. Mot vung nho trong chip: 30 nm x 30 nm x 30 nm, Nd = 1e18 ==
the tich 2.70e-17 cm^3 -&gt; so nguyen tu phot pho = 27</div>
<p>Only about 27 phosphorus atoms. The impurity count is so small that random fluctuation, "25 today, 30 tomorrow", already changes the behaviour of an individual transistor. This is one reason cutting-edge chips are hard and expensive to make (see lesson 0.1 again).</p>
<p><strong>Counter-doping to change type.</strong> If a region is already doped with phosphorus (10<sup>16</sup>) and boron is implanted as well, the two compensate: electrons from phosphorus are partly filled by holes from boron. Whoever has more wins (part E):</p>
<div class="out">== E. Pha doi nghich (compensation): Nd = 1e16 va them Na ==
      Na(/cm^3)      n(/cm^3)       p(/cm^3)   loai
   0.00e+00   1.000e+16   4.457e+03   n
   3.00e+15   7.000e+15   6.367e+03   n
   9.00e+15   1.000e+15   4.457e+04   n
   1.10e+16   4.457e+04   1.000e+15   p
   3.00e+16   2.228e+03   2.000e+16   p</div>
<p>With boron at 3 × 10<sup>15</sup> the region stays n-type but only 7 × 10<sup>15</sup> electrons remain (the difference). When boron exceeds phosphorus (1.1 × 10<sup>16</sup> versus 10<sup>16</sup>), the region <em>flips</em> to p-type. That is how, on one wafer, a region of n-type can be "carved" inside a p-type base without joining another material: it is how CMOS gets both NMOS and PMOS (lesson 3.5).</p>
<p><strong>At a high enough temperature, doping stops mattering.</strong> Part F finds the temperature at which thermally generated carriers (ni) equal the entire 10<sup>16</sup> doping level:</p>
<div class="out">== F. Nhiet do nao thi silic pha Nd = 1e16 mat 'tinh n' (ni = Nd)? ==
mo hinh tho: khoang 739 K (466 do C)</div>
<p>This is a crude model (the real band gap narrows slightly when hot), meant only for the order of magnitude: around several hundred degrees Celsius lightly doped silicon no longer "remembers" whether it is n or p, and every device made from it stops working properly. That is why chips have a maximum operating temperature, often around 125–150 °C for many ICs, much lower than this model: besides losing its "memory", leakage soars and reliability and lifetime fall long before that point.</p>
<div class="callout ok"><p><strong>Inside the chip, three sentences.</strong> The registers, memory and counters you program are made of millions of transistors; each transistor is a combination of n and p regions placed side by side. When you write a bit into the PORTB register, physically a voltage reaches the gate of a few transistors and changes the carriers in the region under it (lesson 3.4). It all starts from who the majority carrier is in each region, exactly as you just learned.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "n-type is negatively charged, p-type is positively charged".</strong> Wrong. Both types are <em>electrically neutral</em> overall: a phosphorus atom has 15 protons and 15 electrons, and when it gives up one electron it becomes a fixed positive ion exactly equal to the free electron just created. The letters n and p only say what the <em>majority carrier</em> is, not what charge the region carries.</p></div>

<h3>4. The depletion region: where n meets p</h3>
<p>Now join a block of p-type to a block of n-type as one continuous crystal. The border is called the <strong>PN junction</strong>. What happens at once? The n side is full of electrons, the p side is short of them; the p side is full of holes, the n side is short of them. Carriers <em>diffuse</em> across each other: electrons from n to p, holes from p to n. When an electron crosses to the p side it meets a hole and the two annihilate (recombination). The consequences:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Diffusion</span><span class="lz-d">Electrons spill from n to p, holes spill from p to n, like two scents spreading into each other.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ions are left behind</span><span class="lz-d">Where electrons left the n side, fixed positive phosphorus ions remain; where holes left the p side, fixed negative boron ions remain.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">An electric field</span><span class="lz-d">The two layers of opposite ions create a field pointing from n to p that pushes the diffusing carriers back.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Balance</span><span class="lz-d">Drift from the field exactly cancels diffusion: net current is zero, and the depletion region stops growing and stays stable.</span></div>
</div>
<p>The layer in the middle has almost no free carriers, hence the name <strong>depletion region</strong> (depleted of carriers). It holds only fixed ions, so it acts as a thin insulating layer between two conducting regions. Analogy: two football teams on two halves of the pitch; players spill across, leaving two empty strips on either side of the halfway line; those two strips are the depletion region.</p>
<p>The field in the depletion region creates a potential difference called the <strong>built-in potential</strong> (Vbi), from a few tenths of a volt to about one volt depending on doping density. The formula and the width of the depletion region (the textbook depletion approximation: assume no carriers inside the region and electrical neutrality outside it) are written as a C function below:</p>
<pre><code class="language-c">typedef struct { double Vbi, W, xn, xp, Emax; } PN;   // units: V, cm, cm, cm, V/cm

static PN tinh_pn(double Na, double Nd, double T) {
    double ni = ni_si(T), Vt = K_EV * T;              // Vt = kT/q, in volts
    PN r;
    r.Vbi = Vt * log(Na * Nd / (ni * ni));            // built-in potential
    r.W = sqrt(2.0 * EPS_SI * r.Vbi / Q * (1.0 / Na + 1.0 / Nd));   // depletion width
    r.xn = r.W * Na / (Na + Nd);                      // part reaching into the n side
    r.xp = r.W * Nd / (Na + Nd);                      // part reaching into the p side
    r.Emax = Q * Nd * r.xn / EPS_SI;                  // peak field, right at the junction
    return r;
}</code></pre>
<p>Result for symmetric doping on both sides, 300 K, no external voltage:</p>
<div class="out">== A. Vung ngheo khi pha doi xung Na = Nd (300 K, 0 V) ==
   Na=Nd(/cm^3)   Vbi(V)    W(um)    Emax(V/cm)
   1e+15        0.616    1.2624   9.762e+03
   1e+16        0.735    0.4361   3.372e+04
   1e+17        0.854    0.1486   1.149e+05
   1e+18        0.973    0.0502   3.880e+05</div>
<p>Reading it: heavier doping gives a slightly higher Vbi, but the depletion region becomes <em>much thinner</em>: from about 1.26 µm (10<sup>15</sup> doping) down to about 0.05 µm (10<sup>18</sup>). The last column is the largest field in the depletion region, from roughly 10 thousand to nearly 400 thousand volts per cm, because a difference of less than one volt sits across a distance under a micrometre. A field this large exists only in the microscopic features inside chips.</p>
<p>A more common case is <em>asymmetric</em> doping: one side very heavy, the other light.</p>
<div class="out">== B. Pha khong doi xung: Na = 1e18 (p rat nang), Nd = 1e15 (n nhe) ==
Vbi = 0.795 V, W = 1.014 um
lan sang phia n: 1.013 um, lan sang phia p: 0.00101 um (phan lon nam o phia pha nhe)
W bang khoang 1868 o mang tinh the silic (moi o 0.5431 nm)</div>
<p>The depletion region reaches almost entirely into the lightly doped side (over 1 µm), and only about a thousandth of a µm into the heavy side. Rule of thumb: <em>the depletion region burrows into the lightly doped side</em>. A width of about 1 µm is still thousands of crystal cells (each 0.5431 nm), thick enough to act as a thin insulating layer.</p>
<p><strong>Checking with numerical integration.</strong> To make sure the formula does not contradict itself, part C of program 05 rebuilds the depletion region by summing slice after slice of charge: charge density (negative on the p side, positive on the n side) → the field grows step by step → the voltage is the area under the field curve. If everything is consistent, the total must equal Vbi:</p>
<div class="out">== C. Kiem lai bang tich phan so (Na = Nd = 1e16) ==
   x(um)   mat do dien tich(C/cm^3)   E(V/cm)
   -0.191   -1.602e-03              -4.232e+03
   -0.136   -1.602e-03              -1.266e+04
   -0.082   -1.602e-03              -2.109e+04
   -0.027   -1.602e-03              -2.952e+04
   +0.027   +1.602e-03              -2.949e+04
   +0.082   +1.602e-03              -2.106e+04
   +0.136   +1.602e-03              -1.263e+04
   +0.191   +1.602e-03              -4.198e+03
tich phan |E| dx = 0.7352 V   (cong thuc Vbi = 0.7352 V)</div>
<p>The negative sign of E means the field points from the n side to the p side (along the x axis from p to n). The field is zero at both edges, strongest in the middle (at the junction surface), and the area under the curve comes out as exactly 0.7352 V, matching the formula. Two independent calculations give the same number: that is how you check a model.</p>
<p>Program 07 (Node) lets you change the doping density and the temperature yourself; see "Step-by-step run". What to remember now: <strong>the depletion region is a thin insulating layer that forms by itself where n meets p, has an electric field inside, and its width depends on the doping density.</strong> Lesson 3.2 will show that an applied voltage makes this layer thinner (current flows: the diode conducts) or thicker (current blocked: the diode is off); in lesson 2.4 you already used that result without knowing the reason.</p>
<div class="callout warn"><p><strong>Two numbers of the same size but not equal.</strong> The built-in potential Vbi (about 0.6–1 V in the table above) and the diode's "forward voltage of 0.6–0.7 V" (lesson 2.4) are closely related but not the same: when a forward voltage is applied, the high barrier Vbi is lowered, and the current depends on that lowering <em>exponentially</em> (that is exactly the curve of lesson 2.4). Details in lesson 3.2.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "measure across an unpowered diode and you will read 0.7 V, like a little battery".</strong> No. The built-in potential is real, but it is not a source of power: when you touch the probes to the two ends, the metal–semiconductor contacts create additional potentials that cancel it exactly, and the meter reads 0 V. Otherwise you would have a free battery running forever, which breaks conservation of energy. Current flows only when an external source is applied.</p></div>

<h3>5. Inside chips and circuits: PN junctions everywhere</h3>
<p><strong>Every transistor is a layered sandwich n–p–n or p–n–p.</strong> In lessons 3.3 and 3.4 you will see that the BJT transistor is three regions n–p–n or p–n–p, while the MOSFET has two n regions (source and drain) in a p base; between each pair of regions there is a depletion region. Controlling a transistor really means controlling the depletion region or the conducting channel inside it.</p>
<p><strong>Microcontroller pins have protection diodes.</strong> CMOS chips typically have, at each pin, two PN junctions: one from the pin up to the VCC rail, one from GND up to the pin (the exact structure differs between chips; each chip's datasheet describes it). While the pin voltage stays between GND and VCC, both diodes are reverse biased and are "not there". But if the pin is pulled above VCC by roughly half a volt or more, the diode on the VCC side starts to conduct and pushes current into the supply rail. That is why the ATmega328P datasheet lists the absolute maximum voltage on a pin (except RESET) as −0.5 V to VCC + 0.5 V (section 28.1 "Absolute Maximum Ratings").</p>
<p><strong>What if you connect a 5 V signal to a pin of a chip running at 3.3 V?</strong> Program 06 computes the current through that junction under the assumptions in the file header (clamp diode up to VCC = 3.3 V, a 5 V signal source through a resistor R, VCC held firmly):</p>
<pre><code class="language-c">// Vd(I): forward voltage at current I (inverted Shockley, Is = 1e-12 A)
static double vd_cua_dong(double I) { return K_EV * 300.0 * log(I / 1e-12 + 1.0); }

// find I with I * R = Vin - VCC - Vd(I), by bisection
static double dong_qua_kep(double Vin, double Vcc, double R) {
    double lo = 0.0, hi = (Vin - Vcc) / R;            // current cannot exceed (Vin-Vcc)/R
    for (int i = 0; i &lt; 100; i++) {
        double mid = (lo + hi) / 2.0;
        double sai = mid * R - (Vin - Vcc - vd_cua_dong(mid));
        if (sai &lt; 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2.0;
}</code></pre>
<div class="out">== Tin hieu 5.0 V vao chan chip 3.3 V qua dien tro R ==
      R(ohm)    dong qua diode kep(mA)   Vd(V)   chan o(V)
        100          11.022              0.598   3.898
        330           3.431              0.568   3.868
       1000           1.160              0.540   3.840
       4700           0.255              0.500   3.800
      10000           0.122              0.481   3.781
      22000           0.056              0.461   3.761

R = 0 ohm: (5 - 3.3 - Vd) / 0 -&gt; chi nguon tin hieu hoac day dan gioi han dong; khong gi trong mach hanh chiu.
Gioi han tuyet doi ATmega328P (datasheet): chan trong -0.5 V ... VCC + 0.5 V.</div>
<p>Reading it: the pin voltage is "clamped" at roughly 3.76–3.90 V (VCC plus the diode drop). If you apply the ATmega328P's "VCC + 0.5 V" rule to this 3.3 V chip (only to compare the scale; other chips state other numbers), the limit is 3.8 V: with R = 100 Ω the pin reaches 3.898 V, over the limit; from R = 10 kΩ upward the pin stays below 3.8 V. The current into the pin is from 0.056 up to 11 mA depending on the resistor. The maximum clamp current allowed is stated per chip in its datasheet, and you must look it up rather than guess: open the "Absolute Maximum Ratings" section and find "DC current per I/O pin" (the ATmega328P lists 40 mA; the ESP32 has its own limits). Treat the 0.056–11 mA results above as numbers to compare against that value, not as proof that a given resistor is safe. With R = 0 (direct connection) nothing limits the current, and the junction and even the 3.3 V rail may well be damaged.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "just add a 10 kΩ resistor and you can connect 5 V to a 3.3 V chip".</strong> That only <em>limits the current</em> and does not fix the root problem: current still flows into the 3.3 V rail, and if the circuit draws little, that current can lift the rail above 3.3 V. Many 3.3 V chips, the ESP32 among them, do not tolerate 5 V on a pin (read each chip's datasheet). The right way is to shift the logic level with a voltage divider or a dedicated level-shifter (lesson 4.4), not to rely on a clamp diode.</p></div>
<div class="callout danger"><p><strong>Static electricity (ESD, electrostatic discharge).</strong> A person walking on carpet or taking off a sweater can build up thousands of volts. When you touch a chip pin, that charge discharges through the PN junctions and the thin oxide inside in a split second: enough to damage the chip without you seeing anything. The pin protection structures survive most small discharges, but not all. Hold the board by its edges, avoid touching chip pins directly, store the KIT in an anti-static bag, and touch a grounded metal object before handling components. This lesson involves no 220 V mains.</p></div>
<div class="note-ct"><p><strong>Connection to what you are doing.</strong> When you run a Next.js/Express/PostgreSQL web service on a VPS, the server sits in a data centre that is cooled continuously. The basic reason matches section 1: the hotter silicon gets, the more leakage and errors it has. An IoT board in a sealed box in the sun heats up too; that is why outdoor IoT devices choose chips with a wide temperature range.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>Electrons and holes cannot be "seen" in a circuit simulator, so the "seeing" part of this lesson is the numeric programs above (the "Step-by-step run" section). A measurable consequence of the depletion region can be seen in a circuit simulator with <strong>Falstad</strong>: https://www.falstad.com/circuit/ (runs in the browser, no login). If you follow the university lab, Tinkercad Circuits (https://www.tinkercad.com/circuits, needs a free Autodesk account, which you used in IOT102) has a diode as well.</p>
<p><strong>Experiment: a diode lets current go one way only.</strong> Build a circuit of an AC source, a diode and a series resistor to ground:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>Connects to</th></tr></thead>
<tbody>
<tr><td>AC source, 5 V amplitude</td><td>+</td><td>Anode of the diode (the p-type side)</td></tr>
<tr><td>Diode</td><td>Cathode (n-type side, usually the banded end)</td><td>One end of the 1 kΩ resistor</td></tr>
<tr><td>1 kΩ resistor</td><td>Other end</td><td>Ground (and the − pin of the source)</td></tr>
</tbody>
</table>
<p>How: open the page, right-click an empty area and choose the add-component entry (menu names may differ slightly by version, usually the groups "Passive Components", "Active Components", "Inputs and Sources"), place the AC source, the diode and the resistor, then wire them by dragging between terminals. Usually, when you hover over a component, Falstad shows its voltage and current at the bottom corner of the window.</p>
<p><strong>You will see</strong> (a description of the expected result, not real run output): during the positive half-cycle current flows through the resistor and the voltage on the resistor follows the source but about 0.6–0.8 V lower (the potential barrier of the depletion region is lowered, lesson 3.2 explains; Falstad's diode model decides the exact figure); during the negative half-cycle current is almost zero and almost all of the source voltage falls across the diode. To try the "thicker depletion region" case, flip the diode (delete it and redraw it the other way round): now almost no current flows in the positive half-cycle, the opposite of before. If you add a Scope (to see voltage over time, add it by right-clicking a component), you see a "clipped" half-wave.</p>
<p>Wokwi is for firmware; this lesson has no firmware, so it is not used.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>Requirements: a Mac or Windows machine with Node 22 or later and a C compiler (<code>cc</code> or <code>gcc</code>; on a Mac run <code>xcode-select --install</code> once). Create an empty folder. <strong>Step 1:</strong> copy the code from section 2 (the cinema row) into <code>04-lo-trong-di-chuyen.c</code>, then compile and run:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 04-lo-trong-di-chuyen 04-lo-trong-di-chuyen.c
./04-lo-trong-di-chuyen</code></pre>
<p>You should see exactly the eight lines "buoc 1…8" as in section 2, with the letter O (the hole) drifting to the right. <strong>Step 2:</strong> copy the Node code below into <code>07-may-tinh-pn.mjs</code>. It uses the same formulas as the C functions in sections 3 and 4 but lets you <em>change the numbers</em> from the command line:</p>
<pre><code class="language-javascript">// 07-may-tinh-pn.mjs — a semiconductor calculator in Node
// Usage: node 07-may-tinh-pn.mjs [Nd] [Na] [T]
// Nd: phosphorus on the n side, Na: boron on the p side (/cm^3), T: kelvin
const K_EV = 8.617333262e-5, Q = 1.602176634e-19, EPS_SI = 11.7 * 8.8541878128e-14, MUN = 1350, MUP = 480;
const [Nd, Na, T] = [process.argv[2] ?? '1e16', process.argv[3] ?? '1e16', process.argv[4] ?? '300'].map(Number);
if (![Nd, Na, T].every((v) =&gt; Number.isFinite(v) &amp;&amp; v &gt; 0)) { console.log('tham so khong hop le'); process.exit(1); }
const ni = Math.sqrt(2.8e19 * 1.04e19) * (T / 300) ** 1.5 * Math.exp(-1.12 / (2 * K_EV * T));
console.log(&#96;T = &#36;{T} K, ni = &#36;{ni.toExponential(3)} /cm^3&#96;);
function mot_phia(ten, dop) {   // a region doped with ONE kind of impurity
  const major = dop / 2 + Math.sqrt((dop / 2) ** 2 + ni * ni), minor = (ni * ni) / major;
  const [n, p] = ten === 'n' ? [major, minor] : [minor, major];
  console.log(&#96;phia &#36;{ten}: n = &#36;{n.toExponential(3)}, p = &#36;{p.toExponential(3)}, dien tro suat = &#36;{(1 / (Q * (n * MUN + p * MUP))).toExponential(3)} ohm*cm&#96;);
}
mot_phia('n', Nd);
mot_phia('p', Na);
const Vbi = K_EV * T * Math.log((Na * Nd) / (ni * ni));   // built-in potential
const W = Math.sqrt(((2 * EPS_SI * Vbi) / Q) * (1 / Na + 1 / Nd));   // depletion width
console.log(&#96;tiep giap PN: Vbi = &#36;{Vbi.toFixed(3)} V, vung ngheo W = &#36;{(W * 1e4).toFixed(4)} um&#96;);</code></pre>
<p><strong>Step 3:</strong> run it with the defaults (both sides doped 10<sup>16</sup>, 300 K):</p>
<pre><code class="language-bash">node 07-may-tinh-pn.mjs</code></pre>
<div class="out">T = 300 K, ni = 6.676e+9 /cm^3
phia n: n = 1.000e+16, p = 4.457e+3, dien tro suat = 4.623e-1 ohm*cm
phia p: n = 4.457e+3, p = 1.000e+16, dien tro suat = 1.300e+0 ohm*cm
tiep giap PN: Vbi = 0.735 V, vung ngheo W = 0.4361 um</div>
<p>The numbers match the C program: resistivity 0.462 ohm·cm on the n side, 1.300 ohm·cm on the p side, Vbi = 0.735 V, depletion region 0.4361 µm. <strong>Step 4:</strong> change the parameters: the n side much more heavily doped (10<sup>17</sup>), the p side light (10<sup>15</sup>), at 350 K (about 77 °C):</p>
<pre><code class="language-bash">node 07-may-tinh-pn.mjs 1e17 1e15 350</code></pre>
<div class="out">T = 350 K, ni = 1.857e+11 /cm^3
phia n: n = 1.000e+17, p = 3.449e+5, dien tro suat = 4.623e-2 ohm*cm
phia p: n = 3.449e+7, p = 1.000e+15, dien tro suat = 1.300e+1 ohm*cm
tiep giap PN: Vbi = 0.657 V, vung ngheo W = 0.9264 um</div>
<p>Two things change: Vbi drops (0.657 V) and the depletion region gets thicker (0.9264 µm), following the rule "the lightly doped side decides the width". On the n side, the minority holes rise to 3.449 × 10<sup>5</sup> per cm³, against 4.457 × 10<sup>3</sup> at 300 K with 10<sup>16</sup> doping (the table in section 3). This time the n side is doped ten times more, which on its own would cut minority holes ten times; yet they still rise about 77 times, because with only 50 degrees more, ni² grows about 770 times. Minority carriers are very sensitive to temperature.</p>
<p>(This part runs on your own machine; the logic uses the same formulas as the C functions in sections 3 and 4, only the language differs. Using two languages for the same calculation is a familiar cross-check in embedded development.)</p>

<h3>How it is done at a company</h3>
<p>You do not dope silicon when writing firmware, but you live with its consequences every day. The real process at a hardware/IoT company:</p>
<ul>
<li><strong>Read "Absolute Maximum Ratings" before the first power-up.</strong> Every pin has an absolute maximum voltage; exceeding it destroys the junction inside. The person reviewing the schematic checks each line: does a 5 V sensor signal entering a 3.3 V pin pass through level shifting, and do lines leaving the board (USB port, long sensor cables) have surge and static protection parts.</li>
<li><strong>Check the temperature range.</strong> The datasheet states the operating temperature and the maximum junction temperature; a device placed outdoors or in a vehicle must use a chip of the right grade (automotive uses AEC-Q100 qualified chips). Test engineers put the board in a temperature chamber to test both hot and cold.</li>
<li><strong>ESD procedures on the shop floor.</strong> Grounded wrist straps, anti-static mats, anti-static bags; chips returned as faulty are often examined for signs of overvoltage or electrostatic discharge.</li>
<li><strong>Process engineers at a chip fab</strong> measure the doped layer with a four-point probe (resistance) and analyse the impurity density by depth (SIMS); that is checking exactly what you calculated in section 3.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>"What type is silicon doped with phosphorus, and why?"</strong> — n-type. Phosphorus has 5 outer electrons, uses 4 for bonding, and the 5th becomes a free carrier; the remaining phosphorus atom is a fixed positive ion, so the region stays electrically neutral.</li>
<li><strong>"What is the depletion region and how does it change with heavier doping?"</strong> — The layer where n meets p, with no free carriers left, only fixed ions and a built-in electric field. Heavier doping makes it thinner and the field larger; it reaches mostly into the lightly doped side.</li>
<li><strong>"Why do chips have a temperature limit?"</strong> — Heat creates electron–hole pairs very quickly (exponentially); leakage rises, the doped regions lose their distinction, and reliability falls. The datasheet states the operating and maximum junction temperature; the design must stay within that range.</li>
</ul>

<h3>Related knowledge: links to other lessons</h3>
<ul>
<li>The next lesson, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">3.2 The PN junction: how a diode really works</a>, applies a voltage to the depletion region and explains the threshold voltage, why LEDs glow, and solar cells.</li>
<li>Lessons <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3 The BJT transistor</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFETs</a> use exactly these n and p regions as switches.</li>
<li>Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Logic levels</a> teaches how to convert 5 V to 3.3 V properly (mentioned in section 5).</li>
<li>The course <a href="/courses/computer-organization-and-architecture">CEA201 Computer Organization and Architecture</a> continues from transistors to logic gates and the CPU; the course <a href="/courses/mathematics-for-engineering">MAE101 Mathematics for Engineering</a> supports the exponentials and logarithms used here.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do all the steps in "Step-by-step run": run the cinema-row program and <code>07-may-tinh-pn.mjs</code> with the defaults.</li>
<li>Run <code>node 07-may-tinh-pn.mjs 1e18 1e18 300</code> then <code>node 07-may-tinh-pn.mjs 1e15 1e15 300</code>; note Vbi and the depletion width in both cases.</li>
<li>Add a line at the end of the function <code>mot_phia</code> that prints the product n × p; compare it with ni² (print ni * ni as well). The two numbers must be equal.</li>
<li>On Falstad, build the diode circuit with an AC source as in the 🔌 section; watch the current with the diode forward and then reversed, and note the difference.</li>
</ol><p><strong>Done when:</strong> you have (a) 10<sup>18</sup> doping: Vbi = 0.973 V, depletion width 0.0502 µm; 10<sup>15</sup> doping: Vbi = 0.616 V, depletion width 1.2624 µm (exactly what the program prints, meaning heavier doping gives a much thinner depletion region); (b) the product n × p equals ni² on both sides; (c) on Falstad you see current flow in only one half-cycle when the diode is forward, and almost none in the positive half-cycle when it is reversed.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Semiconductor</span><span class="v">A material whose conductivity lies between metals and insulators and can be adjusted.</span></div>
<div class="kv"><span class="k">Band gap</span><span class="v">The energy an electron must receive to reach the conduction band; about 1.12 eV for silicon.</span></div>
<div class="kv"><span class="k">Hole</span><span class="v">A missing electron in a bond, behaving like a positive particle.</span></div>
<div class="kv"><span class="k">Doping</span><span class="v">Deliberately adding a very small amount of foreign atoms to choose the type and number of carriers.</span></div>
<div class="kv"><span class="k">n-type / p-type</span><span class="v">The majority carrier is electrons (phosphorus doping) / holes (boron doping).</span></div>
<div class="kv"><span class="k">Majority / minority carriers</span><span class="v">The plentiful / scarce carrier type in a region; the product n × p always equals ni².</span></div>
<div class="kv"><span class="k">PN junction</span><span class="v">Where a p-type region touches an n-type region in the same crystal.</span></div>
<div class="kv"><span class="k">Depletion region</span><span class="v">The layer at a PN junction with no free carriers, only fixed ions and an electric field.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Pure silicon at room temperature almost insulates (about one free electron per several trillion atoms); the band gap is 1.12 eV, and heat raises the carrier count exponentially.</li>
<li>Silicon beat germanium thanks to a wider gap, plentiful raw material and the natural insulating oxide SiO<sub>2</sub>.</li>
<li>The carriers are electrons (negative) and holes (a missing electron behaving as positive); a hole "running" is many electrons each shifting one place.</li>
<li>Phosphorus (5 outer electrons) makes n-type; boron (3 outer electrons) makes p-type; the region stays electrically neutral; n × p = ni².</li>
<li>One impurity per few million atoms is enough to cut resistivity more than a million times; in cutting-edge chips a region is so small that it holds only a few dozen impurity atoms.</li>
<li>Where n meets p a depletion region forms with a built-in potential from a few tenths of a volt to about one volt; heavy doping makes it thin, and it burrows into the lightly doped side.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Read it to see real diodes, their symbol and how they are used in circuits, continuing from this lesson's depletion region.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">A circuit simulator in the browser, no account needed: build a diode with an AC source to see current go one way.</span></span>
</a>
<a class="link-card" href="https://www.nobelprize.org/prizes/physics/2014/press-release/" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Nobel Prize in Physics 2014 — efficient blue LEDs</span><span class="lc-sub">A true story of one semiconductor junction changing the whole lighting industry, related to lesson 3.2.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Silic, pha tạp, bán dẫn loại n và loại p</span>
<h2>Silic tinh khiết dẫn điện rất kém; chỉ cần pha vào vài nguyên tử lạ trên mỗi vài triệu nguyên tử, ta chọn được hạt tải là electron (loại n) hay lỗ trống (loại p) — và chỗ hai loại gặp nhau sinh ra vùng nghèo</h2>
<p class="lead">Mọi con chip trong KIT của bạn, từ ATmega328P tới ESP32, đều nằm trên một mảnh silic. Bài này mở chương bán dẫn bằng câu hỏi gốc: vì sao là silic, "electron" và "lỗ trống" thật ra là gì, nguyên tử phốt pho và bo biến silic thành loại n và loại p ra sao, và chuyện gì xảy ra ở chỗ hai loại chạm nhau (vùng nghèo, nền tảng của diode, LED, transistor). Mọi con số đều ra từ chương trình C/Node chạy thật, ghi rõ giả định; bài sau (3.2) dùng ngay những gì bạn hiểu ở đây để giải thích diode.</p>

<h3>0. Silic nằm ở đâu quanh bạn, và bài này nối với bài nào</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy tưởng tượng một rạp chiếu phim. Nếu <em>mọi ghế đều kín người</em>, không ai di chuyển được: đó là chất cách điện. Nếu <em>cả rạp trống</em> thì ai cũng chạy tự do: đó là kim loại (đồng có vô số electron tự do). Silic tinh khiết là rạp <em>gần như kín</em> nhưng không hẳn: gần như mọi ghế có người, hầu như không có ghế trống để ai nhích. Pha tạp là việc bạn cố ý <em>thêm vài người đứng thừa</em> (loại n) hoặc <em>bớt vài người, để lại vài ghế trống</em> (loại p). Chỉ vài người thừa hay vài ghế trống thôi là đủ để cả hàng ghế bắt đầu "chảy".</p>
<p>Ba tình huống thật bạn sẽ gặp:</p>
<ul>
<li><strong>Lab ở trường (FPTU):</strong> bạn mượn KIT Arduino ở thư viện; con chip ATmega328P trên board và con LED bạn cắm đều là bán dẫn. Bạn cầm chúng bằng tay: chạm vào chân chip khi tay đang tích tĩnh điện có thể phá tiếp giáp bên trong (mục 5 nói rõ vì sao).</li>
<li><strong>Đồ án nhóm:</strong> nhóm bạn dùng ESP32 (3,3 V) lẫn cảm biến 5 V và có người nối thẳng. Chip hỏng hay không phụ thuộc vào một cấu trúc nhỏ xíu ở chân chip, được làm từ chính những vùng loại n/loại p của bài này.</li>
<li><strong>Đi làm (OJT):</strong> khi đọc datasheet bạn gặp những dòng như "Absolute Maximum Ratings" (giá trị tối đa tuyệt đối) và "Operating Temperature" (nhiệt độ làm việc). Hai dòng đó bắt nguồn từ vật lý bán dẫn bạn sắp học: nhiệt độ làm silic dẫn thêm, và điện áp quá lớn phá tiếp giáp.</li>
</ul>
<p>↪ <strong>Đã học ở IOT102:</strong> bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Đọc hiểu linh kiện trong bộ KIT</a> nói diode mắc ngược ngang cuộn dây dập xung điện áp; bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">2.2 Bên trong ATmega328</a> cho thấy chip có bộ nhớ, xung nhịp và chân. Bài này đi sâu hơn một bậc: <em>vật liệu</em> tạo ra những thứ đó là gì và vì sao chúng chạy được. Trong khoá này, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-1-chip-lam-the-nao">0.1</a> kể silic được tinh chế và cắt thành wafer, pha tạp bằng máy cấy ion; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">0.2</a> dùng transistor như công tắc; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a> dùng diode và LED. Bài 3.1 trả lời câu hỏi còn treo: <em>bên trong</em> mấy thứ đó có gì.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Silic</span><span class="lz-d">Tinh thể 4 liên kết mỗi nguyên tử; tinh khiết thì gần như không có hạt tải tự do.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Electron và lỗ trống</span><span class="lz-d">Hai loại hạt tải: electron mang điện âm, lỗ trống là chỗ thiếu electron, cư xử như hạt mang điện dương.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Pha tạp</span><span class="lz-d">Phốt pho (5 electron ngoài cùng) → loại n; bo (3 electron ngoài cùng) → loại p.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Vùng nghèo</span><span class="lz-d">Chỗ loại n chạm loại p: hạt tải trôi qua nhau, để lại lớp ion cố định tạo điện trường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trong chip và mạch</span><span class="lz-d">Diode, LED, transistor và diode bảo vệ chân đều là những tiếp giáp như vậy.</span></div>
</div>

<h3>1. Vì sao là silic: dẫn, cách điện và "bán" dẫn</h3>
<p>Về chuyện dẫn điện, vật chất chia thành ba nhóm. Bảng dưới cho điện trở suất (<em>resistivity</em>, đại lượng nói một khối vật liệu cản dòng điện đến mức nào, đơn vị ohm·cm; số càng lớn càng cách điện). Hai con số silic là kết quả của chương trình 01 và 02 ở dưới (mô hình ví dụ ở 300 K, tức khoảng 27 °C), số đồng là giá trị tra cứu.</p>
<table>
<thead><tr><th>Nhóm</th><th>Ví dụ</th><th>Hạt tải tự do</th><th>Điện trở suất (ohm·cm)</th></tr></thead>
<tbody>
<tr><td>Dẫn điện</td><td>Đồng</td><td>Vô số: mỗi nguyên tử góp electron tự do</td><td>khoảng 1,7 × 10<sup>-6</sup> (tra cứu)</td></tr>
<tr><td>Bán dẫn, tinh khiết</td><td>Silic không pha</td><td>Rất ít</td><td>khoảng 5 × 10<sup>5</sup> (mô hình bài này)</td></tr>
<tr><td>Bán dẫn, đã pha tạp</td><td>Silic pha phốt pho, 1 tạp chất trên khoảng 5 triệu nguyên tử</td><td>Vừa đủ, do ta chọn</td><td>khoảng 0,46 (mô hình bài này)</td></tr>
<tr><td>Cách điện</td><td>Thuỷ tinh, thạch anh</td><td>Gần như không</td><td>vượt xa silic tinh khiết</td></tr>
</tbody>
</table>
<p>Cái đáng giá của bán dẫn nằm ở hai dòng giữa: cùng một vật liệu, chỉ khác lượng tạp chất, điện trở suất thay đổi cỡ <em>một triệu lần</em>. Kim loại không có "núm vặn" như thế; cách điện cũng không. Đó là lý do ta xây công tắc, van một chiều và bộ khuếch đại từ bán dẫn.</p>
<p><strong>Khe cấm: bậc thang năng lượng của electron.</strong> Trong tinh thể, electron không được phép có năng lượng tuỳ ý mà chỉ nằm ở hai "dải" cách nhau một khoảng cấm. Hình dung một toà nhà hai tầng: tầng dưới (vùng hoá trị, <em>valence band</em>) ghế đã kín, tầng trên (vùng dẫn, <em>conduction band</em>) ghế còn trống, ở giữa là khoảng cách bạn phải "leo" qua, gọi là khe cấm (<em>band gap</em>). Electron ở tầng trên (vùng dẫn) tải dòng tự do. Tầng dưới (vùng hoá trị) gần đầy nên gần như không tải dòng, nhưng mỗi electron lên tầng trên để lại một ghế trống, tức một lỗ trống, và lỗ trống đó cũng tải dòng (mục 2). Muốn lên tầng trên, electron cần nhận một lượng năng lượng bằng khe cấm. Đơn vị năng lượng thường dùng ở đây là electron-vôn (eV): năng lượng một electron nhận được khi đi qua chênh lệch điện áp 1 V.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vùng dẫn (tầng trên)</span><span class="lz-v">Ghế gần như trống. Electron ở đây chạy tự do, tạo dòng điện.</span></div>
<div class="lz-layer"><span class="lz-k">Khe cấm (khoảng cách giữa hai tầng)</span><span class="lz-v">Không electron nào được "đứng" ở đây. Silic: khoảng 1,12 eV. Muốn qua phải nhận năng lượng từ nhiệt, ánh sáng hoặc điện trường.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng hoá trị (tầng dưới)</span><span class="lz-v">Ghế gần như kín. Electron ở đây bị giữ trong các liên kết giữa các nguyên tử. Electron rời đi để lại một chỗ trống: lỗ trống (mục 2).</span></div>
</div>
<p>Năng lượng nhiệt trung bình ở nhiệt độ phòng, kT, chỉ khoảng 0,026 eV, nhỏ hơn khe cấm của silic hơn bốn mươi lần. Vì vậy ở nhiệt độ phòng chỉ rất, rất ít electron lên được tầng trên. Chương trình 01 đếm thử bằng một mô hình công thức (giả định ghi ngay trong đầu tệp: khe cấm 1,12 eV coi như không đổi, hai hằng số mật độ trạng thái là giá trị giáo trình):</p>
<pre><code class="language-c">static inline double ni_si(double T) {   // mật độ hạt tải riêng của silic (/cm^3)
    const double Eg = 1.12;              // khe cấm 1,12 eV, coi như không đổi
    const double Nc = 2.8e19, Nv = 1.04e19;   // mật độ trạng thái ở 300 K (giả định)
    return sqrt(Nc * Nv) * pow(T / 300.0, 1.5) * exp(-Eg / (2.0 * K_EV * T));
}</code></pre>
<p>Kết quả (phần A và B của chương trình 01):</p>
<div class="out">== A. Ba loại vật liệu, ba cách dẫn điện (điện trở suất, ohm*cm) ==
dong (kim loai)        : khoang 1.7e-06   (gia tri tra cuu)
silic tinh khiet 300 K : 5.11e+05   (mo hinh o day)
thuy tinh / thach anh  : cuc lon, vuot xa silic (chat cach dien)

== B. Silic tinh khiet co bao nhieu hat tai tu do? ==
mat do nguyen tu Si     : 4.994e+22 /cm^3
ni tai 300 K (mo hinh)  : 6.676e+09 /cm^3
so nguyen tu cho moi electron tu do: 7.48e+12
trong 1 um^3: 4.99e+10 nguyen tu, trung binh 0.0067 electron tu do</div>
<p>Đọc kỹ ba con số. Mật độ nguyên tử silic khoảng 5 × 10<sup>22</sup> nguyên tử trong mỗi cm³. Nhưng số electron tự do (và số lỗ trống tương ứng) chỉ cỡ 10<sup>10</sup> trong mỗi cm³ (mô hình cho 6,7 × 10<sup>9</sup>; các bảng tra cứu hay ghi cỡ 10<sup>10</sup>, cùng bậc độ lớn). Tức là cứ khoảng 7,5 nghìn tỉ nguyên tử mới có một electron tự do. Trong một khối silic tinh khiết cạnh 1 µm, trung bình chưa tới <em>một phần trăm</em> electron: nghĩa là phần lớn thời gian khối đó <em>không có</em> một electron tự do nào.</p>
<div class="callout ok"><p><strong>Hình dung quy mô.</strong> Nếu mỗi nguyên tử silic là một người, thì silic tinh khiết giống một thành phố hàng nghìn tỉ người mà chỉ có một người đang tự do đi lại. Đó là lý do silic không pha gần như không dẫn điện ở nhiệt độ phòng.</p></div>
<p><strong>Nhiệt độ làm silic "dẫn" thêm.</strong> Phần C của chương trình 01 tăng nhiệt độ:</p>
<div class="out">== C. Nhiet do tang, hat tai tang vot (ni theo T) ==
  T(K)  T(C)   ni(/cm^3)      gap_may_lan_so_voi_300K
   250   -23  6.671e+07   x0.00999
   300    27  6.676e+09   x1
   350    77  1.857e+11   x27.8
   400   127  2.311e+12   x346
   450   177  1.677e+13   x2.51e+03</div>
<p>Chỉ từ 27 °C lên 127 °C (mức mà phần tiếp giáp bên trong một chip công suất lớn có thể chạm tới), số hạt tải tự do trong mô hình tăng hơn <em>ba trăm lần</em>; lên 177 °C thì tăng hơn hai nghìn lần. Đây là nguyên nhân gốc vì sao datasheet ghi nhiệt độ làm việc tối đa, và vì sao chip cho ô tô (đặt gần động cơ) phải thiết kế riêng: tiêu chuẩn chất lượng linh kiện ô tô AEC-Q100 có các cấp theo dải nhiệt độ, ví dụ cấp 1 là −40 đến +125 °C. Mục 3 sẽ cho thấy chuyện gì xảy ra khi nhiệt độ cao đến mức hạt tải "tự sinh" lấn át hạt tải do ta pha tạp.</p>
<p><strong>Vì sao không dùng vật liệu khác?</strong> Phần D so sánh chỉ riêng hệ số mũ (khe cấm càng hẹp, càng dễ có hạt tải do nhiệt):</p>
<div class="out">== D. Khe cap cang hep, hat tai nhiet cang nhieu (chi xet he so mu, 300 K) ==
vat lieu   Eg(eV)   exp(-Eg/2kT) / (cua silic)
Ge         0.66     7.31e+03
Si         1.12     1
GaAs       1.42     0.00302</div>
<p>Germani (Ge) có khe cấm hẹp hơn nên cùng nhiệt độ thì sinh hạt tải do nhiệt nhiều hơn hàng nghìn lần (chỉ tính hệ số mũ). Gali asenua (GaAs) có khe cấm rộng hơn, rất tốt cho mạch tần số cao và LED/laser, nhưng đắt và khó làm hơn. Silic nằm ở điểm cân bằng, cộng thêm ba lý do thực tế:</p>
<ul>
<li><strong>Nguyên liệu sẵn có:</strong> silic nằm trong cát và thạch anh, là một trong những nguyên tố phổ biến nhất trong vỏ Trái Đất (xem bài 0.1: lò hồ quang khử thạch anh, quy trình Siemens tinh chế, phương pháp Czochralski kéo thỏi đơn tinh thể).</li>
<li><strong>Có "áo" cách điện tự nhiên:</strong> nung silic trong oxy thì bề mặt tự phủ một lớp silic đioxit (SiO<sub>2</sub>), chất cách điện rất bền và bám tốt. Lớp này chính là lớp cách điện cổng của MOSFET (bài 3.4) và là nền của công nghệ chế tạo phẳng. Germani không có lớp oxit tốt như thế.</li>
<li><strong>Làm việc được ở nhiệt độ cao hơn:</strong> khe cấm đủ rộng nên rò rỉ do nhiệt còn chấp nhận được ở vài chục đến hơn một trăm độ C.</li>
</ul>
<div class="note-ct"><p><strong>Chuyện thật.</strong> Transistor đầu tiên (Bell Labs, tháng 12/1947, Bardeen và Brattain, Shockley trưởng nhóm) dùng <em>germani</em>, không phải silic. Năm 1954, Gordon Teal ở Texas Instruments làm ra transistor silic dùng được; về sau silic thắng vì khe cấm rộng hơn và lớp oxit tốt. Năm 1959 Robert Noyce (Fairchild) làm mạch tích hợp theo kiểu phẳng trên silic, và từ đó silic là vật liệu của gần như mọi chip bạn gặp.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bán dẫn là dẫn điện nửa chừng".</strong> Không phải. Bán dẫn tinh khiết ở nhiệt độ phòng gần như cách điện. Cái làm nó thú vị là <em>độ dẫn thay đổi theo ý ta</em> (qua pha tạp, điện áp đặt vào, nhiệt độ, ánh sáng). Nhớ cụm "dẫn điện được điều khiển", đừng nhớ "dẫn điện kém".</p></div>

<h3>2. Electron và lỗ trống: hai loại hạt tải</h3>
<p>Nguyên tử silic có 14 electron, trong đó 4 electron ngoài cùng (electron hoá trị, <em>valence electron</em>) tham gia liên kết. Trong tinh thể, mỗi nguyên tử nối với 4 nguyên tử hàng xóm; mỗi liên kết là một cặp electron dùng chung (<em>liên kết cộng hoá trị</em>). Nhờ đó mỗi nguyên tử "thấy" đủ 8 electron quanh mình, một trạng thái rất bền, giống một toà nhà mà mọi cửa đều khoá.</p>
<p>Khi một liên kết nhận đủ năng lượng (nhiệt hoặc ánh sáng), một electron thoát khỏi liên kết và đi lang thang trong tinh thể. Nó để lại phía sau một <strong>chỗ trống</strong> trong liên kết. Chỗ trống đó gọi là <strong>lỗ trống</strong> (<em>hole</em>). Vì thiếu một electron (mang điện âm) nên chỗ đó có điện tích dương so với xung quanh. Mỗi lần sinh ra một electron tự do thì sinh ra đúng một lỗ trống (cặp electron–lỗ trống).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Electron tự do</span><span class="lz-v">Hạt thật, mang điện âm, chạy trong vùng dẫn (tầng trên của bậc thang năng lượng ở mục 1).</span></div>
<div class="lz-layer"><span class="lz-k">Lỗ trống</span><span class="lz-v">Không phải hạt riêng; là chỗ thiếu electron ở liên kết. Nhưng khi tính toán ta coi nó như một hạt mang điện dương chạy trong vùng hoá trị.</span></div>
<div class="lz-layer"><span class="lz-k">Cặp electron–lỗ trống</span><span class="lz-v">Sinh ra khi nhận năng lượng; mất đi khi electron rơi lại lấp lỗ trống (tái hợp), có thể phát ra ánh sáng (đó là nguyên lý LED, bài 3.2).</span></div>
</div>
<p><strong>Lỗ trống "chạy" thế nào?</strong> Hãy quay lại hàng ghế rạp 12 chỗ, chỗ nào có electron ghi chữ e, chỗ trống ghi chữ O. Điện trường đẩy electron sang trái. Electron ngay bên phải chỗ trống nhích sang trái lấp chỗ đó, chỗ nó vừa rời thành chỗ trống mới. Nhìn từ xa, chỗ trống đi sang phải. Chương trình 04 (mã dưới) cho thấy từng bước:</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

#define N 12

static void in_hang(const char *nhan, const int *ghe) {
    printf("%-9s |", nhan);
    for (int i = 0; i &lt; N; i++) printf("%c", ghe[i] ? 'e' : 'O');
    printf("|&#92;n");
}

int main(void) {
    int ghe[N];
    for (int i = 0; i &lt; N; i++) ghe[i] = 1;   // mọi ghế đều có electron
    int lo = 2;                               // lỗ trống bắt đầu ở ghế số 2
    ghe[lo] = 0;
    int so_electron_nhich = 0;

    in_hang("luc dau", ghe);
    for (int buoc = 1; buoc &lt;= 8; buoc++) {
        ghe[lo] = 1;          // electron bên phải nhích sang trái, lấp chỗ trống
        ghe[lo + 1] = 0;      // chỗ nó vừa rời thành chỗ trống mới
        lo++;                 // nhìn từ xa: lỗ trống đi sang PHẢI
        so_electron_nhich++;
        char nhan[16];
        snprintf(nhan, sizeof nhan, "buoc %d", buoc);
        in_hang(nhan, ghe);
    }
    printf("&#92;nlo trong di duoc %d ghe sang PHAI; moi electron chi nhich dung 1 ghe sang TRAI (%d electron da nhich).&#92;n",
           lo - 2, so_electron_nhich);
    return 0;
}</code></pre>
<div class="out">luc dau   |eeOeeeeeeeee|
buoc 1    |eeeOeeeeeeee|
buoc 2    |eeeeOeeeeeee|
buoc 3    |eeeeeOeeeeee|
buoc 4    |eeeeeeOeeeee|
buoc 5    |eeeeeeeOeeee|
buoc 6    |eeeeeeeeOeee|
buoc 7    |eeeeeeeeeOee|
buoc 8    |eeeeeeeeeeOe|

lo trong di duoc 8 ghe sang PHAI; moi electron chi nhich dung 1 ghe sang TRAI (8 electron da nhich).</div>
<p>Tám electron mỗi người chỉ nhích một ghế sang trái, nhưng chỗ trống đã đi tám ghế sang phải. Đó là cách "dòng lỗ trống" hoạt động: <em>không có hạt nào thật sự đi xa</em>, chỉ có chỗ trống được truyền đi. Giống như một bọt khí đi lên trong chai nước: bọt khí đi lên, còn nước thì đi xuống lấp chỗ.</p>
<p><strong>Hạt tải chuyển động vì hai lý do.</strong></p>
<ul>
<li><strong>Trôi (drift):</strong> điện trường kéo hạt: electron đi ngược chiều điện trường, lỗ trống đi cùng chiều. Đây là dòng điện bạn đã quen từ bài 1.1 (điện áp đẩy dòng).</li>
<li><strong>Khuếch tán (diffusion):</strong> không cần điện trường nào, hạt tự lan từ nơi đông sang nơi vắng, giống mùi nước hoa lan khắp phòng. Đây là chuyển động quyết định ở vùng nghèo (mục 4).</li>
</ul>
<p>Hai loại hạt tải không "nhanh" bằng nhau. Trong silic ở nhiệt độ phòng, electron linh động (chuyển động theo điện trường) hơn lỗ trống; giá trị giáo trình ta dùng trong mô hình là khoảng 1350 cm²/(V·s) cho electron và 480 cm²/(V·s) cho lỗ trống, tức electron nhanh gấp gần ba lần. Hệ quả thực tế: ở bài 3.5 bạn sẽ thấy transistor dùng electron (NMOS) nhanh hơn transistor dùng lỗ trống (PMOS) có cùng kích thước, nên người thiết kế phải làm PMOS rộng hơn để cân bằng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "lỗ trống là một hạt thật, như positron".</strong> Lỗ trống chỉ là cách nói gọn về hành vi tập thể của nhiều electron ở vùng hoá trị. Nhưng khi tính toán mạch, coi nó như hạt mang điện dương là đúng, nên bạn không cần lo; chỉ đừng nhầm với phản hạt.</p></div>

<h3>3. Pha tạp: phốt pho cho loại n, bo cho loại p</h3>
<p>Silic tinh khiết dẫn kém, ta muốn một "núm vặn". Cách làm: thay một số rất ít nguyên tử silic trong mạng bằng nguyên tử khác. Ở bài 0.1 bạn đã thấy máy cấy ion bắn phốt pho, bo vào đúng vùng trên wafer; bài này giải thích những nguyên tử đó làm gì khi đã nằm trong tinh thể. Chương trình 03 vẽ mạng tinh thể 2D bằng chữ (hình đã phóng đại; trong thực tế một nguyên tử tạp chất nằm giữa hàng triệu nguyên tử silic):</p>
<div class="out">--- A. Silic tinh khiet: moi nguyen tu dung du 4 lien ket, khong co electron thua, khong co cho trong ---
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si

--- B. Them 1 nguyen tu phot pho (P, co 5 electron ngoai cung) ---
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si = P =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si
P dung 4 electron de noi 4 lien ket, con 1 electron THUA -&gt; tu do chay: ban dan loai n (n = negative).
P sau khi nha electron thanh ion duong co dinh P+, cac nguyen tu van trung hoa tong the.

--- C. Them 1 nguyen tu bo (B, co 3 electron ngoai cung) ---
Si =Si =Si =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si = B =Si =Si
 ‖    ‖    ‖    ‖    ‖
Si =Si =Si =Si =Si
B chi co 3 electron nen 1 lien ket bi THIEU 1 electron = 1 LO TRONG: ban dan loai p (p = positive).
Electron o nguyen tu ke ben nhay vao lap cho trong, B thanh ion am co dinh B-.</div>
<ul>
<li><strong>Phốt pho (P)</strong> có 5 electron ngoài cùng. Bốn electron dùng để nối với 4 hàng xóm silic; electron thứ năm không có liên kết nào để vào nên chỉ còn bị giữ lỏng lẻo: năng lượng cần để giải phóng nó chỉ cỡ 0,045 eV (giá trị giáo trình), cùng bậc với năng lượng nhiệt 0,026 eV ở nhiệt độ phòng và chỉ bằng khoảng một phần hai mươi lăm khe cấm 1,12 eV, nên ở nhiệt độ phòng hầu như <em>mọi</em> nguyên tử phốt pho đều nhả electron của mình. Phốt pho gọi là chất cho (<em>donor</em>); vùng silic pha như vậy là <strong>loại n</strong> (n = negative, hạt tải đa số là electron).</li>
<li><strong>Bo (B)</strong> có 3 electron ngoài cùng, thiếu một cho đủ 4 liên kết. Chỗ thiếu đó là một lỗ trống; electron của liên kết bên cạnh dễ dàng nhảy vào lấp (cũng chỉ cỡ 0,045 eV), nên cũng ở nhiệt độ phòng hầu như mọi nguyên tử bo đều tạo ra một lỗ trống. Bo gọi là chất nhận (<em>acceptor</em>); vùng silic pha bo là <strong>loại p</strong> (p = positive, hạt tải đa số là lỗ trống).</li>
</ul>
<p>Cả hai loại vẫn còn hạt tải của loại kia, rất ít: loại n có vài lỗ trống, loại p có vài electron. Ta gọi hạt tải nhiều là <strong>đa số</strong> (<em>majority</em>) và hạt tải ít là <strong>thiểu số</strong> (<em>minority</em>). Hai đại lượng luôn bị ràng buộc bởi định luật tác dụng khối lượng: <code>n × p = ni²</code>, trong đó n là mật độ electron, p là mật độ lỗ trống, ni là mật độ hạt tải của silic tinh khiết. Liên tưởng: một bập bênh. Nhiều electron được thêm vào thì lỗ trống bị lấp nhanh hơn và còn lại ít đi, tích của chúng giữ nguyên. Chương trình 02 tính (mã dưới) cho cả hai loại với mật độ pha tạp 10<sup>16</sup> nguyên tử trong mỗi cm³:</p>
<pre><code class="language-c">// Nd: phốt pho (cho electron), Na: bo (nhận electron), đơn vị /cm^3
// Kết quả: n = electron tự do, p = lỗ trống; luôn có n * p = ni^2
static void carriers(double Nd, double Na, double T, double *n, double *p) {
    double ni = ni_si(T), net = Nd - Na, h = fabs(net) / 2.0;
    double major = h + sqrt(h * h + ni * ni);   // hạt tải đa số
    double minor = ni * ni / major;             // hạt tải thiểu số
    if (net &gt;= 0) { *n = major; *p = minor; } else { *n = minor; *p = major; }
}
// điện trở suất theo ohm*cm: mỗi hạt tải góp q * độ linh động
static double rho(double n, double p) { return 1.0 / (Q * (n * MUN + p * MUP)); }</code></pre>
<div class="out">== A. Pha phot pho (loai n), Nd = 1e16 /cm^3 ==
electron n = 1.000e+16 /cm^3   lo trong p = 4.457e+03 /cm^3
kiem tra n*p = 4.457e+19, ni^2 = 4.457e+19
dien tro suat = 0.462 ohm*cm (silic tinh khiet: 5.11e+05)
tap chat / nguyen tu silic = 1 tren 4.99e+06
trong 1 um^3 co 10000 electron tu do nho phot pho

== B. Pha bo (loai p), Na = 1e16 /cm^3 ==
electron n = 4.457e+03 /cm^3   lo trong p = 1.000e+16 /cm^3
dien tro suat = 1.300 ohm*cm</div>
<p>Đọc kết quả: 10<sup>16</sup> nguyên tử phốt pho trong mỗi cm³ cho 10<sup>16</sup> electron tự do, tức <em>lớn hơn</em> số electron tự do của silic tinh khiết (khoảng 10<sup>10</sup>) cỡ một triệu lần; số lỗ trống tụt xuống còn khoảng 4 × 10<sup>3</sup> (đúng với n × p = ni²: dòng kiểm tra in ra hai số bằng nhau). Tỉ lệ tạp chất là 1 nguyên tử phốt pho trên khoảng 5 triệu nguyên tử silic. Hệ quả: điện trở suất từ khoảng 5 × 10<sup>5</sup> ohm·cm xuống 0,46 ohm·cm, giảm hơn một triệu lần. Với bo, điện trở suất cao hơn một chút (1,3 ohm·cm) vì lỗ trống linh động kém hơn electron.</p>
<p>Quét mật độ pha tạp để thấy "núm vặn":</p>
<div class="out">== C. Quet mat do pha tap (loai n, phot pho) ==
   Nd(/cm^3)      n(/cm^3)       p(/cm^3)    rho(ohm*cm)   giam_so_voi_tinh_khiet
   1e+14   1.000e+14   4.457e+05   4.623e+01   x1.11e+04
   1e+15   1.000e+15   4.457e+04   4.623e+00   x1.11e+05
   1e+16   1.000e+16   4.457e+03   4.623e-01   x1.11e+06
   1e+17   1.000e+17   4.457e+02   4.623e-02   x1.11e+07
   1e+18   1.000e+18   4.457e+01   4.623e-03   x1.11e+08</div>
<p>Mỗi lần pha nhiều hơn 10 lần, điện trở suất giảm khoảng 10 lần. (Mô hình này giữ độ linh động không đổi; thực tế độ linh động giảm khi pha rất nặng, nên đường thực tế thoai thoải hơn một chút ở hai đầu mật độ cao.)</p>
<p><strong>Trong chip, các vùng nhỏ đến mức đếm được từng nguyên tử.</strong> Phần D: một khối chỉ 30 nm mỗi cạnh pha ở mật độ cao (10<sup>18</sup> nguyên tử/cm³):</p>
<div class="out">== D. Mot vung nho trong chip: 30 nm x 30 nm x 30 nm, Nd = 1e18 ==
the tich 2.70e-17 cm^3 -&gt; so nguyen tu phot pho = 27</div>
<p>Chỉ khoảng 27 nguyên tử phốt pho. Số nguyên tử tạp chất ít đến mức dao động ngẫu nhiên "hôm nay trúng 25, mai trúng 30" đã ảnh hưởng tới tính chất của từng transistor. Đây là một lý do việc chế tạo chip tiên tiến khó và đắt (xem lại bài 0.1).</p>
<p><strong>Pha ngược để đổi loại.</strong> Nếu một vùng đã pha phốt pho (10<sup>16</sup>) mà người ta cấy thêm bo, hai chất bù trừ nhau: electron do phốt pho cho bị lỗ trống do bo lấp bớt. Ai nhiều hơn thì thắng (phần E):</p>
<div class="out">== E. Pha doi nghich (compensation): Nd = 1e16 va them Na ==
      Na(/cm^3)      n(/cm^3)       p(/cm^3)   loai
   0.00e+00   1.000e+16   4.457e+03   n
   3.00e+15   7.000e+15   6.367e+03   n
   9.00e+15   1.000e+15   4.457e+04   n
   1.10e+16   4.457e+04   1.000e+15   p
   3.00e+16   2.228e+03   2.000e+16   p</div>
<p>Với bo 3 × 10<sup>15</sup>, vùng vẫn là loại n nhưng chỉ còn 7 × 10<sup>15</sup> electron (bằng hiệu). Khi bo vượt phốt pho (1,1 × 10<sup>16</sup> so với 10<sup>16</sup>), vùng <em>đổi hẳn</em> sang loại p. Nhờ vậy trên cùng một wafer người ta có thể "khoét" một vùng loại n bên trong nền loại p mà không cần ghép vật liệu khác: đó là cách CMOS có cả NMOS lẫn PMOS (bài 3.5).</p>
<p><strong>Nhiệt độ đủ cao thì pha tạp mất tác dụng.</strong> Phần F tìm nhiệt độ mà hạt tải tự sinh do nhiệt (ni) bằng cả lượng pha tạp 10<sup>16</sup>:</p>
<div class="out">== F. Nhiet do nao thi silic pha Nd = 1e16 mat 'tinh n' (ni = Nd)? ==
mo hinh tho: khoang 739 K (466 do C)</div>
<p>Đây là mô hình thô (khe cấm thực tế còn hơi hẹp lại khi nóng), chỉ để lấy bậc độ lớn: quanh vài trăm độ C, silic pha nhẹ không còn "nhớ" mình là loại n hay loại p, và mọi linh kiện làm từ nó ngừng hoạt động đúng. Đó là lý do chip có nhiệt độ làm việc tối đa, thường cỡ 125–150 °C ở nhiều IC, thấp hơn nhiều so với mô hình này: bên cạnh chuyện hết "nhớ", dòng rò tăng vọt, độ tin cậy và tuổi thọ giảm trước khi tới ngưỡng đó.</p>
<div class="callout ok"><p><strong>Bên trong chip, ba câu.</strong> Thanh ghi, bộ nhớ, bộ đếm bạn lập trình đều do hàng triệu transistor tạo thành; mỗi transistor là một tổ hợp vùng n và vùng p đặt cạnh nhau. Khi bạn ghi một bit vào thanh ghi PORTB, về vật lý là một điện áp lên cực cổng của vài transistor, làm hạt tải ở vùng dưới nó thay đổi (bài 3.4). Mọi thứ bắt đầu từ việc ai là hạt tải đa số ở từng vùng, đúng như bạn vừa học.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "loại n mang điện âm, loại p mang điện dương".</strong> Sai. Cả hai loại <em>trung hoà điện</em> tổng thể: nguyên tử phốt pho có 15 proton và 15 electron, nhả một electron thì nó thành ion dương cố định đúng bằng electron tự do vừa sinh ra. Chữ n và p chỉ nói <em>hạt tải đa số</em> là gì, không nói vùng đó tích điện gì.</p></div>

<h3>4. Vùng nghèo: chỗ loại n chạm loại p</h3>
<p>Bây giờ ghép một khối loại p với một khối loại n thành một tinh thể liền. Chỗ giáp ranh gọi là <strong>tiếp giáp PN</strong> (<em>PN junction</em>). Chuyện gì xảy ra ngay tức thì? Bên n đầy electron, bên p thiếu electron; bên p đầy lỗ trống, bên n thiếu lỗ trống. Hạt tải <em>khuếch tán</em> qua nhau: electron từ n sang p, lỗ trống từ p sang n. Khi electron sang bên p, nó gặp lỗ trống và hai thứ triệt tiêu (tái hợp). Hệ quả:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khuếch tán</span><span class="lz-d">Electron tràn từ n sang p, lỗ trống tràn từ p sang n, giống hai mùi lan vào nhau.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Để lại ion</span><span class="lz-d">Chỗ electron rời bên n còn lại ion phốt pho dương cố định; chỗ lỗ trống rời bên p còn lại ion bo âm cố định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điện trường</span><span class="lz-d">Hai lớp ion trái dấu tạo ra điện trường hướng từ n sang p, đẩy ngược hạt tải đang khuếch tán.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cân bằng</span><span class="lz-d">Trôi do điện trường cân đúng khuếch tán: dòng tổng bằng 0, vùng nghèo ngừng lớn thêm và ổn định.</span></div>
</div>
<p>Lớp ở giữa gần như không còn hạt tải tự do nên gọi là <strong>vùng nghèo</strong> (<em>depletion region</em>, nghèo hạt tải). Nó chỉ còn ion cố định, nên cư xử như một lớp cách điện mỏng nằm giữa hai vùng dẫn. Liên tưởng: hai đội bóng ở hai nửa sân, cầu thủ tràn sang nửa kia, để lại hai dải đất trống hai bên vạch giữa sân; hai dải đất đó chính là vùng nghèo.</p>
<p>Điện trường trong vùng nghèo tạo ra một chênh lệch điện thế gọi là <strong>điện thế nội tại</strong> (<em>built-in potential</em>, Vbi), cỡ vài phần mười vôn tới khoảng một vôn tuỳ mật độ pha tạp. Công thức và bề rộng vùng nghèo (xấp xỉ vùng nghèo của sách giáo khoa: coi trong vùng nghèo hết sạch hạt tải, ngoài vùng nghèo trung hoà điện) được viết thành hàm C dưới đây:</p>
<pre><code class="language-c">typedef struct { double Vbi, W, xn, xp, Emax; } PN;   // đơn vị: V, cm, cm, cm, V/cm

static PN tinh_pn(double Na, double Nd, double T) {
    double ni = ni_si(T), Vt = K_EV * T;              // Vt = kT/q, tính bằng vôn
    PN r;
    r.Vbi = Vt * log(Na * Nd / (ni * ni));            // điện thế nội tại
    r.W = sqrt(2.0 * EPS_SI * r.Vbi / Q * (1.0 / Na + 1.0 / Nd));   // bề rộng vùng nghèo
    r.xn = r.W * Na / (Na + Nd);                      // phần lấn sang phía n
    r.xp = r.W * Nd / (Na + Nd);                      // phần lấn sang phía p
    r.Emax = Q * Nd * r.xn / EPS_SI;                  // điện trường mạnh nhất, ngay tại mặt tiếp giáp
    return r;
}</code></pre>
<p>Kết quả khi hai bên pha đối xứng, 300 K, không đặt điện áp ngoài:</p>
<div class="out">== A. Vung ngheo khi pha doi xung Na = Nd (300 K, 0 V) ==
   Na=Nd(/cm^3)   Vbi(V)    W(um)    Emax(V/cm)
   1e+15        0.616    1.2624   9.762e+03
   1e+16        0.735    0.4361   3.372e+04
   1e+17        0.854    0.1486   1.149e+05
   1e+18        0.973    0.0502   3.880e+05</div>
<p>Đọc kết quả: pha nặng hơn thì Vbi cao hơn một chút, nhưng vùng nghèo <em>mỏng đi rất nhiều</em>: từ khoảng 1,26 µm (pha 10<sup>15</sup>) xuống khoảng 0,05 µm (pha 10<sup>18</sup>). Cột cuối là điện trường lớn nhất trong vùng nghèo, từ khoảng 10 nghìn tới gần 400 nghìn vôn mỗi cm, vì một chênh lệch chưa tới một vôn nằm trên khoảng cách nhỏ hơn micromet. Điện trường lớn như vậy chỉ có ở các chi tiết vi mô bên trong chip.</p>
<p>Trường hợp phổ biến hơn là pha <em>không đối xứng</em>: một bên pha rất nặng, bên kia nhẹ.</p>
<div class="out">== B. Pha khong doi xung: Na = 1e18 (p rat nang), Nd = 1e15 (n nhe) ==
Vbi = 0.795 V, W = 1.014 um
lan sang phia n: 1.013 um, lan sang phia p: 0.00101 um (phan lon nam o phia pha nhe)
W bang khoang 1868 o mang tinh the silic (moi o 0.5431 nm)</div>
<p>Vùng nghèo lấn gần như hoàn toàn vào phía pha nhẹ (hơn 1 µm), còn phía pha nặng chỉ lấn khoảng một phần nghìn µm. Quy tắc nhớ: <em>vùng nghèo chui vào bên pha nhẹ</em>. Độ rộng khoảng 1 µm vẫn là vài nghìn ô mạng tinh thể (mỗi ô 0,5431 nm), tức đủ dày để đóng vai lớp cách điện mỏng.</p>
<p><strong>Kiểm bằng tích phân số.</strong> Để chắc rằng công thức không tự mâu thuẫn, chương trình 05 phần C dựng lại vùng nghèo bằng cách cộng dồn từng lát điện tích: mật độ điện tích (âm bên p, dương bên n) → điện trường tăng dần → điện áp là diện tích dưới đường điện trường. Nếu mọi thứ nhất quán, tổng phải bằng Vbi:</p>
<div class="out">== C. Kiem lai bang tich phan so (Na = Nd = 1e16) ==
   x(um)   mat do dien tich(C/cm^3)   E(V/cm)
   -0.191   -1.602e-03              -4.232e+03
   -0.136   -1.602e-03              -1.266e+04
   -0.082   -1.602e-03              -2.109e+04
   -0.027   -1.602e-03              -2.952e+04
   +0.027   +1.602e-03              -2.949e+04
   +0.082   +1.602e-03              -2.106e+04
   +0.136   +1.602e-03              -1.263e+04
   +0.191   +1.602e-03              -4.198e+03
tich phan |E| dx = 0.7352 V   (cong thuc Vbi = 0.7352 V)</div>
<p>Dấu âm của E nghĩa là điện trường hướng từ phía n sang phía p (theo trục x từ p sang n). Điện trường bằng 0 ở hai mép, mạnh nhất ở chính giữa (tại mặt tiếp giáp), và diện tích dưới đường cong ra đúng 0,7352 V, khớp với công thức. Hai cách tính độc lập ra cùng một số: đó là cách kiểm một mô hình.</p>
<p>Chương trình 07 (Node) cho bạn tự đổi mật độ pha tạp và nhiệt độ để xem; xem mục "Chạy thử từng bước". Điều cần nhớ lúc này: <strong>vùng nghèo là lớp cách điện mỏng tự hình thành ở chỗ n gặp p, có điện trường bên trong, và bề rộng của nó phụ thuộc mật độ pha tạp.</strong> Bài 3.2 sẽ cho thấy đặt điện áp ngoài lên đó làm lớp này mỏng đi (dòng chảy: diode dẫn) hay dày lên (dòng bị chặn: diode khoá); bài 2.4 bạn đã dùng kết quả đó mà chưa biết lý do.</p>
<div class="callout warn"><p><strong>Hai con số cùng cỡ nhưng không bằng nhau.</strong> Điện thế nội tại Vbi (khoảng 0,6–1 V trong bảng trên) và "điện áp thuận 0,6–0,7 V" của diode (bài 2.4) liên quan chặt chẽ nhưng không phải một: khi đặt điện áp thuận, rào thế cao Vbi bị hạ xuống, và dòng điện phụ thuộc vào mức hạ đó một cách <em>mũ</em> (chính là đường cong ở bài 2.4). Chi tiết ở bài 3.2.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đo hai đầu một diode không có điện sẽ thấy 0,7 V như một cục pin".</strong> Không. Điện thế nội tại là có thật, nhưng nó không phải nguồn điện: khi bạn chạm que đo vào hai đầu, các tiếp xúc kim loại–bán dẫn tự tạo thêm những điện thế cân đúng bằng nó, và đồng hồ đọc 0 V. Nếu không, bạn có một cục pin miễn phí chạy mãi, trái với bảo toàn năng lượng. Chỉ khi đặt nguồn ngoài vào thì mới có dòng.</p></div>

<h3>5. Bên trong chip và mạch: tiếp giáp PN ở khắp nơi</h3>
<p><strong>Mỗi transistor là một lát bánh n–p–n hoặc p–n–p.</strong> Ở bài 3.3 và 3.4 bạn sẽ thấy transistor BJT là ba vùng n–p–n hay p–n–p, còn MOSFET có hai vùng n (nguồn và máng) trong một nền p; giữa mỗi cặp vùng đều có một vùng nghèo. Điều khiển transistor thực chất là điều khiển vùng nghèo hay kênh dẫn bên trong nó.</p>
<p><strong>Chân vi điều khiển có diode bảo vệ.</strong> Các chip CMOS thường có, tại mỗi chân, hai tiếp giáp PN: một nối từ chân lên đường VCC, một nối từ GND lên chân (cấu trúc chi tiết khác nhau giữa các chip; datasheet mỗi chip mô tả). Khi điện áp ở chân nằm trong dải từ GND tới VCC, cả hai diode bị phân cực ngược nên "không có mặt". Nhưng nếu chân bị kéo cao hơn VCC chừng nửa vôn trở lên, diode phía VCC bắt đầu dẫn và đẩy dòng vào đường nguồn. Đó là lý do datasheet ATmega328P ghi điện áp tối đa tuyệt đối trên chân (trừ RESET) là −0,5 V tới VCC + 0,5 V (mục 28.1 "Absolute Maximum Ratings").</p>
<p><strong>Nếu nối tín hiệu 5 V vào chân của chip chạy 3,3 V thì sao?</strong> Chương trình 06 tính dòng chảy qua tiếp giáp đó với giả định ghi trong đầu tệp (diode kẹp lên VCC = 3,3 V, nguồn tín hiệu 5 V qua điện trở R, VCC được giữ cứng):</p>
<pre><code class="language-c">// Vd(I): điện áp thuận khi có dòng I (Shockley đảo, Is = 1e-12 A)
static double vd_cua_dong(double I) { return K_EV * 300.0 * log(I / 1e-12 + 1.0); }

// tìm dòng I thoả I * R = Vin - VCC - Vd(I), bằng chia đôi
static double dong_qua_kep(double Vin, double Vcc, double R) {
    double lo = 0.0, hi = (Vin - Vcc) / R;            // dòng không thể vượt (Vin-Vcc)/R
    for (int i = 0; i &lt; 100; i++) {
        double mid = (lo + hi) / 2.0;
        double sai = mid * R - (Vin - Vcc - vd_cua_dong(mid));
        if (sai &lt; 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2.0;
}</code></pre>
<div class="out">== Tin hieu 5.0 V vao chan chip 3.3 V qua dien tro R ==
      R(ohm)    dong qua diode kep(mA)   Vd(V)   chan o(V)
        100          11.022              0.598   3.898
        330           3.431              0.568   3.868
       1000           1.160              0.540   3.840
       4700           0.255              0.500   3.800
      10000           0.122              0.481   3.781
      22000           0.056              0.461   3.761

R = 0 ohm: (5 - 3.3 - Vd) / 0 -&gt; chi nguon tin hieu hoac day dan gioi han dong; khong gi trong mach hanh chiu.
Gioi han tuyet doi ATmega328P (datasheet): chan trong -0.5 V ... VCC + 0.5 V.</div>
<p>Đọc kết quả: điện áp ở chân bị "kẹp" ở khoảng 3,76–3,90 V (VCC cộng sụt áp diode). Nếu áp quy tắc "VCC + 0,5 V" của ATmega328P lên chip 3,3 V này (chỉ để so quy mô; chip khác ghi số khác), giới hạn là 3,8 V: với R = 100 Ω chân lên tới 3,898 V, vượt giới hạn; từ R = 10 kΩ trở lên chân nằm dưới 3,8 V. Dòng chảy vào chân là từ 0,056 tới 11 mA tuỳ điện trở. Dòng kẹp tối đa cho phép mỗi chip ghi riêng trong datasheet, bạn phải tra chứ không đoán: mở mục "Absolute Maximum Ratings", tìm dòng "DC current per I/O pin" (ATmega328P ghi 40 mA; ESP32 có giới hạn riêng). Các kết quả 0,056–11 mA ở trên là con số để so với giá trị đó, không tự coi là bằng chứng một điện trở nào đó là an toàn. Nếu R = 0 (nối thẳng) thì không gì giới hạn dòng, tiếp giáp và cả đường nguồn 3,3 V rất có thể bị hỏng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chỉ cần thêm một điện trở 10 kΩ là nối 5 V vào chip 3,3 V được".</strong> Cách này chỉ <em>hạn dòng</em> chứ không sửa tận gốc: dòng vẫn chảy vào đường nguồn 3,3 V, và nếu mạch tiêu thụ ít, dòng đó có thể kéo đường nguồn lên cao hơn 3,3 V. Nhiều chip 3,3 V, trong đó ESP32, không chịu được 5 V ở chân (đọc datasheet từng chip). Cách đúng là chuyển mức logic bằng bộ chia áp hoặc mạch chuyển mức chuyên dụng (bài 4.4), không dựa vào diode kẹp.</p></div>
<div class="callout danger"><p><strong>Tĩnh điện (ESD, electrostatic discharge).</strong> Người đi trên thảm, cởi áo len có thể tích điện tới mức hàng nghìn vôn. Khi bạn chạm vào chân chip, điện tích đó xả qua tiếp giáp PN và lớp oxit mỏng bên trong chỉ trong khoảnh khắc: đủ làm hỏng chip dù bạn không thấy gì. Cấu trúc bảo vệ ở chân chip chịu được phần lớn các lần xả nhỏ, nhưng không phải tất cả. Cầm board ở mép, tránh chạm trực tiếp chân chip, cất KIT lại trong túi chống tĩnh điện, chạm vào vật kim loại nối đất trước khi cầm linh kiện. Bài này không có điện lưới 220 V.</p></div>
<div class="note-ct"><p><strong>Liên hệ với việc bạn đang làm.</strong> Khi bạn chạy web Next.js/Express/PostgreSQL trên VPS, máy chủ nằm trong một datacenter làm lạnh liên tục. Lý do cơ bản trùng với mục 1: silic càng nóng thì dòng rò và lỗi càng nhiều. Một board IoT nhúng trong hộp kín dưới nắng cũng nóng theo; đó là lý do thiết bị IoT ngoài trời chọn chip có dải nhiệt rộng.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Electron và lỗ trống không "thấy" được trong mô phỏng mạch, nên phần "thấy" của bài này là các chương trình số ở trên (tab "Chạy thử từng bước"). Hệ quả đo được của vùng nghèo thì thấy được trên mô phỏng mạch bằng <strong>Falstad</strong>: https://www.falstad.com/circuit/ (chạy trên trình duyệt, không cần đăng nhập). Nếu bạn bám lab trường, Tinkercad Circuits (https://www.tinkercad.com/circuits, cần tài khoản Autodesk miễn phí, bạn đã dùng ở IOT102) cũng có diode.</p>
<p><strong>Thí nghiệm: diode chỉ cho dòng đi một chiều.</strong> Dựng mạch gồm nguồn xoay chiều, một diode, một điện trở nối tiếp rồi xuống mass:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>Nguồn xoay chiều (AC source), biên độ 5 V</td><td>+</td><td>Anode (phía loại p) của diode</td></tr>
<tr><td>Diode</td><td>Cathode (phía loại n, thường có vạch)</td><td>Một đầu điện trở 1 kΩ</td></tr>
<tr><td>Điện trở 1 kΩ</td><td>Đầu còn lại</td><td>Mass (và chân − của nguồn)</td></tr>
</tbody>
</table>
<p>Cách làm: mở trang, bấm chuột phải vào vùng trống chọn mục thêm linh kiện (menu có thể tên hơi khác tuỳ phiên bản, thường nhóm "Passive Components", "Active Components", "Inputs and Sources"), đặt nguồn AC, diode và điện trở, rồi nối dây bằng cách kéo giữa các đầu. Thường khi rê chuột lên một linh kiện, Falstad hiện điện áp và dòng của nó ở góc dưới cửa sổ.</p>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output chạy thật): ở nửa chu kỳ dương dòng chảy qua điện trở và điện áp trên điện trở bám theo nguồn nhưng thấp hơn khoảng 0,6–0,8 V (rào thế của vùng nghèo bị hạ thấp, bài 3.2 giải thích; mô hình diode của Falstad quyết định số chính xác); ở nửa chu kỳ âm, dòng gần như bằng 0 và gần như toàn bộ điện áp nguồn rơi trên diode. Muốn thử "vùng nghèo dày lên", thử đảo chiều diode (xoá rồi vẽ lại quay ngược): bây giờ dòng gần như không chảy ở nửa chu kỳ dương, ngược lại với trước. Nếu có Scope (xem điện áp theo thời gian, thêm bằng chuột phải lên linh kiện), bạn thấy đường nửa sóng bị "cắt".</p>
<p>Wokwi dành cho firmware; bài này chưa có firmware nên không dùng.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Yêu cầu: máy Mac hoặc Windows có Node 22 trở lên và trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>; trên Mac chạy <code>xcode-select --install</code> một lần). Tạo một thư mục trống. <strong>Bước 1:</strong> chép đoạn mã ở mục 2 (hàng ghế rạp) vào <code>04-lo-trong-di-chuyen.c</code>, rồi biên dịch và chạy:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 04-lo-trong-di-chuyen 04-lo-trong-di-chuyen.c
./04-lo-trong-di-chuyen</code></pre>
<p>Bạn phải thấy đúng tám dòng "buoc 1…8" như ở mục 2, với chữ O (lỗ trống) dịch dần sang phải. <strong>Bước 2:</strong> chép đoạn Node dưới đây vào <code>07-may-tinh-pn.mjs</code>. Chương trình này dùng cùng công thức như hàm C ở mục 3 và mục 4 nhưng cho bạn <em>tự đổi số</em> từ dòng lệnh:</p>
<pre><code class="language-javascript">// 07-may-tinh-pn.mjs — máy tính bán dẫn bằng Node
// Dùng: node 07-may-tinh-pn.mjs [Nd] [Na] [T]
// Nd: pha phốt pho phía n, Na: pha bo phía p (/cm^3), T: kelvin
const K_EV = 8.617333262e-5, Q = 1.602176634e-19, EPS_SI = 11.7 * 8.8541878128e-14, MUN = 1350, MUP = 480;
const [Nd, Na, T] = [process.argv[2] ?? '1e16', process.argv[3] ?? '1e16', process.argv[4] ?? '300'].map(Number);
if (![Nd, Na, T].every((v) =&gt; Number.isFinite(v) &amp;&amp; v &gt; 0)) { console.log('tham so khong hop le'); process.exit(1); }
const ni = Math.sqrt(2.8e19 * 1.04e19) * (T / 300) ** 1.5 * Math.exp(-1.12 / (2 * K_EV * T));
console.log(&#96;T = &#36;{T} K, ni = &#36;{ni.toExponential(3)} /cm^3&#96;);
function mot_phia(ten, dop) {   // một vùng chỉ pha MỘT loại tạp chất
  const major = dop / 2 + Math.sqrt((dop / 2) ** 2 + ni * ni), minor = (ni * ni) / major;
  const [n, p] = ten === 'n' ? [major, minor] : [minor, major];
  console.log(&#96;phia &#36;{ten}: n = &#36;{n.toExponential(3)}, p = &#36;{p.toExponential(3)}, dien tro suat = &#36;{(1 / (Q * (n * MUN + p * MUP))).toExponential(3)} ohm*cm&#96;);
}
mot_phia('n', Nd);
mot_phia('p', Na);
const Vbi = K_EV * T * Math.log((Na * Nd) / (ni * ni));   // điện thế nội tại
const W = Math.sqrt(((2 * EPS_SI * Vbi) / Q) * (1 / Na + 1 / Nd));   // bề rộng vùng nghèo
console.log(&#96;tiep giap PN: Vbi = &#36;{Vbi.toFixed(3)} V, vung ngheo W = &#36;{(W * 1e4).toFixed(4)} um&#96;);</code></pre>
<p><strong>Bước 3:</strong> chạy mặc định (hai bên pha 10<sup>16</sup>, 300 K):</p>
<pre><code class="language-bash">node 07-may-tinh-pn.mjs</code></pre>
<div class="out">T = 300 K, ni = 6.676e+9 /cm^3
phia n: n = 1.000e+16, p = 4.457e+3, dien tro suat = 4.623e-1 ohm*cm
phia p: n = 4.457e+3, p = 1.000e+16, dien tro suat = 1.300e+0 ohm*cm
tiep giap PN: Vbi = 0.735 V, vung ngheo W = 0.4361 um</div>
<p>Số khớp với chương trình C: điện trở suất 0,462 ohm·cm phía n, 1,300 ohm·cm phía p, Vbi = 0,735 V, vùng nghèo 0,4361 µm. <strong>Bước 4:</strong> đổi tham số: phía n pha nặng hơn nhiều (10<sup>17</sup>), phía p pha nhẹ (10<sup>15</sup>), ở 350 K (khoảng 77 °C):</p>
<pre><code class="language-bash">node 07-may-tinh-pn.mjs 1e17 1e15 350</code></pre>
<div class="out">T = 350 K, ni = 1.857e+11 /cm^3
phia n: n = 1.000e+17, p = 3.449e+5, dien tro suat = 4.623e-2 ohm*cm
phia p: n = 3.449e+7, p = 1.000e+15, dien tro suat = 1.300e+1 ohm*cm
tiep giap PN: Vbi = 0.657 V, vung ngheo W = 0.9264 um</div>
<p>Hai điều thay đổi: Vbi giảm (0,657 V) và vùng nghèo dày hơn (0,9264 µm), đúng quy tắc "bên pha nhẹ quyết định bề rộng". Ở phía n, lỗ trống thiểu số lên 3,449 × 10<sup>5</sup> mỗi cm³, so với 4,457 × 10<sup>3</sup> ở 300 K với mức pha 10<sup>16</sup> (bảng ở mục 3). Phía n lần này pha nhiều gấp mười, điều đó lẽ ra làm lỗ trống thiểu số giảm mười lần; vậy mà nó vẫn tăng khoảng 77 lần, vì chỉ nóng thêm 50 độ mà ni² tăng cỡ 770 lần. Hạt tải thiểu số rất nhạy với nhiệt độ.</p>
<p>(Đoạn này chạy trên máy của bạn; logic cùng công thức với các hàm C ở mục 3 và mục 4, chỉ khác ngôn ngữ. Dùng hai ngôn ngữ cho cùng một phép tính là cách kiểm chéo quen thuộc trong phát triển phần mềm nhúng.)</p>

<h3>Ở công ty làm thế nào</h3>
<p>Bạn không pha tạp silic khi làm firmware, nhưng bạn sống với hệ quả của nó mỗi ngày. Quy trình thật ở công ty phần cứng/IoT:</p>
<ul>
<li><strong>Đọc "Absolute Maximum Ratings" trước khi cấp điện lần đầu.</strong> Mọi chân đều có điện áp tối đa tuyệt đối; vượt là phá tiếp giáp bên trong. Người review sơ đồ nguyên lý kiểm từng đường: tín hiệu từ cảm biến 5 V vào chân 3,3 V có chuyển mức chưa, dây ra ngoài (cổng USB, kết nối cảm biến dài) có linh kiện chống xung và tĩnh điện chưa.</li>
<li><strong>Kiểm tra dải nhiệt độ.</strong> Datasheet ghi nhiệt độ làm việc và nhiệt độ tiếp giáp (junction temperature) tối đa; thiết bị đặt ngoài trời hay trong xe phải chọn chip đúng cấp (ô tô dùng chip đạt AEC-Q100). Kỹ sư kiểm thử đưa mạch vào buồng nhiệt độ để thử cả nóng lẫn lạnh.</li>
<li><strong>Quy trình chống tĩnh điện (ESD) ở xưởng.</strong> Vòng đeo cổ tay nối đất, thảm chống tĩnh điện, túi chống tĩnh điện; chip trả về lỗi thường được kiểm xem có dấu hiệu quá điện áp hay xả tĩnh điện.</li>
<li><strong>Kỹ sư quy trình (process) ở nhà máy chip</strong> đo lớp pha tạp bằng phép đo điện trở bốn đầu dò (four-point probe) và phân tích mật độ nguyên tử tạp chất theo độ sâu (SIMS); đó là việc kiểm đúng điều bạn tính ở mục 3.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Silic pha phốt pho là loại gì, vì sao?"</strong> — Loại n. Phốt pho có 5 electron ngoài cùng, dùng 4 để liên kết, electron thứ 5 thành hạt tải tự do; nguyên tử phốt pho còn lại là ion dương cố định, nên vùng vẫn trung hoà điện.</li>
<li><strong>"Vùng nghèo là gì và nó thay đổi thế nào khi pha tạp nặng hơn?"</strong> — Là lớp ở chỗ n chạm p, hết hạt tải tự do, chỉ còn ion cố định, có điện trường nội tại. Pha nặng hơn thì vùng nghèo mỏng hơn và điện trường lớn hơn; lấn nhiều vào phía pha nhẹ.</li>
<li><strong>"Vì sao chip có giới hạn nhiệt độ?"</strong> — Nhiệt sinh thêm cặp electron–lỗ trống rất nhanh (theo hàm mũ); dòng rò tăng, vùng pha tạp mất khác biệt, độ tin cậy giảm. Datasheet ghi nhiệt độ làm việc và nhiệt độ tiếp giáp tối đa; thiết kế phải giữ trong dải đó.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài kế tiếp <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">3.2 Tiếp giáp PN: diode hoạt động thật ra thế nào</a> đặt điện áp lên vùng nghèo và giải thích điện áp ngưỡng, LED phát sáng, pin mặt trời.</li>
<li>Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3 Transistor BJT</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET</a> dùng đúng những vùng n và p này làm công tắc.</li>
<li>Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">4.4 Mức logic</a> dạy cách chuyển 5 V sang 3,3 V đúng cách (đã nhắc ở mục 5).</li>
<li>Khoá <a href="/courses/computer-organization-and-architecture">CEA201 Kiến trúc máy tính</a> nối từ transistor lên cổng logic và CPU; khoá <a href="/courses/mathematics-for-engineering">MAE101 Toán cho kỹ thuật</a> hỗ trợ phần hàm mũ, logarit dùng trong bài.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm hết các bước ở "Chạy thử từng bước": chạy chương trình hàng ghế rạp và <code>07-may-tinh-pn.mjs</code> mặc định.</li>
<li>Chạy <code>node 07-may-tinh-pn.mjs 1e18 1e18 300</code> rồi <code>node 07-may-tinh-pn.mjs 1e15 1e15 300</code>; ghi Vbi và bề rộng vùng nghèo của hai trường hợp.</li>
<li>Thêm một dòng vào cuối hàm <code>mot_phia</code> để in tích n × p; so với ni² (in thêm ni * ni). Hai số phải bằng nhau.</li>
<li>Trên Falstad, dựng mạch diode với nguồn AC như mục 🔌; xem dòng điện khi diode đặt xuôi và khi đặt ngược, ghi lại điều khác nhau.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) pha 10<sup>18</sup>: Vbi = 0,973 V, vùng nghèo 0,0502 µm; pha 10<sup>15</sup>: Vbi = 0,616 V, vùng nghèo 1,2624 µm (đúng như chương trình in ra, nghĩa là pha nặng thì vùng nghèo mỏng hơn nhiều); (b) tích n × p bằng ni² ở cả hai phía; (c) thấy trên Falstad dòng chỉ chảy ở một nửa chu kỳ khi diode đặt xuôi, và gần như không chảy ở nửa chu kỳ dương khi đặt ngược.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bán dẫn (semiconductor)</span><span class="v">Vật liệu có độ dẫn nằm giữa kim loại và chất cách điện, và điều chỉnh được.</span></div>
<div class="kv"><span class="k">Khe cấm (band gap)</span><span class="v">Khoảng năng lượng electron phải nhận để lên vùng dẫn; silic khoảng 1,12 eV.</span></div>
<div class="kv"><span class="k">Lỗ trống (hole)</span><span class="v">Chỗ thiếu electron trong liên kết, cư xử như hạt mang điện dương.</span></div>
<div class="kv"><span class="k">Pha tạp (doping)</span><span class="v">Cố ý thêm một lượng rất nhỏ nguyên tử lạ để chọn loại và số hạt tải.</span></div>
<div class="kv"><span class="k">Loại n / loại p (n-type / p-type)</span><span class="v">Hạt tải đa số là electron (pha phốt pho) / lỗ trống (pha bo).</span></div>
<div class="kv"><span class="k">Hạt tải đa số / thiểu số (majority / minority carriers)</span><span class="v">Loại hạt tải nhiều / ít ở một vùng; tích n × p luôn bằng ni².</span></div>
<div class="kv"><span class="k">Tiếp giáp PN (PN junction)</span><span class="v">Chỗ vùng loại p chạm vùng loại n trong cùng một tinh thể.</span></div>
<div class="kv"><span class="k">Vùng nghèo (depletion region)</span><span class="v">Lớp ở tiếp giáp PN không còn hạt tải tự do, chỉ còn ion cố định và điện trường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Silic tinh khiết ở nhiệt độ phòng gần như cách điện (khoảng một electron tự do trên vài nghìn tỉ nguyên tử); khe cấm 1,12 eV, nhiệt độ làm số hạt tải tăng theo hàm mũ.</li>
<li>Silic thắng germani nhờ khe cấm rộng hơn, nguyên liệu dồi dào và lớp oxit SiO<sub>2</sub> cách điện tự nhiên.</li>
<li>Hạt tải là electron (âm) và lỗ trống (chỗ thiếu electron, cư xử như dương); lỗ trống "chạy" là nhiều electron mỗi người nhích một chỗ.</li>
<li>Pha phốt pho (5 electron ngoài cùng) tạo loại n; pha bo (3 electron ngoài cùng) tạo loại p; vùng vẫn trung hoà điện; n × p = ni².</li>
<li>Chỉ một tạp chất trên vài triệu nguyên tử đủ giảm điện trở suất hơn một triệu lần; trong chip tiên tiến vùng nhỏ đến mức chỉ có vài chục nguyên tử tạp chất.</li>
<li>Chỗ n chạm p sinh ra vùng nghèo với điện thế nội tại cỡ vài phần mười vôn tới khoảng một vôn; pha nặng thì vùng nghèo mỏng, và nó chui vào phía pha nhẹ.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Đọc để thấy diode thật, ký hiệu và cách dùng trong mạch, nối tiếp với phần vùng nghèo của bài này.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch trên trình duyệt, không cần tài khoản: dựng diode với nguồn AC để thấy dòng đi một chiều.</span></span>
</a>
<a class="link-card" href="https://www.nobelprize.org/prizes/physics/2014/press-release/" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Nobel Vật lý 2014 — LED xanh dương hiệu suất cao</span><span class="lc-sub">Câu chuyện thật về một tiếp giáp bán dẫn thay đổi cả ngành chiếu sáng, liên quan bài 3.2.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — The PN junction: how a diode really works|||3.2 — Tiếp giáp PN: diode hoạt động thật ra thế nào",
      slug: "emb-3-2-tiep-giap-pn",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu phân cực thuận và ngược làm vùng nghèo đổi ra sao, tính điện áp ngưỡng 0,6–0,7 V từ vật lý, vì sao LED phát sáng và pin mặt trời sinh điện, kèm các chương trình C/Node chạy thật và thí nghiệm trên Falstad và Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · The PN junction: how a diode really works</span>
<h2>A diode is a PN junction with a voltage "levee": lower the levee (forward bias) and the current shoots up exponentially, raise it (reverse bias) and the current is almost blocked — and the very same junction turns current into light (LED) or light into current (solar cell)</h2>
<p class="lead">Lesson 3.1 stopped at the depletion region sitting between n-type and p-type silicon. This lesson puts a voltage across it and watches what happens: why a diode passes current in one direction only, where the famous "0.6–0.7 V" really comes from (we compute it from physics instead of looking it up), why a hot diode drops less voltage, how an LED makes light, and why shining light on a PN junction produces electricity (the solar cell). Every number comes from a C or Node program that was really run, with its assumptions stated; at the end you try it yourself on Falstad and Wokwi, no hardware needed.</p>

<h3>0. One structure, three things around you</h3>
<p><strong>Everyday picture.</strong> Imagine two football pitches side by side, separated by a levee. The left pitch is crowded with people of one kind (electrons, n-type), the right pitch with people of another kind (holes, p-type). The levee is the depletion region of lesson 3.1, and its height is the built-in potential Vbi (0.735 V in lesson 3.1's example). At rest only a few strong people can climb over the levee, and their number exactly equals the number of people who tumble down from the other side, so nothing flows overall. <em>Forward bias</em> (positive terminal of the supply connected to the p side) <em>lowers the levee</em>: far more people get over. <em>Reverse bias</em> (positive terminal on the n side) <em>raises the levee</em>: almost nobody gets over. This whole lesson is about measuring exactly how many times more people cross for each bit of levee you remove.</p>
<p>Three real things around you that are the same structure:</p>
<ul>
<li><strong>School lab (FPTU):</strong> you plug an LED into the breadboard; plugged in backwards it stays dark; plugged in correctly but powered from 3.3 V, a blue LED is dimmer than a red one. Both effects are explained here (sections 1 and 3).</li>
<li><strong>Group project:</strong> your team wants a sensor station powered by a small solar panel. The panel needs a series diode so the battery does not discharge backwards through it at night (section 7), and you need to know the real current and voltage of the panel on a cloudy day.</li>
<li><strong>At home:</strong> a TV remote has an infrared LED you cannot see; the receiver on the TV (a 3-pin module like the VS1838B in your IOT102 kit) contains a light-sensitive part from the same family as a solar cell. Lighting LEDs, power indicators and light sensors are all variations on one PN junction.</li>
</ul>
<p>↪ <strong>Already covered in IOT102:</strong> lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Reading the components in the KIT</a> taught you to tell the long leg (anode) from the short leg (cathode) of an LED, and the diode placed backwards across a coil; lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-quang-tro">5.2 Photoresistor</a> measured light with a different part. In this course, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a> gave you the diode's current–voltage curve and how to compute an LED series resistor; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">3.1</a> gave you the depletion region and Vbi. Lesson 3.2 joins the two: <em>why</em> the curve of 2.4 has its shape, rooted in the depletion region of 3.1.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Biasing</span><span class="lz-d">An external voltage lowers or raises the Vbi levee; the depletion region gets thinner (forward) or thicker (reverse).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Exponential</span><span class="lz-d">The number of carriers able to climb the levee grows exponentially as it gets lower: the diode current shoots up.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Threshold voltage</span><span class="lz-d">"0.6–0.7 V" is the voltage needed to reach mA-level current; it can be computed from physics and changes with material and temperature.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">LED</span><span class="lz-d">Electrons and holes meet at the junction, recombine and release their energy as light.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Solar cell</span><span class="lz-d">Light creates electron–hole pairs, the depletion-region field separates them: current is produced.</span></div>
</div>

<h3>1. Three states: equilibrium, forward bias, reverse bias</h3>
<p>Recall lesson 3.1: where n meets p there is a depletion region containing only fixed ions and an electric field; the voltage across it is Vbi. Naming convention: the <strong>anode</strong> (the diode's positive terminal) is the <em>p</em> side, the <strong>cathode</strong> (negative terminal) is the <em>n</em> side. The arrow in the diode symbol (lesson 2.4) points from p to n, the direction in which conventional current is allowed to flow.</p>
<p>The key fact: <strong>almost all of the external voltage drops across the depletion region</strong>, because it is the only place with almost no carriers, that is, the highest "resistance"; the two silicon blocks on either side conduct well, so little voltage falls on them. So an external voltage V changes the levee from Vbi to <strong>Vbi − V</strong>. For forward bias V is positive; for reverse bias V is negative.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Equilibrium (V = 0)</span><span class="lz-v">Levee height Vbi. Two currents flow in opposite directions: majority carriers diffuse over the levee, minority carriers are pulled down the slope by the field. They cancel: net current is zero.</span></div>
<div class="lz-layer"><span class="lz-k">Forward bias (V positive, p to the positive terminal)</span><span class="lz-v">The levee drops to Vbi − V; the depletion region thins. Very many majority carriers climb over, become minority carriers on the other side and recombine with the majority carriers there. The current is large and grows exponentially with V (section 2).</span></div>
<div class="lz-layer"><span class="lz-k">Reverse bias (V negative, n to the positive terminal)</span><span class="lz-v">The levee rises to Vbi + |V|; the depletion region widens. Majority carriers cannot get over. Only a tiny current of minority carriers swept across remains (the leakage current, symbol Is), almost independent of the reverse voltage.</span></div>
</div>
<p>Program 01 computes the depletion region for different external voltages. Assumed example (same as lesson 3.1): both sides doped to 10<sup>16</sup> atoms/cm³, temperature 300 K, and a piece of silicon (a die) 1 mm² in area. The two formulas live in the file <code>pn.h</code>: Vbi (from lesson 3.1) and the depletion width with an external voltage v. Syntax notes: <code>static inline</code> means "small function, paste it at the call site for speed"; <code>double</code> is a floating-point number; <code>sqrt</code> is the square root.</p>
<pre><code class="language-c">#ifndef PN_H
#define PN_H
#include &lt;math.h&gt;
#define K_EV 8.617333262e-5   // Boltzmann constant, eV/K
#define Q    1.602176634e-19  // elementary charge, C
#define EPS0 8.8541878128e-14 // vacuum permittivity, F/cm
#define EPS_SI (11.7 * EPS0)  // permittivity of silicon (relative 11.7)
#define MUN  1350.0           // electron mobility, cm^2/(V*s) (textbook)
#define MUP  480.0            // hole mobility, cm^2/(V*s)

static inline double vt(double T) { return K_EV * T; }   // thermal voltage kT/q, in volts

static inline double ni_si(double T) {   // intrinsic carrier density of silicon (/cm^3)
    const double Eg = 1.12;              // band gap 1.12 eV, assumed constant
    const double Nc = 2.8e19, Nv = 1.04e19;   // density of states at 300 K (assumed)
    return sqrt(Nc * Nv) * pow(T / 300.0, 1.5) * exp(-Eg / (2.0 * K_EV * T));
}

// built-in potential Vbi (V) of a PN junction
static inline double vbi(double na, double nd, double T) {
    double ni = ni_si(T);
    return vt(T) * log(na * nd / (ni * ni));
}
// bề rộng vùng nghèo (cm) khi đặt điện áp ngoài v (V): v&gt;0 thuận, v&lt;0 ngược; chỉ đúng khi v &lt; Vbi
// depletion width (cm) with applied voltage v (V): v&gt;0 forward, v&lt;0 reverse; valid only for v &lt; Vbi
static inline double width(double na, double nd, double T, double v) {
    double b = vbi(na, nd, T) - v;
    return sqrt(2.0 * EPS_SI * b / Q * (1.0 / na + 1.0 / nd));
}
#endif</code></pre>
<p>Program 01 (full code in "Step-by-step run") prints the table below, one row per external voltage:</p>
<div class="out">== B. Applied voltage V (V&gt;0 forward, V&lt;0 reverse) ==
V       barrier_eV  W_um      Emax_V/cm     C_pF(1mm2)    state
-10.0   10.735      1.6663    1.289e+05     62.2          reverse: wider
-5.0    5.735       1.2179    9.418e+04     85.1          reverse: wider
-2.0    2.735       0.8411    6.504e+04     123.2         reverse: wider
-1.0    1.735       0.6699    5.180e+04     154.6         reverse: wider
0.0     0.735       0.4361    3.372e+04     237.6         equilibrium
0.3     0.435       0.3355    2.594e+04     308.8         forward: narrower
0.5     0.235       0.2466    1.907e+04     420.0         forward: narrower
0.6     0.135       0.1870    1.446e+04     554.0         forward: narrower
0.7     0.035       0.0954    7.379e+03     1085.6        forward: narrower</div>
<p>Read the table column by column:</p>
<ul>
<li><strong>Column barrier_eV</strong> is the remaining levee height (in electron-volts; the number equals Vbi − V in volts). Lowering from 0.735 to 0.135 costs just 0.6 V forward; at 0.7 V only 0.035 is left. Conversely −10 V lifts the levee to over 10 eV.</li>
<li><strong>Column W_um</strong> is the depletion width in micrometres (1 µm = one millionth of a metre). Forward 0.6 V: 0.1870 µm, more than twice as thin as at rest (0.4361). Reverse 10 V: 1.6663 µm, almost four times thicker. Exactly the picture "lower the levee, the levee thins; raise it, it thickens".</li>
<li><strong>Column Emax</strong> is the peak electric field in the depletion region, volts per cm. Reverse bias increases the field (3.372 × 10<sup>4</sup> at rest, 1.289 × 10<sup>5</sup> at −10 V): the higher the reverse voltage, the stronger the field. Section 5 uses exactly this to explain breakdown.</li>
<li><strong>Column C_pF</strong> is the depletion capacitance for a 1 mm² die, in picofarads (10<sup>-12</sup> F). The depletion region is an insulator between two conducting "plates" (exactly the structure of a capacitor, lesson 2.2); the thinner it is, the larger the capacitance. This capacitance makes a diode slow to change state; a special diode called a varicap exploits it to tune capacitance with a reverse voltage (used in radio tuning circuits).</li>
</ul>
<p>Important caveat: the width formula is a textbook approximation and only valid when V is below Vbi. At large forward currents (hundreds of mA) voltage is also lost across the silicon's own resistance, so it fails there as well. These two facts explain why the table stops at 0.7 V and why a real diode's forward voltage never exceeds Vbi by much.</p>
<div class="callout ok"><p><strong>The real direction of the current.</strong> Under forward bias, in p-type silicon holes run toward the junction, in n-type silicon electrons run toward the junction; they meet near the joint and recombine. The supply keeps topping them up: it removes electrons on the p side (adding holes) and pushes electrons into the n side. The current does not "pass through" the depletion region like water through a pipe; it is two streams of carriers that meet and vanish at the junction, then the supply refills them.</p></div>
<p><strong>"What if I plug an LED in backwards?"</strong> The reverse voltage raises the levee, leaving only a leakage current of nano- to microamps (the exact figure is in each diode's datasheet): the LED stays dark. On the 5 V of an IOT102 lab it usually survives, but be clear about why: the series resistor does <em>not</em> shield the LED from the reverse voltage. The LED itself takes the whole 5 V; the resistor only limits the current if the LED breaks down in reverse. An LED is not built to take a large reverse voltage: many datasheets list a maximum of only about 5 V, so a reversed LED on 5 V sits right at its limit, and the resistor merely keeps the current small. Flipping it around is the cure; do not leave an LED reversed for long, especially on a supply above 5 V.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "when a diode conducts, the depletion region vanishes, like a closed switch".</strong> Not quite. Under forward bias the depletion region only <em>thins</em> and the levee only <em>lowers</em>; part of both remains (table above: at 0.7 V the levee is still 0.035 eV and the region 0.0954 µm). The current shoots up because the number of carriers crossing grows exponentially, not because a "door" opens and closes. The switch picture is a crude approximation; any circuit that needs accuracy (LEDs, temperature, current sources) must use the real curve.</p></div>

<h3>2. Why the current is exponential: counting people climbing the levee</h3>
<p>In lesson 2.4 you saw that raising the forward voltage by 0.1 V multiplies the current by about 48, and that each tenfold increase in current needs only about 59.5 mV more voltage. That is an exponential. The physics behind it is one simple idea.</p>
<p>In a block of silicon at a given temperature, carriers move randomly because of heat. The average thermal energy of a carrier is of order <code>kT</code> (k is Boltzmann's constant, T the absolute temperature in kelvin; at 300 K, kT/q is about 25.85 mV, called the <strong>thermal voltage</strong>, symbol Vt). A carrier that wants to climb a levee of height <code>qΦ</code> needs more energy than the levee height. The law of statistical physics (the Boltzmann distribution): <strong>the fraction of carriers with energy above a given level falls exponentially as that level rises</strong>, roughly <code>exp(−qΦ / kT)</code>. Lower the levee a little and the number able to cross grows exponentially.</p>
<p>Program 02 simulates this with a toy model: take 20 million "particles" whose random energies follow an exponential law (in units of kT), count how many have energy above the levee height, then lower the levee in steps of 1 kT. The random numbers come from a tiny generator called xorshift. Syntax: <code>x ^= x &lt;&lt; 13</code> means shift the bits of x left by 13 places and XOR (the "1 if different" operation) the result into x; you do not need to know why that mixes bits well, only that the same seed gives the same sequence every run, so results are repeatable. <code>uint64_t</code> is a 64-bit unsigned integer.</p>
<pre><code class="language-c">// tiny xorshift64 random generator (same seed =&gt; same result every run)
static uint64_t state = 88172645463325252ULL;
static double rnd01(void) {            // uniform random number in (0, 1)
  state ^= state &lt;&lt; 13; state ^= state &gt;&gt; 7; state ^= state &lt;&lt; 17;
  return ((state &gt;&gt; 11) + 0.5) / 9007199254740992.0;
}
// Energy of one particle (units of kT), exponential P(E &gt; x) = exp(-x): toy model
static double energy_kt(void) { return -log(rnd01()); }</code></pre>
<pre><code class="language-c">  long prev = 0;
  for (int b = 8; b &gt;= 3; b--) {              // barrier b·kT high, lowered 1 kT at a time
    state = 88172645463325252ULL;             // same random stream every row =&gt; fair comparison
    long crossed = 0;
    for (long i = 0; i &lt; N; i++) if (energy_kt() &gt; b) crossed++;   // crosses if E &gt; barrier
    double expect = N * exp(-(double)b);
    if (prev == 0) printf("%-12d %-12ld %-14.0f %-14s %.1f&#92;n", b, crossed, expect, "-", (8 - b) * Vt_mV);
    else printf("%-12d %-12ld %-14.0f %-14.3f %.1f&#92;n", b, crossed, expect, (double)crossed / prev, (8 - b) * Vt_mV);
    prev = crossed;
  }</code></pre>
<div class="out">== A. Toy model: 20000000 particles, energies follow P(E&gt;x)=exp(-x/kT) ==
Each row lowers the barrier by 1 kT (= forward bias of about 25.9 mV at 300 K)

barrier(kT)  crossed      expected       x_vs_prev      forward_V_mV
8            6593         6709           -              0.0
7            18089        18238          2.744          25.9
6            49390        49575          2.730          51.7
5            134709       134759         2.727          77.6
4            365842       366313         2.716          103.4
3            996239       995741         2.723          129.2

exp(1) = 2.718 : every extra kT of forward bias multiplies the crossing rate by about e</div>
<p>Reading the result: each time the levee drops by 1 kT, the number of particles crossing is multiplied by about 2.72 (column <code>x_vs_prev</code>: 2.744; 2.730; 2.727; 2.716; 2.723), exactly the number e = 2.718 (column <code>expected</code> is the theoretical value; the real count lands close, with small differences because it is a random count). Lowering the levee by 1 kT corresponds to applying about 25.85 mV of extra forward voltage. That is why the exponential has the form <code>exp(V / Vt)</code>: each 25.85 mV forward multiplies the current by e, each 59.5 mV multiplies it by 10 (because 25.85 × ln 10 = 59.5).</p>
<p>Part B of the program converts that into electrical units:</p>
<div class="out">== B. Same idea in real units: current ratio when forward voltage rises by dV ==
dV_mV      I_ratio        ratio_as_decades
25.85      2.718          0.43
59.50      9.992          1.00
100.00     47.87          1.68
200.00     2291           3.36
600.00     1.203e+10      10.08</div>
<p>100 mV more multiplies the current by almost 48 (the same 47.9 as lesson 2.4); 600 mV multiplies it by 12 billion. Just 0.6 V and the current grows 12 billion times: that is the power of an exponential.</p>
<p><strong>Why is there a "−1" in the Shockley formula?</strong> The diode current is the difference of two opposing currents: the stream of majority carriers climbing the levee (growing like <code>exp(V/Vt)</code>) minus the stream of minority carriers swept down the slope (almost independent of V, exactly equal to the current at equilibrium). Written compactly: <code>I = Is × (exp(V / Vt) − 1)</code>. At V = 0 the two are equal and I = 0. At very negative V the number climbing the levee falls to zero and only the slope-sweeping stream is left: <code>I → −Is</code>, the "saturation" reverse leakage of lesson 2.4. The letter "Is" is the current at equilibrium, very small; section 3 computes it from physics.</p>
<p><strong>A small numeric example.</strong> Take Is = 10<sup>-14</sup> A and V = 0.6 V. Then V/Vt = 0.6 / 0.02585 ≈ 23.2, exp(23.2) ≈ 1.2 × 10<sup>10</sup>, so I ≈ 10<sup>-14</sup> × 1.2 × 10<sup>10</sup> ≈ 0.12 mA. The exp term is ten billion times larger than the "−1", so in the forward direction the −1 is invisible. It matters only near V = 0 (where exp = 1 and I = 0) and in reverse (at V = −0.6 V, exp(−23.2) ≈ 10<sup>-10</sup>, so I ≈ −Is). This is the whole bridge from the particle picture to the formula: each extra Vt multiplies the current by e ≈ 2.7.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Equilibrium</span><span class="lz-t">Two equal currents</span><span class="lz-d">The levee-climbing current (majority) and the slope-sweeping current (minority) cancel: I = 0.</span></div>
<div class="lz-step"><span class="lz-k">Lower the levee</span><span class="lz-t">Add forward V</span><span class="lz-d">The climbing current is multiplied by exp(V/Vt); the sweeping current does not change.</span></div>
<div class="lz-step"><span class="lz-k">Difference</span><span class="lz-t">I = Is(exp(V/Vt) − 1)</span><span class="lz-d">The net current is the difference of the two; it shoots up once V exceeds a few tens of Vt.</span></div>
<div class="lz-step"><span class="lz-k">Raise the levee</span><span class="lz-t">Negative V</span><span class="lz-d">The climbing current falls to 0; only −Is remains.</span></div>
</div>
<p><strong>"What if I put 0.8 V straight across a diode?"</strong> Because the current multiplies by 48 for every 0.1 V, even a tiny voltage error changes the current a lot: a voltage source that is "slightly high" by a few tens of mV means several times the current. So in every circuit with an LED or diode, <strong>we never put a voltage directly across them; there is always a resistor (or a current source) next to them to limit the current</strong>, exactly as lesson 2.4 warned. Now you know the physical root of that warning.</p>
<div class="callout warn"><p><strong>A toy model, not a measurement.</strong> Program 02 uses an exponential law for particle energy to illustrate "lower the levee and the number crossing multiplies". In a real crystal the energy distribution has extra factors (and the full Shockley formula is the result of solving the diffusion equations). What stays the same in every model is the factor <code>exp(V/Vt)</code>.</p></div>

<h3>3. The "0.6–0.7 V" threshold: computed from physics, not looked up</h3>
<p>Lesson 2.4 said "a silicon diode drops about 0.6–0.7 V" and warned it is only an approximation. Now we compute that number from what lesson 3.1 taught, using no measured number at all. The key formula is the forward voltage needed for a current I (the Shockley formula turned around):</p>
<p><code>Vf = Vt × ln(I / Is + 1)</code></p>
<p>where <code>ln</code> is the natural logarithm (the inverse of exp). Everything hinges on <code>Is</code>, the reverse saturation current. The textbook model gives (here a "long" diode, where minority carriers diffuse a long way before recombining):</p>
<p><code>Is = q × A × ni² × ( Dn / (Ln × Na) + Dp / (Lp × Nd) )</code></p>
<p>Read each factor in words; that is what you should remember rather than the formula:</p>
<ul>
<li><code>ni²</code>: the square of silicon's intrinsic carrier density (lesson 3.1, very small at room temperature, of order 10<sup>9</sup>–10<sup>10</sup> per cm³, so its square is of order 10<sup>19</sup>–10<sup>20</sup>). The smaller it is, the smaller Is, meaning minority carriers are scarcer.</li>
<li><code>Na</code>, <code>Nd</code>: the doping densities. More doping means fewer minority carriers (remember n × p = ni² from lesson 3.1), so Is shrinks.</li>
<li><code>D</code> (diffusion coefficient) and <code>L</code> (diffusion length): how fast and how far a minority carrier travels before recombining. D comes from mobility through the Einstein relation <code>D = μ × Vt</code>; L comes from <code>L = sqrt(D × τ)</code> where τ is the minority carrier lifetime (assumed 1 µs in the example).</li>
<li><code>A</code>: the junction area. A bigger die means a proportionally bigger Is.</li>
</ul>
<pre><code class="language-c">// Reverse saturation current Is of a PN junction, textbook "long diode" model
// Is = q·A·ni²·( Dn/(Ln·Na) + Dp/(Lp·Nd) ), with D = μ·Vt (Einstein), L = sqrt(D·τ)
double sat_current(double na, double nd, double area_cm2, double tau, double T) {
  double ni = ni_si(T);
  double dn = MUN * vt(T), dp = MUP * vt(T);     // diffusion coefficients, cm^2/s
  double ln = sqrt(dn * tau), lp = sqrt(dp * tau); // diffusion lengths, cm
  return Q * area_cm2 * ni * ni * (dn / (ln * na) + dp / (lp * nd));
}
// forward voltage needed for current i: Vf = Vt·ln(i/Is + 1)
double forward_v(double i, double is, double T) { return vt(T) * log(i / is + 1.0); }</code></pre>
<p>Run with the assumed example: both sides doped to 10<sup>16</sup>/cm³, τ = 1 µs, 300 K, current 10 mA, varying the die area:</p>
<div class="out">== B. Vf at 10 mA for different die areas ==
area_mm2   Is_A           Vf_V      Vbi-Vf_V     barrier_left_in_kT
0.10       6.734e-15      0.725     0.011        0.4
1.00       6.734e-14      0.665     0.070        2.7
10.00      6.734e-13      0.605     0.130        5.0
100.00     6.734e-12      0.546     0.189        7.3</div>
<p>Result: a 1 mm² die has Is of about 6.7 × 10<sup>-14</sup> A, and to carry 10 mA it needs <strong>Vf = 0.665 V</strong>: exactly the "0.6–0.7 V" of lesson 2.4, and we measured nothing. A small die (0.1 mm²) needs 0.725 V, a large die (100 mm²) only 0.546 V: power diodes drop less voltage because the junction is wider. The <code>Vbi−Vf</code> column shows Vf always sits below Vbi (0.735 V); the levee left is only about 0.4 to 7 kT (last column) at 10 mA. 10 mA is not special: change the current and Vf slides logarithmically:</p>
<div class="out">== C. Vf versus current, die 1 mm^2 ==
I          Vf_V
1 uA       0.427
10 uA      0.486
100 uA     0.546
1 mA       0.605
10 mA      0.665
100 mA     0.725</div>
<p>Each tenfold increase in current raises Vf by exactly 59.5 mV (0.427 → 0.486 → 0.546 → 0.605 → 0.665 → 0.725). And the "threshold" we keep talking about is just a convention: if you call "the diode starts conducting" the moment the current reaches 1 µA, the threshold is 0.427 V; at 100 mA it is 0.725 V. <strong>There is no hard threshold.</strong> The exponential merely squeezes every conventional mark into a narrow window (a few hundred mV), so "0.6–0.7 V" works as a rule of thumb.</p>
<p><strong>Why does a blue LED need a higher voltage than a red one?</strong> Because the material's band gap is larger. Is contains the factor <code>ni²</code>, and <code>ni² ∝ exp(−Eg / kT)</code> (Eg is the band gap, lesson 3.1). A material with a larger gap has a vastly smaller Is, and for the same current needs a larger Vf. Specifically: if everything else stays the same, Vf rises by exactly the extra band gap divided by the charge q:</p>
<div class="out">== D. A material with a bigger band gap (same die, same current 10 mA) ==
Is scales like exp(-Eg/kT); the extra gap shifts Vf up by exactly dEg/q.
extra_gap_eV   Is_A           Vf_V
0.0            6.734e-14      0.665
0.1            1.407e-15      0.765
0.3            6.144e-19      0.965
0.5            2.683e-22      1.165</div>
<p>An extra 0.1 eV of gap raises Vf by 0.1 V (0.665 → 0.765), an extra 0.5 eV raises it by 0.5 V (→ 1.165). The rule to remember: <strong>a diode's Vf tracks the band gap of its material</strong>. A Schottky diode (a metal–semiconductor junction with a lower "levee") drops less than ordinary silicon; LEDs use wide-gap materials and drop 2–3 V (section 6).</p>
<div class="callout ok"><p><strong>Inside, in short.</strong> Is is tiny (of order 10<sup>-14</sup> A in the example) because minority carriers are very scarce; to reach mA-level current exp(V/Vt) must be around 10<sup>11</sup>, which means V of about 25 × Vt, roughly 0.65 V. "0.7 V" is the price of multiplying a minuscule current up to a usable level.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the threshold is a hard number, below 0.7 V the diode is completely off".</strong> The table shows that at 0.427 V the diode still carries 1 µA, and at 0.5 V about a dozen µA. That current is meaningless for lighting an LED but not meaningless when you measure a small-signal sensor, or compute the leakage of a circuit that must run for months on a battery. When you need accuracy, read the Vf-versus-If graph in the datasheet (lesson 2.5), at your own operating current and temperature.</p></div>

<h3>4. When a diode heats up: Vf falls, leakage soars</h3>
<p>In lesson 3.1 you saw that heat makes the number of electron–hole pairs grow exponentially (ni rises). Is is proportional to ni², so Is grows very fast when hot; and Vf = Vt × ln(I/Is) falls. Program 04 computes this with the assumption Is(300 K) = 6.734 × 10<sup>-14</sup> A (the 1 mm² die of program 03) and the current held at 10 mA. Is is proportional to ni(T)² (ideal diffusion model; it ignores how D and τ also change with temperature):</p>
<pre><code class="language-c">// Is scales with ni(T)² (ideal diffusion model; ignores how D and τ change with temperature)
double is_at(double is300, double T) {
  double r = ni_si(T) / ni_si(300.0);
  return is300 * r * r;
}
// forward voltage at a fixed current i and temperature T
double vf_at(double i, double is300, double T) { return vt(T) * log(i / is_at(is300, T) + 1.0); }</code></pre>
<div class="out">== A. Assumed example: Is(300 K)=6.734e-14 A, forward current fixed at 10 mA ==

T_K      T_C      Is_A           Vf_V      dVf/dT_mV_per_K
250      -23      6.725e-18      0.7526    -
275      2        1.010e-15      0.7091    -1.74
300      27       6.734e-14      0.6650    -1.76
325      52       2.398e-12      0.6204    -1.79
350      77       5.212e-11      0.5752    -1.81
375      102      7.621e-10      0.5296    -1.82
400      127      8.070e-09      0.4836    -1.84</div>
<p>From −23 °C to 127 °C, Vf falls from 0.7526 V to 0.4836 V. The last column gives the slope: about −1.8 mV per degree (the model gives −1.74 to −1.84 mV/K; textbooks usually quote around −2 mV/°C for a silicon diode, the same order of magnitude). Two practical uses of this:</p>
<ul>
<li><strong>A diode as a temperature sensor.</strong> Push a fixed current through a diode and measure Vf with an ADC: Vf falls almost linearly with temperature, so you can read temperature backwards. Engineers also measure Vf to infer the junction temperature of an LED or power diode without gluing a sensor onto the chip.</li>
<li><strong>A design warning.</strong> Part C of program 04 shows what happens when two diodes (or two LEDs) are connected in parallel without their own resistors:</li>
</ul>
<div class="out">== C. Two diodes in parallel, no resistors: the hotter one takes more current ==
At V = 0.60 V: cool diode (300 K) 0.81 mA, hot diode (320 K) 3.45 mA, ratio 4.27</div>
<p>At the same 0.60 V, a diode only 20 K hotter takes 4.27 times the current of the cooler one (3.45 versus 0.81 mA). It heats more because of the larger current, Vf drops further, the current rises again: this loop is called <strong>thermal runaway</strong>. That is why lesson 2.4 insists that every parallel LED has its own resistor.</p>
<p>And the reverse leakage current? Part B of the program:</p>
<div class="out">== B. How much faster does the reverse (leakage) current grow? ==
T_K      Is(T)/Is(300 K)
300      1.0
310      4.5
320      18.2
330      68.3
340      238.0
350      774.0</div>
<p>The reverse leakage Is is multiplied by about 4.5 for every 10 K of extra heat around room temperature (ideal diffusion model; real diodes have other leakage components so the number differs, but the general trend is the same: <em>leakage grows very fast with temperature</em>). That is why outdoor devices or devices in sealed boxes need chips with a wide temperature range and circuits that tolerate leakage (lesson 3.1 section 5).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I computed the LED resistor at 25 °C so it is right everywhere".</strong> In a car in the sun or in a hot sealed box, the LED's Vf is a little lower. With a fixed voltage source and a small resistor, the LED current rises and the LED gets hotter still. Compute the worst case (lesson 2.4 section 4) and leave headroom: run at a current well below the datasheet maximum.</p></div>

<h3>5. Reverse bias in more depth: leakage, breakdown, capacitance</h3>
<p>In the reverse direction we said "almost no current", but three things need to be stated precisely.</p>
<p><strong>Leakage current.</strong> It is the current of minority carriers swept across (−Is). Small, almost independent of reverse voltage, but it rises sharply when hot (section 4). In a circuit that must run for months on a battery (lesson 7.5), the leakage of every diode and every chip pin can add up to a significant part of the "sleep" current.</p>
<p><strong>Breakdown.</strong> As the reverse voltage rises, the field in the depletion region rises (the Emax column in section 1). When the field reaches a few hundred thousand volts per cm, the reverse current shoots up. There are two mechanisms: <em>avalanche breakdown</em> (carriers accelerated by the field collide and create new pairs, like a snowball), typical of lightly doped, high-voltage diodes; and the <em>Zener effect</em>, where carriers tunnel through the very thin depletion region of a heavily doped junction at low voltage. Part C of program 01 estimates the reverse voltage needed for the field to reach 3 × 10<sup>5</sup> V/cm (a toy criterion, a textbook order of magnitude, <em>not</em> the rating of any diode):</p>
<div class="out">== C. Reverse voltage at which the peak field reaches a chosen value ==
(toy criterion: Ecrit = 3e5 V/cm, an order-of-magnitude textbook value, NOT a datasheet number)
Na=Nd      VR_at_Ecrit_V 
1e+15      581.3         
1e+16      57.5          
1e+17      5.0           </div>
<p>Grasp the direction of the trend: <em>heavier doping breaks down at a lower voltage</em> (a few hundred volts, a few tens, then a few volts for 10<sup>15</sup>, 10<sup>16</sup>, 10<sup>17</sup>). A Zener diode is built to operate in the breakdown region and hold a nearly constant voltage there, used as a voltage reference or clamp; a rectifier diode is lightly doped to survive a high reverse voltage. The exact figure comes from the datasheet (the "VR" or "VRRM" line: the maximum reverse voltage), not from this toy model.</p>
<p><strong>Capacitance.</strong> The C_pF column in section 1 shows that the depletion region is a small capacitor whose capacitance falls as reverse voltage rises (62.2 pF at −10 V, 237.6 pF at 0 V, for the 1 mm² die in the example). For fast signals this capacitor has to be charged and discharged every time the diode changes state; that is one of the speed limits of a diode.</p>
<div class="callout ok"><p><strong>Link to lesson 2.3 (the flyback diode).</strong> A diode placed backwards across a relay coil sees the supply voltage in reverse while the relay is running: it is reverse-biased and almost "not there". When the relay switches off, the coil produces a reversed voltage spike that forward-biases the diode, which then carries the coil's current, so the spike is killed. The datasheet of a diode chosen for this job must have a maximum reverse voltage above the supply voltage, and a forward current rating that survives the coil current.</p></div>

<h3>6. LED: why a PN junction emits light</h3>
<p>Under forward bias the junction "injects" electrons into the p side and holes into the n side (section 1). Near the joint, electrons and holes meet and <strong>recombine</strong>: an electron falls from the conduction band to fill a hole in the valence band, dropping exactly one band gap (lesson 3.1). That band-gap energy does not vanish; it has to go somewhere. It can go to two places:</p>
<ul>
<li><strong>Into one particle of light (a photon).</strong> The photon carries energy approximately equal to the band gap. This is an LED.</li>
<li><strong>Into heat</strong> (vibration of the crystal lattice). This is what mostly happens in silicon.</li>
</ul>
<p><strong>Why are LEDs not made of silicon?</strong> In a material with an <em>indirect band gap</em> (silicon is one), an electron that wants to fall must also change its "momentum" at the same time (like someone jumping down a floor who must also change running speed). A photon carries almost no momentum so it cannot help; a lattice vibration has to take part as well. That is rare, so most recombination in silicon ends as heat. A <em>direct band gap</em> material (such as gallium arsenide, GaAs, or gallium nitride, GaN) lets the electron drop straight down, so a photon is easy to produce. So LEDs are made from compounds such as GaAs, GaN and their alloys (the exact type depends on the colour, see the datasheet), while silicon is used for computing chips.</p>
<p><strong>The band gap decides the colour.</strong> The energy of a photon with wavelength λ is <code>E = h × c / λ</code> (h is Planck's constant, c the speed of light). Folding the constants together, <code>h × c / q = 1239.84 eV·nm</code> (wavelength in nanometres, 1 nm = one billionth of a metre; energy in electron-volts). Visible light has wavelengths from roughly 400 to roughly 700 nm. A shorter wavelength means more energy: blue has more energy than red, so it needs a larger band gap, so it needs a higher Vf (section 3). The two functions in program 05:</p>
<pre><code class="language-c">#define H_PLANCK 6.62607015e-34   // Planck constant, J·s (SI definition)
#define C_LIGHT  299792458.0      // speed of light, m/s (SI definition)
#define Q_E      1.602176634e-19  // elementary charge, C

// energy of one photon (eV) with wavelength lambda_nm: E = h·c/λ
double photon_ev(double lambda_nm) { return H_PLANCK * C_LIGHT / (lambda_nm * 1e-9) / Q_E; }
// wavelength (nm) matching a band gap eg_ev: λ = h·c/Eg
double gap_to_nm(double eg_ev) { return H_PLANCK * C_LIGHT / (eg_ev * Q_E) * 1e9; }</code></pre>
<p>With a few representative wavelengths (examples, real LEDs may differ, read the datasheet) and the typical Vf from the lesson 2.4 table:</p>
<div class="out">== B. Colour -&gt; photon energy; compare with a typical Vf from lesson 2.4 ==
(wavelengths are representative examples, real LEDs differ: read the datasheet)
colour         lambda_nm E_photon_eV Vf_in_table_2.4_V
IR remote      940       1.32        (not in table)
red            630       1.97        2.0
yellow         590       2.10        2.1
green (old)    565       2.19        2.2
green (InGaN)  525       2.36        3.0
blue           465       2.67        3.0</div>
<p>Reading the result: a 630 nm red LED has a 1.97 eV photon and Vf ~2.0 V; yellow 2.10 eV versus 2.1 V; classic green 2.19 eV versus 2.2 V: the two columns are close, exactly the rule "Vf tracks the band gap". For the blue LED the photon is 2.67 eV and Vf ~3.0 V: Vf is somewhat higher than the photon energy. Modern green made from the same material family as blue LEDs has Vf near 3 V even though the photon is 2.36 eV. So the rule is "Vf is close to, or higher than, photon energy divided by q", not an exact formula. A 940 nm infrared LED (the remote-control kind) has a 1.32 eV photon, invisible to the eye; but many phone cameras see it blinking as a purple or white dot when you press the remote, a handy way to test it.</p>
<p>What wavelengths do the band gaps of a few materials point to? (Band-gap values from textbooks.)</p>
<div class="out">== C. Which wavelength does a material's band gap point to? ==
material               Eg_eV    lambda_nm  region
silicon                1.12     1107       infrared (and Si is a poor emitter)
gallium arsenide       1.42     873        infrared
gallium nitride        3.40     365        ultraviolet</div>
<p>Silicon: 1107 nm, infrared. GaAs: 873 nm, infrared. GaN: 365 nm, ultraviolet; that is why a blue LED must be alloyed to lower the gap into the visible range. That was hard enough to earn a Nobel Prize.</p>
<div class="note-ct"><p><strong>A true story.</strong> The first practical visible red LED was made by Nick Holonyak at General Electric in 1962 (told in lesson 2.4). A bright-enough blue LED only arrived in the 1990s, and the 2014 Nobel Prize in Physics went to Isamu Akasaki, Hiroshi Amano and Shuji Nakamura for the efficient blue LED, which made energy-saving white LED lighting possible (source: the 2014 Nobel Prize in Physics press release on nobelprize.org, linked at the end). Lesson: a small change in the band gap (and making the material pure enough) is a whole technology generation.</p></div>
<p><strong>Electricity in, light out.</strong> Each electron crossing the junction and recombining yields at most one photon. So the number of photons per second is proportional to the current, and brightness is nearly proportional to current (at moderate currents; at very high currents efficiency drops). That is why lesson 2.4 says an LED is "controlled by current", and why PWM (IOT102 lessons 5.1, 5.3) dims an LED: average brightness is proportional to average current, that is, to the pulse width. Part D of program 05 computes a red LED at 10 mA (assumed Vf = 2.0 V, λ = 630 nm):</p>
<pre><code class="language-c">  const double I = 10e-3, VF = 2.0, e_ph = photon_ev(630.0);
  double electrons_per_s = I / Q_E;                 // electrons passing per second
  double p_elec = I * VF;                           // electrical power, W
  double p_light_max = electrons_per_s * e_ph * Q_E; // if EVERY electron gives exactly 1 photon
  printf("electrons per second     : %.3e&#92;n", electrons_per_s);
  printf("electrical power in      : %.2f mW&#92;n", p_elec * 1e3);
  printf("max light power (1 e = 1 photon): %.2f mW&#92;n", p_light_max * 1e3);
  const double eta[] = {1.0, 0.5, 0.2, 0.05};
  printf("%-22s %-14s %s&#92;n", "photons per electron", "light_mW", "heat_mW");
  for (int k = 0; k &lt; 4; k++) printf("%-22.2f %-14.2f %.2f&#92;n", eta[k], p_light_max * eta[k] * 1e3, (p_elec - p_light_max * eta[k]) * 1e3);</code></pre>
<div class="out">== D. Electricity in, light out: a red LED at 10 mA (assumed Vf = 2.0 V, lambda = 630 nm) ==
electrons per second     : 6.242e+16
electrical power in      : 20.00 mW
max light power (1 e = 1 photon): 19.68 mW
photons per electron   light_mW       heat_mW
1.00                   19.68          0.32
0.50                   9.84           10.16
0.20                   3.94           16.06
0.05                   0.98           19.02
(the rows are hypothetical efficiencies; the rest of the electrical power ends up as heat)</div>
<p>At 10 mA, 6.242 × 10<sup>16</sup> electrons pass every second. If <em>every</em> electron gave exactly one photon, the maximum light power would be 19.68 mW against 20.00 mW of electrical input: almost all the electricity becomes light. But a real LED turns only a fraction of the electrons into photons (the lower rows are <em>assumed</em> efficiencies for illustration, not measurements of any LED), and the rest of the electrical power becomes heat. That is why high-power LEDs need heat sinking and why section 4 matters: a hot LED has lower Vf, more current, more heat.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "an LED is a cold light, it gives off no heat".</strong> An LED runs cooler than an incandescent bulb of the same brightness, but part of the electrical power still does not become light; it becomes heat right inside a tiny chip. A high-power LED without good heat sinking gets hot, loses lifetime and shifts colour. Do not hold your hand on a high-power LED that has been running for a while, and never stare into a very bright or ultraviolet LED; your eye is damaged before it feels uncomfortable.</p></div>

<h3>7. Solar cells and photodiodes: shining light on a PN junction</h3>
<p>An LED is "electricity into light". Reverse the process: shine light on a PN junction and you get electricity. That is the <strong>solar cell</strong> (also called a photovoltaic cell). The mechanism in four steps:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A photon is absorbed</span><span class="lz-d">A photon with energy greater than or equal to the band gap kicks an electron into the conduction band, leaving a hole behind: a new pair.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The field separates the pair</span><span class="lz-d">If the pair is created near the depletion region, the built-in field (lesson 3.1) pulls the electron to the n side and the hole to the p side.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Charge builds on both sides</span><span class="lz-d">The n side has excess electrons, the p side excess holes: the two terminals have a voltage between them, the p side being positive.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Connect a load</span><span class="lz-d">Electrons run through the load from the n side to the p side: a current flows out.</span></div>
</div>
<p>Two things to remember. A photon weaker than the band gap (for silicon: wavelength longer than about 1107 nm) creates no pair and passes straight through. A photon stronger than the band gap creates only one pair; the surplus energy becomes heat, so a silicon junction cannot turn all the light into electricity. A solar cell <em>does not create energy from heat or from air</em>; it converts the energy of light into electricity.</p>
<p><strong>The mathematical model.</strong> Light produces a photocurrent IL that flows opposite to the diode's forward current. At the same time, the voltage V across the cell forward-biases the junction itself, so the diode takes some current back. The current delivered:</p>
<p><code>I = IL − Is × (exp(V / Vt) − 1)</code></p>
<p>This is the diode curve of section 2 pulled down by IL. Three characteristic points, computed by program 06 with the assumed example Is = 10<sup>-12</sup> A, IL = 30 mA "full sun" (a small silicon cell):</p>
<pre><code class="language-c">#define VT 0.02585            // kT/q at 300 K, V
// ASSUMED EXAMPLE: one silicon cell, Is = 1e-12 A, photocurrent IL = 30 mA at "full sun"
static double IS = 1e-12;

// current delivered by the cell at terminal voltage v: light current minus diode current
double cell_i(double v, double il) { return il - IS * (exp(v / VT) - 1.0); }
// open-circuit voltage (output current = 0): Voc = Vt·ln(IL/Is + 1)
double cell_voc(double il) { return VT * log(il / IS + 1.0); }</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Short-circuit current Isc</span><span class="lz-v">Connect the two terminals with a wire (V = 0): the current out equals exactly IL, proportional to light intensity. The cell is not damaged by the short: the current is limited by the amount of light, not by a source.</span></div>
<div class="lz-layer"><span class="lz-k">Open-circuit voltage Voc</span><span class="lz-v">No load (I = 0): <code>Voc = Vt × ln(IL / Is + 1)</code>. It depends only logarithmically on light, so it is almost a constant of about half a volt for silicon.</span></div>
<div class="lz-layer"><span class="lz-k">Maximum power point (MPP)</span><span class="lz-v">The load at which the product V × I is largest. At the "knee" of the curve, near Voc but not at it.</span></div>
<div class="lz-layer"><span class="lz-k">Fill factor</span><span class="lz-v">Pmax divided by (Voc × Isc): how "square" the curve is. The ideal diode model gives about 0.8 (table below: 0.83); real cells have series resistance and come out lower.</span></div>
</div>
<pre><code class="language-c">  double pbest = 0.0, vmp = 0.0, imp = 0.0;
  for (double v = 0.0; v &lt;= voc; v += 0.001) {          // sweep voltage in 1 mV steps, remember the maximum-power point
    double i = cell_i(v, IL), p = v * i;
    if (p &gt; pbest) { pbest = p; vmp = v; imp = i; }
  }</code></pre>
<div class="out">== A. Assumed example: Is=1e-12 A, IL=30 mA (full sun) ==
Isc (short circuit) = 30.0 mA   Voc (open circuit) = 0.624 V
…
== B. I-V curve and power ==
V        I_mA       P_mW
0.00     30.00      0.00
0.10     30.00      3.00
0.20     30.00      6.00
0.30     30.00      9.00
0.40     29.99      12.00
0.50     29.75      14.87
0.60     17.97      10.78
0.624    0.00       0.00   &lt;- Voc: current is zero

Maximum power point: V=0.544 V, I=28.62 mA, P=15.57 mW
Fill factor = Pmax / (Voc*Isc) = 0.83</div>
<p>Reading the result: Isc = 30.0 mA, Voc = 0.624 V. From 0 to about 0.5 V the current is almost constant (30 → 29.75 mA): the cell acts as a <em>current source</em> (the voltage adjusts itself to the load). Beyond 0.5 V the diode starts to "eat" current and the curve bends down, reaching 0 at Voc. The maximum power point is at 0.544 V, 28.62 mA, 15.57 mW, fill factor 0.83. A real silicon cell has a Voc of about 0.5–0.7 V: that figure is set by the material (the band gap) and barely changes with cell size; for a larger voltage you connect many cells in series, for a larger current you make the cell bigger (or connect cells in parallel).</p>
<p><strong>"What if the light gets weaker?"</strong> This matters for IoT devices running on indoor light:</p>
<div class="out">== C. Different light levels (Isc scales with light, Voc only with its logarithm) ==
light      Isc_mA     Voc_V
1.00       30.00      0.624
0.50       15.00      0.606
0.10       3.00       0.564
0.01       0.30       0.505</div>
<p>With ten times less light, the short-circuit current falls ten times (30 → 3 mA), but Voc only falls from 0.624 to 0.564 V; with a hundred times less light Voc is still 0.505 V. <strong>Reasoning trap:</strong> measuring the cell with a voltmeter and seeing nearly 0.5 V does not mean there is enough electricity to run a load; what has run out is the current. An indoor panel often shows a "nice" voltage but delivers only a few hundred µA.</p>
<p><strong>Connecting a resistive load.</strong> Part D finds the operating point when the cell (full sun) drives a resistor R, by solving <code>V/R = I(V)</code> using bisection (repeatedly halving the interval that must contain the answer):</p>
<div class="out">== D. The cell drives a resistor (full sun) ==
R_ohm      V         I_mA       P_mW
1          0.030     30.00      0.90
10         0.300     30.00      9.00
18         0.527     29.28      15.43
25         0.585     23.38      13.67
100        0.618     6.18       3.82
1000       0.623     0.62       0.39</div>
<p>With small R (1 Ω, 10 Ω) the cell delivers exactly 30 mA at a low voltage (30 mV, 0.30 V); with large R (1000 Ω) the voltage sits near Voc (0.623 V) and the current is only 0.62 mA. Among the values tried, R = 18 Ω gives the highest power (15.43 mW), close to the MPP (15.57 mW, at V/I = 0.544 / 0.02862, about 19 Ω). That is why a modern solar charge controller uses <strong>MPPT</strong> (<em>maximum power point tracking</em>): it actively changes the "resistance seen" by the load so the cell stays near the MPP as the light changes.</p>
<p><strong>Cells in series.</strong> Voltages add, current stays the same:</p>
<div class="out">== E. Cells in series ==
cells    Vmp_total_V  Pmax_mW
1        0.54         15.6
2        1.09         31.1
6        3.26         93.4
10       5.44         155.7
11       5.98         171.3
12       6.53         186.8
Smallest number of cells whose Vmp adds up to at least 5 V: 10</div>
<p>With this model, 10 cells in series are needed for Vmp to add up to at least 5 V (5.44 V). A ready-made "5 V" or "6 V" panel is a string of cells like this.</p>
<h4>Two jobs for diodes in a solar panel</h4>
<p><strong>The bypass diode when shaded.</strong> In a series string every cell must carry the same current. If one cell is shaded, its photocurrent falls and drags the whole string down. Program 07: 10 cells in series, one cell with 20% of the light (6 mA).</p>
<div class="out">== A. 10 cells in series, full sun on every cell ==
Pmax = 155.7 mW at string current 28.64 mA

== B. One cell shaded: its photocurrent drops to 20% (6 mA) ==
without bypass diode: Pmax = 35.9 mW at 5.97 mA (model assumption: the string current cannot exceed the weak cell's)
with bypass diode   : Pmax = 123.0 mW at 28.47 mA
one cell in ten is shaded, the string without bypass keeps 36 mW of 156 mW</div>
<p>In this ideal model, if the shaded cell lets no reverse current through, one cell in ten shaded makes the string lose about 77% of its power (35.9 mW versus 155.7 mW). Put a diode in reverse parallel across each cell (or group of cells): when a cell is shaded, the string current goes around it through the bypass diode and the power stays at 123.0 mW (assuming the bypass diode drops 0.6 V). The "no bypass diode" case rests on a model assumption: the shaded cell cannot conduct backwards, so the string current cannot exceed 6 mA. Real cells have a shunt resistance and a reverse breakdown, so the string can keep running at a large current. The real loss is therefore not always 77%; it varies from cell to cell. In practice there are two failure modes: (1) the string current collapses to the weak cell's level, or (2) the string keeps its large current and pushes the shaded cell into reverse bias, where it dissipates power, heats one spot (a <strong>hot spot</strong>) and may be damaged. Both are reasons real panels have bypass diodes.</p>
<p><strong>The blocking diode at night.</strong> When you connect a panel straight to a battery, at night the cells are dark but still diodes; if the battery voltage is higher than the sum of the cells' "thresholds", current flows backwards into the panel and drains the battery:</p>
<pre><code class="language-c">  const double vb[] = {4.0, 4.5, 5.0, 5.4, 5.8};
  for (int k = 0; k &lt; 5; k++) {
    double per_cell = vb[k] / N;                       // voltage split evenly across 10 cells
    double i = IS * (exp(per_cell / VT) - 1.0);        // dark cells behave as forward-biased diodes
    printf("%-12.1f %-14.2f %.3f&#92;n", vb[k], per_cell, i * 1e3);
  }</code></pre>
<div class="out">== C. Night: battery connected straight to the panel, no light (IL = 0) ==
battery_V    per_cell_V     reverse_flow_into_panel_mA
4.0          0.40           0.005
4.5          0.45           0.036
5.0          0.50           0.251
5.4          0.54           1.181
5.8          0.58           5.550
With one blocking diode in series (pointing from panel to battery) the battery sees it reverse-biased: only leakage, far below these numbers.</div>
<p>With 10 cells and a 5.4 V battery, a reverse current of 1.181 mA flows all night; at 5.8 V it is 5.550 mA (assumed example, Is = 10<sup>-12</sup> A per cell). A diode in series, pointing from panel to battery, is reverse-biased when the battery is higher than the panel: it blocks almost all of it. Remember that diode also drops 0.3–0.7 V while charging, so people choose a Schottky diode for a smaller drop (section 3) or use a dedicated charger circuit.</p>
<div class="callout danger"><p><strong>Battery safety.</strong> Never connect a solar panel straight to a LiPo or Li-ion battery. Lithium cells need a proper charging profile (current first, then voltage, with cut-off when full); wrong charging can make the battery hot, swollen or on fire. Use a dedicated lithium charger module, and always have an experienced person check the first time you work with a real battery. This lesson only asks for simulation.</p></div>
<p><strong>The photodiode: light as a sensor.</strong> This is also a PN junction, optimised to receive light. It is usually run slightly reverse-biased: with no light there is only a very small leakage current; with light there is an added photocurrent IL proportional to light intensity. Read that current through a resistor and an ADC. Compared with the photoresistor of IOT102 lesson 5.2, a photodiode responds faster, so it is used for the blinking infrared of a remote control (the receiver module contains a light-sensitive part of this kind plus an amplifier). A photoresistor is cheap and simple for slowly sensing "is it light or dark".</p>
<div class="note-ct"><p><strong>A true story.</strong> The first practical silicon solar cell was announced by Bell Labs (USA) in 1954, the same place that gave birth to the transistor (lesson 0.2). Both devices rest on the PN junction in silicon.</p></div>

<h3>8. Inside the chip and the firmware: an LED on pin 13, measuring current with the ADC</h3>
<p><strong>UNO digital pin 13 = bit 5 of the PORTB register.</strong> A register is a "board of switches on the wall" inside the chip: every bit is one switch. <code>DDRB</code> decides direction (bit 5 equal to 1 makes pin PB5 an output), <code>PORTB</code> decides level (bit 5 equal to 1 drives the pin high, 5 V). ↪ IOT102 lesson <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">2.2 Inside the ATmega328</a>. Two syntax items used below: <code>1u &lt;&lt; 5</code> is the number with only bit 5 set (binary 00100000, hexadecimal 0x20); <code>PORTB |= x</code> sets the bits of x without touching the other bits. Bits get full treatment in lesson 5.3.</p>
<p>When PB5 is high, the output transistor inside the chip connects the pin to the 5 V supply; the current through the LED is <code>(Vpin − Vf) / R</code>. Vf comes from the curve in section 3. But Vpin is not exactly 5 V when the pin has to supply ten-odd mA: the ATmega328P datasheet specifies the minimum high-level output voltage VOH under a test condition of 20 mA at 5 V (section 28.2 "DC Characteristics"); lesson 7.1 covers it in detail. The consequence for firmware: if the code <em>assumes</em> the pin is exactly 5 V, it computes the wrong current.</p>
<p><strong>Measuring current with the ADC.</strong> Connect the sense pin A0 to the node between the resistor and the LED to read the LED voltage, then compute the current with Ohm's law on the resistor. The UNO's ADC is 10 bit (values 0 to 1023, IOT102 lesson 5.1) with a 5 V reference. The logic is written as two plain C functions using integers (AVR chips have no floating-point hardware, so integers are faster and smaller):</p>
<pre><code class="language-c">// convert a 10-bit ADC value (0..1023) to millivolts, rounded
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv + 511u) / 1023u);
}
// LED current (µA) = (pin voltage - LED voltage) / R. mV over ohms gives mA, times 1000 gives µA
int32_t led_current_ua(uint16_t raw, uint16_t vref_mv, uint16_t vpin_mv, uint16_t r_ohm) {
  int32_t drop_mv = (int32_t)vpin_mv - (int32_t)adc_to_mv(raw, vref_mv);
  return drop_mv * 1000L / (int32_t)r_ohm;
}</code></pre>
<p>Syntax notes: <code>uint16_t</code> is a 16-bit unsigned integer, <code>int32_t</code> a 32-bit signed integer, <code>(uint32_t)raw</code> is a cast to 32 bits <em>before the multiplication</em> to avoid overflow (raw × 5000 exceeds 65535). Adding 511 before dividing by 1023 rounds instead of truncating. Because it is plain C, we can test it right on the PC (same code, different place to run). Program 08 simulates a red LED (2.0 V at 10 mA, n = 2, as in lesson 2.4) with a 220 Ω resistor, then asks the "estimate the current" function what it thinks when the real pin supplies less voltage than assumed:</p>
<div class="out">== A. Fake registers (like AVR): DDRB=0x20 PORTB=0x20 -&gt; pin 13 is output, HIGH ==
…
== B. The firmware's estimate versus the model (R=220 ohm, firmware assumes the pin gives 5000 mV) ==
pin_real_V   Vled_V     adc_raw   true_uA      estimate_uA  error_uA
5.0          2.016      412       13565        13572        +7
4.8          2.012      412       12672        13572        +900
4.6          2.008      411       11780        13595        +1815
4.2          2.000      409       10000        13640        +3640</div>
<p>If the pin really supplies 5.0 V, the estimate is 13572 µA against a true 13565 µA (7 µA off, from ADC rounding). But if the pin supplies only 4.6 V while the code still assumes 5000 mV, it is off by +1815 µA; at 4.2 V it is off by +3640 µA, so the code reports more than 3.6 mA more than the truth. Remember: <strong>a measurement is only as right as the assumptions you feed into the function</strong>. For accuracy, also measure the pin voltage (one more ADC channel) or measure the voltage across the resistor.</p>
<div class="out">== C. One ADC step is how many microamps? ==
1 LSB = 4.89 mV -&gt; 22.2 uA at R = 220 ohm
raw 400 -&gt; 1955 mV -&gt; 13840 uA
raw 401 -&gt; 1960 mV -&gt; 13818 uA
raw 402 -&gt; 1965 mV -&gt; 13795 uA
raw 403 -&gt; 1970 mV -&gt; 13772 uA</div>
<p>One ADC step (1 LSB) is 4.89 mV; with R = 220 Ω that is 22.2 µA, so in this circuit the ADC can only tell apart current changes larger than about 22 µA. You see 13840 → 13818 → 13795 → 13772 µA: each ADC step moves the result by about 22 µA. This connects to lesson 8.1 (ADC in depth).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "an ADC reading is exactly right because it is a number".</strong> The number from an ADC is just a quantised voltage (cut into 4.89 mV steps) plus reference error plus every assumption in your formula. The table above shows a 3.6 mA error caused by one assumption about the pin voltage. Always ask "what assumptions is this number built on?" before trusting it.</p></div>
<p>Diodes are also present right at the chip's pins: lesson 3.1 section 5 mentioned the clamp diodes on CMOS pins; when a pin voltage goes outside the GND-to-VCC range they become forward-biased and conduct, following exactly the curve of section 2 above (so they should only be a safety net for short spikes, not a way to shift logic levels).</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments. <em>Wokwi runs a new project without signing in.</em> Falstad needs no account. Tinkercad needs a free Autodesk account (we do not walk through creating one here). Simulators use their own component models, so the numbers differ from the programs in this lesson; compare <em>shapes and trends</em>, not individual digits.</p>
<h4>A. Falstad: the forward voltage barely moves when the current changes tenfold</h4>
<p>Open the <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Right-click an empty area to add components (menu names may differ slightly between versions), drag between two dots to wire them, right-click a component to edit its value; hovering over a component usually shows its voltage and current at the bottom of the window.</p>
<table>
<thead><tr><th>Component</th><th>Value</th><th>Connection</th></tr></thead>
<tbody>
<tr><td>DC voltage source</td><td>5 V</td><td>+ terminal ⇒ resistor; − terminal ⇒ ground</td></tr>
<tr><td>Resistor</td><td>1 kΩ, then 100 Ω, then 10 Ω</td><td>top end ⇒ source +; bottom end ⇒ diode anode</td></tr>
<tr><td>Diode</td><td>default</td><td>anode ⇒ resistor; cathode ⇒ ground</td></tr>
</tbody>
</table>
<p><strong>You will see</strong> (a description of the expected result, not real program output): with 1 kΩ the current is about 4 mA, with 100 Ω about 40 mA, with 10 Ω about 400 mA (tenfold each time the resistor changes); while the voltage across the diode only creeps up by a few tens of mV each time, sitting around a few tenths of a volt up to about 0.8 V (the exact figure depends on Falstad's diode model). It matches the table in section 3: current times ten, Vf plus a few tens of mV. Try flipping the diode: the current is almost zero and almost the whole 5 V falls across the diode (reverse bias).</p>
<h4>B. Falstad: build a "solar cell" from a current source and a diode</h4>
<table>
<thead><tr><th>Component</th><th>Value</th><th>Connection</th></tr></thead>
<tbody>
<tr><td>Current source</td><td>30 mA</td><td>arrow pointing up: from ground up into node X (if the current reads negative, right-click to flip it or change its sign)</td></tr>
<tr><td>Diode</td><td>default</td><td>anode ⇒ node X; cathode ⇒ ground (in parallel with the current source)</td></tr>
<tr><td>Load resistor</td><td>try 1 Ω, 10 Ω, 100 Ω, 1 kΩ</td><td>node X ⇒ ground (in parallel with the diode)</td></tr>
</tbody>
</table>
<p>The current source plays the part of light (photocurrent IL), the diode is the junction, the resistor is the load; this is exactly the model of section 7.</p>
<p><strong>You will see</strong>: with 1 Ω and 10 Ω almost all of the 30 mA goes through the resistor (the resistor voltage is about 30 mV and 0.3 V; the diode is not conducting much). With 100 Ω and 1 kΩ the voltage does <em>not</em> reach 3 V or 30 V; it stays at the diode's forward voltage (about half a volt to under a volt in Falstad): most of the source current goes through the diode, and the load only gets a few mA (100 Ω) or under 1 mA (1 kΩ). That is the shape "Voc almost constant, Isc follows the light". Change the current source from 30 mA to 3 mA, then 0.3 mA: Voc falls slowly, exactly as in the "weaker light" table of section 7. Extra step: add a second diode in series with the first (two cells in series, each with its own current source) and watch the voltages add.</p>
<h4>C. Wokwi: measure LED current with the ADC (the logic of section 8)</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — new Arduino UNO project</a>. Wokwi mainly simulates digital levels and per-pin signals, so do not expect it to give the right voltage across an LED through a resistor; we use a <em>potentiometer standing in for the LED voltage</em>: the potentiometer feeds the ADC values from 0 to 5 V so we can test the current-estimation function without a real LED; the real LED is only there to see "on/off". Add an LED, a 220 Ω resistor and a potentiometer, and wire them as in the table:</p>
<table>
<thead><tr><th>Component · pin</th><th>⇒</th><th>Pin</th></tr></thead>
<tbody>
<tr><td>Arduino UNO · pin 13</td><td>⇒</td><td>Resistor 220 Ω · pin 1</td></tr>
<tr><td>Resistor 220 Ω · pin 2</td><td>⇒</td><td>LED · A (anode, long leg)</td></tr>
<tr><td>LED · C (cathode)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Potentiometer · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Potentiometer · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
<tr><td>Potentiometer · SIG</td><td>⇒</td><td>Arduino UNO · A0</td></tr>
</tbody>
</table>
<p>Paste the code into <code>sketch.ino</code> and press run. The two functions at the top are IDENTICAL to <code>led_adc.h</code>, which was tested in section 8:</p>
<pre><code class="language-cpp">const uint16_t R_OHM = 220;
const uint16_t VREF_MV = 5000;     // assumed AVcc = 5 V
const uint16_t VPIN_MV = 5000;     // assumed pin 13 gives exactly 5 V (in reality lower under load)

// These two functions are IDENTICAL to led_adc.h tested on the PC (program 08)
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv + 511u) / 1023u);
}
int32_t led_current_ua(uint16_t raw, uint16_t vref_mv, uint16_t vpin_mv, uint16_t r_ohm) {
  int32_t drop_mv = (int32_t)vpin_mv - (int32_t)adc_to_mv(raw, vref_mv);
  return drop_mv * 1000L / (int32_t)r_ohm;
}

void setup() {
  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH);          // LED on
  Serial.begin(9600);
}

void loop() {
  uint16_t raw = analogRead(A0);   // 0..1023
  int32_t ua = led_current_ua(raw, VREF_MV, VPIN_MV, R_OHM);
  Serial.print("raw=");
  Serial.print(raw);
  Serial.print("  LED_mV=");
  Serial.print(adc_to_mv(raw, VREF_MV));
  Serial.print("  I_uA=");
  Serial.println(ua);
  delay(500);
}</code></pre>
<p>(This part runs on Wokwi or a real board — see 🔌; the logic is the same as program 08 above.)</p>
<p><strong>You will see</strong>: the LED on pin 13 stays lit (the pin is always high). The Serial Monitor prints a line every half second of the form <code>raw=…  LED_mV=…  I_uA=…</code>. Drag the potentiometer knob and watch: <code>raw</code> runs from 0 to 1023, and <em>every printed line always satisfies</em> <code>I_uA = (5000 − LED_mV) × 1000 / 220</code> (integer part). With the knob in the middle, raw is near 512, LED_mV about 2502, I_uA about 11354 (this is table D of program 08; the integer can be off by one depending on the knob position). With the knob at one extreme, raw = 0 and I_uA = 22727 (a real LED cannot have 0 V at that current; the potentiometer is only playing the voltage), at the other extreme raw = 1023 and I_uA = 0. The point of the exercise is to check the firmware function against every input value, exactly as a firmware engineer tests before wiring the real circuit.</p>
<div class="out">== D. Potentiometer standing in for the LED voltage (what the sketch prints on Wokwi) ==
slider       raw       LED_mV     I_uA
0.00         0         0          22727
0.25         256       1251       17040
0.40         410       2004       13618
0.50         512       2502       11354
0.75         768       3754       5663
1.00         1023      5000       0</div>
<h4>D. Tinkercad Circuits (if you follow the school lab)</h4>
<p><a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> has LEDs, resistors and a multimeter in its component list. Build 5 V ⇒ 330 Ω ⇒ red LED ⇒ ground and measure the voltage across the LED with the multimeter; replace the red LED with a blue one (if available) and write down the two numbers. Compare with the Vf table of lesson 2.4 and the table of section 6 to see "the shorter the wavelength, the higher the Vf". Tinkercad's model may give a Vf different from the table; write down what you see.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>Requirements: a Mac or Windows machine with Node 22 or later and a C compiler (<code>cc</code> or <code>gcc</code>; on a Mac run <code>xcode-select --install</code> once). Create an empty folder. <strong>Step 1:</strong> save the <code>pn.h</code> code from section 1 as a file named <code>pn.h</code>. <strong>Step 2:</strong> save the program below as <code>01-phan-cuc.c</code>. Two optional command-line arguments are Na and Nd (<code>argc</code> is the number of arguments, <code>argv[1]</code> is the first; <code>atof</code> turns a string into a floating-point number):</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include "pn.h"

int main(int argc, char **argv) {
  // ASSUMED EXAMPLE: Na = Nd = 1e16, T = 300 K, die 1 mm²; change Na, Nd with command-line arguments
  const double NA = argc &gt; 1 ? atof(argv[1]) : 1e16, ND = argc &gt; 2 ? atof(argv[2]) : 1e16, T = 300.0, AREA = 0.01;
  const double VBI = vbi(NA, ND, T), W0 = width(NA, ND, T, 0.0);
  printf("== A. Assumed example: Na=%.0e, Nd=%.0e, T=300 K -&gt; Vbi=%.3f V, W(0 V)=%.4f um ==&#92;n", NA, ND, VBI, W0 * 1e4);

  printf("&#92;n== B. Applied voltage V (V&gt;0 forward, V&lt;0 reverse) ==&#92;n");
  printf("%-7s %-11s %-9s %-13s %-13s %s&#92;n", "V", "barrier_eV", "W_um", "Emax_V/cm", "C_pF(1mm2)", "state");
  const double vs[] = {-10, -5, -2, -1, 0, 0.3, 0.5, 0.6, 0.7};
  for (int k = 0; k &lt; 9; k++) {
    double v = vs[k], bar = VBI - v;          // remaining barrier = Vbi - V
    double w = width(NA, ND, T, v);           // W shrinks as V grows
    double emax = 2.0 * bar / w;              // peak field = 2*(Vbi-V)/W
    double cj = EPS_SI * AREA / w * 1e12;     // depletion capacitance, pF
    const char *st = v &lt; 0 ? "reverse: wider" : (v == 0 ? "equilibrium" : "forward: narrower");
    printf("%-7.1f %-11.3f %-9.4f %-13.3e %-13.1f %s&#92;n", v, bar, w * 1e4, emax, cj, st);
  }

  printf("&#92;n== C. Reverse voltage at which the peak field reaches a chosen value ==&#92;n");
  printf("(toy criterion: Ecrit = 3e5 V/cm, an order-of-magnitude textbook value, NOT a datasheet number)&#92;n");
  printf("%-10s %-14s&#92;n", "Na=Nd", "VR_at_Ecrit_V");
  const double nds[] = {1e15, 1e16, 1e17};
  for (int k = 0; k &lt; 3; k++) {
    // Emax = sqrt(2*q*Neff*(Vbi+VR)/eps), Neff = Na*Nd/(Na+Nd)
    double neff = nds[k] * nds[k] / (2.0 * nds[k]), ecrit = 3e5, vb = vbi(nds[k], nds[k], T);
    double vr = EPS_SI * ecrit * ecrit / (2.0 * Q * neff) - vb;
    printf("%-10.0e %-14.1f&#92;n", nds[k], vr);
  }
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-phan-cuc 01-phan-cuc.c -lm
./01-phan-cuc</code></pre>
<p>You must see exactly the table of section 1 (Vbi = 0.735 V, depletion width 0.4361 µm at rest). <strong>Step 3:</strong> try heavier doping (10<sup>17</sup> on both sides):</p>
<pre><code class="language-bash">./01-phan-cuc 1e17 1e17</code></pre>
<div class="out">== A. Assumed example: Na=1e+17, Nd=1e+17, T=300 K -&gt; Vbi=0.854 V, W(0 V)=0.1486 um ==
…
0.6     0.254       0.0811    6.271e+04     1277.5        forward: narrower</div>
<p>Heavier doping gives a higher Vbi (0.854 V) and a much thinner depletion region (0.1486 µm), as in lesson 3.1. <strong>Step 4:</strong> save the program that computes forward voltage from physics (program 03) as <code>03-vf-tu-vat-ly.c</code>, compile and run it with defaults, then change the minority-carrier lifetime τ from 1 µs to 0.1 µs. Before running, predict the <em>drop</em>: Vf(new) = 0.665 − Vt·ln√10 = 0.635 V:</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include "pn.h"

// Reverse saturation current Is of a PN junction, textbook "long diode" model
// Is = q·A·ni²·( Dn/(Ln·Na) + Dp/(Lp·Nd) ), with D = μ·Vt (Einstein), L = sqrt(D·τ)
double sat_current(double na, double nd, double area_cm2, double tau, double T) {
  double ni = ni_si(T);
  double dn = MUN * vt(T), dp = MUP * vt(T);     // diffusion coefficients, cm^2/s
  double ln = sqrt(dn * tau), lp = sqrt(dp * tau); // diffusion lengths, cm
  return Q * area_cm2 * ni * ni * (dn / (ln * na) + dp / (lp * nd));
}
// forward voltage needed for current i: Vf = Vt·ln(i/Is + 1)
double forward_v(double i, double is, double T) { return vt(T) * log(i / is + 1.0); }

int main(int argc, char **argv) {
  // ASSUMED EXAMPLE: Na = Nd = 1e16, tau = 1 µs (minority-carrier lifetime), T = 300 K; argument 1 changes tau
  const double NA = 1e16, ND = 1e16, TAU = argc &gt; 1 ? atof(argv[1]) : 1e-6, T = 300.0;
  printf("== A. Assumed example: Na=Nd=1e16, tau=%.0e s, T=300 K, Vbi=%.3f V ==&#92;n", TAU, vbi(NA, ND, T));

  printf("&#92;n== B. Vf at 10 mA for different die areas ==&#92;n");
  printf("%-10s %-14s %-9s %-12s %s&#92;n", "area_mm2", "Is_A", "Vf_V", "Vbi-Vf_V", "barrier_left_in_kT");
  const double areas[] = {0.1, 1.0, 10.0, 100.0};
  for (int k = 0; k &lt; 4; k++) {
    double is = sat_current(NA, ND, areas[k] * 0.01, TAU, T);   // 1 mm^2 = 0.01 cm^2
    double vf = forward_v(10e-3, is, T);
    double left = vbi(NA, ND, T) - vf;
    printf("%-10.2f %-14.3e %-9.3f %-12.3f %.1f&#92;n", areas[k], is, vf, left, left / vt(T));
  }

  printf("&#92;n== C. Vf versus current, die 1 mm^2 ==&#92;n");
  printf("%-10s %s&#92;n", "I", "Vf_V");
  double is1 = sat_current(NA, ND, 0.01, TAU, T);
  const double cur[] = {1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1};
  const char *nm[] = {"1 uA", "10 uA", "100 uA", "1 mA", "10 mA", "100 mA"};
  for (int k = 0; k &lt; 6; k++) printf("%-10s %.3f&#92;n", nm[k], forward_v(cur[k], is1, T));

  printf("&#92;n== D. A material with a bigger band gap (same die, same current 10 mA) ==&#92;n");
  printf("Is scales like exp(-Eg/kT); the extra gap shifts Vf up by exactly dEg/q.&#92;n");
  printf("%-14s %-14s %s&#92;n", "extra_gap_eV", "Is_A", "Vf_V");
  const double extra[] = {0.0, 0.1, 0.3, 0.5};
  for (int k = 0; k &lt; 4; k++) {
    double is = is1 * exp(-extra[k] / vt(T));
    printf("%-14.1f %-14.3e %.3f&#92;n", extra[k], is, forward_v(10e-3, is, T));
  }
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 03-vf-tu-vat-ly 03-vf-tu-vat-ly.c -lm
./03-vf-tu-vat-ly
./03-vf-tu-vat-ly 1e-7</code></pre>
<div class="out">== A. Assumed example: Na=Nd=1e16, tau=1e-07 s, T=300 K, Vbi=0.735 V ==
…
area_mm2   Is_A           Vf_V      Vbi-Vf_V     barrier_left_in_kT
0.10       2.129e-14      0.695     0.040        1.6
1.00       2.129e-13      0.635     0.100        3.9
10.00      2.129e-12      0.576     0.159        6.2
100.00     2.129e-11      0.516     0.219        8.5</div>
<p>With τ ten times smaller, minority carriers recombine sooner, the diffusion length L drops by √10, Is rises by √10 ≈ 3.16 times (2.129 × 10<sup>-13</sup> versus 6.734 × 10<sup>-14</sup>), and Vf falls by Vt × ln(3.16) ≈ 29.7 mV (0.665 → 0.635 V for the 1 mm² die). You can predict the number before running: that is the sign you understand the model. <strong>Step 5:</strong> save the Node program below as <code>10-may-tinh-pin.mjs</code>. It uses the same solar-cell model as C program 06 but lets you change three numbers from the command line: the photocurrent (mA), Is (A) and the load resistance (Ω):</p>
<pre><code class="language-javascript">const VT = 0.02585;                                   // kT/q at 300 K, V
const il = (Number(process.argv[2] ?? 30)) * 1e-3;    // photocurrent, A
const is = Number(process.argv[3] ?? 1e-12);          // reverse saturation current, A
const r = Number(process.argv[4] ?? 18);              // load resistor, ohm

const cellI = (v) =&gt; il - is * (Math.exp(v / VT) - 1);   // cell output current at voltage v
const voc = VT * Math.log(il / is + 1);                  // open-circuit voltage

let best = { p: 0, v: 0, i: 0 };                          // sweep for the maximum power point
for (let v = 0; v &lt;= voc; v += 0.001) {
  const i = cellI(v), p = v * i;
  if (p &gt; best.p) best = { p, v, i };
}
let lo = 0, hi = voc;                                      // solve v/r = cellI(v) by bisection
for (let k = 0; k &lt; 80; k++) { const m = (lo + hi) / 2; if (m / r &gt; cellI(m)) hi = m; else lo = m; }
const vl = (lo + hi) / 2;

console.log(&#96;IL=&#36;{il * 1e3} mA, Is=&#36;{is} A, R=&#36;{r} ohm&#96;);
console.log(&#96;Isc=&#36;{(cellI(0) * 1e3).toFixed(1)} mA  Voc=&#36;{voc.toFixed(3)} V&#96;);
console.log(&#96;MPP: V=&#36;{best.v.toFixed(3)} V  I=&#36;{(best.i * 1e3).toFixed(2)} mA  P=&#36;{(best.p * 1e3).toFixed(2)} mW  FF=&#36;{(best.p / (voc * il)).toFixed(2)}&#96;);
console.log(&#96;With R=&#36;{r} ohm: V=&#36;{vl.toFixed(3)} V  I=&#36;{(vl / r * 1e3).toFixed(2)} mA  P=&#36;{(vl * vl / r * 1e3).toFixed(2)} mW&#96;);</code></pre>
<pre><code class="language-bash">node 10-may-tinh-pin.mjs</code></pre>
<div class="out">IL=30 mA, Is=1e-12 A, R=18 ohm
Isc=30.0 mA  Voc=0.624 V
MPP: V=0.544 V  I=28.62 mA  P=15.57 mW  FF=0.83
With R=18 ohm: V=0.527 V  I=29.28 mA  P=15.43 mW</div>
<p>The numbers match the C program: Isc 30.0 mA, Voc 0.624 V, MPP 0.544 V and 15.57 mW, fill factor 0.83; with R = 18 Ω the cell gives 0.527 V and 29.28 mA. Using two languages for the same calculation is a familiar cross-check in embedded development. <strong>Step 6:</strong> try indoor light: photocurrent 5 mA, a larger Is (10<sup>-10</sup> A), a 100 Ω load:</p>
<pre><code class="language-bash">node 10-may-tinh-pin.mjs 5 1e-10 100</code></pre>
<div class="out">IL=5 mA, Is=1e-10 A, R=100 ohm
Isc=5.0 mA  Voc=0.458 V
MPP: V=0.387 V  I=4.68 mA  P=1.81 mW  FF=0.79
With R=100 ohm: V=0.413 V  I=4.13 mA  P=1.71 mW</div>
<p>The current is six times smaller, Voc drops to 0.458 V and the maximum power is just 1.81 mW: an indoor panel can run a low-power sensor but not a motor. (The parameters are assumed examples, not a particular panel.)</p>

<h3>How it is done at a company</h3>
<p>You do not manufacture PN junctions when you write firmware or IoT software, but you live with their consequences every day. A real workflow at a hardware/IoT company:</p>
<ul>
<li><strong>Schematic review with a checklist.</strong> Every LED has a resistor computed for the worst case (high supply, low Vf, high temperature); every power input has reverse-polarity protection (a diode or equivalent circuit); every wire leaving the device has surge and static protection (a diode type made for the job). The reviewer asks: "is the diode the right way round, and is its maximum reverse voltage enough?"</li>
<li><strong>Read the diode/LED datasheet in the right places.</strong> Vf versus If and temperature, maximum reverse voltage (VR or VRRM), leakage current at high temperature, junction capacitance. LEDs from the same batch still differ in Vf and brightness, so makers sort them into bins by colour and brightness; designs never rely on a single number (lesson 2.5).</li>
<li><strong>Small solar-powered devices.</strong> Choose a Schottky blocking diode or a dedicated charger/MPPT circuit, test outdoors and indoors, measure the current–voltage curve with a varying load, and measure power in weak light because that is the condition the device must survive in. A wide temperature range calls for testing in a thermal chamber.</li>
<li><strong>Test firmware separately from hardware.</strong> Logic like the current-estimation function of section 8 is written as a plain C function and unit-tested on a PC with many input values (including the edges 0 and 1023) before it is flashed to a board. AVR has no floating-point hardware, so long-lived code uses integers and avoids overflow (cast to 32 bits before multiplying).</li>
<li><strong>A microcontroller pin is not an ideal 5 V.</strong> Every LED-current calculation in firmware states its assumptions (pin voltage, Vref); the design document notes "based on the datasheet's minimum VOH at current X".</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>"Why does a diode conduct in one direction only?"</strong> — A PN junction has a depletion region with a potential levee Vbi. Forward bias lowers the levee and thins the depletion region: majority carriers cross, and the current grows exponentially. Reverse bias raises the levee and thickens the region: only a very small leakage of minority carriers remains.</li>
<li><strong>"Where does the 0.7 V of a silicon diode come from? Why does it change with temperature and material?"</strong> — Vf = Vt × ln(I/Is). Is is extremely small (proportional to ni², minority carriers are very scarce), so about 0.6–0.7 V is needed to reach mA of current; a larger band gap gives a smaller Is, so a higher Vf (a blue LED versus a red one); heating raises ni, raises Is, lowers Vf by around 2 mV per degree. It is not a hard threshold.</li>
<li><strong>"How does a solar cell work, and why does it often need diodes?"</strong> — Photons with enough energy create electron–hole pairs; the depletion-region field separates them and creates a photocurrent IL. The model is a current source IL in parallel with a diode. A bypass diode stops one shaded cell from dragging the whole string down; a blocking diode stops the battery discharging backwards through the panel at night.</li>
<li><strong>"Why are LEDs not made of silicon?"</strong> — Silicon has an indirect band gap: electron–hole recombination mostly ends as heat, not photons. LEDs use direct-gap materials such as GaAs, GaN and their alloys; the band gap decides the colour.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>The previous lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">3.1 Silicon, doping</a> gives the depletion region; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4 Diodes and LEDs</a> gives the series resistor; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a> the flyback diode; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5 Reading a datasheet</a> how to read a Vf graph.</li>
<li>The next lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3 The BJT transistor</a> combines two PN junctions into a switch controlled by a small current; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFETs</a> use an electric field instead of a current.</li>
<li>Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 GPIO electrically</a> covers pin current limits; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Sleep modes</a> covers sleep current and leakage; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 ADC in depth</a> covers the quantisation steps you saw in section 8; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Bit masks</a> explains <code>|=</code> and <code>&lt;&lt;</code> properly.</li>
<li>Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3 Simulating before building</a> teaches how to use Falstad, Tinkercad and Wokwi carefully, including the limits of simulation.</li>
<li>The course <a href="/courses/mathematics-for-engineering">MAE101 Mathematics for Engineering</a> supports the exponentials and logarithms used here; <a href="/courses/programming-fundamentals">PRF192 Programming Fundamentals</a> supports the C syntax; <a href="/courses/debug-co-phuong-phap">Debugging with a method</a> supports the habit of asking "what assumptions is this number built on?".</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do steps 1–3 of "Step-by-step run". Run <code>./01-phan-cuc 1e17 1e17</code> and write down the depletion width at rest (0 V) and at 0.6 V forward bias.</li>
<li>Run <code>./03-vf-tu-vat-ly 1e-7</code>. <em>Before running</em>, predict the new Vf of the 1 mm² die at 10 mA. Vt × ln(√10) = 29.7 mV is only the <em>drop</em>, not the Vf itself: new Vf = 0.665 − Vt·ln√10 = 0.665 − 0.0297 = 0.635 V (0.665 V is the default result with τ = 1 µs). Then compare with the result.</li>
<li>Run <code>node 10-may-tinh-pin.mjs 5 1e-10 100</code>, write down Voc, the maximum power point and the power with a 100 Ω load; compare with the default 30 mA version.</li>
<li>On Falstad build the solar-cell circuit of 🔌 B (current source + diode + resistor); try resistors of 1 Ω, 10 Ω, 100 Ω, 1 kΩ and write down the voltage and current of each case.</li>
<li>On Wokwi run the sketch of 🔌 C, drag the potentiometer to three positions, and for each position check by hand the formula <code>I_uA = (5000 − LED_mV) × 1000 / 220</code>.</li>
</ol><p><strong>Done when:</strong> (a) step 1: depletion width 0.1486 µm at rest and 0.0811 µm at 0.6 V; (b) step 2: Vf = 0.635 V (1 mm² die, 10 mA) matching your prediction; (c) step 3: Voc = 0.458 V, MPP 0.387 V/4.68 mA/1.81 mW, and the 100 Ω load gives 0.413 V/4.13 mA/1.71 mW; (d) Falstad: with 1 Ω almost the entire 30 mA runs through the load, with 1 kΩ the voltage sits at the diode's forward voltage (below about one volt) instead of reaching 30 V; (e) Wokwi: the three lines you chose all satisfy the formula (integer part).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Forward / reverse bias</span><span class="v">An external voltage that lowers (forward, p to the positive terminal) or raises (reverse) the Vbi levee of a PN junction.</span></div>
<div class="kv"><span class="k">Thermal voltage (Vt)</span><span class="v">Vt = kT/q, about 25.85 mV at 300 K; each Vt of forward voltage multiplies the current by e.</span></div>
<div class="kv"><span class="k">Saturation current (Is)</span><span class="v">The tiny reverse leakage current of a diode; it decides the forward voltage needed for a given current.</span></div>
<div class="kv"><span class="k">Forward voltage (Vf)</span><span class="v">The voltage across a diode while it carries a given current; Vf = Vt × ln(I/Is + 1), changing with material, current and temperature.</span></div>
<div class="kv"><span class="k">Breakdown</span><span class="v">The reverse current shooting up when the field in the depletion region gets too large (avalanche or Zener).</span></div>
<div class="kv"><span class="k">Recombination / photon</span><span class="v">An electron falls to fill a hole and releases the band-gap energy; in a suitable material as a photon (a particle of light), E = h × c / λ.</span></div>
<div class="kv"><span class="k">Photocurrent (IL)</span><span class="v">Current created when light makes electron–hole pairs and the depletion-region field separates them; proportional to light intensity.</span></div>
<div class="kv"><span class="k">Isc, Voc, MPP</span><span class="v">A solar cell's short-circuit current, open-circuit voltage and maximum power point.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Almost all of the external voltage falls across the depletion region and changes the levee height from Vbi to Vbi − V: forward bias gives a low levee and a thin region; reverse bias a high levee and a thick region.</li>
<li>The number of carriers crossing grows exponentially as the levee drops, so I = Is × (exp(V/Vt) − 1): every 25.85 mV multiplies the current by e, every 59.5 mV by 10 (at 300 K); in reverse only −Is remains.</li>
<li>The forward voltage Vf = Vt × ln(I/Is + 1) can be computed from physics (for example 0.665 V at 10 mA for a 1 mm² die); it is a convention, not a hard threshold, and it tracks the band gap of the material.</li>
<li>When hot, Is rises fast, Vf falls by about 2 mV per degree, reverse leakage soars, and two parallel diodes without resistors can run away thermally.</li>
<li>An LED is a PN junction in a direct-gap material: recombination gives photons with energy near the band gap, the band gap sets the colour, brightness is proportional to current, and the rest of the electrical power becomes heat.</li>
<li>A solar cell is an illuminated PN junction: I = IL − Is(exp(V/Vt) − 1); Isc follows the light, Voc is almost constant; a bypass diode guards against shading, a blocking diode against night discharge; and any ADC reading is only as right as the assumptions fed into the formula.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Real diodes, the symbols and the types (rectifier, Schottky, Zener) to connect with the physics of this lesson.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Light-Emitting Diodes (LEDs)</span><span class="lc-sub">Real LEDs: colours, forward voltage, choosing the resistor and reading the specs.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build the diode, the LED and the "solar cell" circuit of this lesson and watch the current flow in your browser.</span></span>
</a>
<a class="link-card" href="https://www.nobelprize.org/prizes/physics/2014/press-release/" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Nobel Prize in Physics 2014 — press release</span><span class="lc-sub">Why an efficient blue LED was so hard and so important that it earned a Nobel Prize.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Tiếp giáp PN: diode hoạt động thật ra thế nào</span>
<h2>Diode là một tiếp giáp PN có "con đê" điện thế: hạ đê (phân cực thuận) thì dòng tăng vọt theo hàm mũ, nâng đê (phân cực ngược) thì gần như bị chặn — và cũng chính tiếp giáp đó biến dòng điện thành ánh sáng (LED) hoặc ánh sáng thành dòng điện (pin mặt trời)</h2>
<p class="lead">Bài 3.1 dừng ở vùng nghèo nằm giữa loại n và loại p. Bài này đặt một điện áp lên vùng đó và xem điều gì xảy ra: vì sao diode chỉ cho dòng đi một chiều, con số "0,6–0,7 V" thật ra từ đâu ra (ta tính nó từ vật lý chứ không tra bảng), vì sao diode nóng lên thì sụt áp ít đi, LED phát sáng ra sao, và vì sao chiếu sáng một tiếp giáp PN lại sinh ra điện (pin mặt trời). Mọi con số trong bài ra từ chương trình C/Node chạy thật, có ghi giả định; cuối bài bạn tự thử trên Falstad và Wokwi, không cần phần cứng.</p>

<h3>0. Một cấu trúc, ba món đồ quanh bạn</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy tưởng tượng hai sân bóng nằm cạnh nhau, ngăn cách bởi một con đê. Sân bên trái đông người (electron, loại n), sân bên phải đông người khác (lỗ trống, loại p). Con đê chính là vùng nghèo ở bài 3.1; chiều cao của nó là điện thế nội tại Vbi (trong ví dụ của bài 3.1 là 0,735 V). Ở trạng thái nghỉ, chỉ rất ít người khoẻ đủ sức trèo qua đê, và số người đó đúng bằng số người ngã lăn xuống từ phía bên kia, nên tổng không có dòng chảy. <em>Phân cực thuận</em> (<em>forward bias</em>, nối cực dương nguồn vào phía p) là <em>hạ thấp con đê</em>: nhiều người trèo qua hơn hẳn. <em>Phân cực ngược</em> (<em>reverse bias</em>, nối cực dương vào phía n) là <em>nâng cao con đê</em>: hầu như không ai qua được. Cả bài này là việc đo chính xác "hạ đê bao nhiêu thì người qua nhiều gấp bao nhiêu lần".</p>
<p>Ba món đồ có thật quanh bạn, đều là cùng một cấu trúc:</p>
<ul>
<li><strong>Lab ở trường (FPTU):</strong> bạn cắm LED vào breadboard, cắm ngược thì LED không sáng; cắm đúng nhưng nguồn 3,3 V thì LED xanh dương mờ hơn LED đỏ. Cả hai hiện tượng được giải thích trong bài này (mục 1 và mục 3).</li>
<li><strong>Đồ án nhóm:</strong> nhóm bạn muốn một trạm cảm biến chạy bằng tấm pin mặt trời nhỏ. Tấm pin cần thêm một diode nối tiếp để ban đêm pin không xả ngược qua tấm (mục 7), và bạn cần biết dòng/áp thực của tấm khi trời râm.</li>
<li><strong>Trong nhà:</strong> chiếc điều khiển TV có một LED hồng ngoại bạn không nhìn thấy; mắt thu ở TV (module 3 chân như VS1838B trong KIT IOT102) bên trong có một linh kiện nhạy sáng cùng họ với pin mặt trời. Đèn LED chiếu sáng, đèn báo nguồn, cảm biến ánh sáng đều là biến thể của một tiếp giáp PN.</li>
</ul>
<p>↪ <strong>Đã học ở IOT102:</strong> bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">3.2 Đọc hiểu linh kiện trong bộ KIT</a> dạy nhận chân dài (anode) và chân ngắn (cathode) của LED, và diode đặt ngược ngang cuộn dây; bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-quang-tro">5.2 Quang trở</a> đo ánh sáng bằng một linh kiện khác. Trong khoá này, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4</a> cho bạn đường cong dòng–áp của diode và cách tính điện trở hạn dòng LED; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">3.1</a> cho bạn vùng nghèo và Vbi. Bài 3.2 nối hai bài đó: <em>vì sao</em> đường cong ở 2.4 có hình dạng ấy, bắt nguồn từ vùng nghèo ở 3.1.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phân cực</span><span class="lz-d">Điện áp ngoài hạ hoặc nâng con đê Vbi; vùng nghèo mỏng đi (thuận) hay dày lên (ngược).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hàm mũ</span><span class="lz-d">Số hạt đủ sức vượt đê tăng theo hàm mũ khi đê thấp xuống: dòng diode tăng vọt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điện áp ngưỡng</span><span class="lz-d">"0,6–0,7 V" là điện áp cần để dòng đạt cỡ mA; tính được từ vật lý và đổi theo vật liệu, nhiệt độ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">LED</span><span class="lz-d">Electron và lỗ trống gặp nhau ở tiếp giáp, tái hợp và nhả năng lượng thành ánh sáng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Pin mặt trời</span><span class="lz-d">Ánh sáng tạo cặp electron–lỗ trống, điện trường vùng nghèo tách chúng ra: sinh dòng điện.</span></div>
</div>

<h3>1. Ba trạng thái: cân bằng, phân cực thuận, phân cực ngược</h3>
<p>Nhớ lại bài 3.1: ở chỗ n chạm p có vùng nghèo, trong đó chỉ còn ion cố định và có điện trường; hiệu điện thế qua nó là Vbi. Quy ước đặt tên chân: <strong>anode</strong> (cực dương của diode) là phía <em>p</em>, <strong>cathode</strong> (cực âm) là phía <em>n</em>. Mũi tên trên ký hiệu diode (bài 2.4) chỉ từ p sang n, là chiều dòng điện quy ước được phép đi.</p>
<p>Điều then chốt: <strong>điện áp ngoài rơi gần hết lên vùng nghèo</strong>, vì đó là chỗ duy nhất gần như hết hạt tải, tức "điện trở" lớn nhất; hai khối silic hai bên dẫn tốt nên điện áp rơi trên chúng rất nhỏ. Vậy điện áp ngoài V làm con đê thay đổi từ Vbi thành <strong>Vbi − V</strong>. Với phân cực thuận, V dương; với phân cực ngược, V âm.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cân bằng (V = 0)</span><span class="lz-v">Đê cao Vbi. Hai dòng ngược chiều nhau: hạt tải đa số khuếch tán trèo qua đê, hạt tải thiểu số bị điện trường kéo xuống dốc. Chúng triệt tiêu nhau: dòng tổng bằng 0.</span></div>
<div class="lz-layer"><span class="lz-k">Phân cực thuận (V dương, p nối cực dương)</span><span class="lz-v">Đê hạ xuống Vbi − V; vùng nghèo mỏng đi. Rất nhiều hạt đa số trèo qua, trở thành hạt thiểu số bên kia rồi tái hợp với hạt đa số ở đó. Dòng lớn và tăng theo hàm mũ khi V tăng (mục 2).</span></div>
<div class="lz-layer"><span class="lz-k">Phân cực ngược (V âm, n nối cực dương)</span><span class="lz-v">Đê nâng lên Vbi + |V|; vùng nghèo dày ra. Hạt đa số không qua nổi. Chỉ còn dòng rất nhỏ do hạt thiểu số bị cuốn qua (dòng rò, kí hiệu Is), gần như không đổi dù tăng điện áp ngược.</span></div>
</div>
<p>Chương trình 01 tính vùng nghèo cho các điện áp ngoài khác nhau. Ví dụ giả định (giống bài 3.1): hai bên cùng pha 10<sup>16</sup> nguyên tử/cm³, nhiệt độ 300 K, và một mảnh silic (die) rộng 1 mm². Hai công thức nằm trong tệp <code>pn.h</code>: Vbi (từ bài 3.1) và bề rộng vùng nghèo khi có điện áp ngoài v. Quy ước viết tắt trong mã: <code>static inline</code> nghĩa là "hàm nhỏ, chép thẳng vào chỗ gọi cho nhanh"; <code>double</code> là số thực; <code>sqrt</code> là căn bậc hai.</p>
<pre><code class="language-c">#ifndef PN_H
#define PN_H
#include &lt;math.h&gt;
#define K_EV 8.617333262e-5   // hằng số Boltzmann, eV/K
#define Q    1.602176634e-19  // điện tích cơ bản, C
#define EPS0 8.8541878128e-14 // hằng số điện môi chân không, F/cm
#define EPS_SI (11.7 * EPS0)  // độ thẩm điện môi của silic (tương đối 11,7)
#define MUN  1350.0           // độ linh động electron, cm^2/(V*s) (giáo trình)
#define MUP  480.0            // độ linh động lỗ trống, cm^2/(V*s)

static inline double vt(double T) { return K_EV * T; }   // điện áp nhiệt kT/q, đơn vị V

static inline double ni_si(double T) {   // mật độ hạt tải riêng của silic (/cm^3)
    const double Eg = 1.12;              // khe cấm 1,12 eV, coi như không đổi
    const double Nc = 2.8e19, Nv = 1.04e19;   // mật độ trạng thái ở 300 K (giả định)
    return sqrt(Nc * Nv) * pow(T / 300.0, 1.5) * exp(-Eg / (2.0 * K_EV * T));
}

// điện thế nội tại Vbi (V) của tiếp giáp PN
static inline double vbi(double na, double nd, double T) {
    double ni = ni_si(T);
    return vt(T) * log(na * nd / (ni * ni));
}
// bề rộng vùng nghèo (cm) khi đặt điện áp ngoài v (V): v&gt;0 thuận, v&lt;0 ngược; chỉ đúng khi v &lt; Vbi
// depletion width (cm) with applied voltage v (V): v&gt;0 forward, v&lt;0 reverse; valid only for v &lt; Vbi
static inline double width(double na, double nd, double T, double v) {
    double b = vbi(na, nd, T) - v;
    return sqrt(2.0 * EPS_SI * b / Q * (1.0 / na + 1.0 / nd));
}
#endif</code></pre>
<p>Chương trình 01 (mã đầy đủ ở mục "Chạy thử từng bước") in bảng sau, mỗi dòng là một điện áp ngoài:</p>
<div class="out">== B. Applied voltage V (V&gt;0 forward, V&lt;0 reverse) ==
V       barrier_eV  W_um      Emax_V/cm     C_pF(1mm2)    state
-10.0   10.735      1.6663    1.289e+05     62.2          reverse: wider
-5.0    5.735       1.2179    9.418e+04     85.1          reverse: wider
-2.0    2.735       0.8411    6.504e+04     123.2         reverse: wider
-1.0    1.735       0.6699    5.180e+04     154.6         reverse: wider
0.0     0.735       0.4361    3.372e+04     237.6         equilibrium
0.3     0.435       0.3355    2.594e+04     308.8         forward: narrower
0.5     0.235       0.2466    1.907e+04     420.0         forward: narrower
0.6     0.135       0.1870    1.446e+04     554.0         forward: narrower
0.7     0.035       0.0954    7.379e+03     1085.6        forward: narrower</div>
<p>Đọc bảng theo từng cột:</p>
<ul>
<li><strong>Cột barrier_eV</strong> là chiều cao con đê còn lại (đơn vị electron-vôn; con số bằng Vbi − V tính bằng vôn). Hạ đê từ 0,735 xuống 0,135 chỉ bằng đặt 0,6 V thuận; ở 0,7 V đê chỉ còn 0,035. Ngược lại −10 V nâng đê lên hơn 10 eV.</li>
<li><strong>Cột W_um</strong> là bề rộng vùng nghèo tính bằng micromet (1 µm = một phần triệu mét). Thuận 0,6 V: 0,1870 µm, mỏng hơn hai lần so với khi nghỉ (0,4361). Ngược 10 V: 1,6663 µm, dày gần gấp bốn. Đúng như hình dung "hạ đê thì đê mỏng, nâng đê thì đê dày".</li>
<li><strong>Cột Emax</strong> là điện trường lớn nhất trong vùng nghèo, vôn trên cm. Phân cực ngược làm điện trường tăng (3,372 × 10<sup>4</sup> khi nghỉ, 1,289 × 10<sup>5</sup> ở −10 V): điện áp ngược càng cao, điện trường trong vùng nghèo càng mạnh. Mục 5 dùng đúng điều này để giải thích hiện tượng đánh thủng.</li>
<li><strong>Cột C_pF</strong> là điện dung của vùng nghèo cho die 1 mm², đơn vị picofarad (10<sup>-12</sup> F). Vùng nghèo như chất cách điện nằm giữa hai "bản" dẫn (đúng cấu tạo tụ điện, bài 2.2); càng mỏng thì điện dung càng lớn. Điện dung này làm diode khó đổi trạng thái nhanh; diode đặc biệt gọi là varicap tận dụng nó để chỉnh điện dung bằng điện áp ngược (dùng trong mạch dò sóng radio).</li>
</ul>
<p>Lưu ý quan trọng: công thức bề rộng chỉ là xấp xỉ giáo trình và chỉ đúng khi V nhỏ hơn Vbi. Ở dòng thuận lớn (hàng trăm mA) điện áp rơi cả trên điện trở của chính khối silic, nên cũng không còn đúng nữa. Hai điều này giải thích vì sao bảng dừng ở 0,7 V và vì sao diode thật không bao giờ có điện áp thuận vượt hẳn Vbi.</p>
<div class="callout ok"><p><strong>Chiều dòng điện thật.</strong> Ở phân cực thuận, trong silic loại p các lỗ trống chạy về phía tiếp giáp, trong silic loại n các electron chạy về phía tiếp giáp; chúng gặp nhau ở gần chỗ nối và tái hợp. Nguồn điện liên tục bơm bù: lấy electron ra ở phía p (tức thêm lỗ trống) và đẩy electron vào phía n. Dòng điện không "xuyên qua" vùng nghèo như dòng nước qua ống; nó là hai dòng hạt tải gặp nhau và biến mất ở tiếp giáp, rồi nguồn bù lại.</p></div>
<p><strong>"Nếu cắm LED ngược thì sao?"</strong> Điện áp ngược nâng đê, chỉ còn dòng rò cỡ nano-ampe tới micro-ampe (con số cụ thể ghi trong datasheet từng diode): LED không sáng. Với nguồn 5 V trong lab IOT102 nó thường không hỏng ngay, nhưng hiểu cho đúng: điện trở nối tiếp <em>không</em> che chắn LED khỏi điện áp ngược. Cả 5 V đặt lên chính LED; điện trở chỉ giới hạn dòng nếu LED bị đánh thủng ngược. LED không được chế tạo để chịu điện áp ngược lớn: nhiều datasheet chỉ ghi tối đa khoảng 5 V, nên LED cắm ngược trên nguồn 5 V là sát mức tối đa, điện trở chỉ giúp dòng nhỏ. Đảo lại chiều cắm là cách sửa; đừng để LED ngược lâu, nhất là với nguồn trên 5 V.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "diode dẫn thì vùng nghèo biến mất, như công tắc đóng".</strong> Không hẳn. Ở phân cực thuận vùng nghèo chỉ <em>mỏng đi</em> và đê chỉ <em>thấp đi</em>, còn lại một phần (bảng trên: ở 0,7 V đê còn 0,035 eV, vùng nghèo còn 0,0954 µm). Dòng tăng vọt vì số hạt vượt đê tăng theo hàm mũ, không phải vì có một cánh cửa "đóng/mở". Nhìn diode như công tắc chỉ là xấp xỉ thô; mạch nào cần tính chính xác (LED, nhiệt độ, nguồn dòng) phải dùng đường cong thật.</p></div>

<h3>2. Vì sao dòng tăng theo hàm mũ: đếm người trèo đê</h3>
<p>Ở bài 2.4 bạn đã thấy: tăng điện áp thuận thêm 0,1 V thì dòng nhân lên khoảng 48 lần, và mỗi lần dòng nhân 10, điện áp thuận chỉ nhích thêm khoảng 59,5 mV. Đó là hàm mũ. Vật lý đứng sau nó là một ý rất đơn giản.</p>
<p>Trong khối silic ở nhiệt độ nhất định, các hạt tải chuyển động hỗn loạn vì nhiệt. Năng lượng nhiệt trung bình của một hạt cỡ <code>kT</code> (k là hằng số Boltzmann, T là nhiệt độ tuyệt đối tính bằng kelvin; ở 300 K, kT/q xấp xỉ 25,85 mV, gọi là <strong>điện áp nhiệt</strong>, <em>thermal voltage</em>, ký hiệu Vt). Một hạt muốn trèo qua đê cao <code>qΦ</code> cần có năng lượng lớn hơn chiều cao đê. Quy luật của vật lý thống kê (phân bố Boltzmann): <strong>tỉ lệ hạt có năng lượng lớn hơn một mức cho trước giảm theo hàm mũ khi mức đó tăng</strong>, cỡ <code>exp(−qΦ / kT)</code>. Hạ đê một lượng nhỏ làm số hạt qua được tăng theo hàm mũ.</p>
<p>Chương trình 02 mô phỏng điều này bằng một mô hình đồ chơi: lấy 20 triệu "hạt" có năng lượng ngẫu nhiên tuân theo luật mũ (đơn vị kT), đếm xem bao nhiêu hạt có năng lượng lớn hơn chiều cao đê, rồi hạ đê từng bậc 1 kT. Số ngẫu nhiên do một bộ sinh nhỏ tên xorshift tạo ra. Về cú pháp: <code>x ^= x &lt;&lt; 13</code> nghĩa là dịch các bit của x sang trái 13 vị trí rồi XOR (phép "khác nhau thì 1") vào x; bạn không cần hiểu vì sao dãy bit đó trộn tốt, chỉ cần biết cùng hạt giống thì ra cùng dãy số mỗi lần chạy, nên kết quả lặp lại được. <code>uint64_t</code> là số nguyên không dấu 64 bit.</p>
<pre><code class="language-c">// Bộ sinh số ngẫu nhiên nhỏ xorshift64 (cùng hạt giống ⇒ cùng kết quả mỗi lần chạy)
static uint64_t state = 88172645463325252ULL;
static double rnd01(void) {            // số ngẫu nhiên đều trong (0, 1)
  state ^= state &lt;&lt; 13; state ^= state &gt;&gt; 7; state ^= state &lt;&lt; 17;
  return ((state &gt;&gt; 11) + 0.5) / 9007199254740992.0;
}
// Năng lượng một hạt (đơn vị kT), phân bố mũ P(E &gt; x) = exp(-x): mô hình đồ chơi
static double energy_kt(void) { return -log(rnd01()); }</code></pre>
<pre><code class="language-c">  long prev = 0;
  for (int b = 8; b &gt;= 3; b--) {              // hàng rào cao b·kT, hạ dần từng 1 kT
    state = 88172645463325252ULL;             // cùng dãy số cho mọi hàng ⇒ so sánh công bằng
    long crossed = 0;
    for (long i = 0; i &lt; N; i++) if (energy_kt() &gt; b) crossed++;   // vượt rào nếu E &gt; rào
    double expect = N * exp(-(double)b);
    if (prev == 0) printf("%-12d %-12ld %-14.0f %-14s %.1f&#92;n", b, crossed, expect, "-", (8 - b) * Vt_mV);
    else printf("%-12d %-12ld %-14.0f %-14.3f %.1f&#92;n", b, crossed, expect, (double)crossed / prev, (8 - b) * Vt_mV);
    prev = crossed;
  }</code></pre>
<div class="out">== A. Toy model: 20000000 particles, energies follow P(E&gt;x)=exp(-x/kT) ==
Each row lowers the barrier by 1 kT (= forward bias of about 25.9 mV at 300 K)

barrier(kT)  crossed      expected       x_vs_prev      forward_V_mV
8            6593         6709           -              0.0
7            18089        18238          2.744          25.9
6            49390        49575          2.730          51.7
5            134709       134759         2.727          77.6
4            365842       366313         2.716          103.4
3            996239       995741         2.723          129.2

exp(1) = 2.718 : every extra kT of forward bias multiplies the crossing rate by about e</div>
<p>Đọc kết quả: mỗi lần hạ đê 1 kT, số hạt vượt đê nhân lên khoảng 2,72 (cột <code>x_vs_prev</code>: 2,744; 2,730; 2,727; 2,716; 2,723), đúng bằng số e = 2,718 (cột <code>expected</code> là giá trị lý thuyết, đếm thật gần với nó, chênh nhỏ vì đây là phép đếm ngẫu nhiên). Hạ đê 1 kT tương ứng đặt thêm khoảng 25,85 mV điện áp thuận. Đó chính là lý do hàm mũ có dạng <code>exp(V / Vt)</code>: mỗi 25,85 mV thuận nhân dòng với e, mỗi 59,5 mV nhân với 10 (vì 25,85 × ln 10 = 59,5).</p>
<p>Phần B của chương trình đổi điều đó sang đơn vị điện:</p>
<div class="out">== B. Same idea in real units: current ratio when forward voltage rises by dV ==
dV_mV      I_ratio        ratio_as_decades
25.85      2.718          0.43
59.50      9.992          1.00
100.00     47.87          1.68
200.00     2291           3.36
600.00     1.203e+10      10.08</div>
<p>Tăng 100 mV dòng nhân gần 48 lần (đúng số 47,9 ở bài 2.4), tăng 600 mV dòng nhân 12 tỉ lần. Chỉ 0,6 V mà dòng tăng 12 tỉ lần: đó là sức mạnh của hàm mũ.</p>
<p><strong>Vì sao có "−1" trong công thức Shockley?</strong> Dòng diode là hiệu của hai dòng ngược chiều: dòng hạt đa số trèo đê (tăng theo <code>exp(V/Vt)</code>) trừ dòng hạt thiểu số bị cuốn xuống dốc (gần như không phụ thuộc V, đúng bằng dòng ở lúc cân bằng). Viết gọn: <code>I = Is × (exp(V / Vt) − 1)</code>. Lúc V = 0 hai dòng bằng nhau và I = 0. Khi V rất âm, số hạt trèo đê tụt về 0 và chỉ còn dòng cuốn xuống dốc: <code>I → −Is</code>, đây là dòng rò ngược "bão hoà" ở bài 2.4. Chữ "Is" là dòng ở cân bằng, rất nhỏ; mục 3 tính ra nó từ vật lý.</p>
<p><strong>Một ví dụ số nhỏ.</strong> Lấy Is = 10<sup>-14</sup> A và V = 0,6 V. Khi đó V/Vt = 0,6 / 0,02585 ≈ 23,2, exp(23,2) ≈ 1,2 × 10<sup>10</sup>, nên I ≈ 10<sup>-14</sup> × 1,2 × 10<sup>10</sup> ≈ 0,12 mA. Số hạng exp lớn gấp mười tỉ lần cái "−1", nên ở chiều thuận cái −1 gần như vô hình. Nó chỉ có nghĩa gần V = 0 (exp = 1 nên I = 0) và ở chiều ngược (tại V = −0,6 V, exp(−23,2) ≈ 10<sup>-10</sup> nên I ≈ −Is). Đây là cầu nối từ mô hình hạt sang công thức: mỗi lần V tăng thêm Vt, dòng nhân với e ≈ 2,7.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cân bằng</span><span class="lz-t">Hai dòng bằng nhau</span><span class="lz-d">Dòng trèo đê (đa số) và dòng cuốn xuống dốc (thiểu số) triệt tiêu: I = 0.</span></div>
<div class="lz-step"><span class="lz-k">Hạ đê</span><span class="lz-t">Thêm V thuận</span><span class="lz-d">Dòng trèo đê nhân với exp(V/Vt); dòng cuốn xuống dốc không đổi.</span></div>
<div class="lz-step"><span class="lz-k">Hiệu</span><span class="lz-t">I = Is(exp(V/Vt) − 1)</span><span class="lz-d">Dòng thực là hiệu của hai dòng; tăng vọt khi V vượt vài chục Vt.</span></div>
<div class="lz-step"><span class="lz-k">Nâng đê</span><span class="lz-t">V âm</span><span class="lz-d">Dòng trèo đê về 0; chỉ còn −Is.</span></div>
</div>
<p><strong>"Nếu đặt thẳng 0,8 V lên một diode thì sao?"</strong> Vì dòng nhân 48 lần mỗi 0,1 V, sai số điện áp rất nhỏ cũng làm dòng lệch rất nhiều: một nguồn điện áp "hơi cao" vài chục mV là dòng gấp mấy lần. Vì vậy, ở mọi mạch có LED hay diode, <strong>ta không đặt điện áp thẳng lên chúng mà luôn có điện trở (hoặc nguồn dòng) bên cạnh để chặn dòng</strong>, đúng như bài 2.4 dặn. Giờ bạn biết gốc vật lý của lời dặn đó.</p>
<div class="callout warn"><p><strong>Mô hình đồ chơi, không phải phép đo.</strong> Chương trình 02 dùng luật mũ cho năng lượng hạt để minh hoạ ý "hạ đê thì số hạt qua nhân lên". Trong tinh thể thật, phân bố năng lượng còn có thêm các hệ số khác (và công thức Shockley đầy đủ là kết quả của một phép giải phương trình khuếch tán). Điều giữ nguyên ở mọi mô hình là thừa số <code>exp(V/Vt)</code>.</p></div>

<h3>3. Điện áp ngưỡng "0,6–0,7 V": tính từ vật lý, không tra bảng</h3>
<p>Bài 2.4 nói "diode silic sụt khoảng 0,6–0,7 V" và dặn đó chỉ là xấp xỉ. Bây giờ ta tính con số đó từ những thứ đã học ở bài 3.1, không dùng một con số đo nào. Công thức then chốt là điện áp thuận cần để có dòng I (đảo lại công thức Shockley):</p>
<p><code>Vf = Vt × ln(I / Is + 1)</code></p>
<p>trong đó <code>ln</code> là logarit tự nhiên (hàm ngược của exp). Mọi chuyện nằm ở <code>Is</code>, dòng bão hoà ngược. Mô hình giáo trình cho (ở đây là diode "dài", loại hạt tải thiểu số khuếch tán xa trước khi tái hợp):</p>
<p><code>Is = q × A × ni² × ( Dn / (Ln × Na) + Dp / (Lp × Nd) )</code></p>
<p>Đọc từng thừa số bằng lời, đây là điều bạn cần nhớ hơn là công thức:</p>
<ul>
<li><code>ni²</code>: bình phương mật độ hạt tải riêng của silic (bài 3.1, rất nhỏ ở nhiệt độ phòng, cỡ 10<sup>9</sup>–10<sup>10</sup> mỗi cm³ nên bình phương cỡ 10<sup>19</sup>–10<sup>20</sup>). Nó càng nhỏ thì Is càng nhỏ, tức là hạt thiểu số càng hiếm.</li>
<li><code>Na</code>, <code>Nd</code>: mật độ pha tạp. Pha nhiều thì hạt thiểu số càng ít (nhớ n × p = ni² ở bài 3.1), Is nhỏ đi.</li>
<li><code>D</code> (hệ số khuếch tán) và <code>L</code> (quãng khuếch tán): thước đo hạt thiểu số chạy nhanh và xa đến đâu trước khi tái hợp. D lấy từ độ linh động bằng hệ thức Einstein <code>D = μ × Vt</code>; L lấy từ <code>L = sqrt(D × τ)</code> với τ là thời gian sống của hạt thiểu số (giả định 1 µs trong ví dụ).</li>
<li><code>A</code>: diện tích tiếp giáp. Die to thì Is lớn tỉ lệ thuận.</li>
</ul>
<pre><code class="language-c">// Dòng bão hoà ngược Is của tiếp giáp PN, mô hình "diode dài" của giáo trình
// Is = q·A·ni²·( Dn/(Ln·Na) + Dp/(Lp·Nd) ), với D = μ·Vt (Einstein), L = sqrt(D·τ)
double sat_current(double na, double nd, double area_cm2, double tau, double T) {
  double ni = ni_si(T);
  double dn = MUN * vt(T), dp = MUP * vt(T);     // hệ số khuếch tán, cm^2/s
  double ln = sqrt(dn * tau), lp = sqrt(dp * tau); // quãng khuếch tán, cm
  return Q * area_cm2 * ni * ni * (dn / (ln * na) + dp / (lp * nd));
}
// Điện áp thuận cần để có dòng i: Vf = Vt·ln(i/Is + 1)
double forward_v(double i, double is, double T) { return vt(T) * log(i / is + 1.0); }</code></pre>
<p>Chạy với ví dụ giả định: hai bên pha 10<sup>16</sup>/cm³, τ = 1 µs, 300 K, dòng 10 mA, đổi diện tích die:</p>
<div class="out">== B. Vf at 10 mA for different die areas ==
area_mm2   Is_A           Vf_V      Vbi-Vf_V     barrier_left_in_kT
0.10       6.734e-15      0.725     0.011        0.4
1.00       6.734e-14      0.665     0.070        2.7
10.00      6.734e-13      0.605     0.130        5.0
100.00     6.734e-12      0.546     0.189        7.3</div>
<p>Kết quả: một die 1 mm² cho Is cỡ 6,7 × 10<sup>-14</sup> A, và để có dòng 10 mA diode cần <strong>Vf = 0,665 V</strong>: đúng khoảng "0,6–0,7 V" ở bài 2.4, và ta chưa đo gì cả. Die nhỏ (0,1 mm²) cần 0,725 V, die lớn (100 mm²) chỉ cần 0,546 V: diode công suất lớn sụt áp ít hơn vì tiếp giáp rộng hơn. Cột <code>Vbi−Vf</code> cho thấy Vf luôn nằm dưới Vbi (0,735 V); đê còn lại chỉ cỡ 0,4 đến 7 kT (cột cuối) khi dòng đạt 10 mA. Dòng 10 mA không phải là con số đặc biệt: đổi dòng thì Vf trượt theo logarit:</p>
<div class="out">== C. Vf versus current, die 1 mm^2 ==
I          Vf_V
1 uA       0.427
10 uA      0.486
100 uA     0.546
1 mA       0.605
10 mA      0.665
100 mA     0.725</div>
<p>Mỗi lần dòng nhân 10, Vf tăng đúng 59,5 mV (0,427 → 0,486 → 0,546 → 0,605 → 0,665 → 0,725). Và "ngưỡng" mà ta hay nói chỉ là điểm quy ước: nếu bạn gọi "diode bắt đầu dẫn" là lúc dòng chạm 1 µA thì ngưỡng là 0,427 V; chạm 100 mA thì là 0,725 V. <strong>Không tồn tại một ngưỡng cứng.</strong> Hàm mũ chỉ làm cho mọi mốc quy ước nằm trong một khoảng hẹp (vài trăm mV), nên "0,6–0,7 V" dùng được như quy tắc ngón tay cái.</p>
<p><strong>Vì sao LED xanh dương cần điện áp cao hơn LED đỏ?</strong> Vì khe cấm của vật liệu lớn hơn. Is có thừa số <code>ni²</code>, mà <code>ni² ∝ exp(−Eg / kT)</code> (Eg là khe cấm, bài 3.1). Vật liệu có khe cấm lớn hơn thì Is nhỏ hơn rất nhiều, và để cùng một dòng cần Vf lớn hơn. Cụ thể: nếu mọi thứ khác giữ nguyên, Vf tăng đúng bằng phần khe cấm tăng thêm chia cho điện tích q:</p>
<div class="out">== D. A material with a bigger band gap (same die, same current 10 mA) ==
Is scales like exp(-Eg/kT); the extra gap shifts Vf up by exactly dEg/q.
extra_gap_eV   Is_A           Vf_V
0.0            6.734e-14      0.665
0.1            1.407e-15      0.765
0.3            6.144e-19      0.965
0.5            2.683e-22      1.165</div>
<p>Khe cấm thêm 0,1 eV thì Vf tăng 0,1 V (0,665 → 0,765), thêm 0,5 eV thì tăng 0,5 V (→ 1,165). Đây là quy tắc để nhớ: <strong>Vf của diode bám theo khe cấm của vật liệu</strong>. Diode Schottky (tiếp giáp kim loại–bán dẫn, có "đê" thấp hơn) sụt ít hơn silic thường; LED dùng vật liệu khe cấm lớn nên sụt 2–3 V (mục 6).</p>
<div class="callout ok"><p><strong>Bên trong, tóm tắt.</strong> Is rất nhỏ (cỡ 10<sup>-14</sup> A trong ví dụ) vì hạt thiểu số rất hiếm; muốn dòng cỡ mA thì exp(V/Vt) phải cỡ 10<sup>11</sup>, tức V cỡ 25 × Vt, khoảng 0,65 V. "0,7 V" là cái giá để nhân một dòng cực nhỏ lên tới mức dùng được.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ngưỡng là một con số cứng, dưới 0,7 V thì diode tắt hẳn".</strong> Bảng trên cho thấy ở 0,427 V diode vẫn cho 1 µA, ở 0,5 V cho khoảng chục µA. Dòng đó vô nghĩa khi đốt sáng LED nhưng không vô nghĩa khi bạn đo một cảm biến tín hiệu nhỏ, hoặc tính dòng rò của mạch chạy pin nhiều tháng. Khi cần chính xác, đọc đồ thị Vf theo If trong datasheet (bài 2.5), đúng ở dòng và nhiệt độ làm việc của bạn.</p></div>

<h3>4. Khi diode nóng lên: Vf giảm, dòng rò tăng vọt</h3>
<p>Ở bài 3.1 bạn thấy nhiệt làm số cặp electron–lỗ trống tăng theo hàm mũ (ni tăng). Is tỉ lệ với ni², nên Is tăng rất nhanh khi nóng; và Vf = Vt × ln(I/Is) giảm. Chương trình 04 tính điều này với giả định Is(300 K) = 6,734 × 10<sup>-14</sup> A (die 1 mm² của chương trình 03), dòng giữ cố định 10 mA. Is tỉ lệ với ni(T)² (mô hình khuếch tán lý tưởng; bỏ qua việc D và τ cũng đổi theo nhiệt độ):</p>
<pre><code class="language-c">// Is tỉ lệ với ni(T)² (mô hình khuếch tán lý tưởng; bỏ qua sự đổi của D, τ theo nhiệt độ)
double is_at(double is300, double T) {
  double r = ni_si(T) / ni_si(300.0);
  return is300 * r * r;
}
// Điện áp thuận tại dòng cố định i ở nhiệt độ T
double vf_at(double i, double is300, double T) { return vt(T) * log(i / is_at(is300, T) + 1.0); }</code></pre>
<div class="out">== A. Assumed example: Is(300 K)=6.734e-14 A, forward current fixed at 10 mA ==

T_K      T_C      Is_A           Vf_V      dVf/dT_mV_per_K
250      -23      6.725e-18      0.7526    -
275      2        1.010e-15      0.7091    -1.74
300      27       6.734e-14      0.6650    -1.76
325      52       2.398e-12      0.6204    -1.79
350      77       5.212e-11      0.5752    -1.81
375      102      7.621e-10      0.5296    -1.82
400      127      8.070e-09      0.4836    -1.84</div>
<p>Từ −23 °C lên 127 °C, Vf tụt từ 0,7526 V xuống 0,4836 V. Cột cuối cho độ dốc: khoảng −1,8 mV mỗi độ (mô hình ra −1,74 đến −1,84 mV/K; giáo trình thường nêu cỡ −2 mV/°C cho diode silic, cùng bậc độ lớn). Hai ứng dụng thực tế của điều này:</p>
<ul>
<li><strong>Diode làm cảm biến nhiệt.</strong> Cho dòng cố định chạy qua diode rồi đo Vf bằng ADC: Vf giảm gần như tuyến tính theo nhiệt độ, nên đọc nhiệt độ ngược lại được. Kỹ sư cũng đo Vf để suy ra nhiệt độ tiếp giáp của LED hay diode công suất mà không cần dán cảm biến lên chip.</li>
<li><strong>Cảnh báo thiết kế.</strong> Phần C của chương trình 04 cho thấy chuyện gì xảy ra khi hai diode (hoặc hai LED) mắc song song mà không có điện trở riêng:</li>
</ul>
<div class="out">== C. Two diodes in parallel, no resistors: the hotter one takes more current ==
At V = 0.60 V: cool diode (300 K) 0.81 mA, hot diode (320 K) 3.45 mA, ratio 4.27</div>
<p>Cùng 0,60 V, diode nóng hơn chỉ 20 K đã kéo gấp 4,27 lần dòng của diode nguội (3,45 so với 0,81 mA). Nó nóng thêm vì dòng lớn hơn, Vf lại giảm thêm, dòng lại tăng nữa: vòng lặp này gọi là <strong>thermal runaway</strong> (mất kiểm soát nhiệt). Đó là lý do bài 2.4 dặn mỗi LED song song phải có điện trở riêng.</p>
<p>Còn dòng rò ngược thì sao? Phần B của chương trình:</p>
<div class="out">== B. How much faster does the reverse (leakage) current grow? ==
T_K      Is(T)/Is(300 K)
300      1.0
310      4.5
320      18.2
330      68.3
340      238.0
350      774.0</div>
<p>Dòng rò ngược Is nhân khoảng 4,5 lần mỗi khi nóng thêm 10 K quanh nhiệt độ phòng (mô hình khuếch tán lý tưởng; diode thật còn có thành phần rò khác nên con số khác nhưng xu hướng chung giống: <em>rò tăng rất nhanh theo nhiệt độ</em>). Vì vậy thiết bị ngoài nắng, nhúng trong hộp kín cần chip có dải nhiệt rộng và mạch chịu được rò (bài 3.1 mục 5).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tính điện trở LED ở 25 °C thì chạy ở đâu cũng đúng".</strong> Ở trong xe dưới nắng hoặc hộp kín nóng, Vf của LED thấp hơn một chút. Với nguồn điện áp cố định và điện trở nhỏ, dòng qua LED tăng, LED nóng thêm. Hãy tính trường hợp xấu nhất (bài 2.4 mục 4) và chừa dư địa: dòng làm việc nhỏ hơn nhiều so với dòng tối đa của datasheet.</p></div>

<h3>5. Phân cực ngược sâu hơn: dòng rò, đánh thủng, điện dung</h3>
<p>Ở chiều ngược ta nói "gần như không có dòng", nhưng cần chính xác ba điều.</p>
<p><strong>Dòng rò.</strong> Là dòng hạt thiểu số bị cuốn qua (−Is). Nhỏ, gần như không đổi theo điện áp ngược, nhưng tăng mạnh khi nóng (mục 4). Với mạch chạy pin nhiều tháng (bài 7.5) thì rò của mọi diode, của chân chip cộng lại có thể là phần đáng kể của dòng "ngủ".</p>
<p><strong>Đánh thủng (breakdown).</strong> Điện áp ngược tăng thì điện trường trong vùng nghèo tăng (cột Emax ở mục 1). Khi điện trường đạt cỡ vài trăm nghìn vôn trên cm, dòng ngược tăng vọt. Có hai cơ chế: <em>đánh thủng thác lũ</em> (<em>avalanche</em>, hạt tải được điện trường tăng tốc rồi va đập tạo thêm cặp hạt tải mới, như quả cầu tuyết) thường gặp ở diode pha nhẹ, điện áp cao; và <em>hiệu ứng Zener</em>, hạt tải xuyên qua vùng nghèo rất mỏng của tiếp giáp pha nặng ở điện áp thấp. Phần C của chương trình 01 ước lượng điện áp ngược cần để điện trường đạt 3 × 10<sup>5</sup> V/cm (tiêu chí đồ chơi, bậc độ lớn giáo trình, <em>không phải</em> thông số của diode nào):</p>
<div class="out">== C. Reverse voltage at which the peak field reaches a chosen value ==
(toy criterion: Ecrit = 3e5 V/cm, an order-of-magnitude textbook value, NOT a datasheet number)
Na=Nd      VR_at_Ecrit_V 
1e+15      581.3         
1e+16      57.5          
1e+17      5.0           </div>
<p>Hiểu hướng đi: <em>pha càng nặng, đánh thủng ở điện áp càng thấp</em> (cỡ vài trăm vôn, vài chục vôn, rồi vài vôn khi pha 10<sup>15</sup>, 10<sup>16</sup>, 10<sup>17</sup>). Diode zener được chế tạo để làm việc ở vùng đánh thủng và giữ điện áp gần như cố định ở đó, dùng làm điện áp tham chiếu hay kẹp; diode chỉnh lưu thì chọn pha nhẹ để chịu điện áp ngược cao. Con số chính xác lấy từ datasheet (dòng "VR" hay "VRRM": điện áp ngược tối đa), không từ mô hình đồ chơi này.</p>
<p><strong>Điện dung.</strong> Cột C_pF ở mục 1 cho thấy vùng nghèo là một tụ điện nhỏ, điện dung giảm khi điện áp ngược tăng (62,2 pF ở −10 V, 237,6 pF ở 0 V, cho die 1 mm² trong ví dụ). Với tín hiệu nhanh, tụ này phải nạp xả mỗi lần diode đổi trạng thái; đó là một trong những giới hạn tốc độ của diode.</p>
<div class="callout ok"><p><strong>Nối với bài 2.3 (diode dập xung).</strong> Diode mắc ngược ngang cuộn dây relay chịu điện áp ngược của nguồn khi relay đang chạy: nó đang ở chế độ phân cực ngược và gần như "không có mặt". Khi relay ngắt, cuộn dây sinh xung điện áp đảo chiều làm diode chuyển sang phân cực thuận và dẫn dòng của cuộn dây, nên xung bị dập. Datasheet của diode chọn cho việc này phải có điện áp ngược tối đa lớn hơn điện áp nguồn, và dòng thuận chịu được dòng cuộn dây.</p></div>

<h3>6. LED: vì sao một tiếp giáp PN phát sáng</h3>
<p>Ở phân cực thuận, tiếp giáp "tiêm" electron sang phía p và lỗ trống sang phía n (mục 1). Gần chỗ nối, electron và lỗ trống gặp nhau và <strong>tái hợp</strong> (<em>recombination</em>): electron rơi từ vùng dẫn xuống lấp lỗ trống ở vùng hoá trị, tức nhảy xuống đúng một khe cấm (bài 3.1). Năng lượng khe cấm không biến mất, nó phải đi đâu đó. Có hai nơi nó có thể đi:</p>
<ul>
<li><strong>Thành một hạt ánh sáng (photon).</strong> Photon mang năng lượng xấp xỉ bằng khe cấm. Đây là LED.</li>
<li><strong>Thành nhiệt</strong> (rung của mạng tinh thể). Đây là điều xảy ra phần lớn trong silic.</li>
</ul>
<p><strong>Vì sao LED không làm từ silic?</strong> Trong vật liệu gọi là <em>khe cấm gián tiếp</em> (<em>indirect band gap</em>, silic là một), electron muốn rơi xuống phải đồng thời đổi "động lượng" (như người nhảy từ tầng trên xuống mà còn phải đổi tốc độ chạy). Photon gần như không mang động lượng nên không giúp được; cần thêm một rung mạng tinh thể tham gia. Điều đó rất hiếm, nên phần lớn tái hợp trong silic cho ra nhiệt. Vật liệu <em>khe cấm trực tiếp</em> (<em>direct band gap</em>, như gali arsenua GaAs, gali nitrua GaN) thì rơi thẳng xuống nên dễ cho ra photon. Vì thế LED làm từ hợp chất như GaAs, GaN và các hợp kim của chúng (loại cụ thể tuỳ màu, xem datasheet), còn silic dùng cho chip tính toán.</p>
<p><strong>Màu ánh sáng do khe cấm quyết định.</strong> Năng lượng một photon bước sóng λ là <code>E = h × c / λ</code> (h hằng số Planck, c tốc độ ánh sáng). Gom hằng số lại, <code>h × c / q = 1239,84 eV·nm</code> (bước sóng đo bằng nanomet, 1 nm = một phần tỉ mét; năng lượng đo bằng electron-vôn). Ánh sáng nhìn thấy có bước sóng khoảng từ gần 400 tới gần 700 nm. Bước sóng ngắn thì năng lượng lớn: xanh dương nhiều năng lượng hơn đỏ, vì vậy cần khe cấm lớn hơn, nên cần Vf cao hơn (mục 3). Hai hàm trong chương trình 05:</p>
<pre><code class="language-c">#define H_PLANCK 6.62607015e-34   // hằng số Planck, J·s (định nghĩa SI)
#define C_LIGHT  299792458.0      // tốc độ ánh sáng, m/s (định nghĩa SI)
#define Q_E      1.602176634e-19  // điện tích cơ bản, C

// Năng lượng một photon (eV) có bước sóng lambda_nm: E = h·c/λ
double photon_ev(double lambda_nm) { return H_PLANCK * C_LIGHT / (lambda_nm * 1e-9) / Q_E; }
// Bước sóng (nm) ứng với một khe cấm eg_ev: λ = h·c/Eg
double gap_to_nm(double eg_ev) { return H_PLANCK * C_LIGHT / (eg_ev * Q_E) * 1e9; }</code></pre>
<p>Với vài bước sóng đại diện (ví dụ, LED thật có thể lệch, đọc datasheet) và Vf điển hình lấy từ bảng bài 2.4:</p>
<div class="out">== A. hc/q = 1239.84 eV*nm (computed from h, c, q) ==
…
== B. Colour -&gt; photon energy; compare with a typical Vf from lesson 2.4 ==
(wavelengths are representative examples, real LEDs differ: read the datasheet)
colour         lambda_nm E_photon_eV Vf_in_table_2.4_V
IR remote      940       1.32        (not in table)
red            630       1.97        2.0
yellow         590       2.10        2.1
green (old)    565       2.19        2.2
green (InGaN)  525       2.36        3.0
blue           465       2.67        3.0</div>
<p>Đọc kết quả: LED đỏ 630 nm có photon 1,97 eV và Vf ~2,0 V; LED vàng 2,10 eV so với 2,1 V; xanh lá kiểu cũ 2,19 eV so với 2,2 V: hai cột gần bằng nhau, đúng như quy tắc "Vf bám theo khe cấm". Với LED xanh dương, photon 2,67 eV và Vf ~3,0 V: Vf cao hơn năng lượng photon một chút. Loại xanh lá hiện đại làm bằng vật liệu cùng họ LED xanh dương có Vf gần 3 V dù photon 2,36 eV. Nên quy tắc là "Vf gần bằng hoặc cao hơn năng lượng photon chia cho q", không phải một công thức chính xác. LED hồng ngoại 940 nm (kiểu của điều khiển từ xa) có photon 1,32 eV, mắt không thấy; nhưng nhiều camera điện thoại thấy nó nhấp nháy như một đốm sáng tím/trắng khi bạn bấm điều khiển, một cách tiện để thử.</p>
<p>Khe cấm của vài vật liệu trỏ tới bước sóng nào? (Giá trị khe cấm giáo trình.)</p>
<div class="out">== C. Which wavelength does a material's band gap point to? ==
material               Eg_eV    lambda_nm  region
silicon                1.12     1107       infrared (and Si is a poor emitter)
gallium arsenide       1.42     873        infrared
gallium nitride        3.40     365        ultraviolet</div>
<p>Silic: 1107 nm, hồng ngoại. GaAs: 873 nm, hồng ngoại. GaN: 365 nm, tử ngoại; vì thế LED xanh dương phải pha hợp kim để hạ khe cấm xuống mức nhìn thấy. Chuyện này khó đến mức giải Nobel.</p>
<div class="note-ct"><p><strong>Chuyện có thật.</strong> LED đỏ nhìn thấy được dùng thực tế đầu tiên do Nick Holonyak chế tạo ở General Electric năm 1962 (đã kể ở bài 2.4). LED xanh dương sáng đủ dùng ra đời mãi tới thập niên 1990, và Giải Nobel Vật lý 2014 trao cho Isamu Akasaki, Hiroshi Amano và Shuji Nakamura vì LED xanh dương hiệu suất cao, thứ làm cho đèn LED trắng tiết kiệm điện ra đời (nguồn: thông cáo Giải Nobel Vật lý 2014 trên nobelprize.org, link ở cuối bài). Bài học: một thay đổi nhỏ ở khe cấm (và việc chế tạo vật liệu tinh khiết đủ tốt) là cả một thế hệ công nghệ.</p></div>
<p><strong>Điện năng vào, ánh sáng ra.</strong> Mỗi electron đi qua tiếp giáp và tái hợp cho nhiều nhất một photon. Vậy số photon mỗi giây tỉ lệ với dòng điện, và độ sáng gần như tỉ lệ với dòng (ở dòng vừa phải; ở dòng rất lớn hiệu suất giảm). Đó là lý do bài 2.4 nói LED "điều khiển bằng dòng", và là lý do PWM (IOT102 bài 5.1, 5.3) chỉnh được độ sáng: độ sáng trung bình tỉ lệ với dòng trung bình, tức tỉ lệ với độ rộng xung. Chương trình 05 phần D tính một LED đỏ ở 10 mA (giả định Vf = 2,0 V, λ = 630 nm):</p>
<pre><code class="language-c">  const double I = 10e-3, VF = 2.0, e_ph = photon_ev(630.0);
  double electrons_per_s = I / Q_E;                 // số electron đi qua mỗi giây
  double p_elec = I * VF;                           // công suất điện, W
  double p_light_max = electrons_per_s * e_ph * Q_E; // nếu MỖI electron cho đúng 1 photon
  printf("electrons per second     : %.3e&#92;n", electrons_per_s);
  printf("electrical power in      : %.2f mW&#92;n", p_elec * 1e3);
  printf("max light power (1 e = 1 photon): %.2f mW&#92;n", p_light_max * 1e3);
  const double eta[] = {1.0, 0.5, 0.2, 0.05};
  printf("%-22s %-14s %s&#92;n", "photons per electron", "light_mW", "heat_mW");
  for (int k = 0; k &lt; 4; k++) printf("%-22.2f %-14.2f %.2f&#92;n", eta[k], p_light_max * eta[k] * 1e3, (p_elec - p_light_max * eta[k]) * 1e3);</code></pre>
<div class="out">== D. Electricity in, light out: a red LED at 10 mA (assumed Vf = 2.0 V, lambda = 630 nm) ==
electrons per second     : 6.242e+16
electrical power in      : 20.00 mW
max light power (1 e = 1 photon): 19.68 mW
photons per electron   light_mW       heat_mW
1.00                   19.68          0.32
0.50                   9.84           10.16
0.20                   3.94           16.06
0.05                   0.98           19.02
(the rows are hypothetical efficiencies; the rest of the electrical power ends up as heat)</div>
<p>Ở 10 mA có 6,242 × 10<sup>16</sup> electron đi qua mỗi giây. Nếu <em>mỗi</em> electron cho đúng một photon thì công suất ánh sáng tối đa là 19,68 mW trong khi điện vào 20,00 mW: hầu như toàn bộ điện thành ánh sáng. Nhưng LED thật chỉ một phần electron cho photon (các hàng dưới là các hiệu suất <em>giả định</em> để minh hoạ, không phải số đo của LED nào), phần điện còn lại thành nhiệt. Đây là lý do LED công suất lớn cần tản nhiệt và là lý do mục 4 quan trọng: LED nóng thì Vf giảm, dòng tăng, nóng thêm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "LED là đèn lạnh, không toả nhiệt".</strong> LED ít nóng hơn bóng sợi đốt cùng độ sáng, nhưng vẫn có phần điện không thành ánh sáng, nó thành nhiệt ngay trong chip nhỏ xíu. LED công suất lớn không tản nhiệt tốt thì nóng lên, giảm tuổi thọ và đổi màu. Không đặt tay vào đèn LED công suất lớn đang chạy lâu, và đừng nhìn thẳng vào LED rất sáng hoặc LED tử ngoại; mắt chịu tổn thương trước khi bạn thấy khó chịu.</p></div>

<h3>7. Pin mặt trời và photodiode: chiếu sáng một tiếp giáp PN</h3>
<p>LED là "điện thành ánh sáng". Đảo chiều quá trình: chiếu ánh sáng vào một tiếp giáp PN thì ra điện. Đó là <strong>pin mặt trời</strong> (<em>solar cell</em>, hay tế bào quang điện, <em>photovoltaic cell</em>). Cơ chế bốn bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Photon được hấp thụ</span><span class="lz-d">Photon có năng lượng lớn hơn hoặc bằng khe cấm đẩy một electron lên vùng dẫn, để lại một lỗ trống: một cặp mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Điện trường tách cặp</span><span class="lz-d">Nếu cặp sinh ra gần vùng nghèo, điện trường nội tại (bài 3.1) kéo electron về phía n, lỗ trống về phía p.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tích điện hai phía</span><span class="lz-d">Phía n dư electron, phía p dư lỗ trống: hai đầu ô có hiệu điện thế, phía p là cực dương.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nối tải</span><span class="lz-d">Electron chạy qua tải từ phía n về phía p: có dòng điện ra ngoài.</span></div>
</div>
<p>Hai điều đáng nhớ. Photon yếu hơn khe cấm (silic: bước sóng dài hơn khoảng 1107 nm) không tạo được cặp nào, đi xuyên qua. Photon mạnh hơn khe cấm chỉ tạo một cặp; phần năng lượng dư biến thành nhiệt, nên một tiếp giáp silic không đổi hết ánh sáng thành điện. Pin mặt trời <em>không sinh năng lượng từ nhiệt hay từ không khí</em>; nó đổi năng lượng ánh sáng thành điện.</p>
<p><strong>Mô hình toán.</strong> Ánh sáng sinh ra dòng quang điện IL chạy ngược chiều dòng thuận của diode. Đồng thời, hiệu điện thế V trên ô lại phân cực thuận chính tiếp giáp, làm diode kéo bớt dòng. Dòng ra ngoài:</p>
<p><code>I = IL − Is × (exp(V / Vt) − 1)</code></p>
<p>Đây là đường cong diode của mục 2 bị kéo xuống một đoạn IL. Ba điểm đặc trưng, tính bằng chương trình 06 với ví dụ giả định Is = 10<sup>-12</sup> A, IL = 30 mA "nắng đầy" (một ô silic nhỏ):</p>
<pre><code class="language-c">#define VT 0.02585            // kT/q ở 300 K, V
// VÍ DỤ GIẢ ĐỊNH: một ô silic, Is = 1e-12 A, dòng quang điện IL = 30 mA ở "nắng đầy"
static double IS = 1e-12;

// Dòng ra ngoài của ô khi điện áp hai đầu là v: dòng ánh sáng trừ dòng diode
double cell_i(double v, double il) { return il - IS * (exp(v / VT) - 1.0); }
// Điện áp hở mạch (dòng ra = 0): Voc = Vt·ln(IL/Is + 1)
double cell_voc(double il) { return VT * log(il / IS + 1.0); }</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Dòng ngắn mạch Isc</span><span class="lz-v">Nối hai cực bằng dây (V = 0): dòng chạy ra bằng đúng IL, tỉ lệ với cường độ ánh sáng. Ô không hỏng vì ngắn mạch: dòng bị giới hạn bởi lượng ánh sáng, không phải bởi nguồn.</span></div>
<div class="lz-layer"><span class="lz-k">Điện áp hở mạch Voc</span><span class="lz-v">Không nối tải (I = 0): <code>Voc = Vt × ln(IL / Is + 1)</code>. Chỉ phụ thuộc logarit vào ánh sáng, nên gần như là một hằng số cỡ nửa vôn với silic.</span></div>
<div class="lz-layer"><span class="lz-k">Điểm công suất lớn nhất (MPP)</span><span class="lz-v">Tải ở điểm mà tích V × I lớn nhất. Ở đầu "gối" của đường cong, gần Voc nhưng chưa tới.</span></div>
<div class="lz-layer"><span class="lz-k">Hệ số lấp đầy (fill factor)</span><span class="lz-v">Pmax chia cho (Voc × Isc): ô "vuông" đến mức nào. Mô hình diode lý tưởng cho khoảng 0,8 (bảng dưới: 0,83); thực tế có điện trở nối tiếp nên thấp hơn.</span></div>
</div>
<pre><code class="language-c">  double pbest = 0.0, vmp = 0.0, imp = 0.0;
  for (double v = 0.0; v &lt;= voc; v += 0.001) {          // quét điện áp từng 1 mV, nhớ điểm công suất lớn nhất
    double i = cell_i(v, IL), p = v * i;
    if (p &gt; pbest) { pbest = p; vmp = v; imp = i; }
  }</code></pre>
<div class="out">== A. Assumed example: Is=1e-12 A, IL=30 mA (full sun) ==
Isc (short circuit) = 30.0 mA   Voc (open circuit) = 0.624 V
…
== B. I-V curve and power ==
V        I_mA       P_mW
0.00     30.00      0.00
0.10     30.00      3.00
0.20     30.00      6.00
0.30     30.00      9.00
0.40     29.99      12.00
0.50     29.75      14.87
0.60     17.97      10.78
0.624    0.00       0.00   &lt;- Voc: current is zero

Maximum power point: V=0.544 V, I=28.62 mA, P=15.57 mW
Fill factor = Pmax / (Voc*Isc) = 0.83</div>
<p>Đọc kết quả: Isc = 30,0 mA, Voc = 0,624 V. Từ 0 đến khoảng 0,5 V dòng gần như không đổi (30 → 29,75 mA): ô hoạt động như một <em>nguồn dòng</em> (điện áp tự điều chỉnh theo tải). Qua 0,5 V, diode bắt đầu "ăn" dòng và đường cong gập xuống, rơi về 0 ở Voc. Điểm công suất lớn nhất nằm ở 0,544 V, 28,62 mA, 15,57 mW, hệ số lấp đầy 0,83. Một ô silic thật có Voc cỡ 0,5–0,7 V: con số này do vật liệu (khe cấm) quyết định, gần như không đổi theo kích thước ô; muốn điện áp lớn phải nối nhiều ô nối tiếp, muốn dòng lớn phải làm ô rộng (hoặc nối song song).</p>
<p><strong>"Nếu ánh sáng yếu đi thì sao?"</strong> Đây là phần quan trọng cho thiết bị IoT chạy ánh sáng trong nhà:</p>
<div class="out">== C. Different light levels (Isc scales with light, Voc only with its logarithm) ==
light      Isc_mA     Voc_V
1.00       30.00      0.624
0.50       15.00      0.606
0.10       3.00       0.564
0.01       0.30       0.505</div>
<p>Ánh sáng giảm mười lần thì dòng ngắn mạch giảm mười lần (30 → 3 mA), nhưng Voc chỉ rớt từ 0,624 xuống 0,564 V; giảm một trăm lần ánh sáng thì Voc vẫn còn 0,505 V. <strong>Bẫy suy luận:</strong> đo ô bằng vôn kế thấy vẫn gần 0,5 V không có nghĩa là còn đủ điện để chạy tải; cái cạn là dòng. Một tấm pin trong nhà thường hiện điện áp "đẹp" nhưng chỉ cho vài trăm µA.</p>
<p><strong>Nối với một điện trở tải.</strong> Phần D tìm điểm làm việc khi ô (nắng đầy) nối với điện trở R, bằng cách giải <code>V/R = I(V)</code> bằng chia đôi (dò nghiệm giữa hai đầu cho tới khi khít):</p>
<div class="out">== D. The cell drives a resistor (full sun) ==
R_ohm      V         I_mA       P_mW
1          0.030     30.00      0.90
10         0.300     30.00      9.00
18         0.527     29.28      15.43
25         0.585     23.38      13.67
100        0.618     6.18       3.82
1000       0.623     0.62       0.39</div>
<p>Với R nhỏ (1 Ω, 10 Ω) ô cho đúng 30 mA ở điện áp thấp (30 mV, 0,30 V); với R lớn (1000 Ω) điện áp đứng gần Voc (0,623 V) và dòng chỉ 0,62 mA. Trong các giá trị thử, R = 18 Ω cho công suất cao nhất (15,43 mW), gần điểm MPP (15,57 mW, ứng với V/I = 0,544 / 0,02862, khoảng 19 Ω). Đó là lý do bộ sạc cho pin mặt trời hiện đại dùng mạch <strong>MPPT</strong> (<em>maximum power point tracking</em>, bám điểm công suất cực đại): nó chủ động đổi "điện trở nhìn thấy" của tải để ô luôn ở gần MPP khi ánh sáng đổi.</p>
<p><strong>Nối tiếp nhiều ô.</strong> Điện áp cộng lại, dòng giữ nguyên:</p>
<div class="out">== E. Cells in series ==
cells    Vmp_total_V  Pmax_mW
1        0.54         15.6
2        1.09         31.1
6        3.26         93.4
10       5.44         155.7
11       5.98         171.3
12       6.53         186.8
Smallest number of cells whose Vmp adds up to at least 5 V: 10</div>
<p>Với mô hình này, cần 10 ô nối tiếp để Vmp cộng lại đạt ít nhất 5 V (5,44 V). Tấm pin "5 V" hay "6 V" bán sẵn gồm một dãy ô như thế.</p>
<h4>Hai việc của diode trong bộ pin mặt trời</h4>
<p><strong>Diode rẽ (bypass diode) khi bị che bóng.</strong> Trong chuỗi nối tiếp, mọi ô phải mang cùng một dòng. Nếu một ô bị che, dòng quang điện của nó giảm và kéo cả chuỗi xuống theo. Chương trình 07: 10 ô nối tiếp, một ô còn 20% ánh sáng (6 mA).</p>
<div class="out">== A. 10 cells in series, full sun on every cell ==
Pmax = 155.7 mW at string current 28.64 mA

== B. One cell shaded: its photocurrent drops to 20% (6 mA) ==
without bypass diode: Pmax = 35.9 mW at 5.97 mA (model assumption: the string current cannot exceed the weak cell's)
with bypass diode   : Pmax = 123.0 mW at 28.47 mA
one cell in ten is shaded, the string without bypass keeps 36 mW of 156 mW</div>
<p>Trong mô hình lý tưởng này, nếu ô bị che không cho dòng ngược đi qua thì chỉ cần một ô trong mười bị che, chuỗi đã mất khoảng 77% công suất (35,9 mW so với 155,7 mW). Gắn một diode song song ngược cực với mỗi ô (hoặc mỗi nhóm ô): khi ô bị che, dòng của chuỗi đi vòng qua diode rẽ, công suất giữ ở 123,0 mW (giả định diode rẽ sụt 0,6 V). Phần "không có diode rẽ" dựa trên một giả định của mô hình: ô bị che không dẫn ngược được nên dòng chuỗi không vượt 6 mA. Ô thật có điện trở rẽ và có đánh thủng ngược, nên chuỗi vẫn có thể chạy ở dòng lớn; vì vậy phần công suất mất thực tế không phải lúc nào cũng 77%, mà tuỳ từng ô. Ngoài thực tế có hai kiểu hỏng: (1) dòng chuỗi tụt xuống bằng dòng của ô yếu, hoặc (2) chuỗi giữ dòng lớn và ép ô bị che vào phân cực ngược, ô đó tiêu tán công suất, nóng cục bộ (<strong>điểm nóng</strong>, hot spot) và có thể hỏng. Cả hai đều là lý do tấm pin thật có diode rẽ.</p>
<p><strong>Diode chặn (blocking diode) ban đêm.</strong> Khi bạn nối thẳng tấm pin vào ắc quy hoặc pin sạc, ban đêm các ô tối nhưng vẫn là diode; nếu điện áp pin cao hơn tổng "ngưỡng" của các ô, dòng chạy ngược vào tấm và xả pin:</p>
<pre><code class="language-c">  const double vb[] = {4.0, 4.5, 5.0, 5.4, 5.8};
  for (int k = 0; k &lt; 5; k++) {
    double per_cell = vb[k] / N;                       // điện áp chia đều cho 10 ô
    double i = IS * (exp(per_cell / VT) - 1.0);        // các ô tối thành diode phân cực thuận
    printf("%-12.1f %-14.2f %.3f&#92;n", vb[k], per_cell, i * 1e3);
  }</code></pre>
<div class="out">== C. Night: battery connected straight to the panel, no light (IL = 0) ==
battery_V    per_cell_V     reverse_flow_into_panel_mA
4.0          0.40           0.005
4.5          0.45           0.036
5.0          0.50           0.251
5.4          0.54           1.181
5.8          0.58           5.550
With one blocking diode in series (pointing from panel to battery) the battery sees it reverse-biased: only leakage, far below these numbers.</div>
<p>Với 10 ô và pin 5,4 V, dòng ngược 1,181 mA chảy cả đêm; ở 5,8 V là 5,550 mA (ví dụ giả định, Is = 10<sup>-12</sup> A mỗi ô). Một diode nối tiếp, chiều từ tấm sang pin, bị phân cực ngược khi pin cao hơn tấm: chặn gần hết. Nhớ rằng diode đó cũng sụt 0,3–0,7 V lúc đang sạc, nên người ta chọn diode Schottky để sụt ít (mục 3) hoặc dùng mạch sạc chuyên dụng.</p>
<div class="callout danger"><p><strong>An toàn pin.</strong> Không nối thẳng tấm pin mặt trời vào pin LiPo hoặc Li-ion. Pin lithium cần mạch sạc đúng quy trình (dòng rồi áp, có cắt khi đầy); sạc sai có thể làm pin nóng, phồng, cháy. Dùng module sạc chuyên dụng cho pin lithium, và luôn có người lớn hoặc người hướng dẫn kiểm tra khi lần đầu làm với pin thật. Bài này chỉ yêu cầu mô phỏng.</p></div>
<p><strong>Photodiode: dùng ánh sáng làm cảm biến.</strong> Cũng là một tiếp giáp PN tối ưu để nhận ánh sáng. Thường người ta đặt nó ở chế độ phân cực ngược nhẹ: không có ánh sáng chỉ có dòng rò rất nhỏ; có ánh sáng thì thêm dòng quang điện IL, tỉ lệ với cường độ sáng. Đọc dòng đó bằng một điện trở rồi ADC. So với quang trở ở IOT102 bài 5.2, photodiode đáp ứng nhanh hơn nên dùng cho tín hiệu hồng ngoại nhấp nháy ở điều khiển từ xa (mắt thu bên trong có linh kiện nhạy sáng kiểu này, kèm mạch khuếch đại). Quang trở rẻ và đơn giản cho việc đo "trời sáng hay tối" chậm.</p>
<div class="note-ct"><p><strong>Chuyện có thật.</strong> Pin mặt trời silic thực dụng đầu tiên được Bell Labs (Mỹ) công bố năm 1954, cùng nơi ra đời transistor (bài 0.2). Hai linh kiện ấy cùng dựa trên tiếp giáp PN trong silic.</p></div>

<h3>8. Bên trong chip và firmware: LED ở chân 13, đo dòng bằng ADC</h3>
<p><strong>Chân số 13 của UNO = bit 5 của thanh ghi PORTB.</strong> Thanh ghi (<em>register</em>) là "bảng công tắc trên tường" bên trong chip: mỗi bit là một công tắc. <code>DDRB</code> quyết định chiều (bit 5 bằng 1 thì chân PB5 là ngõ ra), <code>PORTB</code> quyết định mức (bit 5 bằng 1 thì chân ở mức cao, 5 V). ↪ IOT102 bài <a href="/courses/internet-of-things/learn?lessonSlug=iot102-atmega328">2.2 Bên trong ATmega328</a>. Hai cú pháp dùng ở dưới: <code>1u &lt;&lt; 5</code> là số có đúng bit 5 bằng 1 (nhị phân 00100000, thập lục phân 0x20); <code>PORTB |= x</code> bật các bit của x mà không đụng các bit khác. Phần bit sẽ học kỹ ở bài 5.3.</p>
<p>Khi PB5 ở mức cao, transistor đầu ra bên trong chip nối chân với nguồn 5 V; dòng qua LED là <code>(Vchân − Vf) / R</code>. Vf lấy từ đường cong mục 3. Còn Vchân không đúng bằng 5 V khi chân phải cấp dòng cỡ chục mA: datasheet ATmega328P ghi điện áp ngõ ra mức cao VOH tối thiểu ở điều kiện thử 20 mA, 5 V (mục 28.2 "DC Characteristics"); bài 7.1 học cặn kẽ. Hệ quả cho firmware: nếu mã <em>giả định</em> chân đúng 5 V thì tính sai dòng.</p>
<p><strong>Đo dòng bằng ADC.</strong> Nối chân đo A0 vào điểm giữa điện trở và LED để đọc điện áp trên LED, rồi tính dòng bằng định luật Ohm trên điện trở. ADC của UNO 10 bit (giá trị 0 tới 1023, IOT102 bài 5.1) với điện áp tham chiếu 5 V. Logic viết thành hai hàm C thuần dùng số nguyên (chip AVR không có phần cứng tính số thực, nên số nguyên nhanh và nhỏ hơn):</p>
<pre><code class="language-c">// Đổi giá trị ADC 10 bit (0..1023) sang milivôn, có làm tròn
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv + 511u) / 1023u);
}
// Dòng qua LED (µA) = (điện áp chân ra - điện áp trên LED) / R. mV chia ôm cho ra mA, nhân 1000 thành µA
int32_t led_current_ua(uint16_t raw, uint16_t vref_mv, uint16_t vpin_mv, uint16_t r_ohm) {
  int32_t drop_mv = (int32_t)vpin_mv - (int32_t)adc_to_mv(raw, vref_mv);
  return drop_mv * 1000L / (int32_t)r_ohm;
}</code></pre>
<p>Về cú pháp: <code>uint16_t</code> là số nguyên không dấu 16 bit, <code>int32_t</code> là số nguyên có dấu 32 bit, <code>(uint32_t)raw</code> là ép kiểu lên 32 bit <em>trước khi nhân</em> để tránh tràn (raw × 5000 lớn hơn 65535). Cộng 511 rồi chia 1023 là để làm tròn thay vì cắt. Vì viết bằng C thuần, ta kiểm thử ngay trên máy tính (cùng mã, khác chỗ chạy). Chương trình 08 mô phỏng một LED đỏ (2,0 V tại 10 mA, n = 2, như bài 2.4) với điện trở 220 Ω, rồi hỏi hàm "ước tính dòng" khi chân thật cấp điện áp thấp hơn mức giả định:</p>
<div class="out">== A. Fake registers (like AVR): DDRB=0x20 PORTB=0x20 -&gt; pin 13 is output, HIGH ==
…
== B. The firmware's estimate versus the model (R=220 ohm, firmware assumes the pin gives 5000 mV) ==
pin_real_V   Vled_V     adc_raw   true_uA      estimate_uA  error_uA
5.0          2.016      412       13565        13572        +7
4.8          2.012      412       12672        13572        +900
4.6          2.008      411       11780        13595        +1815
4.2          2.000      409       10000        13640        +3640</div>
<p>Nếu chân thật cấp 5,0 V thì ước tính 13572 µA so với thật 13565 µA (sai 7 µA, do làm tròn ADC). Nhưng nếu chân chỉ cấp 4,6 V mà mã vẫn giả định 5000 mV thì sai +1815 µA; ở 4,2 V sai +3640 µA, tức mã báo nhiều hơn thật hơn 3,6 mA. Hãy nhớ: <strong>kết quả đo chỉ đúng bằng các giả định bạn đưa vào hàm</strong>. Muốn chính xác thì đo luôn cả điện áp chân (thêm một kênh ADC) hoặc đo điện áp trên điện trở.</p>
<div class="out">== C. One ADC step is how many microamps? ==
1 LSB = 4.89 mV -&gt; 22.2 uA at R = 220 ohm
raw 400 -&gt; 1955 mV -&gt; 13840 uA
raw 401 -&gt; 1960 mV -&gt; 13818 uA
raw 402 -&gt; 1965 mV -&gt; 13795 uA
raw 403 -&gt; 1970 mV -&gt; 13772 uA</div>
<p>Một bước ADC (1 LSB) là 4,89 mV; với R = 220 Ω đó là 22,2 µA, nên ADC chỉ phân biệt được những thay đổi dòng lớn hơn khoảng 22 µA ở mạch này. Bạn thấy 13840 → 13818 → 13795 → 13772 µA: mỗi bước ADC nhảy khoảng 22 µA. Điều này nối sang bài 8.1 (ADC chuyên sâu).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đo bằng ADC là đúng tuyệt đối vì ra số".</strong> Con số từ ADC chỉ là điện áp đã lượng tử hoá (cắt vào các bậc 4,89 mV) cộng sai số tham chiếu cộng mọi giả định trong công thức. Bảng trên cho thấy sai 3,6 mA chỉ vì một giả định về chân cấp áp. Luôn hỏi "con số này dựa trên giả định nào?" trước khi tin nó.</p></div>
<p>Diode còn có mặt ngay ở chính chân chip: bài 3.1 mục 5 đã nói diode kẹp ở các chân CMOS; khi điện áp chân vượt ngoài dải GND tới VCC chúng chuyển sang phân cực thuận và dẫn, theo đúng đường cong mục 2 ở trên (nên nó chỉ nên là lưới an toàn cho xung ngắn, không phải cách chuyển mức logic).</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thí nghiệm. <em>Wokwi chạy dự án mới không cần đăng nhập.</em> Falstad không cần tài khoản. Tinkercad cần tài khoản Autodesk miễn phí (không hướng dẫn tạo tài khoản ở đây). Mô phỏng dùng mô hình linh kiện riêng nên con số khác chương trình của bài; hãy so <em>hình dạng và xu hướng</em>, đừng so từng chữ số.</p>
<h4>A. Falstad: điện áp thuận gần như không đổi dù dòng đổi mười lần</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Chuột phải vào vùng trống để thêm linh kiện (tên menu có thể hơi khác tuỳ phiên bản), kéo giữa hai chấm để nối dây, chuột phải một linh kiện để sửa giá trị; đưa chuột lên linh kiện thường hiện điện áp và dòng ở góc dưới cửa sổ.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Giá trị</th><th>Nối</th></tr></thead>
<tbody>
<tr><td>Nguồn một chiều (DC voltage source)</td><td>5 V</td><td>cực + ⇒ điện trở; cực − ⇒ đất (mass)</td></tr>
<tr><td>Điện trở (resistor)</td><td>1 kΩ, sau đó 100 Ω, sau đó 10 Ω</td><td>đầu trên ⇒ nguồn +; đầu dưới ⇒ anode diode</td></tr>
<tr><td>Diode</td><td>mặc định</td><td>anode ⇒ điện trở; cathode ⇒ đất</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output chạy thật): với 1 kΩ, dòng cỡ 4 mA, với 100 Ω cỡ 40 mA, với 10 Ω cỡ 400 mA (dòng gấp mười mỗi lần đổi điện trở); trong khi điện áp trên diode chỉ nhích vài chục mV mỗi lần, nằm quanh vài phần mười vôn tới khoảng 0,8 V (số chính xác tuỳ mô hình diode của Falstad). Đúng bảng mục 3: dòng gấp mười, Vf cộng vài chục mV. Thử đảo chiều diode: dòng gần như bằng 0 và gần cả 5 V rơi trên diode (phân cực ngược).</p>
<h4>B. Falstad: dựng "pin mặt trời" bằng nguồn dòng và một diode</h4>
<table>
<thead><tr><th>Linh kiện</th><th>Giá trị</th><th>Nối</th></tr></thead>
<tbody>
<tr><td>Nguồn dòng (current source)</td><td>30 mA</td><td>mũi tên hướng lên: từ đất lên nút X (nếu dòng ra số âm, chuột phải đảo chiều hoặc đổi dấu)</td></tr>
<tr><td>Diode</td><td>mặc định</td><td>anode ⇒ nút X; cathode ⇒ đất (song song với nguồn dòng)</td></tr>
<tr><td>Điện trở tải</td><td>thử 1 Ω, 10 Ω, 100 Ω, 1 kΩ</td><td>nút X ⇒ đất (song song với diode)</td></tr>
</tbody>
</table>
<p>Nguồn dòng đóng vai ánh sáng (dòng quang điện IL), diode là tiếp giáp, điện trở là tải; đây đúng là mô hình ở mục 7.</p>
<p><strong>Bạn sẽ thấy</strong>: với 1 Ω và 10 Ω, gần hết 30 mA đi qua điện trở (điện áp trên điện trở lần lượt cỡ 30 mV và 0,3 V; diode chưa dẫn đáng kể). Với 100 Ω và 1 kΩ, điện áp <em>không</em> lên tới 3 V hay 30 V mà đứng ở mức điện áp thuận của diode (cỡ nửa vôn đến dưới một vôn trong Falstad): phần lớn dòng nguồn đi qua diode, tải chỉ nhận vài mA (100 Ω) hoặc dưới 1 mA (1 kΩ). Đó là hình dạng "Voc gần như không đổi, Isc theo ánh sáng". Đổi nguồn dòng từ 30 mA xuống 3 mA rồi 0,3 mA: Voc giảm chậm, đúng bảng "ánh sáng giảm" ở mục 7. Bước thêm: thêm một diode thứ hai nối tiếp với diode đầu tiên (hai ô nối tiếp, mỗi ô một nguồn dòng) và quan sát điện áp cộng lại.</p>
<h4>C. Wokwi: đo dòng LED bằng ADC (logic của mục 8)</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi — dự án Arduino UNO mới</a>. Wokwi chủ yếu mô phỏng theo mức số và tín hiệu từng chân, nên đừng trông chờ nó cho đúng điện áp trên LED qua điện trở; ta dùng một <em>biến trở thay chỗ điện áp trên LED</em>: biến trở cho ADC các giá trị từ 0 tới 5 V để thử hàm ước tính dòng mà không cần LED thật; LED thật chỉ để xem "bật/tắt". Thêm một LED, một điện trở 220 Ω và một biến trở (potentiometer), nối dây theo bảng:</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân</th></tr></thead>
<tbody>
<tr><td>Arduino UNO · chân 13</td><td>⇒</td><td>Điện trở 220 Ω · chân 1</td></tr>
<tr><td>Điện trở 220 Ω · chân 2</td><td>⇒</td><td>LED · A (anode, chân dài)</td></tr>
<tr><td>LED · C (cathode)</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Biến trở · GND</td><td>⇒</td><td>Arduino UNO · GND</td></tr>
<tr><td>Biến trở · VCC</td><td>⇒</td><td>Arduino UNO · 5V</td></tr>
<tr><td>Biến trở · SIG</td><td>⇒</td><td>Arduino UNO · A0</td></tr>
</tbody>
</table>
<p>Dán mã vào <code>sketch.ino</code> rồi bấm chạy. Hai hàm ở đầu GIỐNG HỆT <code>led_adc.h</code> đã kiểm thử ở mục 8:</p>
<pre><code class="language-cpp">const uint16_t R_OHM = 220;
const uint16_t VREF_MV = 5000;     // giả định AVcc = 5 V
const uint16_t VPIN_MV = 5000;     // giả định chân 13 ra đúng 5 V (thực tế thấp hơn khi có tải)

// Hai hàm này GIỐNG HỆT led_adc.h đã kiểm thử trên máy tính (chương trình 08)
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv + 511u) / 1023u);
}
int32_t led_current_ua(uint16_t raw, uint16_t vref_mv, uint16_t vpin_mv, uint16_t r_ohm) {
  int32_t drop_mv = (int32_t)vpin_mv - (int32_t)adc_to_mv(raw, vref_mv);
  return drop_mv * 1000L / (int32_t)r_ohm;
}

void setup() {
  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH);          // bật LED
  Serial.begin(9600);
}

void loop() {
  uint16_t raw = analogRead(A0);   // 0..1023
  int32_t ua = led_current_ua(raw, VREF_MV, VPIN_MV, R_OHM);
  Serial.print("raw=");
  Serial.print(raw);
  Serial.print("  LED_mV=");
  Serial.print(adc_to_mv(raw, VREF_MV));
  Serial.print("  I_uA=");
  Serial.println(ua);
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống chương trình 08 ở trên.)</p>
<p><strong>Bạn sẽ thấy</strong>: LED ở chân 13 sáng liên tục (chân luôn ở mức cao). Serial Monitor in mỗi nửa giây một dòng dạng <code>raw=…  LED_mV=…  I_uA=…</code>. Kéo núm biến trở và quan sát: số <code>raw</code> chạy từ 0 tới 1023, và <em>mỗi dòng in ra luôn thoả</em> <code>I_uA = (5000 − LED_mV) × 1000 / 220</code> (phần nguyên). Khi núm ở giữa, raw gần 512, LED_mV khoảng 2502, I_uA khoảng 11354 (đây là bảng chương trình 08 phần D, số nguyên có thể lệch một đơn vị tuỳ vị trí núm). Khi núm tận cùng một phía, raw = 0 và I_uA = 22727 (một LED thật không thể có 0 V tại dòng đó; đây chỉ là biến trở đóng vai điện áp), tận cùng phía kia raw = 1023 và I_uA = 0. Mục đích của bài tập là kiểm hàm firmware với mọi giá trị đầu vào, đúng như người làm firmware kiểm thử trước khi nối mạch thật.</p>
<div class="out">== D. Potentiometer standing in for the LED voltage (what the sketch prints on Wokwi) ==
slider       raw       LED_mV     I_uA
0.00         0         0          22727
0.25         256       1251       17040
0.40         410       2004       13618
0.50         512       2502       11354
0.75         768       3754       5663
1.00         1023      5000       0</div>
<h4>D. Tinkercad Circuits (nếu bám lab trường)</h4>
<p><a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> có LED, điện trở và đồng hồ vạn năng trong danh mục linh kiện. Dựng mạch 5 V ⇒ 330 Ω ⇒ LED đỏ ⇒ đất rồi đo điện áp trên LED bằng đồng hồ vạn năng; thay LED đỏ bằng LED xanh dương (nếu có) và ghi hai số. So với bảng Vf ở bài 2.4 và bảng mục 6 để thấy "màu càng ngắn bước sóng, Vf càng cao". Mô hình của Tinkercad có thể cho Vf khác bảng; hãy ghi lại điều bạn thấy.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Yêu cầu: máy Mac hoặc Windows có Node 22 trở lên và trình biên dịch C (<code>cc</code> hoặc <code>gcc</code>; trên Mac chạy <code>xcode-select --install</code> một lần). Tạo một thư mục trống. <strong>Bước 1:</strong> lưu đoạn mã <code>pn.h</code> ở mục 1 thành tệp <code>pn.h</code>. <strong>Bước 2:</strong> lưu chương trình dưới đây thành <code>01-phan-cuc.c</code>. Hai tham số dòng lệnh tuỳ chọn là Na và Nd (<code>argc</code> là số tham số, <code>argv[1]</code> là tham số đầu; <code>atof</code> đổi chuỗi thành số thực):</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include "pn.h"

int main(int argc, char **argv) {
  // VÍ DỤ GIẢ ĐỊNH: Na = Nd = 1e16, T = 300 K, die 1 mm²; đổi Na, Nd bằng tham số dòng lệnh
  const double NA = argc &gt; 1 ? atof(argv[1]) : 1e16, ND = argc &gt; 2 ? atof(argv[2]) : 1e16, T = 300.0, AREA = 0.01;
  const double VBI = vbi(NA, ND, T), W0 = width(NA, ND, T, 0.0);
  printf("== A. Assumed example: Na=%.0e, Nd=%.0e, T=300 K -&gt; Vbi=%.3f V, W(0 V)=%.4f um ==&#92;n", NA, ND, VBI, W0 * 1e4);

  printf("&#92;n== B. Applied voltage V (V&gt;0 forward, V&lt;0 reverse) ==&#92;n");
  printf("%-7s %-11s %-9s %-13s %-13s %s&#92;n", "V", "barrier_eV", "W_um", "Emax_V/cm", "C_pF(1mm2)", "state");
  const double vs[] = {-10, -5, -2, -1, 0, 0.3, 0.5, 0.6, 0.7};
  for (int k = 0; k &lt; 9; k++) {
    double v = vs[k], bar = VBI - v;          // rào thế còn lại = Vbi - V
    double w = width(NA, ND, T, v);           // vùng nghèo mỏng đi khi V tăng
    double emax = 2.0 * bar / w;              // điện trường cực đại = 2*(Vbi-V)/W
    double cj = EPS_SI * AREA / w * 1e12;     // điện dung vùng nghèo, pF
    const char *st = v &lt; 0 ? "reverse: wider" : (v == 0 ? "equilibrium" : "forward: narrower");
    printf("%-7.1f %-11.3f %-9.4f %-13.3e %-13.1f %s&#92;n", v, bar, w * 1e4, emax, cj, st);
  }

  printf("&#92;n== C. Reverse voltage at which the peak field reaches a chosen value ==&#92;n");
  printf("(toy criterion: Ecrit = 3e5 V/cm, an order-of-magnitude textbook value, NOT a datasheet number)&#92;n");
  printf("%-10s %-14s&#92;n", "Na=Nd", "VR_at_Ecrit_V");
  const double nds[] = {1e15, 1e16, 1e17};
  for (int k = 0; k &lt; 3; k++) {
    // Emax = sqrt(2*q*Neff*(Vbi+VR)/eps), Neff = Na*Nd/(Na+Nd)
    double neff = nds[k] * nds[k] / (2.0 * nds[k]), ecrit = 3e5, vb = vbi(nds[k], nds[k], T);
    double vr = EPS_SI * ecrit * ecrit / (2.0 * Q * neff) - vb;
    printf("%-10.0e %-14.1f&#92;n", nds[k], vr);
  }
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-phan-cuc 01-phan-cuc.c -lm
./01-phan-cuc</code></pre>
<p>Bạn phải thấy đúng bảng ở mục 1 (Vbi = 0,735 V, vùng nghèo 0,4361 µm lúc nghỉ). <strong>Bước 3:</strong> thử pha nặng hơn (10<sup>17</sup> cả hai bên):</p>
<pre><code class="language-bash">./01-phan-cuc 1e17 1e17</code></pre>
<div class="out">== A. Assumed example: Na=1e+17, Nd=1e+17, T=300 K -&gt; Vbi=0.854 V, W(0 V)=0.1486 um ==
…
0.6     0.254       0.0811    6.271e+04     1277.5        forward: narrower</div>
<p>Pha nặng thì Vbi cao hơn (0,854 V) và vùng nghèo mỏng hơn nhiều (0,1486 µm), đúng bài 3.1. <strong>Bước 4:</strong> lưu chương trình tính điện áp thuận từ vật lý (chương trình 03) thành <code>03-vf-tu-vat-ly.c</code>, biên dịch và chạy mặc định, rồi đổi thời gian sống hạt thiểu số τ từ 1 µs xuống 0,1 µs. Trước khi chạy, dự đoán <em>độ giảm</em>: Vf mới = 0,665 − Vt·ln√10 = 0,635 V:</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include "pn.h"

// Dòng bão hoà ngược Is của tiếp giáp PN, mô hình "diode dài" của giáo trình
// Is = q·A·ni²·( Dn/(Ln·Na) + Dp/(Lp·Nd) ), với D = μ·Vt (Einstein), L = sqrt(D·τ)
double sat_current(double na, double nd, double area_cm2, double tau, double T) {
  double ni = ni_si(T);
  double dn = MUN * vt(T), dp = MUP * vt(T);     // hệ số khuếch tán, cm^2/s
  double ln = sqrt(dn * tau), lp = sqrt(dp * tau); // quãng khuếch tán, cm
  return Q * area_cm2 * ni * ni * (dn / (ln * na) + dp / (lp * nd));
}
// Điện áp thuận cần để có dòng i: Vf = Vt·ln(i/Is + 1)
double forward_v(double i, double is, double T) { return vt(T) * log(i / is + 1.0); }

int main(int argc, char **argv) {
  // VÍ DỤ GIẢ ĐỊNH: Na = Nd = 1e16, tau = 1 µs (thời gian sống hạt tải thiểu số), T = 300 K; tham số 1 đổi tau
  const double NA = 1e16, ND = 1e16, TAU = argc &gt; 1 ? atof(argv[1]) : 1e-6, T = 300.0;
  printf("== A. Assumed example: Na=Nd=1e16, tau=%.0e s, T=300 K, Vbi=%.3f V ==&#92;n", TAU, vbi(NA, ND, T));

  printf("&#92;n== B. Vf at 10 mA for different die areas ==&#92;n");
  printf("%-10s %-14s %-9s %-12s %s&#92;n", "area_mm2", "Is_A", "Vf_V", "Vbi-Vf_V", "barrier_left_in_kT");
  const double areas[] = {0.1, 1.0, 10.0, 100.0};
  for (int k = 0; k &lt; 4; k++) {
    double is = sat_current(NA, ND, areas[k] * 0.01, TAU, T);   // 1 mm^2 = 0.01 cm^2
    double vf = forward_v(10e-3, is, T);
    double left = vbi(NA, ND, T) - vf;
    printf("%-10.2f %-14.3e %-9.3f %-12.3f %.1f&#92;n", areas[k], is, vf, left, left / vt(T));
  }

  printf("&#92;n== C. Vf versus current, die 1 mm^2 ==&#92;n");
  printf("%-10s %s&#92;n", "I", "Vf_V");
  double is1 = sat_current(NA, ND, 0.01, TAU, T);
  const double cur[] = {1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1};
  const char *nm[] = {"1 uA", "10 uA", "100 uA", "1 mA", "10 mA", "100 mA"};
  for (int k = 0; k &lt; 6; k++) printf("%-10s %.3f&#92;n", nm[k], forward_v(cur[k], is1, T));

  printf("&#92;n== D. A material with a bigger band gap (same die, same current 10 mA) ==&#92;n");
  printf("Is scales like exp(-Eg/kT); the extra gap shifts Vf up by exactly dEg/q.&#92;n");
  printf("%-14s %-14s %s&#92;n", "extra_gap_eV", "Is_A", "Vf_V");
  const double extra[] = {0.0, 0.1, 0.3, 0.5};
  for (int k = 0; k &lt; 4; k++) {
    double is = is1 * exp(-extra[k] / vt(T));
    printf("%-14.1f %-14.3e %.3f&#92;n", extra[k], is, forward_v(10e-3, is, T));
  }
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 03-vf-tu-vat-ly 03-vf-tu-vat-ly.c -lm
./03-vf-tu-vat-ly
./03-vf-tu-vat-ly 1e-7</code></pre>
<div class="out">== A. Assumed example: Na=Nd=1e16, tau=1e-07 s, T=300 K, Vbi=0.735 V ==
…
area_mm2   Is_A           Vf_V      Vbi-Vf_V     barrier_left_in_kT
0.10       2.129e-14      0.695     0.040        1.6
1.00       2.129e-13      0.635     0.100        3.9
10.00      2.129e-12      0.576     0.159        6.2
100.00     2.129e-11      0.516     0.219        8.5</div>
<p>τ nhỏ hơn mười lần nên hạt thiểu số tái hợp nhanh hơn, quãng khuếch tán L giảm √10 lần, Is tăng √10 ≈ 3,16 lần (2,129 × 10<sup>-13</sup> so với 6,734 × 10<sup>-14</sup>), và Vf giảm Vt × ln(3,16) ≈ 29,7 mV (0,665 → 0,635 V ở die 1 mm²). Bạn dự đoán được con số trước khi chạy: đó là dấu hiệu bạn hiểu mô hình. <strong>Bước 5:</strong> lưu chương trình Node dưới đây thành <code>10-may-tinh-pin.mjs</code>. Nó dùng cùng mô hình pin mặt trời với chương trình 06 nhưng cho bạn tự đổi ba số từ dòng lệnh: dòng quang điện (mA), Is (A) và điện trở tải (Ω):</p>
<pre><code class="language-javascript">const VT = 0.02585;                                   // kT/q ở 300 K, V
const il = (Number(process.argv[2] ?? 30)) * 1e-3;    // dòng quang điện, A
const is = Number(process.argv[3] ?? 1e-12);          // dòng bão hoà ngược, A
const r = Number(process.argv[4] ?? 18);              // điện trở tải, ohm

const cellI = (v) =&gt; il - is * (Math.exp(v / VT) - 1);   // dòng ra của ô ở điện áp v
const voc = VT * Math.log(il / is + 1);                  // điện áp hở mạch

let best = { p: 0, v: 0, i: 0 };                          // quét tìm điểm công suất lớn nhất
for (let v = 0; v &lt;= voc; v += 0.001) {
  const i = cellI(v), p = v * i;
  if (p &gt; best.p) best = { p, v, i };
}
let lo = 0, hi = voc;                                      // giải v/r = cellI(v) bằng chia đôi
for (let k = 0; k &lt; 80; k++) { const m = (lo + hi) / 2; if (m / r &gt; cellI(m)) hi = m; else lo = m; }
const vl = (lo + hi) / 2;

console.log(&#96;IL=&#36;{il * 1e3} mA, Is=&#36;{is} A, R=&#36;{r} ohm&#96;);
console.log(&#96;Isc=&#36;{(cellI(0) * 1e3).toFixed(1)} mA  Voc=&#36;{voc.toFixed(3)} V&#96;);
console.log(&#96;MPP: V=&#36;{best.v.toFixed(3)} V  I=&#36;{(best.i * 1e3).toFixed(2)} mA  P=&#36;{(best.p * 1e3).toFixed(2)} mW  FF=&#36;{(best.p / (voc * il)).toFixed(2)}&#96;);
console.log(&#96;With R=&#36;{r} ohm: V=&#36;{vl.toFixed(3)} V  I=&#36;{(vl / r * 1e3).toFixed(2)} mA  P=&#36;{(vl * vl / r * 1e3).toFixed(2)} mW&#96;);</code></pre>
<pre><code class="language-bash">node 10-may-tinh-pin.mjs</code></pre>
<div class="out">IL=30 mA, Is=1e-12 A, R=18 ohm
Isc=30.0 mA  Voc=0.624 V
MPP: V=0.544 V  I=28.62 mA  P=15.57 mW  FF=0.83
With R=18 ohm: V=0.527 V  I=29.28 mA  P=15.43 mW</div>
<p>Số khớp chương trình C: Isc 30,0 mA, Voc 0,624 V, MPP 0,544 V và 15,57 mW, hệ số lấp đầy 0,83; với R = 18 Ω ô cho 0,527 V và 29,28 mA. Dùng hai ngôn ngữ cho cùng một phép tính là cách kiểm chéo quen thuộc trong phát triển phần mềm nhúng. <strong>Bước 6:</strong> thử ánh sáng trong nhà: dòng quang điện 5 mA, Is lớn hơn (10<sup>-10</sup> A), tải 100 Ω:</p>
<pre><code class="language-bash">node 10-may-tinh-pin.mjs 5 1e-10 100</code></pre>
<div class="out">IL=5 mA, Is=1e-10 A, R=100 ohm
Isc=5.0 mA  Voc=0.458 V
MPP: V=0.387 V  I=4.68 mA  P=1.81 mW  FF=0.79
With R=100 ohm: V=0.413 V  I=4.13 mA  P=1.71 mW</div>
<p>Dòng nhỏ đi sáu lần, Voc rơi xuống 0,458 V và công suất lớn nhất chỉ 1,81 mW: một tấm trong nhà chạy được cảm biến tiết kiệm điện chứ không chạy được động cơ. (Các tham số là ví dụ giả định, không phải một tấm cụ thể.)</p>

<h3>Ở công ty làm thế nào</h3>
<p>Bạn không chế tạo tiếp giáp PN khi làm firmware hay IoT, nhưng sống với hệ quả của nó hằng ngày. Quy trình thật ở công ty phần cứng/IoT:</p>
<ul>
<li><strong>Review sơ đồ nguyên lý có danh sách kiểm.</strong> Mỗi LED có điện trở tính theo trường hợp xấu nhất (nguồn cao, Vf thấp, nhiệt độ cao); mỗi đường nguồn vào có bảo vệ cắm ngược (diode hoặc mạch tương đương); mỗi dây đi ra ngoài thiết bị có linh kiện chống xung và tĩnh điện (loại diode chuyên dụng cho việc đó). Người review hỏi: "chiều diode đúng chưa, điện áp ngược tối đa của nó có đủ chưa?"</li>
<li><strong>Đọc datasheet của diode/LED đúng chỗ.</strong> Vf theo If và theo nhiệt độ, điện áp ngược tối đa (VR hoặc VRRM), dòng rò ở nhiệt độ cao, điện dung tiếp giáp. LED cùng lô vẫn lệch nhau về Vf và độ sáng nên nhà sản xuất chia lô (bin) theo màu và độ sáng; thiết kế không dựa vào một con số đơn lẻ (bài 2.5).</li>
<li><strong>Thiết bị năng lượng mặt trời nhỏ.</strong> Chọn diode chặn Schottky hoặc mạch sạc/MPPT chuyên dụng, thử ngoài nắng và trong nhà, đo đường dòng–áp với tải thay đổi, đo công suất lúc ánh sáng yếu vì đó mới là điều kiện thiết bị sống. Dải nhiệt rộng đòi hỏi thử trong buồng nhiệt.</li>
<li><strong>Kiểm thử firmware tách khỏi phần cứng.</strong> Logic như hàm ước tính dòng ở mục 8 được viết thành hàm C thuần, chạy kiểm thử đơn vị trên máy tính với nhiều giá trị đầu vào (kể cả biên 0 và 1023) trước khi nạp lên board. Trên chip AVR không có phần cứng số thực, nên mã chạy lâu dài dùng số nguyên và tránh tràn (ép kiểu 32 bit trước khi nhân).</li>
<li><strong>Điện áp chân vi điều khiển không phải 5 V lý tưởng.</strong> Mọi phép tính dòng LED trong firmware ghi rõ giả định (điện áp chân, Vref); tài liệu thiết kế ghi chú "dựa trên VOH tối thiểu ở dòng X của datasheet".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao diode chỉ dẫn một chiều?"</strong> — Tiếp giáp PN có vùng nghèo với con đê điện thế Vbi. Phân cực thuận hạ đê và làm vùng nghèo mỏng đi: hạt tải đa số vượt đê, dòng tăng theo hàm mũ. Phân cực ngược nâng đê, vùng nghèo dày ra: chỉ còn dòng rò rất nhỏ của hạt thiểu số.</li>
<li><strong>"Điện áp 0,7 V của diode silic từ đâu? Vì sao đổi theo nhiệt độ và vật liệu?"</strong> — Vf = Vt × ln(I/Is). Is cực nhỏ (tỉ lệ với ni², hạt thiểu số rất hiếm) nên cần cỡ 0,6–0,7 V để dòng đạt mA; khe cấm lớn hơn thì Is nhỏ hơn nên Vf cao hơn (LED xanh dương hơn LED đỏ); nóng lên thì ni tăng, Is tăng, Vf giảm cỡ 2 mV mỗi độ. Nó không phải ngưỡng cứng.</li>
<li><strong>"Pin mặt trời hoạt động thế nào và vì sao thường cần diode?"</strong> — Photon có năng lượng đủ lớn tạo cặp electron–lỗ trống; điện trường vùng nghèo tách chúng sinh dòng quang điện IL. Mô hình là nguồn dòng IL song song một diode. Diode rẽ ngăn một ô bị che kéo cả chuỗi xuống; diode chặn ngăn pin xả ngược qua tấm ban đêm.</li>
<li><strong>"Vì sao LED không làm từ silic?"</strong> — Silic có khe cấm gián tiếp: tái hợp electron–lỗ trống phần lớn ra nhiệt chứ không ra photon. LED dùng vật liệu khe cấm trực tiếp như GaAs, GaN và hợp kim; màu do khe cấm quyết định.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Bài trước <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">3.1 Silic, pha tạp</a> cho vùng nghèo; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">2.4 Diode và LED</a> cho điện trở hạn dòng; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">2.3</a> cho diode dập xung; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">2.5 Đọc datasheet</a> cho cách đọc đồ thị Vf.</li>
<li>Bài kế tiếp <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3 Transistor BJT</a> ghép hai tiếp giáp PN thành công tắc điều khiển bằng dòng nhỏ; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4 MOSFET</a> dùng điện trường thay vì dòng.</li>
<li>Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">7.1 GPIO về mặt điện</a> nói giới hạn dòng chân; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">7.5 Chế độ ngủ</a> nói dòng ngủ và dòng rò; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">8.1 ADC chuyên sâu</a> nói bậc lượng tử hoá bạn thấy ở mục 8; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3 Mặt nạ bit</a> nói rõ <code>|=</code> và <code>&lt;&lt;</code>.</li>
<li>Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">4.3 Mô phỏng trước khi lắp</a> dạy dùng Falstad, Tinkercad, Wokwi cẩn thận, kể cả những giới hạn của mô phỏng.</li>
<li>Khoá <a href="/courses/mathematics-for-engineering">MAE101 Toán cho kỹ thuật</a> hỗ trợ hàm mũ và logarit dùng trong bài; khoá <a href="/courses/programming-fundamentals">PRF192 Nhập môn lập trình C</a> hỗ trợ cú pháp C; khoá <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> hỗ trợ cách nghĩ "con số này dựa trên giả định nào".</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm các bước 1–3 ở "Chạy thử từng bước". Chạy <code>./01-phan-cuc 1e17 1e17</code> và ghi bề rộng vùng nghèo khi nghỉ (0 V) và khi phân cực thuận 0,6 V.</li>
<li>Chạy <code>./03-vf-tu-vat-ly 1e-7</code>. <em>Trước khi chạy</em>, dự đoán Vf mới của die 1 mm² ở 10 mA. Vt × ln(√10) = 29,7 mV chỉ là <em>độ giảm</em>, không phải Vf: Vf mới = 0,665 − Vt·ln√10 = 0,665 − 0,0297 = 0,635 V (0,665 V là kết quả mặc định với τ = 1 µs). Rồi so với kết quả.</li>
<li>Chạy <code>node 10-may-tinh-pin.mjs 5 1e-10 100</code>, ghi Voc, điểm công suất lớn nhất và công suất khi tải 100 Ω; so với bản dòng 30 mA mặc định.</li>
<li>Trên Falstad dựng mạch pin mặt trời (nguồn dòng + diode + điện trở) ở mục 🔌 B; thử điện trở 1 Ω, 10 Ω, 100 Ω, 1 kΩ và ghi điện áp, dòng của từng trường hợp.</li>
<li>Trên Wokwi chạy sketch ở mục 🔌 C, kéo biến trở và chọn ba vị trí; với mỗi vị trí kiểm lại bằng tay công thức <code>I_uA = (5000 − LED_mV) × 1000 / 220</code>.</li>
</ol><p><strong>Đạt khi:</strong> (a) bước 1: vùng nghèo lúc nghỉ 0,1486 µm và ở 0,6 V là 0,0811 µm; (b) bước 2: Vf = 0,635 V (die 1 mm², 10 mA) khớp dự đoán; (c) bước 3: Voc = 0,458 V, MPP 0,387 V/4,68 mA/1,81 mW, và tải 100 Ω cho 0,413 V/4,13 mA/1,71 mW; (d) Falstad: với 1 Ω gần cả 30 mA chạy qua tải, với 1 kΩ điện áp đứng ở mức điện áp thuận của diode (dưới khoảng một vôn) chứ không lên tới 30 V; (e) Wokwi: ba dòng bạn chọn đều thoả công thức (phần nguyên).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Phân cực thuận / ngược (forward / reverse bias)</span><span class="v">Đặt điện áp ngoài hạ (thuận, p nối cực dương) hoặc nâng (ngược) con đê Vbi của tiếp giáp PN.</span></div>
<div class="kv"><span class="k">Điện áp nhiệt (thermal voltage, Vt)</span><span class="v">Vt = kT/q, khoảng 25,85 mV ở 300 K; mỗi Vt thuận nhân dòng với e.</span></div>
<div class="kv"><span class="k">Dòng bão hoà ngược (saturation current, Is)</span><span class="v">Dòng rò cực nhỏ của diode ở chiều ngược; quyết định điện áp thuận cần để có dòng cho trước.</span></div>
<div class="kv"><span class="k">Điện áp thuận (forward voltage, Vf)</span><span class="v">Điện áp trên diode lúc dẫn dòng cho trước; Vf = Vt × ln(I/Is + 1), đổi theo vật liệu, dòng, nhiệt độ.</span></div>
<div class="kv"><span class="k">Đánh thủng (breakdown)</span><span class="v">Dòng ngược tăng vọt khi điện trường trong vùng nghèo quá lớn (thác lũ hoặc Zener).</span></div>
<div class="kv"><span class="k">Tái hợp / photon (recombination / photon)</span><span class="v">Electron rơi xuống lấp lỗ trống, nhả năng lượng bằng khe cấm; ở vật liệu phù hợp là một photon (hạt ánh sáng) E = h × c / λ.</span></div>
<div class="kv"><span class="k">Dòng quang điện (photocurrent, IL)</span><span class="v">Dòng do ánh sáng tạo cặp electron–lỗ trống rồi điện trường vùng nghèo tách ra; tỉ lệ với cường độ sáng.</span></div>
<div class="kv"><span class="k">Isc, Voc, MPP (short-circuit current, open-circuit voltage, maximum power point)</span><span class="v">Dòng ngắn mạch, điện áp hở mạch của pin mặt trời, và điểm làm việc cho công suất lớn nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Điện áp ngoài rơi gần hết lên vùng nghèo và đổi chiều cao con đê từ Vbi thành Vbi − V: thuận thì đê thấp, vùng nghèo mỏng; ngược thì đê cao, vùng nghèo dày.</li>
<li>Số hạt vượt đê tăng theo hàm mũ khi đê hạ, nên I = Is × (exp(V/Vt) − 1): mỗi 25,85 mV dòng nhân e, mỗi 59,5 mV nhân 10 (ở 300 K); chiều ngược chỉ còn −Is.</li>
<li>Điện áp thuận Vf = Vt × ln(I/Is + 1) tính được từ vật lý (ví dụ 0,665 V ở 10 mA cho die 1 mm²); đó là quy ước chứ không phải ngưỡng cứng, và nó bám theo khe cấm của vật liệu.</li>
<li>Nóng lên thì Is tăng nhanh, Vf giảm cỡ 2 mV mỗi độ, dòng rò ngược tăng vọt, và hai diode song song không điện trở có thể mất kiểm soát nhiệt.</li>
<li>LED là tiếp giáp PN vật liệu khe cấm trực tiếp: tái hợp cho photon có năng lượng gần khe cấm, màu do khe cấm quyết định, độ sáng tỉ lệ với dòng, phần điện còn lại thành nhiệt.</li>
<li>Pin mặt trời là tiếp giáp PN được chiếu sáng: mô hình I = IL − Is(exp(V/Vt) − 1); Isc theo ánh sáng, Voc gần như hằng số; diode rẽ chống che bóng, diode chặn chống xả ngược ban đêm; mọi số đo từ ADC chỉ đúng theo các giả định đưa vào.</li>
</ul>

<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Diode thật, ký hiệu và các loại (chỉnh lưu, Schottky, Zener) để nối với phần vật lý của bài này.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Light-Emitting Diodes (LEDs)</span><span class="lc-sub">LED thật: màu, điện áp thuận, cách chọn điện trở và đọc thông số.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng diode, LED và mạch "pin mặt trời" của bài này, thấy dòng chạy ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://www.nobelprize.org/prizes/physics/2014/press-release/" target="_blank" rel="noopener">
  <span class="lc-ico">🏅</span>
  <span class="lc-body"><span class="lc-title">Nobel Prize in Physics 2014 — press release</span><span class="lc-sub">Vì sao LED xanh dương hiệu suất cao khó và quan trọng đến mức được trao Nobel.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — The BJT transistor as a switch|||3.3 — Transistor BJT làm công tắc",
      slug: "emb-3-3-bjt-cong-tac",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu NPN/PNP, vì sao dòng nền nhỏ điều khiển dòng góp lớn, tính điện trở nền và bão hoà bằng chương trình C/Node chạy thật, rồi thử trên Falstad, Wokwi và Tinkercad mà không cần phần cứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · The BJT transistor as a switch</span>
<h2>A BJT is a switch in which a small current into the base controls a large current into the collector: driven hard (saturated) it is almost a wire, with no base current it is almost an open circuit — and the base resistor decides whether it closes fully or only "cracks the door open" and heats up</h2>
<p class="lead">A microcontroller pin can supply only a few tens of mA, while relays, buzzers and LED strips need more. This lesson teaches the cheapest bridge between those two worlds: the bipolar junction transistor (BJT). You will learn how NPN and PNP differ, why a small base current can control a large collector current, how to calculate the base resistor (with programs that really ran), what "saturation" means and why a half-open switch gets hot, and then you will try it on Falstad and Wokwi with no hardware at all.</p>

<h3>0. Why we need it: a microcontroller pin cannot "pull" the load</h3>
<p><strong>Everyday picture.</strong> Think of a big water pipe with a huge, heavy valve. You are not strong enough to turn it. But next to it there is a small, light tap: open the small tap, a little water flows into a control chamber and lifts the big valve, and the water in the big pipe pours out. <em>A small flow at the small tap controls a large flow in the big pipe</em> — a BJT does exactly that with electrons. The microcontroller pin is the weak hand; the transistor is the valve.</p>
<p>Real examples around you:</p>
<ul>
<li><strong>The IOT102 lab at school:</strong> in the components lesson you met the line "Transistor (e.g. 2N2222) — a switch controlled by a tiny current, lets a 20 mA pin control a 500 mA load" (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Already learned in IOT102 lesson 3.2</a>) and the 20 mA-per-pin limit (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">lesson 3.3</a>). This lesson is what is "inside" that line.</li>
<li><strong>Team project:</strong> your team builds a plant-watering system: a relay switches a small pump. The 5 V/70 Ω relay coil (lesson 2.3) needs 71.4 mA — 3.6 times the 20 mA recommended for one UNO pin. Wiring it directly is wrong; going through a transistor is right.</li>
<li><strong>Devices at home:</strong> inside the 1–2 channel relay modules you can buy, in buzzers, in many LED lamp drivers… there is always a small transistor sitting between the control circuit and the load. You will recognise it after this lesson.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Microcontroller pin</span><span class="lz-d">Gives a high/low level, weak current (a few mA).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Base resistor Rb</span><span class="lz-d">Limits the current into the base (this lesson calculates it).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">NPN transistor</span><span class="lz-d">Small base current ⇒ lets a large collector current flow.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Load (relay, buzzer, LED)</span><span class="lz-d">Takes its current from a separate supply, not from the microcontroller pin.</span></div>
</div>
<p><strong>"What if…?"</strong> If you connect the relay coil straight to a UNO pin: the pin must supply 71.4 mA while the absolute maximum is only 40 mA (ATmega328P datasheet, Absolute Maximum Ratings). The pin can be damaged for good, or work for a while and then misbehave. This is the classic mistake when you borrow a KIT from the library and "just wire it quickly".</p>
<div class="callout danger"><strong>Electrical safety — read this before doing anything.</strong> This whole lesson uses only 5 V and 3.3 V circuits. <strong>Do not touch 220 V mains</strong> without a qualified person supervising you directly; to switch a 220 V load use a ready-made isolated relay module (and only simulate it if nobody is supervising). Never connect a motor or relay coil straight to a microcontroller pin. If you have a LiPo battery: do not short it, puncture it, or charge it with an unsuitable circuit. Static electricity (ESD) can destroy components: touch a grounded metal object before handling chips or transistors.</div>

<h3>1. Construction: a three-layer sandwich, in two kinds, NPN and PNP</h3>
<p>In lesson 3.1 you met n-type silicon (extra electrons) and p-type silicon (extra holes); in lesson 3.2 you saw one PN junction behave like a diode (forward bias lets current through, reverse bias blocks it). A BJT (<em>Bipolar Junction Transistor</em>) is <strong>two PN junctions back to back</strong>, forming three layers:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Collector C</span><span class="lz-v">n layer, collects the electrons; usually larger so it can shed heat.</span></div>
<div class="lz-layer"><span class="lz-k">Base B</span><span class="lz-v">p layer, VERY thin and lightly doped — the "control gate".</span></div>
<div class="lz-layer"><span class="lz-k">Emitter E</span><span class="lz-v">n layer, very heavily doped — the "source" that emits electrons.</span></div>
</div>
<h4>The low-side switch wired up — four connections to get right</h4>
<p>Read the circuit as a chain of numbered connections (the picture, if shown, is the same circuit; the text is complete without it):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">MCU pin ⇒ Rb ⇒ base B</div><div class="lz-nsub">The control side: the pin's high level pushes a small current through Rb into the base. (Optional: 10 kΩ from base to GND, the pull-down.)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Load Vcc ⇒ load ⇒ collector C</div><div class="lz-nsub">The power side: the load hangs between the load rail (for example +5 V) and the collector, so the transistor sits BELOW the load ("low side").</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Emitter E ⇒ GND</div><div class="lz-nsub">The emitter goes to ground, and this GND must be the SAME ground as the microcontroller's GND (join the two grounds).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Flyback diode across the coil</div><div class="lz-nsub">For a relay/motor/solenoid: diode in parallel with the coil, reverse-biased in normal operation — cathode (stripe) to the +Vcc side, anode to the collector side — so the turn-off spike has a path (lesson 2.3).</div></div></div>
</div>
<div class="callout ok"><strong>Example — ESP32 driving a 5 V relay.</strong> "Vpin" is the HIGH level of the microcontroller pin: 3.3 V on an ESP32, 5 V on an UNO. "Vcc of the load" is a different thing — the rail that powers the relay coil, for example the 5 V from USB or a supply. They are two separate sources: the ESP32 GPIO ⇒ Rb (330 Ω for Vpin = 3.3 V) ⇒ base; the relay coil's other end ⇒ the 5 V rail; the emitter ⇒ GND; and the ESP32's GND is tied to the 5 V supply's GND. Without that shared ground the base current has no return path and the circuit does nothing.</div>
<p>The figure above is an <strong>NPN</strong> transistor (n–p–n): from top to bottom, collector (n), base (p), emitter (n). A <strong>PNP</strong> swaps everything: collector (p), base (n), emitter (p).</p>
<p>The illustration above (if present) shows the cross-section: a very thin base layer sandwiched between the other two. If the picture is missing it does not matter — the layer diagram says it all: <em>thin base, heavily doped emitter, wide collector</em>.</p>
<table>
<thead><tr><th></th><th>NPN</th><th>PNP</th></tr></thead>
<tbody>
<tr><td>Construction</td><td>n–p–n (p-type base)</td><td>p–n–p (n-type base)</td></tr>
<tr><td>Condition to conduct (turn on)</td><td>Base about 0.6–0.7 V above the emitter (Vbe &gt; ~0.6 V)</td><td>Emitter about 0.6–0.7 V above the base (Veb &gt; ~0.6 V)</td></tr>
<tr><td>Current direction (convention)</td><td>Flows in through B and C, out through E</td><td>Flows in through E, out through B and C</td></tr>
<tr><td>Arrow in the symbol</td><td>On the emitter, pointing OUT (away from the base)</td><td>On the emitter, pointing IN (toward the base)</td></tr>
<tr><td>Where it is used as a switch</td><td>Low side: the load sits between supply and collector, emitter to ground</td><td>High side: emitter to the supply, the load sits after the collector</td></tr>
<tr><td>Common parts (small-signal family)</td><td>2N3904, BC547, 2N2222</td><td>2N3906, BC557, 2N2907</td></tr>
</tbody>
</table>
<p><strong>Arrow memory aid:</strong> NPN = "<em>N</em>ot <em>P</em>ointing i<em>N</em>" (the arrow does not point in); PNP = the arrow points in. Look at the symbol in a schematic: the arrow is always on the emitter and shows the conventional current direction through the emitter.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the pin order is not the same across part numbers.</strong> The same TO-92 package (a black half-cylinder with three legs) is usually C–B–E for a BC547 but usually E–B–C for a 2N3904 (viewed from the flat face, left to right). Swapping C and E makes the circuit misbehave and may heat the part. <strong>How to avoid it:</strong> always open the datasheet of the exact part and maker you hold (lesson 2.5) and match the pin picture; in a simulator, follow the software's pin labels.</p></div>
<p>A short piece of history: the first transistor (a point-contact type) appeared at Bell Labs in December 1947 — Bardeen and Brattain (with Shockley leading the group), and all three received the 1956 Nobel Prize in Physics. The "sandwich" type this lesson covers is a later variant, whose theory Shockley proposed; it became the common bipolar transistor we use.</p>

<h3>2. Inside: why a small base current controls a large collector current</h3>
<p>Imagine an NPN with the emitter on ground, the collector connected to a positive supply through a load, and a small positive voltage applied to the base. Step by step:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The base–emitter junction is forward biased</div><div class="lz-nsub">When Vbe exceeds about 0.6 V, the "levee" of the PN junction (lesson 3.2) drops: the heavily doped emitter injects a large stream of electrons into the base.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The base layer is very thin</div><div class="lz-nsub">Electrons in the base are minority carriers there. Because the base is thin, most of them diffuse to the far edge before they have time to recombine with holes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The base–collector junction is reverse biased</div><div class="lz-nsub">The collector is at a higher voltage, so the depletion region there has a strong electric field that sweeps the electrons into the collector.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A small fraction recombines in the base</div><div class="lz-nsub">The electrons "lost" to recombination in the base are the base current Ib — very small compared with the current reaching the collector.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Current gain β (hFE)</div><div class="lz-nsub">In the active region: Ic ≈ β × Ib and Ie = Ib + Ic. β is typically tens to a few hundred, depending on the part, the current and the temperature.</div></div></div>
</div>
<p>Two things to remember. One: it "amplifies" proportionally <em>only</em> in the active region; as a switch we want it to leave that region (section 4). Two: β is not a constant — two 2N3904s from the same batch can differ several times over, and β changes with current and temperature. A good switch circuit therefore <strong>does not depend on the value of β</strong> (section 5).</p>
<p>One subtle point: in physics, what directly controls the collector current is the voltage Vbe (lesson 3.2: the current of a PN junction grows exponentially with voltage). Saying "base current controls collector current" is a convenient design shorthand, because we usually force the base current with a resistor. The next section computes it.</p>

<h3>3. The base–emitter junction is a diode: Ic grows exponentially with Vbe</h3>
<p>From lesson 3.2: the current through a PN junction follows <code>I = Is × (exp(V/Vt) − 1)</code>, with Vt = kT/q ≈ 25.85 mV at 300 K. The simplified Ebers–Moll model for a BJT uses the same formula for the collector current: <code>Ic = Is × (exp(Vbe/Vt) − 1)</code>. Program 01 tries it with an <em>assumed</em> Is = 1e-14 A (the order of magnitude of a small-signal transistor; every part differs).</p>
<pre><code class="language-c">// simplified Ebers-Moll model: Ic = Is * (exp(Vbe/Vt) - 1)
double ic_from_vbe(double vbe, double is, double vt) {
  return is * (exp(vbe / vt) - 1.0);
}
// the inverse: what Vbe gives collector current ic
double vbe_from_ic(double ic, double is, double vt) {
  return vt * log(ic / is + 1.0);
}</code></pre>
<p>Running the program (the build commands are in "Step-by-step run") gives:</p>
<div class="out">== A. Ic from Vbe (assumed Is = 1e-14 A, T = 300 K, Vt = 25.85 mV) ==
Vbe_V    Ic_mA          x_vs_previous
0.50     0.0025         -
0.55     0.0174         6.9
0.60     0.1201         6.9
0.65     0.8308         6.9
0.70     5.7475         6.9
0.75     39.7599        6.9
one decade of Ic needs +59.5 mV of Vbe  (Vt*ln10)

== B. Vbe needed for a given Ic (same assumed Is) ==
Ic_mA      Vbe_V
0.01       0.536
0.10       0.595
1.00       0.655
10.00      0.714
100.00     0.774
500.00     0.815
-&gt; Vbe moves only ~0.05-0.06 V per 10x of current: '0.7 V' is a good first guess</div>
<p><strong>Reading the result.</strong> Each time Vbe rises by 0.05 V the collector current is multiplied by about 6.9; to multiply the current by 10 you add about 59.5 mV. Conversely, for the current to go from 0.01 mA to 500 mA (50 000 times more) Vbe only moves from 0.536 V to 0.815 V. That is why we say "Vbe ≈ 0.7 V" — a good estimate for design (with this assumption: 1 mA gives 0.655 V, 10 mA gives 0.714 V), not a physical constant. The practical consequence: <strong>never apply 3.3 V or 5 V straight to the base</strong>. A difference of a few tens of mV already multiplies the current several times; with no resistor the base current becomes large enough to destroy the transistor or the microcontroller pin.</p>
<div class="callout ok"><strong>Tip.</strong> As temperature rises, for the same current Vbe falls by a few mV per degree C (like the diode's Vf in lesson 3.2). That is why a circuit that forces a <em>voltage</em> straight onto the base easily falls into a loop: hotter ⇒ Vbe falls ⇒ current rises ⇒ hotter still (thermal runaway); forcing the current through a series resistor is far more stable.</div>

<h3>4. The three operating regions and "saturation": why a switch must close fully</h3>
<table>
<thead><tr><th>Region</th><th>Condition</th><th>Vce (collector–emitter)</th><th>Collector current</th><th>Used for</th></tr></thead>
<tbody>
<tr><td>Cutoff</td><td>Vbe below about 0.5 V, Ib ≈ 0</td><td>Almost the supply voltage</td><td>Almost 0</td><td>Switch: OFF</td></tr>
<tr><td>Active</td><td>Moderate Ib, base–emitter forward, base–collector reverse</td><td>In between</td><td>Ic ≈ β × Ib</td><td>Amplifier</td></tr>
<tr><td>Saturation</td><td>Plenty of excess Ib; both junctions forward biased</td><td>Very small, a few tenths of a volt (look up Vce(sat) in the datasheet)</td><td>Limited by the LOAD, not by β</td><td>Switch: ON</td></tr>
</tbody>
</table>
<p>"Saturation" means: if you push more base current, the collector current <em>does not rise any further</em>, because the load itself limits it. A 5 V/70 Ω relay load allows at most (5 − Vce(sat)) / 70 Ω, however much more the transistor "wants". Program 02 sweeps the base current and shows the three regions with <em>assumed</em> β = 100, Vce(sat) = 0.2 V, Vcc = 5 V and a 70 Ω load.</p>
<pre><code class="language-c">typedef struct { double vce, ic, p_q; const char *region; } Point;

// An idealised NPN as a low-side switch:
// wanted Ic = beta * Ib; the load only allows (Vcc - Vce_sat) / Rc
Point solve(double vcc, double rc, double beta, double vce_sat, double ib) {
  Point p;
  double ic_load_max = (vcc - vce_sat) / rc;
  double ic_wanted = beta * ib;
  if (ib &lt;= 0) { p.ic = 0; p.region = "cutoff"; }
  else if (ic_wanted &lt; ic_load_max) { p.ic = ic_wanted; p.region = "active"; }
  else { p.ic = ic_load_max; p.region = "saturation"; }
  p.vce = vcc - p.ic * rc;
  p.p_q = p.vce * p.ic;
  return p;
}</code></pre>
<div class="out">== Low-side NPN: Vcc=5.0 V, Rc=70 ohm (relay coil), beta=100, Vce_sat=0.2 V (assumed) ==
Ic_max set by the load = 68.6 mA -&gt; saturation starts at Ib = 0.686 mA
Ib_mA    Ic_mA      Vce_V    P_Q_mW     ratio      region
0.00     0.00       5.00     0.0        -          cutoff
0.10     10.00      4.30     43.0       100.0      active
0.30     30.00      2.90     87.0       100.0      active
0.50     50.00      1.50     75.0       100.0      active
0.68     68.00      0.24     16.3       100.0      active
0.70     68.57      0.20     13.7       98.0       saturation
1.00     68.57      0.20     13.7       68.6       saturation
3.00     68.57      0.20     13.7       22.9       saturation
7.14     68.57      0.20     13.7       9.6        saturation
10.00    68.57      0.20     13.7       6.9        saturation

Max power in the transistor: 89.3 mW at Ib = 0.357 mA (Vcc^2/(4Rc) = 89.3 mW)
Fully on (Ib = 7.14 mA): P_Q = 13.7 mW, i.e. 7x cooler than half-on</div>
<p><strong>Reading the result.</strong> The <code>ratio</code> column is Ic/Ib. In the active region it equals exactly β = 100. Once saturated it drops to 98, 68.6, 22.9, 9.6, 6.9 — the extra base current is "wasted". The <code>P_Q_mW</code> column is the heat dissipated in the transistor itself (Vce × Ic): half-open at Ib = 0.3 mA the transistor dissipates 87 mW; fully saturated only 13.7 mW. A fine sweep shows the hottest point is 89.3 mW, exactly Vcc²/(4Rc) at Vce = Vcc/2 — and full saturation runs about 7 times cooler. That is why a switch must <strong>be fully on or fully off, never in between</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cutoff</span><span class="lz-t">Ib = 0</span><span class="lz-d">No base current ⇒ Ic ≈ 0, Vce ≈ supply. Almost no heat.</span></div>
<div class="lz-step"><span class="lz-k">In between</span><span class="lz-t">Small Ib</span><span class="lz-d">Ic = β × Ib, Vce in the middle ⇒ the most heat. Do not stay here.</span></div>
<div class="lz-step"><span class="lz-k">Saturation</span><span class="lz-t">Excess Ib</span><span class="lz-d">The load sets Ic, Vce is only a few tenths of a volt ⇒ cool.</span></div>
</div>
<p>One detail from inside the device: in saturation the base region is "flooded" with extra electrons and holes. At turn-off it takes some time to clear them out, so a deeply saturated transistor <em>turns off a little more slowly</em> than it turns on. For a relay or buzzer this is negligible; for very fast signals (tens of kHz and up) it matters — one reason people move to MOSFETs in lesson 3.4.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it works" is not "it is saturated".</strong> A transistor with too large a base resistor can still make an LED glow dimly or a relay "growl" — it is in the active region, hotter and not fully closed. <strong>How to avoid it:</strong> measure Vce when on: only a few tenths of a volt (in a simulator or with a multimeter) means saturation; 1–2 V means the base is starved of current.</p></div>

<h3>5. Calculating the base resistor Rb step by step</h3>
<p>Goal: choose Rb so that even if the real β of the part in your hand is lower than the book says, it still saturates. The practical rule of thumb: <strong>force β = 10</strong> ("forced beta"), i.e. supply a base current equal to 1/10 of the collector current (lesson 2.3 already used this rule). Most small-signal transistors have a real β far above 10, so there is headroom.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Load current Ic</span><span class="lz-d">From the load datasheet or V/R: 5 V/70 Ω relay ⇒ 71.4 mA.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Base current Ib = Ic / 10</span><span class="lz-d">For 71.4 mA ⇒ 7.14 mA.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rb = (Vpin − 0.7) / Ib</span><span class="lz-d">Vpin is the pin's high level (5 V or 3.3 V).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Round DOWN to E12</span><span class="lz-d">A smaller value gives slightly more base current, which is safe (the E12 series is in lesson 2.1).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check the pin current</span><span class="lz-d">The real Ib must not exceed the pin limit (the limit of YOUR chip: UNO 20 mA; many 3.3 V chips only 4–12 mA).</span></div>
</div>
<pre><code class="language-c">// E12 series (lesson 2.1): pick the largest E12 value that does NOT exceed r
double e12_floor(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double dec = pow(10.0, floor(log10(r)));
  double best = e12[0] * dec;
  for (int n = 0; n &lt; 12; n++)
    if (e12[n] * dec &lt;= r * 1.0000001) best = e12[n] * dec;
  return best;
}

// round DOWN so the base current is a bit more, never less
double base_resistor(double vpin, double vbe, double ic, double forced_beta) {
  double ib = ic / forced_beta;
  return e12_floor((vpin - vbe) / ib);
}</code></pre>
<p>Program 03 applies that function to three loads with a 5 V and a 3.3 V pin, checks the forced ratio, tests how low the real β can go and still saturate, and shows what happens when Rb is too large.</p>
<div class="out">== Rb for forced beta = 10, Vbe = 0.7 V ==
load                   Vpin   Ib_mA    Rb_calc   Rb_E12   Ib_real   Ic/Ib_real Ib&lt;=pin limit?
buzzer 30 mA           5.0    3.00     1433      1200     3.58      8.4        yes (UNO 20 mA)
buzzer 30 mA           3.3    3.00     867       820      3.17      9.5        yes (&lt;=12 mA)
relay coil 5V/70ohm    5.0    7.14     602       560      7.68      9.3        yes (UNO 20 mA)
relay coil 5V/70ohm    3.3    7.14     364       330      7.88      9.1        yes (&lt;=12 mA)
LED bar 150 mA         5.0    15.00    287       270      15.93     9.4        yes (UNO 20 mA)
LED bar 150 mA         3.3    15.00    173       150      17.33     8.7        NO

== Why 'forced beta = 10': the real hFE is not a constant ==
Ic wanted = 71.4 mA, Ib supplied = 7.88 mA
hFE      Ib_needed_mA     margin_x       saturated?
300      0.238            33.1           yes
100      0.714            11.0           yes
50       1.429            5.5            yes
25       2.857            2.8            yes
10       7.143            1.1            yes

== The same relay with a base resistor that is too big (10 kohm) ==
Ib = 0.26 mA -&gt; with hFE = 100 the transistor could pass only 26.0 mA (&lt; 71.4 mA needed)

== Pull-down 10 kohm between base and ground (keeps the transistor OFF while the pin floats) ==
floating pin, leak 1 uA -&gt; base voltage = 10 mV (a BJT needs about 600 mV to start conducting)
pin HIGH: pull-down steals 0.07 mA from the base (Vbe = 0.7 V) - versus Ib = 7.88 mA, negligible</div>
<p><strong>Reading the result.</strong></p>
<ul>
<li>First table: for the 5 V/70 Ω relay, a 5 V pin gives Rb = 560 Ω (real base current 7.68 mA), a 3.3 V pin gives Rb = 330 Ω (7.88 mA). The real Ic/Ib is 9.3 and 9.1 — close to 10 as intended (a little under 10 because rounding down makes the real base current larger than planned — that is, extra base current, which is safe).</li>
<li>Last column: the limit is the one of the chip you use, not a fixed 20 mA. The program assumes 20 mA only for the 5 V (UNO) rows and a generous 12 mA for the 3.3 V rows, because the 20 mA of the UNO does <em>not</em> apply to 3.3 V chips (ESP32, ESP8266, RP2040…): many of them allow only about 4–12 mA per pin, and a pin loaded with that much current also sags below 3.3 V, which raises Rb's error. So the 150 mA LED bar from a 3.3 V pin needs a real Ib of 17.33 mA and the column says <strong>NO</strong>; even the 7.88 mA of the relay row is too much for a 4–8 mA chip. For a 3.3 V pin use a Darlington pair or a MOSFET (lesson 3.4), or lower Ib with a larger forced β if the datasheet hFE at that Ic allows it. A still larger load (say 500 mA) needs too much base current even for a 5 V pin ⇒ move to a Darlington pair (two transistors combined to multiply the gain, at the cost of a larger Vce(sat)) or a MOSFET (lesson 3.4); the Rb calculator in program 07 warns you automatically.</li>
<li>Second table: the real base current 7.88 mA is enough to saturate even for hFE = 10 (1.1 times of margin), so the forced β = 10 rule survives a part up to 10 times worse than the book says. That is why we do not rely on β.</li>
<li>Third table: Rb = 10 kΩ from a 3.3 V pin gives only 0.26 mA ⇒ with hFE = 100 the transistor can pass only 26 mA, not the 71.4 mA needed — the relay does not pull in firmly and the transistor sits in the active region, hot.</li>
</ul>
<p><strong>A pull-down resistor at the base.</strong> When the microcontroller has just reset or is being programmed, its pins are often "floating" (no defined level, like a loose antenna wire). A floating base can pick up noise and switch the load on by accident (the relay "clicks" when you plug in USB). Add a resistor of about 10 kΩ from base to ground to hold the base at 0 V. As the last lines of program 03 show (assumed pin leakage of 1 µA): the base only rises to 10 mV, far below the 600 mV needed to conduct; and when the pin is high the pull-down takes only 0.07 mA compared with a base current of 7.88 mA — negligible.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the base resistor.</strong> Wiring a pin straight to the base: the current is limited only by the pin's strength and a fixed Vbe of 0.7 V, and it soars until the pin or transistor is destroyed (section 3). <strong>How to avoid it:</strong> always put Rb in series; check every circuit with "real Ib ≤ pin limit".</p></div>

<h3>6. NPN or PNP, low side or high side: two traps with numbers</h3>
<p><strong>Low-side</strong> switch: the load connects to the positive supply and the transistor sits between the load and ground. <strong>High-side</strong> switch: the transistor sits between the supply and the load, and the load connects to ground. An NPN is very comfortable on the low side (section 5). Two ways of building a high-side switch often trap beginners; program 04 calculates both.</p>
<pre><code class="language-c">// NPN on the high side (emitter follower): the load voltage is Ve.
// Ib = (Vpin - Vbe) / (Rb + (beta+1) * RL); Ve = (beta+1) * Ib * RL
double follower_load_voltage(double vpin, double vbe, double rb, double rl, double beta) {
  double ib = (vpin - vbe) / (rb + (beta + 1.0) * rl);
  return (beta + 1.0) * ib * rl;
}</code></pre>
<pre><code class="language-c">// PNP high side: emitter on Vcc, base on the pin. It conducts when Veb = Vcc - Vpin &gt; ~0.6 V
double pnp_veb(double vcc, double vpin) { return vcc - vpin; }</code></pre>
<div class="out">== A. NPN on the HIGH side (load between emitter and ground), Vcc = 5 V ==
Vpin_V     V_load_V       lost_vs_Vpin_V
5.0        4.11           0.89
3.3        2.48           0.82
-&gt; the load never sees more than 'pin minus about one Vbe'; a 5 V relay on a 3.3 V pin gets under 3 V

== B. PNP on the high side, emitter on a 5 V rail ==
pin state              Veb_V      PNP
pin = 5.0 V (5 V MCU high) 0.0        off
pin = 0 V (low)        5.0        ON
pin = 3.3 V (3.3 V MCU high) 1.7        ON
-&gt; a 3.3 V pin cannot turn a PNP on a 5 V rail OFF: Veb stays 1.7 V</div>
<ul>
<li><strong>NPN on the high side (emitter follower):</strong> with assumed β = 100, Rb = 470 Ω and a 100 Ω load, a 5 V pin gives the load only 4.11 V and a 3.3 V pin only 2.48 V. The load never gets more than "pin voltage minus about one Vbe", so a 5 V relay wired this way from a 3.3 V pin barely pulls in. The NPN cannot saturate in this position.</li>
<li><strong>PNP on the high side:</strong> the emitter is on 5 V; to turn it OFF the base must rise to almost 5 V. A 5 V microcontroller outputs a 5 V high ⇒ Veb = 0 ⇒ it turns off properly. But a 3.3 V pin only reaches 3.3 V when high ⇒ Veb = 1.7 V ⇒ the PNP stays ON. This is a logic-level trap (lesson 4.4 teaches level shifting): when a 3.3 V microcontroller drives a 5 V load, a PNP driven directly cannot turn off; you must add an inverting NPN or use a P-channel MOSFET (lesson 3.4).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — using an NPN on the high side, or a PNP from a 3.3 V pin, then wondering "the load is weak / will not turn off".</strong> The part is not faulty; it is how the two junctions behave. <strong>How to avoid it:</strong> default to an NPN on the low side; when you need the high side, use a ready-made module or a MOSFET (lesson 3.4) and check the logic-level table.</p></div>
<p>As for loads with a coil (relay, motor, solenoid): when switched off the collapsing magnetic field produces a large reverse voltage spike; that spike hits the collector and can destroy the transistor (exactly the "worked for ten minutes then died" case in IOT102). Always place a diode across the coil, reversed (a flyback diode) — covered in lesson 2.3, with simulations in that lesson's programs 02/03; many relay modules include it.</p>

<h3>7. Real life: the faults you will meet</h3>
<ul>
<li><strong>Relay "clicks" when USB is plugged in or at reset:</strong> the pin has not been configured yet and is a floating input (see the registers in section 8), so the base picks up noise. Fix it with a pull-down at the base, and set the off level before making the pin an output.</li>
<li><strong>Buzzer/LED is on but weak, the transistor is very hot:</strong> Rb is too large (sections 4–5). Measure Vce when on: above 1 V means not saturated.</li>
<li><strong>A 3.3 V chip (ESP32…) driving a 5 V load:</strong> a low-side NPN with the load on 5 V is still fine as long as Rb is calculated for 3.3 V (section 5) — but the ESP32's pin current limit differs from the UNO's (the 20 mA of the UNO does not apply); check the datasheet of your chip and use a Darlington or MOSFET if Ib is too large.</li>
<li><strong>Collector/emitter swapped:</strong> the transistor "works" but with very poor gain, easily mistaken for a dead part (section 1).</li>
</ul>
<p><strong>The lesson, gathered.</strong> Two common ways to kill a microcontroller pin when starting in electronics are wiring a coil load straight to the pin (lesson 2.3 computed it: 71.4 mA against a 40 mA limit) and leaving a coil load without a flyback diode. The trio "base resistor + transistor + flyback diode" is the standard circuit this lesson completes.</p>

<h3>8. Inside the chip and the firmware: the control pin is one bit in a register</h3>
<p>On the ATmega328P (UNO), digital pin 8 is bit 0 of port B (PB0). Two registers matter (lesson 5.2 teaches them properly): <code>DDRB</code> (direction: bit = 1 means output, 0 means input) and <code>PORTB</code> (the output level when the pin is an output). To change one bit without touching the others we use three bit operations:</p>
<ul>
<li><code>1 &lt;&lt; n</code>: builds a number with only bit n set to 1. Example: <code>1 &lt;&lt; 3</code> = 0b00001000.</li>
<li><code>reg |= (1 &lt;&lt; n)</code>: sets bit n to 1 and leaves the other bits alone (<code>|</code> is OR).</li>
<li><code>reg &amp;= ~(1 &lt;&lt; n)</code>: clears bit n to 0 and leaves the other bits alone (<code>~</code> inverts the bits, <code>&amp;</code> is AND).</li>
</ul>
<p>On a real chip the registers are declared <code>volatile</code> (telling the compiler the value can change at any moment, so do not "optimise away" the writes). In program 05 we use ordinary variables so it can run on a computer; the macros and logic are the same as real AVR code.</p>
<pre><code class="language-c">// Set / clear bit n of a register:
// sets bit n to 1, other bits unchanged
// clears bit n to 0, other bits unchanged
#define BIT_SET(reg, n)   ((reg) |= (uint8_t)(1u &lt;&lt; (n)))
#define BIT_CLEAR(reg, n) ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (n)))
#define BIT_READ(reg, n)  (((reg) &gt;&gt; (n)) &amp; 1u)

// Pin voltage: meaningful only when DDR bit = 1 (output). DDR = 0: the pin floats (input)
// returns &lt;0 when floating
double pin_voltage(uint8_t ddr, uint8_t port, int n, double vcc) {
  if (!BIT_READ(ddr, n)) return -1.0;
  return BIT_READ(port, n) ? vcc : 0.0;
}</code></pre>
<div class="out">== Reset: all pins are inputs (DDRB = 0) ==
after reset                  DDRB=0x00 PORTB=0x00  pin floating -&gt; base needs a pull-down

== setup(): pinMode(8, OUTPUT)  ==  DDRB |= (1 &lt;&lt; PB0) ==
pinMode(8, OUTPUT)           DDRB=0x01 PORTB=0x00  pin=0.0 V  Ib=0.00 mA  Ic=0.0 mA  relay off

== loop(): digitalWrite(8, HIGH) / LOW ==
PORTB |= (1 &lt;&lt; PB0)          DDRB=0x01 PORTB=0x01  pin=5.0 V  Ib=7.68 mA  Ic=68.6 mA  relay ON
PORTB &amp;= ~(1 &lt;&lt; PB0)         DDRB=0x01 PORTB=0x00  pin=0.0 V  Ib=0.00 mA  Ic=0.0 mA  relay off

== Other bits are untouched ==
PORTB = 0b00100001  (bit 5 = pin 13, bit 0 = pin 8)</div>
<p><strong>Reading the result.</strong> After reset <code>DDRB = 0x00</code>: the pin is an input, floating — the base has no defined level (hence the need for a pull-down). <code>pinMode(8, OUTPUT)</code> is really <code>DDRB |= (1 &lt;&lt; PB0)</code>. <code>digitalWrite(8, HIGH)</code> is <code>PORTB |= (1 &lt;&lt; PB0)</code>: the pin goes to 5 V, through Rb = 560 Ω it gives a base current of 7.68 mA, the transistor saturates, the collector current is capped by the load at about 68.6 mA (model, assumed β = 100), and the relay pulls in. The last line shows bit 5 (pin 13) and bit 0 (pin 8) both set without affecting each other.</p>
<p><strong>Professional firmware: an anti-chatter function.</strong> A temperature sensor jittering around its threshold would make the relay "click" continuously, wearing the contacts and causing noise. The function <code>load_update</code> below changes state only if <code>min_ms</code> has passed since the last change. It uses unsigned <code>uint32_t</code> subtraction, so it stays correct when <code>millis()</code> wraps around after about 49.7 days. We run it on the computer first (the way firmware engineers test), then paste exactly that function into the Wokwi sketch.</p>
<pre><code class="language-c">typedef struct {
  uint8_t on;             // state currently applied to the base pin (1 = on)
  uint32_t last_change;   // ms of the last state change
} Load;

// request = wanted state (1 on / 0 off). Change only if min_ms passed since the last change.
// Unsigned uint32_t subtraction stays correct even when millis() wraps after ~49.7 days.
uint8_t load_update(Load *l, uint8_t request, uint32_t now, uint32_t min_ms) {
  if (request != l-&gt;on &amp;&amp; (uint32_t)(now - l-&gt;last_change) &gt;= min_ms) {
    l-&gt;on = request;
    l-&gt;last_change = now;
  }
  return l-&gt;on;
}</code></pre>
<div class="out">== Anti-chatter guard, min dwell 500 ms ==
t_ms     request  output   note
100      1        0        ignored (too soon)
200      0        0        
300      1        0        ignored (too soon)
450      0        0        
700      1        1        switched
750      0        1        ignored (too soon)
1300     0        0        switched
1400     1        0        ignored (too soon)
2000     1        1        switched
2100     0        1        ignored (too soon)
2700     0        0        switched
naive code would switch 8 times, guarded code switched 4 times
wrap test: after 100 ms output=1 (kept), after wrap + 596 ms output=0 (switched)</div>
<p><strong>Reading the result.</strong> Naive code (switching on every request) would change state 8 times; the guarded code only 4 times. Note the first request at 100 ms is ignored because <code>last_change</code> starts at 0 — with 500 ms you must wait until the third request (700 ms) before it switches. The last line tests wrap-around: even though <code>now</code> is smaller than <code>last_change</code> after wrapping, the unsigned difference still comes out as exactly 596 ms.</p>
<p>(The firmware in the 🔌 section runs on Wokwi/a real board — see 🔌; the <code>load_update</code> logic is identical to demo 06 above.)</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments. <em>Wokwi runs a new project without signing in.</em> Falstad needs no account. Tinkercad needs a free Autodesk account (this lesson does not walk through creating one). Each simulator uses its own component models, so the numbers differ from the programs in this lesson: compare <em>shapes and trends</em>, not individual digits.</p>
<h4>A. Falstad: an NPN switching a 5 V/70 Ω relay coil</h4>
<p>Open the <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Right-click an empty area to add components (menu names may differ slightly between versions; the transistor is in the active/semiconductor components group), drag between two dots to wire them, right-click a component to edit its value; hover over a component to see its voltage and current.</p>
<table>
<thead><tr><th>Component</th><th>Value</th><th>Connection</th></tr></thead>
<tbody>
<tr><td>Source 1 (base)</td><td>5 V</td><td>+ terminal ⇒ switch; − terminal ⇒ ground</td></tr>
<tr><td>Switch</td><td>open/closed</td><td>source 1 ⇒ Rb</td></tr>
<tr><td>Rb</td><td>560 Ω, then try 5.6 kΩ, 10 kΩ, 22 kΩ</td><td>switch ⇒ base B</td></tr>
<tr><td>NPN transistor</td><td>default</td><td>E ⇒ ground</td></tr>
<tr><td>Rc (stands in for the relay coil)</td><td>70 Ω</td><td>source 2 (5 V) ⇒ Rc ⇒ collector C</td></tr>
</tbody>
</table>
<p><strong>You will see</strong> (a description of the expected result, not program output): with the switch open the current through Rc is almost 0 and Vce is almost 5 V (cutoff). Close the switch with Rb = 560 Ω: Vce falls to only a few tenths of a volt and the current through Rc is about 65–70 mA (saturation; matching the table of program 08 below). Change Rb to 5.6 kΩ → 10 kΩ → 22 kΩ: the current through Rc falls step by step and Vce rises (active region, the same trend as the model, but the figures depend on the β Falstad uses).</p>
<div class="out">== Rb sweep, model prediction (not a simulator output) ==
Ic_max set by the load = 68.6 mA
Rb_ohm    Ib_mA     Ic_mA     Vce_V    region
100       43.000    68.6      0.20     saturation
330       13.030    68.6      0.20     saturation
560       7.679     68.6      0.20     saturation
2200      1.955     68.6      0.20     saturation
5600      0.768     68.6      0.20     saturation
10000     0.430     43.0      1.99     active
22000     0.195     19.5      3.63     active
100000    0.043     4.3       4.70     active
1000000000 0.000     0.0       5.00     cutoff</div>
<p>(The table above is the prediction of a model with assumed β = 100, Vbe = 0.7 V — not Falstad's result; use it to compare trends.)</p>
<h4>B. Wokwi: a relay module switching an LED, with the anti-chatter function</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Add a potentiometer, a relay module (<code>wokwi-relay-module</code>), an LED and a 220 Ω resistor. A real relay module has a transistor inside it, exactly what we are studying.</p>
<table>
<thead><tr><th>Component · pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>Potentiometer · SIG</td><td>⇒ UNO · A0</td></tr>
<tr><td>Potentiometer · VCC / GND</td><td>⇒ UNO · 5V / GND</td></tr>
<tr><td>Relay module · IN</td><td>⇒ UNO · pin 7</td></tr>
<tr><td>Relay module · VCC / GND</td><td>⇒ UNO · 5V / GND</td></tr>
<tr><td>Relay module · COM</td><td>⇒ UNO · 5V</td></tr>
<tr><td>Relay module · NO</td><td>⇒ 220 Ω resistor ⇒ LED anode; LED cathode ⇒ GND</td></tr>
</tbody>
</table>
<p>Paste the code below into <code>sketch.ino</code> and press run:</p>
<pre><code class="language-cpp">typedef struct {
  uint8_t on;             // state currently applied to the base pin (1 = on)
  uint32_t last_change;   // ms of the last state change
} Load;

// request = wanted state (1 on / 0 off). Change only if min_ms passed since the last change.
// Unsigned uint32_t subtraction stays correct even when millis() wraps after ~49.7 days.
uint8_t load_update(Load *l, uint8_t request, uint32_t now, uint32_t min_ms) {
  if (request != l-&gt;on &amp;&amp; (uint32_t)(now - l-&gt;last_change) &gt;= min_ms) {
    l-&gt;on = request;
    l-&gt;last_change = now;
  }
  return l-&gt;on;
}

const uint8_t RELAY_PIN = 7;
const uint8_t POT_PIN = A0;
Load relay = {0, 0};
uint8_t want = 0;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);   // start in the OFF state
  Serial.begin(9600);
}

void loop() {
  int v = analogRead(POT_PIN);                  // 0..1023
  if (v &gt; 600) want = 1;                        // hysteresis: on above 600, off below 400
  else if (v &lt; 400) want = 0;
  uint8_t before = relay.on;
  uint8_t out = load_update(&amp;relay, want, millis(), 500);
  digitalWrite(RELAY_PIN, out ? HIGH : LOW);
  if (out != before) { Serial.print("relay -&gt; "); Serial.println(out ? "ON" : "OFF"); }
  delay(20);
}</code></pre>
<p><strong>You will see</strong> (a description, not output that was run): turn the potentiometer above about 60% and the relay "clicks" and the LED lights; turn it below about 40% and the relay releases and the LED goes out; in the middle band the state stays as it was (hysteresis). If you twist it back and forth very fast the relay changes no more than twice a second because of the 500 ms guard; the Serial Monitor prints "relay → ON" or "relay → OFF" at each change. Some real relay modules trigger on a LOW level (inverted logic); the module in Wokwi may differ — if you see the opposite, swap <code>HIGH</code>/<code>LOW</code> when writing the pin.</p>
<h4>C. Tinkercad (following the school lab): an NPN driving an LED or a small fan</h4>
<p>Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Build: Arduino UNO pin 9 ⇒ resistor Rb ⇒ NPN base; emitter ⇒ GND; collector ⇒ LED cathode (or one terminal of a DC motor); LED anode through a current-limiting resistor ⇒ 5 V. With a DC motor, add a diode across the motor, reversed (section 6). Tinkercad shows the transistor's pin labels when you hover — read the labels rather than guess.</p>
<p><strong>You will see:</strong> upload the familiar blink sketch (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already learned in IOT102 lesson 4.1</a>) and the LED/motor switches on and off with pin 9; increase Rb step by step (10 kΩ, 47 kΩ…) and the LED dims and then goes out — matching the trend in sections 4–5.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>Do this on a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>) and Node 22+. Create a folder and save the code from the sections above as <code>01-vbe-ic.c</code>, <code>02-ba-vung.c</code>, <code>03-tinh-rb.c</code>… (or take them from the course's <code>chay/emb-3-3-bjt-cong-tac/</code> folder).</p>
<ol>
<li>Program 01: build and run it, and compare line by line with the output in section 3.</li>
</ol>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-vbe-ic 01-vbe-ic.c -lm
./01-vbe-ic</code></pre>
<ol start="2">
<li>Programs 02 and 03: change an assumption (for example β = 50 in <code>02-ba-vung.c</code>) and note at which Ib saturation begins.</li>
<li>Program 07 — the Rb calculator takes command-line arguments (Node):</li>
</ol>
<pre><code class="language-bash">node 07-may-tinh-rb.mjs 3.3 150
node 07-may-tinh-rb.mjs 5 500</code></pre>
<p>First run (3.3 V pin, 150 mA load — the warning appears because 17.33 mA is above the pin limit assumed for a 3.3 V chip):</p>
<div class="out">input: Vpin=3.3 V, Ic=150 mA, forced beta=10, Vbe=0.7 V
Ib wanted      = 15.00 mA
Rb calculated  = 173 ohm
Rb (E12, down) = 150 ohm
Ib real        = 17.33 mA  (Ic/Ib = 8.7)
Power in Rb    = 45.07 mW
Pin limit used = 12 mA (check the datasheet of YOUR chip; a loaded 3.3 V pin also sags below 3.3 V)
WARNING: Ib &gt; 12 mA - above the pin limit, use a Darlington or a MOSFET (lesson 3.4)</div>
<p>Second run (5 V pin, 500 mA load) prints a warning:</p>
<div class="out">input: Vpin=5 V, Ic=500 mA, forced beta=10, Vbe=0.7 V
Ib wanted      = 50.00 mA
Rb calculated  = 86 ohm
Rb (E12, down) = 82 ohm
Ib real        = 52.44 mA  (Ic/Ib = 9.5)
Power in Rb    = 225.49 mW
Pin limit used = 20 mA (check the datasheet of YOUR chip; a loaded 3.3 V pin also sags below 3.3 V)
WARNING: Ib &gt; 20 mA - above the pin limit, use a Darlington or a MOSFET (lesson 3.4)</div>
<p>The first run already warns: 17.33 mA exceeds the 12 mA assumed for a 3.3 V pin (pass your chip's real limit as the 6th argument, e.g. <code>node 07-may-tinh-rb.mjs 3.3 150 10 0.7 8</code>). The warning in the second run means: a base current of 52.44 mA far exceeds 20 mA, which a UNO pin cannot supply ⇒ you need a Darlington or a MOSFET (lesson 3.4). The calculator is only arithmetic; the result must still be checked against the datasheet of the exact transistor you use (Vce(sat), maximum Ic, minimum hFE at that current).</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Schematic review:</strong> a colleague checks each transistor: is there an Rb, was its value calculated from the <em>minimum</em> hFE in the datasheet at the right Ic (hFE falls at high current or low temperature), is there a flyback diode for a coil load, and what level does the pin have at reset by default (is there a pull-down/pull-up).</li>
<li><strong>Reading the datasheet:</strong> the parameters you need: Vce(sat) at your current, maximum Ic, Vceo, minimum hFE, maximum power and the power-derating curve against temperature; the correct pin order for the exact package.</li>
<li><strong>Choosing parts:</strong> usually a common part number with several equivalent suppliers so you are not stuck when stock runs out; the alternate part is written into the bill of materials (BOM).</li>
<li><strong>Testing:</strong> measure Vce when on with an oscilloscope, measure case temperature under long load, test at the lowest supply and the hottest/coldest temperatures the product requires; check the voltage spike at the collector when a coil load switches off.</li>
<li><strong>Firmware:</strong> set pins to a safe level right at the start of <code>setup()</code>; do not switch a load faster than the contact rating allows; test logic functions on the computer before flashing (as in program 06). Embedded coding standards such as MISRA C (rules for writing safe C) apply to this pin-control code too.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>"Why is there a resistor between the microcontroller pin and the base?"</strong> — The base–emitter junction acts like a diode: with no resistor the current is limited only by the pin and a fixed Vbe ≈ 0.7 V, and is very large; the resistor sets the base current Ib = (Vpin − 0.7)/Rb, which we calculate for saturation.</li>
<li><strong>"What is saturation and why do we want it for a switch?"</strong> — Excess base current so that the load decides the collector current and Vce is only a few tenths of a volt, so the loss is small (P = Vce × Ic); in the active region Vce is large and the transistor dissipates much more heat.</li>
<li><strong>"When do you use a BJT and when a MOSFET?"</strong> — A BJT is cheap and fine for loads from a few mA to a few hundred mA, but needs a continuous base current; a MOSFET is controlled by gate voltage, draws almost no holding current, and suits larger loads and fast switching (lesson 3.4).</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Coils, relays, flyback diode: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3</a>; the E12 series and resistors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">lesson 2.1</a>; diodes and LEDs: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">lesson 2.4</a>.</li>
<li>The PN junction and depletion region: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">lesson 3.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">lesson 3.2</a>.</li>
<li>MOSFETs and big loads: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>; 5 V/3.3 V logic levels: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>; registers: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>; DC motors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>; switching big loads with relays: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>.</li>
<li>Computer architecture, CEA201 (the transistor as the switch underneath logic): <a href="/courses/computer-organization-and-architecture">CEA201</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build and run <code>01-vbe-ic.c</code>; note Ic at Vbe = 0.65 V and 0.70 V and check the ratio between them.</li>
<li>Run <code>02-ba-vung.c</code>; <em>before running</em>, change <code>BETA</code> to 50 and predict the Ib where saturation starts (answer: (5 − 0.2)/70/50 = 1.37 mA). Run it and see whether you were right.</li>
<li>Run <code>node 07-may-tinh-rb.mjs 3.3 71.4</code> (the relay from lesson 2.3) and compare with the table in section 5.</li>
<li>On Falstad build the circuit from 🔌 A; try Rb = 560 Ω, 10 kΩ, 22 kΩ and note Vce and the current through Rc.</li>
<li>On Wokwi run the sketch from 🔌 B; turn the potentiometer back and forth very fast and count how often the relay changes.</li>
</ol><p><strong>Done when:</strong> (a) step 1: Ic ≈ 0.8308 mA at 0.65 V and ≈ 5.7475 mA at 0.70 V (6.9 times more); (b) step 2: saturation starts at Ib ≈ 1.37 mA (matching your prediction); (c) step 3: it prints Rb = 330 Ω (calculated ≈ 364 Ω) and a real Ic/Ib ≈ 9.1; (d) Falstad: Rb = 560 Ω gives a Vce of a few tenths of a volt, and larger Rb makes Vce rise step by step; (e) Wokwi: the relay changes state no more than ~2 times a second however fast you turn the knob.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">BJT (Bipolar Junction Transistor)</span><span class="v">A three-layer semiconductor device with two PN junctions; a small base current controls a large collector current.</span></div>
<div class="kv"><span class="k">Base / Collector / Emitter</span><span class="v">The three legs: B controls, C receives the main current from the load, E is where the current leaves (usually grounded for an NPN).</span></div>
<div class="kv"><span class="k">NPN / PNP</span><span class="v">The two layer orders; an NPN turns on when the base is ~0.6–0.7 V above the emitter, a PNP when the emitter is ~0.6–0.7 V above the base.</span></div>
<div class="kv"><span class="k">hFE / β (current gain)</span><span class="v">Ic/Ib in the active region; not fixed, it changes with part, current and temperature.</span></div>
<div class="kv"><span class="k">Cutoff / active / saturation</span><span class="v">The three operating states; a switch should be only in cutoff or saturation.</span></div>
<div class="kv"><span class="k">Vce(sat)</span><span class="v">Collector–emitter voltage in saturation, a few tenths of a volt; look it up in the datasheet for your current.</span></div>
<div class="kv"><span class="k">Forced beta</span><span class="v">A deliberately small Ic/Ib ratio (for example 10) so saturation is certain even if the real β is low.</span></div>
<div class="kv"><span class="k">Pull-down resistor</span><span class="v">A resistor from the base to ground that holds a 0 level when the pin floats.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A BJT is two PN junctions back to back with three legs B–C–E; use an NPN on the low side, a PNP on the high side.</li>
<li>In the active region Ic ≈ β × Ib, but β is not fixed; Vbe moves very little (≈ 0.6–0.8 V) while the current changes many times over.</li>
<li>As a switch, stay only in cutoff or saturation; half-open is where the transistor dissipates the most heat.</li>
<li>Rb = (Vpin − 0.7) / (Ic / 10), rounded down to E12, then check that the real Ib does not exceed the pin limit.</li>
<li>An NPN on the high side loses about one Vbe; a PNP driven from a 3.3 V pin on a 5 V load cannot turn off.</li>
<li>Coil loads need a flyback diode; the base needs a pull-down; firmware should guard against rapid switching.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Watch current and voltage move through an NPN circuit and change Rb right in the browser.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip/Atmel)</span><span class="lc-sub">Absolute Maximum Ratings and DC Characteristics: the per-pin current limits used in this lesson.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn</span><span class="lc-sub">A library of beginner electronics tutorials, including transistors and the multimeter.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Run the relay sketch from 🔌 B, no sign-in needed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Transistor BJT làm công tắc</span>
<h2>Transistor BJT là cái công tắc mà một dòng nhỏ ở cực nền (base) điều khiển một dòng lớn ở cực góp (collector): đóng hẳn (bão hoà) thì gần như dây nối, ngắt hẳn thì gần như hở mạch — và điện trở nền là thứ quyết định nó có đóng hẳn hay chỉ "hé cửa" rồi nóng lên</h2>
<p class="lead">Chân vi điều khiển chỉ cấp được vài chục mA, còn relay, còi, dải LED cần nhiều hơn. Bài này dạy chiếc cầu nối rẻ nhất giữa hai thế giới đó: transistor lưỡng cực (BJT). Bạn sẽ biết NPN và PNP khác nhau thế nào, vì sao dòng nhỏ ở nền điều khiển được dòng lớn ở góp, tính điện trở nền cho đúng (có chương trình chạy thật), hiểu "bão hoà" nghĩa là gì và vì sao mở nửa chừng thì nóng, rồi tự thử trên Falstad và Wokwi mà không cần phần cứng.</p>

<h3>0. Vì sao cần: chân vi điều khiển không "kéo nổi" tải</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy nghĩ tới một đường ống nước lớn có một cái van to rất nặng. Bạn không đủ sức xoay nó. Nhưng bên cạnh có một vòi nhỏ nhẹ tay: mở vòi nhỏ, một ít nước chảy vào buồng điều khiển và nâng cái van to lên, nước trong ống lớn xả ào ào. <em>Dòng nhỏ ở vòi nhỏ điều khiển dòng lớn ở ống lớn</em> — transistor BJT làm đúng việc đó với electron. Chân vi điều khiển là bàn tay yếu; transistor là cái van.</p>
<p>Ví dụ có thật quanh bạn:</p>
<ul>
<li><strong>Lab IOT102 ở trường:</strong> trong bài linh kiện bạn đã gặp dòng "Transistor (vd 2N2222) — công tắc điều khiển bằng dòng rất nhỏ, cho chân 20 mA điều khiển tải 500 mA" (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-linh-kien">Đã học ở IOT102 bài 3.2</a>) và giới hạn 20 mA mỗi chân (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-tinh-toan-mach">bài 3.3</a>). Bài này là "bên trong" của dòng đó.</li>
<li><strong>Đồ án nhóm:</strong> nhóm bạn làm hệ tưới cây: relay đóng bơm nhỏ. Cuộn relay 5 V/70 Ω (bài 2.3) cần 71,4 mA — gấp 3,6 lần mức 20 mA khuyến nghị của một chân UNO. Nối thẳng là sai; qua transistor mới đúng.</li>
<li><strong>Thiết bị trong nhà:</strong> bên trong module relay 1–2 kênh bán sẵn, còi báo, nhiều bộ đèn LED… luôn có một transistor nhỏ nằm giữa mạch điều khiển và tải. Bạn sẽ nhận ra nó sau bài này.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chân vi điều khiển</span><span class="lz-d">Cấp mức cao/thấp, dòng yếu (tính bằng mA).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Điện trở nền Rb</span><span class="lz-d">Giới hạn dòng đi vào cực nền (bài này tính nó).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Transistor NPN</span><span class="lz-d">Dòng nền nhỏ ⇒ cho dòng góp lớn chảy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tải (relay, còi, LED)</span><span class="lz-d">Lấy dòng từ nguồn riêng, không phải từ chân vi điều khiển.</span></div>
</div>
<p><strong>"Nếu… thì sao?"</strong> Nếu nối thẳng cuộn relay vào chân UNO: chân phải cấp 71,4 mA trong khi mức tối đa tuyệt đối chỉ 40 mA (datasheet ATmega328P, mục Absolute Maximum Ratings). Chân có thể hỏng vĩnh viễn, hoặc chạy được một lúc rồi lỗi thất thường. Đây là lỗi kinh điển khi mượn KIT ở thư viện rồi tự "nối cho nhanh".</p>
<div class="callout danger"><strong>An toàn điện — đọc trước khi làm bất cứ gì.</strong> Cả bài này chỉ dùng mạch 5 V và 3,3 V. <strong>Không đụng điện lưới 220 V</strong> khi chưa có người có chuyên môn hướng dẫn trực tiếp; muốn đóng tải 220 V hãy dùng module relay cách ly sẵn có (và chỉ mô phỏng nếu chưa có người hướng dẫn). Không nối thẳng động cơ hoặc cuộn relay vào chân vi điều khiển. Nếu có pin LiPo: không chập, không đâm thủng, không sạc bằng mạch không phù hợp. Tĩnh điện (ESD) có thể phá linh kiện: chạm vào vật kim loại nối đất trước khi cầm chip hay transistor.</div>

<h3>1. Cấu tạo: bánh sandwich ba lớp, hai kiểu NPN và PNP</h3>
<p>Ở bài 3.1 bạn đã có silic loại n (dư electron) và loại p (dư lỗ trống); ở bài 3.2 bạn đã thấy một tiếp giáp PN hoạt động như diode (phân cực thuận cho dòng đi, phân cực ngược chặn dòng). BJT (<em>Bipolar Junction Transistor</em> — transistor lưỡng cực) là <strong>hai tiếp giáp PN ghép lưng vào nhau</strong>, tạo ba lớp:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cực góp C (Collector)</span><span class="lz-v">Lớp n, thu electron về; thường to hơn để toả nhiệt.</span></div>
<div class="lz-layer"><span class="lz-k">Cực nền B (Base)</span><span class="lz-v">Lớp p, RẤT mỏng và pha tạp nhẹ — "cửa điều khiển".</span></div>
<div class="lz-layer"><span class="lz-k">Cực phát E (Emitter)</span><span class="lz-v">Lớp n, pha tạp rất đậm — "nguồn phát" electron.</span></div>
</div>
<h4>Công tắc phía thấp nối dây — bốn mối nối phải đúng</h4>
<p>Đọc mạch như một chuỗi mối nối đánh số (ảnh, nếu hiện, là cùng mạch đó; chữ đã đủ nghĩa khi không có ảnh):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chân vi điều khiển ⇒ Rb ⇒ cực nền B</div><div class="lz-nsub">Phía điều khiển: mức cao của chân đẩy một dòng nhỏ qua Rb vào cực nền. (Tuỳ chọn: 10 kΩ từ nền xuống GND — điện trở kéo xuống.)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vcc của tải ⇒ tải ⇒ cực góp C</div><div class="lz-nsub">Phía công suất: tải nằm giữa ray cấp cho tải (ví dụ +5 V) và cực góp, nên transistor nằm DƯỚI tải ("phía thấp").</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cực phát E ⇒ GND</div><div class="lz-nsub">Cực phát nối đất, và GND này phải là CÙNG một đất với GND của vi điều khiển (nối chung hai đất).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Diode flyback song song cuộn dây</div><div class="lz-nsub">Với relay/động cơ/solenoid: diode mắc song song cuộn dây, phân cực ngược khi chạy bình thường — catốt (vạch) về phía +Vcc, anốt về phía cực góp — để xung lúc ngắt có đường thoát (bài 2.3).</div></div></div>
</div>
<div class="callout ok"><strong>Ví dụ — ESP32 điều khiển relay 5 V.</strong> "Vpin" là mức CAO của chân vi điều khiển: 3,3 V với ESP32, 5 V với UNO. "Vcc của tải" là thứ khác — ray cấp cho cuộn relay, ví dụ 5 V từ USB hay nguồn rời. Đó là hai nguồn riêng: chân GPIO ESP32 ⇒ Rb (330 Ω cho Vpin = 3,3 V) ⇒ nền; đầu kia cuộn relay ⇒ ray 5 V; cực phát ⇒ GND; và GND của ESP32 phải nối chung với GND của nguồn 5 V. Thiếu đất chung thì dòng nền không có đường về và mạch không chạy.</div>
<p>Hình trên là một transistor <strong>NPN</strong> (n–p–n): đứng từ trên xuống là góp (n), nền (p), phát (n). Kiểu <strong>PNP</strong> thì đổi hết: góp (p), nền (n), phát (p).</p>
<p>Hình minh hoạ trên (nếu có) cho thấy mặt cắt: lớp nền rất mỏng nằm kẹp giữa hai lớp còn lại. Nếu không có ảnh cũng không sao — hình tầng ở trên nói đủ ý: <em>nền mỏng, phát pha đậm, góp rộng</em>.</p>
<table>
<thead><tr><th></th><th>NPN</th><th>PNP</th></tr></thead>
<tbody>
<tr><td>Cấu tạo</td><td>n–p–n (nền loại p)</td><td>p–n–p (nền loại n)</td></tr>
<tr><td>Điều kiện dẫn (bật)</td><td>Nền cao hơn phát khoảng 0,6–0,7 V (Vbe &gt; ~0,6 V)</td><td>Phát cao hơn nền khoảng 0,6–0,7 V (Veb &gt; ~0,6 V)</td></tr>
<tr><td>Chiều dòng (quy ước)</td><td>Vào qua B và C, ra qua E</td><td>Vào qua E, ra qua B và C</td></tr>
<tr><td>Mũi tên trên ký hiệu</td><td>Ở cực phát, chỉ RA ngoài (xa nền)</td><td>Ở cực phát, chỉ VÀO (về phía nền)</td></tr>
<tr><td>Vị trí hay dùng làm công tắc</td><td>Phía thấp (low-side): tải nằm giữa nguồn và cực góp, cực phát nối đất</td><td>Phía cao (high-side): cực phát nối nguồn, tải nằm sau cực góp</td></tr>
<tr><td>Mã thường gặp (họ tín hiệu nhỏ)</td><td>2N3904, BC547, 2N2222</td><td>2N3906, BC557, 2N2907</td></tr>
</tbody>
</table>
<p><strong>Mẹo nhớ mũi tên:</strong> NPN = "<em>N</em>ot <em>P</em>ointing i<em>N</em>" (mũi tên không chỉ vào); PNP = mũi tên chỉ vào. Hãy nhìn ký hiệu trong sơ đồ: mũi tên luôn nằm ở cực phát và cho biết chiều dòng thông thường chạy qua cực phát.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thứ tự chân không giống nhau giữa các mã.</strong> Cùng vỏ TO-92 (nửa trụ đen ba chân) nhưng BC547 thường là C–B–E, còn 2N3904 thường là E–B–C (nhìn từ mặt phẳng, chân trái sang phải). Cắm ngược C và E thì mạch không chạy đúng và có thể nóng. <strong>Cách tránh:</strong> luôn mở datasheet của đúng mã và đúng hãng bạn có trong tay (bài 2.5) rồi đối chiếu hình chân; trong sơ đồ mô phỏng thì làm theo nhãn chân của phần mềm.</p></div>
<p>Chuyện lịch sử ngắn: transistor đầu tiên (kiểu tiếp điểm điểm) ra đời ở Bell Labs tháng 12/1947 — Bardeen, Brattain (Shockley trưởng nhóm), cả ba nhận Nobel Vật lý 1956. Kiểu "bánh sandwich" mà bài này nói là biến thể về sau, do Shockley đề xuất lý thuyết; nó trở thành transistor lưỡng cực phổ biến mà ta dùng.</p>

<h3>2. Bên trong: vì sao dòng nhỏ ở nền điều khiển được dòng lớn ở góp</h3>
<p>Tưởng tượng NPN với cực phát nối đất, cực góp nối nguồn dương qua tải, và bạn đưa một điện áp dương nhỏ vào nền. Chuyện xảy ra từng bước:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tiếp giáp nền–phát bị phân cực thuận</div><div class="lz-nsub">Khi Vbe vượt khoảng 0,6 V, "con đê" của tiếp giáp PN (bài 3.2) hạ xuống: lớp phát pha đậm phun một dòng electron lớn vào lớp nền.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lớp nền rất mỏng</div><div class="lz-nsub">Electron vào nền là hạt "thiểu số" ở đó. Vì nền mỏng, đa số electron chưa kịp tái hợp với lỗ trống đã khuếch tán tới mép bên kia.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tiếp giáp nền–góp bị phân cực ngược</div><div class="lz-nsub">Cực góp nối điện áp cao hơn nên vùng nghèo ở đây có điện trường mạnh, quét electron sang cực góp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Một phần nhỏ tái hợp ở nền</div><div class="lz-nsub">Số electron "mất" vì tái hợp trong nền chính là dòng nền Ib — rất nhỏ so với dòng đi tới góp.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hệ số khuếch đại dòng β (hFE)</div><div class="lz-nsub">Ở vùng tuyến tính: Ic ≈ β × Ib và Ie = Ib + Ic. β thường từ vài chục tới vài trăm, tuỳ mã linh kiện, dòng và nhiệt độ.</div></div></div>
</div>
<p>Hai điều cần chốt. Một: nó "khuếch đại" theo nghĩa tỉ lệ <em>chỉ khi</em> ở vùng tuyến tính; làm công tắc ta lại muốn nó vượt ra ngoài vùng đó (mục 4). Hai: β không phải hằng số — hai con 2N3904 cùng lô cũng có thể khác nhau nhiều lần, và β đổi theo dòng và nhiệt độ. Vì vậy mạch công tắc tốt <strong>không dựa vào giá trị β</strong> (mục 5).</p>
<p>Thêm một điểm tinh tế: trong vật lý, thứ trực tiếp điều khiển dòng góp là điện áp Vbe (bài 3.2: dòng của tiếp giáp PN tăng theo hàm mũ của điện áp). Nói "dòng nền điều khiển dòng góp" là cách nói tiện cho thiết kế, vì ta thường ép dòng nền bằng một điện trở. Mục sau tính thử bằng chương trình.</p>

<h3>3. Tiếp giáp nền–phát là một diode: Ic tăng theo hàm mũ của Vbe</h3>
<p>Từ bài 3.2: dòng qua tiếp giáp PN tuân theo <code>I = Is × (exp(V/Vt) − 1)</code>, với Vt = kT/q ≈ 25,85 mV ở 300 K. Mô hình Ebers–Moll rút gọn cho BJT dùng đúng công thức đó cho dòng góp: <code>Ic = Is × (exp(Vbe/Vt) − 1)</code>. Chương trình 01 tính thử với <em>giả định</em> Is = 1e-14 A (cỡ transistor tín hiệu nhỏ, mỗi con một khác).</p>
<pre><code class="language-c">// Mô hình Ebers–Moll rút gọn: Ic = Is * (exp(Vbe/Vt) - 1)
double ic_from_vbe(double vbe, double is, double vt) {
  return is * (exp(vbe / vt) - 1.0);
}
// Ngược lại: cần Vbe bao nhiêu để có dòng ic
double vbe_from_ic(double ic, double is, double vt) {
  return vt * log(ic / is + 1.0);
}</code></pre>
<p>Chạy chương trình (cách biên dịch ở mục "Chạy thử từng bước"), ta được:</p>
<div class="out">== A. Ic from Vbe (assumed Is = 1e-14 A, T = 300 K, Vt = 25.85 mV) ==
Vbe_V    Ic_mA          x_vs_previous
0.50     0.0025         -
0.55     0.0174         6.9
0.60     0.1201         6.9
0.65     0.8308         6.9
0.70     5.7475         6.9
0.75     39.7599        6.9
one decade of Ic needs +59.5 mV of Vbe  (Vt*ln10)

== B. Vbe needed for a given Ic (same assumed Is) ==
Ic_mA      Vbe_V
0.01       0.536
0.10       0.595
1.00       0.655
10.00      0.714
100.00     0.774
500.00     0.815
-&gt; Vbe moves only ~0.05-0.06 V per 10x of current: '0.7 V' is a good first guess</div>
<p><strong>Đọc kết quả.</strong> Mỗi lần Vbe tăng 0,05 V, dòng góp nhân khoảng 6,9 lần; muốn dòng tăng gấp 10 cần cộng thêm khoảng 59,5 mV. Ngược lại, để dòng đi từ 0,01 mA tới 500 mA (gấp 50 000 lần), Vbe chỉ nhích từ 0,536 V tới 0,815 V. Vì vậy ta mới nói "Vbe ≈ 0,7 V" — một ước lượng tốt cho thiết kế (ví dụ với giả định này: 1 mA ứng 0,655 V, 10 mA ứng 0,714 V), không phải một hằng số vật lý. Hệ quả thực tế: <strong>đừng bao giờ đặt trực tiếp 3,3 V hay 5 V lên cực nền</strong>. Chênh lệch nhỏ vài chục mV đã nhân dòng lên nhiều lần; không có điện trở, dòng nền sẽ lớn tới mức phá transistor hoặc chân vi điều khiển.</p>
<div class="callout ok"><strong>Mẹo.</strong> Khi nhiệt độ tăng, với cùng dòng thì Vbe giảm vài mV mỗi độ C (giống Vf của diode ở bài 3.2). Đó là lý do mạch ép <em>điện áp</em> thẳng vào nền dễ rơi vào vòng nóng lên ⇒ Vbe giảm ⇒ dòng tăng ⇒ nóng thêm (chạy nhiệt, thermal runaway); ép bằng điện trở nối tiếp thì ổn hơn nhiều.</div>

<h3>4. Ba vùng làm việc và "bão hoà": vì sao công tắc phải đóng hẳn</h3>
<table>
<thead><tr><th>Vùng</th><th>Điều kiện</th><th>Vce (góp–phát)</th><th>Dòng góp</th><th>Dùng để</th></tr></thead>
<tbody>
<tr><td>Ngắt (cutoff)</td><td>Vbe nhỏ hơn khoảng 0,5 V, Ib ≈ 0</td><td>Gần bằng điện áp nguồn</td><td>Gần 0</td><td>Công tắc: TẮT</td></tr>
<tr><td>Tuyến tính (active)</td><td>Ib vừa phải, tiếp giáp BE thuận, BC ngược</td><td>Ở giữa</td><td>Ic ≈ β × Ib</td><td>Khuếch đại</td></tr>
<tr><td>Bão hoà (saturation)</td><td>Ib rất dư; cả hai tiếp giáp phân cực thuận</td><td>Rất nhỏ, vài phần mười volt (tra Vce(sat) trong datasheet)</td><td>Bị TẢI giới hạn, không phải β</td><td>Công tắc: BẬT</td></tr>
</tbody>
</table>
<p>"Bão hoà" nghĩa là: bạn bơm thêm dòng nền nữa thì dòng góp <em>không tăng thêm</em>, vì dòng đã bị chính tải giới hạn. Tải relay 5 V/70 Ω chỉ cho phép dòng tối đa (5 − Vce(sat)) / 70 Ω, dù transistor "muốn" nhiều hơn. Chương trình 02 quét dòng nền và xem ba vùng với <em>giả định</em> β = 100, Vce(sat) = 0,2 V, Vcc = 5 V, tải 70 Ω.</p>
<pre><code class="language-c">typedef struct { double vce, ic, p_q; const char *region; } Point;

// Mô hình lý tưởng hoá một transistor NPN làm công tắc phía thấp (low-side):
// Ic muốn có = beta * Ib; tải chỉ cho phép tối đa (Vcc - Vce_sat) / Rc
Point solve(double vcc, double rc, double beta, double vce_sat, double ib) {
  Point p;
  double ic_load_max = (vcc - vce_sat) / rc;
  double ic_wanted = beta * ib;
  if (ib &lt;= 0) { p.ic = 0; p.region = "cutoff"; }
  else if (ic_wanted &lt; ic_load_max) { p.ic = ic_wanted; p.region = "active"; }
  else { p.ic = ic_load_max; p.region = "saturation"; }
  p.vce = vcc - p.ic * rc;
  p.p_q = p.vce * p.ic;
  return p;
}</code></pre>
<div class="out">== Low-side NPN: Vcc=5.0 V, Rc=70 ohm (relay coil), beta=100, Vce_sat=0.2 V (assumed) ==
Ic_max set by the load = 68.6 mA -&gt; saturation starts at Ib = 0.686 mA
Ib_mA    Ic_mA      Vce_V    P_Q_mW     ratio      region
0.00     0.00       5.00     0.0        -          cutoff
0.10     10.00      4.30     43.0       100.0      active
0.30     30.00      2.90     87.0       100.0      active
0.50     50.00      1.50     75.0       100.0      active
0.68     68.00      0.24     16.3       100.0      active
0.70     68.57      0.20     13.7       98.0       saturation
1.00     68.57      0.20     13.7       68.6       saturation
3.00     68.57      0.20     13.7       22.9       saturation
7.14     68.57      0.20     13.7       9.6        saturation
10.00    68.57      0.20     13.7       6.9        saturation

Max power in the transistor: 89.3 mW at Ib = 0.357 mA (Vcc^2/(4Rc) = 89.3 mW)
Fully on (Ib = 7.14 mA): P_Q = 13.7 mW, i.e. 7x cooler than half-on</div>
<p><strong>Đọc kết quả.</strong> Cột <code>ratio</code> là Ic/Ib. Ở vùng tuyến tính nó đúng bằng β = 100. Khi bão hoà nó tụt xuống 98, 68,6, 22,9, 9,6, 6,9 — nghĩa là dòng nền thêm vào bị "lãng phí". Cột <code>P_Q_mW</code> là công suất toả nhiệt trong chính transistor (Vce × Ic): khi mở nửa chừng ở Ib = 0,3 mA transistor nóng 87 mW; khi bão hoà hẳn chỉ 13,7 mW. Quét mịn cho thấy mức nóng nhất là 89,3 mW đúng bằng Vcc²/(4Rc) tại Vce = Vcc/2 — và bão hoà hẳn mát hơn khoảng 7 lần. Đó là lý do làm công tắc thì <strong>phải đóng hẳn hoặc ngắt hẳn, đừng để lửng</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngắt</span><span class="lz-t">Ib = 0</span><span class="lz-d">Không có dòng nền ⇒ Ic ≈ 0, Vce ≈ nguồn. Gần như không toả nhiệt.</span></div>
<div class="lz-step"><span class="lz-k">Lửng lơ</span><span class="lz-t">Ib nhỏ</span><span class="lz-d">Ic = β × Ib, Vce ở giữa ⇒ toả nhiệt nhiều nhất. Tránh ở lại đây.</span></div>
<div class="lz-step"><span class="lz-k">Bão hoà</span><span class="lz-t">Ib dư</span><span class="lz-d">Ic do tải quyết định, Vce chỉ còn vài phần mười volt ⇒ mát.</span></div>
</div>
<p>Một chi tiết bên trong: khi bão hoà, lớp nền bị "tích" thừa electron và lỗ trống. Lúc tắt phải mất một khoảng thời gian để dọn chúng đi, nên transistor bão hoà sâu <em>tắt chậm hơn</em> một chút so với lúc bật. Với relay hay còi thì không đáng kể; với tín hiệu rất nhanh (nhiều chục kHz trở lên) thì đáng tính — một lý do người ta chuyển sang MOSFET ở bài 3.4.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "chạy được" rồi tưởng đã bão hoà.</strong> Một transistor có điện trở nền quá lớn vẫn làm LED sáng mờ hoặc relay "gừ gừ" — đang ở vùng tuyến tính, nóng hơn và hở hơn. <strong>Cách tránh:</strong> đo Vce khi bật: chỉ vài phần mười volt (đo trên mô phỏng hay đồng hồ) mới là bão hoà; thấy 1–2 V nghĩa là nền thiếu dòng.</p></div>

<h3>5. Tính điện trở nền Rb từng bước</h3>
<p>Mục tiêu: chọn Rb sao cho dù β thật của con transistor trong tay thấp hơn ghi trong sách, nó vẫn bão hoà. Quy tắc làm tròn thực tế: <strong>ép β = 10</strong> ("forced beta" — hệ số ép), tức cấp dòng nền bằng 1/10 dòng góp (bài 2.3 đã dùng quy tắc này). Phần lớn transistor tín hiệu nhỏ có β thực lớn hơn 10 nhiều, nên có dư địa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dòng tải Ic</span><span class="lz-d">Từ datasheet tải hoặc U/R: relay 5 V/70 Ω ⇒ 71,4 mA.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dòng nền Ib = Ic / 10</span><span class="lz-d">Với 71,4 mA ⇒ 7,14 mA.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Rb = (Vpin − 0,7) / Ib</span><span class="lz-d">Vpin là mức cao của chân (5 V hoặc 3,3 V).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Làm tròn XUỐNG E12</span><span class="lz-d">Giá trị nhỏ hơn ⇒ dòng nền dư một chút, an toàn (dãy E12 ở bài 2.1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm dòng chân</span><span class="lz-d">Ib thật phải không quá giới hạn chân (giới hạn của CHIP BẠN DÙNG: UNO 20 mA; nhiều chip 3,3 V chỉ 4–12 mA).</span></div>
</div>
<pre><code class="language-c">// Dãy E12 (bài 2.1): lấy giá trị E12 lớn nhất mà KHÔNG vượt r
double e12_floor(double r) {
  static const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
  double dec = pow(10.0, floor(log10(r)));
  double best = e12[0] * dec;
  for (int n = 0; n &lt; 12; n++)
    if (e12[n] * dec &lt;= r * 1.0000001) best = e12[n] * dec;
  return best;
}

// Rb = (Vpin - Vbe) / Ib, với Ib = Ic / forced_beta; làm tròn XUỐNG để dòng nền thừa chứ không thiếu
double base_resistor(double vpin, double vbe, double ic, double forced_beta) {
  double ib = ic / forced_beta;
  return e12_floor((vpin - vbe) / ib);
}</code></pre>
<p>Chương trình 03 áp dụng hàm đó cho ba tải với chân 5 V và 3,3 V, kiểm xem hệ số ép có đúng không, thử β thật thấp tới đâu mà vẫn bão hoà, và xem điều gì xảy ra khi Rb quá lớn.</p>
<div class="out">== Rb for forced beta = 10, Vbe = 0.7 V ==
load                   Vpin   Ib_mA    Rb_calc   Rb_E12   Ib_real   Ic/Ib_real Ib&lt;=pin limit?
buzzer 30 mA           5.0    3.00     1433      1200     3.58      8.4        yes (UNO 20 mA)
buzzer 30 mA           3.3    3.00     867       820      3.17      9.5        yes (&lt;=12 mA)
relay coil 5V/70ohm    5.0    7.14     602       560      7.68      9.3        yes (UNO 20 mA)
relay coil 5V/70ohm    3.3    7.14     364       330      7.88      9.1        yes (&lt;=12 mA)
LED bar 150 mA         5.0    15.00    287       270      15.93     9.4        yes (UNO 20 mA)
LED bar 150 mA         3.3    15.00    173       150      17.33     8.7        NO

== Why 'forced beta = 10': the real hFE is not a constant ==
Ic wanted = 71.4 mA, Ib supplied = 7.88 mA
hFE      Ib_needed_mA     margin_x       saturated?
300      0.238            33.1           yes
100      0.714            11.0           yes
50       1.429            5.5            yes
25       2.857            2.8            yes
10       7.143            1.1            yes

== The same relay with a base resistor that is too big (10 kohm) ==
Ib = 0.26 mA -&gt; with hFE = 100 the transistor could pass only 26.0 mA (&lt; 71.4 mA needed)

== Pull-down 10 kohm between base and ground (keeps the transistor OFF while the pin floats) ==
floating pin, leak 1 uA -&gt; base voltage = 10 mV (a BJT needs about 600 mV to start conducting)
pin HIGH: pull-down steals 0.07 mA from the base (Vbe = 0.7 V) - versus Ib = 7.88 mA, negligible</div>
<p><strong>Đọc kết quả.</strong></p>
<ul>
<li>Bảng đầu: với relay 5 V/70 Ω, chân 5 V cho Rb = 560 Ω (dòng nền thật 7,68 mA), chân 3,3 V cho Rb = 330 Ω (7,88 mA). Hệ số Ic/Ib thật là 9,3 và 9,1 — gần 10 như ý (thấp hơn 10 một chút vì làm tròn xuống khiến dòng nền thật lớn hơn dự kiến — tức là dư dòng nền, an toàn).</li>
<li>Cột cuối: giới hạn là của chip bạn dùng, không phải con số 20 mA cố định. Chương trình chỉ giả định 20 mA cho các dòng chân 5 V (UNO) và 12 mA (mức rộng tay) cho các dòng chân 3,3 V, vì 20 mA của UNO <em>không</em> áp dụng cho chip 3,3 V (ESP32, ESP8266, RP2040…): nhiều chip loại này chỉ chịu khoảng 4–12 mA mỗi chân, và chân mang dòng cỡ đó còn bị sụt áp xuống dưới 3,3 V làm Rb lệch. Vì vậy dải LED 150 mA từ chân 3,3 V cần Ib thật 17,33 mA và cột báo <strong>NO</strong>; ngay cả 7,88 mA của dòng relay cũng quá sức với chip chỉ cho 4–8 mA. Với chân 3,3 V hãy dùng cặp Darlington hoặc MOSFET (bài 3.4), hoặc giảm Ib bằng β ép lớn hơn nếu hFE trong datasheet ở dòng đó cho phép. Tải lớn hơn nữa (ví dụ 500 mA) thì dòng nền cần quá lớn kể cả với chân 5 V ⇒ chuyển sang cặp Darlington (hai transistor ghép để nhân hệ số khuếch đại, đổi lại Vce(sat) lớn hơn) hoặc MOSFET (bài 3.4); máy tính Rb ở chương trình 07 sẽ tự cảnh báo.</li>
<li>Bảng thứ hai: dòng nền thật 7,88 mA đủ bão hoà cho cả hFE = 10 (dư 1,1 lần), tức quy tắc ép β = 10 chịu được cả một con transistor "tệ" hơn ghi trong sách tới 10 lần. Đó là lý do ta không dựa vào β.</li>
<li>Bảng thứ ba: Rb = 10 kΩ từ chân 3,3 V chỉ cho 0,26 mA ⇒ với hFE = 100 transistor chỉ qua được 26 mA, không đủ 71,4 mA — relay không hút chắc, transistor ở vùng tuyến tính, nóng.</li>
</ul>
<p><strong>Điện trở kéo xuống ở nền (pull-down).</strong> Khi vi điều khiển vừa reset hoặc đang nạp mã, chân thường ở trạng thái "thả nổi" (không có mức xác định, như một sợi dây ăng-ten). Nền thả nổi có thể hứng nhiễu rồi bật tải bậy (relay "tách tách" khi cắm USB). Thêm điện trở khoảng 10 kΩ từ nền xuống đất để giữ nền ở 0 V. Như dòng cuối chương trình 03 (giả định chân rò 1 µA): nền chỉ lên 10 mV, còn xa mức 600 mV cần để dẫn; còn khi chân ở mức cao, điện trở kéo chỉ ăn 0,07 mA so với dòng nền 7,88 mA — không đáng kể.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên điện trở nền.</strong> Nối thẳng chân vào nền: dòng chỉ bị giới hạn bởi sức chân và Vbe cứng 0,7 V, dòng vọt lên tới mức phá chân hoặc transistor (mục 3). <strong>Cách tránh:</strong> luôn có Rb nối tiếp; mạch nào cũng kiểm lại bằng "Ib thật ≤ giới hạn chân".</p></div>

<h3>6. NPN hay PNP, phía thấp hay phía cao: hai cái bẫy có số</h3>
<p>Công tắc <strong>phía thấp</strong> (low-side): tải nối nguồn dương, transistor chèn giữa tải và đất. Công tắc <strong>phía cao</strong> (high-side): transistor chèn giữa nguồn và tải, tải nối đất. NPN làm phía thấp rất thoải mái (mục 5). Hai cách làm phía cao hay dính bẫy; chương trình 04 tính cả hai.</p>
<pre><code class="language-c">// NPN phía cao (bộ theo phát, emitter follower): điện áp tải = Ve.
// Ib = (Vpin - Vbe) / (Rb + (beta+1) * RL); Ve = (beta+1) * Ib * RL
double follower_load_voltage(double vpin, double vbe, double rb, double rl, double beta) {
  double ib = (vpin - vbe) / (rb + (beta + 1.0) * rl);
  return (beta + 1.0) * ib * rl;
}</code></pre>
<pre><code class="language-c">// PNP phía cao: emitter nối Vcc, nền nối chân. Dẫn khi Veb = Vcc - Vpin &gt; ~0.6 V
double pnp_veb(double vcc, double vpin) { return vcc - vpin; }</code></pre>
<div class="out">== A. NPN on the HIGH side (load between emitter and ground), Vcc = 5 V ==
Vpin_V     V_load_V       lost_vs_Vpin_V
5.0        4.11           0.89
3.3        2.48           0.82
-&gt; the load never sees more than 'pin minus about one Vbe'; a 5 V relay on a 3.3 V pin gets under 3 V

== B. PNP on the high side, emitter on a 5 V rail ==
pin state              Veb_V      PNP
pin = 5.0 V (5 V MCU high) 0.0        off
pin = 0 V (low)        5.0        ON
pin = 3.3 V (3.3 V MCU high) 1.7        ON
-&gt; a 3.3 V pin cannot turn a PNP on a 5 V rail OFF: Veb stays 1.7 V</div>
<ul>
<li><strong>NPN phía cao (bộ theo phát, emitter follower):</strong> với giả định β = 100, Rb = 470 Ω, tải 100 Ω, chân 5 V chỉ đưa 4,11 V cho tải, chân 3,3 V chỉ 2,48 V. Tải không bao giờ nhận được hơn "điện áp chân trừ khoảng một Vbe", nên relay 5 V gắn kiểu này từ chân 3,3 V gần như không hút. NPN không bão hoà được ở vị trí này.</li>
<li><strong>PNP phía cao:</strong> cực phát nối 5 V; muốn TẮT thì nền phải lên gần 5 V. Vi điều khiển 5 V xuất mức cao 5 V ⇒ Veb = 0 ⇒ tắt đúng. Nhưng chân 3,3 V cao chỉ 3,3 V ⇒ Veb = 1,7 V ⇒ PNP vẫn BẬT. Đây là bẫy mức logic (bài 4.4 sẽ dạy cách chuyển mức): khi vi điều khiển 3,3 V điều khiển tải 5 V, PNP trực tiếp không tắt được; phải thêm một NPN đảo hoặc dùng MOSFET kênh P (bài 3.4).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng NPN phía cao hoặc PNP từ chân 3,3 V rồi thắc mắc "tải yếu / không tắt".</strong> Đó không phải linh kiện lỗi mà là tính chất của hai tiếp giáp. <strong>Cách tránh:</strong> mặc định dùng NPN phía thấp; cần phía cao thì dùng module sẵn có hoặc MOSFET (bài 3.4) và kiểm bảng mức logic.</p></div>
<p>Còn tải có cuộn dây (relay, động cơ, cuộn hút): khi tắt, từ trường sụp đổ sinh xung điện áp ngược lớn; xung đó đập vào cực góp và có thể phá transistor (chính dòng "chạy mười phút rồi chết" ở IOT102). Luôn mắc một diode ngược chiều song song với cuộn dây (diode dập xung, flyback) — đã học ở bài 2.3, với mô phỏng trong chương trình 02/03 của bài đó; nhiều module relay có sẵn diode này.</p>

<h3>7. Chuyện thật: những lỗi bạn sẽ gặp</h3>
<ul>
<li><strong>Relay "tách tách" khi cắm USB hoặc reset:</strong> chân chưa kịp cấu hình là ngõ vào thả nổi (xem thanh ghi ở mục 8), nền hứng nhiễu. Chữa bằng điện trở kéo xuống ở nền, đặt mức tắt trước khi bật chân làm ngõ ra.</li>
<li><strong>Còi/LED sáng nhưng yếu, transistor nóng ran:</strong> Rb quá lớn (xem mục 4–5). Đo Vce khi bật: nếu hơn 1 V thì chưa bão hoà.</li>
<li><strong>Chip 3,3 V (ESP32…) điều khiển tải 5 V:</strong> NPN phía thấp có tải ở 5 V vẫn ổn miễn Rb tính theo 3,3 V (mục 5) — nhưng giới hạn dòng chân của ESP32 khác UNO (20 mA của UNO không áp dụng), tra datasheet của chip bạn dùng và dùng Darlington/MOSFET nếu Ib quá lớn.</li>
<li><strong>Cắm ngược C/E:</strong> transistor "chạy" nhưng hệ số khuếch đại rất tệ, dễ nhầm là hỏng (mục 1).</li>
</ul>
<p><strong>Bài học gom lại.</strong> Hai cách hay làm hỏng chân vi điều khiển khi mới làm điện tử là nối thẳng tải cuộn dây vào chân (bài 2.3 đã tính: 71,4 mA so với giới hạn 40 mA) và để tải cuộn dây không có diode dập xung. Bộ ba "điện trở nền + transistor + diode dập xung" là mẫu mạch chuẩn mà bài này hoàn thiện.</p>

<h3>8. Bên trong chip và firmware: chân điều khiển là một bit trong thanh ghi</h3>
<p>Trên ATmega328P (UNO), chân số 8 là bit 0 của cổng B (PB0). Hai thanh ghi cần biết (bài 5.2 sẽ dạy kỹ): <code>DDRB</code> (hướng: bit = 1 là ngõ ra, 0 là ngõ vào) và <code>PORTB</code> (mức ra khi là ngõ ra). Muốn đổi một bit mà không đụng bit khác, ta dùng ba phép toán bit:</p>
<ul>
<li><code>1 &lt;&lt; n</code>: tạo số có đúng bit n bằng 1. Ví dụ <code>1 &lt;&lt; 3</code> = 0b00001000.</li>
<li><code>reg |= (1 &lt;&lt; n)</code>: đặt bit n lên 1, giữ nguyên các bit khác (<code>|</code> là OR).</li>
<li><code>reg &amp;= ~(1 &lt;&lt; n)</code>: xoá bit n về 0, giữ nguyên các bit khác (<code>~</code> đảo bit, <code>&amp;</code> là AND).</li>
</ul>
<p>Trên chip thật, thanh ghi được khai báo <code>volatile</code> (báo trình biên dịch rằng giá trị có thể đổi bất cứ lúc nào, đừng "tối ưu" bỏ các lần ghi). Trong chương trình 05 ta dùng biến thường để chạy được trên máy tính; macro và logic giống mã AVR thật.</p>
<pre><code class="language-c">// Bật/tắt bit n của một thanh ghi:
// |=  (1 &lt;&lt; n)   đặt bit n lên 1, giữ nguyên bit khác
// &amp;= ~(1 &lt;&lt; n)   xoá bit n về 0, giữ nguyên bit khác
#define BIT_SET(reg, n)   ((reg) |= (uint8_t)(1u &lt;&lt; (n)))
#define BIT_CLEAR(reg, n) ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (n)))
#define BIT_READ(reg, n)  (((reg) &gt;&gt; (n)) &amp; 1u)

// Mức điện áp tại chân: chỉ có nghĩa khi bit DDR = 1 (chân ra). DDR = 0: chân "thả nổi" (đầu vào)
// trả về &lt;0 nếu thả nổi
double pin_voltage(uint8_t ddr, uint8_t port, int n, double vcc) {
  if (!BIT_READ(ddr, n)) return -1.0;
  return BIT_READ(port, n) ? vcc : 0.0;
}</code></pre>
<div class="out">== Reset: all pins are inputs (DDRB = 0) ==
after reset                  DDRB=0x00 PORTB=0x00  pin floating -&gt; base needs a pull-down

== setup(): pinMode(8, OUTPUT)  ==  DDRB |= (1 &lt;&lt; PB0) ==
pinMode(8, OUTPUT)           DDRB=0x01 PORTB=0x00  pin=0.0 V  Ib=0.00 mA  Ic=0.0 mA  relay off

== loop(): digitalWrite(8, HIGH) / LOW ==
PORTB |= (1 &lt;&lt; PB0)          DDRB=0x01 PORTB=0x01  pin=5.0 V  Ib=7.68 mA  Ic=68.6 mA  relay ON
PORTB &amp;= ~(1 &lt;&lt; PB0)         DDRB=0x01 PORTB=0x00  pin=0.0 V  Ib=0.00 mA  Ic=0.0 mA  relay off

== Other bits are untouched ==
PORTB = 0b00100001  (bit 5 = pin 13, bit 0 = pin 8)</div>
<p><strong>Đọc kết quả.</strong> Sau reset <code>DDRB = 0x00</code>: chân là ngõ vào, thả nổi — nền không có mức xác định (nên cần điện trở kéo xuống). <code>pinMode(8, OUTPUT)</code> thực chất là <code>DDRB |= (1 &lt;&lt; PB0)</code>. <code>digitalWrite(8, HIGH)</code> là <code>PORTB |= (1 &lt;&lt; PB0)</code>: chân lên 5 V, qua Rb = 560 Ω cho dòng nền 7,68 mA, transistor bão hoà, dòng góp bị tải chặn ở khoảng 68,6 mA (mô hình, giả định β = 100), relay hút. Dòng cuối cho thấy bit 5 (chân 13) và bit 0 (chân 8) cùng bật mà không ảnh hưởng nhau.</p>
<p><strong>Firmware chuyên nghiệp: hàm chống đóng–cắt dồn dập.</strong> Cảm biến nhiệt dao động quanh ngưỡng sẽ khiến relay "tách tách" liên tục, mòn tiếp điểm và gây nhiễu. Hàm <code>load_update</code> dưới đây chỉ đổi trạng thái nếu đã qua <code>min_ms</code> kể từ lần đổi trước. Nó dùng phép trừ không dấu <code>uint32_t</code> nên vẫn đúng khi <code>millis()</code> quay vòng sau khoảng 49,7 ngày. Ta chạy nó trên máy tính trước (cách người làm firmware kiểm thử), rồi dán đúng hàm đó vào sketch Wokwi.</p>
<pre><code class="language-c">typedef struct {
  uint8_t on;             // trạng thái đang cấp cho chân nền (1 = bật)
  uint32_t last_change;   // ms của lần đổi trạng thái gần nhất
} Load;

// request = yêu cầu mới (1 bật / 0 tắt). Chỉ đổi khi đã qua min_ms kể từ lần đổi trước.
// Dùng phép trừ không dấu uint32_t để đúng cả khi millis() tràn vòng sau ~49,7 ngày.
uint8_t load_update(Load *l, uint8_t request, uint32_t now, uint32_t min_ms) {
  if (request != l-&gt;on &amp;&amp; (uint32_t)(now - l-&gt;last_change) &gt;= min_ms) {
    l-&gt;on = request;
    l-&gt;last_change = now;
  }
  return l-&gt;on;
}</code></pre>
<div class="out">== Anti-chatter guard, min dwell 500 ms ==
t_ms     request  output   note
100      1        0        ignored (too soon)
200      0        0        
300      1        0        ignored (too soon)
450      0        0        
700      1        1        switched
750      0        1        ignored (too soon)
1300     0        0        switched
1400     1        0        ignored (too soon)
2000     1        1        switched
2100     0        1        ignored (too soon)
2700     0        0        switched
naive code would switch 8 times, guarded code switched 4 times
wrap test: after 100 ms output=1 (kept), after wrap + 596 ms output=0 (switched)</div>
<p><strong>Đọc kết quả.</strong> Mã ngây thơ (đổi theo mọi yêu cầu) sẽ đổi trạng thái 8 lần; mã có bảo vệ chỉ 4 lần. Lưu ý yêu cầu đầu tiên ở 100 ms bị bỏ qua vì <code>last_change</code> khởi tạo bằng 0 — với 500 ms thì cần chờ tới lần thứ ba (700 ms) mới đổi. Dòng cuối kiểm tràn vòng: dù <code>now</code> nhỏ hơn <code>last_change</code> sau khi quay vòng, hiệu không dấu vẫn ra đúng 596 ms.</p>
<p>(Đoạn firmware ở mục 🔌 chạy trên Wokwi/board thật — xem 🔌; logic <code>load_update</code> giống hệt demo 06 ở trên.)</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thí nghiệm. <em>Wokwi chạy dự án mới không cần đăng nhập.</em> Falstad không cần tài khoản. Tinkercad cần tài khoản Autodesk miễn phí (bài này không hướng dẫn tạo tài khoản). Mỗi trình mô phỏng dùng mô hình linh kiện riêng nên số liệu lệch với chương trình trong bài: hãy so <em>hình dáng và xu hướng</em>, không so từng chữ số.</p>
<h4>A. Falstad: một NPN đóng cắt cuộn relay 5 V/70 Ω</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Nhấp chuột phải vào vùng trống để thêm linh kiện (tên menu có thể khác chút giữa các phiên bản; transistor nằm trong nhóm linh kiện tích cực / bán dẫn), kéo giữa hai chấm để nối dây, nhấp chuột phải vào linh kiện để đổi giá trị; rê chuột lên linh kiện để xem điện áp và dòng.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Giá trị</th><th>Nối</th></tr></thead>
<tbody>
<tr><td>Nguồn 1 (nền)</td><td>5 V</td><td>cực + ⇒ công tắc; cực − ⇒ đất</td></tr>
<tr><td>Công tắc</td><td>hở/đóng</td><td>nguồn 1 ⇒ Rb</td></tr>
<tr><td>Rb</td><td>560 Ω, rồi thử 5,6 kΩ, 10 kΩ, 22 kΩ</td><td>công tắc ⇒ cực nền B</td></tr>
<tr><td>Transistor NPN</td><td>mặc định</td><td>E ⇒ đất</td></tr>
<tr><td>Rc (giả cuộn relay)</td><td>70 Ω</td><td>nguồn 2 (5 V) ⇒ Rc ⇒ cực góp C</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output chương trình): công tắc hở thì dòng qua Rc gần 0, Vce gần 5 V (ngắt). Đóng công tắc với Rb = 560 Ω: Vce rơi xuống chỉ vài phần mười volt và dòng qua Rc khoảng 65–70 mA (bão hoà; tương ứng bảng của chương trình 08 bên dưới). Đổi Rb lần lượt 5,6 kΩ → 10 kΩ → 22 kΩ: dòng qua Rc giảm dần và Vce tăng dần (vùng tuyến tính, đúng xu hướng của mô hình nhưng con số phụ thuộc β mà Falstad dùng).</p>
<div class="out">== Rb sweep, model prediction (not a simulator output) ==
Ic_max set by the load = 68.6 mA
Rb_ohm    Ib_mA     Ic_mA     Vce_V    region
100       43.000    68.6      0.20     saturation
330       13.030    68.6      0.20     saturation
560       7.679     68.6      0.20     saturation
2200      1.955     68.6      0.20     saturation
5600      0.768     68.6      0.20     saturation
10000     0.430     43.0      1.99     active
22000     0.195     19.5      3.63     active
100000    0.043     4.3       4.70     active
1000000000 0.000     0.0       5.00     cutoff</div>
<p>(Bảng trên là dự đoán của mô hình giả định β = 100, Vbe = 0,7 V — không phải kết quả của Falstad; dùng để so xu hướng.)</p>
<h4>B. Wokwi: module relay đóng cắt một LED, kèm hàm chống đóng–cắt</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Thêm: một biến trở (potentiometer), một module relay (<code>wokwi-relay-module</code>), một LED và điện trở 220 Ω. Module relay thật có sẵn transistor ở bên trong, đúng thứ ta học.</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>⇒ nối tới</th></tr></thead>
<tbody>
<tr><td>Biến trở · SIG</td><td>⇒ UNO · A0</td></tr>
<tr><td>Biến trở · VCC / GND</td><td>⇒ UNO · 5V / GND</td></tr>
<tr><td>Relay module · IN</td><td>⇒ UNO · chân 7</td></tr>
<tr><td>Relay module · VCC / GND</td><td>⇒ UNO · 5V / GND</td></tr>
<tr><td>Relay module · COM</td><td>⇒ UNO · 5V</td></tr>
<tr><td>Relay module · NO</td><td>⇒ điện trở 220 Ω ⇒ anode LED; cathode LED ⇒ GND</td></tr>
</tbody>
</table>
<p>Dán mã dưới vào <code>sketch.ino</code> rồi nhấn chạy:</p>
<pre><code class="language-cpp">typedef struct {
  uint8_t on;             // trạng thái đang cấp cho chân nền (1 = bật)
  uint32_t last_change;   // ms của lần đổi trạng thái gần nhất
} Load;

// request = yêu cầu mới (1 bật / 0 tắt). Chỉ đổi khi đã qua min_ms kể từ lần đổi trước.
// Dùng phép trừ không dấu uint32_t để đúng cả khi millis() tràn vòng sau ~49,7 ngày.
uint8_t load_update(Load *l, uint8_t request, uint32_t now, uint32_t min_ms) {
  if (request != l-&gt;on &amp;&amp; (uint32_t)(now - l-&gt;last_change) &gt;= min_ms) {
    l-&gt;on = request;
    l-&gt;last_change = now;
  }
  return l-&gt;on;
}

const uint8_t RELAY_PIN = 7;
const uint8_t POT_PIN = A0;
Load relay = {0, 0};
uint8_t want = 0;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);   // bắt đầu ở trạng thái TẮT
  Serial.begin(9600);
}

void loop() {
  int v = analogRead(POT_PIN);                  // 0..1023
  if (v &gt; 600) want = 1;                        // trễ (hysteresis): bật khi &gt; 600, tắt khi &lt; 400
  else if (v &lt; 400) want = 0;
  uint8_t before = relay.on;
  uint8_t out = load_update(&amp;relay, want, millis(), 500);
  digitalWrite(RELAY_PIN, out ? HIGH : LOW);
  if (out != before) { Serial.print("relay -&gt; "); Serial.println(out ? "ON" : "OFF"); }
  delay(20);
}</code></pre>
<p><strong>Bạn sẽ thấy</strong> (mô tả, không phải output đã chạy): vặn biến trở lên quá khoảng 60% thì relay "tách" và LED sáng, vặn xuống dưới khoảng 40% thì relay nhả và LED tắt; vùng giữa giữ nguyên trạng thái (trễ). Nếu bạn vặn qua lại thật nhanh thì relay không đổi quá hai lần mỗi giây vì bảo vệ 500 ms; Serial Monitor in "relay → ON" hoặc "relay → OFF" mỗi lần đổi. Một số module relay thật kích ở mức THẤP (đảo logic); module trong Wokwi có thể khác — nếu thấy ngược thì đảo <code>HIGH</code>/<code>LOW</code> khi ghi chân.</p>
<h4>C. Tinkercad (bám lab trường): NPN điều khiển LED hoặc quạt nhỏ</h4>
<p>Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Dựng: Arduino UNO chân 9 ⇒ điện trở Rb ⇒ nền NPN; cực phát ⇒ GND; cực góp ⇒ cathode LED (hoặc một đầu động cơ DC); anode LED qua điện trở hạn dòng ⇒ 5 V. Với động cơ DC, thêm diode ngược chiều ngang động cơ (mục 6). Tinkercad có nhãn chân transistor khi rê chuột — hãy nhìn nhãn thay vì đoán.</p>
<p><strong>Bạn sẽ thấy:</strong> nạp sketch nhấp nháy quen thuộc (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 bài 4.1</a>) thì LED/động cơ bật tắt theo chân 9; đổi Rb lớn dần (10 kΩ, 47 kΩ…) thì LED mờ dần rồi tắt — khớp xu hướng mục 4–5.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Làm trên máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>) và Node 22+. Tạo thư mục, lưu mã ở các mục trên thành <code>01-vbe-ic.c</code>, <code>02-ba-vung.c</code>, <code>03-tinh-rb.c</code>… (hoặc tải từ thư mục <code>chay/emb-3-3-bjt-cong-tac/</code> của khoá).</p>
<ol>
<li>Chương trình 01: biên dịch rồi chạy, so từng dòng với output mục 3.</li>
</ol>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-vbe-ic 01-vbe-ic.c -lm
./01-vbe-ic</code></pre>
<ol start="2">
<li>Chương trình 02 và 03: đổi giả định (ví dụ β = 50 trong <code>02-ba-vung.c</code>) và nhận xét vùng bão hoà bắt đầu ở Ib nào.</li>
<li>Chương trình 07 — máy tính Rb dùng tham số dòng lệnh (Node):</li>
</ol>
<pre><code class="language-bash">node 07-may-tinh-rb.mjs 3.3 150
node 07-may-tinh-rb.mjs 5 500</code></pre>
<p>Lần chạy đầu (chân 3,3 V, tải 150 mA — có cảnh báo vì 17,33 mA vượt giới hạn giả định cho chip 3,3 V):</p>
<div class="out">input: Vpin=3.3 V, Ic=150 mA, forced beta=10, Vbe=0.7 V
Ib wanted      = 15.00 mA
Rb calculated  = 173 ohm
Rb (E12, down) = 150 ohm
Ib real        = 17.33 mA  (Ic/Ib = 8.7)
Power in Rb    = 45.07 mW
Pin limit used = 12 mA (check the datasheet of YOUR chip; a loaded 3.3 V pin also sags below 3.3 V)
WARNING: Ib &gt; 12 mA - above the pin limit, use a Darlington or a MOSFET (lesson 3.4)</div>
<p>Lần chạy sau (chân 5 V, tải 500 mA) in cảnh báo:</p>
<div class="out">input: Vpin=5 V, Ic=500 mA, forced beta=10, Vbe=0.7 V
Ib wanted      = 50.00 mA
Rb calculated  = 86 ohm
Rb (E12, down) = 82 ohm
Ib real        = 52.44 mA  (Ic/Ib = 9.5)
Power in Rb    = 225.49 mW
Pin limit used = 20 mA (check the datasheet of YOUR chip; a loaded 3.3 V pin also sags below 3.3 V)
WARNING: Ib &gt; 20 mA - above the pin limit, use a Darlington or a MOSFET (lesson 3.4)</div>
<p>Lần chạy đầu đã có cảnh báo: 17,33 mA vượt 12 mA giả định cho chân 3,3 V (truyền giới hạn thật của chip bạn làm đối số thứ 6, ví dụ <code>node 07-may-tinh-rb.mjs 3.3 150 10 0.7 8</code>). Cảnh báo ở lần chạy sau nghĩa là: dòng nền 52,44 mA vượt xa 20 mA, một chân UNO không cấp nổi ⇒ cần Darlington hoặc MOSFET (bài 3.4). Bộ máy tính chỉ là phép tính; kết quả vẫn phải kiểm với datasheet của đúng transistor bạn dùng (Vce(sat), Ic tối đa, hFE tối thiểu ở dòng đó).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review sơ đồ nguyên lý:</strong> đồng nghiệp soát từng transistor: có Rb không, giá trị tính theo hFE <em>tối thiểu</em> trong datasheet ở đúng dòng Ic (hFE giảm khi dòng lớn hoặc nhiệt độ thấp), có diode dập xung cho tải cuộn dây không, mặc định lúc reset chân ở mức nào (có điện trở kéo xuống/lên không).</li>
<li><strong>Đọc datasheet:</strong> các thông số cần: Vce(sat) ở dòng của bạn, Ic tối đa, Vceo, hFE tối thiểu, công suất cực đại và đường cong giảm công suất theo nhiệt độ; thứ tự chân đúng của đúng gói.</li>
<li><strong>Chọn linh kiện:</strong> thường chọn mã phổ biến, có nhiều nhà cung cấp tương đương để không bị kẹt khi khan hàng; ghi mã thay thế vào danh sách vật tư (BOM).</li>
<li><strong>Thử nghiệm:</strong> đo Vce khi bật bằng oscilloscope (máy hiện sóng), đo nhiệt độ vỏ ở tải lâu dài, thử với nguồn thấp nhất và nóng/lạnh nhất theo yêu cầu sản phẩm; kiểm xung điện áp ở cực góp khi tắt tải cuộn dây.</li>
<li><strong>Mã firmware:</strong> khởi tạo chân về mức an toàn ngay đầu <code>setup()</code>; không bật/tắt tải nhanh hơn thông số tiếp điểm; kiểm thử hàm logic trên máy tính trước khi nạp (như chương trình 06). Chuẩn mã nhúng như MISRA C (quy tắc viết C an toàn) áp dụng cho cả phần điều khiển chân này.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao có điện trở giữa chân vi điều khiển và cực nền?"</strong> — Tiếp giáp nền–phát như diode: không có điện trở thì dòng chỉ bị chặn bởi chân và Vbe cứng ≈ 0,7 V, rất lớn; điện trở đặt dòng nền Ib = (Vpin − 0,7)/Rb để tính cho bão hoà.</li>
<li><strong>"Bão hoà là gì, vì sao cần khi làm công tắc?"</strong> — Dòng nền dư để dòng góp do tải quyết định, Vce chỉ vài phần mười volt nên tổn hao nhỏ (P = Vce × Ic); ở vùng tuyến tính Vce lớn nên toả nhiệt nhiều.</li>
<li><strong>"Khi nào dùng BJT, khi nào dùng MOSFET?"</strong> — BJT rẻ, đủ cho tải từ vài mA tới vài trăm mA, cần dòng nền liên tục; MOSFET điều khiển bằng điện áp ở cổng, gần như không tốn dòng giữ, hợp tải lớn và đóng cắt nhanh (bài 3.4).</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Cuộn dây, relay, diode dập xung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>; dãy E12 và điện trở: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-1-dien-tro">bài 2.1</a>; diode, LED: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">bài 2.4</a>.</li>
<li>Tiếp giáp PN và vùng nghèo: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">bài 3.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">bài 3.2</a>.</li>
<li>MOSFET, tải lớn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>; mức logic 5 V/3,3 V: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>; thanh ghi: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>; động cơ DC: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>; đóng tải lớn bằng relay: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>.</li>
<li>Kiến trúc máy tính CEA201 (transistor là công tắc nền của logic): <a href="/courses/computer-organization-and-architecture">CEA201</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-vbe-ic.c</code>; ghi Ic ở Vbe = 0,65 V và 0,70 V rồi kiểm tỉ lệ giữa chúng.</li>
<li>Chạy <code>02-ba-vung.c</code>; <em>trước khi chạy</em>, đổi <code>BETA</code> thành 50 và dự đoán Ib bắt đầu bão hoà (đáp: (5 − 0,2)/70/50 = 1,37 mA). Chạy xem đúng không.</li>
<li>Chạy <code>node 07-may-tinh-rb.mjs 3.3 71.4</code> (relay của bài 2.3) và so với bảng mục 5.</li>
<li>Trên Falstad dựng mạch mục 🔌 A; thử Rb = 560 Ω, 10 kΩ, 22 kΩ và ghi Vce, dòng qua Rc.</li>
<li>Trên Wokwi chạy sketch mục 🔌 B; vặn biến trở qua lại thật nhanh và đếm số lần relay đổi.</li>
</ol><p><strong>Đạt khi:</strong> (a) bước 1: Ic ≈ 0,8308 mA ở 0,65 V và ≈ 5,7475 mA ở 0,70 V (gấp 6,9 lần); (b) bước 2: bão hoà bắt đầu ở Ib ≈ 1,37 mA (khớp dự đoán); (c) bước 3: in Rb = 330 Ω (gốc tính ≈ 364 Ω) và Ic/Ib thật ≈ 9,1; (d) Falstad: Rb = 560 Ω cho Vce vài phần mười volt, Rb lớn hơn thì Vce tăng dần; (e) Wokwi: relay đổi trạng thái không quá ~2 lần mỗi giây dù vặn nhanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">BJT (Bipolar Junction Transistor — transistor lưỡng cực)</span><span class="v">Linh kiện ba lớp bán dẫn, hai tiếp giáp PN, dòng nhỏ ở nền điều khiển dòng lớn ở góp.</span></div>
<div class="kv"><span class="k">Cực nền / góp / phát (Base / Collector / Emitter)</span><span class="v">Ba chân: B điều khiển, C nhận dòng chính từ tải, E là đầu ra của dòng (thường nối đất với NPN).</span></div>
<div class="kv"><span class="k">NPN / PNP</span><span class="v">Hai kiểu xếp lớp; NPN bật khi nền cao hơn phát ~0,6–0,7 V, PNP bật khi phát cao hơn nền ~0,6–0,7 V.</span></div>
<div class="kv"><span class="k">hFE / β (current gain — hệ số khuếch đại dòng)</span><span class="v">Ic/Ib ở vùng tuyến tính; không cố định, đổi theo mã, dòng, nhiệt độ.</span></div>
<div class="kv"><span class="k">Vùng ngắt / tuyến tính / bão hoà (cutoff / active / saturation)</span><span class="v">Ba trạng thái làm việc; công tắc chỉ nên ở ngắt hoặc bão hoà.</span></div>
<div class="kv"><span class="k">Vce(sat)</span><span class="v">Điện áp góp–phát khi bão hoà, vài phần mười volt; tra datasheet theo dòng.</span></div>
<div class="kv"><span class="k">Hệ số ép (forced beta)</span><span class="v">Tỉ lệ Ic/Ib cố ý chọn nhỏ (ví dụ 10) để bão hoà chắc dù β thật thấp.</span></div>
<div class="kv"><span class="k">Điện trở kéo xuống (pull-down)</span><span class="v">Điện trở nối nền xuống đất để giữ mức 0 khi chân thả nổi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>BJT là hai tiếp giáp PN ghép lưng, ba chân B–C–E; NPN dùng phía thấp, PNP phía cao.</li>
<li>Ở vùng tuyến tính Ic ≈ β × Ib, nhưng β không cố định; Vbe chỉ nhích rất ít (≈ 0,6–0,8 V) khi dòng đổi nhiều lần.</li>
<li>Làm công tắc thì chỉ ở ngắt hoặc bão hoà; mở lửng lơ thì transistor toả nhiệt lớn nhất.</li>
<li>Rb = (Vpin − 0,7) / (Ic / 10), làm tròn xuống E12, rồi kiểm Ib thật không vượt giới hạn chân.</li>
<li>NPN phía cao mất khoảng một Vbe; PNP từ chân 3,3 V cho tải 5 V không tắt được.</li>
<li>Tải cuộn dây cần diode dập xung; nền cần điện trở kéo xuống; firmware nên chống đóng–cắt dồn dập.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Thấy dòng electron và điện áp chạy trong mạch NPN, thử đổi Rb ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip/Atmel)</span><span class="lc-sub">Mục Absolute Maximum Ratings và DC Characteristics: giới hạn dòng mỗi chân dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">SparkFun Learn</span><span class="lc-sub">Kho hướng dẫn điện tử cho người mới, có bài về transistor và đồng hồ vạn năng.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Chạy sketch relay ở mục 🔌 B, không cần đăng nhập.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — MOSFETs: switching motors and LED strips from a 3.3 V pin|||3.4 — MOSFET: đóng ngắt động cơ, dải LED từ chân 3,3 V",
      slug: "emb-3-4-mosfet",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cổng cách điện, chọn MOSFET logic-level cho chân 3,3 V, dựng công tắc phía thấp có Rg, Rpd và diode dập xung, tính Rds(on) và tản nhiệt bằng chương trình C/Node chạy thật, rồi thử trên Falstad và Wokwi mà không cần phần cứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · MOSFET</span>
<h2>A MOSFET is a switch controlled by voltage on an insulated "gate": the gate draws almost no current, so a 3.3 V microcontroller pin can switch a motor or an LED strip of several amps — provided you pick a logic-level part, build a proper low-side stage, and watch Rds(on) and heat</h2>
<p class="lead">In lesson 3.3 you saw that a BJT must be "fed" a base current all the time, and that for loads of a few hundred mA the base current already exceeds what a 3.3 V pin can give. This lesson teaches its successor: the MOSFET. You will learn why an insulated gate draws almost no current, why a "1.5 V threshold" does not mean "fully on at 1.5 V", how to build the standard low-side stage with a gate resistor, a pull-down resistor and a flyback diode, how to compute heat from Rds(on) (with programs that really ran), and then you will try it on Falstad and Wokwi with no hardware.</p>

<h3>0. Why we need it: a small pin, a big load, and the BJT running out of breath</h3>
<p><strong>Everyday picture.</strong> Lesson 3.3 compared a BJT to a small tap that must keep running to lift a big valve. A MOSFET is different: think of a <em>sealed membrane</em> lying on a soft hose. You only <em>press</em> on the membrane (apply a pressure); not a drop of water has to flow through the membrane, yet the soft hose below is squeezed open and the water in the big pipe rushes through. "The membrane lets no water through" is the <strong>insulated gate</strong>; "pressing on the membrane" is <strong>applying a voltage to the gate</strong>.</p>
<p>Real situations you will meet:</p>
<ul>
<li><strong>IOT102 group project:</strong> your team wants decorative lighting from a 12 V LED strip, or a small fan for a smart-home model. Plug it straight into an Arduino pin? Program 08 computes that an assumed 14.4 W strip at 12 V needs 1.2 A, about 30 times the 40 mA absolute maximum of one ATmega328P pin (Microchip datasheet, section 28.1). Plugging it in burns the pin, sometimes the whole chip.</li>
<li><strong>ESP32 at 3.3 V:</strong> the pin only outputs 3.3 V. A BJT needs base current, and the bigger the load the bigger the base current (lesson 3.3 gave concrete warnings). A logic-level MOSFET solves this much more neatly.</li>
<li><strong>Everything "big" in a smart home:</strong> fans, mini water pumps, LED cove lighting, 12 V solenoid valves — almost always a MOSFET (or a module containing one) sits between the microcontroller and the load.</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 lesson 4.1</a> (digitalWrite) and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">lesson 5.3</a> (analogWrite fading an RGB LED): there you only drove small LEDs. This lesson goes deeper: what sits <em>behind</em> the output pin when the load is big, why wiring it directly is wrong, and what your PWM signal really does to a transistor.</p>
<div class="callout danger"><p><strong>Safety first.</strong> This lesson only works with low-voltage supplies (5 V, 9 V, 12 V). <strong>Do not touch 220 V mains without a qualified person guiding you</strong>; a home-built MOSFET is not how a beginner switches 220 V — use a certified isolated relay module, or simulate only. Never wire a motor, relay or power LED strip directly to a microcontroller pin. A LiPo battery can deliver enormous current when shorted — always use a fuse or protection circuit. MOSFETs are very sensitive to static electricity (section 9): touch an earthed metal object before handling them.</p></div>

<h3>1. The insulated gate: how a MOSFET is built</h3>
<p>The full name: <strong>MOSFET</strong> = Metal–Oxide–Semiconductor Field-Effect Transistor. Reading from top to bottom is reading the actual layers: <em>metal</em> (the gate) · <em>oxide</em> (the insulating layer, originally silicon dioxide, SiO₂) · <em>semiconductor</em> (silicon). The MOSFET was made by Mohamed Atalla and Dawon Kahng at Bell Labs in 1959 — the very transistor that lesson 0.2 called the "switch" inside a CPU, and that lesson 3.5 will combine into CMOS logic gates.</p>
<p>The picture above (an illustration) is a cross-section of an N-channel MOSFET. Notice three things: two n-type "pockets" (source and drain) sit inside a p-type body; between the pockets is a p-type region; above that region is a very thin oxide layer and a metal plate (the gate). If the picture does not show, use the layer stack below — the meaning is identical.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Gate (G)</span><span class="lz-v">A metal (or polysilicon) plate — the control pin. It has NO electrical connection to the rest.</span></div>
<div class="lz-layer"><span class="lz-k">Oxide layer</span><span class="lz-v">Very thin and insulating: DC current cannot pass. This is the "sealed membrane".</span></div>
<div class="lz-layer"><span class="lz-k">Source (S) · Drain (D)</span><span class="lz-v">Two n-type pockets on either side. The load's main current flows from drain to source.</span></div>
<div class="lz-layer"><span class="lz-k">p-type body (substrate)</span><span class="lz-v">A block of p-type silicon (lesson 3.1). In a discrete MOSFET the body is usually tied to the source inside the package.</span></div>
</div>
<p>How it works (read together with lessons 3.1 and 3.2 on n-type/p-type and the depletion region):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vgs = 0</span><span class="lz-t">No channel</span><span class="lz-d">Between source and drain is a p-type region: two PN junctions back to back, no current. The switch is OPEN.</span></div>
<div class="lz-step"><span class="lz-k">Vgs rising</span><span class="lz-t">A positive gate attracts electrons</span><span class="lz-d">The gate is more positive than the source, so the field through the oxide pushes holes away and pulls electrons to the surface under the oxide.</span></div>
<div class="lz-step"><span class="lz-k">Vgs &gt; Vth</span><span class="lz-t">An n-channel forms</span><span class="lz-d">Enough electrons gather to make an n-type "path" joining source and drain. Current starts to flow.</span></div>
<div class="lz-step"><span class="lz-k">Higher Vgs</span><span class="lz-t">A thicker channel</span><span class="lz-d">More electrons, so the drain–source resistance (Rds) gets smaller.</span></div>
</div>
<p>Two consequences worth remembering:</p>
<ul>
<li><strong>The gate behaves like a capacitor.</strong> Gate plate, oxide, channel: two plates separated by an insulator (↪ lesson 2.2 on capacitors). Once settled, a capacitor passes no DC current, so the gate draws almost nothing. But <em>every time the level changes</em>, the capacitor must be charged or discharged, which is a short current pulse (section 6 computes it).</li>
<li><strong>"Enhancement" type:</strong> the MOSFETs common in microcontroller projects are OFF at Vgs = 0 and turn on only when the gate is high enough above the source. (There is a depletion type that is ON by default; it is rare in kits and not covered here.)</li>
</ul>
<p><strong>P-channel.</strong> Swap n and p and you get a P-channel MOSFET: it conducts when the gate is <em>lower</em> than the source. This lesson focuses on N-channel (easiest, lowest resistance); P-channel appears in section 5 for the high-side switch.</p>
<p><strong>Body diode.</strong> A discrete power MOSFET contains a parasitic diode from source to drain (anode on the source, cathode on the drain for N-channel). In a normal low-side circuit it is reverse-biased and invisible; but if you connect the supply backwards or current flows the wrong way, it conducts — one reason you need to know it exists.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up G, D, S by BJT habit.</strong> The TO-220 package of many MOSFETs has the pin order G–D–S, but manufacturers differ, and the drain is usually also connected to the metal tab behind. Swapping G and S means the circuit does not work; swapping D risks a short. <strong>How to avoid it:</strong> open the datasheet of the exact part number, read the pinout drawing for the right package view (lesson 2.5), and only then plug it in.</p></div>

<h3>2. Three operating regions — and why "saturation" in a MOSFET means the OPPOSITE of a BJT</h3>
<p>To understand the shape we use a simple square-law model (enough to predict the trend; real numbers always come from the datasheet). Let <code>Vov = Vgs − Vth</code> ("overdrive voltage"):</p>
<table>
<thead><tr><th>Region</th><th>Condition</th><th>Drain current formula</th><th>Meaning for a switch</th></tr></thead>
<tbody>
<tr><td>Cutoff</td><td>Vgs ≤ Vth</td><td>Id = 0</td><td>Switch OPEN — what we want.</td></tr>
<tr><td>Linear / triode (ohmic)</td><td>Vgs &gt; Vth and Vds &lt; Vov</td><td>Id = k·(Vov·Vds − Vds²/2)</td><td>Behaves like a small <strong>resistor Rds(on)</strong>: switch CLOSED — what we want.</td></tr>
<tr><td>Saturation</td><td>Vgs &gt; Vth and Vds ≥ Vov</td><td>Id = k/2·Vov² (nearly constant)</td><td>Behaves like a <strong>current source</strong>: the current is locked at a value set by Vgs, Vds can be large, so heat. NOT a closed switch.</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Mind the wording.</strong> In a BJT (lesson 3.3) "saturation" is the fully CLOSED switch state. In a MOSFET "saturation" is the region where current is locked and the voltage drop is large — what we AVOID in a switch; the closed switch lives in the "linear" region. One word, two opposite meanings; when reading foreign books, check which transistor they mean.</p></div>
<p>The two functions below are the model, and program 01 really ran it. In the deep linear region (very small Vds) the formula collapses to <code>Rds(on) ≈ 1 / (k·Vov)</code>: the higher the gate above the threshold, the lower the resistance. The function <code>mos_id</code> returns the current for the three regions of the table; <code>INFINITY</code> (from <code>math.h</code>) is how we say "does not conduct".</p>
<pre><code class="language-c">// vth = gate threshold voltage, k = transconductance factor (A/V^2), vov = vgs - vth
// cutoff:     vgs &lt;= vth        -&gt; id = 0
// linear (triode) region: vds &lt; vov -&gt; id = k * (vov * vds - vds^2 / 2)
// saturation region: vds &gt;= vov -&gt; id = k / 2 * vov^2 (a current source)
double mos_id(double vgs, double vds, double vth, double k) {
  double vov = vgs - vth;
  if (vov &lt;= 0.0) return 0.0;
  if (vds &lt; vov) return k * (vov * vds - vds * vds / 2.0);
  return k / 2.0 * vov * vov;
}
// on-resistance at very small vds: Rds(on) ~ 1 / (k * vov)
double mos_rds_on(double vgs, double vth, double k) {
  double vov = vgs - vth;
  return vov &lt;= 0.0 ? INFINITY : 1.0 / (k * vov);
}</code></pre>
<p>Two <em>assumed</em> parts (same k = 13 A/V², different thresholds): A "standard-level" Vth = 3.0 V, B "logic-level" Vth = 1.5 V. The program prints the on-resistance against gate voltage:</p>
<div class="out">== A. Rds(on) vs gate voltage (assumed parts, k = 13 A/V^2) ==
part A: standard-level, Vth = 3.0 V   part B: logic-level, Vth = 1.5 V
Vgs_V    A_Rds_on_ohm     B_Rds_on_ohm    
0.0      off              off             
1.0      off              off             
1.5      off              off             
2.0      off              0.1538          
3.0      off              0.0513          
3.3      0.2564           0.0427          
4.5      0.0513           0.0256          
5.0      0.0385           0.0220          
10.0     0.0110           0.0090          </div>
<p>Reading the table: at Vgs = 3.3 V (exactly an ESP32 pin voltage), part A is only 0.3 V past its threshold so its Rds(on) is 0.2564 Ω — more than six times part B (0.0427 Ω). At 10 V, A finally drops to 0.0110 Ω. That is why a MOSFET advertised as "10 mΩ" can be terrible at 3.3 V: <em>an Rds(on) figure always comes with a specific gate voltage</em>.</p>
<p>The operating point with a real load matters even more. Put the MOSFET in series with a resistive load (a 12 V motor, 6 Ω ⇒ 2 A at most): the MOSFET and the load share the supply voltage, and we look for the Vds where both currents are equal (<code>solve_vds</code> finds it by bisection).</p>
<pre><code class="language-c">// operating point when the MOSFET is in series with a resistive load rl on supply vsup:
// find vds such that the MOSFET id = (vsup - vds) / rl (bisection)
double solve_vds(double vsup, double rl, double vgs, double vth, double k) {
  double lo = 0.0, hi = vsup;
  for (int i = 0; i &lt; 80; i++) {
    double mid = (lo + hi) / 2.0;
    double f = mos_id(vgs, mid, vth, k) - (vsup - mid) / rl;
    if (f &lt; 0.0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2.0;
}</code></pre>
<p>Run with gate 3.3 V, 5 V, 10 V:</p>
<div class="out">== B. Operating point: 12 V supply, 6 ohm motor (2 A max), low-side switch ==
part   Vgs_V  Vds_V    Id_A      P_mosfet_W region    
A      3.3    8.49     0.585     4.967      saturation (NOT a switch)
B      3.3    0.09     1.986     0.173      triode (switch ON)
A      5.0    0.08     1.987     0.155      triode (switch ON)
B      5.0    0.04     1.993     0.088      triode (switch ON)
A      10.0   0.02     1.996     0.044      triode (switch ON)</div>
<ul>
<li><strong>Row 1 (A, gate 3.3 V):</strong> the result is "saturation (NOT a switch)". The current is locked near 0.585 A, the motor gets less than a third of the current it needs, and the MOSFET carries 8.49 V at 4.967 W — it gets hot. This is a model, but the phenomenon is real: <em>a part of the wrong class for your gate voltage neither runs the load nor stays cool</em>.</li>
<li><strong>Row 2 (B, gate 3.3 V):</strong> Vds is only 0.09 V, current 1.986 A, loss 0.173 W: a well-closed switch.</li>
<li><strong>Rows 3–5:</strong> A needs about 5 V on its gate to close properly in this example, and 10 V is best.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "threshold 3 V" and thinking 3.3 V turns it on.</strong> Vgs(th) is only the point where a very small current starts (in datasheets it is usually measured at a drain current of micro-amps to a few hundred micro-amps). To turn it fully ON you must drive the gate well above the threshold. Part A (3 V threshold) at 3.3 V lands in saturation and burns; that is the classic beginner scenario. <strong>How to avoid it:</strong> do not pick by Vth; pick by the "Rds(on) @ Vgs = (the voltage you really apply)" line in the specification table.</p></div>

<h3>3. Logic-level MOSFETs: choosing the right type for a 3.3 V or 5 V pin</h3>
<p>"Logic-level" is the name for a MOSFET the manufacturer guarantees to turn on well with only a few volts on the gate — what a microcontroller pin can provide — instead of 10 V or more as with "standard-level" parts. Note: both are N-channel MOSFETs and are built the same way inside; they differ in oxide thickness and doping, hence in threshold and the Rds(on)-versus-Vgs curve. The power-MOSFET families of some makers mark logic-level parts with an "L" in the code (for example the IRLZ44N is logic-level, while the IRF540N is a standard-level part using a gate around 10 V). Do not rely on names; always read the datasheet.</p>
<table>
<thead><tr><th>What to check in the datasheet</th><th>What it means for you</th><th>Where it usually is</th></tr></thead>
<tbody>
<tr><td>Rds(on) at Vgs = 2.5 V / 4.5 V / 10 V</td><td>The on-resistance at YOUR gate voltage. If there is no row for 3.3 V, look at the 2.5 V or 4.5 V row and interpolate cautiously.</td><td>Electrical Characteristics, "Static"</td></tr>
<tr><td>Vgs(th)</td><td>The conduction threshold (a min–max range). Only tells you "below this it is surely off".</td><td>Electrical Characteristics</td></tr>
<tr><td>Vgs(max)</td><td>The maximum allowed gate voltage. Exceeding it punches through the oxide (see sections 5 and 9).</td><td>Absolute Maximum Ratings</td></tr>
<tr><td>Vds(max), Id(max)</td><td>The maximum voltage and current of the main circuit; for a coil load pick Vds(max) at least 2× the supply voltage (section 8), and pick Id(max) at or above the motor stall current with margin, not just the running current.</td><td>Absolute Maximum Ratings</td></tr>
<tr><td>Qg (total gate charge)</td><td>How much charge it takes to turn on; sets the switching speed (section 6).</td><td>Dynamic Characteristics</td></tr>
</tbody>
</table>
<p>A quick comparison to choose BJT or MOSFET for your load (a trend, not a rigid rule):</p>
<table>
<thead><tr><th>Criterion</th><th>BJT (lesson 3.3)</th><th>MOSFET (this lesson)</th></tr></thead>
<tbody>
<tr><td>Controlled by</td><td>Base current Ib (continuous)</td><td>Gate voltage Vgs (almost no current once settled)</td></tr>
<tr><td>When closed, the "drop"</td><td>Vce(sat), a few tenths of a volt, nearly fixed ⇒ loss proportional to I</td><td>Rds(on), a resistor ⇒ loss proportional to I² (much smaller at small-to-medium current, and parts with Rds(on) of a few mΩ exist for big currents; but with a fixed Rds(on), I² overtakes the BJT once the current is large enough — here from about 8–10 A, section 7)</td></tr>
<tr><td>Suits</td><td>Small loads (mini relay, buzzer, LEDs of tens of mA) when you want cheap and simple</td><td>Big loads, PWM, long-running loads, 3.3 V pins</td></tr>
<tr><td>Watch out for</td><td>Computing Rb, the forced gain</td><td>Choosing logic-level, static electricity, gate charging at fast PWM</td></tr>
</tbody>
</table>

<h3>4. The low-side switch: the standard stage you will build most often</h3>
<p>From lesson 3.3: "low-side" means the switch sits between the load and ground; the load connects straight to the positive supply. With an N-channel MOSFET: source (S) to ground, drain (D) to the load, gate (G) to the control pin. When the gate is high the channel conducts and current flows positive supply → load → drain → source → ground.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Load supply (+5/9/12 V) → load</div><div class="lz-nsub">Motor, LED strip, valve… connected from the positive terminal of a separate supply to the drain pin D. The bigger the load, the more it deserves its own supply (lesson 1.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Drain D → MOSFET → source S → ground</div><div class="lz-nsub">When on, the D–S stretch is a resistance Rds(on) of the order of tens of mΩ, so the voltage drop here is tiny.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Microcontroller pin → Rg → gate G</div><div class="lz-nsub">Rg (tens to hundreds of Ω) limits the gate-charging current pulse and reduces ringing (section 6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rpd: gate → ground (10 kΩ – 100 kΩ)</div><div class="lz-nsub">Holds the gate low while the pin is not yet configured (at power-up, reset, programming) — otherwise the gate floats and the load runs by itself.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Flyback diode across a coil load</div><div class="lz-nsub">Only needed when the load is a coil (motor, relay, valve): covered in lesson 2.3, recomputed in section 8.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">COMMON GROUND</div><div class="lz-nsub">The ground of the load supply must be joined to the microcontroller ground, otherwise the gate voltage "has no reference" and the MOSFET cannot know whether to be on or off.</div></div></div>
</div>
<p>Why this stage is safe for the microcontroller pin: the pin only sees a small capacitor (the gate) and a large resistor Rpd, a current of micro-amps to a few milliamps — while the amps of the load take another path (load supply → load → MOSFET → ground), not through the pin. That is exactly the message of lesson 3.3: "do not pull the load with a microcontroller pin".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the common ground.</strong> The motor has its own 9 V supply, the microcontroller runs from USB, and the two grounds are not joined ⇒ the gate relative to the source S (which sits at the load supply's ground) has no stable reference, so the circuit works sometimes and not others. <strong>How to avoid it:</strong> join the load supply ground to the microcontroller ground at one point (lesson 1.4). This is the most common fault when students build a remote-controlled car in the lab.</p></div>

<h3>5. The high-side switch, and why a 3.3 V pin cannot turn a P-channel MOSFET off</h3>
<p>Sometimes the load must be grounded permanently and the switch sits on the positive side (high-side) — for example so that the load shares the chassis ground with the rest. A P-channel MOSFET suits that, since its source S connects to +Vrail and it conducts when the gate is <em>lower</em> than the source by enough (negative Vgs). The trap: to turn it <em>off</em> the gate must be near Vrail.</p>
<p>If Vrail = 12 V and you wire the gate straight to a 3.3 V pin: with the pin high, Vgs = 3.3 − 12 = −8.7 V, still negative enough to turn it ON. It can never turn off. The functions below compute four cases (assuming |Vth| = 2 V), then a level-shifter circuit (a small N-channel MOSFET plus R2 pulls the gate to ground, R1 pulls it up to Vrail):</p>
<pre><code class="language-c">// High-side P-channel: source tied to +Vrail. It conducts when Vgs = Vgate - Vrail &lt; -|Vth|
double pch_vgs(double vgate, double vrail) { return vgate - vrail; }
int pch_on(double vgs, double vth_abs) { return vgs &lt; -vth_abs; }
// Level shifter: R1 pulls the gate up to +Vrail; a small N-channel MOSFET + R2 pulls the gate to ground when on
double gate_with_shifter(double vrail, double r1, double r2, int small_on) { return small_on ? vrail * r2 / (r1 + r2) : vrail; }</code></pre>
<div class="out">== A. 12 V rail, gate wired straight to the MCU pin (assumed |Vth| = 2 V) ==
pin level                  Vgs_V     P-MOSFET
3.3 V MCU, pin HIGH        -8.7      ON
3.3 V MCU, pin LOW         -12.0     ON
5 V MCU, pin HIGH          -7.0      ON
5 V MCU, pin LOW           -12.0     ON

== B. With a level shifter: R1 = 10k (gate to rail), R2 = 1k, small N-MOSFET ==
rail_V     small_FET      Vgs_V     P-MOSFET   limit check
12         ON (pin HIGH)  -10.9     ON         within limit
12         off (pin LOW)  0.0       off        within limit
24         ON (pin HIGH)  -21.8     ON         Vgs beyond the assumed 20 V limit: add a clamp
24         off (pin LOW)  0.0       off        within limit</div>
<ul>
<li>Table A: the 3.3 V pin driven high still gives Vgs = −8.7 V (ON); only a pin equal to Vrail itself would turn it off.</li>
<li>Table B: with the level shifter, a high pin turns on the small MOSFET ⇒ the gate is pulled down to about 1.09 V ⇒ Vgs = −10.9 V (on); a low pin ⇒ the gate rises to Vrail ⇒ Vgs = 0 (off). The logic is inverted (pin high = load on), as a user expects.</li>
<li>At Vrail = 24 V, Vgs reaches −21.8 V — beyond the assumed 20 V Vgs limit. The datasheet gives the real limit (many power MOSFETs are around ±20 V, some lower); with higher supplies you must add a divider or a Zener diode to clamp the gate.</li>
</ul>
<div class="callout ok"><p><strong>Tip for beginners.</strong> If you do not need a grounded load, choose an N-channel low-side switch — easier, cheaper and fewer traps. When high-side is mandatory, use a ready-made switch module (with the level shifter included) or a dedicated gate-driver IC; general 5 V / 3.3 V level shifting is taught in lesson 4.4.</p></div>

<h3>6. Charging the gate, the Rg resistor, and switching loss (PWM)</h3>
<p>The gate is a capacitor (section 1). To turn on, the microcontroller pin must push a quantity of charge <strong>Qg</strong> (total gate charge, listed in the datasheet) into it; the charging speed is the current Ig through the resistor Rg: edge time t ≈ Qg / Ig. During this edge the MOSFET is between "open" and "closed", with both voltage and current present, so it dissipates heat — the <strong>switching loss</strong>, growing with PWM frequency.</p>
<p><strong>What is the "plateau"?</strong> While the gate charges, Vgs stops near one level (a few volts) for a while, as the drain voltage Vds falls; most of Qg is delivered during this flat stretch (the Miller plateau). So (Vpin − Vplateau)/Rg is used as an approximate charging current. This is a rough estimate, and the 2.5 V is an assumption: read the real value from the datasheet gate-charge curve.</p>
<p>Program 03 (assuming Qg = 30 nC, a 5 V pin, a 2.5 V "plateau" voltage) computes three things: charging time versus Rg, switching loss versus Rg and frequency, and the effect of the pull-down resistor Rpd.</p>
<pre><code class="language-c">// Gate charging time: t = Qg / Ig, with Ig ~ (Vpin - Vplateau) / Rg
double gate_current(double vpin, double vplateau, double rg) { return (vpin - vplateau) / rg; }
double gate_time(double qg, double ig) { return qg / ig; }

// Gate divider: Rg in series, Rpd pulls down to ground. Real gate voltage when the pin is high:
double gate_voltage(double vpin, double rg, double rpd) { return vpin * rpd / (rg + rpd); }

// Approximate switching loss (two edges, each vds*id/2 for time t):
// P = 0.5 * Vds * Id * (t_rise + t_fall) * f
double switching_loss(double vds, double id, double t_edge, double f) { return 0.5 * vds * id * (2.0 * t_edge) * f; }</code></pre>
<p>Part A — gate charging time versus Rg:</p>
<div class="out">== A. Gate charging: Qg = 30 nC (assumed), pin 5 V, plateau 2.5 V ==
Rg_ohm     Ig_mA        t_edge_us     
220        11.36        2.64          
1000       2.50         12.00         </div>
<p>Part B — switching loss with a 12 V, 2 A load; 490 Hz and 980 Hz are the default <code>analogWrite</code> frequencies on the UNO (pins 5 and 6 run about 980 Hz, the other PWM pins about 490 Hz — docs.arduino.cc), and 20 kHz is a frequency often used for motors so they stop whining:</p>
<div class="out">== B. Switching loss, 12 V, 2 A load (duty effect ignored) ==
Rg_ohm     f_Hz       edge_us    P_switch_W     note
220        490        2.64       0.031          ok
220        980        2.64       0.062          ok
220        20000      2.64       1.267          hot
1000       490        12.00      0.141          ok
1000       980        12.00      0.282          ok
1000       20000      12.00      5.760          hot
10000      490        120.00     1.411          hot
10000      980        120.00     2.822          hot
10000      20000      120.00     57.600         edges longer than the period: NOT a switch
(for comparison, conduction loss at 2 A, 25 mohm = 0.100 W)</div>
<p>Lessons from the table: (1) Rg 220 Ω at 490 Hz: switching loss 0.031 W, smaller than even the conduction loss of 0.100 W. (2) Same Rg at 20 kHz: 1.267 W — "hot". (3) Rg 10 kΩ: the edge is as long as 120 µs; at 20 kHz one period is only 50 µs, so the edge is longer than the period ⇒ the MOSFET is no longer a switch, just a floating resistor in between. The formula is very rough (it treats both edges as triangles); use it to compare orders of magnitude, not to replace a measurement.</p>
<p>Part C — the pull-down resistor Rpd with the same 220 Ω Rg on a 3.3 V pin:</p>
<div class="out">== C. Gate pull-down Rpd with a 220 ohm Rg, 3.3 V pin ==
Rpd_ohm    Vgate_V        pin_extra_mA  
1000       2.705          2.705         
10000      3.229          0.323         
100000     3.293          0.033         </div>
<ul>
<li>Rpd = 1 kΩ: the gate voltage is only 2.705 V (Rg and Rpd form a divider) and the pin wastes 2.7 mA — useless, and it even weakens the turn-on.</li>
<li>Rpd = 10 kΩ: 3.229 V, costing 0.323 mA: reasonable. Rpd = 100 kΩ: 3.293 V, costing 0.033 mA: almost no effect, but noise gets in more easily. Around 10 kΩ–100 kΩ is the usual range.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — omitting Rg, or making it too large.</strong> Omit Rg: the microcontroller pin charges the gate capacitor with a current pulse limited only by its own output resistance, and long wires plus the gate form a ringing oscillation; the pin takes the pulse. Rg too large: the edges are too slow, the MOSFET lingers in the in-between region (table B) and gets hot. <strong>How to avoid it:</strong> for a microcontroller pin and PWM of a few hundred Hz to a few tens of kHz, Rg of tens to hundreds of Ω is a starting point, then measure heat and waveform; for fast PWM or a big MOSFET use a gate-driver IC.</p></div>

<h3>7. Rds(on), power and heat sinking: why even a big MOSFET gets warm</h3>
<p>When fully on, a MOSFET is a resistor Rds(on). The power turned into heat is <code>P = I² × Rds(on)</code> (↪ lesson 1.2: P = V × I and V = I × R). Assumed example: Rds(on) = 25 mΩ, current 2 A: P = 2² × 0.025 = 0.1 W. A small number — but it grows with the <em>square</em> of the current: 10 A gives 2.5 W. Two more things make the problem harder:</p>
<ul>
<li><strong>Rds(on) rises when hot.</strong> Hot silicon makes electrons move less freely, so resistance rises — datasheets have a normalised Rds(on)-versus-temperature graph. Hotter ⇒ larger Rds ⇒ more power ⇒ hotter still: a feedback loop. We solve it by iterating until the temperature settles (or passes the limit).</li>
<li><strong>Thermal resistance Rθ (°C/W):</strong> every watt dissipated raises the junction temperature by that many °C above the surroundings: <code>Tj = Ta + P × Rθ</code>. A bare package has a large Rθ; adding a heat sink or a copper area on the PCB lowers Rθ a lot.</li>
</ul>
<p>Program 02 uses these assumptions: Rds(25 °C) = 25 mΩ, a temperature factor of 0.007 per °C (so that Rds nearly doubles at 150 °C), ambient 25 °C, a junction limit of 150 °C, Rθ = 62 °C/W with no heat sink and 8 °C/W with a well-fitted heat sink (all illustrative assumptions). The P_BJT column is the loss of an assumed BJT with Vce(sat) = 0.2 V at the same current, for comparison with lesson 3.3.</p>
<pre><code class="language-c">// Rds(on) rises when hot: Rds(T) = rds25 * (1 + alpha * (T - 25)) (alpha assumed)
double rds_at(double rds25, double alpha, double tj) { return rds25 * (1.0 + alpha * (tj - 25.0)); }

// Solve the steady temperature: Tj = Ta + P * rtheta, with P = I^2 * Rds(Tj). Iterate until it settles.
// Returns -1 if it exceeds tj_max (no safe steady state).
double steady_tj(double i, double rds25, double alpha, double ta, double rtheta, double tj_max) {
  double tj = ta;
  for (int k = 0; k &lt; 200; k++) {
    double p = i * i * rds_at(rds25, alpha, tj);
    double next = ta + p * rtheta;
    if (next &gt; tj_max) return -1.0;
    if (next - tj &lt; 0.001 &amp;&amp; tj - next &lt; 0.001) return next;
    tj = next;
  }
  return tj;
}</code></pre>
<div class="out">== Assumptions: Rds25 = 25 mohm, alpha = 0.007 /C, Ta = 25 C, limit Tj = 150 C ==
== no heat sink: 62 C/W    with heat sink: 8 C/W ==
I_A    P_cold_W     P_BJT_W      Tj_free_C      Tj_sink_C     
0.5    0.006        0.100        25.4           25.1          
1.0    0.025        0.200        26.6           25.2          
2.0    0.100        0.400        31.5           25.8          
5.0    0.625        1.000        78.2           30.2          
8.0    1.600        1.600        OVER LIMIT     39.1          
10.0   2.500        2.000        OVER LIMIT     48.3          
15.0   5.625        3.000        OVER LIMIT     90.7          </div>
<ul>
<li><strong>Small currents (0.5–2 A):</strong> the MOSFET barely warms (Tj under 32 °C with no heat sink); the BJT loses 4 times more at 2 A (0.4 W against 0.1 W) because Vce(sat) is not as small as Rds(on).</li>
<li><strong>5 A:</strong> 0.625 W cold, the junction reaches 78.2 °C with no heat sink; with a heat sink only 30.2 °C.</li>
<li><strong>8 A and above, no heat sink:</strong> "OVER LIMIT" — the temperature passes 150 °C and the feedback does not stop at a safe level. With the 8 °C/W heat sink it is still fine up to 15 A (90.7 °C).</li>
</ul>
<div class="callout ok"><p><strong>A practical rule.</strong> Compute P = I² × Rds(on) (at working temperature, not 25 °C). If P is only tens of mW — nothing needed. About half a watt — pay attention, measure. From around a watt upward, add a copper area or heat sink, or choose a MOSFET with a smaller Rds(on). All thresholds here are suggestions; the final number must come from measuring case temperature at the real load.</p></div>
<p>A small tool for quick tries (Node.js, which you already have): program 06 takes the supply voltage, the gate voltage, the load current, Rds(on) <em>at exactly that gate voltage</em> (in mΩ), Rθ and ambient temperature. Remember: it is only a calculation based on assumptions; the result must always be checked against the datasheet.</p>
<pre><code class="language-javascript">// The temperature factor alpha is an ASSUMPTION (Rds rises when hot); replace it with the normalised graph in your datasheet.
export function check({ vsup, vgate, iload, rds25, rtheta, ta, alpha = 0.007, tjmax = 150 }) {
  let tj = ta, p = 0;
  for (let k = 0; k &lt; 200; k++) {
    const rds = rds25 * (1 + alpha * (tj - 25));
    p = iload * iload * rds;
    const next = ta + p * rtheta;
    if (next &gt; tjmax) return { p, tj: next, ok: false, why: &#96;Tj would exceed &#36;{tjmax} C&#96; };
    if (Math.abs(next - tj) &lt; 0.001) return { p, tj: next, ok: true };
    tj = next;
  }
  return { p, tj, ok: true };
}</code></pre>
<p>Run 1: supply 12 V, gate 5 V, load 2 A, Rds(on) 25 mΩ (the value at 5 V), Rθ 62, Ta 25:</p>
<div class="out">input: supply=12 V, gate drive=5 V, load=2 A, Rds(on)@5 V=25 mohm, Rtheta=62 C/W, Ta=25 C
voltage across the switch when ON ~ 0.050 V (cold)
power in the MOSFET (hot, steady) = 0.105 W
junction temperature = 31.5 C
verdict: OK as a switch (check Vds(max), Id(max) and Vgs(max) in the datasheet too)</div>
<p>Run 2: the same part but an 8 A load, gate 3.3 V and still no heat sink:</p>
<div class="out">input: supply=12 V, gate drive=3.3 V, load=8 A, Rds(on)@3.3 V=25 mohm, Rtheta=62 C/W, Ta=25 C
voltage across the switch when ON ~ 0.200 V (cold)
power in the MOSFET (hot, steady) = 2.711 W
junction temperature = above 150 C (no safe steady state)
verdict: REJECT - Tj would exceed 150 C; use a heat sink or a lower Rds(on)</div>

<h3>8. LED strips and motors: two real loads, two kinds of trouble</h3>
<h4>8.1. A 12 V LED strip — a resistive load, PWM dimming</h4>
<p>A common 12 V LED strip already has current-limiting resistors on the strip, so you no longer compute an LED resistor (unlike lesson 2.4); you simply supply 12 V and switch it. A single-colour strip has two wires (+12 V and the return); an RGB strip commonly has four: one common +12 V wire and three colour wires — each colour wire goes through its own low-side MOSFET. The current to know is on the strip label (watts or amps); the example below assumes a 12 V strip of 14.4 W in total.</p>
<p>Dimming with PWM (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Already covered in IOT102 lesson 5.1</a>): switch on and off very fast, and the average brightness is proportional to the on-time fraction (duty cycle). What is new here: the strip's average current is also proportional to the duty, the MOSFET only loses I² × Rds while on, and the human eye does not see "half bright" at 50 % duty (gamma).</p>
<pre><code class="language-c">// Strip current at full brightness: I = P / V
double strip_current(double watts, double volts) { return watts / volts; }
// Gamma: the eye sees "half bright" not at 50 % duty. duty = 255 * perceived^gamma (gamma 2.2 is a common assumption)
uint8_t duty_for_perceived(double perceived, double gamma) { return (uint8_t)lround(255.0 * pow(perceived, gamma)); }</code></pre>
<div class="out">== A. Strip: 14.4 W at 12 V ==
full current = 1.20 A = 1200 mA
ATmega328P absolute max per I/O pin = 40 mA -&gt; the strip needs 30 times that

== B. PWM dimming through a low-side MOSFET (Rds(on) = 25 mohm, assumed) ==
duty_%   I_avg_A      P_strip_W      P_mosfet_mW     
0        0.000        0.00           0.00            
25       0.300        3.60           9.00            
50       0.600        7.20           18.00           
75       0.900        10.80          27.00           
100      1.200        14.40          36.00           

== C. Gamma 2.2: duty needed for a perceived brightness ==
perceived_%    duty_0_255   duty_%    
10             2            0.8       
25             12           4.7       
50             55           21.6      
75             135          52.9      
100            255          100.0     </div>
<ul>
<li>Part A: the strip needs 1.2 A; one ATmega328P pin withstands 40 mA at most (an absolute maximum, not an everyday level) ⇒ the strip needs 30 times that. A MOSFET is mandatory.</li>
<li>Part B: the MOSFET's average loss at 100 % duty is only 36 mW (with the assumed 25 mΩ Rds(on)) — small; the switching loss of section 6 is not included.</li>
<li>Part C: for the eye to see "50 % bright", with gamma 2.2 (a common assumption) the duty needed is only ≈ 21.6 % (value 55 on the 0–255 scale). Without gamma correction the strip looks "fully on" very early and the dark steps are crowded into one place — why LED strips often look not smooth.</li>
</ul>
<h4>8.2. A DC motor — a coil load, and the reverse kick</h4>
<p>A motor is a coil, so it brings every trouble of lesson 2.3: current cannot change instantly, and when switched off the coil "demands" a high voltage to keep the current going. The formula: <code>v = L × di/dt</code>. If the MOSFET cuts a 2 A current in 1 µs and the motor has L = 2 mH, the formula demands 4000 V — a theoretical number (in reality parasitic capacitance and the MOSFET's own breakdown will limit it), but enough to destroy a MOSFET rated for a few tens of volts. A flyback diode gives the current a path to circulate and clamps the voltage near Vsupply + Vf.</p>
<pre><code class="language-c">// With a diode: after the MOSFET turns off, current circulates through the diode: L * di/dt = -(R * i + Vf)
// The drain voltage is clamped at about vsup + vf.
double decay_step(double i, double r, double l, double vf, double dt) {
  double next = i - (r * i + vf) / l * dt;
  return next &gt; 0.0 ? next : 0.0;
}
// Without a diode: if the current is forced to 0 within t_off the coil demands v = L * i0 / t_off (THEORETICAL formula)
double kick_voltage(double l, double i0, double t_off) { return l * i0 / t_off; }</code></pre>
<div class="out">== Motor model (assumed): R = 6 ohm, L = 2 mH, supply 12 V, running current 2.0 A ==

== A. WITH a flyback diode (Vf = 0.7 V): current after the MOSFET turns off ==
t_us       i_A       
0          2.000     
100        1.451     
200        1.044     
400        0.520     
800        0.075     
1200       0.000     
current reaches 0 after about 965 us; drain peak = 12.7 V (supply + Vf)

== B. WITHOUT a diode: voltage the coil would demand (theory only) ==
cut_time_us    v_demand_V    
100            40            
10             400           
1              4000          
a MOSFET with Vds(max) = 30 V (assumed) would be pushed far past its limit</div>
<ul>
<li>Part A: with a diode, the 2 A current decays to 0 in about 965 µs, and the drain voltage only rises to 12.7 V (supply + Vf). The current does not vanish at once but "drains" through the diode — the decay time is proportional to L.</li>
<li>Part B: with no diode, if the current is cut in 100 µs / 10 µs / 1 µs the coil demands 40 V / 400 V / 4000 V. A 30 V MOSFET (assumed) is pushed past its limit in all three cases.</li>
</ul>
<p>Three more practical points about motors: (1) the <strong>start-up / stall current</strong> is many times the running current (read "stall current" in the motor datasheet), so size the MOSFET for the stall current or add a fuse; (2) PWM-switching makes the motor run slower — at too low a frequency you hear a whine (lessons 7.2, 9.4); (3) use a <strong>soft start</strong> (section 10) so the supply is not jolted. Reversing direction needs an H-bridge (lesson 9.4), not a single MOSFET.</p>
<p><strong>Why the body diode does not replace the external flyback diode.</strong> The body diode of a small MOSFET is usually slow and rated for low current, so for a coil load still fit an external fast or Schottky diode across the coil. Also, an H-bridge risks two MOSFETs of one leg conducting at once (shoot-through, a short across the supply); we study that in lesson 9.4.</p>
<p><strong>Rating margin for real motors.</strong> Choose Vds(max) ≥ 2× the supply voltage for coil loads, and Id(max) ≥ the stall current with headroom, not only the running current.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a flyback diode fitted backwards or in the wrong place.</strong> The diode must oppose the normal current (cathode toward +Vsupply, anode toward the drain) and sit in parallel with the coil, close to the coil. Fitted backwards it conducts like a wire when switched on ⇒ a short from supply through diode and MOSFET. <strong>How to avoid it:</strong> check that the white stripe (cathode) points toward +; run it on Falstad before wiring the real thing.</p></div>

<h3>9. Real life: common faults, static electricity and the chip shortage</h3>
<ul>
<li><strong>A floating gate at power-up:</strong> with no Rpd, the MOSFET turns itself on because of charge stored on the gate or noise getting in; the fan/motor spins as soon as you plug in USB. Fix: Rpd of 10 kΩ–100 kΩ (section 4) and set the OFF level before making the pin an output (section 10).</li>
<li><strong>"The part says 10 mΩ yet it is hot":</strong> that figure is measured at Vgs 10 V; you apply 3.3 V. Read Rds(on) at the right Vgs (sections 2–3).</li>
<li><strong>Forgetting the common ground</strong> (section 4) or <strong>forgetting the diode</strong> on a coil load (section 8).</li>
<li><strong>A cool MOSFET but a weak motor:</strong> usually a voltage drop in thin wires or a weak supply, not the MOSFET; measure the voltage directly at the load terminals while running.</li>
<li><strong>Static electricity (ESD):</strong> the gate oxide is very thin; a spark from a woollen sleeve or a finger can puncture it without you seeing anything, after which the MOSFET has a "shorted gate" or leaks. Hold parts by the body, touch an earthed metal object first, store loose MOSFETs in anti-static bags or foam; many power MOSFETs have no gate-protection diodes, so they are more sensitive than a microcontroller pin.</li>
<li><strong>A gate driven beyond Vgs(max):</strong> as in section 5 with a 24 V supply; the oxide breaks down and the part is permanently damaged.</li>
</ul>
<p><strong>A supply-chain story.</strong> During the 2020–2023 chip shortage, many semiconductor parts (not only microcontrollers but also discrete power parts) had very long lead times or were out of stock (as industry reports described; no figures given here); many design teams had to change part numbers midway. A career lesson: when picking a MOSFET, write at least one alternative part with equivalent specifications into the bill of materials (BOM) and choose by specifications (Vds, Id, Rds(on) at Vgs, Qg), not only by part name.</p>
<div class="callout warn"><p><strong>Link to your group project.</strong> In the report, state which MOSFET you used, its Rds(on) at what Vgs, the real current and the measured case temperature. Lecturers and reviewers prefer checkable numbers to "it runs fine".</p></div>

<h3>10. Inside the chip and the firmware: the gate-control pin is one bit in a register</h3>
<p>On the UNO, pin 9 is bit 1 of port B (PB1) and is also an output of timer Timer1 (named OC1A) — lesson 7.2 teaches it properly. For firmware that drives a MOSFET gate there are two special points:</p>
<ol>
<li><strong>Initialisation order.</strong> After reset every pin is a floating input. Two registers: <code>DDRB</code> (bit = 1: output) and <code>PORTB</code> (as an output: the level; as an input: bit = 1 enables the weak internal pull-up). For an N-channel gate (OFF = low), <code>pinMode(OUTPUT)</code> drives the pin low right away, so it is safe. For a driver where OFF = HIGH (for example the P-channel level shifter of section 5), if you set <code>DDRB</code> first the pin dips low for an instant and the load switches on by mistake. The correct way: set <code>PORTB</code> first (the pull-up is on while still an input) and only then <code>DDRB</code> — which is what calling <code>digitalWrite(pin, HIGH)</code> before <code>pinMode(pin, OUTPUT)</code> does on AVR. Program 05 simulates this with fake registers.</li>
<li><strong>Soft start.</strong> Instead of jumping from 0 to 100 % duty, increase step by step (for example add 32 on the 0–255 scale every 20 ms): the start-up current of a motor or LED strip is gentler and the supply sags less.</li>
</ol>
<p>Two C techniques used in program 05, explained briefly: <code>1u &lt;&lt; n</code> makes a number with exactly bit n equal to 1; <code>reg |= (1u &lt;&lt; n)</code> sets bit n to 1 and keeps the other bits; <code>reg &amp;= ~(1u &lt;&lt; n)</code> clears bit n to 0 (<code>~</code> flips every bit). The keyword <code>volatile</code> is not needed in this fake program because the "registers" are ordinary variables; on a real chip it is mandatory so the compiler does not drop reads/writes (lesson 6.1).</p>
<pre><code class="language-c">#define BIT_SET(reg, n)   ((reg) |= (uint8_t)(1u &lt;&lt; (n)))
#define BIT_CLEAR(reg, n) ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (n)))
#define BIT_READ(reg, n)  (((reg) &gt;&gt; (n)) &amp; 1u)

// Pin state by AVR rules: DDR=1 is an output (PORT decides the level);
// DDR=0 is an input: PORT=1 enables the weak internal pull-up, PORT=0 floats (Hi-Z)
const char *pin_state(uint8_t ddr, uint8_t port, int n) {
  if (BIT_READ(ddr, n)) return BIT_READ(port, n) ? "HIGH (driven)" : "LOW (driven)";
  return BIT_READ(port, n) ? "weak pull-up" : "Hi-Z (floating)";
}</code></pre>
<pre><code class="language-c">// Soft start: each call moves the compare value (0..255) toward the target by at most 'step'
uint8_t soft_step(uint8_t cur, uint8_t target, uint8_t step) {
  if (cur &lt; target) return (uint8_t)((target - cur) &gt; step ? cur + step : target);
  if (cur &gt; target) return (uint8_t)((cur - target) &gt; step ? cur - step : target);
  return cur;
}</code></pre>
<div class="out">== A. N-channel gate (OFF = LOW): safe order ==
after reset (needs the pull-down)  DDRB=0x00 PORTB=0x00  pin 9: Hi-Z (floating)
pinMode(9, OUTPUT)                 DDRB=0x02 PORTB=0x00  pin 9: LOW (driven)

== B. P-channel gate driver (OFF = HIGH): WRONG order ==
after reset                        DDRB=0x00 PORTB=0x00  pin 9: Hi-Z (floating)
DDRB first -&gt; pin goes LOW = ON!   DDRB=0x02 PORTB=0x00  pin 9: LOW (driven)
then PORTB -&gt; HIGH, too late       DDRB=0x02 PORTB=0x02  pin 9: HIGH (driven)

== C. P-channel gate driver (OFF = HIGH): RIGHT order ==
PORTB first (pull-up, still input) DDRB=0x00 PORTB=0x02  pin 9: weak pull-up
then DDRB -&gt; HIGH, never LOW       DDRB=0x02 PORTB=0x02  pin 9: HIGH (driven)

== D. Soft start: target 255, step 32, one call per 20 ms ==
t =   0 ms  OCR1A =   0  duty =   0.0 %
t =  20 ms  OCR1A =  32  duty =  12.5 %
t =  40 ms  OCR1A =  64  duty =  25.1 %
t =  60 ms  OCR1A =  96  duty =  37.6 %
t =  80 ms  OCR1A = 128  duty =  50.2 %
t = 100 ms  OCR1A = 160  duty =  62.7 %
t = 120 ms  OCR1A = 192  duty =  75.3 %
t = 140 ms  OCR1A = 224  duty =  87.8 %
t = 160 ms  OCR1A = 255  duty = 100.0 %
t = 180 ms  OCR1A = 255  duty = 100.0 %</div>
<p>Reading the result: part B shows that the wrong order produces a "LOW (driven)" line — an instant of the load being on; part C, with the right order, never has a low level; part D is the soft start from 0 to 255 in 160 ms and then holding the target. The function <code>soft_step</code> is tested by a real program on the computer and then pasted verbatim into the Arduino sketch (the professional firmware way: pure logic is tested on the PC, only the code touching pins is tried on the circuit).</p>

<h3>🔌 Try it in a simulator</h3>
<p>Three experiments. <em>Wokwi runs a new project without logging in.</em> Falstad needs no account. Tinkercad needs a free Autodesk account (this lesson does not explain how to create one). Each simulator uses its own component models, so numbers differ from the programs in this lesson: compare <em>shapes and trends</em>, not individual digits.</p>
<h4>A. Falstad: see a MOSFET's "cutoff – current source – closed" for yourself</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Right-click on empty space to add components (menu names may differ a little between versions; the MOSFET is in the active-components group), drag between two dots to wire, right-click a component and choose Edit to change values; hover over a component to read voltage and current.</p>
<table>
<thead><tr><th>Component</th><th>Value</th><th>Connection</th></tr></thead>
<tbody>
<tr><td>DC source 1 (load)</td><td>12 V</td><td>+ terminal ⇒ load resistor; − terminal ⇒ ground</td></tr>
<tr><td>Load resistor</td><td>6 Ω</td><td>source 1 ⇒ MOSFET pin D</td></tr>
<tr><td>N-channel MOSFET</td><td>Threshold Voltage 1.5 V (field in Edit)</td><td>S ⇒ ground; G ⇒ source 2 (read the G/S/D labels when hovering)</td></tr>
<tr><td>DC source 2 (gate)</td><td>change in turn to 0 V, 1 V, 2 V, 3.3 V, 5 V</td><td>+ terminal ⇒ G; − terminal ⇒ ground</td></tr>
</tbody>
</table>
<p><strong>You will see</strong> (a description of the expected result, not program output): with the gate at 0 V and 1 V, the load current is near 0 and the drain (D) voltage is near 12 V (cutoff). Just past the threshold (say 2 V) current appears but the drain voltage stays large — the MOSFET is a "current source", the saturation region of section 2. With the gate at 3.3 V then 5 V: the current rises to nearly 2 A (12 V over 6 Ω) and the drain voltage falls to nearly 0 — the switch is closed. If at 5 V the drain voltage is still high, open Edit and raise the MOSFET's beta (Falstad's model differs, so its own numbers may differ from the table of program 01, but the shape is the same).</p>
<p><strong>Try more — the reverse kick.</strong> Replace the load resistor with a 2 mH inductor in series with a 6 Ω resistor (playing the motor) and feed the gate with a square-wave source (Square Wave, 0↔5 V, a few hundred Hz). Watch the drain voltage: with no diode it shoots far above 12 V at each turn-off; add a diode in parallel with the coil, opposing the current (cathode to +12 V), and the peak is clamped near 12.7 V — matching part A of program 04.</p>
<h4>B. Wokwi: PWM soft start into the gate pin (an LED as the "observer")</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Add an LED and a 220 Ω resistor. An honest note: not every simulator version has a discrete MOSFET, so this lesson does not depend on it — an LED wired directly to pin 9 plays the "observer" that sees the PWM signal a MOSFET gate would receive. (If your Wokwi version has a MOSFET part, feel free to try it; the circuit is the same as in section 4.)</p>
<table>
<thead><tr><th>Part · pin</th><th>⇒ connect to</th></tr></thead>
<tbody>
<tr><td>UNO · pin 9</td><td>⇒ 220 Ω resistor ⇒ LED anode</td></tr>
<tr><td>LED · cathode</td><td>⇒ UNO · GND</td></tr>
</tbody>
</table>
<p>Paste the code below into <code>sketch.ino</code> and press run:</p>
<pre><code class="language-cpp">const uint8_t GATE_PIN = 9;          // PWM pin (OC1A) wired through Rg to the MOSFET gate

uint8_t soft_step(uint8_t cur, uint8_t target, uint8_t step) {
  if (cur &lt; target) return (uint8_t)((target - cur) &gt; step ? cur + step : target);
  if (cur &gt; target) return (uint8_t)((cur - target) &gt; step ? cur - step : target);
  return cur;
}

uint8_t ocr = 0, target = 0;
uint32_t last_tick = 0, last_toggle = 0;

void setup() {
  digitalWrite(GATE_PIN, LOW);       // set the OFF level first (N gate: LOW = off)
  pinMode(GATE_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  uint32_t now = millis();
  if ((uint32_t)(now - last_toggle) &gt;= 3000) {   // every 3 s flip the target: 0 &lt;-&gt; 255
    last_toggle = now;
    target = target ? 0 : 255;
  }
  if ((uint32_t)(now - last_tick) &gt;= 20) {        // one step every 20 ms
    last_tick = now;
    uint8_t before = ocr;
    ocr = soft_step(ocr, target, 32);
    analogWrite(GATE_PIN, ocr);
    if (ocr != before) { Serial.print("duty "); Serial.println(ocr); }
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the <code>soft_step</code> function is identical to part D of program 05 run above.)</p>
<p><strong>You will see</strong> (a description, not output that was run): the LED brightens over about 160 ms and then stays fully on; the Serial Monitor prints <code>duty 32</code>, <code>duty 64</code>, … <code>duty 224</code>, <code>duty 255</code>. After 3 seconds the target flips to 0 and the LED fades through 223, 191, 159, 127, 95, 63, 31, 0. Because the eye has a gamma (section 8.1), the LED seems to brighten quickly in the first steps and then slow down. If in real life you replace the LED with a MOSFET gate plus an LED strip, the signal shape is identical, except the real load current flows in the separate supply circuit.</p>
<h4>C. Tinkercad (following the school lab): a MOSFET driving a small fan/motor</h4>
<p>Open <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Search for "MOSFET" in the component search box (if your version has it; if not, use Falstad in A). Build: UNO pin 9 ⇒ Rg 220 Ω ⇒ gate; a 100 kΩ resistor from the gate to GND; a separate battery (9 V) ⇒ DC motor ⇒ drain; MOSFET source ⇒ GND; the battery GND joined to the UNO GND (common ground!); a diode across the motor opposing the current. Read the pin labels when hovering instead of guessing.</p>
<p><strong>You will see:</strong> upload a sketch that uses <code>analogWrite(9, value)</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">Already covered in IOT102 lesson 5.3</a>) and the motor speed follows the value; remove the common-ground wire and the motor stops or runs erratically — exactly the trap of section 4.</p>

<h3>Step-by-step run (no hardware needed)</h3>
<p>Do this on a Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>) and Node 22+. Create a folder and save the code above as <code>01-mo-hinh-mosfet.c</code>, <code>02-rds-nhiet.c</code>, <code>03-cong-va-chuyen-mach.c</code> … (or download from the course folder <code>chay/emb-3-4-mosfet/</code>).</p>
<ol>
<li>Program 01: compile and run, then compare line by line with the output in section 2.</li>
</ol>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-mo-hinh-mosfet 01-mo-hinh-mosfet.c -lm
./01-mo-hinh-mosfet</code></pre>
<ol start="2">
<li>Programs 02, 03, 04, 07, 08 are done the same way (change the file name); program 05 does not need <code>-lm</code> but adding it is harmless. For each program, predict one result line BEFORE running.</li>
<li>Program 06 (Node) takes command-line arguments — run it twice:</li>
</ol>
<pre><code class="language-bash">node 06-may-tinh-mosfet.mjs 12 5 2 25 62 25
node 06-may-tinh-mosfet.mjs 12 3.3 8 25 62 25</code></pre>
<p>The first gives Tj 31.5 °C and "OK as a switch"; the second (8 A load, 3.3 V gate, no heat sink) gives "REJECT", like the two outputs in section 7. Try changing the fifth argument (Rθ) to 8 to imitate fitting a heat sink and see the result.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Schematic design review:</strong> a colleague checks every MOSFET against a list: does Vds(max) leave enough margin over the supply voltage plus spikes (especially coil loads); does Id have margin at working temperature; is Rds(on) taken at EXACTLY the circuit's Vgs; is Vgs(max) exceeded (a Zener clamp if needed); are there Rg, Rpd, a flyback diode and a common ground; is the default state at power-up or reset OFF.</li>
<li><strong>Reading the datasheet closely:</strong> also the safe operating area (SOA), the Rds(on)-versus-temperature graph, Qg, thermal resistances Rθ(j-a) and Rθ(j-c), the package type and the recommended copper area (lesson 2.5).</li>
<li><strong>PCB layout:</strong> short, wide high-current paths, Rg placed right next to the gate, ground returning to a single point (lesson 4.5); decoupling capacitors near the load.</li>
<li><strong>Testing:</strong> measure the gate and drain waveforms with an oscilloscope to see the reverse kick and the edge time; measure case temperature with a thermocouple or a thermal camera under long-running load and at the highest ambient temperature the product requires; test abrupt supply cut-off and plugging/unplugging while running.</li>
<li><strong>Supply chain:</strong> the BOM carries alternative parts that have been checked for compatibility (section 9).</li>
<li><strong>Firmware:</strong> set the OFF level at the very start of <code>setup()</code>; limit the rate of change of the duty (soft start); add software current/temperature limits if there is a sensor; write pure logic so it can be tested on a PC (like <code>soft_step</code>). Embedded coding standards such as MISRA C (a rule set for writing safe C in embedded systems) apply to this pin and load control code too.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>"How does a MOSFET differ from a BJT, and when do you choose which?"</strong> — A BJT is controlled by base current (continuous), and when closed has a nearly fixed Vce(sat); a MOSFET is controlled by voltage on an insulated gate (almost no current once settled), and when closed is a resistor Rds(on), so loss ∝ I² (an advantage at small-to-medium current; at a very large current with a fixed Rds(on), I² can exceed the BJT, so choose a part with a few mΩ). Small, cheap loads: BJT; big loads, PWM, 3.3 V pins: a logic-level MOSFET.</li>
<li><strong>"Vgs(th) = 2 V — does that mean 3.3 V turns it on fully?"</strong> — No. Vth is only where a very small current starts; read Rds(on) at your real Vgs (and make sure it is in the linear region, not saturation), otherwise the MOSFET gets hot.</li>
<li><strong>"Why a resistor at the gate and a pull-down resistor, and what is the diode across the motor?"</strong> — Rg limits the gate-charging current and damps ringing; Rpd holds the OFF level when the pin floats; the flyback diode gives coil current a circulating path and clamps the voltage near supply + Vf instead of hundreds of volts.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>BJT as a switch, Rb and saturation: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">lesson 3.3</a>; capacitors: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>; coils and flyback diodes: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">lesson 2.3</a>; reading datasheets: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">lesson 2.5</a>; supplies and common ground: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">lesson 1.4</a>.</li>
<li>MOSFETs combined into logic gates: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>; 5 V/3.3 V logic levels: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>; registers: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>; pin current limits: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a>; timers and PWM: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">lesson 7.2</a>; DC motors and H-bridges: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>; switching big loads: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>.</li>
<li>Computer architecture CEA201 (the transistor underlies logic and memory): <a href="/courses/computer-organization-and-architecture">CEA201</a>; digital pins and PWM at school: <a href="/courses/internet-of-things">IOT102</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-mo-hinh-mosfet.c</code>; note the "A 3.3" and "B 3.3" rows in part B and explain in words why one is "NOT a switch".</li>
<li>Change <code>VTH_STD</code> from 3.0 to 2.0 and, <em>before running</em>, predict part A's Rds(on) at 3.3 V (formula 1 / (k × Vov)), then run to check.</li>
<li>Run <code>04-dong-co-flyback.c</code>; change <code>L</code> from 2e-3 to 4e-3 and comment on the time for the current to reach 0.</li>
<li>Run <code>node 06-may-tinh-mosfet.mjs 12 3.3 8 25 62 25</code> and then repeat with Rθ = 8; write down your conclusion.</li>
<li>On Falstad build the circuit of 🔌 A; note Vds with the gate at 2 V and at 5 V; on Wokwi run the sketch of 🔌 B and count the "duty" lines printed during the ramp-up.</li>
</ol><p><strong>Done when:</strong> (a) step 1: the A 3.3 row prints "saturation (NOT a switch)" with Id = 0.585 A and the B 3.3 row prints "triode (switch ON)" with Id = 1.986 A; (b) step 2: part A's Rds(on) at 3.3 V prints 0.0592 Ω (= 1 / (13 × 1.3)); (c) step 3: the time for the current to reach 0 is about double the 965 µs; (d) step 4: the Rθ = 8 run no longer prints "REJECT" (Tj below 150 °C); (e) Falstad: Vds at 5 V near 0 and much larger at 2 V; Wokwi: the ramp-up prints 8 lines, from duty 32 to duty 255.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor)</span><span class="v">A transistor with a gate insulated by an oxide layer; the gate voltage controls the current between drain and source.</span></div>
<div class="kv"><span class="k">Gate / Drain / Source</span><span class="v">G controls, D receives the main current from the load, S is where the current leaves (usually grounded for N-channel).</span></div>
<div class="kv"><span class="k">Vgs(th) (threshold voltage)</span><span class="v">The gate–source voltage where a very small current begins; NOT the voltage for fully on.</span></div>
<div class="kv"><span class="k">Rds(on) (on-resistance)</span><span class="v">The drain–source resistance once on; always tied to a specific Vgs and temperature.</span></div>
<div class="kv"><span class="k">Logic-level</span><span class="v">A MOSFET that turns on well with a few volts on the gate, suited to 3.3 V/5 V microcontroller pins.</span></div>
<div class="kv"><span class="k">Low-side / high-side switch</span><span class="v">A switch placed between the load and ground / between the supply and the load.</span></div>
<div class="kv"><span class="k">Body diode</span><span class="v">The parasitic source-to-drain diode built into an N-channel power MOSFET.</span></div>
<div class="kv"><span class="k">Qg (gate charge) and Rg (gate resistor)</span><span class="v">Qg is the charge needed to turn on; Rg sets the charging speed and damps ringing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A MOSFET is a switch controlled by voltage on an insulated gate; the gate acts as a small capacitor, so once settled it draws almost no current, only a short pulse at each level change.</li>
<li>A closed switch lives in the linear region (Rds(on)); a MOSFET's saturation region is a current source and makes heat — the OPPOSITE meaning of a BJT's "saturation".</li>
<li>Vth is not the fully-on voltage: choose by Rds(on) at the Vgs your pin really gives, that is a logic-level MOSFET for 3.3 V.</li>
<li>The standard low-side stage: load from its own supply to the drain, source to a common ground, pin through Rg to the gate, an Rpd pull-down, and a flyback diode for coil loads.</li>
<li>Conduction loss is P = I² × Rds(on) and rises with temperature; switching loss adds to it, growing with PWM frequency and slow edges; a heat sink lowers Rθ.</li>
<li>A high-side P-channel cannot be turned off from a 3.3 V pin if the gate is wired directly: it needs a level shifter, and Vgs(max) must be respected; static electricity can destroy the gate.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build the low-side MOSFET stage, change the gate voltage and watch current and voltage react in real time in the browser.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🕹️</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Documentation for browser Arduino/ESP32 simulation; check the list of available parts before building a circuit.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">Sections 28.1 and 28.2: current limits per pin and per port group, the basis for knowing when a MOSFET is needed.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Revisit power P = V × I and why parts get hot; the base for the I² × Rds(on) loss calculation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · MOSFET</span>
<h2>MOSFET là công tắc được điều khiển bằng điện áp ở một cái "cổng cách điện": cổng gần như không hút dòng, nên chân 3,3 V của vi điều khiển chỉ việc "đặt áp" là đóng ngắt được động cơ hay dải LED vài ampe — miễn là bạn chọn đúng loại logic-level, thiết kế đúng phía thấp và để ý Rds(on) cùng nhiệt</h2>
<p class="lead">Ở bài 3.3 bạn đã thấy BJT phải được "nuôi" một dòng nền liên tục, và với tải vài trăm mA thì dòng nền đã vượt sức một chân 3,3 V. Bài này dạy người kế nhiệm: MOSFET. Bạn sẽ hiểu vì sao cổng cách điện gần như không tốn dòng, vì sao "ngưỡng 1,5 V" không có nghĩa là "bật hẳn ở 1,5 V", cách dựng mạch phía thấp (low-side) chuẩn kèm điện trở cổng, điện trở kéo xuống và diode dập xung, cách tính nhiệt từ Rds(on) (bằng chương trình chạy thật), rồi tự thử trên Falstad và Wokwi mà không cần phần cứng.</p>

<h3>0. Vì sao cần: chân nhỏ, tải to, và BJT bắt đầu hụt hơi</h3>
<p><strong>Liên tưởng đời thường.</strong> Bài 3.3 ví BJT như vòi nhỏ chảy liên tục để nâng cái van to — vòi nhỏ phải chảy suốt thì van mới mở. MOSFET thì khác: hãy nghĩ tới một <em>tấm màng kín</em> đặt trên một ống mềm. Bạn chỉ cần <em>ép</em> lên màng (đặt một áp suất); không giọt nước nào phải chảy qua màng, vậy mà ống mềm phía dưới bị ép mở ra và nước ở ống lớn chảy ào ào. "Tấm màng không cho nước đi qua" chính là <strong>cổng cách điện</strong>; "ép lên màng" là <strong>đặt điện áp lên cổng</strong>.</p>
<p>Những tình huống bạn sẽ gặp thật:</p>
<ul>
<li><strong>Đồ án nhóm IOT102:</strong> nhóm muốn thêm "đèn trang trí" bằng một dải LED 12 V, hoặc một quạt nhỏ cho mô hình nhà thông minh. Cắm thẳng vào chân Arduino thì sao? Chương trình 08 tính ra: dải giả định 14,4 W ở 12 V cần 1,2 A, gấp khoảng 30 lần mức tuyệt đối tối đa 40 mA của một chân ATmega328P (datasheet Microchip, mục 28.1). Cắm thẳng là đốt chân, có khi đốt cả chip.</li>
<li><strong>Dùng ESP32 3,3 V:</strong> chân chỉ ra 3,3 V. BJT cần dòng nền; tải càng lớn dòng nền càng lớn (bài 3.3 đã cho cảnh báo cụ thể). MOSFET logic-level giải bài toán này gọn hơn nhiều.</li>
<li><strong>Mọi thứ "to" trong nhà thông minh:</strong> quạt, bơm nước mini, dải LED hắt trần, van điện từ 12 V — gần như luôn có một MOSFET (hoặc module chứa MOSFET) nằm giữa vi điều khiển và tải.</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 bài 4.1</a> (digitalWrite) và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">bài 5.3</a> (analogWrite làm mờ LED RGB): ở đó bạn chỉ điều khiển LED nhỏ. Bài này đi sâu hơn: cái gì nằm <em>sau</em> chân ra khi tải lớn, vì sao cắm thẳng là sai, và dòng PWM của bạn thực sự làm gì với một transistor.</p>
<div class="callout danger"><p><strong>An toàn trước tiên.</strong> Bài này chỉ làm việc với nguồn thấp áp (5 V, 9 V, 12 V). <strong>Điện lưới 220 V không tự đụng vào khi chưa có người có chuyên môn hướng dẫn</strong>; MOSFET tự lắp không phải cách đóng ngắt 220 V cho người mới — hãy dùng module relay cách ly đã được kiểm định, hoặc chỉ mô phỏng. Không nối thẳng động cơ, relay, dải LED công suất vào chân vi điều khiển. Pin LiPo có thể cấp dòng cực lớn khi chập — luôn có cầu chì hoặc mạch bảo vệ. Linh kiện MOSFET rất sợ tĩnh điện (mục 9): chạm vào vật kim loại nối đất trước khi cầm.</p></div>

<h3>1. Cổng cách điện: MOSFET được dựng thế nào</h3>
<p>Tên đầy đủ: <strong>MOSFET</strong> = Metal–Oxide–Semiconductor Field-Effect Transistor, tạm dịch "transistor hiệu ứng trường kiểu kim loại–oxit–bán dẫn". Đọc từ trên xuống dưới là đọc đúng các lớp: <em>kim loại</em> (cổng) · <em>oxit</em> (lớp cách điện, gốc là silic đioxit SiO₂) · <em>bán dẫn</em> (silic). MOSFET do Mohamed Atalla và Dawon Kahng chế tạo ở Bell Labs năm 1959 — chính là loại transistor mà bài 0.2 nói là "công tắc" trong CPU, và bài 3.5 sẽ ghép thành cổng logic CMOS.</p>
<p>Hình trên (minh hoạ) là mặt cắt MOSFET kênh N. Chú ý ba điều: hai "túi" bán dẫn loại n (nguồn và máng) nằm trong nền bán dẫn loại p; giữa hai túi là một vùng p; phía trên vùng đó là lớp oxit rất mỏng và một tấm kim loại (cổng). Nếu hình không hiện, hãy xem sơ đồ chồng tầng dưới đây — ý nghĩa y hệt.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cổng (Gate, G)</span><span class="lz-v">Tấm kim loại (hoặc silic đa tinh thể) — chân điều khiển. KHÔNG nối điện với phần còn lại.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp oxit (oxide)</span><span class="lz-v">Rất mỏng, cách điện: dòng một chiều không đi qua được. Đây là "tấm màng kín".</span></div>
<div class="lz-layer"><span class="lz-k">Nguồn (Source, S) · Máng (Drain, D)</span><span class="lz-v">Hai túi loại n ở hai bên. Dòng chính của tải chạy từ máng sang nguồn.</span></div>
<div class="lz-layer"><span class="lz-k">Nền loại p (body / substrate)</span><span class="lz-v">Khối silic loại p (bài 3.1). Ở MOSFET rời, nền thường nối bên trong với nguồn.</span></div>
</div>
<p>Hoạt động (đọc cùng bài 3.1 và 3.2 về loại n/loại p và vùng nghèo):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Vgs = 0</span><span class="lz-t">Không có kênh</span><span class="lz-d">Giữa nguồn và máng là vùng p: hai tiếp giáp PN ngược chiều nhau, dòng không đi qua. Công tắc HỞ.</span></div>
<div class="lz-step"><span class="lz-k">Vgs tăng</span><span class="lz-t">Cổng dương hút electron</span><span class="lz-d">Cổng dương hơn nguồn ⇒ điện trường xuyên qua oxit đẩy lỗ trống ra xa, hút electron về sát mặt dưới oxit.</span></div>
<div class="lz-step"><span class="lz-k">Vgs &gt; Vth</span><span class="lz-t">Kênh n hình thành</span><span class="lz-d">Electron tụ đủ nhiều thành một "đường" loại n nối nguồn với máng. Dòng bắt đầu chảy.</span></div>
<div class="lz-step"><span class="lz-k">Vgs cao hơn</span><span class="lz-t">Kênh dày hơn</span><span class="lz-d">Nhiều electron hơn ⇒ điện trở giữa máng và nguồn (Rds) nhỏ hơn.</span></div>
</div>
<p>Hai hệ quả đáng nhớ:</p>
<ul>
<li><strong>Cổng như một chiếc tụ điện.</strong> Tấm cổng – lớp oxit – kênh chính là hai bản tụ ngăn bởi chất cách điện (↪ bài 2.2 về tụ). Ở trạng thái đã ổn định, tụ không cho dòng một chiều đi qua ⇒ cổng gần như không tốn dòng. Nhưng <em>mỗi lần đổi mức</em>, tụ phải được nạp hoặc xả ⇒ có một xung dòng ngắn (mục 6 tính chi tiết).</li>
<li><strong>Loại "enhancement" (tăng cường):</strong> MOSFET thông dụng cho vi điều khiển mặc định TẮT khi Vgs = 0 và chỉ bật khi cổng đủ cao so với nguồn. (Có loại depletion mặc định BẬT, hiếm khi gặp trong kit; bài không đi vào.)</li>
</ul>
<p><strong>Kênh P.</strong> Đổi vai n và p thì được MOSFET kênh P: dẫn khi cổng <em>thấp hơn</em> nguồn. Bài này tập trung kênh N (dễ dùng nhất, ít điện trở nhất); kênh P xuất hiện ở mục 5 cho công tắc phía cao.</p>
<p><strong>Diode thân (body diode).</strong> MOSFET công suất rời có sẵn một diode ký sinh nối từ nguồn sang máng (anode ở nguồn, cathode ở máng, với kênh N). Trong mạch phía thấp bình thường nó bị phân cực ngược nên vô hình; nhưng nếu bạn cắm ngược cực nguồn hoặc có dòng chạy ngược, nó dẫn — đó là một lý do bạn cần biết nó có tồn tại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm ba chân G, D, S theo thói quen BJT.</strong> Gói TO-220 của nhiều MOSFET có thứ tự chân G–D–S, nhưng nhà sản xuất khác nhau có thể khác nhau, và cực máng thường nối với cả tấm kim loại phía sau. Cắm sai G/S là mạch không chạy, cắm sai D là nguy cơ chập. <strong>Cách tránh:</strong> mở datasheet đúng mã, nhìn hình "pinout" theo đúng mặt gói (bài 2.5) rồi mới cắm.</p></div>

<h3>2. Ba vùng làm việc — và vì sao "bão hoà" ở MOSFET có nghĩa NGƯỢC với BJT</h3>
<p>Để hiểu hình dáng, ta dùng mô hình bậc hai đơn giản (đủ để dự đoán xu hướng; số thật luôn lấy từ datasheet). Đặt <code>Vov = Vgs − Vth</code> ("điện áp vượt ngưỡng", overdrive):</p>
<table>
<thead><tr><th>Vùng</th><th>Điều kiện</th><th>Công thức dòng máng</th><th>Ý nghĩa với công tắc</th></tr></thead>
<tbody>
<tr><td>Ngắt (cutoff)</td><td>Vgs ≤ Vth</td><td>Id = 0</td><td>Công tắc HỞ — đúng ý ta.</td></tr>
<tr><td>Tuyến tính / triode (ohmic)</td><td>Vgs &gt; Vth và Vds &lt; Vov</td><td>Id = k·(Vov·Vds − Vds²/2)</td><td>Hành xử như một <strong>điện trở Rds(on)</strong> nhỏ: công tắc ĐÓNG — đúng ý ta.</td></tr>
<tr><td>Bão hoà (saturation)</td><td>Vgs &gt; Vth và Vds ≥ Vov</td><td>Id = k/2·Vov² (gần như hằng)</td><td>Hành xử như một <strong>nguồn dòng</strong>: dòng bị khoá ở giá trị phụ thuộc Vgs, Vds có thể lớn ⇒ nóng. KHÔNG phải công tắc đóng.</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Cẩn thận từ ngữ.</strong> Ở BJT (bài 3.3), "bão hoà" là trạng thái công tắc ĐÓNG hẳn. Ở MOSFET, "bão hoà" là vùng dòng bị khoá và áp rơi lớn — thứ ta TRÁNH khi làm công tắc; công tắc đóng nằm ở vùng "tuyến tính". Cùng một chữ, hai nghĩa ngược nhau; đọc sách nước ngoài phải để ý họ đang nói về loại transistor nào.</p></div>
<p>Hai hàm dưới đây là mô hình, và chương trình 01 chạy nó thật. Ở vùng tuyến tính sâu (Vds rất nhỏ) công thức gọn lại thành <code>Rds(on) ≈ 1 / (k·Vov)</code>: cổng càng cao hơn ngưỡng, điện trở càng nhỏ. Hàm <code>mos_id</code> trả về dòng theo ba vùng ở bảng trên; <code>INFINITY</code> (vô cùng, có trong <code>math.h</code>) là cách ta nói "không dẫn".</p>
<pre><code class="language-c">// vth = điện áp ngưỡng cổng, k = hệ số dẫn (A/V^2), vov = vgs - vth
// vùng ngắt: vgs &lt;= vth        -&gt; id = 0
// vùng tuyến tính (triode):  vds &lt; vov -&gt; id = k * (vov * vds - vds^2 / 2)
// vùng bão hoà (saturation): vds &gt;= vov -&gt; id = k / 2 * vov^2 (nguồn dòng)
double mos_id(double vgs, double vds, double vth, double k) {
  double vov = vgs - vth;
  if (vov &lt;= 0.0) return 0.0;
  if (vds &lt; vov) return k * (vov * vds - vds * vds / 2.0);
  return k / 2.0 * vov * vov;
}
// Điện trở khi dẫn ở vds rất nhỏ: Rds(on) ~ 1 / (k * vov)
double mos_rds_on(double vgs, double vth, double k) {
  double vov = vgs - vth;
  return vov &lt;= 0.0 ? INFINITY : 1.0 / (k * vov);
}</code></pre>
<p>Hai linh kiện <em>giả định</em> (cùng k = 13 A/V², chỉ khác ngưỡng): A "mức chuẩn" Vth = 3,0 V, B "logic-level" Vth = 1,5 V. Chương trình in điện trở Rds(on) theo điện áp cổng:</p>
<div class="out">== A. Rds(on) vs gate voltage (assumed parts, k = 13 A/V^2) ==
part A: standard-level, Vth = 3.0 V   part B: logic-level, Vth = 1.5 V
Vgs_V    A_Rds_on_ohm     B_Rds_on_ohm    
0.0      off              off             
1.0      off              off             
1.5      off              off             
2.0      off              0.1538          
3.0      off              0.0513          
3.3      0.2564           0.0427          
4.5      0.0513           0.0256          
5.0      0.0385           0.0220          
10.0     0.0110           0.0090          </div>
<p>Đọc bảng: ở Vgs = 3,3 V (đúng điện áp chân ESP32), linh kiện A chỉ vừa qua ngưỡng 0,3 V nên Rds(on) là 0,2564 Ω — hơn sáu lần so với B (0,0427 Ω). Ở 10 V, A mới xuống 0,0110 Ω. Đây là lý do một MOSFET "ghi 10 mΩ" trong quảng cáo có thể rất tệ ở 3,3 V: <em>con số Rds(on) luôn đi kèm một điện áp cổng cụ thể</em>.</p>
<p>Nhưng điều quan trọng hơn là điểm làm việc khi có tải thật. Nối MOSFET nối tiếp một tải điện trở (động cơ 12 V, 6 Ω ⇒ tối đa 2 A): MOSFET và tải chia nhau điện áp nguồn, và ta tìm Vds sao cho dòng hai bên bằng nhau (<code>solve_vds</code> chia đôi khoảng để tìm).</p>
<pre><code class="language-c">// Điểm làm việc khi MOSFET nối tiếp một tải điện trở rl với nguồn vsup:
// tìm vds sao cho id của MOSFET = (vsup - vds) / rl (chia đôi khoảng)
double solve_vds(double vsup, double rl, double vgs, double vth, double k) {
  double lo = 0.0, hi = vsup;
  for (int i = 0; i &lt; 80; i++) {
    double mid = (lo + hi) / 2.0;
    double f = mos_id(vgs, mid, vth, k) - (vsup - mid) / rl;
    if (f &lt; 0.0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2.0;
}</code></pre>
<p>Chạy với cổng 3,3 V, 5 V, 10 V:</p>
<div class="out">== B. Operating point: 12 V supply, 6 ohm motor (2 A max), low-side switch ==
part   Vgs_V  Vds_V    Id_A      P_mosfet_W region    
A      3.3    8.49     0.585     4.967      saturation (NOT a switch)
B      3.3    0.09     1.986     0.173      triode (switch ON)
A      5.0    0.08     1.987     0.155      triode (switch ON)
B      5.0    0.04     1.993     0.088      triode (switch ON)
A      10.0   0.02     1.996     0.044      triode (switch ON)</div>
<ul>
<li><strong>Dòng 1 (A, cổng 3,3 V):</strong> kết quả "saturation (NOT a switch)". Dòng bị khoá ở khoảng 0,585 A, động cơ nhận chưa tới một phần ba dòng cần, và MOSFET gánh tới 8,49 V với công suất 4,967 W — nóng bừng. Chưa hết: đây là mô hình, nhưng hiện tượng là thật: <em>linh kiện sai loại cho điện áp cổng vừa không chạy đủ vừa nóng</em>.</li>
<li><strong>Dòng 2 (B, cổng 3,3 V):</strong> Vds chỉ 0,09 V, dòng 1,986 A, tổn hao 0,173 W: công tắc đóng tốt.</li>
<li><strong>Dòng 3–5:</strong> A cần được cấp ít nhất khoảng 5 V mới đóng ổn trong ví dụ này, và 10 V thì tốt nhất.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "ngưỡng 3 V" rồi nghĩ cấp 3,3 V là bật.</strong> Vgs(th) chỉ là điểm bắt đầu có một dòng rất nhỏ (trong datasheet, thường đo ở dòng máng cỡ micro-ampe đến vài trăm micro-ampe). Muốn bật HẲN phải cấp cổng cao hơn ngưỡng nhiều. Linh kiện A (ngưỡng 3 V) ở 3,3 V rơi vào vùng bão hoà và cháy; đó là kịch bản kinh điển của người mới. <strong>Cách tránh:</strong> đừng chọn theo Vth; chọn theo dòng "Rds(on) @ Vgs = (điện áp bạn thực sự cấp)" trong bảng thông số.</p></div>

<h3>3. Logic-level MOSFET: chọn đúng loại cho chân 3,3 V và 5 V</h3>
<p>"Logic-level" (mức logic) là cách gọi MOSFET được hãng đảm bảo bật tốt khi cổng chỉ vài volt — mức mà chân vi điều khiển cấp được — thay vì phải 10 V trở lên như loại "mức chuẩn" (standard-level). Chú ý: hai loại đều là MOSFET kênh N, bên trong giống nhau; khác ở độ dày oxit, nồng độ pha tạp và do đó ngưỡng cùng đường cong Rds(on) theo Vgs. Họ MOSFET công suất của một số hãng đánh dấu bằng chữ "L" trong mã (ví dụ IRLZ44N là loại logic-level, còn IRF540N là loại mức chuẩn dùng cổng cỡ 10 V). Đừng chỉ dựa vào tên; luôn đọc datasheet.</p>
<table>
<thead><tr><th>Cần kiểm trong datasheet</th><th>Ý nghĩa với bạn</th><th>Mục datasheet thường gặp</th></tr></thead>
<tbody>
<tr><td>Rds(on) ở Vgs = 2,5 V / 4,5 V / 10 V</td><td>Điện trở khi đóng ở ĐÚNG điện áp cổng của bạn. Nếu không có dòng cho 3,3 V, hãy xem dòng 2,5 V hoặc 4,5 V và nội suy thận trọng.</td><td>Electrical Characteristics, "Static"</td></tr>
<tr><td>Vgs(th)</td><td>Ngưỡng bắt đầu dẫn (khoảng min–max). Chỉ để biết "dưới mức này chắc chắn tắt".</td><td>Electrical Characteristics</td></tr>
<tr><td>Vgs(max)</td><td>Điện áp cổng tối đa cho phép. Vượt là đánh thủng oxit (xem mục 5 và 9).</td><td>Absolute Maximum Ratings</td></tr>
<tr><td>Vds(max), Id(max)</td><td>Điện áp, dòng tối đa của mạch chính; với tải cuộn dây chọn Vds(max) ít nhất 2× điện áp nguồn (mục 8), và chọn Id(max) ≥ dòng kẹt rotor (stall) có dư địa, không chỉ theo dòng chạy.</td><td>Absolute Maximum Ratings</td></tr>
<tr><td>Qg (tổng điện tích cổng)</td><td>Cần bao nhiêu điện tích để bật; quyết định tốc độ chuyển mạch (mục 6).</td><td>Dynamic Characteristics</td></tr>
</tbody>
</table>
<p>Bảng so sánh nhanh để chọn BJT hay MOSFET cho tải của bạn (đúng chiều hướng, không cứng nhắc):</p>
<table>
<thead><tr><th>Tiêu chí</th><th>BJT (bài 3.3)</th><th>MOSFET (bài này)</th></tr></thead>
<tbody>
<tr><td>Điều khiển bằng</td><td>Dòng nền Ib (liên tục)</td><td>Điện áp cổng Vgs (gần như không tốn dòng khi đã ổn định)</td></tr>
<tr><td>Khi đóng, "độ rơi"</td><td>Vce(sat) cỡ vài phần mười volt, gần như cố định ⇒ tổn hao tỉ lệ với I</td><td>Rds(on), một điện trở ⇒ tổn hao tỉ lệ với I² (nhỏ hơn hẳn ở dòng nhỏ đến vừa, và có loại Rds(on) vài mΩ cho dòng lớn; nhưng với Rds(on) cố định thì I² sẽ vượt BJT khi dòng đủ lớn — ở đây từ khoảng 8–10 A, mục 7)</td></tr>
<tr><td>Hợp với</td><td>Tải nhỏ (relay mini, còi, LED vài chục mA) khi muốn rẻ và đơn giản</td><td>Tải lớn, PWM, tải chạy lâu, chân 3,3 V</td></tr>
<tr><td>Điều phải cẩn thận</td><td>Tính Rb, hệ số ép</td><td>Chọn loại logic-level, tĩnh điện, nạp cổng khi PWM nhanh</td></tr>
</tbody>
</table>

<h3>4. Công tắc phía thấp (low-side switch): mạch chuẩn bạn sẽ dựng nhiều nhất</h3>
<p>Từ bài 3.3: "phía thấp" nghĩa là công tắc nằm giữa tải và đất; tải được nối thẳng vào nguồn dương. Với MOSFET kênh N: nguồn (S) nối đất, máng (D) nối tải, cổng (G) nối chân điều khiển. Khi cổng cao, kênh dẫn, dòng chạy nguồn dương → tải → máng → nguồn → đất.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn tải (+5/9/12 V) → tải</div><div class="lz-nsub">Động cơ, dải LED, van… nối từ cực dương của nguồn riêng tới chân máng D. Tải càng lớn, càng nên có nguồn riêng (bài 1.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Máng D → MOSFET → nguồn S → đất</div><div class="lz-nsub">Khi bật, đoạn D–S là điện trở Rds(on) cỡ chục mΩ nên áp rơi ở đây cực nhỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chân vi điều khiển → Rg → cổng G</div><div class="lz-nsub">Rg (vài chục đến vài trăm Ω) hạn chế xung dòng nạp cổng và giảm dội (mục 6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rpd: cổng → đất (10 kΩ – 100 kΩ)</div><div class="lz-nsub">Giữ cổng ở mức thấp khi chân chưa được cấu hình (lúc cấp điện, reset, nạp chương trình) — nếu không cổng "thả nổi" và tải tự chạy.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Diode dập xung song song tải cuộn dây</div><div class="lz-nsub">Chỉ cần khi tải là cuộn dây (động cơ, relay, van): đã học ở bài 2.3, tính lại ở mục 8.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">MASS CHUNG</div><div class="lz-nsub">Đất của nguồn tải phải nối với đất của vi điều khiển, nếu không điện áp cổng "không có điểm tựa" và MOSFET không biết bật hay tắt.</div></div></div>
</div>
<p>Nhìn nhanh vì sao mạch này an toàn cho chân vi điều khiển: chân chỉ nhìn thấy một tụ nhỏ (cổng) và điện trở Rpd lớn, dòng cỡ micro đến vài mili-ampe — còn dòng ampe của tải đi một đường khác (nguồn tải → tải → MOSFET → đất), không đi qua chân. Đây chính là điều bài 3.3 muốn nói: "đừng kéo tải bằng chân vi điều khiển".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên nối mass chung.</strong> Động cơ có nguồn riêng 9 V, vi điều khiển chạy bằng USB, hai đất không nối nhau ⇒ cổng MOSFET so với nguồn S (nằm ở đất của nguồn tải) không có mức tham chiếu ổn định, mạch lúc chạy lúc không. <strong>Cách tránh:</strong> nối đất nguồn tải với đất vi điều khiển ở một điểm (bài 1.4). Đây là lỗi phổ biến nhất khi sinh viên làm xe điều khiển ở lab.</p></div>

<h3>5. Công tắc phía cao và vì sao chân 3,3 V không tắt nổi MOSFET kênh P</h3>
<p>Đôi khi tải phải nối đất cố định và công tắc ở phía nguồn dương (phía cao, high-side) — ví dụ để tải luôn có mass chung với phần còn lại của khung xe. MOSFET kênh P hợp với việc đó vì nguồn S nối +Vrail và nó dẫn khi cổng <em>thấp hơn</em> nguồn một khoảng đủ lớn (Vgs âm). Điểm bẫy: muốn <em>tắt</em> thì cổng phải gần bằng Vrail.</p>
<p>Nếu Vrail = 12 V mà bạn nối cổng thẳng vào chân 3,3 V: khi chân cao, Vgs = 3,3 − 12 = −8,7 V, vẫn đủ âm để BẬT. Không bao giờ tắt được. Hàm dưới tính cho bốn trường hợp (giả định |Vth| = 2 V), rồi cho mạch chuyển mức (một MOSFET nhỏ kênh N kéo cổng xuống đất qua R2, R1 kéo cổng lên Vrail):</p>
<pre><code class="language-c">// Kênh P phía cao: nguồn (source) nối +Vrail. Dẫn khi Vgs = Vgate - Vrail &lt; -|Vth|
double pch_vgs(double vgate, double vrail) { return vgate - vrail; }
int pch_on(double vgs, double vth_abs) { return vgs &lt; -vth_abs; }
// Mạch chuyển mức: R1 kéo cổng lên +Vrail, một MOSFET nhỏ kênh N + R2 kéo cổng xuống đất khi bật
double gate_with_shifter(double vrail, double r1, double r2, int small_on) { return small_on ? vrail * r2 / (r1 + r2) : vrail; }</code></pre>
<div class="out">== A. 12 V rail, gate wired straight to the MCU pin (assumed |Vth| = 2 V) ==
pin level                  Vgs_V     P-MOSFET
3.3 V MCU, pin HIGH        -8.7      ON
3.3 V MCU, pin LOW         -12.0     ON
5 V MCU, pin HIGH          -7.0      ON
5 V MCU, pin LOW           -12.0     ON

== B. With a level shifter: R1 = 10k (gate to rail), R2 = 1k, small N-MOSFET ==
rail_V     small_FET      Vgs_V     P-MOSFET   limit check
12         ON (pin HIGH)  -10.9     ON         within limit
12         off (pin LOW)  0.0       off        within limit
24         ON (pin HIGH)  -21.8     ON         Vgs beyond the assumed 20 V limit: add a clamp
24         off (pin LOW)  0.0       off        within limit</div>
<ul>
<li>Bảng A: chân 3,3 V cao vẫn cho Vgs = −8,7 V (BẬT); chỉ khi chân vi điều khiển bằng chính Vrail mới tắt.</li>
<li>Bảng B: với mạch chuyển mức, chân cao bật MOSFET nhỏ ⇒ cổng kéo xuống ≈ 1,09 V ⇒ Vgs = −10,9 V (bật); chân thấp ⇒ cổng lên Vrail ⇒ Vgs = 0 (tắt). Logic đảo (chân cao = tải bật), đúng như người dùng mong đợi.</li>
<li>Ở Vrail = 24 V, Vgs lên tới −21,8 V — vượt giới hạn Vgs tối đa giả định 20 V. Datasheet ghi giới hạn thật (nhiều MOSFET công suất cỡ ±20 V, một số thấp hơn); với nguồn cao phải thêm điện trở chia hoặc diode Zener để kẹp cổng.</li>
</ul>
<div class="callout ok"><p><strong>Mẹo cho người mới.</strong> Nếu chưa cần mass chung phía tải, hãy chọn công tắc phía thấp kênh N — dễ hơn, rẻ hơn và ít bẫy hơn. Khi bắt buộc phía cao, dùng module công tắc sẵn (đã có mạch chuyển mức) hoặc IC điều khiển cổng chuyên dụng; chuyển mức tổng quát giữa 5 V và 3,3 V sẽ học ở bài 4.4.</p></div>

<h3>6. Nạp điện dung cổng, điện trở Rg và tổn hao khi chuyển mạch (PWM)</h3>
<p>Cổng là một cái tụ (mục 1). Muốn bật, chân vi điều khiển phải đẩy một lượng điện tích <strong>Qg</strong> (tổng điện tích cổng, có trong datasheet) vào đó; tốc độ nạp là dòng Ig qua điện trở Rg: thời gian cạnh t ≈ Qg / Ig. Trong thời gian cạnh này MOSFET đang ở giữa "mở" và "đóng", vừa có áp vừa có dòng nên toả nhiệt — đó là <strong>tổn hao chuyển mạch</strong>, lớn dần theo tần số PWM.</p>
<p><strong>"Plateau" là gì?</strong> Khi cổng đang nạp, Vgs dừng gần một mức (cỡ vài V) trong lúc điện áp Vds sụt xuống; phần lớn Qg được nạp ở đoạn phẳng này (đoạn phẳng Miller). Vì vậy dùng (Vpin − Vplateau)/Rg làm dòng nạp gần đúng. Đây chỉ là ước lượng thô, và 2,5 V là giả định: giá trị thật đọc từ đường cong nạp cổng trong datasheet.</p>
<p>Chương trình 03 (giả định Qg = 30 nC, chân 5 V, điện áp "đoạn phẳng" (plateau) 2,5 V) tính ba thứ: thời gian nạp theo Rg, tổn hao chuyển mạch theo Rg và tần số, rồi ảnh hưởng của điện trở kéo xuống Rpd.</p>
<pre><code class="language-c">// Thời gian nạp cổng: t = Qg / Ig, với Ig ~ (Vpin - Vplateau) / Rg
double gate_current(double vpin, double vplateau, double rg) { return (vpin - vplateau) / rg; }
double gate_time(double qg, double ig) { return qg / ig; }

// Chia áp cổng: Rg nối tiếp, Rpd kéo xuống đất. Điện áp thật ở cổng khi chân ở mức cao:
double gate_voltage(double vpin, double rg, double rpd) { return vpin * rpd / (rg + rpd); }

// Tổn hao chuyển mạch gần đúng (hai cạnh, mỗi cạnh vds*id/2 trong thời gian t):
// P = 0.5 * Vds * Id * (t_rise + t_fall) * f
double switching_loss(double vds, double id, double t_edge, double f) { return 0.5 * vds * id * (2.0 * t_edge) * f; }</code></pre>
<p>Phần A — thời gian nạp cổng theo Rg:</p>
<div class="out">== A. Gate charging: Qg = 30 nC (assumed), pin 5 V, plateau 2.5 V ==
Rg_ohm     Ig_mA        t_edge_us     
220        11.36        2.64          
1000       2.50         12.00         </div>
<p>Phần B — tổn hao chuyển mạch với tải 12 V, 2 A; tần số 490 Hz và 980 Hz là tần số mặc định của <code>analogWrite</code> trên UNO (chân 5 và 6 chạy khoảng 980 Hz, các chân PWM còn lại khoảng 490 Hz — docs.arduino.cc), 20 kHz là tần số hay dùng cho động cơ để hết rít:</p>
<div class="out">== B. Switching loss, 12 V, 2 A load (duty effect ignored) ==
Rg_ohm     f_Hz       edge_us    P_switch_W     note
220        490        2.64       0.031          ok
220        980        2.64       0.062          ok
220        20000      2.64       1.267          hot
1000       490        12.00      0.141          ok
1000       980        12.00      0.282          ok
1000       20000      12.00      5.760          hot
10000      490        120.00     1.411          hot
10000      980        120.00     2.822          hot
10000      20000      120.00     57.600         edges longer than the period: NOT a switch
(for comparison, conduction loss at 2 A, 25 mohm = 0.100 W)</div>
<p>Bài học từ bảng: (1) Rg 220 Ω, 490 Hz: tổn hao chuyển mạch 0,031 W, nhỏ hơn cả tổn hao dẫn 0,100 W. (2) Cùng Rg nhưng 20 kHz: 1,267 W — "hot". (3) Rg 10 kΩ: cạnh dài tới 120 µs; ở 20 kHz một chu kỳ chỉ 50 µs, cạnh dài hơn cả chu kỳ ⇒ MOSFET không còn là công tắc nữa, chỉ là một điện trở lơ lửng ở giữa. Công thức này rất thô (coi cả hai cạnh có hình tam giác); dùng để so bậc độ lớn, không dùng để thay phép đo.</p>
<p>Phần C — điện trở kéo xuống Rpd cùng Rg 220 Ω ở chân 3,3 V:</p>
<div class="out">== C. Gate pull-down Rpd with a 220 ohm Rg, 3.3 V pin ==
Rpd_ohm    Vgate_V        pin_extra_mA  
1000       2.705          2.705         
10000      3.229          0.323         
100000     3.293          0.033         </div>
<ul>
<li>Rpd = 1 kΩ: điện áp cổng chỉ còn 2,705 V (Rg và Rpd tạo một cầu chia áp) và chân tốn thêm 2,7 mA — vô ích, thậm chí làm MOSFET kém đóng.</li>
<li>Rpd = 10 kΩ: 3,229 V, tốn 0,323 mA: hợp lý. Rpd = 100 kΩ: 3,293 V, tốn 0,033 mA: gần như không ảnh hưởng, nhưng nhiễu dễ lọt vào hơn. Cỡ 10 kΩ–100 kΩ là khoảng thông dụng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bỏ Rg hoặc để Rg quá lớn.</strong> Bỏ Rg: chân vi điều khiển nạp tụ cổng bằng một xung dòng chỉ bị giới hạn bởi nội trở chân, và dây dài + cổng tạo dao động dội; chân phải chịu xung. Rg quá lớn: cạnh quá chậm, MOSFET ở vùng lửng lơ quá lâu (bảng B) và nóng. <strong>Cách tránh:</strong> với chân vi điều khiển và PWM vài trăm Hz đến vài chục kHz, Rg cỡ vài chục đến vài trăm Ω là điểm khởi đầu, rồi đo nhiệt và dạng sóng; PWM nhanh hoặc MOSFET lớn thì dùng IC điều khiển cổng (gate driver).</p></div>

<h3>7. Rds(on), công suất và tản nhiệt: vì sao MOSFET lớn vẫn nóng</h3>
<p>Khi đóng hẳn, MOSFET là một điện trở Rds(on). Công suất biến thành nhiệt là <code>P = I² × Rds(on)</code> (↪ bài 1.2: P = V × I và V = I × R). Ví dụ giả định Rds(on) = 25 mΩ, dòng 2 A: P = 2² × 0,025 = 0,1 W. Con số nhỏ — nhưng nó tăng theo <em>bình phương</em> dòng: 10 A cho 2,5 W. Thêm hai điều làm bài toán khó hơn:</p>
<ul>
<li><strong>Rds(on) tăng khi nóng.</strong> Silic nóng thì electron di chuyển khó hơn, điện trở tăng — datasheet có đồ thị Rds(on) chuẩn hoá theo nhiệt độ. Nóng hơn ⇒ Rds lớn hơn ⇒ công suất lớn hơn ⇒ càng nóng: một vòng phản hồi. Ta giải bằng cách lặp cho tới khi nhiệt độ ổn định (hoặc vượt giới hạn).</li>
<li><strong>Nhiệt trở Rθ (°C/W):</strong> mỗi watt toả ra làm mối nối nóng thêm bấy nhiêu °C so với môi trường: <code>Tj = Ta + P × Rθ</code>. Gói không tản nhiệt có Rθ lớn; gắn tản nhiệt (heat sink) hoặc dùng mảng đồng trên PCB làm Rθ nhỏ đi nhiều.</li>
</ul>
<p>Chương trình 02 dùng các giả định: Rds(25 °C) = 25 mΩ, hệ số nhiệt 0,007 /°C (để Rds gần gấp đôi ở 150 °C), nhiệt môi trường 25 °C, giới hạn mối nối 150 °C, Rθ = 62 °C/W khi không tản nhiệt và 8 °C/W khi có tản nhiệt gắn đúng (đều là giả định minh hoạ). Cột P_BJT là tổn hao của một BJT giả định Vce(sat) = 0,2 V ở cùng dòng, để so với bài 3.3.</p>
<pre><code class="language-c">// Rds(on) tăng khi nóng: Rds(T) = rds25 * (1 + alpha * (T - 25)) (alpha giả định)
double rds_at(double rds25, double alpha, double tj) { return rds25 * (1.0 + alpha * (tj - 25.0)); }

// Giải nhiệt độ cân bằng: Tj = Ta + P * rtheta, với P = I^2 * Rds(Tj). Lặp tới khi hội tụ.
// Trả về -1 nếu vượt tj_max (không hội tụ an toàn).
double steady_tj(double i, double rds25, double alpha, double ta, double rtheta, double tj_max) {
  double tj = ta;
  for (int k = 0; k &lt; 200; k++) {
    double p = i * i * rds_at(rds25, alpha, tj);
    double next = ta + p * rtheta;
    if (next &gt; tj_max) return -1.0;
    if (next - tj &lt; 0.001 &amp;&amp; tj - next &lt; 0.001) return next;
    tj = next;
  }
  return tj;
}</code></pre>
<div class="out">== Assumptions: Rds25 = 25 mohm, alpha = 0.007 /C, Ta = 25 C, limit Tj = 150 C ==
== no heat sink: 62 C/W    with heat sink: 8 C/W ==
I_A    P_cold_W     P_BJT_W      Tj_free_C      Tj_sink_C     
0.5    0.006        0.100        25.4           25.1          
1.0    0.025        0.200        26.6           25.2          
2.0    0.100        0.400        31.5           25.8          
5.0    0.625        1.000        78.2           30.2          
8.0    1.600        1.600        OVER LIMIT     39.1          
10.0   2.500        2.000        OVER LIMIT     48.3          
15.0   5.625        3.000        OVER LIMIT     90.7          </div>
<ul>
<li><strong>Dòng nhỏ (0,5–2 A):</strong> MOSFET gần như không nóng (Tj dưới 32 °C không tản nhiệt); BJT tổn hao nhiều hơn 4 lần ở 2 A (0,4 W so với 0,1 W) vì Vce(sat) không nhỏ như Rds(on).</li>
<li><strong>5 A:</strong> 0,625 W lạnh, mối nối lên 78,2 °C nếu không tản nhiệt; có tản nhiệt chỉ 30,2 °C.</li>
<li><strong>8 A trở lên, không tản nhiệt:</strong> "OVER LIMIT" — nhiệt độ vượt 150 °C, vòng phản hồi không dừng ở mức an toàn. Với tản nhiệt 8 °C/W vẫn ổn tới 15 A (90,7 °C).</li>
</ul>
<div class="callout ok"><p><strong>Quy tắc thực dụng.</strong> Tính P = I² × Rds(on) (ở nhiệt độ làm việc, không phải 25 °C). Nếu P chỉ vài chục mW — không cần gì. Cỡ nửa watt — để ý nhiệt, đo thử. Từ khoảng một watt trở lên, thêm mảng đồng/tản nhiệt hoặc chọn MOSFET Rds(on) nhỏ hơn. Mọi ngưỡng ở đây là gợi ý; con số cuối cùng phải qua đo nhiệt độ vỏ ở tải thật.</p></div>
<p>Công cụ nhỏ để thử nhanh (Node.js, bạn có sẵn): chương trình 06 nhận điện áp nguồn, điện áp cổng, dòng tải, Rds(on) <em>ở đúng điện áp cổng đó</em> (tính bằng mΩ), Rθ và nhiệt độ môi trường. Nhớ: nó chỉ là phép tính theo giả định; kết quả luôn phải đối chiếu datasheet.</p>
<pre><code class="language-javascript">// Hệ số nhiệt alpha là GIẢ ĐỊNH (Rds tăng khi nóng); thay bằng đồ thị chuẩn hoá trong datasheet của bạn.
export function check({ vsup, vgate, iload, rds25, rtheta, ta, alpha = 0.007, tjmax = 150 }) {
  let tj = ta, p = 0;
  for (let k = 0; k &lt; 200; k++) {
    const rds = rds25 * (1 + alpha * (tj - 25));
    p = iload * iload * rds;
    const next = ta + p * rtheta;
    if (next &gt; tjmax) return { p, tj: next, ok: false, why: &#96;Tj would exceed &#36;{tjmax} C&#96; };
    if (Math.abs(next - tj) &lt; 0.001) return { p, tj: next, ok: true };
    tj = next;
  }
  return { p, tj, ok: true };
}</code></pre>
<p>Chạy lần 1: nguồn 12 V, cổng 5 V, tải 2 A, Rds(on) 25 mΩ (giá trị ở 5 V), Rθ 62, Ta 25:</p>
<div class="out">input: supply=12 V, gate drive=5 V, load=2 A, Rds(on)@5 V=25 mohm, Rtheta=62 C/W, Ta=25 C
voltage across the switch when ON ~ 0.050 V (cold)
power in the MOSFET (hot, steady) = 0.105 W
junction temperature = 31.5 C
verdict: OK as a switch (check Vds(max), Id(max) and Vgs(max) in the datasheet too)</div>
<p>Chạy lần 2: cùng linh kiện nhưng tải 8 A, cổng 3,3 V và vẫn không tản nhiệt:</p>
<div class="out">input: supply=12 V, gate drive=3.3 V, load=8 A, Rds(on)@3.3 V=25 mohm, Rtheta=62 C/W, Ta=25 C
voltage across the switch when ON ~ 0.200 V (cold)
power in the MOSFET (hot, steady) = 2.711 W
junction temperature = above 150 C (no safe steady state)
verdict: REJECT - Tj would exceed 150 C; use a heat sink or a lower Rds(on)</div>

<h3>8. Dải LED và động cơ: hai tải thật, hai kiểu rắc rối</h3>
<h4>8.1. Dải LED 12 V — tải điện trở, PWM chỉnh sáng</h4>
<p>Dải LED 12 V thông dụng đã có điện trở hạn dòng gắn sẵn trên dải, nên bạn không tính điện trở LED nữa (khác bài 2.4); bạn chỉ cấp 12 V và đóng ngắt. Dải đơn sắc có hai dây (+12 V và đường về); dải RGB phổ biến có bốn dây: một dây +12 V chung và ba dây màu — mỗi dây màu qua một MOSFET phía thấp riêng. Dòng cần biết ở nhãn dải (watt hoặc ampe); ví dụ dưới là giả định dải 12 V, tổng 14,4 W.</p>
<p>Chỉnh sáng bằng PWM (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Đã học ở IOT102 bài 5.1</a>): bật tắt rất nhanh, độ sáng trung bình tỉ lệ với tỉ lệ thời gian bật (duty cycle). Điều mới ở đây: dòng trung bình của dải cũng tỉ lệ duty, MOSFET chỉ tổn hao I² × Rds trong lúc bật, và mắt người không thấy "sáng một nửa" ở duty 50 % (gamma).</p>
<pre><code class="language-c">// Dòng của dải khi sáng hết: I = P / V
double strip_current(double watts, double volts) { return watts / volts; }
// Gamma: mắt người thấy "sáng một nửa" không phải ở duty 50 %. duty = 255 * perceived^gamma (gamma 2,2 là giả định phổ biến)
uint8_t duty_for_perceived(double perceived, double gamma) { return (uint8_t)lround(255.0 * pow(perceived, gamma)); }</code></pre>
<div class="out">== A. Strip: 14.4 W at 12 V ==
full current = 1.20 A = 1200 mA
ATmega328P absolute max per I/O pin = 40 mA -&gt; the strip needs 30 times that

== B. PWM dimming through a low-side MOSFET (Rds(on) = 25 mohm, assumed) ==
duty_%   I_avg_A      P_strip_W      P_mosfet_mW     
0        0.000        0.00           0.00            
25       0.300        3.60           9.00            
50       0.600        7.20           18.00           
75       0.900        10.80          27.00           
100      1.200        14.40          36.00           

== C. Gamma 2.2: duty needed for a perceived brightness ==
perceived_%    duty_0_255   duty_%    
10             2            0.8       
25             12           4.7       
50             55           21.6      
75             135          52.9      
100            255          100.0     </div>
<ul>
<li>Phần A: dải cần 1,2 A; một chân ATmega328P chịu tối đa 40 mA (mức tuyệt đối, không phải mức dùng hằng ngày) ⇒ dải cần 30 lần mức đó. Bắt buộc có MOSFET.</li>
<li>Phần B: tổn hao trung bình của MOSFET ở duty 100 % chỉ 36 mW (với Rds(on) 25 mΩ giả định) — nhỏ; chưa tính tổn hao chuyển mạch của mục 6.</li>
<li>Phần C: để mắt thấy "sáng 50 %", với gamma 2,2 (giả định phổ biến) cần duty chỉ ≈ 21,6 % (giá trị 55 trên thang 0–255). Không hiệu chỉnh gamma thì dải gần như "sáng hết" từ rất sớm và các nấc tối bị dồn một chỗ — lý do dải LED hay trông không mượt.</li>
</ul>
<h4>8.2. Động cơ DC — tải cuộn dây, và xung ngược</h4>
<p>Động cơ là cuộn dây nên mang theo mọi rắc rối của bài 2.3: dòng không đổi tức thì, và khi tắt cuộn dây "đòi" điện áp cao để giữ dòng. Công thức: <code>v = L × di/dt</code>. Nếu MOSFET cắt dòng 2 A trong 1 µs mà động cơ có L = 2 mH thì công thức đòi 4000 V — con số lý thuyết (thực tế điện dung ký sinh và hiện tượng đánh thủng của MOSFET sẽ giới hạn lại), nhưng nó đủ để phá MOSFET vài chục volt. Diode dập xung cho dòng một lối chạy vòng và kẹp điện áp ở khoảng Vnguồn + Vf.</p>
<pre><code class="language-c">// Có diode: sau khi MOSFET tắt, dòng chạy vòng qua diode: L * di/dt = -(R * i + Vf)
// Điện áp ở chân máng (drain) bị kẹp ở khoảng vsup + vf.
double decay_step(double i, double r, double l, double vf, double dt) {
  double next = i - (r * i + vf) / l * dt;
  return next &gt; 0.0 ? next : 0.0;
}
// Không diode: nếu dòng bị cắt về 0 trong t_off thì cuộn dây đòi điện áp v = L * i0 / t_off (CÔNG THỨC LÝ THUYẾT)
double kick_voltage(double l, double i0, double t_off) { return l * i0 / t_off; }</code></pre>
<div class="out">== Motor model (assumed): R = 6 ohm, L = 2 mH, supply 12 V, running current 2.0 A ==

== A. WITH a flyback diode (Vf = 0.7 V): current after the MOSFET turns off ==
t_us       i_A       
0          2.000     
100        1.451     
200        1.044     
400        0.520     
800        0.075     
1200       0.000     
current reaches 0 after about 965 us; drain peak = 12.7 V (supply + Vf)

== B. WITHOUT a diode: voltage the coil would demand (theory only) ==
cut_time_us    v_demand_V    
100            40            
10             400           
1              4000          
a MOSFET with Vds(max) = 30 V (assumed) would be pushed far past its limit</div>
<ul>
<li>Phần A: có diode, dòng 2 A giảm dần về 0 trong khoảng 965 µs, điện áp ở máng chỉ lên 12,7 V (nguồn + Vf). Dòng không biến mất ngay mà "xả" qua diode — thời gian xả tỉ lệ với L.</li>
<li>Phần B: không diode, nếu dòng bị cắt trong 100 µs / 10 µs / 1 µs thì cuộn đòi 40 V / 400 V / 4000 V. MOSFET 30 V (giả định) bị vượt giới hạn ở cả ba trường hợp.</li>
</ul>
<p>Ba điều thực tế khác với động cơ: (1) <strong>dòng khởi động / kẹt trục</strong> lớn hơn dòng chạy bình thường nhiều lần (đọc datasheet động cơ: "stall current") nên chọn MOSFET theo dòng kẹt hoặc có cầu chì; (2) tắt/bật bằng PWM làm động cơ chạy chậm lại — tần số quá thấp thì nghe rít (bài 7.2, 9.4); (3) <strong>khởi động mềm</strong> (mục 10) để không giật nguồn. Muốn đảo chiều quay phải có cầu H (bài 9.4), không phải một MOSFET đơn.</p>
<p><strong>Vì sao diode thân không thay được diode flyback ngoài.</strong> Diode thân của MOSFET nhỏ thường chậm và chịu dòng thấp, nên với tải cuộn vẫn nên mắc diode ngoài (Schottky/nhanh) song song cuộn. Ngoài ra, cầu H có nguy cơ hai MOSFET cùng một nhánh dẫn cùng lúc (shoot-through, ngắn mạch nguồn); sẽ học ở bài 9.4.</p>
<p><strong>Dư địa định mức với động cơ thật.</strong> Chọn Vds(max) ≥ 2× điện áp nguồn cho tải cuộn dây, và Id(max) ≥ dòng kẹt rotor (stall) có dư địa, không chỉ theo dòng chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — diode dập xung gắn ngược hoặc gắn sai chỗ.</strong> Diode phải ngược chiều với dòng bình thường (cathode về +Vnguồn, anode về máng) và gắn song song với cuộn dây, sát cuộn dây. Gắn ngược thì khi bật nó dẫn như dây ⇒ chập nguồn qua diode và MOSFET. <strong>Cách tránh:</strong> kiểm vạch trắng trên diode (cathode) hướng về +; chạy thử trên Falstad trước khi cắm thật.</p></div>

<h3>9. Chuyện thật: lỗi hay gặp, tĩnh điện và chuyện thiếu chip</h3>
<ul>
<li><strong>Cổng thả nổi khi vừa cấp điện:</strong> chưa có Rpd, MOSFET tự bật vì điện tích tích tụ trên cổng hoặc nhiễu lọt vào; quạt/động cơ tự quay lúc vừa cắm USB. Chữa: Rpd 10 kΩ–100 kΩ (mục 4) và đặt mức TẮT trước khi đặt chân làm ngõ ra (mục 10).</li>
<li><strong>"Linh kiện ghi 10 mΩ mà vẫn nóng":</strong> con số đó đo ở Vgs 10 V; bạn cấp 3,3 V. Đọc Rds(on) ở đúng Vgs (mục 2–3).</li>
<li><strong>Quên mass chung</strong> (mục 4) hoặc <strong>quên diode</strong> với tải cuộn dây (mục 8).</li>
<li><strong>MOSFET lạnh mà động cơ lại yếu:</strong> thường do sụt áp ở dây mảnh/nguồn yếu, không phải MOSFET; đo áp trực tiếp trên chân tải khi chạy.</li>
<li><strong>Tĩnh điện (ESD):</strong> lớp oxit cổng rất mỏng; một tia tĩnh điện từ tay áo len hay ngón tay có thể làm thủng nó mà bạn không thấy gì, sau đó MOSFET "chập cổng" hoặc rò. Cầm linh kiện ở thân, chạm vật kim loại nối đất trước, cất MOSFET rời trong túi/xốp chống tĩnh điện; nhiều MOSFET công suất không có diode bảo vệ cổng nên nhạy hơn chân vi điều khiển.</li>
<li><strong>Cổng bị cấp quá Vgs(max):</strong> như mục 5 với nguồn 24 V; oxit đánh thủng, linh kiện hỏng vĩnh viễn.</li>
</ul>
<p><strong>Chuyện chuỗi cung ứng.</strong> Trong đợt thiếu chip 2020–2023, nhiều linh kiện bán dẫn (không chỉ vi điều khiển, mà cả linh kiện công suất rời) giao rất lâu hoặc khan hàng (theo các báo cáo ngành, không nêu số ở đây); nhiều đội thiết kế phải đổi mã linh kiện giữa chừng. Bài học nghề nghiệp: khi chọn MOSFET, ghi ít nhất một mã thay thế có thông số tương đương vào danh sách vật tư (BOM) và chọn theo thông số (Vds, Id, Rds(on) ở Vgs, Qg), không chỉ theo tên mã.</p>
<div class="callout warn"><p><strong>Liên hệ với đồ án nhóm.</strong> Khi báo cáo, hãy ghi rõ MOSFET bạn dùng, Rds(on) ở Vgs bao nhiêu, dòng thực tế và nhiệt độ vỏ đo được. Giảng viên và người review thích những con số kiểm được hơn là "chạy ổn".</p></div>

<h3>10. Bên trong chip và firmware: chân điều khiển cổng là một bit trong thanh ghi</h3>
<p>Trên UNO, chân số 9 là bit 1 của cổng B (PB1) và là ngõ ra của bộ định thời Timer1 (tên OC1A) — bài 7.2 dạy kỹ. Với firmware điều khiển cổng MOSFET có hai điểm riêng:</p>
<ol>
<li><strong>Thứ tự khởi tạo.</strong> Sau reset mọi chân là ngõ vào thả nổi. Hai thanh ghi: <code>DDRB</code> (bit = 1: ngõ ra) và <code>PORTB</code> (khi là ngõ ra: mức ra; khi là ngõ vào: bit = 1 bật điện trở kéo lên yếu bên trong). Với cổng kênh N (TẮT = mức thấp), <code>pinMode(OUTPUT)</code> đưa chân xuống mức thấp ngay, nên an toàn. Với mạch điều khiển mà TẮT = mức CAO (ví dụ chuyển mức cho kênh P ở mục 5), nếu bạn đặt <code>DDRB</code> trước, chân tụt xuống mức thấp một thoáng và tải bật nhầm. Cách đúng: đặt <code>PORTB</code> trước (bật pull-up khi còn là ngõ vào) rồi mới đặt <code>DDRB</code> — đó là việc <code>digitalWrite(pin, HIGH)</code> trước <code>pinMode(pin, OUTPUT)</code> làm trên AVR. Chương trình 05 mô phỏng bằng thanh ghi giả.</li>
<li><strong>Khởi động mềm.</strong> Thay vì nhảy từ 0 lên 100 % duty, tăng từng nấc (ví dụ cứ 20 ms thêm 32 trên thang 0–255): dòng khởi động của động cơ và dải LED êm hơn, nguồn đỡ sụt áp.</li>
</ol>
<p>Hai kỹ thuật C dùng trong chương trình 05, giải thích ngắn: <code>1u &lt;&lt; n</code> tạo số có đúng bit n bằng 1; <code>reg |= (1u &lt;&lt; n)</code> đặt bit n lên 1 và giữ nguyên các bit khác; <code>reg &amp;= ~(1u &lt;&lt; n)</code> xoá bit n về 0 (<code>~</code> đảo mọi bit). Từ khoá <code>volatile</code> không cần ở chương trình giả này vì "thanh ghi" chỉ là biến thường; ở chip thật nó bắt buộc để trình biên dịch không bỏ qua thao tác đọc/ghi (bài 6.1).</p>
<pre><code class="language-c">#define BIT_SET(reg, n)   ((reg) |= (uint8_t)(1u &lt;&lt; (n)))
#define BIT_CLEAR(reg, n) ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (n)))
#define BIT_READ(reg, n)  (((reg) &gt;&gt; (n)) &amp; 1u)

// Trạng thái chân theo quy tắc AVR: DDR=1 là ngõ ra (PORT quyết định mức);
// DDR=0 là ngõ vào: PORT=1 bật điện trở kéo lên yếu bên trong, PORT=0 thả nổi (Hi-Z)
const char *pin_state(uint8_t ddr, uint8_t port, int n) {
  if (BIT_READ(ddr, n)) return BIT_READ(port, n) ? "HIGH (driven)" : "LOW (driven)";
  return BIT_READ(port, n) ? "weak pull-up" : "Hi-Z (floating)";
}</code></pre>
<pre><code class="language-c">// Khởi động mềm: mỗi lần gọi, đưa giá trị so sánh (0..255) tiến về đích tối đa 'step' nấc
uint8_t soft_step(uint8_t cur, uint8_t target, uint8_t step) {
  if (cur &lt; target) return (uint8_t)((target - cur) &gt; step ? cur + step : target);
  if (cur &gt; target) return (uint8_t)((cur - target) &gt; step ? cur - step : target);
  return cur;
}</code></pre>
<div class="out">== A. N-channel gate (OFF = LOW): safe order ==
after reset (needs the pull-down)  DDRB=0x00 PORTB=0x00  pin 9: Hi-Z (floating)
pinMode(9, OUTPUT)                 DDRB=0x02 PORTB=0x00  pin 9: LOW (driven)

== B. P-channel gate driver (OFF = HIGH): WRONG order ==
after reset                        DDRB=0x00 PORTB=0x00  pin 9: Hi-Z (floating)
DDRB first -&gt; pin goes LOW = ON!   DDRB=0x02 PORTB=0x00  pin 9: LOW (driven)
then PORTB -&gt; HIGH, too late       DDRB=0x02 PORTB=0x02  pin 9: HIGH (driven)

== C. P-channel gate driver (OFF = HIGH): RIGHT order ==
PORTB first (pull-up, still input) DDRB=0x00 PORTB=0x02  pin 9: weak pull-up
then DDRB -&gt; HIGH, never LOW       DDRB=0x02 PORTB=0x02  pin 9: HIGH (driven)

== D. Soft start: target 255, step 32, one call per 20 ms ==
t =   0 ms  OCR1A =   0  duty =   0.0 %
t =  20 ms  OCR1A =  32  duty =  12.5 %
t =  40 ms  OCR1A =  64  duty =  25.1 %
t =  60 ms  OCR1A =  96  duty =  37.6 %
t =  80 ms  OCR1A = 128  duty =  50.2 %
t = 100 ms  OCR1A = 160  duty =  62.7 %
t = 120 ms  OCR1A = 192  duty =  75.3 %
t = 140 ms  OCR1A = 224  duty =  87.8 %
t = 160 ms  OCR1A = 255  duty = 100.0 %
t = 180 ms  OCR1A = 255  duty = 100.0 %</div>
<p>Đọc kết quả: phần B cho thấy thứ tự sai tạo ra dòng "LOW (driven)" — một khoảnh khắc tải bật; phần C với thứ tự đúng không bao giờ có mức thấp; phần D là khởi động mềm 0 → 255 trong 160 ms rồi giữ đích. Hàm <code>soft_step</code> kiểm bằng chương trình thật trên máy tính, rồi dán nguyên văn vào sketch Arduino (cách làm firmware chuyên nghiệp: logic thuần thì kiểm thử trên máy, chỉ phần chạm chân mới thử trên mạch).</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Ba thí nghiệm. <em>Wokwi chạy dự án mới không cần đăng nhập.</em> Falstad không cần tài khoản. Tinkercad cần tài khoản Autodesk miễn phí (bài này không hướng dẫn tạo tài khoản). Mỗi trình mô phỏng dùng mô hình linh kiện riêng nên số liệu lệch với chương trình trong bài: hãy so <em>hình dáng và xu hướng</em>, không so từng chữ số.</p>
<h4>A. Falstad: tự tay thấy "ngắt – nguồn dòng – đóng" của MOSFET</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">Falstad Circuit Simulator</a>. Nhấp chuột phải vào vùng trống để thêm linh kiện (tên menu có thể khác chút giữa các phiên bản; MOSFET nằm trong nhóm linh kiện tích cực), kéo giữa hai chấm để nối dây, nhấp chuột phải vào linh kiện để chọn Edit và đổi giá trị; rê chuột lên linh kiện để xem điện áp và dòng.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Giá trị</th><th>Nối</th></tr></thead>
<tbody>
<tr><td>Nguồn DC 1 (tải)</td><td>12 V</td><td>cực + ⇒ điện trở tải; cực − ⇒ đất</td></tr>
<tr><td>Điện trở tải</td><td>6 Ω</td><td>nguồn 1 ⇒ chân D của MOSFET</td></tr>
<tr><td>MOSFET kênh N</td><td>Threshold Voltage 1,5 V (ô trong Edit)</td><td>S ⇒ đất; G ⇒ nguồn 2 (nhìn nhãn G/S/D khi rê chuột)</td></tr>
<tr><td>Nguồn DC 2 (cổng)</td><td>đổi lần lượt 0 V, 1 V, 2 V, 3,3 V, 5 V</td><td>cực + ⇒ G; cực − ⇒ đất</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output chương trình): với cổng 0 V và 1 V, dòng qua tải gần 0 và áp ở máng (D) gần 12 V (ngắt). Vừa qua ngưỡng (ví dụ 2 V) dòng xuất hiện nhưng áp ở máng vẫn còn lớn — MOSFET đang là "nguồn dòng", đúng vùng bão hoà của mục 2. Cổng 3,3 V rồi 5 V: dòng lên gần 2 A (12 V chia 6 Ω) và áp ở máng tụt gần 0 — công tắc đóng. Nếu ở 5 V áp ở máng vẫn còn cao, mở Edit và tăng hệ số beta của MOSFET (mô hình của Falstad khác nên con số riêng của nó có thể khác bảng chương trình 01, nhưng hình dáng giống nhau).</p>
<p><strong>Thử thêm — xung ngược.</strong> Thay điện trở tải bằng cuộn cảm 2 mH nối tiếp điện trở 6 Ω (đóng vai động cơ), cấp cho cổng một nguồn sóng vuông (Square Wave, 0↔5 V, vài trăm Hz). Quan sát áp ở máng: không có diode, nó vọt lên cao hơn 12 V rất nhiều mỗi lần tắt; thêm một diode ngược chiều song song cuộn dây (cathode về +12 V) thì đỉnh bị kẹp ở khoảng 12,7 V — khớp phần A của chương trình 04.</p>
<h4>B. Wokwi: khởi động mềm PWM tới chân cổng (LED làm "người quan sát")</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">Wokwi Arduino UNO</a>. Thêm một LED và điện trở 220 Ω. Lưu ý trung thực: không phải phiên bản mô phỏng nào cũng có MOSFET rời, nên bài này không dựa vào đó — LED nối trực tiếp chân 9 đóng vai "người quan sát" thấy tín hiệu PWM mà cổng MOSFET sẽ nhận. (Nếu phiên bản Wokwi của bạn có linh kiện MOSFET, cứ thử thay vào, mạch giống mục 4.)</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>⇒ nối tới</th></tr></thead>
<tbody>
<tr><td>UNO · chân 9</td><td>⇒ điện trở 220 Ω ⇒ anode LED</td></tr>
<tr><td>LED · cathode</td><td>⇒ UNO · GND</td></tr>
</tbody>
</table>
<p>Dán mã dưới vào <code>sketch.ino</code> rồi nhấn chạy:</p>
<pre><code class="language-cpp">const uint8_t GATE_PIN = 9;          // chân PWM (OC1A) nối qua Rg tới cổng MOSFET

uint8_t soft_step(uint8_t cur, uint8_t target, uint8_t step) {
  if (cur &lt; target) return (uint8_t)((target - cur) &gt; step ? cur + step : target);
  if (cur &gt; target) return (uint8_t)((cur - target) &gt; step ? cur - step : target);
  return cur;
}

uint8_t ocr = 0, target = 0;
uint32_t last_tick = 0, last_toggle = 0;

void setup() {
  digitalWrite(GATE_PIN, LOW);       // đặt mức TẮT trước (cổng N: LOW = tắt)
  pinMode(GATE_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  uint32_t now = millis();
  if ((uint32_t)(now - last_toggle) &gt;= 3000) {   // mỗi 3 giây đổi đích: 0 &lt;-&gt; 255
    last_toggle = now;
    target = target ? 0 : 255;
  }
  if ((uint32_t)(now - last_tick) &gt;= 20) {        // mỗi 20 ms tiến một nấc
    last_tick = now;
    uint8_t before = ocr;
    ocr = soft_step(ocr, target, 32);
    analogWrite(GATE_PIN, ocr);
    if (ocr != before) { Serial.print("duty "); Serial.println(ocr); }
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; hàm <code>soft_step</code> giống hệt phần D của chương trình 05 chạy ở trên.)</p>
<p><strong>Bạn sẽ thấy</strong> (mô tả, không phải output đã chạy): LED sáng dần trong chừng 160 ms rồi sáng hết; Serial Monitor in <code>duty 32</code>, <code>duty 64</code>, … <code>duty 224</code>, <code>duty 255</code>. Sau 3 giây đích đổi về 0, LED tắt dần theo các nấc 223, 191, 159, 127, 95, 63, 31, 0. Vì mắt có gamma (mục 8.1), LED có vẻ sáng lên nhanh ở những nấc đầu rồi chậm lại. Nếu ngoài thực tế bạn thay LED bằng cổng MOSFET + dải LED, hình dáng của tín hiệu y hệt, chỉ khác là dòng tải thật nằm ở mạch nguồn riêng.</p>
<h4>C. Tinkercad (bám lab trường): MOSFET điều khiển quạt/động cơ nhỏ</h4>
<p>Mở <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a>. Tìm "MOSFET" trong ô tìm linh kiện (nếu bản của bạn có; nếu không, dùng Falstad ở mục A). Dựng: UNO chân 9 ⇒ Rg 220 Ω ⇒ cổng; điện trở 100 kΩ từ cổng xuống GND; nguồn pin riêng (9 V) ⇒ động cơ DC ⇒ máng; nguồn MOSFET ⇒ GND; GND của pin nối GND của UNO (mass chung!); một diode ngược chiều song song động cơ. Nhìn nhãn chân khi rê chuột thay vì đoán.</p>
<p><strong>Bạn sẽ thấy:</strong> nạp sketch dùng <code>analogWrite(9, giá_trị)</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-rgb-fading">Đã học ở IOT102 bài 5.3</a>) thì tốc độ động cơ thay đổi theo giá trị; tháo dây mass chung thì động cơ đứng hoặc chạy chập chờn — đúng bẫy ở mục 4.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Làm trên máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>) và Node 22+. Tạo thư mục, lưu các đoạn mã ở trên thành <code>01-mo-hinh-mosfet.c</code>, <code>02-rds-nhiet.c</code>, <code>03-cong-va-chuyen-mach.c</code> … (hoặc tải từ thư mục <code>chay/emb-3-4-mosfet/</code> của khoá).</p>
<ol>
<li>Chương trình 01: biên dịch rồi chạy, so từng dòng với output mục 2.</li>
</ol>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-mo-hinh-mosfet 01-mo-hinh-mosfet.c -lm
./01-mo-hinh-mosfet</code></pre>
<ol start="2">
<li>Chương trình 02, 03, 04, 07, 08 làm tương tự (đổi tên tệp); chương trình 05 không cần <code>-lm</code> nhưng thêm cũng không sao. Với mỗi chương trình, tự đoán một dòng kết quả TRƯỚC khi chạy.</li>
<li>Chương trình 06 (Node) nhận tham số dòng lệnh — chạy hai lần:</li>
</ol>
<pre><code class="language-bash">node 06-may-tinh-mosfet.mjs 12 5 2 25 62 25
node 06-may-tinh-mosfet.mjs 12 3.3 8 25 62 25</code></pre>
<p>Lần đầu cho Tj 31,5 °C và "OK as a switch"; lần hai (tải 8 A, cổng 3,3 V, không tản nhiệt) cho "REJECT" như hai output ở mục 7. Hãy thử đổi tham số thứ năm (Rθ) thành 8 để mô phỏng việc gắn tản nhiệt và xem kết quả thế nào.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review sơ đồ nguyên lý (design review):</strong> đồng nghiệp soát từng MOSFET theo danh sách: Vds(max) có dư đủ so với điện áp nguồn cộng xung (nhất là tải cuộn dây); Id có dư theo nhiệt độ làm việc; Rds(on) ở ĐÚNG Vgs của mạch; Vgs(max) có bị vượt không (có phần kẹp Zener nếu cần); có Rg, Rpd, diode dập xung, mass chung; trạng thái mặc định khi vừa cấp điện hoặc reset là TẮT.</li>
<li><strong>Đọc datasheet kỹ:</strong> thêm vùng làm việc an toàn (SOA — safe operating area), đồ thị Rds(on) theo nhiệt độ, Qg, nhiệt trở Rθ(j-a) và Rθ(j-c), loại gói và diện tích đồng khuyến nghị (bài 2.5).</li>
<li><strong>Bố trí mạch in (PCB):</strong> đường dòng lớn ngắn và rộng, Rg đặt sát cổng, mass quay về tập trung (bài 4.5); đặt tụ lọc gần tải.</li>
<li><strong>Thử nghiệm:</strong> đo dạng sóng ở cổng và máng bằng oscilloscope (máy hiện sóng) để thấy xung ngược và thời gian cạnh; đo nhiệt vỏ bằng cặp nhiệt hoặc camera nhiệt ở tải lâu dài và ở nhiệt độ môi trường cao nhất theo yêu cầu sản phẩm; thử ngắt đột ngột nguồn, thử rút/cắm khi chạy.</li>
<li><strong>Chuỗi cung ứng:</strong> BOM có linh kiện thay thế đã kiểm tương thích (mục 9).</li>
<li><strong>Firmware:</strong> đặt mức tắt ở đầu <code>setup()</code>; giới hạn tốc độ thay đổi duty (khởi động mềm); đặt giới hạn dòng/nhiệt bằng phần mềm nếu có cảm biến; viết logic thuần để kiểm thử trên máy (như <code>soft_step</code>). Chuẩn mã nhúng như MISRA C (bộ quy tắc viết C an toàn cho hệ thống nhúng) áp dụng cho cả phần điều khiển chân và tải này.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"MOSFET khác BJT chỗ nào, khi nào chọn cái nào?"</strong> — BJT điều khiển bằng dòng nền (tốn dòng liên tục), khi đóng có Vce(sat) gần cố định; MOSFET điều khiển bằng điện áp ở cổng cách điện (gần như không tốn dòng khi ổn định), khi đóng là điện trở Rds(on) nên tổn hao ∝ I² (có lợi ở dòng nhỏ đến vừa; ở dòng rất lớn với Rds(on) cố định, I² có thể vượt BJT nên phải chọn loại vài mΩ). Tải nhỏ, rẻ thì BJT; tải lớn, PWM, chân 3,3 V thì MOSFET logic-level.</li>
<li><strong>"Vgs(th) = 2 V có nghĩa cấp 3,3 V là bật hoàn toàn không?"</strong> — Không. Vth chỉ là điểm bắt đầu có dòng rất nhỏ; phải xem Rds(on) ở Vgs thật của mình (và đảm bảo ở vùng tuyến tính, không phải bão hoà), nếu không MOSFET nóng.</li>
<li><strong>"Vì sao có điện trở ở cổng và điện trở kéo xuống, và cái diode song song động cơ là gì?"</strong> — Rg hạn chế dòng nạp tụ cổng và dập dội; Rpd giữ mức TẮT khi chân thả nổi; diode dập xung cho dòng cuộn dây đường chạy vòng, kẹp điện áp ở khoảng nguồn + Vf thay vì vọt lên hàng trăm volt.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>BJT làm công tắc, Rb và bão hoà: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">bài 3.3</a>; tụ điện: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>; cuộn dây, diode dập xung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-3-cuon-cam-relay">bài 2.3</a>; đọc datasheet: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-5-datasheet">bài 2.5</a>; nguồn và mass chung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-4-nguon-dien">bài 1.4</a>.</li>
<li>MOSFET ghép thành cổng logic: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>; mức logic 5 V/3,3 V: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>; thanh ghi: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>; giới hạn dòng chân: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a>; timer và PWM: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-2-timer-pwm">bài 7.2</a>; động cơ DC, cầu H: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>; đóng tải lớn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>.</li>
<li>Kiến trúc máy tính CEA201 (transistor là nền của logic và bộ nhớ): <a href="/courses/computer-organization-and-architecture">CEA201</a>; điều khiển chân số và PWM ở trường: <a href="/courses/internet-of-things">IOT102</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-mo-hinh-mosfet.c</code>; ghi lại hai dòng "A 3.3" và "B 3.3" ở phần B và giải thích bằng lời vì sao một cái "NOT a switch".</li>
<li>Sửa <code>VTH_STD</code> từ 3,0 thành 2,0 rồi <em>trước khi chạy</em> dự đoán Rds(on) của A ở 3,3 V (công thức 1 / (k × Vov)), sau đó chạy kiểm.</li>
<li>Chạy <code>04-dong-co-flyback.c</code>; đổi <code>L</code> từ 2e-3 thành 4e-3 và nhận xét thời gian dòng về 0.</li>
<li>Chạy <code>node 06-may-tinh-mosfet.mjs 12 3.3 8 25 62 25</code> rồi lặp lại với Rθ = 8; ghi kết luận.</li>
<li>Trên Falstad dựng mạch mục 🔌 A; ghi Vds khi cổng 2 V và 5 V; trên Wokwi chạy sketch mục 🔌 B và đếm số dòng "duty" in ra trong lần tăng.</li>
</ol><p><strong>Đạt khi:</strong> (a) bước 1: dòng A 3.3 in "saturation (NOT a switch)" với Id = 0.585 A và dòng B 3.3 in "triode (switch ON)" với Id = 1.986 A; (b) bước 2: Rds(on) A ở 3,3 V in 0.0592 Ω (= 1 / (13 × 1,3)); (c) bước 3: thời gian dòng về 0 khoảng gấp đôi 965 µs; (d) bước 4: lần Rθ = 8 không còn "REJECT" (Tj dưới 150 °C); (e) Falstad: Vds ở 5 V gần 0 và lớn hơn nhiều ở 2 V; Wokwi: lần tăng in 8 dòng, từ duty 32 tới duty 255.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor — transistor hiệu ứng trường kim loại–oxit–bán dẫn)</span><span class="v">Transistor có cổng cách điện bằng lớp oxit; điện áp ở cổng điều khiển dòng giữa máng và nguồn.</span></div>
<div class="kv"><span class="k">Cổng / máng / nguồn (Gate / Drain / Source)</span><span class="v">G điều khiển, D nhận dòng chính từ tải, S là đầu ra của dòng (thường nối đất với kênh N).</span></div>
<div class="kv"><span class="k">Vgs(th) (threshold voltage — điện áp ngưỡng)</span><span class="v">Điện áp cổng–nguồn bắt đầu có dòng rất nhỏ; KHÔNG phải điện áp bật hẳn.</span></div>
<div class="kv"><span class="k">Rds(on) (on-resistance — điện trở khi dẫn)</span><span class="v">Điện trở máng–nguồn khi đã bật; luôn đi kèm một Vgs và nhiệt độ cụ thể.</span></div>
<div class="kv"><span class="k">Logic-level (mức logic)</span><span class="v">MOSFET bật tốt với cổng vài volt, hợp chân vi điều khiển 3,3 V/5 V.</span></div>
<div class="kv"><span class="k">Low-side / high-side switch (công tắc phía thấp / phía cao)</span><span class="v">Công tắc nằm giữa tải và đất / giữa nguồn và tải.</span></div>
<div class="kv"><span class="k">Diode thân (body diode)</span><span class="v">Diode ký sinh từ nguồn sang máng có sẵn trong MOSFET công suất kênh N.</span></div>
<div class="kv"><span class="k">Qg (gate charge — điện tích cổng) và Rg (gate resistor — điện trở cổng)</span><span class="v">Qg là lượng điện tích cần nạp để bật; Rg đặt tốc độ nạp và dập dội.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>MOSFET là công tắc điều khiển bằng điện áp ở cổng cách điện; cổng như một tụ nhỏ nên ổn định thì gần như không tốn dòng, chỉ tốn dòng ngắn mỗi lần đổi mức.</li>
<li>Công tắc đóng nằm ở vùng tuyến tính (Rds(on)); vùng bão hoà của MOSFET là nguồn dòng và làm nóng — nghĩa NGƯỢC với "bão hoà" của BJT.</li>
<li>Vth không phải điện áp bật hẳn: chọn theo Rds(on) ở đúng Vgs của chân bạn, tức MOSFET logic-level cho 3,3 V.</li>
<li>Mạch phía thấp chuẩn: tải từ nguồn riêng tới máng, nguồn xuống đất chung, chân qua Rg tới cổng, có Rpd kéo xuống và diode dập xung cho tải cuộn dây.</li>
<li>Tổn hao dẫn P = I² × Rds(on) và tăng theo nhiệt độ; thêm tổn hao chuyển mạch tăng theo tần số PWM và độ chậm của cạnh; tản nhiệt hạ Rθ.</li>
<li>Kênh P phía cao không tắt nổi từ chân 3,3 V nếu cổng nối thẳng: cần mạch chuyển mức và nhớ Vgs(max); tĩnh điện có thể phá cổng.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng mạch MOSFET phía thấp, đổi điện áp cổng và xem dòng, áp thay đổi theo thời gian thực ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🕹️</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Tài liệu mô phỏng Arduino/ESP32 trên trình duyệt; xem danh sách linh kiện hiện có trước khi dựng mạch.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Mục 28.1 và 28.2: giới hạn dòng mỗi chân và mỗi nhóm cổng, cơ sở để biết khi nào phải thêm MOSFET.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Ôn công suất P = V × I và vì sao linh kiện nóng; nền cho phép tính tổn hao I² × Rds(on).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — CMOS logic gates built from MOSFETs|||3.5 — Cổng logic CMOS dựng từ MOSFET",
      slug: "emb-3-5-cong-logic-cmos",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép MOSFET kênh P và kênh N thành cổng NOT, NAND, NOR, hiểu mức logic, lề nhiễu và vì sao CMOS gần như không tốn điện khi đứng yên.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · CMOS logic gates</span>
<h2>A CMOS gate puts a P-channel MOSFET on top of an N-channel MOSFET so that exactly one of them conducts: the output is pulled firmly to the supply or to ground, the gate draws almost nothing while idle — and NAND alone is enough to build any digital circuit, adders included</h2>
<p class="lead">Lesson 3.4 gave you a voltage-controlled switch. This lesson pairs <em>two</em> of them into the first brick of every digital chip: the NOT gate, then NAND/NOR. You will see why the output is always a clean 0 or 1, where an input "threshold" really sits (from a curve computed for real), why NAND alone is enough to build a 4-bit adder (256 additions tested), why CMOS barely uses power while idle, and how all this connects to the <code>DDR</code>/<code>PORT</code> registers of an Arduino UNO.</p>

<h3>0. Why we need it: from one switch to the "language" of a chip</h3>
<p><strong>Everyday picture.</strong> Think of a <em>seesaw</em>: one end connects to the water mains (the supply, VDD), the other to a drain (ground, GND), and the middle is a bucket whose level we read (the output). The seesaw always tips one way: either the tap is open and the drain closed (bucket full), or the drain is open and the tap closed (bucket empty). Never both open (water would run straight from tap to drain — wasteful), and almost never both closed (nobody holds the bucket, so the level floats). A CMOS gate is that seesaw: the "tap" is a P-channel MOSFET and the "drain" is an N-channel MOSFET.</p>
<p>Quick recap from lesson 3.4 so this one stands alone: an <strong>N-channel MOSFET (NMOS)</strong> conducts when its gate voltage is <em>higher</em> than its source by more than the threshold Vth (around a volt; read the real value in the datasheet) — a "switch closed when the gate is high". A <strong>P-channel MOSFET (PMOS)</strong> does the opposite: it conducts when its gate is <em>lower</em> than its source by more than the threshold — a "switch closed when the gate is low". CMOS stands for <strong>Complementary MOS</strong> — MOS devices that <em>complement</em> each other — because a P and an N always work as a pair.</p>
<p>Places you have already touched it without knowing:</p>
<ul>
<li><strong>IOT102 labs:</strong> <code>digitalWrite(13, HIGH)</code> lights an LED. HIGH means the pin is connected to the supply, LOW means connected to ground — and that "connection" is a P/N pair exactly as in this lesson (section 6 shows it through registers).</li>
<li><strong>Group project:</strong> a button wired to nothing makes <code>digitalRead</code> jump around. The reason is in section 4: a CMOS gate has a thin "transition zone" and a floating pin easily lands in it.</li>
<li><strong>Every chip:</strong> the adder inside a CPU, an SRAM cell, every gate inside an ESP32 or STM32 are P/N pairs like these, repeated in enormous numbers. Lesson 0.2 gave you the overview "switch ⇒ gate ⇒ adder ⇒ CPU"; this lesson goes deeper into <em>which voltage, which transistor conducts, how much power it costs</em>.</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Already covered in IOT102 lesson 4.1</a> (<code>pinMode</code>, <code>digitalWrite</code>, <code>digitalRead</code>): there you called functions. This lesson opens the pin up to see what is inside.</p>
<div class="callout warn"><p><strong>Safety.</strong> Everything here runs on your computer and in simulators (Falstad, Wokwi), so nothing is dangerous. If you later have a kit and use discrete CMOS logic ICs (the 14-pin kind): they are sensitive to static (the gate oxide is very thin — lesson 3.4), so discharge your hand on a grounded metal object first; never apply the supply backwards; and do not use them to drive motors, relays or anything on 220 V mains directly. Mains voltage is not something to touch without someone guiding you.</p></div>

<h3>1. The CMOS NOT gate: two transistors, one conducts, one is off</h3>
<p>A NOT gate (also called an <strong>inverter</strong>) flips a bit: input 0 gives 1, input 1 gives 0. It is built from two MOSFETs: the PMOS on top with its source on VDD (the positive supply pin); the NMOS at the bottom with its source on GND (ground); the two drains tied together — that junction is the <strong>output Y</strong>; the two gates tied together — that is the <strong>input A</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">VDD (positive supply, e.g. 3.3 V)</span><span class="lz-v">top supply pin</span></div>
<div class="lz-layer"><span class="lz-k">PMOS (pull-up)</span><span class="lz-v">conducts when A is low: connects Y to VDD</span></div>
<div class="lz-layer"><span class="lz-k">Y = output (and the next load)</span><span class="lz-v">middle node; the two gates tied together form input A</span></div>
<div class="lz-layer"><span class="lz-k">NMOS (pull-down)</span><span class="lz-v">conducts when A is high: connects Y to GND</span></div>
<div class="lz-layer"><span class="lz-k">GND (ground, 0 V)</span><span class="lz-v">bottom ground pin</span></div>
</div>
<p>Why does it invert? Apply each level to A and see who conducts:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">A = 0 (low)</span><span class="lz-t">PMOS on, NMOS off</span><span class="lz-d">The gate is below the PMOS source ⇒ it closes; the gate is not above the NMOS source ⇒ it stays open.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Y pulled up to VDD</span><span class="lz-d">Y = 1. There is no path to ground, so no current flows straight through.</span></div>
<div class="lz-step"><span class="lz-k">A = 1 (high)</span><span class="lz-t">PMOS off, NMOS on</span><span class="lz-d">The gate is high ⇒ the NMOS closes; the gate is not below the PMOS source ⇒ the PMOS stays open.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Y pulled down to GND</span><span class="lz-d">Y = 0. There is no path to the supply, so no current flows straight through.</span></div>
</div>
<table>
<thead><tr><th>A</th><th>PMOS</th><th>NMOS</th><th>Y</th><th>Current from VDD to GND</th></tr></thead>
<tbody>
<tr><td>0</td><td>on</td><td>off</td><td>1</td><td>none (the NMOS is open)</td></tr>
<tr><td>1</td><td>off</td><td>on</td><td>0</td><td>none (the PMOS is open)</td></tr>
</tbody>
</table>
<p>The nicest point is in the last column: in <em>both</em> stable states there is one open transistor blocking the path from supply to ground. That is the root of "low power" (section 5).</p>
<p><strong>The real curve, not just 0 and 1.</strong> The input is not always "exactly 0 V or exactly 3.3 V": it can sit in between. To see what the output does, the program <code>01-cmos-not.c</code> builds a "square-law" MOSFET model (the formulas of lesson 3.4) for both P and N, and for each Vin finds the Vout where the current through the NMOS equals the current through the PMOS (by bisection). Example assumptions: VDD = 3.3 V, |Vth| = 0.7 V for both, k = 2 mA/V² for both (two symmetric transistors). The core:</p>
<pre><code class="language-c">static double vout_of(double vin) {
  double lo = 0.0, hi = VDD;
  for (int i = 0; i &lt; 60; i++) {
    double mid = 0.5 * (lo + hi);
    double in = id_model(vin, mid);              // NMOS: Vgs = Vin, Vds = Vout
    double ip = id_model(VDD - vin, VDD - mid);  // PMOS: Vsg = VDD - Vin, Vsd = VDD - Vout
    if (in &gt; ip) hi = mid; else lo = mid;
  }
  return 0.5 * (lo + hi);
}</code></pre>
<p>The function <code>id_model(vgs, vds)</code> is the three-region model from lesson 3.4 (off, linear, saturation); the PMOS uses the same formula with "flipped" voltages (Vsg instead of Vgs, Vsd instead of Vds). Result:</p>
<div class="out">== Bo dao CMOS: VDD=3.3 V, |Vth|=0.7 V, k=2 mA/V^2 (vi du, gia dinh) ==
  Vin(V)  Vout(V)  dong cap nguon(uA)  trang thai
   0.00    3.300          0.000        N tat, P dan  -&gt; Vout = VDD
   0.30    3.300          0.000        N tat, P dan  -&gt; Vout = VDD
   0.60    3.300          0.000        N tat, P dan  -&gt; Vout = VDD
   0.90    3.288         40.000        ca hai cung dan (vung chuyen)
   1.20    3.208        250.000        ca hai cung dan (vung chuyen)
   1.50    2.955        640.000        ca hai cung dan (vung chuyen)
   1.80    0.345        640.000        ca hai cung dan (vung chuyen)
   2.10    0.092        250.000        ca hai cung dan (vung chuyen)
   2.40    0.012         40.000        ca hai cung dan (vung chuyen)
   2.70    0.000          0.000        P tat, N dan  -&gt; Vout = 0
   3.00    0.000          0.000        P tat, N dan  -&gt; Vout = 0
   3.30    0.000          0.000        P tat, N dan  -&gt; Vout = 0</div>
<p>Reading the table: for Vin from 0 to 0.6 V the output stays at 3.300 V and the supply current is zero (the NMOS is still off). For Vin from 2.7 V up, the output is 0 and the current is again zero (the PMOS is off). Only in the middle (roughly 0.7 V to 2.6 V) do both conduct partly — and there the output <em>falls very steeply</em>: from 2.955 V (Vin = 1.5 V) to 0.345 V (Vin = 1.8 V) for a 0.3 V move of Vin. That steepness is exactly what we need in section 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up when the PMOS conducts.</strong> Many people remember "a MOSFET conducts when the gate is HIGH" and apply it to the PMOS too. A PMOS conducts when its gate is <em>below its own source</em> (the PMOS source sits on VDD, so a gate near 0 V conducts and a gate near VDD is off). A mnemonic: the small circle on the gate symbol means "inverting" — active at a low level. <strong>How to avoid it:</strong> for each P/N pair always ask "where is the gate relative to the source of that very transistor?"</p></div>

<h3>2. NAND and NOR: a pull-down network and a pull-up network that are duals</h3>
<p>A gate with two inputs A, B follows the same principle: a <strong>pull-down network</strong> of NMOS connecting Y to ground, and a <strong>pull-up network</strong> of PMOS connecting Y to the supply. The golden rule: <em>the two networks must be duals</em> — where the lower network is in <strong>series</strong> the upper one is in <strong>parallel</strong>, and vice versa.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">NAND: N in series, P in parallel</div><div class="lz-nsub">Only when A = 1 AND B = 1 do the two series NMOS conduct together and Y goes to 0. If A = 0 OR B = 0, one of the (parallel) PMOS conducts and pulls Y up to 1. NAND truth table: only 1 1 gives 0.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">NOR: N in parallel, P in series</div><div class="lz-nsub">If A = 1 OR B = 1 one NMOS conducts and Y goes to 0. Only when A = 0 AND B = 0 do the two series PMOS conduct together and Y goes to 1. NOR truth table: only 0 0 gives 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A 2-input gate has 4 transistors</div><div class="lz-nsub">Two PMOS + two NMOS. NOT has only 2. AND = NAND + NOT = 6 transistors; OR = NOR + NOT = 6 transistors.</div></div></div>
</div>
<p><strong>Everyday picture:</strong> take two light switches wired in series on one wire: both must be on before the lamp lights (AND). Wire them in parallel instead and either one is enough to light it (OR). The lower and upper networks are two "maps" that complement each other: where the lower path is open, the upper path must be blocked, and vice versa.</p>
<p><strong>Speed of a gate.</strong> A gate is not instant: it must charge or discharge the load capacitance C of the next inputs and wires through the on-resistance Ron of the conducting transistors, so the propagation delay is roughly Ron·C (rise and fall times are set by the same product). Transistors in series add their Ron, so a many-input NAND (N in series) is slower than a 2-input one; the NOR has its slow PMOS in series, and a PMOS conducts weaker than an NMOS of the same size (holes are less mobile than electrons). That is why chips prefer NAND over NOR, and why layout makes the PMOS about 2 times wider than the NMOS to balance rise and fall. This is exactly what "check timing" at a company is about (see below).</p>
<p>Instead of taking this on faith, we check it with <code>02-mang-keo.c</code>: a "switch-level" simulation (NMOS conducts when its gate = 1, PMOS conducts when its gate = 0) that, for each input combination, asks "does the upper network connect? does the lower network connect?". Only upper ⇒ Y = 1; only lower ⇒ Y = 0; neither ⇒ <code>Z</code> (floating, nobody holds it); both ⇒ <code>X</code> (a short from supply to ground). It also runs a deliberately "broken" NAND (upper network also in series) to show why the duality rule matters:</p>
<div class="out">== Mang keo cua cong CMOS 2 dau vao (4 transistor moi cong) ==
-- NAND (P song song / N noi tiep) --
  A B | keo len  keo xuong | Y
  0 0 |   ON        off    | 1
  0 1 |   ON        off    | 1
  1 0 |   ON        off    | 1
  1 1 |   off       ON     | 0
  =&gt; bu nhau hoan toan: moi dong dung mot mang dan
…
-- NAND HONG (P noi tiep / N noi tiep) --
  A B | keo len  keo xuong | Y
  0 0 |   ON        off    | 1
  0 1 |   off       off    | Z
  1 0 |   off       off    | Z
  1 1 |   off       ON     | 0
  =&gt; KHONG bu nhau: co dong 'Z' (tha noi) hoac 'X' (ngan mach)
…
== So transistor ==
NOT=2, NAND2=4, NOR2=4, AND2=NAND+NOT=6, OR2=NOR+NOT=6</div>
<p>The proper NAND: all four combinations, exactly one network conducts (the "complement fully" line). The broken one: for 0 1 and 1 0 no network connects ⇒ <code>Z</code>, a floating output that changes if anyone touches it. That is why real gates are designed as dual pairs and not "whatever works".</p>
<p><strong>Why is the first CMOS gate NAND/NOR rather than AND/OR?</strong> Because in its simplest form the P/N network <em>inverts by itself</em>: the input rises, the output falls. For AND you must add an inverting stage (NOT) behind it — 2 more transistors and one more stage of delay. So NAND and NOR are the "natural" CMOS gates.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — drawing the upper and lower networks identical.</strong> If both networks are in series (or both in parallel), some input combinations give a floating output (<code>Z</code>) or a supply-to-ground short (<code>X</code>), like the broken NAND above. <strong>How to avoid it:</strong> after drawing the lower network, flip it "series ⇄ parallel" to get the upper one; then check all four combinations like program 02 does.</p></div>

<h3>3. NAND is a universal gate: one kind of brick builds every digital circuit</h3>
<p><strong>Everyday picture:</strong> a LEGO set with only one kind of brick that can still build any shape. For logic gates that brick is NAND (NOR works too, for the same reason). How to assemble:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">NOT</span><span class="lz-t">NAND(A, A)</span><span class="lz-d">Tie both inputs together: input 0 gives 1, input 1 gives 0.</span></div>
<div class="lz-step"><span class="lz-k">AND</span><span class="lz-t">NOT(NAND(A, B))</span><span class="lz-d">NAND then invert: 2 NAND gates.</span></div>
<div class="lz-step"><span class="lz-k">OR</span><span class="lz-t">NAND(NOT A, NOT B)</span><span class="lz-d">De Morgan's law: A or B = the inverse of (not A and not B). 3 NAND gates.</span></div>
<div class="lz-step"><span class="lz-k">XOR</span><span class="lz-t">4 NAND gates</span><span class="lz-d">t = NAND(A, B); Y = NAND(NAND(A, t), NAND(B, t)). Gives 1 when A differs from B.</span></div>
<div class="lz-step"><span class="lz-k">Full 1-bit adder</span><span class="lz-t">9 NAND gates</span><span class="lz-d">Two XORs sharing intermediate NANDs + one NAND that makes the carry.</span></div>
</div>
<p>The code below (from <code>03-nand-van-nang.c</code>, and pasted verbatim into Wokwi in the 🔌 section) has only <em>one</em> "hardware" function, <code>nand1</code>; everything else calls it:</p>
<pre><code class="language-c">uint32_t nand_count = 0;
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }
uint8_t not_n(uint8_t a) { return nand1(a, a); }
uint8_t and_n(uint8_t a, uint8_t b) { return not_n(nand1(a, b)); }
uint8_t or_n(uint8_t a, uint8_t b) { return nand1(not_n(a), not_n(b)); }
uint8_t xor_n(uint8_t a, uint8_t b) { uint8_t t = nand1(a, b); return nand1(nand1(a, t), nand1(b, t)); }
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  uint8_t t1 = nand1(a, b);
  uint8_t s1 = nand1(nand1(a, t1), nand1(b, t1));
  uint8_t t2 = nand1(s1, cin);
  *sum = nand1(nand1(s1, t2), nand1(cin, t2));
  return nand1(t1, t2);
}
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  uint8_t c = 0, r = 0, s;
  for (uint8_t i = 0; i &lt; 4; i++) {
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *cout = c;
  return r;
}</code></pre>
<p>Syntax notes in case you have not met them: <code>uint8_t</code> is an unsigned 8-bit integer (0–255), used here to hold a single 0/1 bit; <code>&amp;&amp;</code> is logical "and"; <code>!</code> is "not"; <code>*sum</code> is a <strong>pointer</strong> — an "address to write a result out to" (the function returns the carry with <code>return</code> and writes the sum through the pointer); <code>x &gt;&gt; i</code> shifts right by i bits and <code>&amp; 1</code> keeps the lowest bit, i.e. "take bit number i of x". Real run:</p>
<div class="out">== Bang chan tri tu NAND ==
  A B | NAND NOT(A) AND  OR  XOR
  0 0 |  1     1     0    0    0
  0 1 |  1     1     0    1    1
  1 0 |  1     0     0    1    1
  1 1 |  0     0     1    1    0

== So cong NAND can co cho moi cong ==
NOT                     1 NAND  (=   4 transistor neu moi NAND la 4)
AND                     2 NAND  (=   8 transistor neu moi NAND la 4)
OR                      3 NAND  (=  12 transistor neu moi NAND la 4)
XOR                     4 NAND  (=  16 transistor neu moi NAND la 4)
bo cong 1 bit day du    9 NAND  (=  36 transistor neu moi NAND la 4)

== Bo cong 4 bit dung toan NAND: thu 16 x 16 = 256 cap ==
So cap sai: 0
Mot phep cong 4 bit dung 36 cong NAND
Vi du 9 + 7: ket qua 4 bit = 0, nho ra = 1  (9 + 7 = 16 = 1 0000)
Vi du 13 + 6: ket qua 4 bit = 3, nho ra = 1  (13 + 6 = 19 = 1 0011)</div>
<p>Two points worth reading: (1) every column of the truth table is right, using NAND only; (2) the 4-bit adder is made of <strong>36 NAND gates</strong> (4 one-bit adders × 9), tested on all 16 × 16 = 256 pairs, <em>not one wrong</em>. For example 9 + 7 = 16 does not fit in 4 bits, so the 4-bit result is 0 and the carry-out is 1 — exactly what the <em>carry</em> flag in a CPU tells you. An adder whose carry "ripples along one bit at a time" is called <strong>ripple-carry</strong>; real CPUs use faster designs (predicting the carry ahead), but the foundation is still these gates.</p>
<div class="callout ok"><p><strong>"Universal" does not mean "optimal".</strong> A NOT built from NAND costs 4 transistors, while a native NOT costs only 2. Real chip design uses a <em>standard cell library</em> with many gate types (NOT, NAND, NOR, XOR, ...) to save area. "Universal" is about <em>capability</em>: it is enough to manufacture one kind of gate really well to make every computer.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — taking "every chip is made of NAND" literally.</strong> This is a result about what can be expressed, not a description of how chips are drawn. If you count transistors "as if everything went through NAND" you will get a number larger than reality. <strong>How to avoid it:</strong> use the result to <em>understand</em> (every digital circuit reduces to gates), but when estimating area or power count with the real cell library.</p></div>

<h3>4. Logic levels and thresholds: "0" and "1" are really two voltage bands</h3>
<p>A wire does not know what a "bit" is; it only has a <em>voltage</em>. So a gate input defines two bands by convention:</p>
<div class="kv-grid">
<div class="kv"><span class="k">VOL / VOH (output low / high level)</span><span class="v">The highest output voltage promised when sending 0 (VOL) and the lowest when sending 1 (VOH). For unloaded CMOS, VOL is near 0 V and VOH near VDD.</span></div>
<div class="kv"><span class="k">VIL / VIH (input low / high threshold)</span><span class="v">The highest input voltage still read as 0 (VIL) and the lowest already read as 1 (VIH). Between them is a forbidden zone: no promise at all.</span></div>
<div class="kv"><span class="k">Noise margin</span><span class="v">The "cushion" between a guaranteed output level and the accepted input level: NML = VIL − VOL (low side), NMH = VOH − VIH (high side).</span></div>
</div>
<p>From the curve in section 1 we can read these marks directly. A common convention: VIL and VIH are the two points where the curve has slope −1 (the output changes faster than the input, i.e. the gate starts to "amplify"). The last part of the output of program 01:</p>
<div class="out">== Cac moc tren duong cong truyen (VTC) ==
VOH = 3.300 V, VOL = 0.000 V
Vm (Vout = Vin) = 1.651 V
VIL (do doc = -1) = 1.413 V, VIH (do doc = -1) = 1.888 V
Le nhieu muc thap NML = VIL - VOL = 1.413 V; muc cao NMH = VOH - VIH = 1.412 V
Dong cap nguon cuc dai (ca hai cung dan) = 0.902 mA tai Vin = 1.650 V
=&gt; chan vao tha noi, nam gan Vm, co the keo dong nay LIEN TUC.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Sends a clean 0</span><span class="lz-d">VOL is near 0 V; the wire adds noise on top.</span></div>
<div class="lz-step"><span class="lz-k">Wire</span><span class="lz-t">Noise +0.5 V (example)</span><span class="lz-d">The voltage arriving at gate 2 is 0.5 V: still below VIL = 1.413 V ⇒ still a 0.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Regenerates</span><span class="lz-d">Because it is in the low region, gate 2's output is again a "clean" 1 near VDD. The noise is erased.</span></div>
</div>
<p>That is why digital circuits are more robust than analog ones: <strong>every gate cleans the signal up again</strong> (restoring logic). As long as the noise is smaller than the noise margin (about 1.41 V on both sides in this example because we chose two symmetric transistors), a signal can pass through millions of gates without accumulating error — impossible with analog amplifiers. On real chips the numbers shift with the design and the temperature, but the principle is identical.</p>
<p><strong>When the voltage lands in the forbidden zone.</strong> The supply current with Vin in the middle is something program 01 also measures: a maximum of 0.902 mA at Vin = 1.650 V (assumed example, k = 2 mA/V²). In state 0 or 1 this current is zero; only when the input hangs near the middle do both transistors conduct and current flows <em>continuously</em> from supply to ground. That gives the practical reason for two common rules: never leave a CMOS input floating (tie it to 0 or 1, or use a pull resistor — details in lesson 4.4), and why a floating Arduino pin reads 0 sometimes and 1 other times: noise from your hand or the wire makes the voltage drift, sometimes into the forbidden zone.</p>
<p>And the real ATmega328P (UNO) numbers? The datasheet gives VIL and VIH as a fraction of VCC (the chip's supply voltage), so when VCC changes from 5 V to 3.3 V the thresholds move too. Open the "DC Characteristics" section (28.2) of the datasheet in the 📌 links to read the exact table; this lesson quotes no number because the values depend on the conditions written in the table. Joining a 5 V chip to a 3.3 V chip needs level shifting: see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving a CMOS input floating.</strong> An unconnected pin is not at 0 or 1 but drifts with noise; sometimes it lands in the forbidden zone so P and N both conduct, wasting current and giving unpredictable results. <strong>How to avoid it:</strong> every input needs a defined level — enable <code>INPUT_PULLUP</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 lesson 4.1</a>) or add a pull resistor; for discrete logic ICs, tie unused input pins to ground or to the supply.</p></div>

<h3>5. Why CMOS uses so little power: it only costs when it switches</h3>
<p>Back to the table in section 1: in both stable states one transistor is open across the supply-to-ground path. So when idle there is only a very small <strong>leakage</strong> current. Power is spent mainly while <em>switching level</em>, in two ways:</p>
<ul>
<li><strong>Charging/discharging the load capacitance.</strong> Each gate output connects to the gates of the next transistors plus the wire — together a capacitor C (↪ lesson 2.2). Each time the output rises to 1 the supply must charge this capacitor; each time it falls to 0 the capacitor discharges into ground.</li>
<li><strong>A brief "shoot-through" current.</strong> For a moment, while the input passes through the middle zone, both transistors conduct a little (exactly what we saw in section 4). With fast rising/falling edges this time is very short.</li>
</ul>
<p>To know how much the supply spends on each charge, program <code>04-cong-suat.c</code> integrates step by step in time while the PMOS (treated as a conducting resistance Ron) charges a load capacitor from 0 to VDD. Example assumptions: C = 20 pF, VDD = 3.3 V, Ron = 500 Ω.</p>
<div class="out">== A. Nap tu tai 20 pF tu 0 len 3.3 V qua Ron = 500 ohm (gia dinh) ==
Tau = Ron*C = 10.0 ns; thoi gian mo phong = 440 ns
Dien ap tu cuoi: 3.3000 V
Nang luong lay tu nguon  : 2.1780e-10 J   (C*V^2 = 2.1780e-10 J)
Nang luong tich o tu     : 1.0890e-10 J   (C*V^2/2 = 1.0890e-10 J)
Nang luong toa nhiet o Ron: 1.0895e-10 J  =&gt; dung mot nua, bat ke Ron la bao nhieu</div>
<p>Two results to remember: (1) <strong>the supply spends exactly C·V²</strong> per charge; (2) <strong>exactly half</strong> of that stays in the capacitor (C·V²/2) and half is turned into heat in the transistor — independent of what Ron is (change <code>Ron</code> in the program and rerun to see this ratio stay fixed while only the charging time changes). The later discharge sends the half stored in the capacitor to ground as heat. If the output rises to 1 a total of n times per second, the <strong>dynamic power is P = C × V² × n</strong>.</p>
<p>Consequence, as three knobs: reduce C (small transistors, short wires), reduce n (slow the clock, switch off what is unused) and — most strongly — reduce V because it is squared:</p>
<div class="out">== B. Cong suat dong P = C*V^2*n cho MOT cong, tai 20 pF ==
  (n = so lan dau ra chuyen tu 0 len 1 trong mot giay; moi lan nguon bo ra C*V^2)
  VDD(V)  n (lan/giay)   P (uW)
   5.0         1000         0.5000
   5.0      1000000       500.0000
   5.0     16000000      8000.0000
   3.3         1000         0.2178
   3.3      1000000       217.8000
   3.3     16000000      3484.8000
   1.8         1000         0.0648
   1.8      1000000        64.8000
   1.8     16000000      1036.8000
Ty so cong suat 3.3 V / 5 V = 0.4356  (= (3.3/5)^2)
Ty so cong suat 1.8 V / 3.3 V = 0.2975</div>
<p>Lowering the supply from 5 V to 3.3 V cuts dynamic power to 0.4356 of its value (less than half), and going to 1.8 V cuts it again to 0.2975 of the 3.3 V figure. That is why chips run from ever lower supplies, and why battery microcontrollers "sleep" by <em>stopping the clock</em> of blocks they do not use (if nothing switches, only leakage remains) — details in the deep-sleep lessons later.</p>
<p><strong>Compared with the old way.</strong> Some early logic families used a resistor as the "pull-up load" instead of a PMOS. When the output is low, that resistor always has current through it. Assumed example from part C of the program:</p>
<div class="out">== C. Cong tai dien tro 10 kohm (kieu NMOS cu), VDD = 3.3 V ==
Khi dau ra o muc thap, nguon bom vao P = V^2/R = 1.089 mW MOI LUC, du khong co gi doi.
1000 cong nhu vay, moi nua o muc thap: 544.5 mW; 1000 cong CMOS dung yen: gan nhu chi con dong ro (khong tinh o day).</div>
<p>Nearly half a watt just to "stand still" for 1000 gates — while a modern chip has billions of gates. CMOS almost removes that cost, which is what allows so many transistors on one chip without melting it. A modern caveat, stated qualitatively: as transistors shrink, the leakage of each one grows and the leakage of the whole chip can no longer be ignored; designers handle it separately (new materials, powering off whole regions). "CMOS uses no power when idle" is exact in the ideal model and a good approximation for chips like the ATmega328P; it is not absolute for every chip.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking "a faster clock only runs faster, the power stays the same".</strong> By P = C·V²·n, raising the frequency n raises power in proportion; in the table above, going from 1 MHz to 16 MHz multiplies power by 16 at the same supply. <strong>How to avoid it:</strong> for battery devices, slow the clock when you do not need speed and let unused blocks sleep; if you ever overclock a chip you must also account for heat.</p></div>

<h3>6. Inside the chip and the firmware: a microcontroller pin is exactly this P/N pair</h3>
<p>Seen from inside, each I/O pin of the ATmega328P (UNO) has a <strong>push–pull output buffer</strong>: a PMOS connecting the pin to VCC and an NMOS connecting it to GND — exactly the inverter of section 1. Two 8-bit registers control it (↪ lesson 5.2 teaches this properly; here just enough to use): <code>DDRx</code> (Data Direction Register) chooses output (bit 1) or input (bit 0); <code>PORTx</code> chooses the output level when the pin is an output, or enables the internal pull-up resistor when it is an input. "x" is the port name: port B of the ATmega328P holds digital pins 8–13 on the UNO, and bit 5 of port B is pin 13 (the on-board LED).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">DDR = 1, PORT = 1</span><span class="lz-t">Output, high</span><span class="lz-d">PMOS on, NMOS off: the pin is connected to VCC.</span></div>
<div class="lz-step"><span class="lz-k">DDR = 1, PORT = 0</span><span class="lz-t">Output, low</span><span class="lz-d">PMOS off, NMOS on: the pin is connected to GND.</span></div>
<div class="lz-step"><span class="lz-k">DDR = 0, PORT = 1</span><span class="lz-t">Input + pull-up</span><span class="lz-d">Both transistors off; a weak resistor goes to VCC. This is <code>INPUT_PULLUP</code>.</span></div>
<div class="lz-step"><span class="lz-k">DDR = 0, PORT = 0</span><span class="lz-t">Input, high impedance</span><span class="lz-d">Both off, no pull: the pin can easily float (the trap of section 4).</span></div>
</div>
<p>These four lines follow the I/O port description in the ATmega328P datasheet. Program <code>05-chan-avr.c</code> uses two C variables as "fake registers" <code>DDRB</code>, <code>PORTB</code> and exactly the bit operations of real AVR code: <code>|=</code> with the mask <code>(1 &lt;&lt; 5)</code> to set bit 5, <code>&amp;= ~(1 &lt;&lt; 5)</code> to clear bit 5. Explanation: <code>1 &lt;&lt; 5</code> is the binary number 00100000 (bit 5 equals 1); <code>~</code> inverts every bit so <code>~(1 &lt;&lt; 5)</code> is 11011111; <code>|=</code> "sets" the bits present in the mask, <code>&amp;=</code> with the inverted mask "clears" them, other bits stay unchanged.</p>
<pre><code class="language-c">DDRB  |= (1 &lt;&lt; 5);              // pinMode(13, OUTPUT)
PORTB |= (1 &lt;&lt; 5);              // digitalWrite(13, HIGH)
PORTB &amp;= (uint8_t)~(1 &lt;&lt; 5);   // digitalWrite(13, LOW)</code></pre>
<div class="out">== Bat dau: sau reset, DDRB = 0b00000000, PORTB = 0b00000000 ==

== Sau DDRB |= (1&lt;&lt;5)  (pinMode(13, OUTPUT)), chi in bit 5 va bit 4 ==
   bit 5: DDR=1 PORT=0  ngo ra: PMOS tat, NMOS dan   -&gt; keo xuong GND (LOW)
   bit 4: DDR=0 PORT=0  ngo vao, tro cao (Hi-Z): ca hai transistor tat -&gt; de bi 'tha noi'

== Sau PORTB |= (1&lt;&lt;5)  (digitalWrite(13, HIGH)) ==
   bit 5: ngo ra: PMOS dan, NMOS tat   -&gt; keo len VCC (HIGH)

== Sau PORTB &amp;= ~(1&lt;&lt;5)  (digitalWrite(13, LOW)) ==
   bit 5: ngo ra: PMOS tat, NMOS dan   -&gt; keo xuong GND (LOW)

== PORTB |= (1&lt;&lt;4) khi bit 4 van la ngo vao (INPUT_PULLUP) ==
   bit 4: ngo vao + dien tro keo len noi -&gt; noi long thi doc 1</div>
<p>The fake model only says "who conducts"; it does not compute real voltages — those were in section 1. But it shows you that <code>digitalWrite(13, HIGH)</code> from IOT102 is really flipping one bit in a register, and that bit chooses whether the PMOS or NMOS of pin 13 conducts. The 40 mA per pin (datasheet section 28.1) is the <em>absolute maximum</em> of this P/N pair, not a figure for regular use: going beyond it can destroy them. Design to about 20 mA per pin or less, and note that the whole chip also has a total-current limit. For bigger loads use a MOSFET (lesson 3.4).</p>
<p><strong>Testing firmware like a professional.</strong> The adder from section 3 is a pure function (it touches no pins). A firmware engineer runs it on a computer, checks all 256 pairs, and only then loads it onto the chip: <em>same code, different place to run</em>. The 🔌 section below puts the exact block above (<code>nand1</code> … <code>add4</code>) into Wokwi; this lesson's build script also checks that the two copies are identical line by line.</p>

<h3>7. A true story: an error in a logic lookup table and the lesson about verification</h3>
<p>Every gate above is "right because we checked every combination". A real chip has far too many combinations to check by hand. <strong>Pentium FDIV (1994):</strong> mathematics professor Thomas Nicely noticed that some floating-point divisions on the Intel Pentium gave wrong results. By Intel's explanation, the cause was a lookup table in the divider circuit that was missing a few entries; at the end of 1994 Intel announced it would replace the chip for all customers, and by the sources the cost was in the hundreds of millions of dollars. After this the semiconductor industry used <em>formal verification</em> more for arithmetic blocks. (Sources: the Wikipedia page "Pentium FDIV bug" and the article "Intel's $475 million error" on righto.com; see the lesson notes.) The lesson for you: in large digital circuits, exhaustive simulation and automated testing are as important as design — the spirit of program 03 above, which ran all 256 pairs instead of a few "surely right" ones.</p>
<p>A closer story: a group-project board that does not work because of a <em>floating input</em> or a wrong 5 V/3.3 V connection (lesson 4.4) — these faults come from exactly what you learned in section 4, not from a "defective part".</p>

<h3>🔌 Try it in a simulator</h3>
<p><strong>A. Falstad — a CMOS inverter from two MOSFETs</strong> (open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>, no account needed; menu names may differ between versions). How: right-click menu or the Draw menu → Active Components → add an N-MOSFET and a P-MOSFET; add a voltage source (Inputs and Sources) and choose a kind with a slider/adjustable value to act as Vin.</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>Connect to</th></tr></thead>
<tbody>
<tr><td>VDD source (for example 5 V)</td><td>positive terminal</td><td>source of the P-MOSFET</td></tr>
<tr><td>P-MOSFET</td><td>drain</td><td>drain of the N-MOSFET = node Y (output)</td></tr>
<tr><td>N-MOSFET</td><td>source</td><td>ground (GND)</td></tr>
<tr><td>Vin source</td><td>positive terminal</td><td>gate of BOTH MOSFETs</td></tr>
<tr><td>All sources</td><td>negative terminal</td><td>common ground</td></tr>
</tbody>
</table>
<p><strong>You will see:</strong> pull Vin to 0 V and node Y sits near VDD; pull Vin up to VDD and Y goes near 0 V; in the middle Y changes very fast and the supply current rises (Falstad colours the flowing current). If Y does not switch properly, check the direction of the arrow on the MOSFET symbol (the source terminal has the arrow) and the component's default threshold.</p>
<p><strong>B. Wokwi — NAND from push-buttons + a NAND adder printed to Serial</strong> (open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>; a new project runs without logging in). Add two push-buttons, one LED, one 220 Ω resistor:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>⇒ Connect to</th></tr></thead>
<tbody>
<tr><td>Button A</td><td>one pin</td><td>⇒ UNO digital pin 2</td></tr>
<tr><td>Button A</td><td>other pin</td><td>⇒ GND</td></tr>
<tr><td>Button B</td><td>one pin</td><td>⇒ digital pin 3</td></tr>
<tr><td>Button B</td><td>other pin</td><td>⇒ GND</td></tr>
<tr><td>220 Ω resistor</td><td>end 1 / end 2</td><td>⇒ digital pin 8 / ⇒ anode (long leg) of the LED</td></tr>
<tr><td>LED</td><td>cathode (short leg)</td><td>⇒ GND</td></tr>
</tbody>
</table>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;
const uint8_t PIN_A = 2, PIN_B = 3, PIN_Y = 8;
// ... paste the whole nand1 ... add4 block from section 3 here ...

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);   // button to GND: released = HIGH, pressed = LOW
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(PIN_Y, OUTPUT);
  Serial.begin(9600);
  for (uint8_t x = 0; x &lt; 16; x += 5) {
    uint8_t co;
    uint8_t r = add4(x, 7, &amp;co);
    Serial.print(x); Serial.print(" + 7 = "); Serial.print(r);
    Serial.print(" nho "); Serial.println(co);
  }
}
void loop() {
  uint8_t a = !digitalRead(PIN_A);   // pressed = 1
  uint8_t b = !digitalRead(PIN_B);
  digitalWrite(PIN_Y, nand1(a, b));  // LED off only when both pressed
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the <code>nand1</code>/<code>add4</code> logic is identical to program 03 above.) The full file is <code>06-nand-wokwi.ino</code> in the lesson's run folder.</p>
<p><strong>You will see:</strong> the Serial Monitor shows four lines: <code>0 + 7 = 7 nho 0</code>, <code>5 + 7 = 12 nho 0</code>, <code>10 + 7 = 1 nho 1</code>, <code>15 + 7 = 6 nho 1</code> (the last two overflow 4 bits, so there is a carry). The LED is on when you press no button or just one; it turns off only while you hold both buttons — the NAND truth table. (This describes the expected result; it is not output that was run here.) Wokwi does not require login to run a new project.</p>
<p>Tinkercad (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>): if you follow the school lab, you can build the same two-button + LED circuit with the same sketch. Tinkercad needs a free account; this lesson does not cover creating one.</p>

<h3>Run it step by step (no hardware needed)</h3>
<p>A Mac/Windows machine with a C compiler (<code>cc</code>/<code>gcc</code>; on Windows use WSL or MinGW). From the folder holding the lesson's files:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-cmos-not 01-cmos-not.c -lm &amp;&amp; ./01-cmos-not
cc -std=c11 -Wall -O2 -o 02-mang-keo 02-mang-keo.c -lm &amp;&amp; ./02-mang-keo
cc -std=c11 -Wall -O2 -o 03-nand-van-nang 03-nand-van-nang.c -lm &amp;&amp; ./03-nand-van-nang
cc -std=c11 -Wall -O2 -o 04-cong-suat 04-cong-suat.c -lm &amp;&amp; ./04-cong-suat
cc -std=c11 -Wall -O2 -o 05-chan-avr 05-chan-avr.c -lm &amp;&amp; ./05-chan-avr</code></pre>
<p>For each program try "what if…": if you change <code>VT</code> in 01 from 0.7 to 1.2, how do VIL/VIH move and does the peak current fall or rise? If you change <code>Ron</code> in 04 from 500 Ω to 2000 Ω, what happens to the charging time and to the "C·V²" energy? (The answer is in the output itself.) The <code>.txt</code> files in the run folder are the outputs copied into this lesson; your numbers must match.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>A chip-design company:</strong> engineers do not draw every transistor of a large chip. They describe the circuit in a hardware language (Verilog/VHDL), a tool <em>synthesizes</em> it into gates taken from the standard cell library supplied by the foundry (fab); then <em>timing</em> is checked (does every signal path finish within one clock cycle) and <em>power</em> is checked following exactly the P = C·V²·n of section 5. Simulation and formal verification take most of the effort after the Pentium FDIV lesson.</li>
<li><strong>A hardware/firmware/IoT company:</strong> you do not design gates, but you read the datasheet for VIL/VIH/VOL/VOH, the maximum current per pin and the sleep current; a <em>schematic review</em> typically has items like "which input pins have no defined level?" and "do two connected chips share the same voltage family?"; testing measures with an oscilloscope whether the rising/falling edges are clean.</li>
<li><strong>Coding standards:</strong> when writing firmware that touches registers, teams commonly follow standards such as MISRA C (guidelines for safe C in embedded systems), use fixed-width types like <code>uint8_t</code> and named bit masks (lessons 5.3, 6.1) instead of "magic numbers".</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why does CMOS use so little power when idle?"</strong> — In a stable state there is always one open transistor on the path from supply to ground (the P and N networks complement each other), so only leakage remains; power is spent mainly when switching, as P = C·V²·n (charging and discharging the load capacitance, plus a short shoot-through current during the transition).</li>
<li><strong>"Why is NAND called a universal gate? How do you build NOT and AND from NAND?"</strong> — Every logic function can be expressed with NAND: NOT(A) = NAND(A, A); AND = NOT(NAND(A, B)); OR = NAND(NOT A, NOT B) by De Morgan. NOR is universal too. Add that real chips use a library of many cell types to save area.</li>
<li><strong>"What happens to an unconnected input? What is a noise margin?"</strong> — A floating input drifts with noise and can land between VIL and VIH so both P and N conduct: wasted current and reads that flip between 0 and 1; fix it with pull-up/pull-down. The noise margin is the cushion between a guaranteed output level (VOL/VOH) and the accepted input level (VIL/VIH), letting small noise pass without flipping the bit.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>The voltage-controlled switch from the previous lesson: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">lesson 3.4</a>; capacitors and capacitance: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>; overview switch ⇒ gate ⇒ CPU: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">lesson 0.2</a>.</li>
<li>Op-amps and ADCs (the bridge to the analog world where signals are not just 0/1): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">lesson 3.6</a>; 5 V/3.3 V logic levels, pull-ups, level shifting: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>; registers and memory-mapped I/O: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>; binary and bit masks: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a>.</li>
<li>CPU and adders at the architecture level: <a href="/courses/computer-organization-and-architecture">CEA201</a>; digital pin control at school: <a href="/courses/internet-of-things">IOT102</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-cmos-not.c</code>; note VIL, VIH and the peak current. Then change <code>VT</code> from 0.7 to 1.2, rerun and say whether the peak current rises or falls.</li>
<li>Run <code>02-mang-keo.c</code>; in the "NAND HONG" (broken NAND) version, point out which input combinations give <code>Z</code> and explain in words why no network connects.</li>
<li>Run <code>03-nand-van-nang.c</code>; note the NAND count of XOR and of the 4-bit adder. Predict, then check: how many NAND gates would an 8-bit adder made of 8 one-bit adders need?</li>
<li>Run <code>04-cong-suat.c</code>; change <code>Ron</code> from 500 to 2000 and observe whether the energy taken from the supply changes.</li>
<li>On Wokwi run the sketch of the 🔌 B section; try the four combinations of buttons A/B and read the four Serial lines.</li>
</ol><p><strong>Done when:</strong> (a) step 1: the original prints "VIL (do doc = -1) = 1.413 V, VIH (do doc = -1) = 1.888 V" and "0.902 mA"; (b) step 2: two <code>Z</code> lines at combinations 0 1 and 1 0; (c) step 3: "So cap sai: 0" and 36 NAND for the 4-bit adder (answer for 8 bits: 72); (d) step 4: the line "Nang luong lay tu nguon" still equals C·V² = 2.1780e-10 J; (e) Wokwi: the LED goes off only while both buttons are held and Serial prints "10 + 7 = 1 nho 1".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CMOS (Complementary Metal-Oxide-Semiconductor)</span><span class="v">Technology that pairs a P-channel and an N-channel MOSFET so exactly one side conducts in a stable state.</span></div>
<div class="kv"><span class="k">Inverter / NOT gate</span><span class="v">A one-input gate whose output is the opposite of its input; two transistors, P and N.</span></div>
<div class="kv"><span class="k">NAND, NOR</span><span class="v">NAND gives 0 only when all inputs are 1; NOR gives 1 only when all inputs are 0.</span></div>
<div class="kv"><span class="k">Pull-up / pull-down network</span><span class="v">The group of PMOS connecting the output to the supply / the group of NMOS connecting it to ground; the two are duals.</span></div>
<div class="kv"><span class="k">Noise margin</span><span class="v">The cushion between a guaranteed output level and the accepted input level; noise smaller than it does not flip the bit.</span></div>
<div class="kv"><span class="k">VIL, VIH, VOL, VOH</span><span class="v">The four boundary voltages that define "0" and "1" at inputs and outputs.</span></div>
<div class="kv"><span class="k">Dynamic power P = C·V²·n</span><span class="v">Power spent when switching: voltage squared, times load capacitance, times the number of rises to 1 per second.</span></div>
<div class="kv"><span class="k">Leakage current</span><span class="v">The tiny current that still flows through a transistor that is off; the idle part of the power.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A CMOS NOT gate is a PMOS (pull-up) on top of an NMOS (pull-down), gates tied as the input and drains tied as the output; in each stable state exactly one side conducts.</li>
<li>NAND and NOR use two dual networks (series ⇄ parallel); breaking this rule gives a floating output or a supply-to-ground short.</li>
<li>NAND is universal: NOT, AND, OR, XOR and a 4-bit adder (36 NAND, all 256 pairs tested) can be built from it alone — but real chips use a library of many cell types to save area.</li>
<li>"0" and "1" are two voltage bands separated by VIL/VIH; the steep middle of the curve lets every gate regenerate the signal, while a floating pin easily lands in the middle, wasting current and reading randomly.</li>
<li>CMOS uses little power because there is no continuous current path: power is spent mainly when switching, P = C·V²·n, so lowering voltage, lowering frequency and switching off unused blocks all save power.</li>
<li>A microcontroller pin is this P/N pair controlled by two bits, DDRx/PORTx; <code>digitalWrite</code> is just flipping one bit in a register.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build a CMOS inverter from two MOSFETs and watch the output voltage and supply current change with the input voltage, right in your browser.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🕹️</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Arduino/ESP32 simulator documentation; see how to place buttons and an LED and read the Serial Monitor for the NAND sketch.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Microchip)</span><span class="lc-sub">The I/O ports section (DDRx/PORTx) and sections 28.1–28.2: current limits and the VIL/VIH/VOL/VOH levels of the pins.</span></span>
</a>
<a class="link-card" href="https://www.nand2tetris.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Nand2Tetris</span><span class="lc-sub">A free course that builds a whole computer up from NAND gates: the "NAND is universal" story, taken all the way to the CPU.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Cổng logic CMOS</span>
<h2>Cổng logic CMOS ghép một MOSFET kênh P phía trên với một MOSFET kênh N phía dưới, để luôn có đúng một bên dẫn: đầu ra bị kéo chắc về nguồn hoặc về đất, gần như không tốn điện khi đứng yên — và chỉ cần cổng NAND là dựng được mọi mạch số, kể cả bộ cộng</h2>
<p class="lead">Bài 3.4 cho bạn một công tắc điều khiển bằng điện áp. Bài này ghép <em>hai</em> công tắc thành viên gạch đầu tiên của mọi con chip số: cổng NOT, rồi NAND/NOR. Bạn sẽ hiểu vì sao đầu ra luôn là 0 hoặc 1 "sạch", "ngưỡng" của chân vào thực sự nằm ở đâu (bằng một đường cong tính thật), vì sao chỉ cần NAND là đủ để dựng bộ cộng 4 bit (chạy thử 256 phép cộng), vì sao CMOS gần như không ăn điện lúc đứng yên, và đoạn đó nối thế nào vào hai thanh ghi <code>DDR</code>/<code>PORT</code> của Arduino UNO.</p>

<h3>0. Vì sao cần: từ một công tắc tới "ngôn ngữ" của chip</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy nghĩ tới một <em>bập bênh</em>: một đầu nối với vòi nước máy (nguồn VDD), đầu kia nối với cống thoát (đất GND), chỗ giữa là cái xô đo mực nước (đầu ra). Bập bênh luôn nghiêng một phía: hoặc vòi mở và cống đóng (xô đầy), hoặc cống mở và vòi đóng (xô cạn). Không bao giờ để cả hai cùng mở (nước chảy thẳng từ vòi xuống cống, phí), và hầu như không bao giờ cả hai cùng đóng (xô không ai giữ, mực nước lơ lửng). Cổng CMOS chính là bập bênh đó, với "vòi" là MOSFET kênh P và "cống" là MOSFET kênh N.</p>
<p>Ôn nhanh từ bài 3.4 (để bài này tự đủ): <strong>MOSFET kênh N (NMOS)</strong> dẫn khi điện áp cổng <em>cao hơn</em> nguồn của nó quá ngưỡng Vth (cỡ một volt, giá trị thật xem datasheet); nó là "công tắc đóng khi cổng cao". <strong>MOSFET kênh P (PMOS)</strong> làm ngược lại: dẫn khi cổng <em>thấp hơn</em> nguồn của nó quá ngưỡng, tức "công tắc đóng khi cổng thấp". CMOS là viết tắt của <strong>Complementary MOS</strong> — MOS <em>bù nhau</em> — vì luôn dùng cặp P và N đi chung.</p>
<p>Những chỗ bạn đã chạm vào nó mà chưa biết:</p>
<ul>
<li><strong>Lab IOT102:</strong> <code>digitalWrite(13, HIGH)</code> làm đèn LED sáng. HIGH nghĩa là chân bị nối với nguồn, LOW nghĩa là chân bị nối xuống đất — và cái "nối" đó là một cặp P/N đúng như bài này (mục 6 chỉ ra bằng thanh ghi).</li>
<li><strong>Đồ án nhóm:</strong> nút bấm không nối chân nào thì <code>digitalRead</code> nhảy lung tung. Lý do nằm ở mục 4: cổng CMOS có "vùng chuyển" mỏng, và chân thả nổi dễ rơi vào đó.</li>
<li><strong>Mọi con chip:</strong> bộ cộng trong CPU, ô nhớ SRAM, mọi cổng bên trong ESP32 hay STM32 đều là những cặp P/N như vậy, nhân lên với số lượng rất lớn. Bài 0.2 đã cho bạn bức tranh tổng quan "công tắc ⇒ cổng ⇒ bộ cộng ⇒ CPU"; bài này đi sâu vào <em>điện áp nào, transistor nào dẫn, tốn bao nhiêu điện</em>.</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Đã học ở IOT102 bài 4.1</a> (<code>pinMode</code>, <code>digitalWrite</code>, <code>digitalRead</code>): ở đó bạn gọi hàm. Bài này mở nắp chân đó ra xem bên trong có gì.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Toàn bộ bài chạy trên máy tính và mô phỏng (Falstad, Wokwi) nên không có gì nguy hiểm. Nếu sau này có kit và dùng IC cổng logic CMOS rời (loại có 14 chân): các IC này nhạy tĩnh điện (lớp oxit cổng rất mỏng — bài 3.4), chạm vào nên xả điện tay vào vật kim loại nối đất trước; đừng cấp nguồn ngược cực; và không dùng chúng để điều khiển trực tiếp động cơ, relay hay bất cứ thứ gì dùng điện lưới 220 V. Điện lưới không tự đụng khi chưa có người hướng dẫn.</p></div>

<h3>1. Cổng NOT CMOS: hai transistor, một cái dẫn, một cái tắt</h3>
<p>Cổng NOT (còn gọi bộ đảo, <strong>inverter</strong>) đảo bit: vào 0 ra 1, vào 1 ra 0. Dựng từ hai MOSFET như sau: PMOS đặt phía trên, nguồn nối VDD (chân nguồn dương); NMOS đặt phía dưới, nguồn nối GND (đất); hai máng nối chung với nhau — chỗ nối đó là <strong>đầu ra Y</strong>; hai cổng cũng nối chung với nhau — chỗ đó là <strong>đầu vào A</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">VDD (nguồn dương, ví dụ 3,3 V)</span><span class="lz-v">chân nguồn trên cùng</span></div>
<div class="lz-layer"><span class="lz-k">PMOS (kéo lên)</span><span class="lz-v">dẫn khi A thấp: nối Y với VDD</span></div>
<div class="lz-layer"><span class="lz-k">Y = đầu ra (và tải kế tiếp)</span><span class="lz-v">nút giữa; cổng của hai transistor nối chung thành đầu vào A</span></div>
<div class="lz-layer"><span class="lz-k">NMOS (kéo xuống)</span><span class="lz-v">dẫn khi A cao: nối Y với GND</span></div>
<div class="lz-layer"><span class="lz-k">GND (đất, 0 V)</span><span class="lz-v">chân đất dưới cùng</span></div>
</div>
<p>Vì sao nó đảo? Đặt từng mức vào A và xem ai dẫn:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">A = 0 (thấp)</span><span class="lz-t">PMOS dẫn, NMOS tắt</span><span class="lz-d">Cổng thấp hơn nguồn của PMOS ⇒ nó đóng; cổng không cao hơn nguồn của NMOS ⇒ nó hở.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Y bị kéo lên VDD</span><span class="lz-d">Y = 1. Không có đường xuống đất nên không có dòng chảy thẳng.</span></div>
<div class="lz-step"><span class="lz-k">A = 1 (cao)</span><span class="lz-t">PMOS tắt, NMOS dẫn</span><span class="lz-d">Cổng cao ⇒ NMOS đóng; cổng không thấp hơn nguồn ⇒ PMOS hở.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Y bị kéo xuống GND</span><span class="lz-d">Y = 0. Không có đường lên nguồn nên không có dòng chảy thẳng.</span></div>
</div>
<table>
<thead><tr><th>A</th><th>PMOS</th><th>NMOS</th><th>Y</th><th>Dòng từ VDD xuống GND</th></tr></thead>
<tbody>
<tr><td>0</td><td>dẫn</td><td>tắt</td><td>1</td><td>không (NMOS đang hở)</td></tr>
<tr><td>1</td><td>tắt</td><td>dẫn</td><td>0</td><td>không (PMOS đang hở)</td></tr>
</tbody>
</table>
<p>Điểm hay nhất nằm ở hàng cuối bảng: ở <em>cả hai</em> trạng thái ổn định, có một transistor hở chắn ngang đường từ nguồn xuống đất. Đó là gốc của đặc điểm "ít tốn điện" (mục 5).</p>
<p><strong>Đường cong thật, không chỉ 0 và 1.</strong> Đầu vào không phải lúc nào cũng "đúng 0 V hoặc đúng 3,3 V": nó có thể ở giữa. Để xem lúc đó đầu ra ra sao, chương trình <code>01-cmos-not.c</code> dựng mô hình MOSFET "bình phương" (công thức bài 3.4) cho cả P và N, rồi với mỗi Vin tìm Vout sao cho dòng qua NMOS bằng dòng qua PMOS (chia đôi khoảng để tìm). Giả định ví dụ: VDD = 3,3 V, |Vth| = 0,7 V cho cả hai, k = 2 mA/V² cho cả hai (hai transistor đối xứng). Đoạn lõi:</p>
<pre><code class="language-c">static double vout_of(double vin) {
  double lo = 0.0, hi = VDD;
  for (int i = 0; i &lt; 60; i++) {
    double mid = 0.5 * (lo + hi);
    double in = id_model(vin, mid);              // NMOS: Vgs = Vin, Vds = Vout
    double ip = id_model(VDD - vin, VDD - mid);  // PMOS: Vsg = VDD - Vin, Vsd = VDD - Vout
    if (in &gt; ip) hi = mid; else lo = mid;
  }
  return 0.5 * (lo + hi);
}</code></pre>
<p>Hàm <code>id_model(vgs, vds)</code> là mô hình ba vùng của bài 3.4 (tắt, tuyến tính, bão hoà); PMOS dùng chung công thức với các điện áp "lật dấu" (Vsg thay Vgs, Vsd thay Vds). Kết quả:</p>
<div class="out">== Bo dao CMOS: VDD=3.3 V, |Vth|=0.7 V, k=2 mA/V^2 (vi du, gia dinh) ==
  Vin(V)  Vout(V)  dong cap nguon(uA)  trang thai
   0.00    3.300          0.000        N tat, P dan  -&gt; Vout = VDD
   0.30    3.300          0.000        N tat, P dan  -&gt; Vout = VDD
   0.60    3.300          0.000        N tat, P dan  -&gt; Vout = VDD
   0.90    3.288         40.000        ca hai cung dan (vung chuyen)
   1.20    3.208        250.000        ca hai cung dan (vung chuyen)
   1.50    2.955        640.000        ca hai cung dan (vung chuyen)
   1.80    0.345        640.000        ca hai cung dan (vung chuyen)
   2.10    0.092        250.000        ca hai cung dan (vung chuyen)
   2.40    0.012         40.000        ca hai cung dan (vung chuyen)
   2.70    0.000          0.000        P tat, N dan  -&gt; Vout = 0
   3.00    0.000          0.000        P tat, N dan  -&gt; Vout = 0
   3.30    0.000          0.000        P tat, N dan  -&gt; Vout = 0</div>
<p>Đọc bảng: với Vin từ 0 tới 0,6 V, đầu ra đứng im ở 3,300 V và dòng nguồn bằng 0 (NMOS còn tắt). Với Vin từ 2,7 V trở lên, đầu ra là 0 và dòng cũng bằng 0 (PMOS tắt). Chỉ ở khoảng giữa (khoảng 0,7 V tới 2,6 V) cả hai cùng dẫn một phần — và ở đó đầu ra <em>rơi rất dốc</em>: từ 2,955 V (Vin = 1,5 V) xuống 0,345 V (Vin = 1,8 V) chỉ vì Vin nhích 0,3 V. Cái dốc đó chính là điều ta cần ở mục 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm điều kiện dẫn của PMOS.</strong> Nhiều bạn nhớ "MOSFET dẫn khi cổng CAO" rồi áp cho cả PMOS. PMOS dẫn khi cổng <em>thấp hơn nguồn của nó</em> (nguồn của PMOS nối VDD, nên cổng gần 0 V thì dẫn, cổng gần VDD thì tắt). Nhớ nhanh bằng cái vòng nhỏ ở chân cổng trên ký hiệu: vòng nghĩa là "đảo" — tác dụng khi mức thấp. <strong>Cách tránh:</strong> với mỗi cặp P/N, luôn tự hỏi "cổng đang ở mức nào so với nguồn của chính transistor đó?"</p></div>

<h3>2. NAND và NOR: ghép "mạng kéo xuống" và "mạng kéo lên" đối ngẫu nhau</h3>
<p>Cổng hai đầu vào A, B làm theo cùng một nguyên tắc: một <strong>mạng kéo xuống</strong> (pull-down network) toàn NMOS nối Y với đất, và một <strong>mạng kéo lên</strong> (pull-up network) toàn PMOS nối Y với nguồn. Quy tắc vàng: <em>hai mạng phải đối ngẫu</em> — chỗ nào mạng dưới nối <strong>tiếp</strong> thì mạng trên nối <strong>song song</strong>, và ngược lại.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">NAND: N nối tiếp, P song song</div><div class="lz-nsub">Chỉ khi A = 1 VÀ B = 1 thì hai NMOS nối tiếp cùng dẫn, Y xuống 0. Chỉ cần A = 0 HOẶC B = 0 là có một PMOS (song song) dẫn kéo Y lên 1. Bảng chân trị NAND: chỉ 1 1 ra 0.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">NOR: N song song, P nối tiếp</div><div class="lz-nsub">Chỉ cần A = 1 HOẶC B = 1 là một NMOS dẫn, Y xuống 0. Chỉ khi A = 0 VÀ B = 0 thì hai PMOS nối tiếp cùng dẫn, Y lên 1. Bảng chân trị NOR: chỉ 0 0 ra 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi cổng 2 đầu vào có 4 transistor</div><div class="lz-nsub">Hai PMOS + hai NMOS. NOT chỉ có 2. AND = NAND + NOT = 6 transistor; OR = NOR + NOT = 6 transistor.</div></div></div>
</div>
<p><strong>Liên tưởng:</strong> hai công tắc đèn nối tiếp trên một dây: phải bật cả hai đèn mới sáng (VÀ); hai công tắc song song: bật một trong hai là sáng (HOẶC). Mạng dưới và mạng trên là hai "bản đồ" bù nhau: nơi nào đường dưới thông, đường trên phải tắc, và ngược lại.</p>
<p><strong>Tốc độ của cổng.</strong> Cổng không đổi mức tức thì: nó phải nạp/xả điện dung tải C của các đầu vào kế tiếp và dây nối qua điện trở dẫn Ron của transistor đang dẫn, nên trễ lan truyền xấp xỉ Ron·C (thời gian lên/xuống cũng do tích này quyết định). Transistor nối tiếp thì Ron cộng dồn, nên NAND nhiều đầu vào (N nối tiếp) chậm hơn NAND 2 đầu vào; NOR có PMOS nối tiếp, mà PMOS dẫn yếu hơn NMOS cùng kích thước (lỗ trống kém linh động hơn electron). Vì vậy chip hay dùng NAND hơn NOR, và khi vẽ layout người ta làm PMOS rộng cỡ 2 lần NMOS để cân bằng thời gian lên và xuống. Đây chính là điều "kiểm timing" ở công ty quan tâm (xem phần dưới).</p>
<p>Thay vì tin lời, ta kiểm bằng chương trình <code>02-mang-keo.c</code>: mô phỏng ở mức "công tắc" (NMOS dẫn khi cổng = 1, PMOS dẫn khi cổng = 0), với mỗi tổ hợp đầu vào hỏi "mạng trên có thông không? mạng dưới có thông không?". Nếu chỉ trên thông ⇒ Y = 1; chỉ dưới thông ⇒ Y = 0; cả hai tắc ⇒ <code>Z</code> (thả nổi, không ai giữ); cả hai thông ⇒ <code>X</code> (ngắn mạch nguồn–đất). Chạy luôn một cổng NAND "hỏng" (cho mạng trên cũng nối tiếp) để thấy vì sao quy tắc đối ngẫu quan trọng:</p>
<div class="out">== Mang keo cua cong CMOS 2 dau vao (4 transistor moi cong) ==
-- NAND (P song song / N noi tiep) --
  A B | keo len  keo xuong | Y
  0 0 |   ON        off    | 1
  0 1 |   ON        off    | 1
  1 0 |   ON        off    | 1
  1 1 |   off       ON     | 0
  =&gt; bu nhau hoan toan: moi dong dung mot mang dan
…
-- NAND HONG (P noi tiep / N noi tiep) --
  A B | keo len  keo xuong | Y
  0 0 |   ON        off    | 1
  0 1 |   off       off    | Z
  1 0 |   off       off    | Z
  1 1 |   off       ON     | 0
  =&gt; KHONG bu nhau: co dong 'Z' (tha noi) hoac 'X' (ngan mach)
…
== So transistor ==
NOT=2, NAND2=4, NOR2=4, AND2=NAND+NOT=6, OR2=NOR+NOT=6</div>
<p>NAND chuẩn: đủ bốn tổ hợp, luôn đúng một mạng dẫn (hàng "bù nhau hoàn toàn"). Bản hỏng: ở tổ hợp 0 1 và 1 0 không mạng nào thông ⇒ <code>Z</code>, đầu ra thả nổi, ai chạm vào cũng đổi. Đó là lý do cổng thật được thiết kế theo cặp đối ngẫu chứ không phải "cho xong".</p>
<p><strong>Vì sao cổng CMOS đầu tiên là NAND/NOR chứ không phải AND/OR?</strong> Vì ở dạng đơn giản nhất, mạng P/N <em>tự đảo</em>: đầu vào lên thì đầu ra xuống. Muốn AND bạn phải thêm một tầng đảo (NOT) phía sau — tốn thêm 2 transistor, thêm một tầng trễ. Vậy nên NAND và NOR là cổng "tự nhiên" của CMOS.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vẽ mạng trên và mạng dưới giống hệt nhau.</strong> Nếu bạn nối cả hai mạng tiếp (hoặc cả hai song song), sẽ có tổ hợp đầu vào cho đầu ra thả nổi (<code>Z</code>) hoặc ngắn mạch nguồn–đất (<code>X</code>), như bản NAND hỏng ở trên. <strong>Cách tránh:</strong> sau khi vẽ mạng dưới, lật nó "tiếp ⇄ song song" để được mạng trên; rồi kiểm cả bốn tổ hợp như chương trình 02.</p></div>

<h3>3. NAND là cổng vạn năng: một loại gạch dựng được mọi mạch số</h3>
<p><strong>Liên tưởng:</strong> như bộ LEGO chỉ có một loại gạch nhưng ghép được mọi hình. Với cổng logic, "gạch" đó là NAND (NOR cũng làm được, cùng lý do). Cách ghép:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">NOT</span><span class="lz-t">NAND(A, A)</span><span class="lz-d">Nối hai đầu vào chung: vào 0 ra 1, vào 1 ra 0.</span></div>
<div class="lz-step"><span class="lz-k">AND</span><span class="lz-t">NOT(NAND(A, B))</span><span class="lz-d">NAND rồi đảo lại: 2 cổng NAND.</span></div>
<div class="lz-step"><span class="lz-k">OR</span><span class="lz-t">NAND(NOT A, NOT B)</span><span class="lz-d">Định luật De Morgan: A hoặc B = đảo của (không A và không B). 3 cổng NAND.</span></div>
<div class="lz-step"><span class="lz-k">XOR</span><span class="lz-t">4 cổng NAND</span><span class="lz-d">t = NAND(A, B); Y = NAND(NAND(A, t), NAND(B, t)). Ra 1 khi A khác B.</span></div>
<div class="lz-step"><span class="lz-k">Bộ cộng 1 bit đầy đủ</span><span class="lz-t">9 cổng NAND</span><span class="lz-d">Hai XOR chung nhau một NAND trung gian + một NAND tạo "nhớ".</span></div>
</div>
<p>Mã dưới đây (có trong <code>03-nand-van-nang.c</code>, và dán nguyên si vào Wokwi ở mục 🔌) chỉ có <em>một</em> hàm "phần cứng" là <code>nand1</code>; mọi thứ khác gọi nó:</p>
<pre><code class="language-c">uint32_t nand_count = 0;
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }
uint8_t not_n(uint8_t a) { return nand1(a, a); }
uint8_t and_n(uint8_t a, uint8_t b) { return not_n(nand1(a, b)); }
uint8_t or_n(uint8_t a, uint8_t b) { return nand1(not_n(a), not_n(b)); }
uint8_t xor_n(uint8_t a, uint8_t b) { uint8_t t = nand1(a, b); return nand1(nand1(a, t), nand1(b, t)); }
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  uint8_t t1 = nand1(a, b);
  uint8_t s1 = nand1(nand1(a, t1), nand1(b, t1));
  uint8_t t2 = nand1(s1, cin);
  *sum = nand1(nand1(s1, t2), nand1(cin, t2));
  return nand1(t1, t2);
}
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  uint8_t c = 0, r = 0, s;
  for (uint8_t i = 0; i &lt; 4; i++) {
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *cout = c;
  return r;
}</code></pre>
<p>Giải thích cú pháp cho bạn chưa quen: <code>uint8_t</code> là số nguyên không dấu 8 bit (0–255), ta dùng nó để lưu một bit 0/1; <code>&amp;&amp;</code> là "và" logic; <code>!</code> là "không"; <code>*sum</code> là <strong>con trỏ</strong> — một "địa chỉ để ghi kết quả ra ngoài" (hàm trả về cờ nhớ bằng <code>return</code>, và ghi tổng qua con trỏ); <code>x &gt;&gt; i</code> dịch phải i bit rồi <code>&amp; 1</code> lấy bit thấp nhất, tức "lấy bit số i của x". Chạy thật:</p>
<div class="out">== Bang chan tri tu NAND ==
  A B | NAND NOT(A) AND  OR  XOR
  0 0 |  1     1     0    0    0
  0 1 |  1     1     0    1    1
  1 0 |  1     0     0    1    1
  1 1 |  0     0     1    1    0

== So cong NAND can co cho moi cong ==
NOT                     1 NAND  (=   4 transistor neu moi NAND la 4)
AND                     2 NAND  (=   8 transistor neu moi NAND la 4)
OR                      3 NAND  (=  12 transistor neu moi NAND la 4)
XOR                     4 NAND  (=  16 transistor neu moi NAND la 4)
bo cong 1 bit day du    9 NAND  (=  36 transistor neu moi NAND la 4)

== Bo cong 4 bit dung toan NAND: thu 16 x 16 = 256 cap ==
So cap sai: 0
Mot phep cong 4 bit dung 36 cong NAND
Vi du 9 + 7: ket qua 4 bit = 0, nho ra = 1  (9 + 7 = 16 = 1 0000)
Vi du 13 + 6: ket qua 4 bit = 3, nho ra = 1  (13 + 6 = 19 = 1 0011)</div>
<p>Hai điểm đáng đọc: (1) mọi cột trong bảng chân trị đúng, chỉ dùng NAND; (2) bộ cộng 4 bit ghép từ <strong>36 cổng NAND</strong> (4 bộ cộng 1 bit × 9), thử đủ 16 × 16 = 256 cặp số, <em>không sai cặp nào</em>. Ví dụ 9 + 7 = 16 không vừa 4 bit nên kết quả 4 bit là 0 và cờ nhớ ra bằng 1 — đúng thứ mà thanh ghi cờ <em>carry</em> trong CPU báo cho bạn. Bộ cộng "nhớ lan từng bit một" như thế gọi là <strong>ripple-carry</strong>; CPU thật dùng thiết kế nhanh hơn (đoán trước cờ nhớ), nhưng nền vẫn là các cổng này.</p>
<div class="callout ok"><p><strong>"Vạn năng" không có nghĩa "tối ưu".</strong> NOT dựng từ NAND tốn 4 transistor, trong khi NOT gốc chỉ tốn 2. Thiết kế chip thật dùng một <em>thư viện cell chuẩn</em> gồm nhiều loại cổng (NOT, NAND, NOR, XOR, ...) để tiết kiệm diện tích. Ý nghĩa của "vạn năng" là về <em>khả năng</em>: chỉ cần chế tạo thật tốt một loại cổng là đủ làm ra mọi máy tính.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin "chip nào cũng ghép từ NAND" theo nghĩa đen.</strong> Đây là kết quả lý thuyết về khả năng biểu diễn, không phải mô tả cách chip được vẽ. Nếu bạn đếm transistor theo cách "mọi thứ qua NAND" thì sẽ ra số lớn hơn thực tế. <strong>Cách tránh:</strong> dùng kết quả này để <em>hiểu</em> (mọi mạch số quy về cổng), còn khi tính diện tích/điện năng thì đếm theo thư viện cell thật.</p></div>

<h3>4. Mức logic và ngưỡng: "0" và "1" thực chất là hai dải điện áp</h3>
<p>Dây dẫn không biết "bit" là gì; nó chỉ có <em>điện áp</em>. Vì thế chân vào của cổng quy ước hai dải:</p>
<div class="kv-grid">
<div class="kv"><span class="k">VOL / VOH (output low / high — mức ra thấp / cao)</span><span class="v">Điện áp ra thấp nhất hứa hẹn khi xuất 0 (VOL) và cao nhất khi xuất 1 (VOH). Với CMOS không tải, VOL gần 0 V và VOH gần VDD.</span></div>
<div class="kv"><span class="k">VIL / VIH (input low / high — ngưỡng vào thấp / cao)</span><span class="v">Điện áp vào lớn nhất vẫn được coi là 0 (VIL) và nhỏ nhất đã được coi là 1 (VIH). Giữa hai mức này là vùng cấm: không hứa gì.</span></div>
<div class="kv"><span class="k">Lề nhiễu (noise margin)</span><span class="v">Khoảng "đệm" giữa mức ra và mức vào chấp nhận được: NML = VIL − VOL (phía thấp), NMH = VOH − VIH (phía cao).</span></div>
</div>
<p>Từ đường cong ở mục 1, ta đọc luôn các mốc này. Quy ước thường dùng: VIL và VIH là hai điểm mà đường cong có độ dốc −1 (đầu ra đổi nhanh hơn đầu vào, tức cổng bắt đầu "khuếch đại"). Phần cuối output của chương trình 01:</p>
<div class="out">== Cac moc tren duong cong truyen (VTC) ==
VOH = 3.300 V, VOL = 0.000 V
Vm (Vout = Vin) = 1.651 V
VIL (do doc = -1) = 1.413 V, VIH (do doc = -1) = 1.888 V
Le nhieu muc thap NML = VIL - VOL = 1.413 V; muc cao NMH = VOH - VIH = 1.412 V
Dong cap nguon cuc dai (ca hai cung dan) = 0.902 mA tai Vin = 1.650 V
=&gt; chan vao tha noi, nam gan Vm, co the keo dong nay LIEN TUC.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cổng 1</span><span class="lz-t">Phát ra 0 sạch</span><span class="lz-d">VOL gần 0 V; đường dây thêm nhiễu cộng vào.</span></div>
<div class="lz-step"><span class="lz-k">Đường dây</span><span class="lz-t">Nhiễu +0,5 V (ví dụ)</span><span class="lz-d">Điện áp tới cổng 2 là 0,5 V: vẫn dưới VIL = 1,413 V ⇒ vẫn là 0.</span></div>
<div class="lz-step"><span class="lz-k">Cổng 2</span><span class="lz-t">Tái sinh</span><span class="lz-d">Vì nằm trong vùng thấp, đầu ra cổng 2 lại là 1 "sạch" gần VDD. Nhiễu bị xoá.</span></div>
</div>
<p>Đây là lý do mạch số bền hơn mạch tương tự: <strong>mỗi cổng làm sạch lại tín hiệu</strong> (restoring logic). Miễn là nhiễu nhỏ hơn lề nhiễu (ở ví dụ này khoảng 1,41 V cho cả hai phía vì ta chọn hai transistor đối xứng), tín hiệu qua hàng triệu cổng vẫn không tích luỹ sai số — điều không thể có với mạch khuếch đại tương tự. Trên chip thật các con số lệch theo thiết kế và nhiệt độ, nhưng nguyên lý giống hệt.</p>
<p><strong>Khi điện áp rơi vào vùng cấm.</strong> Dòng cấp nguồn khi Vin ở giữa là điều chương trình 01 cũng đo: cực đại 0,902 mA tại Vin = 1,650 V (ví dụ giả định, k = 2 mA/V²). Mọi lúc ở trạng thái 0 hay 1 dòng này bằng 0; chỉ khi đầu vào lơ lửng gần giữa thì cả hai transistor cùng dẫn và dòng chảy <em>liên tục</em> từ nguồn xuống đất. Đây là lý do thực tế cho hai quy tắc hay gặp: không để chân vào CMOS thả nổi (nối nó vào 0 hoặc 1, hoặc dùng điện trở kéo — chi tiết ở bài 4.4), và vì sao chân Arduino thả nổi đọc ra lúc 0 lúc 1: nhiễu từ tay/dây làm điện áp trôi, đôi khi rơi vào vùng cấm.</p>
<p>Còn thông số thật của ATmega328P (UNO)? Datasheet cho VIL và VIH dưới dạng một tỷ lệ của VCC (điện áp nguồn của chip), nên khi VCC đổi từ 5 V xuống 3,3 V các ngưỡng cũng đổi theo. Mở mục "DC Characteristics" (28.2) của datasheet ở phần 📌 để đọc đúng bảng; bài không trích số vì giá trị phụ thuộc điều kiện ghi trong bảng. Ghép chip 5 V với chip 3,3 V cần chuyển mức: xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để chân vào CMOS thả nổi.</strong> Một chân không nối gì không đứng ở 0 hay 1 mà trôi theo nhiễu; có lúc rơi vào vùng cấm làm cả P và N cùng dẫn, tốn dòng và cho kết quả khó đoán. <strong>Cách tránh:</strong> mọi chân vào phải có mức xác định — bật <code>INPUT_PULLUP</code> (↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">IOT102 bài 4.1</a>) hoặc nối điện trở kéo; với IC logic rời, chân đầu vào không dùng nối xuống đất hoặc lên nguồn.</p></div>

<h3>5. Vì sao CMOS ít tốn điện: chỉ tốn khi đổi mức</h3>
<p>Quay lại bảng ở mục 1: ở cả hai trạng thái ổn định, một transistor hở chắn đường nguồn–đất. Nên khi đứng yên chỉ có một dòng <strong>rò</strong> (leakage) rất nhỏ. Điện tốn chủ yếu ở lúc <em>đổi mức</em>, theo hai cách:</p>
<ul>
<li><strong>Nạp/xả điện dung tải.</strong> Đầu ra mỗi cổng nối vào cổng các transistor kế tiếp và dây — hợp lại là một tụ điện C (↪ bài 2.2). Mỗi lần đầu ra lên 1, nguồn phải nạp tụ này; mỗi lần xuống 0, tụ xả xuống đất.</li>
<li><strong>Dòng "xuyên" ngắn.</strong> Trong khoảnh khắc đầu vào đi qua vùng giữa, cả hai transistor cùng dẫn một chút (đúng cái ta thấy ở mục 4). Với cạnh lên/xuống nhanh thì thời gian này rất ngắn.</li>
</ul>
<p>Để biết nguồn tốn bao nhiêu mỗi lần nạp, chương trình <code>04-cong-suat.c</code> tính tích phân từng bước thời gian khi PMOS (coi như điện trở dẫn Ron) nạp một tụ tải từ 0 lên VDD. Giả định ví dụ: C = 20 pF, VDD = 3,3 V, Ron = 500 Ω.</p>
<div class="out">== A. Nap tu tai 20 pF tu 0 len 3.3 V qua Ron = 500 ohm (gia dinh) ==
Tau = Ron*C = 10.0 ns; thoi gian mo phong = 440 ns
Dien ap tu cuoi: 3.3000 V
Nang luong lay tu nguon  : 2.1780e-10 J   (C*V^2 = 2.1780e-10 J)
Nang luong tich o tu     : 1.0890e-10 J   (C*V^2/2 = 1.0890e-10 J)
Nang luong toa nhiet o Ron: 1.0895e-10 J  =&gt; dung mot nua, bat ke Ron la bao nhieu</div>
<p>Hai kết quả đáng nhớ: (1) <strong>nguồn bỏ ra đúng C·V²</strong> mỗi lần nạp; (2) <strong>đúng một nửa</strong> số đó nằm lại trong tụ (C·V²/2) và một nửa toả nhiệt trong transistor — mà không phụ thuộc Ron là bao nhiêu (bạn có thể đổi <code>Ron</code> trong chương trình rồi chạy lại để xem tỷ lệ này không đổi, chỉ thời gian nạp đổi). Lần xả sau đó đưa nửa trong tụ xuống đất thành nhiệt. Nếu đầu ra lên 1 tổng cộng n lần mỗi giây thì <strong>công suất động P = C × V² × n</strong>.</p>
<p>Hệ quả chia theo ba núm vặn: giảm C (transistor nhỏ, dây ngắn), giảm n (xung nhịp chậm, tắt phần không dùng) và — mạnh nhất — giảm V vì nó nằm dưới dấu bình phương:</p>
<div class="out">== B. Cong suat dong P = C*V^2*n cho MOT cong, tai 20 pF ==
  (n = so lan dau ra chuyen tu 0 len 1 trong mot giay; moi lan nguon bo ra C*V^2)
  VDD(V)  n (lan/giay)   P (uW)
   5.0         1000         0.5000
   5.0      1000000       500.0000
   5.0     16000000      8000.0000
   3.3         1000         0.2178
   3.3      1000000       217.8000
   3.3     16000000      3484.8000
   1.8         1000         0.0648
   1.8      1000000        64.8000
   1.8     16000000      1036.8000
Ty so cong suat 3.3 V / 5 V = 0.4356  (= (3.3/5)^2)
Ty so cong suat 1.8 V / 3.3 V = 0.2975</div>
<p>Hạ nguồn từ 5 V xuống 3,3 V giảm công suất động xuống 0,4356 lần (nhỏ hơn một nửa), và xuống 1,8 V giảm tiếp 0,2975 lần so với 3,3 V. Đó là lý do chip ngày càng chạy ở nguồn thấp, và vì sao ESP32 hay vi điều khiển pin "ngủ" bằng cách <em>dừng xung nhịp</em> các khối không dùng (không đổi mức thì chỉ còn dòng rò) — chi tiết ở các bài ngủ sâu sau này.</p>
<p><strong>So với kiểu cũ.</strong> Một số họ logic đời đầu dùng điện trở làm "tải kéo lên" thay vì PMOS. Khi đầu ra ở mức thấp, điện trở đó luôn có dòng chạy qua. Ví dụ giả định ở phần C của chương trình:</p>
<div class="out">== C. Cong tai dien tro 10 kohm (kieu NMOS cu), VDD = 3.3 V ==
Khi dau ra o muc thap, nguon bom vao P = V^2/R = 1.089 mW MOI LUC, du khong co gi doi.
1000 cong nhu vay, moi nua o muc thap: 544.5 mW; 1000 cong CMOS dung yen: gan nhu chi con dong ro (khong tinh o day).</div>
<p>Gần 0,5 W chỉ để "đứng yên" cho 1000 cổng — trong khi con chip hiện đại có số cổng cỡ hàng tỷ. CMOS gần như xoá khoản này, nên mới cho phép nhồi chừng ấy transistor lên một con chip mà không nung chảy nó. Điều kiện hiện đại cần nói thêm, định tính: khi transistor ngày càng nhỏ, dòng rò mỗi transistor tăng, và dòng rò của cả chip không còn bỏ qua được; các nhà thiết kế phải xử lý riêng (vật liệu mới, tắt nguồn từng vùng). "CMOS không tốn điện khi đứng yên" đúng ở mô hình lý tưởng và gần đúng với các chip như ATmega328P; không phải tuyệt đối với mọi chip.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng "tăng xung nhịp thì chỉ chạy nhanh hơn, điện không đổi".</strong> Theo P = C·V²·n, tăng tần số n kéo công suất tăng tỷ lệ thuận; ở bảng trên, từ 1 MHz lên 16 MHz thì công suất tăng 16 lần ở cùng nguồn. <strong>Cách tránh:</strong> với thiết bị chạy pin, hạ xung nhịp khi không cần nhanh và cho các khối không dùng ngủ; nếu thử chạy chip quá xung nhịp (overclock) thì còn phải tính cả nhiệt.</p></div>

<h3>6. Bên trong chip và firmware: chân của vi điều khiển chính là cặp P/N này</h3>
<p>Nhìn từ trong ra, mỗi chân I/O của ATmega328P (UNO) có một <strong>bộ đệm đầu ra</strong> dạng đẩy–kéo (push–pull): một PMOS nối chân với VCC và một NMOS nối chân với GND — đúng bộ đảo mục 1. Hai thanh ghi 8 bit điều khiển nó (↪ bài 5.2 sẽ dạy kỹ; ở đây biết đủ dùng): <code>DDRx</code> (Data Direction Register — thanh ghi hướng dữ liệu) chọn ngõ ra (bit 1) hay ngõ vào (bit 0); <code>PORTx</code> chọn mức xuất khi là ngõ ra, hoặc bật điện trở kéo lên nội khi là ngõ vào. "x" là tên cổng: cổng B của ATmega328P gồm các chân số 8–13 trên UNO, trong đó bit 5 của cổng B là chân số 13 (đèn LED trên board).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">DDR = 1, PORT = 1</span><span class="lz-t">Ngõ ra, mức cao</span><span class="lz-d">PMOS dẫn, NMOS tắt: chân nối với VCC.</span></div>
<div class="lz-step"><span class="lz-k">DDR = 1, PORT = 0</span><span class="lz-t">Ngõ ra, mức thấp</span><span class="lz-d">PMOS tắt, NMOS dẫn: chân nối với GND.</span></div>
<div class="lz-step"><span class="lz-k">DDR = 0, PORT = 1</span><span class="lz-t">Ngõ vào + kéo lên</span><span class="lz-d">Cả hai transistor tắt; một điện trở yếu nối lên VCC. Đây là <code>INPUT_PULLUP</code>.</span></div>
<div class="lz-step"><span class="lz-k">DDR = 0, PORT = 0</span><span class="lz-t">Ngõ vào, trở kháng cao</span><span class="lz-d">Cả hai tắt, không kéo: chân dễ bị thả nổi (bẫy mục 4).</span></div>
</div>
<p>Bốn dòng này theo mô tả cổng I/O trong datasheet ATmega328P. Chương trình <code>05-chan-avr.c</code> dùng hai biến C làm "thanh ghi giả" <code>DDRB</code>, <code>PORTB</code> và đúng các phép toán bit của mã AVR thật: <code>|=</code> với mặt nạ <code>(1 &lt;&lt; 5)</code> để bật bit 5, <code>&amp;= ~(1 &lt;&lt; 5)</code> để tắt bit 5. Giải thích: <code>1 &lt;&lt; 5</code> là số nhị phân 00100000 (bit 5 bằng 1); <code>~</code> đảo từng bit nên <code>~(1 &lt;&lt; 5)</code> là 11011111; <code>|=</code> "bật" những bit có trong mặt nạ, <code>&amp;=</code> với mặt nạ đảo "tắt" chúng, các bit khác giữ nguyên.</p>
<pre><code class="language-c">DDRB  |= (1 &lt;&lt; 5);              // pinMode(13, OUTPUT)
PORTB |= (1 &lt;&lt; 5);              // digitalWrite(13, HIGH)
PORTB &amp;= (uint8_t)~(1 &lt;&lt; 5);   // digitalWrite(13, LOW)</code></pre>
<div class="out">== Bat dau: sau reset, DDRB = 0b00000000, PORTB = 0b00000000 ==

== Sau DDRB |= (1&lt;&lt;5)  (pinMode(13, OUTPUT)), chi in bit 5 va bit 4 ==
   bit 5: DDR=1 PORT=0  ngo ra: PMOS tat, NMOS dan   -&gt; keo xuong GND (LOW)
   bit 4: DDR=0 PORT=0  ngo vao, tro cao (Hi-Z): ca hai transistor tat -&gt; de bi 'tha noi'

== Sau PORTB |= (1&lt;&lt;5)  (digitalWrite(13, HIGH)) ==
   bit 5: ngo ra: PMOS dan, NMOS tat   -&gt; keo len VCC (HIGH)

== Sau PORTB &amp;= ~(1&lt;&lt;5)  (digitalWrite(13, LOW)) ==
   bit 5: ngo ra: PMOS tat, NMOS dan   -&gt; keo xuong GND (LOW)

== PORTB |= (1&lt;&lt;4) khi bit 4 van la ngo vao (INPUT_PULLUP) ==
   bit 4: ngo vao + dien tro keo len noi -&gt; noi long thi doc 1</div>
<p>Mô hình giả chỉ mô tả "ai dẫn" chứ không tính điện áp thật; điện áp thật ra sao đã có ở mục 1. Nhưng nó cho bạn thấy: <code>digitalWrite(13, HIGH)</code> ở IOT102 thực chất là lật một bit trong thanh ghi, bit đó chọn PMOS hay NMOS của chân 13 dẫn. 40 mA mỗi chân (datasheet mục 28.1) là <em>absolute maximum</em> của cặp P/N này, không phải mức dùng thường xuyên: vượt là có thể hỏng. Thiết kế nên giữ khoảng 20 mA mỗi chân hoặc thấp hơn, và còn giới hạn tổng dòng của cả chip. Tải lớn hơn thì dùng MOSFET (bài 3.4).</p>
<p><strong>Kiểm thử firmware như người chuyên nghiệp.</strong> Bộ cộng ở mục 3 là hàm thuần (không đụng chân). Người làm firmware chạy hàm này trên máy tính, kiểm đủ 256 cặp, rồi mới nạp lên chip: <em>cùng mã, khác chỗ chạy</em>. Mục 🔌 dưới đây đưa đúng khối mã ở trên (<code>nand1</code> … <code>add4</code>) vào Wokwi; bộ build của bài còn kiểm hai bản giống hệt nhau từng dòng.</p>

<h3>7. Chuyện thật: một lỗi trong bảng tra logic và bài học kiểm chứng</h3>
<p>Mọi cổng ở trên "đúng vì ta kiểm đủ tổ hợp". Con chip thật có số tổ hợp không kiểm hết bằng tay được. <strong>Pentium FDIV (1994):</strong> giáo sư toán Thomas Nicely thấy một số phép chia số thực của bộ vi xử lý Intel Pentium cho kết quả sai. Theo giải thích của Intel, nguyên nhân là một bảng tra (lookup table) trong mạch chia thiếu vài ô; cuối năm 1994 Intel công bố đổi chip cho mọi khách hàng, và theo các nguồn thì khoản này tốn cỡ hàng trăm triệu đô la. Sau vụ này, ngành bán dẫn dùng nhiều hơn phương pháp <em>kiểm chứng hình thức</em> (formal verification) cho các khối tính toán. (Nguồn: trang Wikipedia "Pentium FDIV bug" và bài "Intel's $475 million error" trên righto.com; xem ghi chú bài.) Bài học cho người học này: mạch số lớn thì mô phỏng toàn diện và tự động hoá kiểm thử là phần việc quan trọng ngang với thiết kế — đúng tinh thần chương trình 03 ở trên, chạy hết 256 cặp thay vì thử vài cặp "chắc đúng".</p>
<p>Chuyện gần gũi hơn: bảng mạch đồ án nhóm không chạy do <em>chân vào thả nổi</em> hoặc nối nhầm nguồn 5 V/3,3 V (bài 4.4) — những lỗi này gốc ở đúng các điều đã học ở mục 4 chứ không phải "linh kiện lỗi".</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p><strong>A. Falstad — bộ đảo CMOS từ hai MOSFET</strong> (mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>, không cần tài khoản; tên menu có thể khác theo phiên bản). Cách làm: menu chuột phải hoặc menu Draw → Active Components → thêm một N-MOSFET và một P-MOSFET; thêm nguồn điện áp (Inputs and Sources) và chọn kiểu nguồn có thanh trượt/điều chỉnh để làm Vin.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>Nguồn VDD (ví dụ 5 V)</td><td>cực dương</td><td>nguồn (source) của P-MOSFET</td></tr>
<tr><td>P-MOSFET</td><td>máng (drain)</td><td>máng của N-MOSFET = nút Y (đầu ra)</td></tr>
<tr><td>N-MOSFET</td><td>nguồn (source)</td><td>đất (GND)</td></tr>
<tr><td>Nguồn Vin</td><td>cực dương</td><td>cổng (gate) của CẢ HAI MOSFET</td></tr>
<tr><td>Mọi nguồn</td><td>cực âm</td><td>đất chung</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy:</strong> kéo Vin về 0 V thì nút Y gần VDD; kéo Vin lên bằng VDD thì Y gần 0 V; ở khoảng giữa Y đổi rất nhanh và dòng từ nguồn tăng lên (Falstad tô màu dòng chảy). Nếu Y không chuyển đúng, kiểm hướng mũi tên ký hiệu MOSFET (cực nguồn có mũi tên) và ngưỡng mặc định của linh kiện.</p>
<p><strong>B. Wokwi — NAND bằng nút bấm + bộ cộng NAND in ra Serial</strong> (mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>; dự án mới chạy được không cần đăng nhập). Thêm hai nút bấm (pushbutton), một LED, một điện trở 220 Ω:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối tới</th></tr></thead>
<tbody>
<tr><td>Nút A</td><td>một chân</td><td>⇒ chân số 2 của UNO</td></tr>
<tr><td>Nút A</td><td>chân kia</td><td>⇒ GND</td></tr>
<tr><td>Nút B</td><td>một chân</td><td>⇒ chân số 3</td></tr>
<tr><td>Nút B</td><td>chân kia</td><td>⇒ GND</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu 1 / đầu 2</td><td>⇒ chân số 8 / ⇒ anode (chân dài) của LED</td></tr>
<tr><td>LED</td><td>cathode (chân ngắn)</td><td>⇒ GND</td></tr>
</tbody>
</table>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;
const uint8_t PIN_A = 2, PIN_B = 3, PIN_Y = 8;
// ... dán nguyên khối nand1, not_n, and_n, or_n, xor_n, full_add, add4 ở mục 3 ...

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);   // nút nối GND: nhả = HIGH, bấm = LOW
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(PIN_Y, OUTPUT);
  Serial.begin(9600);
  for (uint8_t x = 0; x &lt; 16; x += 5) {
    uint8_t co;
    uint8_t r = add4(x, 7, &amp;co);
    Serial.print(x); Serial.print(" + 7 = "); Serial.print(r);
    Serial.print(" nho "); Serial.println(co);
  }
}
void loop() {
  uint8_t a = !digitalRead(PIN_A);   // bấm = 1
  uint8_t b = !digitalRead(PIN_B);
  digitalWrite(PIN_Y, nand1(a, b));  // LED tắt chỉ khi bấm cả hai
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic <code>nand1</code>/<code>add4</code> giống hệt chương trình 03 ở trên.) Tệp đầy đủ là <code>06-nand-wokwi.ino</code> trong thư mục chạy của bài.</p>
<p><strong>Bạn sẽ thấy:</strong> trong Serial Monitor hiện bốn dòng: <code>0 + 7 = 7 nho 0</code>, <code>5 + 7 = 12 nho 0</code>, <code>10 + 7 = 1 nho 1</code>, <code>15 + 7 = 6 nho 1</code> (hai dòng sau tràn 4 bit nên có nhớ). Đèn LED sáng khi bạn không bấm nút nào, hoặc chỉ bấm một nút; LED chỉ tắt khi giữ cả hai nút — bảng chân trị NAND. (Đây là mô tả kết quả mong đợi, không phải output đã chạy ở đây.) Wokwi không bắt buộc đăng nhập để chạy dự án mới.</p>
<p>Tinkercad (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>): nếu bám lab trường, bạn cũng dựng được mạch hai nút + LED y như trên với cùng sketch. Tinkercad cần tài khoản miễn phí; bài này không hướng dẫn tạo tài khoản.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Máy Mac/Windows có trình biên dịch C (<code>cc</code>/<code>gcc</code>; trên Windows dùng WSL hoặc MinGW). Đứng ở thư mục chứa các tệp của bài:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-cmos-not 01-cmos-not.c -lm &amp;&amp; ./01-cmos-not
cc -std=c11 -Wall -O2 -o 02-mang-keo 02-mang-keo.c -lm &amp;&amp; ./02-mang-keo
cc -std=c11 -Wall -O2 -o 03-nand-van-nang 03-nand-van-nang.c -lm &amp;&amp; ./03-nand-van-nang
cc -std=c11 -Wall -O2 -o 04-cong-suat 04-cong-suat.c -lm &amp;&amp; ./04-cong-suat
cc -std=c11 -Wall -O2 -o 05-chan-avr 05-chan-avr.c -lm &amp;&amp; ./05-chan-avr</code></pre>
<p>Với mỗi chương trình, thử "nếu… thì sao": nếu đổi <code>VT</code> trong 01 từ 0,7 thành 1,2 thì cặp "VIL/VIH" dịch thế nào và dòng đỉnh giảm hay tăng? Nếu đổi <code>Ron</code> trong 04 từ 500 Ω lên 2000 Ω thì thời gian nạp và năng lượng "C·V²" thay đổi ra sao? (Câu trả lời nằm trong chính output.) Các tệp <code>.txt</code> trong thư mục chạy là output đã dùng để chép vào bài; số của bạn phải trùng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Công ty thiết kế chip:</strong> kỹ sư không vẽ từng transistor cho chip lớn. Họ viết mô tả mạch bằng ngôn ngữ phần cứng (Verilog/VHDL), công cụ <em>tổng hợp</em> ra các cổng lấy từ thư viện cell chuẩn do nhà máy (fab) cung cấp; sau đó kiểm <em>thời gian</em> (mọi đường tín hiệu có kịp trong một chu kỳ xung nhịp không) và <em>công suất</em> theo đúng ý P = C·V²·n ở mục 5. Mô phỏng và kiểm chứng hình thức chiếm phần lớn công sức sau bài học Pentium FDIV.</li>
<li><strong>Công ty phần cứng/firmware/IoT:</strong> bạn không thiết kế cổng, nhưng đọc datasheet để biết VIL/VIH/VOL/VOH, dòng tối đa mỗi chân và dòng ngủ; <em>review sơ đồ</em> thường có mục kiểm "chân vào nào chưa có mức xác định?", "hai chip nối nhau có cùng nhóm điện áp không?"; thử nghiệm đo bằng máy hiện sóng xem cạnh lên/xuống có sạch.</li>
<li><strong>Chuẩn mã hoá:</strong> khi viết firmware thao tác thanh ghi, các đội thường theo chuẩn như MISRA C (hướng dẫn viết C an toàn cho hệ nhúng), dùng kiểu cố định độ rộng như <code>uint8_t</code> và mặt nạ bit có tên (bài 5.3, 6.1) thay vì số "ma thuật".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao CMOS ít tốn điện khi đứng yên?"</strong> — Ở trạng thái ổn định, luôn có một transistor hở trên đường từ nguồn xuống đất (mạng P và N bù nhau), nên chỉ còn dòng rò; điện tốn chủ yếu khi đổi mức, theo P = C·V²·n (nạp xả điện dung tải, cộng một dòng xuyên ngắn khi chuyển).</li>
<li><strong>"Vì sao nói NAND là cổng vạn năng? Dựng NOT và AND từ NAND thế nào?"</strong> — Mọi hàm logic biểu diễn được bằng NAND: NOT(A) = NAND(A, A); AND = NOT(NAND(A, B)); OR = NAND(NOT A, NOT B) theo De Morgan. NOR cũng vạn năng. Đừng quên nói thêm thực tế chip dùng thư viện cell nhiều loại để tiết kiệm diện tích.</li>
<li><strong>"Chân vào không nối gì thì sao? Lề nhiễu là gì?"</strong> — Chân thả nổi trôi theo nhiễu, có thể rơi vào vùng giữa VIL và VIH làm cả P và N cùng dẫn: tốn dòng và đọc lúc 0 lúc 1; xử lý bằng pull-up/pull-down. Lề nhiễu là khoảng đệm giữa mức ra đảm bảo (VOL/VOH) và mức vào chấp nhận (VIL/VIH), cho phép nhiễu nhỏ mà không đổi bit.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Công tắc điện áp ở bài trước: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">bài 3.4</a>; tụ điện và điện dung: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>; tổng quan công tắc ⇒ cổng ⇒ CPU: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-2-vi-sao-chip-tinh-duoc">bài 0.2</a>.</li>
<li>Op-amp và ADC (cầu sang thế giới tương tự, nơi tín hiệu không chỉ 0/1): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">bài 3.6</a>; mức logic 5 V/3,3 V, pull-up, chuyển mức: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>; thanh ghi và vào/ra ánh xạ bộ nhớ: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>; nhị phân, mặt nạ bit: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>.</li>
<li>CPU và bộ cộng ở tầng kiến trúc: <a href="/courses/computer-organization-and-architecture">CEA201</a>; điều khiển chân số ở trường: <a href="/courses/internet-of-things">IOT102</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-cmos-not.c</code>; ghi lại VIL, VIH và dòng đỉnh. Rồi đổi <code>VT</code> từ 0.7 sang 1.2, chạy lại và nhận xét dòng đỉnh tăng hay giảm.</li>
<li>Chạy <code>02-mang-keo.c</code>; chỉ ra ở bản "NAND HỎNG" tổ hợp đầu vào nào cho <code>Z</code> và giải thích bằng lời vì sao không mạng nào thông.</li>
<li>Chạy <code>03-nand-van-nang.c</code>; ghi số cổng NAND của XOR và của bộ cộng 4 bit. Tự dự đoán rồi thử: bộ cộng 8 bit ghép từ 8 bộ cộng 1 bit cần bao nhiêu NAND?</li>
<li>Chạy <code>04-cong-suat.c</code>; đổi <code>Ron</code> từ 500 sang 2000 và quan sát năng lượng lấy từ nguồn có đổi không.</li>
<li>Trên Wokwi chạy sketch mục 🔌 B; thử bốn tổ hợp nút A/B và đọc bốn dòng Serial.</li>
</ol><p><strong>Đạt khi:</strong> (a) bước 1: bản gốc in "VIL (do doc = -1) = 1.413 V, VIH (do doc = -1) = 1.888 V" và "0.902 mA"; (b) bước 2: hai dòng <code>Z</code> ở tổ hợp 0 1 và 1 0; (c) bước 3: "So cap sai: 0" và 36 NAND cho bộ cộng 4 bit (đáp án bộ 8 bit: 72); (d) bước 4: dòng "Nang luong lay tu nguon" vẫn bằng C·V² = 2.1780e-10 J; (e) Wokwi: LED chỉ tắt khi giữ cả hai nút và Serial in "10 + 7 = 1 nho 1".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CMOS (Complementary Metal-Oxide-Semiconductor — MOS bù nhau)</span><span class="v">Công nghệ ghép cặp MOSFET kênh P và kênh N để luôn có đúng một bên dẫn ở trạng thái ổn định.</span></div>
<div class="kv"><span class="k">Inverter / cổng NOT (bộ đảo)</span><span class="v">Cổng một đầu vào, đầu ra ngược mức đầu vào; hai transistor P và N.</span></div>
<div class="kv"><span class="k">NAND, NOR (cổng "không-và", "không-hoặc")</span><span class="v">NAND ra 0 chỉ khi mọi đầu vào bằng 1; NOR ra 1 chỉ khi mọi đầu vào bằng 0.</span></div>
<div class="kv"><span class="k">Pull-up / pull-down network (mạng kéo lên / kéo xuống)</span><span class="v">Nhóm PMOS nối đầu ra với nguồn / nhóm NMOS nối đầu ra với đất; hai mạng đối ngẫu nhau.</span></div>
<div class="kv"><span class="k">Noise margin (lề nhiễu)</span><span class="v">Khoảng đệm giữa mức ra đảm bảo và mức vào chấp nhận; nhiễu nhỏ hơn nó thì không làm đổi bit.</span></div>
<div class="kv"><span class="k">VIL, VIH, VOL, VOH (các mức vào/ra thấp/cao)</span><span class="v">Bốn điện áp biên xác định "0" và "1" ở chân vào và ra.</span></div>
<div class="kv"><span class="k">Dynamic power (công suất động) P = C·V²·n</span><span class="v">Điện tốn khi đổi mức: bình phương điện áp, nhân điện dung tải, nhân số lần lên 1 mỗi giây.</span></div>
<div class="kv"><span class="k">Leakage current (dòng rò)</span><span class="v">Dòng rất nhỏ vẫn chảy qua transistor đang tắt; thành phần điện tốn khi đứng yên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cổng NOT CMOS là PMOS (kéo lên) chồng NMOS (kéo xuống), chung cổng làm đầu vào, chung máng làm đầu ra; ở mỗi trạng thái ổn định đúng một bên dẫn.</li>
<li>NAND và NOR dùng hai mạng đối ngẫu (nối tiếp ⇄ song song); làm sai quy tắc này cho đầu ra thả nổi hoặc ngắn mạch nguồn–đất.</li>
<li>NAND là cổng vạn năng: NOT, AND, OR, XOR và bộ cộng 4 bit (36 NAND, thử đủ 256 cặp) đều dựng được chỉ từ nó — nhưng chip thật dùng thư viện cell nhiều loại để tiết kiệm.</li>
<li>"0" và "1" là hai dải điện áp ngăn bởi VIL/VIH; đường cong dốc ở giữa làm mỗi cổng tái sinh tín hiệu, còn chân thả nổi dễ rơi vào vùng giữa, tốn dòng và đọc bừa.</li>
<li>CMOS ít tốn điện vì không có đường dòng liên tục: điện chủ yếu tốn khi đổi mức, P = C·V²·n, nên giảm điện áp, giảm tần số và tắt phần không dùng đều tiết kiệm.</li>
<li>Chân vi điều khiển là cặp P/N điều khiển bởi hai bit DDRx/PORTx; <code>digitalWrite</code> chỉ là lật một bit trong thanh ghi.</li>
</ul>

<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng bộ đảo CMOS từ hai MOSFET và xem điện áp ra, dòng nguồn đổi theo điện áp vào ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🕹️</span>
  <span class="lc-body"><span class="lc-title">Wokwi Docs</span><span class="lc-sub">Tài liệu mô phỏng Arduino/ESP32; xem cách đặt nút bấm, LED và đọc Serial Monitor cho sketch NAND.</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Microchip)</span><span class="lc-sub">Mục cổng I/O (DDRx/PORTx) và mục 28.1–28.2: giới hạn dòng, các mức VIL/VIH/VOL/VOH của chân.</span></span>
</a>
<a class="link-card" href="https://www.nand2tetris.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Nand2Tetris</span><span class="lc-sub">Khoá miễn phí dựng cả máy tính từ cổng NAND lên: đúng câu chuyện "NAND là cổng vạn năng" nhưng đi đến tận CPU.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Op-amps and converters: the bridge to the analog world|||3.6 — Op-amp và bộ chuyển đổi: cây cầu sang thế giới tương tự",
      slug: "emb-3-6-op-amp-adc",
      type: "LESSON",
      isFreePreview: true,
      description: "Op-amp khuếch đại và so sánh tín hiệu cảm biến, ADC xấp xỉ liên tiếp (SAR) đổi điện áp thành con số, DAC R-2R đổi ngược lại — kèm số liệu chạy thật và mô phỏng Falstad/Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Op-amps and converters</span>
<h2>An op-amp (operational amplifier) amplifies and compares voltages thanks to feedback, a successive-approximation ADC turns a voltage into a number with just 10 comparisons, and a DAC does the reverse — these three pieces are the bridge between the continuous world and the microcontroller</h2>
<p class="lead">The real world has no 0s and 1s: temperature, light and speech are all continuously varying voltages. This lesson shows the three "interpreters" that stand in between: the op-amp makes weak signals big enough and compares two voltages, the ADC turns a voltage into a number by "balancing binary weights", and the DAC turns a number back into a voltage. You will run each step for real (numbers measured by programs), understand why <code>analogRead</code> on the UNO takes about 104 µs, and learn why high-impedance sensors read wrong.</p>

<h3>0. Why we need it: a microcontroller only understands numbers, a sensor only speaks in voltages</h3>
<p><strong>Everyday picture.</strong> Imagine a meeting between a Vietnamese speaker and a foreigner. You need an <em>interpreter</em> (the ADC) to translate their words into a language you understand, a <em>reverse interpreter</em> (the DAC) to translate yours into theirs, and sometimes a <em>microphone</em> (the op-amp) because they speak so softly you cannot hear. The microcontroller is "someone who only hears numbers"; the sensor is "someone who whispers in voltages".</p>
<p>A quick refresher so this lesson stands alone: <strong>voltage</strong> (volt, V) is the "difference in water level" between two points; the bigger it is, the harder it "pushes". A <strong>bit</strong> is one digit, 0 or 1; <em>N</em> bits together give 2<sup>N</sup> different values (10 bits give 1024 values, 0 to 1023). <strong>Analog</strong> means a quantity that changes continuously, <strong>digital</strong> means a quantity that only has separate steps.</p>
<p>Places where you have already touched this without naming it:</p>
<ul>
<li><strong>IOT102 lab with the LM35:</strong> lesson 6.4 says that at 27 °C the sensor outputs 0.27 V, <code>analogRead</code> returns about 55, and one ADC step is about 0.49 °C. That 0.49 °C is the "floor" of the whole system — this lesson shows how to lower the floor with an op-amp.</li>
<li><strong>Group project:</strong> a light sensor (photoresistor) or a knob returns a jumpy number. After this lesson you know where the jumps come from: quantization, noise, and sometimes a "weak" signal source (section 5).</li>
<li><strong>Every device with a microphone or speaker:</strong> a microphone gives a tiny voltage, an op-amp amplifies it, an ADC digitizes it; in the other direction, a speaker receives a voltage produced by a DAC.</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Already covered in IOT102 lesson 5.1</a> (<code>analogRead</code>, 10 bits, 0–1023) and <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">lesson 6.4</a> (LM35): there you <em>called a function</em>. This lesson opens the lid: <em>what happens inside the ADC, how long it takes, where it goes wrong</em>.</p>
<div class="callout warn"><p><strong>Safety.</strong> Everything here runs on your computer and in simulators (Falstad, Wokwi), so nothing is dangerous. If you later have a kit: power an op-amp with the right polarity and the voltage range in its datasheet (reversed supply can destroy the chip); never feed a voltage outside the range into an ADC pin (UNO: not above VCC + 0.5 V, not below −0.5 V — see section 28.1 of the datasheet); and never measure or connect 220 V mains to this circuit — mains measurement only with a qualified person guiding you, using an isolated module.</p></div>

<h3>1. The op-amp: a self-adjusting "balance" with two golden rules</h3>
<p>An op-amp (operational amplifier) is a small chip with two input pins and one output pin, besides two supply pins. The inputs are <strong>V+</strong> (non-inverting input) and <strong>V−</strong> (inverting input). It does exactly one thing: multiply the difference of the two inputs by an <em>enormous</em> number A (the open-loop gain, tens of thousands of times or more at low frequency):</p>
<p><code>Vout = A × (V+ − V−)</code>, but it can never leave the range between the two supply levels (called "saturation").</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">V+ (non-inverting input)</span><span class="lz-v">V+ above V− ⇒ the output is pushed high (close to the positive supply)</span></div>
<div class="lz-layer"><span class="lz-k">V− (inverting input)</span><span class="lz-v">V− above V+ ⇒ the output is pushed low (close to the negative supply or GND)</span></div>
<div class="lz-layer"><span class="lz-k">Vout (output)</span><span class="lz-v">= A × (V+ − V−), clamped between the two supply levels</span></div>
<div class="lz-layer"><span class="lz-k">Two supply pins</span><span class="lz-v">power the chip and set the "ceiling and floor" of the output</span></div>
</div>
<p>Because A is enormous, V+ only has to beat V− by a few tens of microvolts for the output to hit the ceiling or floor. So an op-amp left alone (no feedback) can only say "which side is higher" — that is the <strong>comparator</strong> of section 3. To build an amplifier with a precise gain, we apply <strong>negative feedback</strong>: feed a fraction of the output back into the V− pin.</p>
<p><strong>Everyday picture.</strong> You hold a balance scale level by hand: if the left side is heavier you push the right side down; if it tips the other way you push back — until the needle sits in the middle. An op-amp with negative feedback does the same: it keeps adjusting its output until the two inputs are <em>equal</em>. From that come two golden rules for an <em>ideal</em> op-amp with negative feedback:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Rule 1 — V+ = V− ("virtual short")</span><span class="v">the output adjusts itself until the input difference ≈ 0 (really Vout/A, very small)</span></div>
<div class="kv"><span class="k">Rule 2 — the inputs draw no current</span><span class="v">the input impedance is very large, so the current into V+ and V− is treated as 0</span></div>
</div>
<p><strong>Deriving the non-inverting gain.</strong> Apply the signal Vin to V+. From the output, connect resistor Rf down to the V− pin, and from V− connect resistor Rg to GND. These two resistors form a <em>voltage divider</em> (lesson 1.3): V− = Vout × Rg/(Rg + Rf). By rule 1, V− = V+ = Vin. So:</p>
<p><code>Vin = Vout × Rg/(Rg + Rf)</code> ⇒ <code>G = Vout/Vin = 1 + Rf/Rg</code></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Vin enters V+</span><span class="lz-d">The sensor signal goes straight into the non-inverting pin, which draws no current.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The output climbs</span><span class="lz-d">V+ is above V−, so Vout rises, multiplied by the huge A.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The Rf–Rg divider feeds back to V−</span><span class="lz-d">A fraction of Vout (Rg/(Rg+Rf)) returns to the V− pin and pulls V− up.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Balance: V− = V+</span><span class="lz-d">Vout stops at exactly the value that makes V− equal Vin ⇒ Vout = Vin × (1 + Rf/Rg).</span></div>
</div>
<p>The <strong>inverting</strong> configuration (signal enters through Rin to the V− pin, V+ tied to GND) gives G = −Rf/Rin: the output flips sign. The <strong>buffer</strong> configuration (voltage follower): connect Vout straight to V−, G = 1; it sounds pointless but it is extremely useful in section 5 because it turns a "weak" source into a "strong" one.</p>
<p>The program <code>01-opamp.c</code> computes this part. The core block (pure functions, usable both on a computer and in firmware):</p>
<pre><code class="language-c">// Ideal op-amp, NON-inverting: G = 1 + Rf/Rg
double gain_noninv(double rf, double rg) { return 1.0 + rf / rg; }
// INVERTING: G = -Rf/Rin
double gain_inv(double rf, double rin) { return -rf / rin; }
// REAL op-amp, finite open-loop gain A: G = A / (1 + A*beta), beta = Rg/(Rg+Rf)
double closed_loop(double a_open, double rf, double rg) {
  double beta = rg / (rg + rf);
  return a_open / (1.0 + a_open * beta);
}</code></pre>
<p>Run it and look at the result (first two parts):</p>
<div class="out">== 1. He so khuech dai tu dien tro (op-amp ly tuong) ==
   Rf(ohm)   Rg(ohm)   G khong dao = 1+Rf/Rg
     10000      1000     11.0
     20000      1000     21.0
      1000      1000      2.0
    100000      1000    101.0
  Dao: Rf=10000, Rin=1000 -&gt; G = -10.0 ; Rf=Rin -&gt; G = -1.0

== 2. Do loi hop huu han A: G thuc = A/(1+A*beta), Rf=10k, Rg=1k (ly tuong 11) ==
  A=      10  G thuc=  5.2381  Vout=1.3095 V  V+ - V- = 0.130952 V
  A=     100  G thuc=  9.9099  Vout=2.4775 V  V+ - V- = 0.024775 V
  A=    1000  G thuc= 10.8803  Vout=2.7201 V  V+ - V- = 0.002720 V
  A=  100000  G thuc= 10.9988  Vout=2.7497 V  V+ - V- = 0.000027 V</div>
<p>Reading the result. Part 1: Rf = 10 kΩ, Rg = 1 kΩ gives G = 11, exactly as the formula says. Part 2 shows that <strong>a real op-amp is not ideal</strong>: if the open-loop gain A were only 100, the real G would be about 9.9 instead of 11; and the input difference is not 0 but Vout/A (24.8 mV). With A = 100000 the real G ≈ 10.9988 and the input difference is only about 27 µV — the "virtual short" is then so accurate you do not need to think about it. That is why the two golden rules work: A is far larger than G.</p>
<p><strong>What if…?</strong> (1) If you remove the feedback wire (Rf not connected back to V−) there is nothing to balance: the output instantly saturates at the ceiling or floor, i.e. it becomes a comparator. (2) If you connect the feedback to V+ instead of V− (<em>positive</em> feedback), the more the output deviates the more it is pushed further, and it "sticks" at one end: that is how a Schmitt trigger is made (section 3), not an amplifier. (3) If you need an output above the supply level, it cannot be done — an op-amp creates no energy, it only controls the supply.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking an op-amp "multiplies without limit".</strong> The output never exceeds the supply, and common single-supply op-amps do not even <em>fully reach</em> GND or VCC (the datasheet states how far the output stays from the rails, called "output swing"). On a 5 V or 3.3 V supply, choose a <strong>rail-to-rail</strong> part (output, and sometimes input, reaching close to both rails) and <em>read the datasheet</em> before trusting G = 11 for every signal level.</p></div>

<h3>2. Amplifying a sensor signal: lowering the resolution "floor"</h3>
<p><strong>A real situation.</strong> A group project measures room temperature with an LM35 (10 mV per °C). The sensor only gives 0.25 V at 25 °C, but the UNO ADC spreads its 10 bits over the whole 0–5 V range: each step is 5/1024 V ≈ 4.88 mV ≈ 0.49 °C. The sensor's 0–0.5 V range uses only about one tenth of the ADC scale — the rest is wasted. Amplifying by 11 (Rf = 10 kΩ, Rg = 1 kΩ) turns 25 °C into 2.75 V and each ADC step becomes only about 0.044 °C. Part 3 of the program computes exactly this (assumptions: 10-bit ADC, Vref = 5 V, op-amp output clamped to 0–5 V):</p>
<div class="out">== 3. LM35 (10 mV/do C) vao ADC 10 bit, Vref=5 V: khong khuech dai vs khuech dai x11 (ngo ra bao hoa o 0..5 V - gia dinh) ==
  1 buoc ADC = 0.0049 V ; khong khuech dai: 0.488 do C/buoc ; x11: 0.0444 do C/buoc
  T(C)  Vcamb(V)  raw(x1)  doc(x1)   Vkd(V)  raw(x11)  doc(x11)
     0    0.000        0     0.24    0.000         0      0.02
    10    0.100       20    10.01    1.100       225     10.01
    25    0.250       51    25.15    2.750       563     25.01
    40    0.400       81    39.79    4.400       901     40.02
    45    0.450       92    45.17    4.950      1013     44.99
    50    0.500      102    50.05    5.000      1023     45.43   &lt;- BAO HOA
    60    0.600      122    59.81    5.000      1023     45.43   &lt;- BAO HOA</div>
<p>Two things to read carefully. <strong>Gained:</strong> resolution improves 11 times (0.488 → 0.0444 °C per step); at 25 °C the raw value is 563 instead of 51 and the temperature reads 25.01 instead of 25.15. <strong>Lost:</strong> from 50 °C the amplified output wants to be 5.5 V but is clamped at 5 V, the ADC sticks at 1023 and the program reads "45.43 °C" — <em>wrong, yet looking very trustworthy</em>. Amplification always trades range for resolution: choose G so that the largest value you need to measure still fits within the op-amp's output range (for example, measuring up to 45 °C fits G = 11 exactly; to reach 100 °C, G can only be about 5).</p>
<p><strong>The table above is the ideal case:</strong> it assumes the op-amp output saturates exactly at 5.000 V. A general-purpose op-amp on a single 5 V supply (LM358 type) only reaches about VCC − 1.5 V ≈ 3.5 V, so G = 11 would break the measuring range from about 3.5 / 0.11 ≈ 32 °C, not 45 °C. Use a rail-to-rail part (MCP6001, MCP6002…) or lower G.</p>
<p><strong>Resolution is not accuracy.</strong> A 0.044 °C step only says how finely the "ruler" is divided. The ATmega328P's ADC also has an absolute error of about ±2 LSB (INL/DNL, offset, gain), and with Vref = AVcc any supply ripple moves the reference too: the Vref error adds straight into the result. The real accuracy is therefore many times worse than the resolution. For accurate temperature you need a stable Vref, calibration (lesson 8.3) or averaging many samples.</p>
<p>Another route without an op-amp: lower the ADC reference to 1.1 V (hinted in the "Beyond the syllabus" part of IOT102 lesson 6.4). The op-amp still wins for other jobs: adding/subtracting signals, filtering, buffering, and amplifying millivolt-sized sensors (like a force-sensing bridge) without changing Vref.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — amplifying the noise too.</strong> An op-amp multiplies everything at its input, including noise picked up from long wires or a nearby motor. G = 11 multiplies the noise by 11. Keep signal wires short, away from motor wires, add a small filter capacitor, and use digital filtering (lesson 8.2) when needed. Also choose G according to the measuring range: an out-of-range measurement silently saturates instead of reporting an error.</p></div>

<h3>3. Comparing voltages: an op-amp without feedback, and the "hysteresis loop" against jitter</h3>
<p>Remove the feedback and the op-amp becomes a <strong>comparator</strong>: the output has only two levels — high if V+ &gt; V−, low otherwise. One pin sets the threshold (for example 2.5 V), the other receives the signal. The output is a "bit": has the signal crossed the threshold yet? Everyday example: the thermostat in a rice cooker or fridge — too hot, cut off; cold, switch on.</p>
<p>A dedicated comparator chip is usually faster and better suited to this job than an ordinary op-amp (read each part's datasheet); an ordinary op-amp used as a comparator can be slow or behave oddly. <strong>Note:</strong> the LM393 has an open-collector output: it can only pull low, so it needs a pull-up resistor of 4.7–10 kΩ to 3.3 V or 5 V to produce a high level you can wire straight into an MCU pin. Microcontrollers such as the ATmega328P also have a built-in analog comparator (Analog Comparator, pins AIN0/AIN1), used when you want "tell me when it crosses the threshold" without spending an ADC reading.</p>
<p><strong>The real problem: a signal near the threshold jitters.</strong> Suppose the sensor signal slowly rises through 2.5 V with ±0.15 V noise. The comparator output will flip back and forth many times around the crossing point — like the bouncing button you met in <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 lesson 4.4</a>. The cure is similar: give the comparator a <em>memory</em> through <strong>positive</strong> feedback — two different thresholds. This is the <strong>Schmitt trigger</strong> (a circuit with a hysteresis loop): it goes high only when the signal exceeds the upper threshold, goes low only when it falls below the lower threshold; in between it keeps its state.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Signal &lt; 2.25 V</span><span class="lz-t">Output = LOW</span><span class="lz-d">Small noise is not enough to change the output.</span></div>
<div class="lz-step"><span class="lz-k">Rising past 2.75 V</span><span class="lz-t">Output jumps HIGH</span><span class="lz-d">The upper threshold sits above the 2.5 V centre, so small noise does not pull it back at once.</span></div>
<div class="lz-step"><span class="lz-k">Zone 2.25 – 2.75 V</span><span class="lz-t">Hold</span><span class="lz-d">The output remembers its previous state; this is the "hysteresis loop".</span></div>
<div class="lz-step"><span class="lz-k">Falling past 2.25 V</span><span class="lz-t">Output jumps LOW</span><span class="lz-d">The lower threshold sits below the centre, so small wiggles do not lift it again.</span></div>
</div>
<p>The non-inverting circuit: the signal goes to the V+ pin through R1, feedback R2 runs from the output back to V+, and the V− pin is tied to a reference Vref = 2.5 V (made by a voltage divider). Rising threshold = Vref × (1 + R1/R2); falling threshold = rising threshold − Vcc × R1/R2. With R1 = 1 kΩ, R2 = 10 kΩ, Vcc = 5 V we get 2.75 V and 2.25 V: loop width = Vcc × R1/R2 = 0.5 V. For a wider loop, increase R1 or decrease R2. The program <code>02-comparator.c</code> simulates it and counts output transitions:</p>
<pre><code class="language-c">typedef struct { double v_up, v_down; int out; } Schmitt;
// Non-inverting Schmitt: input to the + pin via R1, feedback R2 from output to +, the - pin on Vref.
// Rising threshold (output currently low)  = Vref*(1+R1/R2)
// Falling threshold (output currently high) = rising threshold - Vcc*R1/R2
void schmitt_init(Schmitt *s, double vref, double vcc, double r1, double r2) {
  s-&gt;v_up = vref * (1.0 + r1 / r2);
  s-&gt;v_down = s-&gt;v_up - vcc * r1 / r2;
  s-&gt;out = 0;
}
int schmitt_step(Schmitt *s, double vin) {
  if (!s-&gt;out &amp;&amp; vin &gt; s-&gt;v_up) s-&gt;out = 1;
  else if (s-&gt;out &amp;&amp; vin &lt; s-&gt;v_down) s-&gt;out = 0;
  return s-&gt;out;
}</code></pre>
<div class="out">== Schmitt trigger: nguong len = 2.750 V, nguong xuong = 2.250 V, do tre (hysteresis) = 0.500 V ==

== A. Tin hieu doc len 2,0 -&gt; 3,0 V (400 mau) + nhieu +-0,15 V ==
  So lan ngo ra doi muc: nguong don = 31 ; Schmitt = 1

== B. Quet len roi xuong khong nhieu: noi ngo ra doi muc ==
  len : Vin = 2.76 V -&gt; ngo ra 1
  xuong: Vin = 2.24 V -&gt; ngo ra 0</div>
<p>Result: with the same signal ramping from 2.0 to 3.0 V plus ±0.15 V noise, the single-threshold comparator changes level <strong>31</strong> times, the Schmitt only <strong>1</strong> time. Part B sweeps up and down without noise: the output only rises at 2.76 V (just past 2.75) and falls at 2.24 V (just past 2.25) — two different points, that is the hysteresis loop. Selection rule: <em>hysteresis larger than the noise amplitude</em> (here 0.5 V against ±0.15 V noise, i.e. 0.3 V peak-to-peak) but smaller than the level difference you need to distinguish.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using a single threshold on a noisy signal.</strong> A water-level sensor, an automatic light sensor, or a mechanical button gives a flickering output at the crossing point. Consequences for firmware: an external interrupt fires dozens of times, a relay chatters and wears out quickly. Add hysteresis in hardware (Schmitt) or in software (two thresholds, as in the function <code>schmitt_step</code> above). A small note: in the circuit above R1 is in series with the signal source, so the source's output impedance adds to R1 and shifts the thresholds.</p></div>

<h3>4. The successive-approximation ADC (SAR): balancing binary weights, settling one bit at a time</h3>
<p><strong>Everyday picture.</strong> You have a balance scale and a set of weights: 512 g, 256 g, 128 g, 64 g … 1 g (each weight twice the next). You must weigh an unknown object. The fastest way: put the 512 g weight on to test — if the object is <em>heavier</em>, keep it; if <em>lighter</em>, take it off. Then test the 256 g weight on top of that result, and so on down to the 1 g weight. After exactly 10 tests you know the weight to within 1 g. That is precisely the <strong>successive-approximation ADC</strong> (SAR — Successive Approximation Register): a <em>binary search</em> over a number. The "weights" are test voltages made by a <strong>small DAC inside</strong> (section 6), the "balance" is a <strong>comparator</strong> (section 3).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Sample and hold</span><span class="lz-d">A switch charges a small capacitor to the input voltage, then opens: the capacitor "freezes" Vin during conversion.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Test the top bit</span><span class="lz-d">The internal DAC outputs Vref/2 (code 512). The comparator asks: is Vin ≥ this level?</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Settle the bit, test the next</span><span class="lz-d">Yes: keep the bit =1; no: drop it =0; then add the next bit (256, 128 …) to the test level.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Done after N rounds</span><span class="lz-d">N bits ⇒ exactly N comparisons. The result register holds the number.</span></div>
</div>
<p>The function <code>sar_convert</code> in <code>03-sar.c</code> does exactly that, with an option to print each step. The code (pure C, usable in firmware too):</p>
<pre><code class="language-c">// The internal DAC makes the trial voltage = code*vref/2^bits; the comparator returns vin &gt;= trial.
// Each round settles ONE bit, from the most significant bit (MSB) down to bit 0.
uint16_t sar_convert(double vin, double vref, int bits, int trace) {
  uint16_t code = 0;
  double levels = (double)(1u &lt;&lt; bits);
  for (int b = bits - 1; b &gt;= 0; b--) {
    uint16_t trial = code | (uint16_t)(1u &lt;&lt; b);
    double v_dac = trial * vref / levels;
    int keep = (vin &gt;= v_dac);              // comparator
    if (keep) code = trial;
    if (trace)
      printf("  bit %d: thu code=%4u -&gt; V_dac=%.4f V ; Vin %s V_dac -&gt; %s ; code = %4u&#92;n",
             b, trial, v_dac, keep ? "&gt;=" : "&lt; ", keep ? "giu bit =1" : "bo bit =0", code);
  }
  return code;
}</code></pre>
<p>Run with Vin = 3.3 V, Vref = 5 V, 10 bits:</p>
<div class="out">== SAR 10 bit, Vref = 5 V, Vin = 3.3 V ==
  bit 9: thu code= 512 -&gt; V_dac=2.5000 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  512
  bit 8: thu code= 768 -&gt; V_dac=3.7500 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  512
  bit 7: thu code= 640 -&gt; V_dac=3.1250 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  640
  bit 6: thu code= 704 -&gt; V_dac=3.4375 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  640
  bit 5: thu code= 672 -&gt; V_dac=3.2812 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  672
  bit 4: thu code= 688 -&gt; V_dac=3.3594 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  672
  bit 3: thu code= 680 -&gt; V_dac=3.3203 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  672
  bit 2: thu code= 676 -&gt; V_dac=3.3008 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  672
  bit 1: thu code= 674 -&gt; V_dac=3.2910 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  674
  bit 0: thu code= 675 -&gt; V_dac=3.2959 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  675
  KET QUA: code = 675 (nhi phan: 1010100011) ; cong thuc floor(Vin/Vref*1024) = 675</div>
<p>Reading line by line. Bit 9: the test code 512 corresponds to 2.5 V; Vin = 3.3 V is larger so it stays. Bit 8: test code 768 corresponds to 3.75 V; Vin is smaller so it is dropped. Each round halves the interval that contains Vin; after 10 rounds the result is 675 (binary 1010100011), matching the formula <code>floor(Vin/Vref × 1024)</code>. The program also checks 5000 voltage levels from 0 to 4.999 V (1 mV steps): <strong>0 mismatches</strong> against the formula.</p>
<div class="out">== Kiem 5000 muc dien ap 0..4,999 V: sai khac cong thuc = 0 / 5000 ==

== Vin ngoai thang do: khong bao gio vuot code toi da ==
  Vin = 5.2 V -&gt; code 1023 ; Vin = -0.3 V -&gt; code 0</div>
<p>The last line is the behaviour of the <em>SAR algorithm in the program</em>: when Vin exceeds Vref every trial says "keep the bit", so the code sticks at 1023 (below 0 it sticks at 0). This does <strong>not</strong> mean the physical pin can survive that voltage: the UNO's absolute limit is −0.5 V…VCC + 0.5 V (section 0), which is why the example uses 5.2 V (inside the limit) rather than 5.7 V. If the signal can go outside −0.5…VCC + 0.5 V, add a series resistor, a clamp diode or a voltage divider before the ADC pin.</p>
<p><strong>Why SAR?</strong> Compare it with the other ADC types:</p>
<table>
<thead><tr><th>ADC type</th><th>How it works</th><th>Comparisons for 10 bits</th><th>Character</th></tr></thead>
<tbody>
<tr><td>Flash (parallel)</td><td>2<sup>N</sup> − 1 comparators at the same time</td><td>1 pass, 1023 comparators</td><td>Very fast but costs area and power; suits video and radio</td></tr>
<tr><td>Counting (ramp)</td><td>A DAC counts 0,1,2… until it exceeds Vin</td><td>up to 1023 times</td><td>Simple circuit but slow, and conversion time varies with Vin</td></tr>
<tr><td>SAR</td><td>Binary search, bit by bit</td><td>10 times</td><td>Balances speed, cost and power — hence the standard in microcontrollers</td></tr>
<tr><td>Sigma-delta (Σ-Δ)</td><td>Very fast sampling, then digital filtering</td><td>Not applicable: Σ-Δ does not measure by counting comparisons this way; it averages a great many 1-bit samples</td><td>High resolution, slower; suits precision measurement and audio</td></tr>
</tbody>
</table>
<p>The number of comparisons versus resolution, computed by the program (SAR needs N; counting may need up to 2<sup>N</sup> − 1):</p>
<div class="out">== So lan so sanh cho mot phep chuyen doi ==
  do phan giai   SAR (N lan)   ADC dem len tu 0 (toi da 2^N - 1 lan)
   8 bit           8             255
  10 bit          10            1023
  12 bit          12            4095
  16 bit          16           65535</div>
<h4>Inside the ATmega328P (Arduino UNO)</h4>
<p>The UNO's ADC is exactly a 10-bit SAR (ATmega328P datasheet, chapter "Analog-to-Digital Converter"). A single ADC is shared by the six pins A0–A5 through a "channel selector" (multiplexer). Programming at register level needs just three registers — a reminder: a register is a "wall of switches" at a fixed address that the CPU writes and reads:</p>
<ul>
<li><code>ADMUX</code> — chooses the voltage reference (bit <code>REFS0</code>) and the channel (bits <code>MUX3:0</code>; 0 = A0).</li>
<li><code>ADCSRA</code> — the main switch: <code>ADEN</code> turns the ADC on; write 1 to <code>ADSC</code> to start, the hardware clears it to 0 when done; <code>ADPS2:0</code> picks the clock divider (1,1,1 means divide by 128).</li>
<li><code>ADC</code> (two bytes ADCL + ADCH combined) — holds the 10-bit result.</li>
</ul>
<p>ADC clock = 16 MHz divided by 128 = 125 kHz; the datasheet recommends an ADC clock between 50 and 200 kHz for the full 10-bit accuracy (faster and the accuracy drops gradually). A normal conversion takes 13 ADC clock cycles, i.e. 13/125000 = 104 µs ≈ 9615 samples per second at most — matching what you know, "analogRead takes about 100 µs" (the number computed at the end of <code>03-sar.c</code>, assuming 13 cycles):</p>
<div class="out">== Thoi gian chuyen doi o AVR (gia dinh: xung ADC = 16 MHz / 128, 13 chu ky ADC cho 1 phep doi thuong) ==
  xung ADC = 125000 Hz ; 1 phep doi = 104.0 us ; toi da ~ 9615 mau/giay</div>
<p>As in section 2: one step = Vref/1024 is only the <em>resolution</em>; the real absolute error of the ADC (about ±2 LSB, plus the Vref error) is larger than one step.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — divide by 1023 or 1024?</strong> The datasheet formula is <code>ADC = Vin × 1024 / Vref</code>: there are 1024 equal "cells", each Vref/1024 wide, and code 1023 means "Vin lies in the last cell, from Vref − 1 step up to Vref". IOT102 uses <code>raw × 5.0 / 1023</code> — the result differs by at most one step, fine for a lab, but when you write a conversion function for a product, use 1024 (and convert back as Vin ≈ code × Vref/1024, error within ±1 step). More important: an ADC has <em>quantization</em> — every voltage inside the same cell gives the same number, so the number is never better than half a step.</p></div>

<h3>5. A "weak" signal source: why a large resistance makes the ADC read wrong</h3>
<p>Inside the ADC sits a <strong>sampling capacitor</strong> (sample-and-hold) of around ten picofarads. Before each conversion this capacitor must be charged to the voltage on the input pin <em>in a very short time</em> (a few microseconds). It charges through <em>the signal source's own resistance</em>. If the source has a large internal resistance (for example a divider made of two 1 MΩ resistors "to save power"), the capacitor cannot charge in time and the ADC reads lower than the truth. Everyday picture: filling a small bucket through a hose as thin as a hair in just a few seconds — the bucket does not fill in time.</p>
<p><strong>Reading the <code>tau(us)</code> column.</strong> A capacitor charging through a resistor is like water filling a bucket through a hose: the narrower the hose (large R) or the bigger the bucket (large C), the longer it takes. The RC model gives <code>tau = R × C</code>: the time for the capacitor to cover about 63 % of the remaining gap; to charge nearly fully, the sampling time must be several times tau or more. With C = 14 pF: R = 10 kΩ gives tau = 0.14 µs, so 12 µs is about 86 times tau and the capacitor is fully charged; R = 1 MΩ gives tau = 14 µs, so 12 µs is only 0.86 times tau and the capacitor has not finished charging.</p>
<p>Try it with numbers: <code>04-nguon-tro-khang.c</code> uses a pure RC model with example assumptions — a 14 pF capacitor, 12 µs sampling time, a 2.5 V source (<em>not datasheet values</em>; the datasheet gives the exact figures for the real ADC and advises a low-impedance signal source, around 10 kΩ or less):</p>
<div class="out">== Tu lay mau 14 pF nap 12 us tu nguon 2.5 V qua dien tro nguon R (gia dinh) ==
  R nguon    tau(us)   V tren tu(V)   code doc   sai so (buoc)
     1000      0.014      2.5000        512          0
    10000      0.140      2.5000        512          0
   100000      1.400      2.4995        511         -1
  1000000     14.000      1.4391        294       -218
  10000000    140.000      0.2054         42       -470
  (code ly tuong = 512)</div>
<p>With a source resistance from 1 kΩ to 10 kΩ the ADC reads exactly 512. At 100 kΩ it starts to be 1 step off. At 1 MΩ it is off by 218 steps (reads 294 instead of 512). Cures: (1) use smaller resistors in the divider; (2) put an <strong>op-amp buffer</strong> (voltage follower, section 1) between the source and the ADC — an op-amp has a very large input impedance but a very small output impedance, so it charges the capacitor quickly; (3) add a capacitor of about 100 nF in parallel with the ADC pin as a "reservoir" that the sampling capacitor draws from.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — measuring a battery with a megaohm divider.</strong> Battery-powered devices often use very large resistors to save power, but then the ADC reads wrong and drifts over time. The fix: moderate resistors plus a filter capacitor, or an op-amp buffer, and switch the measuring circuit on only when needed (chapter 7 on power saving).</p></div>

<h3>6. The DAC: going the other way, building a voltage from a number with an R-2R ladder</h3>
<p>A <strong>DAC</strong> (Digital-to-Analog Converter) takes N bits and outputs a proportional voltage: <code>Vout = Vref × code / 2<sup>N</sup></code>. The easiest idea: each bit drives a switch that connects through a resistor either to Vref (bit = 1) or to GND (bit = 0); the high bits use smaller resistors so they contribute more current — a "binary-weighted DAC". The problem: 10 bits need resistors that differ by a factor of 512 yet are all accurate — very hard to manufacture.</p>
<p>The cleverer way is the <strong>R-2R ladder</strong>: only two resistor values, R and 2R, arranged as a "staircase". The layout (4-bit example), read from the output at the MSB (highest bit) down to the LSB (lowest bit):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">MSB node = output Vout</div><div class="lz-nsub">A 2R resistor joins this node to the switch of the top bit (switch to Vref if the bit = 1, to GND if the bit = 0).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">One series resistor R to the next node</div><div class="lz-nsub">From the bit-3 node through R to the bit-2 node; the bit-2 node again has a 2R down to the bit-2 switch.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Repeat for bit 1 and bit 0</div><div class="lz-nsub">Each rung is one series R and one 2R down to that bit's switch.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">End of the ladder: one 2R to GND</div><div class="lz-nsub">The terminating resistor makes the rest of the ladder, seen from any node toward the LSB, exactly 2R.</div></div></div>
</div>
<p>The marvel: at each node, the two branches seen from the node both have resistance 2R, so the voltage is halved at every step — hence the top bit contributes 1/2, the next 1/4, the next 1/8 … exactly the binary weights. The program <code>05-dac-r2r.c</code> <em>does not use a ready-made formula</em>: it reduces node by node with Thevenin's theorem from the real resistor network. <strong>Thevenin in one sentence:</strong> replace a whole resistor network, seen from one node, with a single voltage source and one series resistor. The program merges one rung at a time into the next node, going from LSB up to MSB. The code below is mainly for reading: you do not need to understand every line, just the idea "each rung collapses into one source + one resistor, then moves on to the next rung" (R = 10 kΩ, 2R = 20 kΩ, Vref = 5 V):</p>
<pre><code class="language-c">// Two sources with series resistance joined at one node -&gt; Thevenin equivalent
static void par(double va, double ra, double vb, double rb, double *v, double *r) {
  *v = (va * rb + vb * ra) / (ra + rb);
  *r = ra * rb / (ra + rb);
}
// leg[i]: resistor of bit i (nominally 2R); ser[i]: series resistor node i -&gt; i+1 (nominally R); term: terminating resistor (2R)
double r2r_vout(unsigned code, int bits, double vref, const double *leg, const double *ser, double term) {
  double v, r;
  par(0.0, term, ((code &gt;&gt; 0) &amp; 1) * vref, leg[0], &amp;v, &amp;r);          // node 0 (LSB)
  for (int i = 1; i &lt; bits; i++) {
    double vl = v, rl = r + ser[i - 1];                                // cross one R to node i
    par(vl, rl, ((code &gt;&gt; i) &amp; 1) * vref, leg[i], &amp;v, &amp;r);
  }
  return v;                                                            // voltage at the MSB node
}</code></pre>
<div class="out">== DAC R-2R 4 bit, Vref = 5 V (dien tro ly tuong) ==
  code  nhi phan   Vout(V)   Vref*code/16
     0   0000      0.0000      0.0000
     1   0001      0.3125      0.3125
     2   0010      0.6250      0.6250
     3   0011      0.9375      0.9375
     4   0100      1.2500      1.2500
     5   0101      1.5625      1.5625
     6   0110      1.8750      1.8750
     7   0111      2.1875      2.1875
     8   1000      2.5000      2.5000
     9   1001      2.8125      2.8125
    10   1010      3.1250      3.1250
    11   1011      3.4375      3.4375
    12   1100      3.7500      3.7500
    13   1101      4.0625      4.0625
    14   1110      4.3750      4.3750
    15   1111      4.6875      4.6875</div>
<p>The result matches <code>Vref × code/16</code> line by line — for example code 8 (binary 1000) gives exactly 2.5 V, half of Vref. Notice that the largest code (15) gives 4.6875 V, <em>not</em> 5 V: an N-bit DAC never reaches exactly Vref but stops one step below (Vref × (2<sup>N</sup> − 1)/2<sup>N</sup>). This is also the "small DAC" inside the SAR of section 4: an ADC contains a DAC.</p>
<p><strong>Where do resistor tolerances break a DAC?</strong> The most dangerous transition is across the top bit (code 127 ⇒ 128 on an 8-bit DAC): the MSB turns on while many low bits turn off at the same time. The program computes this step with the MSB branch off-value:</p>
<div class="out">== DAC 8 bit: buoc 127 -&gt; 128 (chuyen qua MSB), 1 LSB ly tuong = 0.01953 V ==
  dien tro dung 0%:  buoc = 0.01953 V = 1.000 LSB
  nhanh MSB lech +1%: buoc = -0.00525 V = -0.269 LSB
  nhanh MSB lech +2%: buoc = -0.02978 V = -1.525 LSB
  nhanh MSB lech +5%: buoc = -0.10194 V = -5.220 LSB</div>
<p>The ideal step must be exactly +1 LSB (the smallest step). An MSB branch off by just 1% turns this step into −0.269 LSB: the code goes up but the voltage goes <em>down</em> (loss of monotonicity). At 8 bits, 1% resistors are not enough; real DACs use laser-trimmed resistors or other designs. This connects back to the SAR ADC: a poor internal DAC makes the ADC wrong at the big transitions too.</p>
<p>A note on microcontrollers: the UNO has <em>no real DAC</em>. <code>analogWrite</code> (IOT102 lesson 5.1) uses PWM — switching quickly and then RC-filtering to get the average voltage; some early ESP32 chips do have a true 8-bit DAC. Both are explored in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">lesson 8.4</a>, and ADC details (Vref, Nyquist, the ESP32 ADC) in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking analogWrite outputs a steady voltage.</strong> On the UNO, <code>analogWrite(9, 128)</code> outputs a 0/5 V square wave with 50% width, not a steady 2.5 V. A multimeter shows about 2.5 V because it "averages", but if you feed it into a circuit that needs a true voltage (such as an op-amp reference) you must RC-filter it as in lesson 8.4.</p></div>

<h3>7. Inside the chip and the firmware: pure functions, 32-bit casts and overflow</h3>
<p>Professional firmware separates the conversion logic into pure functions (touching no registers) so they can be tested on a computer. The block <code>conv</code> below has three functions: convert an ADC code to mV, convert a code to temperature for an LM35 behind an amplifier, and an integer SAR. The same block is in <code>06-fw-logic.c</code> (runs on a computer) and in the Wokwi sketch (runs on the "UNO"):</p>
<pre><code class="language-c">// raw (0..1023) -&gt; millivolts, from the datasheet ADC = Vin*1024/Vref =&gt; Vin = raw*Vref/1024
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv) / 1024u);
}
// LM35 (10 mV per degree C) behind an amplifier of gain "gain"; returns temperature in 0.1 C units.
// 10 mV/C means 1 mV at the sensor = 0.1 C, so dC = (mV at the ADC pin)/gain, rounded.
int16_t lm35_dC(uint16_t raw, uint16_t vref_mv, uint8_t gain) {
  uint32_t num = (uint32_t)raw * vref_mv;
  uint32_t den = 1024u * gain;
  return (int16_t)((2u * num + den) / (2u * den));
}
// Integer SAR: compare vin with the trial voltage code*vref/2^bits, no floating point.
uint16_t sar_int(uint16_t vin_mv, uint16_t vref_mv, uint8_t bits) {
  uint16_t code = 0;
  for (int b = bits - 1; b &gt;= 0; b--) {
    uint16_t trial = code | (uint16_t)(1u &lt;&lt; b);
    if ((uint32_t)trial * vref_mv &lt;= ((uint32_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}</code></pre>
<p><strong>Advanced syntax used here, explained on the spot.</strong> <code>uint16_t</code> is a 16-bit unsigned integer (0–65535); <code>uint32_t</code> is 32-bit. <code>(uint32_t)raw * vref_mv</code> is a <em>cast</em>: convert <code>raw</code> to 32 bits <em>before multiplying</em>. The shift <code>1u &lt;&lt; b</code> means "write the number 1 and shift it left b places", i.e. 2<sup>b</sup> (b = 3 ⇒ 8). <code>code | mask</code> turns on the bits in the mask; <code>x &amp; mask</code> keeps only those bits.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — int is only 16 bits on AVR.</strong> On the ATmega328P, <code>int</code> is 16 bits wide, so <code>raw * 5000</code> with raw = 1023 is 5,115,000 — far beyond 65535 and silently cut into garbage. Your computer (32-bit int) computes it correctly, so this bug only shows on a real board. That is why the functions above cast to <code>uint32_t</code> before multiplying, and are tested on the computer over all 1024 raw values:</p></div>
<div class="out">== Kiem thu ham thuan (chay tren may tinh) ==
  adc_to_mv: raw 0 -&gt; 0 mV ; 512 -&gt; 2500 mV ; 1023 -&gt; 4995 mV
  lm35_dC: raw 563, Vref 5000 mV, gain 11 -&gt; 250 (0,1 do C)
  lm35_dC: raw 51,  Vref 5000 mV, gain 1  -&gt; 249 (0,1 do C)
  quet 1024 gia tri raw: raw -&gt; mV -&gt; sar_int lech toi da 1 buoc (do lam tron mV)
  sar_int so voi mv*1024/5000 tren 5000 muc: sai = 0
KET QUA: TAT CA DAT (0 loi)</div>
<p>The tests also cover the edge cases (raw = 0 and 1023). The line "lm35_dC raw 563 → 250" means 25.0 °C, matching the calculation in section 2. The last line "differs by at most 1 step" appears because converting a code to mV (rounding down) and back is exactly what quantization is — not a bug.</p>

<h3>8. A true story: Ariane 5 and a type conversion without a range check</h3>
<p>On 4 June 1996, the maiden flight of the Ariane 5 rocket (flight 501) destroyed itself less than a minute after lift-off. The report of the inquiry board (published by the European Space Agency, ESA) pinpointed a software cause: in the inertial navigation system, a 64-bit floating-point value was converted into a 16-bit signed integer; the value was too large and caused an <em>overflow</em>, the navigation system shut down and garbage data sent the rocket off course.</p>
<p>Directly relevant to this lesson: every place where you <em>convert a continuous (or wide-ranging) quantity into a finite number of bits</em> must decide <strong>"what do we do when out of range"</strong>. The SAR algorithm handles this properly: Vin = 5.2 V still gives code 1023 (saturation), never an overflow (result above: "5.2 V → 1023; −0.3 V → 0") — but that is the behaviour of the calculation, not something the physical pin can withstand; outside −0.5…VCC + 0.5 V you need a series resistor, a clamp diode or a divider. Your code should do the same: clamp or report an error, not let the value leak into later calculations like the "45.43 °C" example in section 2. <strong>How to prevent it:</strong> check input ranges, test at the edges, use types wide enough, and treat a saturated output as a sign of "measured out of range" rather than good data.</p>

<h3>🔌 Try it in a simulator</h3>
<p>Two parts: an analog circuit on Falstad (no login needed) and firmware on Wokwi (a new project runs without login).</p>
<p><strong>A. Op-amp amplifier and Schmitt on Falstad:</strong> open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. In the <em>Circuits</em> menu look for the group named something like "Op-Amps" (the name may differ by version) and pick a non-inverting amplifier circuit, then edit by hovering over a resistor, right-click, Edit. If you want to build from scratch (the add-component menu usually has a "Active Components" group for the op-amp and "Inputs and Sources" for the source; names may differ by version), wire it as in this table:</p>
<table>
<thead><tr><th>Component</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead>
<tbody>
<tr><td>0.25 V DC voltage source</td><td>+</td><td>⇒</td><td>V+ of the op-amp</td></tr>
<tr><td>Op-amp</td><td>Vout</td><td>⇒</td><td>top of Rf (10 kΩ) and the probe point</td></tr>
<tr><td>Rf = 10 kΩ</td><td>bottom end</td><td>⇒</td><td>V− of the op-amp</td></tr>
<tr><td>Rg = 1 kΩ</td><td>top end</td><td>⇒</td><td>V− (same node as Rf)</td></tr>
<tr><td>Rg and the DC source</td><td>other end / −</td><td>⇒</td><td>GND</td></tr>
</tbody>
</table>
<p><strong>You will see:</strong> hovering over the output wire, Falstad shows a voltage of about 2.75 V (11 × 0.25 V); change Rf to 20 kΩ and the output becomes 5.25 V (21 × 0.25 V). If the op-amp's Edit box has a maximum-output setting, set it below 5 V to see the output get clamped — that is the saturation of sections 1–2. Also try the Schmitt circuit available in the menu (search for "Schmitt") and sweep a triangle-wave source to see the two different thresholds.</p>
<p><strong>B. Reading the ADC through registers on Wokwi:</strong> open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add a <em>Potentiometer</em> and wire it:</p>
<table>
<thead><tr><th>Component · pin</th><th>⇒</th><th>Arduino UNO pin</th></tr></thead>
<tbody>
<tr><td>Potentiometer · VCC</td><td>⇒</td><td>5V</td></tr>
<tr><td>Potentiometer · SIG (middle pin)</td><td>⇒</td><td>A0</td></tr>
<tr><td>Potentiometer · GND</td><td>⇒</td><td>GND</td></tr>
</tbody>
</table>
<p>Paste this sketch into <code>sketch.ino</code> (the <code>conv</code> block is identical to the functions tested in section 7):</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;
// raw (0..1023) -&gt; millivolts, from the datasheet ADC = Vin*1024/Vref =&gt; Vin = raw*Vref/1024
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv) / 1024u);
}
// LM35 (10 mV per degree C) behind an amplifier of gain "gain"; returns temperature in 0.1 C units.
// 10 mV/C means 1 mV at the sensor = 0.1 C, so dC = (mV at the ADC pin)/gain, rounded.
int16_t lm35_dC(uint16_t raw, uint16_t vref_mv, uint8_t gain) {
  uint32_t num = (uint32_t)raw * vref_mv;
  uint32_t den = 1024u * gain;
  return (int16_t)((2u * num + den) / (2u * den));
}
// Integer SAR: compare vin with the trial voltage code*vref/2^bits, no floating point.
uint16_t sar_int(uint16_t vin_mv, uint16_t vref_mv, uint8_t bits) {
  uint16_t code = 0;
  for (int b = bits - 1; b &gt;= 0; b--) {
    uint16_t trial = code | (uint16_t)(1u &lt;&lt; b);
    if ((uint32_t)trial * vref_mv &lt;= ((uint32_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}

// Read the ADC at register level (ATmega328P): pick channel, start, wait for ADSC to clear, read ADC
uint16_t adc_read(uint8_t ch) {
  ADMUX = (1 &lt;&lt; REFS0) | (ch &amp; 0x0F);   // Vref = AVcc (5 V), channel ch (0 = A0)
  ADCSRA |= (1 &lt;&lt; ADSC);                // start a conversion
  while (ADCSRA &amp; (1 &lt;&lt; ADSC)) { }      // hardware clears this bit when done (~104 us)
  return ADC;                           // ADCL + ADCH combined into a 10-bit value
}

void setup() {
  Serial.begin(115200);
  ADCSRA = (1 &lt;&lt; ADEN) | (1 &lt;&lt; ADPS2) | (1 &lt;&lt; ADPS1) | (1 &lt;&lt; ADPS0);  // enable ADC, clock divide by 128 =&gt; 125 kHz
}

void loop() {
  uint16_t raw = adc_read(0);
  uint16_t mv = adc_to_mv(raw, 5000);
  uint16_t sar = sar_int(mv, 5000, 10);
  Serial.print("raw="); Serial.print(raw);
  Serial.print("  mV="); Serial.print(mv);
  Serial.print("  sar="); Serial.print(sar);
  Serial.print("  nhiet(x0.1C, gain 1)="); Serial.println(lm35_dC(raw, 5000, 1));
  delay(500);
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is identical to <code>06-fw-logic.c</code> above.)</p>
<p><strong>You will see</strong> (a description of the expected result, not output that was run): the Serial Monitor prints one line every half second with <code>raw</code>, <code>mV</code>, <code>sar</code>. Turn the knob fully to GND and <code>raw</code> is near 0; in the middle near 512 (about 2500 mV); fully to 5V near 1023. The <code>sar</code> column equals <code>raw</code> or is exactly 1 lower — because <code>mV</code> is rounded down. The value after the word "nhiet" only means something if you really wire an LM35; with a potentiometer treat it as a sample calculation.</p>
<p>If you follow the school lab: build the analog circuit with a potentiometer and A0 on <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> (needs a free Autodesk account, not covered here) and compare the <code>analogRead</code> numbers with the table in section 4.</p>

<h3>Run it step by step (no hardware needed)</h3>
<p>You need a C compiler (Mac: <code>cc</code> is there once the command-line tools are installed; Windows: use MinGW/WSL). Type each command, standing in the course root folder:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-3-6-op-amp-adc/01-opamp chay/emb-3-6-op-amp-adc/01-opamp.c -lm
./chay/emb-3-6-op-amp-adc/01-opamp
cc -std=c11 -Wall -O2 -o chay/emb-3-6-op-amp-adc/03-sar chay/emb-3-6-op-amp-adc/03-sar.c -lm
./chay/emb-3-6-op-amp-adc/03-sar | head -12</code></pre>
<p>Do the same with <code>02-comparator.c</code>, <code>04-nguon-tro-khang.c</code>, <code>05-dac-r2r.c</code>, <code>06-fw-logic.c</code>. You will see exactly the tables above (the noise generator is a fixed pseudo-random one, so results repeat identically).</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Analog front-end schematic review.</strong> The hardware engineer checks: does the op-amp's input range cover the signal (input common-mode range — the input voltage span over which the op-amp still works correctly), where does the output saturate (output swing — the output voltage span it can actually reach, usually not quite the supply rails), the DC offset (offset — the output is not 0 even when both inputs are equal), bandwidth, noise; then computes the total error including resistor error and the ADC reference error.</li>
<li><strong>Reading the ADC datasheet.</strong> Look for resolution, linearity errors (INL/DNL — how far the real ADC deviates from the ideal line: INL is the accumulated deviation, DNL is the deviation of each single step), sampling time, recommended source impedance; two independent engineers often re-check the same calculation.</li>
<li><strong>Firmware testing.</strong> Unit conversion functions (like <code>lm35_dC</code>) are written pure so a unit-test suite can run them on a computer with edge values (0, 1, 1023, out of range). Teams that apply the MISRA C standard are typically pushed to pay attention to casts and integer arithmetic — exactly the overflow bugs of sections 7–8.</li>
<li><strong>Real bench measurement.</strong> Compare the ADC value with an accurate multimeter at a few points, record calibration coefficients (lesson 8.3), and test at high and low temperature.</li>
</ul>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why can you treat V+ = V− in an op-amp with negative feedback?"</strong> Answer: the open-loop gain A is so large that a tiny input difference already produces a big output; negative feedback adjusts the output until that difference ≈ Vout/A ≈ 0. Hence G = 1 + Rf/Rg depends only on resistors.</li>
<li><strong>"How many comparisons does a 10-bit SAR ADC need, and why does analogRead take about 100 µs?"</strong> Answer: 10 (a binary search bit by bit); 13 ADC cycles at 125 kHz = 104 µs including sampling, the 10 rounds and some overhead.</li>
<li><strong>"A high-impedance sensor reads wrong or drifts — how do you handle it?"</strong> Answer: the sampling capacitor cannot charge through the source resistance; lower the resistance, add a capacitor, or buffer with an op-amp follower.</li>
<li><strong>"Why use a Schmitt trigger?"</strong> Answer: the hysteresis loop prevents jitter around the threshold when the signal is noisy or changing slowly.</li>
</ul>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>CMOS logic gates in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a>: a comparator output needs a clear "logic level"; for 5 V/3.3 V logic levels see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>.</li>
<li>Digital filtering to smooth ADC results: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">lesson 8.2</a>; IOT102 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">lesson 5.4</a> does a simple version.</li>
<li>Binary, bits, integer types: <a href="/courses/computer-organization-and-architecture">CEA201</a> and <a href="/courses/programming-fundamentals">PRF192</a>.</li>
<li>After this chapter: the chapter 3 lab in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-7-lab">lesson 3.7</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-opamp.c</code>. Change Rf in the program so that G = 5 and run again; find the highest temperature measurable before saturation (hint: 5 V / (0.01 V/°C × 5)).</li>
<li>Run <code>03-sar.c</code> with Vin = 1.2 V (edit the number in <code>main</code>); before running, predict whether bit 9 and bit 8 are 0 or 1.</li>
<li>In <code>04-nguon-tro-khang.c</code>, change the sampling time T from 12 µs to 24 µs; find the largest source resistance that still gives an error under 2 steps.</li>
<li>Build the non-inverting amplifier on Falstad, set Rf = 10 kΩ, Rg = 1 kΩ, input 0.25 V, and measure the output.</li>
</ol>
<p><strong>Done when:</strong> program 01 prints "BAO HOA" at exactly the temperature you predicted; program 03 prints the code you computed by hand; Falstad shows an output of about 2.75 V.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Op-amp (operational amplifier)</span><span class="v">a chip with two inputs and one output that multiplies the input difference by a very large gain</span></div>
<div class="kv"><span class="k">Negative feedback</span><span class="v">feeding a fraction of the output back to the inverting pin so it balances itself</span></div>
<div class="kv"><span class="k">Saturation</span><span class="v">the output is clamped at the supply level and cannot grow further</span></div>
<div class="kv"><span class="k">Comparator</span><span class="v">an op-amp without feedback: the output has only two levels</span></div>
<div class="kv"><span class="k">Schmitt trigger (hysteresis circuit)</span><span class="v">a comparator with two thresholds, preventing jitter from noise</span></div>
<div class="kv"><span class="k">ADC (analog-to-digital converter)</span><span class="v">turns a voltage into an N-bit number</span></div>
<div class="kv"><span class="k">SAR (successive approximation)</span><span class="v">an ADC that binary-searches bit by bit; N bits need N comparisons</span></div>
<div class="kv"><span class="k">DAC (digital-to-analog converter)</span><span class="v">turns an N-bit number into a voltage; an R-2R ladder needs only two resistor values</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An op-amp with negative feedback adjusts itself so that V+ ≈ V−, so the gain is set by resistors alone: non-inverting G = 1 + Rf/Rg, inverting G = −Rf/Rin.</li>
<li>Amplifying a sensor improves resolution but narrows the measuring range; going out of range saturates the output and gives a wrong number that looks perfectly reasonable.</li>
<li>Without feedback the op-amp is a comparator; adding positive feedback (Schmitt) gives a hysteresis loop that ends noise-induced jitter.</li>
<li>The UNO's SAR ADC binary-searches bit by bit: 10 bits = 10 comparisons, one conversion ≈ 104 µs at a 125 kHz ADC clock.</li>
<li>A source with large resistance cannot charge the sampling capacitor in time; fix it with smaller resistors, a capacitor, or an op-amp buffer.</li>
<li>An R-2R DAC builds a voltage from a number; every number-type conversion needs a range check (the Ariane 5 lesson), and remember <code>int</code> on AVR is only 16 bits.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet</span><span class="lc-sub">The ADC chapter: ADMUX/ADCSRA registers, conversion time, the 1024 formula, and the absolute maximum ratings in section 28.1.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Build op-amps, Schmitt triggers and R-2R ladders and watch the voltages move in your browser.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Run the register-level ADC sketch with a potentiometer, no login needed.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">The divider is the foundation of op-amp feedback and of every resistive sensor circuit.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 inquiry board report</span><span class="lc-sub">The official source on the 1996 data-conversion overflow.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Op-amp và bộ chuyển đổi</span>
<h2>Op-amp (mạch khuếch đại thuật toán) khuếch đại và so sánh điện áp nhờ hồi tiếp, ADC xấp xỉ liên tiếp biến điện áp thành con số chỉ bằng 10 phép so sánh, DAC làm ngược lại — ba mảnh ghép này là cây cầu giữa thế giới liên tục và vi điều khiển</h2>
<p class="lead">Thế giới thật không có số 0 và 1: nhiệt độ, ánh sáng, tiếng nói đều là điện áp biến thiên liên tục. Bài này cho bạn thấy ba "người phiên dịch" đứng giữa: op-amp làm tín hiệu yếu đủ lớn và so sánh được hai điện áp, ADC đổi điện áp thành con số bằng cách "cân bằng quả cân nhị phân", DAC đổi con số ngược lại thành điện áp. Bạn sẽ chạy thật từng bước (có số liệu đo bằng chương trình), hiểu vì sao <code>analogRead</code> trên UNO mất khoảng 104 µs, và biết vì sao cảm biến trở kháng cao đọc sai.</p>

<h3>0. Vì sao cần: vi điều khiển chỉ hiểu con số, còn cảm biến chỉ nói bằng điện áp</h3>
<p><strong>Liên tưởng đời thường.</strong> Hãy nghĩ tới một cuộc gặp giữa người Việt và người nước ngoài. Cần <em>người phiên dịch</em> (ADC) dịch lời của họ sang tiếng bạn hiểu, cần <em>người phiên dịch ngược</em> (DAC) dịch lời bạn sang tiếng họ, và đôi khi cần <em>micro</em> (op-amp) vì họ nói quá nhỏ, bạn không nghe nổi. Vi điều khiển là "người chỉ nghe tiếng số"; cảm biến là "người nói thì thầm bằng điện áp".</p>
<p>Ôn nhanh để bài này tự đủ: <strong>điện áp</strong> (volt, V) là "chênh lệch độ cao mực nước" giữa hai điểm; điện áp càng lớn càng "đẩy" mạnh. <strong>Bit</strong> là một chữ số 0 hoặc 1; <em>N</em> bit ghép lại cho 2<sup>N</sup> giá trị khác nhau (10 bit cho 1024 giá trị, từ 0 đến 1023). <strong>Tương tự (analog)</strong> là đại lượng đổi liên tục, <strong>số (digital)</strong> là đại lượng chỉ có các bậc rời rạc.</p>
<p>Nơi bạn đã chạm vào chuyện này mà chưa gọi tên:</p>
<ul>
<li><strong>Lab IOT102 với LM35:</strong> bài 6.4 nói ở 27 °C cảm biến ra 0,27 V, <code>analogRead</code> trả về khoảng 55, và một bước ADC ứng với khoảng 0,49 °C. Con số 0,49 °C đó là "sàn" của cả hệ — bài này chỉ cách hạ sàn xuống bằng op-amp.</li>
<li><strong>Đồ án nhóm:</strong> cảm biến ánh sáng (quang trở) hay núm xoay trả về một con số dao động. Sau bài này bạn biết dao động đến từ đâu: lượng tử hoá, nhiễu, và đôi khi do nguồn tín hiệu "yếu" (mục 5).</li>
<li><strong>Mọi thiết bị có micro hay loa:</strong> micro cho ra điện áp rất nhỏ, op-amp khuếch đại, ADC số hoá; ngược lại, loa nhận điện áp do DAC tạo ra.</li>
</ul>
<p>↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">Đã học ở IOT102 bài 5.1</a> (<code>analogRead</code>, 10 bit, 0–1023) và <a href="/courses/internet-of-things/learn?lessonSlug=iot102-lm35">bài 6.4</a> (LM35): ở đó bạn <em>gọi hàm</em>. Bài này mở nắp chip: <em>trong ADC xảy ra gì, mất bao lâu, sai ở đâu</em>.</p>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thứ ở đây chạy trên máy tính và trong mô phỏng (Falstad, Wokwi) nên không nguy hiểm. Nếu sau này có kit: cấp nguồn op-amp đúng chiều và đúng mức điện áp ghi trong datasheet (cấp ngược có thể làm hỏng chip); không đưa điện áp ngoài thang vào chân ADC (UNO: không quá VCC + 0,5 V, không dưới −0,5 V — xem mục 28.1 datasheet); không bao giờ đo hay nối điện lưới 220 V vào mạch này — đo mạch lưới chỉ khi có người có chuyên môn hướng dẫn, dùng module cách ly.</p></div>

<h3>1. Op-amp: một chiếc "cân" tự điều chỉnh với hai quy tắc vàng</h3>
<p>Op-amp (operational amplifier — mạch khuếch đại thuật toán) là một chip nhỏ có hai chân vào và một chân ra, ngoài hai chân nguồn. Hai chân vào là <strong>V+</strong> (đầu vào không đảo) và <strong>V−</strong> (đầu vào đảo). Việc của nó chỉ có một: nhân hiệu hai chân vào với một số <em>cực lớn</em> A (độ lợi vòng hở — open-loop gain, cỡ vài chục nghìn lần trở lên ở tần số thấp):</p>
<p><code>Vout = A × (V+ − V−)</code>, nhưng không bao giờ vượt khỏi hai mức nguồn cấp (gọi là "bão hoà" — saturation).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">V+ (đầu vào không đảo)</span><span class="lz-v">V+ lớn hơn V− ⇒ ngõ ra bị đẩy lên cao (sát nguồn dương)</span></div>
<div class="lz-layer"><span class="lz-k">V− (đầu vào đảo)</span><span class="lz-v">V− lớn hơn V+ ⇒ ngõ ra bị đẩy xuống thấp (sát nguồn âm hoặc GND)</span></div>
<div class="lz-layer"><span class="lz-k">Vout (ngõ ra)</span><span class="lz-v">= A × (V+ − V−), bị chặn giữa hai mức nguồn</span></div>
<div class="lz-layer"><span class="lz-k">Hai chân nguồn</span><span class="lz-v">cấp điện cho chip và quy định "trần/sàn" của ngõ ra</span></div>
</div>
<p>Vì A cực lớn, chỉ cần V+ hơn V− một chút xíu (vài chục micro-volt), ngõ ra đã chạm trần hoặc sàn. Như vậy op-amp để trơ (không hồi tiếp) chỉ biết nói "bên nào cao hơn" — đó chính là <strong>bộ so sánh</strong> ở mục 3. Muốn làm khuếch đại có độ lợi chính xác, ta phải <strong>hồi tiếp âm</strong>: lấy một phần ngõ ra đưa ngược về chân V−.</p>
<p><strong>Liên tưởng.</strong> Bạn giữ một chiếc cân đĩa thăng bằng bằng tay: thấy bên trái nặng hơn, bạn đẩy bên phải xuống; thấy lệch ngược lại, bạn đẩy ngược lại — cho tới khi kim đứng giữa. Op-amp có hồi tiếp âm cũng vậy: nó điều chỉnh ngõ ra liên tục cho tới khi hai chân vào <em>bằng nhau</em>. Từ đó rút ra hai quy tắc vàng cho op-amp <em>lý tưởng</em> có hồi tiếp âm:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Quy tắc 1 — V+ = V− ("ngắn mạch ảo")</span><span class="v">ngõ ra tự chỉnh để hiệu hai chân vào ≈ 0 (thực ra bằng Vout/A, rất nhỏ)</span></div>
<div class="kv"><span class="k">Quy tắc 2 — hai chân vào không hút dòng</span><span class="v">trở kháng vào rất lớn, dòng đi vào chân V+ và V− coi như 0</span></div>
</div>
<p><strong>Dẫn ra công thức khuếch đại không đảo.</strong> Đưa tín hiệu Vin vào V+. Từ ngõ ra, nối điện trở Rf xuống chân V−, và từ chân V− nối điện trở Rg xuống GND. Hai điện trở này là một <em>cầu chia áp</em> (đã học ở bài 1.3): V− = Vout × Rg/(Rg + Rf). Theo quy tắc 1, V− = V+ = Vin. Suy ra:</p>
<p><code>Vin = Vout × Rg/(Rg + Rf)</code> ⇒ <code>G = Vout/Vin = 1 + Rf/Rg</code></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Vin vào V+</span><span class="lz-d">Tín hiệu cảm biến đi thẳng vào chân không đảo, không bị hút dòng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ngõ ra dâng lên</span><span class="lz-d">V+ lớn hơn V− nên Vout tăng, nhân với A cực lớn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chia áp Rf–Rg đưa về V−</span><span class="lz-d">Một phần Vout (Rg/(Rg+Rf)) quay lại chân V−, kéo V− lên theo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cân bằng: V− = V+</span><span class="lz-d">Vout dừng ở đúng giá trị làm V− bằng Vin ⇒ Vout = Vin × (1 + Rf/Rg).</span></div>
</div>
<p>Cấu hình <strong>đảo</strong> (tín hiệu vào qua Rin tới chân V−, chân V+ nối GND) cho G = −Rf/Rin: ngõ ra đảo dấu. Cấu hình <strong>đệm</strong> (voltage follower — bộ lặp điện áp): nối thẳng Vout vào V−, G = 1; nghe vô lý nhưng cực hữu ích ở mục 5 vì nó biến nguồn "yếu" thành nguồn "khoẻ".</p>
<p>Chương trình <code>01-opamp.c</code> tính phần này. Khối mã chính (hàm thuần, chạy được cả trên máy tính lẫn firmware):</p>
<pre><code class="language-c">// Op-amp lý tưởng, cấu hình KHÔNG đảo: G = 1 + Rf/Rg
double gain_noninv(double rf, double rg) { return 1.0 + rf / rg; }
// Cấu hình ĐẢO: G = -Rf/Rin
double gain_inv(double rf, double rin) { return -rf / rin; }
// Op-amp THẬT có độ lợi hở A hữu hạn: G = A / (1 + A*beta), beta = Rg/(Rg+Rf)
double closed_loop(double a_open, double rf, double rg) {
  double beta = rg / (rg + rf);
  return a_open / (1.0 + a_open * beta);
}</code></pre>
<p>Chạy và xem kết quả (hai phần đầu):</p>
<div class="out">== 1. He so khuech dai tu dien tro (op-amp ly tuong) ==
   Rf(ohm)   Rg(ohm)   G khong dao = 1+Rf/Rg
     10000      1000     11.0
     20000      1000     21.0
      1000      1000      2.0
    100000      1000    101.0
  Dao: Rf=10000, Rin=1000 -&gt; G = -10.0 ; Rf=Rin -&gt; G = -1.0

== 2. Do loi hop huu han A: G thuc = A/(1+A*beta), Rf=10k, Rg=1k (ly tuong 11) ==
  A=      10  G thuc=  5.2381  Vout=1.3095 V  V+ - V- = 0.130952 V
  A=     100  G thuc=  9.9099  Vout=2.4775 V  V+ - V- = 0.024775 V
  A=    1000  G thuc= 10.8803  Vout=2.7201 V  V+ - V- = 0.002720 V
  A=  100000  G thuc= 10.9988  Vout=2.7497 V  V+ - V- = 0.000027 V</div>
<p>Đọc kết quả. Phần 1: Rf = 10 kΩ, Rg = 1 kΩ cho G = 11 đúng như công thức. Phần 2 cho thấy <strong>op-amp thật không lý tưởng</strong>: nếu độ lợi hở A chỉ là 100, G thật chỉ còn khoảng 9,9 thay vì 11; hiệu hai chân vào cũng không bằng 0 mà là Vout/A (24,8 mV). Khi A = 100000, G thật ≈ 10,9988 và hiệu hai chân vào chỉ cỡ 27 µV — "ngắn mạch ảo" lúc đó đúng đến mức bạn không cần nghĩ. Đó là lý do hai quy tắc vàng dùng được: A lớn hơn nhiều so với G.</p>
<p><strong>Nếu… thì sao?</strong> (1) Nếu bạn bỏ dây hồi tiếp (Rf không nối về V−) thì không còn chuyện cân bằng: ngõ ra lập tức bão hoà lên trần hoặc xuống sàn, tức thành bộ so sánh. (2) Nếu nối hồi tiếp vào chân V+ thay vì V− (hồi tiếp <em>dương</em>), ngõ ra càng lệch càng bị đẩy lệch thêm và "dính" ở một đầu: đó là cách làm Schmitt trigger (mục 3), không phải khuếch đại. (3) Nếu ngõ ra cần vượt mức nguồn cấp thì không thể — op-amp không tạo ra năng lượng, nó chỉ điều khiển nguồn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng op-amp "nhân lên" đến vô hạn.</strong> Ngõ ra không bao giờ vượt nguồn cấp, và op-amp thông dụng chạy nguồn đơn còn <em>không chạm hẳn</em> tới GND hay VCC (datasheet ghi rõ ngõ ra cách mức nguồn bao nhiêu, gọi là "output swing"). Khi dùng nguồn 5 V hay 3,3 V, chọn loại <strong>rail-to-rail</strong> (ngõ ra, và có khi cả ngõ vào, chạm sát hai mức nguồn) và <em>đọc datasheet</em> trước khi tin G = 11 cho mọi mức tín hiệu.</p></div>

<h3>2. Khuếch đại tín hiệu cảm biến: kéo "sàn" độ phân giải xuống</h3>
<p><strong>Tình huống thật.</strong> Đồ án nhóm đo nhiệt độ phòng bằng LM35 (10 mV mỗi °C). Cảm biến chỉ ra 0,25 V ở 25 °C, nhưng ADC của UNO trải 10 bit trên cả dải 0–5 V: mỗi bước 5/1024 V ≈ 4,88 mV ≈ 0,49 °C. Dải 0–0,5 V của cảm biến chỉ dùng khoảng một phần mười thang ADC — phần còn lại bỏ phí. Khuếch đại 11 lần (Rf = 10 kΩ, Rg = 1 kΩ) làm 25 °C thành 2,75 V và mỗi bước ADC chỉ còn khoảng 0,044 °C. Phần 3 của chương trình tính đúng điều này (giả định ADC 10 bit, Vref = 5 V, ngõ ra op-amp chặn ở 0–5 V):</p>
<div class="out">== 3. LM35 (10 mV/do C) vao ADC 10 bit, Vref=5 V: khong khuech dai vs khuech dai x11 (ngo ra bao hoa o 0..5 V - gia dinh) ==
  1 buoc ADC = 0.0049 V ; khong khuech dai: 0.488 do C/buoc ; x11: 0.0444 do C/buoc
  T(C)  Vcamb(V)  raw(x1)  doc(x1)   Vkd(V)  raw(x11)  doc(x11)
     0    0.000        0     0.24    0.000         0      0.02
    10    0.100       20    10.01    1.100       225     10.01
    25    0.250       51    25.15    2.750       563     25.01
    40    0.400       81    39.79    4.400       901     40.02
    45    0.450       92    45.17    4.950      1013     44.99
    50    0.500      102    50.05    5.000      1023     45.43   &lt;- BAO HOA
    60    0.600      122    59.81    5.000      1023     45.43   &lt;- BAO HOA</div>
<p>Hai điều cần đọc kỹ. <strong>Được:</strong> độ phân giải tốt lên 11 lần (0,488 → 0,0444 °C mỗi bước); ở 25 °C, giá trị thô là 563 thay vì 51 và nhiệt độ đọc ra 25,01 thay vì 25,15. <strong>Mất:</strong> từ 50 °C, ngõ ra khuếch đại muốn đạt 5,5 V nhưng bị chặn ở 5 V, ADC kẹt ở 1023 và chương trình đọc ra "45,43 °C" — <em>sai nhưng nhìn rất đáng tin</em>. Khuếch đại luôn đổi dải đo lấy độ phân giải: phải chọn G sao cho giá trị lớn nhất cần đo vẫn nằm trong dải ra của op-amp (ví dụ chỉ đo tới 45 °C thì G = 11 vừa khít; muốn tới 100 °C thì G chỉ được cỡ 5).</p>
 <p><strong>Bảng trên là trường hợp lý tưởng:</strong> nó giả định ngõ ra op-amp bão hoà đúng ở 5,000 V. Op-amp phổ thông chạy một nguồn 5 V (kiểu LM358) chỉ ra tới khoảng VCC − 1,5 V ≈ 3,5 V, nên G = 11 sẽ hỏng dải đo từ khoảng 3,5 / 0,11 ≈ 32 °C chứ không phải 45 °C. Phải dùng loại rail-to-rail (MCP6001, MCP6002…) hoặc giảm G.</p>
<p><strong>Độ phân giải không phải độ chính xác.</strong> Bước 0,044 °C chỉ cho biết "thước" chia nhỏ đến đâu. ADC của ATmega328P còn có sai số tuyệt đối cỡ ±2 LSB (INL/DNL, offset, gain), và khi Vref = AVcc thì nguồn dao động làm điện áp tham chiếu dao động theo: sai số Vref cộng thẳng vào kết quả. Độ chính xác thật vì vậy kém hơn độ phân giải nhiều lần. Muốn đo nhiệt chính xác cần Vref ổn định, hiệu chuẩn (bài 8.3) hoặc lấy trung bình nhiều mẫu.</p>
<p>Một con đường khác không cần op-amp: đổi điện áp tham chiếu của ADC xuống 1,1 V (đã gợi ý ở phần "Ngoài giáo trình" của IOT102 bài 6.4). Op-amp vẫn hơn ở chỗ làm được cả những việc sau: cộng/trừ tín hiệu, lọc, đệm, và khuếch đại cảm biến nhỏ cỡ milivolt (như cầu cảm biến lực) mà không đổi Vref.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khuếch đại cả nhiễu.</strong> Op-amp nhân mọi thứ ở chân vào, kể cả nhiễu cảm ứng từ dây dài hay từ động cơ gần đó. G = 11 nhân nhiễu lên 11 lần. Giữ dây tín hiệu ngắn, tách xa dây motor, thêm tụ lọc nhỏ, và lọc số (bài 8.2) khi cần. Ngoài ra, chọn G theo dải đo: phép đo vượt dải sẽ im lặng bão hoà thay vì báo lỗi.</p></div>

<h3>3. So sánh điện áp: op-amp không hồi tiếp và "vòng trễ" chống rung</h3>
<p>Bỏ hồi tiếp, op-amp thành <strong>bộ so sánh</strong> (comparator): ngõ ra chỉ có hai mức — cao nếu V+ &gt; V−, thấp nếu ngược lại. Một chân đặt ngưỡng (ví dụ 2,5 V), chân kia nhận tín hiệu. Ngõ ra là "bit": tín hiệu đã vượt ngưỡng hay chưa. Ví dụ đời thường: bộ điều nhiệt của nồi cơm hay tủ lạnh — nóng quá thì ngắt, lạnh thì đóng.</p>
<p>Chip so sánh chuyên dụng thường nhanh và hợp cho việc này hơn op-amp thường (đọc datasheet từng loại); op-amp thường dùng làm bộ so sánh có thể chậm hoặc cư xử lạ. <strong>Lưu ý:</strong> LM393 có ngõ ra open-collector (cực máng hở): chỉ kéo xuống thấp được, nên cần điện trở kéo lên (pull-up) 4,7–10 kΩ lên 3,3 V hoặc 5 V mới ra được mức cao để nối thẳng vào chân MCU. Vi điều khiển như ATmega328P cũng có sẵn một bộ so sánh tương tự bên trong (Analog Comparator, chân AIN0/AIN1), dùng khi cần "vượt ngưỡng thì báo" mà không tốn một phép đọc ADC.</p>
<p><strong>Vấn đề thật: tín hiệu quanh ngưỡng bị rung.</strong> Giả sử tín hiệu cảm biến đang từ từ tăng qua 2,5 V và có nhiễu ±0,15 V. Ngõ ra bộ so sánh sẽ đảo qua đảo lại nhiều lần quanh điểm giao — giống nút bấm bị "dội" bạn đã gặp ở <a href="/courses/internet-of-things/learn?lessonSlug=iot102-debounce">IOT102 bài 4.4</a>. Cách chữa tương tự: cho bộ so sánh <em>trí nhớ</em> bằng hồi tiếp <strong>dương</strong> — hai ngưỡng khác nhau. Gọi là <strong>Schmitt trigger</strong> (mạch có vòng trễ — hysteresis): chỉ lên cao khi tín hiệu vượt ngưỡng trên, chỉ xuống thấp khi tụt dưới ngưỡng dưới; vùng giữa giữ nguyên trạng thái.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tín hiệu &lt; 2,25 V</span><span class="lz-t">Ngõ ra = THẤP</span><span class="lz-d">Nhiễu nhỏ không đủ làm ngõ ra đổi.</span></div>
<div class="lz-step"><span class="lz-k">Tăng qua 2,75 V</span><span class="lz-t">Ngõ ra nhảy CAO</span><span class="lz-d">Ngưỡng lên cao hơn tâm 2,5 V nên nhiễu nhỏ không kéo xuống lại ngay.</span></div>
<div class="lz-step"><span class="lz-k">Vùng 2,25 – 2,75 V</span><span class="lz-t">Giữ nguyên</span><span class="lz-d">Ngõ ra nhớ trạng thái trước đó, đây là "vòng trễ".</span></div>
<div class="lz-step"><span class="lz-k">Giảm qua 2,25 V</span><span class="lz-t">Ngõ ra nhảy THẤP</span><span class="lz-d">Ngưỡng xuống thấp hơn tâm nên dao động nhỏ không kéo lên lại.</span></div>
</div>
<p>Mạch không đảo: tín hiệu vào chân V+ qua R1, hồi tiếp R2 từ ngõ ra về V+, chân V− nối điện áp chuẩn Vref = 2,5 V (lấy bằng cầu chia áp). Ngưỡng lên = Vref × (1 + R1/R2); ngưỡng xuống = ngưỡng lên − Vcc × R1/R2. Với R1 = 1 kΩ, R2 = 10 kΩ, Vcc = 5 V ta có 2,75 V và 2,25 V: độ rộng vòng trễ = Vcc × R1/R2 = 0,5 V. Muốn trễ rộng hơn: tăng R1 hoặc giảm R2. Chương trình <code>02-comparator.c</code> mô phỏng và đếm số lần ngõ ra đổi mức:</p>
<pre><code class="language-c">typedef struct { double v_up, v_down; int out; } Schmitt;
// Schmitt không đảo: vào chân + qua R1, hồi tiếp R2 từ ngõ ra về chân +, chân - nối Vref.
// Ngưỡng lên (ngõ ra đang thấp)  = Vref*(1+R1/R2)
// Ngưỡng xuống (ngõ ra đang cao) = ngưỡng lên - Vcc*R1/R2
void schmitt_init(Schmitt *s, double vref, double vcc, double r1, double r2) {
  s-&gt;v_up = vref * (1.0 + r1 / r2);
  s-&gt;v_down = s-&gt;v_up - vcc * r1 / r2;
  s-&gt;out = 0;
}
int schmitt_step(Schmitt *s, double vin) {
  if (!s-&gt;out &amp;&amp; vin &gt; s-&gt;v_up) s-&gt;out = 1;
  else if (s-&gt;out &amp;&amp; vin &lt; s-&gt;v_down) s-&gt;out = 0;
  return s-&gt;out;
}</code></pre>
<div class="out">== Schmitt trigger: nguong len = 2.750 V, nguong xuong = 2.250 V, do tre (hysteresis) = 0.500 V ==

== A. Tin hieu doc len 2,0 -&gt; 3,0 V (400 mau) + nhieu +-0,15 V ==
  So lan ngo ra doi muc: nguong don = 31 ; Schmitt = 1

== B. Quet len roi xuong khong nhieu: noi ngo ra doi muc ==
  len : Vin = 2.76 V -&gt; ngo ra 1
  xuong: Vin = 2.24 V -&gt; ngo ra 0</div>
<p>Kết quả: cùng tín hiệu dốc từ 2,0 lên 3,0 V cộng nhiễu ±0,15 V, bộ so sánh ngưỡng đơn đổi mức <strong>31</strong> lần, còn Schmitt chỉ <strong>1</strong> lần. Phần B quét không nhiễu lên rồi xuống: ngõ ra chỉ lên ở 2,76 V (vừa qua 2,75) và xuống ở 2,24 V (vừa qua 2,25) — hai điểm khác nhau, đó chính là vòng trễ. Quy tắc chọn: <em>độ trễ lớn hơn biên độ nhiễu</em> (ở đây trễ 0,5 V so với nhiễu ±0,15 V, tức biên độ đỉnh–đỉnh 0,3 V) nhưng nhỏ hơn mức bạn cần phân biệt.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng ngưỡng đơn cho tín hiệu có nhiễu.</strong> Một cảm biến mức nước, cảm biến ánh sáng bật đèn tự động hay nút bấm cơ khí cho ngõ ra nhấp nháy ở điểm giao. Hậu quả với firmware: ngắt ngoài bị gọi hàng chục lần, relay đóng ngắt liên tục và nhanh hỏng. Thêm vòng trễ bằng phần cứng (Schmitt) hoặc bằng phần mềm (hai ngưỡng như hàm <code>schmitt_step</code> ở trên). Lưu ý nhỏ: trong mạch trên, R1 nối tiếp với nguồn tín hiệu, nên trở kháng ra của nguồn cộng thêm vào R1 và làm lệch ngưỡng.</p></div>

<h3>4. ADC xấp xỉ liên tiếp (SAR): cân bằng quả cân nhị phân, mỗi lần chốt một bit</h3>
<p><strong>Liên tưởng đời thường.</strong> Bạn có một cái cân đĩa và bộ quả cân 512 g, 256 g, 128 g, 64 g … 1 g (mỗi quả nặng gấp đôi quả sau). Cần cân một vật chưa biết. Cách làm nhanh nhất: đặt quả 512 g lên thử — nếu vật <em>nặng hơn</em> thì giữ lại, nếu <em>nhẹ hơn</em> thì bỏ ra. Rồi thử quả 256 g trên nền kết quả đó, và cứ thế xuống quả 1 g. Sau đúng 10 lần thử bạn biết vật nặng bao nhiêu, chính xác tới 1 g. Đó chính là <strong>ADC xấp xỉ liên tiếp</strong> (SAR — Successive Approximation Register): một phép <em>tìm kiếm nhị phân</em> trên con số. "Quả cân" là điện áp thử do một <strong>DAC nhỏ bên trong</strong> tạo ra (mục 6), "cái cân" là một <strong>bộ so sánh</strong> (mục 3).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy mẫu và giữ</span><span class="lz-d">Một công tắc nạp tụ nhỏ bằng điện áp vào, rồi ngắt: tụ "đóng băng" Vin trong lúc đổi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử bit cao nhất</span><span class="lz-d">DAC nội xuất Vref/2 (code 512). Bộ so sánh hỏi: Vin có ≥ mức này?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chốt bit, thử bit kế</span><span class="lz-d">Có thì giữ bit =1, không thì bỏ =0; rồi thêm bit kế (256, 128 …) vào mức thử.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xong sau N vòng</span><span class="lz-d">N bit ⇒ đúng N phép so sánh. Thanh ghi kết quả chứa con số.</span></div>
</div>
<p>Hàm <code>sar_convert</code> trong <code>03-sar.c</code> làm đúng việc đó, có tuỳ chọn in từng bước. Mã (thuần C, dùng được cả trong firmware):</p>
<pre><code class="language-c">// DAC nội tạo điện áp thử = code*vref/2^bits; bộ so sánh trả về vin &gt;= thử.
// Mỗi vòng chốt MỘT bit, từ bit cao nhất (MSB) xuống bit 0.
uint16_t sar_convert(double vin, double vref, int bits, int trace) {
  uint16_t code = 0;
  double levels = (double)(1u &lt;&lt; bits);
  for (int b = bits - 1; b &gt;= 0; b--) {
    uint16_t trial = code | (uint16_t)(1u &lt;&lt; b);
    double v_dac = trial * vref / levels;
    int keep = (vin &gt;= v_dac);              // bộ so sánh
    if (keep) code = trial;
    if (trace)
      printf("  bit %d: thu code=%4u -&gt; V_dac=%.4f V ; Vin %s V_dac -&gt; %s ; code = %4u&#92;n",
             b, trial, v_dac, keep ? "&gt;=" : "&lt; ", keep ? "giu bit =1" : "bo bit =0", code);
  }
  return code;
}</code></pre>
<p>Chạy với Vin = 3,3 V, Vref = 5 V, 10 bit:</p>
<div class="out">== SAR 10 bit, Vref = 5 V, Vin = 3.3 V ==
  bit 9: thu code= 512 -&gt; V_dac=2.5000 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  512
  bit 8: thu code= 768 -&gt; V_dac=3.7500 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  512
  bit 7: thu code= 640 -&gt; V_dac=3.1250 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  640
  bit 6: thu code= 704 -&gt; V_dac=3.4375 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  640
  bit 5: thu code= 672 -&gt; V_dac=3.2812 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  672
  bit 4: thu code= 688 -&gt; V_dac=3.3594 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  672
  bit 3: thu code= 680 -&gt; V_dac=3.3203 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  672
  bit 2: thu code= 676 -&gt; V_dac=3.3008 V ; Vin &lt;  V_dac -&gt; bo bit =0 ; code =  672
  bit 1: thu code= 674 -&gt; V_dac=3.2910 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  674
  bit 0: thu code= 675 -&gt; V_dac=3.2959 V ; Vin &gt;= V_dac -&gt; giu bit =1 ; code =  675
  KET QUA: code = 675 (nhi phan: 1010100011) ; cong thuc floor(Vin/Vref*1024) = 675</div>
<p>Đọc từng dòng. Bit 9: thử 512 ứng với 2,5 V; Vin = 3,3 V lớn hơn nên giữ. Bit 8: thử 768 ứng với 3,75 V; Vin nhỏ hơn nên bỏ. Cứ thế mỗi vòng thu hẹp khoảng chứa Vin đi một nửa; sau 10 vòng ra 675 (nhị phân 1010100011), khớp công thức <code>floor(Vin/Vref × 1024)</code>. Chương trình còn kiểm toàn bộ 5000 mức điện áp 0–4,999 V (bước 1 mV): <strong>0 trường hợp sai</strong> so với công thức.</p>
<div class="out">== Kiem 5000 muc dien ap 0..4,999 V: sai khac cong thuc = 0 / 5000 ==

== Vin ngoai thang do: khong bao gio vuot code toi da ==
  Vin = 5.2 V -&gt; code 1023 ; Vin = -0.3 V -&gt; code 0</div>
<p>Dòng cuối là hành vi của <em>thuật toán SAR trong chương trình</em>: khi Vin vượt Vref, mọi phép thử đều "giữ bit" nên code kẹt ở 1023 (dưới 0 thì kẹt ở 0). Điều này <strong>không</strong> có nghĩa chân thật chịu được điện áp đó: giới hạn tuyệt đối của UNO là −0,5 V…VCC + 0,5 V (mục 0), vì vậy ví dụ chọn 5,2 V (nằm trong giới hạn) chứ không phải 5,7 V. Nếu tín hiệu có thể ra ngoài khoảng −0,5…VCC + 0,5 V, phải thêm điện trở nối tiếp, diode kẹp hoặc mạch chia áp trước chân ADC.</p>
<p><strong>Vì sao dùng SAR?</strong> So sánh với các kiểu ADC khác:</p>
<table>
<thead><tr><th>Kiểu ADC</th><th>Cách làm</th><th>Số phép so sánh cho 10 bit</th><th>Đặc điểm</th></tr></thead>
<tbody>
<tr><td>Flash (song song)</td><td>2<sup>N</sup> − 1 bộ so sánh làm cùng lúc</td><td>1 lượt, 1023 bộ so sánh</td><td>Rất nhanh nhưng tốn diện tích và điện; hợp cho video, sóng vô tuyến</td></tr>
<tr><td>Đếm lên (ramp)</td><td>Một DAC đếm 0,1,2… cho tới khi vượt Vin</td><td>tới 1023 lần</td><td>Mạch đơn giản nhưng chậm, thời gian thay đổi theo Vin</td></tr>
<tr><td>SAR</td><td>Tìm nhị phân từng bit</td><td>10 lần</td><td>Cân bằng tốc độ, giá và điện năng — nên thành chuẩn trong vi điều khiển</td></tr>
<tr><td>Sigma-delta (Σ-Δ)</td><td>Lấy mẫu rất nhanh rồi lọc số</td><td>Không áp dụng: Σ-Δ không đo bằng số lần so sánh theo kiểu này mà lấy trung bình rất nhiều mẫu 1 bit</td><td>Độ phân giải cao, chậm hơn; hợp đo chính xác và âm thanh</td></tr>
</tbody>
</table>
<p>Số lần so sánh theo độ phân giải do chương trình tính (SAR cần N lần; đếm lên có thể cần tới 2<sup>N</sup> − 1):</p>
<div class="out">== So lan so sanh cho mot phep chuyen doi ==
  do phan giai   SAR (N lan)   ADC dem len tu 0 (toi da 2^N - 1 lan)
   8 bit           8             255
  10 bit          10            1023
  12 bit          12            4095
  16 bit          16           65535</div>
<h4>Bên trong ATmega328P (Arduino UNO)</h4>
<p>ADC của UNO chính là một SAR 10 bit (datasheet ATmega328P, chương "Analog-to-Digital Converter"). Một bộ ADC duy nhất dùng chung cho sáu chân A0–A5 qua một "bộ chọn kênh" (multiplexer). Lập trình ở mức thanh ghi chỉ cần ba thanh ghi — nhắc lại: thanh ghi là "bảng công tắc" nằm ở địa chỉ cố định mà CPU ghi/đọc:</p>
<ul>
<li><code>ADMUX</code> — chọn điện áp tham chiếu (bit <code>REFS0</code>) và kênh (bit <code>MUX3:0</code>; 0 = A0).</li>
<li><code>ADCSRA</code> — công tắc chính: <code>ADEN</code> bật ADC; <code>ADSC</code> ghi 1 để bắt đầu, phần cứng tự xoá về 0 khi xong; <code>ADPS2:0</code> chọn hệ số chia xung nhịp (1,1,1 là chia 128).</li>
<li><code>ADC</code> (hai byte ADCL + ADCH ghép lại) — chứa kết quả 10 bit.</li>
</ul>
<p>Xung nhịp ADC = 16 MHz chia 128 = 125 kHz; datasheet khuyến nghị xung ADC trong khoảng 50–200 kHz để đạt đủ 10 bit chính xác (nhanh hơn thì độ chính xác giảm dần). Một phép đổi thông thường mất 13 chu kỳ ADC, tức 13/125000 = 104 µs ≈ 9615 mẫu mỗi giây tối đa — khớp với điều bạn đã biết "analogRead mất cỡ 100 µs" (con số do chương trình tính ở cuối <code>03-sar.c</code>, với giả định 13 chu kỳ):</p>
<div class="out">== Thoi gian chuyen doi o AVR (gia dinh: xung ADC = 16 MHz / 128, 13 chu ky ADC cho 1 phep doi thuong) ==
  xung ADC = 125000 Hz ; 1 phep doi = 104.0 us ; toi da ~ 9615 mau/giay</div>
<p>Nhắc lại như mục 2: 1 bước = Vref/1024 chỉ là <em>độ phân giải</em>; sai số tuyệt đối thật của ADC (cỡ ±2 LSB, cộng sai số Vref) lớn hơn một bước.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia 1023 hay 1024?</strong> Công thức trong datasheet là <code>ADC = Vin × 1024 / Vref</code>: có 1024 "ô" đều nhau, mỗi ô rộng Vref/1024 và code 1023 nghĩa là "Vin trong ô cuối, từ Vref − 1 bước tới Vref". IOT102 dùng <code>raw × 5.0 / 1023</code> — kết quả chỉ lệch tối đa một bước, đủ cho lab, nhưng khi bạn tự viết hàm chuyển đổi cho sản phẩm, hãy dùng 1024 (và đổi ngược: Vin ≈ code × Vref/1024, sai số nằm trong ±1 bước). Điều quan trọng hơn: ADC có <em>lượng tử hoá</em> — mọi điện áp trong cùng một ô cho cùng một con số, nên con số không bao giờ chính xác hơn nửa bước.</p></div>

<h3>5. Nguồn tín hiệu "yếu": vì sao điện trở lớn làm ADC đọc sai</h3>
<p>Bên trong ADC có một <strong>tụ lấy mẫu</strong> (sample-and-hold) cỡ chục picofarad. Trước mỗi phép đổi, tụ này phải được nạp bằng điện áp ở chân vào <em>trong thời gian rất ngắn</em> (vài micro-giây). Nó nạp qua <em>điện trở của chính nguồn tín hiệu</em>. Nếu nguồn có điện trở trong lớn (ví dụ cầu chia áp bằng hai điện trở 1 MΩ để "tiết kiệm điện"), tụ nạp không kịp và ADC đọc thấp hơn thực tế. Liên tưởng: đổ nước vào một cái xô nhỏ bằng ống nhỏ như sợi tóc trong chỉ vài giây — xô không đầy kịp.</p>
<p><strong>Đọc cột <code>tau(us)</code>.</strong> Tụ nạp qua điện trở giống nước chảy vào xô qua ống: ống càng hẹp (R lớn) hoặc xô càng to (C lớn) thì càng lâu. Mô hình RC cho <code>tau = R × C</code>: đó là thời gian để tụ nạp được khoảng 63 % phần còn thiếu; muốn nạp gần đủ, thời gian lấy mẫu phải bằng vài lần tau trở lên. Với C = 14 pF: R = 10 kΩ cho tau = 0,14 µs, nên 12 µs là khoảng 86 lần tau, tụ nạp đầy; R = 1 MΩ cho tau = 14 µs, nên 12 µs chỉ bằng 0,86 lần tau, tụ chưa kịp nạp xong.</p>
<p>Thử bằng số: <code>04-nguon-tro-khang.c</code> dùng mô hình RC thuần với giả định ví dụ — tụ 14 pF, thời gian lấy mẫu 12 µs, nguồn 2,5 V (<em>không phải thông số datasheet</em>; datasheet mới cho giá trị chính xác của ADC thật, và khuyên dùng nguồn tín hiệu trở kháng thấp, cỡ 10 kΩ trở xuống):</p>
<div class="out">== Tu lay mau 14 pF nap 12 us tu nguon 2.5 V qua dien tro nguon R (gia dinh) ==
  R nguon    tau(us)   V tren tu(V)   code doc   sai so (buoc)
     1000      0.014      2.5000        512          0
    10000      0.140      2.5000        512          0
   100000      1.400      2.4995        511         -1
  1000000     14.000      1.4391        294       -218
  10000000    140.000      0.2054         42       -470
  (code ly tuong = 512)</div>
<p>Với R nguồn từ 1 kΩ đến 10 kΩ, ADC đọc đúng 512. Ở 100 kΩ bắt đầu lệch 1 bước. Ở 1 MΩ lệch tới 218 bước (đọc 294 thay vì 512). Cách chữa: (1) dùng điện trở nhỏ hơn trong cầu chia áp; (2) thêm <strong>bộ đệm op-amp</strong> (voltage follower, mục 1) giữa nguồn và ADC — op-amp có trở kháng vào rất lớn nhưng trở kháng ra rất nhỏ nên nạp tụ nhanh; (3) thêm một tụ cỡ 100 nF song song chân ADC để làm "bình chứa điện" cho tụ lấy mẫu rút bớt.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo pin bằng chia áp điện trở megaohm.</strong> Thiết bị chạy pin hay dùng điện trở rất lớn để đỡ hao điện, nhưng đọc ADC sai và trôi theo thời gian. Phép sửa: điện trở vừa phải cộng một tụ lọc, hoặc đệm bằng op-amp, và chỉ bật mạch đo khi cần (chương 7 về tiết kiệm điện).</p></div>

<h3>6. DAC: đi ngược lại, dựng điện áp từ con số bằng thang điện trở R-2R</h3>
<p><strong>DAC</strong> (Digital-to-Analog Converter — bộ đổi số sang tương tự) nhận N bit và xuất ra điện áp tỉ lệ: <code>Vout = Vref × code / 2<sup>N</sup></code>. Cách dễ nghĩ nhất: mỗi bit điều khiển một công tắc nối vào Vref (bit = 1) hoặc GND (bit = 0) qua một điện trở; điện trở của bit cao nhỏ hơn nên đóng góp nhiều dòng hơn — "binary-weighted DAC". Vấn đề: 10 bit cần điện trở chênh nhau 512 lần mà phải chính xác — rất khó chế tạo.</p>
<p>Cách khéo hơn là <strong>thang R-2R</strong>: chỉ dùng hai giá trị điện trở R và 2R, sắp thành một "bậc thang". Sơ đồ (ví dụ 4 bit), đọc từ ngõ ra ở MSB (bit cao nhất) xuống LSB (bit thấp nhất):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nút MSB = ngõ ra Vout</div><div class="lz-nsub">Một điện trở 2R nối nút này với công tắc của bit cao nhất (công tắc nối Vref nếu bit = 1, nối GND nếu bit = 0).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Một điện trở R nối tiếp sang nút kế</div><div class="lz-nsub">Từ nút bit 3 qua R tới nút bit 2; nút bit 2 lại có một 2R xuống công tắc của bit 2.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lặp lại cho bit 1 và bit 0</div><div class="lz-nsub">Mỗi bậc gồm một R nối tiếp và một 2R xuống công tắc bit tương ứng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cuối thang: một 2R nối GND</div><div class="lz-nsub">Điện trở kết thúc làm phần thang còn lại, nhìn từ bất kỳ nút nào về phía LSB, luôn có điện trở đúng 2R.</div></div></div>
</div>
<p>Điều kỳ diệu: tại mỗi nút, hai nhánh nhìn từ nút đó vào đều có điện trở 2R, nên điện áp bị chia đôi qua mỗi bậc — vì vậy bit cao nhất đóng góp 1/2, bit kế 1/4, bit kế nữa 1/8 … đúng trọng số nhị phân. Chương trình <code>05-dac-r2r.c</code> <em>không dùng công thức sẵn</em>: nó rút gọn từng nút theo định lý Thevenin từ mạng điện trở thật. <strong>Thevenin trong một câu:</strong> thay cả một mạch điện trở phức tạp, nhìn từ một nút, bằng một nguồn điện áp và một điện trở nối tiếp. Chương trình lần lượt gộp từng bậc vào nút kế, đi từ LSB lên MSB. Phần mã dưới đây chủ yếu để đọc: bạn không cần hiểu hết từng dòng, chỉ cần nắm ý "mỗi bậc gộp thành một nguồn + một điện trở rồi chuyển sang bậc kế" (R = 10 kΩ, 2R = 20 kΩ, Vref = 5 V):</p>
<pre><code class="language-c">// Hai nguồn có điện trở nối song song vào một nút -&gt; tương đương Thevenin
static void par(double va, double ra, double vb, double rb, double *v, double *r) {
  *v = (va * rb + vb * ra) / (ra + rb);
  *r = ra * rb / (ra + rb);
}
// leg[i]: trở nhánh bit i (danh định 2R); ser[i]: trở nối tiếp nút i -&gt; i+1 (danh định R); term: trở kết thúc (2R)
double r2r_vout(unsigned code, int bits, double vref, const double *leg, const double *ser, double term) {
  double v, r;
  par(0.0, term, ((code &gt;&gt; 0) &amp; 1) * vref, leg[0], &amp;v, &amp;r);          // nút 0 (LSB)
  for (int i = 1; i &lt; bits; i++) {
    double vl = v, rl = r + ser[i - 1];                                // đi qua R sang nút i
    par(vl, rl, ((code &gt;&gt; i) &amp; 1) * vref, leg[i], &amp;v, &amp;r);
  }
  return v;                                                            // điện áp ở nút MSB
}</code></pre>
<div class="out">== DAC R-2R 4 bit, Vref = 5 V (dien tro ly tuong) ==
  code  nhi phan   Vout(V)   Vref*code/16
     0   0000      0.0000      0.0000
     1   0001      0.3125      0.3125
     2   0010      0.6250      0.6250
     3   0011      0.9375      0.9375
     4   0100      1.2500      1.2500
     5   0101      1.5625      1.5625
     6   0110      1.8750      1.8750
     7   0111      2.1875      2.1875
     8   1000      2.5000      2.5000
     9   1001      2.8125      2.8125
    10   1010      3.1250      3.1250
    11   1011      3.4375      3.4375
    12   1100      3.7500      3.7500
    13   1101      4.0625      4.0625
    14   1110      4.3750      4.3750
    15   1111      4.6875      4.6875</div>
<p>Kết quả khớp công thức <code>Vref × code/16</code> từng dòng — ví dụ code 8 (nhị phân 1000) cho đúng 2,5 V, bằng một nửa Vref. Chú ý code lớn nhất (15) cho 4,6875 V, <em>không phải</em> 5 V: DAC N bit không bao giờ đạt đúng Vref, mà dừng ở một bước dưới (Vref × (2<sup>N</sup> − 1)/2<sup>N</sup>). Đây cũng là "DAC nhỏ" nằm trong SAR ở mục 4: ADC chứa DAC bên trong.</p>
<p><strong>Dung sai điện trở làm DAC hỏng ở đâu?</strong> Chuyển đổi nguy hiểm nhất là qua bit cao nhất (code 127 ⇒ 128 ở DAC 8 bit): bit MSB bật lên và hàng loạt bit thấp tắt đi cùng lúc. Chương trình tính bước này với nhánh MSB lệch giá trị:</p>
<div class="out">== DAC 8 bit: buoc 127 -&gt; 128 (chuyen qua MSB), 1 LSB ly tuong = 0.01953 V ==
  dien tro dung 0%:  buoc = 0.01953 V = 1.000 LSB
  nhanh MSB lech +1%: buoc = -0.00525 V = -0.269 LSB
  nhanh MSB lech +2%: buoc = -0.02978 V = -1.525 LSB
  nhanh MSB lech +5%: buoc = -0.10194 V = -5.220 LSB</div>
<p>Bước lý tưởng phải đúng +1 LSB (1 bước nhỏ nhất). Nhánh MSB lệch chỉ 1% làm bước này thành −0,269 LSB: tăng code mà điện áp lại <em>giảm</em> (mất đơn điệu — non-monotonic). Với 8 bit, điện trở dung sai 1% là chưa đủ; DAC thật dùng điện trở cắt laser hoặc thiết kế khác. Điều này nối ngược sang ADC SAR: DAC nội kém thì ADC cũng sai tại điểm chuyển lớn.</p>
<p>Ghi chú về vi điều khiển: UNO <em>không có DAC thật</em>. <code>analogWrite</code> (IOT102 bài 5.1) dùng PWM — bật tắt nhanh rồi lọc RC để ra điện áp trung bình; còn một số ESP32 đời đầu có DAC 8 bit thật. Hai cách này đào sâu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-4-dac-pwm-rc">bài 8.4</a>, ADC chi tiết (Vref, Nyquist, ADC ESP32) ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng analogWrite xuất điện áp liên tục.</strong> Trên UNO, <code>analogWrite(9, 128)</code> xuất xung vuông 0/5 V với độ rộng 50%, không phải 2,5 V ổn định. Đo bằng đồng hồ vạn năng ra gần 2,5 V vì đồng hồ "làm trung bình", nhưng đưa vào mạch cần điện áp thật (như tham chiếu op-amp) thì phải lọc RC ở bài 8.4.</p></div>

<h3>7. Bên trong chip và firmware: hàm thuần, ép kiểu 32 bit và tràn số</h3>
<p>Firmware chuyên nghiệp tách logic chuyển đổi thành các hàm thuần (không đụng thanh ghi) để chạy thử trên máy tính. Khối <code>conv</code> dưới đây gồm ba hàm: đổi mã ADC sang mV, đổi mã ra nhiệt độ cho LM35 sau mạch khuếch đại, và SAR bằng số nguyên. Cùng một đoạn mã nằm trong <code>06-fw-logic.c</code> (chạy trên máy tính) và trong sketch Wokwi (chạy trên "UNO"):</p>
<pre><code class="language-c">// raw (0..1023) -&gt; millivolt, theo datasheet ADC = Vin*1024/Vref =&gt; Vin = raw*Vref/1024
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv) / 1024u);
}
// LM35 (10 mV mỗi độ C) qua mạch khuếch đại độ lợi gain; trả về nhiệt độ theo 0,1 °C.
// 10 mV/°C nghĩa là 1 mV ở cảm biến = 0,1 °C, nên dC = (mV tại chân ADC)/gain, làm tròn.
int16_t lm35_dC(uint16_t raw, uint16_t vref_mv, uint8_t gain) {
  uint32_t num = (uint32_t)raw * vref_mv;
  uint32_t den = 1024u * gain;
  return (int16_t)((2u * num + den) / (2u * den));
}
// SAR bằng số nguyên: so vin với điện áp thử code*vref/2^bits, không cần số thực.
uint16_t sar_int(uint16_t vin_mv, uint16_t vref_mv, uint8_t bits) {
  uint16_t code = 0;
  for (int b = bits - 1; b &gt;= 0; b--) {
    uint16_t trial = code | (uint16_t)(1u &lt;&lt; b);
    if ((uint32_t)trial * vref_mv &lt;= ((uint32_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}</code></pre>
<p><strong>Cú pháp nâng cao dùng ở đây, giải thích tại chỗ.</strong> <code>uint16_t</code> là số nguyên không dấu 16 bit (0–65535); <code>uint32_t</code> là 32 bit. <code>(uint32_t)raw * vref_mv</code> là <em>ép kiểu</em> (cast): đổi <code>raw</code> sang 32 bit <em>trước khi nhân</em>. Phép dịch <code>1u &lt;&lt; b</code> là "viết số 1 rồi dịch sang trái b vị trí" tức 2<sup>b</sup> (b = 3 ⇒ 8). <code>code | mask</code> bật các bit có trong mask; <code>x &amp; mask</code> chỉ giữ các bit đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — int trên AVR chỉ 16 bit.</strong> Trên ATmega328P, <code>int</code> rộng 16 bit nên <code>raw * 5000</code> với raw = 1023 là 5.115.000 — vượt xa 65535 và bị cắt âm thầm thành số rác. Máy tính của bạn (int 32 bit) lại tính đúng, nên lỗi này chỉ lộ trên board thật. Vì vậy hàm ở trên ép sang <code>uint32_t</code> trước khi nhân, và có kiểm thử 1024 giá trị raw trên máy tính:</p></div>
<div class="out">== Kiem thu ham thuan (chay tren may tinh) ==
  adc_to_mv: raw 0 -&gt; 0 mV ; 512 -&gt; 2500 mV ; 1023 -&gt; 4995 mV
  lm35_dC: raw 563, Vref 5000 mV, gain 11 -&gt; 250 (0,1 do C)
  lm35_dC: raw 51,  Vref 5000 mV, gain 1  -&gt; 249 (0,1 do C)
  quet 1024 gia tri raw: raw -&gt; mV -&gt; sar_int lech toi da 1 buoc (do lam tron mV)
  sar_int so voi mv*1024/5000 tren 5000 muc: sai = 0
KET QUA: TAT CA DAT (0 loi)</div>
<p>Kiểm thử chạy cả trường hợp biên (raw = 0 và 1023). Dòng "lm35_dC raw 563 → 250" nghĩa là 25,0 °C, đúng với phép tính ở mục 2. Dòng cuối "lệch tối đa 1 bước" xuất hiện vì đổi code ra mV (làm tròn xuống) rồi đổi lại — đúng bản chất lượng tử hoá, không phải lỗi.</p>

<h3>8. Chuyện thật: Ariane 5 và phép đổi kiểu không kiểm dải</h3>
<p>Ngày 4/6/1996, chuyến bay đầu tiên của tên lửa Ariane 5 (chuyến 501) tự huỷ chưa đầy một phút sau khi cất cánh. Báo cáo của hội đồng điều tra (do Cơ quan Vũ trụ châu Âu ESA công bố) chỉ ra nguyên nhân phần mềm: trong hệ dẫn đường quán tính, một giá trị số thực 64 bit được đổi sang số nguyên có dấu 16 bit; giá trị quá lớn gây <em>tràn</em>, hệ thống dẫn đường tắt và dữ liệu rác làm tên lửa lệch hướng.</p>
<p>Liên quan trực tiếp đến bài này: mọi chỗ <em>đổi một đại lượng liên tục (hay có dải rộng) sang số hữu hạn bit</em> đều phải quyết định <strong>"khi vượt dải thì làm gì"</strong>. Thuật toán SAR xử lý đàng hoàng: Vin = 5,2 V vẫn cho code 1023 (bão hoà), không bao giờ tràn (kết quả ở trên: "5,2 V → 1023; −0,3 V → 0") — nhưng đó là hành vi của phép tính, không phải điều chân vật lý chịu được; ngoài −0,5…VCC + 0,5 V phải có điện trở nối tiếp, diode kẹp hoặc chia áp. Code của bạn cũng nên như vậy: chặn (clamp) hoặc báo lỗi, không để lẫn vào phép tính tiếp theo như ví dụ "45,43 °C" ở mục 2. <strong>Cách phòng:</strong> kiểm dải đầu vào, kiểm thử tại biên, dùng kiểu đủ rộng, và coi ngõ ra bão hoà là dấu hiệu "đo ngoài dải" chứ không phải số liệu tốt.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Làm hai phần: mạch tương tự trên Falstad (không cần đăng nhập) và firmware trên Wokwi (chạy dự án mới không cần đăng nhập).</p>
<p><strong>A. Op-amp khuếch đại và Schmitt trên Falstad:</strong> mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Trong menu <em>Circuits</em> tìm nhóm có tên kiểu "Op-Amps" (tên có thể khác tuỳ phiên bản) và chọn mạch khuếch đại không đảo, rồi sửa bằng cách rê chuột vào điện trở, chuột phải, Edit. Nếu muốn tự dựng từ đầu (menu thêm linh kiện thường có nhóm "Active Components" cho op-amp và "Inputs and Sources" cho nguồn; tên có thể khác theo phiên bản), nối theo bảng sau:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>Nguồn điện áp DC 0,25 V</td><td>+</td><td>⇒</td><td>V+ của op-amp</td></tr>
<tr><td>Op-amp</td><td>Vout</td><td>⇒</td><td>đầu trên Rf (10 kΩ) và điểm đo</td></tr>
<tr><td>Rf = 10 kΩ</td><td>đầu dưới</td><td>⇒</td><td>V− của op-amp</td></tr>
<tr><td>Rg = 1 kΩ</td><td>đầu trên</td><td>⇒</td><td>V− (cùng nút với Rf)</td></tr>
<tr><td>Rg và nguồn DC</td><td>đầu còn lại / −</td><td>⇒</td><td>GND</td></tr>
</tbody>
</table>
<p><strong>Bạn sẽ thấy:</strong> khi rê chuột lên dây ngõ ra, Falstad hiện điện áp xấp xỉ 2,75 V (11 × 0,25 V); đổi Rf sang 20 kΩ thì ngõ ra thành 5,25 V (21 × 0,25 V). Nếu hộp Edit của op-amp có mục mức ra tối đa, đặt nó nhỏ hơn 5 V để tự thấy ngõ ra bị chặn — đó là hiện tượng bão hoà ở mục 1–2. Thử luôn mạch Schmitt có sẵn trong menu (tìm chữ "Schmitt") và quét một nguồn dạng tam giác để thấy hai ngưỡng khác nhau.</p>
<p><strong>B. Đọc ADC bằng thanh ghi trên Wokwi:</strong> mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm một <em>Potentiometer</em> (biến trở) và nối dây:</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>⇒</th><th>Chân Arduino UNO</th></tr></thead>
<tbody>
<tr><td>Potentiometer · VCC</td><td>⇒</td><td>5V</td></tr>
<tr><td>Potentiometer · SIG (chân giữa)</td><td>⇒</td><td>A0</td></tr>
<tr><td>Potentiometer · GND</td><td>⇒</td><td>GND</td></tr>
</tbody>
</table>
<p>Dán sketch sau vào <code>sketch.ino</code> (khối <code>conv</code> giống hệt hàm đã kiểm thử ở mục 7):</p>
<pre><code class="language-cpp">#include &lt;stdint.h&gt;
// raw (0..1023) -&gt; millivolt, theo datasheet ADC = Vin*1024/Vref =&gt; Vin = raw*Vref/1024
uint16_t adc_to_mv(uint16_t raw, uint16_t vref_mv) {
  return (uint16_t)(((uint32_t)raw * vref_mv) / 1024u);
}
// LM35 (10 mV mỗi độ C) qua mạch khuếch đại độ lợi gain; trả về nhiệt độ theo 0,1 °C.
// 10 mV/°C nghĩa là 1 mV ở cảm biến = 0,1 °C, nên dC = (mV tại chân ADC)/gain, làm tròn.
int16_t lm35_dC(uint16_t raw, uint16_t vref_mv, uint8_t gain) {
  uint32_t num = (uint32_t)raw * vref_mv;
  uint32_t den = 1024u * gain;
  return (int16_t)((2u * num + den) / (2u * den));
}
// SAR bằng số nguyên: so vin với điện áp thử code*vref/2^bits, không cần số thực.
uint16_t sar_int(uint16_t vin_mv, uint16_t vref_mv, uint8_t bits) {
  uint16_t code = 0;
  for (int b = bits - 1; b &gt;= 0; b--) {
    uint16_t trial = code | (uint16_t)(1u &lt;&lt; b);
    if ((uint32_t)trial * vref_mv &lt;= ((uint32_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}

// Đọc ADC ở mức thanh ghi (ATmega328P): chọn kênh, bắt đầu, chờ ADSC tự xoá, đọc ADC
uint16_t adc_read(uint8_t ch) {
  ADMUX = (1 &lt;&lt; REFS0) | (ch &amp; 0x0F);   // Vref = AVcc (5 V), kênh ch (0 = A0)
  ADCSRA |= (1 &lt;&lt; ADSC);                // bắt đầu chuyển đổi
  while (ADCSRA &amp; (1 &lt;&lt; ADSC)) { }      // phần cứng tự xoá bit này khi xong (~104 us)
  return ADC;                           // ADCL + ADCH ghép thành số 10 bit
}

void setup() {
  Serial.begin(115200);
  ADCSRA = (1 &lt;&lt; ADEN) | (1 &lt;&lt; ADPS2) | (1 &lt;&lt; ADPS1) | (1 &lt;&lt; ADPS0);  // bật ADC, chia xung 128 =&gt; 125 kHz
}

void loop() {
  uint16_t raw = adc_read(0);
  uint16_t mv = adc_to_mv(raw, 5000);
  uint16_t sar = sar_int(mv, 5000, 10);
  Serial.print("raw="); Serial.print(raw);
  Serial.print("  mV="); Serial.print(mv);
  Serial.print("  sar="); Serial.print(sar);
  Serial.print("  nhiet(x0.1C, gain 1)="); Serial.println(lm35_dC(raw, 5000, 1));
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống hệt <code>06-fw-logic.c</code> ở trên.)</p>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output đã chạy): Serial Monitor in mỗi nửa giây một dòng gồm <code>raw</code>, <code>mV</code>, <code>sar</code>. Vặn núm hết về GND thì <code>raw</code> gần 0; ở giữa gần 512 (khoảng 2500 mV); hết về 5V gần 1023. Cột <code>sar</code> bằng <code>raw</code> hoặc nhỏ hơn đúng 1 — vì <code>mV</code> bị làm tròn xuống. Giá trị sau chữ "nhiet" chỉ có nghĩa nếu bạn thật sự nối LM35; với biến trở thì xem như phép tính mẫu.</p>
<p>Nếu bạn bám lab trường: dựng mạch tương tự bằng biến trở và A0 trên <a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">Tinkercad Circuits</a> (cần tài khoản Autodesk miễn phí, bài này không hướng dẫn tạo) rồi so con số <code>analogRead</code> với bảng ở mục 4.</p>

<h3>Chạy thử từng bước (không cần phần cứng)</h3>
<p>Cần trình biên dịch C (máy Mac: <code>cc</code> có sẵn khi đã cài công cụ dòng lệnh; Windows: dùng MinGW/WSL). Gõ từng lệnh, đứng ở thư mục gốc của khoá:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o chay/emb-3-6-op-amp-adc/01-opamp chay/emb-3-6-op-amp-adc/01-opamp.c -lm
./chay/emb-3-6-op-amp-adc/01-opamp
cc -std=c11 -Wall -O2 -o chay/emb-3-6-op-amp-adc/03-sar chay/emb-3-6-op-amp-adc/03-sar.c -lm
./chay/emb-3-6-op-amp-adc/03-sar | head -12</code></pre>
<p>Làm tương tự với <code>02-comparator.c</code>, <code>04-nguon-tro-khang.c</code>, <code>05-dac-r2r.c</code>, <code>06-fw-logic.c</code>. Bạn sẽ thấy đúng các bảng ở trên (bộ sinh nhiễu giả ngẫu nhiên cố định nên kết quả lặp lại y hệt).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review sơ đồ mạch tương tự (analog front-end).</strong> Kỹ sư phần cứng kiểm: dải ngõ vào của op-amp có bao phủ tín hiệu không (input common-mode range — khoảng điện áp ngõ vào mà op-amp còn hoạt động đúng), ngõ ra bão hoà ở đâu (output swing — khoảng điện áp ngõ ra có thể đạt, thường không chạm hẳn hai mức nguồn), lệch một chiều (offset — ngõ ra khác 0 dù hai ngõ vào bằng nhau), băng thông, nhiễu; rồi tính sai số tổng gồm cả sai số điện trở và sai số tham chiếu của ADC.</li>
<li><strong>Đọc datasheet ADC.</strong> Tìm các mục độ phân giải, sai số tuyến tính (INL/DNL — độ lệch của ADC thật so với đường lý tưởng: INL là lệch tích luỹ, DNL là lệch của từng bậc), thời gian lấy mẫu, trở kháng nguồn khuyến nghị; hai kỹ sư độc lập thường kiểm lại cùng một phép tính.</li>
<li><strong>Kiểm thử firmware.</strong> Hàm đổi đơn vị (như <code>lm35_dC</code>) được viết thuần để chạy bộ kiểm thử đơn vị trên máy tính với giá trị biên (0, 1, 1023, ngoài dải). Nhóm áp dụng chuẩn MISRA C thường bị buộc chú ý ép kiểu và số học số nguyên, đúng loại lỗi tràn ở mục 7–8.</li>
<li><strong>Đo thật trên bàn thí nghiệm.</strong> So giá trị ADC với đồng hồ vạn năng chính xác tại vài điểm, ghi lại hệ số hiệu chuẩn (bài 8.3), và thử ở nhiệt độ cao thấp.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao với hồi tiếp âm có thể coi V+ = V− ở op-amp?"</strong> Trả lời: độ lợi hở A rất lớn nên chỉ cần hiệu hai chân vào cực nhỏ là ngõ ra đã đủ lớn; hồi tiếp âm tự chỉnh ngõ ra đến khi hiệu đó ≈ Vout/A ≈ 0. Từ đó G = 1 + Rf/Rg chỉ phụ thuộc điện trở.</li>
<li><strong>"ADC SAR 10 bit cần mấy phép so sánh, vì sao analogRead mất cỡ 100 µs?"</strong> Trả lời: 10 phép (tìm nhị phân từng bit); 13 chu kỳ ADC ở 125 kHz = 104 µs gồm lấy mẫu, 10 vòng và phần phụ.</li>
<li><strong>"Cảm biến trở kháng cao đọc sai/ trôi, xử lý thế nào?"</strong> Trả lời: tụ lấy mẫu nạp không kịp qua điện trở nguồn; giảm điện trở, thêm tụ, hoặc đệm bằng op-amp follower.</li>
<li><strong>"Vì sao dùng Schmitt trigger?"</strong> Trả lời: vòng trễ chống rung quanh ngưỡng khi tín hiệu có nhiễu hoặc biến thiên chậm.</li>
</ul>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Cổng logic CMOS ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a>: ngõ ra bộ so sánh cần "mức logic" rõ ràng; mức logic 5 V/3,3 V xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>.</li>
<li>Lọc số làm mượt kết quả ADC: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-2-loc-so">bài 8.2</a>; IOT102 <a href="/courses/internet-of-things/learn?lessonSlug=iot102-smoothing">bài 5.4</a> làm bản đơn giản.</li>
<li>Nhị phân, bit, kiểu số nguyên: <a href="/courses/computer-organization-and-architecture">CEA201</a> và <a href="/courses/programming-fundamentals">PRF192</a>.</li>
<li>Sau chương này: lab chương 3 ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-7-lab">bài 3.7</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-opamp.c</code>. Đổi Rf trong chương trình sao cho G = 5 và chạy lại; tìm nhiệt độ lớn nhất đo được trước khi bão hoà (gợi ý: 5 V / (0,01 V/°C × 5)).</li>
<li>Chạy <code>03-sar.c</code> với Vin = 1,2 V (sửa số trong <code>main</code>); trước khi chạy, tự dự đoán bit 9 và bit 8 là 0 hay 1.</li>
<li>Trong <code>04-nguon-tro-khang.c</code>, đổi thời gian lấy mẫu T từ 12 µs sang 24 µs; tìm R nguồn lớn nhất còn cho sai số nhỏ hơn 2 bước.</li>
<li>Dựng mạch bộ khuếch đại không đảo trên Falstad, đặt Rf = 10 kΩ, Rg = 1 kΩ, nguồn vào 0,25 V và đo ngõ ra.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình 01 báo "BAO HOA" đúng ở nhiệt độ bạn dự đoán; chương trình 03 in đúng code bạn tính tay; Falstad hiển thị ngõ ra xấp xỉ 2,75 V.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Op-amp (mạch khuếch đại thuật toán)</span><span class="v">chip hai ngõ vào một ngõ ra, nhân hiệu hai ngõ vào với độ lợi rất lớn</span></div>
<div class="kv"><span class="k">Hồi tiếp âm (negative feedback)</span><span class="v">đưa một phần ngõ ra về chân đảo để tự cân bằng</span></div>
<div class="kv"><span class="k">Bão hoà (saturation)</span><span class="v">ngõ ra bị chặn ở mức nguồn, không lớn thêm được</span></div>
<div class="kv"><span class="k">Bộ so sánh (comparator)</span><span class="v">op-amp không hồi tiếp: ngõ ra chỉ có hai mức</span></div>
<div class="kv"><span class="k">Schmitt trigger (mạch có vòng trễ)</span><span class="v">bộ so sánh có hai ngưỡng, chống rung do nhiễu</span></div>
<div class="kv"><span class="k">ADC (bộ đổi tương tự sang số)</span><span class="v">đổi điện áp thành con số N bit</span></div>
<div class="kv"><span class="k">SAR (xấp xỉ liên tiếp)</span><span class="v">ADC tìm nhị phân từng bit, N bit cần N phép so sánh</span></div>
<div class="kv"><span class="k">DAC (bộ đổi số sang tương tự)</span><span class="v">đổi con số N bit thành điện áp; thang R-2R chỉ cần hai giá trị điện trở</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Op-amp có hồi tiếp âm tự chỉnh để V+ ≈ V−, nên độ lợi chỉ do điện trở quyết định: không đảo G = 1 + Rf/Rg, đảo G = −Rf/Rin.</li>
<li>Khuếch đại cảm biến cải thiện độ phân giải nhưng thu hẹp dải đo; vượt dải ngõ ra sẽ bão hoà và cho số sai trông rất hợp lý.</li>
<li>Bỏ hồi tiếp thì op-amp là bộ so sánh; thêm hồi tiếp dương (Schmitt) cho vòng trễ để hết rung do nhiễu.</li>
<li>ADC SAR của UNO tìm nhị phân từng bit: 10 bit = 10 phép so sánh, một phép đổi ≈ 104 µs ở xung ADC 125 kHz.</li>
<li>Nguồn tín hiệu có điện trở lớn làm tụ lấy mẫu nạp không kịp; chữa bằng điện trở nhỏ, tụ, hoặc bộ đệm op-amp.</li>
<li>DAC R-2R dựng điện áp từ con số; đổi kiểu số luôn phải kiểm dải (bài học Ariane 5) và nhớ <code>int</code> trên AVR chỉ 16 bit.</li>
</ul>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P</span><span class="lc-sub">Chương ADC: thanh ghi ADMUX/ADCSRA, thời gian chuyển đổi, công thức 1024 và thang đo tối đa ở mục 28.1.</span></span>
</a>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Dựng op-amp, Schmitt và thang R-2R, nhìn điện áp chạy trong mạch ngay trên trình duyệt.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Chạy sketch đọc ADC ở mức thanh ghi với biến trở, không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">Cầu chia áp là nền của hồi tiếp op-amp và của mọi mạch đọc cảm biến điện trở.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — báo cáo điều tra Ariane 501</span><span class="lc-sub">Nguồn chính thức về vụ tràn số khi đổi kiểu dữ liệu năm 1996.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.7 — 🧪 Lab 3: diode, switches, NAND logic, ADC + 🛠 Project milestone 3|||3.7 — 🧪 Lab 3: diode, công tắc, logic NAND, ADC + 🛠 Mốc dự án 3",
      slug: "emb-3-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bốn thử thách viết thành hàm C có kiểm thử đỏ rồi xanh (tiếp giáp PN, công tắc BJT/MOSFET, bộ cộng chỉ dùng NAND, op-amp và ADC), rồi Mốc dự án 3: tầng công suất, chuỗi đo và logic cho đề tài của bạn, kèm mô phỏng Wokwi và Falstad.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.7 · Lab + Project milestone 3</span>
<h2>You calculate the diode, the transistor switch, a NAND-only adder and an ADC yourself — then apply it to your own topic</h2>
<p class="lead">Four challenges written as C functions with a test suite (it runs RED first; you fix it until GREEN) review the whole of chapter 3: the PN junction, BJT and MOSFET switches, CMOS logic gates, op-amps and ADCs. Then you do Project milestone 3: a design of the power stage, the measurement chain and the logic for your own topic.</p>
<p>In IOT102 you wired LEDs with resistors, drove digital pins and read <code>analogRead</code> (↪ Already learned in IOT102 4.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Driving and reading digital pins</a>; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1 — analogRead, ADC and PWM</a>). Everything worked there because the KIT had already chosen the parts for you. Chapter 3 opens each of those parts; this lesson makes you <strong>calculate, predict and only then plug in</strong>, and lets the machine check whether you calculated correctly. All four challenges run on your own computer with no hardware; the 🔌 section shows you the same numbers on Wokwi and Falstad.</p>

<h3>🎯 Scenario: a project group builds a LED desk lamp and meets four problems at once</h3>
<p>A made-up situation for learning (not the story of any real group). Four students build a "study corner lamp": a 12 V LED strip that dims itself to the room light, a temperature sensor that warns of overheating, and an error buzzer. They borrow the KIT from the library and run into:</p>
<ol>
<li>Someone connects the 12 V supply the wrong way round while assembling. A <strong>protection diode</strong> is needed, but does it lose voltage and give off heat? How much?</li>
<li>They want to connect a LED strip of more than one ampere straight to a board pin. The pin can only take a few tens of mA. A <strong>transistor switch</strong> is needed — but BJT or MOSFET, what base resistor, does a 5 V pin open the MOSFET fully, and does it get hot?</li>
<li>They want "the lamp lights only when it is dark <em>and</em> the manual switch is not in off mode", but all they have is a 74HC00 chip (four NAND gates in one package). Can every condition be built from NAND alone, and how many gates does it cost?</li>
<li>The analog temperature sensor outputs only a few hundred mV, so <code>analogRead</code> jumps by only a few dozen codes and the chart looks like stairs. How many times must an <strong>op-amp amplify</strong> it, and how many degrees can the ADC tell apart?</li>
</ol>
<p>All four problems have a name and a method in chapter 3. Each challenge below is one problem: you write the correct function, and the test suite runs right on your computer and reports GREEN or RED for every line.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">12 V supply</span><span class="lz-t">Reverse-polarity diode</span><span class="lz-d">Challenge 1 (lessons 3.1, 3.2): the forward drop Vf and the heat it makes.</span></div>
  <div class="lz-step"><span class="lz-k">Pin 9 → gate</span><span class="lz-t">Transistor switch</span><span class="lz-d">Challenge 2 (lessons 3.3, 3.4): Rb, the pin limit, P = I²R, temperature.</span></div>
  <div class="lz-step"><span class="lz-k">Turn-on condition</span><span class="lz-t">Logic from NAND only</span><span class="lz-d">Challenge 3 (lesson 3.5): NOT, AND, OR, XOR, a 4-bit adder.</span></div>
  <div class="lz-step"><span class="lz-k">Sensor → ADC</span><span class="lz-t">Op-amp and ADC code</span><span class="lz-d">Challenge 4 (lesson 3.6): gain, LSB, code, SAR.</span></div>
</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Semiconductor → diode</div><div class="lz-nsub">Doped silicon makes a PN junction; the current follows an exponential of the voltage. Challenge 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Transistor → switch</div><div class="lz-nsub">A small base current controls a large collector current (BJT); the gate voltage controls the channel (MOSFET). Challenge 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Switch → logic gate</div><div class="lz-nsub">A P and an N MOSFET in dual arrangement make NOT and NAND; NAND can build everything. Challenge 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gates + analog → ADC</div><div class="lz-nsub">An op-amp amplifies, a comparator compares and a DAC feeds back to build a successive-approximation ADC. Challenge 4.</div></div></div>
</div>
<p>The two diagrams tell one story: chapter 3 climbs from <em>material</em> (silicon) to <em>components</em> (diode, transistor), to <em>gates</em> (NAND) and then to the <em>bridge to the real world</em> (op-amp, ADC). This lab runs in exactly that direction.</p>

<h3>🛠 Setup and method: RED tests first, then GREEN</h3>
<p>All challenges run on your own machine. You need a command-line window and a C compiler (the <code>cc</code> command; on a Mac install the Xcode command-line tools, Linux has the <code>gcc</code> package, on Windows use WSL or MinGW). Create the folder <code>chay/emb-3-7-lab/</code> and save each code block below as a file with the exact name given on its first line. The project milestone and the extra challenges also need a file <code>lab3.h</code> (you merge it yourself once the four challenges are done). To avoid errors: at the top of the file write, exactly once, <code>#ifndef LAB3_H</code>, <code>#define LAB3_H</code> and the three lines <code>#include &lt;math.h&gt;</code>, <code>#include &lt;stdint.h&gt;</code>, <code>#include &lt;stdio.h&gt;</code>; then paste one after another <strong>only the function part</strong> of the four solutions (including the two lines <code>#define K_B</code>, <code>#define Q_E</code> of challenge 1 and the variable <code>nand_count</code> of challenge 3, each exactly once); finish the file with <code>#endif</code>. <strong>Do not paste again</strong> <code>main</code>, the <code>CHECK</code>/<code>CHECKF</code> macros, the variables <code>fails</code>/<code>total</code> or the <code>#include</code> lines of each solution: pasting twice gives "redefinition" errors, and a missing include gives "implicit declaration" (undeclared function).</p>
<pre><code class="language-bash">mkdir -p chay/emb-3-7-lab
cc -std=c11 -Wall -O2 -o chay/emb-3-7-lab/01-khoi-dau chay/emb-3-7-lab/01-khoi-dau.c -lm
./chay/emb-3-7-lab/01-khoi-dau
# Project milestone and extra challenges: lab3.h must sit in the same folder as 05-mau-moc.c
cc -std=c11 -Wall -O2 -o chay/emb-3-7-lab/05-mau-moc chay/emb-3-7-lab/05-mau-moc.c -lm
./chay/emb-3-7-lab/05-mau-moc</code></pre>
<p>The <code>-lm</code> flag links the math library (needed for <code>log</code> and <code>exp</code> in challenge 1). The method is the one professional firmware people use: <strong>run the test suite while the functions are still empty and see RED; fix one function at a time; run again until no red is left</strong> (called "red–green"). Seeing red first proves the tests are able to catch real mistakes; a test suite that has never been red has never shown it can catch anything. Five C tips used throughout, two lines each:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint8_t</code>, <code>uint32_t</code>, <code>uint64_t</code> (unsigned integers of 8, 32, 64 bits)</span><span class="v">The name tells exactly how many bits. Multiplying two 32-bit numbers can exceed 32 bits; widen to 64 bits before multiplying: <code>(uint64_t)i * i</code>.</span></div>
  <div class="kv"><span class="k">Bit operators <code>&gt;&gt;</code>, <code>&lt;&lt;</code>, <code>&amp;</code>, <code>|</code> (shift right, shift left, and, or)</span><span class="v"><code>x &gt;&gt; 3</code> divides x by 2³ = 8 (dropping the remainder); <code>(x &gt;&gt; i) &amp; 1</code> reads bit number i; <code>r |= (1u &lt;&lt; i)</code> sets bit i without touching the others.</span></div>
  <div class="kv"><span class="k">Output pointer <code>uint8_t *sum</code> (a function that returns one more value)</span><span class="v">A function returns only one value, so you pass the address of a variable: <code>*sum = 1;</code> writes 1 into the caller's variable. Call it as <code>f(a, b, &amp;s)</code>.</span></div>
  <div class="kv"><span class="k"><code>static</code> constant arrays and a <code>for</code> loop over a series</span><span class="v"><code>static const uint32_t e12[12] = {…}</code> is a lookup table; walk it from start to end and keep the last matching value.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code>, <code>CHECKF</code> (quick-check macros)</span><span class="v"><code>CHECK(name, result, expected)</code> compares integers, <code>CHECKF</code> compares reals with an allowed error; both print GREEN or RED. Written once at the top of the file, used on many lines.</span></div>
</div>
<p><strong>Why do most functions use integers (mV, µA, ohm, mΩ)?</strong> The ATmega328P microcontroller on the UNO has no floating-point hardware, so <code>float</code> runs in software: slow and expensive in Flash memory. Firmware people change units so everything is an integer and <strong>write the unit into the variable name</strong> (<code>vref_mv</code>, <code>ib_ua</code>, <code>rds_mohm</code>) — a habit you practised in labs 1.6 and 2.6. Only challenge 1 uses <code>double</code>, because it needs <code>log</code> and <code>exp</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the starter code</span><span class="lz-d">See RED and know exactly what is missing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Fix one function</span><span class="lz-d">One formula, a few lines.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run again</span><span class="lz-d">The red count goes down.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">No red left</span><span class="lz-d">Only now read the solution and compare approaches.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "GREEN so it is correct".</strong> A test suite only proves the cases it tries. Right here, with the functions empty and returning 0, a few lines are still GREEN (for example "Vt at 0 K = 0", "a current near 0 gives Vf near 0") because the correct answer is also 0. A GREEN line while the function is empty means <em>that check is weak</em>, not that the function is right. When you write tests for your own topic, always include a case where an empty function is certain to be RED.</p></div>

<h3>1️⃣ Challenge 1 — The PN junction: thermal voltage, Vf, Is and "60 mV per tenfold current"</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">3.2</a> you learned that the current through a diode grows as an exponential of the voltage: <code>I = Is · (exp(V / Vt) − 1)</code>. Here <code>Vt = k·T/q</code> is the <strong>thermal voltage</strong> (a measure of the thermal energy of charge carriers, expressed in volts) and <code>Is</code> is the <strong>saturation current</strong> (a very small current specific to each diode). The constants <code>k</code> (Boltzmann) and <code>q</code> (electron charge) are exact SI constants. Written the other way round for the voltage: <code>Vf = Vt · ln(I / Is + 1)</code>.</p>
<p><strong>Task.</strong> Write four functions: (1) <code>vt_volt</code> — the thermal voltage from a kelvin temperature; (2) <code>vf_volt</code> — the forward voltage needed for a current i; (3) <code>is_from_vf</code> — from one measurement (i, Vf) work out Is; (4) <code>mv_per_decade</code> — how many mV Vf must rise for the current to grow tenfold. The fourth function explains why everyone says "a silicon diode: every 60 mV the current grows tenfold" — you will compute it yourself, not look it up.</p>
<p class="note-ct">Starter code of challenge 1 — save it as <code>01-khoi-dau.c</code>. The functions return 0 for now; your job is to write the bodies in place of the <code>return 0;</code> line.</p>
<pre><code class="language-c">// Challenge 1 — The PN junction: thermal voltage, Vf, Is, "60 mV per tenfold current"
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define K_B 1.380649e-23   // Boltzmann constant, J/K (exact SI value)
#define Q_E 1.602176634e-19 // electron charge, C (exact SI value)

// Thermal voltage Vt = k·T/q in volts; T in kelvin
double vt_volt(double t_k) {
  return 0;   // multiply K_B by t_k then divide by Q_E
}

// Forward voltage Vf for current i: Vf = Vt · ln(i / Is + 1)
double vf_volt(double i_a, double is_a, double t_k) {
  return 0;   // use log() from math.h (natural logarithm)
}

// Invert the formula: from a measured (i, Vf), get Is = i / (exp(Vf/Vt) − 1)
double is_from_vf(double i_a, double vf_v, double t_k) {
  return 0;   // use exp()
}

// Millivolts of extra Vf for a tenfold current: Vt · ln(10) in mV
double mv_per_decade(double t_k) {
  return 0;   // multiply Vt by log(10.0) and convert to mV
}

static int fails = 0, total = 0;
#define CHECKF(name, got, want, tol) do { total++; double g_ = (got), w_ = (want); &#92;
  if (fabs(g_ - w_) &lt;= (tol)) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %.6g, cần %.6g&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1: tiếp giáp PN — mã khởi đầu, chạy bộ kiểm tra ==");
  CHECKF("Vt ở 300 K (V)", vt_volt(300.0), 0.025852, 1e-6);
  CHECKF("Vt ở 0 K = 0", vt_volt(0.0), 0.0, 1e-12);
  CHECKF("Vt tỉ lệ thuận với T (350 K / 300 K)", vt_volt(350.0) / vt_volt(300.0), 350.0 / 300.0, 1e-9);
  CHECKF("Vf ở 10 mA với Is = 1e-14 A, 300 K (V)", vf_volt(10e-3, 1e-14, 300.0), 0.71432, 2e-4);
  CHECKF("Vf ở 1 µA với Is = 1e-14 A, 300 K (V)", vf_volt(1e-6, 1e-14, 300.0), 0.47621, 2e-4);
  CHECKF("dòng gần 0 thì Vf gần 0 (i = 1e-20 A)", vf_volt(1e-20, 1e-14, 300.0), 0.0, 1e-4);
  CHECKF("Is = 1e-14 A khôi phục từ (10 mA, Vf) (đơn vị 1e-14)", is_from_vf(10e-3, vf_volt(10e-3, 1e-14, 300.0), 300.0) * 1e14, 1.0, 1e-6);
  CHECKF("Is = 3e-13 A khôi phục (đơn vị 1e-13)", is_from_vf(5e-3, vf_volt(5e-3, 3e-13, 300.0), 300.0) * 1e13, 3.0, 1e-5);
  CHECKF("mV mỗi thập phân ở 300 K", mv_per_decade(300.0), 59.53, 0.02);
  CHECKF("mV mỗi thập phân ở 0 K = 0", mv_per_decade(0.0), 0.0, 1e-12);
  CHECKF("dòng ×10 thì Vf tăng đúng mv_per_decade (10 mA → 100 mA)",
         (vf_volt(100e-3, 1e-14, 300.0) - vf_volt(10e-3, 1e-14, 300.0)) * 1000.0, mv_per_decade(300.0), 0.05);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>First run (shortened). You see 7 RED lines and 4 "fake" GREEN lines — just as the trap above warned:</p>
<div class="out">== Thử thách 1: tiếp giáp PN — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    Vt ở 300 K (V): được 0, cần 0.025852
  XANH  Vt ở 0 K = 0
  ĐỎ    Vt tỉ lệ thuận với T (350 K / 300 K): được nan, cần 1.16667
  ĐỎ    Vf ở 10 mA với Is = 1e-14 A, 300 K (V): được 0, cần 0.71432
  ĐỎ    Vf ở 1 µA với Is = 1e-14 A, 300 K (V): được 0, cần 0.47621
…
KẾT QUẢ: 4/11 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Analogy.</strong> Think of compound interest with a multiplier of ten: every extra "60 mV" does not add a little current through the diode, it <em>multiplies it by 10</em>. From 1 µA to 10 µA, then 100 µA, then 1 mA… costs only about 60 mV per step. That is why the characteristic curve looks as if it had a "0.6–0.7 V threshold" — in fact it is an exponential so steep that the eye reads it as a threshold. The table below shows the numbers your own <code>vf_volt</code> will produce, with Is = 1e-14 A at 300 K (an assumption, matching the tests):</p></div>
<table><thead><tr><th>Diode current</th><th>Vf (V)</th><th>Added over the previous row</th></tr></thead><tbody>
<tr><td>1 µA</td><td>0.476</td><td>—</td></tr>
<tr><td>10 µA</td><td>0.536</td><td>+59.5 mV (current ×10)</td></tr>
<tr><td>100 µA</td><td>0.595</td><td>+59.5 mV (current ×10)</td></tr>
<tr><td>1 mA</td><td>0.655</td><td>+59.5 mV (current ×10)</td></tr>
<tr><td>10 mA</td><td>0.714</td><td>+59.5 mV (current ×10)</td></tr>
</tbody></table>
<p>Look at the middle column: the current grows 10 000 times (1 µA → 10 mA) yet Vf only creeps from 0.48 V to 0.71 V. That is why people say "a silicon diode drops about 0.6–0.7 V" without knowing the exact current.</p>

<h3>2️⃣ Challenge 2 — The transistor switch: Rb for a BJT, the pin check, P = I²·R and temperature</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3</a> you calculated the base resistor with a "forced beta" (deliberately demanding extra base current so the transistor saturates fully, taking about 10 instead of the datasheet hFE), then rounded <em>down</em> in the E12 series so the base current is a bit more rather than less. In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, for the MOSFET, you learned three things: the gate voltage of the pin must be enough for the datasheet to <em>guarantee</em> Rds(on); the conduction loss is <code>I² · Rds(on)</code>; and the junction temperature is <code>Tj = Ta + P · Rθ</code> (Rθ — thermal resistance, °C per watt).</p>
<p><strong>Task.</strong> Write seven functions: <code>e12_floor</code> (the largest E12 value not above r), <code>rb_ohm</code>, <code>ib_ua</code>, <code>pin_ok</code> (does the base current exceed the pin limit), <code>p_cond_mw</code>, <code>tj_c</code>, <code>mosfet_on</code>. Everything is an integer: mV, mA, µA, mΩ. Two numeric traps. (1) <code>rb_ohm</code> returns 0 in its error cases (pin ≤ Vbe, or ic = 0); if you chain <code>ib_ua(..., rb_ohm(...))</code> as in example B of the milestone, <code>ib_ua</code> divides by zero and the program crashes — so <strong><code>ib_ua</code> must return 0 when rb = 0</strong> (and when the pin ≤ Vbe, to avoid unsigned wrap-around); two tests cover this. (2) The product <code>i² · rds</code> with i = 65 000 mA exceeds the 32-bit limit — the last test of <code>p_cond_mw</code> catches you if you forget to widen to 64 bits.</p>
<p class="note-ct">Starter code of challenge 2 — save it as <code>02-khoi-dau.c</code>.</p>
<pre><code class="language-c">// Challenge 2 — The transistor switch: Rb for a BJT, pin check, P = I²·R, junction temperature
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// LARGEST E12 value that does not exceed r (r ≥ 10 ohm). E12 = 10 12 15 18 22 27 33 39 47 56 68 82, then times 10, 100…
uint32_t e12_floor(uint32_t r) {
  return 0;   // find the power of ten, walk the series, keep the last value still ≤ r
}

// Base resistor for an NPN switch: Rb = (Vpin − Vbe) · beta / Ic, then round DOWN to E12. Return 0 if vpin ≤ vbe or ic = 0.
uint32_t rb_ohm(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t ic_ma, uint32_t beta) {
  return 0;   // mV ÷ mA gives ohm; round down so the base current is a bit more, never less
}

// Real base current (µA) with resistor rb: (Vpin − Vbe) / rb, times 1000 for µA. Return 0 if rb = 0 (never divide by 0: rb_ohm returns 0 in its error cases) or vpin ≤ vbe
uint32_t ib_ua(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t rb) {
  return 0;   // guard rb = 0 and vpin ≤ vbe first, then mV ÷ ohm = mA
}

// 1 if the current ib (µA) does not exceed the pin limit limit_ma (mA), else 0
int pin_ok(uint32_t ib, uint32_t limit_ma) {
  return 0;   // convert mA to µA then compare
}

// Conduction loss in a MOSFET in mW, rounded: P = I² · Rds(on); i in mA, rds in mΩ
uint32_t p_cond_mw(uint32_t i_ma, uint32_t rds_mohm) {
  return 0;   // mA² · mΩ = 10⁻⁹ W; widen to 64 bits because the product i²·rds can exceed 2³² − 1 ≈ 4.29·10⁹
}

// Estimated junction temperature (°C), rounded: Tj = Ta + P · Rθ, P in mW and Rθ in °C/W
int tj_c(int ta_c, uint32_t p_mw, uint32_t rtheta_cw) {
  return 0;   // mW · (°C/W) is a thousandth of a degree: divide by 1000 and round
}

// 1 if the gate voltage from the pin (mV) is enough for the datasheet's Rds(on) guarantee: vgs_pin ≥ vgs_spec
int mosfet_on(uint32_t vgs_pin_mv, uint32_t vgs_spec_mv) {
  return 0;   // a single comparison
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 2: công tắc transistor — mã khởi đầu, chạy bộ kiểm tra ==");
  CHECK("E12 floor của 10", e12_floor(10), 10);
  CHECK("E12 floor của 11 (về 10)", e12_floor(11), 10);
  CHECK("E12 floor của 99 (về 82)", e12_floor(99), 82);
  CHECK("E12 floor của 100", e12_floor(100), 100);
  CHECK("E12 floor của 371 (về 330)", e12_floor(371), 330);
  CHECK("E12 floor của 999 (về 820)", e12_floor(999), 820);
  CHECK("E12 floor của 1433 (về 1200)", e12_floor(1433), 1200);
  CHECK("Rb: relay 70 mA, chân 3,3 V, beta ép 10", rb_ohm(3300, 700, 70, 10), 330);
  CHECK("Rb: còi 30 mA, chân 5 V, beta ép 10", rb_ohm(5000, 700, 30, 10), 1200);
  CHECK("Rb: dải LED 150 mA, chân 3,3 V", rb_ohm(3300, 700, 150, 10), 150);
  CHECK("Rb: chân thấp hơn Vbe thì không bật được → 0", rb_ohm(500, 700, 70, 10), 0);
  CHECK("Rb: ic = 0 thì → 0", rb_ohm(3300, 700, 0, 10), 0);
  CHECK("dòng nền thật với 330 ohm (µA)", ib_ua(3300, 700, 330), 7878);
  CHECK("dòng nền 150 ohm từ 3,3 V (µA)", ib_ua(3300, 700, 150), 17333);
  CHECK("ib_ua: rb = 0 (ca lỗi của rb_ohm) → 0, không chia cho 0", ib_ua(3300, 700, 0), 0);
  CHECK("ib_ua: chân thấp hơn Vbe → 0", ib_ua(500, 700, 330), 0);
  CHECK("7878 µA có hợp mức chân 12 mA không", pin_ok(7878, 12), 1);
  CHECK("17333 µA vượt mức chân 12 mA", pin_ok(17333, 12), 0);
  CHECK("đúng bằng mức chân vẫn được", pin_ok(12000, 12), 1);
  CHECK("P_cond 2000 mA, 25 mΩ (mW)", p_cond_mw(2000, 25), 100);
  CHECK("P_cond 5000 mA, 25 mΩ (mW)", p_cond_mw(5000, 25), 625);
  CHECK("P_cond 10000 mA, 25 mΩ (mW)", p_cond_mw(10000, 25), 2500);
  CHECK("P_cond 65000 mA, 25 mΩ — i² vượt 32 bit (mW)", p_cond_mw(65000, 25), 105625);
  CHECK("Tj: 25 °C, 625 mW, 62 °C/W", tj_c(25, 625, 62), 64);
  CHECK("Tj: 25 °C, 0 mW", tj_c(25, 0, 62), 25);
  CHECK("Tj: 40 °C, 2500 mW, 8 °C/W (có tản nhiệt)", tj_c(40, 2500, 8), 60);
  CHECK("cổng 3,3 V so với mức bảo đảm 4,5 V", mosfet_on(3300, 4500), 0);
  CHECK("cổng 5 V so với mức bảo đảm 4,5 V", mosfet_on(5000, 4500), 1);
  CHECK("cổng 3,3 V so với mức bảo đảm 2,5 V", mosfet_on(3300, 2500), 1);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>First run (shortened): only 6 GREEN lines because the functions return 0 (their correct answer is also 0):</p>
<div class="out">== Thử thách 2: công tắc transistor — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    E12 floor của 10: được 0, cần 10
  ĐỎ    E12 floor của 11 (về 10): được 0, cần 10
  ĐỎ    E12 floor của 99 (về 82): được 0, cần 82
  ĐỎ    E12 floor của 100: được 0, cần 100
  ĐỎ    E12 floor của 371 (về 330): được 0, cần 330
…
KẾT QUẢ: 6/29 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout warn"><p><strong>The numbers in the challenge are ASSUMPTIONS for practice.</strong> Rds(on) 25 mΩ, Rθ 62 °C/W, a pin limit of 12 mA and a forced beta of 10 are examples; in a real project you take them from the datasheet of <em>exactly the part</em> you use, at <em>exactly the gate voltage</em> you supply. The pin limits of the ATmega328P: 40 mA per pin absolute maximum (section 28.1), and the VOL/VOH levels are tested at 20 mA and 5 V (section 28.2) — so 20 mA is the usual design level for the UNO; 3.3 V chips are usually lower, see the datasheet of your chip.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — rounding Rb up.</strong> You calculate 371 Ω and pick 390 Ω "to make it round"; the base current is then <em>below</em> what is needed, the transistor leaves saturation, Vce rises and it gets hot. For a switch always round Rb <strong>down</strong> (a little extra base current), then check that the base current does not exceed the pin limit — exactly what <code>pin_ok</code> does.</p></div>

<h3>3️⃣ Challenge 3 — NAND only: NOT, AND, OR, NOR, XOR, a 1-bit and a 4-bit adder</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> you saw NAND built from four MOSFETs (two P in parallel, two N in series) and learned that it is a <strong>universal gate</strong> (it can build every logic function). Here you prove it in code: you may call only the function <code>nand1</code> (which counts the gates used); every other gate must be built from it.</p>
<p><strong>Task.</strong> Write <code>not_n</code>, <code>and_n</code>, <code>or_n</code>, <code>nor_n</code>, <code>xor_n</code>, <code>full_add</code> (a full 1-bit adder with carry in and out) and <code>add4</code> (a 4-bit adder). The test suite does not only check results but also <strong>counts NAND gates</strong>: NOT 1, AND 2, OR 3, NOR 4, XOR 4, the 1-bit adder 9, the 4-bit adder 36. A correct build that costs twice the gates is still RED — because in real silicon every gate is four transistors and costs area.</p>
<p class="note-ct">Starter code of challenge 3 — save it as <code>03-khoi-dau.c</code>. The function <code>nand1</code> is already written; you fix the others.</p>
<pre><code class="language-c">// Challenge 3 — NAND gates only: build NOT, AND, OR, NOR, XOR, a 1-bit adder and a 4-bit adder
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

uint32_t nand_count = 0;   // counts how many NAND gates were used
// The ONLY primitive allowed: every other function may only call nand1
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }

// NOT: tie both inputs of one NAND together
uint8_t not_n(uint8_t a) {
  return 0;   // one NAND with both inputs equal to a
}
// AND = NOT(NAND)
uint8_t and_n(uint8_t a, uint8_t b) {
  return 0;   // invert the result of nand1(a, b)
}
// OR = NAND(NOT a, NOT b) (De Morgan's law)
uint8_t or_n(uint8_t a, uint8_t b) {
  return 0;   // invert each input, then NAND
}
// NOR = NOT(OR)
uint8_t nor_n(uint8_t a, uint8_t b) {
  return 0;   // invert the result of or_n
}
// XOR with exactly 4 NAND gates: t = NAND(a,b); XOR = NAND(NAND(a,t), NAND(b,t))
uint8_t xor_n(uint8_t a, uint8_t b) {
  return 0;   // compute t once and reuse it twice
}
// Full 1-bit adder: sum = a XOR b XOR cin; returns the carry out = (a AND b) OR (cin AND (a XOR b)); exactly 9 NAND
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  return 0;   // two half-adders chained; t1 and t2 are reused for the carry
}
// 4-bit adder: four 1-bit adders chained by the carry; *cout is the carry out
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  return 0;   // loop i = 0..3, take the bit (x &gt;&gt; i) &amp; 1, assemble the result with |=
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

static uint32_t cost2(uint8_t (*f)(uint8_t, uint8_t)) { nand_count = 0; f(1, 0); return nand_count; }

int main(void) {
  puts("== Thử thách 3: chỉ dùng NAND — mã khởi đầu, chạy bộ kiểm tra ==");
  int bad_not = 0, bad_and = 0, bad_or = 0, bad_nor = 0, bad_xor = 0;
  for (int a = 0; a &lt;= 1; a++) {
    if (not_n(a) != !a) bad_not++;
    for (int b = 0; b &lt;= 1; b++) {
      if (and_n(a, b) != (a &amp;&amp; b)) bad_and++;
      if (or_n(a, b) != (a || b)) bad_or++;
      if (nor_n(a, b) != !(a || b)) bad_nor++;
      if (xor_n(a, b) != (a ^ b)) bad_xor++;
    }
  }
  CHECK("NOT đúng cả 2 tổ hợp (số tổ hợp sai)", bad_not, 0);
  CHECK("AND đúng cả 4 tổ hợp (số tổ hợp sai)", bad_and, 0);
  CHECK("OR đúng cả 4 tổ hợp (số tổ hợp sai)", bad_or, 0);
  CHECK("NOR đúng cả 4 tổ hợp (số tổ hợp sai)", bad_nor, 0);
  CHECK("XOR đúng cả 4 tổ hợp (số tổ hợp sai)", bad_xor, 0);
  nand_count = 0; not_n(1);
  CHECK("NOT tốn đúng 1 NAND", nand_count, 1);
  CHECK("AND tốn đúng 2 NAND", cost2(and_n), 2);
  CHECK("OR tốn đúng 3 NAND", cost2(or_n), 3);
  CHECK("NOR tốn đúng 4 NAND", cost2(nor_n), 4);
  CHECK("XOR tốn đúng 4 NAND", cost2(xor_n), 4);
  int bad_fa = 0; uint32_t fa_cost = 0;
  for (int v = 0; v &lt; 8; v++) {
    uint8_t a = (v &gt;&gt; 2) &amp; 1, b = (v &gt;&gt; 1) &amp; 1, c = v &amp; 1, s = 0;
    nand_count = 0;
    uint8_t co = full_add(a, b, c, &amp;s);
    fa_cost = nand_count;
    if (s != ((a + b + c) &amp; 1) || co != ((a + b + c) &gt;&gt; 1)) bad_fa++;
  }
  CHECK("bộ cộng 1 bit đúng cả 8 tổ hợp (số tổ hợp sai)", bad_fa, 0);
  CHECK("bộ cộng 1 bit tốn đúng 9 NAND", fa_cost, 9);
  int bad_add = 0;
  for (int x = 0; x &lt; 16; x++) for (int y = 0; y &lt; 16; y++) {
    uint8_t co = 0; uint8_t r = add4((uint8_t)x, (uint8_t)y, &amp;co);
    if (r != ((x + y) &amp; 15) || co != ((x + y) &gt;&gt; 4)) bad_add++;
  }
  CHECK("bộ cộng 4 bit đúng cả 256 cặp (số cặp sai)", bad_add, 0);
  uint8_t co = 0; nand_count = 0; add4(9, 7, &amp;co);
  CHECK("bộ cộng 4 bit tốn đúng 36 NAND", nand_count, 36);
  CHECK("9 + 7 = 16: bit nhớ ra = 1", co, 1);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>First run (shortened): 0/15 GREEN, as expected because every function returns 0:</p>
<div class="out">== Thử thách 3: chỉ dùng NAND — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    NOT đúng cả 2 tổ hợp (số tổ hợp sai): được 1, cần 0
  ĐỎ    AND đúng cả 4 tổ hợp (số tổ hợp sai): được 1, cần 0
  ĐỎ    OR đúng cả 4 tổ hợp (số tổ hợp sai): được 3, cần 0
  ĐỎ    NOR đúng cả 4 tổ hợp (số tổ hợp sai): được 1, cần 0
  ĐỎ    XOR đúng cả 4 tổ hợp (số tổ hợp sai): được 2, cần 0
…
KẾT QUẢ: 0/15 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Analogy.</strong> NAND is like a single kind of Lego brick that still builds everything: a house (AND), a bridge (OR), a whole city (adders, then a processor). Lesson 3.5 showed why manufacturers prefer NAND over NOR, and the name "NAND flash" of flash memory also comes from the way its cells are connected in series like a NAND network.</p></div>

<h3>4️⃣ Challenge 4 — Op-amp and ADC: gain, LSB step, ADC code and an integer SAR</h3>
<p>In lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6</a> you got three ideas: a non-inverting amplifier has gain <code>1 + Rf/Rg</code>; a 10-bit ADC with Vref = 5 V divides the range into 1024 steps, each (<strong>LSB</strong> — least significant bit, "the smallest step") about 4.88 mV wide; and a successive-approximation ADC (<strong>SAR</strong> — successive approximation register) settles one bit at a time from the top by trying a voltage and comparing.</p>
<p><strong>Task.</strong> Write six integer functions: <code>gain_x100</code> (gain times 100 to avoid fractions), <code>max_gain</code> (the largest integer gain that keeps the maximum signal within Vref), <code>lsb_uv</code>, <code>adc_code</code> (the ideal code, clamped to the range), <code>sar_code</code> (find the code with exactly the SAR algorithm, no real-number division) and <code>code_to_mv</code>. The test suite forces SAR to equal <code>adc_code</code> across more than 5000 voltage levels, including negative and over-range voltages.</p>
<p class="note-ct">Starter code of challenge 4 — save it as <code>04-khoi-dau.c</code>.</p>
<pre><code class="language-c">// Challenge 4 — Op-amp and ADC: gain, picking a gain, LSB step, ADC code, SAR
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Non-inverting amplifier gain: 1 + Rf/Rg, returned times 100 (e.g. 11.00 → 1100). rg &gt; 0
uint32_t gain_x100(uint32_t rf_ohm, uint32_t rg_ohm) {
  return 0;   // 100 + rf·100/rg
}
// Largest INTEGER gain such that the maximum signal vmax_mv after amplification is still ≤ vref_mv. Return 0 if vmax = 0 or vmax &gt; vref
uint32_t max_gain(uint32_t vref_mv, uint32_t vmax_mv) {
  return 0;   // integer-divide vref by vmax; handle vmax = 0 first
}
// LSB step (one code step) in µV: vref · 1000 / 2^bits, rounded down
uint32_t lsb_uv(uint32_t vref_mv, uint32_t bits) {
  return 0;   // shift by bits instead of dividing by 2^bits
}
// Ideal ADC code = floor(vin · 2^bits / vref), clamped to 0 .. 2^bits − 1 (negative vin → 0, vin ≥ vref → the largest code)
uint16_t adc_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  return 0;   // test negative vin first; widen to 64 bits when multiplying; clamp at the largest code
}
// Bit-by-bit SAR: from the top bit down to bit 0, try setting a bit; keep it if (trial · vref) ≤ (vin &lt;&lt; bits). Must equal adc_code
uint16_t sar_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  return 0;   // vin ≤ 0 gives 0; compare with 64-bit integers, no floating point
}
// Convert a code back to a voltage (mV), rounded down: code · vref / 2^bits
uint32_t code_to_mv(uint16_t code, uint32_t vref_mv, uint32_t bits) {
  return 0;   // multiply first, then shift right
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 4: op-amp và ADC — mã khởi đầu, chạy bộ kiểm tra ==");
  CHECK("độ lợi Rf 10k, Rg 1k (×100)", gain_x100(10000, 1000), 1100);
  CHECK("độ lợi Rf 0 (bám điện áp) (×100)", gain_x100(0, 1000), 100);
  CHECK("độ lợi Rf 40k, Rg 10k (×100)", gain_x100(40000, 10000), 500);
  CHECK("độ lợi nguyên tối đa: ref 5000, tín hiệu tới 250 mV", max_gain(5000, 250), 20);
  CHECK("độ lợi nguyên tối đa: ref 5000, tín hiệu tới 1500 mV", max_gain(5000, 1500), 3);
  CHECK("độ lợi nguyên tối đa: tín hiệu bằng ref", max_gain(5000, 5000), 1);
  CHECK("tín hiệu lớn hơn ref thì không khuếch đại được → 0", max_gain(5000, 6000), 0);
  CHECK("tín hiệu tối đa 0 → 0 (không chia cho 0)", max_gain(5000, 0), 0);
  CHECK("LSB 10 bit, ref 5000 mV (µV)", lsb_uv(5000, 10), 4882);
  CHECK("LSB 12 bit, ref 3300 mV (µV)", lsb_uv(3300, 12), 805);
  CHECK("LSB 8 bit, ref 5000 mV (µV)", lsb_uv(5000, 8), 19531);
  CHECK("mã ADC của 3300 mV (10 bit, ref 5000)", adc_code(3300, 5000, 10), 675);
  CHECK("mã ADC của 2500 mV (nửa thang)", adc_code(2500, 5000, 10), 512);
  CHECK("mã ADC của 0 mV", adc_code(0, 5000, 10), 0);
  CHECK("mã ADC của đúng 5000 mV bị kẹp ở 1023", adc_code(5000, 5000, 10), 1023);
  CHECK("mã ADC của 6000 mV (quá thang) bị kẹp ở 1023", adc_code(6000, 5000, 10), 1023);
  CHECK("mã ADC của −300 mV (âm) bằng 0", adc_code(-300, 5000, 10), 0);
  CHECK("mã ADC 12 bit của 1650 mV, ref 3300", adc_code(1650, 3300, 12), 2048);
  int bad = 0;
  for (int mv = -100; mv &lt;= 5100; mv++) if (sar_code(mv, 5000, 10) != adc_code(mv, 5000, 10)) bad++;
  CHECK("SAR bằng adc_code trên 5201 mức −100..5100 mV (số mức lệch)", bad, 0);
  bad = 0;
  for (int mv = 0; mv &lt;= 3300; mv += 7) if (sar_code(mv, 3300, 12) != adc_code(mv, 3300, 12)) bad++;
  CHECK("SAR 12 bit, ref 3300 cũng khớp (số mức lệch)", bad, 0);
  CHECK("đổi mã 675 về mV (ref 5000, 10 bit)", code_to_mv(675, 5000, 10), 3295);
  CHECK("đổi mã 1023 về mV", code_to_mv(1023, 5000, 10), 4995);
  uint32_t worst = 0;
  for (int mv = 0; mv &lt; 5000; mv++) {
    uint32_t back = code_to_mv(adc_code(mv, 5000, 10), 5000, 10);
    uint32_t err = (uint32_t)mv - back;
    if (err &gt; worst) worst = err;
  }
  printf("  (đo được: sai số lượng tử hoá lớn nhất = %u mV; 1 LSB = 4,88 mV)&#92;n", (unsigned)worst);
  CHECK("sai số lượng tử hoá lớn nhất ≤ 5 mV (1 = đúng)", worst &lt;= 5 ? 1 : 0, 1);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>First run (shortened): 6/23 GREEN. The last measurement line shows a "quantisation error of 4999 mV" — obvious, because an empty function always returns code 0:</p>
<div class="out">== Thử thách 4: op-amp và ADC — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    độ lợi Rf 10k, Rg 1k (×100): được 0, cần 1100
  ĐỎ    độ lợi Rf 0 (bám điện áp) (×100): được 0, cần 100
  ĐỎ    độ lợi Rf 40k, Rg 10k (×100): được 0, cần 500
  ĐỎ    độ lợi nguyên tối đa: ref 5000, tín hiệu tới 250 mV: được 0, cần 20
  ĐỎ    độ lợi nguyên tối đa: ref 5000, tín hiệu tới 1500 mV: được 0, cần 3
…
KẾT QUẢ: 6/23 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout danger"><p><strong>The voltage into an ADC must stay between 0 and Vref.</strong> Clamping the code at 1023 is just how the <em>mathematical function</em> handles it; on a real chip, putting a voltage above VCC or below ground on an ADC pin can damage it (see the −0.5 V to VCC + 0.5 V limit in section 28.1 of the ATmega328P datasheet). A sensor that outputs 12 V must go through a voltage divider first.</p></div>
<div class="callout warn"><p><strong>Safety margin: do not run right up to Vref.</strong> The lesson's <code>max_gain</code> only does the arithmetic "maximum signal × gain ≤ Vref". Give it exactly Vref and the top signal can land <em>exactly on</em> Vref (for example 1000 mV × 5 = 5000 mV), which a real circuit cannot do: (1) an op-amp on a single 5 V supply usually does not swing up to 5 V — an LM358 reaches only about 3.5 V (see "output voltage high" in its datasheet); (2) 1% resistors shift the gain and Vref is off by a few percent; both push the signal over the range and it is clamped at code 1023. The right way: <strong>compute the gain against about 0.9·Vref</strong> (call <code>max_gain(vref * 9 / 10, vmax)</code>, leaving ≈10–20% of Vref as headroom); <strong>choose a rail-to-rail output (RRIO) op-amp when running from a single 5 V supply</strong>; and <strong>check the op-amp's maximum output voltage in its datasheet</strong> at your own supply and load: it must be higher than the maximum amplified signal.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — amplifying too much.</strong> Seeing a sensor output only 250 mV, you pick a gain of 30 "to be safe". The maximum signal becomes 7500 mV, above Vref 5000 mV: every signal from about 167 mV up (5000 ÷ 30) sticks at code 1023 and can no longer be told apart. <code>max_gain</code> exists to stop exactly this: the maximum gain for 250 mV and Vref 5000 mV is 20, not 30. But 20 is the <em>theoretical ceiling</em> (250 mV × 20 = 5000 mV, exactly Vref): in practice use 18 (computed against 4500 mV) and an op-amp with a rail-to-rail output, or the top of the scale still saturates.</p></div>

<h3>💡 Hints — open one tier at a time</h3>
<p>Try on your own first. Read tier 1 only when stuck, then tier 2, then tier 3. Tier 3 is almost the solution — reading it ends your chance to work it out yourself.</p>
<table><thead><tr><th>Challenge</th><th>Tier 1 — direction</th><th>Tier 2 — closer</th><th>Tier 3 — near the solution</th></tr></thead><tbody>
<tr><td>1 · PN</td><td>Each function is a one-line formula. Look again at the Vf and Is formulas above, and remember that log in C is the natural logarithm.</td><td><code>vt_volt</code> is called again in the other three. <code>mv_per_decade</code> is <code>Vt · ln(10)</code> converted to mV (times 1000).</td><td><code>K_B * t_k / Q_E</code>; <code>vt * log(i / is + 1.0)</code>; <code>i / (exp(vf / vt) - 1.0)</code>.</td></tr>
<tr><td>2 · Transistor</td><td>mV ÷ mA gives ohm; mV ÷ ohm gives mA. E12: split the series into decades (10–82, 100–820…).</td><td>In <code>e12_floor</code>, multiply <code>scale</code> by 10 until <code>r &lt; 100 · scale</code>, then walk the twelve values. <code>mA² · mΩ</code> is 10⁻⁹ W: divide by 10⁶ for mW, adding 500 000 before dividing to round.</td><td>One <code>while</code> loop and one <code>for</code> loop; <code>(uint64_t)i_ma * i_ma * rds_mohm</code>; <code>(vpin - vbe) * beta / ic</code> then <code>e12_floor</code>.</td></tr>
<tr><td>3 · NAND</td><td>Start with NOT: tie the two NAND inputs together. Then AND = NOT(NAND). De Morgan: OR = NAND(NOT a, NOT b).</td><td>XOR with 4 gates: compute <code>t = nand1(a, b)</code> once, then use <code>t</code> twice. A 1-bit adder = two XORs chained, sharing <code>t1</code>, <code>t2</code> for the carry.</td><td><code>nand1(nand1(a, t), nand1(b, t))</code> for XOR; <code>sum</code> is XOR again; the carry is <code>nand1(t1, t2)</code>. The 4-bit adder is a for loop of 4 calls to <code>full_add</code>, passing the carry along.</td></tr>
<tr><td>4 · ADC</td><td>Code = vin · 2^bits ÷ vref, dropping the fraction. SAR: try setting each bit from the top, keep it if the trial code does not exceed the voltage.</td><td>Multiply integers first, divide after, and widen to 64 bits. The keep-the-bit condition needs no division: <code>trial · vref ≤ vin · 2^bits</code>. A negative or zero voltage → code 0.</td><td><code>((uint64_t)vin &lt;&lt; bits) / vref</code>, clamped at <code>(1u &lt;&lt; bits) - 1</code>; in SAR: <code>if ((uint64_t)trial * vref &lt;= ((uint64_t)vin &lt;&lt; bits)) code = trial;</code>.</td></tr>
</tbody></table>

<h3>📊 Grading rubric (10 points in total)</h3>
<p>Mark yourself before submitting; the grader (or a study partner) uses exactly this table.</p>
<table><thead><tr><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Challenge 1: 11/11 green (1.0); explains correctly why a diode curve looks as if it had a "threshold" and where the 60 mV figure comes from (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 2: 27/27 green (1.0); explains why Rb is rounded down and why 64 bits are needed in <code>p_cond_mw</code> (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 3: 15/15 green (1.0); says why NAND is a universal gate and why the gate count is also a criterion (0.5)</td><td>1.5</td></tr>
<tr><td>Challenge 4: 23/23 green (1.0); explains why the maximum quantisation error is one LSB and why you must not amplify beyond Vref (0.5)</td><td>1.5</td></tr>
<tr><td>🛠 Project milestone 3: a power-stage table with Rb or Vgs, P, Tj and an alternative part (1.0); ≥ 8 green tests including one boundary case of the topic (1.0); an ADC chain with gain, LSB at the sensor and a code threshold (0.75); the topic's condition written in NAND with a full truth table and gate count (0.5); a diode/flyback protection review (0.25); one number cross-checked in a simulator (0.5)</td><td>4.0</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>These are the function bodies after filling them in; the test-suite part does not change. Run again: you see 11/11, 27/27, 15/15 and 23/23 GREEN.</p>
<h4>Challenge 1</h4>
<pre><code class="language-c">#define K_B 1.380649e-23   // Boltzmann constant, J/K (exact SI value)
#define Q_E 1.602176634e-19 // electron charge, C (exact SI value)

// Thermal voltage Vt = k·T/q in volts; T in kelvin
double vt_volt(double t_k) {
  return K_B * t_k / Q_E;
}

// Forward voltage Vf for current i: Vf = Vt · ln(i / Is + 1)
double vf_volt(double i_a, double is_a, double t_k) {
  return vt_volt(t_k) * log(i_a / is_a + 1.0);
}

// Invert the formula: from a measured (i, Vf), get Is = i / (exp(Vf/Vt) − 1)
double is_from_vf(double i_a, double vf_v, double t_k) {
  return i_a / (exp(vf_v / vt_volt(t_k)) - 1.0);
}

// Millivolts of extra Vf for a tenfold current: Vt · ln(10) in mV
double mv_per_decade(double t_k) {
  return vt_volt(t_k) * log(10.0) * 1000.0;
}</code></pre>
<div class="out">== Thử thách 1: tiếp giáp PN — lời giải, chạy bộ kiểm tra ==
  XANH  Vt ở 300 K (V)
  XANH  Vt ở 0 K = 0
  XANH  Vt tỉ lệ thuận với T (350 K / 300 K)
  XANH  Vf ở 10 mA với Is = 1e-14 A, 300 K (V)
  XANH  Vf ở 1 µA với Is = 1e-14 A, 300 K (V)
  XANH  dòng gần 0 thì Vf gần 0 (i = 1e-20 A)
  XANH  Is = 1e-14 A khôi phục từ (10 mA, Vf) (đơn vị 1e-14)
  XANH  Is = 3e-13 A khôi phục (đơn vị 1e-13)
  XANH  mV mỗi thập phân ở 300 K
  XANH  mV mỗi thập phân ở 0 K = 0
  XANH  dòng ×10 thì Vf tăng đúng mv_per_decade (10 mA → 100 mA)
KẾT QUẢ: 11/11 XANH — hết đỏ</div>
<p>The 59.53 mV per decade is exactly <code>Vt · ln 10</code> at 300 K; seeing a diode "rise 60 mV when the current grows tenfold" is exactly that. When a diode warms up, Vt rises but Is rises much faster, so at the same current Vf actually <em>falls</em> — the subject of lesson 3.2 section 4, not part of these four functions.</p>
<h4>Challenge 2</h4>
<pre><code class="language-c">// LARGEST E12 value that does not exceed r (r ≥ 10 ohm). E12 = 10 12 15 18 22 27 33 39 47 56 68 82, then times 10, 100…
uint32_t e12_floor(uint32_t r) {
  static const uint32_t e12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  uint32_t scale = 1, best = 0;
  while (r &gt;= 100u * scale) scale *= 10;
  for (int i = 0; i &lt; 12; i++)
    if (e12[i] * scale &lt;= r) best = e12[i] * scale;
  return best;
}

// Base resistor for an NPN switch: Rb = (Vpin − Vbe) · beta / Ic, then round DOWN to E12. Return 0 if vpin ≤ vbe or ic = 0.
uint32_t rb_ohm(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t ic_ma, uint32_t beta) {
  if (vpin_mv &lt;= vbe_mv || ic_ma == 0) return 0;
  return e12_floor((vpin_mv - vbe_mv) * beta / ic_ma);
}

// Real base current (µA) with resistor rb: (Vpin − Vbe) / rb, times 1000 for µA. Return 0 if rb = 0 (never divide by 0: rb_ohm returns 0 in its error cases) or vpin ≤ vbe
uint32_t ib_ua(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t rb) {
  if (rb == 0 || vpin_mv &lt;= vbe_mv) return 0;
  return (vpin_mv - vbe_mv) * 1000u / rb;
}

// 1 if the current ib (µA) does not exceed the pin limit limit_ma (mA), else 0
int pin_ok(uint32_t ib, uint32_t limit_ma) {
  return ib &lt;= limit_ma * 1000u;
}

// Conduction loss in a MOSFET in mW, rounded: P = I² · Rds(on); i in mA, rds in mΩ
uint32_t p_cond_mw(uint32_t i_ma, uint32_t rds_mohm) {
  uint64_t x = (uint64_t)i_ma * i_ma * rds_mohm;
  return (uint32_t)((x + 500000u) / 1000000u);
}

// Estimated junction temperature (°C), rounded: Tj = Ta + P · Rθ, P in mW and Rθ in °C/W
int tj_c(int ta_c, uint32_t p_mw, uint32_t rtheta_cw) {
  return ta_c + (int)(((uint64_t)p_mw * rtheta_cw + 500u) / 1000u);
}

// 1 if the gate voltage from the pin (mV) is enough for the datasheet's Rds(on) guarantee: vgs_pin ≥ vgs_spec
int mosfet_on(uint32_t vgs_pin_mv, uint32_t vgs_spec_mv) {
  return vgs_pin_mv &gt;= vgs_spec_mv;
}</code></pre>
<div class="out">== Thử thách 2: công tắc transistor — lời giải, chạy bộ kiểm tra ==
  XANH  E12 floor của 10
  XANH  E12 floor của 11 (về 10)
  XANH  E12 floor của 99 (về 82)
  XANH  E12 floor của 100
  XANH  E12 floor của 371 (về 330)
  XANH  E12 floor của 999 (về 820)
  XANH  E12 floor của 1433 (về 1200)
  XANH  Rb: relay 70 mA, chân 3,3 V, beta ép 10
  XANH  Rb: còi 30 mA, chân 5 V, beta ép 10
  XANH  Rb: dải LED 150 mA, chân 3,3 V
  XANH  Rb: chân thấp hơn Vbe thì không bật được → 0
  XANH  Rb: ic = 0 thì → 0
  XANH  dòng nền thật với 330 ohm (µA)
  XANH  dòng nền 150 ohm từ 3,3 V (µA)
  XANH  ib_ua: rb = 0 (ca lỗi của rb_ohm) → 0, không chia cho 0
  XANH  ib_ua: chân thấp hơn Vbe → 0
  XANH  7878 µA có hợp mức chân 12 mA không
  XANH  17333 µA vượt mức chân 12 mA
  XANH  đúng bằng mức chân vẫn được
  XANH  P_cond 2000 mA, 25 mΩ (mW)
  XANH  P_cond 5000 mA, 25 mΩ (mW)
  XANH  P_cond 10000 mA, 25 mΩ (mW)
  XANH  P_cond 65000 mA, 25 mΩ — i² vượt 32 bit (mW)
  XANH  Tj: 25 °C, 625 mW, 62 °C/W
  XANH  Tj: 25 °C, 0 mW
  XANH  Tj: 40 °C, 2500 mW, 8 °C/W (có tản nhiệt)
  XANH  cổng 3,3 V so với mức bảo đảm 4,5 V
  XANH  cổng 5 V so với mức bảo đảm 4,5 V
  XANH  cổng 3,3 V so với mức bảo đảm 2,5 V
KẾT QUẢ: 29/29 XANH — hết đỏ</div>
<p>Note the 65 000 mA line: 65 000² = 4.225 billion still fits in 32 bits (2³² − 1 ≈ 4.29·10⁹), but multiplying by a further 25 mΩ gives ≈ 1.06·10¹¹, which exceeds 2³² − 1, so <code>uint64_t</code> is required. Forget the cast and exactly that line goes RED.</p>
<h4>Challenge 3</h4>
<pre><code class="language-c">uint32_t nand_count = 0;   // counts how many NAND gates were used
// The ONLY primitive allowed: every other function may only call nand1
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }

// NOT: tie both inputs of one NAND together
uint8_t not_n(uint8_t a) {
  return nand1(a, a);
}
// AND = NOT(NAND)
uint8_t and_n(uint8_t a, uint8_t b) {
  return not_n(nand1(a, b));
}
// OR = NAND(NOT a, NOT b) (De Morgan's law)
uint8_t or_n(uint8_t a, uint8_t b) {
  return nand1(not_n(a), not_n(b));
}
// NOR = NOT(OR)
uint8_t nor_n(uint8_t a, uint8_t b) {
  return not_n(or_n(a, b));
}
// XOR with exactly 4 NAND gates: t = NAND(a,b); XOR = NAND(NAND(a,t), NAND(b,t))
uint8_t xor_n(uint8_t a, uint8_t b) {
  uint8_t t = nand1(a, b);
  return nand1(nand1(a, t), nand1(b, t));
}
// Full 1-bit adder: sum = a XOR b XOR cin; returns the carry out = (a AND b) OR (cin AND (a XOR b)); exactly 9 NAND
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  uint8_t t1 = nand1(a, b);
  uint8_t s1 = nand1(nand1(a, t1), nand1(b, t1));
  uint8_t t2 = nand1(s1, cin);
  *sum = nand1(nand1(s1, t2), nand1(cin, t2));
  return nand1(t1, t2);
}
// 4-bit adder: four 1-bit adders chained by the carry; *cout is the carry out
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  uint8_t c = 0, r = 0, s;
  for (uint8_t i = 0; i &lt; 4; i++) {
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *cout = c;
  return r;
}</code></pre>
<div class="out">== Thử thách 3: chỉ dùng NAND — lời giải, chạy bộ kiểm tra ==
  XANH  NOT đúng cả 2 tổ hợp (số tổ hợp sai)
  XANH  AND đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  OR đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  NOR đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  XOR đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  NOT tốn đúng 1 NAND
  XANH  AND tốn đúng 2 NAND
  XANH  OR tốn đúng 3 NAND
  XANH  NOR tốn đúng 4 NAND
  XANH  XOR tốn đúng 4 NAND
  XANH  bộ cộng 1 bit đúng cả 8 tổ hợp (số tổ hợp sai)
  XANH  bộ cộng 1 bit tốn đúng 9 NAND
  XANH  bộ cộng 4 bit đúng cả 256 cặp (số cặp sai)
  XANH  bộ cộng 4 bit tốn đúng 36 NAND
  XANH  9 + 7 = 16: bit nhớ ra = 1
KẾT QUẢ: 15/15 XANH — hết đỏ</div>
<p>The 4-bit adder costs 36 NAND gates = 4 one-bit adders × 9 gates. If each CMOS NAND is 4 transistors (lesson 3.5), this 4-bit adder is about 144 transistors — tiny next to the billions in a modern chip, but the same principle.</p>
<h4>Challenge 4</h4>
<pre><code class="language-c">// Non-inverting amplifier gain: 1 + Rf/Rg, returned times 100 (e.g. 11.00 → 1100). rg &gt; 0
uint32_t gain_x100(uint32_t rf_ohm, uint32_t rg_ohm) {
  return 100u + rf_ohm * 100u / rg_ohm;
}
// Largest INTEGER gain such that the maximum signal vmax_mv after amplification is still ≤ vref_mv. Return 0 if vmax = 0 or vmax &gt; vref
uint32_t max_gain(uint32_t vref_mv, uint32_t vmax_mv) {
  if (vmax_mv == 0) return 0;
  return vref_mv / vmax_mv;
}
// LSB step (one code step) in µV: vref · 1000 / 2^bits, rounded down
uint32_t lsb_uv(uint32_t vref_mv, uint32_t bits) {
  return (vref_mv * 1000u) &gt;&gt; bits;
}
// Ideal ADC code = floor(vin · 2^bits / vref), clamped to 0 .. 2^bits − 1 (negative vin → 0, vin ≥ vref → the largest code)
uint16_t adc_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint64_t code = ((uint64_t)vin_mv &lt;&lt; bits) / vref_mv;
  uint32_t top = (1u &lt;&lt; bits) - 1u;
  return (uint16_t)(code &gt; top ? top : code);
}
// Bit-by-bit SAR: from the top bit down to bit 0, try setting a bit; keep it if (trial · vref) ≤ (vin &lt;&lt; bits). Must equal adc_code
uint16_t sar_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint16_t code = 0;
  for (int b = (int)bits - 1; b &gt;= 0; b--) {
    uint16_t trial = (uint16_t)(code | (1u &lt;&lt; b));
    if ((uint64_t)trial * vref_mv &lt;= ((uint64_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}
// Convert a code back to a voltage (mV), rounded down: code · vref / 2^bits
uint32_t code_to_mv(uint16_t code, uint32_t vref_mv, uint32_t bits) {
  return (uint32_t)(((uint64_t)code * vref_mv) &gt;&gt; bits);
}</code></pre>
<div class="out">== Thử thách 4: op-amp và ADC — lời giải, chạy bộ kiểm tra ==
  XANH  độ lợi Rf 10k, Rg 1k (×100)
  XANH  độ lợi Rf 0 (bám điện áp) (×100)
  XANH  độ lợi Rf 40k, Rg 10k (×100)
  XANH  độ lợi nguyên tối đa: ref 5000, tín hiệu tới 250 mV
  XANH  độ lợi nguyên tối đa: ref 5000, tín hiệu tới 1500 mV
  XANH  độ lợi nguyên tối đa: tín hiệu bằng ref
  XANH  tín hiệu lớn hơn ref thì không khuếch đại được → 0
  XANH  tín hiệu tối đa 0 → 0 (không chia cho 0)
  XANH  LSB 10 bit, ref 5000 mV (µV)
  XANH  LSB 12 bit, ref 3300 mV (µV)
  XANH  LSB 8 bit, ref 5000 mV (µV)
  XANH  mã ADC của 3300 mV (10 bit, ref 5000)
  XANH  mã ADC của 2500 mV (nửa thang)
  XANH  mã ADC của 0 mV
  XANH  mã ADC của đúng 5000 mV bị kẹp ở 1023
  XANH  mã ADC của 6000 mV (quá thang) bị kẹp ở 1023
  XANH  mã ADC của −300 mV (âm) bằng 0
  XANH  mã ADC 12 bit của 1650 mV, ref 3300
  XANH  SAR bằng adc_code trên 5201 mức −100..5100 mV (số mức lệch)
  XANH  SAR 12 bit, ref 3300 cũng khớp (số mức lệch)
  XANH  đổi mã 675 về mV (ref 5000, 10 bit)
  XANH  đổi mã 1023 về mV
  (đo được: sai số lượng tử hoá lớn nhất = 5 mV; 1 LSB = 4,88 mV)
  XANH  sai số lượng tử hoá lớn nhất ≤ 5 mV (1 = đúng)
KẾT QUẢ: 23/23 XANH — hết đỏ</div>
<p>The measurement line shows: the largest quantisation error is 5 mV, about one LSB (4.88 mV) — exactly the theory. To measure more finely you amplify first (fit the sensor to the ADC range), you do not add "virtual bits" in software.</p>

<h3>🚀 Extra challenges (for those who want to go further)</h3>
<ol>
<li><strong>The steady temperature including self-heating.</strong> Rds(on) rises as the MOSFET gets hot, so <code>tj_c</code> from challenge 2 (which ignores this) is lower than reality. Write an iterative <code>steady_tj</code>: <code>Rds(T) = rds25 · (1 + alpha · (T − 25))</code>, <code>P = I² · Rds(T)</code>, <code>Tj = Ta + P · Rθ</code>, until Tj stops changing; return −1 if it exceeds the limit.</li>
<li><strong>A signed-overflow flag.</strong> Your 4-bit adder does not warn that 7 + 1 "becomes" −8 if you read the numbers as signed. The two's-complement rule: overflow occurs when the carry <em>into</em> the top bit differs from the carry <em>out of</em> the top bit. Add that flag with your NAND/XOR.</li>
</ol>
<p class="note-ct">Suggested solution — the file <code>06-them.c</code>, which needs <code>lab3.h</code> (the four solutions joined). Every number in part (a) is an ASSUMPTION stated at the head of the output.</p>
<pre><code class="language-c">// (a) Rds(on) rises when hot: Rds(T) = rds25 · (1 + alpha · (T − 25)); power P = I² · Rds(T); Tj = Ta + P · Rθ. Iterate until Tj stops changing; return −1 if it exceeds tj_max.
double steady_tj(double i_a, double rds25_ohm, double alpha, double ta, double rtheta, double tj_max) {
  double tj = ta;
  for (int k = 0; k &lt; 500; k++) {
    double p = i_a * i_a * rds25_ohm * (1.0 + alpha * (tj - 25.0));
    double next = ta + p * rtheta;
    if (next &gt; tj_max) return -1.0;
    if (fabs(next - tj) &lt; 1e-6) return next;
    tj = next;
  }
  return tj;
}
// (b) Signed (two's complement) 4-bit add: overflow when the carry INTO the top bit differs from the carry OUT of the top bit. Use only nand1/xor_n.
uint8_t add4_ov(uint8_t x, uint8_t y, uint8_t *ov) {
  uint8_t c = 0, r = 0, s, c_in_top = 0;
  for (uint8_t i = 0; i &lt; 4; i++) {
    if (i == 3) c_in_top = c;
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *ov = xor_n(c_in_top, c);
  return r;
}</code></pre>
<div class="out">== Thử thách thêm (a): nhiệt độ cân bằng khi Rds(on) tăng theo nhiệt (GIẢ ĐỊNH: 25 mΩ ở 25 °C, alpha 0,007 /°C, Ta 40 °C, 62 °C/W, giới hạn 150 °C) ==
  1.0 A: ước tính nguội 41.5 C ; có tính nóng lên -&gt; 41.7 C
  2.0 A: ước tính nguội 46.2 C ; có tính nóng lên -&gt; 47.2 C
  5.0 A: ước tính nguội 78.8 C ; có tính nóng lên -&gt; 98.8 C
  8.0 A: ước tính nguội 139.2 C ; có tính nóng lên -&gt; VƯỢT 150 C
== Thử thách thêm (b): cờ tràn có dấu 4 bit (phạm vi −8..7) ==
    3 +   4 =   7 (4 bit cho   7) cờ tràn = 0 đúng
    7 +   1 =   8 (4 bit cho  -8) cờ tràn = 1 đúng
    5 +   5 =  10 (4 bit cho  -6) cờ tràn = 1 đúng
   -8 +  -1 =  -9 (4 bit cho   7) cờ tràn = 1 đúng
   -3 +  -4 =  -7 (4 bit cho  -7) cờ tràn = 0 đúng
   -8 +   7 =  -1 (4 bit cho  -1) cờ tràn = 0 đúng
    6 +  -6 =   0 (4 bit cho   0) cờ tràn = 0 đúng
  kiểm cả 256 cặp: số cặp cờ tràn sai = 0</div>

<h3>🛠 Project milestone 3 — The power stage, measurement chain and logic of your own topic</h3>
<p class="note-ct">This milestone applies chapter 3 to <strong>the topic you registered in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, following Milestone 1 (the electrical budget, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">lesson 1.6</a>) and Milestone 2 (the parts list, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-6-lab">lesson 2.6</a>). If you have not registered yet, pick one of the nine topics now or invent your own. A self-chosen topic follows the same requirements; if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h4>✅ Required</h4>
<ol>
<li><strong>The power-stage table</strong> in <code>docs/cong-suat.md</code>: one row for each load of your topic (LED strip, motor, relay, buzzer…): voltage, maximum current, the <strong>switch chosen</strong> (BJT, MOSFET or an isolated relay module) and why. For a BJT: the E12 Rb (function <code>rb_ohm</code>), the base current, compared with the pin limit. For a MOSFET: the Vgs your pin supplies against the Vgs at which the datasheet guarantees Rds(on) (<code>mosfet_on</code>), P and Tj (<code>p_cond_mw</code>, <code>tj_c</code>). For a MOSFET also write down the <strong>gate pull-down resistor to GND, Rpd (10–100 kΩ)</strong> and the <strong>series gate resistor Rg (≈100–470 Ω)</strong>: Rpd holds the gate low while the MCU pin is still floating at power-up or reset (without it the gate may open by itself and the load switches on unexpectedly); Rg limits the gate-charging current and damps ringing. Write down <strong>one alternative part number</strong> with the same specifications (in case of shortage).</li>
<li><strong>Pure functions + tests:</strong> <code>firmware/parts3.c</code> holds the functions you use (taken from the four solutions) and <code>test_parts3.c</code> has <strong>at least 8 tests</strong> that run green, including at least one boundary case of <em>your own topic</em>. Paste the output into <code>docs/ket-qua-kiem-thu-3.txt</code>.</li>
<li><strong>The ADC chain</strong> in <code>docs/adc.md</code>: the main analog sensor of your topic, its output range (quote the datasheet, name and section), Vref, the gain chosen with <code>max_gain</code> and the real Rf/Rg (<code>gain_x100</code>), 1 LSB converted to the sensor's own unit, and <strong>at least one threshold</strong> (warning, cut-off) converted to an ADC code. The gain part must state clearly: <strong>computed against ≈0.9·Vref, with ≈10–20% of Vref as headroom</strong> (not packed right up to Vref); <strong>the op-amp must be rail-to-rail (RRIO) when running from a single 5 V supply</strong>; and the op-amp's maximum output voltage (quote the datasheet, name and section) is higher than the maximum amplified signal. If your topic has no analog sensor, use a battery voltage through a voltage divider.</li>
<li><strong>The main condition in NAND:</strong> write the most important safety or enable condition of your topic (at least 2 inputs) using only <code>nand1</code>; paste a truth table covering every combination, run for real, and the NAND gate count; work out how many 74HC00 chips are needed (4 gates each).</li>
<li><strong>Protection review:</strong> say where a diode is needed (reverse-polarity protection, flyback across a coil, pin protection) or why not. For a reverse-polarity diode use <code>vf_volt</code> with your own stated assumptions to estimate the heat (remember it is an ideal model that underestimates; <strong>always take Vf at the real operating current from the datasheet</strong>), then compare with another solution (a P-channel MOSFET, lesson 3.4).</li>
<li><strong>Run it in a simulator:</strong> paste one of your functions into a Wokwi sketch, or build your transistor switch on Falstad, and compare one number with the program on your machine; save a screenshot or the sketch in the repo.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Use <code>steady_tj</code> (the extra challenge) for the largest load of your topic and say whether a heat sink is needed.</li><li>Add the overflow flag to your adder and use it to test the boundary of one counter in your topic.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build at Milestone 3</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>A large 12 V lamp through a MOSFET; the condition "allow red when the time is up and nobody is crossing" in NAND; a light sensor for night mode through the ADC.</td></tr>
<tr><td>Mini elevator</td><td>The motor or servo through a MOSFET/driver, P and Tj at the start-up current; the run condition "door closed AND not overloaded" in NAND.</td></tr>
<tr><td>Code + card door lock</td><td>The lock bolt (a coil) through a BJT or MOSFET + flyback diode; the unlock condition "code correct AND not locked out after too many mistakes"; backup battery voltage through a divider and the ADC.</td></tr>
<tr><td>Weather / air-quality station</td><td>An analog sensor chain: gain, LSB in degrees C or the sensor's unit, a warning threshold; the extraction fan through a MOSFET.</td></tr>
<tr><td>Smart home</td><td>An isolated relay module driven by a BJT or MOSFET (calculate Rb or Vgs); the condition "hot AND someone present"; 220 V loads ONLY simulated or with a supervisor.</td></tr>
<tr><td>Line-following car</td><td>Two motors through MOSFETs or an H-bridge; the black/white threshold of the reflective sensor converted to an ADC code; compare with a hardware comparator.</td></tr>
<tr><td>Obstacle-avoiding car</td><td>The motor driver and Tj; the stop condition "obstacle near OR sensor fault" in NAND; battery measured by the ADC.</td></tr>
<tr><td>Self-balancing two-wheel robot (hard — cut down)</td><td>Only the power stage: motor current, MOSFET, P and Tj, and a battery-voltage measurement chain.</td></tr>
<tr><td>Self-driving mini car with a camera (hard — cut down)</td><td>Separate the motor power stage from the embedded computer's supply; the "emergency stop" condition in NAND; battery through the ADC; a reverse-polarity diode.</td></tr>
<tr><td>IoT device fleet with OTA</td><td>The condition "allow an update when the battery is sufficient AND the supply is stable" in NAND; battery through the ADC; a reverse-polarity diode; a status LED through a BJT.</td></tr>
<tr><td>Self-chosen</td><td>List every load, every analog sensor and every logic condition of your topic; follow the common requirements.</td></tr>
</tbody></table>
<h4>▶️ Minimal working example — sample topic “Self-dimming 12 V LED strip for a study corner”</h4>
<p class="note-ct">The sample topic is deliberately not one of the nine suggested topics: it shows the moves, not the answer for yours. Every figure is an <strong>example with assumptions</strong>: a 5 V UNO pin; a 12 V LED strip drawing 1200 mA; a MOSFET assumed to guarantee Rds(on) 25 mΩ at Vgs 4.5 V, Rθ 62 °C/W, 40 °C inside the lamp housing; a 30 mA buzzer through a BJT; an ideal-model reverse-polarity diode with Is = 1e-9 A (an underestimate, see part C); an analog temperature sensor of 10 mV/°C up to 100 °C. The file <code>05-mau-moc.c</code> uses <code>lab3.h</code> (the four solutions) plus one <code>main</code> function; below are <code>main</code> and the output as actually run.</p>
<pre><code class="language-c">#define BIT_SET(reg, b)   ((reg) |= (uint8_t)(1u &lt;&lt; (b)))
#define BIT_CLEAR(reg, b) ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (b)))
static uint8_t DDRB = 0, PORTB = 0;   // FAKE registers on the computer: the same notation as real AVR code
#define PB1 1                         // UNO pin 9 = bit 1 of port B

int main(void) {
  puts("== Mốc 3 mẫu: đèn dải LED 12 V tự điều sáng (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==");
  puts("-- A. MOSFET công tắc phía thấp cho dải LED 12 V / 1200 mA (chân UNO 5 V) --");
  const uint32_t I_MA = 1200, VGS_PIN = 5000, VGS_SPEC = 4500, RDS_MOHM = 25, RTH = 62;
  const int TA = 40;   // temperature inside the lamp housing (assumed)
  uint32_t p = p_cond_mw(I_MA, RDS_MOHM);
  printf("cổng %u mV so với mức bảo đảm %u mV -&gt; mosfet_on = %d&#92;n", (unsigned)VGS_PIN, (unsigned)VGS_SPEC, mosfet_on(VGS_PIN, VGS_SPEC));
  printf("P_cond = %u mW ; Tj = %d C (Ta %d C, %u C/W, không tản nhiệt)&#92;n", (unsigned)p, tj_c(TA, p, RTH), TA, (unsigned)RTH);
  printf("nếu chỉ có chân 3,3 V thì mosfet_on = %d -&gt; phải đổi linh kiện hoặc dùng mạch lái cổng&#92;n", mosfet_on(3300, VGS_SPEC));

  puts("-- B. Còi báo lỗi 30 mA qua BJT NPN, beta ép 10 --");
  uint32_t rb = rb_ohm(5000, 700, 30, 10), ib = ib_ua(5000, 700, rb);
  printf("Rb = %u ohm (E12), dòng nền %u uA, trong mức chân 20 mA: %s&#92;n", (unsigned)rb, (unsigned)ib, pin_ok(ib, 20) ? "có" : "KHÔNG");

  puts("-- C. Diode chống cắm ngược nối trên đường tải (Is giả định 1e-9 A, 300 K) --");
  double vf = vf_volt(1.2, 1e-9, 300.0);
  printf("Vf ở 1,2 A = %.3f V -&gt; toả %.2f W trên diode; mỗi lần dòng tăng 10 lần thì Vf cộng thêm %.1f mV&#92;n", vf, vf * 1.2, mv_per_decade(300.0));
  puts("LƯU Ý: mô hình lý tưởng bỏ qua điện trở nối tiếp nên ĐÁNH GIÁ THẤP; diode thật (1N400x) ở 1,2 A ~ 0,9-1,1 V (~1,1-1,3 W), Schottky ~ 0,4-0,5 V -&gt; luôn lấy Vf ở đúng dòng từ datasheet");

  puts("-- D. Cảm biến nhiệt analog 10 mV/C (tối đa 100 C = 1000 mV) sau op-amp không đảo --");
  uint32_t g = max_gain(5000 * 9 / 10, 1000);   // use 0.9·Vref = 4500 mV: leave ~10-20% headroom for the op-amp, resistor error, Vref
  uint32_t gx = gain_x100(30000, 10000);
  printf("độ lợi nguyên tối đa = %u ; Rf 30k, Rg 10k cho độ lợi x100 = %u&#92;n", (unsigned)g, (unsigned)gx);
  printf("1 LSB ở chân ADC = %u uV, quy về cảm biến = %u uV = %u m-C&#92;n", (unsigned)lsb_uv(5000, 10), (unsigned)(lsb_uv(5000, 10) * 100 / gx), (unsigned)(lsb_uv(5000, 10) * 100 / gx * 1000 / 10000));
  int32_t limit_mv = 800 * 4;   // 80 C -&gt; 800 mV at the sensor -&gt; 3200 mV at the ADC pin (gain 4)
  printf("ngưỡng ngắt quá nhiệt 80 C -&gt; %d mV ở chân ADC -&gt; mã %u (SAR cho %u)&#92;n", (int)limit_mv, adc_code(limit_mv, 5000, 10), sar_code(limit_mv, 5000, 10));

  puts("-- E. Điều kiện bật đèn chỉ bằng NAND: tối VÀ KHÔNG bị công tắc tắt --");
  puts("  tối công_tắc_tắt | đèn   (số NAND)");
  for (int dark = 0; dark &lt;= 1; dark++) for (int off = 0; off &lt;= 1; off++) {
    nand_count = 0;
    uint8_t on = and_n((uint8_t)dark, not_n((uint8_t)off));
    printf("   %d      %d       |  %d      (%u)&#92;n", dark, off, on, (unsigned)nand_count);
  }

  puts("-- F. Khởi tạo chân cổng MOSFET đúng thứ tự (thanh ghi giả) --");
  DDRB = 0; PORTB = 0;
  BIT_CLEAR(PORTB, PB1);   // 1) set the OFF level first
  BIT_SET(DDRB, PB1);      // 2) only then make it an output
  puts("(phần cứng đi kèm: Rpd 47 kohm cổng-&gt;GND giữ cổng ở mức thấp khi chân còn nổi lúc cấp điện/reset; Rg 220 ohm nối tiếp cổng hạn chế dòng sạc và dao động)");
  printf("DDRB = 0x%02X, PORTB = 0x%02X -&gt; chân 9: ngõ ra mức THẤP, MOSFET tắt&#92;n", DDRB, PORTB);
  BIT_SET(PORTB, PB1);
  printf("bật đèn: PORTB = 0x%02X -&gt; chân 9 ở mức CAO, cổng nhận 5 V&#92;n", PORTB);
  return 0;
}</code></pre>
<div class="out">== Mốc 3 mẫu: đèn dải LED 12 V tự điều sáng (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==
-- A. MOSFET công tắc phía thấp cho dải LED 12 V / 1200 mA (chân UNO 5 V) --
cổng 5000 mV so với mức bảo đảm 4500 mV -&gt; mosfet_on = 1
P_cond = 36 mW ; Tj = 42 C (Ta 40 C, 62 C/W, không tản nhiệt)
nếu chỉ có chân 3,3 V thì mosfet_on = 0 -&gt; phải đổi linh kiện hoặc dùng mạch lái cổng
-- B. Còi báo lỗi 30 mA qua BJT NPN, beta ép 10 --
Rb = 1200 ohm (E12), dòng nền 3583 uA, trong mức chân 20 mA: có
-- C. Diode chống cắm ngược nối trên đường tải (Is giả định 1e-9 A, 300 K) --
Vf ở 1,2 A = 0.540 V -&gt; toả 0.65 W trên diode; mỗi lần dòng tăng 10 lần thì Vf cộng thêm 59.5 mV
LƯU Ý: mô hình lý tưởng bỏ qua điện trở nối tiếp nên ĐÁNH GIÁ THẤP; diode thật (1N400x) ở 1,2 A ~ 0,9-1,1 V (~1,1-1,3 W), Schottky ~ 0,4-0,5 V -&gt; luôn lấy Vf ở đúng dòng từ datasheet
-- D. Cảm biến nhiệt analog 10 mV/C (tối đa 100 C = 1000 mV) sau op-amp không đảo --
độ lợi nguyên tối đa = 4 ; Rf 30k, Rg 10k cho độ lợi x100 = 400
1 LSB ở chân ADC = 4882 uV, quy về cảm biến = 1220 uV = 122 m-C
ngưỡng ngắt quá nhiệt 80 C -&gt; 3200 mV ở chân ADC -&gt; mã 655 (SAR cho 655)
-- E. Điều kiện bật đèn chỉ bằng NAND: tối VÀ KHÔNG bị công tắc tắt --
  tối công_tắc_tắt | đèn   (số NAND)
   0      0       |  0      (3)
   0      1       |  0      (3)
   1      0       |  1      (3)
   1      1       |  0      (3)
-- F. Khởi tạo chân cổng MOSFET đúng thứ tự (thanh ghi giả) --
(phần cứng đi kèm: Rpd 47 kohm cổng-&gt;GND giữ cổng ở mức thấp khi chân còn nổi lúc cấp điện/reset; Rg 220 ohm nối tiếp cổng hạn chế dòng sạc và dao động)
DDRB = 0x02, PORTB = 0x00 -&gt; chân 9: ngõ ra mức THẤP, MOSFET tắt
bật đèn: PORTB = 0x02 -&gt; chân 9 ở mức CAO, cổng nhận 5 V</div>
<p>Read the output like a designer: (A) a 5 V pin is enough to open the MOSFET and the conduction loss is only 36 mW, so no heat sink — but only for <em>this assumed part</em>; switch to a 3.3 V pin and it is no longer enough. (C) the reverse-polarity diode in the load path dissipates about 0.65 W at 1.2 A under this assumption — but that is an <em>ideal model that underestimates</em>: the Shockley formula ignores the diode's series resistance, so a real rectifier diode (1N400x) at 1.2 A typically drops about 0.9–1.1 V and dissipates about 1.1–1.3 W, a Schottky about 0.4–0.5 V; do not take 0.54 V as real, and always take Vf at the real current from the datasheet. Either way it is far more than the MOSFET in (A), which is why high-current designs often use a P-channel MOSFET for reverse protection. (D) For a 1000 mV maximum sensor the gain is computed against 0.9·Vref = 4500 mV, which gives gain 4: a 4000 mV maximum signal that leaves 1000 mV (20% of Vref) of headroom for 1% resistor error, a shifted Vref and the op-amp's real output swing (it needs a rail-to-rail op-amp; an LM358 reaches only about 3.5 V on a 5 V supply, so it is not enough); each ADC step is then about 0.12 °C at the sensor. (F) Rpd and Rg are the hardware that goes with the pin-setup order: at power-up or reset the MCU pin is still an input (floating), so nothing forces the gate to a level; Rpd pulls the gate to 0 V so the MOSFET does not open by itself, while writing PORTB low <em>first</em> and only then setting DDRB as output avoids a brief high glitch on the gate the moment the pin becomes an output. (E) NAND builds the lamp-on condition: three gates for every combination.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li>The power-stage table covers every load, and each number in it traces back to one line of program output or to a named datasheet section</li>
<li><code>test_parts3.c</code> has ≥ 8 green tests, and you have tried making one function return 0 to be sure your tests go RED when a function is wrong</li>
<li>The NAND truth table covers every combination and the gate count is stated; the ADC chain has one threshold converted to a code, and SAR gives the same code as <code>adc_code</code></li>
<li>One number is cross-checked between the computer and a simulator, with a screenshot or sketch in the repo</li>
</ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshot of the result (test output or a simulator picture)</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>

<h3>🔌 Try it in a simulator</h3>
<p>The program on your computer gives you the number; a simulator lets you <em>see</em> the same number on a circuit. No hardware and no installation needed. Wokwi runs a new project without signing in (saving and sharing need an account); Falstad needs no account; Tinkercad needs a free Autodesk account — register yourself if you want to use it, this lesson does not show how to create accounts.</p>
<h4>A. Wokwi — ADC, SAR and NAND running on a virtual Arduino UNO</h4>
<p>Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, add parts with the "+" button (potentiometer, push buttons, LEDs, resistors), wire them as in the table, paste the sketch into the file <code>sketch.ino</code> and press run.</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>⇒ Connect to</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>one outer end</td><td>⇒ 5V of the UNO</td></tr>
<tr><td>Potentiometer</td><td>the other outer end</td><td>⇒ GND</td></tr>
<tr><td>Potentiometer</td><td>middle pin (SIG)</td><td>⇒ A0</td></tr>
<tr><td>Push button A</td><td>one pin / the other pin</td><td>⇒ D2 / GND</td></tr>
<tr><td>Push button B</td><td>one pin / the other pin</td><td>⇒ D3 / GND</td></tr>
<tr><td>Red LED + 220 Ω resistor</td><td>anode (through 220 Ω) / cathode</td><td>⇒ D8 / GND</td></tr>
<tr><td>Green LED + 220 Ω resistor</td><td>anode (through 220 Ω) / cathode</td><td>⇒ D9 / GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// 07-wokwi-lab3.ino — Wokwi (Arduino UNO): potentiometer -&gt; ADC -&gt; software SAR; two buttons -&gt; a NAND gate written in software -&gt; LED; PWM -&gt; a second LED.
// (This sketch runs on Wokwi/real board — see 🔌; the nand and adc blocks are IDENTICAL to lab3.h running on the computer.)
#include &lt;stdint.h&gt;

const uint8_t PIN_A = 2, PIN_B = 3, PIN_Y = 8, PIN_PWM = 9;   // button A, button B, NAND LED, PWM LED
const uint32_t VREF_MV = 5000;                                 // the UNO supplies 5 V as the ADC reference

uint32_t nand_count = 0;   // counts how many NAND gates were used
// The ONLY primitive allowed: every other function may only call nand1
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }

// NOT: tie both inputs of one NAND together
uint8_t not_n(uint8_t a) {
  return nand1(a, a);
}
// AND = NOT(NAND)
uint8_t and_n(uint8_t a, uint8_t b) {
  return not_n(nand1(a, b));
}
// OR = NAND(NOT a, NOT b) (De Morgan's law)
uint8_t or_n(uint8_t a, uint8_t b) {
  return nand1(not_n(a), not_n(b));
}
// NOR = NOT(OR)
uint8_t nor_n(uint8_t a, uint8_t b) {
  return not_n(or_n(a, b));
}
// XOR with exactly 4 NAND gates: t = NAND(a,b); XOR = NAND(NAND(a,t), NAND(b,t))
uint8_t xor_n(uint8_t a, uint8_t b) {
  uint8_t t = nand1(a, b);
  return nand1(nand1(a, t), nand1(b, t));
}
// Full 1-bit adder: sum = a XOR b XOR cin; returns the carry out = (a AND b) OR (cin AND (a XOR b)); exactly 9 NAND
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  uint8_t t1 = nand1(a, b);
  uint8_t s1 = nand1(nand1(a, t1), nand1(b, t1));
  uint8_t t2 = nand1(s1, cin);
  *sum = nand1(nand1(s1, t2), nand1(cin, t2));
  return nand1(t1, t2);
}
// 4-bit adder: four 1-bit adders chained by the carry; *cout is the carry out
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  uint8_t c = 0, r = 0, s;
  for (uint8_t i = 0; i &lt; 4; i++) {
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *cout = c;
  return r;
}

// Non-inverting amplifier gain: 1 + Rf/Rg, returned times 100 (e.g. 11.00 → 1100). rg &gt; 0
uint32_t gain_x100(uint32_t rf_ohm, uint32_t rg_ohm) {
  return 100u + rf_ohm * 100u / rg_ohm;
}
// Largest INTEGER gain such that the maximum signal vmax_mv after amplification is still ≤ vref_mv. Return 0 if vmax = 0 or vmax &gt; vref
uint32_t max_gain(uint32_t vref_mv, uint32_t vmax_mv) {
  if (vmax_mv == 0) return 0;
  return vref_mv / vmax_mv;
}
// LSB step (one code step) in µV: vref · 1000 / 2^bits, rounded down
uint32_t lsb_uv(uint32_t vref_mv, uint32_t bits) {
  return (vref_mv * 1000u) &gt;&gt; bits;
}
// Ideal ADC code = floor(vin · 2^bits / vref), clamped to 0 .. 2^bits − 1 (negative vin → 0, vin ≥ vref → the largest code)
uint16_t adc_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint64_t code = ((uint64_t)vin_mv &lt;&lt; bits) / vref_mv;
  uint32_t top = (1u &lt;&lt; bits) - 1u;
  return (uint16_t)(code &gt; top ? top : code);
}
// Bit-by-bit SAR: from the top bit down to bit 0, try setting a bit; keep it if (trial · vref) ≤ (vin &lt;&lt; bits). Must equal adc_code
uint16_t sar_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint16_t code = 0;
  for (int b = (int)bits - 1; b &gt;= 0; b--) {
    uint16_t trial = (uint16_t)(code | (1u &lt;&lt; b));
    if ((uint64_t)trial * vref_mv &lt;= ((uint64_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}
// Convert a code back to a voltage (mV), rounded down: code · vref / 2^bits
uint32_t code_to_mv(uint16_t code, uint32_t vref_mv, uint32_t bits) {
  return (uint32_t)(((uint64_t)code * vref_mv) &gt;&gt; bits);
}

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);   // button wired from pin to GND: released = HIGH, pressed = LOW
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(PIN_Y, OUTPUT);
  pinMode(PIN_PWM, OUTPUT);
  Serial.begin(9600);
  uint8_t co;
  uint8_t r = add4(9, 7, &amp;co);    // self-test at start-up: 9 + 7 = 16 = 0 with carry 1
  Serial.print("add4 9+7 = "); Serial.print(r); Serial.print(" carry "); Serial.println(co);
}

void loop() {
  uint8_t a = !digitalRead(PIN_A);                 // pressed = 1
  uint8_t b = !digitalRead(PIN_B);
  digitalWrite(PIN_Y, nand1(a, b));                // LED lit unless BOTH buttons are pressed

  uint16_t raw = analogRead(A0);                   // 0..1023 from the real (or simulated) ADC
  uint32_t mv = code_to_mv(raw, VREF_MV, 10);
  uint16_t sar = sar_code((int32_t)mv, VREF_MV, 10);
  analogWrite(PIN_PWM, raw &gt;&gt; 2);                  // 0..255: LED brightness follows the potentiometer

  static uint32_t last = 0;
  if (millis() - last &gt;= 500) {                    // print every half second, without delay
    last = millis();
    Serial.print("raw="); Serial.print(raw);
    Serial.print(" mV="); Serial.print(mv);
    Serial.print(" sar="); Serial.print(sar);
    Serial.print(" lech="); Serial.println((int)raw - (int)sar);
  }
}</code></pre>
<p><strong>You will see</strong> (a description of the expected result, not output that was run): the Serial Monitor prints the first line <code>add4 9+7 = 0 carry 1</code> — your NAND adder is running on the virtual UNO. Then every half second a line <code>raw=… mV=… sar=… lech=…</code>. Turn the potentiometer to the middle: <code>raw</code> is about 512 and <code>mV</code> about 2500; <code>sar</code> equals <code>raw</code> or is smaller by exactly 1 (because <code>mV</code> was rounded down), so <code>lech</code> is 0 or 1. Turn it fully one way: <code>raw</code> goes to 0; fully the other way: <code>raw</code> nears 1023. The red LED is lit; holding both buttons turns it off, while holding only one keeps it lit — exactly the NAND truth table. The green LED brightens as you turn the potentiometer up (PWM). The <code>nand</code> and <code>adc</code> blocks in the sketch are verbatim copies of the solutions to challenges 3 and 4 (the logic is the same as the demo above; this part runs on Wokwi/a real board).</p>
<h4>B. Falstad — the transistor switch of challenge 2</h4>
<p>Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Build the low-side circuit of lesson 3.3: a 5 V source through a 70 Ω resistor (standing in for a relay coil) to the collector of an NPN transistor, the emitter to ground; a 3.3 V source through a 330 Ω resistor (the value <code>rb_ohm</code> gives in challenge 2 for a 70 mA load) to the base. Falstad's menu names may differ between versions (usually under "Active Components").</p>
<p><strong>You will see</strong> (expected): with the 3.3 V source on, the current through the 70 Ω "coil" is close to 70 mA (a little below 71 mA because some Vce remains) and Vce is small; when you raise Rb to about 10 kΩ the base current collapses and the transistor leaves saturation: Vce rises, the load current drops — exactly the "Rb too large" example of lesson 3.3. Falstad's default transistor model has its own hFE, so the exact numbers may differ slightly from the program — the trend is what matters.</p>
<h4>C. Tinkercad — following the IOT102 lab</h4>
<p>On Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>), rebuild IOT102 lesson 5.1: an Arduino UNO, a potentiometer to A0, an LED through a resistor to D9. Paste the sketch from part A (remove the two buttons if you like) and compare <code>raw</code> and <code>mV</code> with what your <code>adc_code</code> predicts. Tinkercad's value may differ by one code from the ideal formula — write that difference in the README as a "simulation result".</p>
<div class="callout danger"><p><strong>Safety when you move to real hardware.</strong> Never touch 220 V mains without a supervisor; the smart-home topic is simulated only or uses an isolated relay module. Never reverse a LiPo battery or short it. Never connect a motor, relay or large LED strip straight to a microcontroller pin: always go through a BJT/MOSFET/driver. A MOSFET is very sensitive to static: touch a grounded metal object before handling it.</p></div>
<div class="callout warn"><p><strong>Limits of simulation.</strong> Wokwi simulates the chip and LEDs very well but does not compute MOSFET temperature or the real noise on an ADC wire. Every temperature number in this lab comes from the program on your computer, not from Wokwi.</p></div>

<h3>Three real stories to remember: overflow, a missing lookup entry and scarce chips</h3>
<ul>
<li><strong>Ariane 5, flight 501 (4 June 1996).</strong> A conversion from a 64-bit real number to a 16-bit integer in the navigation software overflowed and the rocket self-destructed (according to the ESA inquiry board report; the same facts as lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6</a>). Link to this lab: <code>p_cond_mw</code> and <code>adc_code</code> have test cases with large and over-range numbers — precisely to catch this kind of fault. <em>How to prevent it:</em> give every calculation function boundary and out-of-range cases; use a wide enough type before multiplying.</li>
<li><strong>Pentium FDIV (1994).</strong> A maths professor, Thomas Nicely, found that some divisions by the Intel Pentium processor gave wrong results; according to Intel's explanation, the cause was a lookup table in the divider circuit missing a few entries, and Intel replaced chips for customers (see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> section 7 for sources). Link: challenge 3 runs all 256 pairs instead of trying a few that are "surely right". <em>How to prevent it:</em> test every combination when the input space is small; when it is too big, use formal verification and systematic test generation.</li>
<li><strong>The 2020–2023 chip shortage.</strong> During the shortage many semiconductor parts had very long delivery times or were scarce (according to industry reports; this lesson gives no numbers), and many teams had to change part numbers midway (as in lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a> section 9). Link: requirement 1 of Milestone 3 makes you write an alternative part with the same specifications. <em>How to prevent it:</em> choose by specification (Vds, Id, Rds(on) at Vgs, Qg) and write at least one equivalent part into the BOM in advance.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing a part without re-running the calculation.</strong> You swap in an "equivalent" MOSFET, but the new one only guarantees Rds(on) at Vgs 10 V while you supply 5 V: <code>mosfet_on</code> returns 0, the MOSFET conducts poorly, gets hot and may burn out. Every time a part number changes, re-run the functions with the new part's specifications.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Schematic and calculation review (design review).</strong> Each power load is reviewed: maximum current, type of switch, the real gate voltage against the datasheet's guaranteed voltage, Tj at the worst ambient temperature. The reviewer asks for the spreadsheet or program, and does not accept "it should be enough".</li>
<li><strong>Derating and worst case.</strong> Components are not run near their limits: current, power and temperature are usually kept below a fraction of the maximum value, according to the company's process; calculations use the lowest supply, the highest temperature and the worst part tolerances.</li>
<li><strong>Simulating the circuit before the board.</strong> Analog circuits are run in a SPICE-style simulator (the industry standard for analog circuits); firmware has a version that runs on a computer or in a chip simulator. You just did both with Falstad and Wokwi.</li>
<li><strong>Testing pure functions and coding standards.</strong> Calculation functions (ADC conversion, power) are written as pure functions, unit-tested on the computer and only then loaded into the chip (see lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>). The MISRA C standard (a set of rules for writing safe C, widely used in automotive) encourages explicitly sized types such as <code>uint32_t</code>, and static-analysis tools warn about operations that may overflow.</li>
<li><strong>Bring-up (first power-on) and ESD.</strong> A new board is powered from a lab supply with a low current limit and every supply rail is measured before chips are fitted; technicians work on an anti-static mat with a wrist strap. MOSFET temperature is measured for real (thermocouple or thermal camera) and compared with the calculation.</li>
<li><strong>A BOM with second sources.</strong> Every important part has a backup part number that has been re-checked with the very calculations you made — as you just did in Milestone 3.</li>
</ul>
<h3>Interviewers will ask</h3>
<ol>
<li><strong>"You must drive a 12 V, 2 A motor from a 3.3 V ESP32 pin. What do you choose and what do you check?"</strong><br /><em>Short answer:</em> a logic-level N-channel MOSFET as a low-side switch with Rds(on) guaranteed at Vgs of 2.5–3 V or less; a pull-down resistor to hold the gate low at start-up; a flyback diode across the motor; check P = I²·Rds(on), Tj = Ta + P·Rθ and the start-up current; never connect the motor straight to the pin.</li>
<li><strong>"Why is NAND called a universal gate?"</strong><br /><em>Short answer:</em> With NAND alone you can build NOT (tie the inputs together), then AND, OR (De Morgan), XOR, adders… so every digital circuit can be built from one kind of gate; a CMOS NAND needs only four transistors and costs less area than NOR.</li>
<li><strong>"A 10-bit ADC with a 5 V Vref measures a 0–250 mV sensor. How do you improve the resolution?"</strong><br /><em>Short answer:</em> The LSB is about 4.88 mV so the sensor uses only a few dozen codes; amplify with a non-inverting op-amp using the largest integer gain that stays within about 0.9·Vref (here 4500 ÷ 250 = 18, leaving headroom; 20 is only the theoretical ceiling) with a rail-to-rail op-amp, or use a smaller Vref if the chip has one; never let the signal exceed Vref; watch the source impedance of the ADC signal.</li>
</ol>

<h3>Related knowledge: links to other lessons and courses</h3>
<ul>
<li>Chapter 3 quiz (8 questions): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-8-quiz">lesson 3.8</a>. Re-read the theory: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">3.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">3.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6</a>.</li>
<li>Reading schematics and simulating before building: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">lesson 4.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">lesson 4.3</a>; 5 V and 3.3 V logic levels: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">lesson 4.4</a>.</li>
<li>The real DDR/PORT registers of the chip: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">lesson 5.2</a>. ADCs in depth (Vref, sampling, noise): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">lesson 8.1</a>.</li>
<li>Large loads, isolated relays and 220 V loads done safely: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">lesson 9.6</a>.</li>
<li>Computer architecture from logic gates up to the CPU (further reading): <a href="/courses/computer-organization-and-architecture">the CEA201 course</a>. Methodical debugging when the calculation is right but the circuit is still wrong: <a href="/courses/debug-co-phuong-phap">the methodical debugging course</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>chay/emb-3-7-lab/</code>, save <code>04-khoi-dau.c</code>, compile and run it; note how many lines are GREEN at the start.</li>
<li>Fill in <code>gain_x100</code>, <code>max_gain</code>, <code>lsb_uv</code>, <code>adc_code</code> one after another; run after each and watch the GREEN count rise.</li>
<li>Fill in <code>sar_code</code> and run: the line "SAR equals adc_code over 5201 levels" must turn GREEN. Deliberately change <code>&lt;=</code> to <code>&lt;</code> and see which line goes RED, then fix it back.</li>
<li>Put Vref 3300 and 12 bits into one test case of your own, work out the expected code by hand, then run to check.</li>
<li>Paste the Wokwi sketch from the 🔌 section and compare one <code>raw</code> / <code>mV</code> pair with the <code>adc_code</code> you wrote.</li>
</ol>
<p><strong>Done when:</strong> the program prints <code>KẾT QUẢ: 23/23 XANH — hết đỏ</code>, and in Wokwi you can point to a line <code>raw=… mV=… sar=… lech=0</code> or <code>lech=1</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Thermal voltage Vt</span><span class="v">k·T/q, about 25.85 mV at 300 K; a measure of how hard heat pushes the carriers, present in every diode and transistor formula.</span></div>
  <div class="kv"><span class="k">Saturation current Is</span><span class="v">A very small current specific to each diode; it can be found from one (current, Vf) pair.</span></div>
  <div class="kv"><span class="k">Forced beta</span><span class="v">Deliberately demanding extra base current (for example Ic/10) so a BJT surely saturates when used as a switch.</span></div>
  <div class="kv"><span class="k">Rds(on)</span><span class="v">The resistance between drain and source of a fully-on MOSFET; guaranteed only at the Vgs written in the datasheet.</span></div>
  <div class="kv"><span class="k">Thermal resistance Rθ</span><span class="v">Degrees C of extra temperature per watt dissipated; Tj = Ta + P·Rθ.</span></div>
  <div class="kv"><span class="k">Universal gate</span><span class="v">A gate type from which every logic function can be built; NAND and NOR are two such gates.</span></div>
  <div class="kv"><span class="k">LSB (the ADC's smallest step)</span><span class="v">Vref divided by 2^bits; a 10-bit, 5 V ADC has an LSB of about 4.88 mV.</span></div>
  <div class="kv"><span class="k">SAR — successive approximation</span><span class="v">How an ADC finds its code by trying and comparing one bit at a time, from the high bit down.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A diode's current grows exponentially, so every tenfold increase needs only about 60 mV more: the "0.7 V threshold" is just the result of a steep curve.</li>
<li>A BJT switch: Rb is calculated with a forced beta and rounded down in E12, then the base current is checked against the pin limit.</li>
<li>A MOSFET switch: check that Vgs is enough for the guaranteed Rds(on), then calculate P = I²·Rds(on) and Tj = Ta + P·Rθ — every number from the datasheet of exactly that part.</li>
<li>NAND is universal: NOT, AND, OR, XOR and a 4-bit adder (36 gates) can all be built, and counting gates is one way of grading a design.</li>
<li>An ADC has LSB = Vref ÷ 2^bits; amplify a sensor by the largest integer gain that stays within about 0.9·Vref (leaving headroom for a rail-to-rail op-amp and resistor error), and an integer SAR function must match the formula at every voltage level.</li>
<li>Pure functions with red-then-green tests and boundary cases are how professional firmware people stop errors before loading the chip.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Analog circuit simulator in the browser, no account needed: build the transistor switch and watch the currents and voltages run.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Paste the sketch 07-wokwi-lab3.ino and watch the Serial Monitor; a new project runs without signing in.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">The simulator of your IOT102 lab: build a potentiometer + LED and compare the ADC code (a free Autodesk account is needed).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel/Microchip)</span><span class="lc-sub">Section 28.1 (absolute maximum ratings) and 28.2 (DC characteristics): where you re-check the pin limits used in the lab.</span></span>
</a>
<a class="link-card" href="https://www.nand2tetris.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Nand2Tetris</span><span class="lc-sub">A free course that builds a whole computer from NAND gates: challenge 3 is the first step of that journey.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">One-way diodes, forward drop, reverse-polarity and flyback diodes: a refresher for challenge 1.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Power P = V·I = I²·R with pictures: the basis of the thermal part of challenge 2.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">➗</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">The voltage divider, the basis of every resistive sensor in front of an ADC.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — Ariane 501 inquiry board report</span><span class="lc-sub">The real case of an overflow when converting a data type: why calculation functions need range checks.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Official documentation of the IOT102 lab board: pins, power, specifications.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.7 · Lab + Mốc dự án 3</span>
<h2>Bạn tự tính diode, công tắc transistor, bộ cộng chỉ bằng NAND và bộ chuyển đổi ADC — rồi áp vào đề tài của bạn</h2>
<p class="lead">Bốn thử thách viết thành hàm C có bộ kiểm thử (chạy ra ĐỎ trước, sửa tới XANH) ôn lại cả chương 3: tiếp giáp PN, BJT và MOSFET làm công tắc, cổng logic CMOS, op-amp và ADC. Xong bạn làm Mốc dự án 3: bản thiết kế tầng công suất, chuỗi đo và logic cho đề tài của chính bạn.</p>
<p>Ở IOT102 bạn đã lắp LED với điện trở, điều khiển chân số và đọc <code>analogRead</code> (↪ Đã học ở IOT102 4.1 — <a href="/courses/internet-of-things/learn?lessonSlug=iot102-digital-io">Điều khiển và đọc chân số</a>; ↪ <a href="/courses/internet-of-things/learn?lessonSlug=iot102-analog-io">IOT102 5.1 — analogRead, ADC và PWM</a>). Ở đó mọi thứ chạy vì bộ KIT đã chọn sẵn linh kiện cho bạn. Chương 3 mở nắp từng linh kiện đó; bài này bắt bạn <strong>tự tính, tự dự đoán rồi mới cắm</strong>, và để máy tự kiểm xem bạn tính đúng chưa. Cả bốn thử thách chạy trên máy tính của bạn, không cần phần cứng; mục 🔌 cho bạn thấy cùng các con số đó trên Wokwi và Falstad.</p>

<h3>🎯 Bối cảnh: nhóm đồ án làm đèn học dải LED và gặp bốn chuyện cùng lúc</h3>
<p>Tình huống giả định để học (không phải chuyện của một nhóm cụ thể nào). Một nhóm bốn bạn làm đồ án "đèn góc học tập": dải LED 12 V tự điều sáng theo ánh sáng phòng, có cảm biến nhiệt báo quá nóng, và còi báo lỗi. Họ mượn bộ KIT ở thư viện, rồi gặp:</p>
<ol>
<li>Một bạn cắm nhầm cực nguồn 12 V trong lúc lắp. Cần một <strong>diode bảo vệ</strong>, nhưng nó có làm mất điện áp và toả nhiệt không? Bao nhiêu?</li>
<li>Muốn nối dải LED hơn một ampe thẳng vào chân board. Chân chỉ chịu được vài chục mA. Cần <strong>công tắc transistor</strong> — nhưng BJT hay MOSFET, điện trở nền bao nhiêu, MOSFET có mở hết bằng chân 5 V không, và nó có nóng không?</li>
<li>Muốn "đèn chỉ sáng khi tối <em>và</em> công tắc tay không bật chế độ tắt" nhưng trong túi chỉ có chip 74HC00 (bốn cổng NAND trong một vỏ). Có dựng được mọi điều kiện chỉ bằng NAND không, tốn bao nhiêu cổng?</li>
<li>Cảm biến nhiệt analog chỉ ra vài trăm mV, đọc <code>analogRead</code> chỉ nhảy vài chục mã, biểu đồ như bậc thang. Cần <strong>op-amp khuếch đại</strong> bao nhiêu lần và ADC phân biệt được bao nhiêu độ?</li>
</ol>
<p>Cả bốn chuyện đều có tên và có cách tính trong chương 3. Mỗi thử thách dưới đây là một chuyện: bạn viết hàm tính đúng, bộ kiểm thử chạy ngay trên máy tính của bạn và báo XANH hoặc ĐỎ cho từng dòng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nguồn 12 V</span><span class="lz-t">Diode chống cắm ngược</span><span class="lz-d">Thử thách 1 (bài 3.1, 3.2): sụt áp Vf và nhiệt toả ra.</span></div>
  <div class="lz-step"><span class="lz-k">Chân 9 → cổng</span><span class="lz-t">Công tắc transistor</span><span class="lz-d">Thử thách 2 (bài 3.3, 3.4): Rb, mức chân, P = I²R, nhiệt độ.</span></div>
  <div class="lz-step"><span class="lz-k">Điều kiện bật</span><span class="lz-t">Logic chỉ bằng NAND</span><span class="lz-d">Thử thách 3 (bài 3.5): NOT, AND, OR, XOR, bộ cộng 4 bit.</span></div>
  <div class="lz-step"><span class="lz-k">Cảm biến → ADC</span><span class="lz-t">Op-amp và mã ADC</span><span class="lz-d">Thử thách 4 (bài 3.6): độ lợi, LSB, mã, SAR.</span></div>
</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chất bán dẫn → diode</div><div class="lz-nsub">Silic pha tạp tạo tiếp giáp PN; dòng đi theo hàm mũ của điện áp. Thử thách 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Transistor → công tắc</div><div class="lz-nsub">Dòng nền nhỏ điều khiển dòng góp lớn (BJT); điện áp cổng điều khiển kênh (MOSFET). Thử thách 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Công tắc → cổng logic</div><div class="lz-nsub">Hai MOSFET P/N ghép đối ngẫu thành NOT, NAND; NAND dựng được mọi thứ. Thử thách 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cổng + tương tự → ADC</div><div class="lz-nsub">Op-amp khuếch đại, bộ so sánh và DAC dựng nên ADC xấp xỉ liên tiếp. Thử thách 4.</div></div></div>
</div>
<p>Hai sơ đồ trên cùng kể một chuyện: chương 3 đi từ <em>vật liệu</em> (silic) lên <em>linh kiện</em> (diode, transistor), lên <em>cổng</em> (NAND) rồi lên <em>cầu nối với thế giới thật</em> (op-amp, ADC). Lab này chạy đúng chiều đó.</p>

<h3>🛠 Chuẩn bị và cách làm: test ĐỎ trước, rồi XANH</h3>
<p>Mọi thử thách chạy trên máy của bạn. Bạn cần một cửa sổ dòng lệnh và một trình biên dịch C (lệnh <code>cc</code>; máy Mac cài Xcode command-line tools, Linux có gói <code>gcc</code>, Windows dùng WSL hoặc MinGW). Tạo thư mục <code>chay/emb-3-7-lab/</code>, lưu mỗi đoạn mã dưới đây thành tệp có đúng tên ghi ở dòng đầu của nó. Riêng Mốc dự án và Thử thách thêm cần thêm tệp <code>lab3.h</code> (bạn tự gộp sau khi làm xong bốn thử thách). Cách gộp để khỏi lỗi: ở đầu tệp viết đúng một lần <code>#ifndef LAB3_H</code>, <code>#define LAB3_H</code> rồi ba dòng <code>#include &lt;math.h&gt;</code>, <code>#include &lt;stdint.h&gt;</code>, <code>#include &lt;stdio.h&gt;</code>; sau đó dán nối nhau <strong>chỉ phần hàm</strong> của bốn lời giải (kể cả hai dòng <code>#define K_B</code>, <code>#define Q_E</code> của thử thách 1 và biến <code>nand_count</code> của thử thách 3, mỗi thứ đúng một lần); cuối tệp viết <code>#endif</code>. <strong>Đừng dán lại</strong> <code>main</code>, các macro <code>CHECK</code>/<code>CHECKF</code>, biến <code>fails</code>/<code>total</code> hay các dòng <code>#include</code> của từng lời giải: dán hai lần sẽ báo "redefinition" (trùng định nghĩa), thiếu include thì báo "implicit declaration" (hàm chưa khai báo).</p>
<pre><code class="language-bash">mkdir -p chay/emb-3-7-lab
cc -std=c11 -Wall -O2 -o chay/emb-3-7-lab/01-khoi-dau chay/emb-3-7-lab/01-khoi-dau.c -lm
./chay/emb-3-7-lab/01-khoi-dau
# Mốc dự án và Thử thách thêm: tệp lab3.h phải nằm cùng thư mục với 05-mau-moc.c
cc -std=c11 -Wall -O2 -o chay/emb-3-7-lab/05-mau-moc chay/emb-3-7-lab/05-mau-moc.c -lm
./chay/emb-3-7-lab/05-mau-moc</code></pre>
<p>Cờ <code>-lm</code> nối thư viện toán (cần cho <code>log</code> và <code>exp</code> ở thử thách 1). Phương pháp là của người làm firmware chuyên nghiệp: <strong>chạy bộ kiểm thử khi các hàm còn rỗng và thấy ĐỎ; sửa từng hàm một; chạy lại tới khi hết đỏ</strong> (tiếng Anh gọi là "red–green", "đỏ rồi xanh"). Thấy đỏ trước chứng minh bộ kiểm thử có khả năng bắt lỗi thật; một bộ kiểm thử chưa bao giờ đỏ thì chưa biết có bắt được gì không. Năm mẹo C dùng xuyên suốt, mỗi mẹo hai dòng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>uint8_t</code>, <code>uint32_t</code>, <code>uint64_t</code> (số nguyên không dấu 8, 32, 64 bit)</span><span class="v">Tên cho biết đúng bao nhiêu bit. Khi nhân hai số 32 bit kết quả có thể vượt 32 bit; ép sang 64 bit trước khi nhân: <code>(uint64_t)i * i</code>.</span></div>
  <div class="kv"><span class="k">Toán tử bit <code>&gt;&gt;</code>, <code>&lt;&lt;</code>, <code>&amp;</code>, <code>|</code> (dịch phải, dịch trái, và, hoặc)</span><span class="v"><code>x &gt;&gt; 3</code> chia x cho 2³ = 8 (bỏ phần dư); <code>(x &gt;&gt; i) &amp; 1</code> lấy bit thứ i; <code>r |= (1u &lt;&lt; i)</code> bật bit thứ i mà không đụng bit khác.</span></div>
  <div class="kv"><span class="k">Con trỏ ra <code>uint8_t *sum</code> (hàm trả thêm một giá trị)</span><span class="v">Hàm chỉ trả được một giá trị, nên truyền địa chỉ biến: <code>*sum = 1;</code> ghi 1 vào biến của người gọi. Gọi bằng <code>f(a, b, &amp;s)</code>.</span></div>
  <div class="kv"><span class="k"><code>static</code> mảng hằng và vòng <code>for</code> duyệt dãy</span><span class="v"><code>static const uint32_t e12[12] = {…}</code> là bảng tra; duyệt từ đầu tới cuối và giữ giá trị phù hợp cuối cùng.</span></div>
  <div class="kv"><span class="k"><code>CHECK</code>, <code>CHECKF</code> (macro kiểm nhanh)</span><span class="v"><code>CHECK(tên, kết quả, mong đợi)</code> so sánh số nguyên, <code>CHECKF</code> so sánh số thực có sai số cho phép; in XANH hoặc ĐỎ. Viết một lần ở đầu tệp, dùng ở nhiều dòng.</span></div>
</div>
<p><strong>Vì sao đa số hàm dùng số nguyên (mV, µA, ohm, mΩ)?</strong> Vi điều khiển ATmega328P trên UNO không có phần cứng tính số thực, nên <code>float</code> chạy bằng phần mềm: chậm và tốn bộ nhớ Flash. Người làm firmware đổi đơn vị để mọi thứ là số nguyên và <strong>ghi đơn vị vào tên biến</strong> (<code>vref_mv</code>, <code>ib_ua</code>, <code>rds_mohm</code>) — thói quen bạn đã luyện ở lab 1.6 và 2.6. Chỉ thử thách 1 dùng <code>double</code>, vì cần <code>log</code> và <code>exp</code>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy mã khởi đầu</span><span class="lz-d">Thấy ĐỎ, biết chính xác thiếu gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Sửa một hàm</span><span class="lz-d">Một công thức, vài dòng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy lại</span><span class="lz-d">Số đỏ giảm dần.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hết đỏ</span><span class="lz-d">Chỉ lúc này mới đọc lời giải để so cách làm.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "XANH rồi nên đúng".</strong> Bộ kiểm thử chỉ chứng minh những ca nó thử. Chính ở trên: khi hàm còn rỗng và trả 0, vài dòng vẫn ra XANH (ví dụ "Vt ở 0 K = 0", "dòng gần 0 thì Vf gần 0") vì đáp án đúng cũng là 0. Một dòng XANH khi hàm rỗng nghĩa là <em>ca kiểm đó yếu</em>, không phải hàm đúng. Khi viết bộ kiểm thử cho đề tài của bạn, luôn có ca mà hàm rỗng chắc chắn ĐỎ.</p></div>

<h3>1️⃣ Thử thách 1 — Tiếp giáp PN: điện áp nhiệt, Vf, Is và "60 mV mỗi mười lần dòng"</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">3.2</a> bạn biết dòng qua diode tăng theo hàm mũ của điện áp: <code>I = Is · (exp(V / Vt) − 1)</code>. Ở đây <code>Vt = k·T/q</code> là <strong>điện áp nhiệt</strong> (thermal voltage — thước đo năng lượng nhiệt của hạt tải điện, quy ra volt), <code>Is</code> là <strong>dòng bão hoà ngược</strong> (saturation current — dòng rất nhỏ riêng của từng diode). Hằng số <code>k</code> (Boltzmann) và <code>q</code> (điện tích electron) là hằng số SI chính xác. Viết ngược lại cho điện áp: <code>Vf = Vt · ln(I / Is + 1)</code>.</p>
<p><strong>Đề.</strong> Viết bốn hàm: (1) <code>vt_volt</code> — điện áp nhiệt từ nhiệt độ kelvin; (2) <code>vf_volt</code> — điện áp thuận cần để có dòng i; (3) <code>is_from_vf</code> — từ một phép đo (i, Vf) suy ra Is; (4) <code>mv_per_decade</code> — Vf phải tăng bao nhiêu mV để dòng tăng gấp 10 lần. Hàm thứ tư giải thích vì sao ai cũng nói "diode silic: cứ 60 mV thì dòng gấp mười" — bạn sẽ tự tính ra nó, không tra bảng.</p>
<p class="note-ct">Mã khởi đầu của thử thách 1 — lưu thành <code>01-khoi-dau.c</code>. Các hàm đang trả 0; nhiệm vụ của bạn là điền thân hàm thay dòng <code>return 0;</code>.</p>
<pre><code class="language-c">// Thử thách 1 — Tiếp giáp PN: điện áp nhiệt, Vf, Is, "60 mV mỗi mười lần dòng"
#include &lt;math.h&gt;
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

#define K_B 1.380649e-23   // hằng số Boltzmann, J/K (giá trị SI chính xác)
#define Q_E 1.602176634e-19 // điện tích electron, C (giá trị SI chính xác)

// Điện áp nhiệt Vt = k·T/q, đơn vị volt; T tính bằng kelvin
double vt_volt(double t_k) {
  return 0;   // TODO: nhân K_B với t_k rồi chia cho Q_E
}

// Điện áp thuận Vf để có dòng i: Vf = Vt · ln(i / Is + 1)
double vf_volt(double i_a, double is_a, double t_k) {
  return 0;   // TODO: dùng log() của math.h (logarit tự nhiên)
}

// Đảo ngược công thức trên: biết (i, Vf) đo được, suy ra Is = i / (exp(Vf/Vt) − 1)
double is_from_vf(double i_a, double vf_v, double t_k) {
  return 0;   // TODO: dùng exp()
}

// Số mV phải tăng Vf để dòng tăng gấp 10 lần: Vt · ln(10) tính bằng mV
double mv_per_decade(double t_k) {
  return 0;   // TODO: nhân Vt với log(10.0) rồi đổi sang mV
}

static int fails = 0, total = 0;
#define CHECKF(name, got, want, tol) do { total++; double g_ = (got), w_ = (want); &#92;
  if (fabs(g_ - w_) &lt;= (tol)) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %.6g, cần %.6g&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 1: tiếp giáp PN — mã khởi đầu, chạy bộ kiểm tra ==");
  CHECKF("Vt ở 300 K (V)", vt_volt(300.0), 0.025852, 1e-6);
  CHECKF("Vt ở 0 K = 0", vt_volt(0.0), 0.0, 1e-12);
  CHECKF("Vt tỉ lệ thuận với T (350 K / 300 K)", vt_volt(350.0) / vt_volt(300.0), 350.0 / 300.0, 1e-9);
  CHECKF("Vf ở 10 mA với Is = 1e-14 A, 300 K (V)", vf_volt(10e-3, 1e-14, 300.0), 0.71432, 2e-4);
  CHECKF("Vf ở 1 µA với Is = 1e-14 A, 300 K (V)", vf_volt(1e-6, 1e-14, 300.0), 0.47621, 2e-4);
  CHECKF("dòng gần 0 thì Vf gần 0 (i = 1e-20 A)", vf_volt(1e-20, 1e-14, 300.0), 0.0, 1e-4);
  CHECKF("Is = 1e-14 A khôi phục từ (10 mA, Vf) (đơn vị 1e-14)", is_from_vf(10e-3, vf_volt(10e-3, 1e-14, 300.0), 300.0) * 1e14, 1.0, 1e-6);
  CHECKF("Is = 3e-13 A khôi phục (đơn vị 1e-13)", is_from_vf(5e-3, vf_volt(5e-3, 3e-13, 300.0), 300.0) * 1e13, 3.0, 1e-5);
  CHECKF("mV mỗi thập phân ở 300 K", mv_per_decade(300.0), 59.53, 0.02);
  CHECKF("mV mỗi thập phân ở 0 K = 0", mv_per_decade(0.0), 0.0, 1e-12);
  CHECKF("dòng ×10 thì Vf tăng đúng mv_per_decade (10 mA → 100 mA)",
         (vf_volt(100e-3, 1e-14, 300.0) - vf_volt(10e-3, 1e-14, 300.0)) * 1000.0, mv_per_decade(300.0), 0.05);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>Chạy lần đầu (rút gọn). Bạn thấy 7 dòng ĐỎ và 4 dòng XANH "giả" — đúng như cảnh báo ở bẫy trên:</p>
<div class="out">== Thử thách 1: tiếp giáp PN — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    Vt ở 300 K (V): được 0, cần 0.025852
  XANH  Vt ở 0 K = 0
  ĐỎ    Vt tỉ lệ thuận với T (350 K / 300 K): được nan, cần 1.16667
  ĐỎ    Vf ở 10 mA với Is = 1e-14 A, 300 K (V): được 0, cần 0.71432
  ĐỎ    Vf ở 1 µA với Is = 1e-14 A, 300 K (V): được 0, cần 0.47621
…
KẾT QUẢ: 4/11 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Liên tưởng.</strong> Giống tiền lãi kép nhân mười: cứ thêm mỗi "60 mV" điện áp thì dòng qua diode không cộng thêm một ít mà <em>nhân 10</em>. Từ 1 µA lên 10 µA, rồi 100 µA, rồi 1 mA… chỉ tốn khoảng 60 mV mỗi bước. Vì vậy đường đặc tính trông như có một "ngưỡng 0,6–0,7 V" — thật ra là hàm mũ dốc tới mức mắt thường thấy như ngưỡng. Bảng dưới là số do chính hàm <code>vf_volt</code> của bạn sẽ ra, với Is = 1e-14 A ở 300 K (giả định, khớp các test):</p></div>
<table><thead><tr><th>Dòng qua diode</th><th>Vf (V)</th><th>Cộng thêm so với dòng trước</th></tr></thead><tbody>
<tr><td>1 µA</td><td>0,476</td><td>—</td></tr>
<tr><td>10 µA</td><td>0,536</td><td>+59,5 mV (dòng ×10)</td></tr>
<tr><td>100 µA</td><td>0,595</td><td>+59,5 mV (dòng ×10)</td></tr>
<tr><td>1 mA</td><td>0,655</td><td>+59,5 mV (dòng ×10)</td></tr>
<tr><td>10 mA</td><td>0,714</td><td>+59,5 mV (dòng ×10)</td></tr>
</tbody></table>
<p>Nhìn cột giữa: dòng tăng 10 000 lần (1 µA → 10 mA) mà Vf chỉ nhích từ 0,48 V lên 0,71 V. Đó là lý do ta nói "diode silic sụt khoảng 0,6–0,7 V" mà không cần biết dòng chính xác.</p>

<h3>2️⃣ Thử thách 2 — Công tắc transistor: Rb cho BJT, kiểm chân, P = I²·R và nhiệt độ</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3</a> bạn tính điện trở nền theo "beta ép" (forced beta — cố tình đòi dòng nền dư để transistor bão hoà hẳn, chọn khoảng 10 thay vì hFE trên datasheet), rồi làm tròn <em>xuống</em> theo dãy E12 để dòng nền dư chứ không thiếu. Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a> với MOSFET bạn học ba điều: điện áp cổng của chân phải đủ để datasheet <em>bảo đảm</em> Rds(on); công suất toả khi dẫn là <code>I² · Rds(on)</code>; và nhiệt độ mối nối <code>Tj = Ta + P · Rθ</code> (Rθ — nhiệt trở, °C trên mỗi watt).</p>
<p><strong>Đề.</strong> Viết bảy hàm: <code>e12_floor</code> (giá trị E12 lớn nhất không vượt r), <code>rb_ohm</code>, <code>ib_ua</code>, <code>pin_ok</code> (dòng nền có vượt mức chân không), <code>p_cond_mw</code>, <code>tj_c</code>, <code>mosfet_on</code>. Mọi thứ là số nguyên: mV, mA, µA, mΩ. Hai cái bẫy số. (1) <code>rb_ohm</code> trả 0 ở ca lỗi (chân ≤ Vbe, hoặc ic = 0); nếu bạn nối thẳng <code>ib_ua(..., rb_ohm(...))</code> như ví dụ B của Mốc thì <code>ib_ua</code> sẽ chia cho 0 và chương trình sập — vì vậy <strong><code>ib_ua</code> phải trả 0 khi rb = 0</strong> (và khi chân ≤ Vbe, để không bị tràn số không dấu); có hai test cho việc này. (2) Tích <code>i² · rds</code> với i = 65 000 mA vượt giới hạn 32 bit — dòng test cuối của <code>p_cond_mw</code> sẽ bắt bạn nếu quên ép 64 bit.</p>
<p class="note-ct">Mã khởi đầu của thử thách 2 — lưu thành <code>02-khoi-dau.c</code>.</p>
<pre><code class="language-c">// Thử thách 2 — Công tắc transistor: Rb cho BJT, kiểm chân, P = I²·R, nhiệt độ mối nối
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Giá trị E12 LỚN NHẤT mà không vượt quá r (r ≥ 10 ohm). E12 = 10 12 15 18 22 27 33 39 47 56 68 82 rồi nhân 10, 100…
uint32_t e12_floor(uint32_t r) {
  return 0;   // TODO: tìm số mũ 10 rồi duyệt dãy, giữ giá trị cuối còn ≤ r
}

// Điện trở nền cho NPN công tắc: Rb = (Vpin − Vbe) · beta / Ic, rồi làm tròn XUỐNG theo E12. Trả 0 nếu vpin ≤ vbe hoặc ic = 0.
uint32_t rb_ohm(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t ic_ma, uint32_t beta) {
  return 0;   // TODO: mV ÷ mA ra ohm; làm tròn xuống để dòng nền dư chứ không thiếu
}

// Dòng nền thật (µA) khi dùng điện trở rb: (Vpin − Vbe) / rb, nhân 1000 để ra µA. Trả 0 nếu rb = 0 (đừng chia cho 0: rb_ohm trả 0 ở ca lỗi) hoặc vpin ≤ vbe
uint32_t ib_ua(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t rb) {
  return 0;   // TODO: chặn rb = 0 và vpin ≤ vbe trước, rồi mV ÷ ohm = mA
}

// 1 nếu dòng ib (µA) không vượt mức chân cho phép limit_ma (mA), ngược lại 0
int pin_ok(uint32_t ib, uint32_t limit_ma) {
  return 0;   // TODO: đổi mA sang µA rồi so sánh
}

// Công suất tổn hao trên MOSFET khi dẫn, đơn vị mW, làm tròn: P = I² · Rds(on); i tính mA, rds tính mΩ
uint32_t p_cond_mw(uint32_t i_ma, uint32_t rds_mohm) {
  return 0;   // TODO: mA² · mΩ = 10⁻⁹ W; ép 64 bit vì tích i²·rds có thể vượt 2³² − 1 ≈ 4,29·10⁹
}

// Nhiệt độ mối nối ước tính (°C), làm tròn: Tj = Ta + P · Rθ, với P tính mW và Rθ tính °C/W
int tj_c(int ta_c, uint32_t p_mw, uint32_t rtheta_cw) {
  return 0;   // TODO: mW · (°C/W) = mK nghìn: chia 1000, nhớ làm tròn
}

// 1 nếu điện áp cổng do chân cấp (mV) đủ để datasheet bảo đảm Rds(on): vgs_pin ≥ vgs_spec
int mosfet_on(uint32_t vgs_pin_mv, uint32_t vgs_spec_mv) {
  return 0;   // TODO: một phép so sánh
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 2: công tắc transistor — mã khởi đầu, chạy bộ kiểm tra ==");
  CHECK("E12 floor của 10", e12_floor(10), 10);
  CHECK("E12 floor của 11 (về 10)", e12_floor(11), 10);
  CHECK("E12 floor của 99 (về 82)", e12_floor(99), 82);
  CHECK("E12 floor của 100", e12_floor(100), 100);
  CHECK("E12 floor của 371 (về 330)", e12_floor(371), 330);
  CHECK("E12 floor của 999 (về 820)", e12_floor(999), 820);
  CHECK("E12 floor của 1433 (về 1200)", e12_floor(1433), 1200);
  CHECK("Rb: relay 70 mA, chân 3,3 V, beta ép 10", rb_ohm(3300, 700, 70, 10), 330);
  CHECK("Rb: còi 30 mA, chân 5 V, beta ép 10", rb_ohm(5000, 700, 30, 10), 1200);
  CHECK("Rb: dải LED 150 mA, chân 3,3 V", rb_ohm(3300, 700, 150, 10), 150);
  CHECK("Rb: chân thấp hơn Vbe thì không bật được → 0", rb_ohm(500, 700, 70, 10), 0);
  CHECK("Rb: ic = 0 thì → 0", rb_ohm(3300, 700, 0, 10), 0);
  CHECK("dòng nền thật với 330 ohm (µA)", ib_ua(3300, 700, 330), 7878);
  CHECK("dòng nền 150 ohm từ 3,3 V (µA)", ib_ua(3300, 700, 150), 17333);
  CHECK("ib_ua: rb = 0 (ca lỗi của rb_ohm) → 0, không chia cho 0", ib_ua(3300, 700, 0), 0);
  CHECK("ib_ua: chân thấp hơn Vbe → 0", ib_ua(500, 700, 330), 0);
  CHECK("7878 µA có hợp mức chân 12 mA không", pin_ok(7878, 12), 1);
  CHECK("17333 µA vượt mức chân 12 mA", pin_ok(17333, 12), 0);
  CHECK("đúng bằng mức chân vẫn được", pin_ok(12000, 12), 1);
  CHECK("P_cond 2000 mA, 25 mΩ (mW)", p_cond_mw(2000, 25), 100);
  CHECK("P_cond 5000 mA, 25 mΩ (mW)", p_cond_mw(5000, 25), 625);
  CHECK("P_cond 10000 mA, 25 mΩ (mW)", p_cond_mw(10000, 25), 2500);
  CHECK("P_cond 65000 mA, 25 mΩ — i² vượt 32 bit (mW)", p_cond_mw(65000, 25), 105625);
  CHECK("Tj: 25 °C, 625 mW, 62 °C/W", tj_c(25, 625, 62), 64);
  CHECK("Tj: 25 °C, 0 mW", tj_c(25, 0, 62), 25);
  CHECK("Tj: 40 °C, 2500 mW, 8 °C/W (có tản nhiệt)", tj_c(40, 2500, 8), 60);
  CHECK("cổng 3,3 V so với mức bảo đảm 4,5 V", mosfet_on(3300, 4500), 0);
  CHECK("cổng 5 V so với mức bảo đảm 4,5 V", mosfet_on(5000, 4500), 1);
  CHECK("cổng 3,3 V so với mức bảo đảm 2,5 V", mosfet_on(3300, 2500), 1);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>Chạy lần đầu (rút gọn): chỉ 6 dòng XANH vì các hàm trả 0 (đáp án đúng của chúng cũng là 0):</p>
<div class="out">== Thử thách 2: công tắc transistor — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    E12 floor của 10: được 0, cần 10
  ĐỎ    E12 floor của 11 (về 10): được 0, cần 10
  ĐỎ    E12 floor của 99 (về 82): được 0, cần 82
  ĐỎ    E12 floor của 100: được 0, cần 100
  ĐỎ    E12 floor của 371 (về 330): được 0, cần 330
…
KẾT QUẢ: 6/29 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout warn"><p><strong>Các số trong thử thách là GIẢ ĐỊNH để luyện.</strong> Rds(on) 25 mΩ, Rθ 62 °C/W, mức chân 12 mA, beta ép 10 là ví dụ; khi làm đồ án thật, bạn lấy từ datasheet của <em>đúng linh kiện</em> bạn dùng, ở <em>đúng điện áp cổng</em> bạn cấp. Mức chân của ATmega328P: tối đa tuyệt đối 40 mA mỗi chân (mục 28.1), điều kiện thử các mức VOL/VOH là 20 mA ở 5 V (mục 28.2) — nên 20 mA là mức thiết kế thường dùng cho UNO; chip 3,3 V thường thấp hơn, xem datasheet của chip bạn dùng.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm tròn Rb lên.</strong> Tính ra 371 Ω rồi chọn 390 Ω "cho chẵn" thì dòng nền <em>thấp hơn</em> mức cần, transistor ra khỏi bão hoà, Vce tăng và nóng. Với công tắc, luôn làm tròn Rb <strong>xuống</strong> (dòng nền dư một chút), rồi kiểm lại dòng nền không vượt mức chân — đúng việc <code>pin_ok</code> làm.</p></div>

<h3>3️⃣ Thử thách 3 — Chỉ dùng NAND: NOT, AND, OR, NOR, XOR, bộ cộng 1 bit và 4 bit</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> bạn thấy NAND dựng từ bốn MOSFET (hai P song song, hai N nối tiếp) và nó là <strong>cổng vạn năng</strong> (universal gate — dựng được mọi hàm logic). Bài này bạn tự chứng minh bằng mã: chỉ được gọi hàm <code>nand1</code> (hàm này đếm số cổng đã dùng), mọi cổng khác phải dựng từ nó.</p>
<p><strong>Đề.</strong> Viết <code>not_n</code>, <code>and_n</code>, <code>or_n</code>, <code>nor_n</code>, <code>xor_n</code>, <code>full_add</code> (bộ cộng 1 bit đầy đủ, có bit nhớ vào và ra) và <code>add4</code> (bộ cộng 4 bit). Bộ kiểm thử không chỉ kiểm kết quả mà còn <strong>đếm số NAND</strong>: NOT 1, AND 2, OR 3, NOR 4, XOR 4, bộ cộng 1 bit 9, bộ cộng 4 bit 36. Dựng đúng nhưng tốn gấp đôi cổng vẫn bị ĐỎ — vì ngoài đời mỗi cổng là bốn transistor và tốn diện tích.</p>
<p class="note-ct">Mã khởi đầu của thử thách 3 — lưu thành <code>03-khoi-dau.c</code>. Hàm <code>nand1</code> đã viết sẵn; bạn sửa các hàm còn lại.</p>
<pre><code class="language-c">// Thử thách 3 — Chỉ dùng cổng NAND: dựng NOT, AND, OR, NOR, XOR, bộ cộng 1 bit và bộ cộng 4 bit
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

uint32_t nand_count = 0;   // đếm số cổng NAND đã dùng
// Cổng gốc DUY NHẤT được phép: mọi hàm khác chỉ được gọi nand1
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }

// NOT: nối hai đầu vào của một NAND lại với nhau
uint8_t not_n(uint8_t a) {
  return 0;   // TODO: một cổng NAND với hai đầu vào cùng là a
}
// AND = NOT(NAND)
uint8_t and_n(uint8_t a, uint8_t b) {
  return 0;   // TODO: đảo kết quả của nand1(a, b)
}
// OR = NAND(NOT a, NOT b) (định lý De Morgan)
uint8_t or_n(uint8_t a, uint8_t b) {
  return 0;   // TODO: đảo từng đầu vào rồi NAND
}
// NOR = NOT(OR)
uint8_t nor_n(uint8_t a, uint8_t b) {
  return 0;   // TODO: đảo kết quả của or_n
}
// XOR dùng đúng 4 cổng NAND: t = NAND(a,b); XOR = NAND(NAND(a,t), NAND(b,t))
uint8_t xor_n(uint8_t a, uint8_t b) {
  return 0;   // TODO: tính t một lần rồi dùng lại hai lần
}
// Bộ cộng 1 bit đầy đủ: sum = a XOR b XOR cin; trả về bit nhớ ra = (a AND b) OR (cin AND (a XOR b)); dùng đúng 9 NAND
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  return 0;   // TODO: hai nửa bộ cộng nối nhau; t1 và t2 dùng lại cho bit nhớ
}
// Bộ cộng 4 bit: bốn bộ cộng 1 bit nối dây nhớ; *cout là bit nhớ ra
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  return 0;   // TODO: lặp i = 0..3, lấy bit (x &gt;&gt; i) &amp; 1, ghép kết quả bằng |=
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

static uint32_t cost2(uint8_t (*f)(uint8_t, uint8_t)) { nand_count = 0; f(1, 0); return nand_count; }

int main(void) {
  puts("== Thử thách 3: chỉ dùng NAND — mã khởi đầu, chạy bộ kiểm tra ==");
  int bad_not = 0, bad_and = 0, bad_or = 0, bad_nor = 0, bad_xor = 0;
  for (int a = 0; a &lt;= 1; a++) {
    if (not_n(a) != !a) bad_not++;
    for (int b = 0; b &lt;= 1; b++) {
      if (and_n(a, b) != (a &amp;&amp; b)) bad_and++;
      if (or_n(a, b) != (a || b)) bad_or++;
      if (nor_n(a, b) != !(a || b)) bad_nor++;
      if (xor_n(a, b) != (a ^ b)) bad_xor++;
    }
  }
  CHECK("NOT đúng cả 2 tổ hợp (số tổ hợp sai)", bad_not, 0);
  CHECK("AND đúng cả 4 tổ hợp (số tổ hợp sai)", bad_and, 0);
  CHECK("OR đúng cả 4 tổ hợp (số tổ hợp sai)", bad_or, 0);
  CHECK("NOR đúng cả 4 tổ hợp (số tổ hợp sai)", bad_nor, 0);
  CHECK("XOR đúng cả 4 tổ hợp (số tổ hợp sai)", bad_xor, 0);
  nand_count = 0; not_n(1);
  CHECK("NOT tốn đúng 1 NAND", nand_count, 1);
  CHECK("AND tốn đúng 2 NAND", cost2(and_n), 2);
  CHECK("OR tốn đúng 3 NAND", cost2(or_n), 3);
  CHECK("NOR tốn đúng 4 NAND", cost2(nor_n), 4);
  CHECK("XOR tốn đúng 4 NAND", cost2(xor_n), 4);
  int bad_fa = 0; uint32_t fa_cost = 0;
  for (int v = 0; v &lt; 8; v++) {
    uint8_t a = (v &gt;&gt; 2) &amp; 1, b = (v &gt;&gt; 1) &amp; 1, c = v &amp; 1, s = 0;
    nand_count = 0;
    uint8_t co = full_add(a, b, c, &amp;s);
    fa_cost = nand_count;
    if (s != ((a + b + c) &amp; 1) || co != ((a + b + c) &gt;&gt; 1)) bad_fa++;
  }
  CHECK("bộ cộng 1 bit đúng cả 8 tổ hợp (số tổ hợp sai)", bad_fa, 0);
  CHECK("bộ cộng 1 bit tốn đúng 9 NAND", fa_cost, 9);
  int bad_add = 0;
  for (int x = 0; x &lt; 16; x++) for (int y = 0; y &lt; 16; y++) {
    uint8_t co = 0; uint8_t r = add4((uint8_t)x, (uint8_t)y, &amp;co);
    if (r != ((x + y) &amp; 15) || co != ((x + y) &gt;&gt; 4)) bad_add++;
  }
  CHECK("bộ cộng 4 bit đúng cả 256 cặp (số cặp sai)", bad_add, 0);
  uint8_t co = 0; nand_count = 0; add4(9, 7, &amp;co);
  CHECK("bộ cộng 4 bit tốn đúng 36 NAND", nand_count, 36);
  CHECK("9 + 7 = 16: bit nhớ ra = 1", co, 1);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>Chạy lần đầu (rút gọn): 0/15 XANH, đúng vì mọi hàm trả 0:</p>
<div class="out">== Thử thách 3: chỉ dùng NAND — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    NOT đúng cả 2 tổ hợp (số tổ hợp sai): được 1, cần 0
  ĐỎ    AND đúng cả 4 tổ hợp (số tổ hợp sai): được 1, cần 0
  ĐỎ    OR đúng cả 4 tổ hợp (số tổ hợp sai): được 3, cần 0
  ĐỎ    NOR đúng cả 4 tổ hợp (số tổ hợp sai): được 1, cần 0
  ĐỎ    XOR đúng cả 4 tổ hợp (số tổ hợp sai): được 2, cần 0
…
KẾT QUẢ: 0/15 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout ok"><p><strong>Liên tưởng.</strong> NAND giống một loại gạch Lego duy nhất mà vẫn xây được mọi thứ: nhà (AND), cầu (OR), cả thành phố (bộ cộng, rồi bộ xử lý). Bài 3.5 đã chỉ vì sao khi chế tạo người ta ưu tiên NAND hơn NOR; và cái tên "NAND flash" của bộ nhớ flash cũng lấy từ cách nối các ô nhớ nối tiếp giống mạng NAND.</p></div>

<h3>4️⃣ Thử thách 4 — Op-amp và ADC: độ lợi, bậc LSB, mã ADC và SAR bằng số nguyên</h3>
<p>Ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6</a> bạn có ba ý: mạch khuếch đại không đảo có độ lợi <code>1 + Rf/Rg</code>; ADC 10 bit với Vref = 5 V chia thang đo thành 1024 nấc, mỗi nấc (<strong>LSB</strong> — least significant bit, "nấc nhỏ nhất") rộng khoảng 4,88 mV; và ADC xấp xỉ liên tiếp (<strong>SAR</strong> — successive approximation register) chốt từng bit từ cao xuống thấp bằng cách thử một điện áp và so sánh.</p>
<p><strong>Đề.</strong> Viết sáu hàm số nguyên: <code>gain_x100</code> (độ lợi nhân 100 để tránh số lẻ), <code>max_gain</code> (độ lợi nguyên lớn nhất không làm tín hiệu tối đa vượt Vref), <code>lsb_uv</code>, <code>adc_code</code> (mã lý tưởng, kẹp trong dải), <code>sar_code</code> (tìm mã bằng đúng thuật toán SAR, không dùng chia số thực) và <code>code_to_mv</code>. Bộ kiểm thử bắt SAR phải trùng <code>adc_code</code> trên hơn 5000 mức điện áp, kể cả điện áp âm và quá thang.</p>
<p class="note-ct">Mã khởi đầu của thử thách 4 — lưu thành <code>04-khoi-dau.c</code>.</p>
<pre><code class="language-c">// Thử thách 4 — Op-amp và ADC: độ lợi, chọn độ lợi, bậc LSB, mã ADC, SAR
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

// Độ lợi mạch khuếch đại không đảo: 1 + Rf/Rg, trả về nhân 100 (ví dụ 11,00 → 1100). rg &gt; 0
uint32_t gain_x100(uint32_t rf_ohm, uint32_t rg_ohm) {
  return 0;   // TODO: 100 + rf·100/rg
}
// Độ lợi NGUYÊN lớn nhất sao cho tín hiệu tối đa vmax_mv sau khuếch đại vẫn ≤ vref_mv. vmax = 0 hoặc vmax &gt; vref thì trả 0
uint32_t max_gain(uint32_t vref_mv, uint32_t vmax_mv) {
  return 0;   // TODO: chia nguyên vref cho vmax; xử lý vmax = 0 trước
}
// Bậc LSB (một nấc mã) tính bằng µV: vref · 1000 / 2^bits, làm tròn xuống
uint32_t lsb_uv(uint32_t vref_mv, uint32_t bits) {
  return 0;   // TODO: dịch bit thay cho chia 2^bits
}
// Mã ADC lý tưởng = floor(vin · 2^bits / vref), kẹp trong 0 .. 2^bits − 1 (vin âm → 0, vin ≥ vref → mã lớn nhất)
uint16_t adc_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  return 0;   // TODO: kiểm vin âm trước; ép 64 bit khi nhân; kẹp ở mã lớn nhất
}
// SAR từng bit: từ bit cao xuống bit 0, thử đặt bit; giữ lại nếu (mã thử · vref) ≤ (vin &lt;&lt; bits). Phải ra đúng như adc_code
uint16_t sar_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  return 0;   // TODO: vin ≤ 0 thì ra 0; so sánh bằng số nguyên 64 bit, không dùng số thực
}
// Đổi mã về điện áp (mV), làm tròn xuống: code · vref / 2^bits
uint32_t code_to_mv(uint16_t code, uint32_t vref_mv, uint32_t bits) {
  return 0;   // TODO: nhân trước rồi dịch phải
}

static int fails = 0, total = 0;
#define CHECK(name, got, want) do { total++; long g_ = (long)(got), w_ = (long)(want); &#92;
  if (g_ == w_) printf("  XANH  %s&#92;n", name); &#92;
  else { fails++; printf("  ĐỎ    %s: được %ld, cần %ld&#92;n", name, g_, w_); } } while (0)

int main(void) {
  puts("== Thử thách 4: op-amp và ADC — mã khởi đầu, chạy bộ kiểm tra ==");
  CHECK("độ lợi Rf 10k, Rg 1k (×100)", gain_x100(10000, 1000), 1100);
  CHECK("độ lợi Rf 0 (bám điện áp) (×100)", gain_x100(0, 1000), 100);
  CHECK("độ lợi Rf 40k, Rg 10k (×100)", gain_x100(40000, 10000), 500);
  CHECK("độ lợi nguyên tối đa: ref 5000, tín hiệu tới 250 mV", max_gain(5000, 250), 20);
  CHECK("độ lợi nguyên tối đa: ref 5000, tín hiệu tới 1500 mV", max_gain(5000, 1500), 3);
  CHECK("độ lợi nguyên tối đa: tín hiệu bằng ref", max_gain(5000, 5000), 1);
  CHECK("tín hiệu lớn hơn ref thì không khuếch đại được → 0", max_gain(5000, 6000), 0);
  CHECK("tín hiệu tối đa 0 → 0 (không chia cho 0)", max_gain(5000, 0), 0);
  CHECK("LSB 10 bit, ref 5000 mV (µV)", lsb_uv(5000, 10), 4882);
  CHECK("LSB 12 bit, ref 3300 mV (µV)", lsb_uv(3300, 12), 805);
  CHECK("LSB 8 bit, ref 5000 mV (µV)", lsb_uv(5000, 8), 19531);
  CHECK("mã ADC của 3300 mV (10 bit, ref 5000)", adc_code(3300, 5000, 10), 675);
  CHECK("mã ADC của 2500 mV (nửa thang)", adc_code(2500, 5000, 10), 512);
  CHECK("mã ADC của 0 mV", adc_code(0, 5000, 10), 0);
  CHECK("mã ADC của đúng 5000 mV bị kẹp ở 1023", adc_code(5000, 5000, 10), 1023);
  CHECK("mã ADC của 6000 mV (quá thang) bị kẹp ở 1023", adc_code(6000, 5000, 10), 1023);
  CHECK("mã ADC của −300 mV (âm) bằng 0", adc_code(-300, 5000, 10), 0);
  CHECK("mã ADC 12 bit của 1650 mV, ref 3300", adc_code(1650, 3300, 12), 2048);
  int bad = 0;
  for (int mv = -100; mv &lt;= 5100; mv++) if (sar_code(mv, 5000, 10) != adc_code(mv, 5000, 10)) bad++;
  CHECK("SAR bằng adc_code trên 5201 mức −100..5100 mV (số mức lệch)", bad, 0);
  bad = 0;
  for (int mv = 0; mv &lt;= 3300; mv += 7) if (sar_code(mv, 3300, 12) != adc_code(mv, 3300, 12)) bad++;
  CHECK("SAR 12 bit, ref 3300 cũng khớp (số mức lệch)", bad, 0);
  CHECK("đổi mã 675 về mV (ref 5000, 10 bit)", code_to_mv(675, 5000, 10), 3295);
  CHECK("đổi mã 1023 về mV", code_to_mv(1023, 5000, 10), 4995);
  uint32_t worst = 0;
  for (int mv = 0; mv &lt; 5000; mv++) {
    uint32_t back = code_to_mv(adc_code(mv, 5000, 10), 5000, 10);
    uint32_t err = (uint32_t)mv - back;
    if (err &gt; worst) worst = err;
  }
  printf("  (đo được: sai số lượng tử hoá lớn nhất = %u mV; 1 LSB = 4,88 mV)&#92;n", (unsigned)worst);
  CHECK("sai số lượng tử hoá lớn nhất ≤ 5 mV (1 = đúng)", worst &lt;= 5 ? 1 : 0, 1);
  printf("KẾT QUẢ: %d/%d XANH%s&#92;n", total - fails, total, fails ? " — còn ĐỎ, sửa tiếp" : " — hết đỏ");
  return fails != 0;
}</code></pre>
<p>Chạy lần đầu (rút gọn): 6/23 XANH. Dòng đo cuối cho thấy "sai số lượng tử hoá 4999 mV" — hiển nhiên, vì hàm rỗng luôn trả mã 0:</p>
<div class="out">== Thử thách 4: op-amp và ADC — mã khởi đầu, chạy bộ kiểm tra ==
  ĐỎ    độ lợi Rf 10k, Rg 1k (×100): được 0, cần 1100
  ĐỎ    độ lợi Rf 0 (bám điện áp) (×100): được 0, cần 100
  ĐỎ    độ lợi Rf 40k, Rg 10k (×100): được 0, cần 500
  ĐỎ    độ lợi nguyên tối đa: ref 5000, tín hiệu tới 250 mV: được 0, cần 20
  ĐỎ    độ lợi nguyên tối đa: ref 5000, tín hiệu tới 1500 mV: được 0, cần 3
…
KẾT QUẢ: 6/23 XANH — còn ĐỎ, sửa tiếp</div>
<div class="callout danger"><p><strong>Điện áp vào ADC phải nằm trong 0 đến Vref.</strong> Mã bị kẹp ở 1023 chỉ là cách <em>hàm toán học</em> xử lý; trên chip thật, đưa vào chân ADC điện áp cao hơn VCC hoặc âm có thể làm hỏng chân (xem giới hạn −0,5 V đến VCC + 0,5 V ở mục 28.1 datasheet ATmega328P). Cảm biến ra 12 V thì phải qua cầu chia áp trước.</p></div>
<div class="callout warn"><p><strong>Biên an toàn: đừng chạy tới sát Vref.</strong> Hàm <code>max_gain</code> của bài chỉ làm toán: "tín hiệu tối đa × độ lợi ≤ Vref". Nếu cho nó đúng Vref thì tín hiệu tối đa có thể ra <em>đúng bằng</em> Vref (ví dụ 1000 mV × 5 = 5000 mV), mà mạch thật không làm được như vậy: (1) op-amp chạy nguồn đơn 5 V thường không ra tới sát 5 V — LM358 chỉ lên khoảng 3,5 V (xem mục "điện áp ra cao nhất" trong datasheet); (2) điện trở sai số 1% làm độ lợi lệch, Vref cũng lệch vài phần trăm; hai thứ đẩy tín hiệu vượt thang và bị kẹp ở mã 1023. Cách làm đúng: <strong>tính độ lợi theo khoảng 0,9·Vref</strong> (tức gọi <code>max_gain(vref * 9 / 10, vmax)</code>, chừa dư địa ≈10–20% Vref); <strong>chọn op-amp rail-to-rail ngõ ra (RRIO) khi chạy nguồn đơn 5 V</strong>; và <strong>kiểm điện áp ra tối đa của op-amp theo datasheet</strong> ở đúng nguồn và đúng tải của bạn: nó phải lớn hơn tín hiệu tối đa sau khuếch đại.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khuếch đại quá tay.</strong> Thấy cảm biến ra có 250 mV, bạn chọn độ lợi 30 "cho dư". Tín hiệu tối đa thành 7500 mV, vượt Vref 5000 mV: mọi tín hiệu từ khoảng 167 mV trở lên (5000 ÷ 30) đều dính ở mã 1023 và không còn phân biệt được nữa. <code>max_gain</code> sinh ra để chặn đúng lỗi này: độ lợi tối đa cho 250 mV và Vref 5000 mV là 20, không phải 30. Nhưng 20 là <em>trần lý thuyết</em> (250 mV × 20 = 5000 mV đúng bằng Vref): ngoài đời hãy dùng 18 (tính theo 4500 mV) và một op-amp có ngõ ra rail-to-rail, nếu không đầu thang vẫn bị bão hoà.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự thử trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, rồi bậc 3. Bậc 3 gần như lời giải — đọc xong là mất cơ hội tự nghĩ.</p>
<table><thead><tr><th>Thử thách</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — gần hơn</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1 · PN</td><td>Mỗi hàm là một công thức một dòng. Nhìn lại công thức Vf và Is ở trên, và nhớ log trong C là logarit tự nhiên.</td><td><code>vt_volt</code> gọi lại trong ba hàm còn lại. <code>mv_per_decade</code> là <code>Vt · ln(10)</code> đổi sang mV (nhân 1000).</td><td><code>K_B * t_k / Q_E</code>; <code>vt * log(i / is + 1.0)</code>; <code>i / (exp(vf / vt) - 1.0)</code>.</td></tr>
<tr><td>2 · Transistor</td><td>mV ÷ mA ra ohm; mV ÷ ohm ra mA. E12: chia dãy thành từng thập phân (10–82, 100–820…).</td><td>Trong <code>e12_floor</code>, tăng <code>scale</code> ×10 cho tới khi <code>r &lt; 100 · scale</code>, rồi duyệt mười hai giá trị. <code>mA² · mΩ</code> là 10⁻⁹ W: chia 10⁶ để ra mW, cộng 500 000 trước khi chia để làm tròn.</td><td>Một vòng <code>while</code> và một vòng <code>for</code>; <code>(uint64_t)i_ma * i_ma * rds_mohm</code>; <code>(vpin - vbe) * beta / ic</code> rồi <code>e12_floor</code>.</td></tr>
<tr><td>3 · NAND</td><td>Bắt đầu từ NOT: hai đầu vào của NAND nối chung. Rồi AND = NOT(NAND). De Morgan: OR = NAND(NOT a, NOT b).</td><td>XOR 4 cổng: tính <code>t = nand1(a, b)</code> một lần, rồi dùng <code>t</code> hai lần. Bộ cộng 1 bit = hai XOR nối nhau, chia sẻ <code>t1</code>, <code>t2</code> cho bit nhớ.</td><td><code>nand1(nand1(a, t), nand1(b, t))</code> cho XOR; <code>sum</code> như XOR lần hai; bit nhớ <code>nand1(t1, t2)</code>. Bộ cộng 4 bit là vòng for 4 lần gọi <code>full_add</code>, truyền bit nhớ.</td></tr>
<tr><td>4 · ADC</td><td>Mã = vin · 2^bits ÷ vref, bỏ phần lẻ. SAR: thử đặt từng bit từ cao xuống, giữ lại nếu mã thử chưa vượt điện áp.</td><td>Nhân số nguyên trước, chia sau, và ép 64 bit. Điều kiện giữ bit không cần chia: <code>trial · vref ≤ vin · 2^bits</code>. Điện áp âm hoặc 0 → mã 0.</td><td><code>((uint64_t)vin &lt;&lt; bits) / vref</code>, kẹp ở <code>(1u &lt;&lt; bits) - 1</code>; trong SAR: <code>if ((uint64_t)trial * vref &lt;= ((uint64_t)vin &lt;&lt; bits)) code = trial;</code>.</td></tr>
</tbody></table>

<h3>📊 Rubric chấm (tổng 10 điểm)</h3>
<p>Tự chấm trước khi nộp; người chấm (hoặc bạn học cùng) dùng đúng bảng này.</p>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Thử thách 1: 11/11 xanh (1,0); giải thích đúng vì sao đường đặc tính diode trông như có "ngưỡng" và con số 60 mV từ đâu ra (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 2: 27/27 xanh (1,0); giải thích vì sao làm tròn Rb xuống và vì sao phải ép 64 bit khi tính <code>p_cond_mw</code> (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 3: 15/15 xanh (1,0); nói được vì sao NAND là cổng vạn năng và vì sao số cổng cũng là một tiêu chí (0,5)</td><td>1,5</td></tr>
<tr><td>Thử thách 4: 23/23 xanh (1,0); giải thích sai số lượng tử hoá tối đa là một LSB và vì sao không khuếch đại quá Vref (0,5)</td><td>1,5</td></tr>
<tr><td>🛠 Mốc dự án 3: bảng tầng công suất có Rb hoặc Vgs, P, Tj và mã thay thế (1,0); ≥ 8 test xanh gồm một ca biên của đề tài (1,0); chuỗi đo ADC có độ lợi, LSB quy về cảm biến, ngưỡng mã (0,75); điều kiện của đề tài viết bằng NAND có bảng chân trị đủ tổ hợp và số cổng (0,5); rà bảo vệ diode/dập xung (0,25); đối chiếu một con số trên mô phỏng (0,5)</td><td>4,0</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là phần thân các hàm sau khi điền; phần bộ kiểm thử không đổi. Chạy lại: bạn thấy 11/11, 27/27, 15/15 và 23/23 XANH.</p>
<h4>Thử thách 1</h4>
<pre><code class="language-c">#define K_B 1.380649e-23   // hằng số Boltzmann, J/K (giá trị SI chính xác)
#define Q_E 1.602176634e-19 // điện tích electron, C (giá trị SI chính xác)

// Điện áp nhiệt Vt = k·T/q, đơn vị volt; T tính bằng kelvin
double vt_volt(double t_k) {
  return K_B * t_k / Q_E;
}

// Điện áp thuận Vf để có dòng i: Vf = Vt · ln(i / Is + 1)
double vf_volt(double i_a, double is_a, double t_k) {
  return vt_volt(t_k) * log(i_a / is_a + 1.0);
}

// Đảo ngược công thức trên: biết (i, Vf) đo được, suy ra Is = i / (exp(Vf/Vt) − 1)
double is_from_vf(double i_a, double vf_v, double t_k) {
  return i_a / (exp(vf_v / vt_volt(t_k)) - 1.0);
}

// Số mV phải tăng Vf để dòng tăng gấp 10 lần: Vt · ln(10) tính bằng mV
double mv_per_decade(double t_k) {
  return vt_volt(t_k) * log(10.0) * 1000.0;
}</code></pre>
<div class="out">== Thử thách 1: tiếp giáp PN — lời giải, chạy bộ kiểm tra ==
  XANH  Vt ở 300 K (V)
  XANH  Vt ở 0 K = 0
  XANH  Vt tỉ lệ thuận với T (350 K / 300 K)
  XANH  Vf ở 10 mA với Is = 1e-14 A, 300 K (V)
  XANH  Vf ở 1 µA với Is = 1e-14 A, 300 K (V)
  XANH  dòng gần 0 thì Vf gần 0 (i = 1e-20 A)
  XANH  Is = 1e-14 A khôi phục từ (10 mA, Vf) (đơn vị 1e-14)
  XANH  Is = 3e-13 A khôi phục (đơn vị 1e-13)
  XANH  mV mỗi thập phân ở 300 K
  XANH  mV mỗi thập phân ở 0 K = 0
  XANH  dòng ×10 thì Vf tăng đúng mv_per_decade (10 mA → 100 mA)
KẾT QUẢ: 11/11 XANH — hết đỏ</div>
<p>Số 59,53 mV mỗi thập phân chính là <code>Vt · ln 10</code> ở 300 K; thấy một diode "đi lên 60 mV khi dòng gấp mười" là đúng như vậy. Khi diode nóng lên, Vt tăng nhưng Is còn tăng nhanh hơn nhiều nên Vf ở cùng một dòng thực tế <em>giảm</em> — chuyện của bài 3.2 mục 4, không nằm trong bốn hàm này.</p>
<h4>Thử thách 2</h4>
<pre><code class="language-c">// Giá trị E12 LỚN NHẤT mà không vượt quá r (r ≥ 10 ohm). E12 = 10 12 15 18 22 27 33 39 47 56 68 82 rồi nhân 10, 100…
uint32_t e12_floor(uint32_t r) {
  static const uint32_t e12[12] = {10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82};
  uint32_t scale = 1, best = 0;
  while (r &gt;= 100u * scale) scale *= 10;
  for (int i = 0; i &lt; 12; i++)
    if (e12[i] * scale &lt;= r) best = e12[i] * scale;
  return best;
}

// Điện trở nền cho NPN công tắc: Rb = (Vpin − Vbe) · beta / Ic, rồi làm tròn XUỐNG theo E12. Trả 0 nếu vpin ≤ vbe hoặc ic = 0.
uint32_t rb_ohm(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t ic_ma, uint32_t beta) {
  if (vpin_mv &lt;= vbe_mv || ic_ma == 0) return 0;
  return e12_floor((vpin_mv - vbe_mv) * beta / ic_ma);
}

// Dòng nền thật (µA) khi dùng điện trở rb: (Vpin − Vbe) / rb, nhân 1000 để ra µA. Trả 0 nếu rb = 0 (đừng chia cho 0: rb_ohm trả 0 ở ca lỗi) hoặc vpin ≤ vbe
uint32_t ib_ua(uint32_t vpin_mv, uint32_t vbe_mv, uint32_t rb) {
  if (rb == 0 || vpin_mv &lt;= vbe_mv) return 0;
  return (vpin_mv - vbe_mv) * 1000u / rb;
}

// 1 nếu dòng ib (µA) không vượt mức chân cho phép limit_ma (mA), ngược lại 0
int pin_ok(uint32_t ib, uint32_t limit_ma) {
  return ib &lt;= limit_ma * 1000u;
}

// Công suất tổn hao trên MOSFET khi dẫn, đơn vị mW, làm tròn: P = I² · Rds(on); i tính mA, rds tính mΩ
uint32_t p_cond_mw(uint32_t i_ma, uint32_t rds_mohm) {
  uint64_t x = (uint64_t)i_ma * i_ma * rds_mohm;
  return (uint32_t)((x + 500000u) / 1000000u);
}

// Nhiệt độ mối nối ước tính (°C), làm tròn: Tj = Ta + P · Rθ, với P tính mW và Rθ tính °C/W
int tj_c(int ta_c, uint32_t p_mw, uint32_t rtheta_cw) {
  return ta_c + (int)(((uint64_t)p_mw * rtheta_cw + 500u) / 1000u);
}

// 1 nếu điện áp cổng do chân cấp (mV) đủ để datasheet bảo đảm Rds(on): vgs_pin ≥ vgs_spec
int mosfet_on(uint32_t vgs_pin_mv, uint32_t vgs_spec_mv) {
  return vgs_pin_mv &gt;= vgs_spec_mv;
}</code></pre>
<div class="out">== Thử thách 2: công tắc transistor — lời giải, chạy bộ kiểm tra ==
  XANH  E12 floor của 10
  XANH  E12 floor của 11 (về 10)
  XANH  E12 floor của 99 (về 82)
  XANH  E12 floor của 100
  XANH  E12 floor của 371 (về 330)
  XANH  E12 floor của 999 (về 820)
  XANH  E12 floor của 1433 (về 1200)
  XANH  Rb: relay 70 mA, chân 3,3 V, beta ép 10
  XANH  Rb: còi 30 mA, chân 5 V, beta ép 10
  XANH  Rb: dải LED 150 mA, chân 3,3 V
  XANH  Rb: chân thấp hơn Vbe thì không bật được → 0
  XANH  Rb: ic = 0 thì → 0
  XANH  dòng nền thật với 330 ohm (µA)
  XANH  dòng nền 150 ohm từ 3,3 V (µA)
  XANH  ib_ua: rb = 0 (ca lỗi của rb_ohm) → 0, không chia cho 0
  XANH  ib_ua: chân thấp hơn Vbe → 0
  XANH  7878 µA có hợp mức chân 12 mA không
  XANH  17333 µA vượt mức chân 12 mA
  XANH  đúng bằng mức chân vẫn được
  XANH  P_cond 2000 mA, 25 mΩ (mW)
  XANH  P_cond 5000 mA, 25 mΩ (mW)
  XANH  P_cond 10000 mA, 25 mΩ (mW)
  XANH  P_cond 65000 mA, 25 mΩ — i² vượt 32 bit (mW)
  XANH  Tj: 25 °C, 625 mW, 62 °C/W
  XANH  Tj: 25 °C, 0 mW
  XANH  Tj: 40 °C, 2500 mW, 8 °C/W (có tản nhiệt)
  XANH  cổng 3,3 V so với mức bảo đảm 4,5 V
  XANH  cổng 5 V so với mức bảo đảm 4,5 V
  XANH  cổng 3,3 V so với mức bảo đảm 2,5 V
KẾT QUẢ: 29/29 XANH — hết đỏ</div>
<p>Chú ý dòng 65 000 mA: 65 000² = 4,225 tỉ vẫn vừa 32 bit (2³² − 1 ≈ 4,29·10⁹), nhưng nhân thêm 25 mΩ được ≈ 1,06·10¹¹ vượt 2³² − 1 nên phải dùng <code>uint64_t</code>. Quên ép kiểu thì ĐỎ ngay dòng đó.</p>
<h4>Thử thách 3</h4>
<pre><code class="language-c">uint32_t nand_count = 0;   // đếm số cổng NAND đã dùng
// Cổng gốc DUY NHẤT được phép: mọi hàm khác chỉ được gọi nand1
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }

// NOT: nối hai đầu vào của một NAND lại với nhau
uint8_t not_n(uint8_t a) {
  return nand1(a, a);
}
// AND = NOT(NAND)
uint8_t and_n(uint8_t a, uint8_t b) {
  return not_n(nand1(a, b));
}
// OR = NAND(NOT a, NOT b) (định lý De Morgan)
uint8_t or_n(uint8_t a, uint8_t b) {
  return nand1(not_n(a), not_n(b));
}
// NOR = NOT(OR)
uint8_t nor_n(uint8_t a, uint8_t b) {
  return not_n(or_n(a, b));
}
// XOR dùng đúng 4 cổng NAND: t = NAND(a,b); XOR = NAND(NAND(a,t), NAND(b,t))
uint8_t xor_n(uint8_t a, uint8_t b) {
  uint8_t t = nand1(a, b);
  return nand1(nand1(a, t), nand1(b, t));
}
// Bộ cộng 1 bit đầy đủ: sum = a XOR b XOR cin; trả về bit nhớ ra = (a AND b) OR (cin AND (a XOR b)); dùng đúng 9 NAND
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  uint8_t t1 = nand1(a, b);
  uint8_t s1 = nand1(nand1(a, t1), nand1(b, t1));
  uint8_t t2 = nand1(s1, cin);
  *sum = nand1(nand1(s1, t2), nand1(cin, t2));
  return nand1(t1, t2);
}
// Bộ cộng 4 bit: bốn bộ cộng 1 bit nối dây nhớ; *cout là bit nhớ ra
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  uint8_t c = 0, r = 0, s;
  for (uint8_t i = 0; i &lt; 4; i++) {
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *cout = c;
  return r;
}</code></pre>
<div class="out">== Thử thách 3: chỉ dùng NAND — lời giải, chạy bộ kiểm tra ==
  XANH  NOT đúng cả 2 tổ hợp (số tổ hợp sai)
  XANH  AND đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  OR đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  NOR đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  XOR đúng cả 4 tổ hợp (số tổ hợp sai)
  XANH  NOT tốn đúng 1 NAND
  XANH  AND tốn đúng 2 NAND
  XANH  OR tốn đúng 3 NAND
  XANH  NOR tốn đúng 4 NAND
  XANH  XOR tốn đúng 4 NAND
  XANH  bộ cộng 1 bit đúng cả 8 tổ hợp (số tổ hợp sai)
  XANH  bộ cộng 1 bit tốn đúng 9 NAND
  XANH  bộ cộng 4 bit đúng cả 256 cặp (số cặp sai)
  XANH  bộ cộng 4 bit tốn đúng 36 NAND
  XANH  9 + 7 = 16: bit nhớ ra = 1
KẾT QUẢ: 15/15 XANH — hết đỏ</div>
<p>Bộ cộng 4 bit tốn 36 cổng NAND = 4 bộ cộng 1 bit × 9 cổng. Nếu mỗi NAND CMOS là 4 transistor (bài 3.5), bộ cộng 4 bit này khoảng 144 transistor — một con số nhỏ xíu so với hàng tỉ transistor trong chip hiện đại, nhưng cùng nguyên lý.</p>
<h4>Thử thách 4</h4>
<pre><code class="language-c">// Độ lợi mạch khuếch đại không đảo: 1 + Rf/Rg, trả về nhân 100 (ví dụ 11,00 → 1100). rg &gt; 0
uint32_t gain_x100(uint32_t rf_ohm, uint32_t rg_ohm) {
  return 100u + rf_ohm * 100u / rg_ohm;
}
// Độ lợi NGUYÊN lớn nhất sao cho tín hiệu tối đa vmax_mv sau khuếch đại vẫn ≤ vref_mv. vmax = 0 hoặc vmax &gt; vref thì trả 0
uint32_t max_gain(uint32_t vref_mv, uint32_t vmax_mv) {
  if (vmax_mv == 0) return 0;
  return vref_mv / vmax_mv;
}
// Bậc LSB (một nấc mã) tính bằng µV: vref · 1000 / 2^bits, làm tròn xuống
uint32_t lsb_uv(uint32_t vref_mv, uint32_t bits) {
  return (vref_mv * 1000u) &gt;&gt; bits;
}
// Mã ADC lý tưởng = floor(vin · 2^bits / vref), kẹp trong 0 .. 2^bits − 1 (vin âm → 0, vin ≥ vref → mã lớn nhất)
uint16_t adc_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint64_t code = ((uint64_t)vin_mv &lt;&lt; bits) / vref_mv;
  uint32_t top = (1u &lt;&lt; bits) - 1u;
  return (uint16_t)(code &gt; top ? top : code);
}
// SAR từng bit: từ bit cao xuống bit 0, thử đặt bit; giữ lại nếu (mã thử · vref) ≤ (vin &lt;&lt; bits). Phải ra đúng như adc_code
uint16_t sar_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint16_t code = 0;
  for (int b = (int)bits - 1; b &gt;= 0; b--) {
    uint16_t trial = (uint16_t)(code | (1u &lt;&lt; b));
    if ((uint64_t)trial * vref_mv &lt;= ((uint64_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}
// Đổi mã về điện áp (mV), làm tròn xuống: code · vref / 2^bits
uint32_t code_to_mv(uint16_t code, uint32_t vref_mv, uint32_t bits) {
  return (uint32_t)(((uint64_t)code * vref_mv) &gt;&gt; bits);
}</code></pre>
<div class="out">== Thử thách 4: op-amp và ADC — lời giải, chạy bộ kiểm tra ==
  XANH  độ lợi Rf 10k, Rg 1k (×100)
  XANH  độ lợi Rf 0 (bám điện áp) (×100)
  XANH  độ lợi Rf 40k, Rg 10k (×100)
  XANH  độ lợi nguyên tối đa: ref 5000, tín hiệu tới 250 mV
  XANH  độ lợi nguyên tối đa: ref 5000, tín hiệu tới 1500 mV
  XANH  độ lợi nguyên tối đa: tín hiệu bằng ref
  XANH  tín hiệu lớn hơn ref thì không khuếch đại được → 0
  XANH  tín hiệu tối đa 0 → 0 (không chia cho 0)
  XANH  LSB 10 bit, ref 5000 mV (µV)
  XANH  LSB 12 bit, ref 3300 mV (µV)
  XANH  LSB 8 bit, ref 5000 mV (µV)
  XANH  mã ADC của 3300 mV (10 bit, ref 5000)
  XANH  mã ADC của 2500 mV (nửa thang)
  XANH  mã ADC của 0 mV
  XANH  mã ADC của đúng 5000 mV bị kẹp ở 1023
  XANH  mã ADC của 6000 mV (quá thang) bị kẹp ở 1023
  XANH  mã ADC của −300 mV (âm) bằng 0
  XANH  mã ADC 12 bit của 1650 mV, ref 3300
  XANH  SAR bằng adc_code trên 5201 mức −100..5100 mV (số mức lệch)
  XANH  SAR 12 bit, ref 3300 cũng khớp (số mức lệch)
  XANH  đổi mã 675 về mV (ref 5000, 10 bit)
  XANH  đổi mã 1023 về mV
  (đo được: sai số lượng tử hoá lớn nhất = 5 mV; 1 LSB = 4,88 mV)
  XANH  sai số lượng tử hoá lớn nhất ≤ 5 mV (1 = đúng)
KẾT QUẢ: 23/23 XANH — hết đỏ</div>
<p>Dòng đo cho thấy: sai số lượng tử hoá lớn nhất 5 mV, tức khoảng một LSB (4,88 mV) — đúng lý thuyết. Muốn đo mịn hơn thì khuếch đại trước (thu hẹp cảm biến vào dải ADC), không phải "thêm bit ảo" bằng phần mềm.</p>

<h3>🚀 Thử thách thêm (cho người muốn đi xa)</h3>
<ol>
<li><strong>Nhiệt độ cân bằng có tự nóng lên.</strong> Rds(on) tăng khi MOSFET nóng, nên hàm <code>tj_c</code> ở thử thách 2 (không tính hiệu ứng này) thấp hơn thực tế. Viết <code>steady_tj</code> lặp: <code>Rds(T) = rds25 · (1 + alpha · (T − 25))</code>, <code>P = I² · Rds(T)</code>, <code>Tj = Ta + P · Rθ</code>, tới khi Tj hết đổi; trả −1 nếu vượt giới hạn.</li>
<li><strong>Cờ tràn có dấu.</strong> Bộ cộng 4 bit của bạn không báo khi 7 + 1 "thành" −8 nếu hiểu số có dấu. Quy tắc bù hai: tràn khi bit nhớ <em>vào</em> bit cao nhất khác bit nhớ <em>ra</em> khỏi bit cao nhất. Thêm cờ đó bằng NAND/XOR của bạn.</li>
</ol>
<p class="note-ct">Lời giải gợi ý — tệp <code>06-them.c</code>, cần <code>lab3.h</code> (bốn lời giải nối nhau). Mọi số trong phần (a) là GIẢ ĐỊNH ghi ngay đầu dòng output.</p>
<pre><code class="language-c">// (a) Rds(on) tăng khi nóng: Rds(T) = rds25 · (1 + alpha · (T − 25)); công suất P = I² · Rds(T); Tj = Ta + P · Rθ. Lặp tới khi Tj hết đổi; trả −1 nếu vượt tj_max.
double steady_tj(double i_a, double rds25_ohm, double alpha, double ta, double rtheta, double tj_max) {
  double tj = ta;
  for (int k = 0; k &lt; 500; k++) {
    double p = i_a * i_a * rds25_ohm * (1.0 + alpha * (tj - 25.0));
    double next = ta + p * rtheta;
    if (next &gt; tj_max) return -1.0;
    if (fabs(next - tj) &lt; 1e-6) return next;
    tj = next;
  }
  return tj;
}
// (b) Cộng 4 bit có dấu (bù hai): tràn khi bit nhớ VÀO bit cao nhất khác bit nhớ RA khỏi bit cao nhất. Chỉ dùng nand1/xor_n.
uint8_t add4_ov(uint8_t x, uint8_t y, uint8_t *ov) {
  uint8_t c = 0, r = 0, s, c_in_top = 0;
  for (uint8_t i = 0; i &lt; 4; i++) {
    if (i == 3) c_in_top = c;
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *ov = xor_n(c_in_top, c);
  return r;
}</code></pre>
<div class="out">== Thử thách thêm (a): nhiệt độ cân bằng khi Rds(on) tăng theo nhiệt (GIẢ ĐỊNH: 25 mΩ ở 25 °C, alpha 0,007 /°C, Ta 40 °C, 62 °C/W, giới hạn 150 °C) ==
  1.0 A: ước tính nguội 41.5 C ; có tính nóng lên -&gt; 41.7 C
  2.0 A: ước tính nguội 46.2 C ; có tính nóng lên -&gt; 47.2 C
  5.0 A: ước tính nguội 78.8 C ; có tính nóng lên -&gt; 98.8 C
  8.0 A: ước tính nguội 139.2 C ; có tính nóng lên -&gt; VƯỢT 150 C
== Thử thách thêm (b): cờ tràn có dấu 4 bit (phạm vi −8..7) ==
    3 +   4 =   7 (4 bit cho   7) cờ tràn = 0 đúng
    7 +   1 =   8 (4 bit cho  -8) cờ tràn = 1 đúng
    5 +   5 =  10 (4 bit cho  -6) cờ tràn = 1 đúng
   -8 +  -1 =  -9 (4 bit cho   7) cờ tràn = 1 đúng
   -3 +  -4 =  -7 (4 bit cho  -7) cờ tràn = 0 đúng
   -8 +   7 =  -1 (4 bit cho  -1) cờ tràn = 0 đúng
    6 +  -6 =   0 (4 bit cho   0) cờ tràn = 0 đúng
  kiểm cả 256 cặp: số cặp cờ tràn sai = 0</div>

<h3>🛠 Mốc dự án 3 — Tầng công suất, chuỗi đo và logic của đề tài bạn</h3>
<p class="note-ct">Mốc này áp kiến thức chương 3 vào <strong>đề tài bạn đã đăng ký ở bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">0.8</a></strong>, tiếp nối Mốc 1 (ngân sách điện, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-6-lab">bài 1.6</a>) và Mốc 2 (bảng linh kiện, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-6-lab">bài 2.6</a>). Nếu bạn chưa đăng ký, hãy chọn ngay một trong chín đề tài hoặc tự đặt. Đề tài tự chọn làm theo các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><strong>Bảng tầng công suất</strong> trong <code>docs/cong-suat.md</code>: mỗi tải của đề tài (dải LED, động cơ, relay, còi…) một dòng: điện áp, dòng lớn nhất, <strong>loại công tắc chọn</strong> (BJT, MOSFET hay module relay cách ly) và lý do. Nếu BJT: Rb E12 (hàm <code>rb_ohm</code>), dòng nền, so với mức chân. Nếu MOSFET: Vgs mà chân của bạn cấp so với Vgs mà datasheet bảo đảm Rds(on) (<code>mosfet_on</code>), P và Tj (<code>p_cond_mw</code>, <code>tj_c</code>). Với MOSFET, ghi thêm <strong>điện trở kéo cổng xuống GND Rpd (10–100 kΩ)</strong> và <strong>điện trở nối tiếp cổng Rg (≈100–470 Ω)</strong>: Rpd giữ cổng ở mức thấp khi chân MCU còn nổi lúc mới cấp điện hoặc reset (không có nó, cổng có thể tự mở và tải bật lạ); Rg hạn chế dòng sạc tụ cổng và chống dao động. Ghi <strong>một mã linh kiện thay thế</strong> cùng thông số (đề phòng thiếu hàng).</li>
<li><strong>Hàm thuần + kiểm thử:</strong> <code>firmware/parts3.c</code> chứa các hàm bạn dùng (lấy từ bốn lời giải) và <code>test_parts3.c</code> có <strong>ít nhất 8 test</strong> chạy xanh, gồm ít nhất một ca biên của <em>đề tài của bạn</em>. Dán output vào <code>docs/ket-qua-kiem-thu-3.txt</code>.</li>
<li><strong>Chuỗi đo ADC</strong> trong <code>docs/adc.md</code>: cảm biến analog chính của đề tài, dải ngõ ra (trích datasheet, ghi tên và mục), Vref, độ lợi chọn bằng <code>max_gain</code> và Rf/Rg thực tế (<code>gain_x100</code>), 1 LSB quy về đơn vị của cảm biến, và <strong>ít nhất một ngưỡng</strong> (cảnh báo, ngắt) đổi thành mã ADC. Phần độ lợi phải ghi rõ: <strong>tính theo ≈0,9·Vref, đủ dư địa ≈10–20% Vref</strong> (chứ không dồn tới đúng Vref); <strong>op-amp phải rail-to-rail (RRIO) khi chạy nguồn đơn 5 V</strong>; và điện áp ra tối đa của op-amp (trích datasheet, ghi tên và mục) lớn hơn tín hiệu tối đa sau khuếch đại. Nếu đề tài không có cảm biến analog, dùng điện áp pin qua cầu chia áp.</li>
<li><strong>Điều kiện chính bằng NAND:</strong> viết điều kiện an toàn hoặc kích hoạt quan trọng nhất của đề tài (ít nhất 2 đầu vào) chỉ bằng <code>nand1</code>; dán bảng chân trị đủ tổ hợp chạy thật và số cổng NAND; tính cần bao nhiêu chip 74HC00 (mỗi chip 4 cổng).</li>
<li><strong>Rà bảo vệ:</strong> nêu chỗ cần diode (chống cắm ngược nguồn, dập xung cuộn dây, bảo vệ chân) hoặc vì sao không cần. Với diode chống cắm ngược, dùng <code>vf_volt</code> với giả định rõ ràng của bạn để ước công suất toả (nhớ đó là mô hình lý tưởng, đánh giá thấp; <strong>luôn lấy Vf ở đúng dòng làm việc từ datasheet</strong>), rồi so sánh với giải pháp khác (MOSFET kênh P, bài 3.4).</li>
<li><strong>Chạy trên mô phỏng:</strong> dán một hàm của bạn vào sketch Wokwi, hoặc dựng công tắc transistor của bạn trên Falstad, và đối chiếu một con số với chương trình trên máy; lưu ảnh chụp hoặc sketch vào repo.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Dùng <code>steady_tj</code> (thử thách thêm) cho tải lớn nhất của đề tài và cho biết có cần tản nhiệt không.</li><li>Thêm cờ tràn vào bộ cộng của bạn và dùng nó để kiểm biên cho một bộ đếm của đề tài.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở Mốc 3</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Đèn lớn 12 V qua MOSFET; điều kiện "cho phép sang đỏ khi hết giờ và không có người đang sang" bằng NAND; cảm biến ánh sáng cho chế độ đêm qua ADC.</td></tr>
<tr><td>Thang máy mini</td><td>Động cơ hoặc servo qua MOSFET/mạch lái, tính P và Tj ở dòng khởi động; điều kiện chạy "cửa đóng VÀ không quá tải" bằng NAND.</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Chốt khoá (cuộn dây) qua BJT hoặc MOSFET + diode dập xung; điều kiện mở "mã đúng VÀ chưa bị khoá do sai nhiều lần"; đo pin dự phòng qua cầu chia áp và ADC.</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>Chuỗi cảm biến analog: độ lợi, LSB quy về độ C hoặc đơn vị cảm biến, ngưỡng cảnh báo; quạt hút qua MOSFET.</td></tr>
<tr><td>Nhà thông minh</td><td>Relay module cách ly kích bằng BJT hoặc MOSFET (tính Rb hoặc Vgs); điều kiện "nóng VÀ có người"; tải 220 V CHỈ mô phỏng hoặc có người hướng dẫn.</td></tr>
<tr><td>Xe dò line</td><td>Hai động cơ qua MOSFET hoặc mạch cầu H; ngưỡng đen/trắng của cảm biến phản xạ đổi thành mã ADC; so sánh với bộ so sánh phần cứng.</td></tr>
<tr><td>Xe tránh vật cản</td><td>Mạch lái động cơ và Tj; điều kiện dừng "vật cản gần HOẶC cảm biến lỗi" bằng NAND; đo pin bằng ADC.</td></tr>
<tr><td>Robot hai bánh tự cân bằng (khó — cắt nhỏ)</td><td>Chỉ làm tầng công suất: dòng động cơ, MOSFET, P và Tj, và chuỗi đo điện áp pin.</td></tr>
<tr><td>Ô tô tự lái mini có camera (khó — cắt nhỏ)</td><td>Tách tầng công suất động cơ khỏi nguồn máy tính nhúng; điều kiện "dừng khẩn cấp" bằng NAND; đo pin qua ADC; diode chống cắm ngược.</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Điều kiện "cho phép cập nhật khi pin đủ VÀ nguồn ổn định" bằng NAND; đo pin qua ADC; diode chống cắm ngược; LED trạng thái qua BJT.</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê mọi tải, mọi cảm biến analog và mọi điều kiện logic của đề tài; làm đúng các yêu cầu chung.</td></tr>
</tbody></table>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Đèn dải LED 12 V tự điều sáng cho góc học tập”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong chín đề tài gợi ý: nó chỉ cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Mọi số liệu là <strong>ví dụ với giả định</strong>: chân UNO 5 V; dải LED 12 V ăn 1200 mA; MOSFET giả định bảo đảm Rds(on) 25 mΩ ở Vgs 4,5 V, Rθ 62 °C/W, nhiệt độ trong hộp đèn 40 °C; còi 30 mA qua BJT; diode chống cắm ngược mô hình lý tưởng có Is = 1e-9 A (đánh giá thấp, xem mục C); cảm biến nhiệt analog 10 mV/°C tối đa 100 °C. Tệp <code>05-mau-moc.c</code> dùng <code>lab3.h</code> (bốn lời giải) cộng một hàm <code>main</code>; dưới đây là <code>main</code> và output đã chạy thật.</p>
<pre><code class="language-c">#define BIT_SET(reg, b)   ((reg) |= (uint8_t)(1u &lt;&lt; (b)))
#define BIT_CLEAR(reg, b) ((reg) &amp;= (uint8_t)~(1u &lt;&lt; (b)))
static uint8_t DDRB = 0, PORTB = 0;   // thanh ghi GIẢ trên máy tính: cùng cách viết với mã AVR thật
#define PB1 1                         // chân số 9 của UNO = bit 1 của cổng B

int main(void) {
  puts("== Mốc 3 mẫu: đèn dải LED 12 V tự điều sáng (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==");
  puts("-- A. MOSFET công tắc phía thấp cho dải LED 12 V / 1200 mA (chân UNO 5 V) --");
  const uint32_t I_MA = 1200, VGS_PIN = 5000, VGS_SPEC = 4500, RDS_MOHM = 25, RTH = 62;
  const int TA = 40;   // nhiệt độ trong hộp đèn (giả định)
  uint32_t p = p_cond_mw(I_MA, RDS_MOHM);
  printf("cổng %u mV so với mức bảo đảm %u mV -&gt; mosfet_on = %d&#92;n", (unsigned)VGS_PIN, (unsigned)VGS_SPEC, mosfet_on(VGS_PIN, VGS_SPEC));
  printf("P_cond = %u mW ; Tj = %d C (Ta %d C, %u C/W, không tản nhiệt)&#92;n", (unsigned)p, tj_c(TA, p, RTH), TA, (unsigned)RTH);
  printf("nếu chỉ có chân 3,3 V thì mosfet_on = %d -&gt; phải đổi linh kiện hoặc dùng mạch lái cổng&#92;n", mosfet_on(3300, VGS_SPEC));

  puts("-- B. Còi báo lỗi 30 mA qua BJT NPN, beta ép 10 --");
  uint32_t rb = rb_ohm(5000, 700, 30, 10), ib = ib_ua(5000, 700, rb);
  printf("Rb = %u ohm (E12), dòng nền %u uA, trong mức chân 20 mA: %s&#92;n", (unsigned)rb, (unsigned)ib, pin_ok(ib, 20) ? "có" : "KHÔNG");

  puts("-- C. Diode chống cắm ngược nối trên đường tải (Is giả định 1e-9 A, 300 K) --");
  double vf = vf_volt(1.2, 1e-9, 300.0);
  printf("Vf ở 1,2 A = %.3f V -&gt; toả %.2f W trên diode; mỗi lần dòng tăng 10 lần thì Vf cộng thêm %.1f mV&#92;n", vf, vf * 1.2, mv_per_decade(300.0));
  puts("LƯU Ý: mô hình lý tưởng bỏ qua điện trở nối tiếp nên ĐÁNH GIÁ THẤP; diode thật (1N400x) ở 1,2 A ~ 0,9-1,1 V (~1,1-1,3 W), Schottky ~ 0,4-0,5 V -&gt; luôn lấy Vf ở đúng dòng từ datasheet");

  puts("-- D. Cảm biến nhiệt analog 10 mV/C (tối đa 100 C = 1000 mV) sau op-amp không đảo --");
  uint32_t g = max_gain(5000 * 9 / 10, 1000);   // tính theo 0,9·Vref = 4500 mV: chừa ~10-20% dư địa cho op-amp, sai số trở, Vref
  uint32_t gx = gain_x100(30000, 10000);
  printf("độ lợi nguyên tối đa = %u ; Rf 30k, Rg 10k cho độ lợi x100 = %u&#92;n", (unsigned)g, (unsigned)gx);
  printf("1 LSB ở chân ADC = %u uV, quy về cảm biến = %u uV = %u m-C&#92;n", (unsigned)lsb_uv(5000, 10), (unsigned)(lsb_uv(5000, 10) * 100 / gx), (unsigned)(lsb_uv(5000, 10) * 100 / gx * 1000 / 10000));
  int32_t limit_mv = 800 * 4;   // 80 C -&gt; 800 mV ở cảm biến -&gt; 3200 mV ở chân ADC (độ lợi 4)
  printf("ngưỡng ngắt quá nhiệt 80 C -&gt; %d mV ở chân ADC -&gt; mã %u (SAR cho %u)&#92;n", (int)limit_mv, adc_code(limit_mv, 5000, 10), sar_code(limit_mv, 5000, 10));

  puts("-- E. Điều kiện bật đèn chỉ bằng NAND: tối VÀ KHÔNG bị công tắc tắt --");
  puts("  tối công_tắc_tắt | đèn   (số NAND)");
  for (int dark = 0; dark &lt;= 1; dark++) for (int off = 0; off &lt;= 1; off++) {
    nand_count = 0;
    uint8_t on = and_n((uint8_t)dark, not_n((uint8_t)off));
    printf("   %d      %d       |  %d      (%u)&#92;n", dark, off, on, (unsigned)nand_count);
  }

  puts("-- F. Khởi tạo chân cổng MOSFET đúng thứ tự (thanh ghi giả) --");
  DDRB = 0; PORTB = 0;
  BIT_CLEAR(PORTB, PB1);   // 1) đặt mức TẮT trước
  BIT_SET(DDRB, PB1);      // 2) rồi mới đổi thành ngõ ra
  puts("(phần cứng đi kèm: Rpd 47 kohm cổng-&gt;GND giữ cổng ở mức thấp khi chân còn nổi lúc cấp điện/reset; Rg 220 ohm nối tiếp cổng hạn chế dòng sạc và dao động)");
  printf("DDRB = 0x%02X, PORTB = 0x%02X -&gt; chân 9: ngõ ra mức THẤP, MOSFET tắt&#92;n", DDRB, PORTB);
  BIT_SET(PORTB, PB1);
  printf("bật đèn: PORTB = 0x%02X -&gt; chân 9 ở mức CAO, cổng nhận 5 V&#92;n", PORTB);
  return 0;
}</code></pre>
<div class="out">== Mốc 3 mẫu: đèn dải LED 12 V tự điều sáng (đề tài mẫu, mọi số liệu là GIẢ ĐỊNH) ==
-- A. MOSFET công tắc phía thấp cho dải LED 12 V / 1200 mA (chân UNO 5 V) --
cổng 5000 mV so với mức bảo đảm 4500 mV -&gt; mosfet_on = 1
P_cond = 36 mW ; Tj = 42 C (Ta 40 C, 62 C/W, không tản nhiệt)
nếu chỉ có chân 3,3 V thì mosfet_on = 0 -&gt; phải đổi linh kiện hoặc dùng mạch lái cổng
-- B. Còi báo lỗi 30 mA qua BJT NPN, beta ép 10 --
Rb = 1200 ohm (E12), dòng nền 3583 uA, trong mức chân 20 mA: có
-- C. Diode chống cắm ngược nối trên đường tải (Is giả định 1e-9 A, 300 K) --
Vf ở 1,2 A = 0.540 V -&gt; toả 0.65 W trên diode; mỗi lần dòng tăng 10 lần thì Vf cộng thêm 59.5 mV
LƯU Ý: mô hình lý tưởng bỏ qua điện trở nối tiếp nên ĐÁNH GIÁ THẤP; diode thật (1N400x) ở 1,2 A ~ 0,9-1,1 V (~1,1-1,3 W), Schottky ~ 0,4-0,5 V -&gt; luôn lấy Vf ở đúng dòng từ datasheet
-- D. Cảm biến nhiệt analog 10 mV/C (tối đa 100 C = 1000 mV) sau op-amp không đảo --
độ lợi nguyên tối đa = 4 ; Rf 30k, Rg 10k cho độ lợi x100 = 400
1 LSB ở chân ADC = 4882 uV, quy về cảm biến = 1220 uV = 122 m-C
ngưỡng ngắt quá nhiệt 80 C -&gt; 3200 mV ở chân ADC -&gt; mã 655 (SAR cho 655)
-- E. Điều kiện bật đèn chỉ bằng NAND: tối VÀ KHÔNG bị công tắc tắt --
  tối công_tắc_tắt | đèn   (số NAND)
   0      0       |  0      (3)
   0      1       |  0      (3)
   1      0       |  1      (3)
   1      1       |  0      (3)
-- F. Khởi tạo chân cổng MOSFET đúng thứ tự (thanh ghi giả) --
(phần cứng đi kèm: Rpd 47 kohm cổng-&gt;GND giữ cổng ở mức thấp khi chân còn nổi lúc cấp điện/reset; Rg 220 ohm nối tiếp cổng hạn chế dòng sạc và dao động)
DDRB = 0x02, PORTB = 0x00 -&gt; chân 9: ngõ ra mức THẤP, MOSFET tắt
bật đèn: PORTB = 0x02 -&gt; chân 9 ở mức CAO, cổng nhận 5 V</div>
<p>Đọc output như người làm thiết kế: (A) chân 5 V đủ mở MOSFET, công suất toả chỉ 36 mW nên không cần tản nhiệt — nhưng chỉ với <em>linh kiện giả định này</em>; đổi sang chân 3,3 V thì không còn đủ. (C) diode chống cắm ngược trên đường tải toả cỡ 0,65 W ở 1,2 A với giả định này — nhưng đó là <em>mô hình lý tưởng, đánh giá thấp</em>: công thức Shockley bỏ qua điện trở nối tiếp của diode, nên diode chỉnh lưu thật (1N400x) ở 1,2 A thường sụt khoảng 0,9–1,1 V và toả khoảng 1,1–1,3 W, Schottky khoảng 0,4–0,5 V; đừng tưởng 0,54 V là số thật, luôn lấy Vf ở đúng dòng từ datasheet. Dù vậy cả hai đều nhiều hơn hẳn MOSFET ở (A), là lý do thiết kế dòng lớn thường dùng MOSFET kênh P chống cắm ngược. (D) Cảm biến 1000 mV tối đa, tính độ lợi theo 0,9·Vref = 4500 mV nên được độ lợi 4: tín hiệu tối đa 4000 mV, còn dư địa 1000 mV (20% Vref) cho sai số trở 1%, Vref lệch và dải ra thực của op-amp (cần op-amp rail-to-rail, LM358 chỉ lên khoảng 3,5 V ở nguồn 5 V nên không đủ); mỗi nấc ADC khoảng 0,12 °C ở cảm biến. (F) Rpd và Rg là phần cứng đi cùng thứ tự đặt chân: lúc mới cấp điện hoặc reset, chân MCU còn ở trạng thái vào (nổi) nên chưa có mức nào ép cổng; Rpd kéo cổng xuống 0 V để MOSFET không mở lạ, còn việc đặt PORTB mức thấp <em>trước</em> rồi mới đổi DDRB thành ngõ ra tránh một xung cao ngắn lên cổng khi chân vừa thành ngõ ra. (E) NAND tạo điều kiện bật đèn: ba cổng cho mọi tổ hợp.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li>Bảng tầng công suất có đủ mọi tải, mỗi con số trong bảng truy được về một dòng output chương trình hoặc một mục datasheet có tên</li>
<li><code>test_parts3.c</code> ≥ 8 test xanh, và bạn đã thử làm một hàm trả 0 để chắc rằng test của bạn ĐỎ khi hàm sai</li>
<li>Bảng chân trị NAND đủ mọi tổ hợp và số cổng ghi rõ; chuỗi ADC có một ngưỡng đổi ra mã, SAR cho cùng mã với <code>adc_code</code></li>
<li>Một con số đã đối chiếu giữa máy tính và mô phỏng, có ảnh chụp hoặc sketch trong repo</li>
</ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp kết quả (output kiểm thử hoặc ảnh mô phỏng)</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Chương trình trên máy tính cho bạn con số; mô phỏng cho bạn <em>thấy</em> cùng con số trên mạch. Không cần phần cứng, không cần cài gì. Wokwi chạy dự án mới không cần đăng nhập (lưu và chia sẻ thì cần tài khoản); Falstad không cần tài khoản; Tinkercad cần tài khoản Autodesk miễn phí — bạn tự đăng ký nếu muốn dùng, bài này không hướng dẫn tạo tài khoản.</p>
<h4>A. Wokwi — ADC, SAR và NAND chạy trên Arduino UNO ảo</h4>
<p>Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a>, thêm linh kiện bằng nút "+" (chiết áp, nút bấm, LED, điện trở), nối dây theo bảng, dán sketch vào tệp <code>sketch.ino</code>, bấm nút chạy.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒ Nối với</th></tr></thead><tbody>
<tr><td>Chiết áp (potentiometer)</td><td>một đầu ngoài</td><td>⇒ 5V của UNO</td></tr>
<tr><td>Chiết áp</td><td>đầu ngoài còn lại</td><td>⇒ GND</td></tr>
<tr><td>Chiết áp</td><td>chân giữa (SIG)</td><td>⇒ A0</td></tr>
<tr><td>Nút bấm A</td><td>một chân / chân kia</td><td>⇒ D2 / GND</td></tr>
<tr><td>Nút bấm B</td><td>một chân / chân kia</td><td>⇒ D3 / GND</td></tr>
<tr><td>LED đỏ + điện trở 220 Ω</td><td>anode (qua 220 Ω) / cathode</td><td>⇒ D8 / GND</td></tr>
<tr><td>LED xanh + điện trở 220 Ω</td><td>anode (qua 220 Ω) / cathode</td><td>⇒ D9 / GND</td></tr>
</tbody></table>
<pre><code class="language-cpp">// 07-wokwi-lab3.ino — Wokwi (Arduino UNO): chiết áp -&gt; ADC -&gt; SAR bằng phần mềm; hai nút -&gt; cổng NAND viết bằng phần mềm -&gt; LED; PWM -&gt; LED thứ hai.
// (Đoạn này chạy trên Wokwi/board thật — xem 🔌; hai khối nand và adc giống HỆT lab3.h chạy trên máy tính.)
#include &lt;stdint.h&gt;

const uint8_t PIN_A = 2, PIN_B = 3, PIN_Y = 8, PIN_PWM = 9;   // nút A, nút B, LED NAND, LED PWM
const uint32_t VREF_MV = 5000;                                 // UNO cấp 5 V làm tham chiếu ADC

uint32_t nand_count = 0;   // đếm số cổng NAND đã dùng
// Cổng gốc DUY NHẤT được phép: mọi hàm khác chỉ được gọi nand1
uint8_t nand1(uint8_t a, uint8_t b) { nand_count++; return (uint8_t)!(a &amp;&amp; b); }

// NOT: nối hai đầu vào của một NAND lại với nhau
uint8_t not_n(uint8_t a) {
  return nand1(a, a);
}
// AND = NOT(NAND)
uint8_t and_n(uint8_t a, uint8_t b) {
  return not_n(nand1(a, b));
}
// OR = NAND(NOT a, NOT b) (định lý De Morgan)
uint8_t or_n(uint8_t a, uint8_t b) {
  return nand1(not_n(a), not_n(b));
}
// NOR = NOT(OR)
uint8_t nor_n(uint8_t a, uint8_t b) {
  return not_n(or_n(a, b));
}
// XOR dùng đúng 4 cổng NAND: t = NAND(a,b); XOR = NAND(NAND(a,t), NAND(b,t))
uint8_t xor_n(uint8_t a, uint8_t b) {
  uint8_t t = nand1(a, b);
  return nand1(nand1(a, t), nand1(b, t));
}
// Bộ cộng 1 bit đầy đủ: sum = a XOR b XOR cin; trả về bit nhớ ra = (a AND b) OR (cin AND (a XOR b)); dùng đúng 9 NAND
uint8_t full_add(uint8_t a, uint8_t b, uint8_t cin, uint8_t *sum) {
  uint8_t t1 = nand1(a, b);
  uint8_t s1 = nand1(nand1(a, t1), nand1(b, t1));
  uint8_t t2 = nand1(s1, cin);
  *sum = nand1(nand1(s1, t2), nand1(cin, t2));
  return nand1(t1, t2);
}
// Bộ cộng 4 bit: bốn bộ cộng 1 bit nối dây nhớ; *cout là bit nhớ ra
uint8_t add4(uint8_t x, uint8_t y, uint8_t *cout) {
  uint8_t c = 0, r = 0, s;
  for (uint8_t i = 0; i &lt; 4; i++) {
    c = full_add((x &gt;&gt; i) &amp; 1, (y &gt;&gt; i) &amp; 1, c, &amp;s);
    r |= (uint8_t)(s &lt;&lt; i);
  }
  *cout = c;
  return r;
}

// Độ lợi mạch khuếch đại không đảo: 1 + Rf/Rg, trả về nhân 100 (ví dụ 11,00 → 1100). rg &gt; 0
uint32_t gain_x100(uint32_t rf_ohm, uint32_t rg_ohm) {
  return 100u + rf_ohm * 100u / rg_ohm;
}
// Độ lợi NGUYÊN lớn nhất sao cho tín hiệu tối đa vmax_mv sau khuếch đại vẫn ≤ vref_mv. vmax = 0 hoặc vmax &gt; vref thì trả 0
uint32_t max_gain(uint32_t vref_mv, uint32_t vmax_mv) {
  if (vmax_mv == 0) return 0;
  return vref_mv / vmax_mv;
}
// Bậc LSB (một nấc mã) tính bằng µV: vref · 1000 / 2^bits, làm tròn xuống
uint32_t lsb_uv(uint32_t vref_mv, uint32_t bits) {
  return (vref_mv * 1000u) &gt;&gt; bits;
}
// Mã ADC lý tưởng = floor(vin · 2^bits / vref), kẹp trong 0 .. 2^bits − 1 (vin âm → 0, vin ≥ vref → mã lớn nhất)
uint16_t adc_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint64_t code = ((uint64_t)vin_mv &lt;&lt; bits) / vref_mv;
  uint32_t top = (1u &lt;&lt; bits) - 1u;
  return (uint16_t)(code &gt; top ? top : code);
}
// SAR từng bit: từ bit cao xuống bit 0, thử đặt bit; giữ lại nếu (mã thử · vref) ≤ (vin &lt;&lt; bits). Phải ra đúng như adc_code
uint16_t sar_code(int32_t vin_mv, uint32_t vref_mv, uint32_t bits) {
  if (vin_mv &lt;= 0) return 0;
  uint16_t code = 0;
  for (int b = (int)bits - 1; b &gt;= 0; b--) {
    uint16_t trial = (uint16_t)(code | (1u &lt;&lt; b));
    if ((uint64_t)trial * vref_mv &lt;= ((uint64_t)vin_mv &lt;&lt; bits)) code = trial;
  }
  return code;
}
// Đổi mã về điện áp (mV), làm tròn xuống: code · vref / 2^bits
uint32_t code_to_mv(uint16_t code, uint32_t vref_mv, uint32_t bits) {
  return (uint32_t)(((uint64_t)code * vref_mv) &gt;&gt; bits);
}

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);   // nút nối chân với GND: nhả = HIGH, bấm = LOW
  pinMode(PIN_B, INPUT_PULLUP);
  pinMode(PIN_Y, OUTPUT);
  pinMode(PIN_PWM, OUTPUT);
  Serial.begin(9600);
  uint8_t co;
  uint8_t r = add4(9, 7, &amp;co);    // tự kiểm khi khởi động: 9 + 7 = 16 = 0 với bit nhớ 1
  Serial.print("add4 9+7 = "); Serial.print(r); Serial.print(" carry "); Serial.println(co);
}

void loop() {
  uint8_t a = !digitalRead(PIN_A);                 // bấm = 1
  uint8_t b = !digitalRead(PIN_B);
  digitalWrite(PIN_Y, nand1(a, b));                // LED sáng trừ khi bấm CẢ HAI nút

  uint16_t raw = analogRead(A0);                   // 0..1023 từ ADC thật (hoặc mô phỏng)
  uint32_t mv = code_to_mv(raw, VREF_MV, 10);
  uint16_t sar = sar_code((int32_t)mv, VREF_MV, 10);
  analogWrite(PIN_PWM, raw &gt;&gt; 2);                  // 0..255: độ sáng LED theo chiết áp

  static uint32_t last = 0;
  if (millis() - last &gt;= 500) {                    // in mỗi nửa giây, không dùng delay
    last = millis();
    Serial.print("raw="); Serial.print(raw);
    Serial.print(" mV="); Serial.print(mv);
    Serial.print(" sar="); Serial.print(sar);
    Serial.print(" lech="); Serial.println((int)raw - (int)sar);
  }
}</code></pre>
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output đã chạy): Serial Monitor in dòng đầu <code>add4 9+7 = 0 carry 1</code> — bộ cộng NAND của bạn đang chạy trên UNO ảo. Sau đó mỗi nửa giây một dòng <code>raw=… mV=… sar=… lech=…</code>. Vặn chiết áp tới giữa: <code>raw</code> khoảng 512, <code>mV</code> khoảng 2500; <code>sar</code> bằng <code>raw</code> hoặc nhỏ hơn đúng 1 (vì <code>mV</code> bị làm tròn xuống), nên <code>lech</code> là 0 hoặc 1. Vặn về hết một phía: <code>raw</code> về 0; hết phía kia: <code>raw</code> gần 1023. LED đỏ sáng; bấm giữ cả hai nút thì tắt, còn bấm một nút thì vẫn sáng — đúng bảng chân trị NAND. LED xanh sáng dần khi vặn chiết áp lên (PWM). Hai khối <code>nand</code> và <code>adc</code> trong sketch là bản sao nguyên văn lời giải thử thách 3 và 4 (logic giống demo ở trên; đoạn này chạy trên Wokwi/board thật).</p>
<h4>B. Falstad — công tắc transistor của thử thách 2</h4>
<p>Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a>. Dựng mạch low-side của bài 3.3: nguồn 5 V nối qua một điện trở 70 Ω (đóng vai cuộn relay) tới cực góp của một transistor NPN, cực phát nối đất; một nguồn 3,3 V qua điện trở 330 Ω (giá trị <code>rb_ohm</code> tính ra ở thử thách 2 cho tải 70 mA) tới cực nền. Tên menu của Falstad có thể khác tuỳ phiên bản (thường nằm ở "Active Components").</p>
<p><strong>Bạn sẽ thấy</strong> (mong đợi): khi nguồn 3,3 V bật, dòng qua "cuộn" 70 Ω gần 70 mA (thấp hơn 71 mA một chút vì Vce còn dư chút ít) và điện áp Vce nhỏ; khi tăng Rb lên cỡ 10 kΩ, dòng nền tụt và transistor ra khỏi bão hoà: Vce tăng, dòng tải giảm, đúng ví dụ "Rb quá lớn" của bài 3.3. Mô hình transistor mặc định của Falstad có hFE riêng, nên con số chính xác có thể lệch nhẹ với chương trình — điều quan trọng là xu hướng.</p>
<h4>C. Tinkercad — bám lab IOT102</h4>
<p>Trên Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>), dựng lại bài 5.1 của IOT102: Arduino UNO, chiết áp vào A0, LED qua điện trở vào D9. Dán sketch ở mục A (bỏ hai nút nếu muốn) và đối chiếu <code>raw</code>, <code>mV</code> với dự đoán từ <code>adc_code</code> của bạn. Giá trị đúng của Tinkercad có thể lệch 1 mã so với công thức lý tưởng — hãy ghi lại sự lệch đó vào README như một "kết quả mô phỏng".</p>
<div class="callout danger"><p><strong>An toàn khi chuyển sang phần cứng thật.</strong> Điện lưới 220 V không tự đụng khi chưa có người hướng dẫn; nhà thông minh chỉ mô phỏng hoặc dùng module relay cách ly. Pin LiPo không cắm ngược, không đoản mạch. Không nối thẳng động cơ, relay hay dải LED lớn vào chân vi điều khiển: luôn qua BJT/MOSFET/mạch lái. MOSFET rất nhạy tĩnh điện: chạm vật kim loại nối đất trước khi cầm.</p></div>
<div class="callout warn"><p><strong>Giới hạn của mô phỏng.</strong> Wokwi mô phỏng chip và LED rất tốt nhưng không tính nhiệt độ MOSFET, không tính nhiễu thật trên dây ADC. Mọi con số về nhiệt trong lab này đến từ chương trình trên máy, không phải từ Wokwi.</p></div>

<h3>Ba chuyện thật để nhớ: tràn số, bảng tra thiếu ô và chip khan hàng</h3>
<ul>
<li><strong>Ariane 5, chuyến bay 501 (4/6/1996).</strong> Một phép đổi số thực 64 bit sang số nguyên 16 bit trong phần mềm dẫn đường bị tràn, tên lửa tự huỷ (theo báo cáo của hội đồng điều tra của ESA; số liệu như bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6</a>). Liên hệ lab này: hàm <code>p_cond_mw</code> và <code>adc_code</code> có ca kiểm với số lớn và số quá thang — chính để bắt loại lỗi này. <em>Cách phòng:</em> mỗi hàm tính toán có ca biên và ca quá dải; dùng kiểu số đủ rộng trước khi nhân.</li>
<li><strong>Pentium FDIV (1994).</strong> Một giáo sư toán, Thomas Nicely, phát hiện một số phép chia của bộ vi xử lý Intel Pentium cho kết quả sai; theo giải thích của Intel, nguyên nhân là bảng tra trong mạch chia thiếu vài ô, và Intel đã đổi chip cho khách hàng (xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a> mục 7 về nguồn). Liên hệ: thử thách 3 chạy đủ 256 cặp thay vì thử vài cặp "chắc đúng". <em>Cách phòng:</em> kiểm đủ tổ hợp khi không gian đầu vào nhỏ; khi quá lớn thì dùng kiểm chứng hình thức và sinh ca thử có hệ thống.</li>
<li><strong>Thiếu chip 2020–2023.</strong> Trong đợt thiếu chip, nhiều linh kiện bán dẫn giao rất lâu hoặc khan hàng (theo các báo cáo ngành; bài này không nêu số), nhiều đội phải đổi mã linh kiện giữa chừng (như bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a> mục 9). Liên hệ: yêu cầu số 1 của Mốc 3 đòi bạn ghi mã thay thế cùng thông số. <em>Cách phòng:</em> chọn theo thông số (Vds, Id, Rds(on) ở Vgs, Qg), ghi sẵn ít nhất một linh kiện tương đương trong BOM.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi linh kiện mà không chạy lại phép tính.</strong> Thay MOSFET "tương đương" nhưng bản mới chỉ bảo đảm Rds(on) ở Vgs 10 V, còn bạn cấp 5 V: <code>mosfet_on</code> trả 0, MOSFET dẫn kém, nóng và có thể cháy. Mỗi lần đổi mã linh kiện, chạy lại các hàm tính với thông số của mã mới.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review sơ đồ và tính toán (design review).</strong> Mỗi tải công suất được duyệt: dòng lớn nhất, loại công tắc, điện áp cổng thật so với điện áp datasheet bảo đảm, Tj ở nhiệt độ môi trường xấu nhất. Người review đòi thấy bảng tính hoặc chương trình, không chấp nhận "chắc đủ".</li>
<li><strong>Giảm định mức (derating) và trường hợp xấu nhất.</strong> Không chạy linh kiện sát giới hạn: dòng, công suất, nhiệt độ thường được giữ dưới một tỉ lệ của giá trị tối đa tuỳ quy trình của công ty; tính ở nguồn thấp nhất, nhiệt độ cao nhất, sai số linh kiện xấu nhất.</li>
<li><strong>Mô phỏng mạch trước khi làm bo.</strong> Mạch tương tự được chạy trên trình mô phỏng kiểu SPICE (chuẩn công nghiệp cho mạch tương tự); firmware thì có bản chạy trên máy tính hoặc trình mô phỏng chip. Bạn vừa làm hai việc đó với Falstad và Wokwi.</li>
<li><strong>Kiểm thử hàm thuần và chuẩn mã.</strong> Hàm tính toán (đổi ADC, tính công suất) được viết thành hàm thuần, kiểm đơn vị trên máy rồi mới nạp vào chip (xem bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>). Chuẩn MISRA C (bộ quy tắc viết C an toàn, dùng nhiều trong ô tô) khuyến khích kiểu số có kích thước rõ như <code>uint32_t</code>, và công cụ phân tích tĩnh sẽ cảnh báo phép toán có thể tràn.</li>
<li><strong>Bring-up (cấp điện lần đầu) và ESD.</strong> Bo mới được cấp từ nguồn phòng lab đặt giới hạn dòng thấp, đo từng đường nguồn trước khi gắn chip; thợ làm việc trên thảm và dây đeo chống tĩnh điện. Nhiệt độ MOSFET được đo thật (cặp nhiệt điện hoặc camera nhiệt), rồi đối chiếu với tính toán.</li>
<li><strong>BOM có linh kiện thay thế (second source).</strong> Mỗi linh kiện quan trọng có một mã dự phòng đã được kiểm lại bằng chính các phép tính của bạn, như vừa làm ở Mốc 3.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Cần điều khiển một động cơ 12 V, 2 A từ chân 3,3 V của ESP32. Bạn chọn gì và kiểm gì?"</strong><br /><em>Trả lời ngắn:</em> MOSFET kênh N logic-level công tắc phía thấp, có Rds(on) được bảo đảm ở Vgs ≤ 2,5–3 V; Rpd (điện trở kéo xuống) giữ cổng thấp lúc khởi động; diode dập xung song song động cơ; kiểm P = I²·Rds(on), Tj = Ta + P·Rθ và dòng khởi động; không nối động cơ thẳng vào chân.</li>
<li><strong>"Vì sao NAND được gọi là cổng vạn năng?"</strong><br /><em>Trả lời ngắn:</em> Chỉ với NAND dựng được NOT (nối hai đầu vào), rồi AND, OR (De Morgan), XOR, bộ cộng… nên mọi mạch số dựng được từ một loại cổng; NAND CMOS chỉ cần bốn transistor và ít tốn diện tích hơn NOR.</li>
<li><strong>"ADC 10 bit Vref 5 V đo cảm biến 0–250 mV. Làm sao cải thiện độ phân giải?"</strong><br /><em>Trả lời ngắn:</em> LSB ≈ 4,88 mV nên cảm biến chỉ dùng được vài chục mã; khuếch đại bằng op-amp không đảo độ lợi nguyên lớn nhất không vượt khoảng 0,9·Vref (ở đây 4500 ÷ 250 = 18 lần, chừa dư địa; 20 lần chỉ là trần lý thuyết) với op-amp rail-to-rail, hoặc dùng Vref nhỏ hơn nếu chip có; đừng để tín hiệu vượt Vref; chú ý trở kháng nguồn của tín hiệu ADC.</li>
</ol>

<h3>Kiến thức liên quan: nối sang bài và khoá khác</h3>
<ul>
<li>Kiểm tra chương 3 (8 câu): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-8-quiz">bài 3.8</a>. Đọc lại phần lý thuyết: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-1-silic-pha-tap">3.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-2-tiep-giap-pn">3.2</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-3-bjt-cong-tac">3.3</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-4-mosfet">3.4</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">3.5</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-6-op-amp-adc">3.6</a>.</li>
<li>Đọc sơ đồ nguyên lý và mô phỏng trước khi lắp: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">bài 4.1</a>, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-3-mo-phong-mach">bài 4.3</a>; mức logic 5 V và 3,3 V: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-4-muc-logic">bài 4.4</a>.</li>
<li>Thanh ghi DDR/PORT thật của chip: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-2-thanh-ghi">bài 5.2</a>. ADC chuyên sâu (Vref, lấy mẫu, nhiễu): <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-8-1-adc-sau">bài 8.1</a>.</li>
<li>Tải lớn, relay cách ly và tải 220 V đúng an toàn: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-6-tai-lon-hien-thi">bài 9.6</a>.</li>
<li>Kiến trúc máy tính từ cổng logic tới CPU (đọc thêm): <a href="/courses/computer-organization-and-architecture">khoá CEA201</a>. Gỡ lỗi có phương pháp khi tính đúng mà mạch vẫn sai: <a href="/courses/debug-co-phuong-phap">khoá Gỡ lỗi có phương pháp</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>chay/emb-3-7-lab/</code>, lưu <code>04-khoi-dau.c</code>, biên dịch và chạy; ghi lại số dòng XANH lúc đầu.</li>
<li>Điền lần lượt <code>gain_x100</code>, <code>max_gain</code>, <code>lsb_uv</code>, <code>adc_code</code>; chạy sau mỗi hàm và xem số XANH tăng.</li>
<li>Điền <code>sar_code</code>, chạy: dòng "SAR bằng adc_code trên 5201 mức" phải XANH. Thử cố ý đổi <code>&lt;=</code> thành <code>&lt;</code> và xem dòng nào ĐỎ, rồi sửa lại.</li>
<li>Đổi Vref thành 3300 và bits thành 12 trong một ca test của bạn, tự tính tay mã mong đợi rồi chạy để kiểm.</li>
<li>Dán sketch Wokwi ở mục 🔌 và đối chiếu một cặp <code>raw</code> / <code>mV</code> với <code>adc_code</code> bạn viết.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình in <code>KẾT QUẢ: 23/23 XANH — hết đỏ</code>, và bạn chỉ ra được trong Wokwi một dòng <code>raw=… mV=… sar=… lech=0</code> hoặc <code>lech=1</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Thermal voltage Vt (điện áp nhiệt)</span><span class="v">k·T/q, khoảng 25,85 mV ở 300 K; thước đo hạt tải bị "đẩy" bởi nhiệt, xuất hiện trong mọi công thức diode và transistor.</span></div>
  <div class="kv"><span class="k">Saturation current Is (dòng bão hoà ngược)</span><span class="v">Dòng rất nhỏ riêng của từng diode; đo được từ một cặp (dòng, Vf).</span></div>
  <div class="kv"><span class="k">Forced beta (beta ép)</span><span class="v">Cố ý đòi dòng nền dư (ví dụ Ic/10) để BJT bão hoà chắc chắn khi làm công tắc.</span></div>
  <div class="kv"><span class="k">Rds(on) (điện trở khi dẫn)</span><span class="v">Điện trở giữa máng và nguồn của MOSFET đã mở hết; chỉ được bảo đảm ở một Vgs ghi trong datasheet.</span></div>
  <div class="kv"><span class="k">Thermal resistance Rθ (nhiệt trở)</span><span class="v">Số °C tăng thêm trên mỗi watt toả ra; Tj = Ta + P·Rθ.</span></div>
  <div class="kv"><span class="k">Universal gate (cổng vạn năng)</span><span class="v">Loại cổng mà chỉ dùng nó dựng được mọi hàm logic; NAND và NOR là hai cổng như vậy.</span></div>
  <div class="kv"><span class="k">LSB (nấc nhỏ nhất của ADC)</span><span class="v">Vref chia 2^bits; ADC 10 bit, 5 V có LSB khoảng 4,88 mV.</span></div>
  <div class="kv"><span class="k">SAR — successive approximation (xấp xỉ liên tiếp)</span><span class="v">Cách ADC tìm mã bằng thử-và-so-sánh từng bit, từ bit cao xuống bit thấp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dòng diode tăng theo hàm mũ nên mỗi mười lần dòng chỉ cần thêm khoảng 60 mV: "ngưỡng 0,7 V" chỉ là hệ quả của đường cong dốc.</li>
<li>Công tắc BJT: Rb tính bằng beta ép và làm tròn xuống E12, rồi kiểm dòng nền không vượt mức chân.</li>
<li>Công tắc MOSFET: kiểm Vgs đủ cho Rds(on) được bảo đảm, rồi tính P = I²·Rds(on) và Tj = Ta + P·Rθ — mọi con số lấy từ datasheet của đúng linh kiện.</li>
<li>NAND là cổng vạn năng: NOT, AND, OR, XOR và bộ cộng 4 bit (36 cổng) đều dựng được, và đếm cổng là một cách chấm điểm thiết kế.</li>
<li>ADC có LSB = Vref ÷ 2^bits; khuếch đại cảm biến bằng độ lợi nguyên lớn nhất không vượt khoảng 0,9·Vref (chừa dư địa cho op-amp rail-to-rail và sai số trở), và hàm SAR số nguyên phải khớp công thức trên mọi mức điện áp.</li>
<li>Hàm thuần có test đỏ-rồi-xanh và ca biên là cách người làm firmware chuyên nghiệp chặn lỗi trước khi nạp chip.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Falstad Circuit Simulator</span><span class="lc-sub">Mô phỏng mạch tương tự trên trình duyệt, không cần tài khoản: dựng công tắc transistor và xem dòng, điện áp chạy.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dán sketch 07-wokwi-lab3.ino và xem Serial Monitor; chạy dự án mới không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Tinkercad Circuits</span><span class="lc-sub">Mô phỏng ở lab IOT102 của bạn: dựng chiết áp + LED và đối chiếu mã ADC (cần tài khoản Autodesk miễn phí).</span></span>
</a>
<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel/Microchip)</span><span class="lc-sub">Mục 28.1 (giá trị tối đa tuyệt đối) và 28.2 (đặc tính một chiều): nơi bạn kiểm lại giới hạn chân dùng trong lab.</span></span>
</a>
<a class="link-card" href="https://www.nand2tetris.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Nand2Tetris</span><span class="lc-sub">Khoá miễn phí dựng cả máy tính từ cổng NAND: thử thách 3 là bước đầu của hành trình đó.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Diode một chiều, sụt áp thuận, diode chống cắm ngược và dập xung: ôn thử thách 1.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/electric-power" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Electric Power</span><span class="lc-sub">Công suất P = V·I = I²·R với hình minh hoạ: nền cho phần nhiệt của thử thách 2.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/voltage-dividers" target="_blank" rel="noopener">
  <span class="lc-ico">➗</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Voltage Dividers</span><span class="lc-sub">Cầu chia áp, nền của mọi cảm biến điện trở trước ADC.</span></span>
</a>
<a class="link-card" href="https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">ESA — báo cáo điều tra Ariane 501</span><span class="lc-sub">Vụ việc thật về lỗi tràn số khi đổi kiểu dữ liệu: vì sao hàm tính toán cần kiểm biên.</span></span>
</a>
<a class="link-card" href="https://docs.arduino.cc/hardware/uno-rev3/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Arduino UNO Rev3 (docs.arduino.cc)</span><span class="lc-sub">Tài liệu chính thức của board ở lab IOT102: chân, nguồn, thông số.</span></span>
</a>

</div>
`,
    },
    {
      title: "3.8 — Chapter 3 quiz|||3.8 — Kiểm tra Chương 3",
      slug: "emb-3-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 3: silic pha tạp, diode và nhiệt độ, điện trở nền BJT, MOSFET kênh P, cổng NAND, op-amp với ADC, vòng trễ và điện trở nguồn tín hiệu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.8 · Quiz</span>
<h2>Check what stuck: from doped silicon to the 10-bit ADC reading, in eight questions</h2>
<p class="lead">Eight situation questions that follow the order of chapter 3: doped silicon, a diode that warms up, a base resistor, a P-channel switch that never turns off, an OR gate built only from NAND, an amplifier feeding the ADC, a flickering comparator and a high-impedance sensor. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which carrier is the majority in silicon doped with phosphorus, and use n × p = ni² to find the minority carrier (lesson 3.1).</li>
<li>I know that the forward voltage of a silicon diode falls by roughly 1.8 mV for every degree of warming (lesson 3.2).</li>
<li>I can size the base resistor of an NPN switch with the "forced beta = 10" rule and pick the next E12 value below the result (lesson 3.3).</li>
<li>I can compute Vgs of a P-channel high-side switch and tell why a 3.3 V pin cannot turn it off from a 12 V rail (lesson 3.4).</li>
<li>I can build NOT, AND and OR from NAND gates only, and check the result with a truth table (lesson 3.5).</li>
<li>I can compute an op-amp gain 1 + Rf ÷ Rg, convert a voltage to an ADC code with code = Vin × 1024 ÷ Vref, and explain hysteresis and source resistance (lesson 3.6).</li>
</ul>
<div class="callout ok"><strong>Quick review — four formulas.</strong> Doped silicon: n × p = ni², so when the electrons grow the holes shrink by the same factor. Non-inverting op-amp: gain = 1 + Rf ÷ Rg. 10-bit ADC (analog-to-digital converter): code = Vin × 1024 ÷ Vref, rounded down. BJT switch: Ib = Ic ÷ 10 (forced beta), Rb = (Vpin − 0.7 V) ÷ Ib, then choose the next smaller standard value. Example for the third: a 5 V / 70 Ω relay coil takes 71.4 mA, so Ib = 7.14 mA and Rb = 602 Ω, which becomes 560 Ω (assumptions: Vbe = 0.7 V, forced beta = 10). <strong>One more part for every coil (relay, motor):</strong> a flyback diode (1N4148 or 1N400x) in parallel with the coil, cathode toward the supply side (+5 V or +12 V), anode toward the collector or drain that switches it. Why: the current of a coil cannot stop instantly, so when the transistor opens the coil keeps pushing the current and throws a reverse voltage of tens of volts onto the transistor; the diode gives that current a loop to die out in.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting "a diode drops 0.7 V" as a constant.</strong> The 0.6–0.7 V is a typical value at room temperature and a moderate current. It falls as the chip warms and it changes with current. A circuit that treats it as a fixed number works on a cold bench and drifts in a warm enclosure. Likewise "a 3.3 V pin is HIGH, so it is enough" is not true for a gate that sits on a 12 V rail: always compute the voltage between the pins of the transistor, not the voltage of one pin alone.</p></div>
<div class="callout danger">Mains electricity (220 V) is never a practice target. Do not touch it without a qualified person next to you; use an isolated relay module or only simulate it. Never hang a relay coil, a motor or a LED strip straight on a microcontroller pin; use the transistor or MOSFET stage of lessons 3.3 and 3.4, and put a flyback diode (1N4148 or 1N400x) across every coil, because the transistor stage alone is not enough: when the switch opens, the coil pushes a reverse voltage of tens of volts onto the transistor. Every question here stays at 3.3 V, 5 V or 12 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Silicon and doping</span><span class="lz-d">n-type, p-type, n × p = ni², depletion region.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">PN junction</span><span class="lz-d">Diode, forward voltage, temperature, LED, solar cell.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">BJT switch</span><span class="lz-d">Base current, base resistor, saturation.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">MOSFET</span><span class="lz-d">Insulated gate, Vgs, low side and high side.</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">CMOS gates</span><span class="lz-d">NOT, NAND, NOR, NAND as a universal gate.</span></div>
<div class="lz-step"><span class="lz-k">3.6</span><span class="lz-t">Op-amp and ADC</span><span class="lz-d">Gain, comparator, SAR conversion, source resistance.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 4 — numbers</span><span class="lz-v">ADC code, comparator, op-amp (3.6)</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 — logic</span><span class="lz-v">NAND, NOT, OR, adders (3.5)</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 — switches</span><span class="lz-v">BJT and MOSFET (3.3, 3.4)</span></div>
<div class="lz-layer"><span class="lz-k">Level 1 — the junction</span><span class="lz-v">Doping and the PN diode (3.1, 3.2)</span></div>
</div>
<h3>🔌 Try it in a simulator</h3>
<p>Two checks, one on paper-like circuits and one on firmware. No sign-in is needed: Wokwi runs a new project straight away, and Falstad runs in the browser.</p>
<p><strong>A. Question 6 in Falstad</strong> (<code>https://www.falstad.com/circuit/</code>): place a non-inverting op-amp amplifier with Rf = 10 kΩ and Rg = 1 kΩ, feed its + input from a 0.3 V source (the LM35 at 30 °C) and show the output on a scope. Menu names can differ between versions.</p>
<p><strong>B. The ADC formula of question 6 in Wokwi</strong> (<code>https://wokwi.com/projects/new/arduino-uno</code>). Be clear about what this proves: Wokwi here only has a potentiometer, so it checks the code formula <code>code = Vin × 1024 ÷ Vref</code>, not the ×11 amplifier. The amplifier is the Falstad part (A). In Wokwi you play the amplifier yourself by setting the potentiometer to the voltage the amplifier would give.</p>
<table><thead><tr><th>Part</th><th>Pin ⇒ pin</th></tr></thead><tbody>
<tr><td>Potentiometer</td><td>VCC ⇒ Arduino 5V</td></tr>
<tr><td>Potentiometer</td><td>GND ⇒ Arduino GND</td></tr>
<tr><td>Potentiometer</td><td>SIG ⇒ Arduino A0</td></tr>
</tbody></table>
<pre><code class="language-cpp"><span class="tok-comment">// read A0 and show the code and the voltage</span>
void setup() {
  Serial.begin(9600);
}
void loop() {
  int raw = analogRead(A0);
  Serial.print(raw);
  Serial.print(" =&gt; ");
  Serial.print(raw * 5.0 / 1024.0, 3);
  Serial.println(" V");
  delay(500);
}</code></pre>
<p>(This code runs on Wokwi or a real board; the formula is the same as in the program <code>01-dap-an.c</code> below, section Q6.)</p>
<div class="callout ok"><strong>Try two settings and compare.</strong> First set the potentiometer to about 0.3 V (the LM35 signal at 30 °C with no amplifier): the serial monitor shows a code near 61. Then set it to about 3.3 V (what the ×11 amplifier would deliver): the code is near 675. Turn it to the end: 1023. The gap 61 versus 675 is the difference question 6 asks about; the amplifier itself you only see in Falstad (A), and you must not read this Wokwi run as a simulation of the op-amp circuit.</div>
<h3>🏭 At the company</h3>
<div class="note-ct">A hardware review does not ask "does it work on my desk?" but "what is the voltage between the pins, in the worst case?". For a MOSFET switch the reviewer writes Vgs for the lowest logic level and for the highest supply; for an ADC input the reviewer writes the output resistance of the sensor and the settling time; for a comparator the reviewer asks for the noise and the hysteresis. Many failures found late come from one of these: a gate that never switches off, a sensor that is read too low, a signal that chatters around a threshold. Fixing them costs a resistor on paper and a board batch after production.</div>
<div class="note-ct">Everyday pictures. A Schmitt trigger is the motion-sensing porch light that does not click on and off all evening at dusk: it switches on at a lower brightness than the one at which it switches off again, so a passing cloud changes nothing. A flyback diode is the pressure-relief valve beside a water pipe: shut the tap fast and the moving water must go somewhere, or the pipe bursts. A high-resistance sensor on an ADC is filling a bucket through a coffee straw: if you only allow 12 µs, the bucket is half empty when you read it. <strong>If … then what?</strong> If the relay driver of question 3 uses Rb = 10 kΩ instead of 560 Ω: Ib = (5 − 0.7) ÷ 10 kΩ = 0.43 mA, so a transistor of hFE = 100 can pass at most 43 mA, less than the 71.4 mA the coil needs; it does not saturate, sits in its linear region and heats up (run 01-dap-an, Q3). <strong>Source:</strong> the ATmega328P datasheet recommends a source resistance of 10 kΩ or less for the ADC input; the 1 MΩ of question 8 is 100 times over that.</div>
<h3>🎤 The interviewer will ask</h3>
<ol>
<li><strong>Why does a comparator with one threshold chatter, and how do you cure it?</strong> Noise on the signal crosses the single threshold many times when the signal is near it. Add hysteresis with positive feedback (a Schmitt trigger): the rising and falling thresholds differ, so noise smaller than the gap changes nothing.</li>
<li><strong>Why can a 3.3 V pin not switch off a P-channel MOSFET on a 12 V rail?</strong> With the source at 12 V and the gate at 3.3 V, Vgs = −8.7 V, still far beyond the threshold, so it stays on. The gate must be pulled up to nearly 12 V, usually by a small N-channel transistor.</li>
<li><strong>Why does a sensor with a large output resistance read too low on an ADC?</strong> The sampling capacitor of the ADC must charge through that resistance within the sampling time. If the time constant is too long it does not reach the true voltage; use a buffer (op-amp follower) or a lower source resistance.</li>
<li><strong>Why does a relay coil need a diode across it?</strong> The current of a coil cannot change instantly. When the transistor opens, the coil keeps pushing current and the voltage across it flips sign and rises to tens of volts, enough to break down the transistor. A diode in parallel (cathode to the supply side, anode to the collector or drain) lets the current circulate and fade away.</li>
<li><strong>What if the base resistor of the relay driver is 10 kΩ?</strong> Ib = 0.43 mA, at most 43 mA with hFE = 100, below the 71.4 mA needed: not saturated, warm transistor, a relay that may chatter or not pull in.</li>
</ol>
<p>To check the numbers behind the questions, compile and run <code>chay/emb-3-8-quiz/01-dap-an.c</code> (a plain C program: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). A few real lines from its output:</p>
<div class="out">== Q1: pha phot pho Nd = 1e16 /cm^3, silic 300 K, ni = 6.676e9 /cm^3 (mo hinh bai 3.1) ==
electron n = 1.000e+16 /cm^3 ; lo trong p = ni^2/n = 4.457e+03 /cm^3
== Q2: diode silic 10 mA, Is(300 K) = 6.734e-14 A (gia dinh bai 3.2) ==
Vf o 27 C = 0.665 V ; Vf o 77 C = 0.575 V ; doi = -89.8 mV (-1.80 mV/K)
== Q3: relay 5 V / 70 ohm tu chan 5 V, NPN, ep beta = 10, Vbe = 0.7 V ==
Ic = 71.4 mA ; Ib can = 7.14 mA ; Rb tinh = 602 ohm -&gt; chon E12 560 ohm
== Q6: LM35 10 mV/C -&gt; op-amp khong dao x11 (Rf=10k, Rg=1k) -&gt; ADC 10 bit Vref 5 V ==
T = 30 C: Vcam bien = 0.300 V ; sau x11 = 3.300 V ; raw = 675 (khong khuech dai: 61)
== Q7: tin hieu doc len 2.0 -&gt; 3.0 V (400 mau), nhieu +-0.15 V ==
nguong don 2.5 V: ngo ra doi muc 51 lan ; Schmitt 2.25/2.75 V: 1 lan
== Q8: tu lay mau 14 pF nap 12 us tu nguon 2.5 V qua dien tro nguon R (gia dinh) ==
R nguon =  1000000 ohm: tau = 14.000 us ; V tren tu = 1.4391 V ; code = 294 (ly tuong 512)</div>
<p>Reading the unaccented Vietnamese lines of the output above: <code>pha phot pho</code> = phosphorus doping, <code>lo trong</code> = holes, <code>ep beta</code> = forced beta, <code>ngo ra doi muc</code> = output toggles, <code>nguong don</code> = single threshold, <code>tu lay mau</code> = sampling capacitor, <code>dien tro nguon</code> = source resistance, <code>ly tuong</code> = ideal.</p>
<p>These are examples with the assumptions stated in each question; they are not datasheet values of a specific part. Practice tools: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-7-lab">lab 3.7</a> for the code, and the simulators below for the circuits. Chapter 4 starts with <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">lesson 4.1 — Schematics: symbols and how to read them</a>.</p>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Falstad circuit simulator</span><span class="lc-sub">Build a ×11 non-inverting amplifier and watch 0.3 V become 3.3 V (question 6).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Wire a potentiometer to A0 and compare the serial codes with question 6. It runs without signing in.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes</span><span class="lc-sub">Re-read forward voltage and the diode curve before question 2.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.8 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ silic pha tạp tới mã đọc của ADC 10 bit trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 3: silic pha tạp, diode nóng lên, điện trở nền, công tắc kênh P không tắt được, cổng OR dựng chỉ từ NAND, bộ khuếch đại nối vào ADC, bộ so sánh bị nhấp nháy và cảm biến có trở kháng lớn. Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được hạt tải đa số của silic pha phốt pho là gì, và dùng n × p = ni² để tìm hạt tải thiểu số (bài 3.1).</li>
<li>Tôi biết điện áp thuận (forward voltage, điện áp rơi khi diode dẫn) của diode silic giảm cỡ 1,8 mV cho mỗi độ nóng lên (bài 3.2).</li>
<li>Tôi tính được điện trở nền của công tắc NPN bằng quy tắc "ép beta = 10" và chọn giá trị E12 nhỏ hơn kế tiếp (bài 3.3).</li>
<li>Tôi tính được Vgs của công tắc phía cao kênh P và giải thích vì sao chân 3,3 V không tắt nổi nó khi nguồn 12 V (bài 3.4).</li>
<li>Tôi dựng được NOT, AND, OR chỉ từ cổng NAND và kiểm bằng bảng chân trị (bài 3.5).</li>
<li>Tôi tính được độ lợi op-amp 1 + Rf ÷ Rg, đổi điện áp ra mã ADC bằng mã = Vin × 1024 ÷ Vref, và giải thích vòng trễ (hysteresis) và điện trở nguồn tín hiệu (bài 3.6).</li>
</ul>
<div class="callout ok"><strong>Ôn nhanh — bốn công thức.</strong> Silic pha tạp: n × p = ni², nên electron tăng bao nhiêu lần thì lỗ trống giảm bấy nhiêu lần. Op-amp không đảo: độ lợi = 1 + Rf ÷ Rg. ADC 10 bit (bộ chuyển tín hiệu tương tự sang số): mã = Vin × 1024 ÷ Vref, làm tròn xuống. Công tắc BJT: Ib = Ic ÷ 10 (ép beta), Rb = (Vchân − 0,7 V) ÷ Ib, rồi chọn giá trị chuẩn nhỏ hơn kế tiếp. Ví dụ cho công thức thứ ba: cuộn relay 5 V / 70 Ω hút 71,4 mA, nên Ib = 7,14 mA và Rb = 602 Ω, chọn 560 Ω (giả định: Vbe = 0,7 V, ép beta = 10). <strong>Thêm một phần cho mọi cuộn (relay, động cơ):</strong> một diode dập xung ngược (flyback diode: 1N4148 hoặc 1N400x) song song với cuộn, catot về phía nguồn (+5 V hoặc +12 V), anode về phía collector hoặc drain đang đóng ngắt nó. Lý do: dòng qua cuộn không thể ngừng đột ngột, nên khi transistor ngắt, cuộn vẫn cố đẩy dòng và dội lên transistor một điện áp ngược hàng chục vôn; diode cho dòng đó một vòng để tắt dần.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "diode sụt 0,7 V" là hằng số.</strong> Con số 0,6–0,7 V là giá trị thường gặp ở nhiệt độ phòng và dòng vừa phải. Nó giảm khi chip nóng lên và đổi theo dòng điện. Mạch coi nó là số cố định thì chạy tốt trên bàn nguội, nhưng trôi khi nằm trong hộp nóng. Tương tự, "chân 3,3 V mức HIGH là đủ" không đúng với cổng đặt trên đường nguồn 12 V: luôn tính điện áp GIỮA HAI CHÂN của transistor, không phải điện áp của một chân riêng lẻ.</p></div>
<div class="callout danger">Điện lưới 220 V không bao giờ là đối tượng để tập. Không tự đụng khi chưa có người có chuyên môn đứng cạnh; dùng module relay cách ly hoặc chỉ mô phỏng. Không bao giờ treo cuộn relay, động cơ hay dải LED thẳng vào chân vi điều khiển; hãy dùng tầng transistor hoặc MOSFET của bài 3.3 và 3.4, và mắc thêm diode dập xung ngược (flyback diode: 1N4148 hoặc 1N400x) song song mọi cuộn, vì chỉ có tầng transistor là chưa đủ: khi công tắc ngắt, cuộn dội lên transistor một xung điện áp ngược hàng chục vôn. Mọi câu hỏi ở đây chỉ dùng 3,3 V, 5 V hoặc 12 V.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Silic và pha tạp</span><span class="lz-d">Loại n, loại p, n × p = ni², vùng nghèo.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">Tiếp giáp PN</span><span class="lz-d">Diode, điện áp thuận, nhiệt độ, LED, pin mặt trời.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">Công tắc BJT</span><span class="lz-d">Dòng nền, điện trở nền, bão hoà.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">MOSFET</span><span class="lz-d">Cổng cách điện, Vgs, phía thấp và phía cao.</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Cổng CMOS</span><span class="lz-d">NOT, NAND, NOR, NAND là cổng vạn năng.</span></div>
<div class="lz-step"><span class="lz-k">3.6</span><span class="lz-t">Op-amp và ADC</span><span class="lz-d">Độ lợi, bộ so sánh, đổi SAR, điện trở nguồn.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 — con số</span><span class="lz-v">Mã ADC, bộ so sánh, op-amp (3.6)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 — logic</span><span class="lz-v">NAND, NOT, OR, bộ cộng (3.5)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 — công tắc</span><span class="lz-v">BJT và MOSFET (3.3, 3.4)</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 — tiếp giáp</span><span class="lz-v">Pha tạp và diode PN (3.1, 3.2)</span></div>
</div>
<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Hai phép kiểm: một trên mạch, một trên firmware. Không cần đăng nhập: Wokwi chạy dự án mới ngay, còn Falstad chạy ngay trong trình duyệt.</p>
<p><strong>A. Câu 6 trên Falstad</strong> (<code>https://www.falstad.com/circuit/</code>): đặt một mạch khuếch đại op-amp không đảo với Rf = 10 kΩ và Rg = 1 kΩ, cấp chân + từ nguồn 0,3 V (cảm biến LM35 ở 30 °C) và cho oscilloscope hiện ngõ ra. Tên menu có thể khác giữa các phiên bản.</p>
<p><strong>B. Công thức mã ADC của câu 6 trên Wokwi</strong> (<code>https://wokwi.com/projects/new/arduino-uno</code>). Cần hiểu rõ phép này chứng minh gì: ở đây Wokwi chỉ có một biến trở, nên nó kiểm công thức mã <code>mã = Vin × 1024 ÷ Vref</code>, KHÔNG kiểm bộ khuếch đại ×11. Phần ×11 thật nằm ở Falstad (A). Trên Wokwi, bạn tự đóng vai bộ khuếch đại bằng cách đặt biến trở đúng bằng điện áp mà bộ khuếch đại sẽ cho ra.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân ⇒ chân</th></tr></thead><tbody>
<tr><td>Biến trở</td><td>VCC ⇒ Arduino 5V</td></tr>
<tr><td>Biến trở</td><td>GND ⇒ Arduino GND</td></tr>
<tr><td>Biến trở</td><td>SIG ⇒ Arduino A0</td></tr>
</tbody></table>
<pre><code class="language-cpp"><span class="tok-comment">// đọc A0 và in mã cùng điện áp</span>
void setup() {
  Serial.begin(9600);
}
void loop() {
  int raw = analogRead(A0);
  Serial.print(raw);
  Serial.print(" =&gt; ");
  Serial.print(raw * 5.0 / 1024.0, 3);
  Serial.println(" V");
  delay(500);
}</code></pre>
<p>(Đoạn này chạy trên Wokwi hoặc board thật; công thức giống chương trình <code>01-dap-an.c</code> ở dưới, phần Q6.)</p>
<div class="callout ok"><strong>Thử hai mức rồi so sánh.</strong> Trước hết đặt biến trở ở khoảng 0,3 V (tín hiệu LM35 ở 30 °C khi không có bộ khuếch đại): màn hình serial hiện mã gần 61. Sau đó đặt ở khoảng 3,3 V (điện áp mà bộ khuếch đại ×11 sẽ cho ra): mã gần 675. Vặn hết cỡ: 1023. Khoảng cách 61 so với 675 chính là điều câu 6 hỏi; còn bộ khuếch đại thì chỉ thấy được ở Falstad (A), đừng coi lần chạy Wokwi này là mô phỏng mạch op-amp.</div>
<h3>🏭 Ở công ty</h3>
<div class="note-ct">Buổi review phần cứng không hỏi "chạy được trên bàn của tôi chưa?" mà hỏi "điện áp giữa hai chân là bao nhiêu trong trường hợp xấu nhất?". Với công tắc MOSFET, người review ghi Vgs ở mức logic thấp nhất và nguồn cao nhất; với ngõ vào ADC, ghi điện trở ngõ ra của cảm biến và thời gian lấy mẫu; với bộ so sánh, hỏi nhiễu và vòng trễ. Nhiều lỗi phát hiện muộn đến từ một trong các điểm này: cổng không bao giờ tắt, cảm biến đọc thấp hơn thật, tín hiệu nhấp nháy quanh một ngưỡng. Sửa trên giấy tốn một điện trở; sửa sau khi sản xuất thì tốn cả một lô board.</div>
<div class="note-ct">Hình ảnh đời thường. Schmitt trigger giống đèn cảm ứng trước cửa không bật tắt liên tục lúc chạng vạng: nó bật ở một mức sáng thấp hơn mức mà nó tắt lại, nên một đám mây bay qua cũng không làm đổi gì. Diode dập xung ngược giống van xả áp cạnh ống nước: đóng vòi thật nhanh thì dòng nước đang chạy phải có chỗ đi, nếu không ống nổ. Cảm biến trở kháng lớn nối vào ADC giống đổ đầy một cái xô bằng ống hút cà phê: chỉ cho 12 µs thì lúc đọc xô mới đầy một nửa. <strong>Nếu … thì sao?</strong> Nếu mạch lái relay của câu 3 dùng Rb = 10 kΩ thay cho 560 Ω: Ib = (5 − 0,7) ÷ 10 kΩ = 0,43 mA, nên transistor hFE = 100 chỉ cho qua tối đa 43 mA, ít hơn 71,4 mA cuộn cần; nó không bão hoà, nằm ở vùng tuyến tính và nóng lên (chạy 01-dap-an, Q3). <strong>Nguồn:</strong> datasheet ATmega328P khuyến nghị điện trở nguồn tín hiệu cho ngõ vào ADC từ 10 kΩ trở xuống; 1 MΩ của câu 8 gấp 100 lần mức đó.</div>
<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Vì sao bộ so sánh một ngưỡng bị nhấp nháy, và chữa thế nào?</strong> Khi tín hiệu ở gần ngưỡng, nhiễu cắt qua ngưỡng đó nhiều lần. Thêm vòng trễ bằng hồi tiếp dương (mạch Schmitt trigger): ngưỡng lên và ngưỡng xuống khác nhau, nên nhiễu nhỏ hơn khoảng cách đó không làm đổi gì.</li>
<li><strong>Vì sao chân 3,3 V không tắt được MOSFET kênh P trên đường 12 V?</strong> Nguồn (source) ở 12 V, cổng ở 3,3 V thì Vgs = −8,7 V, vẫn vượt xa ngưỡng nên nó cứ dẫn. Phải kéo cổng lên gần 12 V, thường bằng một transistor kênh N nhỏ.</li>
<li><strong>Vì sao cảm biến có điện trở ngõ ra lớn đọc ADC bị thấp?</strong> Tụ lấy mẫu của ADC phải nạp qua điện trở đó trong thời gian lấy mẫu. Hằng số thời gian quá dài thì nó không kịp tới điện áp thật; dùng bộ đệm (op-amp bám áp) hoặc giảm điện trở nguồn.</li>
<li><strong>Vì sao cuộn relay cần một diode mắc song song?</strong> Dòng qua cuộn không đổi đột ngột được. Khi transistor ngắt, cuộn vẫn đẩy dòng và điện áp hai đầu đổi dấu, tăng tới hàng chục vôn, đủ đánh thủng transistor. Diode mắc song song (catot về phía nguồn, anode về phía collector hoặc drain) cho dòng chạy vòng và tắt dần.</li>
<li><strong>Nếu điện trở nền của mạch lái relay là 10 kΩ thì sao?</strong> Ib = 0,43 mA, tối đa 43 mA với hFE = 100, thấp hơn 71,4 mA cần có: transistor không bão hoà, nóng lên, relay có thể rung hoặc không hút.</li>
</ol>
<p>Muốn kiểm các con số đằng sau câu hỏi, hãy biên dịch và chạy <code>chay/emb-3-8-quiz/01-dap-an.c</code> (chương trình C thuần: <code>cc -std=c11 -Wall -O2 -o 01-dap-an 01-dap-an.c -lm</code>). Vài dòng thật trong output của nó:</p>
<div class="out">== Q1: pha phot pho Nd = 1e16 /cm^3, silic 300 K, ni = 6.676e9 /cm^3 (mo hinh bai 3.1) ==
electron n = 1.000e+16 /cm^3 ; lo trong p = ni^2/n = 4.457e+03 /cm^3
== Q2: diode silic 10 mA, Is(300 K) = 6.734e-14 A (gia dinh bai 3.2) ==
Vf o 27 C = 0.665 V ; Vf o 77 C = 0.575 V ; doi = -89.8 mV (-1.80 mV/K)
== Q3: relay 5 V / 70 ohm tu chan 5 V, NPN, ep beta = 10, Vbe = 0.7 V ==
Ic = 71.4 mA ; Ib can = 7.14 mA ; Rb tinh = 602 ohm -&gt; chon E12 560 ohm
== Q6: LM35 10 mV/C -&gt; op-amp khong dao x11 (Rf=10k, Rg=1k) -&gt; ADC 10 bit Vref 5 V ==
T = 30 C: Vcam bien = 0.300 V ; sau x11 = 3.300 V ; raw = 675 (khong khuech dai: 61)
== Q7: tin hieu doc len 2.0 -&gt; 3.0 V (400 mau), nhieu +-0.15 V ==
nguong don 2.5 V: ngo ra doi muc 51 lan ; Schmitt 2.25/2.75 V: 1 lan
== Q8: tu lay mau 14 pF nap 12 us tu nguon 2.5 V qua dien tro nguon R (gia dinh) ==
R nguon =  1000000 ohm: tau = 14.000 us ; V tren tu = 1.4391 V ; code = 294 (ly tuong 512)</div>
<p>Đây là các ví dụ với giả định ghi rõ trong từng câu hỏi; không phải thông số datasheet của một linh kiện cụ thể. Công cụ để tự thử: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-7-lab">lab 3.7</a> cho phần mã, và các trình mô phỏng bên dưới cho mạch. Chương 4 mở đầu bằng <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-4-1-so-do-nguyen-ly">bài 4.1 — Sơ đồ nguyên lý: ký hiệu và cách đọc</a>.</p>
<a class="link-card" href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Trình mô phỏng mạch Falstad</span><span class="lc-sub">Dựng mạch khuếch đại không đảo ×11 và xem 0,3 V thành 3,3 V (câu 6).</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Nối biến trở vào A0 và so mã serial với câu 6. Chạy không cần đăng nhập.</span></span>
</a>
<a class="link-card" href="https://learn.sparkfun.com/tutorials/diodes" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">SparkFun — Diodes (diode)</span><span class="lc-sub">Đọc lại điện áp thuận và đường cong diode trước khi làm câu 2.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Silicon at 300 K is doped with phosphorus to 10¹⁶ atoms per cm³ (assume ni ≈ 6.7×10⁹ per cm³, the model of lesson 3.1). What are the free electron density n and the hole density p?|||Silic ở 300 K được pha phốt pho tới 10¹⁶ nguyên tử mỗi cm³ (giả định ni ≈ 6,7×10⁹ mỗi cm³, mô hình bài 3.1). Mật độ electron tự do n và mật độ lỗ trống p là bao nhiêu?",
            "options": [
              "n ≈ 10¹⁶ and p ≈ 10¹⁶, doping adds the same number of both|||n ≈ 10¹⁶ và p ≈ 10¹⁶, pha tạp thêm cả hai với số lượng bằng nhau",
              "n ≈ 4.5×10³ and p ≈ 10¹⁶, phosphorus makes it p-type|||n ≈ 4,5×10³ và p ≈ 10¹⁶, phốt pho làm nó thành loại p",
              "n ≈ 10¹⁶ and p ≈ 4.5×10³ per cm³, since n × p = ni²|||n ≈ 10¹⁶ và p ≈ 4,5×10³ mỗi cm³, vì n × p = ni²",
              "n ≈ 10¹⁶ and p = 0, no hole is left at all|||n ≈ 10¹⁶ và p = 0, không còn lỗ trống nào cả"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 3.1). Phosphorus has five outer electrons, one more than silicon needs, so each atom gives one free electron: n ≈ 10¹⁶, an n-type material. The product n × p stays equal to ni² (6.676×10⁹ squared = 4.457×10¹⁹), so p = 4.457×10¹⁹ ÷ 10¹⁶ = 4.457×10³ (run 01-dap-an, Q1). The tempting answer D forgets that holes are still created by heat: very few, but never zero. A mixes up doping with heating; B swaps the two carrier types.|||VI: C đúng (bài 3.1). Phốt pho có năm electron ngoài cùng, hơn silic một cái, nên mỗi nguyên tử cho một electron tự do: n ≈ 10¹⁶, vật liệu loại n. Tích n × p vẫn bằng ni² (6,676×10⁹ bình phương = 4,457×10¹⁹), nên p = 4,457×10¹⁹ ÷ 10¹⁶ = 4,457×10³ (chạy 01-dap-an, Q1). Phương án D hấp dẫn nhất nhưng SAI: nhiệt vẫn luôn tạo ra lỗ trống, rất ít nhưng không bao giờ bằng 0. A nhầm pha tạp với làm nóng; B đảo hai loại hạt tải."
          },
          {
            "question": "You use a silicon diode as a thermometer at a fixed 10 mA. It reads 0.665 V at 27 °C. About what does it read at 77 °C?|||Bạn dùng diode silic làm nhiệt kế ở dòng cố định 10 mA. Ở 27 °C nó cho 0,665 V. Ở 77 °C nó cho khoảng bao nhiêu?",
            "options": [
              "About 0.575 V: it falls, roughly 1.8 mV per °C|||Khoảng 0,575 V: nó giảm, cỡ 1,8 mV mỗi °C",
              "About 0.755 V: it rises with heat|||Khoảng 0,755 V: nó tăng theo nhiệt",
              "Still 0.665 V: a diode drop is a fixed number|||Vẫn 0,665 V: độ sụt của diode là số cố định",
              "About 0.300 V: it halves for every 25 °C|||Khoảng 0,300 V: nó giảm một nửa sau mỗi 25 °C"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 3.2). When the junction warms, the saturation current Is grows very fast, so the same 10 mA needs less voltage: the model gives −89.8 mV over 50 °C, which is −1.80 mV per °C, so 0.665 V becomes 0.575 V (run 01-dap-an, Q2). The tempting answer C is the \"0.7 V constant\" habit: it is only a typical value at one temperature and current. B has the wrong sign, and D invents a halving rule that does not exist.|||VI: A đúng (bài 3.2). Khi tiếp giáp nóng lên, dòng bão hoà ngược Is tăng rất nhanh, nên cùng 10 mA chỉ cần điện áp thấp hơn: mô hình cho −89,8 mV trên 50 °C, tức −1,80 mV mỗi °C, nên 0,665 V thành 0,575 V (chạy 01-dap-an, Q2). Phương án C hấp dẫn nhất nhưng SAI: đó là thói quen \"hằng số 0,7 V\", thực ra chỉ là giá trị thường gặp ở một nhiệt độ và một dòng. B sai dấu, còn D bịa ra một quy tắc giảm nửa không tồn tại."
          },
          {
            "question": "An Arduino UNO 5 V pin must drive an NPN transistor that switches a 5 V / 70 Ω relay coil (71.4 mA). Assume Vbe = 0.7 V and the rule \"forced beta = 10\". Which base resistor is right?|||Một chân 5 V của Arduino UNO phải lái transistor NPN đóng ngắt cuộn relay 5 V / 70 Ω (71,4 mA). Giả định Vbe = 0,7 V và quy tắc \"ép beta = 10\". Điện trở nền nào đúng?",
            "options": [
              "10 kΩ: a big resistor is always safer for the pin|||10 kΩ: điện trở lớn luôn an toàn hơn cho chân",
              "47 Ω: a small resistor gives the strongest switching|||47 Ω: điện trở nhỏ cho đóng ngắt mạnh nhất",
              "No resistor: the pin sets Vbe by itself|||Không cần điện trở: chân tự đặt Vbe",
              "560 Ω: Ib ≈ 7.7 mA, so Ic ÷ Ib ≈ 9.3, saturated|||560 Ω: Ib ≈ 7,7 mA, nên Ic ÷ Ib ≈ 9,3, bão hoà"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 3.3). Ib wanted = 71.4 ÷ 10 = 7.14 mA, Rb = (5 − 0.7) ÷ 7.14 mA = 602 Ω; the next smaller E12 value is 560 Ω, which gives Ib = 7.68 mA (run 01-dap-an, Q3). The tempting answer A: with 10 kΩ, Ib = 0.43 mA and even a transistor with hFE = 100 could pass only 43 mA, less than the 71.4 mA the relay needs, so it stays out of saturation and heats up. B gives Ib = 91 mA, above the 40 mA absolute maximum of the pin. C has no limit at all: the pin would push a huge current into the base. One more part the options do not show: the relay coil is inductive, so put a flyback diode (1N4148 or 1N400x) across it, cathode to +5 V, anode to the collector. The coil current cannot stop instantly, so without the diode the coil throws a reverse voltage of tens of volts onto the transistor when it opens and can break it down.|||VI: D đúng (bài 3.3). Ib cần = 71,4 ÷ 10 = 7,14 mA, Rb = (5 − 0,7) ÷ 7,14 mA = 602 Ω; giá trị E12 nhỏ hơn kế tiếp là 560 Ω, cho Ib = 7,68 mA (chạy 01-dap-an, Q3). Phương án A hấp dẫn nhất nhưng SAI: với 10 kΩ thì Ib = 0,43 mA và cả transistor có hFE = 100 cũng chỉ cho qua 43 mA, ít hơn 71,4 mA relay cần, nên nó không bão hoà và nóng lên. B cho Ib = 91 mA, vượt mức tuyệt đối tối đa 40 mA của chân. C không có giới hạn nào: chân sẽ đẩy dòng rất lớn vào cực nền. Thêm một phần mà các phương án không nêu: cuộn relay là tải cảm, nên mắc diode dập xung ngược (1N4148 hoặc 1N400x) song song cuộn, catot về +5 V, anode về collector. Dòng cuộn không ngừng đột ngột được, nên thiếu diode thì khi transistor ngắt, cuộn dội lên nó điện áp ngược hàng chục vôn và có thể đánh thủng."
          },
          {
            "question": "A P-channel MOSFET switches a 12 V motor on the high side. Its source is on the 12 V rail and its gate is wired straight to a 3.3 V pin (assume |Vth| = 2 V). What happens?|||Một MOSFET kênh P đóng ngắt động cơ 12 V ở phía cao. Cực nguồn (source) nối đường 12 V, cổng nối thẳng chân 3,3 V (giả định |Vth| = 2 V). Điều gì xảy ra?",
            "options": [
              "Pin HIGH turns it off and pin LOW turns it on, as expected|||Chân HIGH tắt nó, chân LOW bật nó, đúng như mong đợi",
              "It never turns off: Vgs = −8.7 V at pin HIGH, still beyond −2 V|||Nó không bao giờ tắt: Vgs = −8,7 V khi chân HIGH, vẫn vượt −2 V",
              "It never turns on, because 3.3 V is too low|||Nó không bao giờ bật, vì 3,3 V quá thấp",
              "It works but with a high on-resistance Rds(on)|||Nó chạy nhưng có điện trở khi dẫn Rds(on) cao"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 3.4). A P-channel switch conducts when the gate is lower than the source by more than |Vth|. With the pin HIGH (3.3 V) Vgs = 3.3 − 12 = −8.7 V and with the pin LOW Vgs = −12 V: both beyond −2 V, so both ON (run 01-dap-an, Q4). To turn it off the gate must rise to at least 10 V, so you add a small N-channel transistor and a pull-up resistor to the rail. The tempting answer A is right for a rail of 3.3 V, not for 12 V. C reverses the logic, and D invents a partial-conduction story that does not describe this state. Also remember that a motor is an inductive load: once the switch is fixed, put a flyback diode across the motor (1N4148 or 1N400x for a small one). On this high-side switch the motor sits between the drain and ground, so the cathode goes to the drain (the switched +12 V side) and the anode to ground. The motor current cannot stop instantly; without the diode the drain is thrown far below ground by tens of volts when the switch opens.|||VI: B đúng (bài 3.4). Công tắc kênh P dẫn khi cổng thấp hơn source nhiều hơn |Vth|. Khi chân HIGH (3,3 V) Vgs = 3,3 − 12 = −8,7 V, khi chân LOW Vgs = −12 V: cả hai đều vượt −2 V, nên cả hai đều BẬT (chạy 01-dap-an, Q4). Muốn tắt, cổng phải lên ít nhất 10 V, nên người ta thêm một transistor kênh N nhỏ và điện trở kéo lên đường nguồn. Phương án A hấp dẫn nhất nhưng SAI: nó chỉ đúng khi đường nguồn là 3,3 V, không phải 12 V. C đảo ngược logic, còn D bịa ra chuyện dẫn một phần không mô tả trạng thái này. Cũng nhớ rằng động cơ là tải cảm: sửa xong công tắc thì mắc diode dập xung ngược song song động cơ (1N4148 hoặc 1N400x cho động cơ nhỏ). Ở công tắc phía cao này động cơ nằm giữa drain và đất, nên catot về drain (phía +12 V được đóng ngắt) và anode về đất. Dòng động cơ không ngừng đột ngột được; thiếu diode thì khi công tắc ngắt, drain bị đá xuống thấp hơn đất hàng chục vôn."
          },
          {
            "question": "You only have a 74HC00 (four NAND gates in one package). Which wiring gives A OR B?|||Bạn chỉ có một 74HC00 (bốn cổng NAND trong một vỏ). Cách nối nào cho A OR B?",
            "options": [
              "NAND(NAND(A, B), NAND(A, B))|||NAND(NAND(A, B), NAND(A, B))",
              "NAND(A, B), one gate is enough|||NAND(A, B), một cổng là đủ",
              "NAND(NAND(A, A), NAND(B, B))|||NAND(NAND(A, A), NAND(B, B))",
              "NAND(NAND(A, A), B)|||NAND(NAND(A, A), B)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right (lesson 3.5). Tying both inputs of a NAND together makes a NOT, so the inner gates give not-A and not-B, and NAND(not-A, not-B) = A OR B (De Morgan). The truth-table run shows 0, 1, 1, 1 for the four input pairs (run 01-dap-an, Q5). The tempting answer A is the wiring of an AND (a NAND followed by a NOT) and gives 0, 0, 0, 1. B is plain NAND (1, 1, 1, 0). D gives 1, 0, 1, 1, which is A OR NOT B.|||VI: C đúng (bài 3.5). Nối hai đầu vào của một NAND với nhau thì thành NOT, nên hai cổng trong cho not-A và not-B, và NAND(not-A, not-B) = A OR B (định luật De Morgan). Lần chạy bảng chân trị cho 0, 1, 1, 1 với bốn cặp đầu vào (chạy 01-dap-an, Q5). Phương án A hấp dẫn nhất nhưng SAI: đó là cách nối của cổng AND (NAND rồi NOT) và cho 0, 0, 0, 1. B là NAND thường (1, 1, 1, 0). D cho 1, 0, 1, 1, tức A OR NOT B."
          },
          {
            "question": "An LM35 gives 10 mV per °C. An ideal non-inverting amplifier (Rf = 10 kΩ, Rg = 1 kΩ) feeds a 10-bit ADC with Vref = 5 V. At 30 °C, what does analogRead return?|||Một LM35 cho 10 mV mỗi °C. Một bộ khuếch đại không đảo lý tưởng (Rf = 10 kΩ, Rg = 1 kΩ) nối vào ADC 10 bit với Vref = 5 V. Ở 30 °C, analogRead trả về bao nhiêu?",
            "options": [
              "About 61, the amplifier changes nothing|||Khoảng 61, bộ khuếch đại không đổi gì",
              "675, since 0.3 V × 11 = 3.3 V and 3.3 × 1024 ÷ 5 = 675|||675, vì 0,3 V × 11 = 3,3 V và 3,3 × 1024 ÷ 5 = 675",
              "1023, the amplifier saturates at once|||1023, bộ khuếch đại bão hoà ngay",
              "30, the code equals the temperature|||30, mã bằng nhiệt độ"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right (lesson 3.6). Gain = 1 + 10 000 ÷ 1 000 = 11, so 0.300 V becomes 3.300 V, and code = 3.3 × 1024 ÷ 5 = 675.84, rounded down to 675 (run 01-dap-an, Q6). The tempting answer A is the code without the amplifier (61). C would be true only above about 45.45 °C, where 11 × the signal passes 5 V. D confuses the code with the temperature: one step is about 4.9 mV, not one degree.|||VI: B đúng (bài 3.6). Độ lợi = 1 + 10 000 ÷ 1 000 = 11, nên 0,300 V thành 3,300 V, và mã = 3,3 × 1024 ÷ 5 = 675,84, làm tròn xuống 675 (chạy 01-dap-an, Q6). Phương án A hấp dẫn nhất nhưng SAI: đó là mã khi KHÔNG có bộ khuếch đại (61). C chỉ đúng khi nhiệt độ trên khoảng 45,45 °C, nơi tín hiệu × 11 vượt 5 V. D nhầm mã với nhiệt độ: một bước ADC khoảng 4,9 mV, không phải một độ."
          },
          {
            "question": "A light sensor feeds a comparator with one threshold of 2.5 V and switches a LED. At dusk the voltage drifts slowly past 2.5 V with a little noise, and the LED flickers for seconds. What is the proper fix?|||Một cảm biến ánh sáng nối vào bộ so sánh có một ngưỡng 2,5 V và bật LED. Lúc chiều tối điện áp trôi chậm qua 2,5 V kèm chút nhiễu, và LED nhấp nháy mấy giây. Cách sửa đúng là gì?",
            "options": [
              "Move the single threshold to 2.0 V|||Dời ngưỡng duy nhất xuống 2,0 V",
              "Use a faster comparator that reacts before the noise|||Dùng bộ so sánh nhanh hơn để nó phản ứng trước nhiễu",
              "Use a higher op-amp gain before the comparator|||Dùng độ lợi op-amp cao hơn trước bộ so sánh",
              "Add hysteresis: switch up at 2.75 V and down at 2.25 V (Schmitt trigger)|||Thêm vòng trễ: chuyển lên ở 2,75 V và xuống ở 2,25 V (mạch Schmitt)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right (lesson 3.6). With two thresholds 0.5 V apart, noise of ±0.15 V cannot cross both: in the run, a single 2.5 V threshold toggles the output 51 times while the Schmitt version toggles once (run 01-dap-an, Q7; the noise is a fixed pseudo-random one). The tempting answer A only moves the problem: noise will chatter around the new threshold in the same way. B makes it worse, since a fast comparator sees every noise peak, and C amplifies the noise together with the signal.|||VI: D đúng (bài 3.6). Với hai ngưỡng cách nhau 0,5 V, nhiễu ±0,15 V không thể cắt cả hai: trong lần chạy, ngưỡng đơn 2,5 V làm ngõ ra đổi mức 51 lần còn bản Schmitt chỉ đổi 1 lần (chạy 01-dap-an, Q7; nhiễu là dãy giả ngẫu nhiên cố định). Phương án A hấp dẫn nhất nhưng SAI: nó chỉ dời vấn đề, nhiễu vẫn nhấp nháy quanh ngưỡng mới y như cũ. B làm tệ hơn vì bộ so sánh nhanh thấy từng đỉnh nhiễu, còn C khuếch đại nhiễu cùng với tín hiệu."
          },
          {
            "question": "A sensor with a 1 MΩ output resistance holds 2.5 V, yet analogRead gives about 294 instead of 512 (assume a 14 pF sampling capacitor charged for 12 µs). Why, and what is the fix?|||Một cảm biến có điện trở ngõ ra 1 MΩ giữ 2,5 V, nhưng analogRead chỉ ra khoảng 294 thay vì 512 (giả định tụ lấy mẫu 14 pF được nạp 12 µs). Vì sao, và sửa thế nào?",
            "options": [
              "The sampling capacitor cannot charge through 1 MΩ in time; add a buffer (op-amp follower) or lower the source resistance|||Tụ lấy mẫu không kịp nạp qua 1 MΩ; thêm bộ đệm (op-amp bám áp) hoặc giảm điện trở nguồn",
              "Vref is wrong; set it to 2.5 V|||Vref sai; đặt nó là 2,5 V",
              "The ADC has too few bits; change to a 12-bit ADC|||ADC thiếu bit; đổi sang ADC 12 bit",
              "The sensor is broken because a 1 MΩ output always reads about half|||Cảm biến hỏng vì ngõ ra 1 MΩ luôn đọc ra khoảng một nửa"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right (lesson 3.6). The time constant is 1 MΩ × 14 pF = 14 µs, longer than the 12 µs of sampling, so the capacitor reaches only 1.4391 V and the code is 294; with 10 kΩ the time constant is 0.14 µs and the code is 512 (run 01-dap-an, Q8). The tempting answer B would hide the error at one voltage and break it at all others. C: more bits give a finer ruler but the same wrong voltage on it. D is false: the sensor is fine, its high output resistance is the cause.|||VI: A đúng (bài 3.6). Hằng số thời gian là 1 MΩ × 14 pF = 14 µs, dài hơn 12 µs lấy mẫu, nên tụ chỉ lên 1,4391 V và mã là 294; với 10 kΩ thì hằng số thời gian là 0,14 µs và mã là 512 (chạy 01-dap-an, Q8). Phương án B hấp dẫn nhất nhưng SAI: nó che lỗi ở một điện áp và làm hỏng ở mọi điện áp khác. C: thêm bit cho cây thước mịn hơn nhưng điện áp đặt lên nó vẫn sai. D sai: cảm biến vẫn tốt, chính điện trở ngõ ra lớn là nguyên nhân."
          }
        ]
      },
    },
  ],
};
